<script>
  import { onMount } from 'svelte';
  import Header from './lib/Header.svelte';
  import LibraryMap from './lib/LibraryMap.svelte';
  import OpenedChart from './lib/OpenedChart.svelte';
  import StateBreakdown from './lib/StateBreakdown.svelte';
  import NationalTrends from './lib/NationalTrends.svelte';
  import FeaturedLibraries from './lib/FeaturedLibraries.svelte';
  import { meta, story, services, sections } from './data/copy.js';

  let libraries = $state([]);
  let summary = $state(null);
  let trends = $state(null);
  let photos = $state([]);

  onMount(async () => {
    const base = import.meta.env.BASE_URL;
    [libraries, summary, trends, photos] = await Promise.all([
      fetch(`${base}data/libraries.json`).then(r => r.json()),
      fetch(`${base}data/summary.json`).then(r => r.json()),
      fetch(`${base}data/state-trends.json`).then(r => r.json()).catch(() => null),
      fetch(`${base}data/featured-photos.json`).then(r => r.json()).catch(() => []),
    ]);
  });
</script>

<Header />

<main>

  <!-- ── Hero ──────────────────────────────────────────────────────────────── -->
  <section class="section section-primary hero">
    <div class="container">
      <p class="kicker faint">{meta.kicker}</p>
      <h1>{meta.title}</h1>
      <p class="dek">{meta.dek}</p>
      {#if summary}
        <div class="stats-row">
          <div class="stat">
            <span class="stat-n">{summary.total.toLocaleString()}</span>
            <span class="stat-l">libraries mapped</span>
          </div>
          <div class="stat">
            <span class="stat-n">170</span>
            <span class="stat-l">years of history</span>
          </div>
          <div class="stat">
            <span class="stat-n">Free</span>
            <span class="stat-l">always, to everyone</span>
          </div>
        </div>
      {/if}
    </div>
  </section>

  <!-- ── Chapter 1: Privacy ────────────────────────────────────────────────── -->
  <section class="section" id="privacy">
    <div class="container content">
      <p class="kicker">{story.privacy.kicker}</p>
      <h2>{story.privacy.heading}</h2>
      {#each story.privacy.body as para}
        <p class="body-text">{@html para}</p>
      {/each}
      <div class="pullquote">
        <blockquote>
          "The freedom to read what you want, without record or judgement, is one of the last truly free things a public institution offers."
        </blockquote>
      </div>
    </div>
  </section>

  <!-- ── Chapter 2: Overview + Map ─────────────────────────────────────────── -->
  <section class="section section-alt" id="overview">
    <div class="container content wide">
      <p class="kicker">{story.overview.kicker}</p>
      <h2>{story.overview.heading}</h2>
      {#each story.overview.body as para}
        <p class="body-text">{para}</p>
      {/each}
    </div>
  </section>

  <!-- Map -->
  <section class="section section-map" id="map">
    <div class="container content wide">
      <p class="kicker">{sections[0].kicker}</p>
      <h2>{sections[0].heading}</h2>
      <p class="body-text">{sections[0].body}</p>
      {#if libraries.length}
        <div class="chart-box">
          <LibraryMap {libraries} />
        </div>
      {:else}
        <div class="chart-box loading">Loading map…</div>
      {/if}
    </div>
  </section>

  <!-- State + decade breakdown -->
  <section class="section" id="states">
    <div class="container content wide">
      <div class="two-col">
        <div>
          <p class="kicker">{sections[2].kicker}</p>
          <h2>{sections[2].heading}</h2>
          <p class="body-text">{sections[2].body}</p>
          {#if summary}
            <div class="chart-box">
              <StateBreakdown byState={summary.byState} byStatePer100k={summary.byStatePer100k} />
            </div>
          {/if}
        </div>
        <div>
          <p class="kicker">{sections[1].kicker}</p>
          <h2>{sections[1].heading}</h2>
          <p class="body-text">{sections[1].body}</p>
          {#if summary}
            <div class="chart-box">
              <OpenedChart byDecade={summary.byDecade} />
            </div>
          {/if}
        </div>
      </div>
    </div>
  </section>

  <!-- Featured state libraries -->
  <section class="section section-alt" id="featured">
    <div class="container content wide">
      <p class="kicker">The great ones</p>
      <h2>One per state — the flagship libraries</h2>
      <p class="body-text">Every state and territory has a flagship institution. These are the places that hold the nation's memory — rare manuscripts, colonial records, First Nations oral histories — alongside a café, free WiFi, and a reading room open to anyone who walks through the door.</p>
      {#if photos.length}
        <div class="featured-wrap">
          <FeaturedLibraries {photos} />
        </div>
      {:else}
        <div class="chart-box loading">Loading…</div>
      {/if}
    </div>
  </section>

  <!-- ── Chapter 3: Internet ───────────────────────────────────────────────── -->
  <section class="section section-primary" id="internet">
    <div class="container content">
      <p class="kicker faint">{story.internet.kicker}</p>
      <h2 class="light">{story.internet.heading}</h2>
      {#each story.internet.body as para}
        <p class="body-text light">{para}</p>
      {/each}
      <div class="internet-stats">
        <div class="istat">
          <span class="istat-n">12M+</span>
          <span class="istat-l">WiFi sessions in Australian public libraries (2022–23)</span>
        </div>
        <div class="istat">
          <span class="istat-n">14,704</span>
          <span class="istat-l">public access internet devices nationally</span>
        </div>
        <div class="istat">
          <span class="istat-n">45M</span>
          <span class="istat-l">digital loans — double the 2018–19 figure</span>
        </div>
      </div>
    </div>
  </section>

  <!-- ── Chapter 4: COVID ──────────────────────────────────────────────────── -->
  <section class="section" id="covid">
    <div class="container content wide">
      <p class="kicker">{story.covid.kicker}</p>
      <h2>{story.covid.heading}</h2>
      {#each story.covid.body as para}
        <p class="body-text">{para}</p>
      {/each}
      {#if trends}
        <div class="chart-box">
          <NationalTrends data={trends} />
        </div>
      {/if}
    </div>
  </section>

  <!-- ── Chapter 5: Community ──────────────────────────────────────────────── -->
  <section class="section section-alt" id="community">
    <div class="container content">
      <p class="kicker">{story.community.kicker}</p>
      <h2>{story.community.heading}</h2>
      {#each story.community.body as para}
        <p class="body-text">{para}</p>
      {/each}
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

  <!-- ── CTA ───────────────────────────────────────────────────────────────── -->
  <section class="section section-primary" id="cta">
    <div class="container content">
      <p class="kicker faint">Get involved</p>
      <h2 class="light">Find your local library</h2>
      <p class="body-text light">A library card is free. The average Australian lives within a few kilometres of a branch. If you haven't visited recently, your library has almost certainly added new services since your last visit.</p>
      <div class="cta-links">
        <a href="https://www.slq.qld.gov.au/use-library/how-join/get-library-card" target="_blank" rel="noopener" class="cta-btn">QLD — Get a card</a>
        <a href="https://www.sl.nsw.gov.au/public-library-services" target="_blank" rel="noopener" class="cta-btn">NSW — Find a library</a>
        <a href="https://www.slv.vic.gov.au/visit-us/find-your-local-library" target="_blank" rel="noopener" class="cta-btn">VIC — Find a library</a>
        <a href="https://www.nla.gov.au/using-our-collections/find-a-library" target="_blank" rel="noopener" class="cta-btn secondary">Search all libraries →</a>
      </div>
    </div>
  </section>

  <footer>
    <div class="container">
      <p>
        Library locations: <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a> (CC0) ·
        Visit & membership data: <a href="https://pls.sl.nsw.gov.au/managing-my-library/public-library-statistics" target="_blank" rel="noopener">NSW Public Library Statistics 2024–25</a>,
        <a href="https://www.data.qld.gov.au/dataset/slq-qld-public-libraries-annual-statistics1" target="_blank" rel="noopener">QLD Public Libraries Annual Statistics</a>,
        ALIA/NSLA Australian Public Library Statistical Report 2022–23 ·
        Photos: Wikimedia Commons (CC BY-SA) ·
        Population: ABS 2021 Census ·
        Built by <a href="https://mitchelllisle.github.io" target="_blank" rel="noopener">Mitchell Lisle</a>
      </p>
    </div>
  </footer>
</main>

<style>
  main { min-height: 100dvh; }

  /* ── Typography ── */
  .hero h1 { font-size: clamp(2.4rem, 6vw, 4.2rem); color: var(--primary-text); margin: 0.5rem 0 1.2rem; line-height: 1.06; }
  h2 { font-size: clamp(1.6rem, 4vw, 2.4rem); margin: 0.4rem 0 1.2rem; color: var(--base-text); }
  h2.light { color: var(--primary-text); }
  .dek { font-size: clamp(1rem, 2.5vw, 1.18rem); color: var(--primary-text); opacity: 0.85; max-width: 640px; line-height: 1.65; }
  .body-text { font-size: 1.05rem; line-height: 1.75; color: var(--base-text-2); max-width: 660px; margin-bottom: 1.1rem; }
  .body-text.light { color: var(--primary-text); opacity: 0.85; }
  .kicker { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent); margin-bottom: 0.4rem; display: block; }
  .kicker.faint { color: var(--primary-text); opacity: 0.55; }

  /* ── Layout ── */
  .content { max-width: 760px; }
  .content.wide { max-width: 960px; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; }
  @media (max-width: 700px) { .two-col { grid-template-columns: 1fr; gap: 2rem; } }
  .section-map { background: var(--base-bg-2); }

  /* ── Stats ── */
  .stats-row { display: flex; gap: 3rem; margin-top: 2.5rem; flex-wrap: wrap; }
  .stat { display: flex; flex-direction: column; }
  .stat-n { font-size: 2.4rem; font-weight: 800; color: var(--primary-text); line-height: 1; }
  .stat-l { font-size: 0.76rem; color: var(--primary-text); opacity: 0.6; margin-top: 0.25rem; text-transform: uppercase; letter-spacing: 0.06em; }

  /* ── Pullquote ── */
  .pullquote { margin: 2.5rem 0 0.5rem; }
  blockquote { border-left: 3px solid var(--primary-bg); padding: 0.5rem 0 0.5rem 1.4rem; font-size: 1.12rem; font-style: italic; line-height: 1.6; color: var(--base-text); max-width: 600px; }

  /* ── Internet stats ── */
  .internet-stats { display: flex; gap: 2rem; margin-top: 2.5rem; flex-wrap: wrap; }
  .istat { display: flex; flex-direction: column; min-width: 160px; }
  .istat-n { font-size: 2rem; font-weight: 800; color: var(--primary-text); line-height: 1; }
  .istat-l { font-size: 0.78rem; color: var(--primary-text); opacity: 0.7; margin-top: 0.3rem; line-height: 1.4; max-width: 180px; }

  /* ── Services ── */
  .services-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; margin-top: 2rem; }
  .service-card { display: flex; gap: 0.85rem; align-items: flex-start; background: var(--base-bg); border: 1px solid var(--line); border-radius: var(--radius); padding: 1rem 1.1rem; }
  .icon { font-size: 1.4rem; flex-shrink: 0; margin-top: 0.1rem; }
  .service-card strong { display: block; font-size: 0.88rem; margin-bottom: 0.2rem; color: var(--base-text); }
  .service-card p { font-size: 0.8rem; color: var(--base-text-2); line-height: 1.5; margin: 0; }

  /* ── Charts ── */
  .chart-box { margin-top: 2rem; background: var(--base-bg); border: 1px solid var(--line); border-radius: var(--radius); padding: 1.5rem 2rem; }
  .loading { color: var(--base-text-2); font-size: 0.9rem; min-height: 120px; display: grid; place-items: center; }
  .featured-wrap { margin-top: 2rem; }

  /* ── CTA ── */
  .cta-links { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem; }
  .cta-btn { padding: 0.75rem 1.5rem; background: var(--primary-text); color: var(--primary-bg); border-radius: var(--radius); font-weight: 700; font-size: 0.9rem; text-decoration: none; transition: opacity .15s; }
  .cta-btn:hover { opacity: 0.85; }
  .cta-btn.secondary { background: transparent; border: 2px solid var(--primary-text); color: var(--primary-text); }

  /* ── Footer ── */
  footer { background: var(--base-bg-3); padding: 2.5rem 0; border-top: 1px solid var(--line); font-size: 0.82rem; color: var(--base-text-2); line-height: 1.7; }
  footer a { color: var(--accent); }

  @media (max-width: 600px) {
    .services-grid { grid-template-columns: 1fr; }
    .cta-links { flex-direction: column; }
    .chart-box { padding: 1rem; }
    .internet-stats { gap: 1.5rem; }
    .stats-row { gap: 1.5rem; }
  }
</style>
