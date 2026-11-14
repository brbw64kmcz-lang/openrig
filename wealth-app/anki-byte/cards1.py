# Karten Teil 1: Start, Bauplan, main.js, preload.js, index.html, engines.js
from mocks import *

CARDS = []


def C(**k):
    CARDS.append(k)


# ============================================================ 00 START
C(b="Start", t="Willkommen", lv=1, lay="hero", pose="happy", art="Einstieg",
  ti="Hallo Melis, ich bin BYTE",
  sp="Piep. Hallo Melis. Ich bin BYTE, dein Code-Coach. Ich wohne in deiner App InvestMind. Gemeinsam gehen wir durch alle Räume des Codes. Vom Chefbüro main.js bis zur Einrichtung styles.css. Danach änderst du selbst Code. Und am Ende planen wir, wie InvestMind echt auf den Markt kommt. Erste Frage: Was soll InvestMind für Menschen besser machen?",
  auf="Schreib in <b>einem Satz</b>: Was soll InvestMind für Menschen besser machen?",
  vor=dash(),
  lsg="Es gibt keine falsche Antwort. Ein guter Satz hat drei Teile: <b>für wen</b>, <b>welches Problem</b>, <b>was danach besser ist</b>.<br><br><i>Beispiel:</i> „InvestMind hilft jungen Menschen, Geld anzulegen, ohne Angst vor Fachchinesisch, weil sie erst verstehen, dann simulieren und erst dann investieren.“",
  mb="Verstehen → Simulieren → Investieren. Das ist der rote Faden der App und dieses Decks.")

C(b="Start", t="So lernst du", lv=1, lay="chat", pose="wink", art="Einstieg",
  ti="So funktioniert eine BYTE-Karte",
  sp="Piep. Jede Karte hat vier Schritte. Eins: Ich erkläre. Zwei: Du siehst Code und eine Vorschau der App. Drei: Du tippst deine Antwort. Vier: Du drehst um und vergleichst. Bei Werkstatt-Karten hakst du Schritte ab. Und deine Antworten landen im Tresor.",
  auf="Nenne die <b>vier Schritte</b> einer BYTE-Karte in deinen Worten.",
  lsg="<ol><li><b>Zuhören</b> – BYTE erklärt (🔊 Vorlesen geht auch).</li><li><b>Ansehen</b> – Code-Baustein und App-Vorschau.</li><li><b>Selbst machen</b> – Antwort oder Code eintippen.</li><li><b>Vergleichen</b> – Rückseite: Lösung, Vorher/Nachher, Tresor.</li></ol>Bewerte ehrlich mit dem BYTE-Check unten. Anki holt schwierige Karten öfter zurück.",
  mb="Hören – Sehen – Tun – Prüfen.")

C(b="Start", t="Werkzeuge", lv=1, lay="terminal", pose="think", art="Einstieg",
  ti="Dein Werkzeugkasten",
  sp="Piep. Bevor wir bauen, legen wir das Werkzeug bereit. Du brauchst einen Editor, also VS Code oder Electron Fiddle. Du brauchst das Terminal. Und zwei Befehle: npm install und npm start. Mit Strg S speicherst du. Mit Strg Umschalt I öffnest du die Entwickler-Werkzeuge.",
  auf="Öffne deinen InvestMind-Ordner in VS Code oder Fiddle. Welche zwei Befehle startest du im Terminal und wofür?",
  code=code("""npm install   # einmalig: lädt Electron herunter
npm start     # startet InvestMind als Fenster"""),
  vor=term('<span class="m">$</span> npm start', '', '  <span class="b">◆ InvestMind</span>  –  Lernen · Simulieren · Investieren', '<span class="m">[20:01:12]</span> Starte App …', '<span class="m">[20:01:13]</span> <span class="g">App-Fenster ist offen (1194 × 834)</span>'),
  lsg="<table><tr><th>Befehl</th><th>Wofür</th></tr><tr><td><code>npm install</code></td><td>Einmal am Anfang: holt Electron in den Ordner <code>node_modules</code>.</td></tr><tr><td><code>npm start</code></td><td>Jedes Mal: öffnet das App-Fenster.</td></tr><tr><td><code>Strg + C</code></td><td>Im Terminal: App beenden.</td></tr><tr><td><code>Strg + Umschalt + I</code></td><td>Im App-Fenster: Entwickler-Werkzeuge mit Konsole.</td></tr></table>In <b>Electron Fiddle</b> ersetzt der Knopf <b>Run</b> beide Befehle.",
  mb="install = Werkzeug holen · start = Laden aufschließen.")

# ============================================================ 01 BAUPLAN
ROOMS = ('<div class="rooms">'
         '<div style="border-top-color:#ffb86b"><b>main.js</b><small>Chefbüro</small></div>'
         '<div style="border-top-color:#5fd6bd"><b>preload.js</b><small>Durchreiche</small></div>'
         '<div style="border-top-color:#7fa6ff"><b>index.html</b><small>Grundriss</small></div>'
         '<div style="border-top-color:#f08fb7"><b>engines.js</b><small>Küche</small></div>'
         '<div style="border-top-color:#a98bff"><b>app.js</b><small>Service</small></div>'
         '<div style="border-top-color:#ffd25e"><b>styles.css</b><small>Einrichtung</small></div></div>')

C(b="Bauplan", t="Die 6 Räume", lv=1, lay="blueprint", pose="happy", art="Erklären",
  ti="Das Restaurant in sechs Räumen",
  sp="Piep. Stell dir InvestMind als Restaurant vor. main.js ist das Chefbüro. preload.js ist die Durchreiche. index.html ist der Grundriss. engines.js ist die Küche. app.js ist der Service. Und styles.css ist die Einrichtung. Welcher Raum kocht, also rechnet?",
  auf="Welcher Raum <b>rechnet</b> (Simulation, Kurse, Kassenbuch) – und welcher <b>zeigt</b> es den Gästen?",
  vor=ROOMS,
  lsg="<b>engines.js</b> ist die Küche: Sie rechnet und kennt keine Knöpfe.<br><b>app.js</b> ist der Service: Er nimmt Klicks an, holt Ergebnisse aus der Küche und deckt die Bühne neu ein.<br><br>Diese Trennung ist Gold wert: Rechenfehler suchst du in engines.js, Anzeige-Fehler in app.js.",
  mb="Küche rechnet, Service serviert, Einrichtung macht es schön.")

C(b="Bauplan", t="Startreihenfolge", lv=2, lay="stage", pose="think", art="Quiz",
  ti="Wer startet zuerst?",
  sp="Piep. Reihenfolge ist im Code alles. Wenn du npm start tippst, wacht zuerst ein Raum auf. Dann öffnet er die anderen. Bring die sechs Räume in die richtige Reihenfolge.",
  auf="Ordne: <code>app.js</code> · <code>index.html</code> · <code>main.js</code> · <code>styles.css</code> · <code>preload.js</code> · <code>engines.js</code>",
  lsg="<ol><li><b>main.js</b> – Electron startet den Hauptprozess.</li><li><b>preload.js</b> – wird beim Bau des Fensters eingehängt.</li><li><b>index.html</b> – das Fenster lädt den Grundriss.</li><li><b>styles.css</b> – steht im <code>&lt;head&gt;</code>, wird zuerst geladen.</li><li><b>engines.js</b> – erstes Skript: Daten und Formeln.</li><li><b>app.js</b> – zweites Skript: baut die Oberfläche und ruft <code>start()</code>.</li></ol>",
  mb="Chef → Durchreiche → Wände → Tapete → Küche → Service.")

C(b="Bauplan", t="Zwei Welten", lv=2, lay="radio", pose="think", art="Erklären",
  ti="Hauptprozess und Fenster – zwei Welten",
  sp="Piep. In Electron gibt es zwei Welten. Der Hauptprozess darf an die Festplatte. Das Fenster zeigt die Oberfläche, darf aber nicht an deine Dateien. Dazwischen sitzt eine kleine Durchreiche. Warum ist das so gebaut?",
  auf="Warum darf das Fenster (app.js) <b>nicht</b> direkt Dateien schreiben?",
  vor='<div class="flow"><span>🏢 main.js<br><small>Festplatte, Fenster bauen</small></span><em>⇄ Rohrpost ⇄</em><span>🪟 preload.js<br><small>3 Knöpfe</small></span><em>⇄</em><span>🍽️ index.html + app.js<br><small>nur Anzeige</small></span></div>',
  lsg="Sicherheit. Das Fenster zeigt Inhalte an, im schlimmsten Fall auch fremde (z. B. Nachrichten aus dem Internet). Hätte es vollen Zugriff, könnte ein eingeschleuster Code deine Dateien lesen oder löschen.<br><br>Darum: <code>contextIsolation: true</code>, <code>sandbox: true</code>, <code>nodeIntegration: false</code> – und nur drei erlaubte Wege über preload.js.",
  mb="Gäste kommen nie ins Chefbüro. Sie klingeln an der Durchreiche.")

C(b="Bauplan", t="Klick-Reise", lv=2, lay="comic", pose="wow", art="Erklären",
  ti="Was passiert bei „Kaufen“?",
  sp="Piep. Du klickst auf Kaufen. Was dann passiert, ist eine kleine Reise durch alle Räume. Vom Knopf bis zur Datei auf der Festplatte. Und zurück zum Bildschirm. Erzähl die Reise nach.",
  auf="Beschreibe den Weg eines Klicks auf <b>Kaufen</b> in 5–7 Stationen.",
  vor=mk(h("Welt-Aktien-ETF", "WELT · Aktien & ETFs", "DEMODATEN", "#ffc759") + cd("Kaufen / Verkaufen", '<div class="mk-row"><span>Betrag</span><span>500 €</span></div>' + btns(bt("Kaufen", "mk-new"), bt2("Verkaufen")))),
  nach=mk(h("Welt-Aktien-ETF", "WELT · Aktien & ETFs", "DEMODATEN", "#ffc759") + cd("Kaufen / Verkaufen", '<div class="mk-row"><span>Verfügbar</span><span>2.650 €</span></div>' + btns(bt("Kaufen"), bt2("Verkaufen"))) + '<span class="mk-toast mk-new">Buchung ausgeführt (Demo).</span>'),
  lsg="<ol><li><b>index.html</b>: Knopf steht in <code>#screen</code>.</li><li><b>app.js</b>: Klick → <code>data-click</code> → <code>doTrade(\"buy\")</code>.</li><li><b>engines.js</b>: <code>st.buy(id, 500)</code> prüft Guthaben + Krypto-Kurs, rechnet Stückzahl.</li><li><b>engines.js</b>: <code>st.save()</code>.</li><li><b>preload.js</b>: <code>ipcRenderer.invoke(\"daten:speichern\")</code>.</li><li><b>main.js</b>: <code>fs.writeFileSync(...)</code> + Meldung im Terminal.</li><li><b>app.js</b>: <code>render()</code> + <code>toast(...)</code>.</li></ol>",
  mb="Knopf → Kellner → Küche → Kassenbuch → Durchreiche → Tresor → neue Bühne.")

C(b="Bauplan", t="Konsole lesen", lv=2, lay="terminal", pose="think", art="Quiz",
  ti="Die Konsole lesen wie ein Profi",
  sp="Piep. Die Konsole ist dein Babyfon. Wenn etwas schiefgeht, steht dort eine rote Zeile. Sie sagt dir drei Dinge: was passiert ist, in welcher Datei und in welcher Zeile. Lies die Meldung und sag mir, wo du suchen würdest.",
  auf="Was sagt dir diese Meldung genau – und was tust du als Erstes?",
  vor=term('<span class="m">[20:14:02]</span> App: InvestMind bereit – 17 Assets, 6 Kurse geladen.', '<span class="m">[20:14:09]</span> App: Seite geöffnet: Simulator', '<span class="m">[20:14:10]</span> <span class="r">FEHLER: Uncaught ReferenceError: runSimulaton is not defined (app.js, Zeile 712)</span>'),
  lsg="<ul><li><b>Was:</b> <code>ReferenceError</code> – ein Name ist unbekannt.</li><li><b>Welcher Name:</b> <code>runSimulaton</code> – Tippfehler, es fehlt ein <b>i</b> (<code>runSimulation</code>).</li><li><b>Wo:</b> <code>app.js</code>, Zeile 712.</li></ul>Erste Handlung: Datei öffnen, mit <code>Strg + G</code> zu Zeile 712 springen, Namen korrigieren, speichern, neu starten.",
  mb="Rote Zeile = Schatzkarte: WAS · WELCHER NAME · WO.")

# ============================================================ 02 MAIN.JS
WIN_APP = dash()
C(b="Main", t="require", lv=1, lay="classic", pose="happy", art="Code lesen",
  ti="require – den Werkzeugkoffer holen",
  sp="Piep. Ganz oben in main.js holt der Chef sein Werkzeug aus dem Keller. Mit require. Ohne diese Zeilen kennt er weder Fenster noch Dateien. Was holt er sich genau?",
  auf="Was ist <code>app</code>, <code>BrowserWindow</code>, <code>ipcMain</code> und <code>fs</code>?",
  code=code('''const { app, BrowserWindow, ipcMain, shell } = require("electron");
const path = require("path");
const fs = require("fs");'''),
  lsg="<table><tr><th>Name</th><th>Aufgabe</th></tr><tr><td><code>app</code></td><td>Steuert das ganze Programm: Start, Ende.</td></tr><tr><td><code>BrowserWindow</code></td><td>Bauplan für Fenster.</td></tr><tr><td><code>ipcMain</code></td><td>Empfängt Nachrichten aus dem Fenster (Rohrpost).</td></tr><tr><td><code>shell</code></td><td>Öffnet Links im normalen Browser.</td></tr><tr><td><code>path</code></td><td>Baut Dateipfade für Windows und Mac.</td></tr><tr><td><code>fs</code></td><td>File System: Dateien lesen und schreiben.</td></tr></table>",
  mb="require = Werkzeug aus dem Keller holen. Nur was du holst, kannst du benutzen.")

C(b="Main", t="BrowserWindow", lv=2, lay="mirror", pose="wow", art="Vorher / Nachher",
  ti="Fenstergröße ändern",
  sp="Piep. Das App-Fenster ist so groß wie die iPad-Vorschau in Swift Playgrounds. 1194 mal 834 Pixel. Was passiert, wenn du die Breite auf 1400 und die Höhe auf 900 stellst? Und was bedeutet minWidth?",
  auf="Ändere <code>width</code> auf <b>1400</b> und <code>height</code> auf <b>900</b>. Was siehst du nach <code>npm start</code>? Wofür ist <code>minWidth: 390</code>?",
  code=code('''const win = new BrowserWindow({
!!   width: 1400,
!!   height: 900,
  minWidth: 390,
  minHeight: 640,
  backgroundColor: "#090e24",
  webPreferences: { preload, contextIsolation: true, sandbox: true }
});'''),
  vor=window(dash(), "1194 × 834"),
  nach=window(dash(style="--mkr:8px", tiles_extra=None), "1400 × 900 ✨"),
  lsg="Das Fenster öffnet sich größer. Weil die Kacheln mit <code>grid</code> und <code>auto-fit</code> gebaut sind, verteilt sich der Inhalt automatisch auf die neue Breite.<br><br><code>minWidth: 390</code> heißt: Schmaler als ein iPhone darf man das Fenster nicht ziehen. Darunter würde die Reiterleiste nicht mehr passen.",
  mb="width/height = Startgröße · minWidth = Mindestmaß, wie die Türbreite im Bauplan.")

C(b="Main", t="loadFile", lv=2, lay="note", pose="think", art="Vorher / Nachher",
  ti="loadFile – das Bild in den Rahmen",
  sp="Piep. Das Fenster ist erst ein leerer Rahmen. loadFile steckt das Bild hinein, nämlich index.html. Was passiert, wenn du dich beim Dateinamen vertippst? Zum Beispiel index.htm ohne l?",
  auf="Was siehst du, wenn in <code>loadFile</code> der Dateiname falsch ist? Wo findest du den Hinweis?",
  code=code('''!! win.loadFile(path.join(__dirname, "index.htm"));   // Tippfehler!'''),
  vor=window(dash(), "index.html"),
  nach=window('<div class="mkw-blank">(leeres weißes Fenster)</div>', "index.htm ✗") + term('<span class="r">Error: ERR_FILE_NOT_FOUND (-6) loading \'file:///…/index.htm\'</span>'),
  lsg="Ein <b>leeres weißes Fenster</b>. Im Terminal steht <code>ERR_FILE_NOT_FOUND</code> mit dem falschen Pfad.<br><br>Fix: Namen exakt wie die Datei schreiben. Groß/klein zählt auf dem Mac und unter Linux!<br><code>path.join(__dirname, ...)</code> sorgt dafür, dass der Pfad immer vom Ordner der App aus gesucht wird.",
  mb="Weißes Fenster = Rahmen ohne Bild → Dateiname prüfen.")

C(b="Main", t="ipcMain", lv=3, lay="classic", pose="happy", art="Code lesen",
  ti="ipcMain.handle – der Tresor im Chefbüro",
  sp="Piep. Deine Daten, also Profil, Depot und Lernfortschritt, liegen in einer Datei auf deinem Computer. Nur das Chefbüro hat den Schlüssel. Das Fenster schickt einen Auftrag. ipcMain nimmt ihn an und schreibt die Datei. In welchem Format wird gespeichert?",
  auf="Erkläre die drei Kanäle <code>daten:laden</code>, <code>daten:speichern</code>, <code>daten:pfad</code>. In welchem Format liegen die Daten?",
  code=code('''ipcMain.handle("daten:laden", () => {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE(), "utf8"));
  } catch {
    return null; // erster Start: noch keine Daten
  }
});

ipcMain.handle("daten:speichern", (_event, data) => {
  fs.writeFileSync(DATA_FILE(), JSON.stringify(data, null, 2), "utf8");
  return true;
});'''),
  lsg="<ul><li><b>laden</b>: liest die Datei, macht aus Text wieder ein Objekt (<code>JSON.parse</code>). Beim ersten Start gibt es keine Datei → <code>null</code> → Onboarding.</li><li><b>speichern</b>: macht aus dem Objekt Text (<code>JSON.stringify</code>) und schreibt ihn.</li><li><b>pfad</b>: sagt, wo die Datei liegt (steht unter Einstellungen).</li></ul>Format: <b>JSON</b> in <code>investmind-daten.json</code> im App-Datenordner.",
  mb="JSON = Umzugskarton: stringify packt ein, parse packt aus.")

C(b="Main", t="console-message", lv=2, lay="chat", pose="wink", art="Vorher / Nachher",
  ti="Das Babyfon ins Terminal",
  sp="Piep. Alles, was die App mit console log meldet, hörst du im Terminal. Das macht dieser Baustein. Probier es aus: Schreib in app.js eine eigene Meldung. Zum Beispiel beim Öffnen einer Seite.",
  auf="Wo erscheint <code>console.log(\"Hallo von Melis\")</code> aus app.js – und warum?",
  code=code('''win.webContents.on("console-message", (event) => {
  const message = event.message;
  const isError = event.level === "error";
  log(`${isError ? "FEHLER" : "App"}: ${message}`);
});'''),
  vor=term('<span class="m">[20:01:13]</span> App: InvestMind bereit – 17 Assets, 6 Kurse geladen.'),
  nach=term('<span class="m">[20:01:13]</span> App: InvestMind bereit – 17 Assets, 6 Kurse geladen.', '<span class="m">[20:01:20]</span> <span class="y">App: Hallo von Melis</span>'),
  lsg="Im <b>Terminal</b> (bzw. unten in der Fiddle-Konsole), mit Uhrzeit davor. Das Fenster sendet jede Konsolen-Meldung als Ereignis <code>console-message</code> an main.js, und <code>log()</code> schreibt sie ins Terminal. Fehler bekommen das Wort <b>FEHLER</b> plus Datei und Zeile.",
  mb="console.log im Gastraum → Babyfon → Chefbüro hört mit.")

C(b="Main", t="Lebenszyklus", lv=2, lay="hero", pose="happy", art="Quiz",
  ti="Öffnungszeiten: whenReady und window-all-closed",
  sp="Piep. Ein Restaurant hat Öffnungszeiten. whenReady ist der Startschuss: Erst dann darf ein Fenster gebaut werden. window all closed ist Ladenschluss. Aber Achtung: Auf dem Mac läuft eine App oft weiter, auch ohne Fenster. Erkennst du die Ausnahme im Code?",
  auf="Was passiert auf <b>Windows</b> und was auf dem <b>Mac</b>, wenn du das letzte Fenster schließt?",
  code=code('''app.whenReady().then(() => {
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});'''),
  lsg="<b>Windows/Linux</b>: App beendet sich. <b>Mac</b> (<code>darwin</code>): App bleibt im Dock aktiv – das ist dort üblich. Klickt man aufs Dock-Symbol, baut <code>activate</code> ein neues Fenster.",
  mb="whenReady = Tür auf · window-all-closed = Licht aus (außer Mac: Nachtwache bleibt).")

# ============================================================ 03 PRELOAD
C(b="Preload", t="contextBridge", lv=2, lay="classic", pose="wink", art="Code lesen",
  ti="Drei Knöpfe an der Durchreiche",
  sp="Piep. preload.js ist winzig. Nur vierzehn Zeilen. Es baut einen Schalter mit Glasscheibe. Das Fenster sieht nur ein Schild namens investmindSpeicher mit drei Knöpfen. Welche drei?",
  auf="Wie ruft app.js die Knöpfe auf? Schreib den Aufruf zum Laden.",
  code=code('''contextBridge.exposeInMainWorld("investmindSpeicher", {
  laden: () => ipcRenderer.invoke("daten:laden"),
  speichern: (daten) => ipcRenderer.invoke("daten:speichern", daten),
  pfad: () => ipcRenderer.invoke("daten:pfad"),
});'''),
  lsg="Die drei Knöpfe: <b>laden</b>, <b>speichern</b>, <b>pfad</b>.<br>In app.js: <code>const saved = await window.investmindSpeicher.laden();</code><br><br>In app.js heißt die Variable <code>Speicher</code>: Gibt es <code>window.investmindSpeicher</code> nicht (Browser ohne Electron), nimmt die App automatisch <code>localStorage</code>.",
  mb="exposeInMainWorld = Schild über dem Schalter. Nur was draufsteht, gibt es.")

C(b="Preload", t="Sicherheit", lv=3, lay="comic", pose="wow", art="Quiz",
  ti="Warum nicht einfach alles erlauben?",
  sp="Piep. Man könnte nodeIntegration auf true stellen. Dann dürfte das Fenster alles. Klingt bequem. Ist aber gefährlich. Stell dir vor, eine Nachricht aus dem Internet enthält bösen Code. Was könnte passieren?",
  auf="Nenne zwei Gefahren von <code>nodeIntegration: true</code> für eine <b>Finanz-App</b>.",
  code=code('''webPreferences: {
  preload: path.join(__dirname, "preload.js"),
  contextIsolation: true,   // Fenster und Brücke getrennt
  nodeIntegration: false,   // kein require im Fenster
  sandbox: true,            // Fenster im Sandkasten
}'''),
  lsg="<ol><li>Eingeschleuster Code könnte <b>Dateien lesen</b> – z. B. Depotdaten oder später Bank-Zugangsdaten.</li><li>Er könnte <b>Programme starten</b> oder Daten ins Internet schicken.</li></ol>Für eine Finanz-App ist das ein K.-o.-Kriterium: Banken (B2B) prüfen genau diese Einstellungen.",
  mb="Bankschalter mit Panzerglas: Geld geht durch den Schlitz, Hände nicht.")

# ============================================================ 04 INDEX.HTML
C(b="HTML", t="Raumaufteilung", lv=1, lay="blueprint", pose="happy", art="Vorschau",
  ti="Der Grundriss: sidebar, navbar, screen, tabbar",
  sp="Piep. index.html ist nur ein Grundriss. Die Räume haben Türschilder, sogenannte ids. sidebar ist die Speisekarte links. navbar die Kopfleiste. screen die Bühne. tabbar die Leiste unten auf dem Handy. app.js findet die Räume über diese Namen.",
  auf="Ordne die ids den Bereichen der Vorschau zu: <code>sidebar</code> · <code>navbar</code> · <code>screen</code> · <code>tabbar</code>.",
  code=code('''<aside id="sidebar"></aside>
<main id="detail">
  <header id="navbar"></header>
  <div id="screen"></div>
</main>
<nav id="tabbar"></nav>'''),
  vor=dash(),
  lsg="<ul><li><code>sidebar</code> = Leiste links mit Übersicht, Depot …</li><li><code>navbar</code> = Kopfzeile mit Titel und „● Live“.</li><li><code>screen</code> = großer Inhaltsbereich mit Kacheln und Diagrammen.</li><li><code>tabbar</code> = erscheint nur bei schmalem Fenster (iPhone-Ansicht).</li></ul>In app.js: <code>$(\"screen\").innerHTML = …</code> füllt die Bühne.",
  mb="id = Türschild. Ohne Schild findet der Kellner den Tisch nicht.")

C(b="HTML", t="Skript-Reihenfolge", lv=2, lay="stage", pose="wow", art="Vorher / Nachher",
  ti="Erst Küche, dann Service",
  sp="Piep. app.js braucht beim Start die Küche: das Kassenbuch AppState, die Stadt, die Blockchain. Darum muss engines.js zuerst geladen werden. Was passiert, wenn die Küche fehlt, zum Beispiel weil im Dateinamen ein s fehlt?",
  auf="Im Skript-Tag steht <code>engine.js</code> statt <code>engines.js</code>. Was zeigt die App, was die Konsole?",
  code=code('''<link rel="stylesheet" href="styles.css">
!! <script src="engine.js"></script>   <!-- Tippfehler: s fehlt -->
<script src="app.js"></script>'''),
  vor=dash(),
  nach=mk('<div class="mk-cd mk-new"><b>Startfehler</b>AppState is not defined</div>') + term('<span class="r">FEHLER: Failed to load resource: net::ERR_FILE_NOT_FOUND</span>', '<span class="r">FEHLER: Startfehler: AppState is not defined</span>'),
  lsg="Die Küche wird nicht gefunden (<code>ERR_FILE_NOT_FOUND</code>). Dann ruft <code>start()</code> in app.js <code>new AppState(...)</code> auf – das gibt es nicht → <b>Startfehler</b> auf der Bühne.<br><br>Zwei Regeln:<ol><li>Was benutzt wird, muss <b>vorher geladen</b> sein (engines.js vor app.js).</li><li>Die <b>erste</b> rote Zeile ist meist die Ursache, die zweite nur die Folge.</li></ol>",
  mb="Erst Fundament, dann Wände. Fehlt die Küche, kann der Kellner nichts servieren.")

C(b="HTML", t="Hausordnung CSP", lv=3, lay="note", pose="think", art="Erklären",
  ti="Content-Security-Policy – die Hausordnung",
  sp="Piep. Am Eingang hängt eine Hausordnung. Sie heißt Content Security Policy. Sie sagt: Nur Dateien aus dem eigenen Ordner dürfen hinein. Das schützt vor fremdem Code. Aber Achtung: Sie blockiert auch Internet-Abfragen aus dem Fenster. Das ist wichtig, wenn wir echte Kurse laden.",
  auf="Was erlaubt <code>default-src 'self'</code>? Und warum holen wir Live-Kurse später in <b>main.js</b> statt in app.js?",
  code=code('''<meta http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self';
           style-src 'self' 'unsafe-inline'; img-src 'self' data:">'''),
  lsg="<code>'self'</code> = nur Dateien vom eigenen Ursprung (der App-Ordner). Internetadressen wie <code>https://api…</code> sind blockiert.<br><br>Darum fragen wir APIs im <b>Hauptprozess</b> ab: main.js unterliegt der CSP nicht, und ein API-Schlüssel bleibt dort versteckt. Das Fenster bekommt nur die fertigen Zahlen über preload.js.",
  mb="Türsteher mit Gästeliste: 'self' steht drauf, das Internet nicht.")

C(b="HTML", t="title", lv=1, lay="mirror", pose="happy", art="Vorher / Nachher",
  ti="Der Fenstertitel",
  sp="Piep. Kleine Änderung, sichtbare Wirkung. Der Text oben in der Fensterleiste kommt aus dem title im Kopf von index.html. Ändere ihn in InvestMind Beta. Wo siehst du den Unterschied?",
  auf="Ändere den Titel auf <b>InvestMind Beta</b>. Wo erscheint er?",
  code=code('''<head>
  <meta charset="UTF-8">
!!   <title>InvestMind Beta</title>
  <link rel="stylesheet" href="styles.css">
</head>'''),
  vor=window(dash(), "1194 × 834", title="InvestMind"),
  nach=window(dash(), "1194 × 834", title='<span class="mk-new">InvestMind Beta</span>'),
  lsg="In der <b>Titelleiste des Fensters</b> und in der Taskleiste/im Dock-Menü. Hinweis: <code>title: \"InvestMind\"</code> in main.js gilt nur bis die Seite geladen ist, danach gewinnt der <code>&lt;title&gt;</code> aus index.html.",
  mb="&lt;title&gt; = Namensschild über der Eingangstür.")

# ============================================================ 05 ENGINES.JS
ASSET_ROWS = [("Welt-Aktien-ETF", "98,40 €"), ("Bitcoin", "58.240 €"), ("Gold", "2.180 €")]
C(b="Engines", t="ASSET_SPECS", lv=2, lay="classic", pose="happy", art="Vorher / Nachher",
  ti="Eine neue Anlage in die Vorratskammer",
  sp="Piep. Alle Anlagen stehen in einer Liste namens ASSET_SPECS. Jede Zeile ist eine Anlage: id, Name, Kürzel, Klasse, Beschreibung, Preis, Rendite, Schwankung, Ertrag, Risiko, Werte-Punkte, Begründungen, Pflichtkurs. Wir legen Silber dazu.",
  auf="Füge <b>Silber</b> hinzu. Wo taucht es danach auf? Was musst du zusätzlich ändern, damit es auch auf der Übersicht steht?",
  code=code('''const ASSET_SPECS = [
  ["gold", "Gold", "XAU", "Rohstoffe", "Klassischer Wertspeicher.", 2180, 0.04, 0.15, 0.0, 4,
    [0.25, 0.35, 0.10, 0.70, 0.00, 0.85], { "Nachhaltigkeit": "Goldabbau belastet die Umwelt." }, null],
!!   ["silver", "Silber", "XAG", "Rohstoffe", "Edelmetall, Preis je Unze.", 26.5, 0.035, 0.22, 0.0, 5,
!!     [0.30, 0.35, 0.20, 0.40, 0.00, 0.80], { "Nachhaltigkeit": "Abbau braucht viel Wasser." }, null],
];'''),
  vor=mk(h("Übersicht") + cd("Charts &amp; Daten", rows(ASSET_ROWS))),
  nach=mk(h("Übersicht") + cd("Charts &amp; Daten", rows(ASSET_ROWS) + '<div class="mk-row mk-new"><span>Silber (XAG)</span><span>26,50 €</span></div>')),
  lsg="Silber erscheint sofort im <b>Simulator</b> (Auswahl „Asset hinzufügen“) und hat ein eigenes Profil mit Passung. Für die <b>Übersicht</b> zusätzlich in app.js in <code>PAGES.dashboard</code> die Liste ergänzen:<br><code>[\"world-etf\", \"btc\", \"gold\", <b>\"silver\"</b>, …]</code><br><br>Die 6 Werte-Punkte stehen in der Reihenfolge von <code>VALUES</code>: Nachhaltigkeit, Soziales, Technologie, Sicherheit, Einkommen, Verfügbarkeit.",
  mb="Neue Zutat ins Regal (ASSET_SPECS) + auf die Tageskarte schreiben (dashboard-Liste).")

C(b="Engines", t="NEWS", lv=1, lay="radio", pose="wink", art="Vorher / Nachher",
  ti="Eigene Top-News schreiben",
  sp="Piep. Die Top News kommen aus der Liste NEWS. Jede Nachricht hat vier Teile: Überschrift, Stunden, Stimmung als Plus, Minus oder Gleich, und die Erklärung: Was bedeutet das für mich? Schreib eine eigene Nachricht.",
  auf="Schreib eine eigene News-Zeile mit allen vier Teilen.",
  code=code('''const NEWS = [
!!   ["Neue App lehrt Finanzen spielerisch", 1, "+",
!!     "Lernen vor Investieren senkt Fehlentscheidungen – genau das Ziel von InvestMind."],
  ["EZB signalisiert vorsichtige Zinssenkung", 2, "+", "Sinkende Zinsen machen Kredite billiger …"],
];'''),
  vor=dash(),
  nach=dash(news=cd("Top News", '<div class="mk-row mk-new"><span>Neue App lehrt Finanzen spielerisch</span><span>vor 1 Std.</span></div>' + rows([("EZB signalisiert Zinssenkung", "vor 2 Std.")]))),
  lsg="Aufbau: <code>[Überschrift, Stunden, \"+\" | \"-\" | \"=\", Erklärung]</code>. Die Stimmung bestimmt den farbigen Punkt (grün, rot, lila). Die Erklärung steht nach „Was bedeutet das für mich?“ – das ist der Lern-Gedanke der App: Nachrichten <b>übersetzen</b>, nicht nur zeigen.",
  mb="Jede News bekommt einen Übersetzer: Was heißt das für MICH?")

C(b="Engines", t="Formatierung", lv=2, lay="terminal", pose="think", art="Quiz",
  ti="fmtEur & fmtPct – die Etikettiermaschine",
  sp="Piep. Computer rechnen mit Punkt als Komma. Deutsche lesen Komma und Tausenderpunkte. Die Etikettiermaschine fmtEur übersetzt. Was kommt bei diesen drei Aufrufen heraus?",
  auf="Was ergeben: <code>fmtEur(48366)</code> · <code>fmtEur(1234.5, 2)</code> · <code>fmtPct(0.0264, 1, true)</code>?",
  code=code('''function fmtNum(v, digits = 2) {
  return v.toLocaleString("de-DE", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
function fmtEur(v, digits = 0) { return fmtNum(v, digits) + " €"; }
function fmtPct(v, digits = 1, sign = false) {
  const body = fmtNum(v * 100, digits) + " %";
  return sign && v > 0 ? "+" + body : body;
}'''),
  lsg="<ul><li><code>fmtEur(48366)</code> → <b>48.366 €</b> (Standard: 0 Nachkommastellen)</li><li><code>fmtEur(1234.5, 2)</code> → <b>1.234,50 €</b></li><li><code>fmtPct(0.0264, 1, true)</code> → <b>+2,6 %</b> (×100, eine Stelle, Plus-Zeichen)</li></ul>Prozentwerte sind im Code immer Anteile: 0,05 = 5 %.",
  mb="Im Code rechnet man in Anteilen (0,05), auf dem Etikett steht 5 %.")

C(b="Engines", t="AppState", lv=3, lay="hero", pose="think", art="Code lesen",
  ti="AppState – das Kassenbuch",
  sp="Piep. AppState ist das Kassenbuch der App. Es kennt dein Profil, dein Guthaben, deine Positionen und deine Lektionen. Die Methode buy prüft zwei Dinge, bevor gekauft wird. Welche?",
  auf="Welche zwei Prüfungen macht <code>buy()</code>? Warum kann man Bitcoin am Anfang nicht kaufen?",
  code=code('''buy(id, amount) {
  const a = this.assets[id];
  if (!(amount > 0) || amount > this.data.cash)
    throw new Error("Nicht genug Guthaben. Zahle zuerst Geld ein.");
  if (a.course && !this.courseDone(a.course))
    throw new Error("Bevor du Krypto handelst, schließe bitte den Kurs „Code verstehen“ ab.");
  const qty = amount / a.price;
  …
  this.addTx("Kauf", amount, a.name);   // speichert automatisch
}'''),
  lsg="<ol><li><b>Betrag gültig und gedeckt?</b> (größer 0 und nicht mehr als das Guthaben)</li><li><b>Pflichtkurs bestanden?</b> Bitcoin und Ethereum haben <code>course: \"crypto-code\"</code>. Solange der Kurs nicht fertig ist, wirft <code>buy</code> einen Fehler.</li></ol>Das ist dein Produktversprechen als Code: <i>Erst verstehen, dann handeln.</i>",
  mb="Kassenbuch mit Türsteher: kein Geld oder kein Kurs-Ausweis → kein Kauf.")

C(b="Engines", t="COURSES", lv=2, lay="note", pose="love", art="Vorher / Nachher",
  ti="Eine neue Lektion schreiben",
  sp="Piep. Lerninhalte sind in InvestMind Daten, kein fester Code. Eine Lektion hat eine id, einen Titel, einen Text und ein Quiz. Schreib eine vierte Lektion für den Grundlagen-Kurs: Kosten im Blick.",
  auf="Schreib die Lektion <b>basics-4 „Kosten im Blick“</b> mit Text und Quiz (Frage, 3 Antworten, Index der richtigen).",
  code=code('''{ id: "basics", title: "Geld anlegen – die Grundlagen", lessons: [
  …,
!!   { id: "basics-4", title: "Kosten im Blick", text:
!!     "1 % Gebühren pro Jahr klingt wenig. Über 30 Jahre frisst es fast ein Viertel des Endbetrags.",
!!     quiz: ["Was zählt bei ETFs besonders?", ["Die Farbe", "Die laufenden Kosten (TER)", "Der Name"], 1] },
] }'''),
  vor=mk(h("Lernen", "", "LERNEN", "#73bfff") + cd("Geld anlegen – die Grundlagen", rows([("1 Der Zinseszins", "›"), ("2 Risiko und Rendite", "›"), ("3 Streuung", "›")])), sel=4),
  nach=mk(h("Lernen", "", "LERNEN", "#73bfff") + cd("Geld anlegen – die Grundlagen", rows([("1 Der Zinseszins", "›"), ("2 Risiko und Rendite", "›"), ("3 Streuung", "›")]) + '<div class="mk-row mk-new"><span>4 Kosten im Blick</span><span>›</span></div>'), sel=4),
  lsg="Die Lektion erscheint automatisch im Kurs, der Fortschrittsbalken rechnet mit 4 statt 3 Lektionen. Quiz-Format: <code>[Frage, [A, B, C], IndexDerRichtigen]</code> – gezählt wird ab <b>0</b>, also ist <code>1</code> die zweite Antwort.<br><br>Wichtig: Jede <code>id</code> nur einmal vergeben, sonst zählt der Fortschritt falsch.",
  mb="Wissen ist Daten: neue Karteikarte in den Kasten, die App sortiert sie ein.")

C(b="Engines", t="Monte-Carlo", lv=3, lay="chat", pose="wow", art="Vorher / Nachher",
  ti="simulate – die Wettermaschine",
  sp="Piep. Der Simulator spielt 500 mögliche Zukünfte durch. Jeden Monat Rendite plus Zufall plus Sparrate. Daraus entsteht ein Band: gutes, mittleres, schlechtes Szenario. Was passiert, wenn du nur 50 statt 500 Zukünfte rechnest?",
  auf="Ändere <code>paths = 500</code> auf <code>paths = 50</code>. Wie verändert sich das Bild? Was ist besser?",
  code=code('''function simulate(initial, monthly, years, mu, sigma,
!!                   { paths = 50, inflation = 0, crashYear = null, seed = 2026 } = {}) {
  for (let p = 0; p < paths; p++) {
    let v = initial;
    for (let m = 1; m <= years * 12; m++) {
      v = v * Math.exp(drift + shock * rng.gauss()) + monthly;
    }
  }
}'''),
  vor=mk(h("Simulator", "", "SIMULATION", "#b8adff") + cd("Mögliche Entwicklung", chart(band=True, pts=[10, 12, 14, 17, 20, 24, 28, 33, 38, 44, 50, 57])) + tiles([("Endwert", "92.400 €"), ("Schlecht", "61.200 €"), ("Gut", "131.800 €")], 3), sel=3),
  nach=mk(h("Simulator", "", "SIMULATION", "#b8adff") + cd("Mögliche Entwicklung", '<div class="mk-new">' + chart(band=True, pts=[10, 13, 13, 18, 19, 26, 27, 35, 36, 46, 49, 59]) + '</div>') + tiles([("Endwert", "88.900 € ?"), ("Schlecht", "54.000 € ?"), ("Gut", "140.100 € ?")], 3), sel=3),
  lsg="Mit 50 Pfaden wird das Band <b>zittrig und ungenau</b>: Jeder Start kann andere Zahlen zeigen. 500 Pfade sind ein guter Kompromiss aus Genauigkeit und Geschwindigkeit; 5.000 wären noch genauer, aber der Schieberegler würde ruckeln.<br><br>Faustregel: Mehr Zufallsläufe = stabileres Ergebnis (Gesetz der großen Zahlen).",
  mb="Eine Wettervorhersage mit 50 Meinungen ist launischer als eine mit 500.")

C(b="Engines", t="Passung", lv=3, lay="comic", pose="think", art="Vorher / Nachher",
  ti="valueMatch – wie gut passt eine Anlage zu dir?",
  sp="Piep. Passt das zu dir? Diese Zahl rechnet valueMatch. Achtzig Prozent zählen deine Werte, zwanzig Prozent deine Risikobereitschaft. Was passiert mit Bitcoin, wenn Risiko vierzig Prozent zählt?",
  auf="Ändere die Gewichtung auf <b>60 % Werte / 40 % Risiko</b>. Steigt oder fällt die Passung von Bitcoin für jemanden mit Risiko 4/7?",
  code=code('''function valueMatch(asset, profile) {
  …
  const riskFit = Math.max(0, 1 - penalty);
!!   return { total: 0.6 * avg + 0.4 * riskFit, riskFit, parts };
}'''),
  vor=mk(h("Bitcoin", "BTC · Krypto") + cd("Passt das zu dir? 52 %", bar(52) + rows([("Nachhaltigkeit", "28 %"), ("Technologie", "90 %"), ("Risikopassung", "25 %")]))),
  nach=mk(h("Bitcoin", "BTC · Krypto") + cd('<span class="mk-new">Passt das zu dir? 45 %</span>', bar(45) + rows([("Nachhaltigkeit", "28 %"), ("Technologie", "90 %"), ("Risikopassung", "25 %")]))),
  lsg="Sie <b>fällt</b> (≈ 52 % → 45 %), weil Bitcoin (Risiko 7) schlecht zu Risiko 4 passt und dieser Teil jetzt stärker zählt.<br><br>Rechnung: Werte-Durchschnitt 59 %, Risikopassung 25 %.<br>Alt: 0,8 × 59 + 0,2 × 25 = 52 % · Neu: 0,6 × 59 + 0,4 × 25 = 45 %.<br><br>Solche Gewichte sind <b>Produktentscheidungen</b> – schreib dir auf, warum du sie wählst (Transparenz für Nutzer und Banken).",
  mb="Gewichte sind Stellschrauben deiner Werte – drehst du sie, ändert sich die Empfehlung.")

C(b="Engines", t="Blockchain", lv=4, lay="terminal", pose="wow", art="Quiz",
  ti="MiniChain – Mining und Schwierigkeit",
  sp="Piep. Im Krypto-Labor minst du echte Blöcke. Der Computer sucht eine Zahl, die Nonce, bis der Hash mit Nullen beginnt. Jede zusätzliche Null macht die Suche sechzehnmal so lang. Warum sechzehn?",
  auf="Warum sind es bei jeder zusätzlichen Null <b>16-mal</b> so viele Versuche? Was passiert mit allen folgenden Blöcken, wenn du Block 1 heimlich änderst?",
  code=code('''mine(i) {
  const prefix = "0".repeat(this.difficulty);   // z. B. "000"
  for (let nonce = 0; nonce < 3000000; nonce++) {
    if (blockHash(b.index, b.data, b.prev, nonce).startsWith(prefix)) {
      b.nonce = nonce;
      return nonce + 1;   // Anzahl Versuche
    }
  }
}'''),
  vor=term('<span class="m">›</span> difficulty 3', 'Hash muss mit 000 beginnen (ca. 4.096 Versuche).', '<span class="m">›</span> mine', '<span class="g">Block 1 gemint: 1.614 Versuche, Hash 00047c3a…</span>', '<span class="m">›</span> tamper 1 "Alice zahlt Bob 500 Coins"', '<span class="m">›</span> verify', '<span class="r">✗ Block 1: nicht gemint</span>', '<span class="r">✗ Block 2: Kette unterbrochen</span>'),
  lsg="Ein Hash besteht aus Hex-Zeichen <b>0–9, a–f</b> = 16 Möglichkeiten pro Stelle. Die Chance auf eine 0 an einer bestimmten Stelle ist 1/16 → pro Null 16-mal mehr Versuche (3 Nullen ≈ 4.096, 4 Nullen ≈ 65.536).<br><br>Änderst du Block 1, ändert sich sein Hash – Block 2 speichert aber den alten Hash als <code>prev</code> → <b>Kette unterbrochen</b> bei allen folgenden Blöcken.",
  mb="Jede Null mehr = Schloss mit einem Rad mehr (16 Stellungen).")
