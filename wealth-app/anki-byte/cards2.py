# Karten Teil 2: engines (Stadt), app.js, styles.css, Werkstatt
from mocks import *
from cards1 import C

C(b="Engines", t="Stadtmodell", lv=3, lay="blueprint", pose="love", art="Vorher / Nachher",
  ti="BUILDINGS – ein neues Gebäude für die Stadt",
  sp="Piep. Im Immobilien-Labor wirkt jedes Gebäude auf die Nachbarschaft. U-Bahn plus zwölf Prozent, Park plus acht, Industrie minus zehn. Diese Werte stehen in BUILDINGS. Wir bauen eine Kita. Familien lieben sie.",
  auf="Lege das Gebäude <b>Kita</b> an: Kosten 5 Mio., Effekt +0,07, Höhe 0,5, nicht vermietbar, 40 Jobs. Wo erscheint es?",
  code=code('''const BUILDINGS = {
  "Park":   { color: "#4db38c", cost: 2,  effect: 0.08, height: 0.08, rentable: false, pop: 0, jobs: 0,  info: "Grünfläche." },
  "Schule": { color: C.sky,     cost: 6,  effect: 0.06, height: 0.7,  rentable: false, pop: 0, jobs: 80, info: "Wichtig für Familien." },
!!   "Kita":   { color: "#ff9ec7", cost: 5,  effect: 0.07, height: 0.5,  rentable: false, pop: 0, jobs: 40, info: "Kinderbetreuung zieht Familien an." },
};'''),
  vor=mk(h("Immobilien-Labor", "", "SIMULATION", "#b8adff") + cd("Bauen · Budget 60 Mio. €", rows([("■ Park", "2 Mio."), ("■ Schule", "6 Mio."), ("■ U-Bahn", "12 Mio.")])), sel=6),
  nach=mk(h("Immobilien-Labor", "", "SIMULATION", "#b8adff") + cd("Bauen · Budget 60 Mio. €", rows([("■ Park", "2 Mio."), ("■ Schule", "6 Mio.")]) + '<div class="mk-row mk-new"><span style="color:#ff9ec7">■ Kita</span><span>5 Mio.</span></div>' + rows([("■ U-Bahn", "12 Mio.")])), sel=6),
  lsg="Die Kita erscheint automatisch in der <b>Werkzeugliste</b>, im <b>Stadtplan</b> und in der <b>3D-Stadt</b> (rosa, halbhoch). Ihr Effekt +7 % wirkt auf Felder im Umkreis von 2, schwächer mit Entfernung.<br><br>Für die Lebensqualität zählt sie noch nicht – dafür müsstest du in <code>stats()</code> eine Zeile wie <code>+ count(\"Kita\") * 5</code> ergänzen.",
  mb="Ein Objekt in BUILDINGS = ein neuer Baustein im Lego-Kasten der Stadt.")

# ============================================================ 06 APP.JS
C(b="App", t="render", lv=2, lay="classic", pose="think", art="Code lesen",
  ti="render() – die Bühne neu dekorieren",
  sp="Piep. Nach jeder Änderung deckt der Service die Bühne komplett neu ein. Das macht render. Seitenleiste, Reiterleiste, Kopfzeile und Inhalt. Woher weiß render, welche Seite gerade dran ist?",
  auf="Welche Variable entscheidet, welche Seite <code>render()</code> zeigt? Was passiert mit der Scroll-Position?",
  code=code('''function render({ top = false } = {}) {
  const scroll = $("detail").scrollTop;
  const route = view.stack[view.stack.length - 1];
  let body;
  if (route && route.type === "asset") body = pageAsset(route.id);
  else body = PAGES[view.section]();
  $("sidebar").innerHTML = sidebarHtml();
  $("screen").innerHTML = body;
  $("detail").scrollTop = top ? 0 : scroll;
}'''),
  lsg="<code>view.section</code> (z. B. <code>\"simulator\"</code>) wählt die Seite aus <code>PAGES</code>. Liegt etwas auf dem Stapel <code>view.stack</code> (Asset-Profil oder Lektion), wird das angezeigt – mit Zurück-Knopf.<br><br>Scroll: Die alte Position wird gemerkt und wiederhergestellt, außer bei <code>top: true</code> (neue Seite → nach oben).",
  mb="Bühnenbild komplett tauschen, aber das Publikum bleibt auf seinem Platz sitzen.")

C(b="App", t="data-click", lv=3, lay="terminal", pose="wink", art="Code lesen",
  ti="Garderobenmarken statt onclick",
  sp="Piep. Jeder Knopf bekommt eine Garderobenmarke, zum Beispiel s12. Die Aktion dazu liegt im Schrank, einer Map. Bei einem Klick schaut der Kellner nach der Marke und holt die passende Funktion. Warum nicht einfach onclick ins HTML schreiben?",
  auf="Erkläre den Weg von <code>btn(\"Kaufen\", fn)</code> bis zum Ausführen von <code>fn</code>. Warum ist das sicherer als <code>onclick=\"…\"</code>?",
  code=code('''function on(fn) {
  const id = actScope + (++actSeq);   // z. B. "s12"
  ACT[actScope].set(id, fn);
  return id;
}
function btn(text, fn) {
  return `<button class="btn primary" data-click="${on(fn)}">${text}</button>`;
}
document.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-click]");
  if (el && !el.disabled) runAction("data-click", el, ev);
});'''),
  lsg="<ol><li><code>on(fn)</code> legt <code>fn</code> unter einer neuen Nummer in die Map.</li><li>Der Knopf trägt nur die Nummer: <code>data-click=\"s12\"</code>.</li><li>Ein einziger Klick-Lauscher auf dem ganzen Dokument findet den Knopf mit <code>closest</code>, holt die Funktion zur Nummer und führt sie aus (mit Fehlerfang → Hinweis statt Absturz).</li></ol>Sicherer, weil die Hausordnung (CSP) <b>Inline-Skripte verbietet</b> – <code>onclick=\"…\"</code> würde gar nicht laufen.",
  mb="Garderobenmarke abgeben, Jacke (Funktion) kommt aus dem Schrank.")

C(b="App", t="tile", lv=2, lay="hero", pose="love", art="Vorher / Nachher",
  ti="Eine fünfte Kachel auf die Übersicht",
  sp="Piep. Die Kacheln oben auf der Übersicht baut die Funktion tile. Label, Wert, Untertitel. Wir fügen eine fünfte hinzu: Cash-Anteil. Wie viel deines Vermögens liegt sofort verfügbar auf dem Konto?",
  auf="Ergänze in <code>PAGES.dashboard</code> eine Kachel <b>Cash-Anteil</b>. Welche Daten brauchst du?",
  code=code('''const tiles = `<div class="tiles">
  ${tile("Gesamtvermögen", fmtEur(total), change(…) + " (30 Tage)")}
  ${tile("Monatlicher Cashflow", fmtEur(st.monthlyIncome()), "Mieten, Dividenden, Zinsen")}
  ${tile("Rendite (12 Monate)", change(total / hist[0] - 1), "ohne Einzahlungen")}
  ${tile("Risiko (Portfolio)", fmtNum(r, 1) + " / 7", …)}
!!   ${tile("Cash-Anteil", fmtPct(st.data.cash / total, 0), "sofort verfügbar")}
</div>`;'''),
  vor=dash(),
  nach=dash(tiles_extra=[("Cash-Anteil", "7 %", "sofort verfügbar", "mk-new")]),
  lsg="Du brauchst <code>st.data.cash</code> (Guthaben) und <code>total</code> (Gesamtvermögen, steht schon oben in der Funktion). <code>fmtPct(…, 0)</code> macht daraus „7 %“.<br><br>Das Raster mit <code>auto-fit</code> ordnet die 5 Kacheln selbst an – auf dem Handy in 2 Spalten.",
  mb="tile() = Fertig-Teller: Label, Hauptgericht (Wert), Beilage (Untertitel).")

C(b="App", t="Diagramme", lv=2, lay="mirror", pose="happy", art="Vorher / Nachher",
  ti="lineChart – Farbe und Fläche",
  sp="Piep. Die Performance-Kurve ist ein SVG. Die Funktion lineChart verbindet Punkte, wie Malen nach Zahlen. Die Farbe kommt aus der Küche, aus C blue. Mal die Kurve lila an.",
  auf="Ändere die Farbe der Performance-Kurve auf Lila. Welcher Wert gehört in <code>color</code>?",
  code=code('''lineChart({
!!   series: [{ values: hist, color: C.purple, area: true }],
  labels,
  h: 300,
  W: 560
})'''),
  vor=dash(),
  nach=dash(chart_color="#8c5ef5"),
  lsg="<code>C.purple</code> (= <code>#8c5ef5</code> aus engines.js). Mit <code>area: true</code> bekommt die Kurve die halbtransparente Fläche darunter.<br><br>Wichtig: Diagrammfarben stehen in <b>engines.js</b> (<code>C</code>), die Farben der Oberfläche in <b>styles.css</b>. Wer das ganze Farbschema ändert, ändert beide Stellen.",
  mb="Malen nach Zahlen: values = Punkte, color = Stiftfarbe, area = ausmalen.")

C(b="App", t="liveTick", lv=2, lay="radio", pose="wow", art="Quiz",
  ti="liveTick – die Runde alle 3 Sekunden",
  sp="Piep. Ein Kellner läuft alle drei Sekunden durch die App und füllt die Preisschilder nach. Das ist setInterval mit liveTick. Was passiert, wenn du dreihundert Millisekunden einstellst? Und was würdest du bei echten Kursen nehmen?",
  auf="Was ändert <code>setInterval(liveTick, 300)</code>? Welches Intervall passt für <b>echte</b> API-Kurse?",
  code=code('''!! setInterval(liveTick, 3000);   // alle 3 Sekunden

function liveTick() {
  st.tick();   // Demo-Kurse leicht bewegen
  document.querySelectorAll("[data-live='total']")
    .forEach((el) => { el.textContent = fmtEur(st.total()); });
}'''),
  lsg="300 ms → Zahlen flackern zehnmal pro Sekunde, schwer lesbar und unnötige Rechenarbeit (Akku).<br><br>Bei echten APIs: <b>60 Sekunden</b> oder mehr. Gratis-Zugänge erlauben nur begrenzt viele Abfragen pro Minute; für Lernende reicht minütlich völlig. liveTick ändert übrigens nur die Zahlen, nicht die ganze Seite – darum ist es schnell.",
  mb="Ein guter Kellner kommt regelmäßig – nicht jede Sekunde an den Tisch.")

C(b="App", t="toast", lv=1, lay="comic", pose="love", art="Vorher / Nachher",
  ti="toast – die kurze Erfolgsmeldung",
  sp="Piep. Nach dem Kauf erscheint unten kurz eine Meldung. Das ist ein Toast. Schreib ihn so, dass er motiviert. Aber ehrlich bleibt: Es ist eine Demo.",
  auf="Ändere den Text nach dem Kauf. Er soll motivieren und trotzdem „Demo“ enthalten.",
  code=code('''if (kind === "buy") st.buy(id, amount); else st.sell(id, amount);
!! toast("Gekauft! 🎉 Dein Demo-Depot wächst.");
render();'''),
  vor=mk(h("Welt-Aktien-ETF") + cd("Kaufen / Verkaufen", btns(bt("Kaufen"), bt2("Verkaufen"))) + '<span class="mk-toast">Buchung ausgeführt (Demo).</span>'),
  nach=mk(h("Welt-Aktien-ETF") + cd("Kaufen / Verkaufen", btns(bt("Kaufen"), bt2("Verkaufen"))) + '<span class="mk-toast mk-new">Gekauft! 🎉 Dein Demo-Depot wächst.</span>'),
  lsg="Jeder Text ist erlaubt, solange er klar sagt, was passiert ist. Gute Regel für Finanz-Apps: <b>Ergebnis + Ehrlichkeit</b> („Demo“, „simuliert“). Bei echtem Geld später: exakter Betrag und Stückzahl.",
  mb="Toast = kurze Klingel am Tisch: Was ist passiert? In 6 Wörtern.")

C(b="App", t="Einfacher Modus", lv=2, lay="note", pose="happy", art="Vorher / Nachher",
  ti="applySimple – Großdruck für alle",
  sp="Piep. InvestMind soll für junge und ältere Menschen funktionieren. Der einfache Modus macht alles größer und zeigt Erklärungen immer an. Technisch ist das nur eine Klasse am html-Element. Wie kann eine einzige Klasse die ganze App vergrößern?",
  auf="Warum reicht <code>html.simple { font-size: 18px }</code>, um <b>alle</b> Texte zu vergrößern?",
  code=code('''// app.js
function applySimple() {
  document.documentElement.classList.toggle("simple", !!st.profile.simple);
}
/* styles.css */
:root { font-size: 15px; }
!! html.simple { font-size: 18px; }
.subtitle { font-size: 1rem; }   /* rem = relativ zur html-Schrift */'''),
  vor=mk(h("Hallo!", "Dein Vermögen.") + tiles([("Gesamt", "48.366 €"), ("Cashflow", "92 €")], 2)),
  nach=mk('<div class="mk-new" style="font-size:12px">' + h("Hallo!", "Dein Vermögen.") + tiles([("Gesamt", "48.366 €"), ("Cashflow", "92 €")], 2) + '<div class="mk-sub">ⓘ So rechnen wir: … (immer offen)</div></div>'),
  lsg="Alle Größen in styles.css sind in <b>rem</b> angegeben – also „Vielfaches der Grundschrift von html“. Steigt die Grundschrift von 15 auf 18 px, wächst alles um 20 %: Texte, Knöpfe, Abstände.<br><br>Zusätzlich zeigt <code>hint()</code> im einfachen Modus die Erklärungen geöffnet, und die Seitenleiste zeigt Beschreibungen.",
  mb="rem = Zoom-Knopf der ganzen App: eine Zahl, alles wächst mit.")

C(b="App", t="Fallback-Design", lv=4, lay="stage", pose="think", art="Erklären",
  ti="ensureStyles – das Ersatzrad",
  sp="Piep. Erinnerst du dich an Fiddle? Da sah die App ohne Design aus. Seitdem trägt app.js ein Ersatzrad: Wenn styles.css nicht geladen wird, baut ensureStyles das Design selbst ein. Woran erkennt der Code, dass das Design fehlt?",
  auf="Woran erkennt <code>ensureStyles()</code>, dass styles.css fehlt?",
  code=code('''function ensureStyles() {
  const loaded = getComputedStyle(document.documentElement)
    .getPropertyValue("--bg-top").trim();
  if (loaded) return;                     // styles.css ist da
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(INVESTMIND_CSS);      // eingebautes Design
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  console.log("Hinweis: styles.css wurde nicht geladen – das eingebaute Design wird verwendet.");
}'''),
  vor='<div class="mk" style="background:#fff;color:#000;grid-template-columns:1fr"><div class="mk-ct" style="font-family:serif">InvestMind<br>Lernen · Simulieren · Investieren<br>[⌂] Übersicht [▢] Mein Depot …</div></div>',
  nach=dash(),
  lsg="Es fragt eine CSS-Variable ab, die nur styles.css setzt: <code>--bg-top</code>. Ist sie leer, wurde die Datei nicht geladen → eingebautes Design (<code>INVESTMIND_CSS</code>, automatisch aus styles.css erzeugt) wird nachgerüstet.<br><br>Diese Technik heißt <b>Feature Detection</b>: Erst prüfen, ob etwas da ist, dann reagieren.",
  mb="Ersatzrad im Kofferraum: Normalerweise unnötig, rettet aber die Fahrt.")

# ============================================================ 07 STYLES.CSS
GREEN = "--mka:#2ecc71;--mkb:#1abc9c"
C(b="Style", t=":root Farben", lv=1, lay="hero", pose="love", art="Vorher / Nachher",
  ti="Ein Farbeimer – die ganze App wird grün",
  sp="Piep. In styles.css stehen alle Farben ganz oben in root. Wie Farbeimer mit Etikett. Ändere den Eimer blue auf ein Grün. Was ändert sich überall? Und was bleibt blau?",
  auf="Ändere <code>--blue</code> auf <code>#2ecc71</code> und <code>--purple</code> auf <code>#1abc9c</code>. Was wird grün, was nicht?",
  code=code(''':root {
!!   --blue: #2ecc71;
!!   --purple: #1abc9c;
  --card: #161d42;
  --accent: linear-gradient(90deg, var(--blue), var(--purple));
}'''),
  vor=dash(),
  nach=dash(style=GREEN),
  lsg="<b>Grün werden:</b> aktiver Eintrag der Seitenleiste, Hauptknöpfe (Verlauf), Fortschrittsbalken, Fokus-Rahmen – alles, was <code>var(--blue)</code> oder <code>var(--accent)</code> nutzt.<br><b>Bleibt blau:</b> Diagrammlinien, weil sie ihre Farbe aus <code>C.blue</code> in engines.js holen.<br><br>Für ein komplettes neues Farbschema (z. B. eine Bank als Kunde) also beide Stellen ändern.",
  mb="Ein Eimer neu gefüllt → jede Wand mit diesem Etikett ändert sich.")

C(b="Style", t="Rundungen", lv=1, lay="classic", pose="happy", art="Vorher / Nachher",
  ti="--radius – rund oder eckig?",
  sp="Piep. Die runden Ecken der Karten kommen aus einer einzigen Variable: radius, 18 Pixel. Das ist der Swift-Look. Stell auf 4 Pixel. Wie wirkt die App dann?",
  auf="Ändere <code>--radius: 18px</code> auf <code>4px</code>. Wie wirkt die App? Für wen könnte das passen?",
  code=code(''':root {
!!   --radius: 4px;
}
.card {
  background: var(--card);
  border-radius: var(--radius);
}'''),
  vor=dash(style="--mkr:9px"),
  nach=dash(style="--mkr:1px"),
  lsg="Eckiger wirkt <b>sachlicher, technischer, „bankiger“</b>. Rund wirkt freundlicher und moderner – gut für junge Nutzer. Für eine B2B-Version (Banken) wäre ein Mittelweg wie 8–10 px denkbar.<br><br>Designentscheidungen sind Zielgruppen-Entscheidungen.",
  mb="Rund = Café, eckig = Bankschalter.")

C(b="Style", t="Knopf-Verlauf", lv=2, lay="comic", pose="wow", art="Vorher / Nachher",
  ti="Das Leuchtschild: .btn.primary",
  sp="Piep. Der wichtigste Knopf jeder Seite leuchtet im Verlauf von Blau nach Lila. Er heißt btn primary. Mach ihn orange. Aber nur den Knopf, nicht die ganze App.",
  auf="Gib <b>nur</b> den Hauptknöpfen einen Verlauf von Orange (<code>#ff9a3d</code>) zu Pink (<code>#ff4f7e</code>).",
  code=code('''.btn.primary {
!!   background: linear-gradient(90deg, #ff9a3d, #ff4f7e);
  color: #fff;
  box-shadow: 0 6px 16px rgba(255, 79, 126, 0.28);
}'''),
  vor=mk(h("Ein- und Auszahlen") + cd("Betrag: 250 €", btns(bt("Einzahlen"), bt2("Auszahlen"))), sel=1),
  nach=mk(h("Ein- und Auszahlen") + cd("Betrag: 250 €", btns(bt("Einzahlen", "mk-new") .replace('class="mk-bt mk-new"', 'class="mk-bt mk-new" style="background:linear-gradient(90deg,#ff9a3d,#ff4f7e)"'), bt2("Auszahlen"))), sel=1),
  lsg="Statt <code>var(--accent)</code> steht direkt der neue Verlauf in der Regel <code>.btn.primary</code>. So ändern sich <b>nur</b> Hauptknöpfe; Seitenleiste und Balken bleiben blau.<br><br>Faustregel: Variable ändern = überall. Regel ändern = nur dort.",
  mb="Variable = Eimer für alle Wände · Regel = nur dieses eine Schild neu lackieren.")

C(b="Style", t="Raster", lv=2, lay="blueprint", pose="think", art="Vorher / Nachher",
  ti="Regale stellen: grid und minmax",
  sp="Piep. Die Kacheln stehen in einem Raster. Jede Kachel ist mindestens 190 Pixel breit, sonst rutscht sie in die nächste Zeile. Was passiert, wenn das Minimum 300 Pixel ist?",
  auf="Was passiert mit den 4 Kacheln, wenn <code>minmax(190px, 1fr)</code> zu <code>minmax(300px, 1fr)</code> wird?",
  code=code('''.tiles {
  display: grid;
!!   grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 12px;
}'''),
  vor=mk(h("Hallo!") + tiles([("Gesamt", "48.366 €"), ("Cashflow", "92 €"), ("Rendite", "+2,6 %"), ("Risiko", "4,4")], 4)),
  nach=mk(h("Hallo!") + tiles([("Gesamt", "48.366 €"), ("Cashflow", "92 €"), ("Rendite", "+2,6 %"), ("Risiko", "4,4")], 2, "mk-new")),
  lsg="Weniger Kacheln passen in eine Zeile: Bei normaler Fensterbreite stehen sie <b>2 × 2</b> statt 4 nebeneinander. <code>auto-fit</code> rechnet automatisch, wie viele Spalten Platz haben.",
  mb="minmax = Mindestbreite pro Regalfach. Breitere Fächer = weniger pro Reihe.")

C(b="Style", t="@media", lv=3, lay="chat", pose="wink", art="Vorschau",
  ti="@media – der Umbau für das Handy",
  sp="Piep. Ziehst du das Fenster schmal, baut sich die App um. Die Seitenleiste verschwindet, unten erscheint eine Reiterleiste wie beim iPhone. Das steuert eine Media-Query: Regeln, die nur unter 760 Pixeln gelten.",
  auf="Was passiert unter 760 px Breite mit <code>#sidebar</code> und <code>#tabbar</code>?",
  code=code('''@media (max-width: 760px) {
  #sidebar { position: fixed; transform: translateX(-100%); }   /* raus geschoben */
  #tabbar  { display: grid; grid-template-columns: repeat(5, 1fr); }
  .tiles   { grid-template-columns: 1fr 1fr; }
}'''),
  vor=dash(),
  nach=phone(h("Hallo!") + tiles([("Gesamt", "48.366 €"), ("Cashflow", "92 €"), ("Rendite", "+2,6 %"), ("Risiko", "4,4")], 2) + cd("Performance", chart())),
  lsg="Die <b>Seitenleiste</b> wird nach links aus dem Bild geschoben (über „Mehr“ kommt sie als Menü zurück). Die <b>Reiterleiste</b> erscheint unten mit 5 Reitern. Kacheln stehen in 2 Spalten.<br><br>So läuft dieselbe App am Laptop und am Handy – genau wie die Swift-Version mit NavigationSplitView und TabView.",
  mb="Gleiches Restaurant, kleiner Raum: Food-Truck-Modus.")

# ============================================================ 08 WERKSTATT (geführt)
C(b="Werkstatt", t="Erster Umbau", lv=1, lay="classic", pose="happy", art="Werkstatt",
  ti="Werkstatt 1: Deinen Namen in die App",
  sp="Piep. Jetzt baust du selbst. Erster Auftrag: Der Untertitel der App soll deinen Slogan zeigen. Er steht als APP CLAIM in engines.js. Geh die Schritte durch und hak sie ab.",
  auf="Ändere <code>APP_CLAIM</code> in deinen eigenen Slogan und prüfe das Ergebnis in der App.",
  code=code('''const APP_NAME = "InvestMind";
!! const APP_CLAIM = "Erst verstehen, dann investieren";'''),
  steps=steps("Öffne <code>engines.js</code> (in Fiddle: <code>renderer.js</code>, Teil A).", "Suche mit <code>Strg + F</code> nach <code>APP_CLAIM</code>.", "Ersetze den Text in den Anführungszeichen. Anführungszeichen stehen lassen!", "Speichern mit <code>Strg + S</code>.", "App neu starten (<code>npm start</code> oder <b>Run</b>).", "Prüfen: Steht dein Slogan links oben unter „InvestMind“?"),
  vor=mk(h("Hallo Melis!"), logo="◆ InvestMind<br><small style='font-weight:400;color:#a8b3d4'>Lernen · Simulieren · Investieren</small>"),
  nach=mk(h("Hallo Melis!"), logo="◆ InvestMind<br><small class='mk-new' style='font-weight:400;color:#a8b3d4'>Erst verstehen, dann investieren</small>"),
  lsg="Wenn der Slogan erscheint: 🎉 dein erster Code-Umbau. Wenn die App nicht startet: Hast du ein Anführungszeichen gelöscht? Die Konsole zeigt dann <code>SyntaxError</code> mit Zeilennummer.",
  mb="Text ändern = nur zwischen den Anführungszeichen arbeiten.")

C(b="Werkstatt", t="Asset End-to-End", lv=2, lay="terminal", pose="wink", art="Werkstatt",
  ti="Werkstatt 2: Silber von Kopf bis Fuß",
  sp="Piep. Jetzt verbindest du zwei Dateien. Silber kommt in die Vorratskammer in engines.js und auf die Tageskarte in app.js. Danach testest du alles: Übersicht, Profil, Simulator.",
  auf="Baue Silber komplett ein und teste die drei Stellen, an denen es auftauchen muss.",
  steps=steps("In <code>engines.js</code> bei <code>ASSET_SPECS</code> nach der Gold-Zeile die Silber-Zeile einfügen (siehe Karte „Eine neue Anlage“).", "Komma am Ende der Zeile nicht vergessen!", "In <code>app.js</code> in <code>PAGES.dashboard</code> <code>\"silver\"</code> in die Liste der Märkte schreiben.", "Speichern, App starten.", "Übersicht: Steht Silber in „Charts &amp; Daten“?", "Antippen: Zeigt das Profil „Passt das zu dir?“", "Simulator: Lässt sich Silber hinzufügen?"),
  code=code('''// app.js – PAGES.dashboard
!! const markets = ["world-etf", "btc", "gold", "silver", "reit-res", "oil", "clean", "infra", "green-bond"]'''),
  vor=mk(h("Übersicht") + cd("Charts &amp; Daten", rows(ASSET_ROWS := [("Welt-Aktien-ETF", "98,40 €"), ("Bitcoin", "58.240 €"), ("Gold", "2.180 €")]))),
  nach=mk(h("Übersicht") + cd("Charts &amp; Daten", rows(ASSET_ROWS) + '<div class="mk-row mk-new"><span>Silber (XAG)</span><span>26,50 €</span></div>')),
  lsg="Wenn alle 3 Tests klappen, hast du eine Funktion <b>Ende-zu-Ende</b> gebaut: Daten (Küche) + Anzeige (Service). Häufigster Fehler: fehlendes Komma zwischen zwei Zeilen in <code>ASSET_SPECS</code> → <code>SyntaxError: Unexpected token '['</code>.",
  mb="Ende-zu-Ende = von der Vorratskammer bis auf den Teller testen.")

C(b="Werkstatt", t="Neue Seite", lv=3, lay="chat", pose="love", art="Werkstatt",
  ti="Werkstatt 3: Eine neue Seite „Mein Wissen“",
  sp="Piep. Großer Schritt. Wir bauen eine ganz neue Seite. Dafür brauchst du vier Stellen in app.js: den Namen in SECTIONS, den Platz in der Seitenleiste in GROUPS, ein Symbol und die Seite selbst in PAGES.",
  auf="Baue die Seite <b>Mein Wissen</b> mit einer ersten Notiz-Karte.",
  code=code('''const SECTIONS = {
  …,
!!   wissen: { title: "Mein Wissen", plain: "Notizen und Merksätze" },
};
const GROUPS = [ …, ["Hilfe", ["assistant", "wissen", "settings"]] ];
!! ICONS.wissen = ICONS.learn;

!! PAGES.wissen = () => screen("Mein Wissen", "Was ich gelernt habe", "LERNEN",
!!   card("Merksatz", "<p>Erst verstehen, dann investieren.</p>", { iconName: "learn" }));'''),
  steps=steps("In <code>SECTIONS</code> die Zeile <code>wissen: {…}</code> ergänzen.", "In <code>GROUPS</code> bei „Hilfe“ <code>\"wissen\"</code> einfügen.", "Unter <code>ICONS</code>: <code>ICONS.wissen = ICONS.learn;</code>", "Unten bei den Seiten: <code>PAGES.wissen = () => …</code> einfügen.", "Speichern, starten, in der Seitenleiste auf „Mein Wissen“ tippen.", "Bonus: Eine zweite Karte mit deinem Lieblings-Merksatz aus diesem Deck."),
  vor=dash(side=SIDE[:9] + ["Einstellungen"]),
  nach=mk(h("Mein Wissen", "Was ich gelernt habe", "LERNEN", "#73bfff") + cd("Merksatz", "Erst verstehen, dann investieren."), sel=9, side=SIDE[:9] + ["Mein Wissen", "Einstellungen"], new_side=9),
  lsg="Vier Stellen, ein Muster – so entsteht jede neue Seite:<table><tr><th>Stelle</th><th>Wofür</th></tr><tr><td>SECTIONS</td><td>Titel + Kurzbeschreibung</td></tr><tr><td>GROUPS</td><td>Platz in der Seitenleiste</td></tr><tr><td>ICONS</td><td>Symbol</td></tr><tr><td>PAGES</td><td>Inhalt der Seite</td></tr></table>Fehlt PAGES, kommt beim Antippen <code>PAGES[view.section] is not a function</code>.",
  mb="Neue Seite = Name aufs Klingelschild, Platz im Flur, Symbol an die Tür, Möbel ins Zimmer.")

C(b="Werkstatt", t="Bank-Design", lv=3, lay="mirror", pose="think", art="Werkstatt",
  ti="Werkstatt 4: Ein Farbschema für eine Bank",
  sp="Piep. Banken sind eine Zielgruppe von InvestMind. Jede Bank will ihre Farben. Wir bauen ein Bank-Theme: Dunkelblau und Gold, eckiger. Du änderst drei Variablen in styles.css und die Diagrammfarbe in engines.js.",
  auf="Baue ein Bank-Design: <code>--blue: #1f4e9c</code>, <code>--purple: #c9a227</code>, <code>--radius: 8px</code>, und <code>C.blue</code> passend.",
  code=code('''/* styles.css */
:root {
!!   --blue: #1f4e9c;
!!   --purple: #c9a227;
!!   --radius: 8px;
}
// engines.js
!! const C = { blue: "#1f4e9c", purple: "#c9a227", … };'''),
  steps=steps("Vorher einen Screenshot machen (zum Vergleich).", "In <code>styles.css</code> die drei Variablen ändern.", "In <code>engines.js</code> bei <code>const C</code> die Farbe <code>blue</code> ändern.", "Speichern, starten, Screenshot nachher.", "Frage dich: Wirkt das noch einladend für junge Leute? Notiere die Antwort im Tresor."),
  vor=dash(style="--mkr:9px"),
  nach=dash(style="--mka:#1f4e9c;--mkb:#c9a227;--mkr:4px", chart_color="#1f4e9c"),
  lsg="So sieht <b>White-Labeling</b> aus: dieselbe App, andere Marke. Später lohnt es sich, alle Markenwerte in <b>eine</b> Datei (z. B. <code>theme.js</code>) zu ziehen, damit eine Bank-Version nur eine Datei braucht.",
  mb="White-Label = gleiches Haus, neue Fassade für jeden Kunden.")

C(b="Werkstatt", t="Debuggen", lv=2, lay="terminal", pose="wow", art="Werkstatt",
  ti="Werkstatt 5: Einen Fehler absichtlich einbauen",
  sp="Piep. Profis haben keine Angst vor Fehlern. Sie lesen sie. Wir bauen absichtlich einen Fehler ein: eine fehlende Klammer. Dann liest du die Konsole und reparierst ihn. So verlieren Fehlermeldungen ihren Schrecken.",
  auf="Lösche in <code>fmtEur</code> die schließende Klammer <code>)</code>, starte, lies die Meldung, repariere.",
  code=code('''function fmtEur(v, digits = 0) { return fmtNum(v, digits + " €"; }   // ) fehlt'''),
  steps=steps("Vorher: Git-Commit oder Kopie der Datei machen (Sicherheitsnetz).", "In <code>engines.js</code> bei <code>fmtEur</code> eine <code>)</code> löschen, speichern.", "App starten und Terminal ansehen.", "Notiere: Fehlertyp, Datei, Zeile.", "Klammer wieder einfügen, speichern, neu starten.", "Funktioniert alles? Fehler gefunden in unter 2 Minuten = Profi."),
  vor=term('<span class="m">[20:31:02]</span> App: InvestMind bereit – 17 Assets, 6 Kurse geladen.'),
  nach=term('<span class="r">FEHLER: Uncaught SyntaxError: missing ) after argument list (engines.js, Zeile 33)</span>', '<span class="r">FEHLER: Startfehler: AppState is not defined</span>'),
  lsg="Typ: <b>SyntaxError</b> (Grammatikfehler, die Datei wird gar nicht gelesen). Danach folgt <b>„AppState is not defined“</b> – nur eine Folge, weil die ganze Küche ausfällt.<br><br>Merke: <b>Immer die erste rote Zeile lösen.</b> Die übrigen verschwinden oft von allein.",
  mb="Erste rote Zeile = Ursache. Alle weiteren = Dominosteine.")

C(b="Werkstatt", t="Test schreiben", lv=4, lay="note", pose="think", art="Werkstatt",
  ti="Werkstatt 6: Dein erster automatischer Test",
  sp="Piep. Jedes Mal alles von Hand klicken ist mühsam. Ein Test prüft die Küche automatisch, ohne Fenster. engines.js ist dafür vorbereitet: Ganz unten steht module exports. Schreib eine Datei test.js und starte sie mit node.",
  auf="Lege <code>test.js</code> an und prüfe: <code>fmtEur</code>, die Krypto-Sperre und die Simulation.",
  code=code('''// test.js – im Ordner der App
const assert = require("assert");
const E = require("./engines.js");

assert.strictEqual(E.fmtEur(1234.5, 2), "1.234,50 €");

const st = new E.AppState(null);
assert.throws(() => st.buy("btc", 100));   // Krypto erst nach Kurs

const r = E.simulate(10000, 200, 10, 0.06, 0.15);
assert.ok(r.rows[10].p90 > r.rows[10].p10);

console.log("Alle Tests grün ✅");'''),
  steps=steps("Neue Datei <code>test.js</code> neben <code>engines.js</code> anlegen.", "Code einfügen, speichern.", "Im Terminal: <code>node test.js</code>", "Erwartet: <b>Alle Tests grün ✅</b>", "Absichtlich kaputt machen: in fmtEur <code>\" €\"</code> zu <code>\" EUR\"</code> ändern → Test wird rot.", "Zurückändern. Ab jetzt vor jedem Commit: <code>node test.js</code>."),
  vor=term('<span class="m">$</span> node test.js'),
  nach=term('<span class="m">$</span> node test.js', '<span class="g">Alle Tests grün ✅</span>'),
  lsg="Ein Test ist ein <b>Versprechen in Code</b>: „fmtEur schreibt deutsche Beträge“, „Krypto ist ohne Kurs gesperrt“. Bricht eine Änderung das Versprechen, meldet der Test es sofort – lange bevor ein Nutzer es merkt.<br><br>Für Banken (B2B) sind Tests Pflicht: Sie fragen danach.",
  mb="Ein Test ist ein Rauchmelder: still, solange alles stimmt, laut, sobald es brennt.")
