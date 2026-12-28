(function () {
  "use strict";

  const config = window.KINGDOM_CONFIG;
  const I18N = window.KINGDOM_I18N;
  const LANGS = ["uz", "ru", "en"];
  const STORAGE_KEY = "kingdom.lang";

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
      if (key === "class") node.className = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value);
    });
    node.append(...children.filter((c) => c != null));
    return node;
  }

  const telHref = (phone) => "tel:" + phone.replace(/[^\d+]/g, "");
  const external = (href, text, cls) => el("a", { href, target: "_blank", rel: "noopener", class: cls || "" }, text);

  /* ---------- rendering ---------- */

  const ICONS = {
    telegramBot: "M7 9h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2M12 9V5M12 4h.01M9 14h.01M15 14h.01",
    telegram: "M21 4 3 11l6 2 2 6 3-4 5 4zM9 13l12-9",
    instagram: "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M17.5 6.5h.01",
    pin: "M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
    chevron: "M9 5l7 7-7 7",
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2",
    metro: "M7 3h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M5 10h14M9 13.5h.01M15 13.5h.01M8 21l2-4M16 21l-2-4",
    phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
    // course categories
    languages: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9",
    kids: "M4 13h7v7H4zM13 13h7v7h-7zM8.5 4h7v7h-7z",
    exams: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12M8.5 14 7 21l5-2.5 5 2.5-1.5-7M9.5 9l1.8 1.800L14.8 7.3",
    exact: "M17 6V4H6l7 8-7 8h11v-2",
    // lesson formats
    group: "M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6.5 20v-1.500a5.5 5.5 0 0 1 11 0V20M5 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4M19 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4M2 18a3.5 3.5 0 0 1 3.5-3.500M22 18a3.5 3.5 0 0 0-3.5-3.5",
    mini: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M3 20v-1a6 6 0 0 1 12 0v1M16 4.500a3.5 3.5 0 0 1 0 6.500M18 13.500a6 6 0 0 1 3 5V20",
    individual: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M5 21v-1a7 7 0 0 1 14 0v1",
  };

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

  // only numbers that follow from config.js
  function stats(keys) {
    const values = {
      graduates: config.company.graduates,
      courses: config.courses.length,
      branches: config.branches.length,
    };
    return keys.filter((key) => values[key]).map((key) => [key, String(values[key])]);
  }

  function renderStats() {
    const item = (value, label) => el("li", {}, el("strong", {}, value), el("span", {}, label));
    $("#statList").replaceChildren(...stats(["graduates", "courses", "branches"]).map(([key, value]) => item(value, t("stats." + key))));
  }

  const languageCount = () => new Set(config.courses.map((c) => c.language).filter(Boolean)).size;

  // short facts of the "about" block; graduates stay in the hero only
  function renderFacts() {
    const facts = [
      [config.company.since, t("about.since")],
      [config.branches.length, t("about.branches")],
      [languageCount(), t("about.languages")],
    ];
    $("#factList").replaceChildren(...facts.map(([value, label]) =>
      el("li", {}, el("strong", {}, String(value)), el("span", {}, label))));
  }

  const coursesIn = (category) => config.courses.filter((c) => c.category === category);

  function pickCourse(id) {
    $("#fCourse").value = id;
    $("#fComment").value = ""; // a picked course replaces an earlier corporate request
    if (result) { result = null; renderResult(); }
  }

  let tab = "all"; // "all", a category id, or "corporate"

  function renderCourses() {
    const corporate = tab === "corporate";
    $$("#courseTabs [role=tab]").forEach((button) => {
      const selected = button.dataset.tab === tab;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    $("#coursesPanel").hidden = corporate;
    $("#corporatePanel").hidden = !corporate;
    if (!corporate) $("#coursesPanel").setAttribute("aria-labelledby", "tab-" + tab);

    // biggest categories sit side by side
    const categories = [...config.courseCategories]
      .filter((category) => tab === "all" || category === tab)
      .sort((a, b) => coursesIn(b).length - coursesIn(a).length);
    const plural = new Intl.PluralRules(lang);
    const countLabel = (n) => n + " " + (t("courses.count")[plural.select(n)] || t("courses.count").other);
    $("#courseList").replaceChildren(...(corporate ? [] : categories).map((category) =>
      el("article", { class: "cgroup" },
        el("header", { class: "cgroup__head" },
          el("span", { class: "tile", "aria-hidden": "true" }, icon(ICONS[category])),
          el("h3", {}, t("categories." + category)),
          el("span", { class: "count" }, countLabel(coursesIn(category).length))),
        el("ul", { class: "clist" }, ...coursesIn(category).map((course) => {
          const info = t("courseItems")[course.id];
          const go = el("span", { class: "course__go", "aria-hidden": "true" }, icon(ICONS.chevron));
          return el("li", {},
            el("a", { href: "#lead", class: "course", "data-course": course.id, onclick: () => pickCourse(course.id),
              "aria-label": info.name + " — " + t("courses.enroll").toLowerCase(), "aria-describedby": "desc-" + course.id },
              el("span", { class: "course__text" },
                el("span", { class: "course__name" }, info.name),
                el("span", { class: "course__desc", id: "desc-" + course.id }, info.desc)),
              go));
        })))));
    $("#formatList").replaceChildren(...["group", "mini", "individual"].map((f) =>
      el("li", {},
        el("span", { class: "tile", "aria-hidden": "true" }, icon(ICONS[f])),
        el("div", {}, el("h4", {}, t("formats." + f + ".name")), el("p", {}, t("formats." + f + ".text"))))));
  }

  function selectTab(next) {
    tab = next;
    renderCourses();
    const list = $("#courseTabs");
    const button = $("#tab-" + next);
    // keep the chosen tab visible in the scrolling row without moving the page
    const box = list.getBoundingClientRect();
    const own = button.getBoundingClientRect();
    if (own.left < box.left) list.scrollLeft -= box.left - own.left + 8;
    else if (own.right > box.right) list.scrollLeft += own.right - box.right + 8;
  }

  $("#courseTabs").addEventListener("click", (e) => {
    const button = e.target.closest("[role=tab]");
    if (button) selectTab(button.dataset.tab);
  });
  $("#courseTabs").addEventListener("keydown", (e) => {
    const buttons = $$("#courseTabs [role=tab]");
    const at = buttons.indexOf(e.target);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 }[e.key];
    if (at < 0 || to === undefined) return;
    e.preventDefault();
    const button = buttons[(to + buttons.length) % buttons.length];
    button.focus({ preventScroll: true });
    selectTab(button.dataset.tab);
  });

  // the fade that hints at more tabs goes away at the end of the row
  function markTabsEnd() {
    const list = $("#courseTabs");
    list.classList.toggle("is-end", list.scrollLeft + list.clientWidth >= list.scrollWidth - 4);
  }
  $("#courseTabs").addEventListener("scroll", markTabsEnd, { passive: true });
  window.addEventListener("resize", markTabsEnd);

  // old #corporate links open the companies tab (no element has that id, so the tabs stay in view)
  function openFromHash() {
    if (location.hash !== "#corporate") return;
    selectTab("corporate");
    $("#courses").scrollIntoView();
  }
  window.addEventListener("hashchange", openFromHash);

  const photo = (src, alt, width, height) =>
    el("img", { src, alt, width, height, loading: "lazy", decoding: "async" });

  // both sections stay hidden until config.js has real entries
  function renderTeachers() {
    const list = config.teachers || [];
    $("#teachers").hidden = !list.length;
    $("#teacherList").replaceChildren(...list.map((item) => {
      const media = item.video
        ? el("video", { src: item.video, controls: "", preload: "none", playsinline: "", ...(item.photo ? { poster: item.photo } : {}) })
        : item.photo ? photo(item.photo, "", "600", "750") : null;
      const tags = [item.role, item.score].filter(Boolean).map((tag) => el("li", {}, tag[lang]));
      return el("li", { class: "person" },
        el("div", { class: "person__media" }, media),
        el("h3", {}, item.name[lang]),
        el("ul", { class: "tags" }, ...tags));
    }));
  }

  // the first score of an entry is shown large, the rest as sub-scores
  function renderResults() {
    const list = config.results || [];
    $("#results").hidden = !list.length;
    $("#resultList").replaceChildren(...list.map((item) => {
      const [main, ...rest] = item.scores || [];
      return el("li", { class: "cert" },
        el("h3", {}, item.name[lang]),
        main ? el("p", { class: "cert__score" }, el("strong", {}, main.value), main.label ? el("span", {}, main.label[lang]) : null) : null,
        rest.length ? el("ul", { class: "cert__sub" }, ...rest.map((score) =>
          el("li", {}, el("strong", {}, score.value), score.label ? el("span", {}, score.label[lang]) : null))) : null,
        item.quote ? el("p", {}, item.quote[lang]) : null,
        item.image ? photo(item.image, item.name[lang], "800", "600") : null);
    }));
  }

  // the photo grid stays hidden until config.gallery has entries
  function renderGallery() {
    const list = config.gallery || [];
    $("#galleryList").hidden = !list.length;
    $("#galleryList").replaceChildren(...list.map((item) =>
      el("li", {}, photo(item.src, item.alt[lang], item.width, item.height))));
  }

  function googleMapUrl(branch) {
    const query = branch.geo ? branch.geo.lat + "," + branch.geo.lng : branch.address.en;
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
  }

  // third-party map is requested only after the visitor asks for it
  const openMaps = new Set();

  function mapFrame(branch) {
    const point = branch.geo ? branch.geo.lng + "," + branch.geo.lat : null;
    const params = new URLSearchParams(point ? { ll: point, pt: point, z: "17" } : { mode: "search", text: branch.address.uz, z: "17" });
    params.set("lang", { uz: "uz_UZ", ru: "ru_RU", en: "en_US" }[lang]);
    return el("iframe", { src: "https://yandex.uz/map-widget/v1/?" + params, class: "branch__map", title: t("map.title") + ": " + branch.name[lang], tabindex: "0", allowfullscreen: "" });
  }

  function mapButton(branch, i) {
    return el("button", { type: "button", class: "pill branch__show", onclick: (e) => {
      openMaps.add(i);
      const frame = mapFrame(branch);
      e.currentTarget.closest(".branch").append(frame);
      e.currentTarget.remove();
      frame.focus({ preventScroll: true });
    } }, icon(ICONS.pin), t("map.show"));
  }

  const branchPhones = (branch) =>
    (branch.centerPhones ? [config.contacts.phone, config.contacts.phone2] : [branch.phone]).filter(Boolean);

  function renderBranches() {
    const mapLink = (href, text) => el("a", { href, target: "_blank", rel: "noopener", class: "pill" }, icon(ICONS.pin), text);
    const row = (name, ...content) => el("li", {}, icon(ICONS[name]), el("div", {}, ...content));
    $("#branchList").replaceChildren(...config.branches.map((branch, i) =>
      el("li", { class: "branch" },
        el("h3", {}, branch.name[lang]),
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
          openMaps.has(i) ? null : mapButton(branch, i)),
        openMaps.has(i) ? mapFrame(branch) : null)));
  }

  function renderCourseOptions() {
    const select = $("#fCourse");
    const current = select.value;
    select.replaceChildren(
      el("option", { value: "" }, t("form.choose")),
      ...config.courseCategories.map((category) =>
        el("optgroup", { label: t("categories." + category) },
          ...config.courses.filter((c) => c.category === category).map((c) =>
            el("option", { value: c.id }, t("courseItems")[c.id].name)))));
    select.value = current;
  }

  // missing values are simply not rendered
  function renderContacts() {
    const c = config.contacts;
    const phones = [c.phone, c.phone2].filter(Boolean);
    const s = config.social;
    const socials = [
      [t("contacts.bot"), s.telegramBot, ICONS.telegramBot],
      [t("contacts.channel"), s.telegram, ICONS.telegram],
      ["Instagram", s.instagram, ICONS.instagram],
    ].filter(([, url]) => url);
    const handle = (url) => "@" + url.split("/").filter(Boolean).pop();

    $("#contacts").replaceChildren(...[
      el("p", { class: "phones" }, ...phones.map((value) => el("a", { href: telHref(value) }, value))),
      c.email ? el("p", {}, el("a", { href: "mailto:" + c.email }, c.email)) : null,
    ].filter(Boolean));

    $("#socials").replaceChildren(...socials.map(([label, url, path]) => {
      const name = label + " " + handle(url);
      return el("li", {}, el("a", { href: url, target: "_blank", rel: "noopener", "aria-label": name, title: name }, icon(path)));
    }));

    $("#faqContact").replaceChildren(t("form.call") + ": ", el("a", { href: telHref(c.phone) }, c.phone));

    $("#heroCall").href = telHref(c.phone);
    $("#barCall").href = telHref(c.phone);
    $("#barTelegram").hidden = !s.telegram;
    if (s.telegram) $("#barTelegram").href = s.telegram;

    $("#corpCall").href = telHref(config.corporate.phone);
    $("#corpCall").textContent = config.corporate.phone;
    $("#formatCall").href = telHref(c.phone);
    $("#formatCall").textContent = c.phone;
    $("#formCall").href = telHref(c.phone);
    $("#formCall").textContent = c.phone;

    $("#headerCall").href = telHref(c.phone);
    $("#headerCall").textContent = c.phone;
  }

  function renderFaq() {
    const open = $$("#faqList details").map((d) => d.open);
    const values = {
      branches: config.branches.map((b) => b.name[lang] + ": " + b.address[lang]).join("\n"),
      corporatePhone: config.corporate.phone,
    };
    $("#faqList").replaceChildren(...config.faq.map((id, i) => {
      const item = t("faq.items")[id];
      const answer = item.a.replace(/\{(\w+)\}/g, (all, key) => values[key] ?? all);
      const details = el("details", {}, el("summary", {}, item.q), el("p", {}, answer));
      details.open = Boolean(open[i]);
      return details;
    }));
  }

  function renderMeta() {
    const meta = t("meta");
    document.documentElement.lang = lang;
    document.title = meta.title;
    $('meta[name="description"]').content = meta.description;
    $('meta[property="og:title"]').content = meta.title;
    $('meta[property="og:description"]').content = meta.description;
    $('meta[property="og:locale"]').content = meta.ogLocale;
    const url = config.SITE_URL + (lang === "uz" ? "" : "?lang=" + lang);
    $('link[rel="canonical"]').href = url;
    $('meta[property="og:url"]').content = url;
  }

  function render() {
    renderMeta();
    $$("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
    $$("[data-i18n-label]").forEach((node) => node.setAttribute("aria-label", t(node.dataset.i18nLabel)));
    $$("[data-i18n-alt]").forEach((node) => { node.alt = t(node.dataset.i18nAlt); });
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    renderStats();
    renderFacts();
    renderCourses();
    renderTeachers();
    renderResults();
    renderGallery();
    renderBranches();
    renderCourseOptions();
    renderContacts();
    renderFaq();
    Object.keys(errors).forEach(showError);
    if (sending) $("#submitBtn").textContent = t("form.sending");
    renderResult();
    markTabsEnd();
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

  /* ---------- floating action (mobile) ---------- */

  // shown only once the hero is left behind, and never on top of the form
  if ("IntersectionObserver" in window) {
    const visible = new Map();
    const past = new Map();
    const watched = [$("#heroActions"), $("#apply"), $(".footer"), $(".hero")];
    const [actions, apply, footer, hero] = watched;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        visible.set(entry.target, entry.isIntersecting);
        past.set(entry.target, !entry.isIntersecting && entry.boundingClientRect.top < 0);
      });
      $("#fab").hidden = !past.get(actions) || visible.get(apply) || visible.get(footer);
      $("#toTop").hidden = !past.get(actions) || visible.get(apply);
      const showBar = Boolean(past.get(hero)) && !visible.get(apply);
      $("#bar").hidden = !showBar;
      document.body.classList.toggle("has-bar", showBar);
    });
    watched.forEach((node) => observer.observe(node));
  }

  $("#toTop").addEventListener("click", () => {
    window.scrollTo(0, 0);
    $(".header .brand").focus({ preventScroll: true });
  });

  /* ---------- mobile menu ---------- */

  const burger = $("#burger");
  const nav = $("#nav");

  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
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
  matchMedia("(min-width: 1080px)").addEventListener("change", () => setMenu(false));
  $$(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));

  /* ---------- form ---------- */

  const form = $("#leadForm");
  const fields = { name: $("#fName"), phone: $("#fPhone") };
  const ERROR_KEYS = { name: "form.errName", phone: "form.errPhone" };

  function phoneDigits(raw) {
    let digits = raw.replace(/\D/g, "");
    // pasted or autofilled full number
    if (digits.startsWith("998") && (raw.trim().startsWith("+") || digits.length >= 12)) digits = digits.slice(3);
    return digits;
  }

  function formatPhone(digits) {
    return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)].filter(Boolean).join(" ");
  }

  fields.phone.addEventListener("input", () => {
    const input = fields.phone;
    const before = input.value.slice(0, input.selectionStart).replace(/\D/g, "").length;
    const all = input.value.replace(/\D/g, "").length;
    const digits = phoneDigits(input.value).slice(0, 9);
    input.value = formatPhone(digits);
    if (before < all) { // keep the caret in place when editing in the middle
      let pos = 0;
      for (let seen = 0; pos < input.value.length && seen < before; pos++) {
        if (/\d/.test(input.value[pos])) seen++;
      }
      input.setSelectionRange(pos, pos);
    }
  });

  function showError(field) {
    const key = errors[field];
    $('[data-error="' + field + '"]').textContent = key ? t(key) : "";
    fields[field].setAttribute("aria-invalid", String(Boolean(key)));
  }

  function setError(field, key) {
    errors[field] = key;
    showError(field);
  }

  Object.entries(fields).forEach(([name, input]) =>
    input.addEventListener("input", () => { if (errors[name]) setError(name, null); }));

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
    return [
      external(config.social.telegramBot || config.social.telegram, t("form.telegram"), "btn btn--accent"),
      el("a", { href: telHref(config.contacts.phone), class: "btn btn--ghost" }, t("form.call")),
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
      const copy = el("button", { type: "button", class: "btn btn--ghost" }, t("form.copy"));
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

  // form.reset() does not restore a hidden input that was set from script
  function resetForm() {
    form.reset();
    $("#fComment").value = "";
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !validate()) return;

    // honeypot: bots fill hidden fields; pretend everything went fine
    if ($("#fWebsite").value) { resetForm(); finish("ok"); return; }

    const data = {
      name: fields.name.value.trim(),
      phone: "+998" + phoneDigits(fields.phone.value),
      course: $("#fCourse").value,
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

  // the lead says it is corporate through the comment; the payload stays the same
  $("#corpApply").addEventListener("click", () => {
    if (result) { result = null; renderResult(); }
    $("#fComment").value = t("corporate.comment");
  });

  $("#year").textContent = new Date().getFullYear();
  render();
  openFromHash();
})();
