const STORAGE_VIDEOS_KEY = 'cinevault_videos_v1';
const STORAGE_SETTINGS_KEY = 'cinevault_settings_v1';
const STORAGE_CATEGORIES_KEY = 'cinevault_categories_v1';
const AUTH_HASH_KEY = 'cinevault_admin_auth_hash_v1';
const AUTH_USER_KEY = 'cinevault_admin_user_v1';
const SESSION_AUTH_KEY = 'cinevault_admin_session_v1';
// SHA-256 of default credentials ("admin:CineVault@2026")
const DEFAULT_AUTH_HASH = 'c410253ae5dfdfa666f2250b12fb597ad9bde5687db893bf72119547cab2c82f';

const DEFAULT_SETTINGS = {
  brandName: 'CINEVAULT',
  heroEyebrow: 'FEATURED PREMIERE',
  accentColor: '#e50914',
  mobileColumns: 2,
  desktopColumns: 5,
  featuredVideoId: 'beyond-the-horizon'
};

const DEFAULT_CATEGORIES = ['Sci-Fi', 'Action', 'Drama', 'Documentary'];

const adminState = {
  videos: [],
  settings: { ...DEFAULT_SETTINGS },
  categories: [...DEFAULT_CATEGORIES],
  search: ''
};

// Elements
const toastEl = document.getElementById('admin-toast');
const sourceTypeEl = document.getElementById('v-source-type');
const driveGroupEl = document.getElementById('drive-input-group');
const mp4GroupEl = document.getElementById('mp4-input-group');
const driveUrlEl = document.getElementById('v-drive-url');
const driveStatusEl = document.getElementById('v-drive-status');

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.add('hidden'), 2600);
}

function extractDriveFileId(input) {
  if (!input) return null;
  const trimmed = input.trim();
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{15,})/);
  if (fileMatch) return fileMatch[1];
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
  if (idParamMatch) return idParamMatch[1];
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) return trimmed;
  return null;
}

async function loadAdminData() {
  let remoteCatalog = null;
  try {
    const res = await fetch('catalog.json', { cache: 'no-store' });
    if (res.ok) remoteCatalog = await res.json();
  } catch {
    // ignore
  }

  try {
    const savedVideos = localStorage.getItem(STORAGE_VIDEOS_KEY);
    adminState.videos = savedVideos
      ? JSON.parse(savedVideos)
      : remoteCatalog?.videos || [];
  } catch {
    adminState.videos = remoteCatalog?.videos || [];
  }

  try {
    const savedSettings = localStorage.getItem(STORAGE_SETTINGS_KEY);
    adminState.settings = savedSettings
      ? { ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) }
      : { ...DEFAULT_SETTINGS, ...(remoteCatalog?.settings || {}) };
  } catch {
    adminState.settings = { ...DEFAULT_SETTINGS };
  }

  try {
    const savedCats = localStorage.getItem(STORAGE_CATEGORIES_KEY);
    adminState.categories = savedCats
      ? JSON.parse(savedCats)
      : remoteCatalog?.categories || [...DEFAULT_CATEGORIES];
  } catch {
    adminState.categories = [...DEFAULT_CATEGORIES];
  }
}

function saveAllToStorage() {
  localStorage.setItem(STORAGE_VIDEOS_KEY, JSON.stringify(adminState.videos));
  localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(adminState.settings));
  localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(adminState.categories));
}

function applyAdminTheme() {
  document.documentElement.style.setProperty('--accent-red', adminState.settings.accentColor || '#e50914');
  document.getElementById('admin-brand-mark').textContent = adminState.settings.brandName || 'CINEVAULT';
}

function renderStats() {
  document.getElementById('stat-total-videos').textContent = adminState.videos.length;
  document.getElementById('stat-drive-videos').textContent = adminState.videos.filter(
    (v) => v.sourceType === 'drive'
  ).length;
  document.getElementById('stat-categories').textContent = adminState.categories.length;

  const featured =
    adminState.videos.find((v) => v.id === adminState.settings.featuredVideoId) ||
    adminState.videos.find((v) => v.featured) ||
    adminState.videos[0];
  document.getElementById('stat-featured-title').textContent = featured ? featured.title : 'None';
}

function renderCategoryOptions() {
  const select = document.getElementById('v-category');
  const current = select.value;
  select.innerHTML = '';
  adminState.categories.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  });
  if (current && adminState.categories.includes(current)) {
    select.value = current;
  }

  const listEl = document.getElementById('category-admin-list');
  listEl.innerHTML = '';
  adminState.categories.forEach((cat) => {
    const chip = document.createElement('div');
    chip.className = 'cat-chip';
    chip.innerHTML = `<span>${escapeHtml(cat)}</span>`;
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.title = `Remove ${cat}`;
    delBtn.textContent = '×';
    delBtn.addEventListener('click', () => {
      if (adminState.categories.length <= 1) {
        showToast('Keep at least 1 category');
        return;
      }
      adminState.categories = adminState.categories.filter((c) => c !== cat);
      saveAllToStorage();
      renderCategoryOptions();
      renderStats();
      showToast(`Removed category "${cat}"`);
    });
    chip.appendChild(delBtn);
    listEl.appendChild(chip);
  });
}

function renderSiteSettingsForm() {
  const s = adminState.settings;
  document.getElementById('s-brand-name').value = s.brandName || 'CINEVAULT';
  document.getElementById('s-hero-eyebrow').value = s.heroEyebrow || 'FEATURED PREMIERE';
  document.getElementById('s-accent-color').value = s.accentColor || '#e50914';
  document.getElementById('s-mobile-cols').value = String(s.mobileColumns || 2);
  document.getElementById('s-desktop-cols').value = String(s.desktopColumns || 5);

  const featSelect = document.getElementById('s-featured-video');
  featSelect.innerHTML = '';
  adminState.videos.forEach((v) => {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.textContent = v.title;
    featSelect.appendChild(opt);
  });
  if (s.featuredVideoId) featSelect.value = s.featuredVideoId;
}

function renderVideoList() {
  const container = document.getElementById('video-admin-list');
  container.innerHTML = '';

  const q = adminState.search.trim().toLowerCase();
  const filtered = adminState.videos.filter(
    (v) =>
      !q ||
      v.title.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q)
  );

  if (filtered.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted);font-size:0.86rem;">No videos found.</p>';
    return;
  }

  filtered.forEach((video) => {
    const isHero = video.id === adminState.settings.featuredVideoId;
    const item = document.createElement('div');
    item.className = 'video-admin-item';

    item.innerHTML = `
      <div class="video-admin-left">
        <img class="video-admin-thumb" src="${video.thumbnail}" alt="${escapeHtml(video.title)}" onerror="this.src='assets/hero-horizon.jpg'" />
        <div class="video-admin-meta">
          <div class="video-admin-title">
            ${escapeHtml(video.title)}
            ${isHero ? '<span class="badge-hero">HERO</span>' : ''}
          </div>
          <div class="video-admin-sub">
            ${video.sourceType === 'drive' ? 'Google Drive' : 'Direct MP4'} • ${escapeHtml(video.category)} • ${escapeHtml(video.year)} • ${escapeHtml(video.duration)}
          </div>
        </div>
      </div>
      <div class="video-admin-actions">
        <button type="button" class="mini-btn" data-action="hero">Set Hero</button>
        <button type="button" class="mini-btn" data-action="edit">Edit</button>
        <button type="button" class="mini-btn danger" data-action="delete">Delete</button>
      </div>
    `;

    item.querySelector('[data-action="hero"]').addEventListener('click', () => {
      adminState.settings.featuredVideoId = video.id;
      saveAllToStorage();
      renderSiteSettingsForm();
      renderVideoList();
      renderStats();
      showToast(`"${video.title}" is now the Hero Featured video`);
    });

    item.querySelector('[data-action="edit"]').addEventListener('click', () => {
      loadVideoIntoEditor(video);
    });

    item.querySelector('[data-action="delete"]').addEventListener('click', () => {
      adminState.videos = adminState.videos.filter((v) => v.id !== video.id);
      if (adminState.settings.featuredVideoId === video.id && adminState.videos[0]) {
        adminState.settings.featuredVideoId = adminState.videos[0].id;
      }
      saveAllToStorage();
      renderAll();
      showToast(`Deleted "${video.title}"`);
    });

    container.appendChild(item);
  });
}

function loadVideoIntoEditor(video) {
  document.getElementById('editor-heading').textContent = `Edit: ${video.title}`;
  document.getElementById('cancel-edit-btn').classList.remove('hidden');
  document.getElementById('edit-video-id').value = video.id;

  sourceTypeEl.value = video.sourceType === 'drive' ? 'drive' : 'mp4';
  toggleSourceFields();

  if (video.sourceType === 'drive') {
    driveUrlEl.value = video.driveId || video.videoUrl || '';
    document.getElementById('v-mp4-url').value = '';
  } else {
    document.getElementById('v-mp4-url').value = video.videoUrl || '';
    driveUrlEl.value = '';
  }

  document.getElementById('v-title').value = video.title;
  document.getElementById('v-category').value = video.category;
  document.getElementById('v-year').value = video.year || '2026';
  document.getElementById('v-duration').value = video.duration || 'HD';
  document.getElementById('v-thumb').value = video.thumbnail || '';
  document.getElementById('v-desc').value = video.description || '';
  document.getElementById('v-featured').checked =
    video.id === adminState.settings.featuredVideoId;

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetVideoEditor() {
  document.getElementById('editor-heading').textContent = 'Add New Video';
  document.getElementById('cancel-edit-btn').classList.add('hidden');
  document.getElementById('edit-video-id').value = '';
  document.getElementById('admin-video-form').reset();
  sourceTypeEl.value = 'drive';
  toggleSourceFields();
  driveStatusEl.textContent = 'Set Drive sharing to "Anyone with the link → Viewer"';
  driveStatusEl.className = 'field-hint';
}

function toggleSourceFields() {
  const isDrive = sourceTypeEl.value === 'drive';
  driveGroupEl.classList.toggle('hidden', !isDrive);
  mp4GroupEl.classList.toggle('hidden', isDrive);
}

function downloadCatalogJson() {
  const payload = {
    settings: adminState.settings,
    categories: adminState.categories,
    videos: adminState.videos
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'catalog.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Downloaded catalog.json');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderAll() {
  applyAdminTheme();
  renderStats();
  renderCategoryOptions();
  renderSiteSettingsForm();
  renderVideoList();
}

// Event Listeners
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tab}`));
  });
});

sourceTypeEl.addEventListener('change', toggleSourceFields);

driveUrlEl.addEventListener('input', () => {
  const val = driveUrlEl.value.trim();
  if (!val) {
    driveStatusEl.textContent = 'Set Drive sharing to "Anyone with the link → Viewer"';
    driveStatusEl.className = 'field-hint';
    return;
  }
  const id = extractDriveFileId(val);
  if (id) {
    driveStatusEl.textContent = `Detected Google Drive File ID: ${id}`;
    driveStatusEl.className = 'field-hint valid';
  } else {
    driveStatusEl.textContent = 'Invalid Google Drive link or File ID';
    driveStatusEl.className = 'field-hint invalid';
  }
});

document.getElementById('cancel-edit-btn').addEventListener('click', resetVideoEditor);

document.getElementById('admin-video-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('edit-video-id').value;
  const sourceType = sourceTypeEl.value;
  const title = document.getElementById('v-title').value.trim();
  const category = document.getElementById('v-category').value;
  const year = document.getElementById('v-year').value.trim() || '2026';
  const duration = document.getElementById('v-duration').value.trim() || 'HD';
  const customThumb = document.getElementById('v-thumb').value.trim();
  const description = document.getElementById('v-desc').value.trim();
  const setFeatured = document.getElementById('v-featured').checked;

  let driveId = null;
  let videoUrl = '';
  let thumbnail = customThumb;

  if (sourceType === 'drive') {
    driveId = extractDriveFileId(driveUrlEl.value.trim());
    if (!driveId) {
      driveStatusEl.textContent = 'Please enter a valid Google Drive share link or File ID.';
      driveStatusEl.className = 'field-hint invalid';
      driveUrlEl.focus();
      return;
    }
    videoUrl = `https://drive.google.com/file/d/${driveId}/preview`;
    if (!thumbnail) {
      thumbnail = `https://drive.google.com/thumbnail?id=${driveId}&sz=w800`;
    }
  } else {
    videoUrl = document.getElementById('v-mp4-url').value.trim();
    if (!videoUrl) {
      showToast('Please enter a valid MP4/WebM URL');
      return;
    }
    if (!thumbnail) thumbnail = 'assets/hero-horizon.jpg';
  }

  const videoObj = {
    id: editId || `${sourceType}-${Date.now()}`,
    title,
    category,
    year,
    duration,
    thumbnail,
    description: description || 'Streaming inside CineVault.',
    sourceType,
    driveId,
    videoUrl,
    isDemo: false
  };

  if (editId) {
    const idx = adminState.videos.findIndex((v) => v.id === editId);
    if (idx !== -1) adminState.videos[idx] = videoObj;
    showToast(`Updated "${title}"`);
  } else {
    adminState.videos.unshift(videoObj);
    showToast(`Added "${title}"`);
  }

  if (setFeatured) {
    adminState.settings.featuredVideoId = videoObj.id;
  }

  saveAllToStorage();
  resetVideoEditor();
  renderAll();
});

document.getElementById('admin-search').addEventListener('input', (e) => {
  adminState.search = e.target.value;
  renderVideoList();
});

document.getElementById('site-settings-form').addEventListener('submit', (e) => {
  e.preventDefault();
  adminState.settings = {
    brandName: document.getElementById('s-brand-name').value.trim() || 'CINEVAULT',
    heroEyebrow: document.getElementById('s-hero-eyebrow').value.trim() || 'FEATURED PREMIERE',
    accentColor: document.getElementById('s-accent-color').value,
    mobileColumns: Number(document.getElementById('s-mobile-cols').value) || 2,
    desktopColumns: Number(document.getElementById('s-desktop-cols').value) || 5,
    featuredVideoId: document.getElementById('s-featured-video').value
  };
  saveAllToStorage();
  renderAll();
  showToast('Site settings saved');
});

document.querySelectorAll('.swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById('s-accent-color').value = btn.dataset.color;
  });
});

document.getElementById('add-category-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('new-category-input');
  const name = input.value.trim();
  if (!name) return;
  if (adminState.categories.includes(name)) {
    showToast('Category already exists');
    return;
  }
  adminState.categories.push(name);
  input.value = '';
  saveAllToStorage();
  renderAll();
  showToast(`Added category "${name}"`);
});

document.getElementById('download-catalog-btn').addEventListener('click', downloadCatalogJson);
document.getElementById('publish-download-btn').addEventListener('click', downloadCatalogJson);

document.getElementById('import-catalog-input').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (Array.isArray(parsed.videos)) adminState.videos = parsed.videos;
    if (Array.isArray(parsed.categories)) adminState.categories = parsed.categories;
    if (parsed.settings) adminState.settings = { ...DEFAULT_SETTINGS, ...parsed.settings };
    saveAllToStorage();
    renderAll();
    showToast('Imported catalog.json');
  } catch {
    showToast('Invalid catalog.json file');
  }
  e.target.value = '';
});

document.getElementById('admin-reset-btn').addEventListener('click', async () => {
  localStorage.removeItem(STORAGE_VIDEOS_KEY);
  localStorage.removeItem(STORAGE_SETTINGS_KEY);
  localStorage.removeItem(STORAGE_CATEGORIES_KEY);
  await loadAdminData();
  renderAll();
  showToast('Restored default catalog & settings');
});

// =========================================
// AUTHENTICATION & SECURITY (SHA-256)
// =========================================
async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function getActiveAuthHash() {
  return localStorage.getItem(AUTH_HASH_KEY) || DEFAULT_AUTH_HASH;
}

function getActiveUserId() {
  return localStorage.getItem(AUTH_USER_KEY) || 'admin';
}

function unlockDashboard() {
  document.getElementById('admin-login-gate').classList.add('hidden');
  document.getElementById('admin-shell').classList.remove('hidden');
  document.getElementById('login-error').classList.add('hidden');
}

function lockDashboard() {
  sessionStorage.removeItem(SESSION_AUTH_KEY);
  document.getElementById('admin-shell').classList.add('hidden');
  document.getElementById('admin-login-gate').classList.remove('hidden');
  document.getElementById('admin-login-form').reset();
}

document.getElementById('admin-login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const userId = document.getElementById('login-user-id').value.trim();
  const password = document.getElementById('login-password').value;
  const errorEl = document.getElementById('login-error');

  const candidateHash = await sha256Hex(`${userId}:${password}`);
  const expectedHash = getActiveAuthHash();

  if (candidateHash === expectedHash) {
    sessionStorage.setItem(SESSION_AUTH_KEY, expectedHash);
    unlockDashboard();
    await loadAdminData();
    renderAll();
  } else {
    errorEl.textContent = 'Invalid User ID or Password.';
    errorEl.classList.remove('hidden');
  }
});

document.getElementById('admin-logout-btn').addEventListener('click', () => {
  lockDashboard();
  showToast('Signed out');
});

document.getElementById('security-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const currentPassword = document.getElementById('sec-current-password').value;
  const newUserId = document.getElementById('sec-new-userid').value.trim();
  const newPassword = document.getElementById('sec-new-password').value;

  const currentUserId = getActiveUserId();
  const currentHash = await sha256Hex(`${currentUserId}:${currentPassword}`);

  if (currentHash !== getActiveAuthHash()) {
    showToast('Current password is incorrect');
    return;
  }

  const newHash = await sha256Hex(`${newUserId}:${newPassword}`);
  localStorage.setItem(AUTH_USER_KEY, newUserId);
  localStorage.setItem(AUTH_HASH_KEY, newHash);
  sessionStorage.setItem(SESSION_AUTH_KEY, newHash);
  document.getElementById('security-form').reset();
  showToast(`Credentials updated for "${newUserId}"`);
});

document.getElementById('sec-reset-creds-btn').addEventListener('click', () => {
  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem(AUTH_HASH_KEY);
  sessionStorage.setItem(SESSION_AUTH_KEY, DEFAULT_AUTH_HASH);
  showToast('Reset to default User ID & Password');
});

// Initialize
(async function initAdmin() {
  const sessionHash = sessionStorage.getItem(SESSION_AUTH_KEY);
  if (sessionHash && sessionHash === getActiveAuthHash()) {
    unlockDashboard();
    await loadAdminData();
    renderAll();
  }
})();
