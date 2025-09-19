// js/player.js
(async function(){
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if(!id){ alert('No movie specified'); return; }
  const player = document.getElementById('moviePlayer');
  const source = document.getElementById('playerSource');
  const meta = document.getElementById('playerMeta');

  // check custom movies first
  const custom = JSON.parse(localStorage.getItem('customMovies')||'[]').find(m => String(m.id) === String(id));
  if(custom){
    source.src = custom.videoUrl || '';
    if(custom.videoUrl) {
      player.load();
      meta.innerHTML = `<h3>${escapeHtml(custom.title)}</h3><p class="muted">Custom movie — playing developer video</p>`;
      pushRecently({ id: custom.id, title: custom.title, poster: custom.poster });
    } else {
      meta.innerHTML = `<h3>${escapeHtml(custom.title)}</h3><p class="muted">No video url provided for this custom movie.</p>`;
    }
    return;
  }

  // else TMDB: try to fetch detail and use first video (if available)
  try {
    const details = await getMovieDetails(id);
    const title = details.title || details.name || '';
    meta.innerHTML = `<h3>${escapeHtml(title)}</h3><p class="muted">${details.release_date || ''}</p>`;
    // try to find an official trailer/or first video
    const videos = (details.videos && details.videos.results) || [];
    const videoObj = videos.find(v => v.site === 'YouTube' && v.type === 'Trailer') || videos[0];
    if(videoObj && videoObj.site === 'YouTube'){
      // Use YouTube embed (fallback) — build iframe player
      const iframe = document.createElement('iframe');
      iframe.width = '100%';
      iframe.height = '480';
      iframe.src = `https://www.youtube.com/embed/${videoObj.key}?autoplay=1`;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      player.style.display = 'none';
      document.querySelector('section.card').appendChild(iframe);
    } else {
      // no youtube video available — show info / placeholder
      alert('No playable video found for TMDB movie. Developer can add a custom video in Add Movie.');
    }
    pushRecently({ id: details.id, title: details.title, poster: details.poster_path ? imageBase + details.poster_path : '' });
  } catch(err) {
    console.error(err);
    alert('Failed to load player.');
  }
})();
