/**
 * Authentic Madinah Mushaf Page Renderer
 *
 * Uses safe DOM construction (no raw HTML injection for Quranic or user data).
 * Renders traditional 604-page Madinah proportions, double-line ornamental frame,
 * SVG surah cartouche headings, centered Bismillah, octagonal verse-end markers,
 * Rub al-Hizb / Juz running headers, and Sajdah indicators.
 */

import { toArabicDigits, SURAHS } from "./mushaf-data.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

/**
 * Corner floral-geometric accent ornament for the Mushaf inner border.
 */
function createCornerOrnament(className) {
  const svg = createSvgEl("svg", {
    viewBox: "0 0 36 36",
    class: `mushaf-corner ${className}`,
    "aria-hidden": "true",
  });
  svg.appendChild(createSvgEl("path", {
    d: "M2 2 H28 L34 8 M2 2 V28 L8 34 M8 8 H22 L28 14 M8 8 V22 L14 28",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  }));
  svg.appendChild(createSvgEl("polygon", {
    points: "8,8 14,8 14,14 8,14",
    fill: "currentColor",
    opacity: "0.22",
  }));
  svg.appendChild(createSvgEl("circle", {
    cx: "18",
    cy: "18",
    r: "2.2",
    fill: "currentColor",
    opacity: "0.6",
  }));
  return svg;
}

/**
 * Symmetrical Rub al-Hizb geometric star SVG icon.
 */
export function createRubStarSvg(size = 18, className = "") {
  const svg = createSvgEl("svg", {
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    class: className,
    "aria-hidden": "true",
  });
  svg.appendChild(createSvgEl("rect", {
    x: "5",
    y: "5",
    width: "14",
    height: "14",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.4",
  }));
  svg.appendChild(createSvgEl("rect", {
    x: "5",
    y: "5",
    width: "14",
    height: "14",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.4",
    transform: "rotate(45 12 12)",
  }));
  svg.appendChild(createSvgEl("circle", {
    cx: "12",
    cy: "12",
    r: "2.2",
    fill: "currentColor",
  }));
  return svg;
}

/**
 * Illuminated traditional Madinah Surah heading cartouche.
 */
function createSurahBanner(surahMeta, { arabicOnly = false } = {}) {
  const wrapper = document.createElement("div");
  wrapper.className = "surah-banner";
  wrapper.setAttribute("role", "heading");
  wrapper.setAttribute("aria-level", "2");

  // Decorative background frame
  const bg = createSvgEl("svg", {
    viewBox: "0 0 600 64",
    preserveAspectRatio: "none",
    class: "surah-banner-frame",
    "aria-hidden": "true",
  });
  bg.appendChild(createSvgEl("rect", {
    x: "2",
    y: "4",
    width: "596",
    height: "56",
    rx: "4",
    fill: "var(--surah-banner-bg)",
    stroke: "var(--gold-border)",
    "stroke-width": "1.6",
  }));
  bg.appendChild(createSvgEl("rect", {
    x: "7",
    y: "9",
    width: "586",
    height: "46",
    rx: "2",
    fill: "none",
    stroke: "var(--gold-border)",
    "stroke-width": "0.8",
    opacity: "0.7",
  }));
  // Side diamond medallions
  for (const cx of [32, 568]) {
    bg.appendChild(createSvgEl("polygon", {
      points: `${cx},14 ${cx + 16},32 ${cx},50 ${cx - 16},32`,
      fill: "var(--surah-medallion-bg)",
      stroke: "var(--gold-border)",
      "stroke-width": "1.2",
    }));
    bg.appendChild(createSvgEl("circle", {
      cx,
      cy: "32",
      r: "4.2",
      fill: "var(--gold-border)",
      opacity: "0.85",
    }));
  }
  wrapper.appendChild(bg);

  const inner = document.createElement("div");
  inner.className = "surah-banner-content";

  if (!arabicOnly) {
    const revEl = document.createElement("span");
    revEl.className = "surah-banner-meta";
    revEl.textContent = `${surahMeta.revelationAr}`;
    inner.appendChild(revEl);
  }

  const titleEl = document.createElement("span");
  titleEl.className = "surah-banner-title";
  titleEl.textContent = `سُورَةُ ${surahMeta.nameAr}`;
  inner.appendChild(titleEl);

  if (!arabicOnly) {
    const countEl = document.createElement("span");
    countEl.className = "surah-banner-meta";
    countEl.textContent = `آياتها ${toArabicDigits(surahMeta.ayahCount)}`;
    inner.appendChild(countEl);
  }

  wrapper.appendChild(inner);
  return wrapper;
}

/**
 * Create traditional centered Bismillah line for surahs 2–8 and 10–114.
 */
function createBismillah(riwayah) {
  const el = document.createElement("div");
  el.className = `mushaf-bismillah ${riwayah.fontClass}`;
  el.setAttribute("dir", "rtl");
  el.textContent = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
  return el;
}

/**
 * Ornamental inline Ayah number rosette.
 */
function createAyahMarker(ayahNumber, isBookmarked = false) {
  const btn = document.createElement("span");
  btn.className = `ayah-marker${isBookmarked ? " is-bookmarked" : ""}`;
  btn.setAttribute("aria-label", `Ayah ${ayahNumber}`);

  const svg = createSvgEl("svg", {
    viewBox: "0 0 32 32",
    class: "ayah-marker-svg",
    "aria-hidden": "true",
  });
  svg.appendChild(createSvgEl("circle", {
    cx: "16",
    cy: "16",
    r: "12.5",
    fill: isBookmarked ? "var(--gold-soft)" : "var(--ayah-badge-bg)",
    stroke: "var(--gold-border)",
    "stroke-width": "1.35",
  }));
  svg.appendChild(createSvgEl("circle", {
    cx: "16",
    cy: "16",
    r: "9.8",
    fill: "none",
    stroke: "var(--gold-border)",
    "stroke-width": "0.6",
    opacity: "0.65",
  }));
  // Subtle cardinal flourishes
  for (const [cx, cy] of [[16, 2.5], [16, 29.5], [2.5, 16], [29.5, 16]]) {
    svg.appendChild(createSvgEl("circle", {
      cx,
      cy,
      r: "1.4",
      fill: "var(--gold-border)",
    }));
  }
  btn.appendChild(svg);

  const num = document.createElement("span");
  num.className = "ayah-marker-num";
  num.textContent = toArabicDigits(ayahNumber);
  btn.appendChild(num);

  return btn;
}

/**
 * Render the loading skeleton while a surah is fetched lazily.
 */
export function renderPageLoading(container, layout, riwayah) {
  container.replaceChildren();
  const sheet = document.createElement("article");
  sheet.className = "mushaf-page is-loading";
  sheet.setAttribute("aria-busy", "true");
  sheet.setAttribute("aria-label", `Loading Mushaf page ${layout.page}`);

  const frame = document.createElement("div");
  frame.className = "mushaf-frame";

  const head = document.createElement("div");
  head.className = "mushaf-running-header";
  head.innerHTML = "";
  const juzSpan = document.createElement("span");
  juzSpan.textContent = `الجزء ${toArabicDigits(layout.juz)}`;
  const surahSpan = document.createElement("span");
  surahSpan.textContent = `سورة ${layout.primarySurah.nameAr}`;
  head.append(juzSpan, surahSpan);
  frame.appendChild(head);

  const loader = document.createElement("div");
  loader.className = "mushaf-loading-state";
  const spinner = createRubStarSvg(32, "mushaf-spinner");
  const msg = document.createElement("p");
  msg.className = "mushaf-loading-text";
  msg.textContent = `Loading page ${layout.page} · ${riwayah.shortEn}…`;
  loader.append(spinner, msg);
  frame.appendChild(loader);

  sheet.appendChild(frame);
  container.appendChild(sheet);
}

/**
 * Render an error state inside the Mushaf frame with retry callback.
 */
export function renderPageError(container, layout, riwayah, errorMessage, onRetry) {
  container.replaceChildren();
  const sheet = document.createElement("article");
  sheet.className = "mushaf-page";

  const frame = document.createElement("div");
  frame.className = "mushaf-frame";

  const body = document.createElement("div");
  body.className = "mushaf-state-card";

  const icon = createRubStarSvg(36, "state-ornament");
  const title = document.createElement("h2");
  title.className = "state-title";
  title.textContent = `Could not load page ${layout.page}`;

  const desc = document.createElement("p");
  desc.className = "state-desc";
  desc.textContent = errorMessage || `Unable to retrieve verified ${riwayah.nameEn} text. Check your connection and try again.`;

  const retryBtn = document.createElement("button");
  retryBtn.type = "button";
  retryBtn.className = "btn btn-primary";
  retryBtn.textContent = "Retry loading page";
  retryBtn.addEventListener("click", onRetry);

  body.append(icon, title, desc, retryBtn);
  frame.appendChild(body);
  sheet.appendChild(frame);
  container.appendChild(sheet);
}

/**
 * Render a dignified, honest placeholder for riwayat without a bundled
 * verified public dataset (specifically Warsh an Nafi – Tariq al-Asbahani).
 * NEVER substitutes Hafs or Warsh al-Azraq text.
 */
export function renderDatasetRequiredState(container, pageData, { onUploadFile, onLoadUrl, onSwitchRiwayah }) {
  const { layout, riwayah } = pageData;
  container.replaceChildren();

  const sheet = document.createElement("article");
  sheet.className = "mushaf-page";
  sheet.setAttribute("aria-label", `Madinah Mushaf page ${layout.page} — dataset required`);

  const frame = document.createElement("div");
  frame.className = "mushaf-frame";
  frame.appendChild(createCornerOrnament("corner-tl"));
  frame.appendChild(createCornerOrnament("corner-tr"));
  frame.appendChild(createCornerOrnament("corner-bl"));
  frame.appendChild(createCornerOrnament("corner-br"));

  // Running header still honors exact master 604-page mapping
  const runningHeader = document.createElement("div");
  runningHeader.className = "mushaf-running-header";
  const rhJuz = document.createElement("span");
  rhJuz.textContent = `الجزء ${toArabicDigits(layout.juz)}`;
  const rhHizb = document.createElement("span");
  rhHizb.className = "running-center";
  rhHizb.textContent = `${layout.hizbInfo.shortAr}`;
  const rhSurah = document.createElement("span");
  rhSurah.textContent = `سورة ${layout.primarySurah.nameAr}`;
  runningHeader.append(rhJuz, rhHizb, rhSurah);
  frame.appendChild(runningHeader);

  const box = document.createElement("div");
  box.className = "mushaf-dataset-notice";

  const emblem = createRubStarSvg(32, "state-ornament");
  const titleAr = document.createElement("p");
  titleAr.className = "dataset-title-ar";
  titleAr.setAttribute("dir", "rtl");
  titleAr.textContent = riwayah.nameAr;

  const title = document.createElement("h2");
  title.className = "state-title";
  title.textContent = `Verified dataset required for ${riwayah.shortEn}`;

  const desc = document.createElement("p");
  desc.className = "state-desc";
  desc.textContent =
    `To preserve Quranic accuracy, this application never substitutes Hafs or Warsh (al-Azraq) text for Tariq al-Asbahani. Page ${layout.page} (${layout.primarySurah.nameEn} ${layout.start.surah}:${layout.start.ayah} – ${layout.end.surah}:${layout.end.ayah}, Juz ${layout.juz}) stays synchronized with the 604-page Madinah Mushaf index.`;

  const reqHeading = document.createElement("h3");
  reqHeading.className = "dataset-subhead";
  reqHeading.textContent = "Required dataset specification";

  const reqList = document.createElement("ul");
  reqList.className = "dataset-req-list";
  for (const item of riwayah.requiredDatasetSpec || []) {
    const li = document.createElement("li");
    li.textContent = item;
    reqList.appendChild(li);
  }

  // Action row: load verified JSON file or switch to available riwayah
  const actions = document.createElement("div");
  actions.className = "dataset-actions";

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "application/json,.json";
  fileInput.className = "visually-hidden";
  fileInput.id = "asbahani-file-input";
  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (file) onUploadFile(file);
    fileInput.value = "";
  });

  const uploadBtn = document.createElement("button");
  uploadBtn.type = "button";
  uploadBtn.className = "btn btn-primary";
  uploadBtn.textContent = "Load verified JSON file";
  uploadBtn.addEventListener("click", () => fileInput.click());

  const azraqBtn = document.createElement("button");
  azraqBtn.type = "button";
  azraqBtn.className = "btn btn-secondary";
  azraqBtn.textContent = "Open Warsh (al-Azraq)";
  azraqBtn.addEventListener("click", () => onSwitchRiwayah("WARSH_AZRAQ"));

  actions.append(fileInput, uploadBtn, azraqBtn);

  // Optional direct URL loader for hosted verified JSON datasets
  const urlForm = document.createElement("form");
  urlForm.className = "dataset-url-form";
  const urlInput = document.createElement("input");
  urlInput.type = "url";
  urlInput.placeholder = "https://example.org/verified-warsh-asbahani.json";
  urlInput.setAttribute("aria-label", "Verified Asbahani dataset JSON URL");
  urlInput.className = "input";
  const urlBtn = document.createElement("button");
  urlBtn.type = "submit";
  urlBtn.className = "btn btn-secondary";
  urlBtn.textContent = "Load URL";
  urlForm.append(urlInput, urlBtn);
  urlForm.addEventListener("submit", e => {
    e.preventDefault();
    const val = urlInput.value.trim();
    if (val) onLoadUrl(val);
  });

  const statusLine = document.createElement("p");
  statusLine.className = "dataset-status-line";
  statusLine.id = "dataset-upload-status";
  statusLine.setAttribute("aria-live", "polite");

  box.append(emblem, titleAr, title, desc, reqHeading, reqList, actions, urlForm, statusLine);
  frame.appendChild(box);

  // Page footer
  const runningFooter = createPageFooter(layout);
  frame.appendChild(runningFooter);

  sheet.appendChild(frame);
  container.appendChild(sheet);
}

function createPageFooter(layout) {
  const footer = document.createElement("div");
  footer.className = "mushaf-running-footer";

  const left = document.createElement("span");
  left.className = "footer-ref";
  left.textContent = `${layout.start.surah}:${layout.start.ayah} – ${layout.end.surah}:${layout.end.ayah}`;

  const center = document.createElement("span");
  center.className = "footer-page-num";
  center.textContent = toArabicDigits(layout.page);
  center.title = `Page ${layout.page} of 604`;

  const right = document.createElement("span");
  right.className = "footer-ref";
  right.textContent = `Page ${layout.page} / 604`;

  footer.append(left, center, right);
  return footer;
}

/**
 * Render an authenticated 604-page Mushaf plate image (used for Warsh an Nafi
 * via Tariq al-Asbahani) with fast Cache API loading and deferred interactive
 * ayah hit-test overlays.
 */
function renderImageMushafPage(container, pageData, options) {
  const {
    prefs,
    selectedAyah,
    bookmarkedAyahSet,
    isPageBookmarked,
    onAyahClick,
    onPlateReady,
    onPlateLoadedFromNetwork,
    onRequestRegionsOnTap,
    loadRegionsDeferred,
    readCachedPlate,
  } = options;
  const { layout, riwayah, imageUrl, fallbackUrl, isCachedPlate, cachedRegions } = pageData;

  container.replaceChildren();
  container.classList.add("is-plate-mode");

  const sheet = document.createElement("article");
  sheet.className = `mushaf-page is-plate-page${isPageBookmarked ? " is-page-bookmarked" : ""}`;
  sheet.dataset.page = String(layout.page);
  sheet.dataset.riwayah = riwayah.id;
  sheet.setAttribute("aria-label", `Mushaf page ${layout.page}, ${layout.primarySurah.nameEn}, ${riwayah.nameEn}`);

  const frame = document.createElement("div");
  frame.className = "mushaf-frame mushaf-plate-frame";

  if (isPageBookmarked) {
    const ribbon = document.createElement("div");
    ribbon.className = "page-ribbon";
    ribbon.setAttribute("aria-label", "Bookmarked page");
    frame.appendChild(ribbon);
  }

  // Running header keeps unified 604-page Surah / Hizb / Juz orientation visible
  const runningHeader = document.createElement("div");
  runningHeader.className = "mushaf-running-header";
  runningHeader.setAttribute("dir", "rtl");
  const surahNames = layout.segments.map(s => s.meta.nameAr).filter((v, i, a) => a.indexOf(v) === i);
  const rhSurah = document.createElement("span");
  rhSurah.className = "running-surah";
  rhSurah.textContent = surahNames.length === 1 ? `سُورَةُ ${surahNames[0]}` : surahNames.map(n => `سُورَةُ ${n}`).join(" · ");
  const rhHizb = document.createElement("span");
  rhHizb.className = "running-center";
  rhHizb.textContent = layout.hizbInfo.shortAr;
  const rhJuz = document.createElement("span");
  rhJuz.className = "running-juz";
  rhJuz.textContent =
    layout.juz === layout.endJuz
      ? `الْجُزْءُ ${toArabicDigits(layout.juz)}`
      : `الْجُزْءُ ${toArabicDigits(layout.juz)}–${toArabicDigits(layout.endJuz)}`;
  runningHeader.append(rhSurah, rhHizb, rhJuz);
  frame.appendChild(runningHeader);

  // Plate wrapper (locks exact 1202:1824 Madinah aspect ratio so region boxes align perfectly)
  const plateStage = document.createElement("div");
  plateStage.className = "mushaf-image-stage";

  let loadingOverlay = null;
  if (!isCachedPlate) {
    loadingOverlay = document.createElement("div");
    loadingOverlay.className = "mushaf-image-loading";
    loadingOverlay.append(
      createRubStarSvg(32, "mushaf-spinner"),
      Object.assign(document.createElement("p"), {
        className: "mushaf-loading-text",
        textContent: `Loading Asbahani page ${layout.page}…`,
      })
    );
  }

  const img = document.createElement("img");
  img.className = `mushaf-plate-img${isCachedPlate ? " is-loaded" : ""}`;
  img.alt = `Mushaf Warsh (Tariq al-Asbahani), Page ${layout.page} — Surah ${layout.primarySurah.nameEn}`;
  img.referrerPolicy = "no-referrer";
  img.decoding = isCachedPlate ? "sync" : "async";
  img.loading = "eager";
  img.fetchPriority = "high";
  img.draggable = false;

  const overlay = document.createElement("div");
  overlay.className = "ayah-region-overlay";
  overlay.setAttribute("aria-label", "Interactive ayah selection regions");

  const hydrateRegions = regions => {
    if (!overlay.isConnected || !Array.isArray(regions) || regions.length === 0) return;
    if (overlay.childElementCount > 0) return;
    const frag = document.createDocumentFragment();
    for (const reg of regions) {
      const box = document.createElement("button");
      box.type = "button";
      const isSel = selectedAyah && selectedAyah.surah === reg.surah && selectedAyah.ayah === reg.ayah;
      const isBm = bookmarkedAyahSet.has(`${reg.surah}:${reg.ayah}`);
      box.className = `ayah-region-box${isSel ? " is-selected" : ""}${isBm ? " is-bookmarked" : ""}`;
      box.dataset.surah = String(reg.surah);
      box.dataset.ayah = String(reg.ayah);
      box.style.left = `${(reg.x1 * 100).toFixed(3)}%`;
      box.style.top = `${(reg.y1 * 100).toFixed(3)}%`;
      box.style.width = `${Math.max(0, (reg.x2 - reg.x1) * 100).toFixed(3)}%`;
      box.style.height = `${Math.max(0, (reg.y2 - reg.y1) * 100).toFixed(3)}%`;
      const surahMeta = SURAHS[reg.surah - 1] || layout.primarySurah;
      box.setAttribute("aria-label", `${surahMeta.nameEn} ${reg.surah}:${reg.ayah} (Madani count)`);
      box.title = `${surahMeta.nameEn} ${reg.surah}:${reg.ayah}`;
      box.addEventListener("click", ev => {
        ev.stopPropagation();
        onAyahClick(
          {
            surah: reg.surah,
            ayah: reg.ayah,
            page: layout.page,
            text: "",
            isImagePlate: true,
            surahMeta,
            riwayah: riwayah.id,
          },
          box
        );
      });
      frag.appendChild(box);
    }
    overlay.appendChild(frag);
  };

  let triedFallback = false;
  let notifiedReady = false;
  let loadedFromNetwork = false;
  let regionsRequested = false;

  const ensureRegionsLoaded = () => {
    if (regionsRequested || overlay.childElementCount > 0 || !loadRegionsDeferred) return;
    regionsRequested = true;
    onRequestRegionsOnTap?.();
    loadRegionsDeferred().then(regions => {
      if (!overlay.isConnected) return;
      hydrateRegions(regions);
    });
  };

  // Load 662 KB regions.json strictly on demand if the user taps the plate image
  overlay.addEventListener("click", () => {
    if (overlay.childElementCount === 0) {
      ensureRegionsLoaded();
    }
  });

  const finishReady = () => {
    if (notifiedReady) return;
    notifiedReady = true;
    img.classList.add("is-loaded");
    if (loadingOverlay) {
      loadingOverlay.remove();
      loadingOverlay = null;
    }
    if (cachedRegions) {
      hydrateRegions(cachedRegions);
    }
    // Kick off 3-parallel directional prefetching immediately after active plate paints
    onPlateReady?.();
    if (loadedFromNetwork) {
      onPlateLoadedFromNetwork?.();
    }
  };

  img.addEventListener("load", finishReady);
  img.addEventListener("error", () => {
    if (!triedFallback && fallbackUrl && img.src !== fallbackUrl) {
      triedFallback = true;
      img.src = fallbackUrl;
      return;
    }
    if (!loadingOverlay) {
      loadingOverlay = document.createElement("div");
      loadingOverlay.className = "mushaf-image-loading";
      plateStage.appendChild(loadingOverlay);
    }
    loadingOverlay.replaceChildren();
    const errTitle = document.createElement("p");
    errTitle.className = "state-desc";
    errTitle.textContent = `Could not load page ${layout.page} image from Archive.org.`;
    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "btn btn-primary";
    retryBtn.textContent = "Retry page";
    retryBtn.addEventListener("click", () => {
      loadingOverlay.replaceChildren(
        createRubStarSvg(32, "mushaf-spinner"),
        Object.assign(document.createElement("p"), {
          className: "mushaf-loading-text",
          textContent: `Retrying page ${layout.page}…`,
        })
      );
      triedFallback = false;
      img.src = `${fallbackUrl || imageUrl}${String(fallbackUrl || imageUrl).includes("?") ? "&" : "?"}retry=${Date.now()}`;
    });
    loadingOverlay.append(errTitle, retryBtn);
  });

  if (loadingOverlay) plateStage.appendChild(loadingOverlay);
  plateStage.append(img, overlay);
  frame.appendChild(plateStage);

  if (isCachedPlate) {
    // Already in RAM Blob cache: render synchronously in 0ms
    img.src = imageUrl;
    if (cachedRegions) hydrateRegions(cachedRegions);
    queueMicrotask(finishReady);
  } else {
    // Fast bounded disk-cache check; if miss, stream directly via native <img> (no fetch->blob double delay or CORS block)
    const startDirectStream = () => {
      if (!img.isConnected) return;
      loadedFromNetwork = true;
      img.src = imageUrl;
    };
    if (typeof readCachedPlate === "function") {
      readCachedPlate()
        .then(diskBlobUrl => {
          if (!img.isConnected) return;
          if (diskBlobUrl) {
            img.src = diskBlobUrl;
          } else {
            startDirectStream();
          }
        })
        .catch(startDirectStream);
    } else {
      startDirectStream();
    }
  }

  if (prefs.showTypesettingNote) {
    const note = document.createElement("p");
    note.className = "mushaf-typesetting-note";
    note.textContent =
      "Warsh (Tariq al-Asbahani) · Authenticated 604-page Mushaf plates (color-coded recitation differences, Madani verse count) · Source: Internet Archive";
    frame.appendChild(note);
  }

  frame.appendChild(createPageFooter(layout));
  sheet.appendChild(frame);
  container.appendChild(sheet);
}

/**
 * Render an authentic Madinah Mushaf page (1–604).
 */
export function renderMushafPage(container, pageData, options) {
  const {
    prefs,
    selectedAyah,
    bookmarkedAyahSet,
    isPageBookmarked,
    onAyahClick,
    onUploadFile,
    onLoadUrl,
    onSwitchRiwayah,
  } = options;

  if (pageData.status === "image_page") {
    renderImageMushafPage(container, pageData, options);
    return;
  }

  if (pageData.status === "dataset_required") {
    renderDatasetRequiredState(container, pageData, {
      onUploadFile,
      onLoadUrl,
      onSwitchRiwayah,
    });
    return;
  }

  const { layout, riwayah, segments } = pageData;
  container.classList.remove("is-plate-mode");
  container.replaceChildren();

  const sheet = document.createElement("article");
  sheet.className = `mushaf-page${layout.isSpecialOpeningPage ? " is-opening-page" : ""}${isPageBookmarked ? " is-page-bookmarked" : ""}`;
  sheet.dataset.page = String(layout.page);
  sheet.dataset.riwayah = riwayah.id;
  sheet.setAttribute("aria-label", `Mushaf page ${layout.page}, ${layout.primarySurah.nameEn}, ${riwayah.nameEn}`);

  const frame = document.createElement("div");
  frame.className = "mushaf-frame";

  // Four corner geometric accents
  frame.appendChild(createCornerOrnament("corner-tl"));
  frame.appendChild(createCornerOrnament("corner-tr"));
  frame.appendChild(createCornerOrnament("corner-bl"));
  frame.appendChild(createCornerOrnament("corner-br"));

  // Top bookmark ribbon inside page edge if bookmarked
  if (isPageBookmarked) {
    const ribbon = document.createElement("div");
    ribbon.className = "page-ribbon";
    ribbon.setAttribute("aria-label", "Bookmarked page");
    frame.appendChild(ribbon);
  }

  // Running header (authentic Madinah placement: Juz on one side, Surah name on the other)
  const runningHeader = document.createElement("div");
  runningHeader.className = "mushaf-running-header";
  runningHeader.setAttribute("dir", "rtl");

  const surahNames = segments.map(s => s.meta.nameAr).filter((v, i, a) => a.indexOf(v) === i);
  const rhSurah = document.createElement("span");
  rhSurah.className = "running-surah";
  rhSurah.textContent = surahNames.length === 1 ? `سُورَةُ ${surahNames[0]}` : surahNames.map(n => `سُورَةُ ${n}`).join(" · ");

  const rhHizb = document.createElement("span");
  rhHizb.className = "running-center";
  rhHizb.textContent = layout.hizbInfo.shortAr;

  const rhJuz = document.createElement("span");
  rhJuz.className = "running-juz";
  rhJuz.textContent =
    layout.juz === layout.endJuz
      ? `الْجُزْءُ ${toArabicDigits(layout.juz)}`
      : `الْجُزْءُ ${toArabicDigits(layout.juz)}–${toArabicDigits(layout.endJuz)}`;

  runningHeader.append(rhSurah, rhHizb, rhJuz);
  frame.appendChild(runningHeader);

  // Content area (RTL Quran text)
  const content = document.createElement("div");
  content.className = `mushaf-content ${riwayah.fontClass}`;
  content.setAttribute("dir", "rtl");
  content.setAttribute("lang", "ar");

  if (pageData.status === "missing_page_in_dataset") {
    const notice = document.createElement("div");
    notice.className = "mushaf-state-card";
    const msg = document.createElement("p");
    msg.className = "state-desc";
    msg.textContent = `The loaded custom dataset does not include verses for page ${layout.page}.`;
    notice.appendChild(msg);
    content.appendChild(notice);
  } else {
    for (const seg of segments) {
      if (seg.startsWithSurahHeader) {
        content.appendChild(
          createSurahBanner(seg.meta, { arabicOnly: prefs.showSurahBannerArabicOnly })
        );
      }
      if (seg.showBismillah) {
        content.appendChild(createBismillah(riwayah));
      }

      const prose = document.createElement("div");
      prose.className = `mushaf-prose${layout.isSpecialOpeningPage ? " is-opening-prose" : ""}`;
      prose.dataset.surah = String(seg.surah);

      for (const item of seg.ayahs) {
        // Inline Rub al-Hizb / Hizb ornament at start of quarter
        if (prefs.showHizbMarks && item.hizbMarker) {
          const marker = document.createElement("span");
          marker.className = "inline-hizb-mark";
          marker.title = item.hizbMarker.labelEn;
          marker.setAttribute("aria-label", item.hizbMarker.labelEn);
          marker.appendChild(createRubStarSvg(14, "inline-hizb-svg"));
          const label = document.createElement("span");
          label.className = "inline-hizb-text";
          label.textContent = item.hizbMarker.quarterInHizb === 0
            ? `حزب ${toArabicDigits(item.hizbMarker.hizb)}`
            : item.hizbMarker.shortAr;
          marker.appendChild(label);
          prose.appendChild(marker);
        }

        const ayahSpan = document.createElement("span");
        const isSelected = selectedAyah && selectedAyah.surah === item.surah && selectedAyah.ayah === item.ayah;
        const isBookmarked = bookmarkedAyahSet.has(`${item.surah}:${item.ayah}`);

        ayahSpan.className = `ayah-span${isSelected ? " is-selected" : ""}${isBookmarked ? " is-bookmarked" : ""}`;
        ayahSpan.dataset.surah = String(item.surah);
        ayahSpan.dataset.ayah = String(item.ayah);
        ayahSpan.tabIndex = 0;
        ayahSpan.setAttribute("role", "button");
        ayahSpan.setAttribute("aria-label", `${seg.meta.nameEn}, Ayah ${item.ayah}`);

        const displayText =
          prefs.showHizbMarks && item.hizbMarker
            ? item.text.replace(/^\s*۞\s*/, "")
            : item.text;
        const textNode = document.createTextNode(displayText);
        ayahSpan.appendChild(textNode);

        if (item.isSajda) {
          const sajda = document.createElement("span");
          sajda.className = "sajda-mark";
          sajda.title = "Sajdah Tilawah";
          sajda.textContent = " ۩";
          ayahSpan.appendChild(sajda);
        }

        if (prefs.showVerseNumbers) {
          ayahSpan.appendChild(document.createTextNode("\u00A0"));
          ayahSpan.appendChild(createAyahMarker(item.ayah, isBookmarked));
        }

        const triggerSelect = ev => {
          ev.stopPropagation();
          onAyahClick(
            {
              surah: item.surah,
              ayah: item.ayah,
              page: layout.page,
              text: item.text,
              surahMeta: seg.meta || SURAHS[item.surah - 1],
              riwayah: riwayah.id,
            },
            ayahSpan
          );
        };

        ayahSpan.addEventListener("click", triggerSelect);
        ayahSpan.addEventListener("keydown", ev => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            triggerSelect(ev);
          }
        });

        prose.appendChild(ayahSpan);
        prose.appendChild(document.createTextNode(" "));
      }

      content.appendChild(prose);
    }
  }

  frame.appendChild(content);

  // Subtle authenticity/typesetting provenance note (distinguishes approximate line-wrapping from fixed printed line reproduction)
  if (prefs.showTypesettingNote) {
    const note = document.createElement("p");
    note.className = "mushaf-typesetting-note";
    const sourceText = pageData.customInfo
      ? `Custom dataset: ${pageData.customInfo.sourceLabel}`
      : riwayah.sourceName;
    note.textContent = `${riwayah.shortEn} · ${sourceText} · Unified 604-page Madinah verse boundaries (reflowable line typesetting)`;
    frame.appendChild(note);
  }

  // Running footer with centered Arabic page numeral
  frame.appendChild(createPageFooter(layout));

  sheet.appendChild(frame);
  container.appendChild(sheet);
}
