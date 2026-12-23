# Kingdom Education (First Innovative School) — sayt (kedu.uz)

Oddiy statik sayt: HTML, CSS va JavaScript. Build qadami yoʻq.

## Lokal ishga tushirish

```bash
python3 -m http.server 8000
# brauzerda: http://localhost:8000   (til: ?lang=ru yoki ?lang=en)
```

## Maʼlumotlarni tahrirlash

Saytda haqiqiy maʼlumotlar turibdi. `assets/js/config.js` ikkala dizayn (`/` va `/v2/`) uchun umumiy:

- **Telefonlar, Telegram kanali va boti, Instagram**: `contacts`. Boʻsh qiymat (masalan `email: ""`) koʻrsatilmaydi.
- **Manzil, ish vaqti, xarita**: `branches`.
- **Bitiruvchilar soni va ish kunlari**: `stats` (yoʻnalishlar soni `courses` dan hisoblanadi).

Kontakt yoki manzil oʻzgarsa, `index.html` va `v2/index.html` dagi JSON-LD (`application/ld+json`) blokini ham yangilang.

Brend: binafsha `#85167D`, toʻq sariq `#FF9900`; logotip — `assets/img/logo.svg` (toʻq fon uchun `logo-dark.svg`), `favicon.svg`, `v2/assets/img/logo.svg`.

- **Narx**: `courses` ichidagi `prices` (soʻmda, boʻsh joysiz: `749000`).
- **Filial**: `branches` ichidagi blokni nusxalab qoʻshing.
- **Yangi kurs**: `config.js` ga `id` bilan qoʻshing va `assets/js/i18n.js` da uch tilda ham `courseItems` ga nom va tavsif yozing.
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
