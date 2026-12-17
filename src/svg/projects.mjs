/**
 * Unified Top Projects & External Developer Contributions Grid SVG generator.
 */

import { THEME, esc, truncate, renderCardShell } from './theme.mjs';

function splitDescription(text, lineMax = 48) {
  const clean = String(text || 'No repository description provided.').trim();
  if (clean.length <= lineMax) return [clean, ''];
  const cut = clean.lastIndexOf(' ', lineMax);
  const splitAt = cut > 20 ? cut : lineMax;
  const line1 = clean.slice(0, splitAt).trim();
  const line2 = truncate(clean.slice(splitAt).trim(), lineMax);
  return [line1, line2];
}

export function renderProjectsSvg(stats) {
  const repos = stats.topProjects || [];
  const width = 900;
  const cols = 2;
  const cardW = 402;
  const cardH = 132;
  const gapX = 20;
  const gapY = 18;
  const startX = 38;
  const startY = 78;

  const rows = Math.max(1, Math.ceil(repos.length / cols));
  const height = startY + rows * cardH + (rows - 1) * gapY + 42;

  const cardsMarkup =
    repos.length === 0
      ? `<text x="38" y="${startY + 30}" class="sans" font-size="14" fill="${THEME.textSecondary}">No public or allowlisted projects discovered yet.</text>`
      : repos
          .map((repo, idx) => {
            const col = idx % cols;
            const row = Math.floor(idx / cols);
            const x = startX + col * (cardW + gapX);
            const y = startY + row * (cardH + gapY);
            const isDev = repo.role !== 'Owner';

            const badgeW = isDev ? 82 : 64;
            const badgeBg = isDev ? '#3b1216' : '#092e30';
            const badgeStroke = isDev ? '#ef4444' : '#2dd4bf';
            const badgeColor = isDev ? '#fda4af' : '#5eead4';
            const badgeLabel = isDev ? 'Developer' : 'Owner';

            const titleText = repo.role === 'Owner' ? repo.name : repo.nameWithOwner;
            const [desc1, desc2] = splitDescription(repo.description, 48);
            const langName = repo.primaryLanguage?.name || 'Code';
            const langColor = repo.primaryLanguage?.color || THEME.tealMid;

            const contribParts = [];
            if ((repo.userCommits || 0) > 0) contribParts.push(`${repo.userCommits} commits`);
            if ((repo.userPRs || 0) > 0) contribParts.push(`${repo.userPRs} PRs`);
            const contribText = contribParts.join(' • ') || 'Active repo';

            return `
              <g transform="translate(${x}, ${y})">
                <rect x="0" y="0" width="${cardW}" height="${cardH}" rx="12" fill="#071e22" fill-opacity="0.88" stroke="${isDev ? '#3b4e54' : '#1d5b60'}" stroke-width="1.2" />
                ${isDev ? `<rect x="0" y="14" width="3.5" height="${cardH - 28}" rx="1.75" fill="#ef4444" />` : `<rect x="0" y="14" width="3.5" height="${cardH - 28}" rx="1.75" fill="#2dd4bf" />`}

                <text x="16" y="30" class="sans" font-size="14.5" font-weight="700" fill="${THEME.textPrimary}">${esc(truncate(titleText, 31))}</text>

                <g transform="translate(${cardW - badgeW - 14}, 14)">
                  <rect x="0" y="0" width="${badgeW}" height="22" rx="11" fill="${badgeBg}" stroke="${badgeStroke}" stroke-width="1" />
                  <text x="${badgeW / 2}" y="14.8" text-anchor="middle" class="mono" font-size="10.5" font-weight="700" fill="${badgeColor}">${badgeLabel}</text>
                </g>

                <text x="16" y="56" class="sans" font-size="12.2" fill="${THEME.textSecondary}">${esc(desc1)}</text>
                ${desc2 ? `<text x="16" y="74" class="sans" font-size="12.2" fill="${THEME.textSecondary}">${esc(desc2)}</text>` : ''}

                <line x1="16" y1="92" x2="${cardW - 16}" y2="92" stroke="#184b4f" stroke-opacity="0.7" stroke-width="1" />

                <circle cx="22" cy="112" r="4.5" fill="${esc(langColor)}" />
                <text x="33" y="116" class="sans" font-size="12" font-weight="600" fill="${THEME.textPrimary}">${esc(langName)}</text>

                <text x="${cardW - 16}" y="116" text-anchor="end" class="mono" font-size="11.5" fill="${isDev ? '#fda4af' : THEME.tealBright}">${esc(contribText)} • ★ ${esc(repo.stars || 0)}</text>
              </g>
            `;
          })
          .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Top Projects and Collaborator Contributions">
  ${renderCardShell({ idPrefix: 'proj', width, height })}

  <text x="38" y="44" class="mono" font-size="12" font-weight="700" letter-spacing="1.8" fill="${THEME.tealBright}">TOP ORCHARD PROJECTS</text>

  <!-- Legend -->
  <g transform="translate(650, 27)">
    <rect x="0" y="0" width="84" height="22" rx="11" fill="#092e30" stroke="#2dd4bf" stroke-width="1" />
    <text x="42" y="14.5" text-anchor="middle" class="mono" font-size="10.5" font-weight="600" fill="#5eead4">Owner</text>

    <rect x="94" y="0" width="118" height="22" rx="11" fill="#3b1216" stroke="#ef4444" stroke-width="1" />
    <text x="153" y="14.5" text-anchor="middle" class="mono" font-size="10.5" font-weight="600" fill="#fda4af">Developer Repo</text>
  </g>

  ${cardsMarkup}

  <text x="38" y="${height - 16}" class="mono" font-size="10.5" fill="${THEME.textMuted}">Includes owned repositories &amp; external projects contributed to as a developer</text>
</svg>
`;
}
