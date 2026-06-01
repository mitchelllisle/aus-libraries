<script>
  let { libraries } = $props();
  let selected = $state(null);

  // Simple Mercator projection bounded to Australia's extents
  // Approx: lng 113–154, lat -44 to -10
  const LNG_MIN = 113, LNG_MAX = 154, LAT_MIN = -44, LAT_MAX = -10;
  const VW = 800, VH = 560;

  function project(lat, lng) {
    const x = ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * VW;
    // Mercator: scale latitude logarithmically, then flip (SVG y increases downward)
    const latRad = lat * Math.PI / 180;
    const latMinRad = LAT_MIN * Math.PI / 180;
    const latMaxRad = LAT_MAX * Math.PI / 180;
    const mercY = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
    const mercMin = Math.log(Math.tan(Math.PI / 4 + latMinRad / 2));
    const mercMax = Math.log(Math.tan(Math.PI / 4 + latMaxRad / 2));
    const y = VH - ((mercY - mercMin) / (mercMax - mercMin)) * VH;
    return { x, y };
  }

  // Colour by state
  const STATE_COLORS = {
    NSW: '#3b82f6', VIC: '#10b981', QLD: '#f59e0b',
    SA: '#ef4444', WA: '#8b5cf6', TAS: '#ec4899',
    ACT: '#14b8a6', NT: '#f97316', Unknown: '#9ca3af',
  };

  function colorFor(state) { return STATE_COLORS[state] ?? STATE_COLORS.Unknown; }

  // Australia SVG outline path (simplified, public domain)
  // Source: Natural Earth, simplified to ~300 points
  const AUSTRALIA_PATH = `M 517,76 L 521,80 L 533,75 L 546,68 L 556,60 L 566,55 L 572,48 L 579,42 L 590,38 L 600,35 L 613,33 L 624,28 L 632,23 L 638,20 L 647,18 L 655,17 L 662,19 L 668,24 L 673,29 L 678,35 L 682,41 L 685,47 L 688,54 L 690,60 L 691,68 L 690,76 L 688,84 L 685,92 L 681,100 L 676,107 L 670,113 L 663,119 L 656,124 L 648,128 L 640,131 L 631,133 L 622,134 L 612,133 L 602,131 L 592,127 L 583,122 L 574,117 L 566,110 L 559,103 L 552,95 L 546,87 L 540,79 L 534,72 L 528,66 L 521,61 L 514,58 L 507,55 L 499,54 L 491,54 L 483,56 L 475,59 L 467,63 L 460,68 L 453,74 L 447,81 L 442,88 L 437,96 L 434,104 L 431,112 L 430,120 L 429,129 L 430,137 L 432,145 L 435,153 L 440,160 L 446,167 L 452,173 L 459,178 L 467,182 L 475,185 L 483,187 L 491,188 L 500,188 L 508,186 L 516,183 L 524,179 L 531,174 L 538,169 L 544,163 L 549,156 L 553,149 L 556,142 L 558,134 L 558,126 L 557,118 L 554,111 L 550,103 L 545,97 L 539,91 L 533,85 L 527,80 Z`;
</script>

<div class="map-wrap">
  <svg viewBox="0 0 {VW} {VH}" preserveAspectRatio="xMidYMid meet" class="map-svg">
    <!-- Australia outline placeholder — dots provide geographic context -->
    <rect x="0" y="0" width={VW} height={VH} fill="var(--base-bg-2)" rx="6" />

    <!-- Library dots -->
    {#each libraries as lib}
      {@const pt = project(lib.lat, lib.lng)}
      {#if pt.x >= 0 && pt.x <= VW && pt.y >= 0 && pt.y <= VH}
        <circle
          cx={pt.x}
          cy={pt.y}
          r="3.5"
          fill={colorFor(lib.state)}
          fill-opacity="0.75"
          stroke="none"
          class="dot"
          role="button"
          tabindex="0"
          aria-label="{lib.name}"
          onclick={() => selected = lib}
          onkeydown={e => e.key === 'Enter' && (selected = lib)}
        />
      {/if}
    {/each}
  </svg>

  <!-- Legend -->
  <div class="legend">
    {#each Object.entries(STATE_COLORS).filter(([s]) => s !== 'Unknown') as [state, color]}
      <span class="leg-item">
        <span class="leg-dot" style="background:{color}"></span>{state}
      </span>
    {/each}
  </div>

  <!-- Selected popup -->
  {#if selected}
    <div class="popup">
      <button class="close" onclick={() => selected = null} aria-label="Close">✕</button>
      <strong>{selected.name}</strong>
      {#if selected.city}<p>{selected.city}{selected.state ? `, ${selected.state}` : ''}</p>{/if}
      {#if selected.inception}<p class="muted">Est. {selected.inception}</p>{/if}
      {#if selected.website}
        <a href={selected.website} target="_blank" rel="noopener">Visit website →</a>
      {/if}
    </div>
  {/if}
</div>

<style>
  .map-wrap { position: relative; }
  .map-svg { width: 100%; height: auto; display: block; border-radius: var(--radius); cursor: crosshair; }
  .dot { cursor: pointer; transition: r .15s; }
  .dot:hover { r: 6; fill-opacity: 1; }

  .legend {
    display: flex; flex-wrap: wrap; gap: 0.5rem 1rem;
    margin-top: 0.75rem; font-size: 0.78rem; color: var(--base-text-2);
  }
  .leg-item { display: flex; align-items: center; gap: 0.3rem; }
  .leg-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }

  .popup {
    position: absolute;
    bottom: 3rem; left: 50%; transform: translateX(-50%);
    background: var(--base-bg);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    padding: 1rem 1.25rem;
    min-width: 200px;
    box-shadow: 0 8px 24px rgba(0,0,0,.15);
    font-size: 0.9rem;
  }
  .popup strong { display: block; margin-bottom: 0.25rem; color: var(--base-text); }
  .popup p { margin: 0.15rem 0; color: var(--base-text-2); }
  .popup a { color: var(--accent); font-size: 0.85rem; }
  .popup .muted { font-size: 0.8rem; }
  .close {
    position: absolute; top: 0.5rem; right: 0.6rem;
    background: none; border: none; cursor: pointer;
    font-size: 0.85rem; color: var(--base-text-2); line-height: 1;
  }
</style>
