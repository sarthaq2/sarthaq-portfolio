// Builds the video cards. A YouTube player loads only after someone presses play.
let stopPlaying = null;

function card(v, vertical, i) {
  const fig = document.createElement("figure");
  fig.className = "card reveal";
  fig.style.setProperty("--d", (i % 3) * 0.08 + "s");
  fig.innerHTML = '<div class="frame"><div class="screen"></div></div><figcaption></figcaption>';
  fig.lastChild.textContent = v.label;
  const screen = fig.querySelector(".screen");

  function poster() {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Play: " + v.label);
    const img = new Image();
    img.alt = "";
    img.loading = "lazy";
    const names = vertical ? ["oar2", "maxresdefault", "hqdefault"] : ["maxresdefault", "hqdefault"];
    let n = 0;
    const set = () => (img.src = `https://i.ytimg.com/vi/${v.id}/${names[n]}.jpg`);
    const next = () => ++n < names.length && set();
    img.onerror = next;
    img.onload = () => img.naturalWidth <= 120 && next(); // YouTube's "missing" picture
    set();
    b.append(img);
    b.insertAdjacentHTML("beforeend", '<span class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.500v19l16-9.500z" fill="currentColor"/></svg></span>');
    b.onclick = () => {
      if (stopPlaying) stopPlaying();
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1`;
      f.title = v.label;
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      screen.replaceChildren(f);
      f.focus();
      stopPlaying = poster; // pressing play on another video puts this one back
    };
    screen.replaceChildren(b);
  }
  poster();
  return fig;
}

document.getElementById("long").append(...LONG.map((v, i) => card(v, false, i)));
document.getElementById("short").append(...SHORT.map((v, i) => card(v, true, i)));

// Testimonials: one at a time. Real ones, or layout samples on your own computer only.
(() => {
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);
  const list = TESTIMONIALS.length ? TESTIMONIALS : local ? DRAFT_TESTIMONIALS : []; // drafts never reach the live site
  if (!list.length) return;
  const section = document.getElementById("testimonials"), track = document.getElementById("track"), dots = document.getElementById("dots");
  section.hidden = false;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const initials = (n) => n.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const sample = !TESTIMONIALS.length;
  list.forEach((t, i) => {
    const li = document.createElement("li");
    li.className = "quote";
    li.hidden = i !== 0;
    li.setAttribute("aria-label", `Testimonial ${i + 1} of ${list.length}`);
    const avatar = t.avatar ? `<img src="${esc(t.avatar)}" alt="">` : `<span>${esc(initials(t.channel))}</span>`;
    const channel = t.link ? `<a href="${esc(t.link)}" target="_blank" rel="noopener">${esc(t.channel)}</a>` : esc(t.channel);
    li.innerHTML = `<div class="words">${sample ? '<em class="tag">Draft</em>' : ""}<blockquote>${esc(t.quote)}</blockquote><p class="name">${esc(t.name || "")}</p></div>
      <div class="person" style="--hue:${(i * 47) % 360}deg">${t.banner ? `<img class="backdrop" src="${esc(t.banner)}" alt="">` : ""}<div class="avatar">${avatar}</div><p class="channel">${channel}</p><p class="subs">${esc(t.subs || "")}</p></div>`;
    track.append(li);
    const d = document.createElement("button");
    d.setAttribute("aria-label", `Show testimonial ${i + 1}`);
    d.onclick = () => go(i);
    dots.append(d);
  });
  let at = 0;
  const go = (i) => {
    at = (i + list.length) % list.length;
    [...track.children].forEach((c, k) => { c.hidden = k !== at; });
    [...dots.children].forEach((d, k) => d.setAttribute("aria-current", k === at));
  };
  document.getElementById("q-prev").onclick = () => go(at - 1);
  document.getElementById("q-next").onclick = () => go(at + 1);
  let x0 = null; // swipe on phones
  track.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  track.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(at + (dx < 0 ? 1 : -1)); x0 = null; });
  if (list.length < 2) document.querySelector(".controls").hidden = true;
  go(0);
})();

// Fade things in as they scroll into view.
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("seen"), io.unobserve(e.target))),
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Only what's on screen moves. Sections off screen have their animations paused (class "off"),
// and a YouTube video you started stops (back to its picture) once you scroll it fully out of view.
const offIo = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting)),
  { rootMargin: "100px 0px" }
);
document.querySelectorAll("main > section").forEach((s) => offIo.observe(s));
const playingIo = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting && e.target.querySelector("iframe") && stopPlaying) { stopPlaying(); stopPlaying = null; }
}));
document.querySelectorAll(".screen").forEach((s) => playingIo.observe(s));
