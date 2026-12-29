/**
 * Mushaf Application Controller
 * Orchestrates the 604-page Madinah Mushaf reader, four selectable riwayat,
 * search, bookmarks, verse contextual interactions, display modes, and
 * Free4Talk External App SDK integration with OWNER/GUEST synchronization.
 */

import {
  TOTAL_PAGES,
  clampPage,
  getPageLayout,
  getPageForAyah,
  getSurahMeta,
  toArabicDigits,
} from "./mushaf-data.js";
import {
  RIWAYAH_LIST,
  isValidRiwayahId,
  getRiwayahMeta,
  getCachedPageData,
  loadPageData,
  readCachedPlateFromDisk,
  cachePlateFromHttp,
  warmupAsbahani,
  loadPageRegions,
  prefetchAdjacentPages,
  registerCustomDataset,
  getCustomDatasetInfo,
  clearCustomDataset,
  hasCustomDataset,
} from "./riwayat.js";
import {
  loadState,
  saveReadingPosition,
  updatePrefs,
  isPageBookmarked,
  togglePageBookmark,
  removePageBookmark,
  isAyahBookmarked,
  toggleAyahBookmark,
  removeAyahBookmark,
  clearAllBookmarks,
} from "./storage.js";
import {
  renderMushafPage,
  renderPageLoading,
  renderPageError,
  createRubStarSvg,
} from "./mushaf-renderer.js";
import {
  renderPageNavTab,
  renderSurahNavTab,
  renderJuzNavTab,
} from "./navigation.js";
import { renderSearchTab } from "./search.js";
import {
  SYNC_ACTIONS,
  createSyncController,
} from "./sync.js";

export class MushafApp {
  constructor() {
    const persisted = loadState();
    this.state = {
      page: clampPage(persisted.lastPage),
      riwayah: isValidRiwayahId(persisted.lastRiwayah) ? persisted.lastRiwayah : "HAFS_ASIM",
      prefs: { ...persisted.prefs },
      selectedAyah: null, // { surah, ayah, page, text, surahMeta, riwayah }
      activeDrawer: null, // null | "page" | "surah" | "juz" | "search" | "bookmarks" | "settings" | "riwayah"
      displayMode: "normal", // "normal" | "minimized"
      // Free4Talk host session state (never fabricated)
      f4tReady: false,
      f4tStandalone: window.__MUSHAF_F4T_MODE__ === "standalone",
      me: null,
      participants: [],
    };

    this.renderToken = 0;
    this.free4Talk = null;
    this.sync = null;
    this.toastTimer = null;
    this.touchStartX = null;
    this.touchStartY = null;
    this.contextAnchorEl = null;
    this.lastPageDirection = 1;

    this.dom = {};
  }

  init() {
    this.cacheDom();
    this.applyThemeAndScale();
    this.bindUiEvents();
    this.initFree4TalkSdk();
    this.renderHeaderAndChrome();
    this.loadAndRenderPage(this.state.page);
  }

  cacheDom() {
    this.dom = {
      appShell: document.getElementById("app-shell"),
      headerSurah: document.getElementById("header-surah"),
      headerPage: document.getElementById("header-page"),
      headerRiwayahBtn: document.getElementById("header-riwayah-btn"),
      headerRiwayahLabel: document.getElementById("header-riwayah-label"),
      headerBookmarkBtn: document.getElementById("header-bookmark-btn"),
      headerSettingsBtn: document.getElementById("header-settings-btn"),
      headerExpandBtn: document.getElementById("header-expand-btn"),
      syncIndicator: document.getElementById("sync-indicator"),

      stage: document.getElementById("mushaf-stage"),
      pageViewport: document.getElementById("page-viewport"),
      pageContainer: document.getElementById("mushaf-page-container"),

      prevBtn: document.getElementById("btn-prev-page"),
      nextBtn: document.getElementById("btn-next-page"),
      fontDecBtn: document.getElementById("btn-font-dec"),
      fontIncBtn: document.getElementById("btn-font-inc"),
      fontSizeLabel: document.getElementById("font-size-label"),
      fullscreenBtn: document.getElementById("btn-fullscreen"),

      bottomNav: document.getElementById("bottom-nav"),
      drawerBackdrop: document.getElementById("drawer-backdrop"),
      drawer: document.getElementById("side-drawer"),
      drawerTitle: document.getElementById("drawer-title"),
      drawerBody: document.getElementById("drawer-body"),
      drawerCloseBtn: document.getElementById("drawer-close-btn"),

      riwayahPopover: document.getElementById("riwayah-popover"),
      riwayahListEl: document.getElementById("riwayah-list"),

      ayahMenu: document.getElementById("ayah-context-menu"),
      ayahMenuRef: document.getElementById("ayah-menu-ref"),
      ayahMenuCopy: document.getElementById("ayah-menu-copy"),
      ayahMenuBookmark: document.getElementById("ayah-menu-bookmark"),
      ayahMenuGoto: document.getElementById("ayah-menu-goto"),
      ayahMenuDetails: document.getElementById("ayah-menu-details"),
      ayahMenuClose: document.getElementById("ayah-menu-close"),

      toast: document.getElementById("toast"),
    };
  }

  // ---------------------------------------------------------------------------
  // FREE4TALK SDK INTEGRATION
  // ---------------------------------------------------------------------------

  isOwner() {
    if (!this.state.me) return true;
    const role = String(this.state.me.role || "").toUpperCase();
    return this.state.me.isOwner === true || role === "OWNER" || role === "HOST";
  }

  initFree4TalkSdk() {
    if (typeof window.Free4Talk !== "function") {
      console.warn("Free4Talk SDK is not available on window.");
      return;
    }

    this.free4Talk = window.Free4Talk();
    this.sync = createSyncController(this.free4Talk, {
      getAuthoritativeState: () => ({
        page: this.state.page,
        riwayah: this.state.riwayah,
        ownerSyncEnabled: this.state.prefs.ownerSyncEnabled,
        selectedAyah: this.state.selectedAyah
          ? { surah: this.state.selectedAyah.surah, ayah: this.state.selectedAyah.ayah }
          : null,
      }),
      onRemoteSync: msg => this.applyRemoteSyncMessage(msg),
    });

    // Register ALL required event listeners BEFORE calling sendReady()
    window.addEventListener("free4talk:me", ev => {
      const me = ev?.detail ?? null;
      this.state.me = me;
      this.renderHeaderAndChrome();
      if (this.state.activeDrawer === "settings") this.renderSettingsDrawer();
    });

    window.addEventListener("free4talk:participant-list", ev => {
      const list = Array.isArray(ev?.detail) ? ev.detail : [];
      this.state.participants = list;
      this.renderHeaderAndChrome();
      if (this.state.activeDrawer === "settings") this.renderSettingsDrawer();
    });

    window.addEventListener("free4talk:display-mode", ev => {
      const raw = ev?.detail;
      const modeStr = typeof raw === "string" ? raw : raw?.mode || raw?.displayMode || "normal";
      this.setDisplayMode(String(modeStr).toLowerCase().includes("mini") ? "minimized" : "normal");
    });

    window.addEventListener("free4talk:message", ev => {
      this.sync?.handleIncoming(ev?.detail, {
        myId: this.state.me?.id ?? this.state.me?.userId ?? null,
        isOwner: this.isOwner(),
        guestFollowSync: this.state.prefs.guestFollowSync,
        ownerSyncEnabled: this.state.prefs.ownerSyncEnabled,
        participants: this.state.participants,
      });
    });

    window.addEventListener("free4talk:ready", () => {
      this.state.f4tReady = true;
      // If we're a guest joining an active host room, request current owner state
      if (!this.state.f4tStandalone && !this.isOwner() && this.state.prefs.guestFollowSync) {
        this.sync?.requestSync(this.state.me?.id ?? this.state.me?.userId);
      }
      this.renderHeaderAndChrome();
      if (this.state.activeDrawer === "settings") this.renderSettingsDrawer();
    });

    // Call sendReady() ONLY after all event listeners are registered
    if (typeof this.free4Talk.sendReady === "function") {
      this.free4Talk.sendReady();
    }
  }

  applyRemoteSyncMessage(msg) {
    const p = msg.payload || {};
    switch (msg.action) {
      case SYNC_ACTIONS.PAGE_CHANGE:
        if (p.riwayah && p.riwayah !== this.state.riwayah) {
          this.state.riwayah = p.riwayah;
        }
        this.goToPage(p.page, { fromSync: true });
        this.showToast(`Synced to page ${p.page}`);
        break;

      case SYNC_ACTIONS.RIWAYAH_CHANGE:
        this.setRiwayah(p.riwayah, { fromSync: true, keepPage: true });
        if (p.page && p.page !== this.state.page) {
          this.goToPage(p.page, { fromSync: true });
        }
        this.showToast(`Riwayah synced: ${getRiwayahMeta(p.riwayah).shortEn}`);
        break;

      case SYNC_ACTIONS.SURAH_CHANGE: {
        const targetPage = p.page || getSurahMeta(p.surah)?.startPage || this.state.page;
        if (p.riwayah && p.riwayah !== this.state.riwayah) this.state.riwayah = p.riwayah;
        this.goToPage(targetPage, { fromSync: true });
        this.showToast(`Synced to ${getSurahMeta(p.surah)?.nameEn || `page ${targetPage}`}`);
        break;
      }

      case SYNC_ACTIONS.JUZ_CHANGE: {
        const targetPage = p.page || this.state.page;
        if (p.riwayah && p.riwayah !== this.state.riwayah) this.state.riwayah = p.riwayah;
        this.goToPage(targetPage, { fromSync: true });
        this.showToast(`Synced to Juz ${p.juz}`);
        break;
      }

      case SYNC_ACTIONS.AYAH_SELECT:
        if (p.surah === null && p.ayah === null) {
          this.state.selectedAyah = null;
          this.highlightSelectedAyahInDom();
        } else {
          const targetPage = p.page || getPageForAyah(p.surah, p.ayah);
          if (p.riwayah && p.riwayah !== this.state.riwayah) this.state.riwayah = p.riwayah;
          this.state.selectedAyah = {
            surah: p.surah,
            ayah: p.ayah,
            page: targetPage,
            surahMeta: getSurahMeta(p.surah),
            riwayah: this.state.riwayah,
          };
          if (targetPage !== this.state.page) {
            this.goToPage(targetPage, { fromSync: true, keepSelection: true });
          } else {
            this.highlightSelectedAyahInDom();
          }
          this.showToast(`Owner selected ${getSurahMeta(p.surah)?.nameEn} ${p.surah}:${p.ayah}`);
        }
        break;

      case SYNC_ACTIONS.SYNC_STATE:
        if (p.riwayah) this.state.riwayah = p.riwayah;
        this.state.selectedAyah = p.selectedAyah
          ? {
              surah: p.selectedAyah.surah,
              ayah: p.selectedAyah.ayah,
              page: p.page,
              surahMeta: getSurahMeta(p.selectedAyah.surah),
              riwayah: this.state.riwayah,
            }
          : null;
        this.goToPage(p.page, { fromSync: true, keepSelection: true });
        this.showToast(`Synced with session owner · Page ${p.page}`);
        break;

      default:
        break;
    }
  }

  emitOwnerSync(action, payload) {
    if (!this.sync) return;
    if (this.state.f4tStandalone) return;
    if (!this.isOwner()) return;
    if (!this.state.prefs.ownerSyncEnabled) return;
    this.sync.emitAction(action, payload, { reliable: true });
  }

  setDisplayMode(mode) {
    this.state.displayMode = mode === "minimized" ? "minimized" : "normal";
    this.dom.appShell.dataset.displayMode = this.state.displayMode;
    if (this.state.displayMode === "minimized") {
      this.closeDrawer();
      this.closeRiwayahPopover();
      this.hideAyahMenu();
    }
    this.renderHeaderAndChrome();
  }

  // ---------------------------------------------------------------------------
  // THEME, ZOOM, & CHROME
  // ---------------------------------------------------------------------------

  applyThemeAndScale() {
    const { readingTheme, fontScale } = this.state.prefs;
    const clampedScale = Math.round(Math.min(2, Math.max(0.75, Number(fontScale) || 1)) * 100) / 100;
    document.documentElement.dataset.theme = readingTheme || "ivory";
    document.documentElement.style.setProperty("--quran-font-scale", String(clampedScale));
    document.documentElement.style.setProperty("--page-zoom", "1");
    if (this.dom.fontSizeLabel) {
      this.dom.fontSizeLabel.textContent = `${Math.round(clampedScale * 100)}%`;
    }
    if (this.dom.fontDecBtn) {
      this.dom.fontDecBtn.disabled = clampedScale <= 0.75;
    }
    if (this.dom.fontIncBtn) {
      this.dom.fontIncBtn.disabled = clampedScale >= 2;
    }
    const settingsSlider = document.getElementById("settings-font-slider");
    const settingsLabel = document.getElementById("settings-font-label");
    if (settingsSlider && Number(settingsSlider.value) !== clampedScale) {
      settingsSlider.value = String(clampedScale);
    }
    if (settingsLabel) {
      settingsLabel.textContent = `Text Size (${Math.round(clampedScale * 100)}%)`;
    }
  }

  setFontScale(nextScale) {
    const clamped = Math.round(Math.min(2, Math.max(0.75, Number(nextScale) || 1)) * 100) / 100;
    this.state.prefs = updatePrefs({ fontScale: clamped, pageZoom: 1 });
    this.applyThemeAndScale();
  }

  renderHeaderAndChrome() {
    const layout = getPageLayout(this.state.page);
    const riwayah = getRiwayahMeta(this.state.riwayah);

    if (this.dom.headerSurah) {
      this.dom.headerSurah.textContent = layout.primarySurah.nameAr;
      this.dom.headerSurah.title = `Surah ${layout.primarySurah.nameEn} (${layout.primarySurah.number}) · Juz ${layout.juz}`;
    }
    if (this.dom.headerPage) {
      this.dom.headerPage.textContent = `${this.state.page} / ${TOTAL_PAGES}`;
    }
    if (this.dom.headerRiwayahLabel) {
      this.dom.headerRiwayahLabel.textContent = riwayah.shortAr;
      this.dom.headerRiwayahBtn.title = `${riwayah.nameEn} — Switch reading`;
    }

    // Bookmark button active state
    const bmActive = isPageBookmarked(this.state.page);
    if (this.dom.headerBookmarkBtn) {
      this.dom.headerBookmarkBtn.classList.toggle("is-active", bmActive);
      this.dom.headerBookmarkBtn.setAttribute("aria-pressed", String(bmActive));
      this.dom.headerBookmarkBtn.title = bmActive ? "Remove page bookmark" : "Bookmark this page";
    }

    // Sync indicator (only show meaningful status when inside Free4Talk host)
    if (this.dom.syncIndicator) {
      if (this.state.f4tStandalone) {
        this.dom.syncIndicator.hidden = true;
      } else {
        this.dom.syncIndicator.hidden = false;
        const owner = this.isOwner();
        const active = owner ? this.state.prefs.ownerSyncEnabled : this.state.prefs.guestFollowSync;
        this.dom.syncIndicator.textContent = owner
          ? active ? "Sync Host" : "Sync Off"
          : active ? "Following Host" : "Independent";
        this.dom.syncIndicator.classList.toggle("is-sync-active", active);
      }
    }

    // Disable prev/next at bounds
    if (this.dom.prevBtn) this.dom.prevBtn.disabled = this.state.page <= 1;
    if (this.dom.nextBtn) this.dom.nextBtn.disabled = this.state.page >= TOTAL_PAGES;

    // Update bottom nav active state
    if (this.dom.bottomNav) {
      for (const btn of this.dom.bottomNav.querySelectorAll("[data-tab]")) {
        btn.classList.toggle("is-active", btn.dataset.tab === this.state.activeDrawer);
      }
    }

    // Update expand button visibility in minimized preview
    if (this.dom.headerExpandBtn) {
      this.dom.headerExpandBtn.hidden = this.state.displayMode !== "minimized";
    }
  }

  // ---------------------------------------------------------------------------
  // PAGE LOADING & NAVIGATION
  // ---------------------------------------------------------------------------

  renderPageObject(pageData, pageNumber, slideDirection = null) {
    const persisted = loadState();
    const bookmarkedAyahSet = new Set(persisted.ayahBookmarks.map(b => `${b.surah}:${b.ayah}`));
    const isImagePlate = pageData.status === "image_page";

    renderMushafPage(this.dom.pageContainer, pageData, {
      prefs: this.state.prefs,
      selectedAyah: this.state.selectedAyah,
      bookmarkedAyahSet,
      isPageBookmarked: isPageBookmarked(pageNumber),
      onAyahClick: (ayahInfo, el) => this.openAyahMenu(ayahInfo, el),
      onUploadFile: file => this.handleCustomDatasetFile(file),
      onLoadUrl: url => this.handleCustomDatasetUrl(url),
      onSwitchRiwayah: id => this.setRiwayah(id, { keepPage: true }),
      loadRegionsDeferred: isImagePlate
        ? () => loadPageRegions(this.state.riwayah).then(map => map?.get(pageNumber) || [])
        : null,
      onRequestRegionsOnTap: isImagePlate
        ? () => this.showToast("Loading ayah tap positions…")
        : null,
      readCachedPlate: isImagePlate
        ? () => readCachedPlateFromDisk(this.state.riwayah, pageNumber)
        : null,
      onPlateLoadedFromNetwork: isImagePlate
        ? () => cachePlateFromHttp(this.state.riwayah, pageNumber)
        : null,
      onPlateReady: isImagePlate
        ? () => {
            if (this.state.page === pageNumber) {
              prefetchAdjacentPages(this.state.riwayah, pageNumber, this.lastPageDirection);
            }
          }
        : null,
    });

    // Apply subtle vertical slide transition when changing pages
    const sheet = this.dom.pageContainer.querySelector(".mushaf-page");
    if (sheet && slideDirection) {
      sheet.classList.add(slideDirection === "up" ? "slide-in-from-bottom" : "slide-in-from-top");
    }

    if (this.state.selectedAyah && this.state.selectedAyah.page === pageNumber) {
      this.highlightSelectedAyahInDom(true);
    }

    // For text riwayat, prefetch immediately once active page is rendered
    if (!isImagePlate) {
      prefetchAdjacentPages(this.state.riwayah, pageNumber, this.lastPageDirection);
    }
  }

  async loadAndRenderPage(pageNumber, slideDirection = null) {
    const token = ++this.renderToken;
    const layout = getPageLayout(pageNumber);
    const riwayah = getRiwayahMeta(this.state.riwayah);

    // Fast path: render synchronously in 0ms when already cached (no spinner flash!)
    const cached = getCachedPageData(this.state.riwayah, pageNumber);
    if (cached) {
      this.renderPageObject(cached, pageNumber, slideDirection);
      return;
    }

    // Image plates have their own instant frame + loading overlay inside renderImageMushafPage
    if (riwayah.status !== "verified_pages" || hasCustomDataset(riwayah.id)) {
      renderPageLoading(this.dom.pageContainer, layout, riwayah);
    }

    try {
      const pageData = await loadPageData(this.state.riwayah, pageNumber);
      if (token !== this.renderToken) return; // Stale request ignored
      this.renderPageObject(pageData, pageNumber, slideDirection);
    } catch (err) {
      if (token !== this.renderToken) return;
      renderPageError(this.dom.pageContainer, layout, riwayah, err?.message, () => {
        this.loadAndRenderPage(pageNumber, slideDirection);
      });
    }
  }

  goToPage(pageNumber, options = {}) {
    const prev = this.state.page;
    const next = clampPage(pageNumber);
    const changed = next !== prev;
    if (changed) {
      this.lastPageDirection = next > prev ? 1 : -1;
    }
    const slideDirection =
      options.slideDirection ?? (changed ? (next > prev ? "up" : "down") : null);

    this.state.page = next;
    if (!options.keepSelection) {
      this.state.selectedAyah = null;
    }
    this.hideAyahMenu();
    saveReadingPosition(this.state.page, this.state.riwayah);
    this.renderHeaderAndChrome();

    // Reset viewport scroll position immediately to match top/bottom entry edge
    if (this.dom.pageViewport) {
      this.dom.pageViewport.scrollTop = 0;
    }

    this.loadAndRenderPage(this.state.page, slideDirection);

    if (!options.fromSync && (changed || options.forceEmit)) {
      if (options.source === "SURAH" && options.surah) {
        this.emitOwnerSync(SYNC_ACTIONS.SURAH_CHANGE, {
          surah: options.surah,
          page: this.state.page,
          riwayah: this.state.riwayah,
        });
      } else if (options.source === "JUZ" && options.juz) {
        this.emitOwnerSync(SYNC_ACTIONS.JUZ_CHANGE, {
          juz: options.juz,
          page: this.state.page,
          riwayah: this.state.riwayah,
        });
      } else {
        this.emitOwnerSync(SYNC_ACTIONS.PAGE_CHANGE, {
          page: this.state.page,
          riwayah: this.state.riwayah,
        });
      }
    }
  }

  navigateFromPanel({ page, surah, ayah, juz, source }) {
    if (surah && ayah) {
      this.state.selectedAyah = {
        surah,
        ayah,
        page,
        surahMeta: getSurahMeta(surah),
        riwayah: this.state.riwayah,
      };
      this.goToPage(page, { keepSelection: true, source: "AYAH" });
      this.emitOwnerSync(SYNC_ACTIONS.AYAH_SELECT, {
        surah,
        ayah,
        page,
        riwayah: this.state.riwayah,
      });
    } else {
      this.goToPage(page, { surah, juz, source });
    }
    // Close drawer on smaller viewports so the Quran page stays front-and-center
    if (window.innerWidth < 1024) {
      this.closeDrawer();
    }
  }

  setRiwayah(riwayahId, { fromSync = false } = {}) {
    if (!isValidRiwayahId(riwayahId)) return;
    const changed = riwayahId !== this.state.riwayah;
    this.state.riwayah = riwayahId;
    saveReadingPosition(this.state.page, this.state.riwayah);
    this.closeRiwayahPopover();
    this.hideAyahMenu();
    this.renderHeaderAndChrome();
    this.loadAndRenderPage(this.state.page);

    if (this.state.activeDrawer === "search") {
      renderSearchTab(this.dom.drawerBody, {
        riwayahId: this.state.riwayah,
        onNavigate: target => this.navigateFromPanel(target),
      });
    } else if (this.state.activeDrawer === "settings") {
      this.renderSettingsDrawer();
    }

    if (changed) {
      const meta = getRiwayahMeta(riwayahId);
      this.showToast(`Switched to ${meta.shortEn} · Page ${this.state.page}`);
      if (!fromSync) {
        this.emitOwnerSync(SYNC_ACTIONS.RIWAYAH_CHANGE, {
          riwayah: riwayahId,
          page: this.state.page,
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // CUSTOM DATASET LOADER (e.g. Warsh an Nafi – Tariq al-Asbahani)
  // ---------------------------------------------------------------------------

  async handleCustomDatasetFile(file) {
    const statusEl = document.getElementById("dataset-upload-status");
    try {
      if (statusEl) statusEl.textContent = `Reading ${file.name}…`;
      const text = await file.text();
      const json = JSON.parse(text);
      const info = registerCustomDataset(this.state.riwayah, json, file.name);
      this.showToast(`Loaded ${info.ayahCount} ayahs from ${file.name}`);
      this.loadAndRenderPage(this.state.page);
    } catch (err) {
      if (statusEl) statusEl.textContent = err.message || "Could not parse dataset JSON.";
      this.showToast("Failed to load dataset JSON.");
    }
  }

  async handleCustomDatasetUrl(url) {
    const statusEl = document.getElementById("dataset-upload-status");
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        throw new Error("Only http:// or https:// URLs are supported.");
      }
      if (statusEl) statusEl.textContent = "Fetching verified dataset…";
      const res = await fetch(parsed.toString(), { mode: "cors" });
      if (!res.ok) throw new Error(`HTTP ${res.status} fetching dataset.`);
      const json = await res.json();
      const info = registerCustomDataset(this.state.riwayah, json, parsed.hostname);
      this.showToast(`Loaded ${info.ayahCount} ayahs from ${parsed.hostname}`);
      this.loadAndRenderPage(this.state.page);
    } catch (err) {
      if (statusEl) statusEl.textContent = err.message || "Could not fetch dataset URL.";
      this.showToast("Could not load dataset from URL.");
    }
  }

  // ---------------------------------------------------------------------------
  // VERSE CONTEXTUAL INTERACTIONS
  // ---------------------------------------------------------------------------

  highlightSelectedAyahInDom(scrollIntoView = false) {
    for (const el of this.dom.pageContainer.querySelectorAll(".ayah-span.is-selected, .ayah-region-box.is-selected")) {
      el.classList.remove("is-selected");
    }
    if (!this.state.selectedAyah) return;
    const { surah, ayah } = this.state.selectedAyah;
    const matches = this.dom.pageContainer.querySelectorAll(
      `.ayah-span[data-surah="${surah}"][data-ayah="${ayah}"], .ayah-region-box[data-surah="${surah}"][data-ayah="${ayah}"]`
    );
    if (matches.length > 0) {
      for (const m of matches) m.classList.add("is-selected");
      if (scrollIntoView) {
        matches[0].scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }

  openAyahMenu(ayahInfo, anchorEl) {
    this.state.selectedAyah = ayahInfo;
    this.contextAnchorEl = anchorEl;
    this.highlightSelectedAyahInDom(false);

    const riwayah = getRiwayahMeta(this.state.riwayah);
    const bm = isAyahBookmarked(ayahInfo.surah, ayahInfo.ayah);

    this.dom.ayahMenuRef.textContent = `${ayahInfo.surahMeta.nameEn} ${ayahInfo.surah}:${ayahInfo.ayah} · p. ${ayahInfo.page}`;
    this.dom.ayahMenuBookmark.textContent = bm ? "Remove bookmark" : "Bookmark ayah";
    this.dom.ayahMenuCopy.textContent = ayahInfo.text ? "Copy" : "Copy ref";
    this.dom.ayahMenuDetails.hidden = true;
    this.dom.ayahMenuDetails.textContent = "";

    const menu = this.dom.ayahMenu;
    menu.hidden = false;

    // Position cleanly near the tapped ayah while keeping within viewport bounds
    const rect = anchorEl.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    let top = rect.bottom + 8;
    if (top + menuRect.height > window.innerHeight - 76) {
      top = Math.max(12, rect.top - menuRect.height - 8);
    }
    let left = rect.left + rect.width / 2 - menuRect.width / 2;
    left = Math.max(12, Math.min(window.innerWidth - menuRect.width - 12, left));
    menu.style.top = `${top}px`;
    menu.style.left = `${left}px`;

    // Sync selection when owner picks a verse
    this.emitOwnerSync(SYNC_ACTIONS.AYAH_SELECT, {
      surah: ayahInfo.surah,
      ayah: ayahInfo.ayah,
      page: ayahInfo.page,
      riwayah: riwayah.id,
    });
  }

  hideAyahMenu() {
    if (this.dom.ayahMenu) {
      this.dom.ayahMenu.hidden = true;
    }
  }

  async copySelectedAyah() {
    const a = this.state.selectedAyah;
    if (!a) return;
    const riwayah = getRiwayahMeta(this.state.riwayah);
    const formatted = a.text
      ? `${a.text}\n— ${a.surahMeta.nameAr} (${a.surahMeta.nameEn} ${a.surah}:${a.ayah}) · ${riwayah.shortEn}`
      : `${a.surahMeta.nameAr} (${a.surahMeta.nameEn} ${a.surah}:${a.ayah}) · Page ${a.page} · ${riwayah.shortEn}`;
    try {
      await navigator.clipboard.writeText(formatted);
      this.showToast(`Copied ${a.surahMeta.nameEn} ${a.surah}:${a.ayah}`);
    } catch (_err) {
      // Fallback textarea copy for restricted iframe clipboards
      const ta = document.createElement("textarea");
      ta.value = formatted;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        this.showToast(`Copied ${a.surahMeta.nameEn} ${a.surah}:${a.ayah}`);
      } catch (_e) {
        this.showToast("Clipboard unavailable in this browser frame.");
      }
      ta.remove();
    }
    this.hideAyahMenu();
  }

  // ---------------------------------------------------------------------------
  // RIWAYAH SELECTOR POPOVER
  // ---------------------------------------------------------------------------

  toggleRiwayahPopover() {
    const pop = this.dom.riwayahPopover;
    if (!pop.hidden) {
      this.closeRiwayahPopover();
      return;
    }
    this.hideAyahMenu();
    this.renderRiwayahPopover();
    pop.hidden = false;
    this.dom.headerRiwayahBtn.setAttribute("aria-expanded", "true");
    // Pre-warm Archive.org TLS + current page plate while user views the selector
    warmupAsbahani(this.state.page);
  }

  closeRiwayahPopover() {
    if (!this.dom.riwayahPopover) return;
    this.dom.riwayahPopover.hidden = true;
    this.dom.headerRiwayahBtn?.setAttribute("aria-expanded", "false");
  }

  renderRiwayahPopover() {
    const list = this.dom.riwayahListEl;
    list.replaceChildren();

    for (const r of RIWAYAH_LIST) {
      const btn = document.createElement("button");
      btn.type = "button";
      const active = r.id === this.state.riwayah;
      btn.className = `riwayah-option${active ? " is-active" : ""}`;

      const top = document.createElement("div");
      top.className = "riwayah-option-top";
      const ar = document.createElement("span");
      ar.className = "riwayah-option-ar";
      ar.setAttribute("dir", "rtl");
      ar.textContent = r.nameAr;

      const statusText = document.createElement("span");
      statusText.className = "riwayah-option-status";
      if (r.status === "verified" || hasCustomDataset(r.id)) {
        statusText.textContent = active ? "Selected" : "Verified";
      } else if (r.status === "verified_pages") {
        statusText.textContent = active ? "Selected" : "Verified · 604p";
      } else {
        statusText.textContent = "Dataset needed";
      }
      top.append(ar, statusText);

      const en = document.createElement("div");
      en.className = "riwayah-option-en";
      en.textContent = r.nameEn;

      const meta = document.createElement("div");
      meta.className = "riwayah-option-meta";
      meta.textContent = r.status === "verified"
        ? `KFGQPC · ${r.scriptTradition}`
        : r.status === "verified_pages"
          ? hasCustomDataset(r.id)
            ? `Custom text loaded · ${r.scriptTradition}`
            : `604 authenticated plates · ${r.scriptTradition}`
          : hasCustomDataset(r.id)
            ? `Custom loaded · ${r.scriptTradition}`
            : "Load verified JSON to display verses";

      btn.append(top, en, meta);
      btn.addEventListener("click", () => this.setRiwayah(r.id));
      list.appendChild(btn);
    }
  }

  // ---------------------------------------------------------------------------
  // DRAWERS (Page, Surah, Juz, Search, Bookmarks, Settings)
  // ---------------------------------------------------------------------------

  openDrawer(tab) {
    if (this.state.activeDrawer === tab) {
      this.closeDrawer();
      return;
    }
    this.closeRiwayahPopover();
    this.hideAyahMenu();
    this.state.activeDrawer = tab;

    const titles = {
      page: "Page & Ayah Navigation",
      surah: "Surahs (114)",
      juz: "Juz & Hizb",
      search: "Search Quran",
      bookmarks: "Bookmarks & Recent",
      settings: "Reading & Session Settings",
    };

    this.dom.drawerTitle.textContent = titles[tab] || "Mushaf";
    this.dom.drawer.hidden = false;
    this.dom.drawerBackdrop.hidden = false;
    requestAnimationFrame(() => {
      this.dom.drawer.classList.add("is-open");
      this.dom.drawerBackdrop.classList.add("is-open");
    });

    const layout = getPageLayout(this.state.page);
    switch (tab) {
      case "page":
        renderPageNavTab(this.dom.drawerBody, this.state.page, target => this.navigateFromPanel(target));
        break;
      case "surah":
        renderSurahNavTab(this.dom.drawerBody, layout.primarySurah.number, target => this.navigateFromPanel(target));
        break;
      case "juz":
        renderJuzNavTab(this.dom.drawerBody, layout.juz, layout.hizbInfo.hizb, target => this.navigateFromPanel(target));
        break;
      case "search":
        renderSearchTab(this.dom.drawerBody, {
          riwayahId: this.state.riwayah,
          onNavigate: target => this.navigateFromPanel(target),
        });
        break;
      case "bookmarks":
        this.renderBookmarksDrawer();
        break;
      case "settings":
        this.renderSettingsDrawer();
        break;
      default:
        break;
    }

    this.renderHeaderAndChrome();
  }

  closeDrawer() {
    this.state.activeDrawer = null;
    this.dom.drawer.classList.remove("is-open");
    this.dom.drawerBackdrop.classList.remove("is-open");
    setTimeout(() => {
      if (!this.state.activeDrawer) {
        this.dom.drawer.hidden = true;
        this.dom.drawerBackdrop.hidden = true;
      }
    }, 180);
    this.renderHeaderAndChrome();
  }

  renderBookmarksDrawer() {
    const body = this.dom.drawerBody;
    body.replaceChildren();
    const persisted = loadState();
    const layout = getPageLayout(this.state.page);

    const wrap = document.createElement("div");
    wrap.className = "nav-pane";

    // Primary action: bookmark/unbookmark current page
    const curBtn = document.createElement("button");
    curBtn.type = "button";
    curBtn.className = "btn btn-primary btn-block";
    const currentlyBookmarked = isPageBookmarked(this.state.page);
    curBtn.textContent = currentlyBookmarked
      ? `Remove Bookmark · Page ${this.state.page}`
      : `Bookmark Current Page (${this.state.page} · ${layout.primarySurah.nameEn})`;
    curBtn.addEventListener("click", () => {
      const res = togglePageBookmark(this.state.page, layout.primarySurah.nameEn);
      this.showToast(res.added ? `Bookmarked page ${this.state.page}` : `Removed page ${this.state.page} bookmark`);
      this.renderHeaderAndChrome();
      this.loadAndRenderPage(this.state.page);
      this.renderBookmarksDrawer();
    });
    wrap.appendChild(curBtn);

    // Bookmarked Pages
    const pHead = document.createElement("h3");
    pHead.className = "panel-subhead";
    pHead.textContent = `Saved Pages (${persisted.pageBookmarks.length})`;
    wrap.appendChild(pHead);

    if (persisted.pageBookmarks.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-note";
      empty.textContent = "No page bookmarks yet.";
      wrap.appendChild(empty);
    } else {
      for (const bm of persisted.pageBookmarks) {
        const row = document.createElement("div");
        row.className = "bookmark-row";

        const goBtn = document.createElement("button");
        goBtn.type = "button";
        goBtn.className = "bookmark-main";
        const title = document.createElement("span");
        title.className = "index-title tabular-nums";
        title.textContent = `Page ${bm.page} (${toArabicDigits(bm.page)})`;
        const sub = document.createElement("span");
        sub.className = "index-meta";
        sub.textContent = bm.label || getPageLayout(bm.page).primarySurah.nameEn;
        goBtn.append(title, sub);
        goBtn.addEventListener("click", () => this.navigateFromPanel({ page: bm.page, source: "PAGE" }));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "icon-btn-sm";
        delBtn.title = "Remove bookmark";
        delBtn.setAttribute("aria-label", `Remove page ${bm.page} bookmark`);
        delBtn.textContent = "×";
        delBtn.addEventListener("click", () => {
          removePageBookmark(bm.page);
          if (bm.page === this.state.page) this.loadAndRenderPage(this.state.page);
          this.renderHeaderAndChrome();
          this.renderBookmarksDrawer();
        });

        row.append(goBtn, delBtn);
        wrap.appendChild(row);
      }
    }

    // Bookmarked Ayahs
    const aHead = document.createElement("h3");
    aHead.className = "panel-subhead";
    aHead.textContent = `Saved Ayahs (${persisted.ayahBookmarks.length})`;
    wrap.appendChild(aHead);

    if (persisted.ayahBookmarks.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-note";
      empty.textContent = "Tap any ayah while reading to bookmark it.";
      wrap.appendChild(empty);
    } else {
      for (const ab of persisted.ayahBookmarks) {
        const meta = getSurahMeta(ab.surah);
        const row = document.createElement("div");
        row.className = "bookmark-row";

        const goBtn = document.createElement("button");
        goBtn.type = "button";
        goBtn.className = "bookmark-main";
        const title = document.createElement("span");
        title.className = "index-title";
        title.textContent = `${meta?.nameEn || `Surah ${ab.surah}`} ${ab.surah}:${ab.ayah} · p. ${ab.page}`;
        const excerpt = document.createElement("span");
        excerpt.className = "bookmark-excerpt";
        excerpt.setAttribute("dir", "rtl");
        excerpt.textContent = ab.excerpt;
        goBtn.append(title, excerpt);
        goBtn.addEventListener("click", () =>
          this.navigateFromPanel({ page: ab.page, surah: ab.surah, ayah: ab.ayah, source: "AYAH" })
        );

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "icon-btn-sm";
        delBtn.title = "Remove ayah bookmark";
        delBtn.setAttribute("aria-label", `Remove ${ab.surah}:${ab.ayah} bookmark`);
        delBtn.textContent = "×";
        delBtn.addEventListener("click", () => {
          removeAyahBookmark(ab.surah, ab.ayah);
          if (ab.page === this.state.page) this.loadAndRenderPage(this.state.page);
          this.renderBookmarksDrawer();
        });

        row.append(goBtn, delBtn);
        wrap.appendChild(row);
      }
    }

    // Recently Opened Pages
    const rHead = document.createElement("h3");
    rHead.className = "panel-subhead";
    rHead.textContent = "Recently Opened";
    wrap.appendChild(rHead);

    const recentsGrid = document.createElement("div");
    recentsGrid.className = "quick-links-grid";
    for (const rc of persisted.recentPages.slice(0, 9)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-link-btn";
      const t = document.createElement("span");
      t.className = "quick-link-title tabular-nums";
      t.textContent = `Page ${rc.page}`;
      const s = document.createElement("span");
      s.className = "quick-link-sub";
      s.textContent = getPageLayout(rc.page).primarySurah.nameEn;
      btn.append(t, s);
      btn.addEventListener("click", () => this.navigateFromPanel({ page: rc.page, source: "PAGE" }));
      recentsGrid.appendChild(btn);
    }
    wrap.appendChild(recentsGrid);

    if (persisted.pageBookmarks.length > 0 || persisted.ayahBookmarks.length > 0) {
      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.className = "btn btn-ghost btn-block";
      clearBtn.textContent = "Clear all bookmarks";
      clearBtn.addEventListener("click", () => {
        clearAllBookmarks();
        this.renderHeaderAndChrome();
        this.loadAndRenderPage(this.state.page);
        this.renderBookmarksDrawer();
        this.showToast("Cleared saved bookmarks");
      });
      wrap.appendChild(clearBtn);
    }

    body.appendChild(wrap);
  }

  renderSettingsDrawer() {
    const body = this.dom.drawerBody;
    body.replaceChildren();
    const wrap = document.createElement("div");
    wrap.className = "nav-pane";

    const riwayah = getRiwayahMeta(this.state.riwayah);

    // Reading Theme
    const themeHead = document.createElement("h3");
    themeHead.className = "panel-subhead";
    themeHead.textContent = "Paper Theme";
    wrap.appendChild(themeHead);

    const themeSeg = document.createElement("div");
    themeSeg.className = "segmented-control";
    for (const [val, label] of [["ivory", "Warm Ivory"], ["parchment", "Parchment"], ["night", "Night"]]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `seg-btn${this.state.prefs.readingTheme === val ? " is-active" : ""}`;
      btn.textContent = label;
      btn.addEventListener("click", () => {
        this.state.prefs = updatePrefs({ readingTheme: val });
        this.applyThemeAndScale();
        this.renderSettingsDrawer();
      });
      themeSeg.appendChild(btn);
    }
    wrap.appendChild(themeSeg);

    // Adjustable Text Size (works for both Arabic script and image plates)
    const currentScale = Math.round(Math.min(2, Math.max(0.75, Number(this.state.prefs.fontScale) || 1)) * 100) / 100;
    const fontLabel = document.createElement("label");
    fontLabel.id = "settings-font-label";
    fontLabel.className = "field-label";
    fontLabel.textContent = `Text Size (${Math.round(currentScale * 100)}%)`;
    const fontSlider = document.createElement("input");
    fontSlider.id = "settings-font-slider";
    fontSlider.type = "range";
    fontSlider.className = "page-slider";
    fontSlider.min = "0.75";
    fontSlider.max = "2";
    fontSlider.step = "0.05";
    fontSlider.value = String(currentScale);
    fontSlider.addEventListener("input", () => {
      this.setFontScale(Number(fontSlider.value));
    });
    const fontPresets = document.createElement("div");
    fontPresets.className = "segmented-control";
    for (const [val, label] of [[0.85, "Small"], [1, "Default"], [1.3, "Large"], [1.6, "XL"]]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `seg-btn${Math.abs(currentScale - val) < 0.03 ? " is-active" : ""}`;
      btn.textContent = label;
      btn.addEventListener("click", () => {
        this.setFontScale(val);
        this.renderSettingsDrawer();
      });
      fontPresets.appendChild(btn);
    }
    wrap.append(fontLabel, fontSlider, fontPresets);

    // Display Preferences
    const dispHead = document.createElement("h3");
    dispHead.className = "panel-subhead";
    dispHead.textContent = "Mushaf Display";
    wrap.appendChild(dispHead);

    const makeToggle = (labelText, checked, onChange) => {
      const label = document.createElement("label");
      label.className = "toggle-row";
      const span = document.createElement("span");
      span.textContent = labelText;
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = Boolean(checked);
      input.addEventListener("change", () => onChange(input.checked));
      label.append(span, input);
      return label;
    };

    wrap.append(
      makeToggle("Show verse number rosettes", this.state.prefs.showVerseNumbers, val => {
        this.state.prefs = updatePrefs({ showVerseNumbers: val });
        this.loadAndRenderPage(this.state.page);
      }),
      makeToggle("Show Hizb & Rub' markers", this.state.prefs.showHizbMarks, val => {
        this.state.prefs = updatePrefs({ showHizbMarks: val });
        this.loadAndRenderPage(this.state.page);
      }),
      makeToggle("Show source & typesetting note", this.state.prefs.showTypesettingNote, val => {
        this.state.prefs = updatePrefs({ showTypesettingNote: val });
        this.loadAndRenderPage(this.state.page);
      })
    );

    // Free4Talk Session & Real-Time Synchronization
    const syncHead = document.createElement("h3");
    syncHead.className = "panel-subhead";
    syncHead.textContent = "Free4Talk Synchronization";
    wrap.appendChild(syncHead);

    const sessionNote = document.createElement("p");
    sessionNote.className = "panel-note";
    const owner = this.isOwner();
    if (this.state.f4tStandalone) {
      sessionNote.textContent =
        "Running standalone outside Free4Talk. When loaded inside a Free4Talk room, OWNER/GUEST synchronization activates via the host SDK.";
    } else {
      sessionNote.textContent = `Role: ${owner ? "OWNER" : "GUEST"} · Participants: ${this.state.participants.length}`;
    }
    wrap.appendChild(sessionNote);

    if (owner) {
      wrap.appendChild(
        makeToggle("Broadcast reading changes to guests", this.state.prefs.ownerSyncEnabled, val => {
          this.state.prefs = updatePrefs({ ownerSyncEnabled: val });
          this.renderHeaderAndChrome();
          if (val) {
            this.emitOwnerSync(SYNC_ACTIONS.SYNC_STATE, {
              page: this.state.page,
              riwayah: this.state.riwayah,
              ownerSyncEnabled: true,
              selectedAyah: this.state.selectedAyah
                ? { surah: this.state.selectedAyah.surah, ayah: this.state.selectedAyah.ayah }
                : null,
            });
          }
        })
      );
    } else {
      wrap.appendChild(
        makeToggle("Follow OWNER page & riwayah changes", this.state.prefs.guestFollowSync, val => {
          this.state.prefs = updatePrefs({ guestFollowSync: val });
          this.renderHeaderAndChrome();
          if (val && !this.state.f4tStandalone) {
            this.sync?.requestSync(this.state.me?.id ?? this.state.me?.userId);
          }
        })
      );
      if (!this.state.f4tStandalone) {
        const reqBtn = document.createElement("button");
        reqBtn.type = "button";
        reqBtn.className = "btn btn-secondary btn-block";
        reqBtn.textContent = "Sync with Owner now";
        reqBtn.addEventListener("click", () => {
          this.sync?.requestSync(this.state.me?.id ?? this.state.me?.userId);
          this.showToast("Requested current position from owner");
        });
        wrap.appendChild(reqBtn);
      }
    }

    // Display mode switch (useful in standalone preview & testing minimized layout)
    const modeRow = document.createElement("div");
    modeRow.className = "segmented-control";
    for (const [m, label] of [["normal", "Normal View"], ["minimized", "Minimized View"]]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `seg-btn${this.state.displayMode === m ? " is-active" : ""}`;
      btn.textContent = label;
      btn.addEventListener("click", () => {
        if (this.free4Talk && typeof this.free4Talk.setLocalDisplayModePreview === "function") {
          this.free4Talk.setLocalDisplayModePreview(m);
        } else {
          this.setDisplayMode(m);
        }
      });
      modeRow.appendChild(btn);
    }
    wrap.appendChild(modeRow);

    // Real participant list when connected inside Free4Talk
    if (!this.state.f4tStandalone && this.state.participants.length > 0) {
      const pTitle = document.createElement("h3");
      pTitle.className = "panel-subhead";
      pTitle.textContent = `Room Participants (${this.state.participants.length})`;
      wrap.appendChild(pTitle);

      const pList = document.createElement("ul");
      pList.className = "participant-list";
      for (const p of this.state.participants) {
        const li = document.createElement("li");
        const name = p.name || p.username || p.displayName || String(p.id || "Participant");
        const role = p.isOwner || String(p.role || "").toUpperCase() === "OWNER" ? "Owner" : "Guest";
        li.textContent = `${name} · ${role}`;
        pList.appendChild(li);
      }
      wrap.appendChild(pList);
    }

    // Current Riwayah Provenance Info
    const provHead = document.createElement("h3");
    provHead.className = "panel-subhead";
    provHead.textContent = "Current Reading Source";
    wrap.appendChild(provHead);

    const provCard = document.createElement("div");
    provCard.className = "provenance-block";
    const provTitle = document.createElement("p");
    provTitle.className = "provenance-title";
    provTitle.textContent = `${riwayah.nameEn} — ${riwayah.nameAr}`;
    const provDesc = document.createElement("p");
    provDesc.className = "panel-note";
    provDesc.textContent = `${riwayah.orthographyNote} ${riwayah.typesettingNote}`;
    provCard.append(provTitle, provDesc);

    const customInfo = getCustomDatasetInfo(riwayah.id);
    if (customInfo) {
      const cInfo = document.createElement("p");
      cInfo.className = "panel-note";
      cInfo.textContent = `Loaded custom dataset: ${customInfo.sourceLabel} (${customInfo.ayahCount} ayahs).`;
      const clearCustomBtn = document.createElement("button");
      clearCustomBtn.type = "button";
      clearCustomBtn.className = "btn btn-ghost";
      clearCustomBtn.textContent = "Unload custom dataset (return to 604p plates)";
      clearCustomBtn.addEventListener("click", () => {
        clearCustomDataset(riwayah.id);
        this.loadAndRenderPage(this.state.page);
        this.renderSettingsDrawer();
      });
      provCard.append(cInfo, clearCustomBtn);
    } else if (riwayah.hasCustomDatasetLoader) {
      const optInput = document.createElement("input");
      optInput.type = "file";
      optInput.accept = "application/json,.json";
      optInput.className = "visually-hidden";
      optInput.addEventListener("change", () => {
        const f = optInput.files?.[0];
        if (f) this.handleCustomDatasetFile(f).then(() => this.renderSettingsDrawer());
        optInput.value = "";
      });
      const optBtn = document.createElement("button");
      optBtn.type = "button";
      optBtn.className = "btn btn-secondary";
      optBtn.textContent = "Attach optional text JSON (for search)";
      optBtn.addEventListener("click", () => optInput.click());
      provCard.append(optInput, optBtn);
    }

    wrap.appendChild(provCard);
    body.appendChild(wrap);
  }

  // ---------------------------------------------------------------------------
  // GLOBAL EVENTS (Buttons, Keyboard, Swipe, Zoom, Fullscreen)
  // ---------------------------------------------------------------------------

  bindUiEvents() {
    // Header actions
    this.dom.headerRiwayahBtn?.addEventListener("click", e => {
      e.stopPropagation();
      this.toggleRiwayahPopover();
    });
    this.dom.headerBookmarkBtn?.addEventListener("click", () => {
      const layout = getPageLayout(this.state.page);
      const res = togglePageBookmark(this.state.page, layout.primarySurah.nameEn);
      this.showToast(res.added ? `Bookmarked page ${this.state.page}` : `Removed bookmark for page ${this.state.page}`);
      this.renderHeaderAndChrome();
      this.loadAndRenderPage(this.state.page);
    });
    this.dom.headerSettingsBtn?.addEventListener("click", () => this.openDrawer("settings"));
    this.dom.headerExpandBtn?.addEventListener("click", () => {
      if (this.free4Talk && typeof this.free4Talk.setLocalDisplayModePreview === "function") {
        this.free4Talk.setLocalDisplayModePreview("normal");
      } else {
        this.setDisplayMode("normal");
      }
    });

    // Page navigation arrows (RTL convention: Next page moves forward to LEFT, Previous to RIGHT)
    this.dom.nextBtn?.addEventListener("click", () => this.goToPage(this.state.page + 1));
    this.dom.prevBtn?.addEventListener("click", () => this.goToPage(this.state.page - 1));

    // Adjustable text size controls (A− / 100% / A+)
    this.dom.fontDecBtn?.addEventListener("click", () =>
      this.setFontScale((Number(this.state.prefs.fontScale) || 1) - 0.1)
    );
    this.dom.fontIncBtn?.addEventListener("click", () =>
      this.setFontScale((Number(this.state.prefs.fontScale) || 1) + 0.1)
    );
    this.dom.fontSizeLabel?.addEventListener("click", () => this.setFontScale(1));

    // Fullscreen toggle
    this.dom.fullscreenBtn?.addEventListener("click", async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      } catch (_err) {
        this.showToast("Fullscreen is restricted by the current host frame.");
      }
    });

    // Bottom navigation tabs
    this.dom.bottomNav?.addEventListener("click", e => {
      const btn = e.target.closest("[data-tab]");
      if (btn) this.openDrawer(btn.dataset.tab);
    });

    // Drawer close
    this.dom.drawerCloseBtn?.addEventListener("click", () => this.closeDrawer());
    this.dom.drawerBackdrop?.addEventListener("click", () => this.closeDrawer());

    // Ayah context menu actions
    this.dom.ayahMenuCopy?.addEventListener("click", () => this.copySelectedAyah());
    this.dom.ayahMenuBookmark?.addEventListener("click", () => {
      const a = this.state.selectedAyah;
      if (!a) return;
      const res = toggleAyahBookmark({
        surah: a.surah,
        ayah: a.ayah,
        page: a.page,
        riwayah: this.state.riwayah,
        excerpt: a.text,
      });
      this.dom.ayahMenuBookmark.textContent = res.added ? "Remove bookmark" : "Bookmark ayah";
      this.showToast(res.added ? `Bookmarked ${a.surahMeta.nameEn} ${a.surah}:${a.ayah}` : "Removed ayah bookmark");
      this.loadAndRenderPage(this.state.page);
    });
    this.dom.ayahMenuGoto?.addEventListener("click", () => {
      const a = this.state.selectedAyah;
      if (!a) return;
      const page = getPageForAyah(a.surah, a.ayah);
      this.goToPage(page, { keepSelection: true, source: "AYAH" });
      this.highlightSelectedAyahInDom(true);
      this.hideAyahMenu();
    });
    this.dom.ayahMenuClose?.addEventListener("click", () => this.hideAyahMenu());
    this.dom.ayahMenuRef?.addEventListener("click", () => {
      const a = this.state.selectedAyah;
      if (!a) return;
      const r = getRiwayahMeta(this.state.riwayah);
      const layout = getPageLayout(a.page);
      this.dom.ayahMenuDetails.hidden = !this.dom.ayahMenuDetails.hidden;
      this.dom.ayahMenuDetails.textContent =
        `${a.surahMeta.nameAr} (${a.surahMeta.nameEn}) · Surah ${a.surah}, Ayah ${a.ayah} · Page ${a.page} · Juz ${layout.juz} · ${r.shortEn}`;
    });

    // Global dismiss for popovers / context menu
    document.addEventListener("click", e => {
      if (!this.dom.riwayahPopover.hidden && !this.dom.riwayahPopover.contains(e.target) && !this.dom.headerRiwayahBtn.contains(e.target)) {
        this.closeRiwayahPopover();
      }
      if (
        !this.dom.ayahMenu.hidden &&
        !this.dom.ayahMenu.contains(e.target) &&
        !e.target.closest(".ayah-span, .ayah-region-box")
      ) {
        this.hideAyahMenu();
      }
    });

    // Keyboard shortcuts (supports both vertical Up/Down and RTL Left/Right)
    document.addEventListener("keydown", e => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        if (e.key === "Escape") {
          this.closeDrawer();
          this.closeRiwayahPopover();
          this.hideAyahMenu();
        }
        return;
      }
      if (e.key === "Escape") {
        this.closeDrawer();
        this.closeRiwayahPopover();
        this.hideAyahMenu();
      } else if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        this.goToPage(this.state.page + 1, { slideDirection: "up" });
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        this.goToPage(this.state.page - 1, { slideDirection: "down" });
      } else if (e.key === "ArrowLeft") {
        this.goToPage(this.state.page + 1, { slideDirection: "up" });
      } else if (e.key === "ArrowRight") {
        this.goToPage(this.state.page - 1, { slideDirection: "down" });
      } else if (e.key === "/") {
        e.preventDefault();
        this.openDrawer("search");
      } else if ((e.key === "+" || e.key === "=") && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        this.setFontScale((Number(this.state.prefs.fontScale) || 1) + 0.1);
      } else if (e.key === "-" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        this.setFontScale((Number(this.state.prefs.fontScale) || 1) - 0.1);
      } else if (e.key === "0" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        this.setFontScale(1);
      }
    });

    // Vertical & horizontal touch swipe navigation with live drag preview
    const vp = this.dom.pageViewport;
    const isAtTopEdge = () => !vp || vp.scrollTop <= 2;
    const isAtBottomEdge = () => !vp || vp.scrollTop + vp.clientHeight >= vp.scrollHeight - 2;
    const resetDragVisual = () => {
      const sheet = this.dom.pageContainer?.querySelector(".mushaf-page");
      if (sheet) {
        sheet.style.transition = "transform 160ms cubic-bezier(0.16, 1, 0.3, 1), opacity 160ms ease";
        sheet.style.transform = "";
        sheet.style.opacity = "";
        setTimeout(() => {
          if (sheet) sheet.style.transition = "";
        }, 180);
      }
    };

    let touchStartAtTop = false;
    let touchStartAtBottom = false;
    let touchStartTime = 0;
    let activeDragDir = null; // "up" | "down" | null

    vp?.addEventListener(
      "touchstart",
      e => {
        if (e.touches.length !== 1) return;
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
        touchStartAtTop = isAtTopEdge();
        touchStartAtBottom = isAtBottomEdge();
        touchStartTime = Date.now();
        activeDragDir = null;
      },
      { passive: true }
    );

    vp?.addEventListener(
      "touchmove",
      e => {
        if (this.touchStartY === null || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - this.touchStartX;
        const dy = e.touches[0].clientY - this.touchStartY;
        if (Math.abs(dy) < 12 || Math.abs(dy) < Math.abs(dx) * 1.15) return;

        // Only pull the page vertically when already at the matching scroll edge
        if (dy < 0 && touchStartAtBottom && this.state.page < TOTAL_PAGES) {
          activeDragDir = "up";
        } else if (dy > 0 && touchStartAtTop && this.state.page > 1) {
          activeDragDir = "down";
        } else {
          return;
        }

        const sheet = this.dom.pageContainer?.querySelector(".mushaf-page");
        if (sheet) {
          const offset = Math.max(-110, Math.min(110, dy * 0.42));
          sheet.style.transform = `translateY(${offset}px)`;
          sheet.style.opacity = String(Math.max(0.68, 1 - Math.abs(offset) / 360));
        }
      },
      { passive: true }
    );

    vp?.addEventListener(
      "touchend",
      e => {
        if (this.touchStartX === null || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - this.touchStartX;
        const dy = e.changedTouches[0].clientY - this.touchStartY;
        const elapsed = Math.max(1, Date.now() - touchStartTime);
        const fastFlick = Math.abs(dy) / elapsed > 0.45 && Math.abs(dy) > 36;
        this.touchStartX = null;
        this.touchStartY = null;

        // 1. Vertical slide up/down page switch
        if (activeDragDir && (Math.abs(dy) > 58 || fastFlick)) {
          const dir = activeDragDir;
          activeDragDir = null;
          if (dir === "up" && this.state.page < TOTAL_PAGES) {
            this.goToPage(this.state.page + 1, { slideDirection: "up" });
            return;
          }
          if (dir === "down" && this.state.page > 1) {
            this.goToPage(this.state.page - 1, { slideDirection: "down" });
            return;
          }
        }

        activeDragDir = null;
        resetDragVisual();

        // 2. Keep horizontal RTL swipe working too
        if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx > 0) this.goToPage(this.state.page + 1, { slideDirection: "up" });
          else this.goToPage(this.state.page - 1, { slideDirection: "down" });
        }
      },
      { passive: true }
    );

    // Desktop mouse drag up/down (only when grabbing non-button space)
    let pointerDragging = false;
    let pointerStartY = 0;
    let pointerStartX = 0;
    let pointerAtTop = false;
    let pointerAtBottom = false;

    vp?.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      if (e.target.closest("button, a, input, select, textarea, .stage-toolbar")) return;
      pointerDragging = true;
      pointerStartX = e.clientX;
      pointerStartY = e.clientY;
      pointerAtTop = isAtTopEdge();
      pointerAtBottom = isAtBottomEdge();
    });

    vp?.addEventListener("pointermove", e => {
      if (!pointerDragging || e.pointerType !== "mouse") return;
      const dy = e.clientY - pointerStartY;
      const dx = e.clientX - pointerStartX;
      if (Math.abs(dy) < 16 || Math.abs(dy) < Math.abs(dx) * 1.3) return;
      if ((dy < 0 && pointerAtBottom && this.state.page < TOTAL_PAGES) || (dy > 0 && pointerAtTop && this.state.page > 1)) {
        const sheet = this.dom.pageContainer?.querySelector(".mushaf-page");
        if (sheet) {
          const offset = Math.max(-100, Math.min(100, dy * 0.4));
          sheet.style.transform = `translateY(${offset}px)`;
          sheet.style.opacity = String(Math.max(0.72, 1 - Math.abs(offset) / 360));
        }
      }
    });

    const endPointerDrag = e => {
      if (!pointerDragging) return;
      pointerDragging = false;
      const dy = e.clientY - pointerStartY;
      const dx = e.clientX - pointerStartX;
      if (Math.abs(dy) > 75 && Math.abs(dy) > Math.abs(dx) * 1.4) {
        if (dy < 0 && pointerAtBottom && this.state.page < TOTAL_PAGES) {
          this.goToPage(this.state.page + 1, { slideDirection: "up" });
          return;
        }
        if (dy > 0 && pointerAtTop && this.state.page > 1) {
          this.goToPage(this.state.page - 1, { slideDirection: "down" });
          return;
        }
      }
      resetDragVisual();
    };
    window.addEventListener("pointerup", endPointerDrag);
    window.addEventListener("pointercancel", endPointerDrag);

    // Trackpad / Mouse wheel edge overscroll turns exactly 1 page with cooldown
    let wheelAccum = 0;
    let wheelCooldown = false;
    let wheelResetTimer = null;

    vp?.addEventListener(
      "wheel",
      e => {
        if (e.ctrlKey || e.metaKey) return; // Respect browser pinch zoom
        if (this.state.activeDrawer) return;
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        if (wheelCooldown) return;

        const scrollingDown = e.deltaY > 0;
        const atBottom = isAtBottomEdge();
        const atTop = isAtTopEdge();

        if ((scrollingDown && !atBottom) || (!scrollingDown && !atTop)) {
          wheelAccum = 0;
          return;
        }

        wheelAccum += e.deltaY;
        clearTimeout(wheelResetTimer);
        wheelResetTimer = setTimeout(() => {
          wheelAccum = 0;
        }, 220);

        if (scrollingDown && wheelAccum >= 110 && this.state.page < TOTAL_PAGES) {
          wheelAccum = 0;
          wheelCooldown = true;
          this.goToPage(this.state.page + 1, { slideDirection: "up" });
          setTimeout(() => {
            wheelCooldown = false;
          }, 480);
        } else if (!scrollingDown && wheelAccum <= -110 && this.state.page > 1) {
          wheelAccum = 0;
          wheelCooldown = true;
          this.goToPage(this.state.page - 1, { slideDirection: "down" });
          setTimeout(() => {
            wheelCooldown = false;
          }, 480);
        }
      },
      { passive: true }
    );

    // Mount subtle brand ornament inside logo container if present
    const logoOrn = document.getElementById("brand-ornament");
    if (logoOrn) {
      logoOrn.replaceChildren(createRubStarSvg(20));
    }
  }

  showToast(message) {
    if (!this.dom.toast) return;
    this.dom.toast.textContent = message;
    this.dom.toast.hidden = false;
    this.dom.toast.classList.add("is-visible");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.dom.toast.classList.remove("is-visible");
      setTimeout(() => {
        if (!this.dom.toast.classList.contains("is-visible")) {
          this.dom.toast.hidden = true;
        }
      }, 200);
    }, 2600);
  }
}
