export interface SurahMeta {
  number: number;
  nameArabic: string;
  nameLatin: string;
  ayatCount: number;
  meaning: string;
}

export interface QuranVerse {
  number: number;
  arabic: string;
  latin: string;
  translation: string;
}

export const FULL_AYAT_KURSI: QuranVerse = {
  number: 255,
  arabic:
    "اَللّٰهُ لَآ اِلٰهَ اِلَّا هُوَۚ اَلْحَيُّ الْقَيُّوْمُ ەۚ لَا تَأْخُذُهٗ سِنَةٌ وَّلَا نَوْمٌۗ لَهٗ مَا فِى السَّمٰوٰتِ وَمَا فِى الْاَرْضِۗ مَنْ ذَا الَّذِيْ يَشْفَعُ عِنْدَهٗٓ اِلَّا بِاِذْنِهٖۗ يَعْلَمُ مَا بَيْنَ اَيْدِيْهِمْ وَمَا خَلْفَهُمْۚ وَلَا يُحِيْطُوْنَ بِشَيْءٍ مِّنْ عِلْمِهٖٓ اِلَّا بِمَا شَاۤءَۚ وَسِعَ كُرْسِيُّهُ السَّمٰوٰتِ وَالْاَرْضَۚ وَلَا يَـُٔوْدُهٗ حِفْظُهُمَاۚ وَهُوَ الْعَلِيُّ الْعَظِيْمُ",
  latin:
    "Allāhu lā ilāha illā huw(a), al-ḥayyul-qayyūm(u), lā ta'khużuhū sinatuw wa lā naum(un), lahū mā fis-samāwāti wa mā fil-arḍ(i), man żal-lażī yasyfa‘u ‘indahū illā bi'iżnih(ī), ya‘lamu mā baina aidīhim wa mā khalfahum, wa lā yuḥīṭūna bisyai'im min ‘ilmihī illā bimā syā'(a), wasi‘a kursiyyuhus-samāwāti wal-arḍ(a), wa lā ya'ūduhū ḥifẓuhumā, wa huwal-‘aliyyul-‘aẓīm(u).",
  translation:
    "Allah, tidak ada tuhan selain Dia, Yang Maha Hidup lagi terus-menerus mengurus (makhluk-Nya). Dia tidak dilanda oleh kantuk dan tidak (pula) oleh tidur. Milik-Nyalah apa yang ada di langit dan apa yang ada di bumi. Tidak ada yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya. Dia mengetahui apa yang ada di hadapan mereka dan apa yang ada di belakang mereka. Mereka tidak mengetahui sesuatu apa pun dari ilmu-Nya, kecuali apa yang Dia kehendaki. Kursi-Nya (ilmu dan kekuasaan-Nya) meliputi langit dan bumi. Dia tidak merasa berat memelihara keduanya. Dialah yang Maha Tinggi lagi Maha Agung.",
};

export const QURAN_SURAHS: SurahMeta[] = [
  { number: 1, nameArabic: "الفاتحة", nameLatin: "Al-Fatihah", ayatCount: 7, meaning: "Pembukaan" },
  { number: 2, nameArabic: "البقرة", nameLatin: "Al-Baqarah", ayatCount: 286, meaning: "Sapi" },
  { number: 3, nameArabic: "اٰل عمران", nameLatin: "Ali 'Imran", ayatCount: 200, meaning: "Keluarga Imran" },
  { number: 4, nameArabic: "النساۤء", nameLatin: "An-Nisa'", ayatCount: 176, meaning: "Wanita" },
  { number: 5, nameArabic: "الماۤئدة", nameLatin: "Al-Ma'idah", ayatCount: 120, meaning: "Hidangan" },
  { number: 6, nameArabic: "الانعام", nameLatin: "Al-An'am", ayatCount: 165, meaning: "Binatang Ternak" },
  { number: 7, nameArabic: "الاعراف", nameLatin: "Al-A'raf", ayatCount: 206, meaning: "Tempat Tertinggi" },
  { number: 8, nameArabic: "الانفال", nameLatin: "Al-Anfal", ayatCount: 75, meaning: "Rampasan Perang" },
  { number: 9, nameArabic: "التوبة", nameLatin: "At-Taubah", ayatCount: 129, meaning: "Pengampunan" },
  { number: 10, nameArabic: "يونس", nameLatin: "Yunus", ayatCount: 109, meaning: "Yunus" },
  { number: 11, nameArabic: "هود", nameLatin: "Hud", ayatCount: 123, meaning: "Hud" },
  { number: 12, nameArabic: "يوسف", nameLatin: "Yusuf", ayatCount: 111, meaning: "Yusuf" },
  { number: 13, nameArabic: "الرّعد", nameLatin: "Ar-Ra'd", ayatCount: 43, meaning: "Guruh" },
  { number: 14, nameArabic: "ابرٰهيم", nameLatin: "Ibrahim", ayatCount: 52, meaning: "Ibrahim" },
  { number: 15, nameArabic: "الحجر", nameLatin: "Al-Hijr", ayatCount: 99, meaning: "Hijr" },
  { number: 16, nameArabic: "النحل", nameLatin: "An-Nahl", ayatCount: 128, meaning: "Lebah" },
  { number: 17, nameArabic: "الاسراۤء", nameLatin: "Al-Isra'", ayatCount: 111, meaning: "Memperjalankan Malam Hari" },
  { number: 18, nameArabic: "الكهف", nameLatin: "Al-Kahf", ayatCount: 110, meaning: "Goa" },
  { number: 19, nameArabic: "مريم", nameLatin: "Maryam", ayatCount: 98, meaning: "Maryam" },
  { number: 20, nameArabic: "طٰهٰ", nameLatin: "Taha", ayatCount: 135, meaning: "Taha" },
  { number: 21, nameArabic: "الانبياۤء", nameLatin: "Al-Anbiya'", ayatCount: 112, meaning: "Para Nabi" },
  { number: 22, nameArabic: "الحج", nameLatin: "Al-Hajj", ayatCount: 78, meaning: "Haji" },
  { number: 23, nameArabic: "المؤمنون", nameLatin: "Al-Mu'minun", ayatCount: 118, meaning: "Orang-Orang Mukmin" },
  { number: 24, nameArabic: "النّور", nameLatin: "An-Nur", ayatCount: 64, meaning: "Cahaya" },
  { number: 25, nameArabic: "الفرقان", nameLatin: "Al-Furqan", ayatCount: 77, meaning: "Pembeda" },
  { number: 26, nameArabic: "الشعراۤء", nameLatin: "Asy-Syu'ara'", ayatCount: 227, meaning: "Para Penyair" },
  { number: 27, nameArabic: "النمل", nameLatin: "An-Naml", ayatCount: 93, meaning: "Semut-semut" },
  { number: 28, nameArabic: "القصص", nameLatin: "Al-Qasas", ayatCount: 88, meaning: "Kisah-Kisah" },
  { number: 29, nameArabic: "العنكبوت", nameLatin: "Al-'Ankabut", ayatCount: 69, meaning: "Laba-Laba" },
  { number: 30, nameArabic: "الرّوم", nameLatin: "Ar-Rum", ayatCount: 60, meaning: "Romawi" },
  { number: 31, nameArabic: "لقمٰن", nameLatin: "Luqman", ayatCount: 34, meaning: "Luqman" },
  { number: 32, nameArabic: "السّجدة", nameLatin: "As-Sajdah", ayatCount: 30, meaning: "Sajdah" },
  { number: 33, nameArabic: "الاحزاب", nameLatin: "Al-Ahzab", ayatCount: 73, meaning: "Golongan Yang Bersekutu" },
  { number: 34, nameArabic: "سبأ", nameLatin: "Saba'", ayatCount: 54, meaning: "Saba'" },
  { number: 35, nameArabic: "فاطر", nameLatin: "Fatir", ayatCount: 45, meaning: "Maha Pencipta" },
  { number: 36, nameArabic: "يٰسۤ", nameLatin: "Yasin", ayatCount: 83, meaning: "Yasin" },
  { number: 37, nameArabic: "الصّٰۤفّٰت", nameLatin: "As-Saffat", ayatCount: 182, meaning: "Barisan-Barisan" },
  { number: 38, nameArabic: "ص", nameLatin: "Sad", ayatCount: 88, meaning: "Sad" },
  { number: 39, nameArabic: "الزمر", nameLatin: "Az-Zumar", ayatCount: 75, meaning: "Rombongan" },
  { number: 40, nameArabic: "غافر", nameLatin: "Ghafir", ayatCount: 85, meaning: "Maha Pengampun" },
  { number: 41, nameArabic: "فصّلت", nameLatin: "Fussilat", ayatCount: 54, meaning: "Yang Dijelaskan" },
  { number: 42, nameArabic: "الشورى", nameLatin: "Asy-Syura", ayatCount: 53, meaning: "Musyawarah" },
  { number: 43, nameArabic: "الزخرف", nameLatin: "Az-Zukhruf", ayatCount: 89, meaning: "Perhiasan" },
  { number: 44, nameArabic: "الدخان", nameLatin: "Ad-Dukhan", ayatCount: 59, meaning: "Kabut" },
  { number: 45, nameArabic: "الجاثية", nameLatin: "Al-Jasiyah", ayatCount: 37, meaning: "Berlutut" },
  { number: 46, nameArabic: "الاحقاف", nameLatin: "Al-Ahqaf", ayatCount: 35, meaning: "Bukit Pasir" },
  { number: 47, nameArabic: "محمّد", nameLatin: "Muhammad", ayatCount: 38, meaning: "Muhammad" },
  { number: 48, nameArabic: "الفتح", nameLatin: "Al-Fath", ayatCount: 29, meaning: "Kemenangan" },
  { number: 49, nameArabic: "الحجرٰت", nameLatin: "Al-Hujurat", ayatCount: 18, meaning: "Kamar-Kamar" },
  { number: 50, nameArabic: "ق", nameLatin: "Qaf", ayatCount: 45, meaning: "Qaf" },
  { number: 51, nameArabic: "الذّٰريٰت", nameLatin: "Az-Zariyat", ayatCount: 60, meaning: "Angin yang Menerbangkan" },
  { number: 52, nameArabic: "الطور", nameLatin: "At-Tur", ayatCount: 49, meaning: "Bukit Tursina" },
  { number: 53, nameArabic: "النجم", nameLatin: "An-Najm", ayatCount: 62, meaning: "Bintang" },
  { number: 54, nameArabic: "القمر", nameLatin: "Al-Qamar", ayatCount: 55, meaning: "Bulan" },
  { number: 55, nameArabic: "الرحمن", nameLatin: "Ar-Rahman", ayatCount: 78, meaning: "Maha Pengasih" },
  { number: 56, nameArabic: "الواقعة", nameLatin: "Al-Waqi'ah", ayatCount: 96, meaning: "Hari Kiamat" },
  { number: 57, nameArabic: "الحديد", nameLatin: "Al-Hadid", ayatCount: 29, meaning: "Besi" },
  { number: 58, nameArabic: "المجادلة", nameLatin: "Al-Mujadilah", ayatCount: 22, meaning: "Gugatan" },
  { number: 59, nameArabic: "الحشر", nameLatin: "Al-Hasyr", ayatCount: 24, meaning: "Pengusiran" },
  { number: 60, nameArabic: "الممتحنة", nameLatin: "Al-Mumtahanah", ayatCount: 13, meaning: "Wanita Yang Diuji" },
  { number: 61, nameArabic: "الصّفّ", nameLatin: "As-Saff", ayatCount: 14, meaning: "Barisan" },
  { number: 62, nameArabic: "الجمعة", nameLatin: "Al-Jumu'ah", ayatCount: 11, meaning: "Jumat" },
  { number: 63, nameArabic: "المنٰفقون", nameLatin: "Al-Munafiqun", ayatCount: 11, meaning: "Orang-Orang Munafik" },
  { number: 64, nameArabic: "التغابن", nameLatin: "At-Tagabun", ayatCount: 18, meaning: "Pengungkapan Kesalahan" },
  { number: 65, nameArabic: "الطلاق", nameLatin: "At-Talaq", ayatCount: 12, meaning: "Talak" },
  { number: 66, nameArabic: "التحريم", nameLatin: "At-Tahrim", ayatCount: 12, meaning: "Pengharaman" },
  { number: 67, nameArabic: "الملك", nameLatin: "Al-Mulk", ayatCount: 30, meaning: "Kerajaan" },
  { number: 68, nameArabic: "القلم", nameLatin: "Al-Qalam", ayatCount: 52, meaning: "Pena" },
  { number: 69, nameArabic: "الحاۤقّة", nameLatin: "Al-Haqqah", ayatCount: 52, meaning: "Hari Kiamat" },
  { number: 70, nameArabic: "المعارج", nameLatin: "Al-Ma'arij", ayatCount: 44, meaning: "Tempat Naik" },
  { number: 71, nameArabic: "نوح", nameLatin: "Nuh", ayatCount: 28, meaning: "Nuh" },
  { number: 72, nameArabic: "الجن", nameLatin: "Al-Jinn", ayatCount: 28, meaning: "Jin" },
  { number: 73, nameArabic: "المزّمّل", nameLatin: "Al-Muzzammil", ayatCount: 20, meaning: "Orang Yang Berselimut" },
  { number: 74, nameArabic: "المدّثّر", nameLatin: "Al-Muddassir", ayatCount: 56, meaning: "Orang Yang Berkemul" },
  { number: 75, nameArabic: "القيٰمة", nameLatin: "Al-Qiyamah", ayatCount: 40, meaning: "Hari Kiamat" },
  { number: 76, nameArabic: "الانسان", nameLatin: "Al-Insan", ayatCount: 31, meaning: "Manusia" },
  { number: 77, nameArabic: "المرسلٰت", nameLatin: "Al-Mursalat", ayatCount: 50, meaning: "Malaikat Yang Diutus" },
  { number: 78, nameArabic: "النبأ", nameLatin: "An-Naba'", ayatCount: 40, meaning: "Berita Besar" },
  { number: 79, nameArabic: "النّٰزعٰت", nameLatin: "An-Nazi'at", ayatCount: 46, meaning: "Malaikat Yang Mencabut" },
  { number: 80, nameArabic: "عبس", nameLatin: "'Abasa", ayatCount: 42, meaning: "Bermuka Masam" },
  { number: 81, nameArabic: "التكوير", nameLatin: "At-Takwir", ayatCount: 29, meaning: "Penggulungan" },
  { number: 82, nameArabic: "الانفطار", nameLatin: "Al-Infitar", ayatCount: 19, meaning: "Terbelah" },
  { number: 83, nameArabic: "المطفّفين", nameLatin: "Al-Mutaffifin", ayatCount: 36, meaning: "Orang-Orang Curang" },
  { number: 84, nameArabic: "الانشقاق", nameLatin: "Al-Insyiqaq", ayatCount: 25, meaning: "Terbelah" },
  { number: 85, nameArabic: "البروج", nameLatin: "Al-Buruj", ayatCount: 22, meaning: "Gugusan Bintang" },
  { number: 86, nameArabic: "الطارق", nameLatin: "At-Tariq", ayatCount: 17, meaning: "Yang Datang Di Malam Hari" },
  { number: 87, nameArabic: "الاعلى", nameLatin: "Al-A'la", ayatCount: 19, meaning: "Maha Tinggi" },
  { number: 88, nameArabic: "الغاشية", nameLatin: "Al-Gasyiyah", ayatCount: 26, meaning: "Hari Kiamat" },
  { number: 89, nameArabic: "الفجر", nameLatin: "Al-Fajr", ayatCount: 30, meaning: "Fajar" },
  { number: 90, nameArabic: "البلد", nameLatin: "Al-Balad", ayatCount: 20, meaning: "Negeri" },
  { number: 91, nameArabic: "الشمس", nameLatin: "Asy-Syams", ayatCount: 15, meaning: "Matahari" },
  { number: 92, nameArabic: "الّيل", nameLatin: "Al-Lail", ayatCount: 21, meaning: "Malam" },
  { number: 93, nameArabic: "الضحى", nameLatin: "Ad-Duha", ayatCount: 11, meaning: "Duha" },
  { number: 94, nameArabic: "الشرح", nameLatin: "Al-Insyirah", ayatCount: 8, meaning: "Lapang" },
  { number: 95, nameArabic: "التين", nameLatin: "At-Tin", ayatCount: 8, meaning: "Buah Tin" },
  { number: 96, nameArabic: "العلق", nameLatin: "Al-'Alaq", ayatCount: 19, meaning: "Segumpal Darah" },
  { number: 97, nameArabic: "القدر", nameLatin: "Al-Qadr", ayatCount: 5, meaning: "Kemuliaan" },
  { number: 98, nameArabic: "البيّنة", nameLatin: "Al-Bayyinah", ayatCount: 8, meaning: "Bukti Nyata" },
  { number: 99, nameArabic: "الزلزلة", nameLatin: "Az-Zalzalah", ayatCount: 8, meaning: "Guncangan" },
  { number: 100, nameArabic: "العٰديٰت", nameLatin: "Al-'Adiyat", ayatCount: 11, meaning: "Kuda Yang Berlari Kencang" },
  { number: 101, nameArabic: "القارعة", nameLatin: "Al-Qari'ah", ayatCount: 11, meaning: "Hari Kiamat" },
  { number: 102, nameArabic: "التكاثر", nameLatin: "At-Takasur", ayatCount: 8, meaning: "Bermegah-Megahan" },
  { number: 103, nameArabic: "العصر", nameLatin: "Al-'Asr", ayatCount: 3, meaning: "Masa" },
  { number: 104, nameArabic: "الهمزة", nameLatin: "Al-Humazah", ayatCount: 9, meaning: "Pengumpat" },
  { number: 105, nameArabic: "الفيل", nameLatin: "Al-Fil", ayatCount: 5, meaning: "Gajah" },
  { number: 106, nameArabic: "قريش", nameLatin: "Quraisy", ayatCount: 4, meaning: "Quraisy" },
  { number: 107, nameArabic: "الماعون", nameLatin: "Al-Ma'un", ayatCount: 7, meaning: "Barang Yang Berguna" },
  { number: 108, nameArabic: "الكوثر", nameLatin: "Al-Kausar", ayatCount: 3, meaning: "Pemberian Yang Banyak" },
  { number: 109, nameArabic: "الكٰفرون", nameLatin: "Al-Kafirun", ayatCount: 6, meaning: "Orang-Orang Kafir" },
  { number: 110, nameArabic: "النصر", nameLatin: "An-Nasr", ayatCount: 3, meaning: "Pertolongan" },
  { number: 111, nameArabic: "اللهب", nameLatin: "Al-Lahab", ayatCount: 5, meaning: "Api Yang Bergejolak" },
  { number: 112, nameArabic: "الاخلاص", nameLatin: "Al-Ikhlas", ayatCount: 4, meaning: "Ikhlas" },
  { number: 113, nameArabic: "الفلق", nameLatin: "Al-Falaq", ayatCount: 5, meaning: "Subuh" },
  { number: 114, nameArabic: "الناس", nameLatin: "An-Nas", ayatCount: 6, meaning: "Manusia" },
];

const memoryCache = new Map<number, QuranVerse[]>();
const SURAH_CACHE_PREFIX = "kaligrafi_quran_surah_v1_";

function toArabicDigits(num: number): string {
  const digits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return String(num)
    .split("")
    .map((d) => digits[Number(d)] || d)
    .join("");
}

export async function fetchSurahVerses(surahNumber: number): Promise<QuranVerse[]> {
  if (memoryCache.has(surahNumber)) {
    return memoryCache.get(surahNumber)!;
  }

  // Check localStorage cache first
  try {
    const cached = localStorage.getItem(`${SURAH_CACHE_PREFIX}${surahNumber}`);
    if (cached) {
      const parsed = JSON.parse(cached) as QuranVerse[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryCache.set(surahNumber, parsed);
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }

  // Primary source: eQuran.id v2 (Arabic Uthmani + Latin + Kemenag Indonesian Translation)
  try {
    const res = await fetch(`https://equran.id/api/v2/surat/${surahNumber}`);
    if (res.ok) {
      const json = (await res.json()) as {
        data?: {
          ayat?: Array<{
            nomorAyat: number;
            teksArab: string;
            teksLatin: string;
            teksIndonesia: string;
          }>;
        };
      };
      if (json.data?.ayat && json.data.ayat.length > 0) {
        const verses: QuranVerse[] = json.data.ayat.map((a) => ({
          number: a.nomorAyat,
          arabic: a.teksArab.trim(),
          latin: a.teksLatin.trim(),
          translation: a.teksIndonesia.trim(),
        }));
        memoryCache.set(surahNumber, verses);
        try {
          localStorage.setItem(
            `${SURAH_CACHE_PREFIX}${surahNumber}`,
            JSON.stringify(verses)
          );
        } catch {
          // ignore quota exceeded for large surahs like Al-Baqarah
        }
        return verses;
      }
    }
  } catch {
    // try fallback
  }

  // Fallback source: AlQuran Cloud multi-edition
  const fallbackRes = await fetch(
    `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,id.indonesian,en.transliteration`
  );
  if (!fallbackRes.ok) {
    throw new Error("Gagal memuat ayat Al-Qur'an. Periksa koneksi internet Anda.");
  }
  const fbJson = (await fallbackRes.json()) as {
    data?: Array<{
      ayahs: Array<{ numberInSurah: number; text: string }>;
    }>;
  };
  if (!fbJson.data || fbJson.data.length < 3) {
    throw new Error("Format data Al-Qur'an tidak valid.");
  }

  const [arEd, idEd, trEd] = fbJson.data;
  const verses: QuranVerse[] = arEd.ayahs.map((a, idx) => ({
    number: a.numberInSurah,
    arabic: a.text.trim(),
    latin: trEd.ayahs[idx]?.text.trim() || "",
    translation: idEd.ayahs[idx]?.text.trim() || "",
  }));
  memoryCache.set(surahNumber, verses);
  return verses;
}

export function formatAyatSelection(
  surah: SurahMeta,
  verses: QuranVerse[],
  fromAyat: number,
  toAyat: number
): { arabic: string; latin: string; translation: string; reference: string } {
  const start = Math.max(1, Math.min(fromAyat, toAyat));
  const end = Math.min(verses.length, Math.max(fromAyat, toAyat));
  const slice = verses.filter((v) => v.number >= start && v.number <= end);

  if (slice.length === 0) {
    return {
      arabic: "",
      latin: "",
      translation: "",
      reference: `QS. ${surah.nameLatin}`,
    };
  }

  if (slice.length === 1) {
    const v = slice[0];
    return {
      arabic: v.arabic,
      latin: v.latin,
      translation: v.translation,
      reference: `QS. ${surah.nameLatin}: ${v.number}`,
    };
  }

  return {
    arabic: slice
      .map((v) => `${v.arabic} ﴿${toArabicDigits(v.number)}﴾`)
      .join(" "),
    latin: slice.map((v) => v.latin).join(" "),
    translation: slice.map((v) => `(${v.number}) ${v.translation}`).join(" "),
    reference: `QS. ${surah.nameLatin}: ${start}–${end}`,
  };
}
