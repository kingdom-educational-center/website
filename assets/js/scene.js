/* Logotip belgisi (logo.svg dagi aniq yoʻl) hajmli koʻrinishda (canvas, kutubxonasiz) va bosh sahifadagi scroll sahnalari.
 * Bezak: matnlar HTML da. JS ishlamasa SVG belgi va oddiy bloklar koʻrinadi. */
(function () {
  "use strict";

  const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RAD = Math.PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 4);

  /* ---------- geometry: the exact Kingdom mark from assets/img/logo.svg ---------- */

  // same path data and transform (scale .9 about the centre of the 48×48 icon) as the logo file
  const MARK = [
    [[24, 6.68], [44, 18.23], [44, 29.77], [24, 41.32], [4, 29.77], [4, 18.23], [24, 6.68]],
    [[14, 12.45], [44, 29.77]], [[4, 18.23], [34, 35.55]], [[34, 12.45], [14, 24]], [[34, 24], [14, 35.55]],
  ];
  const at = (x, y) => [(x - 24) * 0.9, (y - 24) * 0.9];
  const paths = MARK.map((line) => line.map(([x, y]) => at(x, y)));
  const STROKE = 2.6 * 0.9;

  // cell (i, j) of the lattice: i steps down-right from the top corner, j steps down-left
  const corner = (i, j) => at(24 + (i - j) * 10, 6.68 + (i + j) * 5.7735);

  // the purple rounded square of the icon (48×48, radius 12)
  const PLATE = [];
  [[12, -12, -90], [12, 12, 0], [-12, 12, 90], [-12, -12, 180]].forEach(([cx, cy, from]) => {
    for (let k = 0; k <= 8; k++) {
      const a = (from + k * 11.25) * RAD;
      PLATE.push([cx + Math.cos(a) * 12, cy + Math.sin(a) * 12]);
    }
  });

  /* ---------- renderer ---------- */

  function lattice(box) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    box.append(canvas);
    box.classList.add("is-live");

    const state = { tiles: [], turn: 0 };
    const pointer = { x: 0, y: 0 };
    let w = 0, h = 0, yaw = 0, pitch = 0, turn = 0, start = null, frame = 0, seen = true;
    let cy, sy, cp, sp, scale;

    // z grows towards the viewer; yaw = pitch = 0 is the flat logo, seen from the front
    function project(x, y, z) {
      const X = x * cy + z * sy;
      const Z = z * cy - x * sy;
      const Y = y * cp - Z * sp;
      const k = 220 / (220 - (y * sp + Z * cp));
      return [w / 2 + X * scale * k, h / 2 + Y * scale * k];
    }

    function trace(points, z) {
      points.forEach(([x, y], i) => {
        const p = project(x, y, z);
        if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
      });
    }

    function poly(points, z, fill) {
      ctx.beginPath();
      trace(points, z);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }

    function draw(time) {
      if (!w) return;
      if (start === null) start = time;
      const t = motion ? clamp((time - start) / 1900, 0, 1) : 1;
      const idle = motion ? Math.sin(time / 2200) * 14 : 0;
      turn += (state.turn - turn) * (motion ? 0.08 : 1);
      const toYaw = (motion ? turn + idle + pointer.x * 24 : 0) + (1 - ease(t)) * -70;
      yaw += (clamp(toYaw, -70, 30) - yaw) * (t < 1 ? 1 : 0.07);
      pitch += ((motion ? 6 - pointer.y * 14 : 0) - pitch) * 0.07;
      cy = Math.cos(yaw * RAD); sy = Math.sin(yaw * RAD);
      cp = Math.cos(pitch * RAD); sp = Math.sin(pitch * RAD);
      scale = Math.min(w, h) / 58;
      ctx.clearRect(0, 0, w, h);

      // icon plate: a thin purple slab
      for (let z = -6; z < 0; z += 0.4) poly(PLATE, z, "#4d0d49");
      poly(PLATE, 0, "#85167d");

      state.tiles.forEach((tile) => {
        tile.a += ((tile.on ? 1 : 0) - tile.a) * (motion ? 0.09 : 1);
        if (tile.a < 0.01) return;
        const { i, j } = tile;
        const lift = 0.3 + tile.a * 0.9;
        ctx.globalAlpha = tile.a;
        poly([corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)], lift, tile.fill);
        const [x, y] = corner(i + 0.5, j + 0.5);
        const o = project(x, y, lift), ux = project(x + 10, y, lift), vy = project(x, y + 10, lift);
        ctx.save();
        ctx.transform((ux[0] - o[0]) / 100, (ux[1] - o[1]) / 100, (vy[0] - o[0]) / 100, (vy[1] - o[1]) / 100, o[0], o[1]);
        ctx.fillStyle = "#fff";
        ctx.font = "800 " + (tile.label.length > 2 ? 34 : 44) + "px Geologica, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tile.label, 0, 2);
        ctx.restore();
        ctx.globalAlpha = 1;
      });

      // the mark: each stroke of the logo path flies forward into place, extruded a little
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.lineWidth = STROKE * scale * 1.02;
      paths.forEach((line, n) => {
        const rest = 1 - ease(clamp((t - n * 0.09) / 0.55, 0, 1));
        const base = rest * 26;
        ctx.globalAlpha = 1 - rest * 0.9;
        const stroke = (z, color) => { ctx.beginPath(); trace(line, z); ctx.strokeStyle = color; ctx.stroke(); };
        for (let z = 0.2; z < 2.6; z += 0.3) stroke(base + z, "#b05f00");
        stroke(base + 2.6, "#ff9900");
      });
      ctx.globalAlpha = 1;
    }

    function loop(time) {
      frame = 0;
      draw(time);
      if (motion && seen && !document.hidden) frame = requestAnimationFrame(loop);
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box.clientWidth;
      h = box.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wake();
    }

    new ResizeObserver(resize).observe(box);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) wake(); }).observe(box);
    }
    document.addEventListener("visibilitychange", wake);
    if (document.fonts) document.fonts.ready.then(wake);
    if (motion && matchMedia("(pointer: fine)").matches) {
      const host = box.closest("section") || box;
      host.addEventListener("pointermove", (e) => {
        const r = host.getBoundingClientRect();
        pointer.x = clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
        pointer.y = clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
      });
      host.addEventListener("pointerleave", () => { pointer.x = pointer.y = 0; });
    }
    return { state, wake };
  }

  /* ---------- page wiring ---------- */

  // inner pages get the mark in their dark header
  document.querySelectorAll(".page-hero > .container").forEach((host) => {
    const box = document.createElement("div");
    box.className = "lattice lattice--page";
    box.setAttribute("aria-hidden", "true");
    host.append(box);
  });

  const made = new Map();
  document.querySelectorAll(".lattice").forEach((box) => made.set(box, lattice(box)));

  /* ---------- home: pinned scenes ---------- */

  const tour = document.querySelector(".scenes");
  if (!tour) return;
  const chapters = Array.from(tour.querySelectorAll(".chapter"));
  const stage = tour.querySelector(".lattice");
  const scene = made.get(stage);
  const wide = matchMedia("(min-width: 960px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)");

  // tiles lit per chapter: five languages fill the five diamond cells, three exams the middle column
  const CELLS = { languages: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]], exams: [[0, 0], [1, 1], [2, 2]] };
  const FILL = { languages: "#8b1bb8", exams: "#b4218f" };
  if (scene) {
    scene.state.tiles = chapters.flatMap((chapter) => {
      const key = chapter.dataset.chapter;
      const codes = (chapter.dataset.codes || "").split(" ").filter(Boolean);
      return codes.map((label, i) => ({ key, label, i: CELLS[key][i][0], j: CELLS[key][i][1], fill: FILL[key], a: 0, on: false }));
    });
  }

  let current = -1;
  function show(index) {
    if (index === current) return;
    current = index;
    chapters.forEach((c, i) => c.classList.toggle("is-active", i === index));
    tour.dataset.at = String(index);
    if (!scene) return;
    const key = chapters[index].dataset.chapter;
    scene.state.tiles.forEach((tile) => { tile.on = tile.key === key; });
    scene.state.turn = [-12, 12, 22][index];
    scene.wake();
  }

  function onScroll() {
    if (!tour.classList.contains("is-pinned")) return;
    const r = tour.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight), 0, 0.999);
    tour.style.setProperty("--p", p.toFixed(4));
    show(Math.floor(p * chapters.length));
  }

  function mode() {
    tour.classList.toggle("is-pinned", wide.matches);
    current = -1;
    if (wide.matches) { onScroll(); return; }
    // stacked layout: the board shows the languages, lit
    show(0);
    chapters.forEach((c) => c.classList.remove("is-active"));
  }

  // keyboard users: focusing a link inside a chapter scrolls to it
  chapters.forEach((chapter, i) => chapter.addEventListener("focusin", () => {
    if (!tour.classList.contains("is-pinned") || i === current) return;
    const top = tour.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / chapters.length) * (tour.offsetHeight - innerHeight), behavior: "instant" });
  }));

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  wide.addEventListener("change", mode);
  mode();
})();
