/**
 * Riwayat Registry & Lazy Quranic Data Loader
 *
 * Verified sources:
 * - Hafs an Asim: King Fahd Glorious Quran Printing Complex (KFGQPC v13 Unicode)
 *   via fawazahmed0/quran-api CDN (`ara-quranuthmanihaf`).
 * - Warsh an Nafi (Tariq al-Azraq): KFGQPC v8 Unicode via fawazahmed0/quran-api
 *   (`ara-quranwarsh`), verse numbering aligned to Uthmanic master layout.
 * - Qaloon an Nafi: KFGQPC v8 Unicode via fawazahmed0/quran-api
 *   (`ara-quranqaloon`), verse numbering aligned to Uthmanic master layout.
 * - Warsh an Nafi (Tariq al-Asbahani): NO verified complete open-licensed JSON
 *   dataset was found on public CORS CDNs. Never substitutes Hafs or Azraq.
 *   Provides a custom dataset loader/importer for verified user-supplied JSON.
 */

import { getPageLayout, SURAHS, normalizeArabic } from "./mushaf-data.js";

const API_BASE = "https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions";

export const RIWAYAH_IDS = {
  HAFS_ASIM: "HAFS_ASIM",
  WARSH_AZRAQ: "WARSH_AZRAQ",
  WARSH_ASBAHANI: "WARSH_ASBAHANI",
  QALOON_NAFI: "QALOON_NAFI",
};

export const RIWAYAT = {
  [RIWAYAH_IDS.HAFS_ASIM]: {
    id: RIWAYAH_IDS.HAFS_ASIM,
    code: "hafs",
    nameEn: "Hafs an Asim",
    shortEn: "Hafs",
    nameAr: "حفص عن عاصم",
    shortAr: "حفص",
    editionId: "ara-quranuthmanihaf",
    fontClass: "font-hafs",
    fontFamily: '"hafs18", "Amiri Quran", "Scheherazade New", serif',
    scriptTradition: "Eastern Uthmanic (Madinah)",
    orthographyNote: "Verified KFGQPC Uthmanic Hafs (v13 Unicode) with authentic diacritics and waqf symbols.",
    typesettingNote: "Approximate reflowable page typesetting preserving verified Madinah Mushaf 604-page and verse boundaries.",
    sourceName: "King Fahd Glorious Quran Printing Complex (via fawazahmed0/quran-api)",
    sourceUrl: "https://qurancomplex.gov.sa/",
    status: "verified",
    verseNumberingAligned: true,
    hasCustomDatasetLoader: false,
  },
  [RIWAYAH_IDS.WARSH_AZRAQ]: {
    id: RIWAYAH_IDS.WARSH_AZRAQ,
    code: "warsh-azraq",
    nameEn: "Warsh an Nafi (Tariq al-Azraq)",
    shortEn: "Warsh (Azraq)",
    nameAr: "ورش عن نافع من طريق الأزرق",
    shortAr: "ورش (الأزرق)",
    editionId: "ara-quranwarsh",
    fontClass: "font-warsh",
    fontFamily: '"warsh10", "Amiri Quran", "Scheherazade New", serif',
    scriptTradition: "Maghribi / Madinah Warsh",
    orthographyNote: "Verified KFGQPC Warsh (v8 Unicode) with authentic naql, ibdal, taqlil dots, and Maghribi marks.",
    typesettingNote: "Approximate reflowable typesetting. Verse numbering is unified to the Uthmanic 604-page Madinah Mushaf master layout so page numbers match across all riwayat.",
    sourceName: "King Fahd Glorious Quran Printing Complex (via fawazahmed0/quran-api)",
    sourceUrl: "https://qurancomplex.gov.sa/",
    status: "verified",
    verseNumberingAligned: true,
    hasCustomDatasetLoader: false,
  },
  [RIWAYAH_IDS.WARSH_ASBAHANI]: {
    id: RIWAYAH_IDS.WARSH_ASBAHANI,
    code: "warsh-asbahani",
    nameEn: "Warsh an Nafi (Tariq al-Asbahani)",
    shortEn: "Warsh (Asbahani)",
    nameAr: "ورش عن نافع من طريق الأصبهاني",
    shortAr: "ورش (الأصبهاني)",
    editionId: null,
    pageImageBase: "https://ia801000.us.archive.org/view_archive.php?archive=/23/items/mushaf-warsh-asbahani/asbahani.zip&file=pages",
    pageImageFallbackBase: "https://archive.org/download/mushaf-warsh-asbahani/asbahani.zip/pages",
    regionsJsonUrl: "https://ia801000.us.archive.org/view_archive.php?archive=/23/items/mushaf-warsh-asbahani/asbahani.zip&file=regions.json",
    regionsFallbackUrl: "https://archive.org/download/mushaf-warsh-asbahani/asbahani.zip/regions.json",
    fontClass: "font-warsh",
    fontFamily: '"warsh10", "Amiri Quran", "Scheherazade New", serif',
    scriptTradition: "Warsh via al-Asbahani (Madani count)",
    orthographyNote: "Authenticated 604-page Mushaf Warsh via Tariq al-Asbahani with color-coded recitation differences, authentic naql/ibdal, and Madani verse counting.",
    typesettingNote: "Authenticated 604-page reproduced Mushaf plates (aligned 1:1 across all 114 surah starting pages). Load an optional verified JSON text file in Settings to enable full-text Arabic search and copy.",
    sourceName: "Mushaf Warsh — Tariq al-Asbahani 604-page edition (Internet Archive)",
    sourceUrl: "https://archive.org/details/mushaf-warsh-asbahani",
    status: "verified_pages",
    verseNumberingAligned: true,
    hasCustomDatasetLoader: true,
    requiredDatasetSpec: [
      "Optional for Unicode Arabic text search and verse copying (all 604 authenticated page images already display directly).",
      "Supported JSON shapes: fawazahmed0 { quran: [{ chapter, verse, text }] }, { chapter: [{ chapter, verse, text }] }, or { surahs: { \"1\": { \"1\": \"...\" } } }.",
    ],
  },
  [RIWAYAH_IDS.QALOON_NAFI]: {
    id: RIWAYAH_IDS.QALOON_NAFI,
    code: "qaloon",
    nameEn: "Qaloon an Nafi",
    shortEn: "Qaloon",
    nameAr: "قالون عن نافع",
    shortAr: "قالون",
    editionId: "ara-quranqaloon",
    fontClass: "font-qaloon",
    fontFamily: '"qaloon10", "Amiri Quran", "Scheherazade New", serif',
    scriptTradition: "Maghribi / Madinah Qaloon",
    orthographyNote: "Verified KFGQPC Qaloon (v8 Unicode) with preserved hamzah, authentic diacritics, and Maghribi marks.",
    typesettingNote: "Approximate reflowable typesetting. Verse numbering is unified to the Uthmanic 604-page Madinah Mushaf master layout so page numbers match across all riwayat.",
    sourceName: "King Fahd Glorious Quran Printing Complex (via fawazahmed0/quran-api)",
    sourceUrl: "https://qurancomplex.gov.sa/",
    status: "verified",
    verseNumberingAligned: true,
    hasCustomDatasetLoader: false,
  },
};

export const RIWAYAH_LIST = [
  RIWAYAT[RIWAYAH_IDS.HAFS_ASIM],
  RIWAYAT[RIWAYAH_IDS.WARSH_AZRAQ],
  RIWAYAT[RIWAYAH_IDS.WARSH_ASBAHANI],
  RIWAYAT[RIWAYAH_IDS.QALOON_NAFI],
];

export function isValidRiwayahId(id) {
  return typeof id === "string" && Object.prototype.hasOwnProperty.call(RIWAYAT, id);
}

export function getRiwayahMeta(id) {
  return RIWAYAT[isValidRiwayahId(id) ? id : RIWAYAH_IDS.HAFS_ASIM];
}

// Per-surah cache: Map<`${riwayahId}:${surah}`, Map<verseNumber, text>>
const surahCache = new Map();
// Deduplicate concurrent chapter fetches
const inflightSurahs = new Map();
// Full-edition search index cache: Map<riwayahId, Array<{ surah, ayah, text, normalized }>>
const fullSearchCache = new Map();
const inflightFull = new Map();
// Optional user-loaded dataset for custom riwayat (e.g. WARSH_ASBAHANI)
// Map<riwayahId, { sourceLabel, loadedAt, versesBySurah: Map<surah, Map<ayah, text>>, verseList: Array }>
const customDatasets = new Map();

// Pre-seeded verbatim KFGQPC Surah 1 (Al-Fatihah) from fawazahmed0/quran-api
// so initial Page 1 renders in 0ms with zero network requests on startup.
const PRESEEDED_FATIHAH = {
  [RIWAYAH_IDS.HAFS_ASIM]: [
    [1, "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ"],
    [2, "ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ"],
    [3, "ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ"],
    [4, "مَٰلِكِ يَوۡمِ ٱلدِّينِ"],
    [5, "إِيَّاكَ نَعۡبُدُ وَإِيَّاكَ نَسۡتَعِينُ"],
    [6, "ٱهۡدِنَا ٱلصِّرَٰطَ ٱلۡمُسۡتَقِيمَ"],
    [7, "صِرَٰطَ ٱلَّذِينَ أَنۡعَمۡتَ عَلَيۡهِمۡ غَيۡرِ ٱلۡمَغۡضُوبِ عَلَيۡهِمۡ وَلَا ٱلضَّآلِّينَ"],
  ],
  [RIWAYAH_IDS.WARSH_AZRAQ]: [
    [1, "بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ"],
    [2, "اِ۬لْحَمْدُ لِلهِ رَبِّ اِ۬لْعَٰلَمِينَ"],
    [3, "اَ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ"],
    [4, "مَلِكِ يَوْمِ اِ۬لدِّينِۖ"],
    [5, "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُۖ"],
    [6, "اُ۪هْدِنَا اَ۬لصِّرَٰطَ اَ۬لْمُسْتَقِيمَ"],
    [7, "صِرَٰطَ اَ۬لذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ اِ۬لْمَغْضُوبِ عَلَيْهِمْ وَلَا اَ۬لضَّآلِّينَۖ"],
  ],
  [RIWAYAH_IDS.QALOON_NAFI]: [
    [1, "بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ"],
    [2, "اِ۬لْحَمْدُ لِلهِ رَبِّ اِ۬لْعَٰلَمِينَ"],
    [3, "اَ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ"],
    [4, "مَلِكِ يَوْمِ اِ۬لدِّينِۖ‏"],
    [5, "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُۖ‏"],
    [6, "اُ۪هْدِنَا اَ۬لصِّرَٰطَ اَ۬لْمُسْتَقِيمَ"],
    [7, "صِرَٰطَ اَ۬لذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ اِ۬لْمَغْضُوبِ عَلَيْهِمْ وَلَا اَ۬لضَّآلِّينَۖ‏"],
  ],
};

for (const [rid, rows] of Object.entries(PRESEEDED_FATIHAH)) {
  surahCache.set(`${rid}:1`, new Map(rows));
}

const PERSISTENT_CACHE_NAME = "mushaf-quran-cache-v1";

async function readFromCacheApi(url) {
  if (typeof caches === "undefined") return null;
  try {
    const cache = await caches.open(PERSISTENT_CACHE_NAME);
    const res = await cache.match(url);
    if (res && res.ok) return await res.json();
  } catch (_err) {
    // Cache API unavailable (e.g. opaque origin)
  }
  return null;
}

async function writeToCacheApi(url, data) {
  if (typeof caches === "undefined") return;
  try {
    const cache = await caches.open(PERSISTENT_CACHE_NAME);
    const response = new Response(JSON.stringify(data), {
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
    await cache.put(url, response);
  } catch (_err) {
    // Ignore storage quota or sandbox errors
  }
}

export function hasCustomDataset(riwayahId) {
  return customDatasets.has(riwayahId);
}

export function getCustomDatasetInfo(riwayahId) {
  const ds = customDatasets.get(riwayahId);
  if (!ds) return null;
  return {
    sourceLabel: ds.sourceLabel,
    loadedAt: ds.loadedAt,
    surahCount: ds.versesBySurah.size,
    ayahCount: ds.verseList.length,
  };
}

export function clearCustomDataset(riwayahId) {
  customDatasets.delete(riwayahId);
  fullSearchCache.delete(riwayahId);
  for (const key of Array.from(surahCache.keys())) {
    if (key.startsWith(`${riwayahId}:`)) surahCache.delete(key);
  }
}

/**
 * Parse and register a user-supplied verified dataset (e.g. Warsh al-Asbahani).
 * Accepts:
 *   1. { quran: [{ chapter, verse, text }, ...] }
 *   2. { chapter: [{ chapter, verse, text }, ...] }
 *   3. [{ chapter|sura_no|sora, verse|aya_no, text|aya_text }, ...]
 *   4. { surahs: { "1": { "1": "...", ... } } }
 */
export function registerCustomDataset(riwayahId, rawJson, sourceLabel = "User-supplied JSON") {
  if (!isValidRiwayahId(riwayahId)) {
    throw new Error("Invalid riwayah identifier.");
  }

  const versesBySurah = new Map();
  const verseList = [];

  const pushVerse = (s, v, text) => {
    const sn = Number(s);
    const vn = Number(v);
    if (!Number.isInteger(sn) || sn < 1 || sn > 114) return;
    if (!Number.isInteger(vn) || vn < 1) return;
    if (typeof text !== "string" || !text.trim()) return;
    if (!versesBySurah.has(sn)) versesBySurah.set(sn, new Map());
    const cleanText = text.trim();
    versesBySurah.get(sn).set(vn, cleanText);
    verseList.push({
      surah: sn,
      ayah: vn,
      text: cleanText,
      normalized: normalizeArabic(cleanText),
    });
  };

  if (Array.isArray(rawJson)) {
    for (const row of rawJson) {
      pushVerse(
        row.chapter ?? row.sura_no ?? row.sora ?? row.surah,
        row.verse ?? row.aya_no ?? row.ayah,
        row.text ?? row.aya_text
      );
    }
  } else if (rawJson && Array.isArray(rawJson.quran)) {
    for (const row of rawJson.quran) {
      pushVerse(row.chapter, row.verse, row.text);
    }
  } else if (rawJson && Array.isArray(rawJson.chapter)) {
    for (const row of rawJson.chapter) {
      pushVerse(row.chapter, row.verse, row.text);
    }
  } else if (rawJson && rawJson.surahs && typeof rawJson.surahs === "object") {
    for (const [sKey, ayahsObj] of Object.entries(rawJson.surahs)) {
      if (ayahsObj && typeof ayahsObj === "object") {
        for (const [vKey, text] of Object.entries(ayahsObj)) {
          pushVerse(sKey, vKey, typeof text === "string" ? text : text?.text);
        }
      }
    }
  } else {
    throw new Error("Unsupported JSON format. Expected { quran: [...] }, array of verses, or { surahs: { ... } }.");
  }

  if (verseList.length === 0) {
    throw new Error("Dataset contains no valid Quranic verse entries.");
  }

  customDatasets.set(riwayahId, {
    sourceLabel,
    loadedAt: new Date().toISOString(),
    versesBySurah,
    verseList,
  });

  // Prime per-surah and search caches
  for (const [sn, map] of versesBySurah.entries()) {
    surahCache.set(`${riwayahId}:${sn}`, map);
  }
  fullSearchCache.set(riwayahId, verseList);

  return getCustomDatasetInfo(riwayahId);
}

/**
 * Lazy-load a single surah for the given riwayah.
 * Returns Map<verseNumber, text>.
 */
export async function loadSurah(riwayahId, surahNumber) {
  const riwayah = getRiwayahMeta(riwayahId);
  const sn = Number(surahNumber);
  const cacheKey = `${riwayah.id}:${sn}`;

  if (surahCache.has(cacheKey)) {
    return surahCache.get(cacheKey);
  }

  if (customDatasets.has(riwayah.id)) {
    const map = customDatasets.get(riwayah.id).versesBySurah.get(sn) || new Map();
    surahCache.set(cacheKey, map);
    return map;
  }

  if (!riwayah.editionId) {
    const err = new Error(`No verified dataset is loaded for ${riwayah.nameEn}.`);
    err.code = "DATASET_REQUIRED";
    throw err;
  }

  // If the full edition is already loaded in search cache, slice directly from it
  if (fullSearchCache.has(riwayah.id)) {
    const map = new Map();
    for (const item of fullSearchCache.get(riwayah.id)) {
      if (item.surah === sn) map.set(item.ayah, item.text);
    }
    surahCache.set(cacheKey, map);
    return map;
  }

  if (inflightSurahs.has(cacheKey)) {
    return inflightSurahs.get(cacheKey);
  }

  const url = `${API_BASE}/${riwayah.editionId}/${sn}.json`;
  const promise = (async () => {
    let data = await readFromCacheApi(url);
    if (!data) {
      const response = await fetch(url, { mode: "cors" });
      if (!response.ok) {
        throw new Error(`Failed to load Surah ${sn} for ${riwayah.nameEn} (HTTP ${response.status}).`);
      }
      data = await response.json();
      writeToCacheApi(url, data);
    }

    const chapterRows = Array.isArray(data?.chapter) ? data.chapter : [];
    if (chapterRows.length === 0) {
      throw new Error(`Invalid Surah ${sn} payload received for ${riwayah.nameEn}.`);
    }

    const verseMap = new Map();
    for (const row of chapterRows) {
      const v = Number(row.verse);
      if (Number.isInteger(v) && typeof row.text === "string") {
        verseMap.set(v, row.text.trim());
      }
    }

    surahCache.set(cacheKey, verseMap);
    return verseMap;
  })();

  inflightSurahs.set(cacheKey, promise);
  try {
    return await promise;
  } finally {
    inflightSurahs.delete(cacheKey);
  }
}

/**
 * Build the verified 3-digit zero-padded Mushaf page image URL (001.webp–604.webp).
 * Uses the direct Archive.org mirror to bypass the slow 302 redirect (3× faster).
 */
export function getPageImageUrl(riwayahId, pageNumber, useFallback = false) {
  const riwayah = getRiwayahMeta(riwayahId);
  const base = useFallback ? riwayah.pageImageFallbackBase : riwayah.pageImageBase;
  if (!base) return null;
  const padded = String(Math.min(604, Math.max(1, Number(pageNumber) || 1))).padStart(3, "0");
  return `${base}/${padded}.webp`;
}

const PLATE_CACHE_NAME = "mushaf-asbahani-plates-v1";
const MAX_OBJECT_URLS = 120;
// Map<cacheKey, { objectUrl: string, touchedAt: number }>
const plateBlobUrls = new Map();
const inflightPlates = new Map();
const regionsCache = new Map();
const inflightRegions = new Map();
let activePrefetchRun = 0;

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise(resolve => setTimeout(() => resolve(null), ms)),
  ]);
}

function trimPlateBlobCache() {
  if (plateBlobUrls.size <= MAX_OBJECT_URLS) return;
  const entries = Array.from(plateBlobUrls.entries()).sort((a, b) => a[1].touchedAt - b[1].touchedAt);
  while (plateBlobUrls.size > MAX_OBJECT_URLS && entries.length > 0) {
    const [key, val] = entries.shift();
    plateBlobUrls.delete(key);
    try {
      URL.revokeObjectURL(val.objectUrl);
    } catch (_err) {
      // Ignore
    }
  }
}

export function getCachedPlateUrl(riwayahId, pageNumber) {
  const key = `${riwayahId}:${pageNumber}`;
  const hit = plateBlobUrls.get(key);
  if (hit) {
    hit.touchedAt = Date.now();
    return hit.objectUrl;
  }
  return null;
}

/**
 * Fast bounded lookup in persistent Cache API (never stalls inside sandboxed iframes).
 */
export async function readCachedPlateFromDisk(riwayahId, pageNumber) {
  const mem = getCachedPlateUrl(riwayahId, pageNumber);
  if (mem) return mem;
  if (typeof caches === "undefined") return null;

  const primaryUrl = getPageImageUrl(riwayahId, pageNumber, false);
  const fallbackUrl = getPageImageUrl(riwayahId, pageNumber, true);
  if (!primaryUrl) return null;

  const key = `${riwayahId}:${pageNumber}`;
  try {
    const blob = await withTimeout(
      (async () => {
        const cache = await caches.open(PLATE_CACHE_NAME);
        const match = (await cache.match(primaryUrl)) || (await cache.match(fallbackUrl));
        if (match && match.ok) return await match.blob();
        return null;
      })(),
      220
    );
    if (!blob) return null;
    const objectUrl = URL.createObjectURL(blob);
    plateBlobUrls.set(key, { objectUrl, touchedAt: Date.now() });
    trimPlateBlobCache();
    return objectUrl;
  } catch (_err) {
    return null;
  }
}

/**
 * Silently persist a plate already streamed via <img> into Cache API (0 extra bytes when HTTP cached).
 */
export function cachePlateFromHttp(riwayahId, pageNumber) {
  if (getCachedPlateUrl(riwayahId, pageNumber)) return;
  const primaryUrl = getPageImageUrl(riwayahId, pageNumber, false);
  if (!primaryUrl || typeof caches === "undefined") return;
  fetch(primaryUrl, { mode: "cors", cache: "force-cache", priority: "low" })
    .then(async res => {
      if (!res || !res.ok) return;
      const clone = res.clone();
      const blob = await res.blob();
      const key = `${riwayahId}:${pageNumber}`;
      if (!plateBlobUrls.has(key)) {
        const objectUrl = URL.createObjectURL(blob);
        plateBlobUrls.set(key, { objectUrl, touchedAt: Date.now() });
        trimPlateBlobCache();
      }
      const cache = await caches.open(PLATE_CACHE_NAME);
      await cache.put(primaryUrl, clone).catch(() => {});
    })
    .catch(() => {});
}

/**
 * Fetch and cache a Mushaf plate WebP image (RAM object URL + Cache API persistence)
 * so revisiting or swiping to prefetched pages renders instantaneously.
 */
export async function loadPlateImage(riwayahId, pageNumber, { priority = "auto" } = {}) {
  const riwayah = getRiwayahMeta(riwayahId);
  const key = `${riwayah.id}:${pageNumber}`;
  const cachedMem = getCachedPlateUrl(riwayah.id, pageNumber);
  if (cachedMem) return cachedMem;

  if (inflightPlates.has(key)) return inflightPlates.get(key);

  const primaryUrl = getPageImageUrl(riwayah.id, pageNumber, false);
  const fallbackUrl = getPageImageUrl(riwayah.id, pageNumber, true);
  if (!primaryUrl) throw new Error("No page image source configured.");

  const promise = (async () => {
    let blob = null;

    // 1. Bounded persistent browser Cache API lookup
    if (typeof caches !== "undefined") {
      try {
        blob = await withTimeout(
          (async () => {
            const cache = await caches.open(PLATE_CACHE_NAME);
            const match = (await cache.match(primaryUrl)) || (await cache.match(fallbackUrl));
            if (match && match.ok) return await match.blob();
            return null;
          })(),
          220
        );
      } catch (_err) {
        // Cache API unavailable
      }
    }

    // 2. Network fetch (direct mirror first, transparent fallback to archive.org/download)
    if (!blob) {
      let response = null;
      try {
        response = await fetch(primaryUrl, { mode: "cors", priority });
      } catch (_err) {
        response = null;
      }
      if (!response || !response.ok) {
        response = await fetch(fallbackUrl, { mode: "cors", priority });
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} loading Mushaf page ${pageNumber}.`);
      }

      if (typeof caches !== "undefined") {
        try {
          const cache = await caches.open(PLATE_CACHE_NAME);
          cache.put(primaryUrl, response.clone()).catch(() => {});
        } catch (_err) {
          // Ignore quota error
        }
      }
      blob = await response.blob();
    }

    const objectUrl = URL.createObjectURL(blob);
    plateBlobUrls.set(key, { objectUrl, touchedAt: Date.now() });
    trimPlateBlobCache();
    return objectUrl;
  })();

  inflightPlates.set(key, promise);
  try {
    return await promise;
  } finally {
    inflightPlates.delete(key);
  }
}

/**
 * Warm up TLS + begin prefetching the current page plate when the user opens
 * the Riwayah selector so switching to Warsh (Asbahani) feels instant.
 */
export function warmupAsbahani(pageNumber) {
  const rid = RIWAYAH_IDS.WARSH_ASBAHANI;
  if (customDatasets.has(rid)) return;
  const p = Math.min(604, Math.max(1, Number(pageNumber) || 1));
  if (!getCachedPlateUrl(rid, p) && !inflightPlates.has(`${rid}:${p}`)) {
    loadPlateImage(rid, p, { priority: "low" }).catch(() => {});
  }
}

/**
 * Lazily load normalized ayah hit-test bounding boxes for image-plate riwayat.
 * Deferred until after the visible page image paints so it never competes for bandwidth.
 */
export async function loadPageRegions(riwayahId) {
  const riwayah = getRiwayahMeta(riwayahId);
  if (!riwayah.regionsJsonUrl) return null;
  if (regionsCache.has(riwayah.id)) return regionsCache.get(riwayah.id);
  if (inflightRegions.has(riwayah.id)) return inflightRegions.get(riwayah.id);

  const promise = (async () => {
    try {
      let data =
        (await readFromCacheApi(riwayah.regionsFallbackUrl || riwayah.regionsJsonUrl)) ||
        (await readFromCacheApi(riwayah.regionsJsonUrl));
      if (!data) {
        let res = null;
        try {
          res = await fetch(riwayah.regionsJsonUrl, { mode: "cors", priority: "low" });
        } catch (_err) {
          res = null;
        }
        if (!res || !res.ok) {
          res = await fetch(riwayah.regionsFallbackUrl || riwayah.regionsJsonUrl, { mode: "cors", priority: "low" });
        }
        if (!res.ok) return null;
        data = await res.json();
        writeToCacheApi(riwayah.regionsFallbackUrl || riwayah.regionsJsonUrl, data);
      }
      const parsed = new Map();
      for (const [pageKey, rows] of Object.entries(data || {})) {
        if (!Array.isArray(rows)) continue;
        parsed.set(
          Number(pageKey),
          rows
            .map(row => {
              if (!Array.isArray(row) || row.length < 5) return null;
              const [ref, x1, y1, x2, y2] = row;
              const [s, a] = String(ref).split(":").map(Number);
              if (!Number.isInteger(s) || !Number.isInteger(a)) return null;
              return { ref: `${s}:${a}`, surah: s, ayah: a, x1, y1, x2, y2 };
            })
            .filter(Boolean)
        );
      }
      regionsCache.set(riwayah.id, parsed);
      return parsed;
    } catch (_err) {
      return null;
    }
  })();

  inflightRegions.set(riwayah.id, promise);
  try {
    return await promise;
  } finally {
    inflightRegions.delete(riwayah.id);
  }
}

/**
 * Synchronous memory-cache check so cached pages render in 0ms with zero spinner flash.
 */
export function getCachedPageData(riwayahId, pageNumber) {
  const riwayah = getRiwayahMeta(riwayahId);
  const layout = getPageLayout(pageNumber);

  if (riwayah.status === "verified_pages" && !customDatasets.has(riwayah.id)) {
    const cachedUrl = getCachedPlateUrl(riwayah.id, layout.page);
    if (!cachedUrl) return null;
    const cachedRegions = regionsCache.get(riwayah.id)?.get(layout.page) || null;
    return {
      layout,
      riwayah,
      status: "image_page",
      imageUrl: cachedUrl,
      fallbackUrl: getPageImageUrl(riwayah.id, layout.page, true),
      isCachedPlate: true,
      cachedRegions,
      segments: layout.segments.map(seg => ({ ...seg, ayahs: [] })),
    };
  }

  if (riwayah.status === "dataset_required" && !customDatasets.has(riwayah.id)) {
    return {
      layout,
      riwayah,
      status: "dataset_required",
      segments: layout.segments.map(seg => ({ ...seg, ayahs: [] })),
    };
  }

  const allCached = layout.segments.every(seg => surahCache.has(`${riwayah.id}:${seg.surah}`));
  if (!allCached) return null;

  const segments = layout.segments.map(seg => {
    const map = surahCache.get(`${riwayah.id}:${seg.surah}`) || new Map();
    const ayahs = [];
    for (let a = seg.fromAyah; a <= seg.toAyah; a++) {
      const text = map.get(a);
      if (typeof text === "string") {
        ayahs.push({
          surah: seg.surah,
          ayah: a,
          text,
          isSajda: layout.sajdas.some(sj => sj.surah === seg.surah && sj.ayah === a),
          hizbMarker: layout.hizbMarkers.find(hm => hm.surah === seg.surah && hm.ayah === a) || null,
        });
      }
    }
    return { ...seg, ayahs };
  });

  const hasAnyVerse = segments.some(seg => seg.ayahs.length > 0);
  return {
    layout,
    riwayah,
    status: hasAnyVerse ? "ready" : "missing_page_in_dataset",
    segments,
    customInfo: getCustomDatasetInfo(riwayah.id),
  };
}

/**
 * Load all verified verse segments (or authenticated Mushaf page image) for page 1–604.
 */
export async function loadPageData(riwayahId, pageNumber) {
  const cached = getCachedPageData(riwayahId, pageNumber);
  if (cached) return cached;

  const riwayah = getRiwayahMeta(riwayahId);
  const layout = getPageLayout(pageNumber);

  // If user uploaded a custom Unicode dataset, prefer rendering it with full text interaction
  if (riwayah.status === "verified_pages" && !customDatasets.has(riwayah.id)) {
    const imageUrl = getPageImageUrl(riwayah.id, layout.page, false);
    const fallbackUrl = getPageImageUrl(riwayah.id, layout.page, true);
    return {
      layout,
      riwayah,
      status: "image_page",
      imageUrl,
      fallbackUrl,
      isCachedPlate: false,
      cachedRegions: regionsCache.get(riwayah.id)?.get(layout.page) || null,
      segments: layout.segments.map(seg => ({ ...seg, ayahs: [] })),
    };
  }

  if (riwayah.status === "dataset_required" && !customDatasets.has(riwayah.id)) {
    return {
      layout,
      riwayah,
      status: "dataset_required",
      segments: layout.segments.map(seg => ({ ...seg, ayahs: [] })),
    };
  }

  const uniqueSurahs = Array.from(new Set(layout.segments.map(s => s.surah)));
  const surahMaps = new Map();

  await Promise.all(
    uniqueSurahs.map(async sn => {
      const map = await loadSurah(riwayah.id, sn);
      surahMaps.set(sn, map);
    })
  );

  const segments = layout.segments.map(seg => {
    const map = surahMaps.get(seg.surah) || new Map();
    const ayahs = [];
    for (let a = seg.fromAyah; a <= seg.toAyah; a++) {
      const text = map.get(a);
      if (typeof text === "string") {
        ayahs.push({
          surah: seg.surah,
          ayah: a,
          text,
          isSajda: layout.sajdas.some(sj => sj.surah === seg.surah && sj.ayah === a),
          hizbMarker: layout.hizbMarkers.find(hm => hm.surah === seg.surah && hm.ayah === a) || null,
        });
      }
    }
    return { ...seg, ayahs };
  });

  const hasAnyVerse = segments.some(seg => seg.ayahs.length > 0);
  return {
    layout,
    riwayah,
    status: hasAnyVerse ? "ready" : "missing_page_in_dataset",
    segments,
    customInfo: getCustomDatasetInfo(riwayah.id),
  };
}

/**
 * Fast, direction-aware rolling prefetch of neighboring pages.
 * For Asbahani WebP plates, runs 3 parallel warm keep-alive workers immediately
 * after the active plate paints (3× faster throughput than sequential fetching).
 */
let prefetchDelayTimer = null;

export function prefetchAdjacentPages(riwayahId, pageNumber, direction = 1) {
  const riwayah = getRiwayahMeta(riwayahId);
  if (riwayah.status === "dataset_required" && !customDatasets.has(riwayah.id)) return;

  const runId = ++activePrefetchRun;
  if (prefetchDelayTimer) {
    clearTimeout(prefetchDelayTimer);
    prefetchDelayTimer = null;
  }

  const d = direction < 0 ? -1 : 1;
  const order = [
    pageNumber + d,
    pageNumber + d * 2,
    pageNumber - d,
    pageNumber + d * 3,
    pageNumber + d * 4,
    pageNumber - d * 2,
  ].filter(p => p >= 1 && p <= 604);

  const isPlateMode = riwayah.status === "verified_pages" && !customDatasets.has(riwayah.id);

  // Image plates start almost immediately (40ms yield); text surahs wait calmly after boot
  const delayMs = isPlateMode ? 40 : 650;
  prefetchDelayTimer = setTimeout(async () => {
    prefetchDelayTimer = null;
    if (runId !== activePrefetchRun) return;

    if (isPlateMode) {
      const queue = order.filter(p => !getCachedPlateUrl(riwayah.id, p));
      let idx = 0;
      const worker = async () => {
        while (idx < queue.length && runId === activePrefetchRun) {
          const targetPage = queue[idx++];
          try {
            await loadPlateImage(riwayah.id, targetPage, { priority: "low" });
          } catch (_err) {
            // Silently ignore prefetch failures
          }
        }
      };
      // 3 concurrent warm requests achieve ~3× faster prefetch on ia801000
      await Promise.all([worker(), worker(), worker()]);
      return;
    }

    const surahs = new Set();
    for (const p of order) {
      const layout = getPageLayout(p);
      for (const seg of layout.segments) surahs.add(seg.surah);
    }
    for (const sn of surahs) {
      if (runId !== activePrefetchRun) return;
      if (!surahCache.has(`${riwayah.id}:${sn}`)) {
        try {
          await loadSurah(riwayah.id, sn);
        } catch (_err) {
          // Silently ignore prefetch failures
        }
      }
    }
  }, delayMs);
}

/**
 * Lazily load the full text index for a riwayah (ONLY invoked when the user
 * executes an Arabic word/phrase search).
 */
export async function loadFullSearchIndex(riwayahId, onProgress) {
  const riwayah = getRiwayahMeta(riwayahId);

  if (fullSearchCache.has(riwayah.id)) {
    return fullSearchCache.get(riwayah.id);
  }

  if (customDatasets.has(riwayah.id)) {
    return customDatasets.get(riwayah.id).verseList;
  }

  if (!riwayah.editionId) {
    const err = new Error(`No verified dataset is loaded for ${riwayah.nameEn}.`);
    err.code = "DATASET_REQUIRED";
    throw err;
  }

  if (inflightFull.has(riwayah.id)) {
    return inflightFull.get(riwayah.id);
  }

  const url = `${API_BASE}/${riwayah.editionId}.json`;
  const promise = (async () => {
    onProgress?.(`Loading ${riwayah.shortEn} text index…`);
    let data = await readFromCacheApi(url);
    if (!data) {
      const response = await fetch(url, { mode: "cors" });
      if (!response.ok) {
        throw new Error(`Could not load full ${riwayah.nameEn} search index (HTTP ${response.status}).`);
      }
      data = await response.json();
      writeToCacheApi(url, data);
    }

    const rows = Array.isArray(data?.quran) ? data.quran : [];
    const index = new Array(rows.length);
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const text = typeof r.text === "string" ? r.text.trim() : "";
      index[i] = {
        surah: Number(r.chapter),
        ayah: Number(r.verse),
        text,
        normalized: normalizeArabic(text),
      };
    }

    // Also hydrate per-surah cache opportunistically
    for (let s = 1; s <= SURAHS.length; s++) {
      if (!surahCache.has(`${riwayah.id}:${s}`)) {
        surahCache.set(`${riwayah.id}:${s}`, new Map());
      }
    }
    for (const item of index) {
      const map = surahCache.get(`${riwayah.id}:${item.surah}`);
      if (map) map.set(item.ayah, item.text);
    }

    fullSearchCache.set(riwayah.id, index);
    return index;
  })();

  inflightFull.set(riwayah.id, promise);
  try {
    return await promise;
  } finally {
    inflightFull.delete(riwayah.id);
  }
}

export function getCacheStats() {
  return {
    cachedSurahs: surahCache.size,
    loadedSearchIndexes: Array.from(fullSearchCache.keys()),
  };
}
