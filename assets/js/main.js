/* Kingdom Education — barcha sahifalar uchun bitta skript.
 * Har bir blok faqat sahifada oʻz elementi boʻlsa ishlaydi. Maʼlumot: config.js, matn: i18n.js. */
(function () {
  "use strict";

  const config = window.KINGDOM_CONFIG;
  const I18N = window.KINGDOM_I18N;
  const LANGS = ["uz", "ru", "en"];
  const STORAGE_KEY = "kingdom.lang";
  const PAGE = document.body.dataset.page;
  const ROOT = document.body.dataset.root || "";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  let lang = initialLang();
  let result = null;   // { type: "ok" | "error" | "manual", data }
  let sending = false;
  const errors = {};   // field -> i18n key

  function initialLang() {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(fromUrl)) return fromUrl;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (LANGS.includes(saved)) return saved;
    } catch (e) { /* storage blocked */ }
    return "uz";
  }

  function t(path) {
    return path.split(".").reduce((node, key) => (node == null ? node : node[key]), I18N[lang]);
  }

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => {
      if (value == null || value === false) return;
      if (key === "class") node.className = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value);
    });
    node.append(...children.flat().filter((c) => c != null && c !== false));
    return node;
  }

  const telHref = (phone) => "tel:" + phone.replace(/[^\d+]/g, "");
  const pad = (n) => String(n).padStart(2, "0");
  const phones = { phone: config.contacts.phone, phone2: config.contacts.phone2, corporate: config.corporate.phone };

  /* ---------- icons ---------- */

  const ICONS = {
    telegramBot: "M7 9h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2M12 9V5M12 4h.01M9 14h.01M15 14h.01",
    telegram: "M21 4 3 11l6 2 2 6 3-4 5 4zM9 13l12-9",
    instagram: "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M17.5 6.5h.01",
    pin: "M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
    arrow: "M5 12h14M13 6l6 6-6 6",
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2",
    metro: "M7 3h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M5 10h14M9 13.5h.01M15 13.5h.01M8 21l2-4M16 21l-2-4",
    phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
    languages: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9",
    exams: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12M8.5 14 7 21l5-2.5 5 2.5-1.5-7",
    exact: "M17 6V4H6l7 8-7 8h11v-2",
    kids: "M4 13h7v7H4zM13 13h7v7h-7zM8.5 4h7v7h-7z",
    it: "M12 3v3M7 6h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3M9 11h.01M15 11h.01M9.5 15h5M2 11v3M22 11v3",
    corporate: "M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 12.5h18",
  };
  const tile = (name) => el("span", { class: "tile", "aria-hidden": "true" }, icon(ICONS[name]));

  function icon(path) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "ic");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const line = document.createElementNS(ns, "path");
    line.setAttribute("d", path);
    svg.append(line);
    return svg;
  }

  /* ---------- shared data ---------- */

  const coursesIn = (category) => config.courses.filter((c) => c.category === category);
  const languageCount = () => new Set(config.courses.map((c) => c.language).filter(Boolean)).size;
  const academyBranch = () => config.branches[config.academy.branch];
  const branchPhones = (branch) =>
    (branch.centerPhones ? [config.contacts.phone, config.contacts.phone2] : [branch.phone]).filter(Boolean);

  // only numbers that follow from config.js
  function renderFacts() {
    const list = $("#factList");
    if (!list) return;
    const facts = [
      [config.company.since, t("stats.since")],
      [config.company.graduates, t("stats.graduates")],
      [config.branches.length, t("stats.branches")],
      [languageCount(), t("stats.languages")],
    ].filter(([value]) => value);
    list.replaceChildren(...facts.map(([value, label]) =>
      el("div", {}, el("dt", {}, label), el("dd", {}, String(value)))));
  }

  // programme cards (home, about)
  function renderDirections() {
    const list = $("#directionList");
    if (!list) return;
    const rows = config.courseCategories.map((category) => ({
      key: category,
      href: category === "it" ? ROOT + "academy/" : ROOT + "courses/?tab=" + category + "#catalog",
      name: t("categories." + category),
      text: t("categoryText." + category),
      items: coursesIn(category).map((c) => t("courseItems")[c.id].name),
    }));
    rows.push({ key: "corporate", href: ROOT + "corporate/", name: t("courses.corporateTitle"), text: t("courses.corporateText"), items: t("corporate.languages") });
    list.replaceChildren(...rows.map((row) =>
      el("li", {}, el("a", { href: row.href, class: "dcard" + (row.key === "it" ? " dcard--dark" : "") },
        el("span", { class: "dcard__top" }, tile(row.key), el("span", { class: "dcard__go", "aria-hidden": "true" }, icon(ICONS.arrow))),
        el("span", { class: "dcard__name" }, row.name),
        el("span", { class: "dcard__text" }, row.text),
        el("span", { class: "dcard__chips" }, ...row.items.map((name) => el("span", {}, name)))))));
  }

  // names inside the home page scroll scenes
  function renderScenes() {
    [["sceneLanguages", "languages"], ["sceneExams", "exams"]].forEach(([id, category]) => {
      const list = $("#" + id);
      if (list) list.replaceChildren(...coursesIn(category).map((c) =>
        {
        const name = t("courseItems")[c.id].name;
        // "IELTS IELTS" helps nobody: when the code already is the name, show it once
        const same = name === c.mono;
        return el("li", {}, el("span", { class: "chapter__code", "aria-hidden": same ? null : "true" }, c.mono), same ? null : el("span", {}, name));
      }));
    });
  }

  /* ---------- course catalogue (courses page) ---------- */

  let tab = (() => {
    const wanted = new URLSearchParams(location.search).get("tab");
    return config.courseCategories.includes(wanted) ? wanted : "all";
  })();

  function pickCourse(id) {
    const select = $("#fCourse");
    if (select) select.value = id;
    if (result) { result = null; renderResult(); }
  }

  function courseRow(course) {
    const info = t("courseItems")[course.id];
    return el("li", {}, el("a", { href: "#apply", class: "course", onclick: () => pickCourse(course.id) },
      el("span", { class: "course__mono", "aria-hidden": "true" }, course.mono),
      el("span", { class: "course__name" }, info.name),
      el("span", { class: "course__desc", "data-id": course.id }, info.desc),
      el("span", { class: "course__go" }, t("courses.enroll"), icon(ICONS.arrow))));
  }

  function renderCourses() {
    const list = $("#courseList");
    if (!list) return;
    $$("#courseTabs [role=tab]").forEach((button) => {
      const selected = button.dataset.tab === tab;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    list.setAttribute("aria-labelledby", "tab-" + tab);
    const plural = new Intl.PluralRules(lang);
    const countLabel = (n) => n + " " + (t("courses.count")[plural.select(n)] || t("courses.count").other);
    const categories = config.courseCategories.filter((category) => tab === "all" || category === tab);
    list.replaceChildren(...categories.map((category) =>
      el("section", { class: "catalog__group", id: "cat-" + category },
        el("header", { class: "catalog__head" },
          tile(category),
          el("h2", {}, t("categories." + category)),
          el("p", {}, t("categoryText." + category)),
          el("span", { class: "count" }, countLabel(coursesIn(category).length))),
        el("ul", { class: "cgrid" }, ...coursesIn(category).map(courseRow)),
        category === "it" ? el("p", { class: "more" }, el("a", { class: "link", href: ROOT + "academy/" }, t("home.academyCta"), icon(ICONS.arrow))) : null)));
  }

  function selectTab(next) {
    tab = next;
    renderCourses();
    const url = new URL(location.href);
    if (next === "all") url.searchParams.delete("tab"); else url.searchParams.set("tab", next);
    history.replaceState(null, "", url);
    const row = $("#courseTabs");
    const button = $("#tab-" + next);
    const box = row.getBoundingClientRect();
    const own = button.getBoundingClientRect();
    if (own.left < box.left) row.scrollLeft -= box.left - own.left + 8;
    else if (own.right > box.right) row.scrollLeft += own.right - box.right + 8;
  }

  const tabs = $("#courseTabs");
  if (tabs) {
    tabs.addEventListener("click", (e) => {
      const button = e.target.closest("[role=tab]");
      if (button) selectTab(button.dataset.tab);
    });
    tabs.addEventListener("keydown", (e) => {
      const buttons = $$("[role=tab]", tabs);
      const at = buttons.indexOf(e.target);
      const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 }[e.key];
      if (at < 0 || to === undefined) return;
      e.preventDefault();
      const button = buttons[(to + buttons.length) % buttons.length];
      button.focus({ preventScroll: true });
      selectTab(button.dataset.tab);
    });
  }

  /* ---------- Kingdom Academy ---------- */

  function renderAcademy() {
    const facts = $("#academyFacts");
    if (facts) {
      const course = config.academy.courses.find((c) => c.id === "robotics") || {};
      const value = (v) => (v && v[lang]) || null;
      const rows = [
        ["age", value(course.age)],
        ["duration", value(course.duration)],
        ["schedule", value(course.schedule)],
        ["place", t("academy.placeShort")],
        ["status", t("academy.statusOpen")],
      ];
      facts.replaceChildren(...rows.map(([key, v]) =>
        el("div", {}, el("dt", {}, t("academy.facts." + key)),
          el("dd", { class: v ? null : "is-unknown" }, v || t("common.unknown")))));
    }
    const catalog = $("#academyCatalog");
    if (catalog) {
      const active = config.academy.courses.filter((c) => c.status === "active")
        .map((c) => config.courses.find((x) => x.id === c.id)).filter(Boolean);
      catalog.replaceChildren(...active.map(courseRow));
    }
    const projects = $("#projectList");
    if (projects) {
      const list = config.academy.projects || [];
      $("#projects").hidden = !list.length;
      projects.replaceChildren(...list.map((p) => el("li", { class: "project" },
        p.image ? photo(p.image, p.title[lang], p.width || 800, p.height || 600) : null,
        el("h3", {}, p.title[lang]),
        p.text ? el("p", {}, p.text[lang]) : null)));
    }
  }

  /* ---------- teachers / results / news (hidden pages; empty note while lists are empty) ---------- */

  const photo = (src, alt, width, height) =>
    el("img", { src: src.startsWith("http") ? src : ROOT + src, alt, width, height, loading: "lazy", decoding: "async" });

  function renderPeople() {
    const empty = $("#emptyNote");
    const teachers = $("#teacherList");
    const results = $("#resultList");
    const news = $("#newsList");
    let count = null;
    if (teachers) {
      const list = config.teachers || [];
      count = list.length;
      teachers.replaceChildren(...list.map((item) => {
        const media = item.video
          ? el("video", { src: ROOT + item.video, controls: "", preload: "none", playsinline: "", poster: item.photo ? ROOT + item.photo : null })
          : item.photo ? photo(item.photo, "", "600", "750") : null;
        return el("li", { class: "person" },
          media ? el("div", { class: "person__media" }, media) : null,
          el("h2", { class: "h3" }, item.name[lang]),
          el("ul", { class: "tags" }, ...[item.role, item.score].filter(Boolean).map((tag) => el("li", {}, tag[lang]))));
      }));
    }
    if (results) {
      const list = config.results || [];
      count = list.length;
      results.replaceChildren(...list.map((item) => {
        const [main, ...rest] = item.scores || [];
        return el("li", { class: "cert" },
          el("h2", { class: "h3" }, item.name[lang]),
          main ? el("p", { class: "cert__score" }, el("strong", {}, main.value), main.label ? el("span", {}, main.label[lang]) : null) : null,
          rest.length ? el("ul", { class: "cert__sub" }, ...rest.map((score) =>
            el("li", {}, el("strong", {}, score.value), score.label ? el("span", {}, score.label[lang]) : null))) : null,
          item.quote ? el("p", {}, item.quote[lang]) : null,
          item.image ? photo(item.image, item.name[lang], "800", "600") : null);
      }));
    }
    if (news) {
      const list = [...(config.news || [])].sort((a, b) => b.date.localeCompare(a.date));
      count = list.length;
      const fmt = new Intl.DateTimeFormat({ uz: "uz-Latn-UZ", ru: "ru-RU", en: "en-GB" }[lang], { day: "numeric", month: "long", year: "numeric" });
      news.replaceChildren(...list.map((item) => el("li", { class: "news" },
        item.image ? photo(item.image, "", item.width || 800, item.height || 600) : null,
        el("time", { datetime: item.date }, fmt.format(new Date(item.date + "T12:00:00"))),
        el("h2", { class: "h3" }, item.title[lang]),
        item.text ? el("p", {}, item.text[lang]) : null)));
    }
    if (empty && count !== null) empty.hidden = count > 0;
  }

  /* ---------- branches ---------- */

  function googleMapUrl(branch) {
    const query = branch.geo ? branch.geo.lat + "," + branch.geo.lng : branch.address.en;
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
  }

  // the third-party map is requested only after the visitor asks for it
  const openMaps = new Set();

  function mapFrame(branch) {
    const point = branch.geo ? branch.geo.lng + "," + branch.geo.lat : null;
    const params = new URLSearchParams(point ? { ll: point, pt: point, z: "17" } : { mode: "search", text: branch.address.uz, z: "17" });
    params.set("lang", { uz: "uz_UZ", ru: "ru_RU", en: "en_US" }[lang]);
    return el("iframe", { src: "https://yandex.uz/map-widget/v1/?" + params, class: "branch__map", title: t("map.title") + ": " + branch.name[lang], tabindex: "0", allowfullscreen: "" });
  }

  function branchCard(branch, key) {
    const mapLink = (href, text) => el("a", { href, target: "_blank", rel: "noopener", class: "pill" }, icon(ICONS.pin), text);
    const row = (name, ...content) => el("li", {}, icon(ICONS[name]), el("div", {}, ...content));
    const show = openMaps.has(key) ? null : el("button", { type: "button", class: "pill pill--solid", onclick: (e) => {
      openMaps.add(key);
      const frame = mapFrame(branch);
      e.currentTarget.closest(".branch").append(frame);
      e.currentTarget.remove();
      frame.focus({ preventScroll: true });
    } }, icon(ICONS.pin), t("map.show"));
    return el("li", { class: "branch" },
      el("div", { class: "branch__top" }, tile("pin"), branch.academy ? el("span", { class: "branch__tag" }, t("branches.academyTag")) : null),
      el("h2", { class: "h3" }, branch.name[lang]),
      el("ul", { class: "branch__info" },
        row("pin", branch.address[lang]),
        branch.landmark?.[lang] ? row("metro", branch.landmark[lang]) : null,
        row("clock", branch.hours ? branch.hours[lang] : t("branches.hoursUnknown")),
        row("phone",
          branch.centerPhones ? el("p", {}, t("branches.centerPhones")) : null,
          ...branchPhones(branch).map((phone) => el("a", { href: telHref(phone), class: "branch__phone" }, phone)))),
      el("div", { class: "branch__maps" },
        mapLink(googleMapUrl(branch), "Google Maps"),
        branch.mapUrl ? mapLink(branch.mapUrl, "Yandex Maps") : null,
        show),
      openMaps.has(key) ? mapFrame(branch) : null);
  }

  function renderBranches() {
    const list = $("#branchList");
    if (list) list.replaceChildren(...config.branches.map((b, i) => branchCard(b, i)));
    const one = $("#academyBranch");
    if (one) one.replaceChildren(branchCard(academyBranch(), "academy"));
    const mini = $("#branchMini");
    if (mini) mini.replaceChildren(...config.branches.map((b) =>
      el("li", {}, el("a", { href: ROOT + "branches/", class: "bcard" },
        el("span", { class: "bcard__top" }, tile("pin"), b.academy ? el("span", { class: "bcard__tag" }, "Kingdom Academy") : null),
        el("span", { class: "bcard__name" }, b.name[lang]),
        el("span", { class: "bcard__text" }, b.address[lang]),
        el("span", { class: "bcard__meta" }, icon(ICONS.clock), b.hours ? b.hours[lang] : t("branches.hoursUnknown"))))));
  }

  /* ---------- contacts, socials, phones ---------- */

  function socialLinks() {
    const s = config.social;
    return [
      [t("contacts.bot"), s.telegramBot, ICONS.telegramBot],
      [t("contacts.channel"), s.telegram, ICONS.telegram],
      ["Instagram", s.instagram, ICONS.instagram],
    ].filter(([, url]) => url);
  }
  const handle = (url) => "@" + url.split("/").filter(Boolean).pop();

  function renderContacts() {
    $$("[data-phone]").forEach((node) => {
      const phone = phones[node.dataset.phone];
      if (!phone) { node.hidden = true; return; }
      node.href = telHref(phone);
      if (!node.hasAttribute("data-i18n")) node.textContent = phone;
    });

    const address = $("#contacts");
    if (address) {
      const main = config.branches[0];
      address.replaceChildren(...[
        el("p", { class: "phones" }, ...[config.contacts.phone, config.contacts.phone2].filter(Boolean).map((v) => el("a", { href: telHref(v) }, v))),
        config.contacts.email ? el("p", {}, el("a", { href: "mailto:" + config.contacts.email }, config.contacts.email)) : null,
        el("p", {}, main.address[lang])].filter(Boolean));
    }

    const socials = $("#socials");
    if (socials) socials.replaceChildren(...socialLinks().map(([label, url, path]) => {
      const name = label + " " + handle(url);
      return el("li", {}, el("a", { href: url, target: "_blank", rel: "noopener", "aria-label": name, title: name }, icon(path)));
    }));

    const links = $("#contactLinks");
    if (links) links.replaceChildren(...socialLinks().map(([label, url, path]) =>
      el("li", {}, el("a", { href: url, target: "_blank", rel: "noopener" }, icon(path),
        el("span", {}, el("strong", {}, label), el("span", {}, handle(url)))))));

    const telegram = $("#barTelegram");
    if (telegram) {
      telegram.hidden = !config.social.telegram;
      if (config.social.telegram) telegram.href = config.social.telegram;
    }
  }

  function renderFaq() {
    const box = $("#faqList");
    if (!box) return;
    const ids = config.faq[box.dataset.faq] || [];
    const open = $$("details", box).map((d) => d.open);
    const b = academyBranch();
    const values = {
      branches: config.branches.map((x) => x.name[lang] + ": " + x.address[lang]).join("\n"),
      corporatePhone: config.corporate.phone,
      academyAddress: b.address[lang],
      phone: config.contacts.phone,
    };
    box.replaceChildren(...ids.map((id, i) => {
      const item = t("faq.items")[id];
      const answer = item.a.replace(/\{(\w+)\}/g, (all, key) => values[key] ?? all);
      const details = el("details", {}, el("summary", {}, item.q), el("p", {}, answer));
      details.open = open.length ? open[i] : i === 0;   // first visit: show one reply
      return details;
    }));
  }

  function renderCourseOptions() {
    const select = $("#fCourse");
    if (!select) return;
    const current = select.value;
    select.replaceChildren(
      el("option", { value: "" }, t("form.choose")),
      ...config.courseCategories.map((category) =>
        el("optgroup", { label: t("categories." + category) },
          ...coursesIn(category).map((c) => el("option", { value: c.id }, t("courseItems")[c.id].name)))));
    select.value = current;
  }

  /* ---------- meta ---------- */

  const canonical = $('link[rel="canonical"]');
  const baseUrl = canonical ? canonical.href.split("?")[0] : location.href.split("?")[0];

  function renderMeta() {
    const meta = t("pages." + PAGE);
    document.documentElement.lang = lang;
    document.title = meta.title;
    $('meta[name="description"]').content = meta.description;
    $('meta[property="og:title"]').content = meta.title;
    $('meta[property="og:description"]').content = meta.description;
    $('meta[property="og:locale"]').content = t("meta.ogLocale");
    const url = baseUrl + (lang === "uz" ? "" : "?lang=" + lang);
    if (canonical) canonical.href = url;
    $('meta[property="og:url"]').content = url;
  }

  function render() {
    renderMeta();
    $$("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
    $$("[data-i18n-label]").forEach((node) => node.setAttribute("aria-label", t(node.dataset.i18nLabel)));
    $$("[data-i18n-alt]").forEach((node) => { node.alt = t(node.dataset.i18nAlt); });
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    renderFacts();
    renderDirections();
    renderScenes();
    renderCourses();
    renderAcademy();
    renderPeople();
    renderBranches();
    renderContacts();
    renderFaq();
    renderCourseOptions();
    if (form) {
      applyFormDefaults();
      Object.keys(errors).forEach(showError);
      if (sending) $("#submitBtn").textContent = t("form.sending");
      renderResult();
    }
  }

  function setLang(next) {
    if (!LANGS.includes(next)) return;
    lang = next;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage blocked */ }
    const url = new URL(location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url);
    }
    render();
  }

  $$(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));

  /* ---------- mobile menu ---------- */

  const burger = $("#burger");
  const nav = $("#nav");

  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  }

  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      burger.focus();
    }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".header")) setMenu(false); });
  matchMedia("(min-width: 1240px)").addEventListener("change", () => setMenu(false));

  /* ---------- mobile action bar: after the first screen, never over the form or footer ---------- */

  const bar = $("#bar");
  if (bar && "IntersectionObserver" in window) {
    const first = $("main > section");
    const apply = $("#apply");
    const footer = $(".footer");
    const state = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => state.set(entry.target, {
        visible: entry.isIntersecting,
        past: !entry.isIntersecting && entry.boundingClientRect.top < 0,
      }));
      const show = Boolean(state.get(first)?.past) && !state.get(apply)?.visible && !state.get(footer)?.visible;
      bar.hidden = !show;
      document.body.classList.toggle("has-bar", show);
    });
    [first, apply, footer].filter(Boolean).forEach((node) => observer.observe(node));
  }

  /* ---------- form ---------- */

  const form = $("#leadForm");
  const fields = form ? { name: $("#fName"), phone: $("#fPhone") } : {};
  const ERROR_KEYS = { name: "form.errName", phone: "form.errPhone" };

  // page defaults: Academy preselects robotics, the corporate page marks the lead as corporate
  function applyFormDefaults() {
    if (form.dataset.comment) $("#fComment").value = t(form.dataset.comment);
  }

  function phoneDigits(raw) {
    let digits = raw.replace(/\D/g, "");
    // pasted or autofilled full number
    if (digits.startsWith("998") && (raw.trim().startsWith("+") || digits.length >= 12)) digits = digits.slice(3);
    return digits;
  }

  function formatPhone(digits) {
    return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)].filter(Boolean).join(" ");
  }

  function showError(field) {
    const key = errors[field];
    $('[data-error="' + field + '"]').textContent = key ? t(key) : "";
    fields[field].setAttribute("aria-invalid", String(Boolean(key)));
  }

  function setError(field, key) {
    errors[field] = key;
    showError(field);
  }

  function validate() {
    const valid = {
      name: fields.name.value.trim().length >= 2,
      phone: phoneDigits(fields.phone.value).length === 9,
    };
    Object.entries(valid).forEach(([name, ok]) => setError(name, ok ? null : ERROR_KEYS[name]));
    const firstBad = Object.keys(valid).find((name) => !valid[name]);
    if (firstBad) fields[firstBad].focus();
    return !firstBad;
  }

  function buildMessage(data) {
    return [
      t("form.messageHead"),
      t("form.name") + ": " + data.name,
      t("form.phone") + ": " + data.phone,
      data.course ? t("form.course") + ": " + t("courseItems")[data.course].name : null,
      data.comment ? t("form.comment") + ": " + data.comment : null,
    ].filter(Boolean).join("\n");
  }

  function copyText(area, button) {
    const done = () => { button.textContent = t("form.copied"); };
    const legacy = () => {
      area.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { /* unsupported */ }
      button.textContent = t(ok ? "form.copied" : "form.copyFail");
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(area.value).then(done, legacy);
    else legacy();
  }

  function contactButtons() {
    const phone = form.dataset.comment ? config.corporate.phone : config.contacts.phone;
    return [
      el("a", { href: config.social.telegramBot || config.social.telegram, target: "_blank", rel: "noopener", class: "btn btn--accent" }, t("form.telegram")),
      el("a", { href: telHref(phone), class: "btn btn--line" }, t("form.call")),
    ];
  }

  function renderResult() {
    const box = $("#formResult");
    box.hidden = !result;
    form.hidden = Boolean(result) && result.type !== "error";
    if (!result) { box.replaceChildren(); return; }

    const back = el("button", { type: "button", class: "linklike", onclick: () => { result = null; renderResult(); fields.name.focus(); } }, t("form.again"));

    if (result.type === "ok") {
      box.replaceChildren(el("h3", {}, t("form.okTitle")), el("p", {}, t("form.okText")), back);
    } else if (result.type === "error") {
      box.replaceChildren(el("h3", {}, t("form.errTitle")), el("p", {}, t("form.errText")),
        el("div", { class: "result__actions" }, ...contactButtons()));
    } else {
      const area = el("textarea", { readonly: "", rows: "7", "aria-label": t("form.messageLabel") });
      area.value = buildMessage(result.data);
      const copy = el("button", { type: "button", class: "btn btn--line" }, t("form.copy"));
      copy.addEventListener("click", () => copyText(area, copy));
      box.replaceChildren(el("h3", {}, t("form.manualTitle")), el("p", {}, t("form.manualText")), area,
        el("div", { class: "result__actions" }, copy, ...contactButtons()), back);
    }
  }

  function finish(type, data) {
    result = { type, data };
    renderResult();
    $("#formResult").focus({ preventScroll: true });
    $("#formResult").scrollIntoView({ block: "nearest" });
  }

  // form.reset() does not restore values that were set from script
  function resetForm() {
    form.reset();
    $("#fComment").value = "";
    applyFormDefaults();
    if (form.dataset.course && $("#fCourse")) $("#fCourse").value = form.dataset.course;
  }

  if (form) {
    fields.phone.addEventListener("input", () => {
      const input = fields.phone;
      const before = input.value.slice(0, input.selectionStart).replace(/\D/g, "").length;
      const all = input.value.replace(/\D/g, "").length;
      input.value = formatPhone(phoneDigits(input.value).slice(0, 9));
      if (before < all) { // keep the caret in place when editing in the middle
        let pos = 0;
        for (let seen = 0; pos < input.value.length && seen < before; pos++) {
          if (/\d/.test(input.value[pos])) seen++;
        }
        input.setSelectionRange(pos, pos);
      }
    });

    Object.entries(fields).forEach(([name, input]) =>
      input.addEventListener("input", () => { if (errors[name]) setError(name, null); }));

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (sending || !validate()) return;

      // honeypot: bots fill hidden fields; pretend everything went fine
      if ($("#fWebsite").value) { resetForm(); finish("ok"); return; }

      const data = {
        name: fields.name.value.trim(),
        phone: "+998" + phoneDigits(fields.phone.value),
        course: $("#fCourse") ? $("#fCourse").value : "",
        format: $("#fFormat").value,
        comment: $("#fComment").value.trim(),
        lang,
        source: "website",
      };

      if (!config.LEAD_ENDPOINT) { finish("manual", data); return; }

      const button = $("#submitBtn");
      sending = true;
      button.disabled = true;
      button.textContent = t("form.sending");
      result = null;
      renderResult();

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      let ok = false;
      try {
        const response = await fetch(config.LEAD_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
          signal: controller.signal,
        });
        ok = response.ok;
      } catch (e) {
        ok = false;
      }
      clearTimeout(timer);
      sending = false;
      button.disabled = false;
      button.textContent = t("form.submit");
      if (ok) resetForm();
      finish(ok ? "ok" : "error", data);
    });
  }

  // old one-page anchors
  if (PAGE === "home" && location.hash === "#corporate") location.replace(ROOT + "corporate/");

  render();

  // a course chosen elsewhere (?course=ielts) or the page default (Academy → robotics)
  const wantedCourse = new URLSearchParams(location.search).get("course") || (form && form.dataset.course);
  if (wantedCourse && config.courses.some((c) => c.id === wantedCourse)) pickCourse(wantedCourse);
})();
