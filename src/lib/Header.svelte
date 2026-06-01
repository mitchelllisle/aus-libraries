<script>
  let dark = $state(
    typeof window !== 'undefined'
      ? document.documentElement.getAttribute('data-theme') === 'dark'
      : false
  );

  function toggleTheme() {
    dark = !dark;
    const t = dark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('auslibrary_theme', t);
  }
</script>

<header>
  <div class="container inner">
    <a href="https://mitchelllisle.github.io" class="home">Mitchell Lisle</a>
    <button class="theme-btn" onclick={toggleTheme} aria-label="Toggle dark mode">
      {#if dark}☀️{:else}🌙{/if}
    </button>
  </div>
</header>

<style>
  header {
    background: var(--primary-bg);
    color: var(--primary-text);
    height: 60px;
    display: flex;
    align-items: center;
  }
  .inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }
  .home {
    color: var(--primary-text);
    text-decoration: none;
    font-weight: 500;
    font-size: 0.95rem;
    opacity: 0.9;
  }
  .home:hover { opacity: 1; }
  .theme-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.1rem;
    padding: 4px;
    line-height: 1;
  }
</style>
