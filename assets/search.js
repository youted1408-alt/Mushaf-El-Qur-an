/**
 * Verified Quran Search Engine
 * Searches:
 *   - Page numbers (1–604)
 *   - Surah:Ayah references (e.g. 2:255)
 *   - Surah numbers (1–114) and Arabic/English names
 *   - Arabic words and phrases using the selected riwayah's verified text
 *
 * Supports optional diacritic-insensitive search mode.
 * Uses safe DOM text nodes / <mark> elements (zero raw HTML injection).
 */

import {
  SURAHS,
  isValidPage,
  isValidAyah,
  getPageForAyah,
  normalizeArabic,
  toArabicDigits,
} from "./mushaf-data.js";
import { loadFullSearchIndex, getRiwayahMeta, hasCustomDataset } from "./riwayat.js";

const ARABIC_TO_LATIN_DIGITS = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

function convertDigits(str) {
  return String(str).replace(/[٠-٩]/g, ch => ARABIC_TO_LATIN_DIGITS[ch] ?? ch);
}

function appendHighlightedText(parent, text, query, ignoreDiacritics) {
  if (!query) {
    parent.appendChild(document.createTextNode(text));
    return;
  }
  if (!ignoreDiacritics) {
    const idx = text.indexOf(query);
    if (idx === -1) {
      parent.appendChild(document.createTextNode(text));
      return;
    }
    if (idx > 0) parent.appendChild(document.createTextNode(text.slice(0, idx)));
    const mark = document.createElement("mark");
    mark.textContent = text.slice(idx, idx + query.length);
    parent.appendChild(mark);
    if (idx + query.length < text.length) {
      parent.appendChild(document.createTextNode(text.slice(idx + query.length)));
    }
    return;
  }

  // Highlight at word level when diacritic-insensitive so Arabic ligatures stay intact
  const normQuery = normalizeArabic(query);
  const queryWords = normQuery.split(" ").filter(Boolean);
  const tokens = text.split(/(\s+)/);
  for (const tok of tokens) {
    if (/^\s+$/.test(tok)) {
      parent.appendChild(document.createTextNode(tok));
      continue;
    }
    const normTok = normalizeArabic(tok);
    const matched = queryWords.some(qw => qw.length >= 1 && normTok.includes(qw));
    if (matched) {
      const mark = document.createElement("mark");
      mark.textContent = tok;
      parent.appendChild(mark);
    } else {
      parent.appendChild(document.createTextNode(tok));
    }
  }
}

/**
 * Search surahs, page numbers, ayah references, and full riwayah Arabic text.
 */
export async function executeSearch(rawQuery, riwayahId, { ignoreDiacritics = true, onProgress } = {}) {
  const trimmed = String(rawQuery || "").trim();
  const riwayah = getRiwayahMeta(riwayahId);
  if (!trimmed) return { quickHits: [], verseHits: [], totalVerseHits: 0, note: "" };

  const ascii = convertDigits(trimmed);
  const quickHits = [];

  // 1. Direct Surah:Ayah reference (e.g., "2:255" or "18 10")
  const refMatch = ascii.match(/^(\d{1,3})\s*[:\/.,]\s*(\d{1,3})$/);
  if (refMatch) {
    const s = Number(refMatch[1]);
    const a = Number(refMatch[2]);
    if (isValidAyah(s, a)) {
      const meta = SURAHS[s - 1];
      const page = getPageForAyah(s, a);
      quickHits.push({
        kind: "ayah",
        title: `${meta.nameEn} ${s}:${a}`,
        subtitle: `${meta.nameAr} · Page ${page}`,
        page,
        surah: s,
        ayah: a,
      });
    }
  }

  // 2. Explicit page lookup ("page 150", "p 150", "صفحة 150", or plain number 1–604)
  const pageMatch = ascii.match(/^(?:page|pg|p|صفحه|صفحة)?\s*(\d{1,3})$/i);
  if (pageMatch) {
    const num = Number(pageMatch[1]);
    if (isValidPage(num)) {
      quickHits.push({
        kind: "page",
        title: `Page ${num}`,
        subtitle: `Open Madinah Mushaf page ${toArabicDigits(num)}`,
        page: num,
      });
    }
    if (num >= 1 && num <= 114) {
      const meta = SURAHS[num - 1];
      quickHits.push({
        kind: "surah",
        title: `Surah ${num}: ${meta.nameEn}`,
        subtitle: `${meta.nameAr} · ${meta.ayahCount} ayahs · Page ${meta.startPage}`,
        page: meta.startPage,
        surah: num,
      });
    }
  }

  // 3. Surah name matching (Arabic or English)
  const lower = trimmed.toLowerCase();
  const normQuery = normalizeArabic(trimmed);
  for (const s of SURAHS) {
    const enHit = s.nameEn.toLowerCase().includes(lower) || s.translation.toLowerCase().includes(lower);
    const arHit = normQuery.length >= 2 && normalizeArabic(s.nameAr).includes(normQuery);
    if (enHit || arHit) {
      if (!quickHits.some(h => h.kind === "surah" && h.surah === s.number)) {
        quickHits.push({
          kind: "surah",
          title: `${s.number}. ${s.nameEn}`,
          subtitle: `${s.nameAr} · ${s.ayahCount} ayahs · Page ${s.startPage}`,
          page: s.startPage,
          surah: s.number,
        });
      }
    }
  }

  // 4. Full-Quran Arabic text search (only when query has Arabic characters)
  const hasArabic = /[\u0600-\u06FF\u08A0-\u08FF]/.test(trimmed);
  const verseHits = [];
  let note = "";

  if (hasArabic) {
    if ((riwayah.status === "dataset_required" || riwayah.status === "verified_pages") && !hasCustomDataset(riwayah.id)) {
      note = `${riwayah.shortEn} currently displays authenticated 604-page Mushaf images (no Unicode text index loaded). Use surah names, ayah references (e.g. 2:255), or page numbers (1–604) above, load an optional verified JSON text file in Settings, or switch to Hafs, Warsh (al-Azraq), or Qaloon for full Arabic word search.`;
    } else {
      const index = await loadFullSearchIndex(riwayah.id, onProgress);
      const needle = ignoreDiacritics ? normQuery : trimmed;
      if (needle.length >= 2) {
        for (let i = 0; i < index.length; i++) {
          const item = index[i];
          const haystack = ignoreDiacritics ? item.normalized : item.text;
          if (haystack.includes(needle)) {
            const meta = SURAHS[item.surah - 1];
            verseHits.push({
              surah: item.surah,
              ayah: item.ayah,
              page: getPageForAyah(item.surah, item.ayah),
              surahMeta: meta,
              text: item.text,
            });
          }
        }
      } else {
        note = "Type at least 2 Arabic letters to search verse text.";
      }
    }
  }

  return {
    quickHits: quickHits.slice(0, 12),
    verseHits,
    totalVerseHits: verseHits.length,
    note,
  };
}

/**
 * Render the complete Search panel into the drawer container.
 */
export function renderSearchTab(container, { riwayahId, onNavigate }) {
  container.replaceChildren();
  const riwayah = getRiwayahMeta(riwayahId);

  const wrap = document.createElement("div");
  wrap.className = "nav-pane";

  const form = document.createElement("form");
  form.className = "search-form";

  const inputRow = document.createElement("div");
  inputRow.className = "field-row";

  const input = document.createElement("input");
  input.type = "search";
  input.className = "input";
  input.placeholder = "Arabic word, surah, 2:255, or page…";
  input.setAttribute("aria-label", "Search the Quran");

  const searchBtn = document.createElement("button");
  searchBtn.type = "submit";
  searchBtn.className = "btn btn-primary";
  searchBtn.textContent = "Search";

  inputRow.append(input, searchBtn);

  const toggleRow = document.createElement("label");
  toggleRow.className = "checkbox-row";
  const ignoreChk = document.createElement("input");
  ignoreChk.type = "checkbox";
  ignoreChk.checked = true;
  const ignoreTxt = document.createElement("span");
  ignoreTxt.textContent = "Ignore Arabic diacritics (tashkeel)";
  toggleRow.append(ignoreChk, ignoreTxt);

  const scopeNote = document.createElement("p");
  scopeNote.className = "panel-note";
  scopeNote.textContent = `Searching verified ${riwayah.shortEn} text & 604-page master index.`;

  form.append(inputRow, toggleRow, scopeNote);

  const resultsBox = document.createElement("div");
  resultsBox.className = "search-results";

  const idleHint = document.createElement("p");
  idleHint.className = "empty-note";
  idleHint.textContent = "Examples: الله ، الرحمة ، 2:255 ، Al-Kahf ، page 150";
  resultsBox.appendChild(idleHint);

  let shownLimit = 60;
  let lastQuery = "";
  let lastOutcome = null;

  function drawResults(outcome, query, ignoreDiacritics) {
    resultsBox.replaceChildren();

    if (outcome.quickHits.length > 0) {
      const qHead = document.createElement("h3");
      qHead.className = "panel-subhead";
      qHead.textContent = "Direct matches";
      resultsBox.appendChild(qHead);

      for (const h of outcome.quickHits) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "index-row";
        const main = document.createElement("span");
        main.className = "index-main";
        const title = document.createElement("span");
        title.className = "index-title";
        title.textContent = h.title;
        const sub = document.createElement("span");
        sub.className = "index-meta";
        sub.textContent = h.subtitle;
        main.append(title, sub);
        const pg = document.createElement("span");
        pg.className = "index-page tabular-nums";
        pg.textContent = `p. ${h.page}`;
        btn.append(main, pg);
        btn.addEventListener("click", () => {
          onNavigate({
            page: h.page,
            surah: h.surah,
            ayah: h.ayah,
            source: h.kind === "ayah" ? "AYAH" : h.kind === "surah" ? "SURAH" : "PAGE",
          });
        });
        resultsBox.appendChild(btn);
      }
    }

    if (outcome.note) {
      const note = document.createElement("p");
      note.className = "panel-note";
      note.textContent = outcome.note;
      resultsBox.appendChild(note);
    }

    if (outcome.totalVerseHits > 0) {
      const vHead = document.createElement("h3");
      vHead.className = "panel-subhead tabular-nums";
      vHead.textContent = `Verse matches (${outcome.totalVerseHits})`;
      resultsBox.appendChild(vHead);

      const slice = outcome.verseHits.slice(0, shownLimit);
      for (const v of slice) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "search-hit-card";

        const metaRow = document.createElement("div");
        metaRow.className = "search-hit-meta";
        metaRow.textContent = `${v.surahMeta.nameAr} (${v.surahMeta.nameEn}) · Ayah ${v.ayah} · Page ${v.page}`;

        const verseEl = document.createElement("p");
        verseEl.className = `search-hit-text ${riwayah.fontClass}`;
        verseEl.setAttribute("dir", "rtl");
        verseEl.setAttribute("lang", "ar");
        appendHighlightedText(verseEl, v.text, query, ignoreDiacritics);

        card.append(metaRow, verseEl);
        card.addEventListener("click", () => {
          onNavigate({
            page: v.page,
            surah: v.surah,
            ayah: v.ayah,
            source: "AYAH",
          });
        });
        resultsBox.appendChild(card);
      }

      if (outcome.totalVerseHits > shownLimit) {
        const moreBtn = document.createElement("button");
        moreBtn.type = "button";
        moreBtn.className = "btn btn-secondary btn-block";
        moreBtn.textContent = `Show more (${outcome.totalVerseHits - shownLimit} remaining)`;
        moreBtn.addEventListener("click", () => {
          shownLimit += 60;
          drawResults(outcome, query, ignoreDiacritics);
        });
        resultsBox.appendChild(moreBtn);
      }
    } else if (outcome.quickHits.length === 0 && !outcome.note) {
      const empty = document.createElement("p");
      empty.className = "empty-note";
      empty.textContent = `No matches found for “${query}” in ${riwayah.shortEn}.`;
      resultsBox.appendChild(empty);
    }
  }

  async function runSearch() {
    const q = input.value.trim();
    if (!q) return;
    lastQuery = q;
    shownLimit = 60;
    resultsBox.replaceChildren();
    const loading = document.createElement("p");
    loading.className = "empty-note";
    loading.textContent = "Searching…";
    resultsBox.appendChild(loading);

    try {
      const outcome = await executeSearch(q, riwayahId, {
        ignoreDiacritics: ignoreChk.checked,
        onProgress: msg => {
          loading.textContent = msg;
        },
      });
      lastOutcome = outcome;
      drawResults(outcome, q, ignoreChk.checked);
    } catch (err) {
      resultsBox.replaceChildren();
      const errP = document.createElement("p");
      errP.className = "field-error";
      errP.textContent = err.message || "Search failed. Please check your connection and try again.";
      resultsBox.appendChild(errP);
    }
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    runSearch();
  });

  ignoreChk.addEventListener("change", () => {
    if (lastQuery && lastOutcome) runSearch();
  });

  wrap.append(form, resultsBox);
  container.appendChild(wrap);
  setTimeout(() => input.focus({ preventScroll: true }), 40);
}
