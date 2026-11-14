# Standard für Lern-Decks und Coaching-Karten (Anki)

Gilt für **jedes neue Anki-Deck / jeden Coach**, egal welches Thema.
Vorlage und Referenz-Umsetzung: `wealth-app/anki-byte/` (BYTE – InvestMind Code-Coach),
v. a. `byte_tmpl.py` (CSS, JS, Vorder-/Rückseite) und `build.py`.

## Immer beibehalten (Basis)

**Coaching-Stil**
- Ein Coach-Charakter mit Bild/Posen (z. B. neutral, zwinkern, denken, staunen, freuen), der in Ich-Form spricht.
- Geführter Leitfaden: Einstieg → Erklären → Vorher/Nachher → Quiz/Werkstatt → eigener Plan; Karten in fester Lernreihenfolge.
- Pro Karte: Coach-Transkript, Aufgabe, Antwortfeld; Rückseite mit Lösung, Merkbild und „Du hast geschrieben“.
- Antworten landen im Tresor (localStorage), Schritte/Checklisten bleiben gespeichert.
- Dunkles, modernes Design mit Chips, Level-Anzeige und variierenden Layouts (classic, terminal, chat, comic, mirror, blueprint …).

**Sprachfunktion (Pflicht)**
- 🔊 **Coach vorlesen** mit Satz-Markierung, ⏹ Stopp.
- 🔊 **Meine Antwort vorlesen** (vorne unter dem Textfeld und hinten bei „Du hast geschrieben“).
- ⚙️ **Stimmenwahl**: „Siri Stimme 1“ bevorzugen, dann Siri, dann deutsche Premium/Enhanced, dann beliebige deutsche Stimme. Mit Tempo, Tonhöhe (Standard 1.0) und Probe-Knopf, gespeichert in localStorage.
  - Hinweis zeigen, falls keine Siri-Stimme freigegeben ist (Anna Premium laden).
- 🎙️ **Eigene Aufnahme** in der Karte: MediaRecorder + IndexedDB pro Karte, Player + Löschen, Wiedergabe auf der Rückseite.
- **Umweg**, wenn das Mikro blockiert ist: Sprachmemos-Datei per Datei-Auswahl laden oder AnkiMobile „Stimme aufnehmen/abspielen“.
- Hinweis auf Diktieren über das 🎤 der iPad-Tastatur.

**Technik**
- ES5-sicheres JS (alte iOS-WebViews), keine Lookbehinds.
- Medien mit `_`-Präfix.
- Vor Auslieferung in Chromium testen: Fake-Mikro, über http, keine JS-Fehler.

## Pro Thema variieren
Coach-Name und -Figur, Farben/Akzente, Layout-Mix, Inhalte, Beispiele, Mocks/Vorschauen und Merkbilder passen sich dem Thema an.
Sprachfunktion und Coaching-Aufbau bleiben gleich.
