/* =====================================================================
   DATEI 3 von 7:  preload.js
   Die sichere "Brücke" zwischen Fenster (app.js) und Hauptprozess
   (main.js). Das Fenster darf nur diese Dinge tun: Daten laden, Daten
   speichern, den Speicherort abfragen, Nachrichten und Kurse holen.
   ===================================================================== */
"use strict";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("investmindSpeicher", {
  laden: () => ipcRenderer.invoke("daten:laden"),
  speichern: (daten) => ipcRenderer.invoke("daten:speichern", daten),
  pfad: () => ipcRenderer.invoke("daten:pfad"),
  nachrichten: (optionen) => ipcRenderer.invoke("news:laden", optionen),
  markt: (optionen) => ipcRenderer.invoke("markt:laden", optionen),
  marktSuche: (text) => ipcRenderer.invoke("markt:suche", text),
});
