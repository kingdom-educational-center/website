# Kingdom Education 2036 — oʻzgarishlar hisoboti (2026-12-29)

Holat: lokal, **commit/push qilinmagan** — egasining koʻrib chiqishi kutilmoqda.

## Tuzilma
- Bitta sahifadan 11 sahifaga: Home, About, Courses, Kingdom Academy, Corporate, Branches, Admissions, Contacts + yashirin Teachers, Results, News (`noindex`, menyuda yoʻq — egasining qarori).
- `tools/build.mjs` generatori: header/footer/forma bitta joyda, statik oʻzbekcha matn `i18n.js` dan, JSON-LD `config.js` dan.
- Eski bir sahifali `#corporate` havolasi `/corporate/` ga yoʻnaltiriladi; `#courses`, `#branches`, `#faq`, `#apply` bosh sahifada saqlangan.

## Kingdom Academy
- `/academy/`: robototexnika kursi, laboratoriya muhiti, amaliy mashgʻulotlar, ota-onalar uchun savol-javob, kengayadigan katalog, filial manzili va xarita, sinov darsi formasi (kurs avtomatik “Robototexnika”).
- Manzil: Furqat koʻchasi 11A — Xalqlar doʻstligi filiali (egasi tasdiqladi: Academy shu binoda).
- Yosh, davomiylik, jadval: **tasdiqlanmagan** → “Telefon orqali aniqlang”.
- Dasturlash, AI, elektronika: koʻrsatilmagan (tasdiqlanmagan).
- Loyihalar boʻlimi `config.academy.projects` boʻsh boʻlgani uchun yashirin.
- Academy formasida “Sinov darsi bepul” vaʼdasi yoʻq (Academy uchun tasdiqlanmagan).
- “Amaliy mashgʻulotlar” (yigʻish / dasturlash / sinash) — robototexnika darsining umumiy tavsifi, aniq jihoz yoki natija daʼvosi emas.

## Kontent
- Olib tashlandi (manbasiz): “Kichik guruh”, “Koʻproq gapirish”, “Haftalik nazorat”; “Guruhlar kichik” javobi neytral qilindi.
- Saqlandi: barcha kurslar, telefonlar, filiallar, korporativ matn (Instagram manbali), 4000+ bitiruvchi va 2016 (manba izohi bilan).
- Yangi kurs: `robotics` (kategoriya `it`).

## Saqlangan tizimlar
- Lead forma: payload kalitlari oʻzgarmagan; `LEAD_ENDPOINT: null` → qoʻlda Telegram yuborish; honeypot.
- Saytda ERP integratsiyasi yoʻq edi va yoʻq (ERP alohida tizim). Arizalar `hr/leads` relay orqali (deploy qilinmagan).

## Tekshiruvlar
- 11 sahifa × 3 til; uz: 1440/1280/1024/768/390/320, ru/en: 1440/390 — JS xato, gorizontal toshish, boʻsh matn, kichik tugma, H1 soni: **0 muammo**; 45 ichki havola — hammasi 200.
- Forma (soxta endpoint, haqiqiy ariza yuborilmadi): validatsiya, kurs tanlash, Courses’dan oldindan tanlash, Academy → robotics, Corporate → izoh, server xatosi, qoʻlda yuborish, honeypot — **hammasi oʻtdi**.
- Lighthouse (lokal): Home mobil 96/100/100/100, desktop 100×4; Academy 96/100/100/100; Courses 94/100/100/100; Admissions 97/100/100/100; CLS 0.
- SEO: har sahifada alohida title/description, canonical, hreflang (uz/ru/en/x-default), JSON-LD (EducationalOrganization, Course, BreadcrumbList); sitemap — 8 ochiq sahifa.
