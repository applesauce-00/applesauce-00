/**
 * Combined GitHub Contribution Stats, 52-Week Apple-Themed Calendar Heatmap & Recent Activity SVG.
 */

import { THEME, esc, truncate, formatUtcTimestamp, renderCardShell } from './theme.mjs';
import { formatShortDate } from '../stats.mjs';

function cellColorForLevel(level, count) {
  if (count <= 0 || level === 'NONE') return '#082327';
  if (level === 'FIRST_QUARTILE' || count <= 2) return '#0f5c58';
  if (level === 'SECOND_QUARTILE' || count <= 5) return '#10b981';
  if (level === 'THIRD_QUARTILE' || count <= 9) return '#f59e0b';
  return '#ef4444';
}

function renderMonthLabels(weeks, startX, cellStep, y) {
  const seen = new Set();
  const labels = [];
  for (let w = 0; w < weeks.length; w++) {
    const firstDate = weeks[w]?.contributionDays?.[0]?.date;
    if (!firstDate) continue;
    const d = new Date(`${firstDate}T00:00:00Z`);
    const monthKey = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
    if (!seen.has(monthKey) && d.getUTCDate() <= 7) {
      seen.add(monthKey);
      const label = d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
      labels.push(
        `<text x="${(startX + w * cellStep).toFixed(1)}" y="${y}" class="mono" font-size="10.5" fill="${THEME.textMuted}">${label}</text>`
      );
    }
  }
  return labels.join('\n');
}

export function renderActivitySvg(stats) {
  const width = 900;
  const recent = stats.recentActivity || [];
  const activityRowH = 30;
  const activityTopY = 342;
  const height = activityTopY + Math.max(1, recent.length) * activityRowH + 46;

  const { totals, calendar } = stats;

  // 1. Top 6 summary stat tiles
  const metricCards = [
    { label: 'COMMITS', value: totals.commits, accent: THEME.tealBright },
    { label: 'PULL REQUESTS', value: totals.prs, accent: THEME.emeraldBright },
    { label: 'ISSUES', value: totals.issues, accent: '#38bdf8' },
    { label: 'REVIEWS', value: totals.reviews, accent: '#c084fc' },
    { label: 'CURRENT STREAK', value: `${totals.currentStreak}d`, accent: THEME.gold },
    { label: 'LONGEST STREAK', value: `${totals.longestStreak}d`, accent: '#fb7185' },
  ];

  const tileW = 128;
  const tileGap = 11;
  const tilesMarkup = metricCards
    .map((m, i) => {
      const x = 38 + i * (tileW + tileGap);
      return `
        <g transform="translate(${x}, 68)">
          <rect x="0" y="0" width="${tileW}" height="62" rx="10" fill="#071e22" stroke="#1b595d" stroke-width="1" />
          <text x="12" y="21" class="mono" font-size="9.5" font-weight="700" letter-spacing="0.8" fill="${THEME.textMuted}">${esc(m.label)}</text>
          <text x="12" y="48" class="sans" font-size="22" font-weight="800" fill="${m.accent}">${esc(m.value)}</text>
        </g>
      `;
    })
    .join('\n');

  // 2. 52-week Apple-Themed Heatmap
  const weeks = (calendar.weeks || []).slice(-53);
  const calX = 72;
  const calY = 176;
  const cellSize = 11.5;
  const cellGap = 3.2;
  const step = cellSize + cellGap;

  const monthLabels = renderMonthLabels(weeks, calX, step, calY - 10);
  const weekdayLabels = [
    { row: 1, text: 'Mon' },
    { row: 3, text: 'Wed' },
    { row: 5, text: 'Fri' },
  ]
    .map(
      (item) =>
        `<text x="${calX - 10}" y="${(calY + item.row * step + 9).toFixed(1)}" text-anchor="end" class="mono" font-size="10" fill="${THEME.textMuted}">${item.text}</text>`
    )
    .join('\n');

  const heatmapCells = weeks
    .map((week, wIdx) => {
      const x = calX + wIdx * step;
      return (week.contributionDays || [])
        .map((day) => {
          const y = calY + Number(day.weekday || 0) * step;
          const count = Number(day.contributionCount || 0);
          const fill = cellColorForLevel(day.contributionLevel, count);
          return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cellSize}" height="${cellSize}" rx="2.6" fill="${fill}" stroke="#06181b" stroke-opacity="0.45" stroke-width="0.6"><title>${esc(day.date)}: ${count} contributions</title></rect>`;
        })
        .join('\n');
    })
    .join('\n');

  const legendColors = ['#082327', '#0f5c58', '#10b981', '#f59e0b', '#ef4444'];
  const legendMarkup = legendColors
    .map(
      (color, idx) =>
        `<rect x="${742 + idx * 16}" y="286" width="11.5" height="11.5" rx="2.6" fill="${color}" stroke="#194e53" stroke-width="0.6" />`
    )
    .join('\n');

  // 3. Recent Activity rows
  const recentMarkup =
    recent.length === 0
      ? `<text x="38" y="${activityTopY + 18}" class="sans" font-size="13" fill="${THEME.textMuted}">No recent repository activity available.</text>`
      : recent
          .map((repo, idx) => {
            const y = activityTopY + idx * activityRowH;
            const isDev = repo.role !== 'Owner';
            const dotColor = isDev ? '#ef4444' : '#2dd4bf';
            const langName = repo.primaryLanguage?.name || 'Code';
            const commitsText = `${repo.userCommits || 0} commits${repo.userPRs ? ` • ${repo.userPRs} PRs` : ''}`;
            return `
              <g transform="translate(38, ${y})">
                <rect x="0" y="0" width="${width - 76}" height="24" rx="6" fill="#071d21" fill-opacity="0.72" />
                <circle cx="14" cy="12" r="3.8" fill="${dotColor}" />
                <text x="26" y="16" class="mono" font-size="12" font-weight="600" fill="${THEME.textPrimary}">${esc(truncate(repo.nameWithOwner, 36))}</text>
                <text x="360" y="16" class="mono" font-size="11" fill="${isDev ? '#fda4af' : THEME.tealBright}">${isDev ? 'Developer' : 'Owner'}</text>
                <text x="470" y="16" class="sans" font-size="11.5" fill="${THEME.textSecondary}">${esc(langName)}</text>
                <text x="640" y="16" class="mono" font-size="11.5" fill="${THEME.textPrimary}">${esc(commitsText)}</text>
                <text x="${width - 88}" y="16" text-anchor="end" class="mono" font-size="11" fill="${THEME.textMuted}">${esc(formatShortDate(repo.pushedAt))}</text>
              </g>
            `;
          })
          .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Contribution Calendar and Activity">
  ${renderCardShell({ idPrefix: 'act', width, height })}

  <text x="38" y="44" class="mono" font-size="12" font-weight="700" letter-spacing="1.8" fill="${THEME.tealBright}">CONTRIBUTION STATS &amp; CALENDAR</text>
  <text x="${width - 38}" y="44" text-anchor="end" class="mono" font-size="11.5" fill="${THEME.textMuted}">${esc(totals.activeDays)} active days • busiest: ${esc(totals.busiestDay?.count || 0)}</text>

  ${tilesMarkup}

  <!-- Calendar Container -->
  <rect x="38" y="146" width="${width - 76}" height="162" rx="12" fill="#061a1d" fill-opacity="0.72" stroke="#184e53" stroke-width="1" />
  ${monthLabels}
  ${weekdayLabels}
  ${heatmapCells}

  <text x="54" y="295" class="mono" font-size="10.5" fill="${THEME.textMuted}">Orchard intensity: teal → emerald → gold → apple red</text>
  <text x="734" y="295" text-anchor="end" class="mono" font-size="10" fill="${THEME.textMuted}">Less</text>
  ${legendMarkup}
  <text x="826" y="295" class="mono" font-size="10" fill="${THEME.textMuted}">More</text>

  <!-- Recent Activity -->
  <text x="38" y="330" class="mono" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${THEME.tealBright}">RECENT ORCHARD ACTIVITY</text>
  ${recentMarkup}

  <text x="${width - 38}" y="${height - 16}" text-anchor="end" class="mono" font-size="10.5" fill="${THEME.textMuted}">Updated ${esc(formatUtcTimestamp(stats.generatedAt))}</text>
</svg>
`;
}
