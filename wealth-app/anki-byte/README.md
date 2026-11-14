# BYTE – InvestMind Code-Coach (Anki-Deck)

BYTE ist der Code-Coach von InvestMind, im Stil des CAT-RHETORIK-Decks. Er führt in **73 Karten**
durch den Code der Electron-Version und durch den Gründungsplan.

**Importieren:** `BYTE-InvestMind-Code-Coach.apkg` in Anki öffnen (Desktop: Datei → Importieren,
iPhone/Android: Datei teilen → mit Anki öffnen).

| Stapel | Inhalt |
|---|---|
| 00 Start | Wie BYTE-Karten funktionieren, Werkzeuge |
| 01 Bauplan | Die 6 Dateien als Restaurant, Startreihenfolge, Weg eines Klicks, Konsole lesen |
| 02–07 | main.js · preload.js · index.html · engines.js · app.js · styles.css |
| 08 Werkstatt | 6 geführte Umbauten zum Abhaken (Slogan, Silber, neue Seite, Bank-Design, Fehler, Test) |
| 09 Mein Plan | Problem, Zielgruppe, MVP, MoSCoW, Kill-Kriterien |
| 10 Echte Kurse | API, fetch in main.js, DEMO/LIVE, Schlüssel, Limits, Lizenzen |
| 11 Wissen | Kurse als Daten, Wissen verknüpfen, Wiederholung, ehrlicher KI-Assistent |
| 12 Fehler vermeiden | Top-5-Fehler, Git, Geld in Cent, Datenschutz |
| 13 Weg zum Markt | Stufen, Validieren, Partnerbank, Verpacken, Geschäftsmodell, Fahrplan |

Jede Karte: BYTE spricht (🔊 Vorlesen), App-Vorschau, Code-Baustein, Aufgabe, Antwortfeld.
Rückseite: Lösung, **Vorher/Nachher**-Vorschau, Code zum Kopieren, Tresor mit deinen Antworten.
Das Feld **MeinPlan** ist für deine eigenen Notizen und deinen Code gedacht.

**Neu bauen** (nach Änderungen an `cards1.py`–`cards3.py`):

```
python3 build.py
```

## Stimme & Aufnahme (neu)

- **⚙️ Stimme**: BYTE nimmt automatisch „Siri Stimme 1“, falls iPadOS sie für Apps freigibt; sonst die beste deutsche Premium-/Enhanced-Stimme. Wahl, Tempo und Tonhöhe werden gespeichert.
- **🔊 Meine Antwort vorlesen**: liest deinen Text aus dem Antwortfeld vor (Vorder- und Rückseite).
- **🎙️ Aufnahme**: direkt in der Karte aufnehmen und anhören; die letzte Aufnahme pro Karte bleibt auf dem Gerät gespeichert und erscheint auf der Rückseite.
- **Umweg**, falls das Mikrofon blockiert ist: Sprachmemos-Datei über „📂 Aufnahme auswählen“ laden oder AnkiMobiles eingebautes „Stimme aufnehmen / abspielen“ nutzen.
