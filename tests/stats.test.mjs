import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { computeCalendarMetrics, rankRepositories, rankLanguages } from '../src/stats.mjs';
import { buildDemoStats } from '../src/sample.mjs';
import { renderHeroSvg } from '../src/svg/hero.mjs';
import { renderAppleTreeSvg } from '../src/svg/apple-tree.mjs';
import { renderLanguagesSvg } from '../src/svg/languages.mjs';
import { renderProjectsSvg } from '../src/svg/projects.mjs';
import { renderActivitySvg } from '../src/svg/activity.mjs';
import { renderSectionSignSvg } from '../src/svg/section-sign.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

test('computeCalendarMetrics calculates active days, busiest day, and streaks', () => {
  const weeks = [
    {
      contributionDays: [
        { date: '2026-12-13', contributionCount: 0, weekday: 0 },
        { date: '2026-12-14', contributionCount: 3, weekday: 1 },
        { date: '2026-12-15', contributionCount: 16, weekday: 2 },
        { date: '2026-12-16', contributionCount: 4, weekday: 3 },
        { date: '2026-12-17', contributionCount: 0, weekday: 4 },
      ],
    },
  ];
  const metrics = computeCalendarMetrics(weeks, null, new Date('2026-12-17T10:00:00Z'));
  assert.equal(metrics.totalContributions, 23);
  assert.equal(metrics.activeDays, 3);
  assert.deepEqual(metrics.busiestDay, { count: 16, date: '2026-12-15' });
  assert.equal(metrics.longestStreak, 3);
  assert.equal(metrics.currentStreak, 3);
});

test('rankRepositories filters unallowlisted private repos while keeping allowlisted collaborator repos', () => {
  const config = {
    username: 'applesauce-00',
    featuredCollaboratorRepos: ['Jomarnask/ClassroomReservation'],
    allowPrivateRepoNames: ['Jomarnask/ClassroomReservation'],
    excludeRepos: ['applesauce-00/applesauce-00'],
    excludeForks: true,
    maxTopProjects: 6,
  };

  const repos = [
    {
      nameWithOwner: 'Jomarnask/ClassroomReservation',
      name: 'ClassroomReservation',
      owner: 'Jomarnask',
      isPrivate: true,
      isFork: false,
      stars: 2,
      userCommits: 40,
      userPRs: 5,
      pushedAt: '2026-12-16T00:00:00Z',
    },
    {
      nameWithOwner: 'secret-org/hidden-repo',
      name: 'hidden-repo',
      owner: 'secret-org',
      isPrivate: true,
      isFork: false,
      stars: 50,
      userCommits: 100,
      userPRs: 10,
      pushedAt: '2026-12-16T00:00:00Z',
    },
    {
      nameWithOwner: 'applesauce-00/JavaApp',
      name: 'JavaApp',
      owner: 'applesauce-00',
      isPrivate: false,
      isFork: false,
      stars: 5,
      userCommits: 30,
      userPRs: 0,
      pushedAt: '2026-12-15T00:00:00Z',
    },
  ];

  const ranked = rankRepositories(repos, config, new Date('2026-12-17T00:00:00Z'));
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].nameWithOwner, 'Jomarnask/ClassroomReservation');
  assert.equal(ranked[0].role, 'Developer');
  assert.equal(ranked[1].nameWithOwner, 'applesauce-00/JavaApp');
  assert.equal(ranked[1].role, 'Owner');
});

test('rankLanguages aggregates bytes across owned and collaborator repos', () => {
  const config = {
    username: 'applesauce-00',
    featuredCollaboratorRepos: ['Jomarnask/ClassroomReservation'],
    excludeRepos: [],
    includePrivateLanguages: true,
    maxRankedLanguages: 6,
  };

  const repos = [
    {
      nameWithOwner: 'Jomarnask/ClassroomReservation',
      owner: 'Jomarnask',
      isPrivate: true,
      isFork: false,
      userCommits: 20,
      languages: [
        { name: 'Java', color: '#b07219', size: 600 },
        { name: 'HTML', color: '#e34c26', size: 200 },
      ],
    },
    {
      nameWithOwner: 'applesauce-00/CSharpApp',
      owner: 'applesauce-00',
      isPrivate: false,
      isFork: false,
      userCommits: 10,
      languages: [
        { name: 'C#', color: '#178600', size: 200 },
      ],
    },
  ];

  const ranked = rankLanguages(repos, config);
  assert.equal(ranked[0].name, 'Java');
  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[0].collabRepos, 1);
  assert.equal(Math.round(ranked[0].percentage), 60);
  assert.equal(ranked[1].name, 'HTML');
  assert.equal(ranked[2].name, 'C#');
});

test('SVG renderers generate valid XML-safe cards with no NaN or undefined values', async () => {
  const config = JSON.parse(await readFile(path.join(ROOT_DIR, 'config.json'), 'utf8'));
  const stats = buildDemoStats(config);

  const svgs = [
    renderHeroSvg(stats, config),
    renderAppleTreeSvg(stats),
    renderLanguagesSvg(stats),
    renderProjectsSvg(stats),
    renderActivitySvg(stats),
    renderSectionSignSvg({ id: 'orchard', title: 'The orchard I grew this year' }),
  ];

  for (const svg of svgs) {
    const markupOnly = svg.replace(/data:font\/woff2;base64,[A-Za-z0-9+/=]+/g, 'data:font/woff2;base64,...');
    assert.ok(svg.startsWith('<svg '), 'SVG should start with <svg');
    assert.ok(svg.trim().endsWith('</svg>'), 'SVG should end with </svg>');
    assert.equal(markupOnly.includes('NaN'), false, 'SVG must not contain NaN');
    assert.equal(markupOnly.includes('undefined'), false, 'SVG must not contain undefined');
    assert.ok(svg.includes("font-family: 'Rowdies'"), 'SVG should embed friendly Rowdies font');
  }

  assert.ok(svgs[0].includes('Kirby Sedoro'));
  assert.ok(svgs[0].includes('APPLE FARM'));
  assert.equal(svgs[0].includes('APPLE FARM LIVE'), false);
  assert.ok(svgs[0].includes('One commit a day keeps the bugs away.'));
  assert.ok(svgs[0].includes('fill="#9e6b43"'));
  assert.ok(svgs[0].includes('stroke="#855733"'));
  assert.ok(svgs[0].includes('stroke="#db2e3a"'));
  assert.ok(svgs[1].includes('ORCHARD CONTRIBUTIONS'));
  assert.ok(svgs[1].includes('BOUNTIFUL HARVEST'));
  assert.ok(svgs[2].includes('#1'));
  assert.ok(svgs[2].includes('%'));
  assert.equal(svgs[2].includes(' KB'), false, 'Languages card should not display KB');
  assert.equal(svgs[2].includes('• 1 collab'), false, 'Languages card should not display owned/collab counts');
  assert.ok(svgs[3].includes('Jomarnask/ClassroomReservation'));
  assert.ok(svgs[4].includes('CONTRIBUTION STATS'));
  assert.ok(svgs[5].includes('THE ORCHARD I GREW THIS YEAR'));
  assert.ok(svgs[5].includes('stroke="#261505"'));
});
