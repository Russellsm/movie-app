// js/utils.js

// Escape HTML (safe basic)
function escapeHtml(s = '') {
  return String(s)
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'",'&#039;');
}

// Render single movie card object (supports TMDB props and custom)
function movieCardHtml(m){
  const title = escapeHtml(m.title || m.name || '');
  const poster = m.poster_path ? (imageBase + m.poster_path) : (m.poster || '');
  const year = (m.release_date || '').slice(0,4) || (m.first_air_date||'').slice(0,4) || '';
  const rating = (m.vote_average !== undefined) ? m.vote_average : (m.rating || '');
  return `
    <div class="movie-card" data-id="${m.id}">
      <img class="poster" src="${poster}" alt="${title}" loading="lazy" />
      <div class="card-body">
        <div class="title">${title}</div>
        <div class="meta">${year}</div>
        <div class="rating">⭐ ${rating || '—'}</div>
        <div class="card-actions">
          <a class="btn primary" href="movie.html?id=${encodeURIComponent(m.id)}">Details</a>
          ${m.videoUrl ? `<a class="btn secondary" href="${m.videoUrl}" target="_blank" rel="noopener">Download/Play</a>` : `<a class="btn secondary" href="movie.html?id=${encodeURIComponent(m.id)}">More</a>`}
        </div>
      </div>
    </div>
  `;
}

// Render list into container element
function renderMoviesToContainer(list, container){
  if(!container) return;
  // combine custom movies where relevant (not for pure TMDB pages)
  container.innerHTML = '';
  // allow list to include plain objects
  list.forEach(m => {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = movieCardHtml(m);
    container.appendChild(wrapper.firstElementChild);
  });
  // wire watch later buttons
  container.querySelectorAll('[data-wl]').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const id = btn.getAttribute('data-wl');
      // find movie in current container list
      // as a simple approach, read attributes from DOM
      const card = btn.closest('.movie-card');
      const movieObj = {
        id: id,
        title: card.querySelector('.title').textContent,
        poster: card.querySelector('.poster')?.getAttribute('src'),
      };
      addToWatchLater(movieObj);
      renderWatchLaterSmall();
      alert('Added to Watch Later');
    });
  });
}

// Watch Later (localStorage)
function addToWatchLater(m){
  const arr = JSON.parse(localStorage.getItem('cs_watch')||'[]');
  if(arr.find(x=>String(x.id)===String(m.id))) return;
  arr.unshift(m);
  localStorage.setItem('cs_watch', JSON.stringify(arr.slice(0,100)));
}
function removeFromWatchLater(id){
  let arr = JSON.parse(localStorage.getItem('cs_watch')||'[]');
  arr = arr.filter(x=>String(x.id)!==String(id));
  localStorage.setItem('cs_watch', JSON.stringify(arr));
}

// Small Watch Later list on sidebar
function renderWatchLaterSmall(){
  const el = document.getElementById('watchLaterSmall');
  if(!el) return;
  const arr = JSON.parse(localStorage.getItem('cs_watch')||'[]');
  el.innerHTML = arr.slice(0,6).map(m=>`
    <div class="wl-item">
      <a href="movie.html?id=${encodeURIComponent(m.id)}">
        <img src="${m.poster||''}" width="48" style="border-radius:6px;margin-right:8px" /> ${escapeHtml(m.title)}
      </a>
    </div>
  `).join('');
}

// Recently watched
function pushRecently(movie){
  const arr = JSON.parse(localStorage.getItem('cs_recent')||'[]');
  // remove dup
  const filtered = arr.filter(x=>String(x.id)!==String(movie.id));
  filtered.unshift(movie);
  localStorage.setItem('cs_recent', JSON.stringify(filtered.slice(0,20)));
  renderRecently();
}
function renderRecently(){
  const el = document.getElementById('recently');
  if(!el) return;
  const arr = JSON.parse(localStorage.getItem('cs_recent')||'[]');
  renderMoviesToContainer(arr, el);
}

// Helpers for auth UI
function setProfileChip(){
  const chip = document.getElementById('profileChip');
  const session = JSON.parse(localStorage.getItem('cs_session')||'null');
  if(chip) chip.textContent = session ? session.username : 'Not signed in';
  const navAuth = document.getElementById('navAuth');
  if(navAuth) navAuth.textContent = session ? 'Sign out' : 'Sign in';
}

// Initialize some common UI elements on pages
document.addEventListener('DOMContentLoaded', ()=>{
  // Wire up theme toggle(s)
  document.querySelectorAll('#themeToggle').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const root = document.body;
      root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  });

  // wire navAuth signout if present
  document.getElementById('navAuth')?.addEventListener('click', (e)=>{
    const session = JSON.parse(localStorage.getItem('cs_session')||'null');
    if(session){
      // Sign out
      localStorage.removeItem('cs_session');
      setProfileChip();
      alert('Signed out');
      // let link navigate
    }
  });

  setProfileChip();
  renderWatchLaterSmall();
  renderRecently();
});
