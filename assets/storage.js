/**
 * Local Storage Persistence Layer
 * Persists reading position, selected riwayah, page & ayah bookmarks,
 * recent pages, and reader preferences safely with graceful fallback.
 */

const STORAGE_KEY = "mushaf_f4t_state_v1";
const MAX_RECENTS = 18;
const MAX_BOOKMARKS = 200;

export const DEFAULT_PREFS = {
  fontScale: 1, // 0.85 to 1.45
  pageZoom: 1, // 0.8 to 1.5
  readingTheme: "ivory", // "ivory" | "parchment" | "night"
  showVerseNumbers: true,
  showHizbMarks: true,
  showTypesettingNote: true,
  showSurahBannerArabicOnly: false,
  ownerSyncEnabled: true,
  guestFollowSync: true,
};

function getDefaultState() {
  return {
    lastPage: 1,
    lastRiwayah: "HAFS_ASIM",
    pageBookmarks: [], // [{ page, label, createdAt }]
    ayahBookmarks: [], // [{ surah, ayah, page, riwayah, excerpt, createdAt }]
    recentPages: [], // [{ page, riwayah, timestamp }]
    prefs: { ...DEFAULT_PREFS },
  };
}

let memoryState = null;

function readRaw() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (_err) {
    return null;
  }
}

function writeRaw(state) {
  memoryState = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_err) {
    // Storage quota or private browsing
  }
}

export function loadState() {
  if (memoryState) return memoryState;
  const defaults = getDefaultState();
  const saved = readRaw();
  if (!saved) {
    memoryState = defaults;
    return memoryState;
  }
  memoryState = {
    lastPage: Number.isInteger(saved.lastPage) && saved.lastPage >= 1 && saved.lastPage <= 604 ? saved.lastPage : 1,
    lastRiwayah: typeof saved.lastRiwayah === "string" ? saved.lastRiwayah : defaults.lastRiwayah,
    pageBookmarks: Array.isArray(saved.pageBookmarks) ? saved.pageBookmarks : [],
    ayahBookmarks: Array.isArray(saved.ayahBookmarks) ? saved.ayahBookmarks : [],
    recentPages: Array.isArray(saved.recentPages) ? saved.recentPages : [],
    prefs: {
      ...DEFAULT_PREFS,
      ...(saved.prefs && typeof saved.prefs === "object" ? saved.prefs : {}),
    },
  };
  return memoryState;
}

export function saveReadingPosition(page, riwayahId) {
  const state = loadState();
  state.lastPage = page;
  state.lastRiwayah = riwayahId;

  const filtered = state.recentPages.filter(item => item.page !== page);
  filtered.unshift({
    page,
    riwayah: riwayahId,
    timestamp: Date.now(),
  });
  state.recentPages = filtered.slice(0, MAX_RECENTS);
  writeRaw(state);
  return state;
}

export function updatePrefs(patch) {
  const state = loadState();
  state.prefs = { ...state.prefs, ...patch };
  writeRaw(state);
  return state.prefs;
}

export function isPageBookmarked(page) {
  const state = loadState();
  return state.pageBookmarks.some(b => b.page === page);
}

export function togglePageBookmark(page, label = "") {
  const state = loadState();
  const idx = state.pageBookmarks.findIndex(b => b.page === page);
  let added = false;
  if (idx >= 0) {
    state.pageBookmarks.splice(idx, 1);
  } else {
    state.pageBookmarks.unshift({
      page,
      label,
      createdAt: Date.now(),
    });
    state.pageBookmarks = state.pageBookmarks.slice(0, MAX_BOOKMARKS);
    added = true;
  }
  writeRaw(state);
  return { added, bookmarks: state.pageBookmarks };
}

export function removePageBookmark(page) {
  const state = loadState();
  state.pageBookmarks = state.pageBookmarks.filter(b => b.page !== page);
  writeRaw(state);
  return state.pageBookmarks;
}

export function isAyahBookmarked(surah, ayah) {
  const state = loadState();
  return state.ayahBookmarks.some(b => b.surah === surah && b.ayah === ayah);
}

export function toggleAyahBookmark({ surah, ayah, page, riwayah, excerpt }) {
  const state = loadState();
  const idx = state.ayahBookmarks.findIndex(b => b.surah === surah && b.ayah === ayah);
  let added = false;
  if (idx >= 0) {
    state.ayahBookmarks.splice(idx, 1);
  } else {
    state.ayahBookmarks.unshift({
      surah,
      ayah,
      page,
      riwayah,
      excerpt: String(excerpt || "").slice(0, 140),
      createdAt: Date.now(),
    });
    state.ayahBookmarks = state.ayahBookmarks.slice(0, MAX_BOOKMARKS);
    added = true;
  }
  writeRaw(state);
  return { added, bookmarks: state.ayahBookmarks };
}

export function removeAyahBookmark(surah, ayah) {
  const state = loadState();
  state.ayahBookmarks = state.ayahBookmarks.filter(b => !(b.surah === surah && b.ayah === ayah));
  writeRaw(state);
  return state.ayahBookmarks;
}

export function clearAllBookmarks() {
  const state = loadState();
  state.pageBookmarks = [];
  state.ayahBookmarks = [];
  writeRaw(state);
  return state;
}
