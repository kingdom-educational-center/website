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

  const ARROW = "M5 12h14M13 6l6 6-6 6";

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

  function renderTrust() {
    $("#trustList").replaceChildren(...t("hero.trust").map((text) =>
      el("li", {}, text.replace("{graduates}", config.graduates))));
  }

  function renderMethod() {
    $("#methodList").replaceChildren(...t("method.items").map((item, i) =>
      el("li", {},
        el("span", { class: "method__num", "aria-hidden": "true" }, String(i + 1)),
        el("h3", {}, item.title),
        el("p", {}, item.text))));
  }

  function renderCourses() {
    $("#courseList").replaceChildren(...config.categories.map((category) =>
      el("div", { class: "cgroup" },
        el("h3", {}, t("categories." + category)),
        el("ul", { class: "clist" }, ...config.courses.filter((c) => c.category === category).map((course) => {
          const info = t("courseItems")[course.id];
          const size = course.mono.length > 3 ? " mono--long" : /[∑♞?中]/.test(course.mono) ? " mono--symbol" : "";
          return el("li", {},
            el("a", { href: "#lead", class: "course", "data-course": course.id,
              onclick: () => { $("#fCourse").value = course.id; setError("course", null); } },
              el("span", { class: "mono" + size, "aria-hidden": "true" }, course.mono),
              el("span", { class: "course__body" },
                el("span", { class: "course__name" }, info.name),
                el("span", { class: "course__desc" }, info.desc)),
              icon(ARROW)));
        })))));
    $("#formatList").replaceChildren(...["group", "mini", "individual"].map((f) =>
      el("li", {}, el("h3", {}, t("formats." + f + ".name")), el("p", {}, t("formats." + f + ".text")))));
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

  // missing values are simply not rendered
  function renderContacts() {
    const c = config.contacts;
    const phones = [c.phone, c.phone2].filter(Boolean);
    const socials = [
      [t("contacts.bot"), c.telegramBot],
      [t("contacts.channel"), c.telegram],
      ["Instagram", c.instagram],
    ].filter(([, url]) => url);
    const handle = (url) => "@" + url.split("/").filter(Boolean).pop();
    const phoneLink = (value) => el("a", { href: telHref(value) }, value);

    $("#contacts").replaceChildren(...[
      el("p", { class: "phones" }, ...phones.map(phoneLink)),
      el("ul", { class: "socials" }, ...socials.map(([label, url]) =>
        el("li", {}, el("span", {}, label), external(url, handle(url))))),
      ...config.branches.map((branch) => el("div", { class: "place" },
        config.branches.length > 1 ? el("p", { class: "place__name" }, branch.name[lang]) : null,
        el("p", {}, branch.address[lang]),
        el("p", {}, branch.landmark?.[lang] ? el("span", {}, branch.landmark[lang]) : null, el("span", {}, branch.hours[lang])),
        config.branches.length > 1 && branch.phone ? el("p", {}, phoneLink(branch.phone)) : null,
        external(branch.mapUrl, t("contacts.map"), "maplink"))),
      c.email ? el("p", {}, el("a", { href: "mailto:" + c.email }, c.email)) : null,
    ].filter(Boolean));

    $("#footerContacts").replaceChildren(
      ...phones.map((value) => el("li", {}, phoneLink(value))),
      ...[["Telegram", c.telegram], ["Instagram", c.instagram]].filter(([, url]) => url)
        .map(([label, url]) => el("li", {}, external(url, label))));

    $("#lifeLinks").replaceChildren(...[["Telegram", c.telegram], ["Instagram", c.instagram]]
      .filter(([, url]) => url).map(([label, url]) => external(url, label, "btn btn--ghost")));

    $("#headerCall").href = telHref(c.phone);
  }

  function renderFaq() {
    const open = $$("#faqList details").map((d) => d.open);
    $("#faqList").replaceChildren(...t("faq.items").map((item, i) => {
      const details = el("details", {}, el("summary", {}, item.q), el("p", {}, item.a));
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
    $$("[data-i18n-alt]").forEach((node) => { node.alt = t(node.dataset.i18nAlt); });
    $$("[data-i18n-label]").forEach((node) => node.setAttribute("aria-label", t(node.dataset.i18nLabel)));
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    renderTrust();
    renderMethod();
    renderCourses();
    renderCourseOptions();
    renderContacts();
    renderFaq();
    Object.keys(errors).forEach(showError);
    if (sending) $("#submitBtn").textContent = t("form.sending");
    renderResult();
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

  // shown only once the hero buttons are gone, and never on top of the form or footer
  if ("IntersectionObserver" in window) {
    const visible = new Map();
    let pastHero = false;
    const watched = [$("#heroActions"), $("#apply"), $(".footer")];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        visible.set(entry.target, entry.isIntersecting);
        if (entry.target === watched[0]) pastHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      });
      $("#fab").hidden = !pastHero || visible.get(watched[1]) || visible.get(watched[2]);
    });
    watched.forEach((node) => observer.observe(node));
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
      t("form.format") + ": " + t("formats." + data.format + ".name"),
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

  $("#year").textContent = new Date().getFullYear();
  render();
})();
