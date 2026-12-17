/**
 * Isometric Apple Tree Farm Card SVG generator.
 * Primary orchard green: #5bc276 | Primary apple red: #bd2d37
 */

import { THEME, esc, formatUtcTimestamp, renderCardShell } from './theme.mjs';

function computeCanopyBuckets(weeklyTotals = []) {
  const buckets = [];
  const totalWeeks = Math.max(1, weeklyTotals.length);
  const bucketCount = 12;
  for (let i = 0; i < bucketCount; i++) {
    const start = Math.floor((i * totalWeeks) / bucketCount);
    const end = Math.max(start + 1, Math.floor(((i + 1) * totalWeeks) / bucketCount));
    let sum = 0;
    let peak = 0;
    for (let w = start; w < end; w++) {
      const val = weeklyTotals[w]?.total || 0;
      sum += val;
      if (val > peak) peak = val;
    }
    buckets.push({ index: i, sum, peak });
  }
  const maxSum = Math.max(1, ...buckets.map((b) => b.sum));
  return buckets.map((b) => ({
    ...b,
    intensity: b.sum / maxSum,
  }));
}

/**
 * Render an isometric orchard grass plot with earthen soil sides and rustic wooden fence rails.
 */
function renderIsometricFarmPlot(cx, cy, weeklyTotals) {
  const cols = 12;
  const rows = 12;
  const stepX = 15;
  const stepY = 7.5;
  const topY = cy - rows * stepY;

  const project = (c, r) => ({
    x: cx + (c - r) * stepX,
    y: topY + (c + r) * stepY,
  });

  const pTop = project(0, 0);
  const pRight = project(cols, 0);
  const pBottom = project(cols, rows);
  const pLeft = project(0, rows);

  // Rich earthen soil slab depth beneath the green grass plot
  const slabDepth = 16;
  const leftFace = `${pLeft.x},${pLeft.y} ${pBottom.x},${pBottom.y} ${pBottom.x},${pBottom.y + slabDepth} ${pLeft.x},${pLeft.y + slabDepth}`;
  const rightFace = `${pBottom.x},${pBottom.y} ${pRight.x},${pRight.y} ${pRight.x},${pRight.y + slabDepth} ${pBottom.x},${pBottom.y + slabDepth}`;
  const topFace = `${pTop.x},${pTop.y} ${pRight.x},${pRight.y} ${pBottom.x},${pBottom.y} ${pLeft.x},${pLeft.y}`;

  // Pasture grid tiles driven by weekly contribution intensity
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const weekIdx = Math.min(
        Math.max(0, weeklyTotals.length - 1),
        Math.floor(((r * cols + c) / (rows * cols)) * weeklyTotals.length)
      );
      const count = weeklyTotals[weekIdx]?.total || 0;
      const a = project(c, r);
      const b = project(c + 1, r);
      const d = project(c + 1, r + 1);
      const e = project(c, r + 1);
      const fill =
        count >= 12
          ? THEME.green
          : count >= 6
            ? '#3e9655'
            : count > 0
              ? '#265c34'
              : '#17361f';
      const fillOpacity = count > 0 ? 0.65 : 0.55;
      cells.push(
        `<polygon points="${a.x.toFixed(1)},${a.y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)} ${d.x.toFixed(1)},${d.y.toFixed(1)} ${e.x.toFixed(1)},${e.y.toFixed(1)}" fill="${fill}" fill-opacity="${fillOpacity}" stroke="#2f6b3e" stroke-opacity="0.45" stroke-width="0.7" />`
      );
    }
  }

  // Rustic wooden fence posts along the two back edges of the isometric pasture
  const fenceBackLeft = [];
  const fenceBackRight = [];
  for (let i = 0; i <= cols; i += 3) {
    const ptL = project(0, i);
    fenceBackLeft.push(
      `<line x1="${ptL.x.toFixed(1)}" y1="${ptL.y.toFixed(1)}" x2="${ptL.x.toFixed(1)}" y2="${(ptL.y - 13).toFixed(1)}" stroke="${THEME.woodLight}" stroke-width="2.4" stroke-linecap="round" />`
    );
    const ptR = project(i, 0);
    fenceBackRight.push(
      `<line x1="${ptR.x.toFixed(1)}" y1="${ptR.y.toFixed(1)}" x2="${ptR.x.toFixed(1)}" y2="${(ptR.y - 13).toFixed(1)}" stroke="${THEME.wood}" stroke-width="2.4" stroke-linecap="round" />`
    );
  }

  return `
    <g>
      <ellipse cx="${cx}" cy="${cy + 16}" rx="180" ry="86" fill="#071009" fill-opacity="0.62" />
      <!-- Soil slab sides -->
      <polygon points="${leftFace}" fill="#59361e" stroke="#3b2313" stroke-width="1" />
      <polygon points="${rightFace}" fill="#422715" stroke="#3b2313" stroke-width="1" />
      <!-- Green meadow grass top -->
      <polygon points="${topFace}" fill="#1d4427" stroke="${THEME.green}" stroke-opacity="0.75" stroke-width="1.3" />
      ${cells.join('\n      ')}

      <!-- Back pasture wooden fence rails -->
      <line x1="${pTop.x}" y1="${pTop.y - 10}" x2="${pLeft.x}" y2="${pLeft.y - 10}" stroke="${THEME.woodLight}" stroke-width="1.6" />
      <line x1="${pTop.x}" y1="${pTop.y - 5}" x2="${pLeft.x}" y2="${pLeft.y - 5}" stroke="${THEME.wood}" stroke-width="1.5" />
      <line x1="${pTop.x}" y1="${pTop.y - 10}" x2="${pRight.x}" y2="${pRight.y - 10}" stroke="${THEME.wood}" stroke-width="1.6" />
      <line x1="${pTop.x}" y1="${pTop.y - 5}" x2="${pRight.x}" y2="${pRight.y - 5}" stroke="${THEME.woodDark}" stroke-width="1.5" />
      ${fenceBackLeft.join('\n      ')}
      ${fenceBackRight.join('\n      ')}

      <!-- Soft canopy shadow beneath trunk -->
      <ellipse cx="${cx}" cy="${cy - 4}" rx="56" ry="24" fill="#08140b" fill-opacity="0.52" />
    </g>
  `;
}

function renderApple(x, y, { isGold = false, radius = 8.5, delay = 0 } = {}) {
  const grad = isGold ? 'url(#tree-apple-gold)' : 'url(#tree-apple-red)';
  const glow = isGold ? THEME.gold : THEME.red;
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
      <circle cx="0" cy="1" r="${(radius * 1.6).toFixed(1)}" fill="${glow}" fill-opacity="0.24" class="apple-pulse" style="animation-delay:${delay}s" />
      <path d="M 0 ${(-radius + 1).toFixed(1)} Q 2 ${(-radius - 5).toFixed(1)} 5 ${(-radius - 4).toFixed(1)}" stroke="${THEME.woodLight}" stroke-width="1.5" stroke-linecap="round" fill="none" />
      <path d="M 1 ${(-radius - 2).toFixed(1)} C 5 ${(-radius - 6).toFixed(1)} 9 ${(-radius - 4).toFixed(1)} 7 ${(-radius).toFixed(1)} C 4 ${(-radius + 1).toFixed(1)} 2 ${(-radius).toFixed(1)} 1 ${(-radius - 2).toFixed(1)} Z" fill="${THEME.green}" />
      <circle cx="0" cy="0" r="${radius.toFixed(1)}" fill="${grad}" />
      <ellipse cx="${(-radius * 0.32).toFixed(1)}" cy="${(-radius * 0.34).toFixed(1)}" rx="${(radius * 0.28).toFixed(1)}" ry="${(radius * 0.18).toFixed(1)}" fill="#ffffff" fill-opacity="0.44" transform="rotate(-28)" />
    </g>
  `;
}

function getOrchardStage(totalContributions) {
  if (totalContributions >= 600) {
    return { label: 'GOLDEN ORCHARD', crates: 4, accent: THEME.gold };
  }
  if (totalContributions >= 300) {
    return { label: 'BOUNTIFUL HARVEST', crates: 3, accent: THEME.gold };
  }
  if (totalContributions >= 150) {
    return { label: 'THRIVING ORCHARD', crates: 2, accent: THEME.green };
  }
  if (totalContributions >= 50) {
    return { label: 'YOUNG APPLE TREE', crates: 1, accent: THEME.green };
  }
  return { label: 'SPROUTING SAPLING', crates: 0, accent: THEME.textSecondary };
}

function renderHarvestCrate(x, y, idx) {
  const goldCenter = idx % 2 === 0;
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
      <rect x="-14" y="2" width="28" height="15" rx="2.5" fill="${THEME.wood}" stroke="${THEME.woodDark}" stroke-width="1" />
      <line x1="-14" y1="9" x2="14" y2="9" stroke="${THEME.woodDark}" stroke-width="1.2" />
      ${renderApple(-6, 1, { isGold: false, radius: 5.0, delay: ((idx * 0.4) % 2).toFixed(2) })}
      ${renderApple(1, -1.5, { isGold: goldCenter, radius: 5.4, delay: (((idx + 1) * 0.5) % 2).toFixed(2) })}
      ${renderApple(8, 1.5, { isGold: false, radius: 4.8, delay: (((idx + 2) * 0.35) % 2).toFixed(2) })}
    </g>
  `;
}

export function renderAppleTreeSvg(stats) {
  const width = 900;
  const height = 430;
  const { totals, calendar, profile } = stats;
  const buckets = computeCanopyBuckets(calendar.weeklyTotals);
  const stage = getOrchardStage(totals.totalContributions || 0);

  const treeCx = 605;
  const baseCy = 320;

  const canopyAnchors = [
    { x: -96, y: -128, r: 44 },
    { x: -58, y: -162, r: 48 },
    { x: -8, y: -182, r: 52 },
    { x: 48, y: -166, r: 48 },
    { x: 92, y: -132, r: 44 },
    { x: -112, y: -96, r: 40 },
    { x: -64, y: -116, r: 46 },
    { x: -14, y: -134, r: 54 },
    { x: 38, y: -122, r: 48 },
    { x: 88, y: -96, r: 42 },
    { x: -34, y: -88, r: 42 },
    { x: 24, y: -88, r: 44 },
  ];

  const growthFactor = Math.min(1.08, 0.84 + Math.min(totals.totalContributions, 600) / 2500);

  const canopyClusters = canopyAnchors
    .map((anchor, idx) => {
      const bucket = buckets[idx % buckets.length];
      const scale = (0.86 + bucket.intensity * 0.24) * growthFactor;
      const rx = anchor.r * scale;
      const ry = anchor.r * 0.82 * scale;
      const x = treeCx + anchor.x;
      const y = baseCy + anchor.y;
      const fill =
        bucket.intensity > 0.65
          ? 'url(#tree-leaf-bright)'
          : bucket.intensity > 0.25
            ? 'url(#tree-leaf-mid)'
            : 'url(#tree-leaf-deep)';
      return `
        <ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${fill}" fill-opacity="0.94" stroke="#245c33" stroke-opacity="0.55" stroke-width="1" />
      `;
    })
    .join('\n');

  const appleSlots = [
    { dx: -90, dy: -118 },
    { dx: -52, dy: -156 },
    { dx: -16, dy: -180 },
    { dx: 36, dy: -164 },
    { dx: 82, dy: -124 },
    { dx: -104, dy: -88 },
    { dx: -58, dy: -112 },
    { dx: -8, dy: -136 },
    { dx: 44, dy: -118 },
    { dx: 90, dy: -90 },
    { dx: -30, dy: -88 },
    { dx: 20, dy: -86 },
    { dx: -72, dy: -136 },
    { dx: 12, dy: -158 },
    { dx: 64, dy: -142 },
    { dx: -34, dy: -128 },
  ];

  const nonZeroWeeks = (calendar.weeklyTotals || []).filter((w) => w.total > 0);
  const appleCount = Math.max(6, Math.min(appleSlots.length, nonZeroWeeks.length || 8));
  const peakThreshold = Math.max(6, Math.round((totals.busiestDay?.count || 10) * 0.85));

  const applesMarkup = appleSlots
    .slice(0, appleCount)
    .map((slot, idx) => {
      const sampleWeek = nonZeroWeeks[Math.floor((idx * nonZeroWeeks.length) / appleCount)];
      const isGold = idx === 2 || idx === 7 || (sampleWeek && sampleWeek.total >= peakThreshold);
      const radius = isGold ? 9.5 : 8.4;
      return renderApple(treeCx + slot.dx, baseCy + slot.dy, {
        isGold,
        radius,
        delay: ((idx % 5) * 0.55).toFixed(2),
      });
    })
    .join('\n');

  // Dynamic wooden harvest crates on the farm pasture scaling with yearly total
  const crateSlots = [
    { x: treeCx + 56, y: baseCy + 8 },
    { x: treeCx - 66, y: baseCy + 16 },
    { x: treeCx + 96, y: baseCy - 10 },
    { x: treeCx - 98, y: baseCy - 4 },
  ];
  const harvestCratesMarkup = crateSlots
    .slice(0, stage.crates)
    .map((slot, idx) => renderHarvestCrate(slot.x, slot.y, idx))
    .join('\n');
  const fallenApple =
    stage.crates < 2
      ? renderApple(treeCx - 66, baseCy + 14, { isGold: false, radius: 6.8, delay: 0.4 })
      : renderApple(treeCx - 24, baseCy + 24, { isGold: false, radius: 6.2, delay: 0.4 });

  const extraDefs = `
    <linearGradient id="tree-trunk-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#4e2f1b" />
      <stop offset="55%" stop-color="#7c4c2b" />
      <stop offset="100%" stop-color="#3b2313" />
    </linearGradient>
    <radialGradient id="tree-leaf-bright" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#85dd9b" />
      <stop offset="48%" stop-color="${THEME.green}" />
      <stop offset="100%" stop-color="#225731" />
    </radialGradient>
    <radialGradient id="tree-leaf-mid" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="${THEME.green}" />
      <stop offset="58%" stop-color="#388b4e" />
      <stop offset="100%" stop-color="#194224" />
    </radialGradient>
    <radialGradient id="tree-leaf-deep" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#47a860" />
      <stop offset="60%" stop-color="#2a6b3b" />
      <stop offset="100%" stop-color="#13331b" />
    </radialGradient>
    <radialGradient id="tree-apple-red" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stop-color="#eb737c" />
      <stop offset="32%" stop-color="${THEME.red}" />
      <stop offset="100%" stop-color="#6e141a" />
    </radialGradient>
    <radialGradient id="tree-apple-gold" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stop-color="#fef08a" />
      <stop offset="35%" stop-color="${THEME.gold}" />
      <stop offset="100%" stop-color="#a86d10" />
    </radialGradient>
  `;

  const extraStyles = `
    @keyframes applePulse {
      0%, 100% { opacity: 0.18; transform: scale(1); }
      50% { opacity: 0.42; transform: scale(1.12); }
    }
    @keyframes sparkFloat {
      0%, 100% { opacity: 0.28; transform: translateY(0px); }
      50% { opacity: 0.85; transform: translateY(-6px); }
    }
    .apple-pulse { animation: applePulse 3.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .spark { animation: sparkFloat 4s ease-in-out infinite; }
  `;

  const busiestSuffix = totals.busiestDay?.date ? ` (${totals.busiestDay.date})` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Apple Tree Farm Contributions for ${esc(profile.username)}">
  ${renderCardShell({ idPrefix: 'tree', width, height, extraDefs, extraStyles })}

  <!-- Top-right Orchard Growth Stage Badge -->
  <g transform="translate(606, 30)">
    <rect x="0" y="0" width="260" height="30" rx="15" fill="#0d1d12" fill-opacity="0.88" stroke="${stage.accent}" stroke-opacity="0.65" stroke-width="1.1" />
    <circle cx="16" cy="15" r="4.2" fill="${stage.accent}" />
    <text x="29" y="19" class="mono" font-size="10.8" font-weight="700" fill="${stage.accent}">${esc(stage.label)}<tspan fill="${THEME.textMuted}" font-weight="500"> • ${stage.crates} ${stage.crates === 1 ? 'crate' : 'crates'}</tspan></text>
  </g>

  <!-- Left stats column -->
  <text x="42" y="58" class="mono" font-size="12" font-weight="700" letter-spacing="2" fill="${THEME.green}">ORCHARD CONTRIBUTIONS</text>
  <text x="42" y="114" class="sans" font-size="54" font-weight="800" fill="${THEME.textPrimary}">${esc(totals.totalContributions)}</text>
  <text x="42" y="140" class="sans" font-size="15.5" font-weight="500" fill="${THEME.textSecondary}">contributions in the last year</text>

  <g transform="translate(42, 174)">
    <text x="0" y="0" class="sans" font-size="14.5" font-weight="600" fill="${THEME.green}">${esc(totals.activeDays)} active days</text>
    <text x="0" y="25" class="sans" font-size="14.5" font-weight="600" fill="${THEME.green}">Busiest day: ${esc(totals.busiestDay?.count || 0)}<tspan class="mono" font-size="11.5" fill="${THEME.textMuted}">${esc(busiestSuffix)}</tspan></text>
    <text x="0" y="50" class="sans" font-size="14.5" font-weight="600" fill="${THEME.gold}">Current streak: ${esc(totals.currentStreak)}d <tspan fill="${THEME.textMuted}" font-weight="500">• Longest: ${esc(totals.longestStreak)}d</tspan></text>
  </g>

  <!-- Mini Orchard Legend -->
  <g transform="translate(42, 260)">
    <rect x="0" y="0" width="248" height="104" rx="10" fill="#0d1d12" fill-opacity="0.78" stroke="${THEME.panelBorder}" stroke-width="1" />
    <circle cx="18" cy="21" r="5" fill="${THEME.green}" />
    <text x="32" y="25" class="sans" font-size="11.8" fill="${THEME.textSecondary}">Canopy grows with monthly activity</text>
    <circle cx="18" cy="43" r="5" fill="${THEME.red}" />
    <text x="32" y="47" class="sans" font-size="11.8" fill="${THEME.textSecondary}">Red apples = active commit weeks</text>
    <circle cx="18" cy="65" r="5" fill="${THEME.gold}" />
    <text x="32" y="69" class="sans" font-size="11.8" fill="${THEME.textSecondary}">Golden apples = peak streak weeks</text>
    <rect x="13" y="81" width="10" height="8" rx="1.5" fill="${THEME.woodLight}" />
    <text x="32" y="89" class="sans" font-size="11.8" fill="${THEME.textSecondary}">Extra crates unlock as totals grow</text>
  </g>

  <text x="42" y="388" class="mono" font-size="12" font-weight="700" fill="${THEME.green}">@${esc(profile.username)}</text>
  <text x="42" y="406" class="sans" font-size="11" fill="${THEME.textMuted}">Apple Farm view: live GitHub GraphQL tree</text>

  <!-- Right side Isometric Apple Farm Plot & Tree -->
  ${renderIsometricFarmPlot(treeCx, baseCy, calendar.weeklyTotals)}

  <!-- Tree Trunk & Roots -->
  <g>
    <path d="M ${treeCx - 16} ${baseCy - 4}
             Q ${treeCx - 34} ${baseCy + 6} ${treeCx - 50} ${baseCy + 10}
             Q ${treeCx - 22} ${baseCy + 10} ${treeCx - 8} ${baseCy + 3}
             Q ${treeCx} ${baseCy + 12} ${treeCx + 4} ${baseCy + 15}
             Q ${treeCx + 10} ${baseCy + 6} ${treeCx + 16} ${baseCy + 4}
             Q ${treeCx + 34} ${baseCy + 11} ${treeCx + 52} ${baseCy + 8}
             Q ${treeCx + 28} ${baseCy + 1} ${treeCx + 15} ${baseCy - 6}
             L ${treeCx + 12} ${baseCy - 86}
             L ${treeCx - 12} ${baseCy - 86} Z"
          fill="url(#tree-trunk-grad)" stroke="#2e1b0e" stroke-width="1" />
    <path d="M ${treeCx - 8} ${baseCy - 72} Q ${treeCx - 48} ${baseCy - 98} ${treeCx - 82} ${baseCy - 108}" stroke="#6f4325" stroke-width="9" stroke-linecap="round" fill="none" />
    <path d="M ${treeCx - 2} ${baseCy - 82} Q ${treeCx - 24} ${baseCy - 122} ${treeCx - 42} ${baseCy - 144}" stroke="#6f4325" stroke-width="8" stroke-linecap="round" fill="none" />
    <path d="M ${treeCx + 2} ${baseCy - 82} Q ${treeCx + 18} ${baseCy - 126} ${treeCx + 36} ${baseCy - 148}" stroke="#6f4325" stroke-width="8" stroke-linecap="round" fill="none" />
    <path d="M ${treeCx + 9} ${baseCy - 72} Q ${treeCx + 52} ${baseCy - 96} ${treeCx + 80} ${baseCy - 106}" stroke="#6f4325" stroke-width="9" stroke-linecap="round" fill="none" />
  </g>

  <!-- Lush Green Apple Tree Canopy -->
  <g>
    ${canopyClusters}
  </g>

  <!-- Apples hanging in canopy + dynamic harvest crates on farm grass -->
  <g>
    ${applesMarkup}
    ${fallenApple}
    ${harvestCratesMarkup}
  </g>

  <!-- Warm orchard fireflies -->
  <g fill="${THEME.gold}">
    <circle cx="${treeCx - 145}" cy="${baseCy - 130}" r="2.2" class="spark" style="animation-delay:0.2s" />
    <circle cx="${treeCx + 138}" cy="${baseCy - 142}" r="2" fill="${THEME.green}" class="spark" style="animation-delay:1.1s" />
    <circle cx="${treeCx + 118}" cy="${baseCy - 45}" r="2.2" class="spark" style="animation-delay:1.8s" />
    <circle cx="${treeCx - 132}" cy="${baseCy - 52}" r="1.8" fill="${THEME.redLight}" class="spark" style="animation-delay:0.7s" />
  </g>

  <text x="${width - 36}" y="406" text-anchor="end" class="mono" font-size="11" fill="${THEME.textMuted}">Synced ${esc(formatUtcTimestamp(stats.generatedAt))}</text>
</svg>
`;
}
