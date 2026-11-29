/* =====================================================================
   DATEI 2 von 7:  main.js
   Der "Hauptprozess" von Electron: öffnet das App-Fenster, speichert
   deine Daten auf der Festplatte und schreibt Meldungen in die Konsole
   (das Terminal in VS Code) – wie die Konsole in Swift Playgrounds.
   Neu: holt echte Kapitalmarkt-Nachrichten aus kostenlosen Quellen.
   ===================================================================== */
"use strict";

const { app, BrowserWindow, ipcMain, shell, net } = require("electron");
const path = require("path");
const fs = require("fs");

// Eigener Datenordner "Corporate State" (auch wenn die App in Electron Fiddle läuft)
app.setPath("userData", path.join(app.getPath("appData"), "Corporate State"));
const DATA_FILE = () => path.join(app.getPath("userData"), "corporate-state-daten.json");

// Daten aus der Zeit, als die App noch "InvestMind" hieß, einmalig übernehmen
function migrateOldData() {
  if (fs.existsSync(DATA_FILE())) return;
  for (const dir of ["InvestMind", "investmind"]) {
    const old = path.join(app.getPath("appData"), dir, "investmind-daten.json");
    if (fs.existsSync(old)) {
      fs.mkdirSync(path.dirname(DATA_FILE()), { recursive: true });
      fs.copyFileSync(old, DATA_FILE());
      log("Alte InvestMind-Daten übernommen aus: " + old);
      return;
    }
  }
}

function log(text) {
  const time = new Date().toLocaleTimeString("de-DE");
  console.log(`[${time}] ${text}`);
}

// ---------------------------------------------------------------------
// Speichern und Laden (wird von preload.js aufgerufen)
// ---------------------------------------------------------------------
ipcMain.handle("daten:laden", () => {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE(), "utf8"));
  } catch {
    return null; // erster Start: noch keine Daten
  }
});

ipcMain.handle("daten:speichern", (_event, data) => {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE()), { recursive: true });
    fs.writeFileSync(DATA_FILE(), JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch (err) {
    log("Fehler beim Speichern: " + err.message);
    return false;
  }
});

ipcMain.handle("daten:pfad", () => DATA_FILE());

// ---------------------------------------------------------------------
// Nachrichten: kostenlose Quellen (ohne Anmeldung)
// Der Hauptprozess lädt die Feeds, weil Webseiten im Fenster aus
// Sicherheitsgründen keine fremden Server abfragen dürfen (CORS/CSP).
// ---------------------------------------------------------------------
const NEWS_SOURCES = [
  { id: "tagesschau", name: "tagesschau.de", region: "DE", type: "tagesschau",
    url: "https://www.tagesschau.de/api2u/news/?ressort=wirtschaft" },
  { id: "gn-de", name: "Google News · Börse", region: "DE", type: "rss",
    url: "https://news.google.com/rss/search?q=B%C3%B6rse%20OR%20DAX%20OR%20Aktien%20when%3A2d&hl=de&gl=DE&ceid=DE%3Ade" },
  { id: "gn-welt", name: "Google News · Weltmärkte", region: "WELT", type: "rss",
    url: "https://news.google.com/rss/search?q=Wall%20Street%20OR%20Weltb%C3%B6rsen%20OR%20Notenbank%20OR%20Fed%20when%3A2d&hl=de&gl=DE&ceid=DE%3Ade" },
  { id: "cnbc", name: "CNBC Markets", region: "WELT", type: "rss", lang: "en",
    url: "https://www.cnbc.com/id/100003114/device/rss/rss.html" },
  { id: "marketwatch", name: "MarketWatch", region: "WELT", type: "rss", lang: "en",
    url: "https://feeds.content.dowjones.io/public/rss/mw_topstories" },
];
const NEWS_CACHE_MS = 10 * 60 * 1000;   // höchstens alle 10 Minuten neu laden
let newsCache = null;

function decodeEntities(s) {
  return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}
function decodeXml(s) {
  let t = String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  for (let i = 0; i < 2; i++) t = decodeEntities(t).replace(/<[^>]*>/g, " ");   // manche Feeds sind doppelt codiert
  return t.replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1").trim();
}
function xmlTag(xml, name) {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1] : "";
}
function cut(text, n) { return text.length > n ? text.slice(0, n - 1).replace(/\s+\S*$/, "") + " …" : text; }
function safeLink(url) { return /^https:\/\//i.test(url || "") ? url : ""; }

/** RSS 2.0 und Atom in einheitliche Meldungen umwandeln */
function parseFeed(xml, src) {
  const items = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const b of blocks) {
    let title = decodeXml(xmlTag(b, "title"));
    const sourceName = decodeXml(xmlTag(b, "source")) || src.name;
    // Google News hängt " - Quelle" an den Titel
    if (sourceName && title.endsWith(" - " + sourceName)) title = title.slice(0, -(sourceName.length + 3));
    let link = decodeXml(xmlTag(b, "link"));
    if (!link) { const m = b.match(/<link[^>]*href="([^"]+)"/i); link = m ? m[1] : ""; }
    const date = new Date(decodeXml(xmlTag(b, "pubDate") || xmlTag(b, "published") || xmlTag(b, "updated") || xmlTag(b, "dc:date")));
    let summary = decodeXml(xmlTag(b, "description") || xmlTag(b, "summary"));
    if (summary.startsWith(title)) summary = summary.slice(title.length).trim();
    if (summary === sourceName || summary.length < 12) summary = "";
    if (!title || !safeLink(link)) continue;
    items.push({ title, summary: cut(summary, 260), link, source: sourceName, region: src.region, lang: src.lang || "de",
      date: isNaN(date) ? new Date().toISOString() : date.toISOString() });
  }
  return items;
}
function parseTagesschau(json, src) {
  return (json.news || []).filter((n) => safeLink(n.shareURL || n.detailsweb)).map((n) => ({
    title: (n.topline ? n.topline + ": " : "") + n.title,
    summary: cut(n.firstSentence || "", 260),
    link: n.shareURL || n.detailsweb, source: src.name, region: src.region, lang: "de",
    date: new Date(n.date || Date.now()).toISOString(),
    image: n.teaserImage && n.teaserImage.imageVariants ? (n.teaserImage.imageVariants["16x9-256"] || "") : "",
  }));
}
function parseFinnhub(list, src) {
  return (Array.isArray(list) ? list : []).filter((n) => safeLink(n.url)).map((n) => ({
    title: n.headline, summary: cut(n.summary || "", 260), link: n.url, source: n.source || src.name,
    region: "WELT", lang: "en", date: new Date((n.datetime || 0) * 1000).toISOString(),
  }));
}

async function fetchText(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const doFetch = net && net.fetch ? net.fetch.bind(net) : fetch;   // net.fetch nutzt die Proxy-Einstellungen des Systems
    const res = await doFetch(url, { signal: ctrl.signal, headers: { "User-Agent": "Mozilla/5.0 (CorporateState Lern-App)", "Accept": "application/rss+xml, application/xml, application/json, */*" } });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function loadNews({ force = false, finnhubKey = "" } = {}) {
  if (!force && newsCache && Date.now() - newsCache.time < NEWS_CACHE_MS && newsCache.key === finnhubKey) return newsCache.result;
  const sources = NEWS_SOURCES.slice();
  if (/^[a-z0-9]{10,64}$/i.test(finnhubKey)) {
    sources.push({ id: "finnhub", name: "Finnhub", region: "WELT", type: "finnhub", url: "https://finnhub.io/api/v1/news?category=general&token=" + finnhubKey });
  }
  const results = await Promise.allSettled(sources.map(async (src) => {
    const text = await fetchText(src.url);
    if (src.type === "tagesschau") return parseTagesschau(JSON.parse(text), src);
    if (src.type === "finnhub") return parseFinnhub(JSON.parse(text), src);
    return parseFeed(text, src);
  }));
  const seen = new Set();
  const items = [];
  const status = sources.map((src, i) => {
    const r = results[i];
    if (r.status === "fulfilled") {
      for (const it of r.value) {
        const key = it.title.toLowerCase().replace(/[^a-z0-9äöüß]/g, "").slice(0, 60);
        if (seen.has(key)) continue;
        seen.add(key);
        items.push(it);
      }
      return { id: src.id, name: src.name, region: src.region, ok: true, count: r.value.length };
    }
    return { id: src.id, name: src.name, region: src.region, ok: false, error: String(r.reason && r.reason.message || r.reason) };
  });
  items.sort((a, b) => (b.date > a.date ? 1 : -1));
  const result = { items: items.slice(0, 120), sources: status, fetchedAt: new Date().toISOString() };
  const okCount = status.filter((s) => s.ok).length;
  log(`Nachrichten geladen: ${result.items.length} Meldungen aus ${okCount} von ${status.length} Quellen.`);
  for (const s of status) if (!s.ok) log(`  Quelle nicht erreichbar: ${s.name} (${s.error})`);
  if (okCount) newsCache = { time: Date.now(), key: finnhubKey, result };
  return result;
}

ipcMain.handle("news:laden", (_event, options) => loadNews(options || {}));


// ---------------------------------------------------------------------
// Das App-Fenster – im Querformat (16:10, wie ein Laptop- oder iPad-Bildschirm quer)
// ---------------------------------------------------------------------
function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 390,
    minHeight: 600,
    title: "Corporate State",
    backgroundColor: "#06070b",
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.loadFile(path.join(__dirname, "index.html"));

  win.once("ready-to-show", () => {
    win.show();
    log("App-Fenster ist offen (1440 × 900, Querformat, Dunkelmodus).");
    log("Daten werden gespeichert in: " + DATA_FILE());
  });

  // Meldungen aus der App (console.log in app.js) hier im Terminal anzeigen
  win.webContents.on("console-message", (event, levelOld, messageOld, lineOld, sourceOld) => {
    const message = event.message ?? messageOld;
    const level = event.level ?? levelOld;
    const line = event.lineNumber ?? lineOld;
    const source = path.basename(String(event.sourceId ?? sourceOld ?? ""));
    const isError = level === "error" || level === 3;
    const isWarning = level === "warning" || level === 2;
    const prefix = isError ? "FEHLER" : isWarning ? "Warnung" : "App";
    const where = isError && source ? ` (${source}, Zeile ${line})` : "";
    log(`${prefix}: ${message}${where}`);
  });

  win.webContents.on("render-process-gone", (_e, details) => {
    log("Die Oberfläche wurde beendet: " + details.reason);
  });

  // Externe Links im normalen Browser öffnen, nicht in der App
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });
}

app.whenReady().then(() => {
  console.log("");
  console.log("  ◆ Corporate State  –  Lernen · Simulieren · Investieren");
  console.log("  ───────────────────────────────────────────────");
  console.log(`  Electron ${process.versions.electron} · Chromium ${process.versions.chrome} · Node ${process.versions.node}`);
  console.log("  Kurse und Kennzahlen sind Demodaten, Nachrichten sind echt. Keine Anlageberatung.");
  console.log("  Beenden: Fenster schließen oder hier Strg + C drücken.");
  console.log("");
  migrateOldData();
  log("Starte App …");
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  log("Fenster geschlossen – App wird beendet.");
  if (process.platform !== "darwin") app.quit();
});
