/**
 * Unified Dark Teal & Orchard Accent theme utilities for all SVG cards.
 */

export const THEME = {
  bgStart: '#06181b',
  bgMid: '#0a292d',
  bgEnd: '#0e373c',
  panelBg: '#071f23',
  panelBorder: '#1b585d',
  cardBorder: '#21676c',
  textPrimary: '#f0fdfa',
  textSecondary: '#9ac8c5',
  textMuted: '#589795',
  tealBright: '#5eead4',
  tealMid: '#2dd4bf',
  tealDark: '#134e4a',
  emerald: '#10b981',
  emeraldBright: '#34d399',
  appleRed: '#ef4444',
  appleBright: '#fb7185',
  appleEmber: '#f97316',
  gold: '#fbbf24',
  goldDeep: '#d97706',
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
 * Render shared SVG `<defs>` gradients and rounded dark-teal card background.
 */
export function renderCardShell({ idPrefix, width, height, extraDefs = '', extraStyles = '' }) {
  return `
  <defs>
    <linearGradient id="${idPrefix}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${THEME.bgStart}" />
      <stop offset="52%" stop-color="${THEME.bgMid}" />
      <stop offset="100%" stop-color="${THEME.bgEnd}" />
    </linearGradient>
    <radialGradient id="${idPrefix}-glow-tr" cx="85%" cy="18%" r="55%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#06181b" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="${idPrefix}-glow-bl" cx="15%" cy="88%" r="48%">
      <stop offset="0%" stop-color="#ef4444" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#06181b" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="${idPrefix}-border" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2b7e83" />
      <stop offset="50%" stop-color="#194e53" />
      <stop offset="100%" stop-color="#28767b" />
    </linearGradient>
    ${extraDefs}
  </defs>
  <style>
    .sans { font-family: ${THEME.fontSans}; }
    .mono { font-family: ${THEME.fontMono}; }
    ${extraStyles}
  </style>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="url(#${idPrefix}-bg)" stroke="url(#${idPrefix}-border)" stroke-width="1.5" />
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="url(#${idPrefix}-glow-tr)" />
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="url(#${idPrefix}-glow-bl)" />
  <rect x="14" y="14" width="${width - 28}" height="${height - 28}" rx="13" fill="none" stroke="#1b595d" stroke-opacity="0.38" stroke-width="1" />
`;
}
