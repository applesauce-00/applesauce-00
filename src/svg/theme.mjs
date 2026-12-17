/**
 * Unified Apple Farm & Orchard theme utilities with embedded friendly fonts (Rowdies + Rubik).
 * Primary orchard green: #5bc276 | Primary apple red: #bd2d37
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FONTS_DIR = path.resolve(__dirname, '..', 'fonts');

function loadFontBase64(fileName) {
  try {
    return readFileSync(path.join(FONTS_DIR, fileName)).toString('base64');
  } catch {
    return '';
  }
}

const FONT_DATA = {
  rowdies700: loadFontBase64('rowdies-700.woff2'),
  rubik500: loadFontBase64('rubik-500.woff2'),
  rubik700: loadFontBase64('rubik-700.woff2'),
};

export const THEME = {
  bgStart: '#0e1b12',
  bgMid: '#15291b',
  bgEnd: '#1d3824',
  panelBg: '#102115',
  panelBorder: '#2f5d3b',
  cardBorder: '#db2e3a',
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
  fontDisplay: "'Rowdies', 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif",
  fontSans: "'Rubik', 'Trebuchet MS', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontMono: "'Rubik', 'Trebuchet MS', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

export function renderFontFaces({ includeDisplay = true, includeBody = true } = {}) {
  const rules = [];
  if (includeDisplay && FONT_DATA.rowdies700) {
    rules.push(`
    @font-face {
      font-family: 'Rowdies';
      font-style: normal;
      font-weight: 700;
      src: url(data:font/woff2;base64,${FONT_DATA.rowdies700}) format('woff2');
    }`);
  }
  if (includeBody && FONT_DATA.rubik500) {
    rules.push(`
    @font-face {
      font-family: 'Rubik';
      font-style: normal;
      font-weight: 500;
      src: url(data:font/woff2;base64,${FONT_DATA.rubik500}) format('woff2');
    }`);
  }
  if (includeBody && FONT_DATA.rubik700) {
    rules.push(`
    @font-face {
      font-family: 'Rubik';
      font-style: normal;
      font-weight: 700;
      src: url(data:font/woff2;base64,${FONT_DATA.rubik700}) format('woff2');
    }`);
  }
  return rules.join('\n');
}

export const APPLE_BODY_PATH =
  'M 0 -6.2 C -3.2 -9.2 -9.8 -8.2 -10.2 -0.8 C -10.6 5.8 -6.2 10.2 -2.2 9.6 C -0.8 9.4 -0.4 8.7 0 8.7 C 0.4 8.7 0.8 9.4 2.2 9.6 C 6.2 10.2 10.6 5.8 10.2 -0.8 C 9.8 -8.2 3.2 -9.2 0 -6.2 Z';

export const APPLE_LEAF_PATH =
  'M 0.2 -6.2 C 0.2 -11.4 -3.2 -13.6 -8.4 -13.0 C -8.0 -8.4 -4.4 -6.0 0.2 -6.2 Z';

export function renderAppleDefs(idPrefix) {
  return `
    <radialGradient id="${idPrefix}-apple-red" cx="65%" cy="36%" r="68%">
      <stop offset="0%" stop-color="#ff6b72" />
      <stop offset="46%" stop-color="${THEME.red}" />
      <stop offset="86%" stop-color="#a82042" />
      <stop offset="100%" stop-color="#7c1630" />
    </radialGradient>
    <radialGradient id="${idPrefix}-apple-gold" cx="65%" cy="36%" r="68%">
      <stop offset="0%" stop-color="#fef08a" />
      <stop offset="48%" stop-color="${THEME.gold}" />
      <stop offset="100%" stop-color="#ad6b12" />
    </radialGradient>
    <linearGradient id="${idPrefix}-apple-leaf" x1="15%" y1="15%" x2="88%" y2="88%">
      <stop offset="0%" stop-color="#a8e84c" />
      <stop offset="55%" stop-color="${THEME.green}" />
      <stop offset="100%" stop-color="#358f4d" />
    </linearGradient>
  `;
}

export function renderPlumpApple({ x, y, scale = 1, idPrefix, isGold = false, pulseDelay = null }) {
  const fill = isGold ? `url(#${idPrefix}-apple-gold)` : `url(#${idPrefix}-apple-red)`;
  const glow = isGold ? THEME.gold : THEME.red;
  const pulse =
    pulseDelay !== null
      ? `<circle cx="0" cy="1" r="14.5" fill="${glow}" fill-opacity="0.22" class="apple-pulse" style="animation-delay:${pulseDelay}s" />`
      : '';
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})">
      ${pulse}
      <path d="${APPLE_LEAF_PATH}" fill="url(#${idPrefix}-apple-leaf)" />
      <path d="${APPLE_BODY_PATH}" fill="${fill}" />
    </g>
  `;
}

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
 * Render shared SVG `<defs>` gradients, embedded friendly fonts, and rounded Apple Farm card background.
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
    ${extraDefs}
  </defs>
  <style>
    ${renderFontFaces({ includeDisplay: true, includeBody: true })}
    .display { font-family: ${THEME.fontDisplay}; font-weight: 700; }
    .sans { font-family: ${THEME.fontSans}; }
    .mono { font-family: ${THEME.fontSans}; }
    ${extraStyles}
  </style>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="url(#${idPrefix}-bg)" stroke="${THEME.cardBorder}" stroke-width="2" />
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
