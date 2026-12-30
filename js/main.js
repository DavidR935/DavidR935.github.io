// The page works as a plain document. This script turns it into the city:
// one section at a time, opened from the signs, with the camera flying to each.
const SIGNS = ["projects", "about", "music", "contact"];
const root = document.documentElement;
const wide = matchMedia("(min-width: 900px) and (min-aspect-ratio: 5/4) and (min-height: 560px)");
const still = matchMedia("(prefers-reduced-motion: reduce)");

const front = document.querySelector(".front");
const pauseButton = document.getElementById("pause");
const notice = document.getElementById("notice");
const links = new Map(SIGNS.map(id => [id, document.querySelector(`.signs a[data-sign="${id}"]`)]));
const panels = new Map(SIGNS.map(id => [id, document.getElementById(id)]));

let city = null;            // the 3D scene, when the browser can draw it
let paused = still.matches; // "reduce motion" starts the city paused
let open = null;            // the section on screen, or null
let pending = null;         // the section waiting for the camera to arrive
let fallback = 0;
const seen = new Set();

root.classList.add("app");

// ---------- Sections ----------

function show(id) {
  if (open !== id || pending !== id) return;
  pending = null; clearTimeout(fallback);
  const panel = panels.get(id);
  panel.classList.add("open");
  panel.querySelector(".panel-body").scrollTop = 0;
  panel.querySelector("h2").focus({ preventScroll: true });
  if (!seen.has(id)) {
    seen.add(id);
    links.get(id).classList.add("seen");
    city?.setVisited(id);
    if (seen.size === SIGNS.length) city?.celebrate();
  }
}

function go(id, { snap = false } = {}) {
  if (id === open) return;
  const from = open;
  open = id; pending = id; clearTimeout(fallback);
  for (const panel of panels.values()) panel.classList.remove("open");
  root.classList.toggle("reading", !!id);
  front.inert = !!id && !wide.matches;
  city?.goTo(id, { snap });
  if (id) {
    // The section comes in when the camera gets there; without a moving city, at once.
    if (!city || paused || snap) show(id); else fallback = setTimeout(() => show(id), 1200);
  } else if (from) links.get(from).focus({ preventScroll: true });
}

function fromAddress(options) {
  const id = location.hash.slice(1);
  go(SIGNS.includes(id) ? id : null, options);
}
function close() {
  if (!open) return;
  history.pushState(null, "", location.pathname + location.search);
  go(null);
}

addEventListener("hashchange", () => fromAddress());
addEventListener("keydown", e => { if (e.key === "Escape") close(); });
for (const back of document.querySelectorAll(".back")) back.addEventListener("click", e => { e.preventDefault(); close(); });

// ---------- The signs in the scene are the menu ----------

const placed = new Map();
function overlaySigns() {
  const on = !!city && wide.matches;
  root.classList.toggle("overlay", on);
  if (!on) { for (const a of links.values()) a.removeAttribute("style"); placed.clear(); }
  front.inert = !!open && !wide.matches;
}
function eachFrame() {
  if (pending && city.arrived()) show(pending);
  if (!root.classList.contains("overlay")) return;
  for (const [id, a] of links) {
    const r = city.rectOf(id), key = r.visible ? `${r.x.toFixed(1)},${r.y.toFixed(1)},${r.w.toFixed(1)},${r.h.toFixed(1)}` : "";
    if (placed.get(id) === key) continue;
    placed.set(id, key);
    if (!r.visible) { a.style.visibility = "hidden"; continue; }
    a.style.visibility = ""; a.style.transform = `translate(${r.x}px, ${r.y}px)`; a.style.width = `${r.w}px`; a.style.height = `${r.h}px`;
  }
}
for (const [id, a] of links) {
  a.addEventListener("pointerenter", () => city?.setHot(id));
  a.addEventListener("pointerleave", () => city?.setHot(document.activeElement === a ? id : null));
  a.addEventListener("focus", () => city?.setHot(id));
  a.addEventListener("blur", () => city?.setHot(null));
}

// ---------- Pause ----------

function applyPause() {
  pauseButton.textContent = paused ? "Wake the city" : "Pause the city";
  city?.setRunning(!paused && !document.hidden);
}
pauseButton.addEventListener("click", () => { paused = !paused; applyPause(); });
document.addEventListener("visibilitychange", applyPause);

// ---------- Start ----------

function withoutCity(failed) {
  city = null;
  root.classList.remove("live");
  document.querySelector("#city canvas")?.remove();
  pauseButton.hidden = true;
  notice.hidden = !failed;
  overlaySigns();
  if (pending) show(pending);
}

async function start() {
  // The signs are painted with the page's typeface: wait for it, but not for long.
  const typeface = document.fonts.load('700 64px "Chakra Petch"').catch(() => null);
  let late = false;
  await Promise.race([typeface, new Promise(done => setTimeout(() => { late = true; done(); }, 1200))]);

  // ?city=off shows the page without the 3D scene; ?city=fail rehearses a failure.
  const wish = new URLSearchParams(location.search).get("city");
  if (wish === "off") { withoutCity(false); fromAddress({ snap: true }); return; }

  try {
    if (wish === "fail") throw new Error("The city was asked not to load.");
    const { createCity } = await import("./city.js");
    const holder = document.getElementById("city");
    const lite = !wide.matches || matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4;
    city = createCity(holder, { lite, onFrame: eachFrame, onLost: () => withoutCity(true) });
    root.classList.add("live");
    pauseButton.hidden = false;
    typeface.then(() => { if (late) city?.repaint(); });
    addEventListener("resize", () => { if (!city) return; city.resize(holder.clientWidth, holder.clientHeight); overlaySigns(); });
  } catch (error) {
    console.error(error);
    withoutCity(true);
  }

  overlaySigns();
  fromAddress({ snap: true });
  city?.draw();
  applyPause();
}

start();
