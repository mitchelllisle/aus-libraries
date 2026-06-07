<script>
  let { data } = $props();
  // data: { national: [{year, visits, members, webVisits}], QLD: {...}, NSW: {...} }

  const national = $derived((data?.national ?? []).sort((a,b) => a.year.localeCompare(b.year)));

  // QLD time series — keyed by financial year string
  const qldYears = $derived(
    Object.entries(data?.QLD ?? {})
      .map(([year, v]) => ({ year, visits: v?.visits ?? 0, members: v?.members ?? 0 }))
      .sort((a,b) => a.year.localeCompare(b.year))
  );

  let metric = $state('visits'); // 'visits' | 'members'

  const nationalMax = $derived(Math.max(...national.map(d => d[metric] ?? 0), 1));
  const qldMax = $derived(Math.max(...qldYears.map(d => d[metric] ?? 0), 1));

  function fmt(n) {
    if (!n) return '—';
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K';
    return n.toLocaleString();
  }
</script>

<div class="trends">
  <div class="toggle">
    <button class:active={metric === 'visits'}  onclick={() => metric = 'visits'}>Physical visits</button>
    <button class:active={metric === 'members'} onclick={() => metric = 'members'}>Members</button>
  </div>

  <div class="panels">
    <!-- National 5-year -->
    <div class="panel">
      <h4>Australia-wide <span class="src">(ALIA 2022–23 report)</span></h4>
      <div class="bars">
        {#each national as d}
          <div class="col">
            <span class="tip">{fmt(d[metric])}</span>
            <div class="bar" style="height:{((d[metric] ?? 0) / nationalMax) * 100}%"></div>
            <span class="xlbl">{d.year.replace('-', '–').slice(-5)}</span>
          </div>
        {/each}
      </div>
      {#if metric === 'visits'}
        <p class="note">COVID-19 closures cut physical visits from 111M (2018–19) to 58M (2020–21) — a 48% drop. Recovery reached 79M by 2022–23.</p>
      {:else}
        <p class="note">Membership held remarkably steady through COVID, only dipping ~9% before stabilising — suggesting people kept their cards even when buildings were closed.</p>
      {/if}
    </div>

    <!-- QLD 12-year -->
    <div class="panel">
      <h4>Queensland (2010–2022) <span class="src">(data.qld.gov.au)</span></h4>
      <div class="bars">
        {#each qldYears as d}
          <div class="col">
            <span class="tip">{fmt(d[metric])}</span>
            <div class="bar" style="height:{(d[metric] / qldMax) * 100}%"></div>
            <span class="xlbl">{d.year.slice(-2)}'</span>
          </div>
        {/each}
      </div>
      {#if metric === 'visits'}
        <p class="note">QLD visits peaked at 22.3M in 2014–15, then gently declined pre-COVID before the pandemic halved them. By 2021–22 recovery was underway but still 40% below peak.</p>
      {:else}
        <p class="note">QLD membership has been essentially flat at ~2M since 2010 — even as visits fluctuated wildly. Libraries retained their members.</p>
      {/if}
    </div>
  </div>
</div>

<style>
  .trends { font-size: 0.85rem; }
  .toggle { display: flex; gap: 0.4rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
  .toggle button {
    padding: 0.35rem 1rem; font-size: 0.8rem; border: 1px solid var(--line);
    border-radius: 999px; background: transparent; color: var(--base-text-2);
    cursor: pointer; font-family: inherit; transition: all .15s;
  }
  .toggle button.active { background: var(--primary-bg); color: var(--primary-text); border-color: var(--primary-bg); }

  .panels { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
  @media (max-width: 680px) { .panels { grid-template-columns: 1fr; } }

  .panel h4 { font-size: 0.82rem; font-weight: 600; color: var(--base-text); margin-bottom: 1rem; }
  .src { font-weight: 400; color: var(--base-text-2); }

  .bars {
    display: flex; align-items: flex-end; gap: 3px; height: 120px;
    border-bottom: 1px solid var(--line); padding-bottom: 4px; margin-bottom: 0.5rem;
  }
  .col { display: flex; flex-direction: column; align-items: center; flex: 1; position: relative; }
  .col:hover .tip { opacity: 1; }
  .tip {
    position: absolute; top: -22px; font-size: 0.65rem; white-space: nowrap;
    color: var(--base-text-2); opacity: 0; transition: opacity .15s; pointer-events: none;
  }
  .bar {
    width: 100%; background: var(--primary-bg); border-radius: 2px 2px 0 0;
    min-height: 2px; transition: height .4s ease;
  }
  .xlbl { font-size: 0.6rem; color: var(--base-text-2); margin-top: 4px; }

  .note { margin-top: 0.75rem; font-size: 0.78rem; color: var(--base-text-2); line-height: 1.5; }
</style>
