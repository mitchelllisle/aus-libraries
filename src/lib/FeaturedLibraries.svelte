<script>
  let { photos } = $props();
  // photos: array of { id, state, name, imageUrl, website, caption }

  const STATE_LABEL = {
    NSW: 'New South Wales', VIC: 'Victoria', QLD: 'Queensland',
    WA: 'Western Australia', SA: 'South Australia', TAS: 'Tasmania',
    ACT: 'Australian Capital Territory', NT: 'Northern Territory',
  };
</script>

<div class="grid">
  {#each photos as lib}
    <div class="card">
      <div class="img-wrap">
        {#if lib.imageUrl}
          <img src={lib.imageUrl} alt={lib.name} loading="lazy" />
        {:else}
          <div class="img-placeholder">
            <span>📚</span>
          </div>
        {/if}
        <span class="state-badge">{lib.state}</span>
      </div>
      <div class="body">
        <p class="location">{STATE_LABEL[lib.state] ?? lib.state}</p>
        <h3>{lib.name}</h3>
        <p class="caption">{lib.caption}</p>
        {#if lib.website}
          <a href={lib.website} target="_blank" rel="noopener" class="visit-link">Visit website →</a>
        {/if}
      </div>
    </div>
  {/each}
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.5rem;
  }
  .card {
    border: 1px solid var(--line);
    border-radius: 8px;
    overflow: hidden;
    background: var(--base-bg);
    transition: box-shadow .2s, transform .2s;
  }
  .card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.08); transform: translateY(-2px); }

  .img-wrap { position: relative; aspect-ratio: 16/9; overflow: hidden; background: var(--base-bg-3); }
  .img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .img-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 3rem; }

  .state-badge {
    position: absolute; top: 10px; left: 10px;
    background: var(--primary-bg); color: var(--primary-text);
    font-size: 0.7rem; font-weight: 700; padding: 3px 8px;
    border-radius: 999px; letter-spacing: 0.05em;
  }

  .body { padding: 1rem 1.1rem 1.2rem; }
  .location { font-size: 0.72rem; font-weight: 600; color: var(--base-text-2); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 0.2rem; }
  h3 { font-size: 1rem; font-weight: 700; line-height: 1.3; margin-bottom: 0.5rem; color: var(--base-text); }
  .caption { font-size: 0.82rem; color: var(--base-text-2); line-height: 1.5; margin-bottom: 0.75rem; }
  .visit-link { font-size: 0.8rem; color: var(--accent); text-decoration: none; font-weight: 600; }
  .visit-link:hover { text-decoration: underline; }
</style>
