# Corporate State – Electron-Version (Desktop-App für Windows und Mac)

> Früher hieß die App **InvestMind**. Deine alten Daten werden beim ersten Start automatisch übernommen.

Die App als Desktop-Programm mit **Electron**, im **Dunkelmodus** und fürs **Querformat** gebaut (Fenster 1440 × 900). Startest du sie
im Terminal von VS Code mit `npm start`, öffnet sich ein App-Fenster, das wie die iPad-Vorschau
in Swift Playgrounds aussieht. Im Terminal erscheinen dabei die Meldungen der App, so wie in der
Konsole von Swift Playgrounds.

## Welcher Code gehört in welche Datei?

Lege einen Ordner `corporate-state` an und darin **genau diese 7 Dateien** (Namen exakt so,
alles kleingeschrieben). Ganz oben in jeder Datei steht „DATEI x von 7“. So siehst du sofort,
ob der richtige Code im richtigen Fenster ist.

| Nr. | Datei          | Was sie macht                                             |
|-----|----------------|-----------------------------------------------------------|
| 1   | `package.json` | Projektbeschreibung: Name, Startbefehl, Electron-Version  |
| 2   | `main.js`      | Hauptprozess: öffnet das Fenster, speichert Daten, Konsole |
| 3   | `preload.js`   | Sichere Brücke zwischen Fenster und Hauptprozess          |
| 4   | `index.html`   | Grundgerüst des Fensters                                  |
| 5   | `engines.js`   | Daten und alle Berechnungen (keine Oberfläche)            |
| 6   | `app.js`       | Oberfläche: alle Seiten, Diagramme, Dialoge               |
| 7   | `styles.css`   | Aussehen (Farben wie in der Swift-App)                    |

```
corporate-state/
├── package.json
├── main.js
├── preload.js
├── index.html
├── engines.js
├── app.js
└── styles.css
```

> `package.json` hat keine Kopfzeile, weil JSON-Dateien keine Kommentare erlauben.

## Starten (Schritt für Schritt)

1. **Node.js installieren:** https://nodejs.org → Version „LTS“ herunterladen und installieren.
   Danach VS Code einmal neu starten.
2. In VS Code **Datei → Ordner öffnen…** → den Ordner `corporate-state` wählen.
3. **Terminal öffnen:** Menü **Terminal → Neues Terminal**.
4. Einmalig eingeben (lädt Electron herunter, dauert 1–2 Minuten):
   ```
   npm install
   ```
5. App starten:
   ```
   npm start
   ```
   Das Corporate-State-Fenster öffnet sich. Im Terminal siehst du zum Beispiel:
   ```
     ◆ Corporate State  –  Lernen · Simulieren · Investieren
     ───────────────────────────────────────────────
   [20:01:12] Starte App …
   [20:01:13] App-Fenster ist offen (1440 × 900, Querformat, Dunkelmodus).
   [20:01:13] App: Corporate State bereit – 17 Assets, 6 Kurse, 20 Profil-Fragen geladen.
   [20:01:14] Nachrichten geladen: 87 Meldungen aus 5 von 5 Quellen.
   [20:01:20] App: Seite geöffnet: Simulator
   ```
6. **Beenden:** Fenster schließen oder im Terminal `Strg + C` drücken.

## Gut zu wissen

- Wenn etwas schiefgeht, steht im Terminal eine Zeile mit **FEHLER: …** samt Datei und Zeilennummer.
  Ein Screenshot davon genügt, um den Fehler zu finden.
- Die App ist fürs Querformat gebaut. Unter 1360 Pixel Breite wird die Seitenleiste zur Symbolleiste,
  unter 760 Pixel wechselt sie zur Handy-Ansicht mit Reiterleiste unten. Im Hochformat erscheint ein Hinweis.
- Mit `Strg + Umschalt + I` (Mac: `Cmd + Alt + I`) öffnest du die Entwicklerwerkzeuge.
- Deine Daten liegen lokal in `corporate-state-daten.json` im App-Datenordner „Corporate State“. Der genaue Pfad steht
  unter *Einstellungen* und beim Start im Terminal.
- Öffnest du `index.html` ohne Electron direkt im Browser, läuft die App auch, speichert dann aber
  im Browser.
- Kurse, Depot und Kennzahlen sind **Demodaten**. Die **Nachrichten sind echt**. Das ist keine Anlageberatung.

## Was ist neu?

| Bereich | Neu |
|---|---|
| Design | Dunkelmodus „Schwarz“ (oder „Nachtblau“ in den Einstellungen), Querformat, Laufband mit Live-Kursen |
| Portfolio-Management | sortierbare Positions-Tabelle, Risiko-Kennzahlen (Sharpe, Sortino, Drawdown, Value at Risk), Ist-/Ziel-Aufteilung mit Rebalancing, Korrelations-Matrix, Erträge je Position, Sparpläne, Umsätze filtern und als CSV exportieren |
| Nachrichten | echte Meldungen aus Deutschland und weltweit, Filter (Deutschland / Weltweit / Mein Depot), Suche, Themen-Radar, Stimmung, „Was bedeutet das für mich?“ und wie viel deines Depots betroffen ist |
| Diagramme | Maus-Info (Tooltip) mit Datum und Werten, Zeitraum 1M/3M/6M/1J, Vergleich mit Welt-ETF, gleitende Durchschnitte, Histogramm, Drawdown, Monatsrenditen, gestapelte Flächen, Depot-Heatmap, Netzdiagramm |
| Anlegerprofil | 20 Fragen zur Anlegerpsychologie: 8 Dimensionen, Anlegertyp, Verlustaversion λ, Denkfallen mit Gegenmittel, Abgleich Selbstbild – Messung – Depot, Verhaltensanalyse, Krisenplan, eigene Regeln |

## Echte Kurse (kostenlos)

Im Portfolio-Bereich zeigt die Karte **Echte Marktdaten** echte Kurse: Indizes, reale Gegenstücke deiner
Demo-Anlagen (z. B. EUNL.DE für den Welt-ETF) und eine eigene Watchlist mit Suche.

| Quelle | Inhalt | Anmeldung |
|---|---|---|
| Yahoo Finance (Chart- und Such-Schnittstelle) | Aktien, ETFs, Indizes, Rohstoffe, Devisen, Krypto | keine |
| CoinGecko | Ersatz für Bitcoin und Ethereum | keine |

Geladen wird über `main.js` (`markt:laden`, `markt:suche`), Zwischenspeicher 5 Minuten. Kurse können verzögert
sein. Die Yahoo-Schnittstelle ist inoffiziell: für Lernen und privaten Gebrauch geeignet, nicht für eine App,
die du verkaufst.

## Nachrichten-API (kostenlos)

Die Nachrichten holt **main.js** (der Hauptprozess), nicht das Fenster. Das ist sicherer und umgeht
die Sperre, die Webseiten den Zugriff auf fremde Server verbietet (CORS). Der Weg:
`app.js` → `preload.js` (`nachrichten()`) → `main.js` (`news:laden`) → Internet → zurück.

| Quelle | Region | Anmeldung |
|---|---|---|
| tagesschau.de API (Ressort Wirtschaft) | Deutschland | keine |
| Google News RSS „Börse / DAX / Aktien“ | Deutschland | keine |
| Google News RSS „Wall Street / Weltbörsen / Notenbank“ | weltweit (deutsch) | keine |
| CNBC Markets RSS | weltweit (englisch) | keine |
| MarketWatch Top Stories RSS | weltweit (englisch) | keine |
| Finnhub Market News (optional) | weltweit | kostenloser Schlüssel von finnhub.io, in *Einstellungen* eintragen |

- Neu geladen wird beim Start, alle 10 Minuten und über „Aktualisieren“.
- Ist keine Quelle erreichbar (offline), zeigt die App Demo-Nachrichten und sagt das deutlich.
- Welche Quelle funktioniert, steht in der Seitenleiste der Nachrichten-Seite und im Terminal.
- Bitte die Nutzungsbedingungen der Quellen beachten: Für eine App, die du verkaufst, brauchst du
  eine kommerzielle Lizenz (z. B. von einem Nachrichten-Anbieter). Für Lernen und privaten Gebrauch passt es so.
