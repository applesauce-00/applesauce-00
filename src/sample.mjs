/**
 * Deterministic demo dataset for local SVG previews and unit tests.
 */

import {
  computeCalendarMetrics,
  rankRepositories,
  rankLanguages,
  buildRecentActivity,
} from './stats.mjs';

function buildDemoCalendar(endDate = new Date('2026-12-17T00:00:00Z')) {
  const weeks = [];
  const start = new Date(endDate);
  start.setUTCDate(start.getUTCDate() - 52 * 7);
  // Align to Sunday
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  // Hand-crafted activity pattern totaling ~264 contributions across ~65 active days with busiest day = 16
  const activeSeeds = new Map([
    [98, 12], [99, 6], [100, 4], [115, 5], [134, 4],
    [168, 7], [169, 9], [170, 5], [175, 4], [182, 8], [183, 11], [184, 6],
    [189, 5], [190, 4], [196, 8], [197, 7], [198, 4], [204, 3], [210, 5],
    [252, 4], [253, 5], [260, 6], [261, 3], [274, 4], [275, 5],
    [301, 4], [302, 7], [303, 5], [308, 6], [309, 4], [315, 8], [316, 10],
    [322, 6], [323, 5], [329, 7], [330, 9], [331, 4], [336, 5], [337, 6],
    [340, 4], [341, 3], [343, 8], [344, 6], [345, 5], [348, 4], [349, 7],
    [350, 9], [351, 5], [352, 4], [355, 6], [356, 4], [357, 5], [358, 8],
    [359, 16], [360, 10], [361, 6], [362, 5], [363, 7], [364, 8], [365, 4],
    [366, 6], [367, 5], [368, 4], [369, 6], [370, 5],
  ]);

  let cursor = new Date(start);
  let dayIdx = 0;
  for (let w = 0; w < 53; w++) {
    const contributionDays = [];
    for (let d = 0; d < 7; d++) {
      const iso = cursor.toISOString().slice(0, 10);
      const count = activeSeeds.get(dayIdx) || 0;
      contributionDays.push({
        date: iso,
        contributionCount: count,
        weekday: d,
      });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      dayIdx += 1;
    }
    weeks.push({ contributionDays });
  }
  return weeks;
}

export function buildDemoRepos() {
  return [
    {
      nameWithOwner: 'Jomarnask/ClassroomReservation',
      name: 'ClassroomReservation',
      owner: 'Jomarnask',
      description: 'Campus classroom scheduling, conflict detection, and reservation portal.',
      url: 'https://github.com/Jomarnask/ClassroomReservation',
      isPrivate: true,
      isFork: false,
      stars: 4,
      forks: 1,
      pushedAt: '2026-12-16T14:20:00Z',
      userCommits: 68,
      userPRs: 11,
      primaryLanguage: { name: 'Java', color: '#b07219' },
      languages: [
        { name: 'Java', color: '#b07219', size: 184000 },
        { name: 'HTML', color: '#e34c26', size: 52000 },
        { name: 'CSS', color: '#563d7c', size: 39000 },
        { name: 'JavaScript', color: '#f1e05a', size: 18000 },
      ],
    },
    {
      nameWithOwner: 'applesauce-00/JavaOrchardEngine',
      name: 'JavaOrchardEngine',
      owner: 'applesauce-00',
      description: 'Object-oriented desktop reservation & inventory toolkit built with Java.',
      url: 'https://github.com/applesauce-00',
      isPrivate: false,
      isFork: false,
      stars: 6,
      forks: 2,
      pushedAt: '2026-12-15T10:10:00Z',
      userCommits: 74,
      userPRs: 3,
      primaryLanguage: { name: 'Java', color: '#b07219' },
      languages: [
        { name: 'Java', color: '#b07219', size: 146000 },
        { name: 'CSS', color: '#563d7c', size: 14000 },
      ],
    },
    {
      nameWithOwner: 'applesauce-00/CSharpTaskVault',
      name: 'CSharpTaskVault',
      owner: 'applesauce-00',
      description: '.NET desktop & CLI productivity suite with SQLite persistence.',
      url: 'https://github.com/applesauce-00',
      isPrivate: false,
      isFork: false,
      stars: 5,
      forks: 1,
      pushedAt: '2026-12-11T09:00:00Z',
      userCommits: 51,
      userPRs: 0,
      primaryLanguage: { name: 'C#', color: '#178600' },
      languages: [
        { name: 'C#', color: '#178600', size: 128000 },
        { name: 'HTML', color: '#e34c26', size: 11000 },
      ],
    },
    {
      nameWithOwner: 'applesauce-00/WebPortfolioKit',
      name: 'WebPortfolioKit',
      owner: 'applesauce-00',
      description: 'Responsive static components and dark-mode UI templates.',
      url: 'https://github.com/applesauce-00',
      isPrivate: false,
      isFork: false,
      stars: 3,
      forks: 0,
      pushedAt: '2026-11-28T16:40:00Z',
      userCommits: 34,
      userPRs: 0,
      primaryLanguage: { name: 'HTML', color: '#e34c26' },
      languages: [
        { name: 'HTML', color: '#e34c26', size: 64000 },
        { name: 'CSS', color: '#563d7c', size: 48000 },
        { name: 'JavaScript', color: '#f1e05a', size: 16000 },
      ],
    },
  ];
}

export function buildDemoStats(config) {
  const now = new Date('2026-12-17T12:00:00Z');
  const weeks = buildDemoCalendar(now);
  const calendar = computeCalendarMetrics(weeks, null, now);
  const repos = buildDemoRepos();

  return {
    generatedAt: now.toISOString(),
    isDemo: true,
    profile: {
      username: config.username,
      displayName: config.displayName,
      tagline: config.tagline,
      bio: config.bio || '',
      avatarDataUri: null,
      socials: config.socials || [],
    },
    totals: {
      totalContributions: calendar.totalContributions,
      commits: 227,
      prs: 14,
      issues: 9,
      reviews: 14,
      restricted: 68,
      activeDays: calendar.activeDays,
      busiestDay: calendar.busiestDay,
      currentStreak: calendar.currentStreak,
      longestStreak: calendar.longestStreak,
      reposContributed: repos.length,
    },
    calendar,
    languages: rankLanguages(repos, config),
    topProjects: rankRepositories(repos, config, now),
    recentActivity: buildRecentActivity(repos, config),
  };
}
