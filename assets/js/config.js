/*
 * Kingdom Education — saytdagi barcha oʻzgaruvchan biznes maʼlumotlar.
 * Boʻsh qoldirilgan (yoki oʻchirilgan) kontakt saytda koʻrsatilmaydi.
 */
window.KINGDOM_CONFIG = {
  // Arizalar yuboriladigan server manzili (POST JSON). null boʻlsa, foydalanuvchiga
  // Telegram / telefon orqali bogʻlanish taklif qilinadi.
  // DIQQAT: bu yerga hech qachon bot token yozmang — fayl hammaga ochiq.
  LEAD_ENDPOINT: null,

  graduates: "4000+",

  contacts: {
    phone: "+998 78 113 70 09",
    phone2: "+998 93 500 22 00",
    telegram: "https://t.me/kingdomedu",               // kanal
    telegramBot: "https://t.me/kingdomedu_supportbot", // arizalar va savollar
    instagram: "https://instagram.com/kingdom_edu",
    email: "",
  },

  // Filiallar. Yangi filial qoʻshish uchun blokni nusxalang.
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
      geo: { lat: 41.30813, lng: 69.2451 },
      mapUrl: "https://yandex.uz/maps/?pt=69.24510,41.30813&z=17&l=map",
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
      mapUrl: "https://yandex.uz/maps/?text=Kingdom%20Kids%2C%20Furqat%2015A%2C%20Tashkent",
    },
  ],

  // Kurs kategoriyalari (nomlari i18n.js ichida).
  categories: ["languages", "exact", "kids"],

  // Kurs nomi va tavsifi i18n.js ichida (id boʻyicha).
  courses: [
    { id: "general-english",  category: "languages", mono: "EN" },
    { id: "ielts",            category: "languages", mono: "IELTS" },
    { id: "russian",          category: "languages", mono: "РУ" },
    { id: "chinese",          category: "languages", mono: "中" },
    { id: "german",           category: "languages", mono: "DE" },
    { id: "turkish",          category: "languages", mono: "TR" },
    { id: "math",             category: "exact",     mono: "∑" },
    { id: "english-kids",     category: "kids",      mono: "ABC" },
    { id: "math-kids",        category: "kids",      mono: "123" },
    { id: "pochemuchka",      category: "kids",      mono: "?" },
    { id: "prodlyonka",       category: "kids",      mono: "A+" },
    { id: "chess",            category: "kids",      mono: "♞\uFE0E" },
  ],
};
