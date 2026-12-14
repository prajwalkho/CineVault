(() => {
  'use strict';
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id'));
  const item = (window.CINEVAULT_TITLES || []).find(title => title.id === id);
  const main = document.querySelector('#detailsMain');
  const toastRegion = document.querySelector('#toastRegion');
  function toast(message) {
    const node = document.createElement('div'); node.className='toast'; node.textContent=message; toastRegion.append(node);
    requestAnimationFrame(()=>node.classList.add('show')); setTimeout(()=>{node.classList.remove('show');setTimeout(()=>node.remove(),250);},3400);
  }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  if (!item) {
    document.title='Title not found — CineVault';
    main.innerHTML='<section class="not-found"><span class="not-found-symbol">?</span><p class="section-kicker">THAT PAGE IS A MYSTERY</p><h1>Title not found.</h1><p>That story may have left the vault.</p><a class="button button-primary" href="index.html">Back to discovery <span>↗</span></a></section>';
    return;
  }
  document.title=`${item.title} — CineVault`;
  const isSaved = () => { try { return (JSON.parse(localStorage.getItem('cinevault-watchlist')||'[]')||[]).includes(item.id); } catch { return false; } };
  const cast=item.cast.map(name=>`<span>${escapeHtml(name)}</span>`).join('');
  main.innerHTML=`<section class="details-hero"><div class="details-backdrop" style="background-image:url('${item.backdrop}')"></div><div class="details-backdrop-shade"></div><div class="details-layout"><div class="details-poster"><img src="${item.poster}" alt="${escapeHtml(item.title)} artwork" onerror="this.style.display='none';this.parentElement.classList.add('image-failed')"></div><div class="details-copy"><p class="section-kicker"><span class="live-dot"></span> ${item.type==='series'?'CINEVAULT SERIES':'CINEVAULT FILM'} · SAMPLE TITLE</p><h1>${escapeHtml(item.title)}</h1><div class="details-meta"><span class="details-rating"><b>★</b> ${item.rating.toFixed(1)} <small>VAULT RATING</small></span><span>${item.year}</span><span>${item.type==='series'?`${item.seasons} seasons`:item.duration}</span><span class="maturity-tag">SAMPLE</span></div><div class="genre-tags">${item.genre.map(genre=>`<span>${escapeHtml(genre)}</span>`).join('')}</div><p class="details-description">${escapeHtml(item.description)}</p><div class="details-actions"><button class="button button-primary" id="watchButton"><svg viewBox="0 0 24 24"><path d="m9 6 10 6-10 6z"></path></svg> Watch now</button><button class="button button-ghost" id="detailsSave">${isSaved()?'✓ In watchlist':'＋ Add to watchlist'}</button></div><div class="credits"><div><span>CAST</span><div class="cast-list">${cast}</div></div><div><span>DIRECTOR</span><strong>${escapeHtml(item.director)}</strong></div></div></div></div></section><section class="details-below"><a class="text-link" href="index.html#catalog">← Back to all titles</a><p>Sample catalogue entry. Add your authorized video URL in <code>js/movies.js</code> to enable playback.</p></section>`;
  document.querySelector('#watchButton').addEventListener('click',()=>{
    try { const url=new URL(item.youtubeUrl); if(['youtube.com','www.youtube.com'].includes(url.hostname)&&url.pathname==='/results'&&url.searchParams.has('search_query')){window.open(url.href,'_blank','noopener,noreferrer');return;} const videoId=url.hostname==='youtu.be'?url.pathname.slice(1):url.searchParams.get('v');
      if(!['youtube.com','www.youtube.com','youtu.be'].includes(url.hostname)||!videoId||/PLACEHOLDER/i.test(videoId)||! /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {toast('Sample title: add an authorized YouTube video link to enable playback.');return;}
      window.open(url.href,'_blank','noopener,noreferrer');
    } catch { toast('This title does not have a valid YouTube link yet.'); }
  });
  document.querySelector('#detailsSave').addEventListener('click',event=>{
    let ids=[]; try{ids=JSON.parse(localStorage.getItem('cinevault-watchlist')||'[]');if(!Array.isArray(ids))ids=[];}catch{}
    const adding=!ids.includes(item.id); ids=adding?[...ids,item.id]:ids.filter(value=>value!==item.id);
    try{localStorage.setItem('cinevault-watchlist',JSON.stringify(ids));event.currentTarget.textContent=adding?'✓ In watchlist':'＋ Add to watchlist';toast(adding?`${item.title} saved to your watchlist.`:`${item.title} removed from your watchlist.`);}catch{toast('Your browser could not save this watchlist.');}
  });
})();
