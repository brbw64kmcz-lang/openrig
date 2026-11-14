# Karten Teil 3: Mein Plan, Echte APIs, Wissen, Fehler vermeiden, Weg zum Markt
from mocks import *
from cards1 import C

# ============================================================ 09 MEIN PLAN
C(b="Plan", t="Problem", lv=1, lay="hero", pose="think", art="Mein Plan",
  ti="Welches Problem löst InvestMind?",
  sp="Piep. Jetzt geht es um dich als Gründerin. Eine App ohne klares Problem ist wie ein Restaurant ohne Hunger. Fülle die Problem-Formel aus. Für wen, welches Problem, welche Lösung, und was ist anders als bei den anderen?",
  auf="Fülle die Formel aus:<br><b>Für</b> [Zielgruppe], <b>die</b> [Problem], <b>ist InvestMind</b> [Lösung], <b>anders als</b> [Alternative], <b>weil</b> [Unterschied].",
  lsg="<i>Beispiel:</i><br><b>Für</b> junge Erwachsene, <b>die</b> Geld anlegen wollen, aber Angst vor Fehlern und Fachbegriffen haben, <b>ist InvestMind</b> ein Lern-Depot mit Simulator, <b>anders als</b> Neo-Broker, die sofort zum Kaufen drängen, <b>weil</b> man erst versteht und testet und erst dann echtes Geld einsetzt.<br><br>Prüffrage: Würde ein Fremder nach dem Satz sagen „Ah, genau das fehlt mir“?",
  mb="Problem zuerst, App danach. Hunger vor Speisekarte.")

C(b="Plan", t="Zielgruppe", lv=2, lay="chat", pose="wink", art="Mein Plan",
  ti="Für wen zuerst? Jung, älter oder Banken?",
  sp="Piep. InvestMind soll jungen Menschen, älteren Menschen und Banken helfen. Das sind drei sehr verschiedene Kunden. Am Anfang kannst du aber nur einen richtig glücklich machen. Wen wählst du zuerst und warum?",
  auf="Wähle <b>eine</b> Startgruppe. Begründe mit 3 Punkten: Wie erreichst du sie? Was zahlen sie? Was ist ihr größter Schmerz?",
  vor='<table><tr><th></th><th>Junge (18–30)</th><th>60+</th><th>Banken (B2B)</th></tr><tr><td>Erreichbar</td><td>Social Media, Uni</td><td>Volkshochschule, Familie</td><td>Vertrieb, Messen</td></tr><tr><td>Zahlt</td><td>wenig</td><td>mittel</td><td>viel, aber langsam</td></tr><tr><td>Schmerz</td><td>Unsicherheit</td><td>Komplexität</td><td>Kunden verstehen Produkte nicht</td></tr></table>',
  lsg="Häufige Empfehlung für den Start: <b>junge Erwachsene</b> – schnell erreichbar, du gehörst selbst dazu, Feedback in Tagen statt Monaten. Mit echten Nutzerzahlen wirst du danach für <b>Banken</b> interessant (B2B als zweite Stufe). Der <b>einfache Modus</b> bleibt drin, damit 60+ nicht ausgeschlossen ist.<br><br>Aber: Entscheide nach deinen Interviews, nicht nach diesem Tipp.",
  mb="Ein Pfeil, ein Ziel. Wer auf drei Ziele gleichzeitig schießt, trifft keins.")

C(b="Plan", t="MVP", lv=2, lay="note", pose="happy", art="Mein Plan",
  ti="Die 3 Kernfunktionen (MVP)",
  sp="Piep. MVP heißt Minimum Viable Product. Die kleinste Version, die schon echten Nutzen bringt. InvestMind hat zehn Bereiche. Welche drei sind das Herz? Alles andere darf warten.",
  auf="Wähle die <b>3 Kernfunktionen</b> für deine erste Version. Was streichst du vorerst – und warum?",
  vor=dash(),
  lsg="Vorschlag nach deinem Leitsatz „Verstehen → Simulieren → Investieren“:<ol><li><b>Lernen</b> (Kurse + Quiz)</li><li><b>Simulator</b> (Zukunft ausprobieren)</li><li><b>Demo-Depot</b> mit Passung zu Werten</li></ol>Später: Labore (Krypto, Immobilien, Strategie), KI-Assistent, echte Banking-Anbindung. Die Labore sind toll, aber sie sind <b>Kür</b>, nicht Pflicht.",
  mb="MVP = Skateboard vor dem Auto: fährt schon, ist nur noch nicht bequem.")

C(b="Plan", t="Priorisieren", lv=3, lay="classic", pose="think", art="Mein Plan",
  ti="Funktionen priorisieren mit MoSCoW",
  sp="Piep. Ideen hast du viele. MoSCoW hilft beim Sortieren. Must have: ohne geht es nicht. Should have: wichtig, aber nicht sofort. Could have: schön. Won't have: diesmal nicht. Sortiere deine Ideen.",
  auf="Sortiere diese Ideen in M / S / C / W: Live-Kurse · Login · Erste-Schritte-Tour · Bank-Theme · Echtgeld · Push-Erinnerung · KI-Chat mit Quellen · Export als PDF.",
  lsg="<table><tr><th>Must</th><td>Erste-Schritte-Tour, Live-Kurse (Krypto zuerst)</td></tr><tr><th>Should</th><td>Login/Konto, Push-Erinnerung zum Lernen</td></tr><tr><th>Could</th><td>KI-Chat mit Quellen, Export als PDF, Bank-Theme</td></tr><tr><th>Won't (jetzt)</th><td>Echtgeld – erst mit Partnerbank und Erlaubnis</td></tr></table>Deine Sortierung darf abweichen. Wichtig ist, dass <b>Won't</b> nicht leer bleibt.",
  mb="Ein Plan ohne Streichliste ist eine Wunschliste.")

C(b="Plan", t="Kill-Kriterien", lv=3, lay="radio", pose="wow", art="Mein Plan",
  ti="Wann ändere ich die Richtung?",
  sp="Piep. Gute Gründerinnen legen vorher fest, wann sie umsteuern. Das schützt vor dem Denkfehler: Ich habe schon so viel investiert, also mache ich weiter. Schreib zwei Signale auf, bei denen du die Richtung änderst.",
  auf="Formuliere 2 messbare Kill- oder Pivot-Kriterien bis Ende Dezember.",
  lsg="<i>Beispiele</i> (aus deiner Roadmap):<ul><li>Weniger als <b>50 Anmeldungen</b> auf der Warteliste bis 31.12. → Zielgruppe oder Botschaft ändern.</li><li>Weniger als <b>3 von 15</b> Interviewpartnern würden die App weiterempfehlen → Kernfunktion überdenken.</li><li>Keine Bank zeigt Interesse an einem Pilot → B2B zurückstellen, B2C fokussieren.</li></ul>",
  mb="Der Notausgang wird gebaut, bevor das Haus brennt.")

# ============================================================ 10 ECHTE APIs
C(b="API", t="Was ist eine API", lv=1, lay="comic", pose="happy", art="Erklären",
  ti="Was ist eine API?",
  sp="Piep. Eine API ist wie ein Kellner für Computer. Deine App bestellt: Was kostet Bitcoin in Euro? Der Kellner geht zur Küche eines anderen Unternehmens und bringt die Antwort zurück. Meist als JSON, also Text mit Klammern und Doppelpunkten.",
  auf="Lies die Antwort oben. Was kostet Bitcoin, und um wie viel Prozent hat er sich in 24 Stunden verändert?",
  vor=term('<span class="m">GET</span> https://api.coingecko.com/api/v3/simple/price<span class="m">?ids=bitcoin&amp;vs_currencies=eur&amp;include_24hr_change=true</span>', '', '<span class="g">{ "bitcoin": { "eur": 58240, "eur_24h_change": 1.85 } }</span>'),
  lsg="Bitcoin kostet <b>58.240 €</b> und ist in 24 Stunden um <b>+1,85 %</b> gestiegen.<br><br>Aufbau jeder API-Abfrage: <b>Adresse</b> (wer?) + <b>Parameter</b> nach dem <code>?</code> (was genau?) → <b>Antwort</b> als JSON. Die Werte im Beispiel sind Platzhalter, echte Antworten sehen genauso aus.",
  mb="API = Kellner zwischen zwei Küchen. Bestellung rein, JSON-Teller raus.")

C(b="API", t="fetch in main.js", lv=3, lay="terminal", pose="think", art="Code lesen",
  ti="Live-Kurse holen – im Chefbüro",
  sp="Piep. Wir holen echte Krypto-Kurse. Wichtig: Die Abfrage läuft in main.js, nicht im Fenster. Erstens blockiert die Hausordnung im Fenster das Internet. Zweitens bleibt ein späterer API-Schlüssel versteckt. Das Fenster bekommt nur die fertigen Zahlen.",
  auf="Lies den Code. Welche drei Dateien musst du ändern, und was passiert, wenn das Internet weg ist?",
  code=code('''// main.js – neuer Kanal
ipcMain.handle("kurse:laden", async () => {
  const url = "https://api.coingecko.com/api/v3/simple/price"
    + "?ids=bitcoin,ethereum&vs_currencies=eur&include_24hr_change=true";
  const res = await fetch(url);
  if (!res.ok) throw new Error("API antwortet mit " + res.status);
  return res.json();
});

// preload.js – vierter Knopf
kurse: () => ipcRenderer.invoke("kurse:laden"),

// app.js – alle 60 Sekunden
async function liveKurse() {
  try {
    const d = await window.investmindSpeicher.kurse();
    st.assets.btc.price = d.bitcoin.eur;
    st.assets.btc.dayChange = d.bitcoin.eur_24h_change / 100;
    view.live = true;
  } catch (e) {
    view.live = false;   // Rückfall auf Demo-Kurse
    console.log("Live-Kurse nicht erreichbar – Demo-Modus");
  }
}
setInterval(liveKurse, 60000);'''),
  lsg="Drei Dateien – derselbe Weg wie beim Speichern:<ol><li><b>main.js</b>: holt die Daten aus dem Internet (<code>fetch</code>).</li><li><b>preload.js</b>: neuer Knopf <code>kurse</code> an der Durchreiche.</li><li><b>app.js</b>: ruft den Knopf auf und setzt Preise.</li></ol>Ohne Internet wirft <code>fetch</code> einen Fehler → <code>catch</code> → <code>view.live = false</code> → die App läuft mit Demo-Kursen weiter und sagt das ehrlich. Hinweis: Anbieter, Adresse und Limits vor dem Einbau auf deren Webseite prüfen – sie ändern sich.",
  mb="Bestellung im Büro, Lieferung über die Durchreiche, Servieren im Gastraum.")

C(b="API", t="Demo oder Live", lv=2, lay="mirror", pose="wink", art="Vorher / Nachher",
  ti="Ehrlich anzeigen: DEMO oder LIVE",
  sp="Piep. Wenn echte und erfundene Zahlen gemischt sind, muss man es sehen können. Sonst verliert die App Vertrauen. Darum zeigt jede Seite ein Abzeichen: DEMODATEN in Gelb oder LIVE in Grün. Plus die Uhrzeit des letzten Kurses.",
  auf="Woran erkennt die Nutzerin, ob ein Kurs echt ist? Schreib, welche zwei Infos neben dem Preis stehen sollten.",
  vor=mk(h("Bitcoin", "BTC · Krypto", "DEMODATEN", "#ffc759") + cd("58.240 €", chart())),
  nach=mk(h("Bitcoin", "BTC · Krypto", '<span class="mk-new">● LIVE</span>', "#5cdba8") + cd("58.912 € <span class='mk-mut'>· Stand 20:14 Uhr · Quelle: CoinGecko</span>", chart("#5cdba8"))),
  lsg="<ol><li><b>Status</b>: LIVE oder DEMODATEN (Farbe <b>und</b> Wort, wegen Farbenblindheit).</li><li><b>Zeitstempel + Quelle</b>: „Stand 20:14 Uhr · Quelle: …“.</li></ol>Bei Aktien ggf. zusätzlich „15 Min. verzögert“. Transparenz ist bei Finanzdaten keine Kür, sondern Pflicht.",
  mb="Jede Zahl trägt ein Namensschild: Woher? Wann? Echt?")

C(b="API", t="API-Schlüssel", lv=4, lay="note", pose="wow", art="Erklären",
  ti="API-Schlüssel sicher aufbewahren",
  sp="Piep. Viele Anbieter verlangen einen Schlüssel, einen API Key. Er ist wie ein Hausschlüssel zu deinem Konto beim Anbieter. Wer ihn hat, verbraucht dein Kontingent oder deine Kosten. Wo darf er auf keinen Fall stehen?",
  auf="Wo darf ein API-Schlüssel <b>nie</b> stehen? Wo ist er für die Desktop-App okay, und wo gehört er später hin?",
  code=code('''// ❌ niemals: im Fenster-Code, den jeder lesen kann
const KEY = "sk_live_123…";   // app.js

// ✅ Desktop: im Hauptprozess, aus einer Umgebungsvariable
const KEY = process.env.KURS_API_KEY;   // main.js

// ✅ später: eigener kleiner Server (Backend) fragt die API,
//    die App fragt nur deinen Server'''),
  lsg="<ul><li>❌ <b>Nie</b> in app.js/renderer.js, nie in GitHub hochladen, nie in Screenshots.</li><li>✅ <b>Jetzt</b>: in main.js aus einer Umgebungsvariable oder einer Datei außerhalb des Projektordners.</li><li>✅ <b>Später</b> (viele Nutzer): ein eigenes kleines Backend. Der Schlüssel bleibt auf deinem Server; du kannst cachen und Limits steuern.</li></ul>Achtung: Auch in main.js steckt der Schlüssel in der fertigen App-Datei. Für viele Nutzer daher Backend.",
  mb="Den Haustürschlüssel versteckt man nicht unter der Fußmatte (app.js).")

C(b="API", t="Limits & Cache", lv=3, lay="chat", pose="think", art="Erklären",
  ti="Abfrage-Limits und Zwischenspeicher",
  sp="Piep. Gratis-Zugänge haben Limits, zum Beispiel einige Abfragen pro Minute. Wenn tausend Nutzer jede Sekunde fragen, ist Schluss. Die Lösung heißt Cache: Die Antwort wird kurz gespeichert und wiederverwendet.",
  auf="Wie oft fragt die App bei <b>60 Sekunden</b> Intervall in einer Stunde? Was macht ein Cache?",
  code=code('''let cache = { t: 0, data: null };
ipcMain.handle("kurse:laden", async () => {
  if (Date.now() - cache.t < 60000) return cache.data;   // jünger als 1 Minute
  const res = await fetch(url);
  cache = { t: Date.now(), data: await res.json() };
  return cache.data;
});'''),
  lsg="60 Abfragen pro Stunde pro geöffneter App. Der <b>Cache</b> merkt sich die letzte Antwort mit Zeitstempel: Fragt jemand innerhalb einer Minute nochmal, kommt die gespeicherte Antwort – ohne neue Internetabfrage.<br><br>Mit eigenem Backend fragt <b>nur dein Server</b> einmal pro Minute – egal, ob 10 oder 10.000 Nutzer.",
  mb="Cache = Thermoskanne: einmal kochen, mehrmals einschenken.")

C(b="API", t="Lizenz & Recht", lv=4, lay="stage", pose="think", art="Erklären",
  ti="Darf ich das zeigen? Lizenzen und Recht",
  sp="Piep. Nicht jede Zahl darf man frei zeigen. Echtzeit-Börsenkurse an Nutzer weiterzugeben braucht oft eine Lizenz. Krypto-Kurse sind meist einfacher. Und: Sobald die App sagt, kauf das, wird es zur Anlageberatung. Die ist streng reguliert.",
  auf="Nenne zwei rechtliche Stolpersteine bei echten Kursen und wie InvestMind sie vermeidet.",
  lsg="<ol><li><b>Datenlizenz</b>: Börsen-Echtzeitdaten kosten oft Gebühren pro Nutzer. Lösung: Anbieter mit klarer Lizenz für deine Nutzung wählen, für Aktien anfangs <b>verzögerte</b> Kurse (deutlich gekennzeichnet).</li><li><b>Anlageberatung</b>: Konkrete Kaufempfehlungen brauchen eine Erlaubnis. Lösung: InvestMind <b>erklärt und simuliert</b>, „Passung“ statt „Empfehlung“, Hinweis „Keine Anlageberatung“.</li></ol>Vor dem echten Start: Nutzungsbedingungen des Anbieters lesen und rechtlich prüfen lassen.",
  mb="Erst Lizenz lesen, dann Zahlen zeigen. Erklären ja, Empfehlen nein.")

# ============================================================ 11 WISSEN INTEGRIEREN
C(b="Wissen", t="Inhalt als Daten", lv=2, lay="classic", pose="love", art="Erklären",
  ti="Wissen gehört in Dateien, nicht in Code",
  sp="Piep. Heute stehen die Lektionen in engines.js, mitten im Code. Wenn du hundert Lektionen schreibst, wird das unübersichtlich. Besser: eine eigene Datei kurse.json. Dann können auch Nicht-Programmierer Inhalte pflegen.",
  auf="Was ist der Vorteil, Kurse in <code>kurse.json</code> auszulagern? Wer könnte dann Inhalte schreiben?",
  code=code('''// kurse.json (nur Daten, kein Code)
[
  { "id": "basics", "title": "Geld anlegen – die Grundlagen",
    "lessons": [ { "id": "basics-1", "title": "Der Zinseszins", "text": "…" } ] }
]

// main.js – beim Start einlesen
ipcMain.handle("kurse:inhalt", () =>
  JSON.parse(fs.readFileSync(path.join(__dirname, "kurse.json"), "utf8")));'''),
  lsg="<ul><li><b>Trennung</b>: Inhalt ändern, ohne Code anzufassen → weniger Fehler.</li><li><b>Team</b>: Fachleute, Lehrkräfte oder Bankpartner schreiben Lektionen, du prüfst sie.</li><li><b>Mehrsprachig</b>: <code>kurse.de.json</code>, <code>kurse.en.json</code>.</li><li><b>Update</b>: Später kann die App neue Kurse vom Server laden, ohne neue Version.</li></ul>",
  mb="Rezepte stehen im Rezeptbuch, nicht auf der Herdplatte.")

C(b="Wissen", t="Verknüpfen", lv=3, lay="blueprint", pose="happy", art="Vorher / Nachher",
  ti="Wissen dort zeigen, wo es gebraucht wird",
  sp="Piep. Wissen wirkt am besten im richtigen Moment. Wer eine Nachricht über Zinsen liest, sollte genau dort die passende Lektion finden. Wir verknüpfen News und Lektion über ein Feld lesson.",
  auf="Wie verknüpfst du eine News mit einer Lektion? Wo erscheint der Link?",
  code=code('''const NEWS = [
!!   ["EZB signalisiert vorsichtige Zinssenkung", 2, "+", "Sinkende Zinsen …", "basics-1"],
];
// app.js – unter der News:
!! ${lesson ? btn("📚 Passende Lektion", () => openLesson(lesson), { small: true }) : ""}'''),
  vor=dash(),
  nach=dash(news=cd("Top News", '<div class="mk-row"><span>EZB signalisiert Zinssenkung</span><span>vor 2 Std.</span></div><div class="mk-new" style="margin-top:3px">' + bt2("📚 Passende Lektion: Der Zinseszins") + "</div>")),
  lsg="Ein fünftes Feld in der News-Zeile (die Lektions-<code>id</code>). In app.js prüfst du: Gibt es eine Lektion? Dann zeigst du einen Knopf, der sie öffnet.<br><br>Dasselbe Prinzip hast du schon: Bitcoin hat <code>course: \"crypto-code\"</code> → die App verlangt erst den Kurs. Wissen und Handeln sind verknüpft.",
  mb="Das Erste-Hilfe-Set hängt neben der Gefahrenstelle, nicht im Keller.")

C(b="Wissen", t="Wiederholen", lv=3, lay="note", pose="wink", art="Erklären",
  ti="Spaced Repetition in der App – wie Anki",
  sp="Piep. Du lernst gerade mit Anki. Das Geheimnis: Wiederholung kurz bevor man vergisst. Das kann InvestMind auch. Jede Lektion bekommt ein Datum für die nächste Wiederholung. Richtig beantwortet: Abstand verdoppeln. Falsch: zurück auf einen Tag.",
  auf="Schreib die Regel in Worten: Wie ändert sich der Abstand bei richtig und bei falsch?",
  code=code('''function naechsteWiederholung(karte, richtig) {
  karte.abstand = richtig ? Math.max(1, karte.abstand * 2) : 1;   // Tage
  karte.faellig = Date.now() + karte.abstand * 86400000;
  return karte;
}'''),
  lsg="<b>Richtig</b> → Abstand verdoppeln (1 → 2 → 4 → 8 Tage …). <b>Falsch</b> → zurück auf 1 Tag.<br><br>In der App: „3 Lektionen zum Wiederholen“ auf der Übersicht. Das hält Nutzer wiederkehrend aktiv (wichtig für dein Geschäftsmodell) und sie <b>behalten</b> das Wissen wirklich.",
  mb="Vergessenskurve überlisten: Kurz vor dem Vergessen nochmal anklopfen.")

C(b="Wissen", t="KI-Assistent", lv=4, lay="radio", pose="think", art="Erklären",
  ti="Den Assistenten klug und ehrlich machen",
  sp="Piep. Der KI-Assistent ist heute regelbasiert. Er sucht Wörter wie Zins oder Krypto. Später kann ein Sprachmodell antworten. Aber eine Finanz-App darf nichts erfinden. Darum: nur aus deinen geprüften Lektionen antworten, mit Quelle.",
  auf="Nenne drei Regeln für einen KI-Assistenten in einer Finanz-Lern-App.",
  code=code('''function assistantAnswer(q) {
  q = q.toLowerCase();
  if (q.includes("zins")) return "Sinkende Zinsen machen Kredite günstiger …";
  if (q.includes("krypto")) return "Krypto schwankt extrem …";
  return "Das kann ich noch nicht genau beantworten.";
}'''),
  lsg="<ol><li><b>Quellen</b>: Antworten nur aus deinen geprüften Lektionen und Daten, mit Hinweis auf die Lektion.</li><li><b>Grenzen</b>: Keine Kauf-/Verkaufsempfehlung, Hinweis „Keine Anlageberatung“.</li><li><b>Ehrlichkeit</b>: Lieber „Weiß ich nicht“ als raten. Bei Fragen zu Steuern/Recht an Fachleute verweisen.</li></ol>Zusätzlich: Datenschutz – persönliche Depotdaten nur mit Einwilligung an einen KI-Dienst schicken.",
  mb="Ein guter Assistent ist ein Bibliothekar, kein Wahrsager.")

# ============================================================ 12 FEHLER VERMEIDEN
C(b="Fehler", t="Top 5", lv=1, lay="terminal", pose="wow", art="Quiz",
  ti="Die 5 häufigsten Anfängerfehler",
  sp="Piep. Fünf Fehler machen fast alle am Anfang. Fehlendes Komma, fehlende Klammer, falscher Dateiname, Komma statt Punkt in Zahlen, und vergessen zu speichern. Finde in jeder Zeile den Fehler.",
  auf="Finde die 5 Fehler:",
  code=code('''["gold", "Gold", "XAU"]                 ["silver", "Silber", "XAG"]
function fmtEur(v) { return fmtNum(v + " €"; }
<script src="engine.js"></script>
const preis = 26,50;
// Code geändert, App neu gestartet … nichts passiert?'''),
  lsg="<ol><li><b>Komma fehlt</b> zwischen zwei Listeneinträgen: <code>[…], […]</code></li><li><b>Klammer fehlt</b>: <code>fmtNum(v) + \" €\"</code></li><li><b>Dateiname</b>: <code>engines.js</code> mit s</li><li><b>Zahl</b>: Im Code <code>26.50</code> mit Punkt!</li><li><b>Nicht gespeichert</b>: Punkt/Kreis am Tab in VS Code = ungespeichert → <code>Strg + S</code></li></ol>",
  mb="Komma · Klammer · Name · Punkt · Speichern – die 5 K's der Fehlersuche (fast).")

C(b="Fehler", t="Git", lv=2, lay="classic", pose="happy", art="Erklären",
  ti="Git: kleine Schritte, Speicherpunkte",
  sp="Piep. Git ist wie Speicherpunkte in einem Videospiel. Nach jeder Änderung, die funktioniert, machst du einen Commit. Geht später etwas kaputt, springst du zurück. Unser ganzes Projekt liegt so auf GitHub.",
  auf="Schreib die drei Befehle für einen Speicherpunkt mit der Nachricht „Silber hinzugefügt“.",
  code=code('''git add engines.js app.js
git commit -m "Silber hinzugefügt"
git push'''),
  vor=term('<span class="m">$</span> git log --oneline', '<span class="y">4cc236b</span> Make Electron UI render its design even without styles.css', '<span class="y">1e08745</span> Add Electron Fiddle variant of InvestMind', '<span class="y">304b2ef</span> Add Electron desktop version of InvestMind'),
  lsg="<ol><li><code>git add …</code> – Änderungen auswählen.</li><li><code>git commit -m \"…\"</code> – Speicherpunkt mit Beschreibung.</li><li><code>git push</code> – auf GitHub hochladen (Backup, Teamarbeit).</li></ol>Regel: <b>Ein Commit = eine Sache.</b> Nur committen, wenn die App startet.",
  mb="Commit = Speicherpunkt vor dem Bossgegner.")

C(b="Fehler", t="Geld rechnen", lv=3, lay="comic", pose="wow", art="Quiz",
  ti="Rechnen mit Geld: die 0,1-Falle",
  sp="Piep. Computer rechnen intern binär. Darum ergibt 0,1 plus 0,2 nicht genau 0,3. Für eine Lern-App ist das egal. Für echtes Geld ist es gefährlich. Profis rechnen deshalb in Cent.",
  auf="Was ergibt <code>0.1 + 0.2</code> in JavaScript? Wie rechnet man Geld sicher?",
  code=code('''0.1 + 0.2             // 0.30000000000000004 😱
10 + 20               // 30 Cent ✅
(10 + 20) / 100       // 0.3 € erst bei der Anzeige'''),
  lsg="<code>0.30000000000000004</code>. Lösung für echtes Geld: <b>alle Beträge in Cent als ganze Zahlen</b> speichern und erst bei der Anzeige durch 100 teilen. Runden immer kaufmännisch und an <b>einer</b> Stelle.<br><br>Für die Demo-Simulation reicht Kommazahl-Rechnung – für Echtgeld nicht.",
  mb="Echtes Geld zählt man in Münzen (Cent), nicht in Kommas.")

C(b="Fehler", t="Datenschutz", lv=3, lay="mirror", pose="think", art="Erklären",
  ti="Datenschutz von Anfang an",
  sp="Piep. Finanzdaten sind besonders sensibel. InvestMind speichert heute alles nur lokal auf deinem Computer. Das ist gut. Sobald Konten, Server oder KI dazukommen, gilt: so wenig Daten wie möglich, und nur mit Einwilligung.",
  auf="Nenne 3 Datenschutz-Regeln für InvestMind, wenn es später Konten und einen Server gibt.",
  lsg="<ol><li><b>Datensparsamkeit</b>: nur sammeln, was die Funktion braucht (Name optional, kein Geburtsdatum ohne Grund).</li><li><b>Einwilligung &amp; Transparenz</b>: klar sagen, was wohin geht (z. B. an einen KI-Dienst), Datenschutzerklärung.</li><li><b>Sicherheit</b>: Verschlüsselung, Server in der EU, Löschen auf Wunsch (DSGVO).</li></ol>Heute steht unter Einstellungen bereits, wo die Daten lokal liegen – das ist ein guter Anfang.",
  mb="Daten sind Gäste: nur einladen, wer gebraucht wird, und gut auf sie aufpassen.")

# ============================================================ 13 WEG ZUM MARKT
C(b="Markt", t="Stufen", lv=2, lay="stage", pose="love", art="Mein Plan",
  ti="Vom Demo zum Produkt: die 4 Stufen",
  sp="Piep. Der Weg zum Markt hat Stufen. Prototyp: Läuft auf deinem Rechner. Beta: Zwanzig echte Testerinnen. Launch: öffentlich, kostenlos. Und dann Geschäft: Bezahlversion oder Banken. Wo stehst du gerade?",
  auf="Auf welcher Stufe steht InvestMind heute? Was ist der <b>eine</b> nächste Schritt zur nächsten Stufe?",
  vor='<div class="flow"><span>1 🧪 Prototyp<br><small>läuft bei dir</small></span><em>→</em><span>2 👥 Beta<br><small>20 Testerinnen</small></span><em>→</em><span>3 🚀 Launch<br><small>öffentlich</small></span><em>→</em><span>4 💶 Geschäft<br><small>Abo / B2B</small></span></div>',
  lsg="InvestMind steht bei <b>Stufe 1 (Prototyp)</b> mit Swift-, Python- und Electron-Version. Nächster Schritt zur Beta: <b>eine</b> Version festlegen (z. B. Electron für Desktop), sie als Installationsdatei verpacken und an 5–10 Menschen aus deiner Zielgruppe geben – mit 3 Fragen danach.",
  mb="Treppe statt Sprung: jede Stufe mit echten Menschen testen.")

C(b="Markt", t="Validieren", lv=2, lay="chat", pose="think", art="Mein Plan",
  ti="Validieren, bevor du weiter baust",
  sp="Piep. Der teuerste Fehler ist, ein Jahr etwas zu bauen, das niemand will. Darum: Frag zuerst. Fünfzehn Interviews über vergangenes Verhalten. Nicht: Würdest du das nutzen? Sondern: Wann hast du zuletzt versucht, Geld anzulegen? Was war schwer?",
  auf="Schreib 3 Interviewfragen über <b>vergangenes Verhalten</b> (keine „Würdest du …?“-Fragen).",
  lsg="<i>Beispiele:</i><ol><li>Wann hast du zuletzt überlegt, Geld anzulegen? Was hast du dann gemacht?</li><li>Was war dabei am verwirrendsten oder hat dich gestoppt?</li><li>Wo hast du dir Wissen geholt – und was hat gefehlt?</li></ol>Dazu eine <b>Landingpage mit Warteliste</b>: Anmeldungen sind ein ehrlicheres Signal als Lob.",
  mb="Menschen lügen höflich über die Zukunft, aber selten über die Vergangenheit.")

C(b="Markt", t="Regulierung", lv=4, lay="note", pose="wow", art="Erklären",
  ti="Echtgeld: nur mit Partnerbank",
  sp="Piep. Das Depot heißt in der App schon Echtgeld. Heute ist es eine Demo. Echtes Geld verwalten darf man in Deutschland nur mit Erlaubnis der BaFin. Der realistische Weg: Eine Partnerbank, die die Erlaubnis hat. InvestMind ist das Lern- und Bediengesicht davor.",
  auf="Warum ist eine Partnerbank für ein kleines Startup der realistische Weg zu Echtgeld? Nenne 3 Pflichten, die die Bank übernimmt.",
  lsg="Eine eigene Lizenz kostet viel Zeit, Kapital und Personal. Eine <b>Partnerbank</b> (Banking-as-a-Service) bringt sie mit und übernimmt u. a.:<ol><li><b>Identitätsprüfung</b> (KYC, Geldwäscheprävention)</li><li><b>Verwahrung</b> von Geld und Wertpapieren</li><li><b>Angemessenheitsprüfung</b> (MiFID II) und Kostentransparenz</li></ol>InvestMind kann dafür die Lernmodule als Vorteil anbieten. Vorher unbedingt rechtlich beraten lassen.",
  mb="Du baust das Schaufenster, die Bank hat den Tresor und die Lizenz.")

C(b="Markt", t="Verpacken", lv=3, lay="terminal", pose="happy", art="Werkstatt",
  ti="Die App verpacken: .exe und .dmg",
  sp="Piep. Testerinnen sollen kein Terminal öffnen müssen. Sie wollen eine Datei zum Doppelklicken. Electron Forge verpackt InvestMind als Installationsdatei für Windows und Mac.",
  auf="Welche drei Befehle verpacken die App? Wo liegt danach die Installationsdatei?",
  code=code('''npm install --save-dev @electron-forge/cli
npx electron-forge import
npm run make'''),
  steps=steps("Im InvestMind-Ordner Terminal öffnen.", "Erster Befehl: Forge installieren.", "Zweiter Befehl: Forge richtet <code>package.json</code> ein.", "Dritter Befehl: <code>npm run make</code> baut das Paket.", "Im Ordner <code>out/make</code> nach der Installationsdatei schauen.", "Auf einem zweiten Rechner testen. Hinweis: Ohne Signatur warnen Windows und macOS beim Öffnen."),
  vor=term('<span class="m">$</span> npm run make', '<span class="g">✔ Making distributables</span>', '  <span class="b">out/make/squirrel.windows/x64/InvestMind-0.1.0 Setup.exe</span>'),
  lsg="Nach <code>npm run make</code> liegen die Pakete in <code>out/make/…</code> (unter Windows z. B. eine Setup-Datei, auf dem Mac eine ZIP- oder DMG-Datei, je nach Einstellung).<br><br>Für den öffentlichen Start brauchst du eine <b>Code-Signatur</b> (Apple-Entwicklerkonto, Windows-Zertifikat), sonst erscheinen Sicherheitswarnungen. Für Beta-Tester reicht eine kurze Anleitung.",
  mb="make = Pizza in den Karton: jetzt kann sie ausgeliefert werden.")

C(b="Markt", t="Geschäftsmodell", lv=3, lay="classic", pose="love", art="Mein Plan",
  ti="Womit verdient InvestMind Geld?",
  sp="Piep. Eine App ohne Einnahmen ist ein Hobby. Drei Modelle passen zu InvestMind. Freemium: Grundfunktionen gratis, Labore und Extras im Abo. B2B: Banken zahlen für eine Lern-Version mit ihrem Logo. Und Provisionen, später mit Partnerbank. Welches passt zu deinem Start?",
  auf="Wähle ein Modell für dein erstes Jahr und schätze: Wie viele zahlende Nutzer oder Bankkunden brauchst du, um 1.000 € im Monat einzunehmen?",
  lsg="<table><tr><th>Modell</th><th>Rechnung für 1.000 €/Monat</th></tr><tr><td>Freemium-Abo à 4,99 €</td><td>≈ 200 zahlende Nutzer (bei ~5 % Umwandlung ≈ 4.000 aktive Nutzer)</td></tr><tr><td>B2B-Lizenz à 1.000 €</td><td>1 Bank – aber lange Verkaufszyklen</td></tr><tr><td>Provision</td><td>erst mit Partnerbank und Echtgeld möglich</td></tr></table>Viele starten B2C-Freemium (Lernen + Feedback) und testen parallel 1 B2B-Pilot.",
  mb="Erst Nutzen beweisen, dann Preis zeigen. Kein Preis ohne Problem.")

C(b="Markt", t="Abschluss", lv=5, lay="hero", pose="love", art="Mein Plan",
  ti="Dein Launch-Fahrplan – BYTE verabschiedet sich",
  sp="Piep. Du hast alle Räume des Codes besucht. Du hast selbst Code geändert. Und du hast einen Plan. Jetzt schreibst du deinen Fahrplan für die nächsten drei Monate. Drei Meilensteine. Ich glaube an dich, Melis. Piep piep.",
  auf="Schreib 3 Meilensteine mit Datum: <b>Ende Oktober</b>, <b>Ende November</b>, <b>Ende Dezember</b>.",
  vor=dash(title="Hallo Melis! 🚀"),
  lsg="<i>Vorschlag passend zu deiner Roadmap:</i><ul><li><b>31.10.</b> App läuft stabil · 15 Interviews · Landingpage misst Anmeldungen.</li><li><b>30.11.</b> MVP-Fokus (Lernen, Simulator, Demo-Depot) · Live-Krypto-Kurse · 1 Bank-Gespräch.</li><li><b>31.12.</b> Beta mit 20 Testerinnen als Installationsdatei · ehrliche Entscheidung mit Kill-Kriterien.</li></ul>Kopiere deinen Fahrplan ins Feld <b>MeinPlan</b> – dann begleitet er dich bei jeder Wiederholung.",
  mb="Verstehen → Simulieren → Investieren. Für deine Nutzer – und für dich als Gründerin.")
