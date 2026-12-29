/**
 * Verified 604-page Madinah Mushaf Master Layout Index
 * Source: AlQuran Cloud Meta API (aligned to King Fahd Glorious Quran Printing Complex
 * Uthmanic Hafs 604-page Madinah Mushaf standard).
 *
 * All four selectable riwayat share this master logical page map (Pages 1–604,
 * 114 Surahs, 30 Juzs, 60 Hizbs / 240 Rub al-Hizb quarters, 15 Sajdah positions).
 */

export const TOTAL_PAGES = 604;
export const TOTAL_SURAHS = 114;
export const TOTAL_JUZS = 30;
export const TOTAL_HIZBS = 60;
export const TOTAL_RUBS = 240;

/**
 * [number, nameAr, nameEn, translationEn, ayahCount, revelationType ("M"=Meccan, "D"=Medinan)]
 */
export const SURAH_TUPLES = [[1,"ٱلْفَاتِحَةِ","Al-Faatiha","The Opening",7,"M"],[2,"البَقَرَةِ","Al-Baqara","The Cow",286,"D"],[3,"آلِ عِمۡرَانَ","Aal-i-Imraan","The Family of Imraan",200,"D"],[4,"النِّسَاءِ","An-Nisaa","The Women",176,"D"],[5,"المَائـِدَةِ","Al-Maaida","The Table",120,"D"],[6,"الأَنۡعَامِ","Al-An'aam","The Cattle",165,"M"],[7,"الأَعۡرَافِ","Al-A'raaf","The Heights",206,"M"],[8,"الأَنفَالِ","Al-Anfaal","The Spoils of War",75,"D"],[9,"التَّوۡبَةِ","At-Tawba","The Repentance",129,"D"],[10,"يُونُسَ","Yunus","Jonas",109,"M"],[11,"هُودٍ","Hud","Hud",123,"M"],[12,"يُوسُفَ","Yusuf","Joseph",111,"M"],[13,"الرَّعۡدِ","Ar-Ra'd","The Thunder",43,"D"],[14,"إِبۡرَاهِيمَ","Ibrahim","Abraham",52,"M"],[15,"الحِجۡرِ","Al-Hijr","The Rock",99,"M"],[16,"النَّحۡلِ","An-Nahl","The Bee",128,"M"],[17,"الإِسۡرَاءِ","Al-Israa","The Night Journey",111,"M"],[18,"الكَهۡفِ","Al-Kahf","The Cave",110,"M"],[19,"مَرۡيَمَ","Maryam","Mary",98,"M"],[20,"طه","Taa-Haa","Taa-Haa",135,"M"],[21,"الأَنبِيَاءِ","Al-Anbiyaa","The Prophets",112,"M"],[22,"الحَجِّ","Al-Hajj","The Pilgrimage",78,"D"],[23,"المُؤۡمِنُونَ","Al-Muminoon","The Believers",118,"M"],[24,"النُّورِ","An-Noor","The Light",64,"D"],[25,"الفُرۡقَانِ","Al-Furqaan","The Criterion",77,"M"],[26,"الشُّعَرَاءِ","Ash-Shu'araa","The Poets",227,"M"],[27,"النَّمۡلِ","An-Naml","The Ant",93,"M"],[28,"القَصَصِ","Al-Qasas","The Stories",88,"M"],[29,"العَنكَبُوتِ","Al-Ankaboot","The Spider",69,"M"],[30,"الرُّومِ","Ar-Room","The Romans",60,"M"],[31,"لُقۡمَانَ","Luqman","Luqman",34,"M"],[32,"السَّجۡدَةِ","As-Sajda","The Prostration",30,"M"],[33,"الأَحۡزَابِ","Al-Ahzaab","The Clans",73,"D"],[34,"سَبَإٍ","Saba","Sheba",54,"M"],[35,"فَاطِرٍ","Faatir","The Originator",45,"M"],[36,"يسٓ","Yaseen","Yaseen",83,"M"],[37,"الصَّافَّاتِ","As-Saaffaat","Those drawn up in Ranks",182,"M"],[38,"صٓ","Saad","The letter Saad",88,"M"],[39,"الزُّمَرِ","Az-Zumar","The Groups",75,"M"],[40,"غَافِرٍ","Ghafir","The Forgiver",85,"M"],[41,"فُصِّلَتۡ","Fussilat","Explained in detail",54,"M"],[42,"الشُّورَىٰ","Ash-Shura","Consultation",53,"M"],[43,"الزُّخۡرُفِ","Az-Zukhruf","Ornaments of gold",89,"M"],[44,"الدُّخَانِ","Ad-Dukhaan","The Smoke",59,"M"],[45,"الجَاثِيَةِ","Al-Jaathiya","Crouching",37,"M"],[46,"الأَحۡقَافِ","Al-Ahqaf","The Dunes",35,"M"],[47,"مُحَمَّدٍ","Muhammad","Muhammad",38,"D"],[48,"الفَتۡحِ","Al-Fath","The Victory",29,"D"],[49,"الحُجُرَاتِ","Al-Hujuraat","The Inner Apartments",18,"D"],[50,"قٓ","Qaaf","The letter Qaaf",45,"M"],[51,"الذَّارِيَاتِ","Adh-Dhaariyat","The Winnowing Winds",60,"M"],[52,"الطُّورِ","At-Tur","The Mount",49,"M"],[53,"النَّجۡمِ","An-Najm","The Star",62,"M"],[54,"القَمَرِ","Al-Qamar","The Moon",55,"M"],[55,"الرَّحۡمَٰن","Ar-Rahmaan","The Beneficent",78,"D"],[56,"الوَاقِعَةِ","Al-Waaqia","The Inevitable",96,"M"],[57,"الحَدِيدِ","Al-Hadid","The Iron",29,"D"],[58,"المُجَادلَةِ","Al-Mujaadila","The Pleading Woman",22,"D"],[59,"الحَشۡرِ","Al-Hashr","The Exile",24,"D"],[60,"المُمۡتَحنَةِ","Al-Mumtahana","She that is to be examined",13,"D"],[61,"الصَّفِّ","As-Saff","The Ranks",14,"D"],[62,"الجُمُعَةِ","Al-Jumu'a","Friday",11,"D"],[63,"المُنَافِقُونَ","Al-Munaafiqoon","The Hypocrites",11,"D"],[64,"التَّغَابُنِ","At-Taghaabun","Mutual Disillusion",18,"D"],[65,"الطَّلَاقِ","At-Talaaq","Divorce",12,"D"],[66,"التَّحۡرِيمِ","At-Tahrim","The Prohibition",12,"D"],[67,"المُلۡكِ","Al-Mulk","The Sovereignty",30,"M"],[68,"القَلَمِ","Al-Qalam","The Pen",52,"M"],[69,"الحَاقَّةِ","Al-Haaqqa","The Reality",52,"M"],[70,"المَعَارِجِ","Al-Ma'aarij","The Ascending Stairways",44,"M"],[71,"نُوحٍ","Nooh","Noah",28,"M"],[72,"الجِنِّ","Al-Jinn","The Jinn",28,"M"],[73,"المُزَّمِّلِ","Al-Muzzammil","The Enshrouded One",20,"M"],[74,"المُدَّثِّرِ","Al-Muddaththir","The Cloaked One",56,"M"],[75,"القِيَامَةِ","Al-Qiyaama","The Resurrection",40,"M"],[76,"الإِنسَانِ","Al-Insaan","Man",31,"D"],[77,"المُرۡسَلَاتِ","Al-Mursalaat","The Emissaries",50,"M"],[78,"النَّبَإِ","An-Naba","The Announcement",40,"M"],[79,"النَّازِعَاتِ","An-Naazi'aat","Those who drag forth",46,"M"],[80,"عَبَسَ","Abasa","He frowned",42,"M"],[81,"التَّكۡوِيرِ","At-Takwir","The Overthrowing",29,"M"],[82,"الانفِطَارِ","Al-Infitaar","The Cleaving",19,"M"],[83,"المُطَفِّفِينَ","Al-Mutaffifin","Defrauding",36,"M"],[84,"الانشِقَاقِ","Al-Inshiqaaq","The Splitting Open",25,"M"],[85,"البُرُوجِ","Al-Burooj","The Constellations",22,"M"],[86,"الطَّارِقِ","At-Taariq","The Morning Star",17,"M"],[87,"الأَعۡلَىٰ","Al-A'laa","The Most High",19,"M"],[88,"الغَاشِيَةِ","Al-Ghaashiya","The Overwhelming",26,"M"],[89,"الفَجۡرِ","Al-Fajr","The Dawn",30,"M"],[90,"البَلَدِ","Al-Balad","The City",20,"M"],[91,"الشَّمۡسِ","Ash-Shams","The Sun",15,"M"],[92,"اللَّيۡلِ","Al-Lail","The Night",21,"M"],[93,"الضُّحَىٰ","Ad-Dhuhaa","The Morning Hours",11,"M"],[94,"الشَّرۡحِ","Ash-Sharh","The Consolation",8,"M"],[95,"التِّينِ","At-Tin","The Fig",8,"M"],[96,"العَلَقِ","Al-Alaq","The Clot",19,"M"],[97,"القَدۡرِ","Al-Qadr","The Power, Fate",5,"M"],[98,"البَيِّنَةِ","Al-Bayyina","The Evidence",8,"D"],[99,"الزَّلۡزَلَةِ","Az-Zalzala","The Earthquake",8,"D"],[100,"العَادِيَاتِ","Al-Aadiyaat","The Chargers",11,"M"],[101,"القَارِعَةِ","Al-Qaari'a","The Calamity",11,"M"],[102,"التَّكَاثُرِ","At-Takaathur","Competition",8,"M"],[103,"العَصۡرِ","Al-Asr","The Declining Day, Epoch",3,"M"],[104,"الهُمَزَةِ","Al-Humaza","The Traducer",9,"M"],[105,"الفِيلِ","Al-Fil","The Elephant",5,"M"],[106,"قُرَيۡشٍ","Quraish","Quraysh",4,"M"],[107,"المَاعُونِ","Al-Maa'un","Almsgiving",7,"M"],[108,"الكَوۡثَرِ","Al-Kawthar","Abundance",3,"M"],[109,"الكَافِرُونَ","Al-Kaafiroon","The Disbelievers",6,"M"],[110,"النَّصۡرِ","An-Nasr","Divine Support",3,"D"],[111,"المَسَدِ","Al-Masad","The Palm Fibre",5,"M"],[112,"الإِخۡلَاصِ","Al-Ikhlaas","Sincerity",4,"M"],[113,"الفَلَقِ","Al-Falaq","The Dawn",5,"M"],[114,"النَّاسِ","An-Naas","Mankind",6,"M"]];

/**
 * Starting [surah, ayah] for each Madinah Mushaf page (index 0 = page 1, index 603 = page 604).
 */
export const PAGE_STARTS = [[1,1],[2,1],[2,6],[2,17],[2,25],[2,30],[2,38],[2,49],[2,58],[2,62],[2,70],[2,77],[2,84],[2,89],[2,94],[2,102],[2,106],[2,113],[2,120],[2,127],[2,135],[2,142],[2,146],[2,154],[2,164],[2,170],[2,177],[2,182],[2,187],[2,191],[2,197],[2,203],[2,211],[2,216],[2,220],[2,225],[2,231],[2,234],[2,238],[2,246],[2,249],[2,253],[2,257],[2,260],[2,265],[2,270],[2,275],[2,282],[2,283],[3,1],[3,10],[3,16],[3,23],[3,30],[3,38],[3,46],[3,53],[3,62],[3,71],[3,78],[3,84],[3,92],[3,101],[3,109],[3,116],[3,122],[3,133],[3,141],[3,149],[3,154],[3,158],[3,166],[3,174],[3,181],[3,187],[3,195],[4,1],[4,7],[4,12],[4,15],[4,20],[4,24],[4,27],[4,34],[4,38],[4,45],[4,52],[4,60],[4,66],[4,75],[4,80],[4,87],[4,92],[4,95],[4,102],[4,106],[4,114],[4,122],[4,128],[4,135],[4,141],[4,148],[4,155],[4,163],[4,171],[4,176],[5,3],[5,6],[5,10],[5,14],[5,18],[5,24],[5,32],[5,37],[5,42],[5,46],[5,51],[5,58],[5,65],[5,71],[5,77],[5,83],[5,90],[5,96],[5,104],[5,109],[5,114],[6,1],[6,9],[6,19],[6,28],[6,36],[6,45],[6,53],[6,60],[6,69],[6,74],[6,82],[6,91],[6,95],[6,102],[6,111],[6,119],[6,125],[6,132],[6,138],[6,143],[6,147],[6,152],[6,158],[7,1],[7,12],[7,23],[7,31],[7,38],[7,44],[7,52],[7,58],[7,68],[7,74],[7,82],[7,88],[7,96],[7,105],[7,121],[7,131],[7,138],[7,144],[7,150],[7,156],[7,160],[7,164],[7,171],[7,179],[7,188],[7,196],[8,1],[8,9],[8,17],[8,26],[8,34],[8,41],[8,46],[8,53],[8,62],[8,70],[9,1],[9,7],[9,14],[9,21],[9,27],[9,32],[9,37],[9,41],[9,48],[9,55],[9,62],[9,69],[9,73],[9,80],[9,87],[9,94],[9,100],[9,107],[9,112],[9,118],[9,123],[10,1],[10,7],[10,15],[10,21],[10,26],[10,34],[10,43],[10,54],[10,62],[10,71],[10,79],[10,89],[10,98],[10,107],[11,6],[11,13],[11,20],[11,29],[11,38],[11,46],[11,54],[11,63],[11,72],[11,82],[11,89],[11,98],[11,109],[11,118],[12,5],[12,15],[12,23],[12,31],[12,38],[12,44],[12,53],[12,64],[12,70],[12,79],[12,87],[12,96],[12,104],[13,1],[13,6],[13,14],[13,19],[13,29],[13,35],[13,43],[14,6],[14,11],[14,19],[14,25],[14,34],[14,43],[15,1],[15,16],[15,32],[15,52],[15,71],[15,91],[16,7],[16,15],[16,27],[16,35],[16,43],[16,55],[16,65],[16,73],[16,80],[16,88],[16,94],[16,103],[16,111],[16,119],[17,1],[17,8],[17,18],[17,28],[17,39],[17,50],[17,59],[17,67],[17,76],[17,87],[17,97],[17,105],[18,5],[18,16],[18,21],[18,28],[18,35],[18,46],[18,54],[18,62],[18,75],[18,84],[18,98],[19,1],[19,12],[19,26],[19,39],[19,52],[19,65],[19,77],[19,96],[20,13],[20,38],[20,52],[20,65],[20,77],[20,88],[20,99],[20,114],[20,126],[21,1],[21,11],[21,25],[21,36],[21,45],[21,58],[21,73],[21,82],[21,91],[21,102],[22,1],[22,6],[22,16],[22,24],[22,31],[22,39],[22,47],[22,56],[22,65],[22,73],[23,1],[23,18],[23,28],[23,43],[23,60],[23,75],[23,90],[23,105],[24,1],[24,11],[24,21],[24,28],[24,32],[24,37],[24,44],[24,54],[24,59],[24,62],[25,3],[25,12],[25,21],[25,33],[25,44],[25,56],[25,68],[26,1],[26,20],[26,40],[26,61],[26,84],[26,112],[26,137],[26,160],[26,184],[26,207],[27,1],[27,14],[27,23],[27,36],[27,45],[27,56],[27,64],[27,77],[27,89],[28,6],[28,14],[28,22],[28,29],[28,36],[28,44],[28,51],[28,60],[28,71],[28,78],[28,85],[29,7],[29,15],[29,24],[29,31],[29,39],[29,46],[29,53],[29,64],[30,6],[30,16],[30,25],[30,33],[30,42],[30,51],[31,1],[31,12],[31,20],[31,29],[32,1],[32,12],[32,21],[33,1],[33,7],[33,16],[33,23],[33,31],[33,36],[33,44],[33,51],[33,55],[33,63],[34,1],[34,8],[34,15],[34,23],[34,32],[34,40],[34,49],[35,4],[35,12],[35,19],[35,31],[35,39],[35,45],[36,13],[36,28],[36,41],[36,55],[36,71],[37,1],[37,25],[37,52],[37,77],[37,103],[37,127],[37,154],[38,1],[38,17],[38,27],[38,43],[38,62],[38,84],[39,6],[39,11],[39,22],[39,32],[39,41],[39,48],[39,57],[39,68],[39,75],[40,8],[40,17],[40,26],[40,34],[40,41],[40,50],[40,59],[40,67],[40,78],[41,1],[41,12],[41,21],[41,30],[41,39],[41,47],[42,1],[42,11],[42,16],[42,23],[42,32],[42,45],[42,52],[43,11],[43,23],[43,34],[43,48],[43,61],[43,74],[44,1],[44,19],[44,40],[45,1],[45,14],[45,23],[45,33],[46,6],[46,15],[46,21],[46,29],[47,1],[47,12],[47,20],[47,30],[48,1],[48,10],[48,16],[48,24],[48,29],[49,5],[49,12],[50,1],[50,16],[50,36],[51,7],[51,31],[51,52],[52,15],[52,32],[53,1],[53,27],[53,45],[54,7],[54,28],[54,50],[55,17],[55,41],[55,68],[56,17],[56,51],[56,77],[57,4],[57,12],[57,19],[57,25],[58,1],[58,7],[58,12],[58,22],[59,4],[59,10],[59,17],[60,1],[60,6],[60,12],[61,6],[62,1],[62,9],[63,5],[64,1],[64,10],[65,1],[65,6],[66,1],[66,8],[67,1],[67,13],[67,27],[68,16],[68,43],[69,9],[69,35],[70,11],[70,40],[71,11],[72,1],[72,14],[73,1],[73,20],[74,18],[74,48],[75,20],[76,6],[76,26],[77,20],[78,1],[78,31],[79,16],[80,1],[81,1],[82,1],[83,7],[83,35],[85,1],[86,1],[87,16],[89,1],[89,24],[91,1],[92,15],[95,1],[97,1],[98,8],[100,10],[103,1],[106,1],[109,1],[112,1]];

/**
 * Starting [surah, ayah] for each Juz (index 0 = Juz 1, index 29 = Juz 30).
 */
export const JUZ_STARTS = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];

/**
 * Starting [surah, ayah] for each Rub al-Hizb quarter (index 0 = 1/4 Hizb 1, index 239 = 240th quarter).
 */
export const HIZB_QUARTER_STARTS = [[1,1],[2,26],[2,44],[2,60],[2,75],[2,92],[2,106],[2,124],[2,142],[2,158],[2,177],[2,189],[2,203],[2,219],[2,233],[2,243],[2,253],[2,263],[2,272],[2,283],[3,15],[3,33],[3,52],[3,75],[3,93],[3,113],[3,133],[3,153],[3,171],[3,186],[4,1],[4,12],[4,24],[4,36],[4,58],[4,74],[4,88],[4,100],[4,114],[4,135],[4,148],[4,163],[5,1],[5,12],[5,27],[5,41],[5,51],[5,67],[5,82],[5,97],[5,109],[6,13],[6,36],[6,59],[6,74],[6,95],[6,111],[6,127],[6,141],[6,151],[7,1],[7,31],[7,47],[7,65],[7,88],[7,117],[7,142],[7,156],[7,171],[7,189],[8,1],[8,22],[8,41],[8,61],[9,1],[9,19],[9,34],[9,46],[9,60],[9,75],[9,93],[9,111],[9,122],[10,11],[10,26],[10,53],[10,71],[10,90],[11,6],[11,24],[11,41],[11,61],[11,84],[11,108],[12,7],[12,30],[12,53],[12,77],[12,101],[13,5],[13,19],[13,35],[14,10],[14,28],[15,1],[15,50],[16,1],[16,30],[16,51],[16,75],[16,90],[16,111],[17,1],[17,23],[17,50],[17,70],[17,99],[18,17],[18,32],[18,51],[18,75],[18,99],[19,22],[19,59],[20,1],[20,55],[20,83],[20,111],[21,1],[21,29],[21,51],[21,83],[22,1],[22,19],[22,38],[22,60],[23,1],[23,36],[23,75],[24,1],[24,21],[24,35],[24,53],[25,1],[25,21],[25,53],[26,1],[26,52],[26,111],[26,181],[27,1],[27,27],[27,56],[27,82],[28,12],[28,29],[28,51],[28,76],[29,1],[29,26],[29,46],[30,1],[30,31],[30,54],[31,22],[32,11],[33,1],[33,18],[33,31],[33,51],[33,60],[34,10],[34,24],[34,46],[35,15],[35,41],[36,28],[36,60],[37,22],[37,83],[37,145],[38,21],[38,52],[39,8],[39,32],[39,53],[40,1],[40,21],[40,41],[40,66],[41,9],[41,25],[41,47],[42,13],[42,27],[42,51],[43,24],[43,57],[44,17],[45,12],[46,1],[46,21],[47,10],[47,33],[48,18],[49,1],[49,14],[50,27],[51,31],[52,24],[53,26],[54,9],[55,1],[56,1],[56,75],[57,16],[58,1],[58,14],[59,11],[60,7],[62,1],[63,4],[65,1],[66,1],[67,1],[68,1],[69,1],[70,19],[72,1],[73,20],[75,1],[76,19],[78,1],[80,1],[82,1],[84,1],[87,1],[90,1],[94,1],[100,9]];

/**
 * Sajdah positions: [surah, ayah, "O"=obligatory | "R"=recommended]
 */
export const SAJDA_POSITIONS = [[7,206,"R"],[13,15,"R"],[16,50,"R"],[17,109,"R"],[19,58,"R"],[22,18,"R"],[22,77,"R"],[25,60,"R"],[27,26,"R"],[32,15,"O"],[38,24,"R"],[41,38,"O"],[53,62,"O"],[84,21,"R"],[96,19,"O"]];

export const SURAHS = SURAH_TUPLES.map(([number, nameAr, nameEn, translation, ayahCount, rev]) => ({
  number,
  nameAr,
  nameEn,
  translation,
  ayahCount,
  revelationType: rev === "M" ? "Meccan" : "Medinan",
  revelationAr: rev === "M" ? "مكية" : "مدنية",
  startPage: getPageForAyah(number, 1),
  endPage: getPageForAyah(number, ayahCount),
  startJuz: getJuzForAyah(number, 1),
}));

/** Compare two [surah, ayah] pairs. Returns <0 if a<b, 0 if equal, >0 if a>b. */
export function compareRef(s1, a1, s2, a2) {
  if (s1 !== s2) return s1 - s2;
  return a1 - a2;
}

/** Binary search for the largest index i where list[i] <= [surah, ayah]. */
function findBoundaryIndex(list, surah, ayah) {
  let lo = 0;
  let hi = list.length - 1;
  let ans = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const cmp = compareRef(list[mid][0], list[mid][1], surah, ayah);
    if (cmp <= 0) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
}

export function isValidPage(page) {
  const n = Number(page);
  return Number.isInteger(n) && n >= 1 && n <= TOTAL_PAGES;
}

export function clampPage(page) {
  const n = Math.round(Number(page) || 1);
  return Math.min(TOTAL_PAGES, Math.max(1, n));
}

export function getSurahMeta(surahNumber) {
  const n = Number(surahNumber);
  if (!Number.isInteger(n) || n < 1 || n > TOTAL_SURAHS) return null;
  return SURAHS[n - 1];
}

export function isValidAyah(surah, ayah) {
  const s = getSurahMeta(surah);
  if (!s) return false;
  const a = Number(ayah);
  return Number.isInteger(a) && a >= 1 && a <= s.ayahCount;
}

export function getPageForAyah(surah, ayah) {
  return findBoundaryIndex(PAGE_STARTS, Number(surah), Number(ayah)) + 1;
}

export function getJuzForAyah(surah, ayah) {
  return findBoundaryIndex(JUZ_STARTS, Number(surah), Number(ayah)) + 1;
}

export function getRubForAyah(surah, ayah) {
  return findBoundaryIndex(HIZB_QUARTER_STARTS, Number(surah), Number(ayah)) + 1;
}

export function getHizbInfo(rubIndex1Based) {
  const rub = Math.min(TOTAL_RUBS, Math.max(1, Number(rubIndex1Based) || 1));
  const hizb = Math.ceil(rub / 4);
  const quarterInHizb = ((rub - 1) % 4); // 0 = start, 1 = 1/4, 2 = 1/2, 3 = 3/4
  const labelsAr = ["الحزب", "ربع الحزب", "نصف الحزب", "ثلاثة أرباع الحزب"];
  const labelsEn = ["Start of Hizb", "1/4 Hizb", "1/2 Hizb", "3/4 Hizb"];
  return {
    rub,
    hizb,
    quarterInHizb,
    labelAr: `${labelsAr[quarterInHizb]} ${toArabicDigits(hizb)}`,
    labelEn: `Hizb ${hizb} (${labelsEn[quarterInHizb]})`,
    shortAr: quarterInHizb === 0 ? `الحزب ${toArabicDigits(hizb)}` : labelsAr[quarterInHizb],
  };
}

/** Previous ayah reference before [surah, ayah], or null at 1:1. */
export function getPrevRef(surah, ayah) {
  if (ayah > 1) return [surah, ayah - 1];
  if (surah > 1) {
    const prevCount = SURAH_TUPLES[surah - 2][4];
    return [surah - 1, prevCount];
  }
  return null;
}

/**
 * Exact inclusive ayah span for a given Madinah Mushaf page (1–604).
 * Returns { page, start: { surah, ayah }, end: { surah, ayah }, segments: [{ surah, fromAyah, toAyah, startsWithSurahHeader }] }
 */
export function getPageLayout(pageNumber) {
  const page = clampPage(pageNumber);
  const [startSurah, startAyah] = PAGE_STARTS[page - 1];
  let endSurah;
  let endAyah;
  if (page < TOTAL_PAGES) {
    const [nextSurah, nextAyah] = PAGE_STARTS[page];
    [endSurah, endAyah] = getPrevRef(nextSurah, nextAyah);
  } else {
    endSurah = TOTAL_SURAHS;
    endAyah = SURAH_TUPLES[TOTAL_SURAHS - 1][4];
  }

  const segments = [];
  for (let s = startSurah; s <= endSurah; s++) {
    const ayahCount = SURAH_TUPLES[s - 1][4];
    const fromAyah = s === startSurah ? startAyah : 1;
    const toAyah = s === endSurah ? endAyah : ayahCount;
    segments.push({
      surah: s,
      fromAyah,
      toAyah,
      startsWithSurahHeader: fromAyah === 1,
      showBismillah: fromAyah === 1 && s !== 1 && s !== 9,
      meta: SURAHS[s - 1],
    });
  }

  const juz = getJuzForAyah(startSurah, startAyah);
  const endJuz = getJuzForAyah(endSurah, endAyah);
  const startRub = getRubForAyah(startSurah, startAyah);
  const endRub = getRubForAyah(endSurah, endAyah);

  // Check if any Rub al-Hizb starts on this page
  const hizbMarkers = [];
  for (let r = startRub; r <= endRub; r++) {
    const [rs, ra] = HIZB_QUARTER_STARTS[r - 1];
    if (compareRef(rs, ra, startSurah, startAyah) >= 0 && compareRef(rs, ra, endSurah, endAyah) <= 0) {
      hizbMarkers.push({
        surah: rs,
        ayah: ra,
        ...getHizbInfo(r),
      });
    }
  }

  const sajdas = SAJDA_POSITIONS
    .filter(([ss, sa]) => compareRef(ss, sa, startSurah, startAyah) >= 0 && compareRef(ss, sa, endSurah, endAyah) <= 0)
    .map(([surah, ayah, type]) => ({ surah, ayah, obligatory: type === "O" }));

  return {
    page,
    start: { surah: startSurah, ayah: startAyah },
    end: { surah: endSurah, ayah: endAyah },
    segments,
    juz,
    endJuz,
    hizbInfo: getHizbInfo(startRub),
    hizbMarkers,
    sajdas,
    primarySurah: SURAHS[startSurah - 1],
    isSpecialOpeningPage: page === 1 || page === 2,
  };
}

export function getStartPageForJuz(juz) {
  const j = Math.min(TOTAL_JUZS, Math.max(1, Number(juz) || 1));
  const [s, a] = JUZ_STARTS[j - 1];
  return getPageForAyah(s, a);
}

export function getStartPageForHizb(hizb) {
  const h = Math.min(TOTAL_HIZBS, Math.max(1, Number(hizb) || 1));
  const rub = (h - 1) * 4 + 1;
  const [s, a] = HIZB_QUARTER_STARTS[rub - 1];
  return getPageForAyah(s, a);
}

export function getStartPageForRub(rub) {
  const r = Math.min(TOTAL_RUBS, Math.max(1, Number(rub) || 1));
  const [s, a] = HIZB_QUARTER_STARTS[r - 1];
  return getPageForAyah(s, a);
}

export function getJuzList() {
  return JUZ_STARTS.map(([surah, ayah], idx) => ({
    juz: idx + 1,
    surah,
    ayah,
    surahMeta: SURAHS[surah - 1],
    page: getPageForAyah(surah, ayah),
    hizbStart: idx * 2 + 1,
    hizbEnd: idx * 2 + 2,
  }));
}

export function getHizbList() {
  const list = [];
  for (let h = 1; h <= TOTAL_HIZBS; h++) {
    const startRubIdx = (h - 1) * 4;
    const [surah, ayah] = HIZB_QUARTER_STARTS[startRubIdx];
    const quarters = [];
    for (let q = 0; q < 4; q++) {
      const rub = startRubIdx + q + 1;
      const [qs, qa] = HIZB_QUARTER_STARTS[rub - 1];
      quarters.push({
        rub,
        quarterInHizb: q,
        surah: qs,
        ayah: qa,
        surahMeta: SURAHS[qs - 1],
        page: getPageForAyah(qs, qa),
        ...getHizbInfo(rub),
      });
    }
    list.push({
      hizb: h,
      juz: Math.ceil(h / 2),
      surah,
      ayah,
      surahMeta: SURAHS[surah - 1],
      page: getPageForAyah(surah, ayah),
      quarters,
    });
  }
  return list;
}

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export function toArabicDigits(num) {
  return String(num).replace(/\d/g, d => ARABIC_DIGITS[Number(d)]);
}

/**
 * Strip Arabic diacritics, tatweel, and Quranic annotation marks for diacritic-insensitive search.
 */
export function normalizeArabic(text) {
  if (!text) return "";
  return String(text)
    // Remove Arabic combining diacritics, Quranic annotation marks, Arabic Extended-A combining marks
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\u200E\u200F\u06DD]/g, "")
    // Normalize alif variants (including alif wasla ٱ)
    .replace(/[\u0622\u0623\u0625\u0671\u0672\u0673\u0675]/g, "ا")
    // Normalize yaa / alef maksura / Maghribi dotless yaa (ے / ې / ى)
    .replace(/[\u0649\u06CC\u06D2\u06CE\u06D0\u064A]/g, "ي")
    // Normalize taa marbuta / haa only weakly? Keep taa marbuta readable by mapping ة -> ه for flexible matching
    .replace(/ة/g, "ه")
    // Normalize waw/ya with hamza
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}
