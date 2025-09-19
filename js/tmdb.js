// js/tmdb.js
// Use your TMDB Bearer Token (v4 auth)
const TMDB_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1MmUxYjQ3MDI5OTgxOGMxNDA0ODE2YmRjNWNmNTU0NyIsIm5iZiI6MTc1MDE1ODIxMS45MTY5OTk4LCJzdWIiOiI2ODUxNGI4MzY1NWE5MTc4MmE5MmRkYjQiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.7o7jgSe9Yi29q8TVuSGmjF0yf7awKXI9dOXs-vjk1yA'; // 👈 replace with your token
const apiBase = 'https://api.themoviedb.org/3';
const imageBase = 'https://image.tmdb.org/t/p/w500';
window.imageBase = imageBase; // expose for utils.js

// Generic TMDB fetch with headers
async function tmdbFetch(path) {
    const res = await fetch(`${apiBase}${path}`, {
        headers: {
            Authorization: `Bearer ${TMDB_TOKEN}`,
            'Content-Type': 'application/json;charset=utf-8'
        }
    });
    if (!res.ok) {
        console.error("TMDB fetch failed:", res.status, res.statusText);
        throw new Error('TMDB fetch failed: ' + res.status);
    }
    return res.json();
}

// Movie endpoints
async function getPopularMovies(page = 1) {
    return tmdbFetch(`/movie/popular?page=${page}`);
}

async function getNowPlaying(page = 1) {
    return tmdbFetch(`/movie/now_playing?page=${page}`);
}

async function getTopRated(page = 1) {
    return tmdbFetch(`/movie/top_rated?page=${page}`);
}

async function getUpcoming(page = 1) {
    return tmdbFetch(`/movie/upcoming?page=${page}`);
}

async function searchMovies(query, page = 1) {
    return tmdbFetch(`/search/movie?query=${encodeURIComponent(query)}&page=${page}`);
}

async function getMovieDetails(id) {
    return tmdbFetch(`/movie/${id}?append_to_response=videos,credits`);
}

async function getMovieCredits(id) {
    return tmdbFetch(`/movie/${id}/credits`);
}

async function getMovieRecommendations(id) {
    return tmdbFetch(`/movie/${id}/recommendations`);
}
