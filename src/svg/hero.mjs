/**
 * Hero Banner SVG generator matching the dark-teal profile card in the reference design.
 */

import { THEME, esc, truncate, renderCardShell } from './theme.mjs';

function renderFallbackAppleAvatar(cx, cy) {
  return `
    <g transform="translate(${cx}, ${cy})">
      <circle cx="0" cy="0" r="52" fill="#091d22" />
      <path d="M-2,-34 C2,-43 12,-46 18,-42 C13,-35 7,-32 -2,-34 Z" fill="#34d399" />
      <path d="M-2,-30 C-1,-38 2,-43 5,-46" stroke="#a16207" stroke-width="3.5" stroke-linecap="round" fill="none" />
      <path d="M-24,-14 C-32,-2 -28,22 -14,32 C-6,37 -1,33 0,33 C1,33 7,37 15,32 C29,22 32,-2 24,-14 C18,-23 6,-23 0,-18 C-6,-23 -18,-23 -24,-14 Z" fill="url(#hero-apple-grad)" />
      <!-- Glasses -->
      <rect x="-22" y="-12" width="18" height="14" rx="4" fill="#07181c" stroke="#f0fdfa" stroke-width="2.4" />
      <rect x="4" y="-12" width="18" height="14" rx="4" fill="#07181c" stroke="#f0fdfa" stroke-width="2.4" />
      <line x1="-4" y1="-6" x2="4" y2="-6" stroke="#f0fdfa" stroke-width="2.4" />
      <circle cx="-13" cy="-5" r="2.6" fill="#5eead4" />
      <circle cx="13" cy="-5" r="2.6" fill="#5eead4" />
      <!-- Pixel drip accent -->
      <rect x="-15" y="25" width="6" height="12" rx="2" fill="#fb923c" />
      <rect x="-3" y="28" width="5" height="14" rx="2" fill="#fbbf24" />
      <rect x="9" y="24" width="6" height="10" rx="2" fill="#f97316" />
    </g>
  `;
}

export function renderHeroSvg(stats, config) {
  const width = 900;
  const hasBio = Boolean(stats.profile.bio && stats.profile.bio.trim());
  const height = hasBio ? 240 : 218;
  const avatarCx = 104;
  const avatarCy = Math.round(height / 2);

  const heroLangs = (stats.languages || []).slice(0, config.maxHeroLanguages || 4);
  const pillY = hasBio ? 168 : 148;

  let pillX = 186;
  const pillsMarkup = heroLangs
    .map((lang) => {
      const label = esc(lang.name);
      const pillW = Math.max(76, Math.round(lang.name.length * 8.5 + 38));
      const markup = `
        <g transform="translate(${pillX}, ${pillY})">
          <rect x="0" y="0" width="${pillW}" height="30" rx="15" fill="#072226" fill-opacity="0.9" stroke="#246c71" stroke-width="1.2" />
          <circle cx="16" cy="15" r="4.5" fill="${esc(lang.color || THEME.tealMid)}" />
          <text x="27" y="19.5" class="sans" font-size="12.5" font-weight="600" fill="${THEME.textPrimary}">${label}</text>
        </g>
      `;
      pillX += pillW + 12;
      return markup;
    })
    .join('\n');

  const extraDefs = `
    <clipPath id="hero-avatar-clip">
      <circle cx="${avatarCx}" cy="${avatarCy}" r="52" />
    </clipPath>
    <linearGradient id="hero-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#5eead4" />
      <stop offset="65%" stop-color="#2dd4bf" />
      <stop offset="100%" stop-color="#fb7185" />
    </linearGradient>
    <linearGradient id="hero-apple-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ef4444" />
      <stop offset="60%" stop-color="#f97316" />
      <stop offset="100%" stop-color="#fbbf24" />
    </linearGradient>
  `;

  const avatarMarkup = stats.profile.avatarDataUri
    ? `<image href="${esc(stats.profile.avatarDataUri)}" x="${avatarCx - 52}" y="${avatarCy - 52}" width="104" height="104" clip-path="url(#hero-avatar-clip)" preserveAspectRatio="xMidYMid slice" />`
    : renderFallbackAppleAvatar(avatarCx, avatarCy);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(stats.profile.displayName)} GitHub Profile Banner">
  ${renderCardShell({ idPrefix: 'hero', width, height, extraDefs })}

  <!-- Subtle concentric radar rings on the right (matching reference aesthetic) -->
  <g opacity="0.16" stroke="#4fd1c5" fill="none">
    <circle cx="755" cy="110" r="46" stroke-width="1" />
    <circle cx="755" cy="110" r="78" stroke-width="1" />
    <circle cx="755" cy="110" r="110" stroke-width="0.9" stroke-dasharray="4 6" />
  </g>

  <!-- Subtle top-arc flourish above username -->
  <path d="M 188 46 Q 320 26 445 50" fill="none" stroke="#2dd4bf" stroke-opacity="0.22" stroke-width="1.2" />

  <!-- Avatar -->
  <circle cx="${avatarCx}" cy="${avatarCy}" r="56" fill="none" stroke="url(#hero-ring-grad)" stroke-width="2.6" />
  <circle cx="${avatarCx}" cy="${avatarCy}" r="61" fill="none" stroke="#2dd4bf" stroke-opacity="0.22" stroke-width="1" />
  ${avatarMarkup}

  <!-- Identity & Tagline -->
  <text x="186" y="54" class="mono" font-size="14" font-weight="600" letter-spacing="0.6" fill="${THEME.tealBright}">@${esc(stats.profile.username)}</text>
  <text x="186" y="96" class="sans" font-size="37" font-weight="800" fill="${THEME.textPrimary}">${esc(stats.profile.displayName)}</text>
  <text x="186" y="125" class="sans" font-size="16" font-weight="500" fill="${THEME.textSecondary}">${esc(truncate(stats.profile.tagline, 66))}</text>
  ${
    hasBio
      ? `<text x="186" y="149" class="sans" font-size="13" fill="${THEME.textMuted}">${esc(truncate(stats.profile.bio, 78))}</text>`
      : ''
  }

  <!-- Auto-ranked top language pills -->
  ${pillsMarkup}

  <!-- Top-right quick badge -->
  <g transform="translate(718, 30)">
    <rect x="0" y="0" width="150" height="28" rx="14" fill="#072226" stroke="#216468" stroke-width="1" />
    <circle cx="15" cy="14" r="4" fill="#ef4444" />
    <text x="26" y="18" class="mono" font-size="11" font-weight="600" fill="${THEME.tealBright}">ORCHARD LIVE</text>
  </g>

  <text x="${width - 28}" y="${height - 22}" text-anchor="end" class="mono" font-size="10.5" fill="${THEME.textMuted}">applesauce-00 • auto-synced</text>
</svg>
`;
}
