document.getElementById('addMovieForm').addEventListener('submit', e => {
    e.preventDefault();
    const movie = {
        id: 'c-' + Date.now(),
        title: document.getElementById('m_title').value.trim(),
        description: document.getElementById('m_description').value.trim(),
        cast: document.getElementById('m_cast').value.trim(),
        poster: document.getElementById('m_poster').value.trim(),
        videoUrl: document.getElementById('m_video').value.trim(),
        rating: document.getElementById('m_rating').value.trim()
    };
    const list = JSON.parse(localStorage.getItem('customMovies') || '[]');
    list.unshift(movie);
    localStorage.setItem('customMovies', JSON.stringify(list));
    alert('Custom movie added!');
    e.target.reset();
});
document.getElementById('clearCustom').addEventListener('click', () => {
    if (confirm('Clear all custom movies?')) { localStorage.removeItem('customMovies'); alert('Cleared'); }
});