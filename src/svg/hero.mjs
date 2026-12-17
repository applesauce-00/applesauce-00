/**
 * Hero Banner SVG generator with scenic Apple Farm background (barn, orchard trees, fence, rolling hills).
 */

import { THEME, esc, truncate, renderCardShell, renderAppleDefs, renderPlumpApple } from './theme.mjs';

function renderFallbackAppleAvatar(cx, cy) {
  return `
    <g transform="translate(${cx}, ${cy})">
      <circle cx="0" cy="0" r="52" fill="#102115" />
      <path d="M-2,-34 C2,-43 12,-46 18,-42 C13,-35 7,-32 -2,-34 Z" fill="${THEME.green}" />
      <path d="M-2,-30 C-1,-38 2,-43 5,-46" stroke="${THEME.woodLight}" stroke-width="3.5" stroke-linecap="round" fill="none" />
      <path d="M-24,-14 C-32,-2 -28,22 -14,32 C-6,37 -1,33 0,33 C1,33 7,37 15,32 C29,22 32,-2 24,-14 C18,-23 6,-23 0,-18 C-6,-23 -18,-23 -24,-14 Z" fill="url(#hero-apple-grad)" />
      <rect x="-22" y="-12" width="18" height="14" rx="4" fill="#111d14" stroke="#f5faf2" stroke-width="2.4" />
      <rect x="4" y="-12" width="18" height="14" rx="4" fill="#111d14" stroke="#f5faf2" stroke-width="2.4" />
      <line x1="-4" y1="-6" x2="4" y2="-6" stroke="#f5faf2" stroke-width="2.4" />
      <circle cx="-13" cy="-5" r="2.6" fill="${THEME.green}" />
      <circle cx="13" cy="-5" r="2.6" fill="${THEME.green}" />
      <rect x="-15" y="25" width="6" height="12" rx="2" fill="#f59e0b" />
      <rect x="-3" y="28" width="5" height="14" rx="2" fill="${THEME.gold}" />
      <rect x="9" y="24" width="6" height="10" rx="2" fill="#ea580c" />
    </g>
  `;
}

function renderMiniFarmTree(x, y, scale = 1) {
  return `
    <g transform="translate(${x}, ${y}) scale(${scale})">
      <rect x="-4" y="0" width="8" height="30" rx="2" fill="${THEME.wood}" />
      <path d="M -2 8 L -11 -2 M 2 10 L 11 0" stroke="${THEME.wood}" stroke-width="3" stroke-linecap="round" />
      <circle cx="-13" cy="-8" r="15" fill="#357d47" />
      <circle cx="13" cy="-7" r="14" fill="#2e6e3e" />
      <circle cx="0" cy="-18" r="18" fill="${THEME.green}" />
      <circle cx="-4" cy="-21" r="11" fill="#74d18b" fill-opacity="0.35" />
      <!-- Plump orchard apples -->
      ${renderPlumpApple({ x: -11, y: -9, scale: 0.34, idPrefix: 'hero' })}
      ${renderPlumpApple({ x: 3, y: -20, scale: 0.36, idPrefix: 'hero' })}
      ${renderPlumpApple({ x: 12, y: -7, scale: 0.32, idPrefix: 'hero' })}
      ${renderPlumpApple({ x: -2, y: -6, scale: 0.31, idPrefix: 'hero' })}
    </g>
  `;
}

function renderAppleFarmBackdrop(width, height) {
  // Wooden fence posts & rails along the right-hand pasture slope
  const fencePosts = [512, 548, 584, 620, 656, 692, 728, 764, 800, 836, 872]
    .map((px, i) => {
      const py = 166 - Math.sin(i * 0.45) * 4;
      return `<rect x="${px}" y="${py.toFixed(1)}" width="4" height="22" rx="1" fill="#6e4326" />`;
    })
    .join('\n      ');

  return `
    <g clip-path="url(#hero-card-clip)">
      <!-- Warm yellow orchard sun & glow strictly behind hills, silo, barn, and trees -->
      <circle cx="748" cy="82" r="96" fill="url(#hero-farm-sun)" />
      <circle cx="748" cy="82" r="23" fill="url(#hero-farm-sun-disc)" />

      <!-- Soft orchard clouds -->
      <g fill="#5bc276" fill-opacity="0.09">
        <ellipse cx="628" cy="52" rx="38" ry="10" />
        <ellipse cx="652" cy="48" rx="24" ry="8" />
        <ellipse cx="826" cy="44" rx="34" ry="9" />
      </g>

      <!-- Far rolling orchard hill -->
      <path d="M 380 ${height} Q 545 112 718 134 T ${width + 20} 118 L ${width + 20} ${height} Z" fill="#1b3e24" />
      <path d="M 380 ${height} Q 545 112 718 134 T ${width + 20} 118" fill="none" stroke="${THEME.green}" stroke-opacity="0.28" stroke-width="1.4" />

      <!-- Rustic Red Apple Barn on the hill -->
      <g transform="translate(658, 86)">
        <!-- Silo beside barn -->
        <rect x="64" y="8" width="20" height="44" rx="2" fill="#8b5a34" />
        <path d="M 63 10 Q 74 -4 85 10 Z" fill="#a86f42" />
        <line x1="64" y1="22" x2="84" y2="22" stroke="#5d381e" stroke-width="1" />
        <line x1="64" y1="34" x2="84" y2="34" stroke="#5d381e" stroke-width="1" />
        <!-- Barn body -->
        <polygon points="6,24 34,4 62,24 62,54 6,54" fill="${THEME.red}" />
        <!-- Gambrel barn roof -->
        <polyline points="1,26 16,11 34,2 52,11 67,26" fill="none" stroke="#f5faf2" stroke-opacity="0.88" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <polygon points="4,25 17,12 34,4 51,12 64,25 60,27 34,8 8,27" fill="${THEME.redDeep}" />
        <!-- Warm loft window -->
        <rect x="29" y="15" width="10" height="9" rx="1.5" fill="${THEME.gold}" fill-opacity="0.88" stroke="#f5faf2" stroke-width="1" />
        <!-- Classic white X barn doors -->
        <rect x="21" y="31" width="26" height="23" fill="#9c222a" stroke="#f5faf2" stroke-opacity="0.85" stroke-width="1.4" />
        <line x1="34" y1="31" x2="34" y2="54" stroke="#f5faf2" stroke-opacity="0.85" stroke-width="1.3" />
        <line x1="21" y1="31" x2="34" y2="54" stroke="#f5faf2" stroke-opacity="0.65" stroke-width="1.1" />
        <line x1="34" y1="31" x2="21" y2="54" stroke="#f5faf2" stroke-opacity="0.65" stroke-width="1.1" />
        <line x1="34" y1="31" x2="47" y2="54" stroke="#f5faf2" stroke-opacity="0.65" stroke-width="1.1" />
        <line x1="47" y1="31" x2="34" y2="54" stroke="#f5faf2" stroke-opacity="0.65" stroke-width="1.1" />
      </g>

      <!-- Mid-ground orchard pasture hill -->
      <path d="M 310 ${height} Q 520 140 725 154 T ${width + 20} 146 L ${width + 20} ${height} Z" fill="#234f2f" />
      <path d="M 310 ${height} Q 520 140 725 154 T ${width + 20} 146" fill="none" stroke="${THEME.green}" stroke-opacity="0.45" stroke-width="1.5" />

      <!-- Orchard Apple Trees flanking the barn -->
      ${renderMiniFarmTree(586, 134, 1.05)}
      ${renderMiniFarmTree(786, 128, 1.15)}
      ${renderMiniFarmTree(854, 138, 0.92)}

      <!-- Wooden pasture fence -->
      <path d="M 510 173 Q 690 165 886 170" fill="none" stroke="#8b5a34" stroke-width="2.2" />
      <path d="M 510 181 Q 690 173 886 178" fill="none" stroke="#6e4326" stroke-width="2" />
      ${fencePosts}

      <!-- Foreground lush green orchard slope -->
      <path d="M 0 ${height - 22} Q 250 ${height - 46} 535 ${height - 26} T ${width} ${height - 34} L ${width} ${height} L 0 ${height} Z" fill="#15311d" />
      <path d="M 420 ${height} Q 660 ${height - 42} ${width} ${height - 24} L ${width} ${height} Z" fill="#1d4428" />
      <path d="M 420 ${height} Q 660 ${height - 42} ${width} ${height - 24}" fill="none" stroke="${THEME.green}" stroke-opacity="0.55" stroke-width="1.4" />

      <!-- Basket / apples resting in foreground grass -->
      <g transform="translate(744, ${height - 26})">
        <rect x="-11" y="2" width="22" height="12" rx="3" fill="#8b5a34" stroke="#5d381e" stroke-width="1" />
        <line x1="-11" y1="8" x2="11" y2="8" stroke="#5d381e" stroke-width="1" />
        ${renderPlumpApple({ x: -5, y: 1, scale: 0.38, idPrefix: 'hero' })}
        ${renderPlumpApple({ x: 1, y: -1, scale: 0.4, idPrefix: 'hero' })}
        ${renderPlumpApple({ x: 6, y: 1.5, scale: 0.36, idPrefix: 'hero' })}
      </g>

      <!-- Soft left-side readability gradient so text & avatar stay crisp -->
      <rect x="0" y="0" width="600" height="${height}" fill="url(#hero-readability)" />
    </g>
  `;
}

export function renderHeroSvg(stats, config) {
  const width = 900;
  const hasBio = Boolean(stats.profile.bio && stats.profile.bio.trim());
  const height = hasBio ? 248 : 228;
  const avatarCx = 103;
  const avatarCy = Math.round(height / 2);

  // Larger (~25% scaled up) segmental arched farmhouse window shape with 6px dark-wood frame
  const archLeft = avatarCx - 67;
  const archRight = avatarCx + 67;
  const archBottom = avatarCy + 72;
  const archShoulderY = avatarCy - 45;
  const archControlY = avatarCy - 90;
  const archPath = `M ${archLeft} ${archShoulderY} Q ${avatarCx} ${archControlY} ${archRight} ${archShoulderY} L ${archRight} ${archBottom} L ${archLeft} ${archBottom} Z`;
  const inset = 6;
  const innerArchPath = `M ${archLeft + inset} ${archShoulderY + 4} Q ${avatarCx} ${archControlY + 9} ${archRight - inset} ${archShoulderY + 4} L ${archRight - inset} ${archBottom - inset} L ${archLeft + inset} ${archBottom - inset} Z`;

  const heroLangs = (stats.languages || []).slice(0, config.maxHeroLanguages || 4);
  const pillY = hasBio ? 174 : 154;

  let pillX = 200;
  const pillsMarkup = heroLangs
    .map((lang) => {
      const label = esc(lang.name);
      const pillW = Math.max(78, Math.round(lang.name.length * 8.5 + 38));
      const markup = `
        <g transform="translate(${pillX}, ${pillY})">
          <rect x="0" y="0" width="${pillW}" height="30" rx="15" fill="#102316" fill-opacity="0.92" stroke="${THEME.green}" stroke-opacity="0.55" stroke-width="1.2" />
          <circle cx="16" cy="15" r="4.5" fill="${esc(lang.color || THEME.green)}" />
          <text x="27" y="19.5" class="sans" font-size="12.5" font-weight="600" fill="${THEME.textPrimary}">${label}</text>
        </g>
      `;
      pillX += pillW + 12;
      return markup;
    })
    .join('\n');

  const extraDefs = `
    <clipPath id="hero-avatar-clip">
      <path d="${innerArchPath}" />
    </clipPath>
    <pattern id="hero-wood-frame" width="16" height="30" patternUnits="userSpaceOnUse">
      <rect width="16" height="30" fill="#9e6b43" />
      <path d="M 3 0 Q 5 15 2 30" fill="none" stroke="#855733" stroke-opacity="0.55" stroke-width="1.2" />
      <path d="M 10 0 Q 8 15 11 30" fill="none" stroke="#855733" stroke-opacity="0.45" stroke-width="1" />
      <path d="M 14 0 Q 15 15 13 30" fill="none" stroke="#b37d53" stroke-opacity="0.35" stroke-width="0.9" />
    </pattern>
    <linearGradient id="hero-apple-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${THEME.red}" />
      <stop offset="65%" stop-color="#d9464f" />
      <stop offset="100%" stop-color="${THEME.gold}" />
    </linearGradient>
    ${renderAppleDefs('hero')}
    <radialGradient id="hero-farm-sun" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#d9c557" stop-opacity="0.58" />
      <stop offset="45%" stop-color="#d9c557" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#d9c557" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="hero-farm-sun-disc" cx="42%" cy="38%" r="65%">
      <stop offset="0%" stop-color="#efe18c" />
      <stop offset="65%" stop-color="#d9c557" />
      <stop offset="100%" stop-color="#c2ad3e" />
    </radialGradient>
    <linearGradient id="hero-readability" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${THEME.bgStart}" stop-opacity="0.86" />
      <stop offset="68%" stop-color="${THEME.bgStart}" stop-opacity="0.62" />
      <stop offset="100%" stop-color="${THEME.bgStart}" stop-opacity="0" />
    </linearGradient>
  `;

  const avatarMarkup = stats.profile.avatarDataUri
    ? `<image href="${esc(stats.profile.avatarDataUri)}" x="${archLeft}" y="${archShoulderY - 26}" width="${archRight - archLeft}" height="${archBottom - (archShoulderY - 26)}" clip-path="url(#hero-avatar-clip)" preserveAspectRatio="xMidYMid slice" />`
    : `<g clip-path="url(#hero-avatar-clip)" transform="translate(${avatarCx}, ${avatarCy + 4}) scale(1.22) translate(${-avatarCx}, ${-(avatarCy + 4)})">${renderFallbackAppleAvatar(avatarCx, avatarCy + 4)}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(stats.profile.displayName)} Apple Farm Profile Banner">
  ${renderCardShell({ idPrefix: 'hero', width, height, extraDefs, showMeadowBackdrop: false })}

  <!-- Apple Farm Scenery Backdrop -->
  ${renderAppleFarmBackdrop(width, height)}

  <!-- Subtle leaf branch flourish above username -->
  <path d="M 202 48 Q 328 30 444 50" fill="none" stroke="${THEME.green}" stroke-opacity="0.35" stroke-width="1.3" />
  <path d="M 444 50 C 450 44 458 45 459 50 C 454 54 448 53 444 50 Z" fill="${THEME.green}" fill-opacity="0.65" />

  <!-- Larger Arched Farmhouse Window Avatar Frame in warm oak wood (#9e6b43 with subtle grain) -->
  <path d="${archPath}" fill="url(#hero-wood-frame)" stroke="#754b2b" stroke-width="1.2" stroke-linejoin="round" />
  <path d="${innerArchPath}" fill="#141e17" />
  ${avatarMarkup}
  <path d="${innerArchPath}" fill="none" stroke="#754b2b" stroke-width="1" stroke-linejoin="round" />

  <!-- Identity & Tagline -->
  <text x="200" y="56" class="sans" font-size="14.5" font-weight="700" letter-spacing="0.4" fill="${THEME.green}">@${esc(stats.profile.username)}</text>
  <text x="200" y="99" class="display" font-size="37" fill="${THEME.textPrimary}">${esc(stats.profile.displayName)}</text>
  <text x="200" y="128" class="sans" font-size="16" font-weight="500" fill="${THEME.textSecondary}">${esc(truncate(stats.profile.tagline, 66))}</text>
  ${
    hasBio
      ? `<text x="200" y="152" class="sans" font-size="13" fill="${THEME.textMuted}">${esc(truncate(stats.profile.bio, 78))}</text>`
      : ''
  }

  <!-- Auto-ranked top language pills -->
  ${pillsMarkup}

  <!-- Top-right Apple Farm Badge -->
  <g transform="translate(748, 26)">
    <rect x="0" y="0" width="122" height="28" rx="14" fill="#102316" fill-opacity="0.9" stroke="${THEME.green}" stroke-opacity="0.6" stroke-width="1.1" />
    ${renderPlumpApple({ x: 17, y: 15.5, scale: 0.56, idPrefix: 'hero' })}
    <text x="32" y="18" class="mono" font-size="11" font-weight="700" fill="${THEME.green}">APPLE FARM</text>
  </g>

  <text x="${width - 28}" y="${height - 14}" text-anchor="end" class="mono" font-size="10.5" fill="${THEME.textSecondary}" fill-opacity="0.78">applesauce-00 • auto-synced</text>
</svg>
`;
}
