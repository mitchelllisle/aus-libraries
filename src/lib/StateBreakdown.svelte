<script>
  let { byState, byStatePer100k } = $props();

  let mode = $state('total'); // 'total' | 'per100k'

  const ORDER = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'ACT', 'TAS', 'NT'];

  const entries = $derived(
    ORDER
      .filter(s => byState[s])
      .map(s => ({
        state: s,
        value: mode === 'per100k' ? (byStatePer100k[s] ?? 0) : byState[s],
      }))
  );

  const max = $derived(Math.max(...entries.map(e => e.value), 1));
</script>

<div class="chart">
  <div class="toggle">
    <button class:active={mode === 'total'} onclick={() => mode = 'total'}>Total libraries</button>
    <button class:active={mode === 'per100k'} onclick={() => mode = 'per100k'}>Per 100k people</button>
  </div>

  {#each entries as e}
    <div class="row">
      <span class="label">{e.state}</span>
      <div class="bar-wrap">
        <div class="bar" style="width: {(e.value / max) * 100}%"></div>
      </div>
      <span class="val">
        {mode === 'per100k' ? e.value.toFixed(1) : e.value}
        {mode === 'per100k' ? '' : ''}
      </span>
    </div>
  {/each}
</div>

<style>
  .chart { font-size: 0.85rem; }
  .toggle { display: flex; gap: 0.4rem; margin-bottom: 1rem; }
  .toggle button {
    padding: 0.3rem 0.8rem; font-size: 0.8rem; border: 1px solid var(--line);
    border-radius: 999px; background: transparent; color: var(--base-text-2); cursor: pointer;
    font-family: inherit;
  }
  .toggle button.active { background: var(--primary-bg); color: var(--primary-text); border-color: var(--primary-bg); }
  .row { display: grid; grid-template-columns: 3.5rem 1fr 4rem; align-items: center; gap: 0.5rem; margin: 0.35rem 0; }
  .label { color: var(--base-text); font-weight: 600; }
  .bar-wrap { background: var(--base-bg-3); border-radius: 3px; height: 14px; }
  .bar { background: var(--primary-bg); height: 100%; border-radius: 3px; transition: width .5s ease; min-width: 2px; }
  .val { color: var(--base-text); font-variant-numeric: tabular-nums; font-weight: 500; }
</style>
