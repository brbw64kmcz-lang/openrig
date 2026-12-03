/* =====================================================================
   DATEI 2 von 7:  main.js
   Der "Hauptprozess" von Electron: öffnet das App-Fenster, speichert
   deine Daten auf der Festplatte und schreibt Meldungen in die Konsole
   (das Terminal in VS Code) – wie die Konsole in Swift Playgrounds.
   Neu: holt echte Kapitalmarkt-Nachrichten und echte Kurse aus kostenlosen Quellen.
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
// Echte Marktdaten: Yahoo Finance (ohne Anmeldung), Krypto-Ersatz: CoinGecko
// ---------------------------------------------------------------------
const MARKET_CACHE_MS = 5 * 60 * 1000;
const marketCache = new Map();
const MARKET_RANGES = { "1M": ["1mo", "1d", 30], "6M": ["6mo", "1d", 180], "1J": ["1y", "1d", 365], "5J": ["5y", "1wk", 1825] };
const GECKO_IDS = { "BTC-EUR": "bitcoin", "ETH-EUR": "ethereum" };
const SYMBOL_RE = /^[A-Za-z0-9.\-=^]{1,20}$/;

function dayChangeOf(series, price) {
  if (series.length < 2) return 0;
  const last = series[series.length - 1];
  const sameDay = new Date(last[0]).toDateString() === new Date().toDateString() || Math.abs(last[1] - price) < 1e-9;
  const prev = sameDay ? series[series.length - 2][1] : last[1];
  return prev ? price / prev - 1 : 0;
}

async function yahooChart(symbol, rangeKey) {
  const [range, interval] = MARKET_RANGES[rangeKey] || MARKET_RANGES["1J"];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false`;
  const j = JSON.parse(await fetchText(url));
  const r = j.chart && j.chart.result && j.chart.result[0];
  if (!r) throw new Error((j.chart && j.chart.error && j.chart.error.description) || "keine Daten");
  const m = r.meta || {};
  const closes = (r.indicators && r.indicators.quote && r.indicators.quote[0] && r.indicators.quote[0].close) || [];
  const series = (r.timestamp || []).map((t, i) => [t * 1000, closes[i]]).filter((p) => typeof p[1] === "number" && isFinite(p[1]));
  if (!series.length) throw new Error("keine Kurse");
  const price = typeof m.regularMarketPrice === "number" ? m.regularMarketPrice : series[series.length - 1][1];
  return {
    symbol: m.symbol || symbol, name: m.longName || m.shortName || symbol, currency: m.currency || "", exchange: m.fullExchangeName || m.exchangeName || "",
    price, dayChange: dayChangeOf(series, price), high52: m.fiftyTwoWeekHigh || null, low52: m.fiftyTwoWeekLow || null,
    time: m.regularMarketTime ? m.regularMarketTime * 1000 : series[series.length - 1][0], series, source: "Yahoo Finance",
  };
}

async function geckoChart(symbol, rangeKey) {
  const id = GECKO_IDS[symbol];
  const days = (MARKET_RANGES[rangeKey] || MARKET_RANGES["1J"])[2];
  const j = JSON.parse(await fetchText(`https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=eur&days=${days}`));
  const series = (j.prices || []).filter((p) => isFinite(p[1]));
  if (!series.length) throw new Error("keine Kurse");
  const last = series[series.length - 1];
  const dayAgo = series.slice().reverse().find((p) => p[0] <= last[0] - 86400000) || series[0];
  return { symbol, name: id === "bitcoin" ? "Bitcoin" : "Ethereum", currency: "EUR", exchange: "CoinGecko", price: last[1],
    dayChange: dayAgo[1] ? last[1] / dayAgo[1] - 1 : 0, high52: null, low52: null, time: last[0], series, source: "CoinGecko" };
}

async function loadQuote(symbol, rangeKey, force) {
  const key = symbol + "|" + rangeKey;
  const hit = marketCache.get(key);
  if (!force && hit && Date.now() - hit.time < MARKET_CACHE_MS) return hit.data;
  let data;
  try {
    data = await yahooChart(symbol, rangeKey);
  } catch (err) {
    if (!GECKO_IDS[symbol]) throw err;
    data = await geckoChart(symbol, rangeKey);
  }
  marketCache.set(key, { time: Date.now(), data });
  return data;
}

ipcMain.handle("markt:laden", async (_event, { symbols = [], range = "1J", force = false } = {}) => {
  const list = [...new Set(symbols)].filter((s) => SYMBOL_RE.test(s)).slice(0, 30);
  const res = await Promise.allSettled(list.map((s) => loadQuote(s, range, force)));
  const items = [], errors = [];
  res.forEach((r, i) => (r.status === "fulfilled" ? items.push(r.value) : errors.push({ symbol: list[i], error: String(r.reason && r.reason.message || r.reason) })));
  log(`Marktdaten (${range}): ${items.length} von ${list.length} Kursen geladen.` + (errors.length ? ` Fehlt: ${errors.map((e) => e.symbol).join(", ")}` : ""));
  return { items, errors, fetchedAt: new Date().toISOString() };
});

ipcMain.handle("markt:suche", async (_event, query) => {
  const q = String(query || "").trim().slice(0, 40);
  if (!q) return [];
  const j = JSON.parse(await fetchText(`https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=8&newsCount=0&lang=de-DE&region=DE`));
  return (j.quotes || []).filter((x) => x.symbol && SYMBOL_RE.test(x.symbol)).map((x) => ({
    symbol: x.symbol, name: x.longname || x.shortname || x.symbol, exchange: x.exchDisp || x.exchange || "", type: x.typeDisp || x.quoteType || "",
  }));
});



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
