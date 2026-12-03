/* =====================================================================
   DATEI 5 von 7:  engines.js
   Inhalt: Daten (Assets, Kurse, Nachrichten, Lerninhalte) und alle
   Rechenkerne (Simulation, Black-Scholes, Blockchain, Stadtmodell,
   Spieltheorie). Hier gibt es KEINE Oberfläche – nur Logik.
   ===================================================================== */
"use strict";

const APP_NAME = "Corporate State";
const APP_CLAIM = "Lernen · Simulieren · Investieren";

// ---------------------------------------------------------------------
// Farben (Blau, Lila, Grau, Weiß) – identisch zu Theme.swift
// ---------------------------------------------------------------------
const C = {
  blue: "#4d7dff", purple: "#8c5ef5", lavender: "#b8adff", sky: "#73bfff",
  gray: "#8c96b3", text: "#ffffff", text2: "#a8b3d4", text3: "#7a85a8",
  green: "#5cdba8", red: "#ff7380", yellow: "#ffc759", card: "#10131c", card2: "#171b27",
};

const CLASS_COLORS = {
  "Aktien & ETFs": C.blue, "Immobilien": C.purple, "Krypto": C.sky, "Rohstoffe": C.lavender,
  "Alternative": "#5966d9", "Anleihen": "#9e85e6", "Cash": C.gray,
};

// ---------------------------------------------------------------------
// Formatierung (deutsches Format: 1.234,56 €)
// ---------------------------------------------------------------------
function fmtNum(v, digits = 2) {
  if (!isFinite(v)) v = 0;
  return v.toLocaleString("de-DE", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
function fmtEur(v, digits = 0) { return fmtNum(v, digits) + " €"; }
function fmtPct(v, digits = 1, sign = false) {
  const body = fmtNum(v * 100, digits) + " %";
  return sign && v > 0 ? "+" + body : body;
}
function fmtCompact(v) {
  if (Math.abs(v) >= 1e6) return fmtNum(v / 1e6, 1) + " Mio.";
  if (Math.abs(v) >= 1e3) return fmtNum(v / 1e3, 0) + " Tsd.";
  return fmtNum(v, 0);
}

// ---------------------------------------------------------------------
// Zufall mit Startwert (gleiche Ergebnisse bei gleichem Startwert)
// ---------------------------------------------------------------------
function makeRng(seed) {
  let s = seed >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rnd.gauss = () => {
    let u = 0;
    while (u === 0) u = rnd();
    const v = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  return rnd;
}

// ---------------------------------------------------------------------
// Werte und Assets
// ---------------------------------------------------------------------
const VALUES = ["Nachhaltigkeit", "Soziale Verantwortung", "Technologie & Innovation",
  "Sicherheit", "Regelmäßiges Einkommen", "Schnell verfügbar"];

const VALUE_EXPLAIN = {
  "Nachhaltigkeit": "Wie umwelt- und klimafreundlich ist das Asset?",
  "Soziale Verantwortung": "Wie fair sind Arbeitsbedingungen und Unternehmensführung?",
  "Technologie & Innovation": "Wie stark profitiert das Asset von neuen Technologien?",
  "Sicherheit": "Wie gering sind Schwankungen und Verlustrisiko?",
  "Regelmäßiges Einkommen": "Wie viel laufender Ertrag (Miete, Dividende, Zins) fließt?",
  "Schnell verfügbar": "Wie schnell kann ich es ohne Abschlag verkaufen?",
};

// id, Name, Symbol, Klasse, Beschreibung, Preis, erw. Rendite, Schwankung, Ertrag, Risiko 1–7,
// Punktzahlen je Wert (Reihenfolge wie VALUES), Begründungen, Pflichtkurs
const ASSET_SPECS = [
  ["world-etf", "Welt-Aktien-ETF", "WELT", "Aktien & ETFs", "Rund 1.500 große Unternehmen aus 23 Industrieländern.",
    98.40, 0.07, 0.15, 0.018, 4, [0.45, 0.55, 0.60, 0.55, 0.35, 0.95],
    { "Nachhaltigkeit": "Enthält auch Öl-, Gas- und Rüstungsunternehmen. ESG-Varianten schließen diese aus." }, null],
  ["usa500", "USA-500-ETF", "U500", "Aktien & ETFs", "Die 500 größten börsennotierten US-Unternehmen.",
    512.30, 0.075, 0.16, 0.013, 4, [0.35, 0.50, 0.75, 0.50, 0.30, 0.95],
    { "Technologie & Innovation": "Hoher Anteil großer Technologiekonzerne." }, null],
  ["clean", "Clean-Energy-ETF", "CLEN", "Aktien & ETFs", "Unternehmen aus Solar, Wind, Speicher und Netzen.",
    8.12, 0.06, 0.30, 0.012, 5, [0.92, 0.65, 0.80, 0.30, 0.25, 0.90],
    { "Nachhaltigkeit": "Direkter Beitrag zur Energiewende.", "Sicherheit": "Stark schwankend, abhängig von Zinsen." }, null],
  ["green-bond", "Green-Bond-ETF", "GRBD", "Anleihen", "Anleihen, deren Erlöse in Klimaprojekte fließen.",
    46.20, 0.03, 0.06, 0.028, 2, [0.85, 0.65, 0.30, 0.85, 0.60, 0.85],
    { "Nachhaltigkeit": "Mittelverwendung ist zweckgebunden und wird berichtet." }, null],
  ["gov-bond", "Euro-Staatsanleihen", "EGOV", "Anleihen", "Anleihen von Euro-Staaten mit guter Bonität.",
    101.30, 0.025, 0.05, 0.027, 2, [0.50, 0.60, 0.15, 0.90, 0.60, 0.90],
    { "Sicherheit": "Staaten mit hoher Bonität fallen selten aus." }, null],
  ["btc", "Bitcoin", "BTC", "Krypto", "Erste und größte Kryptowährung. Begrenzt auf 21 Mio. Einheiten.",
    58240, 0.10, 0.65, 0.0, 7, [0.28, 0.45, 0.90, 0.05, 0.00, 0.85],
    { "Nachhaltigkeit": "Proof-of-Work braucht sehr viel Strom.", "Sicherheit": "Rückgänge über 70 % gab es mehrfach." }, "crypto-code"],
  ["eth", "Ethereum", "ETH", "Krypto", "Programmierbare Blockchain für Smart Contracts.",
    2410, 0.10, 0.75, 0.03, 7, [0.62, 0.45, 0.95, 0.05, 0.20, 0.85],
    { "Nachhaltigkeit": "Seit 2022 Proof-of-Stake – Energieverbrauch um über 99 % gesunken." }, "crypto-code"],
  ["gold", "Gold", "XAU", "Rohstoffe", "Klassischer Wertspeicher, Preis je Feinunze.",
    2180, 0.04, 0.15, 0.0, 4, [0.25, 0.35, 0.10, 0.70, 0.00, 0.85],
    { "Nachhaltigkeit": "Goldabbau belastet die Umwelt stark." }, null],
  ["oil", "Öl (Brent)", "BRENT", "Rohstoffe", "Rohöl-Referenzsorte, Preis je Barrel.",
    78.50, 0.03, 0.35, 0.0, 6, [0.05, 0.30, 0.10, 0.25, 0.00, 0.80],
    { "Nachhaltigkeit": "Fossiler Energieträger – widerspricht Klimazielen direkt." }, null],
  ["wheat", "Weizen", "WHEAT", "Rohstoffe", "Agrarrohstoff, Preis je Tonne.",
    218, 0.03, 0.28, 0.0, 6, [0.45, 0.40, 0.10, 0.30, 0.00, 0.70],
    { "Soziale Verantwortung": "Spekulation auf Nahrungsmittel ist ethisch umstritten." }, null],
  ["copper", "Kupfer", "COPPER", "Rohstoffe", "Industriemetall für Kabel, E-Autos und Netze.",
    8900, 0.045, 0.25, 0.0, 5, [0.60, 0.35, 0.60, 0.35, 0.00, 0.75],
    { "Nachhaltigkeit": "Unverzichtbar für die Energiewende, der Abbau ist aber belastend." }, null],
  ["reit-res", "Wohnimmobilien-REIT", "WREIT", "Immobilien", "Gesellschaft mit rund 20.000 Mietwohnungen.",
    27.60, 0.055, 0.20, 0.038, 4, [0.55, 0.50, 0.30, 0.55, 0.80, 0.85],
    { "Regelmäßiges Einkommen": "Mieteinnahmen werden größtenteils ausgeschüttet." }, null],
  ["reit-office", "Büroimmobilien-REIT", "BREIT", "Immobilien", "Bürogebäude in europäischen Großstädten.",
    18.90, 0.045, 0.24, 0.052, 5, [0.40, 0.45, 0.25, 0.45, 0.85, 0.80],
    { "Sicherheit": "Homeoffice-Trend erhöht das Leerstandsrisiko." }, null],
  ["re-crowd", "Immobilien-Crowdfunding", "CROWD", "Immobilien", "Nachrangdarlehen für einzelne Bauprojekte.",
    100, 0.06, 0.12, 0.055, 6, [0.50, 0.55, 0.35, 0.35, 0.85, 0.10],
    { "Sicherheit": "Nachrangig: Bei Pleite des Projekts droht Totalverlust." }, null],
  ["pe", "Private-Equity-Fonds", "PEQ", "Alternative", "Beteiligungen an nicht-börsennotierten Firmen.",
    112, 0.08, 0.25, 0.0, 6, [0.40, 0.45, 0.70, 0.30, 0.10, 0.05],
    { "Schnell verfügbar": "Kapital ist oft 7–10 Jahre gebunden." }, null],
  ["infra", "Infrastruktur (Windparks)", "WIND", "Alternative", "Beteiligung an Windparks mit Stromabnahmeverträgen.",
    54, 0.05, 0.12, 0.04, 4, [0.90, 0.70, 0.60, 0.60, 0.70, 0.50],
    { "Nachhaltigkeit": "Direkte Erzeugung erneuerbarer Energie." }, null],
  ["cash", "Tagesgeld", "CASH", "Cash", "Täglich verfügbar, bis 100.000 € gesetzlich gesichert.",
    1.0, 0.02, 0.0, 0.02, 1, [0.50, 0.50, 0.00, 1.00, 0.50, 1.00],
    { "Sicherheit": "Einlagensicherung bis 100.000 € je Bank und Person." }, null],
];

const NEWS = [
  ["EZB signalisiert vorsichtige Zinssenkung", 2, "+",
    "Sinkende Zinsen machen Kredite billiger. Das stützt oft Immobilien und Anleihen, Tagesgeld bringt weniger."],
  ["Bitcoin erreicht neues Jahreshoch", 4, "+",
    "Hohe Kurse ziehen Käufer an – aber Krypto kann genauso schnell 30–50 % fallen."],
  ["Goldpreis steigt wegen geopolitischer Spannungen", 6, "+",
    "Gold gilt als Krisenschutz, zahlt aber keine Zinsen oder Mieten."],
  ["Dürre: Weizen-Futures ziehen an", 9, "=",
    "Bäckereien sichern sich mit Futures ab – genau das übst du im Strategie-Labor."],
  ["Büroimmobilien: Leerstand in Großstädten steigt", 12, "-",
    "Mehr Leerstand = weniger Mieteinnahmen. Streuung hilft."],
  ["Rekordzubau bei Windkraft in Europa", 20, "+",
    "Infrastruktur und Clean-Energy profitieren – relevant für nachhaltige Anleger."],
];

/** Erzeugt die Demo-Assets mit 365 Tageskursen, die beim heutigen Preis enden. */
function makeAssets(seed = 42) {
  const rng = makeRng(seed);
  const assets = {};
  for (const s of ASSET_SPECS) {
    const a = {
      id: s[0], name: s[1], symbol: s[2], cls: s[3], summary: s[4], price: s[5], er: s[6], vol: s[7],
      income: s[8], risk: s[9], scores: s[10], reasons: s[11], course: s[12], history: [], dayChange: 0,
    };
    const values = new Array(365).fill(a.price);
    let p = a.price;
    const dt = 1 / 365;
    for (let i = 363; i >= 0; i--) {
      const growth = Math.exp((a.er - 0.5 * a.vol * a.vol) * dt + a.vol * Math.sqrt(dt) * rng.gauss());
      p /= growth;
      values[i] = p;
    }
    a.history = values;
    a.dayChange = values[363] ? a.price / values[363] - 1 : 0;
    assets[a.id] = a;
  }
  return assets;
}

function assetScore(a, value) { return a.scores[VALUES.indexOf(value)]; }

// ---------------------------------------------------------------------
// Lerninhalte
// ---------------------------------------------------------------------
const COURSES = [
  { id: "basics", title: "Geld anlegen – die Grundlagen", area: "Grundlagen", values: [], lessons: [
    { id: "basics-1", title: "Der Zinseszins", text:
      "Wenn dein Geld Ertrag bringt und du ihn wieder anlegst, bekommst du Ertrag auf den Ertrag.\n\n" +
      "Beispiel: 10.000 € mit 6 % pro Jahr sind nach 10 Jahren rund 17.900 €, nach 30 Jahren rund 57.400 €.\n\n" +
      "Formel: Endwert = Startbetrag × (1 + Rendite) ^ Jahre",
      quiz: ["Was hat beim Zinseszins die größte Wirkung?", ["Die Anlagedauer", "Die Uhrzeit des Kaufs", "Die Farbe der App"], 0] },
    { id: "basics-2", title: "Risiko und Rendite", text:
      "Höhere mögliche Rendite bedeutet fast immer höheres Risiko.\n\n" +
      "Volatilität: Aktien etwa 15 % pro Jahr, Bitcoin 60 % und mehr, Tagesgeld fast 0 %.",
      quiz: ["Hohe Rendite ohne Risiko wird versprochen. Beste Reaktion?", ["Sofort investieren", "Skeptisch sein – das gibt es nicht", "Freunde überzeugen"], 1] },
    { id: "basics-3", title: "Streuung", text:
      "Lege nicht alle Eier in einen Korb. Verschiedene Anlagen gleichen Verluste teilweise aus.",
      quiz: ["Warum senkt Streuung das Risiko?", ["Alle Anlagen steigen gleichzeitig", "Schwankungen gleichen sich teilweise aus", "Der Staat garantiert es"], 1] },
  ] },
  { id: "sustainability", title: "Nachhaltig investieren", area: "Nachhaltigkeit",
    values: ["Nachhaltigkeit", "Soziale Verantwortung"], lessons: [
    { id: "sus-1", title: "Was bedeutet ESG?", text:
      "E = Environment (Umwelt), S = Social (Soziales), G = Governance (gute Unternehmensführung).",
      quiz: ["Wofür steht das „G“ in ESG?", ["Gewinn", "Governance", "Gold"], 1] },
    { id: "sus-2", title: "So berechnen wir deine Passung", text:
      "Jedes Asset bekommt pro Wert 0–100 %. Deine Passung = 80 % Durchschnitt deiner Werte + 20 % Risikopassung.\n\n" +
      "Die Punktzahlen sind in dieser Version Beispielwerte.", quiz: null },
    { id: "sus-3", title: "Greenwashing erkennen", text:
      "Ein Fonds mit „Klima“ im Namen kann trotzdem Ölkonzerne enthalten. Prüfe Ausschlüsse und unabhängige Prüfungen.",
      quiz: ["Ein Fonds heißt „Green Future“. Was folgt sicher daraus?", ["Er ist nachhaltig", "Nichts – der Name sagt wenig", "Er ist kostenlos"], 1] },
  ] },
  { id: "crypto-code", title: "Code verstehen: So funktioniert Bitcoin", area: "Krypto & Code",
    values: ["Technologie & Innovation"], lessons: [
    { id: "cc-1", title: "Was ist ein Hash?", text:
      "Ein Hash ist ein digitaler Fingerabdruck: Aus jedem Text werden 64 Zeichen.\n" +
      "Ändert man ein Zeichen, ändert sich der ganze Hash.\n\n" +
      "const hash = sha256(\"Hallo\");\nconsole.log(hash);",
      quiz: ["Was passiert, wenn ein Zeichen geändert wird?", ["Nur das letzte Zeichen ändert sich", "Der Hash ändert sich komplett", "Nichts"], 1] },
    { id: "cc-2", title: "Blöcke und die Kette", text:
      "Jeder Block enthält den Hash des vorherigen Blocks. Ändert jemand einen alten Block, passt die Kette nicht mehr.",
      quiz: ["Warum enthält jeder Block den vorherigen Hash?", ["Speicher sparen", "Manipulationen fallen auf", "Tradition"], 1] },
    { id: "cc-3", title: "Mining und Proof of Work", text:
      "Miner suchen eine Zahl (Nonce), sodass der Hash mit Nullen beginnt.\n\n" +
      "while (!hash.startsWith(\"000\")) {\n  nonce += 1;\n}",
      quiz: ["Von 3 auf 4 Nullen – wie viel mehr Versuche?", ["Doppelt", "16-mal so viele", "Gleich viele"], 1] },
    { id: "cc-4", title: "Sicherheit und 51-%-Angriff", text:
      "Wer mehr als die Hälfte der Rechenleistung hat, könnte die Kette überholen. Im Labor: attack 30 6",
      quiz: ["Was schützt deine Coins am meisten?", ["Dein privater Schlüssel", "Ein Passwort-Foto", "Der Kurs"], 0] },
  ] },
  { id: "real-estate", title: "Immobilien verstehen", area: "Immobilien", values: ["Regelmäßiges Einkommen"], lessons: [
    { id: "re-1", title: "Mietrendite berechnen", text:
      "Bruttomietrendite = Jahreskaltmiete ÷ Kaufpreis.\nBeispiel: 12.000 € ÷ 300.000 € = 4 %.",
      quiz: ["Was zeigt die Mietrendite?", ["Gewinn nach Steuern", "Jährlichen Ertrag im Verhältnis zum Kaufpreis", "Immer mehr als die Preissteigerung"], 1] },
    { id: "re-2", title: "Lage, Lage, Lage", text:
      "Parks, Schulen, Nahverkehr und Jobs erhöhen den Wert, Industrie senkt ihn. Probier es im Immobilien-Labor aus.",
      quiz: null },
    { id: "re-3", title: "Hebel durch Kredit", text:
      "60.000 € Eigenkapital + 240.000 € Kredit: Wert +10 % = +50 % auf dein Eigenkapital, −10 % = −50 %.",
      quiz: ["Was macht ein Kredit mit dem Risiko?", ["Verringert es", "Verstärkt Gewinne und Verluste", "Nichts"], 1] },
  ] },
  { id: "commodities", title: "Rohstoffe, Optionen & Spieltheorie", area: "Strategie", values: ["Sicherheit"], lessons: [
    { id: "co-1", title: "Futures", text:
      "Ein Future ist ein Vertrag über Kauf/Verkauf zu einem heute festgelegten Preis in der Zukunft.",
      quiz: ["Was ist ein Future?", ["Eine Aktie", "Ein Vertrag zu einem heute festgelegten Preis", "Eine Kryptowährung"], 1] },
    { id: "co-2", title: "Call und Put", text:
      "Ein Call gibt das Recht zu kaufen, ein Put das Recht zu verkaufen. Käufer verlieren maximal die Prämie.",
      quiz: ["Du kaufst einen Call. Maximaler Verlust?", ["Unbegrenzt", "Die Prämie", "Der Basispreis"], 1] },
    { id: "co-3", title: "Das Nash-Gleichgewicht", text:
      "Kein Spieler kann sich verbessern, wenn er allein seine Strategie ändert – und trotzdem ist es oft nicht das beste Ergebnis für alle.",
      quiz: ["Ist ein Nash-Gleichgewicht immer das Beste für alle?", ["Ja", "Nein", "Gibt es nicht"], 1] },
  ] },
  { id: "behavior", title: "Denkfehler beim Investieren", area: "Psychologie", values: ["Sicherheit"], lessons: [
    { id: "be-1", title: "Selbstüberschätzung", text:
      "Die meisten halten sich für überdurchschnittlich gute Anleger. Gegenmittel: Regeln vorher festlegen.",
      quiz: ["Was hilft gegen Selbstüberschätzung?", ["Öfter handeln", "Feste Regeln und ehrliches Messen", "Bauchgefühl"], 1] },
    { id: "be-2", title: "Herdentrieb und FOMO", text:
      "Würde ich das auch kaufen, wenn niemand darüber spricht?", quiz: null },
  ] },
];

function courseById(id) { return COURSES.find(c => c.id === id) || null; }

// ---------------------------------------------------------------------
// Rechenkerne
// ---------------------------------------------------------------------

/** Passung eines Assets zu den Werten (80 %) und zur Risikobereitschaft (20 %). */
function valueMatch(asset, profile) {
  const chosen = profile.values.length ? profile.values : VALUES;
  const parts = VALUES.filter(v => chosen.includes(v)).map(v => [v, assetScore(asset, v), asset.reasons[v] || null]);
  const avg = parts.length ? parts.reduce((s, p) => s + p[1], 0) / parts.length : 0.5;
  const diff = asset.risk - profile.risk;
  const penalty = diff > 0 ? diff / 4 : -diff / 8;
  const riskFit = Math.max(0, 1 - penalty);
  return { total: 0.8 * avg + 0.2 * riskFit, riskFit, parts };
}

function correlation(a, b) {
  if (a === b) return 0.85;
  if (a === "Cash" || b === "Cash") return 0;
  const has = (x, y) => (a === x && b === y) || (a === y && b === x);
  if (has("Aktien & ETFs", "Immobilien")) return 0.6;
  if (has("Aktien & ETFs", "Krypto")) return 0.4;
  if (has("Aktien & ETFs", "Anleihen")) return 0.1;
  return 0.25;
}

/** Erwartete Rendite, Schwankung und Ertrag eines gemischten Portfolios. */
function portfolioStats(weights, assets) {
  const items = Object.entries(weights).filter(([k, w]) => w > 0 && assets[k]).map(([k, w]) => [assets[k], w]);
  const total = items.reduce((s, it) => s + it[1], 0);
  if (total <= 0) return { mu: 0, sigma: 0, income: 0 };
  const norm = items.map(([a, w]) => [a, w / total]);
  let mu = 0, income = 0, variance = 0;
  for (const [a, w] of norm) { mu += a.er * w; income += a.income * w; }
  for (const [a, wa] of norm) {
    for (const [b, wb] of norm) {
      const rho = a.id === b.id ? 1 : correlation(a.cls, b.cls);
      variance += wa * wb * a.vol * b.vol * rho;
    }
  }
  return { mu, sigma: Math.sqrt(Math.max(variance, 0)), income };
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const i = Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * p)));
  return sorted[i];
}

/** Monte-Carlo: viele mögliche Zukünfte. Gibt die Bandbreite je Jahr zurück. */
function simulate(initial, monthly, years, mu, sigma, { paths = 500, inflation = 0, crashYear = null, seed = 2026 } = {}) {
  const rng = makeRng(seed);
  const dt = 1 / 12;
  const drift = (mu - 0.5 * sigma * sigma) * dt;
  const shock = sigma * Math.sqrt(dt);
  const perYear = Array.from({ length: years + 1 }, () => []);
  const drawdowns = [];
  for (let p = 0; p < paths; p++) {
    let v = initial, peak = v, maxDd = 0;
    perYear[0].push(v);
    for (let m = 1; m <= years * 12; m++) {
      v = v * Math.exp(drift + shock * rng.gauss()) + monthly;
      if (crashYear && m === crashYear * 12) v *= 0.7;
      peak = Math.max(peak, v);
      maxDd = Math.max(maxDd, peak > 0 ? 1 - v / peak : 0);
      if (m % 12 === 0) {
        const y = m / 12;
        perYear[y].push(v / Math.pow(1 + inflation, y));
      }
    }
    drawdowns.push(maxDd);
  }
  const rows = perYear.map((vals, y) => {
    const s = vals.slice().sort((a, b) => a - b);
    return { year: y, invested: initial + monthly * 12 * y, p10: percentile(s, 0.1), p50: percentile(s, 0.5), p90: percentile(s, 0.9) };
  });
  const invested = initial + monthly * 12 * years;
  const finals = perYear[years];
  const loss = finals.filter(f => f < invested).length / Math.max(finals.length, 1);
  return { rows, loss, dd: percentile(drawdowns.sort((a, b) => a - b), 0.5), invested };
}

function futureValue(current, monthly, years, rate) {
  const n = Math.max(years * 12, 0);
  const r = rate / 12;
  const g = Math.pow(1 + r, n);
  return Math.abs(r) < 1e-9 ? current + monthly * n : current * g + monthly * (g - 1) / r;
}

function requiredMonthly(target, current, years, rate) {
  const n = Math.max(years * 12, 1);
  const r = rate / 12;
  const g = Math.pow(1 + r, n);
  const rest = target - current * g;
  if (rest <= 0) return 0;
  return Math.abs(r) < 1e-9 ? rest / n : rest * r / (g - 1);
}

/** Fehlerfunktion (Abramowitz/Stegun 7.1.26, Genauigkeit ~1e-7). */
function erf(x) {
  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return sign * y;
}
function normCdf(x) { return 0.5 * (1 + erf(x / Math.SQRT2)); }

/** Black-Scholes-Preis einer europäischen Option. */
function blackScholes(call, s, k, t, r, sigma) {
  if (t <= 0 || sigma <= 0) return Math.max(0, call ? s - k : k - s);
  const d1 = (Math.log(s / k) + (r + 0.5 * sigma * sigma) * t) / (sigma * Math.sqrt(t));
  const d2 = d1 - sigma * Math.sqrt(t);
  if (call) return s * normCdf(d1) - k * Math.exp(-r * t) * normCdf(d2);
  return k * Math.exp(-r * t) * normCdf(-d2) - s * normCdf(-d1);
}

const DERIVATIVE_KINDS = ["Call kaufen", "Put kaufen", "Future kaufen", "Future verkaufen", "Call verkaufen", "Put verkaufen"];

function derivativeProfit(kind, price, strike, premium, units) {
  const perUnit = {
    "Future kaufen": price - strike,
    "Future verkaufen": strike - price,
    "Call kaufen": Math.max(0, price - strike) - premium,
    "Put kaufen": Math.max(0, strike - price) - premium,
    "Call verkaufen": premium - Math.max(0, price - strike),
    "Put verkaufen": premium - Math.max(0, strike - price),
  }[kind];
  return perUnit * units;
}

/** Erfolgschance eines Angreifers – Formel aus dem Bitcoin-Whitepaper (Abschnitt 11). */
function attackerSuccess(q, z) {
  const p = 1 - q;
  if (q >= p) return 1;
  const lam = z * (q / p);
  let total = 1;
  for (let k = 0; k <= z; k++) {
    let poisson = Math.exp(-lam);
    for (let i = 1; i <= k; i++) poisson *= lam / i;
    total -= poisson * (1 - Math.pow(q / p, z - k));
  }
  return Math.max(0, total);
}

// ---------------------------------------------------------------------
// SHA-256 (selbst geschrieben, damit man den Code nachlesen kann)
// ---------------------------------------------------------------------
const SHA_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const SHA_W = new Uint32Array(64);
const utf8 = new TextEncoder();

function sha256(text) {
  const bytes = utf8.encode(text);
  const len = bytes.length;
  const padded = ((len + 9 + 63) >> 6) << 6;
  const buf = new Uint8Array(padded);
  buf.set(bytes);
  buf[len] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(padded - 8, Math.floor(len / 0x20000000));
  view.setUint32(padded - 4, (len * 8) >>> 0);
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = SHA_W;
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < padded; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], b = w[i - 2];
      const s0 = rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3);
      const s1 = rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA_K[i] + w[i]) | 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
}

// ---------------------------------------------------------------------
// Mini-Blockchain
// ---------------------------------------------------------------------
function blockHash(index, data, prev, nonce) { return sha256(`${index}|${data}|${prev}|${nonce}`); }

class MiniChain {
  constructor(difficulty = 3) {
    this.difficulty = difficulty;
    this.reset();
  }
  reset() {
    this.blocks = [{ index: 0, data: "Genesis-Block", prev: MiniChain.GENESIS_PREV, nonce: 0 }];
    this.mine(0);
  }
  hash(i) { const b = this.blocks[i]; return blockHash(b.index, b.data, b.prev, b.nonce); }
  status(i) {
    const expected = i === 0 ? MiniChain.GENESIS_PREV : this.hash(i - 1);
    if (this.blocks[i].prev !== expected) return "Kette unterbrochen";
    if (!this.hash(i).startsWith("0".repeat(this.difficulty))) return "nicht gemint";
    return "gültig";
  }
  isValid() { return this.blocks.every((_, i) => this.status(i) === "gültig"); }
  add(data) {
    const i = this.blocks.length;
    this.blocks.push({ index: i, data, prev: this.hash(i - 1), nonce: 0 });
    return i;
  }
  relink(start) {
    for (let j = Math.max(start, 1); j < this.blocks.length; j++) this.blocks[j].prev = this.hash(j - 1);
  }
  setData(i, data) { this.blocks[i].data = data; this.relink(i + 1); }
  tamper(i, data) { this.blocks[i].data = data; }
  /** Sucht eine Nonce. Gibt die Anzahl der Versuche zurück (oder null). */
  mine(i, limit = 3000000) {
    const b = this.blocks[i];
    if (i > 0) b.prev = this.hash(i - 1);
    const prefix = "0".repeat(this.difficulty);
    for (let nonce = 0; nonce < limit; nonce++) {
      if (blockHash(b.index, b.data, b.prev, nonce).startsWith(prefix)) {
        b.nonce = nonce;
        this.relink(i + 1);
        return nonce + 1;
      }
    }
    return null;
  }
}
MiniChain.GENESIS_PREV = "0".repeat(64);

const CHAINSCRIPT_EXAMPLE = `# Jede Zeile ist ein Befehl. Tippe "help" für alle Befehle.
difficulty 3
block "Alice zahlt Bob 5 Coins"
block "Bob zahlt Carol 2 Coins"
mine
verify

# Was passiert bei einer Fälschung?
tamper 1 "Alice zahlt Bob 500 Coins"
verify

# Wie sicher sind 6 Bestätigungen gegen 30 % Angreifer?
attack 30 6
`;

const CHAINSCRIPT_HELP = `Befehle:
  difficulty N      Schwierigkeit 1–5
  block "Text"      neuen Block anhängen
  mine              alle ungültigen Blöcke minen
  verify            Kette prüfen
  tamper N "Text"   Block N heimlich ändern
  edit N "Text"     Block N ändern und neu verketten
  hash "Text"       SHA-256 eines Textes
  print             Kette ausgeben
  attack Q Z        Angreifer mit Q % bei Z Bestätigungen
  reset             neue Kette`;

/** Führt ein ChainScript aus. Ergebnis: Liste aus [Art, Text]; Art = echo | info | ok | err */
function runChainScript(source, chain) {
  const out = [];
  const quoted = line => {
    const a = line.indexOf('"'), b = line.lastIndexOf('"');
    return a >= 0 && a < b ? line.slice(a + 1, b) : null;
  };
  const toInt = s => {
    if (s === undefined || !/^-?\d+$/.test(s)) throw new Error("bad");
    return parseInt(s, 10);
  };
  source.split("\n").forEach((raw, idx) => {
    const n = idx + 1;
    const line = raw.trim();
    if (!line || line.startsWith("#")) return;
    out.push(["echo", "› " + line]);
    const parts = line.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    try {
      if (cmd === "help") {
        out.push(["info", CHAINSCRIPT_HELP]);
      } else if (cmd === "difficulty") {
        const d = toInt(args[0]);
        if (d < 1 || d > 5) throw new Error("bad");
        chain.difficulty = d;
        out.push(["info", `Hash muss mit ${"0".repeat(d)} beginnen (ca. ${fmtNum(Math.pow(16, d), 0)} Versuche).`]);
      } else if (cmd === "block") {
        const i = chain.add(quoted(line) || "");
        out.push(["info", `Block ${i} angehängt (noch nicht gemint).`]);
      } else if (cmd === "mine") {
        for (let i = 0; i < chain.blocks.length; i++) {
          if (chain.status(i) !== "gültig") {
            const tries = chain.mine(i);
            out.push(["ok", `Block ${i} gemint: ${fmtNum(tries || 0, 0)} Versuche, Hash ${chain.hash(i).slice(0, 20)}…`]);
          }
        }
      } else if (cmd === "verify") {
        if (chain.isValid()) out.push(["ok", `✓ Kette gültig (${chain.blocks.length} Blöcke).`]);
        chain.blocks.forEach((_, i) => {
          if (chain.status(i) !== "gültig") out.push(["err", `✗ Block ${i}: ${chain.status(i)}`]);
        });
      } else if (cmd === "tamper" || cmd === "edit") {
        const i = toInt(args[0]);
        if (i < 0 || i >= chain.blocks.length) throw new Error("bad");
        const text = quoted(line) || "";
        if (cmd === "tamper") {
          chain.tamper(i, text);
          out.push(["info", `Block ${i} heimlich geändert – prüfe mit verify.`]);
        } else {
          chain.setData(i, text);
          out.push(["info", `Block ${i} geändert, folgende Blöcke neu verkettet.`]);
        }
      } else if (cmd === "hash") {
        const text = quoted(line) || "";
        out.push(["info", `SHA-256("${text}") =\n  ${sha256(text)}`]);
      } else if (cmd === "print") {
        chain.blocks.forEach((b, i) => {
          out.push(["info", `[${i}] ${b.data} · nonce ${b.nonce} · ${chain.hash(i).slice(0, 14)}… · ${chain.status(i)}`]);
        });
      } else if (cmd === "attack") {
        const q = parseFloat((args[0] || "").replace("%", ""));
        const z = toInt(args[1]);
        if (!isFinite(q)) throw new Error("bad");
        out.push(["info", `Angreifer ${fmtNum(q, 0)} %, ${z} Bestätigungen: Erfolgschance ≈ ${fmtPct(attackerSuccess(q / 100, z), 4)}`]);
      } else if (cmd === "reset") {
        chain.reset();
        out.push(["info", "Neue Kette erstellt."]);
      } else {
        out.push(["err", `Zeile ${n}: Unbekannter Befehl „${cmd}“. Tippe help.`]);
      }
    } catch (e) {
      out.push(["err", `Zeile ${n}: Befehl unvollständig. Tippe help.`]);
    }
  });
  return out;
}

// ---------------------------------------------------------------------
// Stadtmodell (Immobilien-Labor)
// ---------------------------------------------------------------------
// Name: Farbe, Kosten (Mio. €), Nachbarschaftseffekt, Höhe, vermietbar, Einwohner, Jobs, Beschreibung
const BUILDINGS = {
  "Leer":      { color: "#1b2147", cost: 0,  effect: 0.0,    height: 0.0,  rentable: false, pop: 0,    jobs: 0,   info: "Freie Fläche." },
  "Wohnhaus":  { color: C.blue,    cost: 4,  effect: -0.004, height: 0.8,  rentable: true,  pop: 400,  jobs: 0,   info: "Wohnraum für ca. 400 Menschen." },
  "Wohnturm":  { color: "#4059f2", cost: 14, effect: -0.012, height: 2.6,  rentable: true,  pop: 1200, jobs: 0,   info: "Hohe Dichte: mehr Angebot senkt Mieten." },
  "Büro":      { color: C.purple,  cost: 10, effect: 0.03,   height: 1.8,  rentable: true,  pop: 0,    jobs: 600, info: "600 Arbeitsplätze erhöhen die Nachfrage nach Wohnraum." },
  "Handel":    { color: C.lavender, cost: 5, effect: 0.04,   height: 0.6,  rentable: true,  pop: 0,    jobs: 200, info: "Läden machen ein Viertel attraktiver." },
  "Park":      { color: "#4db38c", cost: 2,  effect: 0.08,   height: 0.08, rentable: false, pop: 0,    jobs: 0,   info: "Grünfläche: steigert Preise in der Nähe." },
  "Schule":    { color: C.sky,     cost: 6,  effect: 0.06,   height: 0.7,  rentable: false, pop: 0,    jobs: 80,  info: "Wichtig für Familien." },
  "U-Bahn":    { color: "#f2cc66", cost: 12, effect: 0.12,   height: 0.35, rentable: false, pop: 0,    jobs: 40,  info: "Stärkster Preistreiber: gute Anbindung." },
  "Industrie": { color: C.gray,    cost: 7,  effect: -0.10,  height: 1.0,  rentable: false, pop: 0,    jobs: 500, info: "Viele Jobs, aber Lärm senkt Preise in der Nähe." },
};

class CityModel {
  constructor() {
    const n = CityModel.SIZE;
    this.cells = Array.from({ length: n * n }, () => ({ b: "Leer", price: CityModel.BASE }));
    const start = [[2, 2, "Wohnhaus"], [2, 3, "Wohnhaus"], [3, 2, "Wohnhaus"], [3, 3, "Büro"], [4, 3, "Handel"],
      [4, 2, "Wohnhaus"], [2, 4, "Park"], [5, 5, "Wohnhaus"], [6, 6, "Industrie"], [7, 6, "Industrie"],
      [1, 1, "Wohnhaus"], [3, 5, "Wohnhaus"]];
    for (const [x, y, b] of start) this.cells[y * n + x].b = b;
    this.year = 0;
    this.budget = 60;
    this.rate = 0.035;
    this.investment = null;
    this.recompute(1);
    this.history = [this.stats()];
  }
  locationScore(i) {
    const n = CityModel.SIZE;
    const x = i % n, y = Math.floor(i / n);
    let score = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < n && ny >= 0 && ny < n) {
          score += BUILDINGS[this.cells[ny * n + nx].b].effect / Math.max(Math.abs(dx), Math.abs(dy));
        }
      }
    }
    return score;
  }
  population() { return this.cells.reduce((s, c) => s + BUILDINGS[c.b].pop, 0); }
  jobs() { return this.cells.reduce((s, c) => s + BUILDINGS[c.b].jobs, 0); }
  demand() { return Math.max(0.5, Math.min(1.8, (this.jobs() / 0.55) / Math.max(this.population(), 1))); }
  vacancy() { return Math.max(0.01, Math.min(0.3, 0.06 - (this.demand() - 1) * 0.1)); }
  recompute(smoothing) {
    const demandFactor = 0.7 + 0.3 * this.demand();
    const rateFactor = 1 + (0.035 - this.rate) * 6;
    this.cells.forEach((c, i) => {
      const target = CityModel.BASE * (1 + this.locationScore(i)) * demandFactor * rateFactor;
      c.price += (target - c.price) * smoothing;
    });
  }
  rent(i) {
    const b = this.cells[i].b;
    const y = b === "Büro" ? 0.05 : b === "Handel" ? 0.055 : 0.038;
    return this.cells[i].price * y / 12;
  }
  place(b, i) {
    const cost = BUILDINGS[b].cost;
    if (this.cells[i].b === b) return "same";
    if (cost > this.budget) return "budget";
    this.budget -= cost;
    this.cells[i].b = b;
    if (this.investment && this.investment.cell === i && !BUILDINGS[b].rentable) this.investment = null;
    this.recompute(0.35);
    this.history[this.history.length - 1] = this.stats();
    return "ok";
  }
  advance(years = 1) {
    for (let k = 0; k < years; k++) {
      this.year += 1;
      for (const c of this.cells) c.price *= 1.015;
      this.recompute(0.3);
      this.budget += this.population() / 1000 * 0.8 + this.jobs() / 1000 * 1.2;
      if (this.investment) {
        const inv = this.investment;
        inv.rent += this.rent(inv.cell) * inv.sqm * 12 * (1 - this.vacancy());
      }
      this.history.push(this.stats());
    }
  }
  stats() {
    const ids = this.cells.map((c, i) => i).filter(i => BUILDINGS[this.cells[i].b].rentable);
    const avgPrice = ids.length ? ids.reduce((s, i) => s + this.cells[i].price, 0) / ids.length : CityModel.BASE;
    const avgRent = ids.length ? ids.reduce((s, i) => s + this.rent(i), 0) / ids.length : 0;
    const count = name => this.cells.filter(c => c.b === name).length;
    const quality = Math.max(0, Math.min(100, 45 + count("Park") * 7 + count("Schule") * 5 + count("U-Bahn") * 6 - count("Industrie") * 6));
    const co2 = Math.max(0, count("Industrie") * 12 + this.population() / 1000 * 3 - count("U-Bahn") * 4 - count("Park") * 1.5);
    return { year: this.year, price: avgPrice, rent: avgRent, pop: this.population(), jobs: this.jobs(),
      vacancy: this.vacancy(), quality, co2 };
  }
}
CityModel.SIZE = 8;
CityModel.BASE = 3500;

// ---------------------------------------------------------------------
// Spieltheorie
// ---------------------------------------------------------------------
const GAMES = [
  { title: "Ölförder-Dilemma", row: "Du (Land A)", col: "Land B", actions: ["Drosseln", "Mehr fördern"],
    pay: [[[6, 6], [1, 8]], [[8, 1], [3, 3]]], unit: "Mrd. €",
    lesson: "Gefangenendilemma: Mehr fördern ist einzeln immer besser – tun es beide, verdienen beide weniger (3 statt 6)." },
  { title: "Bauen oder Warten?", row: "Du (Entwickler A)", col: "Entwickler B", actions: ["Warten", "Jetzt bauen"],
    pay: [[[3, 3], [2, 6]], [[6, 2], [-2, -2]]], unit: "Mio. €",
    lesson: "Zwei Gleichgewichte: Einer baut, der andere wartet. Wer zuerst glaubhaft baut, gewinnt." },
  { title: "Bauer & Mühle", row: "Du (Bauer)", col: "Mühle", actions: ["Vertrag", "Freier Markt"],
    pay: [[[5, 5], [0, 3]], [[3, 0], [3, 3]]], unit: "Punkte",
    lesson: "Koordinationsspiel: Beide profitieren vom Vertrag, aber nur mit Vertrauen." },
];

const STRATEGIES = {
  "Wie du mir, so ich dir": "Beginnt freundlich, kopiert dann den letzten Zug des Gegners.",
  "Immer kooperieren": "Kooperiert immer – leicht auszunutzen.",
  "Immer eigennützig": "Handelt immer eigennützig.",
  "Nachtragend": "Kooperiert, bis der Gegner einmal betrügt – dann nie wieder.",
  "Zufall": "Entscheidet zufällig.",
};

function nash(game) {
  const res = [];
  const p = game.pay;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      if (p[r][c][0] >= p[1 - r][c][0] && p[r][c][1] >= p[r][1 - c][1]) res.push([r, c]);
    }
  }
  return res;
}

function strategyMove(name, mine, theirs, rng) {
  if (name === "Wie du mir, so ich dir") return theirs.length ? theirs[theirs.length - 1] : 0;
  if (name === "Immer kooperieren") return 0;
  if (name === "Immer eigennützig") return 1;
  if (name === "Nachtragend") return theirs.includes(1) ? 1 : 0;
  return rng() < 0.5 ? 0 : 1;
}

function tournament(game, rounds) {
  const rng = makeRng(1);
  const names = Object.keys(STRATEGIES);
  const scores = Object.fromEntries(names.map(n => [n, 0]));
  names.forEach((a, i) => {
    for (const b of names.slice(i)) {
      const ha = [], hb = [];
      let sa = 0, sb = 0;
      for (let k = 0; k < rounds; k++) {
        const ma = strategyMove(a, ha, hb, rng), mb = strategyMove(b, hb, ha, rng);
        sa += game.pay[ma][mb][0];
        sb += game.pay[ma][mb][1];
        ha.push(ma);
        hb.push(mb);
      }
      scores[a] += sa;
      if (a !== b) scores[b] += sb;
    }
  });
  return Object.entries(scores).sort((x, y) => y[1] - x[1]);
}

// ---------------------------------------------------------------------
// Portfolio-Analyse: Kennzahlen aus der Kursreihe
// ---------------------------------------------------------------------
function mean(a) { return a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0; }
function stdev(a) {
  if (a.length < 2) return 0;
  const m = mean(a);
  return Math.sqrt(a.reduce((s, v) => s + (v - m) * (v - m), 0) / (a.length - 1));
}
function dailyReturns(values) {
  const out = [];
  for (let i = 1; i < values.length; i++) out.push(values[i - 1] > 0 ? values[i] / values[i - 1] - 1 : 0);
  return out;
}
function pearson(a, b) {
  const n = Math.min(a.length, b.length);
  if (n < 3) return 0;
  const ma = mean(a.slice(0, n)), mb = mean(b.slice(0, n));
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) { num += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
  return da > 0 && db > 0 ? num / Math.sqrt(da * db) : 0;
}
/** Abstand zum bisherigen Höchststand (0 = Hoch, −0,2 = 20 % darunter) */
function drawdownSeries(values) {
  let peak = -Infinity;
  return values.map((v) => { peak = Math.max(peak, v); return peak > 0 ? v / peak - 1 : 0; });
}
function sma(values, n) {
  const out = [];
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= n) sum -= values[i - n];
    if (i >= n - 1) out.push(sum / n);
  }
  return out;
}
/** Rendite je Monat: die 365 Tageswerte werden in 12 gleich lange Stücke geteilt */
function monthlyReturns(values, months = 12) {
  const out = [];
  const step = (values.length - 1) / months;
  for (let m = 0; m < months; m++) {
    const a = values[Math.round(m * step)], b = values[Math.round((m + 1) * step)];
    out.push(a > 0 ? b / a - 1 : 0);
  }
  return out;
}
/** Risiko-Kennzahlen: Schwankung, Sharpe, Sortino, größter Rückgang, Value at Risk */
function riskMetrics(values, rf = 0.02) {
  const r = dailyReturns(values);
  const vol = stdev(r) * Math.sqrt(365);
  const ret = values[0] > 0 ? values[values.length - 1] / values[0] - 1 : 0;
  const down = r.filter((x) => x < 0);
  const downVol = Math.sqrt(down.reduce((s, x) => s + x * x, 0) / Math.max(r.length, 1)) * Math.sqrt(365);
  const sorted = r.slice().sort((a, b) => a - b);
  const var95d = -percentile(sorted, 0.05);
  return {
    ret, vol,
    sharpe: vol > 0 ? (ret - rf) / vol : 0,
    sortino: downVol > 0 ? (ret - rf) / downVol : 0,
    mdd: Math.min(0, ...drawdownSeries(values)),
    var95m: var95d * Math.sqrt(30),
    best: Math.max(...r), worst: Math.min(...r),
    upDays: r.filter((x) => x > 0).length / Math.max(r.length, 1),
  };
}
/** Konzentration: Herfindahl-Index und "effektive Anzahl" Positionen */
function concentration(weights) {
  const hhi = weights.reduce((s, w) => s + w * w, 0);
  return { hhi, effective: hhi > 0 ? 1 / hhi : 0 };
}

// Zielaufteilung nach Risikobereitschaft (Lernbeispiel)
function defaultTargets(risk) {
  if (risk <= 2) return { "Anleihen": 0.45, "Aktien & ETFs": 0.25, "Cash": 0.15, "Rohstoffe": 0.10, "Immobilien": 0.05 };
  if (risk <= 5) return { "Aktien & ETFs": 0.50, "Anleihen": 0.15, "Immobilien": 0.15, "Rohstoffe": 0.08, "Alternative": 0.07, "Cash": 0.05 };
  return { "Aktien & ETFs": 0.55, "Immobilien": 0.12, "Krypto": 0.10, "Alternative": 0.10, "Rohstoffe": 0.08, "Cash": 0.05 };
}
// Welches Asset kauft das Rebalancing, wenn in einer Klasse noch nichts liegt?
const CLASS_DEFAULT_ASSET = {
  "Aktien & ETFs": "world-etf", "Anleihen": "gov-bond", "Immobilien": "reit-res", "Rohstoffe": "gold",
  "Alternative": "infra", "Krypto": "btc",
};
const ASSET_CLASSES = ["Aktien & ETFs", "Anleihen", "Immobilien", "Rohstoffe", "Alternative", "Krypto", "Cash"];

// ---------------------------------------------------------------------
// Nachrichten verstehen: Themen, Stimmung, betroffene Anlagen
// ---------------------------------------------------------------------
const NEWS_TOPICS = [
  { key: "zinsen", label: "Zinsen & Notenbanken", re: /\b(EZB|Fed|Notenbank|Leitzins|Zinsen?|Zinssenkung|Zinserhöhung|Lagarde|Powell|interest rates?|rate cuts?|rate hikes?|central bank|Federal Reserve|ECB)\b/i,
    classes: ["Anleihen", "Immobilien", "Cash"], meaning: "Zinsentscheidungen bewegen Anleihen, Immobilien und Tagesgeld. Sinkende Zinsen stützen meist Anleihen- und Immobilienkurse, steigende machen Tagesgeld attraktiver." },
  { key: "inflation", label: "Inflation", re: /(Inflation|Verbraucherpreise|Teuerung|\bCPI\b|consumer prices)/i,
    classes: ["Anleihen", "Rohstoffe", "Cash"], meaning: "Inflation frisst Kaufkraft: Bargeld verliert real an Wert, Sachwerte wie Aktien oder Rohstoffe schützen oft besser." },
  { key: "dax", label: "DAX & deutsche Aktien", re: /\b(DAX|MDAX|SDAX|TecDAX|Xetra|Frankfurter Börse|deutsche Aktien|Siemens|SAP|Allianz|Mercedes|BMW|Volkswagen|BASF|Deutsche Bank|Rheinmetall)\b/i,
    assets: ["world-etf"], meaning: "Deutsche Aktien sind nur ein kleiner Teil eines Welt-ETFs (rund 2 %). Einzelne DAX-Bewegungen wirken bei breiter Streuung abgeschwächt." },
  { key: "usa", label: "US-Börsen", re: /(Wall Street|S&P ?500|Dow Jones|Nasdaq|US-Börsen|US-Aktien|US stocks|stocks|equities|stock market)/i,
    assets: ["usa500", "world-etf"], meaning: "US-Aktien machen rund 70 % eines Welt-ETFs aus. Was an der Wall Street passiert, spürst du in fast jedem Aktien-ETF." },
  { key: "tech", label: "Tech & KI", re: /\b(KI|künstliche[rn]? Intelligenz|AI|Nvidia|Apple|Microsoft|Alphabet|Google|Amazon|Meta|Tesla|Chips?|Halbleiter|semiconductors?|tech)\b/i,
    assets: ["usa500", "world-etf"], meaning: "Große Tech-Konzerne haben ein hohes Gewicht in US- und Welt-ETFs. Ihre Kurse bewegen den Gesamtmarkt spürbar." },
  { key: "krypto", label: "Krypto", re: /(Bitcoin|Krypto|Ethereum|\bcrypto|\bBTC\b|\bEther\b|Stablecoin)/i,
    assets: ["btc", "eth"], meaning: "Kryptowährungen schwanken extrem. Schlagzeilen lösen oft schnelle Kaufwellen oder Panikverkäufe aus – hier hilft ein fester Plan." },
  { key: "gold", label: "Gold & Edelmetalle", re: /(\bGold|Silber|Edelmetall|precious metals?)/i,
    assets: ["gold"], meaning: "Gold gilt als Krisenschutz. Es steigt oft bei Unsicherheit, zahlt aber keine Zinsen oder Dividenden." },
  { key: "oel", label: "Öl & Energie", re: /(Ölpreis|\bÖl\b|Brent|OPEC|\bWTI\b|\boil\b|crude|Gaspreis|Erdgas|natural gas)/i,
    assets: ["oil"], meaning: "Der Ölpreis beeinflusst Inflation, Transportkosten und Unternehmensgewinne – und damit fast alle Märkte." },
  { key: "energie", label: "Erneuerbare", re: /(Windkraft|Windpark|Solar|erneuerbar|Energiewende|Wasserstoff|renewable|clean energy|wind power)/i,
    assets: ["clean", "infra"], meaning: "Nachrichten zur Energiewende betreffen Clean-Energy-Aktien und Infrastruktur wie Windparks direkt." },
  { key: "immo", label: "Immobilien", re: /(Immobilie|Wohnungsmarkt|Wohnungsbau|Mieten|Bauzinsen|Hauspreise|Baugenehmigung|real estate|housing|Vonovia)/i,
    classes: ["Immobilien"], meaning: "Immobilienpreise hängen stark von Zinsen und Nachfrage ab. Steigende Bauzinsen drücken meist die Bewertungen." },
  { key: "konjunktur", label: "Konjunktur", re: /(Konjunktur|Rezession|\bBIP\b|Wirtschaftswachstum|ifo|Arbeitsmarkt|Arbeitslos|Einkaufsmanager|recession|\bGDP\b|jobs report|payrolls|economy)/i,
    classes: ["Aktien & ETFs"], meaning: "Konjunkturdaten zeigen, wie gut die Wirtschaft läuft. Gute Daten stützen Aktien, schwache erhöhen die Chance auf Zinssenkungen." },
  { key: "rohstoffe", label: "Rohstoffe", re: /(Weizen|Kupfer|Rohstoff|Agrar|wheat|copper|commodit)/i,
    assets: ["wheat", "copper"], meaning: "Rohstoffpreise reagieren auf Wetter, Kriege und Nachfrage aus China – stark schwankend, aber kaum mit Aktien verbunden." },
  { key: "anleihen", label: "Anleihen", re: /(Anleihe|Bundesanleihe|\bBunds?\b|Staatsanleihe|Rendite zehnjähriger|\bbonds?\b|Treasur|yields?)/i,
    classes: ["Anleihen"], meaning: "Steigen die Renditen neuer Anleihen, fallen die Kurse bestehender Anleihen – und umgekehrt." },
  { key: "handel", label: "Handel & Politik", re: /(Zoll|Zölle|Handelsstreit|Handelskrieg|Sanktion|Wahl|Regierung|tariffs?|trade war|sanctions?|election)/i,
    classes: ["Aktien & ETFs", "Rohstoffe"], meaning: "Politik und Zölle verändern Lieferketten und Gewinne. Breit gestreute Depots federn einzelne Länder-Risiken ab." },
];
const NEWS_POS = /(steig|Rekord|Höchst|Gewinn|\bPlus\b|erhol|Rally|zieht an|legt zu|übertr|optimis|Aufschwung|Aufwind|stark|surge|rall(y|ies)|gains?|jumps?|record|beats?|soars?|rises?|climbs?|boost|higher|upgrade)/gi;
const NEWS_NEG = /(fällt|fallen|sinkt|Verlust|Minus|Absturz|stürzt|Einbruch|bricht ein|Krise|Rezession|Angst|Sorge|schwach|Pleite|Insolvenz|Warnung|Crash|Ausverkauf|plunge|slump|falls?|drops?|loss|tumbles?|fears?|crisis|warns?|lower|downgrade|sell-?off|cuts? jobs)/gi;

function newsSentiment(text) {
  const pos = (String(text).match(NEWS_POS) || []).length;
  const neg = (String(text).match(NEWS_NEG) || []).length;
  return pos > neg ? "+" : neg > pos ? "-" : "=";
}
/** Ordnet eine Meldung Themen zu und prüft, welche Positionen im Depot betroffen sind. */
function analyzeNews(item, state) {
  const text = `${item.title} ${item.summary || ""}`;
  const topics = NEWS_TOPICS.filter((t) => t.re.test(text));
  const ids = new Set();
  for (const t of topics) {
    for (const id of t.assets || []) ids.add(id);
    for (const cls of t.classes || []) {
      for (const a of Object.values(state.assets)) if (a.cls === cls) ids.add(a.id);
    }
  }
  const total = Math.max(state.total(), 1);
  const affected = [...ids].filter((id) => id === "cash" ? state.data.cash > 0 : state.data.holdings[id])
    .map((id) => ({ id, name: state.assets[id].name, share: (id === "cash" ? state.data.cash : state.holdingValue(id)) / total }))
    .sort((a, b) => b.share - a.share);
  const exposure = affected.reduce((s, x) => s + x.share, 0);
  return { topics, sentiment: newsSentiment(text), affected, exposure,
    meaning: topics.length ? topics[0].meaning : "Allgemeine Wirtschaftsmeldung. Frag dich: Ändert das etwas an meinem langfristigen Plan? Meist lautet die Antwort Nein." };
}

// ---------------------------------------------------------------------
// Anlegerpsychologie: Fragebogen, Denkfallen, Anlegertyp
// ---------------------------------------------------------------------
const PSYCH_DIMS = {
  risk: { name: "Risikotoleranz", text: "Wie viel Schwankung du aushältst, um Chancen zu nutzen." },
  calm: { name: "Verlust-Gelassenheit", text: "Wie stark Verluste dich schmerzen (Verlustaversion)." },
  emo: { name: "Emotionale Stabilität", text: "Wie ruhig du in Krisen und bei Kursstürzen bleibst." },
  patience: { name: "Geduld", text: "Ob du später mehr bekommen willst statt sofort weniger." },
  indep: { name: "Unabhängigkeit", text: "Ob du dich von Hype, Freunden und Social Media leiten lässt." },
  calib: { name: "Realistische Selbsteinschätzung", text: "Ob du dein Können richtig einschätzt (Selbstüberschätzung)." },
  disc: { name: "Disziplin", text: "Ob du nach Regeln entscheidest statt nach Gefühl oder alten Preisen." },
  know: { name: "Finanzwissen", text: "Zinseszins, Inflation, Streuung – die drei Grundfragen und mehr." },
};

const BIASES = {
  loss: { name: "Verlustaversion", text: "Verluste schmerzen etwa doppelt so stark, wie gleich große Gewinne freuen (Kahneman & Tversky).", cure: "Denke in Jahren, nicht in Tagen. Schau dir im Simulator an, wie oft ein breites Depot nach Rückgängen wieder gestiegen ist.", go: "simulator" },
  panic: { name: "Panikverkauf", text: "In Crashs verkaufen viele genau am Tiefpunkt – und verpassen die Erholung.", cure: "Schreibe heute deinen Krisenplan (unten). Er entscheidet für dich, wenn die Gefühle laut sind.", go: "profile" },
  myopic: { name: "Kurzsichtigkeit", text: "Wer täglich ins Depot schaut, sieht ständig kleine Verluste und handelt öfter falsch.", cure: "Prüfe dein Depot einmal im Monat. Schalte Kurs-Benachrichtigungen ab.", go: "portfolio" },
  present: { name: "Gegenwartsfalle", text: "Heute wiegt schwerer als morgen – deshalb wird Sparen oft verschoben.", cure: "Richte einen Sparplan ein, der automatisch am Monatsanfang läuft.", go: "portfolio" },
  fomo: { name: "Herdentrieb / FOMO", text: "Die Angst, etwas zu verpassen, lässt dich kaufen, wenn die Preise schon hoch sind.", cure: "24-Stunden-Regel: Zwischen Idee und Kauf liegt mindestens ein Tag und ein Blick in den Simulator.", go: "news" },
  overconf: { name: "Selbstüberschätzung", text: "Die meisten halten sich für überdurchschnittlich – mathematisch unmöglich. Folge: zu viel Handel, zu wenig Streuung.", cure: "Vergleiche deine Ideen mit einem einfachen Welt-ETF als Maßstab (Benchmark).", go: "portfolio" },
  dispo: { name: "Dispositionseffekt", text: "Gewinner werden zu früh verkauft, Verlierer zu lange gehalten, um den Verlust nicht ‚wahr‘ zu machen.", cure: "Frag bei jeder Position: Würde ich sie heute zu diesem Preis neu kaufen?", go: "portfolio" },
  anchor: { name: "Ankereffekt", text: "Ein alter Preis (z. B. dein Kaufkurs) wird zum Maßstab, obwohl er über den Wert nichts sagt.", cure: "Bewerte Anlagen nach Aussichten und Kennzahlen, nicht nach dem Kaufkurs.", go: "learn" },
  mental: { name: "Mentale Buchführung", text: "Geld wird je nach Herkunft verschieden behandelt (‚Bonus-Geld darf ich verzocken‘).", cure: "Jeder Euro ist gleich viel wert. Plane Sonderzahlungen genauso wie dein Gehalt.", go: "goals" },
  home: { name: "Heimatmarkt-Neigung", text: "Man investiert überwiegend im eigenen Land, weil es vertraut wirkt – das erhöht das Klumpenrisiko.", cure: "Deutschland ist nur rund 2 % der Weltbörsen. Ein Welt-ETF streut automatisch.", go: "simulator" },
};

// [id, Dimension, Frage, Erklärung, [[Antwort, Punkte 0–1, Denkfalle oder null], …]]
const PSYCH_QUESTIONS = [
  ["q-risk1", "risk", "Eine Anlage kann in einem Jahr +40 % oder −25 % bringen. Wie viel deines Ersparten steckst du hinein?", "Misst deine Risikobereitschaft mit konkreten Zahlen statt mit Gefühl.",
    [["Gar nichts", 0, null], ["Etwa 5 %", 0.35, null], ["Etwa 20 %", 0.7, null], ["Mehr als die Hälfte", 1, "overconf"]]],
  ["q-risk2", "risk", "Du hast 1.000 € gewonnen. Was wählst du?", "Gleicher oder höherer Erwartungswert, aber mehr Risiko – zeigt, wie sehr du Sicherheit schätzt.",
    [["Sicher 1.000 € behalten", 0, null], ["50 % Chance auf 2.200 €, sonst 0 €", 0.6, null], ["20 % Chance auf 6.000 €, sonst 0 €", 1, null]]],
  ["q-risk3", "risk", "Wie beschreiben dich Freunde beim Thema Geld?", "Selbstbild – wird mit deinen Antworten auf die Rechen-Fragen verglichen.",
    [["Sicherheitsmensch", 0, null], ["Eher vorsichtig", 0.33, null], ["Bereit für Risiko, wenn ich es verstehe", 0.67, null], ["Abenteurer", 1, null]]],
  ["q-loss1", "calm", "Münzwurf: Bei Kopf verlierst du 100 €. Ab welchem Gewinn bei Zahl spielst du mit?", "Klassischer Test der Verlustaversion. Ab 110 € wäre die Wette schon fair und lohnend.",
    [["Ab 110 €", 1, null], ["Ab 150 €", 0.75, null], ["Ab 200 €", 0.5, "loss"], ["Ab 300 €", 0.25, "loss"], ["Ich spiele gar nicht", 0, "loss"]]],
  ["q-loss2", "calm", "Deine Aktie liegt 20 % im Minus. Was fühlst du am ehesten?", "Zeigt, ob Verluste dein Handeln steuern.",
    [["Ärger – ich will das Geld zurückholen", 0.15, "dispo"], ["Unruhe – ich schaue ständig nach", 0.35, "myopic"], ["Ich prüfe, ob der Kaufgrund noch stimmt", 0.9, null], ["Gelassenheit – Schwankungen waren eingeplant", 1, null]]],
  ["q-emo1", "emo", "Dein Depot fällt in drei Wochen um 25 %. Was tust du?", "Der wichtigste Moment für Anleger: Wer jetzt verkauft, macht Buchverluste endgültig.",
    [["Alles verkaufen, bevor es schlimmer wird", 0, "panic"], ["Einen Teil verkaufen", 0.35, "panic"], ["Nichts – abwarten", 0.8, null], ["Nach Plan nachkaufen", 1, null]]],
  ["q-emo2", "emo", "Wie oft würdest du in dein Depot schauen?", "Häufiges Schauen verstärkt den Verlustschmerz (kurzsichtige Verlustaversion).",
    [["Mehrmals am Tag", 0.1, "myopic"], ["Täglich", 0.35, "myopic"], ["Wöchentlich", 0.75, null], ["Monatlich oder seltener", 1, null]]],
  ["q-pat1", "patience", "Was nimmst du: 100 € heute oder 110 € in einem Monat?", "10 % in einem Monat wären über 200 % im Jahr – warten lohnt sich hier fast immer.",
    [["100 € heute", 0.1, "present"], ["110 € in einem Monat", 1, null]]],
  ["q-pat2", "patience", "Und jetzt: 100 € in 11 Monaten oder 110 € in 12 Monaten?", "Gleicher Abstand wie eben. Wer eben ‚heute‘ und jetzt ‚12 Monate‘ wählt, zeigt die Gegenwartsfalle.",
    [["100 € in 11 Monaten", 0.4, null], ["110 € in 12 Monaten", 1, null]]],
  ["q-ind1", "indep", "Alle reden über eine Aktie, die sich verdreifacht hat. Du …", "Herdentrieb: Wenn alle davon reden, ist der größte Teil des Anstiegs oft schon vorbei.",
    [["… kaufe sofort, bevor sie weiter steigt", 0, "fomo"], ["… kaufe eine kleine Position", 0.4, "fomo"], ["… recherchiere und warte meist ab", 0.85, null], ["… ignoriere sie, sie passt nicht zu meinem Plan", 1, null]]],
  ["q-ind2", "indep", "Woher kommen deine Anlage-Ideen meistens?", "Quellen prägen Entscheidungen – Social Media belohnt Aufregung, nicht Qualität.",
    [["Social Media und Freunde", 0.2, "fomo"], ["Nachrichten und Schlagzeilen", 0.5, null], ["Eigene Analyse", 0.8, null], ["Fester Plan, z. B. ETF-Sparplan", 1, null]]],
  ["q-cal1", "calib", "Wie gut kannst du im Vergleich zu anderen Privatanlegern Aktien auswählen?", "Über 70 % halten sich für besser als den Durchschnitt.",
    [["Deutlich besser", 0.1, "overconf"], ["Etwas besser", 0.4, "overconf"], ["Durchschnittlich", 0.85, null], ["Weiß ich ehrlich nicht", 1, null]]],
  ["q-cal2", "calib", "Schätze: Wie viele aktiv gemanagte Aktienfonds schlagen über 15 Jahre ihren Vergleichsindex?", "Studien (z. B. S&P SPIVA) zeigen: nur rund jeder zehnte.",
    [["Etwa 70 %", 0, "overconf"], ["Etwa 50 %", 0.3, null], ["Etwa 30 %", 0.6, null], ["Etwa 10 %", 1, null]]],
  ["q-dis1", "disc", "Aktie A liegt 30 % im Plus, Aktie B 30 % im Minus. Du brauchst Geld. Was verkaufst du?", "Der Dispositionseffekt: Gewinne werden gern mitgenommen, Verluste ‚ausgesessen‘.",
    [["A, den Gewinner", 0.2, "dispo"], ["B, damit der Ärger weg ist", 0.5, null], ["Beide je zur Hälfte", 0.6, null], ["Die mit den schlechteren Aussichten", 1, null]]],
  ["q-dis2", "disc", "Eine Aktie fiel von 100 € auf 60 €. Was stimmt?", "Der Ankereffekt: Der alte Preis fühlt sich ‚richtig‘ an, ist aber kein Maßstab.",
    [["Sie ist jetzt günstig", 0.1, "anchor"], ["Sie muss wieder auf 100 € steigen", 0, "anchor"], ["Der alte Preis sagt nichts über den heutigen Wert", 1, null]]],
  ["q-dis3", "disc", "Du bekommst 2.000 € Steuererstattung. Was machst du?", "Mentale Buchführung: Geld aus ‚Extra-Töpfen‘ wird oft leichtsinniger ausgegeben.",
    [["Heißer Tipp – ist ja Bonusgeld", 0, "mental"], ["Ich gönne mir alles davon", 0.3, "mental"], ["Notgroschen oder Schulden zuerst", 0.9, null], ["Wie normales Geld nach meinem Plan", 1, null]]],
  ["q-kn1", "know", "100 € liegen 5 Jahre bei 2 % Zinsen pro Jahr. Wie viel hast du danach?", "Grundfrage 1 (Zinseszins) aus der Finanzwissen-Forschung von Lusardi & Mitchell.",
    [["Mehr als 110 €", 1, null], ["Genau 110 €", 0.3, null], ["Weniger als 110 €", 0, null], ["Weiß nicht", 0, null]]],
  ["q-kn2", "know", "Dein Zins ist 1 %, die Inflation 2 %. Was kannst du dir nach einem Jahr kaufen?", "Grundfrage 2 (Inflation): Real verlierst du hier jedes Jahr etwa 1 %.",
    [["Mehr als heute", 0, null], ["Genauso viel", 0, null], ["Weniger als heute", 1, null], ["Weiß nicht", 0, null]]],
  ["q-kn3", "know", "„Eine einzelne Aktie ist meist sicherer als ein breiter Aktienfonds.“", "Grundfrage 3 (Streuung): Ein Fonds verteilt das Risiko auf viele Firmen.",
    [["Stimmt", 0, null], ["Stimmt nicht", 1, null], ["Weiß nicht", 0, null]]],
  ["q-kn4", "know", "Welchen Anteil deines Aktien-Gelds würdest du in deutsche Firmen stecken?", "Deutschland macht rund 2 % des Welt-Aktienmarkts aus.",
    [["Mehr als 60 %", 0.15, "home"], ["30 bis 60 %", 0.45, "home"], ["10 bis 30 %", 0.8, null], ["So viel wie im Welt-ETF", 1, null]]],
];

const INVESTOR_TYPES = {
  safe: { name: "Sicherheits-Typ", emoji: "🛡️", text: "Du schützt dein Geld zuerst. Das bewahrt dich vor großen Fehlern, kann aber Rendite kosten – vor allem durch Inflation.",
    strength: "Kaum Gefahr von Zockerei und Panik.", risk: "Zu viel Tagesgeld verliert real an Wert.", tips: ["Ein kleiner, breiter ETF-Sparplan ist ein guter erster Schritt.", "Lege den Notgroschen fest – alles darüber darf langfristig arbeiten.", "Spiele im Simulator ‚Vorsichtig‘ gegen ‚Ausgewogen‘ mit Inflation durch."] },
  feel: { name: "Gefühls-Typ", emoji: "🌊", text: "Stimmungen, Schlagzeilen und Kursbewegungen beeinflussen dich stark. Das ist menschlich – aber teuer.",
    strength: "Du bist aufmerksam und reagierst schnell.", risk: "Kaufen im Hype, Verkaufen in der Panik.", tips: ["Schreibe deinen Krisenplan und lies ihn bei jedem Rückgang.", "Automatisiere mit Sparplänen – dann entscheidet der Plan.", "Schau nur einmal im Monat ins Depot."] },
  adventure: { name: "Abenteuer-Typ", emoji: "🚀", text: "Du liebst Chancen und traust dir viel zu. Mut ist gut – Selbstüberschätzung führt aber zu Klumpenrisiken.",
    strength: "Du nutzt Chancen, die andere übersehen.", risk: "Zu wenig Streuung, zu viel Handel.", tips: ["Höchstens 10 % für ‚Spielgeld‘, der Rest breit gestreut.", "Vergleiche jede Idee mit dem Welt-ETF als Benchmark.", "Mache den Crash-Test im Simulator mit deinem Depot."] },
  analyst: { name: "Analyse-Typ", emoji: "🔬", text: "Du denkst nach, kennst die Grundlagen und schätzt dich realistisch ein. Achte nur darauf, nicht zu viel zu optimieren.",
    strength: "Fundierte, ruhige Entscheidungen.", risk: "Analyse-Lähmung oder zu häufiges Umschichten.", tips: ["Lege feste Rebalancing-Termine fest (z. B. einmal im Jahr).", "Nutze Korrelationen und Drawdown im Depot-Bereich.", "Teste Absicherungen im Strategie-Labor."] },
  plan: { name: "Planungs-Typ", emoji: "🧭", text: "Du bist ausgewogen: bereit für Risiko, aber mit Regeln. Das ist die beste Basis für langfristigen Erfolg.",
    strength: "Disziplin und Geduld.", risk: "Pläne veralten, wenn sich das Leben ändert.", tips: ["Prüfe einmal im Jahr Ziele und Aufteilung.", "Erhöhe die Sparrate bei jeder Gehaltserhöhung.", "Dokumentiere deine Regeln – unten im Profil."] },
};

/** Wertet den Fragebogen aus: Werte je Dimension, Denkfallen, Typ, gemessenes Risiko */
function psychResult(answers) {
  const dims = {};
  const sums = {};
  const biasHits = {};
  let answered = 0;
  for (const [id, dim, , , opts] of PSYCH_QUESTIONS) {
    const k = answers[id];
    if (k === undefined || k === null || !opts[k]) continue;
    answered++;
    const [, score, bias] = opts[k];
    sums[dim] = sums[dim] || [0, 0];
    sums[dim][0] += score; sums[dim][1] += 1;
    if (bias) biasHits[bias] = (biasHits[bias] || 0) + 1;
  }
  for (const d of Object.keys(PSYCH_DIMS)) dims[d] = sums[d] ? sums[d][0] / sums[d][1] : null;
  // Gegenwartsfalle: "heute" gewählt, aber bei gleichem Abstand in der Zukunft "später"
  if (answers["q-pat1"] === 0 && answers["q-pat2"] === 1) biasHits.present = (biasHits.present || 0) + 1;
  const v = (d, f = 0.5) => (dims[d] === null ? f : dims[d]);
  const lossOpt = answers["q-loss1"];
  const lambda = lossOpt === undefined ? null : [1.1, 1.5, 2, 3, 4][lossOpt];
  const measuredRisk = Math.max(1, Math.min(7, Math.round(1 + 6 * (0.55 * v("risk") + 0.25 * v("calm") + 0.2 * v("emo")))));
  let type = "plan";
  if (v("risk") < 0.35) type = "safe";
  else if (v("emo") < 0.45 || v("indep") < 0.4) type = "feel";
  else if (v("risk") >= 0.65 && v("calib") < 0.55) type = "adventure";
  else if (v("know") >= 0.75 && v("calib") >= 0.7) type = "analyst";
  const biases = Object.entries(biasHits).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ key: k, n, ...BIASES[k] }));
  return { dims, biases, type, lambda, measuredRisk, answered, total: PSYCH_QUESTIONS.length };
}

// ---------------------------------------------------------------------
// Echte Marktdaten: Kürzel (Yahoo Finance) für Indizes und reale Gegenstücke
// ---------------------------------------------------------------------
const REAL_INDICES = [["^GDAXI", "DAX"], ["^STOXX50E", "Euro Stoxx 50"], ["^GSPC", "S&P 500"], ["^IXIC", "Nasdaq"],
  ["^N225", "Nikkei 225"], ["EURUSD=X", "Euro / US-Dollar"], ["GC=F", "Gold"], ["BZ=F", "Öl (Brent)"], ["BTC-EUR", "Bitcoin"], ["^TNX", "US-Zins 10 Jahre"]];
const REAL_TWINS = {
  "world-etf": ["EUNL.DE", "iShares Core MSCI World"], "usa500": ["SXR8.DE", "iShares Core S&P 500"],
  "clean": ["IQQH.DE", "iShares Global Clean Energy"], "reit-res": ["VNA.DE", "Vonovia"],
  "btc": ["BTC-EUR", "Bitcoin"], "eth": ["ETH-EUR", "Ethereum"], "gold": ["GC=F", "Gold (Future)"],
  "oil": ["BZ=F", "Brent (Future)"], "copper": ["HG=F", "Kupfer (Future)"], "wheat": ["ZW=F", "Weizen (Future)"],
};

// ---------------------------------------------------------------------
// Zustand: Profil, Depot, Lernfortschritt
// ---------------------------------------------------------------------
function todayIso(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}

function defaultState() {
  const year = new Date().getFullYear();
  return {
    profile: { name: "", age: "25–39", risk: 4, values: ["Nachhaltigkeit"], simple: false, onboarded: false },
    goals: [{ kind: "Vermögen aufbauen", target: 50000, year: year + 10, monthly: 250, share: 0.7 }],
    cash: 3150,
    holdings: { "world-etf": [132, 84.10], "reit-res": [568, 25.20], "btc": [0.1, 41000],
      "eth": [1.24, 1950], "gold": [2.15, 1820], "infra": [56.5, 50.0] },
    transactions: [{ date: todayIso(-200), kind: "Einzahlung", asset: "", amount: 40000 }],
    lessons: [],
    targets: null,          // Zielaufteilung je Anlageklasse (null = passend zum Risikoprofil)
    plans: [{ id: "world-etf", amount: 150 }, { id: "green-bond", amount: 50 }],   // Sparpläne pro Monat
    psych: { answers: {}, crisisPlan: "", rules: [], doneAt: "" },   // Anlegerpsychologie
    newsKey: "",            // optional: kostenloser Finnhub-Schlüssel für mehr Weltnachrichten
    theme: "schwarz",       // Darstellung: "schwarz" oder "nachtblau"
    watch: ["SAP.DE", "SIE.DE", "AAPL", "NVDA"],   // eigene Watchlist (echte Kürzel)
  };
}

class AppState {
  /** saved = gespeicherte Daten (oder null), onSave = Funktion zum Speichern */
  constructor(saved, onSave) {
    this.data = Object.assign(defaultState(), saved || {});
    this.data.profile = Object.assign(defaultState().profile, this.data.profile || {});
    this.data.psych = Object.assign(defaultState().psych, this.data.psych || {});
    this.assets = makeAssets();
    this.rng = makeRng(Date.now() % 100000);
    this.onSave = onSave || (() => {});
  }
  get profile() { return this.data.profile; }
  save() { this.onSave(this.data); }

  /** Live-Kurse: kleine zufällige Bewegung alle paar Sekunden */
  tick() {
    const dt = 1 / (365 * 24 * 60);
    for (const a of Object.values(this.assets)) {
      if (a.vol <= 0) continue;
      a.price *= Math.exp(a.vol * Math.sqrt(dt) * this.rng.gauss() * 3);
      a.history[364] = a.price;
      a.dayChange = a.price / a.history[363] - 1;
    }
  }

  // --- Depot ---
  holdingValue(id) { return this.data.holdings[id][0] * this.assets[id].price; }
  total() { return this.data.cash + Object.keys(this.data.holdings).reduce((s, k) => s + this.holdingValue(k), 0); }
  invested() { return Object.values(this.data.holdings).reduce((s, [q, p]) => s + q * p, 0); }
  allocation() {
    const by = { "Cash": this.data.cash };
    for (const k of Object.keys(this.data.holdings)) {
      const c = this.assets[k].cls;
      by[c] = (by[c] || 0) + this.holdingValue(k);
    }
    const tot = Math.max(Object.values(by).reduce((s, v) => s + v, 0), 1);
    return Object.entries(by).filter(([, v]) => v > 0).map(([c, v]) => [c, v, v / tot]).sort((a, b) => b[1] - a[1]);
  }
  history() {
    const out = [];
    for (let i = 0; i < 365; i++) {
      let v = this.data.cash;
      for (const [k, [q]] of Object.entries(this.data.holdings)) v += q * this.assets[k].history[i];
      out.push(v);
    }
    return out;
  }
  monthlyIncome() {
    const inc = Object.keys(this.data.holdings).reduce((s, k) => s + this.holdingValue(k) * this.assets[k].income, 0);
    return (inc + this.data.cash * 0.02) / 12;
  }
  riskScore() {
    const tot = this.total();
    if (tot <= 0) return 1;
    let r = this.data.cash / tot;
    for (const k of Object.keys(this.data.holdings)) r += this.holdingValue(k) / tot * this.assets[k].risk;
    return r;
  }
  valueScore(value) {
    const tot = this.total();
    if (tot <= 0) return 0;
    let s = this.data.cash / tot * assetScore(this.assets.cash, value);
    for (const k of Object.keys(this.data.holdings)) s += this.holdingValue(k) / tot * assetScore(this.assets[k], value);
    return s;
  }
  addTx(kind, amount, asset = "") {
    this.data.transactions.unshift({ date: todayIso(), kind, asset, amount });
    this.save();
  }
  deposit(amount) {
    if (!(amount > 0)) throw new Error("Bitte einen Betrag größer als 0 eingeben.");
    this.data.cash += amount;
    this.addTx("Einzahlung", amount);
  }
  withdraw(amount) {
    if (!(amount > 0) || amount > this.data.cash) throw new Error("Nicht genug Guthaben.");
    this.data.cash -= amount;
    this.addTx("Auszahlung", amount);
  }
  buy(id, amount) {
    const a = this.assets[id];
    if (!(amount > 0) || amount > this.data.cash) throw new Error("Nicht genug Guthaben. Zahle zuerst Geld ein.");
    if (a.course && !this.courseDone(a.course)) throw new Error("Bevor du Krypto handelst, schließe bitte den Kurs „Code verstehen“ ab.");
    const qty = amount / a.price;
    const [q, p] = this.data.holdings[id] || [0, a.price];
    this.data.holdings[id] = [q + qty, (q * p + amount) / (q + qty)];
    this.data.cash -= amount;
    this.addTx("Kauf", amount, a.name);
  }
  sell(id, amount) {
    const a = this.assets[id];
    if (!this.data.holdings[id]) throw new Error("Du besitzt dieses Asset nicht.");
    const [q, p] = this.data.holdings[id];
    const qty = Math.min(amount / a.price, q);
    if (!(qty > 0)) throw new Error("Bitte einen Betrag größer als 0 eingeben.");
    if (q - qty < 1e-9) delete this.data.holdings[id];
    else this.data.holdings[id] = [q - qty, p];
    this.data.cash += qty * a.price;
    this.addTx("Verkauf", qty * a.price, a.name);
  }

  // --- Portfolio-Management ---
  /** Alle Positionen mit Wert, Gewicht, Gewinn/Verlust, Tagesänderung und Ertrag */
  positions() {
    const tot = Math.max(this.total(), 1);
    return Object.entries(this.data.holdings).map(([id, [q, avg]]) => {
      const a = this.assets[id];
      const value = q * a.price, cost = q * avg;
      return { id, a, q, avg, value, cost, pl: value - cost, plPct: cost ? value / cost - 1 : 0, weight: value / tot,
        day: a.dayChange, dayEur: value - value / (1 + a.dayChange), income: value * a.income };
    });
  }
  targets() { return this.data.targets || defaultTargets(this.profile.risk); }
  /** Ist- und Zielwerte je Anlageklasse und was zu kaufen/verkaufen wäre */
  rebalancePlan() {
    const tot = this.total();
    const cur = Object.fromEntries(this.allocation().map(([c, v]) => [c, v]));
    const t = this.targets();
    return ASSET_CLASSES.filter((c) => (t[c] || 0) > 0 || (cur[c] || 0) > 0).map((c) => {
      const now = cur[c] || 0, goal = (t[c] || 0) * tot;
      return { cls: c, now, goal, nowPct: now / Math.max(tot, 1), goalPct: t[c] || 0, diff: goal - now };
    });
  }
  /** Führt das Rebalancing im Demo-Depot aus: erst verkaufen, dann kaufen. Gibt ein Protokoll zurück. */
  rebalance(threshold = 0.01) {
    const tot = this.total();
    const plan = this.rebalancePlan();
    const log = [];
    for (const p of plan) {
      if (p.cls === "Cash" || p.diff >= -threshold * tot) continue;
      let rest = -p.diff;
      const pos = this.positions().filter((x) => x.a.cls === p.cls).sort((a, b) => b.value - a.value);
      for (const x of pos) {
        if (rest <= 1) break;
        const amt = Math.min(rest, x.value);
        this.sell(x.id, amt);
        log.push(`Verkauf ${x.a.name}: ${fmtEur(amt)}`);
        rest -= amt;
      }
    }
    for (const p of plan) {
      if (p.cls === "Cash" || p.diff <= threshold * tot) continue;
      const pos = this.positions().filter((x) => x.a.cls === p.cls).sort((a, b) => b.value - a.value);
      const id = pos.length ? pos[0].id : CLASS_DEFAULT_ASSET[p.cls];
      const amt = Math.min(p.diff, this.data.cash);
      if (!id || amt < 1) continue;
      try { this.buy(id, amt); log.push(`Kauf ${this.assets[id].name}: ${fmtEur(amt)}`); }
      catch (err) { log.push(`${this.assets[id].name} übersprungen: ${err.message}`); }
    }
    return log;
  }
  /** Führt alle Sparpläne einmal aus (ein Monat). */
  runPlans() {
    const log = [];
    for (const p of this.data.plans) {
      try { this.buy(p.id, p.amount); log.push(`✓ ${this.assets[p.id].name}: ${fmtEur(p.amount)}`); }
      catch (err) { log.push(`✗ ${this.assets[p.id].name}: ${err.message}`); }
    }
    return log;
  }
  /** Wert je Anlageklasse über die letzten 365 Tage (für das Flächendiagramm) */
  classHistory() {
    const out = {};
    for (const [k, [q]] of Object.entries(this.data.holdings)) {
      const c = this.assets[k].cls;
      out[c] = out[c] || new Array(365).fill(0);
      for (let i = 0; i < 365; i++) out[c][i] += q * this.assets[k].history[i];
    }
    out["Cash"] = new Array(365).fill(this.data.cash);
    return out;
  }

  // --- Lernen ---
  courseProgress(course) {
    return course.lessons.filter(l => this.data.lessons.includes(l.id)).length / course.lessons.length;
  }
  courseDone(id) { const c = courseById(id); return !c || this.courseProgress(c) >= 1; }
  learningProgress() {
    const all = COURSES.flatMap(c => c.lessons);
    return all.filter(l => this.data.lessons.includes(l.id)).length / all.length;
  }
  recommended() {
    const rel = c => {
      let s = c.values.filter(v => this.profile.values.includes(v)).length * 1.5;
      if (c.id === "basics") s += 2;
      if (c.id === "crypto-code") s += 2;
      if (this.courseProgress(c) >= 1) s -= 5;
      return s;
    };
    return COURSES.slice().sort((a, b) => rel(b) - rel(a));
  }
}

// Für Tests mit Node (wird in Electron ignoriert)
if (typeof module !== "undefined" && module.exports) {
  module.exports = { fmtNum, fmtEur, fmtPct, makeAssets, valueMatch, portfolioStats, simulate, futureValue,
    requiredMonthly, blackScholes, derivativeProfit, attackerSuccess, sha256, MiniChain, runChainScript,
    CityModel, BUILDINGS, GAMES, nash, tournament, AppState, defaultState, COURSES,
    riskMetrics, drawdownSeries, monthlyReturns, sma, pearson, dailyReturns, concentration, defaultTargets,
    analyzeNews, newsSentiment, psychResult, PSYCH_QUESTIONS };
}
