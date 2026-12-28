# QA report (v11, 2026-12-28, local server http://127.0.0.1:8101)

## Layout audit (9 widths: 320-1920)
Horizontal overflow 0, broken anchors 0, small tap targets 0, console errors 0.

## Lighthouse
| | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Mobile | 96 | 100 | 100 | 100 | 2.4 s | 0 | 130 ms |
| Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 | 0 ms |

## Functional (Playwright, stubbed endpoint; nothing sent)
- Course tabs: click and keyboard OK at 1440 and 390. Empty submit shows two errors and sends nothing.
- Payload keys identical to the previous version. Corporate comment and course preselect OK. Failure state OK.
- uz/ru/en: no raw i18n keys or unfilled placeholders; static uz HTML matches i18n.js; title and canonical follow the language.
- No third-party requests before "show map"; the Medgorodok map loads by coordinates.
- tel: links and social links match config.js (no mailto: links, email is empty). External URLs were checked as strings, not opened.
- JSON-LD parses; name, url, logo, image, telephone, sameAs, foundingDate and 3 locations present; no aggregateRating; openingHours only for 11A and 15A.
- sitemap.xml parses (3 URLs); robots.txt served.

## Limits
- Not deployed: canonical, hreflang and sitemap point to the GitHub Pages URL and were not tested there.
- On a project page (/website/) crawlers read robots.txt only from the domain root, so submit sitemap.xml in Search Console.
- ru/en canonical is set by JavaScript over the static uz canonical.
- JSON-LD is static in index.html and must be edited together with config.js.
- Not validated with Google's Rich Results Test.
