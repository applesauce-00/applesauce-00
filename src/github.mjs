/**
 * GitHub GraphQL + REST API client for live profile, calendar, language, and collaborator repo stats.
 */

import {
  computeCalendarMetrics,
  rankRepositories,
  rankLanguages,
  buildRecentActivity,
} from './stats.mjs';

const GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';

const REPO_FIELDS = `
  nameWithOwner
  name
  owner { login }
  description
  url
  isPrivate
  isFork
  stargazerCount
  forkCount
  pushedAt
  primaryLanguage { name color }
  languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
    edges {
      size
      node { name color }
    }
  }
`;

const PROFILE_QUERY = `
  query ProfileStats($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      id
      login
      name
      avatarUrl(size: 240)
      bio
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalPullRequestReviewContributions
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              weekday
              contributionLevel
            }
          }
        }
        commitContributionsByRepository(maxRepositories: 100) {
          contributions { totalCount }
          repository { ${REPO_FIELDS} }
        }
        pullRequestContributionsByRepository(maxRepositories: 100) {
          contributions { totalCount }
          repository { ${REPO_FIELDS} }
        }
      }
      repositories(
        first: 100
        ownerAffiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER]
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        nodes { ${REPO_FIELDS} }
      }
    }
  }
`;

const SINGLE_REPO_QUERY = `
  query SingleRepo($owner: String!, $name: String!, $authorId: ID!) {
    repository(owner: $owner, name: $name) {
      ${REPO_FIELDS}
      defaultBranchRef {
        target {
          ... on Commit {
            history(author: { id: $authorId }) {
              totalCount
            }
          }
        }
      }
    }
  }
`;

async function graphqlRequest(token, query, variables) {
  const res = await fetch(GITHUB_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'applesauce-00-profile-generator',
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub GraphQL HTTP ${res.status}: ${text}`);
  }

  const payload = await res.json();
  if (payload.errors && payload.errors.length > 0 && !payload.data) {
    throw new Error(`GitHub GraphQL error: ${payload.errors.map((e) => e.message).join('; ')}`);
  }
  return payload;
}

function normalizeRepoNode(node) {
  if (!node || !node.nameWithOwner) return null;
  const languages = (node.languages?.edges || []).map((edge) => ({
    name: edge.node.name,
    color: edge.node.color,
    size: edge.size,
  }));

  return {
    nameWithOwner: node.nameWithOwner,
    name: node.name,
    owner: node.owner?.login || node.nameWithOwner.split('/')[0],
    description: node.description || '',
    url: node.url || `https://github.com/${node.nameWithOwner}`,
    isPrivate: Boolean(node.isPrivate),
    isFork: Boolean(node.isFork),
    stars: Number(node.stargazerCount || 0),
    forks: Number(node.forkCount || 0),
    pushedAt: node.pushedAt || null,
    primaryLanguage: node.primaryLanguage || (languages[0] ? { name: languages[0].name, color: languages[0].color } : null),
    languages,
    userCommits: 0,
    userPRs: 0,
  };
}

function upsertRepo(repoMap, node, { addCommits = 0, addPRs = 0 } = {}) {
  const normalized = normalizeRepoNode(node);
  if (!normalized) return;
  const key = normalized.nameWithOwner.toLowerCase();
  const existing = repoMap.get(key);
  if (existing) {
    existing.userCommits += addCommits;
    existing.userPRs += addPRs;
    if ((!existing.languages || existing.languages.length === 0) && normalized.languages.length > 0) {
      existing.languages = normalized.languages;
    }
    if (!existing.description && normalized.description) {
      existing.description = normalized.description;
    }
  } else {
    normalized.userCommits = addCommits;
    normalized.userPRs = addPRs;
    repoMap.set(key, normalized);
  }
}

async function fetchAvatarDataUri(avatarUrl) {
  if (!avatarUrl) return null;
  try {
    const res = await fetch(avatarUrl, {
      headers: { 'User-Agent': 'applesauce-00-profile-generator' },
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || 'image/png';
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${contentType};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

/**
 * Fetch live GitHub profile data and build the unified analytics payload.
 */
export async function fetchLiveProfileStats(config, token) {
  if (!token) {
    throw new Error(
      'Missing GH_STATS_TOKEN or GITHUB_TOKEN environment variable. Run with --demo for offline preview or provide a GitHub token.'
    );
  }

  const now = new Date();
  const fromDate = new Date(now);
  fromDate.setUTCFullYear(fromDate.getUTCFullYear() - 1);

  const payload = await graphqlRequest(token, PROFILE_QUERY, {
    login: config.username,
    from: fromDate.toISOString(),
    to: now.toISOString(),
  });

  const user = payload.data?.user;
  if (!user) {
    throw new Error(`GitHub user "${config.username}" was not found or token lacks access.`);
  }

  const collection = user.contributionsCollection;
  const repoMap = new Map();

  for (const item of collection.commitContributionsByRepository || []) {
    upsertRepo(repoMap, item.repository, {
      addCommits: item.contributions?.totalCount || 0,
    });
  }

  for (const item of collection.pullRequestContributionsByRepository || []) {
    upsertRepo(repoMap, item.repository, {
      addPRs: item.contributions?.totalCount || 0,
    });
  }

  for (const node of user.repositories?.nodes || []) {
    upsertRepo(repoMap, node);
  }

  // Explicitly inspect featured external/collaborator repos (e.g. Jomarnask/ClassroomReservation)
  // so they are included even if private or outside the top-100 list.
  for (const fullName of config.featuredCollaboratorRepos || []) {
    const [owner, name] = String(fullName).split('/');
    if (!owner || !name) continue;
    try {
      const single = await graphqlRequest(token, SINGLE_REPO_QUERY, {
        owner,
        name,
        authorId: user.id,
      });
      const repoNode = single.data?.repository;
      if (repoNode) {
        const key = repoNode.nameWithOwner.toLowerCase();
        const historyCommits = Number(repoNode.defaultBranchRef?.target?.history?.totalCount || 0);
        const existing = repoMap.get(key);
        if (!existing) {
          upsertRepo(repoMap, repoNode, { addCommits: historyCommits });
        } else if (existing.userCommits === 0 && historyCommits > 0) {
          existing.userCommits = historyCommits;
        }
      }
    } catch (err) {
      console.warn(`Warning: could not directly fetch featured repo "${fullName}": ${err.message}`);
    }
  }

  const allRepos = Array.from(repoMap.values());
  const calendar = computeCalendarMetrics(
    collection.contributionCalendar?.weeks || [],
    config.includePrivateContributions === false
      ? (collection.contributionCalendar?.totalContributions || 0) - (collection.restrictedContributionsCount || 0)
      : collection.contributionCalendar?.totalContributions,
    now
  );

  const rankedLanguages = rankLanguages(allRepos, config);
  const topProjects = rankRepositories(allRepos, config, now);
  const recentActivity = buildRecentActivity(allRepos, config);
  const avatarDataUri = await fetchAvatarDataUri(user.avatarUrl);

  return {
    generatedAt: now.toISOString(),
    isDemo: false,
    profile: {
      username: user.login,
      displayName: config.displayName || user.name || user.login,
      tagline: config.tagline || user.bio || `Building on GitHub.`,
      bio: config.bio || '',
      avatarDataUri,
      socials: config.socials || [],
    },
    totals: {
      totalContributions: calendar.totalContributions,
      commits: Number(collection.totalCommitContributions || 0),
      prs: Number(collection.totalPullRequestContributions || 0),
      issues: Number(collection.totalIssueContributions || 0),
      reviews: Number(collection.totalPullRequestReviewContributions || 0),
      restricted: Number(collection.restrictedContributionsCount || 0),
      activeDays: calendar.activeDays,
      busiestDay: calendar.busiestDay,
      currentStreak: calendar.currentStreak,
      longestStreak: calendar.longestStreak,
      reposContributed: allRepos.length,
    },
    calendar,
    languages: rankedLanguages,
    topProjects,
    recentActivity,
  };
}
