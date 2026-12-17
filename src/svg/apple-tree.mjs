/**
 * Isometric Apple Tree Contribution Card SVG generator.
 * Replaces "Contribution City" with a live data-driven Apple Tree growing on an isometric orchard tile.
 */

import { THEME, esc, formatUtcTimestamp, renderCardShell } from './theme.mjs';

/**
 * Compute 12 monthly/4-week bucket intensities from the 52-week calendar.
 */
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
 * Render an isometric diamond grid base echoing the screenshot's isometric contribution grid.
 */
function renderIsometricOrchardBase(cx, cy, weeklyTotals) {
  // Isometric tile centered at (cx, cy), 12x12 mini grid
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

  // Subtle tile height side faces for isometric 3D slab feel
  const slabDepth = 14;
  const leftFace = `${pLeft.x},${pLeft.y} ${pBottom.x},${pBottom.y} ${pBottom.x},${pBottom.y + slabDepth} ${pLeft.x},${pLeft.y + slabDepth}`;
  const rightFace = `${pBottom.x},${pBottom.y} ${pRight.x},${pRight.y} ${pRight.x},${pRight.y + slabDepth} ${pBottom.x},${pBottom.y + slabDepth}`;
  const topFace = `${pTop.x},${pTop.y} ${pRight.x},${pRight.y} ${pBottom.x},${pBottom.y} ${pLeft.x},${pLeft.y}`;

  // Grid cells colored subtly by weekly contribution activity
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
          ? '#34d399'
          : count >= 6
            ? '#10b981'
            : count > 0
              ? '#115e59'
              : '#092b2e';
      const fillOpacity = count > 0 ? 0.55 : 0.42;
      cells.push(
        `<polygon points="${a.x.toFixed(1)},${a.y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)} ${d.x.toFixed(1)},${d.y.toFixed(1)} ${e.x.toFixed(1)},${e.y.toFixed(1)}" fill="${fill}" fill-opacity="${fillOpacity}" stroke="#1b595e" stroke-opacity="0.55" stroke-width="0.7" />`
      );
    }
  }

  return `
    <g>
      <ellipse cx="${cx}" cy="${cy + 14}" rx="178" ry="86" fill="#041113" fill-opacity="0.65" />
      <polygon points="${leftFace}" fill="#082427" stroke="#184d52" stroke-width="1" />
      <polygon points="${rightFace}" fill="#061b1e" stroke="#184d52" stroke-width="1" />
      <polygon points="${topFace}" fill="#0a2e32" stroke="#28797e" stroke-width="1.2" />
      ${cells.join('\n      ')}
      <!-- Soft mossy shadow directly beneath tree trunk -->
      <ellipse cx="${cx}" cy="${cy - 4}" rx="54" ry="24" fill="#041214" fill-opacity="0.55" />
    </g>
  `;
}

/**
 * Render an individual glowing apple with highlight and leaf.
 */
function renderApple(x, y, { isGold = false, radius = 8.5, delay = 0 } = {}) {
  const grad = isGold ? 'url(#tree-apple-gold)' : 'url(#tree-apple-red)';
  const glow = isGold ? '#fbbf24' : '#ef4444';
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
      <circle cx="0" cy="1" r="${(radius * 1.65).toFixed(1)}" fill="${glow}" fill-opacity="0.22" class="apple-pulse" style="animation-delay:${delay}s" />
      <path d="M 0 ${(-radius + 1).toFixed(1)} Q 2 ${(-radius - 5).toFixed(1)} 5 ${(-radius - 4).toFixed(1)}" stroke="#6ee7b7" stroke-width="1.5" stroke-linecap="round" fill="none" />
      <path d="M 1 ${(-radius - 2).toFixed(1)} C 5 ${(-radius - 6).toFixed(1)} 9 ${(-radius - 4).toFixed(1)} 7 ${(-radius).toFixed(1)} C 4 ${(-radius + 1).toFixed(1)} 2 ${(-radius).toFixed(1)} 1 ${(-radius - 2).toFixed(1)} Z" fill="#34d399" />
      <circle cx="0" cy="0" r="${radius.toFixed(1)}" fill="${grad}" />
      <ellipse cx="${(-radius * 0.32).toFixed(1)}" cy="${(-radius * 0.34).toFixed(1)}" rx="${(radius * 0.28).toFixed(1)}" ry="${(radius * 0.18).toFixed(1)}" fill="#ffffff" fill-opacity="0.48" transform="rotate(-28)" />
    </g>
  `;
}

export function renderAppleTreeSvg(stats) {
  const width = 900;
  const height = 430;
  const { totals, calendar, profile } = stats;
  const buckets = computeCanopyBuckets(calendar.weeklyTotals);

  const treeCx = 605;
  const baseCy = 320;

  // Canopy cluster anchor positions forming a rich orchard crown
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

  // Dynamic canopy fullness scales slightly with yearly contributions while staying balanced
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
        <ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${fill}" fill-opacity="0.92" stroke="#1b6b63" stroke-opacity="0.45" stroke-width="1" />
      `;
    })
    .join('\n');

  // Place apples on active weeks/canopy spots: up to 16 apples so it looks lush without clutter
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

  // Pick active weeks from calendar to decide how many & which apples are gold vs red
  const nonZeroWeeks = (calendar.weeklyTotals || []).filter((w) => w.total > 0);
  const appleCount = Math.max(6, Math.min(appleSlots.length, nonZeroWeeks.length || 8));
  const peakThreshold = Math.max(6, Math.round((totals.busiestDay?.count || 10) * 0.85));

  const applesMarkup = appleSlots
    .slice(0, appleCount)
    .map((slot, idx) => {
      const sampleWeek = nonZeroWeeks[Math.floor((idx * nonZeroWeeks.length) / appleCount)];
      const isGold = idx === 2 || idx === 7 || (sampleWeek && sampleWeek.total >= peakThreshold);
      const radius = isGold ? 9.5 : 8.2;
      return renderApple(treeCx + slot.dx, baseCy + slot.dy, {
        isGold,
        radius,
        delay: ((idx % 5) * 0.55).toFixed(2),
      });
    })
    .join('\n');

  // Two fallen apples resting on the isometric orchard grass
  const fallenApples = [
    renderApple(treeCx - 66, baseCy + 14, { isGold: false, radius: 6.8, delay: 0.4 }),
    renderApple(treeCx + 58, baseCy + 8, { isGold: true, radius: 7.0, delay: 1.2 }),
  ].join('\n');

  const extraDefs = `
    <linearGradient id="tree-trunk-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#3b261d" />
      <stop offset="55%" stop-color="#5c3a2b" />
      <stop offset="100%" stop-color="#2c1c15" />
    </linearGradient>
    <radialGradient id="tree-leaf-bright" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#34d399" />
      <stop offset="55%" stop-color="#0d9488" />
      <stop offset="100%" stop-color="#064e3b" />
    </radialGradient>
    <radialGradient id="tree-leaf-mid" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#2dd4bf" />
      <stop offset="60%" stop-color="#0f766e" />
      <stop offset="100%" stop-color="#063d3a" />
    </radialGradient>
    <radialGradient id="tree-leaf-deep" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#14b8a6" />
      <stop offset="60%" stop-color="#115e59" />
      <stop offset="100%" stop-color="#052e2b" />
    </radialGradient>
    <radialGradient id="tree-apple-red" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stop-color="#fda4af" />
      <stop offset="30%" stop-color="#ef4444" />
      <stop offset="100%" stop-color="#991b1b" />
    </radialGradient>
    <radialGradient id="tree-apple-gold" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stop-color="#fef08a" />
      <stop offset="35%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#b45309" />
    </radialGradient>
  `;

  const extraStyles = `
    @keyframes applePulse {
      0%, 100% { opacity: 0.18; transform: scale(1); }
      50% { opacity: 0.42; transform: scale(1.12); }
    }
    @keyframes sparkFloat {
      0%, 100% { opacity: 0.25; transform: translateY(0px); }
      50% { opacity: 0.85; transform: translateY(-6px); }
    }
    .apple-pulse { animation: applePulse 3.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .spark { animation: sparkFloat 4s ease-in-out infinite; }
  `;

  const busiestSuffix = totals.busiestDay?.date ? ` (${totals.busiestDay.date})` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Apple Tree Contributions for ${esc(profile.username)}">
  ${renderCardShell({ idPrefix: 'tree', width, height, extraDefs, extraStyles })}

  <!-- Left stats column (matching Contribution City layout) -->
  <text x="42" y="58" class="mono" font-size="12" font-weight="700" letter-spacing="2" fill="${THEME.tealBright}">ORCHARD CONTRIBUTIONS</text>
  <text x="42" y="114" class="sans" font-size="54" font-weight="800" fill="${THEME.textPrimary}">${esc(totals.totalContributions)}</text>
  <text x="42" y="140" class="sans" font-size="15.5" font-weight="500" fill="${THEME.textSecondary}">contributions in the last year</text>

  <g transform="translate(42, 174)">
    <text x="0" y="0" class="sans" font-size="14.5" font-weight="600" fill="${THEME.tealBright}">${esc(totals.activeDays)} active days</text>
    <text x="0" y="25" class="sans" font-size="14.5" font-weight="600" fill="${THEME.tealBright}">Busiest day: ${esc(totals.busiestDay?.count || 0)}<tspan class="mono" font-size="11.5" fill="${THEME.textMuted}">${esc(busiestSuffix)}</tspan></text>
    <text x="0" y="50" class="sans" font-size="14.5" font-weight="600" fill="${THEME.gold}">Current streak: ${esc(totals.currentStreak)}d <tspan fill="${THEME.textMuted}" font-weight="500">• Longest: ${esc(totals.longestStreak)}d</tspan></text>
  </g>

  <!-- Mini Orchard Legend -->
  <g transform="translate(42, 268)">
    <rect x="0" y="0" width="236" height="86" rx="10" fill="#061b1e" fill-opacity="0.72" stroke="#1b595d" stroke-width="1" />
    <circle cx="18" cy="22" r="5" fill="#10b981" />
    <text x="32" y="26" class="sans" font-size="12" fill="${THEME.textSecondary}">Canopy grows with weekly activity</text>
    <circle cx="18" cy="45" r="5" fill="#ef4444" />
    <text x="32" y="49" class="sans" font-size="12" fill="${THEME.textSecondary}">Red apples = active commit weeks</text>
    <circle cx="18" cy="68" r="5" fill="#fbbf24" />
    <text x="32" y="72" class="sans" font-size="12" fill="${THEME.textSecondary}">Golden apples = peak streak weeks</text>
  </g>

  <text x="42" y="388" class="mono" font-size="12" font-weight="600" fill="${THEME.tealBright}">@${esc(profile.username)}</text>
  <text x="42" y="406" class="sans" font-size="11" fill="${THEME.textMuted}">Orchard view: live GitHub GraphQL tree</text>

  <!-- Right side Isometric Orchard & Apple Tree -->
  ${renderIsometricOrchardBase(treeCx, baseCy, calendar.weeklyTotals)}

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
          fill="url(#tree-trunk-grad)" stroke="#24150f" stroke-width="1" />
    <!-- Primary Boughs -->
    <path d="M ${treeCx - 8} ${baseCy - 72} Q ${treeCx - 48} ${baseCy - 98} ${treeCx - 82} ${baseCy - 108}" stroke="#5c3a2b" stroke-width="9" stroke-linecap="round" fill="none" />
    <path d="M ${treeCx - 2} ${baseCy - 82} Q ${treeCx - 24} ${baseCy - 122} ${treeCx - 42} ${baseCy - 144}" stroke="#5c3a2b" stroke-width="8" stroke-linecap="round" fill="none" />
    <path d="M ${treeCx + 2} ${baseCy - 82} Q ${treeCx + 18} ${baseCy - 126} ${treeCx + 36} ${baseCy - 148}" stroke="#5c3a2b" stroke-width="8" stroke-linecap="round" fill="none" />
    <path d="M ${treeCx + 9} ${baseCy - 72} Q ${treeCx + 52} ${baseCy - 96} ${treeCx + 80} ${baseCy - 106}" stroke="#5c3a2b" stroke-width="9" stroke-linecap="round" fill="none" />
  </g>

  <!-- Lush Canopy Clusters -->
  <g>
    ${canopyClusters}
  </g>

  <!-- Apples hanging in canopy + fallen on orchard grass -->
  <g>
    ${applesMarkup}
    ${fallenApples}
  </g>

  <!-- Subtle orchard fireflies / sparks -->
  <g fill="#fbbf24">
    <circle cx="${treeCx - 145}" cy="${baseCy - 130}" r="2.2" class="spark" style="animation-delay:0.2s" />
    <circle cx="${treeCx + 138}" cy="${baseCy - 142}" r="2" fill="#5eead4" class="spark" style="animation-delay:1.1s" />
    <circle cx="${treeCx + 118}" cy="${baseCy - 45}" r="2.2" class="spark" style="animation-delay:1.8s" />
    <circle cx="${treeCx - 132}" cy="${baseCy - 52}" r="1.8" fill="#fb7185" class="spark" style="animation-delay:0.7s" />
  </g>

  <text x="${width - 36}" y="406" text-anchor="end" class="mono" font-size="11" fill="${THEME.textMuted}">Synced ${esc(formatUtcTimestamp(stats.generatedAt))}</text>
</svg>
`;
}
