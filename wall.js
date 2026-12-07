// The zoom-out wall. Its video list is wall.json, shared with the SQ Media site
// (edit D:/Ai Portfolio/shared/wall.json, then run: node sync.mjs).
(async () => {
  const section = document.getElementById("wall");
  let data;
  try { data = await (await fetch("wall.json", { cache: "no-cache" })).json(); } catch { section.remove(); return; }
  if (!data.items?.length) { section.remove(); return; }
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);

  document.getElementById("wall-year").textContent = data.year ? `${data.year} in review` : "In review";
  document.getElementById("wall-head").innerHTML = `${data.year ? data.year + ", " : ""}<span class="grad">${data.headline || "frame by frame."}</span>`;
  const count = document.getElementById("wall-count");
  if (data.delivered) { count.innerHTML = `<strong>${data.delivered.toLocaleString("en-US")}+</strong> videos edited, and counting.`; count.hidden = false; }
  else if (local) { count.innerHTML = `<strong>000+</strong> videos edited <em class="tag">Sample: set "delivered" in wall.json</em>`; count.hidden = false; }

  // Wall: a few pre-made looping "panel" videos (shared/mosaic.mjs), side by side with the same gap,
  // so they read as one wall of every video. The browser decodes 2-3 videos instead of 47.
  // The opening video sits on top in HD. After the zoom out the wall drifts slowly left, like the
  // brand strip, cycling through the panels.
  const M = data.mosaic;
  if (!M?.panels?.length) { section.remove(); return; }
  const q = M.v ? `?v=${M.v}` : ""; // new version tag after each re-render, so nobody sees old cached panels
  const hero = data.items[0];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const G = M.gap, H = M.height;
  // no player menu: no controls, loop toggle, picture-in-picture, casting or "open video in new tab"
  const lock = (v) => {
    v.disablePictureInPicture = true;
    v.setAttribute("disablepictureinpicture", "");
    v.setAttribute("disableremoteplayback", "");
    v.setAttribute("controlslist", "nodownload nofullscreen noplaybackrate noremoteplayback");
    v.setAttribute("aria-hidden", "true");
  };
  // One 1080p file per panel for every screen (the wall json no longer lists phone copies).
  const bigScreen = innerWidth >= 900 && Math.min(innerWidth, innerHeight) >= 600 && innerHeight * (devicePixelRatio || 1) >= 800;
  const narrow = () => innerWidth / innerHeight < 0.9; // phones held upright
  let acc = 0;
  const panels = M.panels.map((p, i) => {
    const v = document.createElement("video");
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "none", poster: `clips/${p.poster}${q}` });
    v.dataset.src = `clips/${bigScreen || !p.small ? p.video : p.small}${q}`; // loaded only when the wall is reached
    lock(v);
    v.className = "panel";
    v.style.width = p.width + "px";
    v.style.height = H + "px";
    v.setAttribute("aria-hidden", "true");
    const panel = { v, w: p.width, X: acc, x: acc };
    acc += p.width + G;
    return panel;
  });
  const T = acc; // one full lap of the wall
  const canvas = document.getElementById("canvas");
  canvas.style.height = H + "px";
  canvas.append(...panels.map((p) => p.v));
  const home = panels[M.hero.panel];
  const HB = { x: home.X + M.hero.x, y: M.hero.y, w: M.hero.w, h: M.hero.h };
  const centre = home.X + home.w / 2; // the zoomed-out view is centred on the panel with the opening video
  // Opening video: plays by itself on a loop. No link, no play button.
  const h = document.createElement("div");
  h.className = "hero-tile";
  h.setAttribute("role", "img");
  h.setAttribute("aria-label", hero.title);
  h.style.cssText = `width:${HB.w}px;height:${HB.h}px;top:${HB.y}px`;
  const hv = document.createElement("video");
  Object.assign(hv, { muted: true, loop: true, playsInline: true, preload: "none", poster: `clips/${hero.file}.jpg${q}` });
  hv.dataset.src = `clips/${hero.file}${hero.hd ? "-hd" : ""}.mp4${q}`;
  lock(hv);
  h.append(hv);
  canvas.append(h);

  // Scroll: start with the first video filling the screen, end with the wall filling the whole screen.
  const stage = document.getElementById("stage");
  let lastE = "";
  let s0 = 1, s1 = 1, sw = 0, sh = 0, raf = 0, drift = 0, last = 0, onScreen = false, e = 0;
  const SPEED = 24; // px of wall per second
  const measure = () => {
    sw = stage.clientWidth; sh = stage.clientHeight;
    const n = narrow();
    stage.dataset.narrow = n;
    s1 = (sh / H) * 1.08; // the wall's height fills the screen (phones too), a little extra under the soft edges
    s0 = n ? (0.94 * sw) / HB.w : Math.min((0.86 * sw) / HB.w, (0.74 * sh) / HB.h);
    s0 = Math.max(s0, s1 * 1.2); // never start smaller than the end: on tall screens that left black bars above and below
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const place = () => {
    const s = lerp(s0, s1, e);
    const ax = lerp(HB.x + HB.w / 2, centre + drift + shift, e), ay = lerp(HB.y + HB.h / 2, H / 2, e);
    canvas.style.transform = `translate(${(sw / 2 - ax * s).toFixed(1)}px, ${(sh / 2 - ay * s).toFixed(1)}px) scale(${s.toFixed(4)})`;
    // each panel takes whichever lap position is nearest the view, so the wall never runs out
    const half = sw / s / 2;
    for (const p of panels) {
      const k = Math.round((ax - (p.X + p.w / 2)) / T);
      const x = p.X + k * T;
      if (x !== p.x || !p.v.style.left) { p.x = x; p.v.style.left = x + "px"; }
      const visible = onScreen && p.x < ax + half && p.x + p.w > ax - half;
      if (visible && p.v.paused && !reduce.matches) play(p.v);
      else if (!visible && !p.v.paused) p.v.pause();
    }
    const hl = home.x + M.hero.x + "px";
    if (h.style.left !== hl) h.style.left = hl;
  };
  // Videos load and play only while the wall is on screen; everything pauses when you scroll away.
  let active = false, tickId = 0;
  const play = (v) => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); };
  const pauseAll = () => [hv, ...panels.map((p) => p.v)].forEach((v) => v.paused || v.pause());
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    document.body.classList.toggle("wall-on", active);
    if (active) { last = 0; render(); if (!tickId && !reduce.matches) tickId = requestAnimationFrame(tick); }
    else { pauseAll(); cancelAnimationFrame(tickId); tickId = 0; }
  }, { rootMargin: "300px 0px" }).observe(section);
  stage.addEventListener("contextmenu", (ev) => ev.preventDefault());

  const render = () => {
    if (!active) return;
    // all reads first, then writes, so the browser doesn't have to recalculate the layout mid-frame
    const sr = section.getBoundingClientRect(), r = stage.getBoundingClientRect();
    let p = 1;
    if (!reduce.matches) { const travel = sr.height - r.height; p = travel > 0 ? Math.min(1, Math.max(0, -sr.top / (travel * 0.7))) : 1; }
    onScreen = r.bottom > 0 && r.top < innerHeight;
    e = p * p * (3 - 2 * p);
    const es = e.toFixed(4);
    if (es !== lastE) { lastE = es; stage.style.setProperty("--e", es); }
    const done = e > 0.85 ? "true" : "false";
    if (stage.dataset.done !== done) stage.dataset.done = done;
    // the HD opening video is only needed while zooming; zoomed out, the panel shows the same clip
    const needHero = onScreen && e < 0.97 && !reduce.matches;
    needHero ? hv.paused && play(hv) : hv.paused || hv.pause();
    place();
  };
  // Arrows: glide the wall about 45% of a screen back or forward, eased in and out.
  let shift = 0, glide = null;
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  stage.querySelectorAll(".wall-arrows .arrow").forEach((b) => b.addEventListener("click", () => {
    const s = lerp(s0, s1, e);
    const from = glide ? glide.from + (glide.to - glide.from) * ease(Math.min(1, (performance.now() - glide.t0) / glide.ms)) : shift;
    const to = (glide ? glide.to : shift) + Number(b.dataset.dir) * 0.45 * (sw / s); // clicking again mid-glide adds on
    glide = { from, to, t0: performance.now(), ms: 900 };
    if (!tickId && active) tickId = requestAnimationFrame(tick);
  }));

  // marquee: once fully zoomed out, the wall keeps drifting left
  const tick = (t) => {
    const dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
    last = t;
    if (glide) {
      const k = Math.min(1, (performance.now() - glide.t0) / glide.ms);
      shift = glide.from + (glide.to - glide.from) * ease(k);
      if (k === 1) glide = null;
    }
    if (onScreen && e >= 0.999 && !reduce.matches) drift = (drift + SPEED * dt) % T;
    if (onScreen && (e >= 0.999 || glide)) place();
    tickId = active ? requestAnimationFrame(tick) : 0;
  };
  addEventListener("scroll", () => raf || (raf = requestAnimationFrame(() => { raf = 0; render(); })), { passive: true });
  addEventListener("resize", () => { measure(); render(); });
  measure();
  if (reduce.matches) { active = true; render(); } // still frames only
})();
