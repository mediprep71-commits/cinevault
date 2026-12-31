const STORAGE_VIDEOS_KEY = 'cinevault_videos_v1';
const STORAGE_LIST_KEY = 'cinevault_mylist_v1';
const STORAGE_SETTINGS_KEY = 'cinevault_settings_v1';
const STORAGE_CATEGORIES_KEY = 'cinevault_categories_v1';

const DEFAULT_SETTINGS = {
  brandName: 'CINEVAULT',
  heroEyebrow: 'FEATURED PREMIERE',
  accentColor: '#e50914',
  mobileColumns: 2,
  desktopColumns: 5,
  featuredVideoId: 'beyond-the-horizon'
};

const DEFAULT_CATEGORIES = ['Sci-Fi', 'Action', 'Drama', 'Documentary'];

const DEFAULT_VIDEOS = [
  {
    id: 'beyond-the-horizon',
    title: 'Beyond the Horizon',
    category: 'Sci-Fi',
    year: '2026',
    duration: '2h 14m',
    thumbnail: 'assets/hero-horizon.jpg',
    description:
      'Stranded on the rim of a distant megacity world, an orbital engineer uncovers a signal buried beneath the storm clouds that could rewrite human history.',
    sourceType: 'mp4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    featured: true,
    isDemo: true
  },
  {
    id: 'neon-rain-protocol',
    title: 'Neon Rain Protocol',
    category: 'Action',
    year: '2026',
    duration: '1h 52m',
    thumbnail: 'assets/thumb-neon-noir.jpg',
    description:
      'In a rain-soaked cybernetic metropolis, a disgraced investigator races against a syndicate erasing memories from the city grid.',
    sourceType: 'mp4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    isDemo: true
  },
  {
    id: 'apex-midnight-drift',
    title: 'Apex: Midnight Drift',
    category: 'Action',
    year: '2025',
    duration: '1h 46m',
    thumbnail: 'assets/thumb-apex-drift.jpg',
    description:
      'Underground mountain racers risk everything on wet alpine switchbacks when a rival crew raises the stakes to a winner-take-all run.',
    sourceType: 'mp4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    isDemo: true
  },
  {
    id: 'saturn-orbital-run',
    title: 'Saturn Orbital Run',
    category: 'Sci-Fi',
    year: '2026',
    duration: '2h 05m',
    thumbnail: 'assets/thumb-saturn-run.jpg',
    description:
      'A deep-space courier vessel must slingshot through Saturn’s outer rings to deliver life-saving cryo-cores before oxygen runs out.',
    sourceType: 'mp4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    isDemo: true
  },
  {
    id: 'last-ascent',
    title: 'The Last Ascent',
    category: 'Drama',
    year: '2025',
    duration: '2h 11m',
    thumbnail: 'assets/thumb-summit.jpg',
    description:
      'Two estranged brothers reunite for one final winter expedition across an unclimbed Himalayan ridge.',
    sourceType: 'mp4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    isDemo: true
  },
  {
    id: 'deep-blue-giants',
    title: 'Giants of the Deep',
    category: 'Documentary',
    year: '2026',
    duration: '1h 28m',
    thumbnail: 'assets/thumb-deep-blue.jpg',
    description:
      'An intimate 4K oceanography expedition following humpback whale pods across 6,000 miles of open Pacific migration routes.',
    sourceType: 'mp4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    isDemo: true
  },
  {
    id: 'shadow-district',
    title: 'Shadow District',
    category: 'Drama',
    year: '2024',
    duration: '1h 58m',
    thumbnail: 'assets/thumb-neon-noir.jpg',
    description:
      'A jazz saxophonist and a night-shift detective cross paths during a citywide blackout that exposes decades of secrets.',
    sourceType: 'mp4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    isDemo: true
  },
  {
    id: 'titan-horizon',
    title: 'Titan Horizon',
    category: 'Sci-Fi',
    year: '2025',
    duration: '1h 49m',
    thumbnail: 'assets/thumb-saturn-run.jpg',
    description:
      'When contact with Titan Station goes dark, a lone telemetry pilot launches an unsanctioned rescue mission.',
    sourceType: 'mp4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    isDemo: true
  }
];

const state = {
  videos: [],
  myList: [],
  activeCategory: 'All',
  searchQuery: '',
  currentVideo: null
};

// DOM References
const navbar = document.getElementById('navbar');
const catalogContainer = document.getElementById('catalog-container');
const emptyState = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');

const heroSection = document.getElementById('hero-section');
const heroImg = document.getElementById('hero-img');
const heroTitle = document.getElementById('hero-title');
const heroMeta = document.getElementById('hero-meta');
const heroDesc = document.getElementById('hero-desc');
const heroPlayBtn = document.getElementById('hero-play-btn');
const heroListBtn = document.getElementById('hero-list-btn');

const playerModal = document.getElementById('player-modal');
const playerStage = document.getElementById('player-stage');
const playerTitle = document.getElementById('player-title');
const playerSourceTag = document.getElementById('player-source-tag');
const playerDriveFallback = document.getElementById('player-drive-fallback');
const playerMetaRow = document.getElementById('player-meta-row');
const playerDesc = document.getElementById('player-desc');
const playerListBtn = document.getElementById('player-list-btn');
const playerDeleteBtn = document.getElementById('player-delete-btn');
const upNextGrid = document.getElementById('up-next-grid');
const closePlayerBtn = document.getElementById('close-player-btn');

const addModal = document.getElementById('add-modal');
const openAddModalBtn = document.getElementById('open-add-modal-btn');
const closeAddModalBtn = document.getElementById('close-add-modal-btn');
const cancelAddBtn = document.getElementById('cancel-add-btn');
const addVideoForm = document.getElementById('add-video-form');
const driveUrlInput = document.getElementById('drive-url-input');
const driveParseStatus = document.getElementById('drive-parse-status');

const toastEl = document.getElementById('toast');

/**
 * Extract Google Drive File ID from share URLs, open URLs, uc URLs, or raw IDs.
 */
function extractDriveFileId(input) {
  if (!input) return null;
  const trimmed = input.trim();

  // Pattern 1: /file/d/<ID>/
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{15,})/);
  if (fileMatch) return fileMatch[1];

  // Pattern 2: ?id=<ID> or &id=<ID>
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
  if (idParamMatch) return idParamMatch[1];

  // Pattern 3: Raw Google Drive ID
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

function getDriveEmbedUrl(fileId) {
  return `https://drive.google.com/file/d/${fileId}/preview`;
}

function getDriveViewUrl(fileId) {
  return `https://drive.google.com/file/d/${fileId}/view`;
}

function getDriveThumbnailUrl(fileId) {
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`;
}

async function loadState() {
  let remoteCatalog = null;
  const hasLocalVideos = Boolean(localStorage.getItem(STORAGE_VIDEOS_KEY));
  const hasLocalSettings = Boolean(localStorage.getItem(STORAGE_SETTINGS_KEY));
  const hasLocalCategories = Boolean(localStorage.getItem(STORAGE_CATEGORIES_KEY));

  if (!hasLocalVideos || !hasLocalSettings || !hasLocalCategories) {
    try {
      const res = await fetch('catalog.json', { cache: 'no-store' });
      if (res.ok) remoteCatalog = await res.json();
    } catch {
      // Fallback to built-in defaults
    }
  }

  try {
    const savedVideos = localStorage.getItem(STORAGE_VIDEOS_KEY);
    state.videos = savedVideos
      ? JSON.parse(savedVideos)
      : remoteCatalog?.videos || [...DEFAULT_VIDEOS];
  } catch {
    state.videos = [...DEFAULT_VIDEOS];
  }

  try {
    const savedSettings = localStorage.getItem(STORAGE_SETTINGS_KEY);
    state.settings = savedSettings
      ? { ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) }
      : { ...DEFAULT_SETTINGS, ...(remoteCatalog?.settings || {}) };
  } catch {
    state.settings = { ...DEFAULT_SETTINGS };
  }

  try {
    const savedCats = localStorage.getItem(STORAGE_CATEGORIES_KEY);
    state.categories = savedCats
      ? JSON.parse(savedCats)
      : remoteCatalog?.categories || [...DEFAULT_CATEGORIES];
  } catch {
    state.categories = [...DEFAULT_CATEGORIES];
  }

  try {
    const savedList = localStorage.getItem(STORAGE_LIST_KEY);
    state.myList = savedList ? JSON.parse(savedList) : [];
  } catch {
    state.myList = [];
  }

  applySettings();
  renderNavCategories();
}

function applySettings() {
  const s = state.settings || DEFAULT_SETTINGS;
  document.documentElement.style.setProperty('--accent-red', s.accentColor || '#e50914');
  document.documentElement.style.setProperty('--accent-red-hover', s.accentColor || '#f41824');
  document.documentElement.style.setProperty('--cols-mobile', String(s.mobileColumns || 2));
  document.documentElement.style.setProperty('--cols-desktop', String(s.desktopColumns || 5));

  document.querySelectorAll('.brand-mark').forEach((el) => {
    el.textContent = s.brandName || 'CINEVAULT';
  });
  const eyebrowEl = document.getElementById('hero-eyebrow');
  if (eyebrowEl) {
    eyebrowEl.textContent = s.heroEyebrow || 'FEATURED PREMIERE';
  }
  document.title = `${s.brandName || 'CINEVAULT'} — Stream Your Google Drive Library`;
}

function renderNavCategories() {
  const cats = ['All', ...(state.categories || DEFAULT_CATEGORIES), 'My List'];
  const desktopNav = document.querySelector('.nav-links');
  const mobileStrip = document.querySelector('.mobile-nav-strip');

  if (desktopNav) {
    desktopNav.innerHTML = '';
    cats.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nav-link${state.activeCategory === cat ? ' active' : ''}`;
      btn.dataset.filter = cat;
      btn.textContent = cat === 'All' ? 'Home' : cat === 'Documentary' ? 'Docs' : cat;
      btn.addEventListener('click', () => setActiveCategory(cat));
      desktopNav.appendChild(btn);
    });
  }

  if (mobileStrip) {
    mobileStrip.innerHTML = '';
    cats.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mob-pill${state.activeCategory === cat ? ' active' : ''}`;
      btn.dataset.filter = cat;
      btn.textContent = cat === 'Documentary' ? 'Docs' : cat;
      btn.addEventListener('click', () => setActiveCategory(cat));
      mobileStrip.appendChild(btn);
    });
  }

  const catSelect = document.getElementById('video-category-input');
  if (catSelect) {
    const current = catSelect.value;
    catSelect.innerHTML = '';
    (state.categories || DEFAULT_CATEGORIES).forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      catSelect.appendChild(opt);
    });
    if (current) catSelect.value = current;
  }
}

function saveVideos() {
  localStorage.setItem(STORAGE_VIDEOS_KEY, JSON.stringify(state.videos));
}

function saveMyList() {
  localStorage.setItem(STORAGE_LIST_KEY, JSON.stringify(state.myList));
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 2800);
}

function isInMyList(videoId) {
  return state.myList.includes(videoId);
}

function toggleMyList(videoId) {
  if (isInMyList(videoId)) {
    state.myList = state.myList.filter((id) => id !== videoId);
    showToast('Removed from My List');
  } else {
    state.myList.push(videoId);
    showToast('Added to My List');
  }
  saveMyList();
  renderHero();
  renderCatalog();
  if (state.currentVideo && state.currentVideo.id === videoId) {
    updatePlayerListButton(videoId);
  }
}

function getFeaturedVideo() {
  const targetId = state.settings?.featuredVideoId;
  return (
    (targetId && state.videos.find((v) => v.id === targetId)) ||
    state.videos.find((v) => v.featured) ||
    state.videos[0] ||
    DEFAULT_VIDEOS[0]
  );
}

function renderHero() {
  const featured = getFeaturedVideo();
  if (!featured) return;

  const showHero = state.activeCategory === 'All' && !state.searchQuery.trim();
  heroSection.classList.toggle('hidden', !showHero);
  if (!showHero) return;

  heroImg.src = featured.thumbnail;
  heroImg.alt = `${featured.title} backdrop`;
  heroTitle.textContent = featured.title.toUpperCase();
  heroDesc.textContent = featured.description;
  heroMeta.innerHTML = `
    <span class="meta-badge">${featured.sourceType === 'drive' ? 'DRIVE HD' : 'HD'}</span>
    <span>${featured.year}</span>
    <span>•</span>
    <span>${featured.category}</span>
    <span>•</span>
    <span>${featured.duration}</span>
  `;

  const saved = isInMyList(featured.id);
  heroListBtn.classList.toggle('in-list', saved);
  heroListBtn.innerHTML = saved
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"></polyline></svg><span>In My List</span>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"></path></svg><span>My List</span>`;

  heroPlayBtn.onclick = () => openPlayer(featured.id);
  heroListBtn.onclick = () => toggleMyList(featured.id);
}

function createVideoCard(video) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'video-card';
  card.setAttribute('aria-label', `Play ${video.title}`);

  const sourceLabel = video.sourceType === 'drive' ? 'Google Drive' : 'Stream';

  card.innerHTML = `
    <div class="card-thumb-wrap">
      <img src="${video.thumbnail}" alt="${escapeHtml(video.title)}" loading="lazy" onerror="this.src='assets/hero-horizon.jpg'" />
      <span class="card-drive-pill">${sourceLabel}</span>
      <span class="card-duration">${escapeHtml(video.duration || 'HD')}</span>
      <div class="card-play-badge">
        <span class="card-play-circle">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <polygon points="5 3 19 12 5 21 5 3"></polygon>
          </svg>
        </span>
      </div>
    </div>
    <div class="card-body">
      <div class="card-title">${escapeHtml(video.title)}</div>
      <div class="card-sub">
        <span>${escapeHtml(video.year)}</span>
        <span>•</span>
        <span>${escapeHtml(video.category)}</span>
      </div>
    </div>
  `;

  card.addEventListener('click', () => openPlayer(video.id));
  return card;
}

function getFilteredVideos() {
  const query = state.searchQuery.trim().toLowerCase();
  return state.videos.filter((video) => {
    const matchesCategory =
      state.activeCategory === 'All'
        ? true
        : state.activeCategory === 'My List'
          ? isInMyList(video.id)
          : video.category === state.activeCategory;

    const matchesSearch =
      !query ||
      video.title.toLowerCase().includes(query) ||
      video.category.toLowerCase().includes(query) ||
      (video.description && video.description.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });
}

function renderCatalog() {
  catalogContainer.innerHTML = '';
  const filtered = getFilteredVideos();

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  // If searching or filtering a single category, show one clean section
  if (state.activeCategory !== 'All' || state.searchQuery.trim()) {
    const heading =
      state.searchQuery.trim()
        ? `Search Results for "${state.searchQuery.trim()}"`
        : state.activeCategory === 'My List'
          ? 'My List'
          : state.activeCategory;

    catalogContainer.appendChild(buildCategorySection(heading, filtered));
    return;
  }

  // Group into Netflix-style sections when on Home ("All")
  const driveVideos = filtered.filter((v) => v.sourceType === 'drive');
  if (driveVideos.length > 0) {
    catalogContainer.appendChild(buildCategorySection('Your Google Drive Videos', driveVideos));
  }

  const trending = filtered.slice(0, 6);
  catalogContainer.appendChild(buildCategorySection('Trending Now', trending));

  const categories = [...new Set(filtered.map((v) => v.category))];
  categories.forEach((cat) => {
    const items = filtered.filter((v) => v.category === cat);
    if (items.length > 0) {
      catalogContainer.appendChild(buildCategorySection(cat, items));
    }
  });
}

function buildCategorySection(title, videos) {
  const section = document.createElement('section');
  section.className = 'category-section';

  const header = document.createElement('div');
  header.className = 'category-header';
  header.innerHTML = `
    <h2 class="category-title">${escapeHtml(title)}</h2>
    <span class="category-count">${videos.length} ${videos.length === 1 ? 'title' : 'titles'}</span>
  `;

  const grid = document.createElement('div');
  grid.className = 'video-grid';
  videos.forEach((video) => {
    grid.appendChild(createVideoCard(video));
  });

  section.appendChild(header);
  section.appendChild(grid);
  return section;
}

function openPlayer(videoId) {
  const video = state.videos.find((v) => v.id === videoId);
  if (!video) return;

  state.currentVideo = video;
  playerTitle.textContent = video.title;
  playerDesc.textContent = video.description || 'Streaming directly inside CineVault.';
  playerMetaRow.innerHTML = `
    <span class="meta-badge">${video.sourceType === 'drive' ? 'GOOGLE DRIVE' : 'HD STREAM'}</span>
    <span>${escapeHtml(video.year)}</span>
    <span>•</span>
    <span>${escapeHtml(video.category)}</span>
    <span>•</span>
    <span>${escapeHtml(video.duration || 'HD')}</span>
  `;

  playerStage.innerHTML = '';

  if (video.sourceType === 'drive' && video.driveId) {
    playerSourceTag.textContent = 'Google Drive Embedded Player';
    playerDriveFallback.href = getDriveViewUrl(video.driveId);
    playerDriveFallback.classList.remove('hidden');

    const iframe = document.createElement('iframe');
    iframe.src = getDriveEmbedUrl(video.driveId);
    iframe.title = `${video.title} — Google Drive Player`;
    iframe.allow = 'autoplay; fullscreen; encrypted-media';
    iframe.allowFullscreen = true;
    playerStage.appendChild(iframe);
  } else {
    playerSourceTag.textContent = 'In-Site Theater Player';
    playerDriveFallback.classList.add('hidden');

    const vidEl = document.createElement('video');
    vidEl.src = video.videoUrl;
    vidEl.poster = video.thumbnail;
    vidEl.controls = true;
    vidEl.autoplay = true;
    vidEl.playsInline = true;
    playerStage.appendChild(vidEl);
  }

  updatePlayerListButton(video.id);

  // Allow deleting user-added videos
  playerDeleteBtn.classList.toggle('hidden', Boolean(video.isDemo));
  playerDeleteBtn.onclick = () => {
    state.videos = state.videos.filter((v) => v.id !== video.id);
    saveVideos();
    closePlayer();
    renderHero();
    renderCatalog();
    showToast(`Removed "${video.title}"`);
  };

  // Render Up Next (4 other videos)
  upNextGrid.innerHTML = '';
  const related = state.videos.filter((v) => v.id !== video.id).slice(0, 4);
  related.forEach((item) => {
    upNextGrid.appendChild(createVideoCard(item));
  });

  playerModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function updatePlayerListButton(videoId) {
  const saved = isInMyList(videoId);
  playerListBtn.classList.toggle('in-list', saved);
  playerListBtn.textContent = saved ? '✓ In My List' : '+ My List';
  playerListBtn.onclick = () => toggleMyList(videoId);
}

function closePlayer() {
  playerModal.classList.add('hidden');
  playerStage.innerHTML = '';
  state.currentVideo = null;
  document.body.style.overflow = '';
}

function openAddModal() {
  addModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  driveUrlInput.focus();
}

function closeAddModal() {
  addModal.classList.add('hidden');
  document.body.style.overflow = '';
  addVideoForm.reset();
  driveParseStatus.textContent = 'Accepts /file/d/.../view, ?id=..., or raw File ID';
  driveParseStatus.className = 'field-hint';
}

function setActiveCategory(category) {
  state.activeCategory = category;

  document.querySelectorAll('.nav-link, .mob-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === category);
  });

  renderHero();
  renderCatalog();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Event Listeners
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 24);
});

document.querySelectorAll('.nav-link, .mob-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    setActiveCategory(btn.dataset.filter);
  });
});

searchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderHero();
  renderCatalog();
});

document.getElementById('empty-reset-btn').addEventListener('click', () => {
  searchInput.value = '';
  state.searchQuery = '';
  setActiveCategory('All');
});

closePlayerBtn.addEventListener('click', closePlayer);
playerModal.addEventListener('click', (e) => {
  if (e.target === playerModal) closePlayer();
});

openAddModalBtn.addEventListener('click', openAddModal);
closeAddModalBtn.addEventListener('click', closeAddModal);
cancelAddBtn.addEventListener('click', closeAddModal);
addModal.addEventListener('click', (e) => {
  if (e.target === addModal) closeAddModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!playerModal.classList.contains('hidden')) closePlayer();
    if (!addModal.classList.contains('hidden')) closeAddModal();
  }
});

driveUrlInput.addEventListener('input', () => {
  const val = driveUrlInput.value.trim();
  if (!val) {
    driveParseStatus.textContent = 'Accepts /file/d/.../view, ?id=..., or raw File ID';
    driveParseStatus.className = 'field-hint';
    return;
  }
  const fileId = extractDriveFileId(val);
  if (fileId) {
    driveParseStatus.textContent = `Detected Google Drive File ID: ${fileId}`;
    driveParseStatus.className = 'field-hint valid';
  } else {
    driveParseStatus.textContent = 'Could not detect a valid Google Drive File ID yet';
    driveParseStatus.className = 'field-hint invalid';
  }
});

addVideoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const rawLink = driveUrlInput.value.trim();
  const driveId = extractDriveFileId(rawLink);

  if (!driveId) {
    driveParseStatus.textContent = 'Please enter a valid Google Drive share link or File ID.';
    driveParseStatus.className = 'field-hint invalid';
    driveUrlInput.focus();
    return;
  }

  const title = document.getElementById('video-title-input').value.trim();
  const category = document.getElementById('video-category-input').value;
  const year = document.getElementById('video-year-input').value.trim() || '2026';
  const duration = document.getElementById('video-duration-input').value.trim() || 'HD';
  const customThumb = document.getElementById('video-thumb-input').value.trim();
  const description = document.getElementById('video-desc-input').value.trim();

  const newVideo = {
    id: `drive-${Date.now()}`,
    title,
    category,
    year,
    duration,
    thumbnail: customThumb || getDriveThumbnailUrl(driveId),
    description: description || 'Linked from Google Drive for in-site playback.',
    sourceType: 'drive',
    driveId,
    videoUrl: getDriveEmbedUrl(driveId),
    isDemo: false
  };

  state.videos.unshift(newVideo);
  saveVideos();
  closeAddModal();
  setActiveCategory('All');
  showToast(`Added "${title}" from Google Drive`);
});

document.getElementById('export-json-btn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state.videos, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'cinevault-videos.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Exported cinevault-videos.json');
});

document.getElementById('reset-demo-btn').addEventListener('click', () => {
  state.videos = [...DEFAULT_VIDEOS];
  state.myList = [];
  saveVideos();
  saveMyList();
  setActiveCategory('All');
  showToast('Demo catalog restored');
});

// Initialize
(async function init() {
  await loadState();
  renderHero();
  renderCatalog();
})();
