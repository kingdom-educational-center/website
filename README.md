# Kingdom Education (First Innovative School) — sayt

Statik koʻp sahifali sayt: HTML, CSS, JavaScript. Tashqi bogʻliqlik yoʻq.

## Lokal ishga tushirish

```bash
python3 -m http.server 8000
# http://localhost:8000   (til: ?lang=ru yoki ?lang=en)
```

## Sahifalar

| Manzil | Sahifa | Menyuda |
|---|---|---|
| `/` | Bosh sahifa | logo |
| `/about/` | Biz haqimizda | ha |
| `/courses/` | Kurslar (`?tab=languages|exams|exact|kids|it`) | ha |
| `/academy/` | Kingdom Academy — IT va robototexnika | ha |
| `/corporate/` | Kompaniyalar uchun | ha |
| `/branches/` | Filiallar | ha |
| `/admissions/` | Qabul va sinov darsi | ha |
| `/contacts/` | Aloqa | ha |
| `/teachers/`, `/results/`, `/news/` | maʼlumot kiritilgunicha `noindex`, menyuda va sitemap'da yoʻq | yoʻq |

## Tuzilma

```
src/pages/<id>.html     sahifa tanasi (shablon)
tools/build.mjs         sahifalarni yigʻadi: header, footer, forma, SEO, JSON-LD, sitemap.xml
assets/js/config.js     kontaktlar, filiallar, kurslar, Academy, LEAD_ENDPOINT (yagona maʼlumot manbai)
assets/js/i18n.js       barcha matnlar (uz / ru / en)
assets/js/main.js       roʻyxatlar, til almashtirish, forma
assets/js/scene.js      3D logotip (canvas) va bosh sahifadagi scroll sahnalari
assets/css/style.css    dizayn
docs/                   manbalar, tasdiqlanmagan maʼlumotlar, QA hisobotlari
```

Shablon, `i18n.js` yoki `config.js` oʻzgarsa, sahifalarni qayta yigʻing va natijani commit qiling:

```bash
node tools/build.mjs
```

Tayyor `*/index.html` fayllarini qoʻlda tahrirlamang — keyingi yigʻishda ustidan yoziladi.

## Maʼlumot qoʻshish (`config.js`)

- Telefonlar `contacts`, ijtimoiy tarmoqlar `social`, filiallar `branches` (JSON-LD shulardan yigʻiladi).
- Kingdom Academy: `academy.courses` — faqat `status: "active"` kurslar chiqadi; `age`, `duration`, `schedule` boʻsh boʻlsa saytda “Telefon orqali aniqlang”. Yangi kurs uchun `courses` va `i18n.js → courseItems` ga ham qoʻshing.
- `academy.projects`, `teachers`, `results`, `news`, `gallery` — faqat haqiqiy maʼlumot va rozilik bilan. Boʻsh boʻlsa boʻlim koʻrinmaydi.
- Arizalar: `LEAD_ENDPOINT` (`null` — Telegram/telefon orqali qoʻlda yuborish taklif qilinadi). Payload: `name, phone, course, format, comment, lang, source`.

Narxlar ataylab koʻrsatilmaydi. Oʻzbekcha matn yangi alifboda yoziladi: `Ō ō`, `Ğ ğ`, `Ş ş`, `Ç ç`, `Ŋ ŋ` (yaxlit, precomposed belgilar); tutuq belgisi uchun `ʼ` (U+02BC). `ŋ` faqat bitta tovush boʻlganda: `Ingliz`, `imtihonga` kabi soʻzlarda `n` + `g` qoladi.
