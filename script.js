const API_KEY = '265d09c078574d2c98313b51ee2fc46f';
const BASE_URL = 'https://api.rawg.io/api';
let favorites = JSON.parse(localStorage.getItem('ultra_v4_data')) || [];

// --- Collection Randomizer ---
document.getElementById('random-btn').onclick = () => {
    if (favorites.length === 0) return alert("Add games to your collection first!");
    const game = favorites[Math.floor(Math.random() * favorites.length)];
    openModal(game.id);
};

// --- API Sync ---
async function fetchGames(query = "", genre = "") {
    const grid = document.getElementById('game-grid');
    grid.innerHTML = '<p style="text-align:center; width:100%;">Syncing Multiverse...</p>';
    
    let url = `${BASE_URL}/games?key=${API_KEY}&page_size=20`;
    if (query) url += `&search=${query}`;
    else if (genre) url += `&genres=${genre}&ordering=-rating`;
    else url += `&ordering=-metacritic&metacritic=88,100`;

    const res = await fetch(url);
    const data = await res.json();
    renderGrid(data.results);
}

function renderGrid(games) {
    const grid = document.getElementById('game-grid');
    grid.innerHTML = games.map(game => {
        const isFav = favorites.some(f => f.id === game.id);
        return `
            <div class="game-card">
                <button class="fav-badge" onclick="toggleFav(${game.id}, '${game.name.replace(/'/g, "")}', '${game.background_image}', ${game.playtime || 0})">
                    ${isFav ? '❤️' : '🤍'}
                </button>
                <img src="${game.background_image}" onclick="openModal(${game.id})" loading="lazy">
                <div style="padding:12px;">
                    <div style="font-weight:bold; font-size:0.8rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${game.name}</div>
                    <div style="font-size:0.7rem; color:var(--accent); margin-top:4px;">★ ${game.rating}</div>
                </div>
            </div>
        `;
    }).join('');
}

// --- High-Value Modal ---
async function openModal(id) {
    const modal = document.getElementById('game-modal');
    const body = document.getElementById('modal-body');
    modal.style.display = "flex";
    body.innerHTML = '<p style="padding:40px;">Decrypting...</p>';

    const res = await fetch(`${BASE_URL}/games/${id}?key=${API_KEY}`);
    const data = await res.json();

    // Atmosphere Shift
    document.getElementById('vortex-bg').style.background = `radial-gradient(circle at 50% 0%, ${data.dominant_color || '#1e1b4b'} 0%, #020617 100%)`;

    body.innerHTML = `
        <div class="video-box">
            <iframe src="https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(data.name + ' official trailer')}" allowfullscreen></iframe>
        </div>
        <div style="padding:25px;">
            <h2 style="margin:0 0 10px 0;">${data.name}</h2>
            <p style="font-size:0.9rem; opacity:0.8; line-height:1.6;">${data.description_raw?.slice(0, 400)}...</p>
            <div style="margin-top:20px; display:flex; gap:10px;">
                <a href="https://store.steampowered.com/search/?term=${data.name}" target="_blank" style="background:var(--primary); color:white; padding:10px 20px; border-radius:50px; text-decoration:none; font-weight:bold;">Steam</a>
                <button onclick="closeModal()" style="background:none; border:1px solid #444; color:white; padding:10px 20px; border-radius:50px; cursor:pointer;">Back</button>
            </div>
        </div>
    `;
}

// --- Data Persistence ---
function toggleFav(id, name, img, hours) {
    const idx = favorites.findIndex(f => f.id === id);
    if (idx === -1) favorites.push({id, name, img, hours});
    else favorites.splice(idx, 1);
    
    localStorage.setItem('ultra_v4_data', JSON.stringify(favorites));
    updateUI();
    fetchGames(); // Refresh hearts
}

function updateUI() {
    document.getElementById('count-favs').innerText = favorites.length;
    document.getElementById('count-hours').innerText = favorites.reduce((a, b) => a + (b.hours || 0), 0);
    const list = document.getElementById('fav-list');
    list.innerHTML = favorites.map(f => `
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:12px; background:rgba(255,255,255,0.03); padding:8px; border-radius:10px;">
            <img src="${f.img}" style="width:40px; height:40px; border-radius:6px; object-fit:cover;">
            <div style="font-size:0.75rem; font-weight:bold; overflow:hidden;">${f.name}</div>
        </div>
    `).join('');
}

// --- Listeners ---
document.getElementById('search-btn').onclick = () => fetchGames(document.getElementById('game-search').value);
document.getElementById('export-pdf').onclick = () => {
    const opt = { margin: 1, filename: 'Collection.pdf', html2canvas: { scale: 2 }, jsPDF: { unit: 'in', format: 'letter' } };
    html2pdf().set(opt).from(document.getElementById('fav-list')).save();
};
document.querySelectorAll('.genre-chip').forEach(chip => {
    chip.onclick = () => {
        document.querySelectorAll('.genre-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        fetchGames("", chip.dataset.genre);
    };
});

function closeModal() { document.getElementById('game-modal').style.display = 'none'; }

fetchGames();
updateUI();