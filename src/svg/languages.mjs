/**
 * Ranked Languages SVG generator in the warm Apple Farm theme (clean percentage-only layout).
 */

import { THEME, esc, renderCardShell } from './theme.mjs';

export function renderLanguagesSvg(stats) {
  const languages = stats.languages || [];
  const width = 900;
  const rowHeight = 42;
  const startY = 124;
  const height = Math.max(220, startY + Math.max(1, languages.length) * rowHeight + 44);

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
                ? '#3d2c0b'
                : lang.rank === 2
                  ? '#15331e'
                  : lang.rank === 3
                    ? '#3c1317'
                    : '#122417';
            const rankBadgeStroke =
              lang.rank === 1
                ? THEME.gold
                : lang.rank === 2
                  ? THEME.green
                  : lang.rank === 3
                    ? THEME.red
                    : '#2f5d3b';
            const rankTextColor =
              lang.rank === 1
                ? THEME.gold
                : lang.rank === 2
                  ? THEME.green
                  : lang.rank === 3
                    ? '#f08a90'
                    : THEME.textSecondary;

            const trackLocalX = 212;
            const trackW = 540;
            const fillW = Math.max(8, (lang.percentage / 100) * trackW);

            return `
              <g transform="translate(38, ${y})">
                <rect x="0" y="4" width="40" height="24" rx="8" fill="${rankBadgeFill}" stroke="${rankBadgeStroke}" stroke-width="1.2" />
                <text x="20" y="20.5" text-anchor="middle" class="sans" font-size="12.5" font-weight="700" fill="${rankTextColor}">#${lang.rank}</text>

                <circle cx="58" cy="16" r="5.5" fill="${esc(lang.color)}" />
                <text x="72" y="21" class="sans" font-size="15" font-weight="700" fill="${THEME.textPrimary}">${esc(lang.name)}</text>

                <rect x="${trackLocalX}" y="10" width="${trackW}" height="12" rx="6" fill="#0d1c11" stroke="#2a5435" stroke-width="1" />
                <rect x="${trackLocalX}" y="10" width="${fillW.toFixed(1)}" height="12" rx="6" fill="${esc(lang.color)}" fill-opacity="0.94" />

                <text x="${width - 76}" y="21" text-anchor="end" class="sans" font-size="14.5" font-weight="700" fill="${THEME.textPrimary}">${lang.percentage.toFixed(1)}%</text>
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

  <text x="38" y="45" class="display" font-size="14.5" letter-spacing="0.8" fill="${THEME.green}">LANGUAGE HARVEST • RANKED</text>
  <text x="${width - 38}" y="45" text-anchor="end" class="sans" font-size="12.5" font-weight="500" fill="${THEME.textMuted}">Across owned &amp; collaborator repositories</text>

  <rect x="${barX}" y="${barY}" width="${barW}" height="12" rx="6" fill="#0e1e13" />
  <g clip-path="url(#lang-bar-clip)">
    ${segments}
  </g>

  ${rowsMarkup}

  <text x="38" y="${height - 20}" class="sans" font-size="11" font-weight="500" fill="${THEME.textMuted}">Ranked across active orchard projects</text>
</svg>
`;
}
