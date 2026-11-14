# Bausteine für die Mini-Vorschau der InvestMind-App und Code-Hervorhebung
import html, re

SIDE = ["Übersicht", "Mein Depot", "Ziele", "Simulator", "Lernen", "Krypto-Labor", "Immobilien", "Strategie", "Assistent", "Einstellungen"]


def mk(content, sel=0, style="", side=None, new_side=None, logo="◆ InvestMind"):
    side = side or SIDE
    items = "".join(
        f'<i class="{"on" if i == sel else ""}{" mk-new" if new_side == i else ""}">{n}</i>' for i, n in enumerate(side))
    st = f' style="{style}"' if style else ""
    return f'<div class="mk"{st}><div class="mk-sb"><b class="mk-logo">{logo}</b>{items}</div><div class="mk-ct">{content}</div></div>'


def h(title, sub="", badge=None, badge_color="#b8adff"):
    b = f'<span class="mk-badge" style="color:{badge_color}">{badge}</span>' if badge else ""
    s = f'<div class="mk-sub">{sub}</div>' if sub else ""
    return f'<p class="mk-h">{title}{b}</p>{s}'


def tiles(items, cols=4, cls=""):
    out = []
    for it in items:
        lab, val = it[0], it[1]
        sub = it[2] if len(it) > 2 else ""
        extra = it[3] if len(it) > 3 else ""
        out.append(f'<div class="{extra}"><small>{lab}</small><b>{val}</b>{f"<small>{sub}</small>" if sub else ""}</div>')
    return f'<div class="mk-tl {cls}" style="--mkcols:{cols}">{"".join(out)}</div>'


def cd(title, inner, cls=""):
    return f'<div class="mk-cd {cls}"><b>{title}</b>{inner}</div>'


def rows(items):
    return "".join(f'<div class="mk-row {r[2] if len(r) > 2 else ""}"><span>{r[0]}</span><span>{r[1]}</span></div>' for r in items)


def bar(p):
    return f'<div class="mk-bar"><i style="width:{p}%"></i></div>'


def chart(color="var(--mka)", pts=None, band=False, w=200, hgt=56):
    pts = pts or [30, 34, 31, 38, 36, 44, 41, 47, 45, 52, 50, 56]
    n = len(pts); lo, hi = min(pts), max(pts)
    xy = [(i * w / (n - 1), hgt - 4 - (v - lo) / ((hi - lo) or 1) * (hgt - 10)) for i, v in enumerate(pts)]
    line = " ".join(f"{x:.1f},{y:.1f}" for x, y in xy)
    area = f'<polygon points="0,{hgt} {line} {w},{hgt}" fill="{color}" fill-opacity=".18"/>'
    bandp = ""
    if band:
        up = " ".join(f"{x:.1f},{max(2, y - 5 - i):.1f}" for i, (x, y) in enumerate(xy))
        dn = " ".join(f"{x:.1f},{min(hgt - 1, y + 5 + i):.1f}" for i, (x, y) in reversed(list(enumerate(xy))))
        bandp = f'<polygon points="{up} {dn}" fill="#8c5ef5" fill-opacity=".3"/>'
    return f'<svg viewBox="0 0 {w} {hgt}">{bandp}{area}<polyline points="{line}" fill="none" stroke="{color}" stroke-width="2"/></svg>'


def btns(*b):
    return "<div>" + " ".join(b) + "</div>"


def bt(t, cls=""):
    return f'<span class="mk-bt {cls}">{t}</span>'


def bt2(t, cls=""):
    return f'<span class="mk-bt2 {cls}">{t}</span>'


def dash(style="", tiles_extra=None, title="Hallo Melis!", news=None, chart_color="var(--mka)", side_new=None, side=None, sel=0):
    t = [("Gesamtvermögen", "48.366 €", "▲ 0,05 %"), ("Cashflow", "92 €", "pro Monat"), ("Rendite", "+2,6 %", "12 Monate"), ("Risiko", "4,4 / 7", "passt")]
    if tiles_extra:
        t = t + tiles_extra
    body = h(title, "Dein Vermögen. Deine Ziele. Deine Möglichkeiten.") + tiles(t, cols=min(len(t), 5)) + \
        cd("Deine Performance", chart(chart_color)) + \
        (news or cd("Top News", rows([("EZB signalisiert Zinssenkung", "vor 2 Std."), ("Bitcoin auf Jahreshoch", "vor 4 Std.")])))
    return mk(body, sel=sel, style=style, new_side=side_new, side=side)


def phone(content, tab=0, title="Übersicht"):
    tabs = ["Übersicht", "Depot", "Simul.", "Lernen", "Mehr"]
    t = "".join(f'<span class="{"on" if i == tab else ""}">{n}</span>' for i, n in enumerate(tabs))
    return f'<div class="mkp"><div class="mkp-top">{title}</div><div class="mkp-ct">{content}</div><div class="mkp-tab">{t}</div></div>'


def window(inner, label, width=None, title="InvestMind"):
    st = f' style="width:{width}"' if width else ""
    return f'<div class="mkw"{st}><div class="mkw-bar"><i></i><i></i><i></i>{title}<span>{label}</span></div>{inner}</div>'


def term(*lines):
    return '<div class="mkt">' + "\n".join(lines) + "</div>"


# --------------------------------------------------------------------------------------------
# Code-Hervorhebung (einfach, für JS / CSS / HTML)
# --------------------------------------------------------------------------------------------
KW = r"\b(const|let|var|function|return|if|else|for|of|in|new|class|async|await|try|catch|throw|true|false|null|require|this|extends|import|from|export|while)\b"
TOKEN = re.compile(
    r"(?P<c>//[^\n]*|/\*.*?\*/|<!--.*?-->)"
    r"|(?P<s>\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)"
    r"|(?P<t></?[a-zA-Z][\w-]*|/?>)"
    r"|(?P<k>" + KW + r")"
    r"|(?P<n>#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|%|s|ms)?\b)"
    r"|(?P<f>\b[A-Za-z_$][\w$]*(?=\())", re.S)


def _hl(line):
    out, pos = [], 0
    for m in TOKEN.finditer(line):
        out.append(html.escape(line[pos:m.start()], quote=False))
        out.append(f'<span class="{m.lastgroup}">{html.escape(m.group(0), quote=False)}</span>')
        pos = m.end()
    out.append(html.escape(line[pos:], quote=False))
    return "".join(out)


def code(src):
    """Gibt HTML zurück: hervorgehoben, Einrückung als &nbsp;, Zeilen mit <br>.
    Zeilen, die mit '!! ' beginnen, werden gelb markiert (das ist die geänderte Stelle)."""
    fixed = []
    for ln in src.strip("\n").split("\n"):
        mark = ln.startswith("!! ")
        if mark:
            ln = ln[3:]
        stripped = ln.lstrip(" ")
        body = "&nbsp;" * (len(ln) - len(stripped)) + _hl(stripped)
        fixed.append(f"<mark>{body}</mark>" if mark else body)
    return "<br>".join(fixed)


def steps(*items):
    return "<ol>" + "".join(f"<li>{i}</li>" for i in items) + "</ol>"
