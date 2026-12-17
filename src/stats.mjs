/**
 * Pure analytics, ranking, and privacy-filtering logic for GitHub profile stats.
 */

const DEFAULT_LANGUAGE_COLOR = '#2dd4bf';

/**
 * Compute contribution totals, active days, busiest day, and streaks from calendar weeks.
 */
export function computeCalendarMetrics(weeks = [], reportedTotal = null, now = new Date()) {
  const days = weeks
    .flatMap((week) => week.contributionDays || [])
    .map((day) => ({
      date: day.date,
      count: Number(day.contributionCount || 0),
      weekday: Number(day.weekday ?? 0),
      level: day.contributionLevel || levelFromCount(Number(day.contributionCount || 0)),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const computedTotal = days.reduce((sum, day) => sum + day.count, 0);
  const totalContributions = reportedTotal ?? computedTotal;
  const activeDays = days.filter((d) => d.count > 0).length;

  let busiestDay = { count: 0, date: null };
  for (const day of days) {
    if (day.count > busiestDay.count) {
      busiestDay = { count: day.count, date: day.date };
    }
  }

  let longestStreak = 0;
  let running = 0;
  for (const day of days) {
    if (day.count > 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  const todayIso = now.toISOString().slice(0, 10);
  const activePool = days.filter((d) => d.date <= todayIso);
  let currentStreak = 0;
  if (activePool.length > 0) {
    let idx = activePool.length - 1;
    // Allow today to have 0 commits so far without breaking yesterday's active streak.
    if (activePool[idx].date === todayIso && activePool[idx].count === 0) {
      idx -= 1;
    }
    while (idx >= 0 && activePool[idx].count > 0) {
      currentStreak += 1;
      idx -= 1;
    }
  }

  const weeklyTotals = weeks.map((week) => {
    const wDays = week.contributionDays || [];
    const total = wDays.reduce((sum, d) => sum + Number(d.contributionCount || 0), 0);
    return {
      firstDay: wDays[0]?.date || null,
      total,
    };
  });

  return {
    days,
    weeks,
    weeklyTotals,
    totalContributions,
    activeDays,
    busiestDay,
    currentStreak,
    longestStreak,
  };
}

export function levelFromCount(count) {
  if (count <= 0) return 'NONE';
  if (count <= 2) return 'FIRST_QUARTILE';
  if (count <= 5) return 'SECOND_QUARTILE';
  if (count <= 9) return 'THIRD_QUARTILE';
  return 'FOURTH_QUARTILE';
}

function toLowerSet(list = []) {
  return new Set(list.map((item) => String(item).trim().toLowerCase()).filter(Boolean));
}

/**
 * Determine whether a repository is allowed to be shown publicly by name.
 */
export function isRepoVisible(repo, config) {
  const excluded = toLowerSet(config.excludeRepos);
  const allowedPrivate = toLowerSet(config.allowPrivateRepoNames);
  const featured = toLowerSet(config.featuredCollaboratorRepos);
  const key = repo.nameWithOwner.toLowerCase();

  if (excluded.has(key)) return false;
  if (repo.isFork && config.excludeForks !== false && !featured.has(key) && repo.userCommits === 0) {
    return false;
  }
  if (repo.isPrivate && !allowedPrivate.has(key)) {
    return false;
  }
  return true;
}

/**
 * Merge, score, and rank owned and external/collaborator repositories into a unified grid.
 */
export function rankRepositories(rawRepos = [], config, now = new Date()) {
  const usernameLower = String(config.username || '').toLowerCase();
  const featured = toLowerSet(config.featuredCollaboratorRepos);

  const visible = rawRepos
    .map((repo) => {
      const owner = repo.owner || repo.nameWithOwner.split('/')[0];
      const role = owner.toLowerCase() === usernameLower ? 'Owner' : 'Developer';
      const isFeatured = featured.has(repo.nameWithOwner.toLowerCase());
      return {
        ...repo,
        owner,
        role,
        isFeatured,
      };
    })
    .filter((repo) => isRepoVisible(repo, config));

  const nowMs = now.getTime();
  const scored = visible.map((repo) => {
    const pushedMs = repo.pushedAt ? Date.parse(repo.pushedAt) : 0;
    const daysAgo = pushedMs > 0 ? Math.max(0, (nowMs - pushedMs) / 86400000) : 365;
    const recencyBonus = Math.max(0, 60 - daysAgo * 0.35);
    const score =
      (repo.isFeatured ? 500 : 0) +
      (repo.userCommits || 0) * 6 +
      (repo.userPRs || 0) * 8 +
      (repo.stars || 0) * 10 +
      recencyBonus;
    return { ...repo, score };
  });

  scored.sort((a, b) => b.score - a.score || (b.userCommits || 0) - (a.userCommits || 0));
  return scored.slice(0, config.maxTopProjects || 6);
}

/**
 * Aggregate and rank programming & markup languages across owned + collaborator repos.
 */
export function rankLanguages(rawRepos = [], config) {
  const excluded = toLowerSet(config.excludeRepos);
  const featured = toLowerSet(config.featuredCollaboratorRepos);
  const usernameLower = String(config.username || '').toLowerCase();

  const map = new Map();

  for (const repo of rawRepos) {
    const key = repo.nameWithOwner.toLowerCase();
    if (excluded.has(key)) continue;
    if (repo.isPrivate && config.includePrivateLanguages === false) continue;
    if (repo.isFork && config.excludeForks !== false && !featured.has(key) && (repo.userCommits || 0) === 0) {
      continue;
    }

    const isOwned = (repo.owner || key.split('/')[0]).toLowerCase() === usernameLower;
    const langs = repo.languages || [];
    for (const lang of langs) {
      const size = Number(lang.size || 0);
      if (size <= 0) continue;
      const existing = map.get(lang.name) || {
        name: lang.name,
        color: lang.color || DEFAULT_LANGUAGE_COLOR,
        bytes: 0,
        ownedRepos: 0,
        collabRepos: 0,
        repoSet: new Set(),
      };
      existing.bytes += size;
      if (!existing.repoSet.has(key)) {
        existing.repoSet.add(key);
        if (isOwned) existing.ownedRepos += 1;
        else existing.collabRepos += 1;
      }
      map.set(lang.name, existing);
    }
  }

  const totalBytes = Array.from(map.values()).reduce((sum, item) => sum + item.bytes, 0);
  if (totalBytes === 0) return [];

  const ranked = Array.from(map.values())
    .sort((a, b) => b.bytes - a.bytes)
    .map((item, idx) => ({
      rank: idx + 1,
      name: item.name,
      color: item.color,
      bytes: item.bytes,
      percentage: (item.bytes / totalBytes) * 100,
      repoCount: item.repoSet.size,
      ownedRepos: item.ownedRepos,
      collabRepos: item.collabRepos,
    }));

  return ranked.slice(0, config.maxRankedLanguages || 6);
}

/**
 * Build recent activity rows from visible owned and collaborator repositories.
 */
export function buildRecentActivity(rawRepos = [], config) {
  const usernameLower = String(config.username || '').toLowerCase();
  const visible = rawRepos
    .map((repo) => {
      const owner = repo.owner || repo.nameWithOwner.split('/')[0];
      return {
        ...repo,
        owner,
        role: owner.toLowerCase() === usernameLower ? 'Owner' : 'Developer',
      };
    })
    .filter((repo) => isRepoVisible(repo, config))
    .filter((repo) => (repo.userCommits || 0) > 0 || (repo.userPRs || 0) > 0 || repo.pushedAt);

  visible.sort((a, b) => {
    const tA = a.pushedAt ? Date.parse(a.pushedAt) : 0;
    const tB = b.pushedAt ? Date.parse(b.pushedAt) : 0;
    return tB - tA || (b.userCommits || 0) - (a.userCommits || 0);
  });

  return visible.slice(0, config.maxRecentActivity || 4);
}

/**
 * Format byte count into compact human-readable string.
 */
export function formatBytes(bytes) {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  if (bytes >= 1_000) return `${Math.round(bytes / 1_000)} KB`;
  return `${bytes} B`;
}

/**
 * Format ISO date string as short readable month/day.
 */
export function formatShortDate(isoDate) {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate.slice(0, 10);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}
