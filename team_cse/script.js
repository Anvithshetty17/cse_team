/* ============================================================
   TEAM DATA – edit names / roles here. Leave role "" to hide it.
   Photos live in the /photos folder (w/h = image size in px).
   ============================================================ */
const TEAM = [
  { file: "07.jpg", w: 832,  h: 1209, name: "Yunith" }, { file: "08.jpg", w: 1024, h: 1024, name: "Sathish Kumar" },
  { file: "09.jpg", w: 1024, h: 1024, name: "Guru" }, { file: "10.jpg", w: 608,  h: 1080, name: "Rafaqat Hussain" },
  { file: "11.jpg", w: 809,  h: 1080, name: "Pranesh" }, { file: "12.jpg", w: 809,  h: 1080, name: "Prafulla Raju" },
  { file: "13.jpg", w: 1024, h: 1024, name: "Chetan" }, { file: "14.jpg", w: 809,  h: 1080, name: "Akshay" },
  { file: "15.jpg", w: 863,  h: 1152, name: "Harish" }, { file: "16.jpg", w: 1024, h: 1024, name: "Supin" },
  { file: "17.jpg", w: 1024, h: 1024, name: "Ajay" }, { file: "18.jpg", w: 809,  h: 1080, name: "Shreyas S" },
  { file: "19.jpg", w: 810,  h: 1080, name: "Isha" }, { file: "20.jpg", w: 950,  h: 1056, name: "Preethika Shetty" },
  { file: "21.jpg", w: 810,  h: 1080, name: "Khushi" }, { file: "22.jpg", w: 1080, h: 879,  name: "Ashika" },
  { file: "23.jpg", w: 832,  h: 1209, name: "Shreyas Ashwathadi" }, { file: "24.jpg", w: 743,  h: 1080, name: "Prasanta Singh", role: "Manager" },
  { file: "25.jpg", w: 489,  h: 1080, name: "Apoorva" }, { file: "26.jpg", w: 832,  h: 1209, name: "Adithya" },
  { file: "27.jpg", w: 851,  h: 1184, name: "Anvith" },
].map((m, i) => ({ name: `Team Member ${String(i + 1).padStart(2, "0")}`, role: "", ...m }));

/* Manager section – edit name / role here. */
const MANAGER = { file: "29.jpg", w: 864, h: 1152, name: "Prasanta Singh", role: "Manager" };

/* Photos for the "The Crew" section – edit names / captions here. */
const CREW = [
  { file: "28.jpg", w: 1152, h: 864  }, { file: "30.jpg", w: 1152, h: 863  },
].map((m, i) => ({ name: `Crew Moment ${String(i + 1).padStart(2, "0")}`, role: "", ...m }));

/* ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;
const COLORS = ["#4f8fd6", "#e5703c", "#5ea56a", "#f2b94b", "#e58aa3"];
const src = (m) => `photos/${m.file}`;
let order = CREW.map((_, i) => i); // current display order of the crew section (indexes into CREW)

/* ---------- hero title: letter by letter ---------- */
(function buildTitle() {
  let n = 0;
  $$("#title .line").forEach((line) => {
    [...line.dataset.text].forEach((c) => {
      const s = document.createElement("span");
      s.className = "ch"; s.textContent = c === " " ? " " : c;
      if (c === "&") s.classList.add("amp"); s.style.setProperty("--n", n++);
      line.appendChild(s);
    });
  });
})();

/* ---------- hero photo mosaic (random shuffle) ---------- */
const heroEl = $("#top"), mosaic = $("#mosaic");
let tiles = [], mosaicCols = 0, mosaicTimer = null, heroVisible = true, mosaicW = 0;

const tileSize = () => (innerWidth < 640 ? 96 : innerWidth < 1100 ? 130 : 160);

function pickPhoto(i) {
  const c = mosaicCols;
  const near = [i - 1, i + 1, i - c, i + c, i - c - 1, i - c + 1, i + c - 1, i + c + 1]
    .map((n) => (tiles[n] ? tiles[n].idx : -1));
  const cur = tiles[i] ? tiles[i].idx : -1;
  const pool = TEAM.map((_, k) => k).filter((k) => k !== cur && !near.includes(k));
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildMosaic() {
  const s = tileSize(), gap = 10;
  mosaicW = heroEl.clientWidth;
  mosaicCols = Math.ceil(mosaic.clientWidth / (s + gap)) + 2;
  const rows = Math.ceil(mosaic.clientHeight / (s + gap)) + 2;
  mosaic.style.setProperty("--cols", mosaicCols);
  mosaic.style.setProperty("--tile", s + "px");
  mosaic.innerHTML = "";
  tiles = Array.from({ length: mosaicCols * rows }, () => ({ el: document.createElement("div"), idx: -1 }));
  tiles.forEach((t, i) => {
    t.idx = pickPhoto(i);
    t.el.className = "tile";
    t.el.style.setProperty("--d", (Math.random() * 1.4).toFixed(2) + "s");
    t.el.innerHTML = `<img src="${src(TEAM[t.idx])}" alt="" draggable="false">`;
    t.el.addEventListener("click", () => openLightbox(TEAM, t.idx));
    mosaic.appendChild(t.el);
  });
}

function swapTile(i, delay = 0) {
  setTimeout(() => {
    const t = tiles[i];
    if (!t) return;
    const next = pickPhoto(i);
    const img = new Image();
    img.src = src(TEAM[next]); img.alt = ""; img.draggable = false;
    t.el.classList.remove("flip"); void t.el.offsetWidth; t.el.classList.add("flip");
    setTimeout(() => { t.idx = next; t.el.replaceChildren(img); }, 350);
  }, delay);
}

function shuffleMosaic() { tiles.forEach((_, i) => swapTile(i, Math.random() * 1000)); }

function startMosaic() {
  clearInterval(mosaicTimer);
  if (reduceMotion) return;
  mosaicTimer = setInterval(() => {
    if (!heroVisible || document.hidden || heroMode !== "mosaic") return;
    const n = 2 + Math.floor(Math.random() * 3);
    for (let k = 0; k < n; k++) swapTile(Math.floor(Math.random() * tiles.length), k * 180);
  }, 800);
}

new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(heroEl);
let resizeT;
addEventListener("resize", () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => { if (Math.abs(heroEl.clientWidth - mosaicW) > 40) buildMosaic(); }, 250);
});
buildMosaic();
startMosaic();

/* ---------- hero floating polaroids (alternate style) ---------- */
const floaters = [];
function buildFloaters() {
  const spots = [
    { x: 6,  y: 22, w: 150, r: -8, d: 0.04 }, { x: 80, y: 16, w: 170, r: 7,  d: 0.07 },
    { x: 14, y: 62, w: 130, r: 6,  d: 0.1 },  { x: 76, y: 60, w: 150, r: -6, d: 0.05 },
    { x: 66, y: 78, w: 110, r: 5,  d: 0.09, m: 1 }, { x: 27, y: 5, w: 100, r: -5, d: 0.12, m: 1 },
  ];
  const wrap = $("#floaters");
  wrap.innerHTML = ""; floaters.length = 0;
  const pick = [...TEAM.keys()].sort(() => Math.random() - 0.5).slice(0, spots.length);
  spots.forEach((p, i) => {
    const el = document.createElement("div");
    el.className = "floater" + (p.m ? " hide-m" : "");
    el.style.cssText = `left:${p.x}%;top:${p.y}%`;
    el.innerHTML = `<div class="frame" style="--w:clamp(${p.w * 0.55}px,${p.w / 14}vw,${p.w}px);--r:${p.r}deg;--t:${6 + i}s;--in:${0.2 + i * 0.15}"><img src="${src(TEAM[pick[i]])}" alt="" loading="eager"></div>`;
    wrap.appendChild(el);
    floaters.push({ el, depth: p.d });
  });
}

/* ---------- hero style toggle ---------- */
let heroMode = "mosaic";
function setHeroMode(mode, save = true) {
  heroMode = mode;
  heroEl.dataset.mode = mode;
  $$(".mode-toggle button").forEach((b) => {
    const on = b.dataset.mode === mode;
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
  });
  if (mode === "polaroids") buildFloaters();
  if (save) { try { localStorage.setItem("heroMode", mode); } catch (e) {} }
}
$$(".mode-toggle button").forEach((b) => b.addEventListener("click", () => setHeroMode(b.dataset.mode)));
try { const saved = localStorage.getItem("heroMode"); if (saved === "polaroids") setHeroMode(saved, false); } catch (e) {}

/* ---------- marquee ---------- */
(function buildMarquee() {
  const fill = (id, list) => {
    const html = list.map((m) => `<img src="${src(m)}" alt="" loading="lazy" width="${m.w}" height="${m.h}">`).join("");
    $(id).innerHTML = html + html; // doubled for seamless loop
  };
  fill("#trackA", TEAM);
  fill("#trackB", [...TEAM].reverse());
})();

/* ---------- crew grid (group photos) ---------- */
const grid = $("#grid");
function renderGrid() {
  grid.innerHTML = "";
  order.forEach((idx, pos) => {
    const m = CREW[idx];
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.idx = pos;
    card.style.setProperty("--i", pos % 4);
    card.style.setProperty("--accent", COLORS[idx % COLORS.length]);
    card.style.setProperty("--rot", ((idx % 5) - 2) * 0.7 + "deg");
    card.style.setProperty("--tape", ((idx % 3) - 1) * 4 + "deg");
    card.innerHTML = `
      <div class="card-inner">
        <span class="tape"></span>
        <div class="photo">
          <img src="${src(m)}" alt="${m.name}" loading="lazy" width="${m.w}" height="${m.h}">
          <span class="glare"></span>
        </div>
        <div class="cap"><b>${m.name}</b><span>${m.role || "#" + String(idx + 1).padStart(2, "0")}</span></div>
      </div>`;
    grid.appendChild(card);
    revealObserver.observe(card);
    bindTilt(card);
    card.addEventListener("click", () => openLightbox(order.map((k) => CREW[k]), pos));
  });
}

function bindTilt(card) {
  if (!finePointer || reduceMotion) return;
  const inner = $(".card-inner", card);
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    card.classList.add("tilting");
    inner.style.setProperty("--ry", (px - 0.5) * 16 + "deg");
    inner.style.setProperty("--rx", (0.5 - py) * 14 + "deg");
    inner.style.setProperty("--gx", px * 100 + "%");
    inner.style.setProperty("--gy", py * 100 + "%");
    $(".glare", card).style.setProperty("--gx", px * 100 + "%");
    $(".glare", card).style.setProperty("--gy", py * 100 + "%");
  });
  card.addEventListener("pointerleave", () => {
    card.classList.remove("tilting");
    inner.style.setProperty("--rx", "0deg");
    inner.style.setProperty("--ry", "0deg");
  });
}

/* ---------- reveal on scroll ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); revealObserver.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
$$(".reveal").forEach((el) => revealObserver.observe(el));

/* ---------- count-up stats ---------- */
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    countObserver.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = to + suf; return; }
    const t0 = performance.now(), dur = 1800;
    (function tick(t) {
      const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * eased).toLocaleString() + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, { threshold: 0.6 });
$$("[data-count]").forEach((el) => countObserver.observe(el));

/* ---------- lightbox ---------- */
const lb = $("#lightbox");
let lbPos = 0, lbList = TEAM;
function showLb(pos) {
  lbPos = (pos + lbList.length) % lbList.length;
  const m = lbList[lbPos];
  $("#lbImg").src = src(m); $("#lbImg").alt = m.name;
  $("#lbName").textContent = m.name; $("#lbRole").textContent = m.role;
}
function openLightbox(list, pos) {
  lbList = list;
  showLb(pos); lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeLightbox() {
  lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
$("#lbClose").onclick = closeLightbox;
$("#lbPrev").onclick = () => showLb(lbPos - 1);
$("#lbNext").onclick = () => showLb(lbPos + 1);
lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
addEventListener("keydown", (e) => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showLb(lbPos - 1);
  if (e.key === "ArrowRight") showLb(lbPos + 1);
});
let tx = null;
lb.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
lb.addEventListener("touchend", (e) => {
  if (tx == null) return;
  const dx = e.changedTouches[0].clientX - tx;
  if (Math.abs(dx) > 50) showLb(lbPos + (dx < 0 ? 1 : -1));
  tx = null;
});

/* ---------- shuffle ---------- */
function shuffle() {
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  renderGrid();
  confettiBurst(innerWidth / 2, innerHeight / 2);
}
$("#shuffle").onclick = () => { $("#crew").scrollIntoView({ behavior: "smooth" }); setTimeout(shuffle, 350); };
$("#shuffleHero").onclick = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  confettiBurst(r.left + r.width / 2, r.top + r.height / 2);
  if (heroMode === "polaroids") buildFloaters(); else shuffleMosaic();
};

/* ---------- pinboard (draggable polaroids) ---------- */
const board = $("#board");
const firstNames = {};
TEAM.forEach((m) => { const f = m.name.split(" ")[0]; firstNames[f] = (firstNames[f] || 0) + 1; });
function pinLabel(m, i) {
  if (m.name.startsWith("Team Member")) return String(i + 1).padStart(2, "0");
  const [first, ...rest] = m.name.split(" ");
  return firstNames[first] > 1 && rest.length ? `${first} ${rest[0][0]}.` : first;
}
let boardW = 0;
function layoutBoard() {
  boardW = board.clientWidth;
  board.innerHTML = "";
  const pinW = Math.min(170, Math.max(110, innerWidth * 0.15));
  const pinH = pinW + 36;
  const cols = Math.max(2, Math.floor(boardW / (pinW * 0.92)));
  const rows = Math.ceil(TEAM.length / cols);
  const cellW = boardW / cols, cellH = pinH * 0.9;
  const boardH = rows * cellH + pinH * 0.5;
  board.style.height = boardH + "px";
  TEAM.forEach((m, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    const x = c * cellW + (cellW - pinW) / 2 + (Math.random() - 0.5) * cellW * 0.25;
    const y = r * cellH + 24 + (Math.random() - 0.5) * 20;
    const pin = document.createElement("div");
    pin.className = "pin";
    pin.style.cssText = `left:${(x / boardW) * 100}%;top:${(y / boardH) * 100}%;--r:${(Math.random() * 14 - 7).toFixed(1)}deg;--c:${COLORS[i % COLORS.length]}`;
    pin.innerHTML = `<img src="${src(m)}" alt="${m.name}" loading="lazy" draggable="false"><span>${pinLabel(m, i)}</span>`;
    board.appendChild(pin);
    makeDraggable(pin);
  });
}
let zTop = 10;
function makeDraggable(pin) {
  pin.addEventListener("pointerdown", (e) => {
    pin.setPointerCapture(e.pointerId);
    pin.classList.add("drag"); pin.style.zIndex = ++zTop;
    const b = board.getBoundingClientRect(), p = pin.getBoundingClientRect();
    const ox = e.clientX - p.left, oy = e.clientY - p.top;
    const move = (ev) => {
      const x = Math.min(Math.max(ev.clientX - b.left - ox, -10), b.width - p.width + 10);
      const y = Math.min(Math.max(ev.clientY - b.top - oy, -10), b.height - p.height + 10);
      pin.style.left = (x / b.width) * 100 + "%";
      pin.style.top = (y / b.height) * 100 + "%";
    };
    const up = () => {
      pin.classList.remove("drag");
      pin.removeEventListener("pointermove", move);
      pin.removeEventListener("pointerup", up);
      pin.removeEventListener("pointercancel", up);
    };
    pin.addEventListener("pointermove", move);
    pin.addEventListener("pointerup", up);
    pin.addEventListener("pointercancel", up);
  });
}
let lastBoardW = 0;
new ResizeObserver(() => {
  if (Math.abs(board.clientWidth - lastBoardW) > 40) { lastBoardW = board.clientWidth; layoutBoard(); }
}).observe(board);

/* ---------- spotlight carousel ---------- */
let spPos = 0, spTimer = null;
const card = $("#stageCard");
const dots = $("#dots");
TEAM.forEach((_, i) => {
  const b = document.createElement("button");
  b.setAttribute("aria-label", `Show member ${i + 1}`);
  b.onclick = () => { goSpot(i, i > spPos ? 1 : -1); restartSpot(); };
  dots.appendChild(b);
});
function paintSpot() {
  const m = TEAM[spPos];
  $("#spImg").src = src(m); $("#spImg").alt = m.name;
  $("#spName").textContent = m.name; $("#spRole").textContent = m.role;
  $("#spNum").textContent = String(spPos + 1).padStart(2, "0");
  $$("button", dots).forEach((b, i) => b.classList.toggle("on", i === spPos));
}
function goSpot(i, dir = 1) {
  spPos = (i + TEAM.length) % TEAM.length;
  if (reduceMotion) return paintSpot();
  card.style.setProperty("--dir", dir * 60 + "px");
  card.style.setProperty("--dir-r", dir * 4 + "deg");
  card.classList.add("swap");
  setTimeout(() => { paintSpot(); card.style.setProperty("--dir", dir * -60 + "px"); requestAnimationFrame(() => card.classList.remove("swap")); }, 280);
}
function restartSpot() {
  clearInterval(spTimer);
  if (!reduceMotion) spTimer = setInterval(() => goSpot(spPos + 1, 1), 5000);
}
$("#spPrev").onclick = () => { goSpot(spPos - 1, -1); restartSpot(); };
$("#spNext").onclick = () => { goSpot(spPos + 1, 1); restartSpot(); };
$("#stage").addEventListener("mouseenter", () => clearInterval(spTimer));
$("#stage").addEventListener("mouseleave", restartSpot);
paintSpot(); restartSpot();

/* ---------- scroll + pointer effects ---------- */
const nav = $("#nav"), progress = $("#progress"), splashes = $$(".splash");
function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  nav.classList.toggle("scrolled", y > 30);
  if (!reduceMotion && y < innerHeight * 1.2) {
    splashes.forEach((s, i) => (s.style.translate = `0 ${y * (0.12 + i * 0.07)}px`));
  }
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

if (finePointer && !reduceMotion) {
  const blob = $("#cursorBlob");
  let mx = innerWidth / 2, my = innerHeight / 2, bx = mx, by = my;
  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY; blob.classList.add("on");
    const nx = (mx / innerWidth - 0.5) * 2, ny = (my / innerHeight - 0.5) * 2;
    mosaic.style.translate = `${nx * -14}px ${ny * -14}px`;
    floaters.forEach((f) => (f.el.style.transform = `translate(${nx * -f.depth * 300}px, ${ny * -f.depth * 300}px)`));
  });
  (function loop() {
    bx += (mx - bx) * 0.08; by += (my - by) * 0.08;
    blob.style.transform = `translate(${bx}px, ${by}px)`;
    requestAnimationFrame(loop);
  })();
}

/* ---------- confetti ---------- */
const cv = $("#confetti"), cx = cv.getContext("2d");
let parts = [], raf = null;
function sizeCanvas() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
sizeCanvas(); addEventListener("resize", sizeCanvas);
function confettiBurst(x, y) {
  if (reduceMotion) return;
  const d = devicePixelRatio;
  for (let i = 0; i < 90; i++) {
    const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 10;
    parts.push({ x: x * d, y: y * d, vx: Math.cos(a) * s * d, vy: (Math.sin(a) * s - 6) * d,
      w: (6 + Math.random() * 8) * d, h: (4 + Math.random() * 6) * d, r: Math.random() * 6, vr: Math.random() * 0.4 - 0.2,
      c: COLORS[i % COLORS.length], life: 1 });
  }
  if (!raf) raf = requestAnimationFrame(stepConfetti);
}
function stepConfetti() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter((p) => p.life > 0);
  parts.forEach((p) => {
    p.vy += 0.35 * devicePixelRatio; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= 0.012;
    cx.save(); cx.globalAlpha = Math.max(p.life, 0); cx.translate(p.x, p.y); cx.rotate(p.r);
    cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
  });
  raf = parts.length ? requestAnimationFrame(stepConfetti) : null;
  if (!raf) cx.clearRect(0, 0, cv.width, cv.height);
}
$("#title").addEventListener("click", (e) => confettiBurst(e.clientX, e.clientY));

/* ---------- manager section ---------- */
(function initManager() {
  const m = MANAGER;
  const img = $("#mgrImg");
  img.src = src(m); img.alt = m.name;
  const [first, ...rest] = m.name.split(" ");
  $("#mgrName").innerHTML = `<span>${first}</span> <span class="outline">${rest.join(" ")}</span>`;
  const open = () => openLightbox([m], 0);
  $("#mgrPhoto").addEventListener("click", open);
  $("#mgrZoom").addEventListener("click", open);
})();

/* ---------- go ---------- */
renderGrid();
