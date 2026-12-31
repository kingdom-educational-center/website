#!/usr/bin/env node
/* Sahifa generatori (bogʻliqliksiz, Node 18+).
 *   node tools/build.mjs
 * src/pages/<id>.html shablonlaridan tayyor HTML sahifalar yasaydi (index.html, about/index.html, ...)
 * va sitemap.xml ni yangilaydi. Statik oʻzbekcha matn assets/js/i18n.js dan, kontaktlar va JSON-LD
 * assets/js/config.js dan olinadi — shuning uchun matnni faqat i18n.js / config.js da oʻzgartiring.
 * Natija repoga commit qilinadi: GitHub Pages hech narsa yigʻmaydi. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

const sandbox = { window: {} };
vm.runInNewContext(read("assets/js/config.js"), sandbox);
vm.runInNewContext(read("assets/js/i18n.js"), sandbox);
const config = sandbox.window.KINGDOM_CONFIG;
const uz = sandbox.window.KINGDOM_I18N.uz;
const SITE = config.SITE_URL;

/* nav: shown in the main menu; hidden pages exist but stay out of the menu, sitemap and index */
const PAGES = [
  { id: "home", path: "", form: true },
  { id: "about", path: "about/", nav: true },
  { id: "courses", path: "courses/", nav: true, form: true },
  { id: "academy", path: "academy/", nav: true, form: "academy" },
  { id: "corporate", path: "corporate/", nav: true, form: "corporate" },
  { id: "branches", path: "branches/", nav: true },
  { id: "admissions", path: "admissions/", nav: true, form: true },
  { id: "contacts", path: "contacts/", nav: true },
  { id: "teachers", path: "teachers/", hidden: true },
  { id: "results", path: "results/", hidden: true },
  { id: "news", path: "news/", hidden: true },
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const t = (key) => {
  const value = key.split(".").reduce((node, k) => (node == null ? node : node[k]), uz);
  if (typeof value !== "string") throw new Error("i18n key missing or not a string: " + key);
  return value;
};
const telHref = (phone) => "tel:" + phone.replace(/[^\d+]/g, "");

const LOGO = (root, light) => {
  const name = light ? "logo-light" : "logo";
  const set = ["", "@1.25x", "@1.5x", "@2x", "@2.5x", "@3x"].map((s, i) => `${root}assets/img/${name}${s}.png ${["1x", "1.25x", "1.5x", "2x", "2.5x", "3x"][i]}`).join(", ");
  return `<img src="${root}assets/img/${name}.png" srcset="${set}" width="133" height="${light ? 41 : 40}" alt="Kingdom Education"${light ? ' loading="lazy"' : ""}>`;
};

const ARROW = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const CUBE = '<svg class="cube" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6.68 44 18.23V29.77L24 41.32 4 29.77V18.23ZM14 12.45 44 29.77M4 18.23 34 35.55M34 12.45 14 24M34 24 14 35.55"/></svg>';
const ICONS = {
  languages: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9",
  exams: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12M8.5 14 7 21l5-2.5 5 2.5-1.5-7",
  robot: "M12 3v3M7 6h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3M9 11h.01M15 11h.01M9.5 15h5M2 11v3M22 11v3",
  pin: "M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2",
  build: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z",
  code: "M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14",
  check: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 12.5l2.5 2.5L16 9.5",
  lab: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9",
  parents: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M17 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M2.5 20a5.5 5.5 0 0 1 11 0M14 20a4 4 0 0 1 7.5-2",
  briefcase: "M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 12.5h18",
  calendar: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M3 10h18M8 3v4M16 3v4",
  wallet: "M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12M16 14h.01",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  chat: "M21 4 3 11l6 2 2 6 3-4 5 4zM9 13l12-9",
};
const icon = (name) => `<span class="tile" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><path d="${ICONS[name]}"/></svg></span>`;
const CHECK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7"/></svg>';

function langButtons() {
  return `<div class="lang" role="group" data-i18n-label="a11y.language">
          <button type="button" data-lang="uz" lang="uz">UZ</button>
          <button type="button" data-lang="ru" lang="ru">RU</button>
          <button type="button" data-lang="en" lang="en">EN</button>
        </div>`;
}

function header(page, root) {
  const links = PAGES.filter((p) => p.nav).map((p) =>
    `<li><a href="${root}${p.path}" data-i18n="nav.${p.id}"${p.id === page.id ? ' aria-current="page"' : ""}></a></li>`).join("\n            ");
  const apply = page.form ? "#apply" : `${root}admissions/#apply`;
  const c = config.contacts;
  return `<a class="skip-link" href="#main" data-i18n="a11y.skip"></a>
  <header class="header">
    <div class="container">
      <div class="header__bar">
        <a class="brand" href="${root || "./"}" aria-label="Kingdom Education — ${esc(t("nav.home"))}">
          ${LOGO(root, true).replace(' loading="lazy"', "")}
        </a>
        <nav class="nav" id="nav" data-i18n-label="a11y.mainNav">
          <ul class="nav__links">
            ${links}
          </ul>
          <div class="nav__extra">
            ${langButtons()}
            <a class="nav__phone" data-phone="phone" href="${telHref(c.phone)}">${esc(c.phone)}</a>
            <a class="btn btn--accent" href="${apply}" data-i18n="home.cta"></a>
          </div>
        </nav>
        <div class="header__lang">${langButtons()}</div>
        <a class="btn btn--accent header__cta" href="${apply}" data-i18n="nav.apply"></a>
        <button class="burger" id="burger" type="button" aria-controls="nav" aria-expanded="false" data-i18n-label="a11y.menu"><span></span><span></span><span></span></button>
      </div>
    </div>
  </header>`;
}

function footer(page, root) {
  const links = PAGES.filter((p) => !p.hidden).map((p) =>
    `<li><a href="${root}${p.path || (root ? "" : "./")}" data-i18n="nav.${p.id}"></a></li>`).join("\n            ");
  const apply = page.form ? "#apply" : `${root}admissions/#apply`;
  // pages without their own form end with a call to action
  const cta = page.form ? "" : `<section class="cta-wrap">
    <div class="container">
      <div class="cta">
        <div>
          <p class="cta__title" data-i18n="footer.tagline"></p>
          <p class="cta__text" data-i18n="home.ctaText"></p>
        </div>
        <div class="cta__actions">
          <a class="btn btn--light btn--lg" href="${apply}"><span data-i18n="home.cta"></span>${ARROW}</a>
          <a class="btn btn--outline-light btn--lg" data-phone="phone" href="${telHref(config.contacts.phone)}">${esc(config.contacts.phone)}</a>
        </div>
      </div>
    </div>
  </section>
  `;
  return `${cta}<footer class="footer">
    <div class="container footer__grid">
      <div class="footer__brand">
        <a class="brand" href="${root || "./"}" aria-label="Kingdom Education — ${esc(t("nav.home"))}">${LOGO(root, true)}</a>
        <p class="footer__tagline" data-i18n="footer.tagline"></p>
        <p data-i18n="footer.about"></p>
      </div>
      <nav data-i18n-label="a11y.footerNav">
        <h2 data-i18n="footer.pages"></h2>
        <ul class="footer__links">
            ${links}
        </ul>
      </nav>
      <div>
        <h2 data-i18n="footer.contacts"></h2>
        <address id="contacts"></address>
      </div>
      <div>
        <h2 data-i18n="footer.social"></h2>
        <ul class="socials" id="socials"></ul>
      </div>
    </div>
    <div class="container footer__bottom">
      <p>© <span id="year">${new Date().getFullYear()}</span> Kingdom Educational Center · First Innovative School</p>
    </div>
  </footer>

  <nav class="bar" id="bar" data-i18n-label="a11y.quick" hidden>
    <a class="btn btn--soft" data-phone="phone" href="${telHref(config.contacts.phone)}" data-i18n="bar.call"></a>
    <a class="btn btn--soft" id="barTelegram" href="${config.social.telegram}" target="_blank" rel="noopener">Telegram</a>
    <a class="btn btn--accent" href="${apply}" data-i18n="bar.apply"></a>
  </nav>`;
}

/* the application form; variant: true | "academy" | "corporate" */
function form(variant) {
  const title = { academy: "form.titleAcademy", corporate: "form.titleCorporate" }[variant] || "form.title";
  const sub = variant === "corporate" ? "form.subCorporate" : "form.sub";
  const course = variant === "academy" ? ' data-course="robotics"' : "";
  const comment = variant === "corporate" ? ' data-comment="corporate.comment"' : "";
  const courseField = variant === "corporate" ? "" : `
            <div class="field">
              <label for="fCourse"><span data-i18n="form.course"></span> <span class="field__opt" data-i18n="form.optional"></span></label>
              <select id="fCourse" name="course"></select>
            </div>`;
  // the Academy form promises nothing beyond what is confirmed for the Academy
  const keys = { corporate: [], academy: ["benefit3"] }[variant] || ["benefit1", "benefit2", "benefit3"];
  const benefits = keys.length ? `
        <ul class="checks">
          ${keys.map((k) => `<li>${CHECK}<span data-i18n="form.${k}"></span></li>`).join("\n          ")}
        </ul>` : "";
  return `<section class="section apply" id="apply">
    <div class="container">
    <div class="apply__grid">
      <header class="apply__intro">
        <p class="label" data-i18n="form.label"></p>
        <h2 data-i18n="${title}"></h2>
        <p class="lead" data-i18n="${sub}"></p>${benefits}
      </header>
      <div class="apply__form" id="lead">
        <form id="leadForm" novalidate${course}${comment}>
          <div class="field">
            <label for="fName" data-i18n="form.name"></label>
            <input id="fName" name="name" type="text" autocomplete="name" maxlength="80" required aria-describedby="eName">
            <p class="error" id="eName" data-error="name"></p>
          </div>
          <div class="field">
            <label for="fPhone" data-i18n="form.phone"></label>
            <div class="phone"><span aria-hidden="true">+998</span>
              <input id="fPhone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="90 123 45 67" required aria-describedby="ePhone">
            </div>
            <p class="error" id="ePhone" data-error="phone"></p>
          </div>${courseField}
          <input type="hidden" id="fFormat" name="format" value="group">
          <input type="hidden" id="fComment" name="comment" value="">
          <div class="hp" aria-hidden="true">
            <label for="fWebsite">Website</label>
            <input id="fWebsite" name="website" type="text" tabindex="-1" autocomplete="off">
          </div>
          <button class="btn btn--accent btn--submit" type="submit" id="submitBtn" data-i18n="form.submit"></button>
          <p class="form-note" data-i18n="form.note"></p>
          <p class="form-note"><span data-i18n="form.orCall"></span> {{phone:${variant === "corporate" ? "corporate" : "phone"}}}</p>
        </form>
        <div id="formResult" class="result" role="status" aria-live="polite" tabindex="-1" hidden></div>
      </div>
    </div>
    </div>
  </section>`;
}

const steps = () => `<ol class="steps">
          ${[0, 1, 2].map((i) => `<li><span class="steps__num" aria-hidden="true">0${i + 1}</span><h3 data-i18n="start.items.${i}.title"></h3><p data-i18n="start.items.${i}.text"></p></li>`).join("\n          ")}
        </ol>`;

const formats = () => `<ul class="formats" id="formatList">
          ${["group", "mini", "individual"].map((f) => `<li><h3 data-i18n="formats.${f}.name"></h3><p data-i18n="formats.${f}.text"></p></li>`).join("\n          ")}
        </ul>`;

function crumbs(page, root) {
  if (page.id === "home") return "";
  return `<nav class="crumbs container" data-i18n-label="a11y.breadcrumb">
      <ol><li><a href="${root}" data-i18n="nav.home"></a></li><li><span aria-current="page" data-i18n="${page.id === "teachers" || page.id === "results" || page.id === "news" ? page.id + ".title" : "nav." + page.id}"></span></li></ol>
    </nav>`;
}

function jsonLd(page, root) {
  const org = {
    "@type": "EducationalOrganization",
    "@id": SITE + "#org",
    name: "Kingdom Educational Center",
    alternateName: "Kingdom Education",
    slogan: "First Innovative School",
    url: SITE,
    logo: SITE + "assets/img/icon-512.png",
    image: SITE + "assets/img/brand/og-banner.jpg",
    telephone: [config.contacts.phone, config.contacts.phone2].filter(Boolean).map((p) => p.replace(/\s/g, "")),
    foundingDate: String(config.company.since),
    sameAs: [config.social.instagram, config.social.telegram].filter(Boolean),
  };
  const place = (b) => ({
    "@type": "EducationalOrganization",
    name: b.name.uz,
    parentOrganization: { "@id": SITE + "#org" },
    ...(b.phone ? { telephone: b.phone.replace(/\s/g, "") } : {}),
    address: { "@type": "PostalAddress", streetAddress: b.address.uz.replace(/^Toşkent, /, ""), addressLocality: "Toşkent", addressCountry: "UZ" },
    ...(b.geo ? { geo: { "@type": "GeoCoordinates", latitude: b.geo.lat, longitude: b.geo.lng } } : {}),
    ...(b.hours ? { openingHours: "Mo-Sa 09:00-21:00" } : {}),
  });
  const graph = [];
  if (page.id === "home" || page.id === "branches" || page.id === "about") graph.push({ ...org, location: config.branches.map(place) });
  if (page.id === "academy") {
    const b = config.branches[config.academy.branch];
    graph.push({
      "@type": "Course",
      name: "Robototexnika — Kingdom Academy",
      description: t("academy.courseText"),
      inLanguage: ["uz", "ru"],
      provider: { "@type": "EducationalOrganization", name: "Kingdom Educational Center", url: SITE },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "onsite", location: place(b) },
    });
  }
  if (page.id !== "home") {
    graph.push({ "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: t("nav.home"), item: SITE },
      { "@type": "ListItem", position: 2, name: t("pages." + page.id + ".title").split(" | ")[0], item: SITE + page.path },
    ] });
  }
  return `<script type="application/ld+json">\n  ${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}\n  </script>`;
}

function head(page, root) {
  const url = SITE + page.path;
  const title = esc(t(`pages.${page.id}.title`));
  const desc = esc(t(`pages.${page.id}.description`));
  const alt = page.hidden ? "" : ["uz", "ru", "en"].map((l) => `<link rel="alternate" hreflang="${l}" href="${url}?lang=${l}">`).join("\n  ") +
    `\n  <link rel="alternate" hreflang="x-default" href="${url}">`;
  return `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">${page.hidden ? '\n  <meta name="robots" content="noindex, follow">' : ""}
  <link rel="canonical" href="${url}">
  ${alt}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Kingdom Educational Center">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:locale" content="uz_UZ">
  <meta property="og:image" content="${SITE}assets/img/brand/og-banner.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${SITE}assets/img/brand/og-banner.jpg">
  <meta name="theme-color" content="#16041f">
  <link rel="icon" href="${root}favicon.ico" sizes="32x32">
  <link rel="icon" href="${root}assets/img/favicon-16.png" type="image/png" sizes="16x16">
  <link rel="icon" href="${root}assets/img/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="${root}assets/img/favicon-48.png" type="image/png" sizes="48x48">
  <link rel="icon" href="${root}assets/img/icon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="${root}assets/img/apple-touch-icon.png">
  <link rel="manifest" href="${root}site.webmanifest">
  <link rel="preload" href="${root}assets/fonts/geologica-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${root}assets/fonts/geologica-latin-ext.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${root}assets/css/style.css">
  <noscript><style>.tabs{display:none}</style></noscript>
  <script src="${root}assets/js/config.js" defer blocking="render"></script>
  <script src="${root}assets/js/i18n.js" defer blocking="render"></script>
  <script src="${root}assets/js/main.js" defer blocking="render"></script>
  <script src="${root}assets/js/scene.js" defer></script>
  ${jsonLd(page, root)}
</head>`;
}

/* fills data-i18n elements, aria-labels and alts with the Uzbek text */
function fillText(html) {
  html = html.replace(/<(\w+)([^>]*?)\sdata-i18n="([^"]+)"([^>]*)><\/\1>/g,
    (all, tag, before, key, after) => `<${tag}${before} data-i18n="${key}"${after}>${esc(t(key))}</${tag}>`);
  html = html.replace(/<(\w+)([^>]*?)\sdata-i18n-label="([^"]+)"([^>]*)>/g,
    (all, tag, before, key, after) => `<${tag}${before} data-i18n-label="${key}" aria-label="${esc(t(key))}"${after}>`);
  html = html.replace(/<img([^>]*?)\sdata-i18n-alt="([^"]+)"([^>]*)>/g,
    (all, before, key, after) => `<img${before} data-i18n-alt="${key}" alt="${esc(t(key))}"${after}>`);
  const left = html.match(/data-i18n="[^"]+"><\/(?!script)/g);
  if (left) throw new Error("unfilled i18n: " + left[0]);
  return html;
}

function build(page) {
  const root = page.path ? "../".repeat(page.path.split("/").filter(Boolean).length) : "";
  let body = read(`src/pages/${page.id}.html`);
  body = body
    .replace(/\{\{form\}\}/g, () => form(page.form))
    .replace(/\{\{steps\}\}/g, steps)
    .replace(/\{\{formats\}\}/g, formats)
    .replace(/\{\{crumbs\}\}/g, () => crumbs(page, root))
    .replace(/\{\{root\}\}/g, root)
    .replace(/\{\{arrow\}\}/g, ARROW)
    .replace(/\{\{cube\}\}/g, CUBE)
    .replace(/\{\{icon:(\w+)\}\}/g, (all, name) => icon(name))
    .replace(/\{\{check\}\}/g, CHECK)
    .replace(/\{\{phone:(\w+)\}\}/g, (all, key) => {
      const phone = key === "corporate" ? config.corporate.phone : config.contacts[key];
      return `<a data-phone="${key}" href="${telHref(phone)}">${esc(phone)}</a>`;
    });
  const html = `<!doctype html>
<html lang="uz">
${head(page, root)}
<body data-page="${page.id}" data-root="${root}">
  ${header(page, root)}

  <main id="main">
    <noscript><p class="container noscript">Sayt tōliq işlaşi uçun JavaScript yoqilgan bōlişi kerak. / Включите JavaScript. / Please enable JavaScript. ${esc(config.contacts.phone)}</p></noscript>
    ${crumbs(page, root)}
${body.trimEnd()}
  </main>

  ${footer(page, root)}
</body>
</html>
`;
  const out = path.join(ROOT, page.path, "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, fillText(html));
  return out;
}

const written = PAGES.map(build);
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PAGES.filter((p) => !p.hidden).map((p) => `  <url>
    <loc>${SITE}${p.path}</loc>
    <lastmod>${today}</lastmod>
${["uz", "ru", "en"].map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${p.path}?lang=${l}"/>`).join("\n")}
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p.path}"/>
  </url>`).join("\n")}
</urlset>
`);
console.log(written.map((f) => path.relative(ROOT, f)).join("\n") + "\nsitemap.xml");
