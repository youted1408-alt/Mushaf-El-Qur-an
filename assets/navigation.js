/**
 * Complete 604-Page Madinah Mushaf Navigation Panel Renderer
 * Supports navigation by:
 *   - Page (1–604)
 *   - Surah (1–114)
 *   - Juz (1–30)
 *   - Hizb & Rub' al-Hizb (60 Hizbs / 240 Quarters)
 *   - Direct Ayah (Surah + Ayah number)
 */

import {
  TOTAL_PAGES,
  SURAHS,
  getJuzList,
  getHizbList,
  getPageForAyah,
  getStartPageForJuz,
  getStartPageForHizb,
  getStartPageForRub,
  getSurahMeta,
  isValidPage,
  isValidAyah,
  normalizeArabic,
  toArabicDigits,
} from "./mushaf-data.js";

const JUZ_LIST = getJuzList();
const HIZB_LIST = getHizbList();

export function renderPageNavTab(container, currentPage, onNavigate) {
  container.replaceChildren();

  const wrap = document.createElement("div");
  wrap.className = "nav-pane";

  const form = document.createElement("form");
  form.className = "page-jump-form";

  const label = document.createElement("label");
  label.className = "field-label";
  label.htmlFor = "jump-page-input";
  label.textContent = `Go to Mushaf page (1–${TOTAL_PAGES})`;

  const row = document.createElement("div");
  row.className = "field-row";

  const input = document.createElement("input");
  input.type = "number";
  input.id = "jump-page-input";
  input.className = "input tabular-nums";
  input.min = "1";
  input.max = String(TOTAL_PAGES);
  input.value = String(currentPage);
  input.inputMode = "numeric";

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "btn btn-primary";
  submit.textContent = "Go";

  row.append(input, submit);

  const error = document.createElement("p");
  error.className = "field-error";
  error.setAttribute("aria-live", "polite");

  // Range slider for quick browsing across all 604 pages
  const sliderWrap = document.createElement("div");
  sliderWrap.className = "slider-wrap";

  const slider = document.createElement("input");
  slider.type = "range";
  slider.min = "1";
  slider.max = String(TOTAL_PAGES);
  slider.value = String(currentPage);
  slider.className = "page-slider";
  slider.setAttribute("aria-label", "Mushaf page slider");

  const sliderMeta = document.createElement("div");
  sliderMeta.className = "slider-meta";
  const smLeft = document.createElement("span");
  smLeft.textContent = "Page 1 · Al-Fatihah";
  const smCenter = document.createElement("span");
  smCenter.className = "tabular-nums";
  smCenter.textContent = `Page ${currentPage}`;
  const smRight = document.createElement("span");
  smRight.textContent = "Page 604 · An-Nas";
  sliderMeta.append(smLeft, smCenter, smRight);

  slider.addEventListener("input", () => {
    input.value = slider.value;
    smCenter.textContent = `Page ${slider.value}`;
  });
  slider.addEventListener("change", () => {
    const p = Number(slider.value);
    if (isValidPage(p)) onNavigate({ page: p, source: "PAGE" });
  });

  sliderWrap.append(slider, sliderMeta);

  form.append(label, row, error, sliderWrap);
  form.addEventListener("submit", e => {
    e.preventDefault();
    const val = Number(input.value);
    if (!isValidPage(val)) {
      error.textContent = `Enter a page number between 1 and ${TOTAL_PAGES}.`;
      return;
    }
    error.textContent = "";
    onNavigate({ page: val, source: "PAGE" });
  });

  // Direct Ayah Jump section
  const divider = document.createElement("hr");
  divider.className = "panel-divider";

  const ayahForm = document.createElement("form");
  ayahForm.className = "ayah-jump-form";

  const ayahTitle = document.createElement("h3");
  ayahTitle.className = "panel-subhead";
  ayahTitle.textContent = "Direct Ayah Navigation";

  const surahSelect = document.createElement("select");
  surahSelect.className = "input select-input";
  surahSelect.setAttribute("aria-label", "Select Surah");
  for (const s of SURAHS) {
    const opt = document.createElement("option");
    opt.value = String(s.number);
    opt.textContent = `${s.number}. ${s.nameEn} — ${s.nameAr} (${s.ayahCount} ayahs)`;
    surahSelect.appendChild(opt);
  }

  const ayahRow = document.createElement("div");
  ayahRow.className = "field-row";

  const ayahInput = document.createElement("input");
  ayahInput.type = "number";
  ayahInput.className = "input tabular-nums";
  ayahInput.min = "1";
  ayahInput.max = String(SURAHS[0].ayahCount);
  ayahInput.value = "1";
  ayahInput.placeholder = "Ayah number";
  ayahInput.setAttribute("aria-label", "Ayah number");

  const ayahGo = document.createElement("button");
  ayahGo.type = "submit";
  ayahGo.className = "btn btn-secondary";
  ayahGo.textContent = "Open Ayah";

  const ayahError = document.createElement("p");
  ayahError.className = "field-error";

  surahSelect.addEventListener("change", () => {
    const meta = getSurahMeta(surahSelect.value);
    if (meta) {
      ayahInput.max = String(meta.ayahCount);
      if (Number(ayahInput.value) > meta.ayahCount) ayahInput.value = "1";
      ayahError.textContent = "";
    }
  });

  ayahRow.append(ayahInput, ayahGo);
  ayahForm.append(ayahTitle, surahSelect, ayahRow, ayahError);

  ayahForm.addEventListener("submit", e => {
    e.preventDefault();
    const sNum = Number(surahSelect.value);
    const aNum = Number(ayahInput.value);
    const meta = getSurahMeta(sNum);
    if (!meta || !isValidAyah(sNum, aNum)) {
      ayahError.textContent = meta
        ? `Enter an ayah number between 1 and ${meta.ayahCount} for ${meta.nameEn}.`
        : "Select a valid surah.";
      return;
    }
    ayahError.textContent = "";
    const page = getPageForAyah(sNum, aNum);
    onNavigate({
      page,
      surah: sNum,
      ayah: aNum,
      source: "AYAH",
    });
  });

  // Quick landmarks
  const quickTitle = document.createElement("h3");
  quickTitle.className = "panel-subhead";
  quickTitle.textContent = "Key Openings";

  const quickGrid = document.createElement("div");
  quickGrid.className = "quick-links-grid";
  const landmarks = [
    { label: "Al-Fatihah", sub: "p. 1", page: 1, surah: 1 },
    { label: "Al-Baqarah", sub: "p. 2", page: 2, surah: 2 },
    { label: "Ayat al-Kursi", sub: "2:255 · p. 42", page: 42, surah: 2, ayah: 255 },
    { label: "Al-Kahf", sub: "p. 293", page: 293, surah: 18 },
    { label: "Ya-Sin", sub: "p. 440", page: 440, surah: 36 },
    { label: "Al-Mulk", sub: "p. 562", page: 562, surah: 67 },
  ];
  for (const lm of landmarks) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quick-link-btn";
    const t = document.createElement("span");
    t.className = "quick-link-title";
    t.textContent = lm.label;
    const s = document.createElement("span");
    s.className = "quick-link-sub tabular-nums";
    s.textContent = lm.sub;
    btn.append(t, s);
    btn.addEventListener("click", () => {
      onNavigate({ page: lm.page, surah: lm.surah, ayah: lm.ayah, source: lm.ayah ? "AYAH" : "SURAH" });
    });
    quickGrid.appendChild(btn);
  }

  wrap.append(form, divider, ayahForm, quickTitle, quickGrid);
  container.appendChild(wrap);
}

export function renderSurahNavTab(container, currentSurah, onNavigate) {
  container.replaceChildren();

  const wrap = document.createElement("div");
  wrap.className = "nav-pane";

  const filterInput = document.createElement("input");
  filterInput.type = "search";
  filterInput.className = "input";
  filterInput.placeholder = "Filter surah by name or number…";
  filterInput.setAttribute("aria-label", "Filter surahs");

  const list = document.createElement("div");
  list.className = "index-list";

  function drawList(query = "") {
    list.replaceChildren();
    const q = query.trim().toLowerCase();
    const qNorm = normalizeArabic(query);

    const filtered = SURAHS.filter(s => {
      if (!q) return true;
      return (
        String(s.number) === q ||
        s.nameEn.toLowerCase().includes(q) ||
        s.translation.toLowerCase().includes(q) ||
        normalizeArabic(s.nameAr).includes(qNorm)
      );
    });

    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-note";
      empty.textContent = "No matching surahs found.";
      list.appendChild(empty);
      return;
    }

    for (const s of filtered) {
      const row = document.createElement("button");
      row.type = "button";
      row.className = `index-row${s.number === currentSurah ? " is-active" : ""}`;

      const num = document.createElement("span");
      num.className = "index-num tabular-nums";
      num.textContent = String(s.number);

      const main = document.createElement("span");
      main.className = "index-main";
      const en = document.createElement("span");
      en.className = "index-title";
      en.textContent = s.nameEn;
      const meta = document.createElement("span");
      meta.className = "index-meta";
      meta.textContent = `${s.revelationType} · ${s.ayahCount} ayahs · Juz ${s.startJuz}`;
      main.append(en, meta);

      const right = document.createElement("span");
      right.className = "index-right";
      const ar = document.createElement("span");
      ar.className = "index-arabic";
      ar.setAttribute("dir", "rtl");
      ar.textContent = s.nameAr;
      const pg = document.createElement("span");
      pg.className = "index-page tabular-nums";
      pg.textContent = `p. ${s.startPage}`;
      right.append(ar, pg);

      row.append(num, main, right);
      row.addEventListener("click", () => {
        onNavigate({ page: s.startPage, surah: s.number, source: "SURAH" });
      });
      list.appendChild(row);
    }
  }

  filterInput.addEventListener("input", () => drawList(filterInput.value));
  drawList();

  wrap.append(filterInput, list);
  container.appendChild(wrap);
}

export function renderJuzNavTab(container, currentJuz, currentHizb, onNavigate) {
  container.replaceChildren();

  const wrap = document.createElement("div");
  wrap.className = "nav-pane";

  // Segmented sub-tabs: Juz (1–30) vs Hizb & Rub' al-Hizb (1–60 / 240)
  const switcher = document.createElement("div");
  switcher.className = "segmented-control";
  switcher.setAttribute("role", "tablist");

  const juzBtn = document.createElement("button");
  juzBtn.type = "button";
  juzBtn.className = "seg-btn is-active";
  juzBtn.textContent = "Juz (1–30)";

  const hizbBtn = document.createElement("button");
  hizbBtn.type = "button";
  hizbBtn.className = "seg-btn";
  hizbBtn.textContent = "Hizb & Rub' (60)";

  switcher.append(juzBtn, hizbBtn);

  const body = document.createElement("div");
  body.className = "index-list";

  function showJuz() {
    juzBtn.classList.add("is-active");
    hizbBtn.classList.remove("is-active");
    body.replaceChildren();

    for (const j of JUZ_LIST) {
      const row = document.createElement("button");
      row.type = "button";
      row.className = `index-row${j.juz === currentJuz ? " is-active" : ""}`;

      const num = document.createElement("span");
      num.className = "index-num tabular-nums";
      num.textContent = String(j.juz);

      const main = document.createElement("span");
      main.className = "index-main";
      const title = document.createElement("span");
      title.className = "index-title";
      title.textContent = `Juz ${j.juz}`;
      const meta = document.createElement("span");
      meta.className = "index-meta";
      meta.textContent = `${j.surahMeta.nameEn} ${j.surah}:${j.ayah} · Hizb ${j.hizbStart}–${j.hizbEnd}`;
      main.append(title, meta);

      const right = document.createElement("span");
      right.className = "index-right";
      const ar = document.createElement("span");
      ar.className = "index-arabic";
      ar.setAttribute("dir", "rtl");
      ar.textContent = `الجزء ${toArabicDigits(j.juz)}`;
      const pg = document.createElement("span");
      pg.className = "index-page tabular-nums";
      pg.textContent = `p. ${j.page}`;
      right.append(ar, pg);

      row.append(num, main, right);
      row.addEventListener("click", () => {
        onNavigate({ page: getStartPageForJuz(j.juz), juz: j.juz, source: "JUZ" });
      });
      body.appendChild(row);
    }
  }

  function showHizb() {
    hizbBtn.classList.add("is-active");
    juzBtn.classList.remove("is-active");
    body.replaceChildren();

    for (const h of HIZB_LIST) {
      const group = document.createElement("div");
      group.className = "hizb-group";

      const head = document.createElement("button");
      head.type = "button";
      head.className = `index-row hizb-row${h.hizb === currentHizb ? " is-active" : ""}`;

      const num = document.createElement("span");
      num.className = "index-num tabular-nums";
      num.textContent = String(h.hizb);

      const main = document.createElement("span");
      main.className = "index-main";
      const title = document.createElement("span");
      title.className = "index-title";
      title.textContent = `Hizb ${h.hizb}`;
      const meta = document.createElement("span");
      meta.className = "index-meta";
      meta.textContent = `Juz ${h.juz} · ${h.surahMeta.nameEn} ${h.surah}:${h.ayah}`;
      main.append(title, meta);

      const pg = document.createElement("span");
      pg.className = "index-page tabular-nums";
      pg.textContent = `p. ${h.page}`;

      head.append(num, main, pg);
      head.addEventListener("click", () => {
        onNavigate({ page: getStartPageForHizb(h.hizb), juz: h.juz, source: "JUZ" });
      });

      const qRow = document.createElement("div");
      qRow.className = "rub-grid";
      const qLabels = ["Start", "¼", "½", "¾"];
      for (const q of h.quarters) {
        const qb = document.createElement("button");
        qb.type = "button";
        qb.className = "rub-btn";
        qb.title = `${q.labelEn} — ${q.surahMeta.nameEn} ${q.surah}:${q.ayah} (p. ${q.page})`;
        const ql = document.createElement("span");
        ql.textContent = qLabels[q.quarterInHizb];
        const qp = document.createElement("span");
        qp.className = "tabular-nums rub-page";
        qp.textContent = `p.${q.page}`;
        qb.append(ql, qp);
        qb.addEventListener("click", () => {
          onNavigate({ page: getStartPageForRub(q.rub), surah: q.surah, ayah: q.ayah, source: "AYAH" });
        });
        qRow.appendChild(qb);
      }

      group.append(head, qRow);
      body.appendChild(group);
    }
  }

  juzBtn.addEventListener("click", showJuz);
  hizbBtn.addEventListener("click", showHizb);

  showJuz();
  wrap.append(switcher, body);
  container.appendChild(wrap);
}
