(() => {
  'use strict';
  const titles = window.CINEVAULT_TITLES || [];
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const store = {
    get() { try { const value = JSON.parse(localStorage.getItem('cinevault-watchlist') || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } },
    set(value) { try { localStorage.setItem('cinevault-watchlist', JSON.stringify(value)); return true; } catch { toast('Your browser could not save this watchlist.'); return false; } }
  };
  let saved = store.get();
  let activeHero = 0;
  const featureTitles = titles.filter(item => item.featured);
  const toastRegion = $('#toastRegion');
  function toast(message) {
    if (!toastRegion) return;
    const node = document.createElement('div'); node.className = 'toast'; node.textContent = message;
    toastRegion.append(node); requestAnimationFrame(() => node.classList.add('show'));
    window.setTimeout(() => { node.classList.remove('show'); window.setTimeout(() => node.remove(), 250); }, 3400);
  }
  function cardMarkup(item, rank = null, compact = false) {
    const isSaved = saved.includes(item.id);
    const details = `movie.html?id=${encodeURIComponent(item.id)}`;
    const badge = rank ? `<span class="rank-number">${String(rank).padStart(2, '0')}</span>` : '';
    const typeLabel = item.type === 'series' ? `<span class="type-chip">SERIES</span>` : '';
    return `<article class="title-card ${compact ? 'compact-card' : ''}" data-id="${item.id}">${badge}<a class="poster-link" href="${details}" aria-label="View ${escapeHtml(item.title)} details"><div class="poster-frame"><img loading="lazy" src="${item.poster}" alt="${escapeHtml(item.title)} artwork" onerror="this.style.display='none';this.parentElement.classList.add('image-failed')"><span class="poster-topline">${typeLabel}<span class="poster-rating"><b>★</b> ${item.rating.toFixed(1)}</span></span><span class="poster-hover"><span class="play-circle"><svg viewBox="0 0 24 24"><path d="m9 6 10 6-10 6z"></path></svg></span><span>View details</span></span></div></a><div class="card-copy"><div class="card-title-line"><a href="${details}" class="card-title">${escapeHtml(item.title)}</a><button class="save-button ${isSaved ? 'is-saved' : ''}" data-save="${item.id}" aria-label="${isSaved ? 'Remove' : 'Add'} ${escapeHtml(item.title)} ${isSaved ? 'from' : 'to'} watchlist" title="${isSaved ? 'Remove from' : 'Add to'} watchlist">${isSaved ? '✓' : '+'}</button></div><div class="card-subline"><span>${item.year}</span><i>•</i><span>${escapeHtml(item.genre[0])}</span>${item.type === 'series' ? `<i>•</i><span>${item.seasons} seasons</span>` : ''}</div></div></article>`;
  }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character])); }
  function paintHero(index) {
    if (!featureTitles.length) return;
    activeHero = (index + featureTitles.length) % featureTitles.length;
    const item = featureTitles[activeHero];
    $('#heroTitle').textContent = item.title;
    $('#heroKicker').textContent = item.type === 'series' ? 'A SERIES TO GET LOST IN' : 'A FILM THAT STAYS WITH YOU';
    $('#heroDescription').textContent = item.description;
    $('#heroMeta').innerHTML = `<span class="hero-rating"><b>★</b> ${item.rating.toFixed(1)} <small>VAULT RATING</small></span><i></i><span>${item.year}</span><i></i><span>${escapeHtml(item.genre.join(' · '))}</span><i></i><span>${item.type === 'series' ? `${item.seasons} seasons` : item.duration}</span>`;
    const image = $('#heroImage'); image.style.backgroundImage = `url("${item.backdrop}")`;
    $('#heroInfo').href = `movie.html?id=${item.id}`;
    $('#heroWatch').onclick = event => { event.preventDefault(); watch(item); };
    $('#heroDots').innerHTML = featureTitles.map((_, i) => `<button class="hero-dot ${i === activeHero ? 'active' : ''}" data-hero="${i}" aria-label="Show featured title ${i+1}"></button>`).join('');
  }
  function watch(item) {
    try {
      const url = new URL(item.youtubeUrl);
      if (url.hostname !== 'youtube.com' && url.hostname !== 'www.youtube.com' && url.hostname !== 'youtu.be') throw new Error('Unsupported video host');
      if (url.hostname !== 'youtu.be' && url.pathname === '/results' && url.searchParams.has('search_query')) { window.open(url.href, '_blank', 'noopener,noreferrer'); return; }
      const videoId = url.hostname === 'youtu.be' ? url.pathname.slice(1) : url.searchParams.get('v');
      if (!videoId || /PLACEHOLDER/i.test(videoId) || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) { toast('Sample title: add an authorized YouTube video link to enable playback.'); return; }
      window.open(url.href, '_blank', 'noopener,noreferrer');
    } catch { toast('This title does not have a valid YouTube link yet.'); }
  }
  function updateCounts() {
    $$('.watchlist-count').forEach(node => node.textContent = saved.length);
    const total = $('#watchlistTotal'); if (total) total.textContent = `${saved.length} ${saved.length === 1 ? 'TITLE' : 'TITLES'}`;
  }
  function renderWatchlist() {
    const grid = $('#watchlistGrid'); const empty = $('#watchlistEmpty'); if (!grid) return;
    const items = saved.map(id => titles.find(item => item.id === id)).filter(Boolean);
    grid.innerHTML = items.map(item => cardMarkup(item)).join('');
    empty.hidden = items.length > 0; updateCounts();
  }
  function toggleSave(id) {
    const exists = saved.includes(id); saved = exists ? saved.filter(value => value !== id) : [...saved, id];
    if (!store.set(saved)) { saved = store.get(); return; }
    const title = titles.find(item => item.id === id);
    toast(exists ? `${title.title} removed from your watchlist.` : `${title.title} saved to your watchlist.`);
    renderAll();
  }
  function renderShelf(id, items, ranked = false) { const node = $(`#${id}`); if (node) node.innerHTML = items.map((item, index) => cardMarkup(item, ranked ? index + 1 : null, true)).join(''); }
  function renderLatest() {
    const node = $('#latestCards'); if (!node) return;
    const latest = [...titles].sort((a,b) => b.year - a.year || b.id - a.id).slice(0,3);
    node.innerHTML = latest.map((item,index) => `<a class="latest-card" href="movie.html?id=${item.id}"><span class="latest-index">0${index+1}</span><span class="latest-poster"><img loading="lazy" src="${item.poster}" alt="" onerror="this.style.display='none'"></span><span class="latest-info"><small>${item.type === 'series' ? 'NEW SERIES' : 'NEW FILM'} · ${item.year}</small><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.genre.join(' · '))}</span></span><span class="latest-arrow">↗</span></a>`).join('');
  }
  function populateFilters() {
    const genres = [...new Set(titles.flatMap(item => item.genre))].sort();
    $('#genreFilter').innerHTML += genres.map(genre => `<option value="${escapeHtml(genre)}">${escapeHtml(genre)}</option>`).join('');
    [...new Set(titles.map(item => item.year))].sort((a,b) => b-a).forEach(year => $('#yearFilter').insertAdjacentHTML('beforeend', `<option value="${year}">${year}</option>`));
  }
  function renderCatalog() {
    const query = $('#searchInput').value.trim().toLowerCase(), type = $('#typeFilter').value, genre = $('#genreFilter').value, year = $('#yearFilter').value, sort = $('#sortFilter').value;
    let result = titles.filter(item => (type === 'all' || item.type === type) && (genre === 'all' || item.genre.includes(genre)) && (year === 'all' || String(item.year) === year) && (!query || `${item.title} ${item.genre.join(' ')} ${item.description}`.toLowerCase().includes(query)));
    if (sort === 'rating') result.sort((a,b) => b.rating - a.rating);
    if (sort === 'newest') result.sort((a,b) => b.year - a.year || b.id - a.id);
    if (sort === 'title') result.sort((a,b) => a.title.localeCompare(b.title));
    if (sort === 'featured') result.sort((a,b) => Number(b.featured || b.trending) - Number(a.featured || a.trending) || b.rating-a.rating);
    $('#movieGrid').innerHTML = result.map(item => cardMarkup(item)).join('');
    $('#emptyState').hidden = result.length > 0;
    $('#resultsStatus').textContent = `${result.length} ${result.length === 1 ? 'title' : 'titles'} in the vault`;
  }
  function renderAll() { renderCatalog(); renderWatchlist(); renderShelf('trendingShelf', titles.filter(item => item.trending), true); renderShelf('seriesShelf', titles.filter(item => item.type === 'series').sort((a,b)=>b.rating-a.rating)); renderLatest(); }
  function clearFilters() { $('#searchInput').value=''; $('#typeFilter').value='all'; $('#genreFilter').value='all'; $('#yearFilter').value='all'; $('#sortFilter').value='featured'; renderCatalog(); }
  function setFilter(filter) { if (filter === 'series' || filter === 'movie') { $('#typeFilter').value = filter; $('#searchInput').value=''; renderCatalog(); } else if (filter === 'watchlist') { document.querySelector('#watchlist').scrollIntoView({behavior:'smooth'}); } }
  document.addEventListener('click', event => {
    const save = event.target.closest('[data-save]'); if(save) { event.preventDefault(); toggleSave(Number(save.dataset.save)); return; }
    const dot=event.target.closest('[data-hero]'); if(dot) paintHero(Number(dot.dataset.hero));
    const nav=event.target.closest('[data-nav-filter]'); if(nav) { event.preventDefault(); setFilter(nav.dataset.navFilter); if(nav.dataset.navFilter !== 'watchlist') $('#catalog').scrollIntoView({behavior:'smooth'}); closeMenu(); }
    const sort=event.target.closest('[data-sort]'); if(sort) { $('#sortFilter').value=sort.dataset.sort; renderCatalog(); }
    const footer=event.target.closest('[data-footer]'); if(footer) { event.preventDefault(); const content={about:['A little about CineVault','CineVault is a fictional movie and series discovery experience, made for people who love finding their next great story. The titles and ratings in this demo are sample data.'],contact:['Get in touch','For questions about this demo, reach out through your project owner. CineVault is a static sample site.'],privacy:['Your privacy','This demo stores your watchlist only in your browser. The newsletter form does not send or store your email address.']}[footer.dataset.footer]; showInfo(...content); }
  });
  function showInfo(title,text) { $('#dialogKicker').textContent='CINEVAULT'; $('#dialogTitle').textContent=title; $('#dialogText').textContent=text; $('#infoDialog').showModal(); }
  $('#dialogClose')?.addEventListener('click', () => $('#infoDialog').close());
  $('.dialog-close').addEventListener('click', () => $('#infoDialog').close());
  $('#infoDialog').addEventListener('click', event => { if(event.target === $('#infoDialog')) $('#infoDialog').close(); });
  ['searchInput','typeFilter','genreFilter','yearFilter','sortFilter'].forEach(id => $(`#${id}`).addEventListener(id === 'searchInput' ? 'input' : 'change', renderCatalog));
  $('#clearFilters').addEventListener('click', clearFilters); $('#emptyClear').addEventListener('click', clearFilters);
  $$('.shelf-prev,.shelf-next').forEach(button => button.addEventListener('click', () => { const shelf=$(`#${button.dataset.shelf}Shelf`); shelf?.scrollBy({left:button.classList.contains('shelf-prev')?-420:420,behavior:'smooth'}); }));
  $('.search-trigger').addEventListener('click', () => { $('#searchInput').focus(); document.querySelector('#catalog').scrollIntoView({behavior:'smooth'}); });
  document.addEventListener('keydown', event => { if(event.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) { event.preventDefault(); $('#searchInput').focus(); document.querySelector('#catalog').scrollIntoView({behavior:'smooth'}); } if(event.key === 'Escape') closeMenu(); });
  const menuButton=$('.menu-toggle'), nav=$('.main-nav');
  function closeMenu() { menuButton.setAttribute('aria-expanded','false'); nav.classList.remove('open'); document.body.classList.remove('menu-open'); }
  menuButton.addEventListener('click', () => { const open=menuButton.getAttribute('aria-expanded')!=='true'; menuButton.setAttribute('aria-expanded',String(open)); nav.classList.toggle('open',open); document.body.classList.toggle('menu-open',open); });
  $('#newsletterForm').addEventListener('submit', event => { event.preventDefault(); const email=$('#emailInput'); if(email.checkValidity()) { $('#newsletterMessage').textContent='You’re on the list. (This demo keeps your email private.)'; email.value=''; } });
  populateFilters(); paintHero(0); renderAll();
})();
