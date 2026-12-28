# Kingdom Education (First Innovative School) — sayt (kedu.uz)

Oddiy statik sayt: HTML, CSS va JavaScript. Build qadami yoʻq.

## Lokal ishga tushirish

```bash
python3 -m http.server 8000
# brauzerda: http://localhost:8000   (til: ?lang=ru yoki ?lang=en)
```

## Maʼlumotlarni tahrirlash

Sayt bitta sahifadan iborat: sarlavha qismi, “Dars qanday oʻtadi” (4 qadam), kurslar va formatlar, “Kingdom hayoti” (rasmlar), sinov darsi formasi va aloqa, savol-javob.

```
index.html              sahifa tuzilishi va SEO / JSON-LD
assets/css/style.css    dizayn (rang va shrift tokenlari fayl boshida; qorongʻi rejim bor)
assets/js/config.js     kontaktlar, filial, kurslar, LEAD_ENDPOINT
assets/js/i18n.js       barcha matnlar (uz / ru / en)
assets/js/main.js       chizish, til almashtirish, forma
assets/img/photos/      markazning haqiqiy rasmlari (har biri .jpg + .webp)
```

## Maʼlumotlarni tahrirlash

`assets/js/config.js`:

- **Telefonlar, Telegram kanali va boti, Instagram**: `contacts`. Boʻsh qiymat (masalan `email: ""`) koʻrsatilmaydi.
- **Manzil, moʻljal, ish vaqti, xarita**: `branches` (har bir filial alohida koʻrsatiladi; birinchisi JSON-LD uchun asosiy).
- **Bitiruvchilar soni**: `graduates`.

Kontakt yoki manzil oʻzgarsa, `index.html` dagi JSON-LD (`application/ld+json`) blokini ham yangilang.

Saytda narxlar ataylab koʻrsatilmaydi.

Brend: binafsha `#85167D`, oltin sariq `#FFC72C` (tugmalar), toʻq sariq `#FF9900` faqat logotip ichida. Shriftlar: Montserrat (sarlavhalar), Inter (matn). oʻ va gʻ uchun `ʻ` (U+02BB) belgisini ishlating.

**Rasmlar**: `assets/img/photos/` ichiga `.jpg` va `.webp` (uzun tomoni 1200px gacha, EXIFsiz) qoʻying, `index.html` dagi `<picture>` blokini va `i18n.js` dagi `alt` matnini yangilang.

- **Filial**: `branches` ichidagi blokni nusxalab qoʻshing.
- **Yangi kurs**: `config.js` ga `id`, `category` va `mono` (katakchadagi qisqa belgi) bilan qoʻshing va `assets/js/i18n.js` da uch tilda ham `courseItems` ga nom va tavsif yozing.
- **Matnlar va FAQ**: `assets/js/i18n.js`.

### Arizalar (`LEAD_ENDPOINT`)

`null` boʻlsa, forma arizani hech qayerga yubormaydi: foydalanuvchiga tayyor matnni nusxalab Telegram yoki telefon orqali bogʻlanish taklif qilinadi.

Server manzili yozilsa, quyidagi JSON `POST` qilinadi (2xx javob — muvaffaqiyat):

```json
{"name":"","phone":"+998901234567","course":"ielts","format":"group","comment":"","lang":"uz","source":"website"}
```

Server boshqa domenda boʻlsa, unda CORS ruxsati kerak. Spamdan himoya va tekshiruvlarni serverda ham bajaring.
Telegram bot tokenini hech qachon sayt kodiga yozmang.

## Deploy: GitHub Pages

1. Fayllarni GitHub repozitoriyasiga yuklang.
2. Settings → Pages → Source: *Deploy from a branch*, `main` / `/ (root)`.
3. Oʻz domeningiz uchun Pages sozlamasida `kedu.uz` ni kiriting va DNS yozuvlarini GitHub koʻrsatmasi boʻyicha qoʻying.

## Deploy: nginx

```bash
rsync -av --delete --exclude .git ./ user@server:/var/www/kedu.uz/
```

```nginx
server {
    listen 80;
    server_name kedu.uz www.kedu.uz;
    root /var/www/kedu.uz;
    index index.html;
    location / { try_files $uri $uri/ =404; }
}
```

HTTPS uchun: `sudo certbot --nginx -d kedu.uz -d www.kedu.uz`
