/*
 * Kingdom Educational Center — saytdagi barcha o‘zgaruvchan biznes maʼlumotlar.
 * "TODO" belgisi bor qiymatlarni haqiqiy maʼlumot bilan almashtiring.
 */
window.KINGDOM_CONFIG = {
  // Arizalar yuboriladigan server manzili (POST JSON). null boʻlsa, foydalanuvchiga
  // Telegram / telefon orqali bogʻlanish taklif qilinadi.
  // DIQQAT: bu yerga hech qachon bot token yozmang — fayl hammaga ochiq.
  LEAD_ENDPOINT: null,

  stats: {
    students: "XX+", // TODO: real number (oʻquvchilar soni)
    teachers: "XX+", // TODO: real number (oʻqituvchilar soni)
    years: "XX",     // TODO: real number (necha yildan beri ishlaydi)
  },

  contacts: {
    phone: "+998 XX XXX XX XX",                               // TODO
    telegram: "https://t.me/kingdom_edu_TODO",                // TODO
    instagram: "https://instagram.com/kingdom_edu_TODO",      // TODO
    email: "info@example.com",                                // TODO
  },

  // Filiallar. Yangi filial qoʻshish uchun blokni nusxalang.
  branches: [
    {
      // TODO: haqiqiy filial maʼlumotlari
      name: { uz: "Kingdom — filial nomi (TODO)", ru: "Kingdom — название филиала (TODO)", en: "Kingdom — branch name (TODO)" },
      address: { uz: "Manzil kiritiladi (TODO)", ru: "Здесь будет адрес (TODO)", en: "Address goes here (TODO)" },
      hours: { uz: "Ish vaqti kiritiladi (TODO)", ru: "Здесь будут часы работы (TODO)", en: "Opening hours go here (TODO)" },
      phone: "+998 XX XXX XX XX",                  // TODO
      mapUrl: "https://maps.google.com/?q=TODO",   // TODO
    },
  ],

  // Kurs kategoriyalari (nomlari i18n.js ichida).
  categories: ["languages", "exact", "kids"],

  // Oylik narxlar, soʻmda. Kurs nomi va tavsifi i18n.js ichida (id boʻyicha).
  courses: [
    { id: "general-english",  category: "languages", icon: "Aa",   prices: { group: 749000, mini: 2000000, individual: 3500000 } },
    { id: "ielts",            category: "languages", icon: "7+",   prices: { group: 799000, mini: 2300000, individual: 3500000 } },
    { id: "russian",          category: "languages", icon: "Я",    prices: { group: 749000, mini: 2000000, individual: 3000000 } },
    { id: "chinese",          category: "languages", icon: "中",   prices: { group: 749000, mini: 2000000, individual: 3000000 } },
    { id: "german",           category: "languages", icon: "Ä",    prices: { group: 749000, mini: 2000000, individual: 3000000 } },
    { id: "turkish",          category: "languages", icon: "Ş",    prices: { group: 749000, mini: 2000000, individual: 3000000 } },
    { id: "math",             category: "exact",     icon: "∑",    prices: { group: 749000, mini: 2000000, individual: 3000000 } },
    { id: "english-kids",     category: "kids",      icon: "ABC",  prices: { group: 649000, mini: 1800000, individual: 2500000 } },
    { id: "math-kids",        category: "kids",      icon: "123",  prices: { group: 649000, mini: 1800000, individual: 2500000 } },
    { id: "pochemuchka",      category: "kids",      icon: "?",    prices: { group: 649000, mini: 1800000, individual: 2500000 } },
    { id: "prodlyonka",       category: "kids",      icon: "✎",    prices: { group: 649000, mini: 1800000, individual: 2500000 } },
    { id: "chess",            category: "kids",      icon: "♞",    prices: { group: 649000, mini: 1800000, individual: 2500000 } },
  ],
};
