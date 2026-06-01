<script>
  let { byDecade } = $props();

  const entries = $derived(
    Object.entries(byDecade)
      .map(([d, count]) => ({ decade: Number(d), count }))
      .filter(e => e.decade >= 1850 && e.decade <= 2020)
      .sort((a, b) => a.decade - b.decade)
  );
  const max = $derived(Math.max(...entries.map(e => e.count), 1));
</script>

<div class="chart">
  {#each entries as e}
    <div class="row">
      <span class="label">{e.decade}s</span>
      <div class="bar-wrap">
        <div class="bar" style="width: {(e.count / max) * 100}%"></div>
      </div>
      <span class="val">{e.count}</span>
    </div>
  {/each}
  <p class="note">Libraries with inception dates recorded in Wikidata — many older libraries lack this data.</p>
</div>

<style>
  .chart { font-size: 0.85rem; }
  .row { display: grid; grid-template-columns: 4rem 1fr 2.5rem; align-items: center; gap: 0.5rem; margin: 0.3rem 0; }
  .label { color: var(--base-text); font-weight: 500; }
  .bar-wrap { background: var(--base-bg-3); border-radius: 3px; height: 14px; }
  .bar { background: var(--primary-bg); height: 100%; border-radius: 3px; transition: width .5s ease; min-width: 2px; }
  .val { color: var(--base-text); font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; }
  .note { margin-top: 1rem; font-size: 0.75rem; color: var(--base-text-2); font-style: italic; }
</style>
