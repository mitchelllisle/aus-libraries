<script>
  import { onMount } from 'svelte';
  import Header from './lib/Header.svelte';
  import LibraryMap from './lib/LibraryMap.svelte';
  import OpenedChart from './lib/OpenedChart.svelte';
  import StateBreakdown from './lib/StateBreakdown.svelte';
  import { meta, sections, services } from './data/copy.js';

  let libraries = $state([]);
  let summary = $state(null);

  onMount(async () => {
    const base = import.meta.env.BASE_URL;
    [libraries, summary] = await Promise.all([
      fetch(`${base}data/libraries.json`).then(r => r.json()),
      fetch(`${base}data/summary.json`).then(r => r.json()),
    ]);
  });
</script>

<Header />

<main>
  <!-- Hero -->
  <section class="section section-primary hero">
    <div class="container">
      <p class="kicker" style="color:var(--primary-text);opacity:.65;">{meta.kicker}</p>
      <h1>{meta.title}</h1>
      <p class="dek">{meta.dek}</p>
      {#if summary}
        <div class="stats-row">
          <div class="stat">
            <span class="stat-n">{summary.total.toLocaleString()}</span>
            <span class="stat-l">libraries mapped</span>
          </div>
          <div class="stat">
            <span class="stat-n">{Object.keys(summary.byState).filter(s => s !== 'Unknown').length}</span>
            <span class="stat-l">states & territories</span>
          </div>
          <div class="stat">
            <span class="stat-n">Free</span>
            <span class="stat-l">library card, always</span>
          </div>
        </div>
      {/if}
    </div>
  </section>

  <!-- Services -->
  <section class="section" id="services">
    <div class="container content">
      <p class="kicker">{sections[0].kicker}</p>
      <h2>{sections[0].heading}</h2>
      <p class="body-text">{sections[0].body}</p>
      <div class="services-grid">
        {#each services as s}
          <div class="service-card">
            <span class="icon">{s.icon}</span>
            <div>
              <strong>{s.label}</strong>
              <p>{s.desc}</p>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <!-- Map -->
  <section class="section section-alt" id="map">
    <div class="container content wide">
      <p class="kicker">{sections[1].kicker}</p>
      <h2>{sections[1].heading}</h2>
      <p class="body-text">{sections[1].body}</p>
      {#if libraries.length}
        <div class="chart-box">
          <LibraryMap {libraries} />
        </div>
      {:else}
        <div class="chart-box loading">Loading map…</div>
      {/if}
    </div>
  </section>

  <!-- Opened over time -->
  <section class="section" id="growth">
    <div class="container content">
      <p class="kicker">{sections[2].kicker}</p>
      <h2>{sections[2].heading}</h2>
      <p class="body-text">{sections[2].body}</p>
      {#if summary}
        <div class="chart-box">
          <OpenedChart byDecade={summary.byDecade} />
        </div>
      {/if}
    </div>
  </section>

  <!-- State breakdown -->
  <section class="section section-alt" id="states">
    <div class="container content">
      <p class="kicker">{sections[3].kicker}</p>
      <h2>{sections[3].heading}</h2>
      <p class="body-text">{sections[3].body}</p>
      {#if summary}
        <div class="chart-box">
          <StateBreakdown byState={summary.byState} byStatePer100k={summary.byStatePer100k} />
        </div>
      {/if}
    </div>
  </section>

  <!-- CTA -->
  <section class="section section-primary" id="cta">
    <div class="container content">
      <p class="kicker" style="color:var(--primary-text);opacity:.65;">{sections[4].kicker}</p>
      <h2 style="color:var(--primary-text);">{sections[4].heading}</h2>
      <p class="body-text" style="color:var(--primary-text);opacity:.85;max-width:560px;">{sections[4].body}</p>
      <div class="cta-links">
        <a href="https://www.slq.qld.gov.au/use-library/how-join/get-library-card" target="_blank" rel="noopener" class="cta-btn">QLD — Get a library card</a>
        <a href="https://www.sl.nsw.gov.au/public-library-services" target="_blank" rel="noopener" class="cta-btn">NSW — Find your library</a>
        <a href="https://www.publiclibrariesonline.org.au" target="_blank" rel="noopener" class="cta-btn">Find any library →</a>
      </div>
    </div>
  </section>

  <footer>
    <div class="container">
      <p>Data: <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a> (CC0) · Libraries are instances of Q7075 or subclasses with coordinates in Australia · Population data: ABS 2021 Census.</p>
    </div>
  </footer>
</main>

<style>
  main { min-height: 100dvh; }

  .hero h1 {
    font-size: clamp(2.2rem, 6vw, 4rem);
    color: var(--primary-text);
    margin: 0.5rem 0 1rem;
    line-height: 1.08;
  }
  .dek {
    font-size: clamp(1rem, 2.5vw, 1.15rem);
    color: var(--primary-text);
    opacity: 0.85;
    max-width: 640px;
    line-height: 1.65;
  }

  .stats-row { display: flex; gap: 2.5rem; margin-top: 2.5rem; flex-wrap: wrap; }
  .stat { display: flex; flex-direction: column; }
  .stat-n { font-size: 2.2rem; font-weight: 700; color: var(--primary-text); line-height: 1; }
  .stat-l { font-size: 0.8rem; color: var(--primary-text); opacity: 0.65; margin-top: 0.2rem; text-transform: uppercase; letter-spacing: 0.06em; }

  .content { max-width: 760px; }
  .content.wide { max-width: 900px; }
  h2 { font-size: clamp(1.6rem, 4vw, 2.4rem); margin: 0.4rem 0 1rem; color: var(--base-text); }
  .body-text { font-size: 1.05rem; line-height: 1.7; color: var(--base-text-2); max-width: 620px; }

  .services-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1rem;
    margin-top: 2rem;
  }
  .service-card {
    display: flex; gap: 0.85rem; align-items: flex-start;
    background: var(--base-bg-2); border: 1px solid var(--line);
    border-radius: var(--radius); padding: 1rem 1.1rem;
  }
  .icon { font-size: 1.4rem; flex-shrink: 0; margin-top: 0.1rem; }
  .service-card strong { display: block; font-size: 0.9rem; margin-bottom: 0.2rem; color: var(--base-text); }
  .service-card p { font-size: 0.82rem; color: var(--base-text-2); line-height: 1.5; margin: 0; }

  .chart-box { margin-top: 2rem; background: var(--base-bg); border: 1px solid var(--line); border-radius: var(--radius); padding: 1.5rem 2rem; }
  .loading { color: var(--base-text-2); font-size: 0.9rem; min-height: 120px; display: grid; place-items: center; }

  .cta-links { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem; }
  .cta-btn {
    padding: 0.7rem 1.4rem; background: var(--primary-text); color: var(--primary-bg);
    border-radius: var(--radius); font-weight: 600; font-size: 0.9rem;
    text-decoration: none; transition: opacity .15s;
  }
  .cta-btn:hover { opacity: 0.85; }

  footer {
    background: var(--base-bg-3);
    padding: 2rem 0;
    border-top: 1px solid var(--line);
    font-size: 0.85rem;
    color: var(--base-text-2);
    line-height: 1.6;
  }
  footer a { color: var(--accent); }

  @media (max-width: 600px) {
    .services-grid { grid-template-columns: 1fr; }
    .cta-links { flex-direction: column; }
    .chart-box { padding: 1rem; }
  }
</style>
