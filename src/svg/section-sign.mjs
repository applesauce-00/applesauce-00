/**
 * Wooden Orchard Sign Banner SVG generator for README section headings.
 * Styled with chunky uppercase Rowdies Bold typography on a warm dark-wood & green farm plaque.
 */

import { THEME, esc, renderFontFaces } from './theme.mjs';

export function renderSectionSignSvg({ id, title }) {
  const width = 900;
  const height = 66;
  const safeId = `sign-${id}`;
  const upperTitle = String(title || '').toUpperCase();

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
  <defs>
    <linearGradient id="${safeId}-wood" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3d2415" />
      <stop offset="48%" stop-color="#51311c" />
      <stop offset="100%" stop-color="#2e1b0f" />
    </linearGradient>
    <linearGradient id="${safeId}-trim" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${THEME.green}" />
      <stop offset="50%" stop-color="${THEME.gold}" />
      <stop offset="100%" stop-color="${THEME.red}" />
    </linearGradient>
    <radialGradient id="${safeId}-apple" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#e86f78" />
      <stop offset="35%" stop-color="${THEME.red}" />
      <stop offset="100%" stop-color="#7a1820" />
    </radialGradient>
    <clipPath id="${safeId}-clip">
      <rect x="2" y="6" width="${width - 4}" height="54" rx="13" />
    </clipPath>
  </defs>
  <style>
    ${renderFontFaces({ includeDisplay: true, includeBody: false })}
    .sign-title { font-family: ${THEME.fontDisplay}; font-weight: 700; letter-spacing: 0.9px; }
  </style>

  <!-- Subtle wooden mounting posts peeking at bottom -->
  <rect x="52" y="54" width="12" height="10" rx="2" fill="#2c190d" />
  <rect x="${width - 64}" y="54" width="12" height="10" rx="2" fill="#2c190d" />

  <!-- Main Wooden Farm Plaque -->
  <rect x="2" y="6" width="${width - 4}" height="54" rx="13" fill="url(#${safeId}-wood)" stroke="url(#${safeId}-trim)" stroke-width="1.6" />

  <!-- Subtle wood-grain planks & green orchard moss tint -->
  <g clip-path="url(#${safeId}-clip)">
    <line x1="0" y1="22" x2="${width}" y2="22" stroke="#28160c" stroke-opacity="0.48" stroke-width="1.2" />
    <line x1="0" y1="44" x2="${width}" y2="44" stroke="#28160c" stroke-opacity="0.48" stroke-width="1.2" />
    <path d="M 140 15 Q 320 11 520 16 T 890 14" fill="none" stroke="#6f4629" stroke-opacity="0.28" stroke-width="1.4" />
    <path d="M 60 51 Q 290 55 540 49 T 880 53" fill="none" stroke="#6f4629" stroke-opacity="0.24" stroke-width="1.3" />
    <rect x="2" y="6" width="${width - 4}" height="54" fill="${THEME.green}" fill-opacity="0.06" />
  </g>

  <!-- Inner carved border -->
  <rect x="9" y="12" width="${width - 18}" height="42" rx="9" fill="none" stroke="#8b5a34" stroke-opacity="0.42" stroke-width="1" />

  <!-- Corner brass nails -->
  <circle cx="18" cy="20" r="2.3" fill="${THEME.gold}" fill-opacity="0.82" />
  <circle cx="18" cy="46" r="2.3" fill="${THEME.gold}" fill-opacity="0.82" />
  <circle cx="${width - 18}" cy="20" r="2.3" fill="${THEME.gold}" fill-opacity="0.82" />
  <circle cx="${width - 18}" cy="46" r="2.3" fill="${THEME.gold}" fill-opacity="0.82" />

  <!-- Left Apple & Leaf Orchard Crest -->
  <g transform="translate(46, 34)">
    <path d="M 0 -10 Q 2 -16 5 -15" stroke="#a66b3f" stroke-width="2" stroke-linecap="round" fill="none" />
    <path d="M 1 -12 C 6 -17 12 -15 10 -10 C 6 -9 3 -10 1 -12 Z" fill="${THEME.green}" />
    <circle cx="0" cy="0" r="10.5" fill="url(#${safeId}-apple)" />
    <ellipse cx="-3.5" cy="-3.5" rx="3" ry="1.8" fill="#ffffff" fill-opacity="0.42" transform="rotate(-28)" />
  </g>

  <!-- Carved shadow + Chunky Uppercase Rowdies Bold Title -->
  <text x="72" y="42.5" class="sign-title" font-size="22.5" fill="#1e1008" fill-opacity="0.72">${esc(upperTitle)}</text>
  <text x="72" y="41" class="sign-title" font-size="22.5" fill="${THEME.textPrimary}">${esc(upperTitle)}</text>

  <!-- Right subtle orchard leaf sprig -->
  <g transform="translate(${width - 52}, 33)">
    <path d="M -26 2 Q -8 -4 10 2" fill="none" stroke="${THEME.green}" stroke-opacity="0.65" stroke-width="1.6" stroke-linecap="round" />
    <path d="M -14 0 C -11 -7 -2 -8 0 -2 C -4 2 -10 2 -14 0 Z" fill="${THEME.green}" />
    <path d="M 2 0 C 6 -6 14 -6 16 -1 C 12 3 6 3 2 0 Z" fill="#88d99c" fill-opacity="0.85" />
    <circle cx="17" cy="2" r="3.4" fill="${THEME.red}" />
  </g>
</svg>
`;
}
