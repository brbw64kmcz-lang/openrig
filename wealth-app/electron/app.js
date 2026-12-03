/* =====================================================================
   DATEI 6 von 7:  app.js
   Die Oberfläche von Corporate State: Seitenleiste, alle Seiten
   (Übersicht, Depot, Nachrichten, Ziele, Anlegerprofil, Simulator, Lernen,
   drei Labore, Assistent, Einstellungen), Dialoge und Diagramme.
   Die Rechenlogik kommt aus engines.js.
   ===================================================================== */
"use strict";

// ---------------------------------------------------------------------
// Speicher: in Electron über preload.js, sonst (im Browser) localStorage
// ---------------------------------------------------------------------
const Speicher = window.investmindSpeicher || {
  laden: async () => { try { return JSON.parse(localStorage.getItem("investmind") || "null"); } catch { return null; } },
  speichern: async (d) => { try { localStorage.setItem("investmind", JSON.stringify(d)); } catch { /* ignorieren */ } return true; },
  pfad: async () => "Browser-Speicher (localStorage)",
};

let st;          // AppState: Profil, Depot, Lernfortschritt
let chain;       // Mini-Blockchain im Krypto-Labor
let city;        // Stadtmodell im Immobilien-Labor
let savePath = "";

// ---------------------------------------------------------------------
// Bereiche der App (wie AppSection in Swift)
// ---------------------------------------------------------------------
const ICONS = {
  dashboard: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  portfolio: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>',
  goals: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  simulator: '<path d="M4 20h16M5 16l4-5 4 3 6-8"/><path d="M15 6h4v4"/>',
  learn: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  crypto: '<path d="M8 6h6a3 3 0 0 1 0 6H8zM8 12h7a3 3 0 0 1 0 6H8zM8 6v12M10 3.5V6M13 3.5V6M10 18v2.5M13 18v2.5"/>',
  city: '<path d="M3 21h18M5 21V10l5-3v14M10 21V4l9 4v13M13 10h3M13 14h3M13 18h3"/>',
  strategy: '<path d="M12 3v9h9A9 9 0 1 1 12 3z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  assistant: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/>',
  settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2h-1"/><path d="M7 9h7M7 12.5h7M7 16h4"/>',
  profile: '<path d="M12 3a6 6 0 0 0-4 10.5V17h8v-3.5A6 6 0 0 0 12 3z"/><path d="M9.5 20h5M10 8.5a2 2 0 0 1 4 0c0 1.5-2 1.5-2 3"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4"/>',
};
function icon(name, cls = "") {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
}

const SECTIONS = {
  dashboard: { title: "Übersicht", plain: "Dein Vermögen auf einen Blick" },
  portfolio: { title: "Portfolio-Management", plain: "Positionen, Risiko, Rebalancing, Sparpläne" },
  news: { title: "Nachrichten", plain: "Echte Meldungen – verständlich erklärt" },
  profile: { title: "Anlegerprofil", plain: "Wie tickst du beim Geld? Psychologie-Check" },
  goals: { title: "Ziele & Strategie", plain: "Bin ich auf Kurs?" },
  simulator: { title: "Simulator", plain: "Zukunft durchspielen – ohne Risiko" },
  learn: { title: "Lernen", plain: "Kurze Lektionen mit Quiz" },
  crypto: { title: "Krypto-Labor", plain: "Mining, Code und Sicherheit" },
  city: { title: "Immobilien-Labor", plain: "Baue eine Stadt in 3D" },
  strategy: { title: "Strategie-Labor", plain: "Rohstoffe, Optionen, Spieltheorie" },
  assistant: { title: "KI-Assistent", plain: "Fragen stellen, Antworten verstehen" },
  settings: { title: "Einstellungen", plain: "Profil, Schrift, Datenschutz" },
};
const GROUPS = [
  ["Start", ["dashboard", "portfolio", "news", "goals"]],
  ["Du & dein Geld", ["profile", "simulator", "learn"]],
  ["Labore", ["crypto", "city", "strategy"]],
  ["Hilfe", ["assistant", "settings"]],
];
const TABS = ["dashboard", "portfolio", "news", "profile"];

// ---------------------------------------------------------------------
// Ansichts-Zustand (bleibt beim Neuzeichnen erhalten)
// ---------------------------------------------------------------------
const SIM_PRESETS = {
  "Vorsichtig": { "gov-bond": 0.4, "world-etf": 0.3, "cash": 0.2, "gold": 0.1 },
  "Ausgewogen": { "world-etf": 0.6, "green-bond": 0.2, "reit-res": 0.1, "gold": 0.1 },
  "Chancenorientiert": { "world-etf": 0.5, "usa500": 0.2, "btc": 0.1, "clean": 0.1, "pe": 0.1 },
  "Nachhaltig": { "clean": 0.25, "green-bond": 0.3, "infra": 0.25, "world-etf": 0.2 },
};

const view = {
  section: "dashboard",
  stack: [],              // Navigation wie NavigationStack: [{type:"asset", id}, {type:"lesson", course, idx}]
  menuOpen: false,
  sim: { weights: { ...SIM_PRESETS["Ausgewogen"] }, initial: 10000, monthly: 200, years: 20, inflation: false, crash: false },
  der: { u: "Gold", k: "Call kaufen", strike: 100, m: 3 },
  hedge: null,
  gt: null,
  tourRounds: 20,
  city: { tool: "Wohnhaus", heat: false, sel: null, night: false, spin: false, cam: { yaw: 0.78, pitch: 0.55, dist: 11 } },
  chat: [],
  script: null,
  console: [],
  lastMine: "",
  hashText: "Hallo",
  attackQ: 25,
  answer: null,
  range: "1J",            // Zeitraum der Kursdiagramme
  bench: true,            // Vergleich mit dem Welt-ETF anzeigen
  sma: true,              // gleitende Durchschnitte im Asset-Profil
  pf: { sort: "value", dir: -1, tx: "Alle" },
  news: { region: "Alle", q: "", topic: "", limit: 30 },
  psychQuiz: false,
  psychIdx: 0,
};

// Nachrichten (werden über preload.js vom Hauptprozess geholt)
const newsState = { items: [], sources: [], fetchedAt: null, loading: false, live: false, error: "" };

// ---------------------------------------------------------------------
// Ereignisse: Knöpfe bekommen data-click="…" statt onclick (sicherer)
// ---------------------------------------------------------------------
const ACT = { s: new Map(), m: new Map() };
let actScope = "s";
let actSeq = 0;
function on(fn) {
  const id = actScope + (++actSeq);
  ACT[actScope].set(id, fn);
  return id;
}
function runAction(attr, el, ev) {
  const id = el.getAttribute(attr);
  const fn = ACT[id[0]] && ACT[id[0]].get(id);
  if (!fn) return;
  try {
    fn(el, ev);
  } catch (err) {
    toast(err.message || "Etwas ist schiefgelaufen.", "warn");
    if (!(err instanceof Error) || !/Guthaben|Betrag|Krypto|besitzt|Zahl/.test(err.message)) console.error(err.stack || err);
  }
}
document.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-click]");
  if (el && !el.disabled) runAction("data-click", el, ev);
});
document.addEventListener("input", (ev) => {
  const el = ev.target.closest("[data-input]");
  if (el) runAction("data-input", el, ev);
});
document.addEventListener("change", (ev) => {
  const el = ev.target.closest("[data-change]");
  if (el) runAction("data-change", el, ev);
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter" && !ev.shiftKey) {
    const el = ev.target.closest("[data-enter]");
    if (el) { ev.preventDefault(); runAction("data-enter", el, ev); }
  }
  if (ev.key === "Escape" && document.querySelector(".sheet-backdrop:not(.fullscreen)")) closeSheet();
});

// ---------------------------------------------------------------------
// Kleine Bausteine (wie Components.swift)
// ---------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function num(v, fallback = 0) {
  const n = parseFloat(String(v).replace(/\./g, "").replace(",", "."));
  return isFinite(n) ? n : fallback;
}
function parseAmount(v) {
  const s = String(v).trim();
  // "1.500,50" oder "1500.50" oder "1500"
  const n = s.includes(",") ? parseFloat(s.replace(/\./g, "").replace(",", ".")) : parseFloat(s);
  if (!isFinite(n)) throw new Error("Bitte eine Zahl eingeben.");
  return n;
}

function btn(text, fn, { secondary = false, small = false, disabled = false, cls = "" } = {}) {
  return `<button class="btn ${secondary ? "secondary" : "primary"} ${small ? "small" : ""} ${cls}" ${disabled ? "disabled" : ""} data-click="${on(fn)}">${text}</button>`;
}
function card(title, body, { iconName = null, trailing = "", cls = "" } = {}) {
  const head = title
    ? `<div class="card-head">${iconName ? icon(iconName, "lav") : ""}<h3>${title}</h3><span class="spacer"></span>${trailing ? `<span class="trailing">${trailing}</span>` : ""}</div>`
    : "";
  return `<section class="card ${cls}">${head}${body}</section>`;
}
function tile(label, value, sub = "", color = "") {
  return `<div class="tile"><div class="tile-label">${label}</div><div class="tile-value" ${color ? `style="color:${color}"` : ""}>${value}</div>${sub ? `<div class="tile-sub" ${color ? `style="color:${color}"` : ""}>${sub}</div>` : ""}</div>`;
}
function progress(v, cls = "") {
  const p = Math.max(0, Math.min(1, v || 0)) * 100;
  return `<div class="progress ${cls}"><div style="width:${p.toFixed(1)}%"></div></div>`;
}
function badge(kind) {
  const colors = { "ECHTGELD": C.green, "SIMULATION": C.lavender, "LERNEN": C.sky, "DEMODATEN": C.yellow, "LIVE": C.green };
  return `<span class="badge" style="color:${colors[kind]};border-color:${colors[kind]}55;background:${colors[kind]}1f">${kind}</span>`;
}
function change(v) {
  if (v > 0.0005) return `<span class="pos">▲ ${fmtPct(v, 2, true)}</span>`;
  if (v < -0.0005) return `<span class="neg">▼ ${fmtPct(v, 2)}</span>`;
  return `<span class="muted">● ${fmtPct(v, 2)}</span>`;
}
function hint(text, title = "So rechnen wir") {
  const open = st.profile.simple ? "open" : "";
  return `<details class="hint" ${open}><summary>${icon("info")} ${title}</summary><p>${text}</p></details>`;
}
function segmented(options, selected, fn) {
  return `<div class="segmented">${options.map((o, i) =>
    `<button class="${o === selected ? "on" : ""}" data-click="${on(() => fn(o, i))}">${esc(o)}</button>`).join("")}</div>`;
}
function toggle(label, checked, fn) {
  return `<label class="toggle-row"><span>${label}</span><input type="checkbox" class="switch" ${checked ? "checked" : ""} data-change="${on((el) => fn(el.checked))}"></label>`;
}
function slider(label, value, min, max, step, fn, fmt = (v) => fmtNum(v, 0), id = "") {
  const sid = id || "sl" + (++actSeq);
  return `<div class="slider"><div class="slider-head"><span>${label}</span><b id="${sid}-v">${fmt(value)}</b></div>
    <input type="range" min="${min}" max="${max}" step="${step}" value="${value}"
      data-input="${on((el) => { const v = parseFloat(el.value); $(sid + "-v").textContent = fmt(v); fn(v); })}"></div>`;
}
function row(left, right, cls = "") {
  return `<div class="row ${cls}"><div>${left}</div><div class="right">${right}</div></div>`;
}

function toast(text, kind = "ok") {
  const t = $("toast");
  t.textContent = text;
  t.className = "show " + kind;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.className = ""; }, 3200);
}

// ---------------------------------------------------------------------
// Dialoge (wie .sheet in SwiftUI)
// ---------------------------------------------------------------------
function openSheet(buildHtml, { fullscreen = false, after = null } = {}) {
  ACT.m.clear();
  actScope = "m";
  const html = buildHtml();
  actScope = "s";
  $("sheet-layer").innerHTML =
    `<div class="sheet-backdrop ${fullscreen ? "fullscreen" : ""}"><div class="sheet">${html}</div></div>`;
  if (after) after();
}
function closeSheet() {
  $("sheet-layer").innerHTML = "";
  ACT.m.clear();
}
function confirmSheet(title, text, okText = "Ja") {
  return new Promise((resolve) => {
    openSheet(() => `<h2>${esc(title)}</h2><p class="sheet-text">${esc(text)}</p>
      <div class="btn-row end">${btn("Abbrechen", () => { closeSheet(); resolve(false); }, { secondary: true })}
      ${btn(esc(okText), () => { closeSheet(); resolve(true); })}</div>`);
  });
}

// ---------------------------------------------------------------------
// Diagramme (SVG, im Stil von Swift Charts) – mit Maus-Info (Tooltip)
// ---------------------------------------------------------------------
let chartSeq = 0;
const CHARTS = new Map();   // Daten je Diagramm für die Maus-Info

/**
 * Liniendiagramm. Jede Reihe: { name, color, values, start, area, fill, fillTo, baseY, dashed, width, noLine, pos }
 * values = Werte für die Maus-Info, pos = Höhe im Diagramm (falls anders, z. B. gestapelt)
 */
function lineChart({ series, band = null, labels = [], h = 220, fmtY = fmtCompact, zero = false, W = 800, tipX = null, fmtTip = null }) {
  const padR = 18, padT = 14, padB = 28;
  const all = [];
  series.forEach((s) => all.push(...(s.pos || s.values)));
  if (band) { all.push(...band[0], ...band[1]); }
  if (zero) all.push(0);
  let lo = Math.min(...all), hi = Math.max(...all);
  if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
  const span = hi - lo;
  lo -= span * 0.05; hi += span * 0.05;
  const yLabels = [0, 1, 2, 3, 4].map((k) => fmtY(lo + (hi - lo) * k / 4));
  const padL = 18 + 7.6 * Math.max(...yLabels.map((t) => t.length));
  const n = Math.max(...series.map((s) => (s.start || 0) + (s.pos || s.values).length));
  const X = (i) => padL + (W - padL - padR) * (n <= 1 ? 0 : i / (n - 1));
  const Y = (v) => padT + (h - padT - padB) * (1 - (v - lo) / (hi - lo));
  const f = (v) => v.toFixed(1);
  const id = "g" + (++chartSeq);
  let out = `<svg class="chart" data-chart="${id}" viewBox="0 0 ${W} ${h}" preserveAspectRatio="xMidYMid meet">`;
  for (let k = 0; k <= 4; k++) {
    const y = Y(lo + (hi - lo) * k / 4);
    out += `<line x1="${f(padL)}" x2="${W - padR}" y1="${f(y)}" y2="${f(y)}" class="grid"/><text x="${f(padL - 8)}" y="${f(y + 4)}" text-anchor="end" class="axis">${esc(yLabels[k])}</text>`;
  }
  if (zero && lo < 0 && hi > 0) out += `<line x1="${f(padL)}" x2="${W - padR}" y1="${f(Y(0))}" y2="${f(Y(0))}" class="zero"/>`;
  if (band) {
    const top = band[1].map((v, i) => `${f(X(i))},${f(Y(v))}`).join(" ");
    const bottom = band[0].map((v, i) => `${f(X(i))},${f(Y(v))}`).reverse().join(" ");
    out += `<polygon points="${top} ${bottom}" fill="${C.purple}" fill-opacity="0.28"/>`;
  }
  series.forEach((s, si) => {
    const vals = s.pos || s.values, s0 = s.start || 0;
    const pts = vals.map((v, i) => `${f(X(i + s0))},${f(Y(v))}`);
    if (s.fill) {
      const base = s.fillTo
        ? s.fillTo.map((v, i) => `${f(X(i + s0))},${f(Y(v))}`).reverse().join(" ")
        : `${f(X(vals.length - 1 + s0))},${f(Y(s.baseY || 0))} ${f(X(s0))},${f(Y(s.baseY || 0))}`;
      out += `<polygon points="${pts.join(" ")} ${base}" fill="${s.color}" fill-opacity="${s.fill}"/>`;
    }
    if (s.area) {
      out += `<defs><linearGradient id="${id}-${si}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity="0.38"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient></defs>`;
      out += `<polygon points="${f(X(s0))},${h - padB} ${pts.join(" ")} ${f(X(vals.length - 1 + s0))},${h - padB}" fill="url(#${id}-${si})"/>`;
    }
    if (!s.noLine) out += `<polyline points="${pts.join(" ")}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.4}" ${s.dashed ? 'stroke-dasharray="6 5"' : ""} stroke-linejoin="round" stroke-linecap="round"/>`;
  });
  labels.forEach(([i, text]) => {
    const anchor = i === 0 ? "start" : i >= n - 1 ? "end" : "middle";
    out += `<text x="${f(X(i))}" y="${h - 8}" text-anchor="${anchor}" class="axis">${esc(text)}</text>`;
  });
  out += `<g class="hover"></g></svg>`;
  CHARTS.set(id, { X, Y, n, W, h, padT, padB, series, tipX, fmt: fmtTip || fmtY });
  return `<div class="chart-wrap">${out}<div class="chart-tip"></div></div>`;
}

/** Gestapeltes Flächendiagramm (z. B. Vermögen je Anlageklasse) */
function stackedArea(layers, opts = {}) {
  let below = new Array(layers[0].values.length).fill(0);
  const series = layers.map((l) => {
    const top = l.values.map((v, i) => below[i] + v);
    const s = { name: l.name, color: l.color, values: l.values, pos: top, fill: 0.62, fillTo: below, width: 1.2 };
    below = top;
    return s;
  });
  return lineChart({ ...opts, series, zero: true });
}

// Maus-Info: senkrechte Linie, Punkte und Werte an der Mausposition
let hoverSvg = null;
function clearHover() {
  if (!hoverSvg) return;
  const g = hoverSvg.querySelector(".hover");
  if (g) g.innerHTML = "";
  const tip = hoverSvg.parentNode && hoverSvg.parentNode.querySelector(".chart-tip");
  if (tip) tip.classList.remove("on");
  hoverSvg = null;
}
document.addEventListener("pointermove", (ev) => {
  const svg = ev.target && ev.target.closest ? ev.target.closest("svg[data-chart]") : null;
  if (svg !== hoverSvg) clearHover();
  if (!svg) return;
  const m = CHARTS.get(svg.getAttribute("data-chart"));
  if (!m || !m.series.some((s) => s.name)) return;
  hoverSvg = svg;
  const r = svg.getBoundingClientRect();
  const sx = (ev.clientX - r.left) / r.width * m.W;
  const i = Math.max(0, Math.min(m.n - 1, Math.round((sx - m.X(0)) / ((m.X(m.n - 1) - m.X(0)) || 1) * (m.n - 1))));
  const x = m.X(i);
  let g = `<line x1="${x}" x2="${x}" y1="${m.padT}" y2="${m.h - m.padB}" class="cross"/>`;
  let rows = "";
  for (const s of m.series) {
    const k = i - (s.start || 0);
    if (!s.name || k < 0 || k >= s.values.length) continue;
    g += `<circle cx="${x}" cy="${m.Y((s.pos || s.values)[k])}" r="4.5" fill="${s.color}" class="cross-dot"/>`;
    rows = `<div class="tip-row"><i style="background:${s.color}"></i><span>${esc(s.name)}</span><b>${esc(m.fmt(s.values[k]))}</b></div>` + rows;
  }
  svg.querySelector(".hover").innerHTML = g;
  const tip = svg.parentNode.querySelector(".chart-tip");
  tip.innerHTML = (m.tipX ? `<div class="tip-h">${esc(m.tipX(i))}</div>` : "") + rows;
  const px = x / m.W * r.width;
  tip.style.left = px + "px";
  tip.classList.toggle("flip", px > r.width * 0.6);
  tip.classList.add("on");
});

function donut(slices, centerText, size = 180) {
  const r = 70, cx = 90, cy = 90, circ = 2 * Math.PI * r;
  let offset = 0;
  let out = `<svg class="donut" viewBox="0 0 180 180" width="${size}" height="${size}">`;
  out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="22"/>`;
  for (const [name, , share] of slices) {
    const len = Math.max(0, share * circ - 2);
    out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${CLASS_COLORS[name] || C.gray}" stroke-width="22"
      stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"><title>${esc(name)}: ${fmtPct(share)}</title></circle>`;
    offset += share * circ;
  }
  out += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-small">Gesamt</text>`;
  out += `<text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-big">${esc(centerText)}</text>`;
  return out + "</svg>";
}

function bars(values, labels, { colors = null, fmt = fmtCompact, h = 210, W = 800 } = {}) {
  const hi = Math.max(0, ...values), lo = Math.min(0, ...values);
  const padL = 14, padR = 14, padT = 22, padB = lo < 0 ? 46 : 30;   // Platz für Werte unter negativen Balken
  const span = hi - lo || 1;
  const n = values.length;
  const slot = (W - padL - padR) / n;
  const bw = Math.min(56, slot * 0.68);
  const Y = (v) => padT + (h - padT - padB) * (1 - (v - lo) / span);
  let out = `<svg class="chart" viewBox="0 0 ${W} ${h}" preserveAspectRatio="xMidYMid meet">`;
  out += `<line x1="${padL}" x2="${W - padR}" y1="${Y(0)}" y2="${Y(0)}" class="grid"/>`;
  values.forEach((v, i) => {
    const x = padL + slot * i + (slot - bw) / 2;
    const y1 = Y(Math.max(v, 0)), y2 = Y(Math.min(v, 0));
    const color = colors ? colors[i % colors.length] : C.blue;
    out += `<rect x="${x}" y="${y1}" width="${bw}" height="${Math.max(1, y2 - y1)}" rx="6" fill="${color}"><title>${esc(labels[i])}: ${esc(fmt(v))}</title></rect>`;
    out += `<text x="${x + bw / 2}" y="${v >= 0 ? y1 - 6 : y2 + 14}" text-anchor="middle" class="bar-val">${esc(fmt(v))}</text>`;
    out += `<text x="${x + bw / 2}" y="${h - 9}" text-anchor="middle" class="axis">${esc(labels[i])}</text>`;
  });
  return out + "</svg>";
}

function sparkline(values, color) {
  const lo = Math.min(...values), hi = Math.max(...values);
  const pts = values.map((v, i) => `${(i * 110 / (values.length - 1)).toFixed(1)},${(28 - 24 * (v - lo) / ((hi - lo) || 1)).toFixed(1)}`).join(" ");
  return `<svg class="spark" viewBox="0 0 110 32"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
}

/** Netzdiagramm (Radar) für das Anlegerprofil, Werte 0–1 */
function radar(items) {
  const cx = 170, cy = 160, R = 112, n = items.length;
  const pt = (k, r) => [cx + r * Math.sin(2 * Math.PI * k / n), cy - r * Math.cos(2 * Math.PI * k / n)];
  const poly = (r) => items.map((_, k) => pt(k, r).map((v) => v.toFixed(1)).join(",")).join(" ");
  let out = `<svg class="radar" viewBox="-40 0 420 320">`;
  for (const q of [0.25, 0.5, 0.75, 1]) out += `<polygon points="${poly(R * q)}" class="radar-ring"/>`;
  items.forEach((_, k) => { const [x, y] = pt(k, R); out += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="radar-ring"/>`; });
  const data = items.map((it, k) => pt(k, R * (it.value === null ? 0 : Math.max(0.04, it.value))));
  out += `<polygon points="${data.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" class="radar-area"/>`;
  data.forEach(([x, y], k) => { if (items[k].value !== null) out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="radar-dot"><title>${esc(items[k].label)}: ${fmtPct(items[k].value, 0)}</title></circle>`; });
  items.forEach((it, k) => {
    const [x, y] = pt(k, R + 20);
    const anchor = Math.abs(x - cx) < 8 ? "middle" : x > cx ? "start" : "end";
    out += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anchor}" class="radar-label">${esc(it.label)}</text>`;
  });
  return out + "</svg>";
}

// Zeiträume und Datumsbeschriftung für Kursdiagramme
const RANGES = { "1M": 30, "3M": 90, "6M": 180, "1J": 365 };
function dayDate(i, n) { return new Date(Date.now() - (n - 1 - i) * 86400000); }
function dayLabel(i, n) { return dayDate(i, n).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }); }
function timeLabels(n, count = 6) {
  const out = [];
  for (let k = 0; k < count; k++) {
    const i = Math.round(k * (n - 1) / (count - 1));
    const d = dayDate(i, n);
    out.push([i, n > 120 ? d.toLocaleDateString("de-DE", { month: "short", year: "2-digit" }) : d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })]);
  }
  return out;
}
function rangeSelect() {
  return segmented(Object.keys(RANGES), view.range, (r) => { view.range = r; render(); });
}

// ---------------------------------------------------------------------
// Navigation und Neuzeichnen
// ---------------------------------------------------------------------
const afterRender = [];

function navigate(section) {
  view.section = section;
  view.stack = [];
  view.menuOpen = false;
  console.log("Seite geöffnet: " + SECTIONS[section].title);
  render({ top: true });
}
function push(route) {
  view.stack.push(route);
  render({ top: true });
}
function pop() {
  view.stack.pop();
  render({ top: true });
}

function render({ top = false } = {}) {
  const detail = $("detail");
  const scroll = detail.scrollTop;
  ACT.s.clear();
  CHARTS.clear();
  hoverSvg = null;
  actScope = "s";
  afterRender.length = 0;

  const route = view.stack[view.stack.length - 1];
  let body, navTitle;
  if (route && route.type === "asset") { body = pageAsset(route.id); navTitle = st.assets[route.id].name; }
  else if (route && route.type === "lesson") { body = pageLesson(route.course, route.idx); navTitle = "Lektion"; }
  else { body = PAGES[view.section](); navTitle = SECTIONS[view.section].title; }

  $("sidebar").innerHTML = sidebarHtml();
  $("tabbar").innerHTML = tabbarHtml();
  $("navbar").innerHTML = `
    <div class="nav-left">${view.stack.length
      ? `<button class="nav-back" data-click="${on(pop)}">${icon("back")} ${esc(SECTIONS[view.section].title)}</button>`
      : `<button class="nav-menu" data-click="${on(() => { view.menuOpen = !view.menuOpen; render(); })}">${icon("more")}</button>`}</div>
    <div class="nav-title">${esc(navTitle)}</div>
    <div class="nav-right"><span class="clock">${new Date().toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "short" })}</span><span class="live-dot">●</span> Live</div>`;
  ensureTicker();
  $("screen").innerHTML = body +
    `<p class="footnote">Hinweis: Kurse, Depot und Kennzahlen sind Demodaten. Nachrichten stammen aus öffentlichen Quellen (tagesschau.de, Google News, CNBC, MarketWatch). Keine Anlageberatung. Simulationen sind keine Prognosen.</p>`;
  document.body.classList.toggle("menu-open", view.menuOpen);
  detail.scrollTop = top ? 0 : scroll;
  afterRender.forEach((fn) => fn());
}

/** Laufband mit Live-Kursen unter der Navigationsleiste (wird nur einmal gebaut) */
function ensureTicker() {
  if ($("ticker")) return;
  const items = ["world-etf", "usa500", "btc", "eth", "gold", "oil", "copper", "green-bond", "clean", "reit-res", "infra", "wheat"]
    .map((id) => { const a = st.assets[id]; return `<span class="tick"><b>${a.symbol}</b> <span data-live-price="${id}">${fmtNum(a.price, a.price < 10 ? 3 : 2)} €</span> <span data-live-change="${id}">${change(a.dayChange)}</span></span>`; }).join("");
  $("navbar").insertAdjacentHTML("afterend", `<div id="ticker"><div class="ticker-track">${items}${items}</div></div>`);
}

function sidebarHtml() {
  const simple = st.profile.simple;
  let out = `<div class="brand"><div class="brand-icon"><span class="mono-logo">CS</span></div><div class="brand-text"><div class="brand-name">${APP_NAME}</div><div class="brand-claim">${APP_CLAIM}</div></div></div>`;
  for (const [group, ids] of GROUPS) {
    out += `<div class="side-group">${group}</div>`;
    for (const id of ids) {
      const s = SECTIONS[id];
      out += `<button class="side-item ${view.section === id ? "on" : ""}" title="${s.title}" data-click="${on(() => navigate(id))}">
        <span class="side-icon">${icon(id)}</span><span class="side-text">${s.title}${simple ? `<small>${s.plain}</small>` : ""}</span></button>`;
    }
  }
  out += `<div class="side-footer"><div class="caption">Dein Lernfortschritt</div>${progress(st.learningProgress())}
    <div class="quote">„Nicht was du kaufst, ist entscheidend, sondern was du verstehst.“</div></div>`;
  return out;
}

function tabbarHtml() {
  const short = { portfolio: "Depot", profile: "Profil" };
  let out = TABS.map((id) => `<button class="${view.section === id && !view.menuOpen ? "on" : ""}" data-click="${on(() => navigate(id))}">${icon(id)}<span>${short[id] || SECTIONS[id].title}</span></button>`).join("");
  out += `<button class="${view.menuOpen || !TABS.includes(view.section) ? "on" : ""}" data-click="${on(() => { view.menuOpen = !view.menuOpen; render(); })}">${icon("more")}<span>Mehr</span></button>`;
  return out;
}

function screen(title, subtitle, badgeKind, body) {
  return `<div class="screen-head"><div class="title-row"><h1>${title}</h1>${badgeKind ? badge(badgeKind) : ""}</div>
    ${subtitle ? `<p class="subtitle">${subtitle}</p>` : ""}</div>${body}`;
}

// ---------------------------------------------------------------------
// Live-Kurse (alle 3 Sekunden)
// ---------------------------------------------------------------------
function liveTick() {
  if (!st) return;
  st.tick();
  document.querySelectorAll("[data-live='total']").forEach((el) => { el.textContent = fmtEur(st.total()); });
  document.querySelectorAll("[data-live-price]").forEach((el) => {
    const a = st.assets[el.getAttribute("data-live-price")];
    el.textContent = fmtNum(a.price, a.price < 10 ? 3 : 2) + " €";
  });
  document.querySelectorAll("[data-live-change]").forEach((el) => {
    el.innerHTML = change(st.assets[el.getAttribute("data-live-change")].dayChange);
  });
}

// =====================================================================
// SEITEN
// =====================================================================
const PAGES = {};

// ---------------------------------------------------------------------
// Übersicht
// ---------------------------------------------------------------------
PAGES.dashboard = () => {
  const name = st.profile.name;
  const histAll = st.history();
  const total = st.total();
  const r = st.riskScore();
  const diff = r - st.profile.risk;
  const m = riskMetrics(histAll);
  const pos = st.positions();
  const dayEur = pos.reduce((s, x) => s + x.dayEur, 0);

  const tiles = `<div class="tiles six">
    ${tile("Gesamtvermögen", `<span data-live="total">${fmtEur(total)}</span>`, change(total / histAll[histAll.length - 31] - 1) + " (30 Tage)")}
    ${tile("Heute", `<span class="${dayEur >= 0 ? "pos" : "neg"}">${dayEur >= 0 ? "+" : "−"}${fmtEur(Math.abs(dayEur))}</span>`, change(dayEur / Math.max(total - dayEur, 1)))}
    ${tile("Rendite (12 Monate)", change(m.ret), "ohne Einzahlungen")}
    ${tile("Monatlicher Cashflow", fmtEur(st.monthlyIncome()), "Mieten, Dividenden, Zinsen")}
    ${tile("Risiko (Portfolio)", fmtNum(r, 1) + " / 7", diff > 1 ? "höher als dein Profil" : "passt zu deinem Profil", diff > 1 ? C.yellow : "")}
    ${tile("Sharpe-Quote", fmtNum(m.sharpe, 2), "Rendite je Risiko-Einheit")}
  </div>`;

  const perf = performanceChart(histAll, { h: 300, W: 760 });

  const slices = st.allocation();
  const legend = slices.map(([n, v, s]) => `<div class="legend"><i style="background:${CLASS_COLORS[n] || C.gray}"></i><span>${n}</span><b>${fmtPct(s)}</b><em>${fmtEur(v)}</em></div>`).join("");

  const goals = st.data.goals.slice(0, 3).map((g) => {
    const cur = total * g.share;
    const p = g.target ? cur / g.target : 0;
    return `<div class="goal"><div class="row"><b>${esc(g.kind)}</b><span class="right">${fmtPct(Math.min(p, 1), 0)}</span></div>
      ${progress(p)}<div class="caption">${fmtEur(cur)} von ${fmtEur(g.target)} · bis ${g.year}</div></div>`;
  }).join("") || `<p class="muted">Noch keine Ziele.</p>`;

  const values = (st.profile.values.length ? st.profile.values : ["Nachhaltigkeit"]).map((v) => {
    const s = st.valueScore(v);
    return `<div class="goal"><div class="row"><span>${v}</span><b class="right">${fmtPct(s, 0)}</b></div>${progress(s)}</div>`;
  }).join("");

  const markets = ["world-etf", "usa500", "btc", "gold", "reit-res", "oil", "clean", "green-bond"].map((id) => assetRow(st.assets[id])).join("");

  const news = currentNews().slice(0, 6).map((it) => newsItemHtml(it, { compact: true })).join("") || `<p class="muted">Nachrichten werden geladen …</p>`;

  const cycle = ["Verstehen", "Ausprobieren", "Simulieren", "Analysieren", "Strategie", "Umsetzen"]
    .map((s, i) => `<div class="cycle-step"><span>${i + 1}</span>${s}</div>`).join(`<div class="cycle-arrow">→</div>`);

  return screen(name ? `Hallo ${esc(name)}!` : "Hallo!", "Dein Vermögen. Deine Ziele. Deine Möglichkeiten.", null, `
    ${tiles}
    <div class="grid2 wide-left">
      ${card("Deine Performance", perf, { iconName: "simulator", trailing: rangeSelect() })}
      ${card("Portfolio-Verteilung", `<div class="donut-wrap">${donut(slices, fmtCompact(total) + " €")}<div class="legends">${legend}</div></div>`, { iconName: "portfolio" })}
    </div>
    <div class="grid3">
      ${card("Depot-Heatmap (heute)", heatmapHtml(pos), { iconName: "portfolio", trailing: "Größe = Anteil" })}
      ${card("Deine Ziele", goals + btn("Ziele bearbeiten", () => navigate("goals"), { secondary: true, small: true }), { iconName: "goals" })}
      ${card("Passt dein Depot zu dir?", values + hint("Jede Anlage wird mit ihrem Anteil am Depot und ihrer Punktzahl für den Wert gewichtet. Tippe unten auf ein Asset, um die Begründung zu sehen."), { iconName: "learn" })}
    </div>
    <div class="grid2">
      ${card("Märkte", `<div class="list">${markets}</div>`, { iconName: "simulator", trailing: "Tippen für Profil" })}
      ${card(`Top News ${newsState.live ? `<span class="live-pill">LIVE</span>` : ""}`, news + btn("Alle Nachrichten →", () => navigate("news"), { secondary: true, small: true }), { iconName: "news" })}
    </div>
    ${card("Lernkreislauf", `<div class="cycle">${cycle}</div>`, { iconName: "learn" })}
  `);
};

/** Wertentwicklung im gewählten Zeitraum, optional mit Welt-ETF als Vergleich (Benchmark) */
function performanceChart(histAll, { h = 280, W = 760 } = {}) {
  const n = RANGES[view.range];
  const hist = histAll.slice(-n);
  const series = [{ name: "Dein Depot", values: hist, color: C.blue, area: true }];
  if (view.bench) {
    const w = st.assets["world-etf"].history.slice(-n);
    series.push({ name: "Welt-ETF (Vergleich)", values: w.map((v) => hist[0] * v / w[0]), color: C.lavender, dashed: true, width: 1.8 });
  }
  const ret = hist[hist.length - 1] / hist[0] - 1;
  const bret = view.bench ? series[1].values[n - 1] / hist[0] - 1 : 0;
  return lineChart({ series, labels: timeLabels(n), h, W, tipX: (i) => dayLabel(i, n), fmtTip: (v) => fmtEur(v) }) +
    `<div class="chart-foot"><span>Zeitraum: ${change(ret)}</span>${view.bench ? `<span class="muted">Welt-ETF: ${change(bret)}</span>` : ""}
      <span class="spacer"></span>${toggle("Vergleich mit Welt-ETF", view.bench, (v) => { view.bench = v; render(); })}</div>`;
}

/** Kacheln je Position: Größe = Anteil am Depot, Farbe = Tagesänderung */
function heatmapHtml(pos) {
  if (!pos.length) return `<p class="muted">Noch keine Positionen.</p>`;
  return `<div class="heatmap">${pos.slice().sort((a, b) => b.weight - a.weight).map((x) => {
    const k = Math.min(Math.abs(x.day) / 0.03, 1);
    const col = x.day >= 0 ? `rgba(61, 220, 151, ${0.18 + 0.6 * k})` : `rgba(255, 93, 115, ${0.18 + 0.6 * k})`;
    return `<button class="hm" style="flex:${Math.max(x.weight * 100, 6).toFixed(1)} 1 90px;background:${col}" data-click="${on(() => push({ type: "asset", id: x.id }))}">
      <b>${x.a.symbol}</b><span>${fmtPct(x.day, 2, true)}</span><small>${fmtPct(x.weight, 0)}</small></button>`;
  }).join("")}</div>`;
}

function assetRow(a) {
  return `<button class="list-row" data-click="${on(() => push({ type: "asset", id: a.id }))}">
    <i class="dot" style="background:${CLASS_COLORS[a.cls]}"></i>
    <span class="grow"><b>${a.name}</b><small>${a.symbol} · ${a.cls}</small></span>
    ${sparkline(a.history.slice(-30), a.dayChange >= 0 ? C.green : C.red)}
    <span class="num" data-live-price="${a.id}">${fmtNum(a.price, a.price < 10 ? 3 : 2)} €</span>
    <span class="num chg" data-live-change="${a.id}">${change(a.dayChange)}</span>
    <span class="chev">›</span></button>`;
}

// ---------------------------------------------------------------------
// Asset-Profil (eigene Seite mit Zurück-Knopf)
// ---------------------------------------------------------------------
function pageAsset(id) {
  const a = st.assets[id];
  const p = st.profile;
  const holding = st.data.holdings[id];
  const { total, riskFit, parts } = valueMatch(a, p);
  const verdict = total >= 0.75 ? "Passt sehr gut zu dir" : total >= 0.55 ? "Passt teilweise" : total >= 0.35 ? "Passt eher nicht" : "Widerspricht deinen Zielen";
  const locked = a.course && !st.courseDone(a.course);
  const fmtP = (v) => fmtNum(v, v < 10 ? 2 : 0);
  const fmtTipP = (v) => fmtNum(v, v < 10 ? 3 : 2) + " €";

  const n = RANGES[view.range];
  const hist = a.history.slice(-n);
  const series = [{ name: a.name, values: hist, color: CLASS_COLORS[a.cls], area: true }];
  if (view.sma && a.vol > 0) {
    const s20 = sma(a.history, 20).slice(-n), s50 = sma(a.history, 50).slice(-n);
    series.push({ name: "Ø 20 Tage", values: s20, start: n - s20.length, color: C.yellow, width: 1.6 });
    series.push({ name: "Ø 50 Tage", values: s50, start: n - s50.length, color: C.sky, width: 1.6, dashed: true });
  }
  const m = riskMetrics(a.history);
  const hi52 = Math.max(...a.history), lo52 = Math.min(...a.history);

  const priceCard = card(null, `
    <div class="price-head"><div class="price-big"><span data-live-price="${id}">${fmtNum(a.price, 2)} €</span> <small data-live-change="${id}">${change(a.dayChange)}</small> <small class="muted">heute</small></div>
      <span class="spacer"></span>${rangeSelect()}</div>
    ${lineChart({ series, h: 280, W: 1000, fmtY: fmtP, labels: timeLabels(n), tipX: (i) => dayLabel(i, n), fmtTip: fmtTipP })}
    <div class="chart-foot">${a.vol > 0 ? toggle("Gleitende Durchschnitte (20 / 50 Tage)", view.sma, (v) => { view.sma = v; render(); }) : ""}<span class="spacer"></span>
      ${holding ? `<span>Du besitzt <b>${fmtNum(holding[0], 4)}</b> Stück = <b>${fmtEur(holding[0] * a.price)}</b> · ${change(a.price / holding[1] - 1)} seit Kauf</span>` : ""}</div>
    <div class="tiles six inner">
      ${tile("52-Wochen-Hoch", fmtNum(hi52, hi52 >= 1000 ? 0 : 2) + " €")}
      ${tile("52-Wochen-Tief", fmtNum(lo52, lo52 >= 1000 ? 0 : 2) + " €")}
      ${tile("Abstand zum Hoch", fmtPct(a.price / hi52 - 1, 1), "", a.price / hi52 - 1 < -0.15 ? C.yellow : "")}
      ${tile("Rendite 12 Monate", change(m.ret))}
      ${tile("Größter Rückgang", fmtPct(m.mdd, 0), "in 12 Monaten", C.yellow)}
      ${tile("Gestiegene Tage", fmtPct(m.upDays, 0))}
    </div>`);

  // Verteilung der Tagesrenditen (Histogramm)
  const rets = dailyReturns(a.history);
  const step = Math.max(0.0025, Math.ceil(stdev(rets) * 100 * 2) / 400);
  const bins = new Array(11).fill(0);
  for (const x of rets) bins[Math.max(0, Math.min(10, Math.round(x / step) + 5))]++;
  const binLabels = bins.map((_, k) => (k === 0 ? "≤" : k === 10 ? "≥" : "") + fmtNum((k - 5) * step * 100, 1) + "%");
  const histo = card("Wie stark schwankt der Kurs pro Tag?", a.vol > 0
    ? bars(bins, binLabels, { colors: bins.map((_, k) => (k < 5 ? C.red : k > 5 ? C.green : C.gray)), fmt: (v) => String(v), h: 220, W: 760 }) +
      `<div class="caption">Anzahl Tage je Tagesänderung in den letzten 12 Monaten. Je breiter die Verteilung, desto riskanter. Bester Tag: ${change(m.best)}, schlechtester: ${change(m.worst)}.</div>`
    : `<p class="muted">Tagesgeld schwankt nicht.</p>`, { iconName: "simulator" });

  const match = card(`Passt das zu dir? <span class="lav">${fmtPct(total, 0)}</span>`, `
    <p><b>${verdict}</b> · Risikoklasse ${a.risk} (dein Profil ${p.risk}) · Risikopassung ${fmtPct(riskFit, 0)}</p>
    ${parts.map(([v, s, reason]) => `<div class="goal"><div class="row"><span>${v}</span><b class="right">${fmtPct(s, 0)}</b></div>${progress(s)}${reason ? `<div class="caption">${reason}</div>` : ""}</div>`).join("")}
    ${hint("Passung = 80 % Durchschnitt deiner gewählten Werte + 20 % Passung zur Risikobereitschaft.")}`, { iconName: "goals" });

  const facts = card("Kennzahlen & Rechenweg", `
    ${row("Risikoklasse", `<b>${a.risk} von 7</b>`)}
    ${row("Schwankung (Volatilität), Annahme / gemessen", `<b>${fmtPct(a.vol, 0)} / ${fmtPct(m.vol, 0)}</b>`)}
    ${row("Laufender Ertrag p. a.", `<b>${fmtPct(a.income)}</b>`)}
    ${row("Erwartete Rendite (Annahme)", `<b>${fmtPct(a.er)}</b>`)}
    ${row("Sharpe-Quote (12 Monate)", `<b>${fmtNum(m.sharpe, 2)}</b>`)}
    <div class="calc"><b>Rechenweg mit 10.000 € Beispielbetrag</b>
      Ertrag p. a. = 10.000 × ${fmtPct(a.income)} = ${fmtEur(10000 * a.income)}
      Erwarteter Wert in 10 J. = 10.000 × (1 + ${fmtPct(a.er)})^10 = ${fmtEur(10000 * Math.pow(1 + a.er, 10))}
      Schlechtes Jahr (−2σ) = 10.000 × (1 − 2 × ${fmtPct(a.vol, 0)}) = ${fmtEur(10000 * Math.max(0, 1 - 2 * a.vol))}</div>`, { iconName: "simulator" });

  const doTrade = async (kind) => {
    const amount = parseAmount($("trade-amount").value);
    if (kind === "buy" && a.risk > p.risk + 1) {
      const ok = await confirmSheet("Höheres Risiko", `Dieses Asset hat Risikoklasse ${a.risk}, dein Profil ${p.risk}. Starke Verluste sind möglich. Trotzdem kaufen?`, "Trotzdem kaufen");
      if (!ok) return;
    }
    try {
      if (kind === "buy") st.buy(id, amount); else st.sell(id, amount);
      console.log(`${kind === "buy" ? "Kauf" : "Verkauf"}: ${a.name} für ${fmtEur(amount, 2)} (Demo)`);
      toast("Buchung ausgeführt (Demo).");
      render();
    } catch (err) { toast(err.message, "warn"); }
  };

  const related = currentNews().filter((it) => analyzeNews(it, st).affected.some((x) => x.id === id) || (it.title + " " + (it.summary || "")).toLowerCase().includes(a.name.split(" ")[0].toLowerCase())).slice(0, 4);

  const trade = card("Kaufen / Verkaufen (Demo-Depot)", `
    <p class="muted">Verfügbares Guthaben: <b>${fmtEur(st.data.cash, 2)}</b></p>
    <div class="input-row"><input id="trade-amount" class="input" value="500" inputmode="decimal"><span class="unit">€</span></div>
    <div class="btn-row">
      ${btn("Kaufen", () => doTrade("buy"), { disabled: locked })}
      ${btn("Verkaufen", () => doTrade("sell"), { secondary: true, disabled: !holding })}
      ${btn("Im Simulator testen", () => { view.sim.weights = { [id]: 1 }; navigate("simulator"); }, { secondary: true })}
    </div>
    ${locked ? `<div class="lock">🔒 Erst verstehen, dann handeln: Schließe vorher den Kurs „Code verstehen“ ab.
      ${btn("Zum Kurs", () => { navigate("learn"); }, { secondary: true, small: true })}</div>` : ""}`, { iconName: "portfolio" });

  const newsCard = card("Passende Nachrichten", related.map((it) => newsItemHtml(it, { compact: true })).join("") || `<p class="muted">Gerade keine Meldungen zu ${esc(a.name)}.</p>`, { iconName: "news" });

  return screen(a.name, `${a.symbol} · ${a.cls} · ${a.summary}`, "DEMODATEN", priceCard +
    `<div class="grid2">${histo}${match}</div><div class="grid2">${facts}${trade}</div>` + newsCard);
}

// ---------------------------------------------------------------------
// Portfolio-Management
// ---------------------------------------------------------------------
PAGES.portfolio = () => {
  const total = st.total(), inv = st.invested();
  const pos = st.positions();
  const pl = pos.reduce((s, x) => s + x.pl, 0);
  const dayEur = pos.reduce((s, x) => s + x.dayEur, 0);
  const income = pos.reduce((s, x) => s + x.income, 0) + st.data.cash * 0.02;
  const histAll = st.history();
  const m = riskMetrics(histAll);
  const conc = concentration(pos.map((x) => x.weight).concat([st.data.cash / Math.max(total, 1)]));
  const biggest = pos.slice().sort((a, b) => b.weight - a.weight)[0];

  // ---- Positionen (sortierbare Tabelle)
  const pf = view.pf;
  const cols = [["name", "Anlage"], ["q", "Stück"], ["avg", "Ø Kauf"], ["price", "Kurs"], ["value", "Wert"], ["weight", "Anteil"], ["day", "Heute"], ["pl", "G/V €"], ["plPct", "G/V %"]];
  const key = (x, k) => (k === "name" ? x.a.name : k === "price" ? x.a.price : x[k]);
  const sorted = pos.slice().sort((a, b) => {
    const va = key(a, pf.sort), vb = key(b, pf.sort);
    return (typeof va === "string" ? va.localeCompare(vb) : va - vb) * pf.dir;
  });
  const head = cols.map(([k, label]) => `<th class="${k === "name" ? "" : "r"}"><button class="th ${pf.sort === k ? "on" : ""}" data-click="${on(() => {
    if (pf.sort === k) pf.dir *= -1; else { pf.sort = k; pf.dir = k === "name" ? 1 : -1; }
    render();
  })}">${label}${pf.sort === k ? (pf.dir > 0 ? " ▲" : " ▼") : ""}</button></th>`).join("") + `<th class="r">30 Tage</th>`;
  const body = sorted.map((x) => `<tr class="click" data-click="${on(() => push({ type: "asset", id: x.id }))}">
      <td><i class="dot" style="background:${CLASS_COLORS[x.a.cls]}"></i> <b>${x.a.name}</b><small>${x.a.symbol} · ${x.a.cls}</small></td>
      <td class="r">${fmtNum(x.q, x.q < 10 ? 4 : 2)}</td><td class="r">${fmtNum(x.avg)} €</td>
      <td class="r" data-live-price="${x.id}">${fmtNum(x.a.price, x.a.price < 10 ? 3 : 2)} €</td>
      <td class="r"><b>${fmtEur(x.value)}</b></td>
      <td class="r"><div class="wbar"><div style="width:${(x.weight * 100).toFixed(1)}%"></div></div>${fmtPct(x.weight, 1)}</td>
      <td class="r" data-live-change="${x.id}">${change(x.day)}</td>
      <td class="r ${x.pl >= 0 ? "pos" : "neg"}">${x.pl >= 0 ? "+" : "−"}${fmtEur(Math.abs(x.pl))}</td>
      <td class="r">${change(x.plPct)}</td>
      <td class="r">${sparkline(x.a.history.slice(-30), x.a.history[364] >= x.a.history[334] ? C.green : C.red)}</td></tr>`).join("");
  const foot = `<tr class="sum"><td><b>Summe Anlagen</b><small>+ Guthaben ${fmtEur(st.data.cash)}</small></td><td></td><td></td><td></td>
    <td class="r"><b>${fmtEur(total - st.data.cash)}</b></td><td class="r">${fmtPct((total - st.data.cash) / Math.max(total, 1), 1)}</td>
    <td class="r">${change(dayEur / Math.max(total - dayEur, 1))}</td><td class="r ${pl >= 0 ? "pos" : "neg"}">${pl >= 0 ? "+" : "−"}${fmtEur(Math.abs(pl))}</td>
    <td class="r">${change(inv ? pl / inv : 0)}</td><td></td></tr>`;
  const table = pos.length ? `<div class="table-wrap"><table class="ptable"><thead><tr>${head}</tr></thead><tbody>${body}</tbody><tfoot>${foot}</tfoot></table></div>`
    : `<p class="muted">Noch keine Positionen. Tippe in der Übersicht auf ein Asset, um es zu kaufen.</p>`;

  // ---- Risiko-Kennzahlen
  const riskRows = [
    ["Schwankung (Volatilität)", fmtPct(m.vol, 1), "So stark schwankt dein Depot typischerweise im Jahr."],
    ["Sharpe-Quote", fmtNum(m.sharpe, 2), "Rendite über dem Tagesgeld (2 %) je Einheit Schwankung. Über 1 ist sehr gut."],
    ["Sortino-Quote", fmtNum(m.sortino, 2), "Wie Sharpe, zählt aber nur die Schwankung nach unten."],
    ["Größter Rückgang (12 Monate)", fmtPct(m.mdd, 1), "Der tiefste Fall vom bisherigen Höchststand."],
    ["Value at Risk (95 %, 1 Monat)", "−" + fmtEur(m.var95m * total), "In 19 von 20 Monaten verlierst du voraussichtlich weniger als diesen Betrag."],
    ["Effektive Anzahl Positionen", fmtNum(conc.effective, 1), "Wie viele gleich große Positionen dein Depot ‚wirklich‘ hat. Mehr = besser gestreut."],
    ["Größte Position", biggest ? `${biggest.a.symbol} · ${fmtPct(biggest.weight, 0)}` : "–", biggest && biggest.weight > 0.3 ? "⚠ Über 30 % in einer Anlage ist ein Klumpenrisiko." : "Keine Anlage dominiert dein Depot."],
  ].map(([l, v, d]) => `<div class="metric"><div class="row"><span>${l}</span><b class="right">${v}</b></div><div class="caption">${d}</div></div>`).join("");

  // ---- Drawdown und Monatsrenditen
  const n = RANGES[view.range];
  const dd = drawdownSeries(histAll).slice(-n);
  const ddChart = lineChart({ series: [{ name: "Abstand zum Hoch", values: dd, color: C.red, fill: 0.25, baseY: 0, width: 1.8 }], zero: true, h: 220, W: 760,
    labels: timeLabels(n), fmtY: (v) => fmtPct(v, 0), tipX: (i) => dayLabel(i, n), fmtTip: (v) => fmtPct(v, 1) });
  const mret = monthlyReturns(histAll);
  const nowD = new Date();
  const mLabels = mret.map((_, k) => new Date(nowD.getFullYear(), nowD.getMonth() - 11 + k, 1).toLocaleDateString("de-DE", { month: "short" }));
  const mChart = bars(mret, mLabels, { colors: mret.map((v) => (v >= 0 ? C.green : C.red)), fmt: (v) => fmtPct(v, 1), h: 220, W: 760 });

  // ---- Vermögen nach Anlageklassen (gestapelt)
  const ch = st.classHistory();
  const layers = ASSET_CLASSES.filter((c) => ch[c] && ch[c].some((v) => v > 0)).map((c) => ({ name: c, color: CLASS_COLORS[c], values: ch[c].slice(-n) }));
  const stack = layers.length ? stackedArea(layers, { h: 260, W: 760, labels: timeLabels(n), tipX: (i) => dayLabel(i, n), fmtTip: (v) => fmtEur(v) }) : "";

  // ---- Ist vs. Ziel und Rebalancing
  const plan = st.rebalancePlan();
  const rebalRows = plan.map((p) => {
    const act = Math.abs(p.diff) < total * 0.01 ? `<span class="muted">passt</span>`
      : p.diff > 0 ? `<span class="pos">+${fmtEur(p.diff)} kaufen</span>` : `<span class="neg">−${fmtEur(-p.diff)} verkaufen</span>`;
    return `<div class="rebal"><div class="row"><span><i class="dot" style="background:${CLASS_COLORS[p.cls]}"></i> ${p.cls}</span><span class="right">${fmtPct(p.nowPct, 0)} → <b>${fmtPct(p.goalPct, 0)}</b> · ${act}</span></div>
      <div class="dual"><div class="now" style="width:${(p.nowPct * 100).toFixed(1)}%;background:${CLASS_COLORS[p.cls]}"></div><div class="goalmark" style="left:${(p.goalPct * 100).toFixed(1)}%"></div></div></div>`;
  }).join("");
  const drift = plan.reduce((s, p) => s + Math.abs(p.nowPct - p.goalPct), 0) / 2;
  const doRebalance = async () => {
    if (!(await confirmSheet("Rebalancing ausführen", "Das Demo-Depot wird auf deine Zielaufteilung zurückgesetzt: erst wird verkauft, was zu viel ist, dann gekauft, was fehlt. Fortfahren?", "Ausführen"))) return;
    const log = st.rebalance();
    console.log("Rebalancing (Demo): " + (log.join(" | ") || "nichts zu tun"));
    render();
    openSheet(() => `<h2>Rebalancing erledigt</h2><div class="sheet-text">${log.map((l) => `<div class="check">• ${esc(l)}</div>`).join("") || "Alles war schon im Ziel."}</div>
      <div class="btn-row end">${btn("Fertig", closeSheet)}</div>`);
  };

  // ---- Korrelation
  const ids = pos.map((x) => x.id).filter((id) => st.assets[id].vol > 0);
  const rets = Object.fromEntries(ids.map((id) => [id, dailyReturns(st.assets[id].history)]));
  const corr = ids.length >= 2 ? `<div class="corr" style="grid-template-columns:70px repeat(${ids.length}, 1fr)"><span></span>${ids.map((id) => `<span class="corr-h">${st.assets[id].symbol}</span>`).join("")}
    ${ids.map((a) => `<span class="corr-h left">${st.assets[a].symbol}</span>${ids.map((b) => {
      const c0 = a === b ? 1 : pearson(rets[a], rets[b]);
      const c = Math.abs(c0) < 0.005 ? 0 : c0;
      const col = c >= 0 ? `rgba(140, 94, 245, ${(0.12 + 0.75 * c).toFixed(2)})` : `rgba(61, 220, 151, ${(0.12 + 0.75 * -c).toFixed(2)})`;
      return `<span class="corr-c" style="background:${col}" title="${st.assets[a].name} ↔ ${st.assets[b].name}">${fmtNum(c, 2)}</span>`;
    }).join("")}`).join("")}</div>` : `<p class="muted">Mindestens zwei schwankende Positionen nötig.</p>`;

  // ---- Ertrag je Position
  const incPos = pos.filter((x) => x.income > 0).sort((a, b) => b.income - a.income);
  const incChart = incPos.length ? bars(incPos.map((x) => x.income / 12), incPos.map((x) => x.a.symbol), { colors: incPos.map((x) => CLASS_COLORS[x.a.cls]), fmt: (v) => fmtEur(v), h: 210, W: 760 }) : `<p class="muted">Keine Erträge.</p>`;

  // ---- Sparpläne
  const plans = st.data.plans.map((pl, i) => `<div class="row plan"><span><i class="dot" style="background:${CLASS_COLORS[st.assets[pl.id].cls]}"></i> ${st.assets[pl.id].name}</span>
    <span class="right"><input class="input mini" value="${pl.amount}" inputmode="decimal" data-change="${on((el) => { pl.amount = Math.max(1, parseAmount(el.value)); st.save(); render(); })}"> € / Monat
    ${btn("✕", () => { st.data.plans.splice(i, 1); st.save(); render(); }, { secondary: true, small: true, cls: "round" })}</span></div>`).join("") || `<p class="muted">Noch kein Sparplan.</p>`;
  const planSum = st.data.plans.reduce((s, x) => s + x.amount, 0);
  const planChoices = Object.values(st.assets).filter((a) => a.id !== "cash" && !st.data.plans.some((x) => x.id === a.id));

  // ---- Umsätze
  const txKinds = ["Alle", "Kauf", "Verkauf", "Einzahlung", "Auszahlung"];
  const txList = st.data.transactions.filter((t) => pf.tx === "Alle" || t.kind === pf.tx).slice(0, 14).map((t) => {
    const plus = t.kind === "Einzahlung" || t.kind === "Verkauf";
    return row(`<span class="caption">${t.date}</span> &nbsp; ${t.kind}${t.asset ? " · " + esc(t.asset) : ""}`,
      `<b class="${plus ? "pos" : ""}">${plus ? "+" : "−"}${fmtEur(t.amount, 2)}</b>`);
  }).join("") || `<p class="muted">Keine Umsätze in dieser Auswahl.</p>`;

  const move = (kind) => {
    const v = parseAmount($("cash-amount").value);
    if (kind === "in") st.deposit(v); else st.withdraw(v);
    console.log(`${kind === "in" ? "Einzahlung" : "Auszahlung"}: ${fmtEur(v, 2)} (Demo)`);
    toast(kind === "in" ? "Eingezahlt (Demo)." : "Ausgezahlt (Demo).");
    render();
  };
  const reset = async () => {
    if (await confirmSheet("Zurücksetzen", "Demo-Depot auf den Anfangszustand zurücksetzen?", "Zurücksetzen")) {
      const fresh = defaultState();
      for (const k of ["cash", "holdings", "transactions", "plans", "targets"]) st.data[k] = fresh[k];
      st.save();
      render();
    }
  };
  const steps = [["Partnerbank anbinden", "Depot und Konto bei einer Bank mit BaFin-Erlaubnis."],
    ["Identität prüfen (KYC)", "Gesetzlich vorgeschrieben: Ausweis- und Geldwäscheprüfung."],
    ["Angemessenheit prüfen", "Kenntnisse abfragen (MiFID II) – die Lernmodule und das Anlegerprofil helfen."],
    ["Kosten offenlegen", "Alle Gebühren vor jedem Kauf anzeigen."]]
    .map(([t, d], i) => `<div class="step"><span>${i + 1}</span><div><b>${t}</b><div class="caption">${d}</div></div></div>`).join("");

  afterRender.push(() => loadMarket());
  return screen("Portfolio-Management", "Positionen, Risiko, Zielaufteilung und Sparpläne – alles an einem Ort.", "DEMODATEN", `
    <div class="banner warn">⚠ <div><b>Demo-Depot.</b> Es wird kein echtes Geld bewegt. Echte Einzahlungen laufen später nur über eine lizenzierte Partnerbank mit BaFin-Erlaubnis.</div></div>
    <div class="tiles six">
      ${tile("Gesamtwert", `<span data-live="total">${fmtEur(total)}</span>`)}
      ${tile("Verfügbares Guthaben", fmtEur(st.data.cash), fmtPct(st.data.cash / Math.max(total, 1), 0) + " des Depots")}
      ${tile("Investiert (Kaufwert)", fmtEur(inv))}
      ${tile("Gewinn / Verlust", `<span class="${pl >= 0 ? "pos" : "neg"}">${pl >= 0 ? "+" : "−"}${fmtEur(Math.abs(pl))}</span>`, change(inv ? pl / inv : 0))}
      ${tile("Heute", `<span class="${dayEur >= 0 ? "pos" : "neg"}">${dayEur >= 0 ? "+" : "−"}${fmtEur(Math.abs(dayEur))}</span>`)}
      ${tile("Erträge pro Jahr", fmtEur(income), fmtEur(income / 12) + " pro Monat")}
    </div>
    ${card(`Positionen (${pos.length} Anlagen)`, table, { iconName: "portfolio", trailing: "Spaltenkopf = sortieren · Zeile = Details" })}
    ${card("Echte Marktdaten", `<div id="mk-body">${marketBody()}</div>`, { iconName: "simulator" })}
    <div class="grid2 wide-left">
      ${card("Wertentwicklung", performanceChart(histAll, { h: 260, W: 760 }), { iconName: "simulator", trailing: rangeSelect() })}
      ${card("Risiko-Kennzahlen", riskRows, { iconName: "info" })}
    </div>
    <div class="grid2">
      ${card("Rückgang vom Höchststand (Drawdown)", ddChart + `<div class="caption">Zeigt, wie tief dein Depot unter seinem bisherigen Hoch lag. Wichtig für die Frage: Hältst du das aus?</div>`, { iconName: "simulator" })}
      ${card("Monatsrenditen (12 Monate)", mChart + `<div class="caption">${mret.filter((v) => v > 0).length} von 12 Monaten im Plus. Einzelne Minus-Monate sind völlig normal.</div>`, { iconName: "simulator" })}
    </div>
    <div class="grid2">
      ${card("Vermögen nach Anlageklassen", stack + `<div class="caption">Gestapelt: Jede Farbe ist eine Anlageklasse, oben die Summe. Fahre mit der Maus über das Diagramm.</div>`, { iconName: "portfolio" })}
      ${card("Ist vs. Ziel · Rebalancing", `<div class="caption">Abweichung vom Ziel: <b>${fmtPct(drift, 1)}</b> ${drift > 0.05 ? "– Rebalancing lohnt sich." : "– alles im Rahmen."} Strich = Ziel.</div>${rebalRows}
        <div class="btn-row">${btn("Zielaufteilung anpassen", editTargets, { secondary: true, small: true })}${btn("Rebalancing ausführen (Demo)", doRebalance, { small: true, disabled: drift < 0.01 })}</div>
        ${hint("Rebalancing bringt dein Depot zurück zur Zielaufteilung: Was gestiegen ist, wird teilweise verkauft, was gefallen ist, wird nachgekauft. So bleibt dein Risiko gleich – und du kaufst automatisch eher günstig und verkaufst eher teuer.", "Warum Rebalancing?")}`, { iconName: "goals" })}
    </div>
    <div class="grid2">
      ${card("Wie unabhängig sind deine Positionen? (Korrelation)", corr + `<div class="caption">1 = bewegen sich gleich, 0 = unabhängig, negativ = gegenläufig. Lila = wenig Streuungseffekt, Grün = gute Ergänzung. Berechnet aus den Tageskursen der letzten 12 Monate.</div>`, { iconName: "info" })}
      ${card("Erträge pro Monat je Position", incChart + `<div class="caption">Dividenden, Mieten und Zinsen (Annahme). Gesamt: <b>${fmtEur(income / 12)}</b> pro Monat.</div>`, { iconName: "portfolio" })}
    </div>
    <div class="grid2">
      ${card(`Sparpläne · ${fmtEur(planSum)} pro Monat`, plans + `
        <div class="input-row" style="margin-top:10px"><select class="input" id="plan-add">${planChoices.map((a) => `<option value="${a.id}">${a.name}</option>`).join("")}</select>
        <input class="input mini" id="plan-amt" value="50" inputmode="decimal"><span class="unit">€</span>
        ${btn("Hinzufügen", () => { const id = $("plan-add").value; if (id) { st.data.plans.push({ id, amount: Math.max(1, parseAmount($("plan-amt").value)) }); st.save(); render(); } }, { secondary: true })}</div>
        <div class="btn-row">${btn("Einen Monat ausführen (Demo)", () => { const log = st.runPlans(); console.log("Sparpläne: " + log.join(" | ")); toast(log.join(" · ") || "Kein Sparplan."); render(); }, { small: true, disabled: !st.data.plans.length })}</div>
        <div class="caption">In 10 Jahren eingezahlt: ${fmtEur(planSum * 120)} · bei 5 % p. a. voraussichtlich ${fmtEur(futureValue(0, planSum, 10, 0.05))}.</div>`, { iconName: "goals" })}
      ${card("Ein- und Auszahlen", `<div class="input-row"><input id="cash-amount" class="input" value="250" inputmode="decimal"><span class="unit">€</span>
        ${btn("Einzahlen", () => move("in"))}${btn("Auszahlen", () => move("out"), { secondary: true })}</div>
        <div class="console-label">So wird aus dem Demo-Depot ein echtes Depot</div>${steps}
        ${btn("Demo-Depot zurücksetzen", reset, { secondary: true, small: true })}`, { iconName: "portfolio" })}
    </div>
    ${card("Umsätze", `<div class="btn-row" style="margin:0 0 10px">${segmented(txKinds, pf.tx, (k) => { pf.tx = k; render(); })}<span class="spacer"></span>${btn("Als CSV exportieren", exportCsv, { secondary: true, small: true })}</div>${txList}`, { iconName: "learn" })}`);
};

// ---------------------------------------------------------------------
// Echte Marktdaten im Portfolio (Yahoo Finance / CoinGecko über main.js)
// ---------------------------------------------------------------------
const market = { data: {}, range: "1J", tab: "Indizes", sel: "^GDAXI", loading: false, error: "", fetchedAt: null, results: null, missing: [] };
const CUR = { EUR: "€", USD: "$", GBP: "£", JPY: "¥", CHF: "CHF", GBp: "p" };

function mkKey(sym) { return sym + "|" + market.range; }
function mkSymbols() {
  if (market.tab === "Indizes") return REAL_INDICES.map(([s]) => s);
  if (market.tab === "Deine Anlagen") return Object.keys(st.data.holdings).filter((id) => REAL_TWINS[id]).map((id) => REAL_TWINS[id][0]);
  return st.data.watch.slice();
}
function mkPrice(d, v = d.price) {
  if (d.symbol.startsWith("^")) return fmtNum(v, 2) + (d.symbol === "^TNX" ? " %" : " Pkt.");
  return fmtNum(v, Math.abs(v) < 10 ? 4 : 2) + " " + (CUR[d.currency] || d.currency);
}
async function loadMarket(force = false) {
  if (!Speicher.markt) { market.error = "Echte Kurse gibt es nur in der Desktop-App (Electron)."; return; }
  const syms = mkSymbols().filter((s) => force || !market.data[mkKey(s)]);
  if (!market.data[mkKey(market.sel)] && !syms.includes(market.sel)) syms.push(market.sel);
  if (!syms.length || market.loading) return;
  market.loading = true;
  updateMarketCard();
  try {
    const res = await Speicher.markt({ symbols: syms, range: market.range, force });
    for (const it of res.items) {   // unter dem angefragten Kürzel ablegen (Yahoo schreibt manche anders)
      const asked = syms.find((x) => x.toUpperCase() === String(it.symbol).toUpperCase()) || it.symbol;
      market.data[mkKey(asked)] = it;
    }
    market.missing = res.errors.map((e) => e.symbol);
    market.fetchedAt = res.fetchedAt;
    market.error = res.items.length ? "" : "Keine Kurse erreichbar (offline?).";
  } catch (err) {
    market.error = "Kurse konnten nicht geladen werden: " + err.message;
  } finally {
    market.loading = false;
  }
  updateMarketCard();
}
function updateMarketCard() {
  const el = $("mk-body");
  if (el && view.section === "portfolio" && !view.stack.length) el.innerHTML = marketBody();
}

function mkLabels(series, count = 6) {
  const n = series.length, out = [];
  const long = series[n - 1][0] - series[0][0] > 200 * 86400000;
  for (let k = 0; k < count; k++) {
    const i = Math.round(k * (n - 1) / (count - 1));
    out.push([i, new Date(series[i][0]).toLocaleDateString("de-DE", long ? { month: "short", year: "2-digit" } : { day: "2-digit", month: "2-digit" })]);
  }
  return out;
}

function marketBody() {
  const syms = mkSymbols();
  const names = market.tab === "Indizes" ? Object.fromEntries(REAL_INDICES) : market.tab === "Deine Anlagen"
    ? Object.fromEntries(Object.keys(st.data.holdings).filter((id) => REAL_TWINS[id]).map((id) => [REAL_TWINS[id][0], REAL_TWINS[id][1]])) : {};
  const rows = syms.map((sym) => {
    const d = market.data[mkKey(sym)];
    const twin = market.tab === "Deine Anlagen" ? Object.keys(REAL_TWINS).find((id) => REAL_TWINS[id][0] === sym) : null;
    const sub = twin ? `für ${st.assets[twin].name}` : d ? `${sym} · ${d.exchange}` : sym;
    const rm = market.tab === "Watchlist" ? `<button class="mk-x" title="Entfernen" data-click="${on((el, ev) => { ev.stopPropagation(); st.data.watch = st.data.watch.filter((x) => x !== sym); st.save(); updateMarketCard(); })}">✕</button>` : "";
    return `<div class="list-row mk-row ${market.sel === sym ? "on" : ""}" role="button" tabindex="0" data-click="${on(() => { market.sel = sym; updateMarketCard(); loadMarket(); })}">
      <span class="grow"><b>${esc(names[sym] || (d ? d.name : sym))}</b><small>${esc(sub)}</small></span>
      ${d ? sparkline(d.series.slice(-Math.min(d.series.length, 60)).map((p) => p[1]), d.series[d.series.length - 1][1] >= d.series[0][1] ? C.green : C.red) : ""}
      <span class="num">${d ? mkPrice(d) : market.missing.includes(sym) ? `<span class="muted">nicht verfügbar</span>` : `<span class="muted">…</span>`}</span>
      <span class="num chg">${d ? change(d.dayChange) : ""}</span>${rm}</div>`;
  }).join("") || `<p class="muted">Keine Einträge.</p>`;

  const d = market.data[mkKey(market.sel)];
  let detail = `<div class="mk-empty muted">${market.loading ? "Lädt …" : market.error || "Wähle links einen Wert."}</div>`;
  if (d) {
    const vals = d.series.map((p) => p[1]);
    const rangeRet = vals[vals.length - 1] / vals[0] - 1;
    const rets = dailyReturns(vals);
    const perYear = market.range === "5J" ? 52 : 252;
    const vol = stdev(rets) * Math.sqrt(perYear);
    const mdd = Math.min(0, ...drawdownSeries(vals));
    detail = `<div class="mk-head"><div><b class="mk-name">${esc(d.name)}</b><div class="caption">${esc(d.symbol)} · ${esc(d.exchange)} · ${esc(d.source)}</div></div>
        <span class="spacer"></span>${market.tab !== "Watchlist" && !st.data.watch.includes(d.symbol) ? btn("☆ Merken", () => { st.data.watch.push(d.symbol); st.save(); toast(d.symbol + " zur Watchlist hinzugefügt"); updateMarketCard(); }, { secondary: true, small: true }) : ""}</div>
      <div class="price-big">${mkPrice(d)} <small>${change(d.dayChange)}</small> <small class="muted">heute</small></div>
      ${lineChart({ series: [{ name: d.symbol, values: vals, color: rangeRet >= 0 ? C.green : C.red, area: true }], labels: mkLabels(d.series), h: 250, W: 760,
        fmtY: (v) => fmtNum(v, Math.abs(v) < 10 ? 2 : 0), tipX: (i) => new Date(d.series[i][0]).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }), fmtTip: (v) => mkPrice(d, v) })}
      <div class="tiles mk-tiles">
        ${tile("Zeitraum " + market.range, change(rangeRet))}
        ${(() => { const hi = d.high52 || Math.max(...vals), lo = d.low52 || Math.min(...vals), k = hi >= 1000 ? 0 : 2; return tile("52W Hoch / Tief", `${fmtNum(hi, k)} / ${fmtNum(lo, k)}`); })()}
        ${tile("Schwankung p. a.", fmtPct(vol, 0))}
        ${tile("Größter Rückgang", fmtPct(mdd, 0), "", C.yellow)}
      </div>
      <div class="caption">Stand: ${new Date(d.time).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} · Kurse können verzögert sein.</div>`;
  }

  const results = market.results ? `<div class="mk-results">${market.results.length ? market.results.map((r) => `<button class="chip-btn" data-click="${on(() => {
    if (!st.data.watch.includes(r.symbol)) st.data.watch.push(r.symbol);
    st.save(); market.tab = "Watchlist"; market.sel = r.symbol; market.results = null; updateMarketCard(); loadMarket();
  })}">+ ${esc(r.symbol)} <span class="muted">${esc(r.name)} · ${esc(r.exchange)}</span></button>`).join("") : `<span class="muted">Nichts gefunden.</span>`}</div>` : "";

  const status = market.loading ? `<span class="muted">Lädt …</span>` : market.fetchedAt && !market.error
    ? `<span class="live-pill">LIVE</span> <span class="muted">${new Date(market.fetchedAt).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}</span>`
    : `<span class="muted">${esc(market.error)}</span>`;

  return `<div class="mk-bar">
      ${segmented(["Indizes", "Deine Anlagen", "Watchlist"], market.tab, (t) => { market.tab = t; const s = mkSymbols(); if (s.length && !s.includes(market.sel)) market.sel = s[0]; updateMarketCard(); loadMarket(); })}
      <input class="input mk-search" id="mk-q" placeholder="Aktie, ETF, Kürzel suchen …" autocomplete="off" spellcheck="false" data-enter="${on(async (el) => {
        const q = el.value.trim(); if (!q || !Speicher.marktSuche) return;
        try { market.results = await Speicher.marktSuche(q); } catch (err) { market.results = []; toast("Suche nicht erreichbar.", "warn"); }
        updateMarketCard();
      })}">
      ${segmented(Object.keys({ "1M": 1, "6M": 1, "1J": 1, "5J": 1 }), market.range, (r) => { market.range = r; updateMarketCard(); loadMarket(); })}
      ${btn(icon("refresh"), () => loadMarket(true), { secondary: true, small: true, cls: "round" })}
      <span class="mk-status">${status}</span>
    </div>${results}
    <div class="grid2 wide-right mk-grid"><div class="list">${rows}</div><div>${detail}</div></div>`;
}

function editTargets() {
  const draft = { ...st.targets() };
  const sum = () => ASSET_CLASSES.reduce((s, c) => s + (draft[c] || 0), 0);
  const show = () => { const el = $("tsum"); if (el) { el.textContent = fmtPct(sum(), 0); el.className = Math.abs(sum() - 1) < 0.005 ? "pos" : "warn-text"; } };
  openSheet(() => `<h2>Zielaufteilung</h2><p class="sheet-text">Wie viel Prozent soll jede Anlageklasse haben? Summe: <b id="tsum">${fmtPct(sum(), 0)}</b> (wird beim Sichern auf 100 % umgerechnet)</p>
    ${ASSET_CLASSES.map((c) => slider(`<i class="dot" style="background:${CLASS_COLORS[c]}"></i> ${c}`, Math.round((draft[c] || 0) * 100), 0, 80, 1, (v) => { draft[c] = v / 100; show(); }, (v) => v + " %")).join("")}
    <div class="btn-row end">${btn("Vorschlag aus Risikoprofil", () => { st.data.targets = null; st.save(); closeSheet(); render(); toast("Zielaufteilung passend zu Risiko " + st.profile.risk + "/7"); }, { secondary: true })}
    ${btn("Abbrechen", closeSheet, { secondary: true })}${btn("Sichern", () => {
      const s = sum();
      if (s <= 0) throw new Error("Bitte mindestens eine Klasse über 0 % setzen.");
      st.data.targets = Object.fromEntries(ASSET_CLASSES.filter((c) => draft[c] > 0).map((c) => [c, draft[c] / s]));
      st.save();
      closeSheet();
      render();
      console.log("Zielaufteilung gespeichert: " + Object.entries(st.data.targets).map(([c, v]) => `${c} ${fmtPct(v, 0)}`).join(", "));
    })}</div>`);
}

function exportCsv() {
  const rows = [["Datum", "Art", "Anlage", "Betrag (EUR)"]].concat(st.data.transactions.map((t) => [t.date, t.kind, t.asset, fmtNum(t.amount, 2)]));
  const text = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "corporate-state-umsaetze.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  console.log(`Umsätze exportiert (${st.data.transactions.length} Zeilen).`);
}

// ---------------------------------------------------------------------
// Ziele & Strategie
// ---------------------------------------------------------------------
const GOAL_KINDS = ["Vermögen aufbauen", "Finanzielle Freiheit", "Regelmäßiger Cashflow", "Eigenkapital für Unternehmen", "Eigene Immobilie", "Altersvorsorge"];

PAGES.goals = () => {
  const weights = {};
  for (const k of Object.keys(st.data.holdings)) weights[k] = st.holdingValue(k);
  weights.cash = st.data.cash;
  const mu = portfolioStats(weights, st.assets).mu || 0.04;
  const year = new Date().getFullYear();

  const goalCards = st.data.goals.map((g, idx) => {
    const years = Math.max(g.year - year, 1);
    const cur = st.total() * g.share;
    const proj = futureValue(cur, g.monthly, years, mu);
    const need = requiredMonthly(g.target, cur, years, mu);
    const ok = proj >= g.target;
    return card(`${esc(g.kind)} <span class="muted">· bis ${g.year}</span>`, `
      ${progress(g.target ? cur / g.target : 0)}
      <div class="caption">${fmtEur(cur)} von ${fmtEur(g.target)}</div>
      <p class="${ok ? "pos" : "warn-text"}"><b>${ok ? "✔ Du bist auf Kurs." : "⚠ Du liegst hinter deinem Plan."}</b>
        Mit ${fmtEur(g.monthly)}/Monat und ca. ${fmtPct(mu)} p. a. erreichst du voraussichtlich ${fmtEur(proj)}.</p>
      ${ok ? "" : `<p class="warn-text">Nötige Sparrate: <b>${fmtEur(need)}</b> pro Monat.</p>`}
      <div class="btn-row">${btn("Bearbeiten", () => editGoal(idx), { secondary: true, small: true })}
      ${btn("Löschen", async () => { if (await confirmSheet("Ziel löschen", `„${g.kind}“ wirklich löschen?`, "Löschen")) { st.data.goals.splice(idx, 1); st.save(); render(); } }, { secondary: true, small: true })}</div>`,
    { iconName: "goals" });
  }).join("");

  const add = () => {
    st.data.goals.push({ kind: "Vermögen aufbauen", target: 25000, year: year + 5, monthly: 150, share: 0.1 });
    st.save();
    render();
    editGoal(st.data.goals.length - 1);
  };

  const risk = st.profile.risk;
  const mix = risk <= 2 ? [["Anleihen", 50], ["Aktien & ETFs", 25], ["Cash", 15], ["Rohstoffe", 10]]
    : risk <= 5 ? [["Aktien & ETFs", 50], ["Anleihen", 20], ["Immobilien", 15], ["Rohstoffe", 10], ["Cash", 5]]
      : [["Aktien & ETFs", 60], ["Immobilien", 15], ["Krypto", 10], ["Alternative", 10], ["Cash", 5]];
  const mixHtml = mix.map(([n, pct]) => `<div class="legend"><i style="background:${CLASS_COLORS[n]}"></i><span>${n}</span><b>${pct} %</b></div>`).join("");
  const rules = ["Ich investiere nur Geld, das ich mindestens 5 Jahre nicht brauche.",
    "Ich halte 3 Monatsausgaben als Notgroschen auf dem Tagesgeld.",
    "Ich prüfe einmal im Jahr die Aufteilung – nicht täglich.",
    "Ich kaufe nichts, was ich nicht in zwei Sätzen erklären kann.",
    `Bei Krypto: maximal ${risk >= 6 ? 10 : 5} % meines Vermögens.`].map((r) => `<div class="check">☑ ${r}</div>`).join("");

  return screen("Ziele & Strategie", "Dein Plan – verständlich und überprüfbar.", null, `
    ${goalCards || card(null, `<p class="muted">Noch keine Ziele.</p>`)}
    ${btn("+ Ziel hinzufügen", add)}
    <div class="grid2" style="margin-top:16px">
      ${card("Mein persönliches System", mixHtml + `<div class="caption">Lernbeispiel für Risikobereitschaft ${risk}/7 – keine Anlageberatung.</div>`, { iconName: "portfolio" })}
      ${card("Meine Regeln", rules, { iconName: "learn" })}
    </div>`);
};

function editGoal(i) {
  const g = st.data.goals[i];
  const draft = { ...g };
  openSheet(() => `<h2>Ziel bearbeiten</h2>
    <label class="field"><span>Art des Ziels</span>
      <select class="input" data-change="${on((el) => { draft.kind = el.value; })}">${GOAL_KINDS.map((k) => `<option ${k === g.kind ? "selected" : ""}>${k}</option>`).join("")}</select></label>
    <label class="field"><span>Zielbetrag (€)</span><input class="input" id="g-target" value="${g.target}" inputmode="decimal"></label>
    <label class="field"><span>Zieljahr</span><input class="input" id="g-year" value="${g.year}" inputmode="numeric"></label>
    <label class="field"><span>Sparrate pro Monat (€)</span><input class="input" id="g-monthly" value="${g.monthly}" inputmode="decimal"></label>
    ${slider("Anteil des Depots für dieses Ziel", Math.round(g.share * 100), 0, 100, 5, (v) => { draft.share = v / 100; }, (v) => v + " %")}
    <div class="btn-row end">${btn("Abbrechen", closeSheet, { secondary: true })}${btn("Sichern", () => {
      const target = parseAmount($("g-target").value), yr = parseInt($("g-year").value, 10), monthly = parseAmount($("g-monthly").value);
      if (!(target > 0) || !(yr > 1900) || !(monthly >= 0)) throw new Error("Bitte gültige Zahlen eingeben.");
      Object.assign(g, draft, { target, year: yr, monthly });
      st.save();
      closeSheet();
      render();
    })}</div>`);
}

// ---------------------------------------------------------------------
// Simulator
// ---------------------------------------------------------------------
PAGES.simulator = () => {
  const s = view.sim;
  const tot = Object.values(s.weights).reduce((a, b) => a + b, 0) || 1;
  const allocRows = Object.entries(s.weights).map(([id, w]) => {
    const a = st.assets[id];
    const adj = (d) => {
      const v = (s.weights[id] || 0) + d;
      if (v <= 0.001) delete s.weights[id]; else s.weights[id] = Math.min(v, 1);
      render();
    };
    return `<div class="row alloc"><span><i class="dot" style="background:${CLASS_COLORS[a.cls]}"></i> ${a.name}</span>
      <span class="right"><b>${fmtPct(w / tot, 0)}</b> ${btn("−", () => adj(-0.05), { secondary: true, small: true, cls: "round" })}${btn("+", () => adj(0.05), { secondary: true, small: true, cls: "round" })}</span></div>`;
  }).join("") || `<p class="muted">Füge mindestens eine Anlage hinzu.</p>`;
  const choices = Object.values(st.assets).filter((a) => !(a.id in s.weights));
  const presetName = Object.keys(SIM_PRESETS).find((k) => JSON.stringify(SIM_PRESETS[k]) === JSON.stringify(s.weights)) || "";

  afterRender.push(runSimulation);

  return screen("Simulator", "Probiere Strategien aus. Verstehe Risiken. Entscheide besser.", "SIMULATION", `
    ${card("Schnellstart", segmented(Object.keys(SIM_PRESETS), presetName, (name) => { s.weights = { ...SIM_PRESETS[name] }; render(); }), { iconName: "simulator" })}
    <div class="grid2">
      ${card("Deine Annahmen", `
        ${slider("Startkapital", s.initial, 0, 200000, 500, (v) => { s.initial = v; runSimulation(); }, (v) => fmtEur(v))}
        ${slider("Monatliche Sparrate", s.monthly, 0, 3000, 25, (v) => { s.monthly = v; runSimulation(); }, (v) => fmtEur(v))}
        ${slider("Laufzeit", s.years, 1, 40, 1, (v) => { s.years = v; runSimulation(); }, (v) => v + " Jahre")}
        ${toggle("Inflation berücksichtigen (2 % p. a.)", s.inflation, (v) => { s.inflation = v; runSimulation(); })}
        ${toggle("Crash-Test: −30 % in der Mitte der Laufzeit", s.crash, (v) => { s.crash = v; runSimulation(); })}`, { iconName: "settings" })}
      ${card("Aufteilung", `${allocRows}
        <div class="input-row" style="margin-top:10px"><select class="input" id="sim-add">${choices.map((a) => `<option value="${a.id}">${a.name}</option>`).join("")}</select>
        ${btn("Hinzufügen", () => { const id = $("sim-add").value; if (id) { s.weights[id] = 0.1; render(); } }, { secondary: true })}</div>
        <div class="caption">Die Anteile werden automatisch auf 100 % umgerechnet.</div>`, { iconName: "portfolio" })}
    </div>
    ${card("Mögliche Entwicklung", `<div id="sim-chart"></div><div class="caption legend-line"><i style="background:${C.blue}"></i> mittleres Szenario <i style="background:${C.purple}"></i> Bandbreite (80 %) <i style="background:${C.gray}"></i> eingezahlt</div><div id="sim-tiles"></div>
      ${hint("Wir spielen 500 mögliche Zukünfte durch (Monte-Carlo). Jeden Monat wächst das Vermögen um die erwartete Rendite plus einen Zufallsschock in Höhe der typischen Schwankung, dann kommt die Sparrate dazu.")}`, { iconName: "simulator" })}`);
};

function runSimulation() {
  const s = view.sim;
  const chartEl = $("sim-chart");
  if (!chartEl) return;
  if (!Object.keys(s.weights).length) { chartEl.innerHTML = ""; $("sim-tiles").innerHTML = ""; return; }
  const { mu, sigma } = portfolioStats(s.weights, st.assets);
  const years = Math.round(s.years);
  const res = simulate(s.initial, s.monthly, years, mu, sigma, {
    inflation: s.inflation ? 0.02 : 0, crashYear: s.crash ? Math.max(1, Math.floor(years / 2)) : null,
  });
  const rows = res.rows;
  const step = Math.max(1, Math.round(rows.length / 8));
  const thisYear = new Date().getFullYear();
  chartEl.innerHTML = lineChart({
    series: [{ name: "Mittleres Szenario", values: rows.map((r) => r.p50), color: C.blue, width: 3 }, { name: "Eingezahlt", values: rows.map((r) => r.invested), color: C.gray, dashed: true },
      { name: "Gutes Szenario", values: rows.map((r) => r.p90), color: C.lavender, noLine: true }, { name: "Schlechtes Szenario", values: rows.map((r) => r.p10), color: C.purple, noLine: true }],
    band: [rows.map((r) => r.p10), rows.map((r) => r.p90)], W: 1000, tipX: (i) => `Jahr ${thisYear + i}`, fmtTip: (v) => fmtEur(v),
    labels: rows.filter((_, i) => i % step === 0).map((r) => [r.year, String(thisYear + r.year)]),
    h: 280,
  });
  const last = rows[rows.length - 1];
  const cagr = res.invested ? Math.pow(Math.max(last.p50, 1) / res.invested, 1 / years) - 1 : 0;
  $("sim-tiles").innerHTML = `<div class="tiles">
    ${tile("Endwert (mittel)", fmtEur(last.p50), `nach ${years} Jahren`)}
    ${tile("Schlechtes Szenario", fmtEur(last.p10), "9 von 10 Fällen besser")}
    ${tile("Gutes Szenario", fmtEur(last.p90), "nur 1 von 10 Fällen besser")}
    ${tile("Eingezahlt", fmtEur(res.invested))}
    ${tile("Rendite p. a. (mittel)", fmtPct(cagr, 1, true))}
    ${tile("Schwankung", fmtPct(sigma, 0), "pro Jahr")}
    ${tile("Größter Rückgang", "−" + fmtPct(res.dd, 0), "typisch unterwegs", C.yellow)}
    ${tile("Verlustrisiko", fmtPct(res.loss, 0), "Ende < Einzahlungen", res.loss > 0.2 ? C.red : "")}</div>`;
}

// ---------------------------------------------------------------------
// Lernen
// ---------------------------------------------------------------------
PAGES.learn = () => {
  const courses = st.recommended().map((c) => {
    const p = st.courseProgress(c);
    const lessons = c.lessons.map((l, idx) => {
      const done = st.data.lessons.includes(l.id);
      return `<button class="list-row" data-click="${on(() => { view.answer = null; push({ type: "lesson", course: c.id, idx }); })}">
        <span class="lesson-num ${done ? "done" : ""}">${done ? "✓" : idx + 1}</span><span class="grow"><b>${l.title}</b><small>${l.quiz ? "mit Quiz" : "Lesen"}</small></span><span class="chev">›</span></button>`;
    }).join("");
    return card(`${c.title}`, `
      ${c.id === "crypto-code" && p < 1 ? `<div class="lock">🔒 Pflicht vor dem Krypto-Handel</div>` : ""}
      <div class="row"><span class="caption">${c.area}${c.values.some((v) => st.profile.values.includes(v)) ? " · passt zu deinen Werten" : ""}</span><span class="right caption">${fmtPct(p, 0)}</span></div>
      ${progress(p)}<div class="list">${lessons}</div>`, { iconName: "learn" });
  }).join("");
  return screen("Lernen", "Schritt für Schritt – passend zu deinen Zielen.", "LERNEN", `
    ${card("Dein Fortschritt", `${progress(st.learningProgress(), "big")}<div class="caption">${st.data.lessons.length} Lektionen abgeschlossen (${fmtPct(st.learningProgress(), 0)})</div>`, { iconName: "goals" })}
    <div class="grid2">${courses}</div>`);
};

function pageLesson(courseId, idx) {
  const course = courseById(courseId);
  const lesson = course.lessons[idx];
  const done = st.data.lessons.includes(lesson.id);
  const quiz = lesson.quiz;
  let quizHtml = "";
  if (quiz) {
    const [q, options, correct] = quiz;
    const chosen = view.answer;
    quizHtml = card("Quiz: " + q, `<div class="list">${options.map((o, i) => {
      const cls = chosen === i ? (i === correct ? "right-answer" : "wrong-answer") : "";
      return `<button class="list-row option ${cls}" data-click="${on(() => { view.answer = i; render(); })}"><span class="radio">${chosen === i ? "●" : "○"}</span><span class="grow">${o}</span></button>`;
    }).join("")}</div>
    ${chosen === null ? "" : chosen === correct ? `<p class="pos"><b>Richtig!</b></p>` : `<p class="warn-text"><b>Noch nicht ganz – versuch es nochmal.</b></p>`}`, { iconName: "goals" });
  }
  const finish = () => {
    if (quiz && view.answer !== quiz[2] && !done) { toast("Beantworte zuerst das Quiz richtig.", "warn"); return; }
    if (!done) { st.data.lessons.push(lesson.id); st.save(); console.log("Lektion abgeschlossen: " + lesson.title); }
    view.answer = null;
    if (idx + 1 < course.lessons.length) { view.stack[view.stack.length - 1] = { type: "lesson", course: courseId, idx: idx + 1 }; render({ top: true }); }
    else { toast(st.courseProgress(course) >= 1 ? `Kurs „${course.title}“ abgeschlossen! 🎉` : "Gespeichert."); pop(); }
  };
  return screen(lesson.title, `${course.title} · Lektion ${idx + 1} von ${course.lessons.length}`, "LERNEN", `
    ${card(null, `<div class="lesson-text">${esc(lesson.text)}</div>`)}
    ${quizHtml}
    <div class="btn-row">${btn(idx + 1 < course.lessons.length ? "Abschließen & weiter →" : "Lektion abschließen ✔", finish)}
    ${done ? `<span class="pos">✓ bereits abgeschlossen</span>` : ""}</div>`);
}

// ---------------------------------------------------------------------
// Krypto-Labor
// ---------------------------------------------------------------------
PAGES.crypto = () => {
  if (view.script === null) view.script = CHAINSCRIPT_EXAMPLE;
  const valid = chain.isValid();
  const blocks = chain.blocks.map((b, i) => {
    const status = chain.status(i);
    const ok = status === "gültig";
    const h = chain.hash(i);
    const n = chain.difficulty;
    const mine = () => {
      toast("⛏ Mining läuft …", "info");
      setTimeout(() => {
        const t0 = performance.now();
        const tries = chain.mine(i);
        const secs = (performance.now() - t0) / 1000;
        view.lastMine = `Block ${i}: ${fmtNum(tries || 0, 0)} Versuche in ${fmtNum(secs, 2)} s`;
        console.log("Gemint – " + view.lastMine);
        render();
        toast(tries ? "Block gemint ✓" : "Kein Treffer – versuche eine niedrigere Schwierigkeit.", tries ? "ok" : "warn");
      }, 40);
    };
    return `<div class="block ${ok ? "ok" : "bad"}">
      <div class="row"><b>Block #${i}</b><span class="right ${ok ? "pos" : "neg"}"><b>${status}</b></span></div>
      <input class="input" id="blk-${i}" value="${esc(b.data)}" ${i === 0 ? "disabled" : ""} spellcheck="false">
      <div class="mono caption">Nonce ${b.nonce} · Vorheriger Hash ${b.prev.slice(0, 16)}…</div>
      <div class="mono"><span class="${h.startsWith("0".repeat(n)) ? "pos" : "neg"}">${h.slice(0, n)}</span><span class="muted">${h.slice(n, 40)}…</span></div>
      <div class="btn-row">${i > 0 ? btn("Text übernehmen", () => { chain.setData(i, $("blk-" + i).value); render(); }, { secondary: true, small: true }) : ""}
      ${ok ? "" : btn("⛏ Minen", mine, { small: true })}</div></div>`;
  }).join("");

  const runScript = () => {
    view.script = $("script").value;
    view.console = runChainScript(view.script, chain);
    console.log(`ChainScript ausgeführt (${view.console.filter((x) => x[0] === "echo").length} Befehle)`);
    render();
  };

  afterRender.push(() => { updateHash(); updateAttack(); });

  return screen("Krypto-Labor", "Verstehe den Code hinter Bitcoin – indem du ihn selbst ausführst.", "SIMULATION", `
    ${card("Block-Miner", `
      <div class="row"><span>Schwierigkeit (führende Nullen)</span><span class="right">${segmented(["1", "2", "3", "4", "5"], String(chain.difficulty), (v) => { chain.difficulty = parseInt(v, 10); render(); })}</span></div>
      <p class="${valid ? "pos" : "neg"}"><b>${valid ? "✓ Kette gültig" : "✗ Kette ungültig – mine die roten Blöcke neu"}</b></p>
      <div class="blocks">${blocks}</div>
      ${view.lastMine ? `<p class="lav">${view.lastMine}</p>` : ""}
      <div class="input-row"><input class="input" id="new-block" value="Carol zahlt Dave 1 Coin">${btn("Block anhängen", () => { chain.add($("new-block").value); render(); }, { secondary: true })}</div>
      ${hint("Ändere den Text in einem alten Block: Sein Hash ändert sich, und alle folgenden Blöcke werden rot. Um die Fälschung zu verstecken, müsste man alle Blöcke neu minen – schneller als das ganze Netzwerk.", "Was passiert hier?")}`, { iconName: "crypto" })}
    ${card("Code-Editor: ChainScript", `
      <textarea id="script" class="code" spellcheck="false" rows="14">${esc(view.script)}</textarea>
      <div class="btn-row">${btn("▶ Ausführen", runScript)}${btn("Beispiel laden", () => { view.script = CHAINSCRIPT_EXAMPLE; render(); }, { secondary: true })}${btn("help", () => { view.console = runChainScript("help", chain); render(); }, { secondary: true })}</div>
      <div class="console-label">Konsole</div>
      <pre class="console">${view.console.length ? view.console.map(([k, t]) => `<span class="c-${k}">${esc(t)}</span>`).join("\n") : `<span class="c-echo">Hier erscheint die Ausgabe. Drücke ▶ Ausführen.</span>`}</pre>`, { iconName: "settings", trailing: "eine Lernsprache" })}
    <div class="grid2">
      ${card("Hash-Spielplatz", `<input class="input" id="hash-in" value="${esc(view.hashText)}" data-input="${on((el) => { view.hashText = el.value; updateHash(); })}" spellcheck="false">
        <div class="mono hash-out" id="hash-out"></div>
        ${hint("Ändere nur einen Buchstaben – etwa die Hälfte aller Zeichen ändert sich (Lawineneffekt).", "Probier es aus")}`, { iconName: "crypto" })}
      ${card("Sicherheit: Wie wahrscheinlich ist ein Angriff?", `
        ${slider("Rechenleistung des Angreifers", view.attackQ, 1, 49, 1, (v) => { view.attackQ = v; updateAttack(); }, (v) => v + " %")}
        <div id="attack-chart"></div><div class="caption">x-Achse: Bestätigungen (Blöcke nach deiner Zahlung). Formel aus dem Bitcoin-Whitepaper.</div>`, { iconName: "info" })}
    </div>`);
};

function updateHash() {
  const el = $("hash-out");
  if (el) el.textContent = sha256(view.hashText);
}
function updateAttack() {
  const el = $("attack-chart");
  if (!el) return;
  const vals = [];
  for (let z = 0; z <= 12; z++) vals.push(attackerSuccess(view.attackQ / 100, z));
  el.innerHTML = bars(vals, vals.map((_, z) => String(z)), { fmt: (v) => fmtPct(v, 0), colors: [C.purple], h: 260, W: 520 });
}

// ---------------------------------------------------------------------
// Immobilien-Labor: 3D-Stadt (frei drehbar, kleine eigene 3D-Engine)
// ---------------------------------------------------------------------
const FLOOR = 0.09;                       // Höhe eines Stockwerks (1 Feld ≈ 30 m)
const LOT = 0.84;                         // Grundstücksgröße, der Rest ist Straße
const SUN = norm3([-0.42, 0.8, -0.43]);   // Richtung zur Sonne

function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm3(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function lerp3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function rgbOf(c) {
  if (Array.isArray(c)) return c;
  if (c[0] === "#") return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  return c.match(/\d+/g).slice(0, 3).map(Number);
}
function mixRgb(a, b, t) { a = rgbOf(a); b = rgbOf(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function rgbStr(c, f = 1, a = 1) {
  const [r, g, b] = rgbOf(c);
  const k = (x) => Math.max(0, Math.min(255, Math.round(x * f)));
  return `rgba(${k(r)},${k(g)},${k(b)},${a})`;
}
function rnd01(i, k) { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }
function heatColor(t) { return t < 0.5 ? mixRgb([70, 120, 240], [250, 210, 90], t * 2) : mixRgb([250, 210, 90], [240, 80, 70], t * 2 - 1); }

/** Ein Gebäude als Liste von Flächen (Polygone im Raum) */
class Mesh {
  constructor(i, cx, cz) { this.i = i; this.c = [cx, 0, cz]; this.faces = []; this.ground = []; this.shadows = []; this.top = 0; }
  face(p, col, deco = null) {
    let n = norm3(cross3(sub3(p[1], p[0]), sub3(p[2], p[0])));
    const m = [0, 0, 0];
    for (const q of p) { m[0] += q[0] / p.length; m[1] += q[1] / p.length; m[2] += q[2] / p.length; this.top = Math.max(this.top, q[1]); }
    if (dot3(n, sub3(m, this.oc)) < 0) n = [-n[0], -n[1], -n[2]];   // Normale zeigt nach außen
    this.faces.push({ p, n, m, col: rgbOf(col), deco });
  }
  flat(p, col) { this.ground.push({ p, col: rgbOf(col) }); }
  rect(x0, z0, x1, z1, y, col) { this.flat([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col); }
  box(x0, y0, z0, x1, y1, z1, col, o = {}) {
    this.oc = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
    const S = {
      s: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
      n: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]],
      e: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]],
      w: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]],
    };
    for (const k of ["s", "n", "e", "w"]) {
      const len = k === "s" || k === "n" ? x1 - x0 : z1 - z0;
      this.face(S[k], col, typeof o.deco === "function" ? o.deco(k, len) : o.deco || null);
    }
    if (o.top !== false) this.face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], o.top || col);
    if (o.shadow !== false) this.shadows.push([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
  }
  /** Satteldach: First entlang x (alongX) oder z */
  gable(x0, y0, z0, x1, y1, z1, alongX, col, wall) {
    this.oc = [(x0 + x1) / 2, y0 + (y1 - y0) * 0.33, (z0 + z1) / 2];
    if (alongX) {
      const zm = (z0 + z1) / 2, r0 = [x0, y1, zm], r1 = [x1, y1, zm];
      this.face([[x0, y0, z1], [x1, y0, z1], r1, r0], col);
      this.face([[x1, y0, z0], [x0, y0, z0], r0, r1], col);
      this.face([[x0, y0, z0], [x0, y0, z1], r0], wall);
      this.face([[x1, y0, z1], [x1, y0, z0], r1], wall);
      this.shadows.push([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], r0, r1]);
    } else {
      const xm = (x0 + x1) / 2, r0 = [xm, y1, z0], r1 = [xm, y1, z1];
      this.face([[x1, y0, z0], [x1, y0, z1], r1, r0], col);
      this.face([[x0, y0, z1], [x0, y0, z0], r0, r1], col);
      this.face([[x0, y0, z0], [x1, y0, z0], r0], wall);
      this.face([[x1, y0, z1], [x0, y0, z1], r1], wall);
      this.shadows.push([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], r0, r1]);
    }
  }
  prism(cx, cz, r, y0, y1, col, sides = 8, top = null) {
    this.oc = [cx, (y0 + y1) / 2, cz];
    const ring = (y) => Array.from({ length: sides }, (_, k) => [cx + r * Math.cos(k / sides * 2 * Math.PI), y, cz + r * Math.sin(k / sides * 2 * Math.PI)]);
    const a = ring(y0), b = ring(y1);
    for (let k = 0; k < sides; k++) { const j = (k + 1) % sides; this.face([a[k], a[j], b[j], b[k]], col); }
    if (top !== false) this.face(b.slice(), top || col);
    this.shadows.push(a.concat(b));
  }
  cone(cx, cz, r, y0, y1, col, sides = 7) {
    this.oc = [cx, y0 + (y1 - y0) * 0.25, cz];
    const a = Array.from({ length: sides }, (_, k) => [cx + r * Math.cos(k / sides * 2 * Math.PI), y0, cz + r * Math.sin(k / sides * 2 * Math.PI)]);
    const tip = [cx, y1, cz];
    for (let k = 0; k < sides; k++) this.face([a[k], a[(k + 1) % sides], tip], col);
    this.shadows.push(a.concat([tip]));
  }
  blob(cx, cy, cz, r, col, sides = 8) {
    this.oc = [cx, cy, cz];
    const a = Array.from({ length: sides }, (_, k) => [cx + r * Math.cos(k / sides * 2 * Math.PI), cy, cz + r * Math.sin(k / sides * 2 * Math.PI)]);
    const up = [cx, cy + r * 1.05, cz], dn = [cx, cy - r * 0.75, cz];
    for (let k = 0; k < sides; k++) { const j = (k + 1) % sides; this.face([a[k], a[j], up], col); this.face([a[j], a[k], dn], col); }
    this.shadows.push(a.concat([up, dn]));
  }
  tree(x, z, s, seed) {
    const leaf = [[78, 138, 74], [64, 120, 70], [96, 150, 82], [58, 108, 88]][Math.floor(rnd01(seed, 3) * 4)];
    this.prism(x, z, s * 0.14, 0, s * 0.9, [106, 78, 54], 5, false);
    if (rnd01(seed, 4) > 0.55) this.cone(x, z, s * 0.55, s * 0.6, s * 2.3, mixRgb(leaf, [40, 80, 60], 0.35));
    else this.blob(x, s * 1.45, z, s * 0.62, leaf);
  }
}

const PLASTER = ["#e9e1d3", "#dccab0", "#cfd6dc", "#e6c7b4", "#f1efe8", "#d8d2c2"];
const ROOFS = ["#8a4636", "#9b5a3f", "#5b606b", "#74443a"];

// Bauplan je Gebäudetyp (f = Preisfaktor: teure Lagen bekommen mehr Stockwerke)
const BUILDERS = {
  "Leer": (m, cx, cz) => {
    const h = LOT / 2;
    m.rect(cx - h, cz - h, cx + h, cz + h, 0.004, [98, 120, 84]);
  },
  "Wohnhaus": (m, cx, cz, f, i, tint) => {
    const h = LOT / 2;
    m.rect(cx - h, cz - h, cx + h, cz + h, 0.004, [168, 172, 178]);
    m.rect(cx - h + 0.04, cz + 0.2, cx + h - 0.04, cz + h - 0.04, 0.007, [110, 156, 90]);
    const fl = Math.max(2, Math.min(7, Math.round(4 * f)));
    const H = fl * FLOOR;
    const alongX = rnd01(i, 1) > 0.45;
    const w = alongX ? 0.62 : 0.42, d = alongX ? 0.4 : 0.56;
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2 - 0.06, z1 = cz + d / 2 - 0.06;
    const wall = tint || PLASTER[Math.floor(rnd01(i, 2) * PLASTER.length)];
    m.box(x0, 0, z0, x1, H, z1, wall, { top: false, deco: (k, len) => ({ t: "win", fl, cols: Math.max(2, Math.round(len / 0.13)), seed: i * 13 + k.charCodeAt(0), door: k === "s" }) });
    m.gable(x0 - 0.03, H, z0 - 0.03, x1 + 0.03, H + 0.19, z1 + 0.03, alongX, ROOFS[Math.floor(rnd01(i, 5) * ROOFS.length)], wall);
    m.box(x0 + w * 0.7, H + 0.04, cz - 0.08, x0 + w * 0.7 + 0.045, H + 0.24, cz - 0.035, [122, 70, 56]);
    m.tree(cx - h + 0.12, cz + h - 0.12, 0.09, i * 3 + 1);
    m.tree(cx + h - 0.12, cz + h - 0.1, 0.075, i * 3 + 2);
  },
  "Wohnturm": (m, cx, cz, f, i, tint) => {
    const h = LOT / 2;
    m.rect(cx - h, cz - h, cx + h, cz + h, 0.004, [160, 164, 172]);
    const fl = Math.max(8, Math.min(30, Math.round(15 * f)));
    const H = 0.1 + fl * 0.08;
    m.box(cx - 0.3, 0, cz - 0.3, cx + 0.3, 0.1, cz + 0.3, [64, 72, 84], { top: [96, 100, 108], deco: { t: "win", fl: 1, cols: 1, shop: true, seed: i } });
    const wall = tint || "#d9d6cf";
    m.box(cx - 0.22, 0.1, cz - 0.22, cx + 0.22, H, cz + 0.22, wall, { top: [92, 96, 104], deco: (k) => ({ t: "win", fl, cols: 4, seed: i * 17 + k.charCodeAt(0), slabs: true, off: 0.1 }) });
    m.box(cx - 0.1, H, cz - 0.12, cx + 0.06, H + 0.07, cz + 0.02, [150, 154, 160]);
  },
  "Büro": (m, cx, cz, f, i, tint) => {
    const h = LOT / 2;
    m.rect(cx - h, cz - h, cx + h, cz + h, 0.004, [172, 176, 182]);
    const fl = Math.max(6, Math.min(28, Math.round(12 * f)));
    const H = fl * FLOOR;
    const glass = tint || [86, 122, 166];
    m.box(cx - 0.29, 0, cz - 0.24, cx + 0.29, H, cz + 0.24, glass, { top: [70, 76, 86], deco: { t: "curtain", fl, cols: 7, seed: i } });
    m.box(cx - 0.2, H, cz - 0.16, cx + 0.2, H + 0.14, cz + 0.16, mixRgb(glass, [255, 255, 255], 0.12), { top: [70, 76, 86], deco: { t: "curtain", fl: 2, cols: 5, seed: i + 9 } });
    m.prism(cx + 0.1, cz, 0.01, H + 0.14, H + 0.4, [200, 204, 210], 4);
    m.box(cx - 0.12, 0, cz + 0.24, cx + 0.12, 0.05, cz + 0.32, [52, 58, 68], { shadow: false });
  },
  "Handel": (m, cx, cz, f, i, tint) => {
    const h = LOT / 2;
    m.rect(cx - h, cz - h, cx + h, cz + h, 0.004, [184, 186, 190]);
    const fl = Math.max(1, Math.min(3, Math.round(2 * f)));
    const H = fl * FLOOR + 0.02;
    const wall = tint || "#ece6da";
    m.box(cx - 0.35, 0, cz - 0.3, cx + 0.35, H, cz + 0.26, wall, { top: [104, 108, 116], deco: (k, len) => ({ t: "win", fl, cols: Math.max(2, Math.round(len / 0.14)), shop: k === "s" || k === "e", seed: i * 7 + k.charCodeAt(0) }) });
    const awn = [[196, 64, 52], [38, 138, 130], [52, 92, 170]][Math.floor(rnd01(i, 6) * 3)];
    m.box(cx - 0.33, 0.07, cz + 0.26, cx + 0.33, 0.085, cz + 0.34, awn);
    m.box(cx - 0.15, H, cz + 0.16, cx + 0.15, H + 0.07, cz + 0.19, [255, 204, 77]);
    m.box(cx - 0.25, H, cz - 0.22, cx - 0.14, H + 0.05, cz - 0.12, [176, 180, 186]);
    m.box(cx + 0.05, H, cz - 0.22, cx + 0.16, H + 0.05, cz - 0.12, [176, 180, 186]);
  },
  "Park": (m, cx, cz, f, i) => {
    const h = LOT / 2;
    m.rect(cx - h, cz - h, cx + h, cz + h, 0.004, [92, 150, 82]);
    m.flat([[cx - h, 0.007, cz + h - 0.06], [cx - h, 0.007, cz + h], [cx + h, 0.007, cz - h + 0.06], [cx + h, 0.007, cz - h]].reverse(), [205, 192, 158]);
    const pond = Array.from({ length: 10 }, (_, k) => [cx + 0.17 + 0.13 * Math.cos(k / 10 * 2 * Math.PI), 0.008, cz - 0.15 + 0.09 * Math.sin(k / 10 * 2 * Math.PI)]);
    m.flat(pond, [70, 132, 176]);
    for (const [dx, dz, s] of [[-0.25, -0.22, 0.1], [-0.05, -0.28, 0.08], [-0.28, 0.08, 0.11], [0.05, 0.25, 0.09], [0.28, 0.22, 0.08], [-0.12, 0.3, 0.07]]) m.tree(cx + dx, cz + dz, s, i * 11 + dx * 100);
  },
  "Schule": (m, cx, cz, f, i, tint) => {
    const h = LOT / 2;
    m.rect(cx - h, cz - h, cx + h, cz + h, 0.004, [176, 172, 160]);
    m.rect(cx - 0.02, cz - 0.02, cx + 0.38, cz + 0.38, 0.007, [190, 86, 70]);
    m.rect(cx + 0.02, cz + 0.02, cx + 0.34, cz + 0.34, 0.009, [84, 150, 84]);
    m.rect(cx + 0.175, cz + 0.02, cx + 0.185, cz + 0.34, 0.011, [240, 240, 240]);
    const brick = tint || [178, 92, 64];
    m.box(cx - 0.38, 0, cz - 0.38, cx + 0.12, 0.27, cz - 0.1, brick, { top: [92, 96, 104], deco: (k, len) => ({ t: "win", fl: 3, cols: Math.max(2, Math.round(len / 0.1)), seed: i * 5 + k.charCodeAt(0), door: k === "s" }) });
    m.box(cx - 0.38, 0, cz - 0.1, cx - 0.14, 0.18, cz + 0.34, brick, { top: [92, 96, 104], deco: (k, len) => ({ t: "win", fl: 2, cols: Math.max(1, Math.round(len / 0.1)), seed: i * 5 + 3 + k.charCodeAt(0) }) });
    m.prism(cx + 0.06, cz - 0.03, 0.006, 0, 0.36, [220, 220, 220], 4);
  },
  "U-Bahn": (m, cx, cz, f, i) => {
    const h = LOT / 2;
    m.rect(cx - h, cz - h, cx + h, cz + h, 0.004, [204, 198, 184]);
    m.rect(cx - 0.16, cz - 0.06, cx + 0.16, cz + 0.22, 0.008, [44, 46, 52]);
    m.box(cx - 0.2, 0, cz - 0.24, cx + 0.2, 0.15, cz - 0.06, [128, 168, 200], { top: [58, 62, 72], deco: { t: "curtain", fl: 1, cols: 4, seed: i } });
    m.box(cx - 0.22, 0.15, cz - 0.26, cx + 0.22, 0.17, cz + 0.24, [58, 62, 72], { shadow: true });
    for (const [px, pz] of [[-0.19, 0.21], [0.19, 0.21]]) m.box(cx + px - 0.01, 0, cz + pz - 0.01, cx + px + 0.01, 0.15, cz + pz + 0.01, [80, 84, 92], { shadow: false });
    m.prism(cx + 0.31, cz + 0.31, 0.008, 0, 0.3, [120, 124, 130], 4);
    m.box(cx + 0.26, 0.3, cz + 0.3, cx + 0.36, 0.4, cz + 0.32, [31, 95, 191], { deco: { t: "u" } });
    m.tree(cx - 0.32, cz + 0.3, 0.08, i + 4);
  },
  "Industrie": (m, cx, cz, f, i) => {
    const h = LOT / 2;
    m.rect(cx - h, cz - h, cx + h, cz + h, 0.004, [128, 128, 126]);
    const H = 0.22, x0 = cx - 0.38, x1 = cx + 0.22, z0 = cz - 0.3, z1 = cz + 0.3;
    const metal = [156, 164, 172];
    m.box(x0, 0, z0, x1, H, z1, metal, { top: false, deco: (k) => ({ t: "panels", gate: k === "s" }) });
    const teeth = 4, w = (x1 - x0) / teeth;
    for (let k = 0; k < teeth; k++) {
      const a = x0 + k * w, b = a + w, H2 = H + 0.1;
      m.oc = [a + w * 0.6, H + 0.035, cz];
      m.face([[a, H, z0], [a, H, z1], [b, H2, z1], [b, H2, z0]], [118, 126, 136]);
      m.face([[b, H, z1], [b, H, z0], [b, H2, z0], [b, H2, z1]], [150, 186, 212]);
      m.face([[a, H, z0], [b, H, z0], [b, H2, z0]], metal);
      m.face([[b, H, z1], [a, H, z1], [b, H2, z1]], metal);
      m.shadows.push([[a, H, z0], [b, H, z0], [b, H, z1], [a, H, z1], [b, H2, z0], [b, H2, z1]]);
    }
    m.prism(cx + 0.32, cz - 0.28, 0.045, 0, 0.62, [160, 70, 56], 8, false);
    m.prism(cx + 0.32, cz - 0.28, 0.046, 0.62, 0.7, [236, 236, 236], 8, false);
    m.prism(cx + 0.32, cz - 0.28, 0.045, 0.7, 0.86, [160, 70, 56], 8, [40, 40, 44]);
    for (const pz of [0.06, 0.26]) { m.prism(cx + 0.33, cz + pz, 0.07, 0, 0.3, [202, 206, 210], 10, false); m.cone(cx + 0.33, cz + pz, 0.07, 0.3, 0.37, [180, 184, 190], 10); }
  },
};

// ---- Kamera und Szene ----
const city3d = { raf: 0, anim: null, cache: null, key: "", objs: [] };

function cityCam() {
  const c = view.city.cam;
  const eye = [c.dist * Math.cos(c.pitch) * Math.sin(c.yaw), c.dist * Math.sin(c.pitch), c.dist * Math.cos(c.pitch) * Math.cos(c.yaw)];
  const fwd = norm3(sub3([0, 0.3, 0], eye));
  const right = norm3(cross3(fwd, [0, 1, 0]));
  const up = cross3(right, fwd);
  return { eye, fwd, right, up };
}

function cityScene() {
  const n = CityModel.SIZE, v = view.city;
  const rentPrices = city.cells.filter((c) => BUILDINGS[c.b].rentable).map((c) => c.price);
  const lo = Math.min(...rentPrices, CityModel.BASE), hi = Math.max(...rentPrices, CityModel.BASE + 1);
  const key = city.cells.map((c) => c.b + Math.round(c.price / 150)).join("|") + v.heat;
  if (city3d.key === key) return city3d.cache;
  const objs = [];
  for (let i = 0; i < n * n; i++) {
    const x = i % n, z = Math.floor(i / n);
    const cx = x - n / 2 + 0.5, cz = z - n / 2 + 0.5;
    const cell = city.cells[i], info = BUILDINGS[cell.b];
    const f = info.rentable ? Math.min(Math.max(cell.price / CityModel.BASE, 0.6), 1.9) : 1;
    const tint = v.heat && info.rentable ? heatColor((cell.price - lo) / ((hi - lo) || 1)) : null;
    const m = new Mesh(i, cx, cz);
    BUILDERS[cell.b](m, cx, cz, f, i, tint);
    m.lot = [[cx - LOT / 2, 0.01, cz - LOT / 2], [cx + LOT / 2, 0.01, cz - LOT / 2], [cx + LOT / 2, 0.01, cz + LOT / 2], [cx - LOT / 2, 0.01, cz + LOT / 2]];
    objs.push(m);
  }
  city3d.key = key;
  city3d.cache = objs;
  return objs;
}

function hull2(pts) {   // konvexe Hülle (x, z) für Schatten
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [], upper = [];
  for (const q of p) { while (lower.length >= 2 && cr(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
  for (let k = p.length - 1; k >= 0; k--) { const q = p[k]; while (upper.length >= 2 && cr(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

function drawCity() {
  const cv = $("city-canvas");
  if (!cv) return;
  wireCityCanvas(cv);
  const W = cv.clientWidth, H = cv.clientHeight;
  if (!W || !H) return;
  const dpr = window.devicePixelRatio || 1;
  if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const g = cv.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.lineJoin = "round";
  const night = view.city.night;
  const cam = cityCam();
  const focal = (H / 2) / Math.tan(0.29);
  const toView = (p) => { const d = sub3(p, cam.eye); return [dot3(d, cam.right), dot3(d, cam.up), dot3(d, cam.fwd)]; };
  const NEAR = 0.3;
  const toScreen = (q) => [W / 2 + q[0] * focal / q[2], H / 2 - q[1] * focal / q[2]];
  // Polygon in die Kamera holen, vorne abschneiden, auf den Bildschirm projizieren
  const project = (pts) => {
    let poly = pts.map(toView);
    if (poly.some((q) => q[2] < NEAR)) {
      const out = [];
      for (let k = 0; k < poly.length; k++) {
        const a = poly[k], b = poly[(k + 1) % poly.length];
        if (a[2] >= NEAR) out.push(a);
        if ((a[2] >= NEAR) !== (b[2] >= NEAR)) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push(lerp3(a, b, t)); }
      }
      poly = out;
    }
    return poly.length >= 3 ? poly.map(toScreen) : null;
  };
  const fill = (s, color, stroke = true) => {
    g.beginPath();
    g.moveTo(s[0][0], s[0][1]);
    for (let k = 1; k < s.length; k++) g.lineTo(s[k][0], s[k][1]);
    g.closePath();
    g.fillStyle = color;
    g.fill();
    if (stroke) { g.strokeStyle = color; g.lineWidth = 0.6; g.stroke(); }
  };
  const light = (nrm) => night ? 0.34 + 0.2 * Math.max(0, dot3(nrm, SUN)) : 0.56 + 0.5 * Math.max(0, dot3(nrm, SUN));
  const groundLight = light([0, 1, 0]);

  // Himmel und Umgebung
  const sky = g.createLinearGradient(0, 0, 0, H);
  if (night) { sky.addColorStop(0, "#03050b"); sky.addColorStop(1, "#16203a"); }
  else { sky.addColorStop(0, "#5d7da8"); sky.addColorStop(1, "#cbd6e3"); }
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const n = CityModel.SIZE, E = n / 2 + 0.6;
  const base = project([[-E, 0, -E], [E, 0, -E], [E, 0, E], [-E, 0, E]]);
  if (base) fill(base, rgbStr([84, 104, 72], groundLight));
  const road = project([[-n / 2, 0.001, -n / 2], [n / 2, 0.001, -n / 2], [n / 2, 0.001, n / 2], [-n / 2, 0.001, n / 2]]);
  if (road) fill(road, rgbStr([58, 62, 70], groundLight));
  // Fahrbahnmarkierung
  const dash = rgbStr([230, 230, 220], groundLight, 0.7);
  for (let k = 1; k < n; k++) {
    const c = k - n / 2;
    for (let t = -n / 2 + 0.1; t < n / 2; t += 0.28) {
      const a = project([[c - 0.008, 0.002, t], [c + 0.008, 0.002, t], [c + 0.008, 0.002, t + 0.13], [c - 0.008, 0.002, t + 0.13]]);
      const b = project([[t, 0.002, c - 0.008], [t + 0.13, 0.002, c - 0.008], [t + 0.13, 0.002, c + 0.008], [t, 0.002, c + 0.008]]);
      if (a) fill(a, dash, false);
      if (b) fill(b, dash, false);
    }
  }

  const objs = cityScene();
  for (const o of objs) for (const gf of o.ground) { const s = project(gf.p); if (s) fill(s, rgbStr(gf.col, groundLight)); }

  // Schatten (alle zusammen, damit Überlappungen nicht doppelt dunkel werden)
  g.beginPath();
  for (const o of objs) {
    for (const pts of o.shadows) {
      const h = hull2(pts.map((p) => [p[0] - SUN[0] * p[1] / SUN[1], p[2] - SUN[2] * p[1] / SUN[1]]));
      const s = project(h.map(([x, z]) => [x, 0.012, z]));
      if (!s) continue;
      g.moveTo(s[0][0], s[0][1]);
      for (let k = 1; k < s.length; k++) g.lineTo(s[k][0], s[k][1]);
      g.closePath();
    }
  }
  g.fillStyle = night ? "rgba(0,0,0,0.18)" : "rgba(10,16,30,0.3)";
  g.fill("nonzero");

  // Gebäude: hinten zuerst (Maler-Algorithmus)
  const order = objs.map((o) => ({ o, d: toView([o.c[0], o.top * 0.4, o.c[2]])[2] })).sort((a, b) => b.d - a.d);
  for (const { o } of order) {
    o.hit = [];
    const faces = [];
    for (const f of o.faces) {
      if (dot3(f.n, sub3(cam.eye, f.m)) <= 0) continue;   // Rückseite
      faces.push({ f, d: toView(f.m)[2] });
    }
    faces.sort((a, b) => b.d - a.d);
    for (const { f } of faces) {
      const s = project(f.p);
      if (!s) continue;
      const L = light(f.n);
      fill(s, rgbStr(f.col, L));
      o.hit.push(s);
      if (f.deco) drawDeco(g, f, project, L, night);
    }
    o.lotScreen = project(o.lot);
  }

  // Auswahl und Investment
  const v = view.city;
  if (v.sel !== null && objs[v.sel] && objs[v.sel].lotScreen) {
    const s = objs[v.sel].lotScreen;
    g.beginPath(); g.moveTo(s[0][0], s[0][1]); for (let k = 1; k < s.length; k++) g.lineTo(s[k][0], s[k][1]); g.closePath();
    g.strokeStyle = "#ffffff"; g.lineWidth = 2.5; g.setLineDash([7, 5]); g.stroke(); g.setLineDash([]);
  }
  if (city.investment && objs[city.investment.cell]) {
    const o = objs[city.investment.cell];
    const a = project([[o.c[0], o.top + 0.05, o.c[2]], [o.c[0], o.top + 0.05, o.c[2] + 0.001], [o.c[0] + 0.001, o.top + 0.05, o.c[2]]]);
    const b = project([[o.c[0], o.top + 0.32, o.c[2]], [o.c[0], o.top + 0.32, o.c[2] + 0.001], [o.c[0] + 0.001, o.top + 0.32, o.c[2]]]);
    if (a && b) {
      g.strokeStyle = C.green; g.lineWidth = 2; g.beginPath(); g.moveTo(a[0][0], a[0][1]); g.lineTo(b[0][0], b[0][1]); g.stroke();
      g.fillStyle = C.green; g.beginPath(); g.arc(b[0][0], b[0][1], 7, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#06291b"; g.font = "bold 9px system-ui"; g.textAlign = "center"; g.fillText("€", b[0][0], b[0][1] + 3);
    }
  }
  city3d.objs = objs;
}

/** Fenster, Glasfassaden, Paneele und Schilder auf eine Wand malen */
function drawDeco(g, f, project, L, night) {
  const d = f.deco, [bl, br, tr, tl] = f.p;
  const pt = (u, v) => lerp3(lerp3(bl, br, u), lerp3(tl, tr, u), v);
  const big = project([pt(0, 0), pt(1, 0), pt(1, 1)]);
  if (!big) return;
  const size = Math.hypot(big[1][0] - big[0][0], big[1][1] - big[0][1]) + Math.hypot(big[2][0] - big[1][0], big[2][1] - big[1][1]);
  if (size < 10) return;
  const quad = (u0, v0, u1, v1, color) => {
    const s = project([pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)]);
    if (!s) return;
    g.beginPath(); g.moveTo(s[0][0], s[0][1]); for (let k = 1; k < 4; k++) g.lineTo(s[k][0], s[k][1]); g.closePath();
    g.fillStyle = color; g.fill();
  };
  const warm = ["rgba(255,214,140,1)", "rgba(255,196,120,1)", "rgba(214,228,255,1)"];
  const glass = night ? "rgba(24,32,48,1)" : rgbStr(mixRgb([46, 62, 86], [168, 192, 220], 0.25 + 0.5 * Math.max(0, dot3(f.n, SUN))), 1);
  if (d.t === "win") {
    for (let fl = 0; fl < d.fl; fl++) {
      const v0 = fl / d.fl, step = 1 / d.fl;
      if (d.slabs) quad(-0.02, v0, 1.02, v0 + step * 0.1, rgbStr([236, 234, 228], L));
      if (fl === 0 && d.shop) { quad(0.05, v0 + step * 0.08, 0.95, v0 + step * 0.78, night ? "rgba(255,226,170,0.95)" : rgbStr([120, 150, 180], L)); continue; }
      for (let c = 0; c < d.cols; c++) {
        const u0 = (c + 0.24) / d.cols, u1 = (c + 0.76) / d.cols;
        if (fl === 0 && d.door && c === Math.floor(d.cols / 2)) { quad(u0, v0, u1, v0 + step * 0.74, rgbStr([96, 62, 44], L)); continue; }
        const lit = night && rnd01(d.seed + fl * 31, c) < 0.45;
        quad(u0, v0 + step * 0.3, u1, v0 + step * 0.82, lit ? warm[Math.floor(rnd01(d.seed, fl + c) * 3)] : glass);
      }
    }
  } else if (d.t === "curtain") {
    if (night) {
      for (let fl = 0; fl < d.fl; fl++) for (let c = 0; c < d.cols; c++) {
        if (rnd01(d.seed + fl * 7, c) < 0.38) quad(c / d.cols, fl / d.fl, (c + 1) / d.cols, (fl + 1) / d.fl, "rgba(255,222,160,0.85)");
      }
    } else {
      quad(0, 0.55, 1, 1, "rgba(255,255,255,0.07)");
    }
    g.beginPath();
    for (let k = 1; k < d.fl; k++) { const s = project([pt(0, k / d.fl), pt(1, k / d.fl), pt(1, k / d.fl)]); if (s) { g.moveTo(s[0][0], s[0][1]); g.lineTo(s[1][0], s[1][1]); } }
    for (let c = 1; c < d.cols; c++) { const s = project([pt(c / d.cols, 0), pt(c / d.cols, 1), pt(c / d.cols, 1)]); if (s) { g.moveTo(s[0][0], s[0][1]); g.lineTo(s[1][0], s[1][1]); } }
    g.strokeStyle = night ? "rgba(8,12,20,0.8)" : "rgba(26,36,52,0.5)";
    g.lineWidth = 0.8;
    g.stroke();
  } else if (d.t === "panels") {
    g.beginPath();
    for (let c = 1; c < 18; c++) { const s = project([pt(c / 18, 0), pt(c / 18, 1), pt(c / 18, 1)]); if (s) { g.moveTo(s[0][0], s[0][1]); g.lineTo(s[1][0], s[1][1]); } }
    g.strokeStyle = "rgba(40,46,54,0.35)"; g.lineWidth = 0.7; g.stroke();
    quad(0.05, 0.78, 0.95, 0.9, night ? "rgba(255,220,150,0.7)" : rgbStr([150, 186, 212], L));
    if (d.gate) quad(0.36, 0, 0.64, 0.62, rgbStr([84, 90, 98], L));
  } else if (d.t === "u") {
    const s = project([pt(0.3, 0.78), pt(0.3, 0.4), pt(0.38, 0.26), pt(0.5, 0.22), pt(0.62, 0.26), pt(0.7, 0.4), pt(0.7, 0.78)]);
    if (!s) return;
    g.beginPath(); g.moveTo(s[0][0], s[0][1]); for (let k = 1; k < s.length; k++) g.lineTo(s[k][0], s[k][1]);
    g.strokeStyle = "#ffffff"; g.lineWidth = Math.max(1.2, size * 0.06); g.lineCap = "round"; g.stroke(); g.lineCap = "butt";
  }
}

// ---- Bedienung: ziehen = drehen, Mausrad/zwei Finger = zoomen, tippen = auswählen ----
function requestCityDraw() {
  if (city3d.raf) return;
  city3d.raf = requestAnimationFrame(() => { city3d.raf = 0; drawCity(); });
}
function cityZoom(k) {
  const c = view.city.cam;
  c.dist = Math.max(7, Math.min(22, c.dist * k));
  requestCityDraw();
}
function cityTurn(delta) {
  const c = view.city.cam;
  city3d.anim = { to: (city3d.anim ? city3d.anim.to : c.yaw) + delta };
  cityLoop();
}
function cityLoop() {
  if (city3d.loop) return;
  const step = () => {
    city3d.loop = 0;
    if (!$("city-canvas")) { city3d.anim = null; return; }
    const c = view.city.cam;
    let again = false;
    if (city3d.anim) {
      c.yaw += (city3d.anim.to - c.yaw) * 0.16;
      if (Math.abs(city3d.anim.to - c.yaw) < 0.002) { c.yaw = city3d.anim.to; city3d.anim = null; } else again = true;
    }
    if (view.city.spin) { c.yaw += 0.0035; again = true; }
    drawCity();
    if (again) city3d.loop = requestAnimationFrame(step);
  };
  city3d.loop = requestAnimationFrame(step);
}
function wireCityCanvas(cv) {
  if (cv.dataset.wired) return;
  cv.dataset.wired = "1";
  const c = view.city.cam;
  const pts = new Map();
  let moved = 0, pinch = 0;
  cv.addEventListener("pointerdown", (e) => {
    cv.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) moved = 0;
    city3d.anim = null;
  });
  cv.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) return;
    const [px, py] = pts.get(e.pointerId);
    const dx = e.clientX - px, dy = e.clientY - py;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) cityZoom(pinch / dist);
      pinch = dist;
      moved = 99;
      return;
    }
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 4) {
      c.yaw -= dx * 0.008;
      c.pitch = Math.max(0.14, Math.min(1.45, c.pitch + dy * 0.006));
      cv.classList.add("dragging");
      requestCityDraw();
    }
  });
  const end = (e, pick) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = 0;
    cv.classList.remove("dragging");
    if (pick && moved <= 4 && pts.size === 0) pickCity(cv, e);
  };
  cv.addEventListener("pointerup", (e) => end(e, true));
  cv.addEventListener("pointercancel", (e) => end(e, false));
  cv.addEventListener("wheel", (e) => { e.preventDefault(); cityZoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  cv.addEventListener("keydown", (e) => {
    const k = { ArrowLeft: () => cityTurn(Math.PI / 8), ArrowRight: () => cityTurn(-Math.PI / 8),
      ArrowUp: () => { c.pitch = Math.min(1.45, c.pitch + 0.08); requestCityDraw(); }, ArrowDown: () => { c.pitch = Math.max(0.14, c.pitch - 0.08); requestCityDraw(); },
      "+": () => cityZoom(0.9), "-": () => cityZoom(1.1) }[e.key];
    if (k) { e.preventDefault(); k(); }
  });
}
function pickCity(cv, e) {
  const r = cv.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  const cam = cityCam();
  const near = city3d.objs.slice().sort((a, b) => dot3(sub3(a.c, cam.eye), cam.fwd) - dot3(sub3(b.c, cam.eye), cam.fwd));
  for (const o of near) if ((o.hit || []).some((s) => pointInPolygon(x, y, s))) { cityClick(o.i); return; }
  for (const o of near) if (o.lotScreen && pointInPolygon(x, y, o.lotScreen)) { cityClick(o.i); return; }
}

PAGES.city = () => {
  const v = view.city;
  const s = city.stats();
  const tools = Object.entries(BUILDINGS).map(([name, info]) =>
    `<button class="tool ${v.tool === name ? "on" : ""}" title="${esc(info.info)}" data-click="${on(() => { v.tool = name; render(); })}">
      <i style="background:${info.color}"></i><span>${name === "Leer" ? "Abreißen" : name}</span><small>${info.cost} Mio.</small></button>`).join("");

  let selected = "";
  if (v.sel !== null) {
    const i = v.sel, c = city.cells[i];
    const rentable = BUILDINGS[c.b].rentable;
    selected = card(c.b === "Leer" ? "Freies Grundstück" : c.b, `
      ${row("Preis pro m²", `<b>${fmtEur(c.price)}</b>`)}
      ${row("Lage", `<b>${fmtPct(city.locationScore(i), 1, true)}</b>`)}
      ${rentable ? row("Miete pro m²", `<b>${fmtEur(city.rent(i), 2)}</b>`) + row("80 m²", `<b>${fmtEur(c.price * 80)}</b>`) : ""}
      ${rentable && !city.investment ? btn("80 m² kaufen", () => {
        city.investment = { cell: i, buy: city.cells[i].price * 80, sqm: 80, year: city.year, rent: 0 };
        console.log(`Immobilie gekauft: Feld ${i + 1} für ${fmtEur(city.investment.buy)}`);
        render();
      }, { small: true }) : ""}`, { iconName: "city" });
  }

  const inv = city.investment;
  const invCard = inv ? card("Dein Investment", (() => {
    const value = city.cells[inv.cell].price * inv.sqm;
    const ret = (value - inv.buy + inv.rent * 0.75) / inv.buy;
    return row("Kaufpreis", `<b>${fmtEur(inv.buy)}</b>`) + row("Wert", `<b>${fmtEur(value)}</b>`) + row("Miete", `<b>${fmtEur(inv.rent)}</b>`) +
      row("Rendite", `<b>${change(ret)}</b>`) + btn("Verkaufen", () => { city.investment = null; render(); }, { secondary: true, small: true });
  })(), { iconName: "portfolio" }) : "";

  afterRender.push(drawCity);
  if (v.spin) afterRender.push(cityLoop);

  const chip = (label, on_, fn) => `<button class="chip-btn ${on_ ? "on" : ""}" data-click="${on(fn)}">${label}</button>`;
  return screen("Immobilien-Labor", "", "SIMULATION", `
    <div class="grid2 wide-left top">
      <section class="card city-card">
        <div class="city-bar">
          <b>Jahr ${city.year}</b><span class="spacer"></span>
          ${chip("⟲", false, () => cityTurn(Math.PI / 4))}${chip("⟳", false, () => cityTurn(-Math.PI / 4))}
          ${chip("⌂", false, () => { Object.assign(v.cam, { yaw: 0.78, pitch: 0.55, dist: 11 }); city3d.anim = null; requestCityDraw(); })}
          ${chip("Drehen", v.spin, () => { v.spin = !v.spin; render(); })}
          ${chip("Nacht", v.night, () => { v.night = !v.night; render(); })}
          ${chip("Preise", v.heat, () => { v.heat = !v.heat; render(); })}
        </div>
        <canvas id="city-canvas" class="city-canvas" tabindex="0" title="Ziehen: drehen · Mausrad: zoomen · Tippen: auswählen"></canvas>
      </section>
      <div>
        ${card(`Bauen · ${fmtNum(city.budget, 1)} Mio. €`, `<div class="tools">${tools}</div>`, { iconName: "settings" })}
        ${card("Zeit & Zinsen", `
          <div class="btn-row" style="margin-top:0">${btn("+1 Jahr", () => { city.advance(1); render(); }, { small: true })}${btn("+5 Jahre", () => { city.advance(5); render(); }, { secondary: true, small: true })}</div>
          ${slider("Bauzins", city.rate * 100, 1, 7, 0.25, (x) => { city.rate = x / 100; }, (x) => fmtNum(x, 2) + " %")}`, { iconName: "simulator" })}
      </div>
    </div>
    ${selected || invCard ? `<div class="grid2">${selected}${invCard}</div>` : ""}
    <div class="tiles four">
      ${tile("Ø Preis / m²", fmtEur(s.price))}${tile("Ø Miete / m²", fmtEur(s.rent, 2))}
      ${tile("Mietrendite", fmtPct(s.price ? s.rent * 12 / s.price : 0))}${tile("Einwohner", fmtNum(s.pop, 0))}
      ${tile("Arbeitsplätze", fmtNum(s.jobs, 0))}${tile("Leerstand", fmtPct(s.vacancy))}
      ${tile("Lebensqualität", `${Math.round(s.quality)} / 100`)}${tile("CO₂-Index", fmtNum(s.co2, 0))}
    </div>
    ${city.history.length > 1 ? card("Preis pro m²", lineChart({ series: [{ name: "Ø Preis / m²", values: city.history.map((x) => x.price), color: C.purple, area: true }], labels: city.history.map((x, i) => [i, "J" + x.year]).filter((_, i, arr) => arr.length < 14 || i % Math.ceil(arr.length / 12) === 0), h: 200, W: 1000, fmtY: (x) => fmtNum(x, 0), tipX: (i) => "Jahr " + city.history[i].year, fmtTip: (x) => fmtEur(x) }), { iconName: "simulator" }) : ""}`);
};

function cityClick(i) {
  const v = view.city;
  v.sel = i;
  if (city.cells[i].b !== v.tool) {
    const res = city.place(v.tool, i);
    if (res === "budget") toast("Nicht genug Budget.", "warn");
    else if (res === "ok") console.log(`Gebaut: ${v.tool} auf Feld ${i + 1}`);
  }
  render();
}

function pointInPolygon(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// ---------------------------------------------------------------------
// Strategie-Labor
// ---------------------------------------------------------------------
const UNDERLYINGS = { "Gold": ["gold", 10], "Öl (Brent)": ["oil", 100], "Weizen": ["wheat", 50], "Kupfer": ["copper", 5] };

PAGES.strategy = () => {
  const d = view.der;
  if (!view.hedge) view.hedge = { spot: 218, rounds: [], rng: makeRng(Date.now() % 1e9), ratio: 50 };
  if (!view.gt) view.gt = { game: 0, opp: "Wie du mir, so ich dir", mine: [], theirs: [], rng: makeRng(99) };
  const hg = view.hedge, gt = view.gt;
  const game = GAMES[gt.game];

  // Hedging
  const play = () => {
    if (hg.rounds.length >= 6) return;
    const hr = hg.ratio / 100;
    const later = hg.spot * Math.exp(0.28 * Math.sqrt(0.5) * hg.rng.gauss());
    const fut = hg.spot * 1.02;
    hg.rounds.push([hr * 100 * fut + (1 - hr) * 100 * later, 100 * later]);
    hg.spot = later;
    render();
  };
  let hedgeResult = "";
  if (hg.rounds.length) {
    const vals = [], labels = [];
    hg.rounds.forEach(([a, b], k) => { vals.push(a, b); labels.push(`R${k + 1} du`, `R${k + 1} ohne`); });
    const sd = (xs) => { if (xs.length < 2) return 0; const m = xs.reduce((s, x) => s + x, 0) / xs.length; return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1)); };
    const sh = sd(hg.rounds.map((r) => r[0])), su = sd(hg.rounds.map((r) => r[1]));
    hedgeResult = bars(vals, labels, { colors: [C.blue, C.gray], h: 200 }) +
      `<p><b>Schwankung deiner Kosten: ${fmtEur(sh)}</b> · ohne Absicherung: ${fmtEur(su)}</p>` +
      (hg.rounds.length >= 6 ? `<p class="lav">${sh < su * 0.6 ? "Sehr gut: Deine Kosten waren deutlich planbarer." : sh < su ? "Etwas stabiler – mehr Absicherung hätte das Risiko weiter gesenkt." : "Du hast kaum abgesichert – das ist Spekulation."}</p>` : "");
  }

  // Spieltheorie
  const eq = nash(game);
  const isEq = (r, c) => eq.some(([a, b]) => a === r && b === c);
  let matrix = `<div class="matrix"><div></div>${[0, 1].map((c) => `<div class="m-head">${game.col}<br><b>${game.actions[c]}</b></div>`).join("")}`;
  for (let r = 0; r < 2; r++) {
    matrix += `<div class="m-head">${game.row}<br><b>${game.actions[r]}</b></div>`;
    for (let c = 0; c < 2; c++) {
      const [a, b] = game.pay[r][c];
      matrix += `<div class="m-cell ${isEq(r, c) ? "nash" : ""}"><b>${a} | ${b}</b>${isEq(r, c) ? "<small>Nash</small>" : ""}</div>`;
    }
  }
  matrix += "</div>";
  const move = (m) => {
    if (gt.mine.length >= 10) return;
    const reply = strategyMove(gt.opp, gt.theirs, gt.mine, gt.rng);
    gt.mine.push(m);
    gt.theirs.push(reply);
    render();
  };
  let gtResult = "";
  if (gt.mine.length) {
    const me = gt.mine.reduce((s, a, k) => s + game.pay[a][gt.theirs[k]][0], 0);
    const them = gt.mine.reduce((s, a, k) => s + game.pay[a][gt.theirs[k]][1], 0);
    const hist = gt.mine.map((a, k) => `<span class="chip ${a === 0 ? "coop" : ""}">${a === 0 ? "●" : "○"}</span><span class="chip ${gt.theirs[k] === 0 ? "coop" : ""}">${gt.theirs[k] === 0 ? "●" : "○"}</span>`).join(`<span class="sep"></span>`);
    gtResult = `<div class="caption">Verlauf (du / Gegner, ● = ${game.actions[0]})</div><div class="history">${hist}</div>
      <p><b>Dein Ergebnis: ${me}</b> · Gegner: ${them} (${gt.mine.length}/10 Runden)</p>
      ${gt.mine.length >= 10 ? `<p class="lav">Gegner-Strategie war: <b>${gt.opp}</b> – ${STRATEGIES[gt.opp]}</p>` : ""}`;
  }

  afterRender.push(updateDerivative, updateTournament);

  return screen("Strategie-Labor", "Futures, Optionen und Spieltheorie – am Beispiel von Rohstoffen.", "SIMULATION", `
    ${card("Derivate-Rechner", `
      <div class="form-grid">
        <label class="field"><span>Basiswert</span><select class="input" data-change="${on((el) => { d.u = el.value; updateDerivative(); })}">${Object.keys(UNDERLYINGS).map((k) => `<option ${k === d.u ? "selected" : ""}>${k}</option>`).join("")}</select></label>
        <label class="field"><span>Instrument</span><select class="input" data-change="${on((el) => { d.k = el.value; updateDerivative(); })}">${DERIVATIVE_KINDS.map((k) => `<option ${k === d.k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
        ${slider("Basispreis (% vom Kurs)", d.strike, 70, 130, 1, (x) => { d.strike = x; updateDerivative(); }, (x) => x + " %")}
        ${slider("Laufzeit", d.m, 1, 24, 1, (x) => { d.m = x; updateDerivative(); }, (x) => x + " Monate")}
      </div>
      <div id="der-chart"></div><p class="lav" id="der-info"></p>
      ${hint("Die Grafik zeigt Gewinn/Verlust bei Fälligkeit je nach Rohstoffpreis (x-Achse). Gekaufte Optionen verlieren maximal die Prämie, verkaufte können unbegrenzt verlieren. Die faire Prämie berechnen wir mit der Black-Scholes-Formel.")}`, { iconName: "strategy" })}
    ${card("Hedging-Spiel: Du bist eine Bäckerei und brauchst in 6 Monaten 100 t Weizen", `
      <p>Weizen heute <b>${fmtEur(hg.spot, 2)}/t</b> · 6-Monats-Future <b>${fmtEur(hg.spot * 1.02, 2)}/t</b> · Runde ${Math.min(hg.rounds.length + 1, 6)} von 6</p>
      ${slider("Absicherungsquote", hg.ratio, 0, 100, 10, (x) => { hg.ratio = x; }, (x) => x + " %")}
      <div class="btn-row">${btn("Runde spielen", play, { disabled: hg.rounds.length >= 6 })}${btn("Neues Spiel", () => { view.hedge = null; render(); }, { secondary: true })}</div>
      ${hedgeResult}`, { iconName: "goals" })}
    ${card("Spieltheorie: Spiel 10 Runden gegen den Computer", `
      ${segmented(GAMES.map((x) => x.title), game.title, (_, i) => { Object.assign(gt, { game: i, mine: [], theirs: [] }); render(); })}
      ${matrix}
      <div class="caption">Zahlen: dein Gewinn | Gewinn des Gegners (in ${game.unit}). Nash = kein Spieler verbessert sich, wenn er allein wechselt.</div>
      <p class="lav">${game.lesson}</p>
      <label class="field"><span>Gegner-Strategie (im Spiel geheim – erkennst du sie?)</span>
        <select class="input" data-change="${on((el) => { Object.assign(gt, { opp: el.value, mine: [], theirs: [] }); render(); })}">${Object.keys(STRATEGIES).map((k) => `<option ${k === gt.opp ? "selected" : ""}>${k}</option>`).join("")}</select></label>
      <div class="btn-row">${btn(game.actions[0], () => move(0), { disabled: gt.mine.length >= 10 })}${btn(game.actions[1], () => move(1), { secondary: true, disabled: gt.mine.length >= 10 })}${btn("Nochmal", () => { gt.mine = []; gt.theirs = []; render(); }, { secondary: true })}</div>
      ${gtResult}`, { iconName: "strategy" })}
    ${card("Turnier: Jeder gegen jeden (wie bei Robert Axelrod, 1980)", `
      ${slider("Runden pro Begegnung", view.tourRounds, 1, 50, 1, (x) => { view.tourRounds = x; updateTournament(); })}
      <div id="tour-chart"></div>
      ${hint("Bei nur einer Runde gewinnt Eigennutz. Je mehr Runden, desto besser schneiden freundliche, aber nicht ausnutzbare Strategien wie „Wie du mir, so ich dir“ ab.", "Was lernt man daraus?")}`, { iconName: "simulator" })}`);
};

function updateDerivative() {
  const el = $("der-chart");
  if (!el) return;
  const d = view.der;
  const [id, size] = UNDERLYINGS[d.u];
  const a = st.assets[id];
  const spot = a.price;
  const isOption = !d.k.includes("Future");
  const strike = isOption ? spot * d.strike / 100 : spot;
  const premium = isOption ? blackScholes(d.k.includes("Call"), spot, strike, d.m / 12, 0.03, a.vol) : 0;
  const prices = [];
  for (let i = 0; i <= 50; i++) prices.push(spot * (0.5 + i / 50));
  const profits = prices.map((p) => derivativeProfit(d.k, p, strike, premium, size));
  el.innerHTML = lineChart({
    series: [{ values: profits, color: C.lavender, width: 3 }],
    labels: [0, 10, 20, 30, 40, 50].map((i) => [i, fmtNum(prices[i], 0)]), h: 240, zero: true, fmtY: (v) => fmtCompact(v) + " €",
  });
  const be = d.k.includes("Call") ? strike + premium : d.k.includes("Put") ? strike - premium : strike;
  const warn = d.k.includes("verkaufen") ? " ⚠ Verkaufte Optionen/Futures können sehr hohe Verluste erzeugen." : "";
  $("der-info").textContent = `Kurs heute ${fmtNum(spot)} € · Basispreis ${fmtNum(strike)} € · faire Prämie (Black-Scholes) ${fmtNum(premium)} € je Einheit · Kontrakt ${size} Einheiten · Break-even ${fmtNum(be)} € · Kontraktwert ${fmtEur(spot * size)}.${warn}`;
}

function updateTournament() {
  const el = $("tour-chart");
  if (!el) return;
  const res = tournament(GAMES[view.gt.game], Math.round(view.tourRounds));
  el.innerHTML = bars(res.map((x) => x[1]), res.map((x) => x[0].length > 16 ? x[0].split(" ")[0] + "…" : x[0]),
    { colors: [C.blue, C.purple, C.sky, C.lavender, C.gray], fmt: (v) => fmtNum(v, 0), h: 210 });
}

// ---------------------------------------------------------------------
// KI-Assistent (regelbasiert, offline)
// ---------------------------------------------------------------------
function assistantAnswer(q) {
  q = q.toLowerCase();
  const has = (...w) => w.some((x) => q.includes(x));
  if (has("zins")) return "Sinkende Zinsen machen Kredite günstiger – das stützt oft Immobilien und Anleihen. Probier den Bauzins im Immobilien-Labor aus.";
  if (has("immobil", "miete", "wohnung")) {
    const share = (st.allocation().find(([n]) => n === "Immobilien") || [0, 0, 0])[2];
    return `Immobilien machen ${fmtPct(share, 0)} deines Depots aus. Chancen: Miete, Inflationsschutz. Risiken: Zinsen, Leerstand.`;
  }
  if (has("krypto", "bitcoin", "ethereum")) return "Krypto schwankt extrem – Rückgänge über 70 % gab es mehrfach. Mach zuerst den Kurs „Code verstehen“.";
  if (has("nachhalt", "esg", "grün", "klima")) return `Dein Depot passt zu ${fmtPct(st.valueScore("Nachhaltigkeit"), 0)} zu Nachhaltigkeit. Windparks 90 %, Green Bonds 85 %, Bitcoin 28 %.`;
  if (has("rohstoff", "gold", "öl", "future", "option")) return "Rohstoffe zahlen keine Zinsen. Mit Futures sichert man Preise ab, mit Optionen begrenzt man das Risiko – siehe Strategie-Labor.";
  if (has("risiko", "verlust", "crash")) return `Dein Profil: ${st.profile.risk}/7. Teste im Simulator den Crash-Test – macht dich das Ergebnis nervös, ist es zu riskant.`;
  if (has("ziel", "spar")) return "Unter „Ziele & Strategie“ siehst du, ob du auf Kurs bist und welche Sparrate nötig wäre.";
  if (has("depot", "portfolio", "markt")) {
    const top = st.allocation()[0];
    return `Dein Depot ist ${fmtEur(st.total())} wert. Größte Position: ${top[0]} (${fmtPct(top[2], 0)}).`;
  }
  return "Das kann ich noch nicht genau beantworten. Frag nach Zinsen, Immobilien, Krypto, Nachhaltigkeit, Rohstoffen, Risiko oder Zielen.";
}

PAGES.assistant = () => {
  if (!view.chat.length) {
    view.chat.push(["bot", `Hallo${st.profile.name ? " " + st.profile.name : ""}! Frag mich z. B. nach Zinsen, Immobilien, Krypto, Nachhaltigkeit, Rohstoffen, Risiko oder deinen Zielen.`]);
  }
  const send = (text) => {
    const q = (text ?? $("chat-in").value).trim();
    if (!q) return;
    view.chat.push(["me", q], ["bot", assistantAnswer(q)]);
    render();
    const log = $("chat-log");
    if (log) log.scrollTop = log.scrollHeight;
    const input = $("chat-in");
    if (input) input.focus();
  };
  afterRender.push(() => { const log = $("chat-log"); if (log) log.scrollTop = log.scrollHeight; });
  const suggestions = ["Was bedeutet die Marktentwicklung für mein Portfolio?", "Chancen und Risiken bei Immobilien?",
    "Kannst du mir eine Zinssenkung erklären?", "Wie nachhaltig ist mein Depot?"];
  return screen("KI-Assistent", "Ich erkläre – ich berate nicht. (Regelbasiert, offline)", null, card(null, `
    <div class="chat" id="chat-log">${view.chat.map(([who, t]) => `<div class="bubble ${who}">${esc(t)}</div>`).join("")}</div>
    <div class="chips">${suggestions.map((s) => `<button class="chip-btn" data-click="${on(() => send(s))}">${s}</button>`).join("")}</div>
    <div class="input-row"><input class="input" id="chat-in" placeholder="Frag etwas …" data-enter="${on(() => send())}">${btn("Senden", () => send())}</div>`));
};

// ---------------------------------------------------------------------
// Nachrichten (echte Meldungen aus kostenlosen Quellen)
// ---------------------------------------------------------------------
function demoNews() {
  return NEWS.map(([title, hours, , meaning]) => ({
    title, summary: meaning, link: "", source: "Demo", region: "DE", lang: "de",
    date: new Date(Date.now() - hours * 3600000).toISOString(),
  }));
}
function currentNews() { return newsState.items.length ? newsState.items : demoNews(); }

async function loadNewsData(force = false) {
  if (!Speicher.nachrichten) {   // im normalen Browser: kein Hauptprozess → Demo
    newsState.live = false;
    newsState.error = "Nur in der Electron-App verfügbar – hier werden Demo-Nachrichten gezeigt.";
    return;
  }
  if (newsState.loading) return;
  newsState.loading = true;
  if (view.section === "news") render();
  try {
    const res = await Speicher.nachrichten({ force, finnhubKey: st.data.newsKey || "" });
    newsState.sources = res.sources || [];
    newsState.fetchedAt = res.fetchedAt;
    if (res.items && res.items.length) {
      newsState.items = res.items;
      newsState.live = true;
      newsState.error = "";
    } else {
      newsState.live = false;
      newsState.error = "Keine Quelle erreichbar (offline?). Es werden Demo-Nachrichten gezeigt.";
    }
  } catch (err) {
    newsState.error = "Nachrichten konnten nicht geladen werden: " + err.message;
  } finally {
    newsState.loading = false;
  }
  const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if (!typing && !view.stack.length && ["news", "dashboard"].includes(view.section)) render();
}

function timeAgo(iso) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 60) return `vor ${min} Min.`;
  if (min < 48 * 60) return `vor ${Math.round(min / 60)} Std.`;
  return `vor ${Math.round(min / 1440)} Tagen`;
}

function newsItemHtml(it, { compact = false } = {}) {
  const an = analyzeNews(it, st);
  const col = { "+": C.green, "-": C.red, "=": C.lavender }[an.sentiment];
  const flag = it.region === "DE" ? "🇩🇪" : "🌍";
  const title = it.link ? `<a href="${esc(it.link)}" target="_blank" rel="noopener noreferrer">${esc(it.title)}</a>` : esc(it.title);
  const affected = an.affected.length
    ? `<div class="affects">Betrifft <b>${fmtPct(an.exposure, 0)}</b> deines Depots: ${an.affected.slice(0, 4).map((x) => `<span class="pill">${esc(x.name)}</span>`).join("")}</div>` : "";
  if (compact) {
    return `<div class="news"><i style="background:${col}"></i><div><b>${title}</b> <span class="caption">· ${esc(it.source)} · ${timeAgo(it.date)}</span>
      ${an.affected.length ? `<div class="caption">Betrifft ${fmtPct(an.exposure, 0)} deines Depots</div>` : ""}</div></div>`;
  }
  return `<article class="news-card">
    <div class="news-meta"><i style="background:${col}"></i>${flag} <b>${esc(it.source)}</b> · ${timeAgo(it.date)}${it.lang === "en" ? ` <span class="pill en">EN</span>` : ""}
      <span class="spacer"></span>${an.topics.slice(0, 3).map((t) => `<button class="pill topic" data-click="${on(() => { view.news.topic = t.key; render(); })}">${t.label}</button>`).join("")}</div>
    <h3 class="news-title">${title}</h3>
    ${it.summary ? `<p class="news-sum">${esc(it.summary)}</p>` : ""}
    <p class="news-mean"><span class="lav">Was bedeutet das für mich?</span> ${esc(an.meaning)}</p>
    ${affected}
  </article>`;
}

function filteredNews() {
  const f = view.news;
  const q = f.q.trim().toLowerCase();
  return currentNews().filter((it) => {
    if (f.region === "Deutschland" && it.region !== "DE") return false;
    if (f.region === "Weltweit" && it.region !== "WELT") return false;
    const an = (f.region === "Mein Depot" || f.topic) ? analyzeNews(it, st) : null;
    if (f.region === "Mein Depot" && !an.affected.some((x) => x.id !== "cash")) return false;
    if (f.topic && !an.topics.some((t) => t.key === f.topic)) return false;
    if (q && !(it.title + " " + (it.summary || "") + " " + it.source).toLowerCase().includes(q)) return false;
    return true;
  });
}
function newsListHtml() {
  const list = filteredNews();
  const shown = list.slice(0, view.news.limit);
  return (shown.map((it) => newsItemHtml(it)).join("") || `<p class="muted">Keine Meldungen für diese Auswahl.</p>`) +
    (list.length > shown.length ? `<div class="btn-row center">${btn(`Weitere ${Math.min(30, list.length - shown.length)} laden`, () => { view.news.limit += 30; render(); }, { secondary: true })}</div>` : "");
}

PAGES.news = () => {
  const items = currentNews();
  const analyzed = items.map((it) => ({ it, an: analyzeNews(it, st) }));
  const cnt = { "+": 0, "-": 0, "=": 0 };
  analyzed.forEach(({ an }) => cnt[an.sentiment]++);
  const tot = Math.max(items.length, 1);
  const mood = (cnt["+"] - cnt["-"]) / tot;
  const moodText = mood > 0.12 ? "eher positiv" : mood < -0.12 ? "eher negativ" : "gemischt";

  const topicCount = NEWS_TOPICS.map((t) => [t, analyzed.filter(({ an }) => an.topics.includes(t)).length]).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]);
  const maxT = Math.max(1, ...topicCount.map(([, c]) => c));
  const topicsHtml = topicCount.map(([t, c]) => `<button class="topic-row ${view.news.topic === t.key ? "on" : ""}" data-click="${on(() => { view.news.topic = view.news.topic === t.key ? "" : t.key; render(); })}">
    <span>${t.label}</span><div class="tbar"><div style="width:${(c / maxT * 100).toFixed(0)}%"></div></div><b>${c}</b></button>`).join("") || `<p class="muted">Keine Themen erkannt.</p>`;

  const mine = st.positions().map((x) => [x, analyzed.filter(({ an }) => an.affected.some((y) => y.id === x.id)).length])
    .filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]).slice(0, 7)
    .map(([x, c]) => row(`<i class="dot" style="background:${CLASS_COLORS[x.a.cls]}"></i> ${x.a.name}`, `<b>${c}</b> Meldungen`)).join("") || `<p class="muted">Keine Meldungen zu deinen Positionen.</p>`;

  const src = newsState.sources.length
    ? newsState.sources.map((s) => row(`${s.region === "DE" ? "🇩🇪" : "🌍"} ${esc(s.name)}`, s.ok ? `<span class="pos">✓ ${s.count}</span>` : `<span class="neg" title="${esc(s.error)}">✗ nicht erreichbar</span>`)).join("")
    : `<p class="muted">${Speicher.nachrichten ? "Noch nicht geladen." : "Im Browser nicht verfügbar."}</p>`;

  const status = newsState.loading ? "Lädt …" : newsState.live
    ? `<span class="live-pill">LIVE</span> ${items.length} Meldungen · aktualisiert ${new Date(newsState.fetchedAt).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr`
    : `<span class="badge-demo">DEMO</span> ${esc(newsState.error || "Demo-Nachrichten")}`;
  const topicName = view.news.topic ? (NEWS_TOPICS.find((t) => t.key === view.news.topic) || {}).label : "";

  return screen("Nachrichten", "Kapitalmarkt Deutschland und weltweit – mit Erklärung, was es für dein Depot bedeutet.", newsState.live ? "LIVE" : "DEMODATEN", `
    <div class="grid-main">
      <div>
        <div class="toolbar card">
          ${segmented(["Alle", "Deutschland", "Weltweit", "Mein Depot"], view.news.region, (r) => { view.news.region = r; view.news.limit = 30; render(); })}
          <input class="input search" id="news-q" placeholder="Suchen: z. B. DAX, Gold, EZB …" value="${esc(view.news.q)}" data-input="${on((el) => { view.news.q = el.value; $("news-list").innerHTML = newsListHtml(); })}">
          ${btn(`${icon("refresh")} Aktualisieren`, () => loadNewsData(true), { secondary: true, small: true, disabled: newsState.loading })}
          <div class="news-status">${status}${topicName ? ` · Thema: <b>${esc(topicName)}</b> ${btn("✕", () => { view.news.topic = ""; render(); }, { secondary: true, small: true, cls: "round" })}` : ""}</div>
        </div>
        <div id="news-list">${newsListHtml()}</div>
      </div>
      <div class="rail">
        ${card("Stimmung in den Schlagzeilen", `<div class="mood"><div class="mood-bar"><div class="g" style="width:${(cnt["+"] / tot * 100).toFixed(0)}%"></div><div class="n" style="width:${(cnt["="] / tot * 100).toFixed(0)}%"></div><div class="r" style="width:${(cnt["-"] / tot * 100).toFixed(0)}%"></div></div>
          <div class="row caption"><span class="pos">▲ ${cnt["+"]} positiv</span><span>● ${cnt["="]} neutral</span><span class="neg">▼ ${cnt["-"]} negativ</span></div>
          <p>Gesamtbild: <b>${moodText}</b></p></div>
          ${hint("Wir zählen typische Wörter wie „steigt“, „Rekord“ oder „Krise“, „fällt“. Das ist eine grobe Stimmungsanzeige, keine Prognose – Schlagzeilen übertreiben gern.", "Wie wird das berechnet?")}`, { iconName: "simulator" })}
        ${card("Themen-Radar", topicsHtml + `<div class="caption">Tippen filtert die Liste.</div>`, { iconName: "news" })}
        ${card("Dein Depot in den Nachrichten", mine, { iconName: "portfolio" })}
        ${card("Clever mit Nachrichten umgehen", `<div class="check">⏳ <b>24-Stunden-Regel:</b> Nie direkt nach einer Schlagzeile handeln.</div>
          <div class="check">🧭 Frag dich: Ändert das meinen Plan für die nächsten 10 Jahre?</div>
          <div class="check">📉 Schlechte Nachrichten verkaufen sich besser – Medien betonen Risiken.</div>
          ${btn("Mein Anlegerprofil prüfen", () => navigate("profile"), { secondary: true, small: true })}`, { iconName: "profile" })}
        ${card("Quellen", src + `<div class="caption">Kostenlos und ohne Anmeldung. Mehr Weltnachrichten: kostenlosen Finnhub-Schlüssel in den Einstellungen eintragen.</div>`, { iconName: "info" })}
      </div>
    </div>`);
};

// ---------------------------------------------------------------------
// Anlegerprofil: Psychologie, Denkfallen, Verhalten
// ---------------------------------------------------------------------
const RULE_FOR_BIAS = {
  loss: "Ich bewerte mein Depot nur im Jahresvergleich, nicht täglich.",
  panic: "Fällt mein Depot um 20 %, verkaufe ich nichts, sondern lese meinen Krisenplan.",
  myopic: "Ich schaue höchstens einmal pro Woche ins Depot.",
  present: "Mein Sparplan läuft automatisch am Monatsanfang.",
  fomo: "Vor jedem Kauf eines Trend-Themas warte ich 24 Stunden.",
  overconf: "Jede Einzelidee muss sich gegen den Welt-ETF beweisen.",
  dispo: "Ich verkaufe nach Aussichten – nicht nach Gewinn oder Verlust.",
  anchor: "Mein Kaufkurs ist kein Argument für Kauf oder Verkauf.",
  mental: "Sonderzahlungen behandle ich wie Gehalt – nach Plan.",
  home: "Höchstens 20 % meines Aktiengelds in einem einzelnen Land.",
};
const SHORT_DIM = { risk: "Risiko", calm: "Gelassenheit", emo: "Stabilität", patience: "Geduld", indep: "Unabhängigkeit", calib: "Selbstbild", disc: "Disziplin", know: "Wissen" };

function nextOpenQuestion(answers, from = 0) {
  for (let k = 0; k < PSYCH_QUESTIONS.length; k++) {
    const i = (from + k) % PSYCH_QUESTIONS.length;
    if (answers[PSYCH_QUESTIONS[i][0]] === undefined) return i;
  }
  return -1;
}

function quizHtml(ps, res) {
  const i = view.psychIdx;
  const [id, dim, text, why, opts] = PSYCH_QUESTIONS[i];
  const chosen = ps.answers[id];
  const answer = (k) => {
    ps.answers[id] = k;
    const next = nextOpenQuestion(ps.answers, i + 1);
    if (next < 0) {
      view.psychQuiz = false;
      ps.doneAt = todayIso();
      const r = psychResult(ps.answers);
      console.log(`Anlegerprofil fertig: ${INVESTOR_TYPES[r.type].name}, gemessenes Risiko ${r.measuredRisk}/7, Denkfallen: ${r.biases.map((b) => b.name).join(", ") || "keine"}`);
      toast("Auswertung fertig!");
    } else view.psychIdx = next;
    st.save();
    render({ top: next < 0 });
  };
  return card(null, `
    <div class="quiz-top"><span class="pill">${PSYCH_DIMS[dim].name}</span><span class="spacer"></span><span class="caption">Frage ${i + 1} von ${PSYCH_QUESTIONS.length} · ${res.answered} beantwortet</span></div>
    ${progress(res.answered / res.total)}
    <h2 class="quiz-q">${esc(text)}</h2>
    <div class="opts">${opts.map(([t], k) => `<button class="opt ${chosen === k ? "on" : ""}" data-click="${on(() => answer(k))}"><span class="opt-k">${String.fromCharCode(65 + k)}</span>${esc(t)}</button>`).join("")}</div>
    ${hint(why, "Warum diese Frage?")}
    <div class="btn-row">${btn("← Zurück", () => { view.psychIdx = (i - 1 + PSYCH_QUESTIONS.length) % PSYCH_QUESTIONS.length; render(); }, { secondary: true, small: true })}
      ${btn("Überspringen", () => { view.psychIdx = (i + 1) % PSYCH_QUESTIONS.length; render(); }, { secondary: true, small: true })}
      <span class="spacer"></span>${res.answered >= 8 ? btn("Zur Auswertung", () => { view.psychQuiz = false; render(); }, { small: true }) : ""}</div>`, { cls: "quiz" });
}

PAGES.profile = () => {
  const p = st.profile;
  const ps = st.data.psych;
  const res = psychResult(ps.answers);
  if (view.psychQuiz && nextOpenQuestion(ps.answers) < 0 && ps.answers[PSYCH_QUESTIONS[view.psychIdx][0]] === undefined) view.psychQuiz = false;

  const start = () => { view.psychQuiz = true; view.psychIdx = Math.max(0, nextOpenQuestion(ps.answers)); render({ top: true }); };
  const restart = async () => {
    if (!(await confirmSheet("Neu starten", "Alle Antworten löschen und den Fragebogen neu beginnen?", "Neu starten"))) return;
    ps.answers = {}; ps.doneAt = ""; st.save(); start();
  };

  const stamm = card("Stammdaten", `${row("Name", `<b>${esc(p.name) || "–"}</b>`)}${row("Alter", `<b>${p.age}</b>`)}${row("Risiko (Selbsteinschätzung)", `<b>${p.risk} / 7</b>`)}
    ${row("Werte", `<b>${p.values.join(", ") || "–"}</b>`)}${btn("Stammdaten bearbeiten", openOnboarding, { secondary: true, small: true })}`, { iconName: "settings" });

  if (view.psychQuiz) {
    return screen("Anlegerprofil", "Psychologie-Check: 20 kurze Fragen, ehrlich beantworten – es gibt kein Richtig oder Falsch.", null,
      `<div class="grid-main"><div>${quizHtml(ps, res)}</div><div class="rail">${card("Was wir messen", Object.values(PSYCH_DIMS).map((d) => `<div class="metric"><b>${d.name}</b><div class="caption">${d.text}</div></div>`).join(""), { iconName: "profile" })}</div></div>`);
  }

  if (res.answered < 6) {
    return screen("Anlegerprofil", "Wie tickst du beim Geld? Dein Verhalten entscheidet mehr über deinen Erfolg als die Wahl der Aktie.", null, `
      <div class="grid2 wide-left">
        ${card("Psychologie-Check starten", `<div class="intro-psy"><div class="big-emoji">🧠</div><div>
          <p>In 20 kurzen Szenarien findest du heraus, wie du auf Risiko, Verluste, Hype und Zeit reagierst. Danach bekommst du:</p>
          <div class="check">📊 dein Profil in 8 Dimensionen (Netzdiagramm)</div><div class="check">🧭 deinen Anlegertyp mit Stärken und Gefahren</div>
          <div class="check">⚠️ deine persönlichen Denkfallen – mit Gegenmittel</div><div class="check">🛡️ einen Krisenplan und eigene Anlageregeln</div>
          <div class="btn-row">${btn(res.answered ? "Weitermachen →" : "Jetzt starten →", start, { cls: "wide" })}</div>
          <div class="caption">Dauert etwa 5 Minuten. Alles bleibt auf deinem Computer.</div></div></div>`, { iconName: "profile" })}
        ${stamm}
      </div>`);
  }

  const T = INVESTOR_TYPES[res.type];
  const radarItems = Object.keys(PSYCH_DIMS).map((d) => ({ label: SHORT_DIM[d], value: res.dims[d] }));
  const dimRows = Object.entries(PSYCH_DIMS).map(([d, info]) => `<div class="goal"><div class="row"><span>${info.name}</span><b class="right">${res.dims[d] === null ? "–" : fmtPct(res.dims[d], 0)}</b></div>${progress(res.dims[d] || 0)}<div class="caption">${info.text}</div></div>`).join("");

  // Risiko: Selbstbild vs. Messung vs. Depot
  const actual = st.riskScore();
  const scale = (v, label, col) => `<div class="rscale"><span>${label}</span><div class="rtrack"><div class="rfill" style="width:${((v - 1) / 6 * 100).toFixed(0)}%;background:${col}"></div></div><b>${fmtNum(v, v % 1 ? 1 : 0)}</b></div>`;
  let gapText = "Selbstbild, Antworten und Depot passen gut zusammen. 👍";
  if (Math.abs(p.risk - res.measuredRisk) >= 2) gapText = `Dein Selbstbild (${p.risk}) weicht deutlich von deinen Antworten (${res.measuredRisk}) ab. Antworten in konkreten Situationen sind meist ehrlicher als Selbsteinschätzungen.`;
  if (actual > res.measuredRisk + 1) gapText += ` ⚠ Dein Depot (${fmtNum(actual, 1)}) ist riskanter, als es zu dir passt – in einem Crash könnte das zu Panik führen.`;
  const riskCard = card("Risiko: Selbstbild · Messung · Depot", scale(p.risk, "Selbstbild", C.gray) + scale(res.measuredRisk, "Gemessen", C.purple) + scale(actual, "Dein Depot", actual > res.measuredRisk + 1 ? C.yellow : C.blue) +
    `<p class="caption">${gapText}</p><div class="btn-row">${p.risk !== res.measuredRisk ? btn(`Risikoprofil auf ${res.measuredRisk} setzen`, () => { p.risk = res.measuredRisk; st.save(); toast("Risikoprofil aktualisiert."); render(); }, { small: true }) : ""}
    ${actual > res.measuredRisk + 1 ? btn("Zielaufteilung anpassen", () => navigate("portfolio"), { secondary: true, small: true }) : ""}</div>`, { iconName: "goals" });

  const lam = res.lambda;
  const lossCard = card("Verlustaversion λ (Lambda)", lam === null ? `<p class="muted">Beantworte die Münzwurf-Frage, um deinen Wert zu sehen.</p>` : `
    <div class="lambda"><span class="lambda-v">${fmtNum(lam, 1)}</span><div><b>${lam <= 1.5 ? "gering" : lam <= 2.2 ? "durchschnittlich" : "hoch"}</b><div class="caption">100 € Verlust fühlen sich für dich an wie ${fmtEur(100 * lam)} entgangener Gewinn. Typisch sind 1,5 bis 2,5.</div></div></div>
    ${progress(Math.min(lam / 4, 1))}<div class="caption">Je höher λ, desto eher verkaufst du in Krisen oder legst gar nicht erst an. Gegenmittel: seltener ins Depot schauen, in Jahren denken.</div>`, { iconName: "info" });

  const kn = ["q-kn1", "q-kn2", "q-kn3"].filter((id) => {
    const q = PSYCH_QUESTIONS.find((x) => x[0] === id);
    return ps.answers[id] !== undefined && q[4][ps.answers[id]][1] === 1;
  }).length;
  const knCard = card("Finanzwissen: die großen Drei", `<div class="lambda"><span class="lambda-v">${kn}/3</span><div><b>${kn === 3 ? "Alle richtig!" : kn === 2 ? "Fast!" : "Da geht noch was"}</b>
    <div class="caption">Zinseszins, Inflation, Streuung. In Deutschland beantwortet nur etwa die Hälfte der Erwachsenen alle drei richtig.</div></div></div>
    ${kn < 3 ? btn("Zu den Lektionen", () => navigate("learn"), { secondary: true, small: true }) : ""}`, { iconName: "learn" });

  const biasCards = res.biases.length ? res.biases.map((b) => `<div class="bias"><div class="row"><b>⚠️ ${b.name}</b><span class="right caption">${b.n}× erkannt</span></div>
      <p class="caption">${b.text}</p><p><span class="pos">Gegenmittel:</span> ${b.cure}</p>
      ${b.go && SECTIONS[b.go] && b.go !== "profile" ? btn(`Zu: ${SECTIONS[b.go].title}`, () => navigate(b.go), { secondary: true, small: true }) : ""}</div>`).join("")
    : `<p class="pos">Keine typischen Denkfallen erkannt. Stark! Bleib trotzdem wachsam – unter Stress ändert sich Verhalten.</p>`;

  // Verhalten im Depot
  const tx30 = st.data.transactions.filter((t) => (t.kind === "Kauf" || t.kind === "Verkauf") && t.date >= todayIso(-30)).length;
  const alloc = Object.fromEntries(st.allocation().map(([c, , s]) => [c, s]));
  const pos = st.positions();
  const biggest = pos.slice().sort((a, b) => b.weight - a.weight)[0];
  const losers = pos.filter((x) => x.plPct < -0.1).length;
  const cashQ = alloc["Cash"] || 0;
  const behave = [
    ["🔁 Handelsaktivität", `${tx30} Käufe/Verkäufe in 30 Tagen`, tx30 > 8 ? "Sehr aktiv – häufiger Handel kostet Gebühren und senkt im Schnitt die Rendite (Barber & Odean)." : "Ruhig – gut so. Weniger ist beim Investieren oft mehr."],
    ["🪙 Krypto-Anteil", fmtPct(alloc["Krypto"] || 0, 0), (alloc["Krypto"] || 0) > (p.risk >= 6 ? 0.1 : 0.05) ? "Über deiner eigenen Regel. Krypto kann 70 % fallen – passt das zu deiner Gelassenheit?" : "Im Rahmen deiner Regel."],
    ["🎯 Größte Position", biggest ? `${biggest.a.name} · ${fmtPct(biggest.weight, 0)}` : "–", biggest && biggest.weight > 0.3 ? "Klumpenrisiko – oft ein Zeichen von Selbstüberschätzung oder Ankereffekt." : "Gut verteilt."],
    ["💶 Cash-Quote", fmtPct(cashQ, 0), cashQ > 0.3 ? "Viel Bargeld: Sicherheitsbedürfnis oder Angst vor dem Einstieg? Inflation frisst jedes Jahr Kaufkraft." : cashQ < 0.03 ? "Kaum Puffer – ein Notgroschen schützt vor Notverkäufen." : "Gesunder Puffer."],
    ["📉 Positionen im Minus (>10 %)", String(losers), losers ? "Prüfe: Hältst du sie, weil die Aussichten stimmen – oder um den Verlust nicht ‚wahr‘ zu machen?" : "Keine größeren Verlustpositionen."],
  ].map(([l, v, d]) => `<div class="metric"><div class="row"><span>${l}</span><b class="right">${v}</b></div><div class="caption">${d}</div></div>`).join("");

  // Regeln & Krisenplan
  const suggested = [...new Set(res.biases.map((b) => RULE_FOR_BIAS[b.key]).filter(Boolean)
    .concat(["Ich investiere nur Geld, das ich mindestens 5 Jahre nicht brauche.", "Ich prüfe einmal im Jahr meine Aufteilung und rebalanciere."]))];
  const rules = suggested.map((r) => `<label class="toggle-row rule"><span>${esc(r)}</span><input type="checkbox" class="switch" ${ps.rules.includes(r) ? "checked" : ""} data-change="${on((el) => {
    ps.rules = el.checked ? [...ps.rules, r] : ps.rules.filter((x) => x !== r); st.save();
  })}"></label>`).join("");
  const crisis = card("Mein Krisenplan (Odysseus-Vertrag)", `<p class="caption">Odysseus ließ sich an den Mast binden, um den Sirenen zu widerstehen. Schreib jetzt – in Ruhe – auf, was du tust, wenn die Märkte crashen. Dein zukünftiges Ich liest das im Ernstfall.</p>
    <textarea class="input code" id="crisis" rows="6" placeholder="Wenn mein Depot 30 % fällt, dann werde ich …&#10;Ich werde NICHT …&#10;Ich rufe vorher … an / lese …">${esc(ps.crisisPlan)}</textarea>
    <div class="btn-row">${btn("Krisenplan speichern", () => { ps.crisisPlan = $("crisis").value; st.save(); toast("Krisenplan gespeichert."); console.log("Krisenplan gespeichert."); }, { small: true })}
    ${btn("Vorlage einfügen", () => { $("crisis").value = `Wenn mein Depot 30 % fällt, dann werde ich nichts verkaufen und meinen Sparplan weiterlaufen lassen.\nIch werde NICHT in Panik alles verkaufen, weil Crashs bisher immer wieder aufgeholt wurden.\nIch schaue frühestens in einem Monat wieder ins Depot und lese vorher diesen Plan.\nMein Notgroschen von ___ € liegt sicher auf dem Tagesgeld.`; }, { secondary: true, small: true })}</div>`, { iconName: "goals" });

  return screen("Anlegerprofil", `Psychologie-Check ${ps.doneAt ? "vom " + ps.doneAt : "(" + res.answered + " von " + res.total + " Fragen)"} · Wie tickst du beim Geld?`, null, `
    <div class="grid3 wide-mid">
      ${card("Dein Profil in 8 Dimensionen", radar(radarItems), { iconName: "profile" })}
      ${card(`${T.emoji} ${T.name}`, `<p>${T.text}</p><div class="kv"><span>💪 Stärke</span><b class="pos">${T.strength}</b></div><div class="kv"><span>⚠️ Gefahr</span><b class="warn-text">${T.risk}</b></div>
        <div class="console-label">Deine nächsten Schritte</div>${T.tips.map((t) => `<div class="check">→ ${t}</div>`).join("")}`, { iconName: "goals", cls: "type-card" })}
      ${card("Dimensionen im Detail", dimRows, { iconName: "info", cls: "scroll-card" })}
    </div>
    <div class="grid3">${riskCard}${lossCard}${knCard}</div>
    <div class="grid2">
      ${card(`Deine Denkfallen (${res.biases.length})`, biasCards, { iconName: "info" })}
      ${card("Was dein Depot über dich verrät", behave + hint("Wir vergleichen deine Antworten mit deinem tatsächlichen Verhalten im Demo-Depot. Oft zeigt das Verhalten mehr als jede Selbsteinschätzung.", "Wie lesen?"), { iconName: "portfolio" })}
    </div>
    <div class="grid2">
      ${crisis}
      ${card(`Meine Anlageregeln (${ps.rules.length} aktiv)`, rules + `<div class="caption">Abgeleitet aus deinen Denkfallen. Schalte die Regeln ein, die du dir selbst versprichst.</div>`, { iconName: "learn" })}
    </div>
    <div class="grid2">${stamm}${card("Fragebogen", `<p>${res.answered} von ${res.total} Fragen beantwortet.</p><div class="btn-row">
      ${res.answered < res.total ? btn("Offene Fragen beantworten", start, { small: true }) : ""}${btn("Antworten ansehen / ändern", () => { view.psychQuiz = true; view.psychIdx = 0; render({ top: true }); }, { secondary: true, small: true })}
      ${btn("Neu starten", restart, { secondary: true, small: true })}</div>
      <div class="caption">Lernwerkzeug, kein psychologisches Gutachten und keine Anlageberatung. Grundlagen: Prospect Theory (Kahneman & Tversky), Behavioral Finance (Thaler), Financial Literacy (Lusardi & Mitchell).</div>`, { iconName: "profile" })}</div>`);
};

// ---------------------------------------------------------------------
// Einstellungen
// ---------------------------------------------------------------------
PAGES.settings = () => {
  const p = st.profile;
  const resetAll = async () => {
    if (await confirmSheet("Alles zurücksetzen", "Profil, Lernfortschritt und Demo-Depot löschen?", "Alles löschen")) {
      st.data = defaultState();
      st.save();
      applySimple();
      navigate("dashboard");
      openOnboarding();
    }
  };
  return screen("Einstellungen", "Profil, Darstellung, Nachrichten, Hinweise", null, `
    <div class="grid2">
    ${card("Bedienung & Darstellung", toggle("Einfacher Modus (größere Schrift, Erklärungen immer sichtbar)", p.simple, (v) => { p.simple = v; st.save(); applySimple(); render(); }) +
      `<div class="field"><span>Dunkelmodus-Farbe</span>${segmented(["Schwarz", "Nachtblau"], st.data.theme === "nachtblau" ? "Nachtblau" : "Schwarz", (v) => { st.data.theme = v.toLowerCase(); st.save(); applySimple(); render(); })}</div>
      <div class="caption">Corporate State ist fürs Querformat gebaut (am besten ab 1280 Pixel Breite).</div>`, { iconName: "settings" })}
    ${card("Nachrichten-Quellen", `<p class="caption">Ohne Anmeldung: tagesschau.de, Google News (Börse Deutschland und Weltmärkte), CNBC und MarketWatch.</p>
      <label class="field"><span>Optional: kostenloser Finnhub-Schlüssel (finnhub.io → „Get free API key“)</span>
      <input class="input" id="news-key" value="${esc(st.data.newsKey || "")}" placeholder="z. B. c1a2b3c4d5e6f7g8h9i0" autocomplete="off" spellcheck="false"></label>
      <div class="btn-row">${btn("Speichern & neu laden", () => { const k = $("news-key").value.trim(); if (k && !/^[a-z0-9]{10,64}$/i.test(k)) throw new Error("Der Schlüssel besteht nur aus Buchstaben und Zahlen."); st.data.newsKey = k; st.save(); toast("Gespeichert – Nachrichten werden neu geladen."); loadNewsData(true); }, { small: true })}</div>
      <div class="caption">Der Schlüssel wird nur lokal gespeichert und nur an finnhub.io gesendet.</div>`, { iconName: "news" })}
    </div>
    ${card("Profil", `
      ${row("Name", `<b>${esc(p.name) || "–"}</b>`)}${row("Alter", `<b>${p.age}</b>`)}${row("Risikobereitschaft", `<b>${p.risk} / 7</b>`)}
      ${row("Werte", `<b>${p.values.join(", ") || "–"}</b>`)}
      ${btn("Profil bearbeiten", openOnboarding, { secondary: true, small: true })}`, { iconName: "goals" })}
    ${card("Rechtliches & Transparenz", `
      <p>Diese App dient der Bildung. Sie ist keine Anlageberatung. Alle Daten sind Demodaten.</p>
      <p class="caption">Datenschutz: Alles wird nur lokal auf diesem Computer gespeichert:<br><span class="mono">${esc(savePath)}</span></p>
      ${btn("Alles zurücksetzen", resetAll, { secondary: true, small: true })}`, { iconName: "info" })}`);
};

function applySimple() {
  document.documentElement.classList.toggle("simple", !!st.profile.simple);
  document.documentElement.setAttribute("data-theme", st.data.theme === "nachtblau" ? "nachtblau" : "schwarz");
}

// ---------------------------------------------------------------------
// Onboarding (beim ersten Start, wie OnboardingView in Swift)
// ---------------------------------------------------------------------
function openOnboarding() {
  const p = st.profile;
  const draft = { name: p.name, age: p.age, risk: p.risk, values: [...p.values], simple: p.simple };
  const riskText = (r) => ["", "sehr vorsichtig", "vorsichtig", "eher vorsichtig", "ausgewogen", "eher mutig", "chancenorientiert", "sehr chancenorientiert"][r];
  const build = () => `
    <div class="onb">
      <div class="brand-icon big">${icon("simulator")}</div>
      <h1>Willkommen bei ${APP_NAME}</h1>
      <p class="subtitle">Mehr als nur Investieren. Verstehe, probiere aus, entscheide.</p>
      <label class="field"><span>Dein Vorname (optional)</span><input class="input" id="onb-name" value="${esc(draft.name)}" placeholder="z. B. Alex"></label>
      <div class="field"><span>Alter</span>${segmented(["unter 25", "25–39", "40–59", "60+"], draft.age, (v) => { draft.age = v; if (v === "60+") draft.simple = true; rebuild(); })}</div>
      ${slider("Risikobereitschaft", draft.risk, 1, 7, 1, (v) => { draft.risk = v; }, (v) => `${v} – ${riskText(v)}`)}
      <div class="field"><span>Was ist dir wichtig?</span><div class="chips">${VALUES.map((v) =>
        `<button class="chip-btn ${draft.values.includes(v) ? "on" : ""}" title="${esc(VALUE_EXPLAIN[v])}" data-click="${on(() => {
          draft.values = draft.values.includes(v) ? draft.values.filter((x) => x !== v) : [...draft.values, v];
          rebuild();
        })}">${draft.values.includes(v) ? "✓ " : ""}${v}</button>`).join("")}</div></div>
      ${toggle("Einfacher Modus (größere Schrift, Erklärungen immer sichtbar)", draft.simple, (v) => { draft.simple = v; })}
      <div class="btn-row center">${btn("Los geht’s →", () => {
        Object.assign(p, draft, { name: $("onb-name").value.trim(), onboarded: true });
        st.save();
        applySimple();
        closeSheet();
        console.log(`Profil gespeichert (Risiko ${p.risk}/7, Werte: ${p.values.join(", ") || "–"})`);
        render();
      }, { cls: "wide" })}</div>
    </div>`;
  const rebuild = () => {
    const nameEl = $("onb-name");
    if (nameEl) draft.name = nameEl.value;
    openSheet(build, { fullscreen: true });
  };
  openSheet(build, { fullscreen: true });
}

// ---------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------
// Falls index.html oder styles.css fehlen oder nicht geladen wurden (z. B. falscher
// Dateiname), baut die App Grundgerüst und Design selbst – damit sie immer wie die
// Swift-Vorschau aussieht.
function ensureLayout() {
  if ($("app") && $("screen")) return;
  document.body.innerHTML = `<div id="app"><aside id="sidebar"></aside><main id="detail"><header id="navbar"></header>
    <div id="screen"></div></main><nav id="tabbar"></nav></div><div id="sheet-layer"></div><div id="toast"></div>`;
  console.log("Hinweis: index.html ohne Corporate-State-Gerüst – Gerüst wurde automatisch erstellt.");
}
function ensureStyles() {
  const loaded = getComputedStyle(document.documentElement).getPropertyValue("--bg-top").trim();
  if (loaded) return;
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(INVESTMIND_CSS);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  } catch {
    const el = document.createElement("style");
    el.textContent = INVESTMIND_CSS;
    document.head.appendChild(el);
  }
  console.log("Hinweis: styles.css wurde nicht geladen – das eingebaute Design wird verwendet.");
}

// Manche index.html-Vorlagen (z. B. die Standardvorlage von Electron Fiddle) verbieten
// style="…" im HTML. Dann setzen wir die Farben über JavaScript – das ist erlaubt.
function allowInlineStyles() {
  const meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
  if (!meta) return;
  const rules = meta.getAttribute("content") || "";
  const directive = (name) => (rules.split(";").map((r) => r.trim()).find((r) => r.startsWith(name + " ")) || "");
  const styleRule = directive("style-src") || directive("default-src");
  if (!styleRule || styleRule.includes("'unsafe-inline'")) return;
  // style="…" wird vor dem Einfügen umbenannt und danach per JavaScript gesetzt (erlaubt)
  const desc = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
  Object.defineProperty(Element.prototype, "innerHTML", {
    configurable: true,
    get() { return desc.get.call(this); },
    set(value) {
      desc.set.call(this, String(value).replace(/ style="/g, ' data-inline-style="'));
      const nodes = this.querySelectorAll("[data-inline-style]");
      for (const n of nodes) {
        for (const part of n.getAttribute("data-inline-style").split(";")) {
          const i = part.indexOf(":");
          if (i > 0) n.style.setProperty(part.slice(0, i).trim(), part.slice(i + 1).trim());
        }
        n.removeAttribute("data-inline-style");
      }
    },
  });
  console.log("Hinweis: index.html erlaubt keine Inline-Styles – Farben werden per JavaScript gesetzt.");
}

// Hinweis im Hochformat: Die App ist fürs Querformat gebaut
function addRotateHint() {
  if ($("rotate-hint")) return;
  document.body.insertAdjacentHTML("beforeend", `<div id="rotate-hint"><span>↻</span> <b>Querformat empfohlen.</b> Dreh dein Gerät oder zieh das Fenster breiter.<button id="rotate-x">✕</button></div>`);
  $("rotate-x").addEventListener("click", () => $("rotate-hint").remove());
}

async function start() {
  ensureLayout();
  ensureStyles();
  allowInlineStyles();
  const saved = await Speicher.laden();
  savePath = await Speicher.pfad();
  st = new AppState(saved, (data) => { Speicher.speichern(data); });
  chain = new MiniChain(3);
  city = new CityModel();
  applySimple();
  render({ top: true });
  if (!st.profile.onboarded) openOnboarding();
  setInterval(liveTick, 3000);
  window.addEventListener("resize", () => { if (view.section === "city") drawCity(); });
  addRotateHint();
  console.log(`${APP_NAME} bereit – ${Object.keys(st.assets).length} Assets, ${COURSES.length} Kurse, ${PSYCH_QUESTIONS.length} Profil-Fragen geladen.`);
  loadNewsData(false);
  setInterval(() => loadNewsData(false), 10 * 60 * 1000);   // alle 10 Minuten neue Nachrichten
}

window.addEventListener("error", (e) => console.error(`${e.message} (${(e.filename || "").split("/").pop()}:${e.lineno})`));
window.addEventListener("unhandledrejection", (e) => console.error("Fehler: " + (e.reason && e.reason.message ? e.reason.message : e.reason)));

// Erst starten, wenn die ganze Datei geladen ist (das Design steht ganz unten)
setTimeout(() => start().catch((err) => {
  console.error("Startfehler: " + err.message);
  const el = $("screen") || document.body;
  el.innerHTML = `<section class="card"><h3>Startfehler</h3><p>${esc(err.message)}</p></section>`;
}), 0);

// =====================================================================
// EINGEBAUTES DESIGN (automatisch aus styles.css erzeugt – nicht von Hand ändern)
// =====================================================================
// INVESTMIND_CSS_START
var INVESTMIND_CSS = ":root {\n  /* Dunkelmodus \"Schwarz\" (Standard) */\n  --bg-top: #06070b;\n  --bg-bottom: #0a0c12;\n  --side: #08090e;\n  --card: #10131c;\n  --card-raised: #181c28;\n  --card-border: rgba(255, 255, 255, 0.07);\n  --glass: rgba(6, 7, 11, 0.78);\n  --blue: #5b8cff;\n  --purple: #8c5ef5;\n  --lavender: #b8adff;\n  --sky: #73bfff;\n  --gray: #8c96b3;\n  --text: #eef1f8;\n  --text2: #a3abc2;\n  --text3: #6c7590;\n  --green: #3ddc97;\n  --red: #ff5d73;\n  --yellow: #ffc759;\n  --accent: linear-gradient(90deg, var(--blue), var(--purple));\n  --glow: 0 0 0 1px rgba(91, 140, 255, 0.18), 0 12px 32px rgba(0, 0, 0, 0.45);\n  --radius: 16px;\n  --sidebar: 248px;\n  color-scheme: dark;\n  font-size: 15px;\n}\n/* Alternative: das frühere Nachtblau */\nhtml[data-theme=\"nachtblau\"] {\n  --bg-top: #090e24; --bg-bottom: #121536; --side: #090e24; --card: #161d42; --card-raised: #1f2654;\n  --card-border: rgba(255, 255, 255, 0.08); --glass: rgba(9, 14, 36, 0.78);\n  --text: #ffffff; --text2: #a8b3d4; --text3: #7a85a8; --green: #5cdba8; --red: #ff7380;\n}\nhtml.simple { font-size: 18px; }\n\n* { box-sizing: border-box; }\nhtml, body { margin: 0; height: 100%; }\nbody {\n  font-family: -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Segoe UI\", system-ui, Roboto, \"Helvetica Neue\", Arial, sans-serif;\n  color: var(--text);\n  background: linear-gradient(180deg, var(--bg-top), var(--bg-bottom));\n  -webkit-font-smoothing: antialiased;\n  overflow: hidden;\n}\nbutton { font: inherit; color: inherit; }\nh1, h2, h3, p { margin: 0; }\np { line-height: 1.45; margin: 6px 0; }\nb { font-weight: 650; }\n\n/* ---------- Grundaufbau ---------- */\n#app { display: grid; grid-template-columns: var(--sidebar) 1fr; height: 100vh; }\n#sidebar {\n  background: var(--side);\n  border-right: 1px solid var(--card-border);\n  overflow-y: auto;\n  padding: 14px 12px 20px;\n  display: flex; flex-direction: column;\n}\n#detail { overflow-y: auto; position: relative; scroll-behavior: auto; }\n#screen { max-width: 1720px; margin: 0 auto; padding: 4px 28px 40px; }\n#tabbar { display: none; }\n\n/* ---------- Seitenleiste (wie iPadOS) ---------- */\n.brand { display: flex; align-items: center; gap: 10px; padding: 6px 8px 14px; }\n.brand-icon {\n  width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center;\n  background: var(--accent); box-shadow: 0 6px 18px rgba(140, 94, 245, 0.35);\n}\n.brand-icon .ic { width: 24px; height: 24px; color: #fff; }\n.brand-icon.big { width: 72px; height: 72px; border-radius: 20px; margin: 0 auto 14px; }\n.brand-icon.big .ic { width: 40px; height: 40px; }\n.brand-name { font-size: 1.25rem; font-weight: 700; }\n.brand-claim { font-size: 0.72rem; color: var(--text2); }\n.side-group { font-size: 0.8rem; font-weight: 650; color: var(--text3); padding: 14px 10px 4px; }\n.side-item {\n  display: flex; align-items: center; gap: 10px; width: 100%; text-align: left;\n  background: none; border: 0; padding: 8px 10px; border-radius: 10px; cursor: pointer;\n}\n.side-item:hover { background: rgba(255, 255, 255, 0.05); }\n.side-item.on { background: var(--blue); }\n.side-icon { width: 28px; height: 28px; display: grid; place-items: center; color: var(--lavender); flex: none; }\n.side-item.on .side-icon { color: #fff; }\n.side-icon .ic { width: 20px; height: 20px; }\n.side-text { display: flex; flex-direction: column; font-size: 0.97rem; }\n.side-text small { font-size: 0.75rem; color: var(--text2); margin-top: 1px; }\n.side-item.on .side-text small { color: rgba(255, 255, 255, 0.85); }\n.side-footer { margin-top: auto; padding: 22px 10px 0; }\n.quote { font-size: 0.75rem; font-style: italic; color: var(--text3); margin-top: 8px; line-height: 1.4; }\n\n/* ---------- Navigationsleiste oben ---------- */\n#navbar {\n  position: sticky; top: 0; z-index: 5; height: 50px;\n  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: 0 14px;\n  background: var(--glass); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);\n  border-bottom: 1px solid var(--card-border);\n}\n.nav-right { display: flex; align-items: center; gap: 6px; }\n.clock { color: var(--text3); margin-right: 10px; }\n.nav-title { font-weight: 650; font-size: 1rem; }\n.nav-right { justify-self: end; font-size: 0.8rem; color: var(--text2); }\n.live-dot { color: var(--green); animation: pulse 2s infinite; }\n@keyframes pulse { 50% { opacity: 0.35; } }\n.nav-back, .nav-menu {\n  display: inline-flex; align-items: center; gap: 2px; background: none; border: 0; cursor: pointer;\n  color: var(--sky); font-size: 1rem; padding: 6px 4px;\n}\n.nav-back .ic { width: 20px; height: 20px; }\n.nav-menu { display: none; }\n.nav-menu .ic { width: 22px; height: 22px; }\n\n/* ---------- Bildschirm-Kopf ---------- */\n.screen-head { padding: 18px 0 14px; }\n.title-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }\nh1 { font-size: 2.2rem; font-weight: 750; letter-spacing: -0.02em; }\nh2 { font-size: 1.4rem; font-weight: 700; margin-bottom: 10px; }\n.subtitle { color: var(--text2); font-size: 1rem; margin-top: 4px; }\n.badge {\n  font-size: 0.68rem; font-weight: 750; letter-spacing: 0.06em; padding: 4px 10px;\n  border-radius: 999px; border: 1px solid;\n}\n.footnote { color: var(--text3); font-size: 0.75rem; margin-top: 18px; }\n\n/* ---------- Karten ---------- */\n.card {\n  background: linear-gradient(180deg, rgba(255, 255, 255, 0.018), rgba(255, 255, 255, 0)) , var(--card);\n  border: 1px solid var(--card-border); border-radius: var(--radius);\n  padding: 16px; margin-bottom: 16px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);\n  min-width: 0;\n}\n.card-head { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }\n.card-head h3 { font-size: 1.05rem; font-weight: 650; }\n.card-head .ic { width: 18px; height: 18px; flex: none; }\n.trailing { font-size: 0.78rem; color: var(--text2); }\n.spacer { flex: 1; }\n.ic.lav, .lav { color: var(--lavender); }\n\n.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }\n.grid2 > .card { margin-bottom: 0; }\n.grid2 { margin-bottom: 16px; }\n.grid2.wide-left { grid-template-columns: 1.6fr 1fr; }\n.grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-bottom: 16px; }\n.grid3 > .card { margin-bottom: 0; }\n.grid3.wide-mid { grid-template-columns: 1.05fr 1fr 1fr; }\n.grid-main { display: grid; grid-template-columns: minmax(0, 2.1fr) minmax(300px, 1fr); gap: 16px; align-items: start; }\n.rail { position: sticky; top: 96px; }\n.grid2.top { align-items: start; }\n\n.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 16px; }\n.tiles.six { grid-template-columns: repeat(6, minmax(0, 1fr)); }\n.tiles.inner { margin: 14px 0 0; }\n.tiles.inner .tile { background: var(--card-raised); }\n.tile {\n  background: var(--card); border: 1px solid var(--card-border); border-radius: 16px; padding: 14px 16px;\n}\n#sim-tiles .tiles { margin: 12px 0 0; }\n#sim-tiles .tile { background: var(--card-raised); }\n.tile-label { font-size: 0.8rem; color: var(--text2); }\n.tile-value { font-size: 1.45rem; font-weight: 700; margin-top: 4px; font-variant-numeric: tabular-nums; }\n.tile-sub { font-size: 0.78rem; color: var(--text3); margin-top: 3px; }\n\n/* ---------- Text & Farben ---------- */\n.caption { font-size: 0.8rem; color: var(--text2); line-height: 1.4; }\n.muted { color: var(--text3); }\n.pos { color: var(--green); }\n.neg { color: var(--red); }\n.warn-text { color: var(--yellow); }\n.mono, .code, .console { font-family: \"SF Mono\", ui-monospace, Menlo, Consolas, \"Liberation Mono\", monospace; }\n.row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 5px 0; }\n.row .right { text-align: right; }\n.check { padding: 4px 0; }\n\n/* ---------- Knöpfe ---------- */\n.btn {\n  border: 0; border-radius: 12px; padding: 10px 16px; cursor: pointer; font-weight: 600; font-size: 0.95rem;\n  transition: transform 0.08s ease, filter 0.15s ease;\n}\n.btn:active { transform: scale(0.97); }\n.btn.primary { background: var(--accent); color: #fff; box-shadow: 0 6px 16px rgba(77, 125, 255, 0.28); }\n.btn.secondary { background: var(--card-raised); color: var(--text); border: 1px solid var(--card-border); }\n.btn:hover { filter: brightness(1.1); }\n.btn.small { padding: 7px 12px; font-size: 0.85rem; border-radius: 10px; }\n.btn.round { width: 32px; height: 32px; padding: 0; border-radius: 50%; }\n.btn.wide { min-width: 240px; padding: 14px 24px; font-size: 1.05rem; }\n.btn:disabled { opacity: 0.4; cursor: not-allowed; filter: none; transform: none; }\n.btn-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 10px; }\n.btn-row.end { justify-content: flex-end; }\n.btn-row.center { justify-content: center; }\n\n.segmented {\n  display: inline-flex; flex-wrap: wrap; background: rgba(255, 255, 255, 0.06); border-radius: 10px; padding: 3px; gap: 2px;\n}\n.segmented button {\n  border: 0; background: none; padding: 6px 14px; border-radius: 8px; cursor: pointer; color: var(--text2); font-size: 0.9rem;\n}\n.segmented button.on { background: var(--card-raised); color: #fff; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3); font-weight: 600; }\n\n/* ---------- Eingaben ---------- */\n.input {\n  background: var(--card-raised); color: var(--text); border: 1px solid var(--card-border); border-radius: 10px;\n  padding: 10px 12px; font: inherit; width: 100%; outline: none;\n}\n.input:focus { border-color: var(--purple); box-shadow: 0 0 0 3px rgba(140, 94, 245, 0.25); }\n.input:disabled { opacity: 0.55; }\nselect.input { cursor: pointer; }\n.input-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }\n.input-row .input { flex: 1; min-width: 140px; width: auto; }\n.unit { color: var(--text2); margin-right: 6px; }\n.field { display: block; margin: 10px 0; }\n.field > span { display: block; font-size: 0.82rem; color: var(--text2); margin-bottom: 6px; }\n.form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0 16px; align-items: end; }\n\n.slider { margin: 10px 0 12px; }\n.slider-head { display: flex; justify-content: space-between; font-size: 0.88rem; color: var(--text2); margin-bottom: 4px; }\n.slider-head b { color: var(--text); font-variant-numeric: tabular-nums; }\ninput[type=\"range\"] { width: 100%; accent-color: var(--purple); cursor: pointer; }\n\n.toggle-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0; cursor: pointer; }\n.switch {\n  appearance: none; -webkit-appearance: none; width: 50px; height: 30px; border-radius: 999px; flex: none;\n  background: rgba(255, 255, 255, 0.16); position: relative; cursor: pointer; transition: background 0.2s;\n}\n.switch::after {\n  content: \"\"; position: absolute; top: 2px; left: 2px; width: 26px; height: 26px; border-radius: 50%;\n  background: #fff; transition: transform 0.2s; box-shadow: 0 2px 5px rgba(0, 0, 0, 0.35);\n}\n.switch:checked { background: var(--green); }\n.switch:checked::after { transform: translateX(20px); }\n\n/* ---------- Fortschritt ---------- */\n.progress { height: 8px; background: rgba(255, 255, 255, 0.08); border-radius: 999px; overflow: hidden; margin: 6px 0; }\n.progress > div { height: 100%; background: var(--accent); border-radius: 999px; }\n.progress.big { height: 12px; }\n\n/* ---------- Listen (wie List in SwiftUI) ---------- */\n.list { display: flex; flex-direction: column; }\n.list-row {\n  display: flex; align-items: center; gap: 12px; width: 100%; text-align: left;\n  background: none; border: 0; border-bottom: 1px solid var(--card-border); padding: 10px 4px; cursor: pointer;\n}\n.list-row:last-child { border-bottom: 0; }\n.list-row:hover { background: rgba(255, 255, 255, 0.03); }\n.list-row .grow { flex: 1; display: flex; flex-direction: column; min-width: 0; }\n.list-row small { color: var(--text3); font-size: 0.78rem; margin-top: 2px; }\n.list-row .num { font-variant-numeric: tabular-nums; min-width: 92px; text-align: right; }\n.list-row .chg { min-width: 96px; font-size: 0.88rem; }\n.chev { color: var(--text3); font-size: 1.3rem; }\n.dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; flex: none; }\n.spark { width: 110px; height: 32px; flex: none; }\n\n/* ---------- Diagramme ---------- */\n.chart { width: 100%; height: auto; display: block; }\n.chart .grid { stroke: rgba(255, 255, 255, 0.07); stroke-width: 1; }\n.chart .zero { stroke: rgba(255, 255, 255, 0.4); stroke-width: 1.2; stroke-dasharray: 4 4; }\n.chart .axis { fill: var(--text3); font-size: 13px; }\n.chart .bar-val { fill: var(--text); font-size: 13px; font-weight: 600; }\n.donut-wrap { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }\n.donut-small { fill: var(--text2); font-size: 11px; }\n.donut-big { fill: var(--text); font-size: 17px; font-weight: 700; }\n.legends { flex: 1; min-width: 180px; }\n.legend { display: grid; grid-template-columns: 12px 1fr auto auto; gap: 8px; align-items: center; padding: 4px 0; font-size: 0.88rem; }\n.legend b, .legend em { white-space: nowrap; }\n.legend i { width: 10px; height: 10px; border-radius: 3px; }\n.legend em { font-style: normal; color: var(--text3); font-size: 0.8rem; min-width: 70px; text-align: right; }\n.legend-line { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 4px; }\n.legend-line i { width: 14px; height: 4px; border-radius: 2px; display: inline-block; margin-left: 8px; }\n\n/* ---------- Inhalte Übersicht ---------- */\n.goal { margin-bottom: 12px; }\n.news { display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--card-border); }\n.news:last-child { border-bottom: 0; }\n.news > i { width: 8px; height: 8px; border-radius: 50%; margin-top: 7px; flex: none; }\n.news p { color: var(--text2); font-size: 0.9rem; margin: 3px 0 0; }\n.cycle { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }\n.cycle-step { background: var(--card-raised); border-radius: 999px; padding: 6px 12px 6px 6px; display: flex; align-items: center; gap: 8px; font-size: 0.9rem; }\n.cycle-step span { width: 24px; height: 24px; border-radius: 50%; background: var(--accent); display: grid; place-items: center; font-size: 0.78rem; font-weight: 700; }\n.cycle-arrow { color: var(--text3); }\n\n.banner { display: flex; gap: 10px; padding: 12px 14px; border-radius: 14px; margin-bottom: 16px; font-size: 0.9rem; line-height: 1.45; }\n.banner.warn { background: rgba(255, 199, 89, 0.1); border: 1px solid rgba(255, 199, 89, 0.3); color: #ffe2a8; }\n.lock { background: rgba(255, 199, 89, 0.1); color: var(--yellow); border-radius: 12px; padding: 10px 12px; margin: 10px 0; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-weight: 600; font-size: 0.9rem; }\n.price-big { font-size: 2rem; font-weight: 750; margin-bottom: 8px; }\n.price-big small { font-size: 1rem; font-weight: 500; }\n.calc {\n  background: rgba(184, 173, 255, 0.08); border-radius: 12px; padding: 12px; margin-top: 12px;\n  white-space: pre-line; color: var(--lavender); font-size: 0.88rem; line-height: 1.6;\n}\n.calc b { color: var(--text); }\n.step { display: flex; gap: 12px; padding: 6px 0; }\n.step > span { width: 26px; height: 26px; border-radius: 50%; background: var(--card-raised); display: grid; place-items: center; font-weight: 700; font-size: 0.8rem; flex: none; }\n.alloc { border-bottom: 1px solid var(--card-border); }\n.alloc .right { display: flex; align-items: center; gap: 6px; }\n.alloc .right b { min-width: 46px; text-align: right; margin-right: 6px; }\n\n/* ---------- Erklärungen (aufklappbar) ---------- */\n.hint { margin-top: 12px; background: rgba(115, 191, 255, 0.07); border-radius: 12px; padding: 10px 12px; }\n.hint summary { cursor: pointer; color: var(--sky); font-size: 0.88rem; font-weight: 600; display: flex; align-items: center; gap: 6px; list-style: none; }\n.hint summary::-webkit-details-marker { display: none; }\n.hint summary .ic { width: 16px; height: 16px; }\n.hint p { color: var(--text2); font-size: 0.88rem; margin: 8px 0 2px; }\n\n/* ---------- Lernen ---------- */\n.lesson-num { width: 30px; height: 30px; border-radius: 50%; background: var(--card-raised); display: grid; place-items: center; font-weight: 700; font-size: 0.85rem; flex: none; }\n.lesson-num.done { background: var(--green); color: #0b1030; }\n.lesson-text { white-space: pre-wrap; font-size: 1.05rem; line-height: 1.6; }\n.option .radio { color: var(--lavender); width: 20px; }\n.option.right-answer { background: rgba(92, 219, 168, 0.12); }\n.option.wrong-answer { background: rgba(255, 199, 89, 0.1); }\n\n/* ---------- Krypto-Labor ---------- */\n.blocks { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; margin: 10px 0; }\n.block { background: var(--card-raised); border-radius: 14px; padding: 12px; border: 2px solid; }\n.block.ok { border-color: rgba(92, 219, 168, 0.6); }\n.block.bad { border-color: rgba(255, 115, 128, 0.7); }\n.block .input { margin: 8px 0; background: var(--card); }\n.block .mono { font-size: 0.78rem; word-break: break-all; margin-top: 4px; }\n.code {\n  width: 100%; background: #0b0f26; color: var(--lavender); border: 1px solid var(--card-border); border-radius: 12px;\n  padding: 12px; font-size: 0.9rem; line-height: 1.5; resize: vertical; outline: none;\n}\n.code:focus { border-color: var(--purple); }\n.console-label { font-size: 0.75rem; color: var(--text3); margin: 14px 0 4px; text-transform: uppercase; letter-spacing: 0.08em; }\n.console {\n  background: #05081a; border-radius: 12px; padding: 12px; margin: 0; font-size: 0.85rem; line-height: 1.55;\n  white-space: pre-wrap; word-break: break-word; max-height: 340px; overflow: auto; border: 1px solid var(--card-border);\n}\n.c-echo { color: var(--text3); }\n.c-info { color: var(--text); }\n.c-ok { color: var(--green); }\n.c-err { color: var(--red); }\n.hash-out { margin-top: 10px; color: var(--lavender); word-break: break-all; font-size: 0.95rem; }\n\n/* ---------- Immobilien-Labor ---------- */\n.city-card { padding: 12px; }\n.city-bar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 0 2px 10px; }\n.city-bar .chip-btn { padding: 5px 11px; }\n.city-canvas { width: 100%; aspect-ratio: 16 / 10; border-radius: 12px; display: block; cursor: grab; touch-action: none; outline: none; }\n.city-canvas.dragging { cursor: grabbing; }\n.city-canvas:focus-visible { box-shadow: 0 0 0 2px var(--blue); }\n.tiles.four { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n.tools { display: flex; flex-direction: column; gap: 3px; }\n.tool {\n  display: flex; align-items: center; gap: 10px; background: none; border: 1px solid transparent; border-radius: 10px;\n  padding: 6px 8px; cursor: pointer; text-align: left;\n}\n.tool:hover { background: rgba(255, 255, 255, 0.04); }\n.tool.on { background: var(--card-raised); border-color: var(--purple); }\n.tool i { width: 16px; height: 16px; border-radius: 4px; flex: none; }\n.tool span { flex: 1; font-size: 0.92rem; }\n.tool small { color: var(--text3); font-size: 0.78rem; }\n.city-grid { display: grid; gap: 3px; margin-top: 8px; max-width: 260px; }\n.cell { aspect-ratio: 1; border: 2px solid transparent; border-radius: 5px; cursor: pointer; color: var(--green); font-size: 0.7rem; padding: 0; }\n.cell.sel { border-color: #fff; }\n\n/* ---------- Strategie-Labor ---------- */\n.matrix { display: grid; grid-template-columns: auto 1fr 1fr; gap: 8px; margin: 14px 0; max-width: 560px; }\n.m-head { font-size: 0.82rem; color: var(--text2); display: flex; flex-direction: column; justify-content: center; padding: 4px 8px; }\n.m-head b { color: var(--text); }\n.m-cell { background: var(--card-raised); border-radius: 12px; padding: 16px; text-align: center; font-size: 1.2rem; display: flex; flex-direction: column; align-items: center; }\n.m-cell.nash { background: var(--purple); box-shadow: 0 6px 18px rgba(140, 94, 245, 0.35); }\n.m-cell small { font-size: 0.72rem; margin-top: 2px; }\n.history { display: flex; flex-wrap: wrap; gap: 3px; margin: 6px 0; align-items: center; }\n.chip { width: 22px; height: 22px; border-radius: 6px; background: var(--card-raised); display: grid; place-items: center; font-size: 0.75rem; }\n.chip.coop { color: var(--green); }\n.sep { width: 8px; }\n\n/* ---------- Assistent ---------- */\n.chat { height: 380px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding: 4px; margin-bottom: 12px; }\n.bubble { max-width: 75%; padding: 10px 14px; border-radius: 18px; line-height: 1.45; font-size: 0.95rem; }\n.bubble.bot { background: var(--card-raised); align-self: flex-start; border-bottom-left-radius: 6px; }\n.bubble.me { background: var(--blue); align-self: flex-end; border-bottom-right-radius: 6px; }\n.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }\n.chip-btn {\n  background: var(--card-raised); border: 1px solid var(--card-border); border-radius: 999px; padding: 7px 12px;\n  cursor: pointer; font-size: 0.85rem; color: var(--text2);\n}\n.chip-btn:hover { color: var(--text); }\n.chip-btn.on { background: rgba(140, 94, 245, 0.25); border-color: var(--purple); color: #fff; }\n\n/* ---------- Dialoge (Sheets) ---------- */\n.sheet-backdrop {\n  position: fixed; inset: 0; z-index: 50; background: rgba(3, 5, 18, 0.6); backdrop-filter: blur(6px);\n  display: grid; place-items: center; padding: 20px; animation: fade 0.18s ease;\n}\n.sheet {\n  background: var(--card); border: 1px solid var(--card-border); border-radius: 22px; padding: 22px;\n  width: min(520px, 100%); max-height: calc(100vh - 40px); overflow-y: auto;\n  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5); animation: rise 0.22s ease;\n}\n.sheet-text { color: var(--text2); margin-bottom: 8px; }\n.sheet-backdrop.fullscreen { background: linear-gradient(180deg, var(--bg-top), var(--bg-bottom)); backdrop-filter: none; }\n.sheet-backdrop.fullscreen .sheet { background: transparent; border: 0; box-shadow: none; width: min(620px, 100%); }\n.onb { text-align: left; }\n.onb h1 { text-align: center; font-size: 2rem; }\n.onb > .subtitle { text-align: center; margin-bottom: 18px; }\n@keyframes fade { from { opacity: 0; } }\n@keyframes rise { from { transform: translateY(24px); opacity: 0; } }\n\n#toast {\n  position: fixed; left: 50%; bottom: 28px; transform: translate(-50%, 30px); opacity: 0; z-index: 60;\n  background: var(--card-raised); border: 1px solid var(--card-border); border-radius: 999px; padding: 10px 18px;\n  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4); transition: all 0.25s ease; pointer-events: none; font-weight: 600; max-width: 90vw;\n}\n#toast.show { opacity: 1; transform: translate(-50%, 0); }\n#toast.ok { border-color: rgba(92, 219, 168, 0.5); }\n#toast.warn { border-color: rgba(255, 199, 89, 0.6); color: #ffe2a8; }\n\n/* ---------- Scrollbalken ---------- */\n::-webkit-scrollbar { width: 10px; height: 10px; }\n::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.12); border-radius: 999px; border: 2px solid transparent; background-clip: content-box; }\n::-webkit-scrollbar-track { background: transparent; }\n\n/* ---------- Mittlere Breite ---------- */\n@media (max-width: 1050px) {\n  .grid2, .grid2.wide-left, .grid2.wide-right, .grid3, .grid3.wide-mid { grid-template-columns: 1fr; }\n  .opts { grid-template-columns: 1fr; }\n}\n\n/* =====================================================================\n   NEU: Querformat, Laufband, Tabellen, Nachrichten, Anlegerprofil\n   ===================================================================== */\n\n/* ---------- Logo ---------- */\n.mono-logo { font-weight: 800; font-size: 0.95rem; letter-spacing: 0.02em; color: #fff; }\n.brand-icon.big .mono-logo { font-size: 1.6rem; }\n.brand-name { letter-spacing: -0.01em; }\n\n/* ---------- Laufband mit Live-Kursen ---------- */\n#ticker {\n  position: sticky; top: 50px; z-index: 4; height: 34px; overflow: hidden; white-space: nowrap;\n  background: rgba(10, 12, 18, 0.9); border-bottom: 1px solid var(--card-border); font-size: 0.82rem;\n  mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent);\n}\n.ticker-track { display: inline-flex; gap: 34px; padding: 8px 0; animation: ticker 70s linear infinite; }\n#ticker:hover .ticker-track { animation-play-state: paused; }\n.tick { font-variant-numeric: tabular-nums; color: var(--text2); }\n.tick b { color: var(--text); margin-right: 4px; }\n@keyframes ticker { to { transform: translateX(-50%); } }\n\n/* ---------- Diagramme: Maus-Info ---------- */\n.chart-wrap { position: relative; }\n.chart .cross { stroke: rgba(255, 255, 255, 0.35); stroke-width: 1; stroke-dasharray: 3 3; }\n.chart .cross-dot { stroke: var(--bg-top); stroke-width: 2; }\n.chart-tip {\n  position: absolute; top: 6px; left: 0; transform: translateX(14px); pointer-events: none; opacity: 0;\n  background: rgba(16, 19, 28, 0.96); border: 1px solid var(--card-border); border-radius: 10px; padding: 8px 10px;\n  font-size: 0.8rem; min-width: 170px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5); transition: opacity 0.1s; z-index: 3;\n}\n.chart-tip.on { opacity: 1; }\n.chart-tip.flip { transform: translateX(calc(-100% - 14px)); }\n.tip-h { color: var(--text3); margin-bottom: 4px; }\n.tip-row { display: grid; grid-template-columns: 10px 1fr auto; gap: 8px; align-items: center; padding: 1px 0; }\n.tip-row i { width: 8px; height: 8px; border-radius: 2px; }\n.tip-row b { font-variant-numeric: tabular-nums; }\n.chart-foot { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-top: 8px; font-size: 0.88rem; }\n.chart-foot .toggle-row { padding: 0; gap: 10px; font-size: 0.85rem; color: var(--text2); }\n.card-head .trailing .segmented button { padding: 4px 10px; font-size: 0.8rem; }\n.price-head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }\n\n/* ---------- Depot-Heatmap ---------- */\n.heatmap { display: flex; flex-wrap: wrap; gap: 6px; }\n.hm {\n  border: 0; border-radius: 10px; min-height: 74px; padding: 10px; cursor: pointer; text-align: left;\n  display: flex; flex-direction: column; justify-content: space-between; color: #fff;\n}\n.hm b { font-size: 0.95rem; }\n.hm span { font-variant-numeric: tabular-nums; font-weight: 650; }\n.hm small { opacity: 0.75; font-size: 0.72rem; }\n.hm:hover { filter: brightness(1.15); }\n\n/* ---------- Positions-Tabelle ---------- */\n.table-wrap { overflow-x: auto; margin: 0 -4px; }\n.ptable { width: 100%; border-collapse: collapse; font-size: 0.9rem; font-variant-numeric: tabular-nums; }\n.ptable th { text-align: left; font-weight: 600; color: var(--text3); font-size: 0.78rem; padding: 0 8px 8px; white-space: nowrap; border-bottom: 1px solid var(--card-border); }\n.ptable th.r, .ptable td.r { text-align: right; }\n.th { background: none; border: 0; color: inherit; font: inherit; cursor: pointer; padding: 2px 0; }\n.th.on, .th:hover { color: var(--text); }\n.ptable td { padding: 9px 8px; border-bottom: 1px solid var(--card-border); white-space: nowrap; }\n.ptable td small { display: block; color: var(--text3); font-size: 0.74rem; margin-left: 18px; }\n.ptable tr.click { cursor: pointer; }\n.ptable tr.click:hover td { background: rgba(255, 255, 255, 0.025); }\n.ptable tfoot td { border-bottom: 0; padding-top: 12px; }\n.ptable .spark { width: 90px; height: 26px; vertical-align: middle; }\n.wbar { display: inline-block; width: 46px; height: 5px; border-radius: 3px; background: rgba(255, 255, 255, 0.08); margin-right: 8px; vertical-align: middle; overflow: hidden; }\n.wbar > div { height: 100%; background: var(--accent); }\n\n/* ---------- Kennzahlen, Rebalancing, Korrelation, Sparpläne ---------- */\n.metric { padding: 7px 0; border-bottom: 1px solid var(--card-border); }\n.metric:last-child { border-bottom: 0; }\n.metric .row { padding: 0; }\n.rebal { padding: 6px 0; }\n.rebal .row { padding: 0 0 4px; font-size: 0.9rem; }\n.dual { position: relative; height: 8px; background: rgba(255, 255, 255, 0.06); border-radius: 4px; }\n.dual .now { height: 100%; border-radius: 4px; opacity: 0.9; }\n.goalmark { position: absolute; top: -4px; width: 2px; height: 16px; background: #fff; border-radius: 1px; box-shadow: 0 0 6px rgba(255, 255, 255, 0.6); }\n.corr { display: grid; gap: 3px; font-size: 0.75rem; margin-bottom: 8px; }\n.corr-h { color: var(--text3); text-align: center; align-self: end; padding-bottom: 2px; }\n.corr-h.left { text-align: left; align-self: center; }\n.corr-c { border-radius: 6px; text-align: center; padding: 9px 0; font-variant-numeric: tabular-nums; color: #fff; }\n.input.mini { width: 84px; min-width: 0; flex: none; padding: 6px 8px; text-align: right; }\n.plan { border-bottom: 1px solid var(--card-border); }\n.plan .right { display: flex; align-items: center; gap: 6px; }\n\n/* ---------- Echte Marktdaten ---------- */\n.mk-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }\n.mk-search { flex: 1; min-width: 180px; width: auto; }\n.mk-status { display: flex; align-items: center; gap: 6px; font-size: 0.8rem; }\n.mk-bar .btn.round { width: 34px; height: 34px; display: grid; place-items: center; }\n.mk-bar .btn .ic { width: 16px; height: 16px; }\n.mk-results { display: flex; flex-wrap: wrap; gap: 6px; margin: -4px 0 12px; }\n.mk-results .chip-btn { color: var(--text); }\n.grid2.wide-right { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.4fr); margin-bottom: 0; }\n.mk-grid .list { max-height: 520px; overflow-y: auto; }\n.mk-row.on { background: rgba(91, 140, 255, 0.1); border-radius: 10px; }\n.mk-row { gap: 10px; }\n.mk-row .num { min-width: 0; white-space: nowrap; }\n.mk-row .chg { min-width: 74px; }\n.mk-row .spark { width: 64px; }\n.mk-row b { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.mk-row small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.mk-x { background: none; border: 0; color: var(--text3); cursor: pointer; padding: 4px 6px; font-size: 0.9rem; }\n.mk-x:hover { color: var(--red); }\n.mk-head { display: flex; align-items: flex-start; gap: 10px; }\n.mk-name { font-size: 1.1rem; }\n.mk-empty { padding: 40px 10px; text-align: center; }\n.mk-tiles { grid-template-columns: repeat(4, minmax(0, 1fr)); margin: 10px 0 8px; }\n.mk-tiles .tile { background: var(--card-raised); padding: 10px 12px; }\n.mk-tiles .tile-value { font-size: 1.05rem; }\n\n/* ---------- Nachrichten ---------- */\n.toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; position: sticky; top: 96px; z-index: 3; }\n.toolbar .search { flex: 1; min-width: 200px; width: auto; }\n.toolbar .btn .ic { width: 16px; height: 16px; vertical-align: -3px; }\n.news-status { width: 100%; font-size: 0.82rem; color: var(--text2); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\n.live-pill { background: rgba(61, 220, 151, 0.15); color: var(--green); border: 1px solid rgba(61, 220, 151, 0.4); border-radius: 999px; padding: 1px 8px; font-size: 0.68rem; font-weight: 800; letter-spacing: 0.06em; }\n.badge-demo { background: rgba(255, 199, 89, 0.12); color: var(--yellow); border-radius: 999px; padding: 1px 8px; font-size: 0.68rem; font-weight: 800; }\n.news-card { background: var(--card); border: 1px solid var(--card-border); border-radius: 14px; padding: 14px 16px; margin-bottom: 10px; }\n.news-card:hover { border-color: rgba(91, 140, 255, 0.35); }\n.news-meta { display: flex; align-items: center; gap: 6px; font-size: 0.8rem; color: var(--text2); flex-wrap: wrap; }\n.news-meta > i { width: 8px; height: 8px; border-radius: 50%; flex: none; }\n.news-title { font-size: 1.08rem; font-weight: 650; margin: 8px 0 4px; line-height: 1.35; }\n.news-title a, .news a { color: var(--text); text-decoration: none; }\n.news-title a:hover, .news a:hover { color: var(--sky); text-decoration: underline; }\n.news-sum { color: var(--text2); font-size: 0.92rem; }\n.news-mean { font-size: 0.88rem; color: var(--text2); background: rgba(184, 173, 255, 0.06); border-radius: 10px; padding: 8px 10px; margin-top: 8px; }\n.affects { font-size: 0.82rem; color: var(--text2); margin-top: 8px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }\n.pill { background: var(--card-raised); border: 1px solid var(--card-border); border-radius: 999px; padding: 2px 9px; font-size: 0.74rem; color: var(--text2); }\n.pill.en { color: var(--sky); }\n.pill.topic { cursor: pointer; font: inherit; font-size: 0.74rem; }\n.pill.topic:hover { color: var(--text); border-color: var(--purple); }\n.mood-bar { display: flex; height: 12px; border-radius: 6px; overflow: hidden; margin: 4px 0 8px; background: rgba(255, 255, 255, 0.06); }\n.mood-bar .g { background: var(--green); } .mood-bar .n { background: var(--gray); opacity: 0.5; } .mood-bar .r { background: var(--red); }\n.topic-row { display: grid; grid-template-columns: 1fr 90px 26px; align-items: center; gap: 8px; width: 100%; background: none; border: 0; padding: 5px 4px; border-radius: 8px; cursor: pointer; font-size: 0.88rem; text-align: left; }\n.topic-row:hover, .topic-row.on { background: rgba(140, 94, 245, 0.14); }\n.topic-row b { text-align: right; font-variant-numeric: tabular-nums; }\n.tbar { height: 6px; border-radius: 3px; background: rgba(255, 255, 255, 0.06); overflow: hidden; }\n.tbar > div { height: 100%; background: var(--accent); }\n\n/* ---------- Anlegerprofil ---------- */\n.quiz { padding: 22px; }\n.quiz-top { display: flex; align-items: center; gap: 8px; }\n.quiz-q { font-size: 1.5rem; line-height: 1.3; margin: 18px 0 14px; }\n.opts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n.opt {\n  display: flex; align-items: center; gap: 12px; text-align: left; background: var(--card-raised); border: 1px solid var(--card-border);\n  border-radius: 14px; padding: 14px; cursor: pointer; font-size: 0.98rem; transition: border-color 0.15s, transform 0.08s;\n}\n.opt:hover { border-color: var(--purple); }\n.opt:active { transform: scale(0.98); }\n.opt.on { border-color: var(--purple); background: rgba(140, 94, 245, 0.2); }\n.opt-k { width: 28px; height: 28px; border-radius: 8px; background: rgba(255, 255, 255, 0.07); display: grid; place-items: center; font-weight: 800; flex: none; font-size: 0.85rem; }\n.opt.on .opt-k { background: var(--accent); }\n.intro-psy { display: flex; gap: 20px; align-items: flex-start; }\n.big-emoji { font-size: 4rem; line-height: 1; }\n.radar { width: 100%; max-width: 420px; display: block; margin: 0 auto; }\n.radar-ring { fill: none; stroke: rgba(255, 255, 255, 0.08); }\n.radar-area { fill: rgba(140, 94, 245, 0.35); stroke: var(--purple); stroke-width: 2; }\n.radar-dot { fill: var(--lavender); }\n.radar-label { fill: var(--text2); font-size: 14px; }\n.type-card .card-head h3 { font-size: 1.3rem; }\n.kv { display: flex; flex-direction: column; gap: 2px; padding: 6px 0; border-bottom: 1px solid var(--card-border); }\n.kv span { font-size: 0.8rem; color: var(--text2); }\n.scroll-card { max-height: 440px; overflow-y: auto; }\n.rscale { display: grid; grid-template-columns: 90px 1fr 34px; align-items: center; gap: 10px; margin: 8px 0; font-size: 0.88rem; }\n.rtrack { height: 10px; border-radius: 5px; background: rgba(255, 255, 255, 0.06); overflow: hidden; }\n.rfill { height: 100%; border-radius: 5px; }\n.rscale b { text-align: right; }\n.lambda { display: flex; align-items: center; gap: 14px; margin-bottom: 8px; }\n.lambda-v { font-size: 2.4rem; font-weight: 800; background: var(--accent); -webkit-background-clip: text; background-clip: text; color: transparent; min-width: 70px; }\n.bias { background: rgba(255, 199, 89, 0.05); border: 1px solid rgba(255, 199, 89, 0.18); border-radius: 12px; padding: 10px 12px; margin-bottom: 10px; }\n.bias .btn { margin-top: 4px; }\n.rule { border-bottom: 1px solid var(--card-border); font-size: 0.92rem; }\n\n/* ---------- Hinweis im Hochformat ---------- */\n#rotate-hint { display: none; }\n@media (orientation: portrait) {\n  #rotate-hint {\n    display: flex; align-items: center; gap: 8px; position: fixed; left: 12px; right: 12px; top: 12px; z-index: 70;\n    background: rgba(140, 94, 245, 0.95); color: #fff; border-radius: 12px; padding: 10px 12px; font-size: 0.88rem;\n    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);\n  }\n  #rotate-hint span { font-size: 1.3rem; }\n  #rotate-hint button { margin-left: auto; background: none; border: 0; color: #fff; font-size: 1.1rem; cursor: pointer; }\n}\n\n/* ---------- Querformat: mittlere Breite → schmale Seitenleiste mit Symbolen ---------- */\n@media (max-width: 1360px) and (min-width: 761px) {\n  :root { --sidebar: 76px; }\n  #sidebar { padding: 12px 8px; align-items: center; }\n  .brand { padding: 4px 0 10px; }\n  .brand-text, .side-group, .side-text, .side-footer { display: none; }\n  .side-item { justify-content: center; padding: 9px; width: 52px; }\n  .side-icon .ic { width: 22px; height: 22px; }\n  .tiles.six { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n}\n@media (max-width: 1200px) {\n  .grid3, .grid3.wide-mid { grid-template-columns: 1fr 1fr; }\n  .grid-main { grid-template-columns: 1fr; }\n  .rail { position: static; }\n}\n\n/* ---------- Schmales Fenster: wie iPhone (Reiterleiste unten) ---------- */\n@media (max-width: 760px) {\n  #app { grid-template-columns: 1fr; grid-template-rows: 1fr auto; }\n  #sidebar {\n    position: fixed; inset: 0; z-index: 20; width: 100%; transform: translateX(-100%); padding-bottom: 84px;\n    transition: transform 0.25s ease; border-right: 0;\n  }\n  body.menu-open #sidebar { transform: none; }\n  #screen { padding: 4px 16px 30px; }\n  h1 { font-size: 1.8rem; }\n  .nav-menu { display: inline-flex; }\n  #tabbar {\n    display: grid; grid-template-columns: repeat(5, 1fr); z-index: 25;\n    background: var(--glass); backdrop-filter: blur(18px); border-top: 1px solid var(--card-border);\n    padding: 6px 4px 8px;\n  }\n  #tabbar button { background: none; border: 0; display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 0.68rem; color: var(--text3); cursor: pointer; }\n  #tabbar button .ic { width: 24px; height: 24px; }\n  #tabbar button.on { color: var(--sky); }\n  .list-row .spark, .list-row .chg { display: none; }\n  .tiles, .tiles.six, .tiles.four, .mk-tiles { grid-template-columns: 1fr 1fr; }\n  .tile-value { font-size: 1.15rem; }\n  #ticker { top: 50px; }\n  .toolbar, .rail { position: static; }\n  .intro-psy { flex-direction: column; }\n}\n";
// INVESTMIND_CSS_END
