/**
 * Unified Apple Farm & Orchard theme utilities for all SVG cards.
 * Primary orchard green: #5bc276 | Primary apple red: #bd2d37
 */

export const THEME = {
  bgStart: '#0e1b12',
  bgMid: '#15291b',
  bgEnd: '#1d3824',
  panelBg: '#102115',
  panelBorder: '#2f5d3b',
  cardBorder: '#438555',
  textPrimary: '#f5faf2',
  textSecondary: '#c4ddc8',
  textMuted: '#86ae8e',
  green: '#5bc276',
  greenLight: '#88d99c',
  greenMid: '#3d9654',
  greenDeep: '#22522f',
  red: '#bd2d37',
  redLight: '#e05b64',
  redDeep: '#7d1b22',
  wood: '#7a4b2a',
  woodLight: '#a66b3f',
  woodDark: '#472a16',
  gold: '#f2c14e',
  goldDeep: '#c28b22',
  fontSans: "'Segoe UI', -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif",
  fontMono: "'JetBrains Mono', 'Fira Code', 'SFMono-Regular', Consolas, monospace",
};

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function truncate(str, maxLen) {
  const s = String(str ?? '').trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

export function formatUtcTimestamp(isoString) {
  const d = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(d.getTime())) return 'live';
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${hh}:${mm} UTC`;
}

/**
 * Render shared SVG `<defs>` gradients and rounded dark Apple Farm card background.
 */
export function renderCardShell({ idPrefix, width, height, extraDefs = '', extraStyles = '', showMeadowBackdrop = true }) {
  return `
  <defs>
    <clipPath id="${idPrefix}-card-clip">
      <rect x="2" y="2" width="${width - 4}" height="${height - 4}" rx="17" />
    </clipPath>
    <linearGradient id="${idPrefix}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${THEME.bgStart}" />
      <stop offset="52%" stop-color="${THEME.bgMid}" />
      <stop offset="100%" stop-color="${THEME.bgEnd}" />
    </linearGradient>
    <radialGradient id="${idPrefix}-glow-sun" cx="84%" cy="22%" r="54%">
      <stop offset="0%" stop-color="${THEME.green}" stop-opacity="0.16" />
      <stop offset="100%" stop-color="${THEME.bgStart}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="${idPrefix}-glow-apple" cx="14%" cy="88%" r="48%">
      <stop offset="0%" stop-color="${THEME.red}" stop-opacity="0.14" />
      <stop offset="100%" stop-color="${THEME.bgStart}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="${idPrefix}-border" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${THEME.green}" stop-opacity="0.85" />
      <stop offset="50%" stop-color="#2e5e3a" />
      <stop offset="100%" stop-color="${THEME.red}" stop-opacity="0.72" />
    </linearGradient>
    ${extraDefs}
  </defs>
  <style>
    .sans { font-family: ${THEME.fontSans}; }
    .mono { font-family: ${THEME.fontMono}; }
    ${extraStyles}
  </style>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="url(#${idPrefix}-bg)" stroke="url(#${idPrefix}-border)" stroke-width="1.6" />
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="url(#${idPrefix}-glow-sun)" />
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="url(#${idPrefix}-glow-apple)" />
  ${
    showMeadowBackdrop
      ? `<g clip-path="url(#${idPrefix}-card-clip)" opacity="0.22">
          <path d="M 0 ${height - 34} Q ${Math.round(width * 0.25)} ${height - 70} ${Math.round(width * 0.54)} ${height - 40} T ${width} ${height - 52} L ${width} ${height} L 0 ${height} Z" fill="#285835" />
          <path d="M 0 ${height - 16} Q ${Math.round(width * 0.35)} ${height - 46} ${Math.round(width * 0.72)} ${height - 20} T ${width} ${height - 26} L ${width} ${height} L 0 ${height} Z" fill="#1b3e24" />
        </g>`
      : ''
  }
  <rect x="13" y="13" width="${width - 26}" height="${height - 26}" rx="13" fill="none" stroke="${THEME.green}" stroke-opacity="0.22" stroke-width="1" />
`;
}
