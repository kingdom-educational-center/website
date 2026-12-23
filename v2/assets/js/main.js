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

  function money(value) {
    const separator = lang === "en" ? "," : "\u00a0";
    const number = String(value).replace(/\B(?=(\d{3})+(?!\d))/g, separator);
    const suffix = t("money.suffix");
    return number + "\u00a0" + suffix;
  }

  const telHref = (phone) => "tel:" + phone.replace(/[^\d+]/g, "");
  const external = (href, text, cls) => el("a", { href, target: "_blank", rel: "noopener", class: cls || "" }, text);

  /* ---------- rendering ---------- */

  const FORMATS = ["group", "mini", "individual"];
  const EMOJI = {
    "general-english": "💬", ielts: "🎯", russian: "📖", chinese: "🐼", german: "🥨", turkish: "☕",
    math: "📐", "english-kids": "🧸", "math-kids": "🧮", pochemuchka: "💡", prodlyonka: "🎒", chess: "♟️",
  };
  const WHY_ICONS = ["🎓", "👥", "🎯", "📈", "🧸", "🗓️"];
  const icon = (id, fallback) => el("span", { class: "emoji", "aria-hidden": "true" }, EMOJI[id] || fallback);

  let category = "all";
  let format = "group";
  let selected = null; // course id picked from the hero chips

  function renderStats() {
    const stats = {
      graduates: config.stats.graduates,
      subjects: String(config.courses.length),
      formats: "3",
      days: config.stats.days[lang],
    };
    $("#stats").replaceChildren(...Object.entries(stats).map(([key, value]) =>
      el("div", { class: "stat" }, el("dt", {}, t("stats." + key)), el("dd", {}, value))));
  }

  function renderChips() {
    $("#chips").replaceChildren(...config.courses.map((course) =>
      el("li", {}, el("button", {
        type: "button", class: "chip chip--" + course.category, "data-course": course.id,
        "aria-pressed": String(course.id === selected), onclick: () => pickSubject(course),
      }, icon(course.id, course.icon), t("courseItems")[course.id].name))));
  }

  function renderWhy() {
    $("#whyList").replaceChildren(...t("why.items").map((item, i) => {
      const card = el("li", { class: "tile tile--" + (i + 1) + " reveal" },
        el("span", { class: "tile__icon", "aria-hidden": "true" }, WHY_ICONS[i]),
        el("h3", {}, item.title),
        el("p", {}, item.text));
      if (i === 0) {
        card.append(el("div", { class: "tile__extra" },
          el("p", { class: "tile__badge" }, t("why.badge")),
          el("ul", {}, ...FORMATS.map((f) => {
            const min = Math.min(...config.courses.map((c) => c.prices[f]));
            return el("li", {}, el("span", {}, t("formats." + f)), el("strong", {}, t("why.from").replace("{price}", money(min))));
          }))));
      }
      return card;
    }));
  }

  function renderHow() {
    $("#howList").replaceChildren(...t("how.items").map((item, i) =>
      el("li", { class: "reveal" },
        el("span", { class: "how__num", "aria-hidden": "true" }, String(i + 1)),
        el("h3", {}, item.title),
        el("p", {}, item.text))));
  }

  /* ---------- course explorer ---------- */

  function renderControls() {
    $("#tabs").replaceChildren(...["all", ...config.categories].map((id) =>
      el("button", {
        type: "button", class: "tab tab--" + id, "data-category": id, "aria-pressed": String(id === category),
        onclick: () => { category = id; selected = null; updateExplorer(); },
      }, id === "all" ? t("courses.all") : t("categories." + id))));
    $("#formats").replaceChildren(...FORMATS.map((id) =>
      el("button", {
        type: "button", "data-format": id, "aria-pressed": String(id === format),
        onclick: () => { format = id; updateExplorer(); },
      }, t("formats." + id))));
  }

  function renderCourses() {
    $("#courseList").replaceChildren(...config.courses.map((course) => {
      const info = t("courseItems")[course.id];
      return el("li", { class: "course course--" + course.category, "data-course": course.id },
        el("div", { class: "course__head" }, icon(course.id, course.icon),
          el("span", { class: "course__tag" }, t("categories." + course.category))),
        el("h3", {}, info.name),
        el("p", { class: "course__desc" }, info.desc),
        el("p", { class: "course__price" }, el("strong", {}), el("span", {}, t("courses.perMonth"))),
        el("a", { href: "#apply", class: "btn btn--soft", "aria-label": t("courses.choose") + ": " + info.name,
          onclick: () => { $("#fCourse").value = course.id; $("#fFormat").value = format; setError("course", null); } }, t("courses.choose")));
    }));
  }

  // updates pressed states, visibility and prices without rebuilding the cards
  function updateExplorer() {
    $$("#tabs button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.category === category)));
    $$("#formats button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.format === format)));
    $$("#chips button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.course === selected)));
    let shown = 0;
    $$("#courseList .course").forEach((card) => {
      const course = config.courses.find((c) => c.id === card.dataset.course);
      card.hidden = category !== "all" && course.category !== category;
      if (!card.hidden) shown++;
      card.classList.toggle("is-selected", course.id === selected);
      $(".course__price strong", card).textContent = money(course.prices[format]);
    });
    $("#explorerStatus").textContent = t("formats." + format) + " — " + shown;
  }

  function pickSubject(course) {
    selected = course.id;
    category = course.category;
    updateExplorer();
    const card = $('#courseList [data-course="' + course.id + '"]');
    card.setAttribute("tabindex", "-1");
    card.focus({ preventScroll: true });
    // show the section from the top if the card fits there, otherwise centre the card
    const section = $("#courses");
    const fits = card.getBoundingClientRect().bottom - section.getBoundingClientRect().top < window.innerHeight;
    (fits ? section : card).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: fits ? "start" : "center" });
  }

  function renderPrices() {
    $("#priceRows").replaceChildren(...config.courses.map((course) =>
      el("tr", {},
        el("th", { scope: "row" }, t("courseItems")[course.id].name),
        ...FORMATS.map((f) =>
          el("td", { "data-label": t("formats." + f) }, money(course.prices[f]))))));
  }

  function renderCourseOptions() {
    const select = $("#fCourse");
    const current = select.value;
    select.replaceChildren(
      el("option", { value: "" }, t("form.choose")),
      ...config.categories.map((category) =>
        el("optgroup", { label: t("categories." + category) },
          ...config.courses.filter((c) => c.category === category).map((c) =>
            el("option", { value: c.id }, t("courseItems")[c.id].name)))));
    select.value = current;
  }

  function renderContacts() {
    const c = config.contacts;
    $("#branchList").replaceChildren(...config.branches.map((b) =>
      el("article", { class: "card branch reveal" },
        el("h3", {}, b.name[lang]),
        el("dl", {},
          el("dt", {}, t("contacts.address")), el("dd", {}, b.address[lang]),
          el("dt", {}, t("contacts.hours")), el("dd", {}, b.hours[lang]),
          el("dt", {}, t("contacts.phone")), el("dd", {}, el("a", { href: telHref(b.phone) }, b.phone))),
        external(b.mapUrl, t("contacts.map"), "btn btn--ghost"))));

    // missing values are simply not rendered
    const row = (label, link) => el("li", {}, el("span", {}, label), link);
    const phone = (value) => value && row(t("contacts.phone"), el("a", { href: telHref(value) }, value));
    const social = (label, url) => url && row(label, external(url, "@" + url.split("/").filter(Boolean).pop()));
    $$("[data-contacts]").forEach((list) => list.replaceChildren(...[
      phone(c.phone),
      phone(c.phone2),
      social("Telegram", c.telegram),
      social(t("contacts.bot"), c.telegramBot),
      social("Instagram", c.instagram),
      c.email && row(t("contacts.email"), el("a", { href: "mailto:" + c.email }, c.email)),
    ].filter(Boolean)));

    $("#fab").href = c.telegramBot || c.telegram;
    $("#fabCall").href = telHref(c.phone);
  }

  function renderFaq() {
    const open = $$("#faqList details").map((d) => d.open);
    $("#faqList").replaceChildren(...t("faq.items").map((item, i) => {
      const details = el("details", { class: "reveal" }, el("summary", {}, item.q), el("p", {}, item.a));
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
  }

  function render() {
    renderMeta();
    $$("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
    $$("[data-i18n-label]").forEach((node) => node.setAttribute("aria-label", t(node.dataset.i18nLabel)));
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    renderStats();
    renderChips();
    renderWhy();
    renderHow();
    renderControls();
    renderCourses();
    updateExplorer();
    renderPrices();
    renderCourseOptions();
    renderContacts();
    renderFaq();
    Object.keys(errors).forEach(showError);
    if (sending) $("#submitBtn").textContent = t("form.sending");
    renderResult();
    observeReveals();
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

  /* ---------- reveal on scroll ---------- */

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const observer = !reduceMotion && "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }), { rootMargin: "0px 0px -40px 0px" })
    : null;

  let rendered = false;
  function observeReveals() {
    if (!observer) return;
    $$(".reveal:not(.is-visible)").forEach((node) => {
      // after a language switch, do not replay the animation
      if (rendered && node.getBoundingClientRect().top < window.innerHeight) {
        node.classList.add("is-visible");
      } else {
        node.classList.add("will-reveal");
        observer.observe(node);
      }
    });
    rendered = true;
  }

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
  $$(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));

  /* ---------- form ---------- */

  const form = $("#leadForm");
  const fields = { name: $("#fName"), phone: $("#fPhone"), course: $("#fCourse") };
  const ERROR_KEYS = { name: "form.errName", phone: "form.errPhone", course: "form.errCourse" };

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
      course: fields.course.value !== "",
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
      t("form.course") + ": " + t("courseItems")[data.course].name,
      t("form.format") + ": " + t("formats." + data.format),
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
      external(config.contacts.telegramBot || config.contacts.telegram, t("form.telegram"), "btn btn--gold"),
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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !validate()) return;

    // honeypot: bots fill hidden fields; pretend everything went fine
    if ($("#fWebsite").value) { form.reset(); finish("ok"); return; }

    const data = {
      name: fields.name.value.trim(),
      phone: "+998" + phoneDigits(fields.phone.value),
      course: fields.course.value,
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
    if (ok) form.reset();
    finish(ok ? "ok" : "error", data);
  });

  /* ---------- "prices" links open the table ---------- */

  const priceBox = $("#prices");
  $$('a[href="#prices"]').forEach((a) => a.addEventListener("click", () => { priceBox.open = true; }));
  if (location.hash === "#prices") priceBox.open = true;

  // hide the floating buttons over the hero and the form so they never cover chips or inputs
  if ("IntersectionObserver" in window) {
    const onScreen = new Set();
    const fabObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => onScreen[e.isIntersecting ? "add" : "delete"](e.target));
      $("#fabs").classList.toggle("is-hidden", onScreen.size > 0);
    }, { rootMargin: "-20% 0px -20% 0px" });
    [$(".hero__panel"), $(".form-card")].forEach((node) => fabObserver.observe(node));
  }

  $("#year").textContent = new Date().getFullYear();
  render();
})();
