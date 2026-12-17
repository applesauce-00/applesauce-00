/**
 * Ranked Languages SVG generator across owned and collaborator repositories.
 */

import { THEME, esc, renderCardShell } from './theme.mjs';
import { formatBytes } from '../stats.mjs';

export function renderLanguagesSvg(stats) {
  const languages = stats.languages || [];
  const width = 900;
  const rowHeight = 42;
  const startY = 124;
  const height = Math.max(220, startY + Math.max(1, languages.length) * rowHeight + 44);

  // Stacked summary bar
  const barX = 38;
  const barY = 82;
  const barW = width - 76;
  let segX = barX;
  const segments = languages
    .map((lang, idx) => {
      const segW = idx === languages.length - 1
        ? Math.max(4, barX + barW - segX)
        : Math.max(4, (lang.percentage / 100) * barW);
      const rect = `<rect x="${segX.toFixed(1)}" y="${barY}" width="${segW.toFixed(1)}" height="12" fill="${esc(lang.color)}" />`;
      segX += segW;
      return rect;
    })
    .join('\n');

  const rowsMarkup =
    languages.length === 0
      ? `<text x="38" y="${startY + 28}" class="sans" font-size="14" fill="${THEME.textSecondary}">No language data found yet. Check repository visibility or token scopes.</text>`
      : languages
          .map((lang, idx) => {
            const y = startY + idx * rowHeight;
            const rankBadgeFill =
              lang.rank === 1
                ? '#451a03'
                : lang.rank === 2
                  ? '#0f2f33'
                  : lang.rank === 3
                    ? '#3b1518'
                    : '#082226';
            const rankBadgeStroke =
              lang.rank === 1
                ? THEME.gold
                : lang.rank === 2
                  ? THEME.tealBright
                  : lang.rank === 3
                    ? THEME.appleEmber
                    : '#1f5a5f';
            const rankTextColor =
              lang.rank === 1
                ? THEME.gold
                : lang.rank === 2
                  ? THEME.tealBright
                  : lang.rank === 3
                    ? '#fb923c'
                    : THEME.textSecondary;

            const trackX = 248;
            const trackW = 390;
            const fillW = Math.max(6, (lang.percentage / 100) * trackW);
            const splitParts = [];
            if (lang.ownedRepos > 0) splitParts.push(`${lang.ownedRepos} owned`);
            if (lang.collabRepos > 0) splitParts.push(`${lang.collabRepos} collab`);
            const repoMeta = splitParts.join(' • ') || `${lang.repoCount} repos`;

            return `
              <g transform="translate(38, ${y})">
                <rect x="0" y="4" width="38" height="24" rx="7" fill="${rankBadgeFill}" stroke="${rankBadgeStroke}" stroke-width="1.1" />
                <text x="19" y="20.5" text-anchor="middle" class="mono" font-size="12" font-weight="700" fill="${rankTextColor}">#${lang.rank}</text>

                <circle cx="58" cy="16" r="5.5" fill="${esc(lang.color)}" />
                <text x="72" y="21" class="sans" font-size="14.5" font-weight="700" fill="${THEME.textPrimary}">${esc(lang.name)}</text>

                <rect x="${trackX - 38}" y="10" width="${trackW}" height="12" rx="6" fill="#06191c" stroke="#184a4f" stroke-width="1" />
                <rect x="${trackX - 38}" y="10" width="${fillW.toFixed(1)}" height="12" rx="6" fill="${esc(lang.color)}" fill-opacity="0.92" />

                <text x="${trackX + trackW - 22}" y="20.5" class="mono" font-size="13" font-weight="700" fill="${THEME.textPrimary}">${lang.percentage.toFixed(1)}%</text>
                <text x="${width - 76}" y="20.5" text-anchor="end" class="mono" font-size="11.5" fill="${THEME.textMuted}">${esc(formatBytes(lang.bytes))} • ${esc(repoMeta)}</text>
              </g>
            `;
          })
          .join('\n');

  const extraDefs = `
    <clipPath id="lang-bar-clip">
      <rect x="${barX}" y="${barY}" width="${barW}" height="12" rx="6" />
    </clipPath>
  `;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Ranked Languages">
  ${renderCardShell({ idPrefix: 'lang', width, height, extraDefs })}

  <text x="38" y="44" class="mono" font-size="12" font-weight="700" letter-spacing="1.8" fill="${THEME.tealBright}">LANGUAGE HARVEST • RANKED</text>
  <text x="${width - 38}" y="44" text-anchor="end" class="sans" font-size="12" fill="${THEME.textMuted}">Across owned &amp; collaborator repositories</text>

  <rect x="${barX}" y="${barY}" width="${barW}" height="12" rx="6" fill="#071e22" />
  <g clip-path="url(#lang-bar-clip)">
    ${segments}
  </g>

  ${rowsMarkup}

  <text x="38" y="${height - 20}" class="mono" font-size="10.5" fill="${THEME.textMuted}">Ranked by total code bytes across active projects</text>
</svg>
`;
}
