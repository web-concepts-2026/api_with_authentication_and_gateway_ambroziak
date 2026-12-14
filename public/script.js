const loginSectionEl = document.getElementById('login-section');
const loginFormEl = document.getElementById('login-form');
const loginErrorEl = document.getElementById('login-error');
const mainSectionEl = document.getElementById('main-section');
const usernameEl = document.getElementById('username');
const logoutBtn = document.getElementById('logout-button');
const movieListEl = document.getElementById('movie-list');
const pageInfoEl = document.getElementById('page-info');
const [prevBtn, nextBtn] = document.querySelectorAll(".pagination-button");

const LIMIT = 5;
const TOKEN = 'token';

let currentPage = 1;
let hasNextPage = true;

function getToken() {
    return localStorage.getItem(TOKEN);
}

function saveToken(token) {
    localStorage.setItem(TOKEN, token);
}

function removeToken() {
    localStorage.removeItem(TOKEN);
}

function decodeToken(token) {
    try {
        const payload = token.split('.')[1];
        const base64 = payload.replaceAll("-", "+").replaceAll("_", "/");
        
        return JSON.parse(atob(base64));
    } catch (error) {
        return null;
    }
}

function showLoginSection(errorMessage="") {
    loginSectionEl.hidden = false;
    mainSectionEl.hidden = true;

    loginErrorEl.innerText = errorMessage;
    loginErrorEl.hidden = !errorMessage;

}

function showMainSection(username) {
    mainSectionEl.hidden = false;
    loginSectionEl.hidden = true;

    usernameEl.innerText = username;
}

function logout(errorMessage="") {

    removeToken();

    movieListEl.replaceChildren();

    showLoginSection(errorMessage);
}

async function login(userLogin, password) {
    const response = await fetch('/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: userLogin, password })
    });

    if (!response.ok) {
        throw new Error('Login or password is incorrect');
    }

    const { token } = await response.json();

    return token;
}

async function getMovies(pageNumber = 1, pageLimit = LIMIT) {
    const url = `/api/movies?page=${pageNumber}&limit=${pageLimit}`;
    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${getToken()}` }
    });

    if (response.status === 401) {
        logout('Your session has expired. Please log in again.');
        throw new Error('Unauthorized');
    }

    if (!response.ok) {
        throw new Error('Failed to fetch the movies');
    }

    return response.json();
}


function createMovieElement(movie) {
    const movieEl = document.createElement('li');
    movieEl.className = 'movie';

    const titleEl = document.createElement('h2');
    titleEl.innerText = movie.title;
    titleEl.className = 'movie-title';

    if (movie.imdb_rating >= 9) {
        titleEl.style.color = 'red';
    }

    const metaEl = document.createElement('p');
    metaEl.innerText = `${movie.year} | ${movie.runtime} min | imdb ${movie.imdb_rating}`
    metaEl.className = 'movie-meta';

    const plotEl = document.createElement('p');
    plotEl.innerText = movie.plot;
    plotEl.className = 'movie-plot';

    movieEl.appendChild(titleEl);
    movieEl.appendChild(metaEl);
    movieEl.appendChild(plotEl);

    return movieEl;
}

async function loadMovies() {
    const { data, pagination } = await getMovies(currentPage);

    const fragment = new DocumentFragment();
    for (const movie of data) {
        const movieEl = createMovieElement(movie);
        fragment.appendChild(movieEl);
    }

    movieListEl.replaceChildren(fragment);

    hasNextPage = pagination.hasNext;
    pageInfoEl.innerText = `Page ${currentPage} of ${pagination.totalPages}`;
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = !hasNextPage;
}

async function onPrevBtnClicked() {
    if (currentPage <= 1) {
        return;
    }

    currentPage -= 1;

    await loadMovies();
}

async function onNextBtnClicked() {
    if (!hasNextPage) {
        return;
    }

    currentPage += 1;

    await loadMovies();
}

async function onLoginFormSubmitted(event) {
    event.preventDefault();

    const formData = new FormData(loginFormEl);

    try {
        const token = await login(formData.get('login'), formData.get('password'));
        saveToken(token);
        loginFormEl.reset();

        startSession();
    } catch (error) {
        showLoginSection(error.message);
    }
}

function startSession() {
    const payload = decodeToken(getToken());

    if (!payload) {
        logout();
        return;
    }

    showMainSection(payload.login);

    currentPage = 1;
    loadMovies().catch(error => console.error(error));
}

function init() {
    loginFormEl.addEventListener('submit', onLoginFormSubmitted);
    logoutBtn.addEventListener('click', () => logout());

    prevBtn.addEventListener('click', onPrevBtnClicked);
    nextBtn.addEventListener('click', onNextBtnClicked);

    movieListEl.addEventListener('click', (event) => {
        const movieEl = event.target.closest('.movie');

        if (!movieEl) return;

        movieEl.classList.toggle('selected');
    });
}

async function main() {
    init();

    if (getToken()) {
        startSession();
    } else {
        showLoginSection();
    }
}

main();