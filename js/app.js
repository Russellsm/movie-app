document.addEventListener('DOMContentLoaded', () => {
  // ========== HAMBURGER ==========
  const hamburger = document.getElementById('hamburger');
  const drawer = document.getElementById('drawer');
  if (hamburger && drawer) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      drawer.classList.toggle('active');
      // Accessibility
      const expanded = hamburger.classList.contains('active');
      hamburger.setAttribute('aria-expanded', expanded);
    });
  }

  // ========== AUTH LOGIC ==========
  const authForm = document.getElementById('authForm');
  if (authForm) {
    let mode = 'signin'; // or 'register'
    const authTitle = document.getElementById('authTitle');
    const toggleAuth = document.getElementById('toggleAuth');
    const authSubmit = document.getElementById('authSubmit');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const emailInput = document.getElementById('email'); // ✅ added

    // Update form UI based on mode
    function updateFormUI() {
      if (mode === 'signin') {
        authTitle.textContent = 'Sign In';
        authSubmit.textContent = 'Sign In';
        toggleAuth.textContent = 'Switch to Register';

        emailInput.style.display = 'none';
        emailInput.required = false;

        usernameInput.required = true;
        passwordInput.required = true;

        // Clear inputs
        emailInput.value = '';
        usernameInput.value = '';
        passwordInput.value = '';
        usernameInput.focus();
      } else {
        authTitle.textContent = 'Register';
        authSubmit.textContent = 'Register';
        toggleAuth.textContent = 'Switch to Sign In';

        emailInput.style.display = 'block';
        emailInput.required = true;

        usernameInput.required = true;
        passwordInput.required = true;

        // Clear inputs
        emailInput.value = '';
        usernameInput.value = '';
        passwordInput.value = '';
        emailInput.focus();
      }
    }

    // Initial UI setup
    updateFormUI();

    toggleAuth.addEventListener('click', () => {
      mode = mode === 'signin' ? 'register' : 'signin';
      updateFormUI();
    });

    authForm.addEventListener('submit', e => {
      e.preventDefault();

      const email = emailInput.value.trim();
      const username = usernameInput.value.trim();
      const password = passwordInput.value;

      const users = JSON.parse(localStorage.getItem('cs_users') || '[]');

      if (mode === 'register') {
        if (!email) {
          alert('Email is required');
          emailInput.focus();
          return;
        }
        if (users.find(u => u.email === email)) {
          alert('User already registered with that email');
          emailInput.focus();
          return;
        }
        // Save new user
        users.push({ email, username, password });
        localStorage.setItem('cs_users', JSON.stringify(users));
        alert('Registered successfully — please sign in');

        // Switch to signin mode automatically
        mode = 'signin';
        updateFormUI();
        return;
      }

      // Signin mode: match by username and password
      const found = users.find(u => u.username === username && u.password === password);
      if (!found) {
        alert('Invalid username or password');
        usernameInput.focus();
        return;
      }

      // Save session and redirect
      localStorage.setItem('cs_session', JSON.stringify({ email: found.email, username: found.username }));
      alert('Signed in successfully');
      location.href = 'index.html';
    });
  }

  // ========== HOMEPAGE MOVIES ==========
  const moviesContainer = document.getElementById('movies');
  if (moviesContainer) {
    const categories = [
      { id: 'popular', name: 'Popular' },
      { id: 'now_playing', name: 'Now Playing' },
      { id: 'top_rated', name: 'Top Rated' },
      { id: 'upcoming', name: 'Upcoming' }
    ];
    const catWrap = document.getElementById('categories');
    categories.forEach(c => {
      const b = document.createElement('button');
      b.className = 'chip';
      b.textContent = c.name;
      b.addEventListener('click', () => {
        document.getElementById('sortSelect').value = c.id;
        currentCategory = c.id;
        currentPage = 1;
        moviesContainer.innerHTML = '';
        loadMovies();
      });
      catWrap.appendChild(b);
    });

    // initial category
    let currentCategory = document.getElementById('sortSelect')?.value || 'popular';
    let currentPage = 1;

    async function loadMovies() {
      try {
        // custom movies first (if any)
        const custom = JSON.parse(localStorage.getItem('customMovies') || '[]');
        if (currentPage === 1 && custom.length) {
          renderMoviesToContainer(custom.slice(0, 6), moviesContainer);
        }

        let data;
        if (currentCategory === 'popular') data = await getPopularMovies(currentPage);
        else if (currentCategory === 'now_playing') data = await getNowPlaying(currentPage);
        else if (currentCategory === 'top_rated') data = await getTopRated(currentPage);
        else if (currentCategory === 'upcoming') data = await getUpcoming(currentPage);
        else data = await getPopularMovies(currentPage);

        renderMoviesToContainer(data.results || [], moviesContainer);
      } catch (err) {
        console.error(err);
        moviesContainer.innerHTML = '<p>Failed to load movies.</p>';
      }
    }

    document.getElementById('loadMore').addEventListener('click', () => {
      currentPage++;
      loadMovies();
    });

    document.getElementById('sortSelect')?.addEventListener('change', (e) => {
      currentCategory = e.target.value;
      currentPage = 1;
      moviesContainer.innerHTML = '';
      loadMovies();
    });

    // start
    loadMovies();
  }

  // ========== LOAD LOCAL JSON MOVIES ==========
  fetch('movies.json')
    .then(res => res.json())
    .then(data => {
      if (data.movies && data.movies.length) {
        localStorage.setItem('customMovies', JSON.stringify(data.movies));
      }
    })
    .catch(err => console.error('Failed to load movies.json:', err));
});
