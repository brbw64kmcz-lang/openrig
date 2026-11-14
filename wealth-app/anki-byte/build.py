import json, sqlite3, time, hashlib, zipfile, os, sys, random, shutil
sys.path.insert(0, os.path.dirname(__file__))
from byte_tmpl import CSS, QFMT, AFMT, FIELDS
import cards1, cards2, cards3
CARDS = cards1.CARDS

ROOT = "BYTE – InvestMind Code-Coach"
DECKS = {
    "Start": "00 Start – So lernst du mit BYTE",
    "Bauplan": "01 Bauplan – Wie alles zusammenhängt",
    "Main": "02 main.js – Das Chefbüro",
    "Preload": "03 preload.js – Die Durchreiche",
    "HTML": "04 index.html – Der Grundriss",
    "Engines": "05 engines.js – Die Küche",
    "App": "06 app.js – Der Service",
    "Style": "07 styles.css – Die Einrichtung",
    "Werkstatt": "08 Werkstatt – Du änderst den Code",
    "Plan": "09 Mein Plan – Problem & Funktionen",
    "API": "10 Echte Kurse – APIs einbauen",
    "Wissen": "11 Wissen integrieren",
    "Fehler": "12 Fehler vermeiden",
    "Markt": "13 Weg zum Markt",
}
ORDER = list(DECKS)

now = int(time.time()); ms = now * 1000
MID = 1794700000001
base_did = 1794700001000

def deck_json(did, name, desc=""):
    return {"id": did, "mod": now, "name": name, "usn": -1, "lrnToday": [0, 0], "revToday": [0, 0], "newToday": [0, 0],
            "timeToday": [0, 0], "collapsed": False, "browserCollapsed": False, "desc": desc, "dyn": 0, "conf": 1,
            "extendNew": 0, "extendRev": 0}

decks = {"1": deck_json(1, "Default")}
root_id = base_did
decks[str(root_id)] = deck_json(root_id, ROOT,
    "🤖 <b>BYTE</b> führt dich durch den Code deiner App InvestMind – von main.js bis styles.css – mit App-Vorschau, Vorher/Nachher, Werkstatt-Aufträgen und deinem Gründungsplan.")
did_of = {}
for i, key in enumerate(ORDER):
    did = base_did + 1 + i
    did_of[key] = did
    decks[str(did)] = deck_json(did, ROOT + "::" + DECKS[key])

flds = [{"name": f, "ord": i, "sticky": False, "rtl": False, "font": "Arial", "size": 18, "description": "",
         "plainText": False, "collapsed": False, "excludeFromSearch": False} for i, f in enumerate(FIELDS)]
model = {"id": MID, "name": "BYTE-Code-Coach v1", "type": 0, "mod": now, "usn": -1, "sortf": 0, "did": root_id,
         "tmpls": [{"name": "BYTE-Training", "ord": 0, "qfmt": QFMT, "afmt": AFMT, "bqfmt": "", "bafmt": "", "did": None, "bfont": "", "bsize": 0}],
         "flds": flds, "css": CSS,
         "latexPre": "\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage[utf8]{inputenc}\n\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n",
         "latexPost": "\\end{document}", "latexsvg": False, "req": [[0, "any", [FIELDS.index("Titel")]]], "tags": [], "vers": []}

# Sortierung + Reihenfolge
CARDS.sort(key=lambda c: ORDER.index(c["b"]))  # stabil: innerhalb der Bereiche Reihenfolge der Dateien
counter = {}
rows_notes, rows_cards = [], []
for idx, c in enumerate(CARDS):
    counter[c["b"]] = counter.get(c["b"], 0) + 1
    sort = f"{ORDER.index(c['b']):02d}-{counter[c['b']]:02d}-L{c['lv']}"
    vals = {"Sortierung": sort, "Bereich": c["b"], "Thema": c["t"], "Level": str(c["lv"]), "Layout": c["lay"],
            "Pose": c.get("pose", "happy"), "Art": c["art"], "Titel": c["ti"], "ByteSpricht": c["sp"],
            "Aufgabe": c["auf"], "Code": c.get("code", ""), "Vorher": c.get("vor", ""), "Nachher": c.get("nach", ""),
            "Schritte": c.get("steps", ""), "Loesung": c["lsg"], "Merkbild": c["mb"], "MeinPlan": "", "Notizen": c.get("notes", "")}
    for f in vals:
        if "\x1f" in vals[f]:
            raise SystemExit("Trennzeichen im Feld " + f)
    flds_str = "\x1f".join(vals[f] for f in FIELDS)
    nid = ms + idx
    guid = hashlib.sha1(("byte-investmind-" + sort + c["ti"]).encode()).hexdigest()[:10]
    csum = int(hashlib.sha1(sort.encode()).hexdigest()[:8], 16)
    tags = f" BYTE InvestMind {c['b']} Lv{c['lv']} {c['art'].replace(' ', '').replace('/', '')} "
    rows_notes.append((nid, guid, MID, now, -1, tags, flds_str, sort, csum, 0, ""))
    rows_cards.append((nid, nid, did_of[c["b"]], 0, now, -1, 0, 0, idx + 1, 0, 0, 0, 0, 0, 0, 0, 0, ""))

# Sammlung aus der Vorlage (leeres Schema der Beispieldatei) aufbauen
out_dir = os.path.join(os.path.dirname(__file__), "out")
shutil.rmtree(out_dir, ignore_errors=True); os.makedirs(out_dir)
col_path = os.path.join(out_dir, "collection.anki2")
shutil.copy(os.path.join(os.path.dirname(__file__), "vorlage.anki2"), col_path)
db = sqlite3.connect(col_path)
db.execute("DELETE FROM notes"); db.execute("DELETE FROM cards"); db.execute("DELETE FROM revlog"); db.execute("DELETE FROM graves")
for t in ("sqlite_stat1", "sqlite_stat4"):
    try: db.execute(f"DELETE FROM {t}")
    except sqlite3.Error: pass
conf, dconf = db.execute("SELECT conf, dconf FROM col").fetchone()
conf_j = json.loads(conf); conf_j["curModel"] = MID; conf_j["curDeck"] = root_id; conf_j["activeDecks"] = [root_id]
db.execute("UPDATE col SET crt=?, mod=?, scm=?, models=?, decks=?, conf=?, tags=?",
           (now, ms, ms, json.dumps({str(MID): model}, ensure_ascii=False), json.dumps(decks, ensure_ascii=False),
            json.dumps(conf_j), "{}"))
db.executemany("INSERT INTO notes VALUES (?,?,?,?,?,?,?,?,?,?,?)", rows_notes)
db.executemany("INSERT INTO cards VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)", rows_cards)
db.commit(); db.execute("VACUUM"); db.close()

media_files = ["_byte.png", "_byte_wink.png", "_byte_think.png", "_byte_wow.png", "_byte_love.png"]
apkg = os.path.join(os.path.dirname(os.path.abspath(__file__)), "BYTE-InvestMind-Code-Coach.apkg")
with zipfile.ZipFile(apkg, "w", zipfile.ZIP_DEFLATED) as z:
    z.write(col_path, "collection.anki2")
    z.writestr("media", json.dumps({str(i): n for i, n in enumerate(media_files)}))
    for i, n in enumerate(media_files):
        z.write(os.path.join(os.path.dirname(__file__), n), str(i))
from collections import Counter
print("Karten:", len(CARDS))
print(Counter(c["b"] for c in CARDS))
print(Counter(c["lay"] for c in CARDS))
print(Counter(c["art"] for c in CARDS))
print(apkg, os.path.getsize(apkg))
