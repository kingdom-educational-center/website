/*
 * Kingdom Education — saytdagi barcha oʻzgaruvchan biznes maʼlumotlar.
 * Boʻsh qoldirilgan (yoki oʻchirilgan) kontakt saytda koʻrsatilmaydi.
 *
 * `_sources` izohlari: manba, turi, tekshirilgan sana, holat
 * (VERIFIED / COMPANY_REPORTED / HISTORICAL / CONFLICTING / UNVERIFIED).
 * Toʻliq roʻyxat: docs/SOURCE_REGISTRY.md va docs/CONTENT_AUDIT.md.
 */
window.KINGDOM_CONFIG = {
  // Saytning ochiq manzili (canonical, hreflang). index.html va sitemap.xml bilan bir xil boʻlsin.
  SITE_URL: "https://kingdom-educational-center.github.io/website/",

  // Arizalar yuboriladigan server manzili (POST JSON). null boʻlsa, foydalanuvchiga
  // Telegram / telefon orqali bogʻlanish taklif qilinadi.
  // DIQQAT: bu yerga hech qachon bot token yozmang — fayl hammaga ochiq.
  LEAD_ENDPOINT: null,

  /* _sources: company
   * - brand "Kingdom Education": instagram.com/kingdom_edu (official profile), 2026-12-28 — VERIFIED
   * - since 2016: LinkedIn linkedin.com/company/kingdomuz (likely official) + repet.uz (directory), 2026-12-28 — COMPANY_REPORTED
   *   (careercentre.uz shows 2019-09-20 as a registration date — CONFLICTING, not published)
   * - graduates "4000+": official site archive, kingdomedu.uz snapshot 2026-02-17 — COMPANY_REPORTED
   *   (kursy.uz says 1000+ students — CONFLICTING)
   * - legal entity name: one directory listing only — UNVERIFIED, see docs/UNVERIFIED_INFORMATION.md
   */
  company: {
    brand: "Kingdom Education",
    since: 2016,
    graduates: "4000+",
  },

  /* _sources: contacts
   * - +998 78 113 70 09: Yandex Maps 49343981327 (map listing), my-kid.uz, careercentre.uz, 2026-12-28 — VERIFIED
   * - +998 93 500 22 00: instagram.com/kingdom_edu bio, kursy.uz, repet.uz, 2026-12-28 — VERIFIED
   * - +998 94 928 99 99 (corporate): instagram.com/kingdom_edu post dated 2026-12-17 — VERIFIED
   * - email: none confirmed — left empty
   */
  contacts: {
    phone: "+998 78 113 70 09",
    phone2: "+998 93 500 22 00",
    email: "",
  },

  // Korporativ til kurslari boʻyicha aloqa raqami.
  corporate: { phone: "+998 94 928 99 99" },

  /* _sources: social
   * - t.me/kingdomedu, instagram.com/kingdom_edu: linked from the official Instagram bio, 2026-12-28 — VERIFIED
   * - t.me/kingdomedu_supportbot: official channel (Telegram), uztelegram directory, 2026-12-28 — COMPANY_REPORTED
   */
  social: {
    telegram: "https://t.me/kingdomedu",               // kanal
    telegramBot: "https://t.me/kingdomedu_supportbot", // arizalar va savollar
    instagram: "https://instagram.com/kingdom_edu",
  },

  /* _sources: branches (owner confirmed 3 branches, 2026-12-28)
   * - Furqat 11A: Yandex Maps 49343981327 (address, 2nd floor, geo, phone), official site archive 2026-02-17,
   *   LinkedIn — VERIFIED. Hours 09:00–21:00: orginfo / Yandex; other directories give 07–21 / 08–21 — CONFLICTING
   * - Furqat 15A (Kingdom Kids): official site archive 2026-02-17, repet.uz; geo from orginfo
   *   (listed there as "Furqat 15") — COMPANY_REPORTED. Some directories use M. Gʻafurov 15A — CONFLICTING
   * - Qamarniso 12D (Medgorodok): owner answer + official site archive + LinkedIn — VERIFIED; geo: Yandex Maps
   *   114027726145. Other directories give 12 or 45 — CONFLICTING. Hours: UNVERIFIED (not published).
   *   No branch phone confirmed: the centre's numbers are shown, labelled as such.
   * Changing a branch: also update JSON-LD in index.html.
   */
  branches: [
    {
      name: { uz: "Kingdom Education — Xalqlar doʻstligi", ru: "Kingdom Education — Халклар дустлиги", en: "Kingdom Education — Xalqlar Doʻstligi" },
      address: {
        uz: "Toshkent, Chilonzor tumani, Furqat koʻchasi, 11A-uy, 2-qavat",
        ru: "г. Ташкент, Чиланзарский р-н, ул.\u00a0Фуркат, 11А, 2-й этаж",
        en: "11A Furqat street, 2nd floor, Chilanzar district, Tashkent",
      },
      landmark: { uz: "Moʻljal: “Xalqlar doʻstligi” metrosi va saroyi", ru: "Ориентир: метро и дворец «Халклар дустлиги»", en: "Landmark: Xalqlar Doʻstligi metro station and palace" },
      hours: { uz: "Du–Sha 09:00–21:00", ru: "Пн–Сб 09:00–21:00", en: "Mon–Sat 09:00–21:00" },
      phone: "+998 78 113 70 09",
      academy: true,       // Kingdom Academy (IT va robototexnika) shu binoda — owner, 2026-12-29
      geo: { lat: 41.308232, lng: 69.244765 },
      mapUrl: "https://yandex.uz/maps/?pt=69.244765,41.308232&z=17&l=map",
    },
    {
      name: { uz: "Kingdom Kids", ru: "Kingdom Kids", en: "Kingdom Kids" },
      address: {
        uz: "Toshkent, Chilonzor tumani, Furqat koʻchasi, 15A",
        ru: "г. Ташкент, Чиланзарский р-н, ул.\u00a0Фуркат, 15А",
        en: "15A Furqat street, Chilanzar district, Tashkent",
      },
      landmark: { uz: "Moʻljal: “Xalqlar doʻstligi” metrosi", ru: "Ориентир: метро «Халклар дустлиги»", en: "Landmark: Xalqlar Doʻstligi metro station" },
      hours: { uz: "Du–Sha 09:00–21:00", ru: "Пн–Сб 09:00–21:00", en: "Mon–Sat 09:00–21:00" },
      phone: "+998 93 500 22 00",
      geo: { lat: 41.30918, lng: 69.24363 },
      mapUrl: "https://yandex.uz/maps/?pt=69.24363,41.30918&z=17&l=map",
    },
    {
      name: { uz: "Kingdom Medgorodok", ru: "Kingdom Medgorodok", en: "Kingdom Medgorodok" },
      address: {
        uz: "Toshkent, Olmazor tumani, Qamarniso koʻchasi, 12D",
        ru: "г. Ташкент, Алмазарский р-н, ул.\u00a0Камарнисо, 12Д",
        en: "12D Qamarniso street, Olmazor district, Tashkent",
      },
      landmark: { uz: "Moʻljal: Medgorodok", ru: "Ориентир: Медгородок", en: "Landmark: Medgorodok" },
      hours: null,         // tasdiqlanmagan — saytda "telefon orqali aniqlang" chiqadi
      centerPhones: true,  // filialning oʻz raqami yoʻq: markaz raqamlari koʻrsatiladi
      geo: { lat: 41.364387, lng: 69.183312 },
      mapUrl: "https://yandex.uz/maps/?pt=69.183312,41.364387&z=17&l=map",
    },
  ],

  /* _sources: courseCategories, courses
   * - instagram.com/kingdom_edu (5 languages, SAT, IELTS), kursy.uz, official site archive, 2026-12-28 — COMPANY_REPORTED
   * - SAT active: owner answer 2026-12-28 — VERIFIED. Prices: owner decision — never published.
   * - Korean, Arabic, biology, chemistry, history: HISTORICAL — not listed
   */
  // Kurs kategoriyalari (nomlari i18n.js ichida).
  courseCategories: ["languages", "exams", "exact", "kids", "it"],

  // Kurs nomi va tavsifi i18n.js ichida (id boʻyicha).
  // language — oʻqitiladigan til (statistikadagi "tillar" soni shundan hisoblanadi).
  courses: [
    { id: "general-english",  category: "languages", mono: "EN", language: "en" },
    { id: "russian",          category: "languages", mono: "РУ", language: "ru" },
    { id: "chinese",          category: "languages", mono: "中", language: "zh" },
    { id: "german",           category: "languages", mono: "DE", language: "de" },
    { id: "turkish",          category: "languages", mono: "TR", language: "tr" },
    { id: "ielts",            category: "exams",     mono: "IELTS", language: "en" },
    { id: "sat",              category: "exams",     mono: "SAT" },
    { id: "cefr-national",    category: "exams",     mono: "CEFR" },
    { id: "math",             category: "exact",     mono: "∑" },
    { id: "english-kids",     category: "kids",      mono: "ABC" },
    { id: "math-kids",        category: "kids",      mono: "123" },
    { id: "pochemuchka",      category: "kids",      mono: "?" },
    { id: "prodlyonka",       category: "kids",      mono: "A+" },
    { id: "chess",            category: "kids",      mono: "♞\uFE0E" },
    { id: "robotics",         category: "it",        mono: "IT" },   // Kingdom Academy
  ],

  /* _sources: academy
   * - Kingdom Academy = Kingdom Education's IT and robotics direction; lessons in the Furqat 11A building
   *   (Xalqlar doʻstligi); robotics course opened: owner brief + answer, 2026-12-29 — COMPANY_REPORTED
   * - age, duration, schedule, kit: not confirmed yet — null (site shows "telefon orqali aniqlang")
   * - other IT courses (programming, AI, electronics): NOT confirmed — do not add with status "active"
   */
  academy: {
    branch: 0, // branches[] index
    // Kengayadigan katalog: faqat status "active" boʻlganlari saytda chiqadi.
    // Yangi kurs: { id, status: "active", age, duration, schedule } + i18n.js courseItems.<id>.
    courses: [
      { id: "robotics", status: "active", age: null, duration: null, schedule: null },
    ],
    // Oʻquvchilar loyihalari (faqat haqiqiy, ota-ona roziligi bilan). Boʻsh boʻlsa, boʻlim koʻrinmaydi.
    // { title: {uz,ru,en}, text: {uz,ru,en}, image: "assets/img/academy/x.webp", width, height }
    projects: [],
  },

  // Yangiliklar. Boʻsh boʻlsa, sahifada "tayyorlanmoqda" yozuvi chiqadi (sahifa menyuda yoʻq).
  // { date: "2027-01-15", title: {uz,ru,en}, text: {uz,ru,en}, image?, width?, height? }
  news: [],

  /* _sources: faq
   * - answers only restate facts from company / contacts / branches / courses above and the form flow
   *   (free trial: kursy.uz and the current site, 2026-12-28 — COMPANY_REPORTED)
   */
  // Savol-javob tartibi; matnlar i18n.js ichida (faq.items.<id>).
  faq: {
    home: ["trial", "payment", "ages", "branches"],
    admissions: ["trial", "payment", "groups", "ages", "days", "branches", "corporate"],
    academy: ["academyWhere", "academyAge", "academyStart", "payment"],
  },

  /* _sources: teachers, results, gallery
   * - official site archive, kingdomedu.uz snapshot 2026-02-17 | web archive | checked 2026-12-28 | COMPANY_REPORTED
   *   (one teacher and one student result). Owner decision 2026-12-28: not published until consent.
   */
  // Oʻqituvchilar. Roʻyxat boʻsh boʻlsa, boʻlim saytda koʻrsatilmaydi.
  // Faqat haqiqiy maʼlumot yozing. photo, video va score ixtiyoriy.
  teachers: [
    // {
    //   name: { uz: "Ism Familiya", ru: "Имя Фамилия", en: "Name Surname" },
    //   role: { uz: "Ingliz tili oʻqituvchisi", ru: "Преподаватель английского", en: "English teacher" },
    //   score: { uz: "IELTS 8.0", ru: "IELTS 8.0", en: "IELTS 8.0" },
    //   photo: "assets/img/teachers/name.jpg",   // 600×750
    //   video: "assets/img/teachers/name.mp4",   // boʻlsa, katta rasm oʻrnida koʻrsatiladi
    // },
  ],

  // "Kingdom hayoti" rasmlari. Roʻyxat boʻsh boʻlsa, rasm toʻri koʻrsatilmaydi
  // (rasmlar sahifa pastida — footerda chiqadi). alt uch tilda ham yoziladi.
  gallery: [
    // {
    //   src: "assets/img/gallery/name.webp",
    //   width: 800,
    //   height: 600,
    //   alt: { uz: "Dars payti", ru: "Во время урока", en: "During a lesson" },
    // },
  ],

  // Oʻquvchilar natijalari. Roʻyxat boʻsh boʻlsa, boʻlim saytda koʻrsatilmaydi.
  // Faqat haqiqiy natija va oʻquvchi roziligi bilan. quote va image ixtiyoriy.
  results: [
    // {
    //   name: { uz: "Ism", ru: "Имя", en: "Name" },
    //   scores: [
    //     { value: "IELTS 7.5", label: { uz: "Umumiy ball", ru: "Общий балл", en: "Overall" } },
    //     { value: "C1", label: { uz: "CEFR darajasi", ru: "Уровень CEFR", en: "CEFR level" } },
    //   ],
    //   quote: { uz: "...", ru: "...", en: "..." },
    //   image: "assets/img/results/name.jpg",    // sertifikat, 800×600
    // },
  ],
};
