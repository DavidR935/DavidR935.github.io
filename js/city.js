// The neon city: an original scene. Nothing here is copied from a game or a film.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { Pass, FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { Reflector } from "three/addons/objects/Reflector.js";

export const SIGNS = ["projects", "about", "music", "contact"];

const PURPLE = 0x9b4dff, RED = 0xff2444, WHITE = 0xf3ecff, BODY = 0x0b0916;
// The sky from straight up (0) to straight down (1); the horizon is at 0.5.
const SKY = [[0, "#030206"], [0.4, "#04030a"], [0.46, "#0b051d"], [0.487, "#1a093c"], [0.499, "#34126e"], [0.501, "#34126e"], [0.508, "#0e0624"], [0.55, "#060309"], [1, "#060309"]];
const FACE = '"Chakra Petch", "Yu Gothic", "Meiryo", "Hiragino Sans", "Noto Sans CJK JP", sans-serif';

// Integrated Intel graphics cannot keep up with this scene at full size, and a page that hogs the
// graphics card makes everything else on the machine stutter. There the picture is kept to about
// this many pixels and the browser stretches it: a little softer, a lot lighter.
const MODEST = 1.1e6;
// The floor mirror is dark and sits under a grid: half the picture, without smooth edges, is enough.
const MIRROR = 0.5;

// Where the camera stands for each place. ox / oy slide the picture right / up
// (as a fraction of the screen) so the city sits clear of the text.
export const POSES = {
  wide: {
    home:     { pos: [17, 8.4, 26],    look: [0.4, 5.0, 0],     fov: 31, ox: 0.17, oy: 0, sway: 1 },
    projects: { pos: [6.4, 10.4, 15],  look: [-1.3, 8.2, 2.3],  fov: 31, ox: 0.25, oy: 0, sway: 0.45 },
    about:    { pos: [3.4, 8.3, 15.5], look: [-1.4, 7.3, 2.3],  fov: 31, ox: 0.25, oy: 0, sway: 0.45 },
    music:    { pos: [5.6, 4.4, 13.5], look: [-0.8, 5.4, 2.3],  fov: 31, ox: 0.25, oy: 0, sway: 0.45 },
    contact:  { pos: [1.8, 6.4, 14.5], look: [-1.5, 5.2, 2.3],  fov: 31, ox: 0.25, oy: 0, sway: 0.45 },
  },
  tall: {
    home:     { pos: [15, 9.4, 29],    look: [-0.6, 5.4, 0],    fov: 52, ox: 0, oy: 0.31, sway: 0.8 },
    projects: { pos: [3.6, 9.9, 15],   look: [-1.7, 8.9, 2.3],  fov: 40, ox: 0, oy: 0.34, sway: 0.3 },
    about:    { pos: [1.2, 8.6, 15],   look: [-2.1, 7.8, 2.3],  fov: 40, ox: 0, oy: 0.34, sway: 0.3 },
    music:    { pos: [2.6, 6.2, 15],   look: [-2.1, 6.7, 2.3],  fov: 40, ox: 0, oy: 0.34, sway: 0.3 },
    contact:  { pos: [0.2, 6.3, 15],   look: [-1.8, 5.7, 2.3],  fov: 40, ox: 0, oy: 0.34, sway: 0.3 },
  },
};

// True when this device can draw Japanese; without it the neighbourhood signs fall back to English.
function canDrawKana() {
  const c = document.createElement("canvas"); c.width = c.height = 24;
  const g = c.getContext("2d", { willReadFrequently: true });
  const print = ch => { g.clearRect(0, 0, 24, 24); g.font = `20px ${FACE}`; g.textBaseline = "top"; g.fillText(ch, 0, 0); return g.getImageData(0, 0, 24, 24).data.join(); };
  const blank = print("\uFFFF"), a = print("メ"), b = print("機");
  return a !== blank && b !== blank && a !== b;
}

// full: every pixel, whatever the graphics card. For recordings.
export function createCity(container, { lite = false, loop = 0, full = false, onFrame = null, onLost = null } = {}) {
  const random = seed => () => { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = random(4), R2 = random(9);  // R2 is for what came later, so the first buildings keep their windows
  const pick = list => list[(R() * list.length) | 0];

  let W = Math.max(1, container.clientWidth), H = Math.max(1, container.clientHeight);
  const sharpest = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2);
  let dpr = sharpest;

  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.append(renderer.domElement);
  // Which graphics card draws this. Chrome hides the name unless asked; Firefox gives it plainly.
  const gl = renderer.getContext();
  let card = String(gl.getParameter(gl.RENDERER));
  if (/^WebKit/.test(card)) card = String(gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));
  let budget = !full && /Intel/i.test(card) && !/\bArc\b/i.test(card) ? MODEST : Infinity;  // in pixels
  renderer.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); run(false); onLost?.(); });

  const scene = new THREE.Scene();
  { // The sky is a dome, so the band of purple haze sits on the horizon from wherever you look.
    const c = document.createElement("canvas"); c.width = 4; c.height = 512; const g = c.getContext("2d");
    const d = g.createLinearGradient(0, 0, 0, 512);  // top of the canvas: straight up. Middle: the horizon.
    for (const [at, colour] of SKY) d.addColorStop(at, colour);
    g.fillStyle = d; g.fillRect(0, 0, 4, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(230, 32, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
    dome.renderOrder = 10; dome.frustumCulled = false; scene.add(dome);  // after the buildings: only the sky they leave open is filled. Inside the camera's reach (300) from every pose.
  }
  scene.fog = new THREE.FogExp2(0x1d0838, 0.0125);

  const camera = new THREE.PerspectiveCamera(31, W / H, 0.1, 300);

  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.55, ...o });
  const glow = (color, power = 1.5) => { const m = new THREE.MeshBasicMaterial({ color, toneMapped: false }); m.color.multiplyScalar(power); return m; };
  const GLOW = { purple: glow(PURPLE, 1.6), purpleSoft: glow(PURPLE, 0.8), red: glow(RED, 1.7), white: glow(WHITE, 1.3), dash: glow(WHITE, 0.45) };
  function box(w, h, d, material, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); m.position.set(x, y, z); scene.add(m); return m;
  }
  function cylinder(r, h, material, x, y, z) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), material); m.position.set(x, y, z); scene.add(m); return m;
  }
  // Light bars never move, so all the bars of one material are drawn in a single call.
  const bars = new Map();
  function bar(w, h, d, material, x, y, z) {
    if (!bars.has(material)) bars.set(material, []);
    bars.get(material).push([w, h, d, x, y, z]);
  }
  function closeBars() {
    const m = new THREE.Matrix4(), unit = new THREE.BoxGeometry(1, 1, 1);
    for (const [material, list] of bars) {
      const mesh = new THREE.InstancedMesh(unit, material, list.length);
      list.forEach(([w, h, d, x, y, z], i) => { m.makeScale(w, h, d).setPosition(x, y, z); mesh.setMatrixAt(i, m); });
      mesh.frustumCulled = false; scene.add(mesh);
    }
  }

  // A facade: floors of window strips and, now and then, one continuous band of light.
  function facade(cols, rows) {
    const c = document.createElement("canvas"); c.width = cols * 6; c.height = rows * 8;
    const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height);
    for (let j = 0; j < rows; j++) {
      const r = R();
      if (r < 0.06) { g.globalAlpha = 0.95; g.fillStyle = "#9b4dff"; g.fillRect(0, j * 8 + 3, c.width, 2); continue; }
      if (r < 0.3) continue;
      for (let i = 0; i < cols;) {
        const run = 1 + ((R() * 5) | 0);
        if (R() < 0.55) {
          g.fillStyle = R() < 0.03 ? "#ff2444" : pick(["#e9dcff", "#c9a6ff", "#b88cff", "#9b4dff", "#b88cff"]);
          g.globalAlpha = 0.5 + R() * 0.5;
          for (let k = 0; k < run && i + k < cols; k++) g.fillRect((i + k) * 6 + 1, j * 8 + 2, 4, 3);
        }
        i += run + 1;
      }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t;
  }
  // The outline of a building, drawn in light.
  function edges(w, h, d, x, y, z, material, g = 0.05) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bar(g, h, g, material, x + sx * w / 2, y, z + sz * d / 2);
    for (const sz of [-1, 1]) bar(w + g, g, g, material, x, y + h / 2, z + sz * d / 2);
    for (const sx of [-1, 1]) bar(g, g, d + g, material, x + sx * w / 2, y + h / 2, z);
  }
  // A stepped tower: each tier is a dark block with windows and an outline of light.
  function tower(x, z, tiers, { base = 0, power = 0.85, rim = GLOW.purple, g = 0.05, far = false } = {}) {
    let y = base;
    for (const [w, h, d] of tiers) {
      const body = mat(BODY, { emissive: 0xffffff, emissiveMap: facade(Math.max(6, Math.round(w * 5.5)), Math.max(4, Math.round(h * 4.2))), emissiveIntensity: power });
      const block = box(w, h, d, body, x, y + h / 2, z);
      if (far) {
        const l = new THREE.LineSegments(new THREE.EdgesGeometry(block.geometry), new THREE.LineBasicMaterial({ color: PURPLE, transparent: true, opacity: 0.75 }));
        l.position.copy(block.position); scene.add(l);
      } else edges(w, h, d, x, y + h / 2, z, rim, g);
      y += h;
    }
    return y;
  }
  // Warning lights breathe slowly, in two rhythms, so the skyline is never quite still.
  const BEACONS = [glow(RED, 1.7), glow(RED, 1.7)], beaconRed = new THREE.Color(RED);
  let beacons = 0;
  function antenna(x, y, z, height) {
    cylinder(0.03, height, mat(0x241d3a), x, y + height / 2, z);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), BEACONS[beacons++ % 2]); p.position.set(x, y + height, z); scene.add(p);
  }

  // A neon sign: one word, a frame of colour, white letters. It can be repainted.
  function sign(text, color, width, height, { vertical = false, back = "#07050d" } = {}) {
    const group = new THREE.Group(), k = 150, state = { text, color };
    const c = document.createElement("canvas"); c.width = Math.round(width * k); c.height = Math.round(height * k);
    const x = c.getContext("2d");
    const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
    function paint(change = {}) {
      Object.assign(state, change);
      const css = "#" + new THREE.Color(state.color).getHexString();
      x.shadowColor = "transparent"; x.shadowBlur = 0; x.fillStyle = back; x.fillRect(0, 0, c.width, c.height);
      x.shadowColor = css; x.shadowBlur = 26; x.strokeStyle = css; x.lineWidth = 9;
      x.strokeRect(13, 13, c.width - 26, c.height - 26);
      x.fillStyle = "#ffffff"; x.textAlign = "center"; x.textBaseline = "middle";
      if (vertical) {
        const letters = [...state.text], step = (c.height - 70) / letters.length;
        x.font = `700 ${Math.min(c.width * 0.6, step * 0.88)}px ${FACE}`;
        for (let pass = 0; pass < 2; pass++) letters.forEach((l, i) => x.fillText(l, c.width / 2, 35 + step * (i + 0.5)));
      } else {
        let px = c.height * 0.5;
        if ("letterSpacing" in x) x.letterSpacing = "3px";
        x.font = `700 ${px}px ${FACE}`;
        while (x.measureText(state.text).width > c.width - 84 && px > 14) { px *= 0.95; x.font = `700 ${px}px ${FACE}`; }
        for (let pass = 0; pass < 2; pass++) x.fillText(state.text, c.width / 2 + 1, c.height / 2 + px * 0.05);
      }
      texture.needsUpdate = true;
    }
    paint();
    const face = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }); face.color.setScalar(1.2);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(width, height), face); front.position.z = 0.075;
    const rear = front.clone(); rear.rotation.y = Math.PI; rear.position.z = -0.075;
    group.add(new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.14), mat(0x07050d)), front, rear);
    group.userData = { paint, face, width, height };
    scene.add(group); return group;
  }
  function lamp(color, power, reach, x, y, z) { const l = new THREE.PointLight(color, power, reach, 2); l.position.set(x, y, z); scene.add(l); return l; }

  { // The far skyline: one painted band all the way round, behind everything else. It is only a
    // silhouette against the haze, with a few lit floors.
    const c = document.createElement("canvas"); c.width = 2048; c.height = 128; const g = c.getContext("2d");
    for (let x = -10; x < 2048;) {
      const w = 8 + R2() * 18, h = 14 + R2() * R2() * 100, top = 128 - h;
      g.globalAlpha = 1; g.fillStyle = "#07030f"; g.fillRect(x, top, w, h);
      if (R2() < 0.4) g.fillRect(x + w * 0.25, top - 4 - R2() * 12, w * 0.5, 20);
      for (let y = top + 4; y < 122; y += 4) { // a few lit floors
        if (R2() < 0.6) continue;
        for (let i = x + 2; i < x + w - 2; i += 3) if (R2() < 0.35) { g.globalAlpha = 0.15 + R2() * 0.35; g.fillStyle = R2() < 0.2 ? "#e9dcff" : "#9b4dff"; g.fillRect(i, y, 2, 1); }
      }
      x += w + R2() * 4 - 1;
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 4;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(224, 224, 13, 64, 1, true), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, fog: false, depthWrite: false }));
    band.position.y = 6.1; band.renderOrder = -1; band.frustumCulled = false; scene.add(band);
  }

  // The ground: a black mirror with a grid.
  const mirror = new Reflector(new THREE.PlaneGeometry(400, 400), { clipBias: 0.003, textureWidth: 1, textureHeight: 1, color: 0x574d6b, multisample: 0 });
  mirror.rotation.x = -Math.PI / 2; scene.add(mirror);
  const grid = new THREE.GridHelper(240, 120, PURPLE, PURPLE);
  grid.material.transparent = true; grid.material.opacity = 0.22; grid.position.y = 0.012; scene.add(grid);

  // The corner pavement.
  box(13.5, 0.18, 9, mat(0x0c0a16, { roughness: 0.3, metalness: 0.7 }), -0.6, 0.09, 0.8);
  for (const sz of [-1, 1]) bar(13.5, 0.04, 0.04, GLOW.purpleSoft, -0.6, 0.19, 0.8 + sz * 4.5);
  for (const sx of [-1, 1]) bar(0.04, 0.04, 9, GLOW.purpleSoft, -0.6 + sx * 6.75, 0.19, 0.8);

  // The corner lab: a workshop with a counter.
  const NET = { x: 1.6, y: 8.45, z: -0.6, turn: 0.3 };
  box(5, 3, 4, mat(0x100d1e), 0, 1.68, 0);
  edges(5, 3, 4, 0, 1.68, 0, GLOW.purple);
  { // Lit interior, with shelves.
    const c = document.createElement("canvas"); c.width = 350; c.height = 155; const g = c.getContext("2d");
    const d = g.createLinearGradient(0, 0, 0, 155); d.addColorStop(0, "#f1e8ff"); d.addColorStop(1, "#a06bff");
    g.fillStyle = d; g.fillRect(0, 0, 350, 155);
    g.fillStyle = "#1a1030";
    for (const y of [48, 98]) { g.fillRect(0, y, 350, 5); for (let x = 8; x < 340; x += 14 + R() * 22) { const h = 10 + R() * 24; g.fillRect(x, y - h, 8 + R() * 10, h); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); m.color.setScalar(0.78);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.55), m); p.position.set(-0.2, 1.95, 2.03); scene.add(p);
  }
  for (const x of [-1.35, -0.2, 0.95]) box(0.07, 1.55, 0.08, mat(0x0a0814), x, 1.95, 2.06);
  box(3.9, 0.92, 0.6, mat(0x0e0b1a), -0.2, 0.64, 2.45);
  box(4.1, 0.06, 0.82, mat(0x1a1430, { roughness: 0.2, metalness: 0.8 }), -0.2, 1.13, 2.45);
  bar(4.1, 0.04, 0.04, GLOW.purple, -0.2, 1.13, 2.87);
  const awning = new THREE.Group(); awning.position.set(-0.2, 3.02, 2.75); awning.rotation.x = 0.24; scene.add(awning);
  awning.add(new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.1, 1.8), mat(0x0c0a16)));
  const lip = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.07, 0.07), GLOW.red); lip.position.set(0, 0, 0.9); awning.add(lip);
  tower(-0.1, -0.1, [[4.4, 2.6, 3.4]], { base: 3.18, power: 0.9 });
  box(4.8, 0.16, 3.8, mat(0x0a0814), -0.1, 5.86, -0.1);
  cylinder(0.55, 1.1, mat(0x15112a), NET.x, 6.5, NET.z);
  cylinder(0.46, 0.03, GLOW.purple, NET.x, 7.06, NET.z);
  antenna(-1.6, 5.94, -0.9, 2.6);
  box(0.7, 0.5, 0.45, mat(0x15112a), 2.75, 4.0, 0.9);
  box(0.7, 0.5, 0.45, mat(0x15112a), 2.75, 4.9, -0.6);

  // On the counter: a robot arm and a pair of turntables.
  const metal = mat(0xe6e0f5, { metalness: 0.75, roughness: 0.25 });
  cylinder(0.14, 0.1, metal, -1.5, 1.21, 2.45);
  box(0.09, 0.55, 0.09, metal, -1.4, 1.48, 2.45).rotation.z = -0.38;
  box(0.08, 0.46, 0.08, metal, -1.1, 1.76, 2.45).rotation.z = -1.15;
  const grip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), GLOW.red); grip.position.set(-0.88, 1.85, 2.45); scene.add(grip);
  box(1.0, 0.08, 0.5, mat(0x08060f), 0.75, 1.2, 2.45);
  for (const x of [0.5, 1.0]) { cylinder(0.17, 0.03, mat(0x1a1430, { metalness: 0.8, roughness: 0.25 }), x, 1.26, 2.45); cylinder(0.175, 0.012, GLOW.purple, x, 1.25, 2.45); cylinder(0.04, 0.035, GLOW.red, x, 1.265, 2.45); }

  // Over the lab, drawn in light: the brain of Zero to Driver. Seven inputs, two decisions and the
  // fourteen numbers between them. Signals travel from what the car senses to what it does.
  const net = new THREE.Group(); net.position.set(NET.x, NET.y, NET.z); net.rotation.y = NET.turn; scene.add(net);
  const links = [];
  {
    const inputs = Array.from({ length: 7 }, (_, i) => new THREE.Vector3(-0.95, (i - 3) * 0.4, 0));
    const outputs = [new THREE.Vector3(0.95, 0.6, 0), new THREE.Vector3(0.95, -0.6, 0)];
    const unit = new THREE.BoxGeometry(1, 1, 1), m = new THREE.Matrix4(), q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), colour = new THREE.Color();
    const wires = new THREE.InstancedMesh(unit, new THREE.MeshBasicMaterial({ toneMapped: false }), 14);
    inputs.forEach((a, i) => outputs.forEach((b, j) => {
      const k = i * 2 + j, weight = 0.15 + R2() * 0.85, along = new THREE.Vector3().subVectors(b, a);
      q.setFromUnitVectors(X, along.clone().normalize());
      m.compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(along.length(), 0.028, 0.028));
      wires.setMatrixAt(k, m); wires.setColorAt(k, colour.set(PURPLE).multiplyScalar(0.3 + weight * 1.5));
      links.push({ a, along, shift: R2() });
    }));
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 14, 10), GLOW.white, 9);
    [...inputs, ...outputs].forEach((at, i) => { m.makeTranslation(at.x, at.y, at.z); dots.setMatrixAt(i, m); });
    net.add(wires, dots);
  }
  const sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), glow(WHITE, 2.2), 14);
  sparks.frustumCulled = false; net.add(sparks);
  const sparkAt = new THREE.Matrix4();

  // The towers of the block.
  tower(-4.9, 0.6, [[3.2, 9.8, 3.2], [2.4, 3.2, 2.4], [1.2, 2.2, 1.2]]); antenna(-4.9, 15.2, 0.6, 2.4);
  const topRight = tower(4.8, -5.4, [[4, 10.5, 3.5], [3.2, 5.5, 2.8], [1.6, 3, 1.6]]); antenna(4.8, topRight, -5.4, 3);
  const topCentre = tower(-1.2, -8.8, [[5.2, 12, 4], [4, 6.5, 3.2], [2.2, 5, 2.2]], { power: 0.75 }); antenna(-1.2, topCentre, -8.8, 3.5);
  tower(-9.8, -2.5, [[3.4, 6, 3], [2.6, 3.2, 2.4]], { power: 0.75 });
  tower(16.5, -12, [[6, 16, 5], [4.5, 8, 4], [2, 6, 2]], { power: 0.7 });
  tower(15.5, 4, [[4.5, 7, 5], [3.4, 4, 3.6]], { power: 0.7 });
  tower(-11.5, -13, [[5, 14, 5], [3.6, 7, 3.6]], { power: 0.7 });
  // The city behind: silhouettes with a thin outline.
  for (let i = 0; i < (lite ? 16 : 26); i++) {
    const x = -70 + R() * 140, z = -22 - R() * 60, w = 4 + R() * 6, h = 10 + R() * 30;
    if ((Math.abs(x) < 9 && z > -30) || (x > 5.5 && x < 13)) continue;
    const top = tower(x, z, [[w, h * 0.65, w * 0.85], [w * 0.7, h * 0.35, w * 0.6]], { power: 0.6, far: true });
    bar(0.45, 0.45, 0.45, BEACONS[beacons++ % 2], x, top + 0.3, z);
  }

  // The menu signs (red: you can open it) and the signs of the neighbourhood.
  const kana = canDrawKana();
  const marquee = sign("@DAVIDR935", PURPLE, 4.3, 0.95); marquee.position.set(-0.2, 3.98, 1.78);
  const signs = {};
  [["projects", 2.95], ["about", 2.1], ["music", 2.1], ["contact", 2.75]].forEach(([id, width], i) => {
    const y = 8.9 - i * 1.08;
    signs[id] = sign(id.toUpperCase(), RED, width, 0.78);
    signs[id].position.set(-3.22 + width / 2 + 0.12, y, 2.32);
    box(0.2, 0.06, 0.06, mat(0x241d3a), -3.22, y, 2.25);
  });
  const robot = sign(kana ? "ロボット" : "ROBOT", PURPLE, 0.72, 2.5, { vertical: true }); robot.position.set(2.2, 4.5, 0.55); robot.rotation.y = Math.PI / 2;
  const learning = sign(kana ? "機械学習" : "MACHINE LEARNING", RED, kana ? 1.5 : 1.25, kana ? 5.4 : 6.2, { vertical: true, back: "#3a0610" }); learning.position.set(5.9, 9.2, -3.58);
  const motto = sign(kana ? "機械 × 電子 × ソフト × AI" : "MECH × ELEC × SOFT × AI", PURPLE, 4.6, 0.9, { back: "#160a2e" }); motto.position.set(-1.2, 12.9, -6.72);
  const painted = [marquee, robot, learning, motto, ...Object.values(signs)];

  // The vending machine.
  box(0.95, 1.9, 0.75, mat(0x0c0a16), 3.35, 1.13, 2.3);
  edges(0.95, 1.9, 0.75, 3.35, 1.13, 2.3, GLOW.purpleSoft, 0.03);
  {
    const c = document.createElement("canvas"); c.width = 96; c.height = 180; const g = c.getContext("2d");
    g.fillStyle = "#efe6ff"; g.fillRect(0, 0, 96, 180);
    for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) { g.fillStyle = pick(["#9b4dff", "#ff2444", "#1a1030", "#9b4dff"]); g.fillRect(10 + k * 21, 12 + f * 30, 13, 22); }
    g.fillStyle = "#1a1030"; g.fillRect(8, 136, 80, 34);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); m.color.setScalar(0.8);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.55), m); p.position.set(3.35, 1.2, 2.69); scene.add(p);
  }

  // The street lamp.
  cylinder(0.05, 4.3, mat(0x241d3a), -2.7, 2.33, 4.3);
  box(1.0, 0.06, 0.06, mat(0x241d3a), -2.25, 4.45, 4.3);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 20), glow(WHITE, 1.7)); bulb.position.set(-1.8, 4.32, 4.3); scene.add(bulb);

  // Cables between buildings.
  const cable = (a, b, sag) => {
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5); mid.y -= sag;
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, mid, b]), 16, 0.018, 5), mat(0x1a1430)));
  };
  cable(new THREE.Vector3(-3.3, 9.6, 1.6), new THREE.Vector3(2.1, 5.9, 1.4), 0.9);
  cable(new THREE.Vector3(-3.3, 9.7, 0.4), new THREE.Vector3(2.9, 11.5, -3.8), 1.4);
  cable(new THREE.Vector3(-2.6, 4.45, 4.3), new THREE.Vector3(-3.3, 6.2, 2.0), 0.3);

  // The avenue that runs to the horizon, with trails of light.
  for (const x of [7.4, 11.4]) bar(0.06, 0.03, 300, GLOW.purple, x, 0.03, -110);
  for (let z = -250; z < 40; z += 4) bar(0.05, 0.02, 1.4, GLOW.dash, 9.4, 0.025, z);
  const trails = [];
  function trail(x, z, length, dz, color, speed) {
    const c = document.createElement("canvas"); c.width = 128; c.height = 4; const g = c.getContext("2d");
    const d = g.createLinearGradient(0, 0, 128, 0); d.addColorStop(0, color + "00"); d.addColorStop(1, color + "ff");
    g.fillStyle = d; g.fillRect(0, 0, 128, 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const group = new THREE.Group();
    const tail = new THREE.Mesh(new THREE.PlaneGeometry(length, 0.2), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
    tail.material.color.setScalar(1.6); tail.position.x = -length / 2;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.24), dz < 0 ? GLOW.red : GLOW.white);
    group.add(tail, head); group.position.set(x, 0.22, z); group.rotation.y = dz < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(group);
    trails.push({ group, z0: z, v: dz * speed });
  }
  if (loop) { // A seamless loop for recordings: evenly spaced trails that each take the next one's place.
    for (let i = 0; i < 4; i++) { trail(8.4, -214 + i * 65, 11, -1, "#ff2444", 65 / loop); trail(10.4, -190 + i * 65, 9, 1, "#c9a6ff", 65 / loop); }
  } else {
    trail(8.4, -6, 10, -1, "#ff2444", 0.014 + R() * 0.008); trail(8.4, -52, 12, -1, "#ff2444", 0.014 + R() * 0.008);
    trail(10.4, -24, 10, 1, "#c9a6ff", 0.014 + R() * 0.008); trail(10.4, 9, 8, 1, "#c9a6ff", 0.014 + R() * 0.008);
  }
  const wrap = z => ((z + 220) % 260 + 260) % 260 - 220;

  // Lights.
  scene.add(new THREE.HemisphereLight(0x8a63ff, 0x0b0616, 1.0));
  const moon = new THREE.DirectionalLight(0xb9a6ff, 0.9); moon.position.set(14, 16, 6); scene.add(moon);
  lamp(PURPLE, 14, 9, -0.2, 3.98, 2.9);
  lamp(RED, 16, 9, -1.6, 7.0, 3.3);
  lamp(WHITE, 12, 8, -0.2, 1.9, 3.3);
  lamp(WHITE, 10, 11, -1.8, 4.32, 4.3);
  lamp(PURPLE, 7, 6, 3.35, 1.3, 3.4);
  lamp(RED, 18, 12, 6.6, 9.2, -2.4);

  // Fine rain: two copies of the same sheet, one above the other, falling for ever.
  const RAIN_TOP = 15, rainSpeed = loop ? RAIN_TOP * Math.max(1, Math.round(0.018 * loop / RAIN_TOP)) / loop : 0.018;
  const drops = [];
  for (let i = 0; i < (lite ? 450 : 900); i++) { const x = -13 + R() * 26, y = R() * RAIN_TOP, z = -8 + R() * 22; drops.push(x, y, z, x + 0.04, y - 0.42, z); }
  const rainShape = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(drops, 3));
  const rainLook = new THREE.LineBasicMaterial({ color: 0xcdb8ff, transparent: true, opacity: 0.16 });
  const rain = [new THREE.LineSegments(rainShape, rainLook), new THREE.LineSegments(rainShape, rainLook)];
  for (const sheet of rain) { sheet.frustumCulled = false; scene.add(sheet); }

  closeBars();

  // Bloom. Only the scene needs smooth edges, so it is drawn on its own multisampled target (where
  // the device can afford one) and the effects work on a plain copy of it.
  const samples = lite ? 0 : 4;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: !samples }));
  let smooth = null;
  if (samples) {
    smooth = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples });
    const copy = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { map: { value: smooth.texture } }, depthTest: false, depthWrite: false,
      vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform sampler2D map; varying vec2 at; void main() { gl_FragColor = texture2D(map, at); }",
    }));
    const pass = new Pass(); pass.needsSwap = false;
    pass.render = (r, write, read) => { r.setRenderTarget(smooth); r.render(scene, camera); r.setRenderTarget(read); copy.render(r); };
    composer.addPass(pass);
  } else composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.6, 0.6, 0.55);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  // Every size is set here: the canvas, the scene, the glow (a blur does not need more than a
  // quarter of the picture) and the mirror.
  function fit() {
    dpr = Math.min(sharpest, Math.sqrt(budget / (W * H)));
    renderer.setPixelRatio(dpr); renderer.setSize(W, H);
    composer.setPixelRatio(dpr); composer.setSize(W, H);
    smooth?.setSize(Math.round(W * dpr), Math.round(H * dpr));
    bloom.setSize(W * dpr / 2, H * dpr / 2);
    mirror.getRenderTarget().setSize(Math.round(W * dpr * MIRROR), Math.round(H * dpr * MIRROR));
  }
  fit();

  // ---- Camera: it drifts towards wherever it has been sent, and settles. ----
  let layout = W >= 900 && W / H >= 1.25 && H >= 560 ? "wide" : "tall", place = "home";
  const now = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 31, ox: 0, oy: 0, sway: 1 };
  const goal = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 31, ox: 0, oy: 0, sway: 1 };
  const arm = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  function aim(snap) {
    const p = POSES[layout][place];
    goal.pos.fromArray(p.pos); goal.look.fromArray(p.look); goal.fov = p.fov; goal.ox = p.ox; goal.oy = p.oy; goal.sway = p.sway;
    if (snap) { now.pos.copy(goal.pos); now.look.copy(goal.look); now.fov = goal.fov; now.ox = goal.ox; now.oy = goal.oy; now.sway = goal.sway; }
  }
  aim(true);
  scene.updateMatrixWorld(true);

  // In a recording that loops, every rhythm has to fit the loop a whole number of times.
  const CYCLE = loop ? loop / Math.max(1, Math.round(loop / 4600)) : 4600;
  const BEAT = loop ? 2 * Math.PI * Math.max(1, Math.round(loop / 4400)) / loop : 2 * Math.PI / 4400;
  let clock = 0;
  function update(t, dt) {
    const k = 1 - Math.exp(-dt / 340);
    now.pos.lerp(goal.pos, k); now.look.lerp(goal.look, k);
    now.fov += (goal.fov - now.fov) * k; now.ox += (goal.ox - now.ox) * k; now.oy += (goal.oy - now.oy) * k; now.sway += (goal.sway - now.sway) * k;
    const angle = loop ? 0 : Math.sin(t / 5200) * 0.07 * now.sway;
    arm.subVectors(now.pos, now.look).applyAxisAngle(UP, angle);
    camera.position.addVectors(now.look, arm);
    camera.fov = now.fov; camera.aspect = W / H;
    camera.lookAt(now.look);
    camera.setViewOffset(W, H, -W * now.ox, H * now.oy, W, H);
    camera.updateMatrixWorld();
    const fall = (t * rainSpeed) % RAIN_TOP;
    rain[0].position.y = -fall; rain[1].position.y = RAIN_TOP - fall;
    for (const e of trails) e.group.position.z = wrap(e.z0 + e.v * t);
    BEACONS.forEach((b, i) => b.color.copy(beaconRed).multiplyScalar(0.3 + 1.6 * (0.5 + 0.5 * Math.sin(t * BEAT + i * 2.3)) ** 3));
    net.rotation.y = NET.turn + (loop ? 0 : Math.sin(t / 4100) * 0.1);
    links.forEach(({ a, along, shift }, k) => { // each signal crosses, rests, and crosses again
      const u = (t / CYCLE + shift) % 1, f = Math.min(1, u / 0.42), ease = f * f * (3 - 2 * f), size = Math.sin(Math.PI * f);
      sparkAt.makeScale(size, size, size).setPosition(a.x + along.x * ease, a.y + along.y * ease, a.z + along.z * ease);
      sparks.setMatrixAt(k, sparkAt);
    });
    sparks.instanceMatrix.needsUpdate = true;
  }

  // At rest the city is drawn 30 times a second: plenty for rain and a slow camera, and half the
  // work. While the camera travels to a sign, as often as the screen allows, up to about 90.
  let running = false, frameId = 0, last = 0, counted = 0, spent = 0;
  function frame(time) {
    frameId = requestAnimationFrame(frame);
    const travelling = now.pos.distanceToSquared(goal.pos) + now.look.distanceToSquared(goal.look) > 0.001;
    if (time - last < (travelling ? 10 : 29)) return;
    const dt = Math.min(50, time - last); last = time; clock += dt;
    update(clock, dt);
    composer.render();
    onFrame?.();
    // If the first seconds cannot hold even 25 frames a second, draw half the pixels from then on.
    if (!full && counted < 150 && ++counted > 30) { spent += dt; if (counted === 150 && spent / 120 > 40) { budget = Math.min(budget, W * H * dpr * dpr / 2); fit(); } }
  }
  function run(on) {
    if (on === running) return;
    running = on;
    if (on) { last = performance.now(); frameId = requestAnimationFrame(frame); } else cancelAnimationFrame(frameId);
  }
  function draw() { update(clock, 0); composer.render(); onFrame?.(); }

  function resize(w, h) {
    W = Math.max(1, w); H = Math.max(1, h);
    fit();
    const next = W >= 900 && W / H >= 1.25 && H >= 560 ? "wide" : "tall";
    if (next !== layout) { layout = next; aim(true); } else aim(false);
    draw();  // a new size empties the canvas: fill it now, not at the next frame due
  }

  const corner = new THREE.Vector3();
  return {
    canvas: renderer.domElement,
    get layout() { return layout; },
    resize,
    setRunning: run,
    draw,
    // Send the camera to a sign ("projects"...) or back home (null). snap: no flight.
    goTo(id, { snap = false } = {}) {
      place = id && POSES[layout][id] ? id : "home";
      aim(snap || !running);
      if (!running) draw();
    },
    // True once the camera is nearly there: the section starts to come in while the flight settles.
    arrived: () => now.pos.distanceTo(goal.pos) < 2,
    // Where a menu sign is on screen, in CSS pixels.
    rectOf(id) {
      const s = signs[id], { width, height } = s.userData;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, behind = false;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        corner.set(sx * width / 2, sy * height / 2, 0.075).applyMatrix4(s.matrixWorld).project(camera);
        if (corner.z > 1) behind = true;
        const px = (corner.x * 0.5 + 0.5) * W, py = (-corner.y * 0.5 + 0.5) * H;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, visible: !behind && x1 > 0 && x0 < W && y1 > 0 && y0 < H };
    },
    // The sign under the pointer or the keyboard focus burns brighter.
    setHot(id) { for (const key of SIGNS) signs[key].userData.face.color.setScalar(key === id ? 2.1 : 1.2); if (!running) draw(); },
    // A sign you have already opened stays lit in white.
    setVisited(id) { signs[id].userData.paint({ color: WHITE }); if (!running) draw(); },
    // All four opened: the lab says thanks.
    celebrate() { marquee.userData.paint({ text: "THANKS FOR LOOKING AROUND" }); if (!running) draw(); },
    // Repaint every sign, for when the typeface arrives late.
    repaint() { for (const s of painted) s.userData.paint(); if (!running) draw(); },
    // Recordings: draw the city exactly as it is at time t (ms), from a given place.
    drawAt(t, id = null) { place = id && POSES[layout][id] ? id : "home"; aim(true); clock = t; update(t, 0); composer.render(); },
  };
}
