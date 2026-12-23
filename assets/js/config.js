/*
 * Kingdom Education — saytdagi barcha oʻzgaruvchan biznes maʼlumotlar.
 * Boʻsh qoldirilgan (yoki oʻchirilgan) kontakt saytda koʻrsatilmaydi.
 */
window.KINGDOM_CONFIG = {
  // Arizalar yuboriladigan server manzili (POST JSON). null boʻlsa, foydalanuvchiga
  // Telegram / telefon orqali bogʻlanish taklif qilinadi.
  // DIQQAT: bu yerga hech qachon bot token yozmang — fayl hammaga ochiq.
  LEAD_ENDPOINT: null,

  // Yoʻnalishlar va formatlar soni avtomatik hisoblanadi.
  stats: {
    graduates: "4000+",
    days: { uz: "Du–Sha", ru: "Пн–Сб", en: "Mon–Sat" },
  },

  contacts: {
    phone: "+998 93 500 22 00",
    phone2: "+998 95 195 22 00",
    telegram: "https://t.me/kingdomedu",               // kanal
    telegramBot: "https://t.me/kingdomedu_supportbot", // arizalar va savollar
    instagram: "https://instagram.com/kingdom_edu",
    email: "",
  },

  // Filiallar. Yangi filial qoʻshish uchun blokni nusxalang.
  branches: [
    {
      name: { uz: "Kingdom Education — Chilonzor", ru: "Kingdom Education — Чиланзар", en: "Kingdom Education — Chilanzar" },
      address: {
        uz: "Toshkent, Chilonzor tumani, Olmazor koʻchasi, 11A",
        ru: "г. Ташкент, Чиланзарский р-н, ул. Алмазар, 11А",
        en: "11A Olmazor street, Chilanzar district, Tashkent",
      },
      hours: { uz: "Du–Sha 09:00–21:00", ru: "Пн–Сб 09:00–21:00", en: "Mon–Sat 09:00–21:00" },
      phone: "+998 93 500 22 00",
      mapUrl: "https://yandex.uz/maps/?text=Kingdom%20Education%2C%20Olmazor%2011A%2C%20Tashkent",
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
