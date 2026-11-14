# Vorlage (Notiztyp) für das BYTE-Deck: CSS, Vorderseite, Rückseite, gemeinsames JavaScript

CSS = r"""
/* ================= BYTE · InvestMind Code-Coach ================= */
.card{margin:0;padding:0;background:#14162b;color:#ecedf7;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:17px;line-height:1.5;text-align:left}
.card.nightMode,.nightMode .card{background:#14162b}
*{box-sizing:border-box}
.bw{--a:#4d7dff;--a2:#9fb8ff;--ar:77,125,255;--pn:#1c1f3a;--pn2:#252a4d;--bd:#343a66;--tx:#ecedf7;--mu:#9aa0c4;
  position:relative;max-width:700px;margin:0 auto;padding:12px 12px 48px;min-height:100vh;overflow:hidden}
.bw>*{position:relative;z-index:1}
.bw>.deco{position:absolute;inset:0;z-index:0;pointer-events:none}
/* Farbe je Bereich */
.acc-Start{--a:#4d7dff;--a2:#a9c0ff;--ar:77,125,255}
.acc-Bauplan{--a:#22c7dd;--a2:#9eefff;--ar:34,199,221}
.acc-Main{--a:#ffb86b;--a2:#ffd9b0;--ar:255,184,107}
.acc-Preload{--a:#5fd6bd;--a2:#b4f1e3;--ar:95,214,189}
.acc-HTML{--a:#7fa6ff;--a2:#c4d5ff;--ar:127,166,255}
.acc-Engines{--a:#f08fb7;--a2:#ffc9df;--ar:240,143,183}
.acc-App{--a:#a98bff;--a2:#d8cbff;--ar:169,139,255}
.acc-Style{--a:#ffd25e;--a2:#ffe9a8;--ar:255,210,94}
.acc-Werkstatt{--a:#3ddc84;--a2:#a8f5c8;--ar:61,220,132}
.acc-Plan{--a:#c06bff;--a2:#e3c2ff;--ar:192,107,255}
.acc-API{--a:#35d0ff;--a2:#aeeaff;--ar:53,208,255}
.acc-Wissen{--a:#5fd36f;--a2:#bff0c6;--ar:95,211,111}
.acc-Fehler{--a:#ff6b6b;--a2:#ffbcbc;--ar:255,107,107}
.acc-Markt{--a:#ff9a3d;--a2:#ffd2a6;--ar:255,154,61}

/* Kopf */
.hdr{display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap}
.win,.chatTop,.onair{display:none}
.chips{display:flex;gap:6px;flex-wrap:wrap}
.chip{font-size:11.5px;font-weight:700;padding:3px 10px;border-radius:999px;background:var(--pn2);color:var(--mu);border:1px solid var(--bd)}
.chip.hi{background:var(--a);color:#111;border-color:var(--a)}
.chip.art{color:var(--a2);border-color:rgba(var(--ar),.5)}
.lv{margin-left:auto;font-size:11.5px;color:var(--mu);white-space:nowrap}
.lv b{color:var(--a2)}
.lv i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#343a66;margin-left:3px;vertical-align:middle}
.lv i.on{background:var(--a);box-shadow:0 0 6px var(--a)}
.ttl{font-size:22px;line-height:1.25;margin:6px 0 12px;color:#fff;font-weight:800}

/* BYTE + Sprechblase */
.stagebox{display:flex;gap:12px;align-items:flex-start;margin-bottom:8px}
.avatar{width:92px;flex:none;position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent}
.avatar img{width:100%;display:block;animation:float 3.2s ease-in-out infinite;filter:drop-shadow(0 6px 12px rgba(40,90,255,.45))}
.talking .avatar img{animation:bob .35s ease-in-out infinite}
@keyframes float{50%{transform:translateY(-5px)}}
@keyframes bob{50%{transform:translateY(-3px) rotate(-2deg)}}
.eq,.tape,.spot{display:none}
.speech{flex:1;position:relative;background:var(--pn2);border:1px solid var(--bd);border-radius:16px;padding:10px 13px;font-size:15.5px;min-width:0}
.speech .who{font-size:10.5px;font-weight:800;letter-spacing:1.2px;color:var(--a2);margin-bottom:3px}
.part{transition:background .2s,color .2s;border-radius:5px}
.part.on{background:rgba(var(--ar),.30);color:#fff;box-shadow:0 0 0 2px rgba(var(--ar),.30)}
.ctrl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0 6px}
.no-synth .ctrl{display:none}

/* Knöpfe & Boxen */
.btn{background:var(--pn2);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:8px 13px;font-size:14px;font-weight:700;font-family:inherit;cursor:pointer}
.btn:active{transform:scale(.97)}
.btn.say{border-color:var(--a);color:var(--a2)}
.btn.ok{background:var(--a);color:#111;border-color:var(--a)}
.box{border-radius:14px;padding:11px 13px;margin:10px 0;background:var(--pn);border:1px solid var(--bd)}
.box .h{font-size:11px;font-weight:800;letter-spacing:1.1px;text-transform:uppercase;margin-bottom:6px;color:var(--a2);display:flex;justify-content:space-between;gap:8px}
.task{border-left:4px solid #ffd166}.task .h{color:#ffd166}
.small{font-size:12.5px;color:var(--mu);margin:6px 0 0}
.wc{color:var(--mu);font-weight:600;text-transform:none;letter-spacing:0}
textarea{width:100%;min-height:110px;background:#0f1124;color:#fff;border:1.5px solid var(--bd);border-radius:12px;padding:11px;font-size:16px;font-family:inherit;line-height:1.45;resize:vertical;outline:none;-webkit-appearance:none}
textarea:focus{border-color:var(--a)}

/* Code */
.cb{font-family:"SF Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace;font-size:13px;line-height:1.55;background:#0b0d1d;border:1px solid #2a2f55;border-radius:10px;padding:10px 12px;color:#dfe3ff;white-space:pre-wrap;word-break:break-word;overflow-x:auto}
.cb .k{color:#c792ea}.cb .s{color:#9ee6a0}.cb .c{color:#6b7299;font-style:italic}.cb .n{color:#ffb86b}.cb .f{color:#82aaff}.cb .t{color:#ff8fb1}
.cb mark{background:rgba(255,209,102,.25);color:#ffe7a3;border-radius:3px;padding:0 2px;outline:1px dashed #ffd166}
.code .h button{font-size:11px;padding:3px 8px;border-radius:8px}

/* Schritte zum Abhaken */
.steps ol{margin:0;padding:0;list-style:none;counter-reset:st}
.steps li{position:relative;padding:8px 10px 8px 40px;margin:5px 0;border-radius:10px;background:var(--pn2);cursor:pointer;counter-increment:st;font-size:15px}
.steps li:before{content:counter(st);position:absolute;left:9px;top:8px;width:22px;height:22px;border-radius:50%;border:2px solid var(--a);color:var(--a2);font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center}
.steps li.done{opacity:.6;text-decoration:line-through;text-decoration-color:rgba(255,255,255,.4)}
.steps li.done:before{content:"✓";background:var(--a);color:#111}
.steps code,.sol code,.wz code,.task code{font-family:"SF Mono",Menlo,Consolas,monospace;font-size:.86em;background:#0b0d1d;border:1px solid #2a2f55;border-radius:5px;padding:1px 5px;color:#c4d0ff}

/* Rückseite */
.tabs{display:flex;background:var(--pn);border:1px solid var(--bd);border-radius:12px;padding:3px;gap:3px;position:sticky;top:0;z-index:5;margin-top:8px;flex-wrap:wrap}
.tabs button{flex:1;border:none;background:none;color:var(--mu);font-weight:700;font-size:12.5px;padding:8px 4px;border-radius:9px;font-family:inherit;cursor:pointer;min-width:80px}
.tabs button.on{background:var(--a);color:#111}
.pane{display:none}
.you{border-left:4px solid var(--a)}
.ansTxt{white-space:pre-wrap;font-size:15.5px}
.ansTxt.empty{color:var(--mu);font-style:italic}
.sol{border-left:4px solid #3ddc84;font-size:15.5px}.sol .h{color:#8dffb0}
.wz{border-left:4px solid #e05cff;font-size:15.5px;background:linear-gradient(135deg,rgba(var(--ar),.18),rgba(224,92,255,.10)),var(--pn)}.wz .h{color:#f0a6ff}
.plan{background:linear-gradient(135deg,rgba(var(--ar),.30),#2a2050),var(--pn);border:none}
.plan .h{color:#fff}
.tr{border-left:3px solid var(--a);padding:5px 9px;margin:6px 0;background:var(--pn2);border-radius:0 8px 8px 0;font-size:14px;white-space:pre-wrap}
.tr span{display:block;font-size:11px;color:var(--mu)}
.vn{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.vn .box{margin:0}
.vn .nach{border-color:rgba(var(--ar),.7);box-shadow:0 0 0 1px rgba(var(--ar),.35)}
.vn .nach .h{color:#fff}
.chk .checks{display:flex;flex-wrap:wrap;gap:6px}
.chk .checks span{background:var(--pn2);border:1px solid var(--bd);padding:4px 9px;border-radius:999px;font-size:13px}
.gear{background:var(--pn2);border:1px solid var(--bd);border-radius:10px;width:34px;height:34px;font-size:16px;padding:0;flex:none;cursor:pointer}
.row2{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}.row2 .btn:first-child{flex:1}
.reading{box-shadow:0 0 0 2px rgba(var(--ar),.6)!important}
.voice{margin-top:10px;border-top:1px dashed var(--bd);padding-top:10px}
.box.voice{border-top:1px solid var(--bd);margin-top:10px}
.recbar{display:flex;gap:12px;align-items:center}
.micBtn{width:58px;height:58px;flex:none;border-radius:50%;border:none;font-size:24px;background:radial-gradient(circle at 35% 30%,var(--a2),var(--a));box-shadow:0 4px 14px rgba(var(--ar),.5);display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.micBtn .sq{width:18px;height:18px;border-radius:4px;background:#fff;display:block}
.live .micBtn{background:radial-gradient(circle at 35% 30%,#ff7a9c,#ff2e63);animation:ring 1.2s infinite}
@keyframes ring{0%{box-shadow:0 0 0 0 rgba(255,46,99,.6)}100%{box-shadow:0 0 0 16px rgba(255,46,99,0)}}
.recmid{flex:1;min-width:0}
.recTime{font-variant-numeric:tabular-nums;font-weight:800;font-size:19px}
.recWave{display:flex;gap:3px;height:14px;align-items:center;opacity:.35;margin:2px 0}
.recWave i{display:block;width:4px;height:4px;border-radius:2px;background:var(--a2)}
.live .recWave{opacity:1}.live .recWave i{animation:wv .9s ease-in-out infinite}
.recWave i:nth-child(2n){animation-delay:.15s}.recWave i:nth-child(3n){animation-delay:.3s}
.recStat{font-size:12.5px;color:var(--mu)}.live .recStat{color:#ff8aa8}
.recFb{display:none;margin-top:8px;background:var(--pn2);border:1px solid var(--bd);border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.7}
.fileBtn{display:inline-block;margin:4px 0;position:relative;overflow:hidden}
.fileBtn input{position:absolute;inset:0;opacity:0;cursor:pointer}
.recPlay{display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap}
.recPlay:empty{display:none}
.recPlay audio{flex:1;min-width:200px;height:40px}
#byteOv{display:none;position:fixed;inset:0;z-index:99;background:rgba(8,10,25,.82);overflow:auto}
#byteOv .sheet{max-width:440px;margin:40px auto;background:#1c1f3a;border:1px solid #343a66;border-radius:18px;padding:16px;color:#ecedf7;font-size:15px}
.sh-h{display:flex;gap:10px;align-items:center;margin-bottom:8px}
.sh-h img{width:56px}.sh-h span{color:#9aa0c4;font-size:13px}
.sh-h .x{margin-left:auto;background:none;border:none;color:#fff;font-size:20px;cursor:pointer}
#byteOv label{display:block;margin:12px 0 4px;font-weight:700}
#byteOv label small{color:#9aa0c4;font-weight:500}
#byteOv select{width:100%;padding:10px;border-radius:10px;background:#0f1124;color:#fff;border:1px solid #343a66;font-size:15px}
#byteOv input[type=range]{width:100%;accent-color:#4d7dff}
.sh-b{display:flex;gap:8px;margin-top:14px}.sh-b .btn{flex:1}
.toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:#252a4d;color:#fff;border:1px solid #4a5290;padding:10px 16px;border-radius:12px;font-size:14px;z-index:120;transition:opacity .5s;max-width:90%;text-align:center}
.toast.go{opacity:0}
.box table{border-collapse:collapse;width:100%;font-size:14px;margin:6px 0}
.box td,.box th{border:1px solid var(--bd);padding:5px 7px;text-align:left;vertical-align:top}
.box th{background:var(--pn2);color:var(--a2)}
.sol ul,.sol ol,.wz ul,.task ul,.task ol{margin:4px 0;padding-left:20px}
.steps ol{padding:0!important}

/* ================= App-Vorschau (Mini-InvestMind) ================= */
.mk{--mka:#4d7dff;--mkb:#8c5ef5;--mkr:8px;--mkbg:#090e24;--mkc:#161d42;display:grid;grid-template-columns:78px 1fr;border-radius:12px;overflow:hidden;border:1px solid #2a3266;background:var(--mkbg);font-size:10px;line-height:1.35;color:#fff;font-family:-apple-system,"Segoe UI",sans-serif;min-height:150px}
.mk-sb{background:#070b1d;padding:7px 5px;display:flex;flex-direction:column;gap:3px;border-right:1px solid rgba(255,255,255,.06)}
.mk-logo{font-size:9px;font-weight:800;margin:0 2px 4px;white-space:nowrap}
.mk-sb i{display:block;font-style:normal;font-size:8.5px;padding:3px 5px;border-radius:5px;color:#c9cfee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mk-sb i.on{background:var(--mka);color:#fff}
.mk-ct{padding:8px;display:flex;flex-direction:column;gap:6px;min-width:0}
.mk-h{font-size:14px;font-weight:800;margin:0}
.mk-sub{font-size:9px;color:#a8b3d4;margin-top:-4px}
.mk-tl{display:grid;grid-template-columns:repeat(var(--mkcols,4),1fr);gap:4px}
.mk-tl>div{background:var(--mkc);border-radius:var(--mkr);padding:4px 5px;border:1px solid rgba(255,255,255,.08);min-width:0}
.mk-tl small{display:block;font-size:7.5px;color:#a8b3d4}
.mk-tl b{display:block;font-size:11px}
.mk-cd{background:var(--mkc);border-radius:var(--mkr);padding:6px;border:1px solid rgba(255,255,255,.08)}
.mk-cd>b{display:block;font-size:9.5px;margin-bottom:3px}
.mk-row{display:flex;justify-content:space-between;gap:6px;border-bottom:1px solid rgba(255,255,255,.07);padding:2px 0;font-size:8.5px}
.mk-row:last-child{border-bottom:0}
.mk-pos{color:#5cdba8}.mk-neg{color:#ff7380}.mk-mut{color:#8a93b8}
.mk-bt{display:inline-block;background:linear-gradient(90deg,var(--mka),var(--mkb));border-radius:6px;padding:3px 9px;font-weight:700;font-size:9px;color:#fff}
.mk-bt2{display:inline-block;background:#1f2654;border:1px solid rgba(255,255,255,.1);border-radius:6px;padding:3px 9px;font-weight:700;font-size:9px}
.mk-bar{height:5px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden}
.mk-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--mka),var(--mkb))}
.mk-badge{display:inline-block;font-size:7px;font-weight:800;letter-spacing:.5px;padding:1px 6px;border-radius:99px;border:1px solid;margin-left:4px;vertical-align:middle}
.mk svg{display:block;width:100%;height:auto}
.mk-new{outline:2px dashed #ffd166;outline-offset:2px;position:relative}
.mk-new:after{content:"NEU";position:absolute;top:-7px;right:-4px;background:#ffd166;color:#111;font-size:7px;font-weight:900;padding:0 4px;border-radius:3px}
.mk-gone{opacity:.25;text-decoration:line-through}
.mk-toast{align-self:center;background:#1f2654;border:1px solid #5cdba8;border-radius:99px;padding:3px 10px;font-size:8.5px;font-weight:700}
.mk-sheet{background:#161d42;border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:8px;font-size:9px}
/* Handy */
.mkp{width:150px;margin:0 auto;border-radius:18px;border:3px solid #2a3266;background:#090e24;overflow:hidden;font-size:9px;font-family:-apple-system,"Segoe UI",sans-serif;color:#fff}
.mkp-top{text-align:center;font-weight:800;font-size:9px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.08)}
.mkp-ct{padding:6px;display:flex;flex-direction:column;gap:5px;min-height:150px}
.mkp-tab{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid rgba(255,255,255,.08);font-size:7px;text-align:center;padding:5px 0;color:#7a85a8}
.mkp-tab .on{color:#73bfff}
/* Fenster */
.mkw{border-radius:10px;overflow:hidden;border:1px solid #3a4170;background:#090e24;margin:0 auto}
.mkw-bar{display:flex;align-items:center;gap:5px;background:#1d2246;padding:5px 8px;font-size:9px;color:#c9cfee}
.mkw-bar i{width:8px;height:8px;border-radius:50%;background:#ff5f57}
.mkw-bar i:nth-child(2){background:#febc2e}.mkw-bar i:nth-child(3){background:#28c840}
.mkw-bar span{margin-left:auto;font-family:"SF Mono",Menlo,monospace;color:#8a93b8}
.mkw-blank{background:#fff;min-height:110px;display:flex;align-items:center;justify-content:center;color:#999;font-size:10px}
/* Terminal */
.mkt{background:#05070f;border:1px solid #2a2f55;border-radius:10px;padding:8px 10px;font-family:"SF Mono",Menlo,Consolas,monospace;font-size:10.5px;line-height:1.55;color:#cfd6ff;white-space:pre-wrap;word-break:break-word}
.mkt .g{color:#5cdba8}.mkt .r{color:#ff7380}.mkt .y{color:#ffd166}.mkt .m{color:#6b7299}.mkt .b{color:#82aaff}
/* Plan / Diagramme */
.flow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12.5px}
.flow span{background:var(--pn2);border:1px solid var(--bd);border-radius:9px;padding:5px 9px}
.flow em{font-style:normal;color:var(--mu)}
.rooms{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:12px}
.rooms div{background:#141a3d;border:1px solid #2f3770;border-top:3px solid;border-radius:10px;padding:6px 8px}
.rooms b{display:block;font-size:13px}
.rooms small{color:#9aa0c4}

/* ================= LAYOUTS ================= */
/* 1 CLASSIC */
.lay-classic .speech:before{content:"";position:absolute;left:-9px;top:18px;border:9px solid transparent;border-left:0;border-right-color:var(--bd)}
.lay-classic .speech{border-top-left-radius:6px}
.lay-classic .ttl{border-left:5px solid var(--a);padding-left:10px}
/* 2 MIRROR */
.lay-mirror .deco{background:linear-gradient(135deg,transparent 62%,rgba(var(--ar),.14) 62%,rgba(var(--ar),.14) 70%,transparent 70%)}
.lay-mirror .stagebox{flex-direction:row-reverse}
.lay-mirror .speech{border-top-right-radius:6px;background:linear-gradient(rgba(var(--ar),.16),rgba(var(--ar),.16)),#252a4d;border-color:rgba(var(--ar),.5)}
.lay-mirror .ttl{text-align:right}
.lay-mirror .hdr{flex-direction:row-reverse}.lay-mirror .lv{margin-left:0;margin-right:auto}
.lay-mirror .avatar{transform:scaleX(-1)}
/* 3 HERO */
.lay-hero .deco{background:radial-gradient(circle at 50% 210px,rgba(var(--ar),.30),transparent 240px)}
.lay-hero .ttl{text-align:center;font-size:24px}
.lay-hero .stagebox{flex-direction:column;align-items:center}
.lay-hero .avatar{width:150px}
.lay-hero .speech{text-align:center;border-radius:20px;margin-top:6px}
.lay-hero .speech:before{content:"";position:absolute;top:-10px;left:50%;margin-left:-10px;border:10px solid transparent;border-top:0;border-bottom-color:var(--bd)}
.lay-hero .ctrl{justify-content:center}
/* 4 CHAT */
.lay-chat{background:#171a33}
.lay-chat .hdr{background:#20244a;margin:-12px -12px 8px;padding:10px 12px;border-bottom:1px solid #30366a}
.lay-chat .chatTop{display:flex;gap:8px;align-items:center}
.lay-chat .chatTop img{width:38px;height:38px;border-radius:50%;background:#2a3060;padding:3px;object-fit:contain}
.lay-chat .chatTop b{display:block;font-size:15px}
.lay-chat .chatTop span{font-size:11px;color:#3ddc84}
.lay-chat .chips{display:none}
.lay-chat .ttl{text-align:center;font-size:13px;font-weight:700;background:#252a4d;color:var(--a2);display:table;margin:8px auto 12px;padding:4px 12px;border-radius:999px}
.lay-chat .avatar{display:none}
.lay-chat .speech{background:none;border:none;padding:0}
.lay-chat .speech .who{display:none}
.msg{background:#252a4d;border-radius:4px 18px 18px 18px;padding:9px 13px;margin:0 40px 6px 0;width:fit-content;max-width:88%;animation:pop .25s ease-out;font-size:15.5px}
.msg.on{background:linear-gradient(rgba(var(--ar),.38),rgba(var(--ar),.38)),#252a4d;color:#fff}
.msg.typing{display:flex;gap:4px;padding:12px 14px}
.msg.typing i{width:7px;height:7px;border-radius:50%;background:#8a8fb5;animation:dot 1s infinite}
.msg.typing i:nth-child(2){animation-delay:.15s}.msg.typing i:nth-child(3){animation-delay:.3s}
@keyframes dot{50%{transform:translateY(-4px);opacity:.5}}
@keyframes pop{from{transform:scale(.85);opacity:0}}
.lay-chat .rec{background:linear-gradient(rgba(var(--ar),.14),rgba(var(--ar),.14)),#20244a;border-radius:20px 4px 20px 20px;margin-left:24px}
.lay-chat .task{border-radius:14px;border-left:none;border-top:3px solid #ffd166}
.lay-chat textarea{border-radius:18px}
/* 5 TERMINAL */
.lay-terminal{font-family:"SF Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace}
.lay-terminal .hdr{background:#1d2140;margin:-12px -12px 0;padding:9px 12px;border-bottom:1px solid #30366a}
.lay-terminal .win{display:flex;gap:6px}
.lay-terminal .win i{width:11px;height:11px;border-radius:50%;background:#ff5f57}
.lay-terminal .win i:nth-child(2){background:#febc2e}.lay-terminal .win i:nth-child(3){background:#28c840}
.lay-terminal .chip{font-family:inherit;border-radius:4px}
.lay-terminal .ttl{font-family:inherit;font-size:18px;color:#7CFFB2;margin-top:14px}
.lay-terminal .ttl:before{content:"$ ";color:#5f668f}
.lay-terminal .stagebox{background:#0b0d1d;border:1px solid #2a2f55;border-radius:10px;padding:12px;min-height:110px}
.lay-terminal .avatar{position:absolute;right:-6px;top:-34px;width:66px;z-index:2}
.lay-terminal .speech{background:none;border:none;padding:0;font-size:14.5px;color:#cfe9d6}
.lay-terminal .speech .who{color:#5f668f}
.lay-terminal .speech .who:after{content:" --mode=coach"}
.tl{margin:2px 0;padding-right:44px}
.tl .pr{color:var(--a2)}
.tl.on{color:#fff;background:#14243a}
.cur{animation:pulse 1s infinite;color:#7CFFB2}
@keyframes pulse{50%{opacity:.4}}
.lay-terminal .box{border-radius:8px;background:#161a33}
.lay-terminal textarea{font-family:inherit;background:#0b0d1d;color:#7CFFB2;caret-color:#7CFFB2;font-size:15px}
.lay-terminal .btn{font-family:inherit;border-radius:6px}
/* 6 COMIC */
.lay-comic{background:radial-gradient(rgba(255,255,255,.07) 1.2px,transparent 1.6px) 0 0/9px 9px,#14162b}
.lay-comic .ttl{display:inline-block;background:#ffd84d;color:#111;padding:6px 14px;transform:rotate(-2deg);font-family:"Chalkboard SE","Comic Sans MS","Marker Felt",-apple-system,sans-serif;text-transform:uppercase;letter-spacing:.5px;box-shadow:4px 4px 0 #000;border:2.5px solid #000;font-size:19px;margin:10px 0 16px}
.lay-comic .stagebox{flex-direction:row-reverse;align-items:flex-end}
.lay-comic .avatar{width:104px}
.lay-comic .speech{background:#fff;color:#111;border:3px solid #000;border-radius:24px;font-family:"Chalkboard SE","Comic Sans MS",-apple-system,sans-serif;font-size:16px;box-shadow:5px 5px 0 #000;margin-bottom:24px}
.lay-comic .speech .who{color:#3b5bff}
.lay-comic .speech:after{content:"";position:absolute;right:-20px;bottom:6px;border-style:solid;border-width:12px 0 12px 22px;border-color:transparent transparent transparent #000}
.lay-comic .part.on{background:#ffd84d;color:#000;box-shadow:none}
.lay-comic .box{border:2.5px solid #000;box-shadow:4px 4px 0 var(--a);border-radius:12px}
.lay-comic .task{border-left:2.5px solid #000;box-shadow:4px 4px 0 #ffd166}
/* 7 STAGE */
.lay-stage .deco{background:radial-gradient(ellipse 55% 42% at 50% 0%,rgba(190,210,255,.22),transparent 72%),linear-gradient(90deg,#1b2470 0,#10164a 18px,transparent 26px,transparent calc(100% - 26px),#10164a calc(100% - 18px),#1b2470 100%)}
.lay-stage .hdr,.lay-stage .meta{padding:0 20px}
.lay-stage .ttl{text-align:center;text-transform:uppercase;letter-spacing:2px;font-size:18px;color:#cfe0ff}
.lay-stage .ttl:before,.lay-stage .ttl:after{content:" ★ ";color:#ffd84d}
.lay-stage .stagebox{flex-direction:column;align-items:center;padding:0 18px}
.lay-stage .avatar{width:150px}
.lay-stage .spot{display:block;position:absolute;left:10%;right:10%;bottom:-8px;height:22px;border-radius:50%;background:radial-gradient(ellipse,rgba(190,210,255,.5),transparent 70%)}
.lay-stage .speech{background:rgba(0,0,0,.5);border:none;text-align:center;color:#cfe0ff;font-weight:600;border-radius:8px;margin-top:12px}
.lay-stage .part.on{color:#fff;background:none;box-shadow:none;text-decoration:underline;text-underline-offset:4px}
.lay-stage .ctrl{justify-content:center}
.lay-stage .box,.lay-stage .tabs,.lay-stage .pane,.lay-stage .vn{margin-left:16px;margin-right:16px}
/* 8 NOTE */
.lay-note{background:linear-gradient(90deg,transparent 30px,rgba(var(--ar),.55) 30px,rgba(var(--ar),.55) 32px,transparent 32px),repeating-linear-gradient(#1b1e38 0,#1b1e38 29px,#272b4f 29px,#272b4f 30px)}
.lay-note>*:not(.deco){margin-left:30px}
.lay-note .ttl{display:inline-block;font-family:"Noteworthy","Marker Felt","Segoe Print",-apple-system,sans-serif;font-size:23px;background:linear-gradient(transparent 72%,rgba(var(--ar),.55) 72%);padding:0 4px;margin-bottom:16px}
.lay-note .stagebox{display:block;position:relative;padding-right:96px;min-height:100px}
.lay-note .avatar{position:absolute;right:0;top:-6px;width:86px;transform:rotate(8deg);background:#e9e4d6;padding:6px;border-radius:6px;box-shadow:0 4px 10px rgba(0,0,0,.5)}
.lay-note .avatar img{animation:none;filter:none}
.lay-note .tape{display:block;position:absolute;top:-10px;left:22px;width:44px;height:16px;background:rgba(255,235,170,.55);transform:rotate(-6deg)}
.lay-note .speech{background:none;border:none;padding:0;font-family:"Noteworthy","Marker Felt","Segoe Print",-apple-system,sans-serif;font-size:17px;line-height:30px}
.lay-note .box{background:rgba(28,31,58,.95)}
/* 9 RADIO */
.lay-radio .onair{display:inline-block;position:absolute;right:12px;top:52px;background:#ff2e63;color:#fff;font-size:11px;font-weight:900;letter-spacing:1px;padding:3px 9px;border-radius:6px;animation:pulse 1.4s infinite;z-index:2}
.lay-radio .ttl:before{content:"🎧 "}
.lay-radio .stagebox{background:linear-gradient(160deg,rgba(var(--ar),.30),#1a1d38),#1a1d38;border-radius:18px;padding:14px;align-items:center;border:1px solid var(--bd)}
.lay-radio .avatar{width:104px;height:104px;border-radius:50%;background:#0f1124;padding:10px;box-shadow:0 0 0 3px var(--a),0 0 22px rgba(var(--ar),.6)}
.lay-radio .avatar img{animation:none;height:100%;width:auto;margin:0 auto}
.lay-radio .eq{display:flex;position:absolute;left:0;right:0;bottom:-20px;justify-content:center;gap:3px;height:14px;align-items:flex-end}
.lay-radio .eq i{display:block;width:4px;height:4px;background:var(--a2);border-radius:2px}
.lay-radio.talking .eq i{animation:wv .7s ease-in-out infinite}
.lay-radio .eq i:nth-child(2n){animation-delay:.2s}.lay-radio .eq i:nth-child(3n){animation-delay:.35s}
@keyframes wv{50%{height:14px}}
.lay-radio .speech{background:none;border:none;padding:0;font-size:15px;color:#d8dbf2}
.lay-radio .speech .who:after{content:" · TRANSKRIPT"}
.lay-radio .part.on{color:#fff;background:none;box-shadow:none;border-bottom:2px solid var(--a)}
/* 10 BLUEPRINT (Bauplan) */
.lay-blueprint{background:linear-gradient(rgba(120,160,255,.10) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(90deg,rgba(120,160,255,.10) 1px,transparent 1px) 0 0/22px 22px,#0c1a4a}
.lay-blueprint .ttl{font-family:"SF Mono",Menlo,Consolas,monospace;text-transform:uppercase;letter-spacing:1.5px;font-size:18px;color:#d6e4ff;border:1.5px dashed rgba(214,228,255,.6);padding:8px 10px;border-radius:6px}
.lay-blueprint .speech{background:rgba(12,26,74,.85);border:1.5px solid rgba(214,228,255,.5);border-radius:6px;color:#e6eeff}
.lay-blueprint .avatar img{filter:drop-shadow(0 0 10px rgba(120,180,255,.6))}
.lay-blueprint .box{background:rgba(10,20,60,.9);border:1.5px solid rgba(214,228,255,.35);border-radius:6px}

@media (max-width:480px){
 .ttl{font-size:20px}.lay-hero .avatar,.lay-stage .avatar{width:124px}
 .vn{grid-template-columns:1fr}
 .lay-note .stagebox{padding-right:80px}.lay-note .avatar{width:74px}
 .mk{grid-template-columns:64px 1fr}
}
"""

JS = r"""<script>/* BYTE Code-Coach – gemeinsamer Code für Vorder- und Rückseite */
var BYTE = window.BYTE = window.BYTE || {};
(function (B) {
  B.$ = function (id) { return document.getElementById(id); };
  B.st = function (kind, k, v) {
    try {
      var s = kind === 'l' ? localStorage : sessionStorage;
      if (v === undefined) return s.getItem(k);
      s.setItem(k, v);
    } catch (e) { return null; }
  };
  B.key = function () {
    var t = document.querySelector('.ttl');
    return 'byte_' + (t ? t.textContent.trim() : 'x');
  };
  B.POSES = { happy: '_byte.png', wink: '_byte_wink.png', think: '_byte_think.png', wow: '_byte_wow.png', love: '_byte_love.png' };
  B.LV = ['', 'Einsteiger', 'Tüftler', 'Baumeister', 'Architektin', 'Gründerin'];
  B.LAYS = ['classic', 'mirror', 'hero', 'chat', 'terminal', 'comic', 'note', 'radio', 'stage', 'blueprint'];

  B.head = function () {
    var w = B.$('bw'); if (!w) return;
    var l = parseInt(w.getAttribute('data-l'), 10) || 1;
    var h = '<b>Lv ' + l + '</b> ' + (B.LV[l] || '') + ' ';
    for (var i = 1; i <= 5; i++) h += '<i class="' + (i <= l ? 'on' : '') + '"></i>';
    var lv = B.$('lv'); if (lv) lv.innerHTML = h;
    var lay = w.getAttribute('data-lay');
    if (B.LAYS.indexOf(lay) < 0) {
      var t = B.key(), n = 0;
      for (var j = 0; j < t.length; j++) n = (n * 31 + t.charCodeAt(j)) % 997;
      lay = B.LAYS[n % B.LAYS.length];
      w.className += ' lay-' + lay;
      w.setAttribute('data-lay', lay);
    }
    var img = B.$('byteImg'), p = w.getAttribute('data-pose');
    if (img && B.POSES[p]) img.src = B.POSES[p];
    if (!('speechSynthesis' in window)) w.classList.add('no-synth');
  };

  B.chunks = function (txt) {
    var sents = (txt || '').replace(/\s+/g, ' ').replace(/([.!?…])\s+/g, '$1\u0001').split('\u0001');
    var out = [], cur = '';
    sents.forEach(function (s) {
      s = s.trim(); if (!s) return;
      cur = cur ? cur + ' ' + s : s;
      if (cur.length >= 40) { out.push(cur); cur = ''; }
    });
    if (cur) out.push(cur);
    return out;
  };

  B.render = function () {
    var src = B.$('byteText'), w = B.$('bw');
    if (!src || !w) return;
    B.parts = B.chunks(src.textContent);
    var lay = w.getAttribute('data-lay'), run = B.run = (B.run || 0) + 1;
    src.innerHTML = '';
    if (lay === 'chat') {
      var i = 0;
      var next = function () {
        if (run !== B.run || i >= B.parts.length) return;
        var t = document.createElement('div');
        t.className = 'msg typing'; t.innerHTML = '<i></i><i></i><i></i>';
        src.appendChild(t);
        setTimeout(function () {
          if (run !== B.run) return;
          t.className = 'msg part'; t.setAttribute('data-i', i); t.textContent = B.parts[i];
          i++; setTimeout(next, 240);
        }, 420);
      };
      next();
    } else if (lay === 'terminal') {
      B.parts.forEach(function (p, i) {
        var d = document.createElement('div');
        d.className = 'tl part'; d.setAttribute('data-i', i);
        d.innerHTML = '<span class="pr">byte&gt;</span> ';
        d.appendChild(document.createTextNode(p));
        src.appendChild(d);
      });
      var c = document.createElement('span'); c.className = 'cur'; c.textContent = '▌'; src.appendChild(c);
    } else {
      B.parts.forEach(function (p, i) {
        var s = document.createElement('span');
        s.className = 'part'; s.setAttribute('data-i', i); s.textContent = p + ' ';
        src.appendChild(s);
      });
    }
  };

  /* ---------- Stimme (Siri Stimme 1 bevorzugt) & Einstellungen ---------- */
  B.cfg = (function () {
    var d = { voice: '', rate: 1.0, pitch: 1.0 };
    try { var x = JSON.parse(B.st('l', 'byteCfg') || 'null'); if (x) for (var k in x) d[k] = x[k]; } catch (e) {}
    return d;
  })();
  B.saveCfg = function () { B.st('l', 'byteCfg', JSON.stringify(B.cfg)); };
  B.voices = function () {
    try { return speechSynthesis.getVoices() || []; } catch (e) { return []; }
  };
  B.rank = function (v) {
    var n = (v.name || '') + ' ' + (v.voiceURI || ''), de = /^de/i.test(v.lang || '');
    if (/siri/i.test(n) && /(^|\D)1(\D|$)/.test(n) && de) return 100;
    if (/siri/i.test(n) && de) return 90;
    if (/siri/i.test(n)) return 70;
    if (de && /premium/i.test(n)) return 60;
    if (de && /enhanced|erweitert/i.test(n)) return 50;
    if (de && /Anna|Helena|Petra|Katja|Markus|Martin|Google/i.test(n)) return 40;
    if (de) return 30;
    return 0;
  };
  B.voice = function () {
    var v = B.voices(), best = null, score = -1;
    for (var i = 0; i < v.length; i++) {
      if (B.cfg.voice && (v[i].voiceURI === B.cfg.voice || v[i].name === B.cfg.voice)) return v[i];
      var r = B.rank(v[i]);
      if (r > score) { score = r; best = v[i]; }
    }
    return score > 0 ? best : null;
  };
  /* Liest eine Liste von Textstücken vor; onPart(i) markiert das aktuelle Stück */
  B.sayParts = function (parts, onPart, onDone) {
    if (!('speechSynthesis' in window)) { B.toast('Vorlesen geht auf diesem Gerät nicht.'); return; }
    B.stop();
    var i = 0, run = B.talk, w = B.$('bw');
    if (w) w.classList.add('talking');
    var one = function () {
      if (run !== B.talk) return;
      if (i >= parts.length) { if (w) w.classList.remove('talking'); if (onPart) onPart(-1); if (onDone) onDone(); return; }
      var u = new SpeechSynthesisUtterance(parts[i]);
      var v = B.voice();
      u.lang = v ? v.lang : 'de-DE'; if (v) u.voice = v;
      u.rate = +B.cfg.rate || 1; u.pitch = +B.cfg.pitch || 1;
      if (onPart) onPart(i);
      u.onend = function () { i++; one(); };
      u.onerror = function () { i++; one(); };
      speechSynthesis.speak(u);
    };
    one();
  };
  B.mark = function (i) {
    var ps = document.querySelectorAll('#byteText .part');
    for (var k = 0; k < ps.length; k++) ps[k].classList.toggle('on', +ps[k].getAttribute('data-i') === i);
  };
  B.speak = function () { B.sayParts(B.parts || [], B.mark); };
  B.speakMine = function () {
    var a = B.$('ans'), txt = a ? a.value : (B.st('s', B.key()) || '');
    if (!txt.trim()) { B.toast('Noch keine Antwort zum Vorlesen.'); return; }
    var box = a ? a : B.$('myAns');
    B.sayParts(B.chunks(txt), function (i) { if (box) box.classList.toggle('reading', i >= 0); });
  };
  B.stop = function () {
    B.talk = (B.talk || 0) + 1;
    try { speechSynthesis.cancel(); } catch (e) {}
    var w = B.$('bw'); if (w) w.classList.remove('talking');
    B.mark(-1);
    var r = document.querySelectorAll('.reading');
    for (var k = 0; k < r.length; k++) r[k].classList.remove('reading');
  };
  B.settings = function () {
    var ov = B.$('byteOv'); if (!ov) return;
    var v = B.voices().slice().sort(function (a, b) { return B.rank(b) - B.rank(a); });
    var cur = B.voice(), sel = B.$('cfgVoice');
    sel.innerHTML = '';
    if (!v.length) { var o0 = document.createElement('option'); o0.textContent = 'Keine Stimmen gefunden (Standardstimme)'; sel.appendChild(o0); }
    v.forEach(function (x) {
      var o = document.createElement('option');
      o.value = x.voiceURI || x.name;
      o.textContent = (/siri/i.test(x.name) ? '⭐ ' : '') + x.name + ' · ' + x.lang;
      if (cur && (x.voiceURI === cur.voiceURI)) o.selected = true;
      sel.appendChild(o);
    });
    var hasSiri = v.some(function (x) { return /siri/i.test(x.name + ' ' + (x.voiceURI || '')); });
    B.$('cfgSiri').style.display = hasSiri ? 'none' : 'block';
    B.$('cfgRate').value = B.cfg.rate; B.$('cfgPitch').value = B.cfg.pitch;
    ov.style.display = 'block';
  };
  B.cfgRead = function () {
    var s = B.$('cfgVoice');
    if (s && s.value) B.cfg.voice = s.value;
    B.cfg.rate = parseFloat(B.$('cfgRate').value) || 1;
    B.cfg.pitch = parseFloat(B.$('cfgPitch').value) || 1;
    B.saveCfg();
  };
  B.cfgTest = function () { B.cfgRead(); B.sayParts(['Piep. Hallo! So klinge ich jetzt.']); };
  B.cfgClose = function () { B.cfgRead(); B.$('byteOv').style.display = 'none'; B.toast('🔊 Stimme gespeichert'); };
  B.cfgReset = function () { B.cfg = { voice: '', rate: 1.0, pitch: 1.0 }; B.saveCfg(); B.settings(); };
  try { speechSynthesis.onvoiceschanged = function () { var ov = B.$('byteOv'); if (ov && ov.style.display === 'block') B.settings(); }; } catch (e) {}

  /* ---------- Sprach-Aufnahme: Mikrofon in der Karte, sonst Umweg über Datei ---------- */
  B.rec = B.rec || {};
  B.canRec = function () {
    return !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  };
  B.fmtT = function (s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  B.recUI = function (live) {
    var box = B.$('recBox'); if (!box) return;
    box.classList.toggle('live', !!live);
    var btn = B.$('recBtn'); if (btn) btn.innerHTML = live ? '<span class="sq"></span>' : '🎙️';
    var st = B.$('recStat');
    if (st) st.textContent = live ? 'Aufnahme läuft … tippe ⏹ zum Beenden' : (B.audioUrl ? 'Aufnahme gespeichert. Hör sie dir an:' : 'Tippe 🎙️ und sprich deine Antwort');
    clearInterval(B.rec.timer);
    if (live) {
      var t = B.$('recTime');
      B.rec.timer = setInterval(function () {
        var sec = (Date.now() - B.rec.t0) / 1000;
        if (t) t.textContent = B.fmtT(sec);
        if (sec > 300) B.recStop();   // höchstens 5 Minuten
      }, 250);
    }
  };
  B.recToggle = function () {
    if (B.rec.mr && B.rec.mr.state === 'recording') { B.recStop(); return; }
    if (!B.canRec()) { B.recFallback('kein Mikrofon-Zugriff in dieser App'); return; }
    B.stop();
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var type = '';
      ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].forEach(function (t) {
        try { if (!type && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) type = t; } catch (e) {}
      });
      var mr = type ? new MediaRecorder(stream, { mimeType: type }) : new MediaRecorder(stream);
      B.rec = { mr: mr, chunks: [], t0: Date.now(), stream: stream };
      mr.ondataavailable = function (e) { if (e.data && e.data.size) B.rec.chunks.push(e.data); };
      mr.onstop = function () {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        var blob = new Blob(B.rec.chunks, { type: mr.mimeType || type || 'audio/mp4' });
        B.audioSave(blob);
      };
      mr.start(250);
      B.recUI(true);
    }).catch(function (err) {
      B.recFallback(err && err.name === 'NotAllowedError' ? 'Mikrofon wurde nicht erlaubt' : 'Mikrofon hier nicht verfügbar');
    });
  };
  B.recStop = function () { try { if (B.rec.mr && B.rec.mr.state !== 'inactive') B.rec.mr.stop(); } catch (e) {} B.recUI(false); };
  B.recFallback = function (why) {
    var fb = B.$('recFb'); if (fb) fb.style.display = 'block';
    var w = B.$('recWhy'); if (w) w.textContent = why || '';
    var bar = B.$('recBar'); if (bar) bar.style.display = 'none';
  };
  B.recFile = function (input) {
    var f = input.files && input.files[0]; if (!f) return;
    B.audioSave(f);
  };
  /* Speichern: im Gerät (IndexedDB), pro Karte die letzte Aufnahme */
  B.idb = function (cb) {
    try {
      var r = indexedDB.open('byteAudio', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('rec'); };
      r.onsuccess = function () { cb(r.result); };
      r.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  };
  B.audioSave = function (blob) {
    B.showAudio(blob);
    var fr = new FileReader();
    fr.onload = function () {
      B.idb(function (db) {
        if (!db) return;
        try { db.transaction('rec', 'readwrite').objectStore('rec').put({ buf: fr.result, type: blob.type || 'audio/mp4', d: Date.now() }, B.key()); } catch (e) {}
      });
    };
    fr.readAsArrayBuffer(blob);
  };
  B.audioLoad = function (cb) {
    B.idb(function (db) {
      if (!db) { cb(null); return; }
      try {
        var q = db.transaction('rec').objectStore('rec').get(B.key());
        q.onsuccess = function () { var x = q.result; cb(x ? new Blob([x.buf], { type: x.type }) : null); };
        q.onerror = function () { cb(null); };
      } catch (e) { cb(null); }
    });
  };
  B.audioDel = function () {
    B.idb(function (db) { if (db) try { db.transaction('rec', 'readwrite').objectStore('rec').delete(B.key()); } catch (e) {} });
    B.audioUrl = null;
    var pl = B.$('recPlay'); if (pl) pl.innerHTML = '';
    var t = B.$('recTime'); if (t) t.textContent = '0:00';
    B.recUI(false);
    B.toast('🗑️ Aufnahme gelöscht');
  };
  B.showAudio = function (blob) {
    var pl = B.$('recPlay'); if (!pl || !blob) return;
    try { if (B.audioUrl) URL.revokeObjectURL(B.audioUrl); } catch (e) {}
    B.audioUrl = URL.createObjectURL(blob);
    pl.innerHTML = '<audio controls preload="auto" playsinline></audio><button class="btn" onclick="BYTE.audioDel()">🗑️ Löschen</button>';
    pl.querySelector('audio').src = B.audioUrl;
    B.recUI(false);
  };

  B.steps = function () {
    var box = B.$('stepsSrc'); if (!box) return;
    var lis = box.querySelectorAll('li'), k = B.key() + '_steps', done = {};
    try { done = JSON.parse(B.st('l', k) || '{}') || {}; } catch (e) { done = {}; }
    var upd = function () {
      var n = 0;
      for (var i = 0; i < lis.length; i++) if (done[i]) n++;
      var c = B.$('stc'); if (c) c.textContent = n + ' / ' + lis.length + ' erledigt';
    };
    for (var i = 0; i < lis.length; i++) (function (li, i) {
      li.classList.toggle('done', !!done[i]);
      li.onclick = function () {
        done[i] = !done[i]; li.classList.toggle('done', !!done[i]);
        B.st('l', k, JSON.stringify(done)); upd();
      };
    })(lis[i], i);
    upd();
  };

  B.front = function () {
    B.stop(); B.head(); B.render(); B.steps();
    B.audioUrl = null; B.audioLoad(function (b) { if (b) B.showAudio(b); });
    var a = B.$('ans');
    if (a) {
      a.value = B.st('s', B.key()) || '';
      var save = function () {
        B.st('s', B.key(), a.value);
        var c = B.$('wc'), n = a.value.trim() ? a.value.trim().split(/\s+/).length : 0;
        if (c) c.textContent = n ? n + ' Wörter' : '';
      };
      a.oninput = save; save();
    }
  };

  B.back = function () {
    B.stop(); B.head(); B.render(); B.steps();
    var mine = B.st('s', B.key()) || '', m = B.$('myAns');
    if (m) {
      m.textContent = mine.trim() ? mine : 'Nichts eingetippt. Kein Problem: Lies BYTEs Lösung und erkläre sie dir laut.';
      m.classList.toggle('empty', !mine.trim());
    }
    if (mine.trim()) B.saveTresor(mine);
    B.showTresor();
    B.audioUrl = null;
    B.audioLoad(function (b) {
      var none = B.$('recNone');
      if (b) { B.showAudio(b); if (none) none.style.display = 'none'; }
    });
    var first = document.querySelector('.tabs button');
    if (first) B.tab(first.getAttribute('data-t'));
  };

  B.tab = function (t) {
    var bs = document.querySelectorAll('.tabs button');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-t') === t);
    var ps = document.querySelectorAll('.pane');
    for (var j = 0; j < ps.length; j++) ps[j].style.display = ps[j].id === 'pane-' + t ? 'block' : 'none';
  };

  B.saveTresor = function (txt) {
    var k = B.key() + '_tr', arr = [];
    try { arr = JSON.parse(B.st('l', k) || '[]') || []; } catch (e) { arr = []; }
    if (arr.length && arr[0].t === txt) return;
    arr.unshift({ d: new Date().toLocaleDateString('de-DE'), t: txt });
    B.st('l', k, JSON.stringify(arr.slice(0, 5)));
  };
  B.showTresor = function () {
    var box = B.$('tres'); if (!box) return;
    var arr = [];
    try { arr = JSON.parse(B.st('l', B.key() + '_tr') || '[]') || []; } catch (e) { arr = []; }
    box.innerHTML = arr.length ? '' : '<p class="small">Noch nichts gespeichert. Tippe vorne eine Antwort ein, dann landet sie hier.</p>';
    arr.forEach(function (x) {
      var d = document.createElement('div'); d.className = 'tr';
      var s = document.createElement('span'); s.textContent = x.d;
      d.appendChild(s); d.appendChild(document.createTextNode(x.t));
      box.appendChild(d);
    });
  };

  B.copy = function (id) {
    var el = B.$(id); if (!el) return;
    var txt = el.innerText;
    var sel = function () {
      var r = document.createRange(); r.selectNodeContents(el);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      B.toast('Markiert – jetzt Strg/Cmd + C');
    };
    try { navigator.clipboard.writeText(txt).then(function () { B.toast('📋 Kopiert'); }, sel); } catch (e) { sel(); }
  };
  B.toast = function (t) {
    var d = document.createElement('div'); d.className = 'toast'; d.textContent = t;
    document.body.appendChild(d);
    setTimeout(function () { d.classList.add('go'); }, 1600);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2300);
  };
})(BYTE);
"""

HEAD = """<div id="bw" class="bw lay-{{Layout}} acc-{{Bereich}}" data-lay="{{Layout}}" data-pose="{{Pose}}" data-l="{{Level}}">
<div class="deco"></div>
<div class="hdr">
 <div class="win"><i></i><i></i><i></i></div>
 <div class="chatTop"><img src="_byte.png" alt=""><div><b>BYTE</b><span>● online · dein Code-Coach</span></div></div>
 <div class="chips"><span class="chip hi">{{Bereich}}</span><span class="chip">{{Thema}}</span><span class="chip art">{{Art}}</span></div>
 <div class="lv" id="lv"></div>
 <button class="gear" onclick="BYTE.settings()" aria-label="Stimme einstellen">⚙️</button>
</div>
<div class="onair">● ON AIR</div>
<h1 class="ttl">{{Titel}}</h1>
<div class="stagebox">
 <div class="avatar" onclick="BYTE.speak()"><div class="spot"></div><img id="byteImg" src="_byte.png" alt="BYTE"><div class="eq"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="tape"></div></div>
 <div class="speech"><div class="who">🤖 BYTE</div><div id="byteText">%SPEECH%</div></div>
</div>
<div class="ctrl"><button class="btn say" onclick="BYTE.speak()">🔊 BYTE vorlesen</button><button class="btn" onclick="BYTE.stop()">⏹ Stopp</button><button class="btn" onclick="BYTE.settings()">⚙️ Stimme</button></div>
<div id="byteOv" onclick="if(event.target===this)BYTE.cfgClose()"><div class="sheet">
 <div class="sh-h"><img src="_byte_wink.png" alt=""><div><b>BYTEs Stimme</b><br><span>gilt für BYTE und für deine Antwort</span></div><button class="x" onclick="BYTE.cfgClose()">✕</button></div>
 <label>Stimme <small>⭐ = Siri-Stimme</small></label><select id="cfgVoice" onchange="BYTE.cfgRead()"></select>
 <p class="small" id="cfgSiri">Siri-Stimmen gibt Apple oft nicht für andere Apps frei. Beste Alternative: iPad-Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch → <b>Anna (Premium)</b> oder eine andere Premium-Stimme laden, dann hier auswählen.</p>
 <label>Tempo <small>langsam ↔ schnell</small></label><input type="range" id="cfgRate" min="0.6" max="1.5" step="0.05" onchange="BYTE.cfgRead()">
 <label>Tonhöhe <small>tief ↔ hoch (Roboter)</small></label><input type="range" id="cfgPitch" min="0.6" max="1.8" step="0.05" onchange="BYTE.cfgRead()">
 <div class="sh-b"><button class="btn" onclick="BYTE.cfgReset()">↺ Standard</button><button class="btn say" onclick="BYTE.cfgTest()">🔊 Probe</button><button class="btn ok" onclick="BYTE.cfgClose()">✓ Fertig</button></div>
</div></div>
"""

QFMT = HEAD.replace("%SPEECH%", "{{ByteSpricht}}") + """
{{#Vorher}}<div class="box prev"><div class="h">👀 Vorschau · so sieht es jetzt aus</div>{{Vorher}}</div>{{/Vorher}}
{{#Code}}<div class="box code"><div class="h">🧩 Code-Baustein</div><div class="cb">{{Code}}</div></div>{{/Code}}
<div class="box task"><div class="h">🎯 Deine Aufgabe</div>{{Aufgabe}}</div>
{{#Schritte}}<div class="box steps"><div class="h">🛠️ Schritt für Schritt – tippe zum Abhaken <span class="wc" id="stc"></span></div><div id="stepsSrc">{{Schritte}}</div></div>{{/Schritte}}
<div class="box rec"><div class="h">⌨️ Deine Antwort <span class="wc" id="wc"></span></div>
<textarea id="ans" rows="5" placeholder="Tippe hier – oder nutze das 🎤 deiner Tastatur zum Diktieren …" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>
<div class="row2"><button class="btn say" onclick="BYTE.speakMine()">🔊 Meine Antwort vorlesen</button><button class="btn" onclick="BYTE.stop()">⏹</button></div>
<div class="voice" id="recBox"><div class="h">🎙️ Mit deiner Stimme antworten</div>
 <div class="recbar" id="recBar"><button class="micBtn" id="recBtn" onclick="BYTE.recToggle()" aria-label="Aufnahme starten">🎙️</button>
  <div class="recmid"><div class="recTime" id="recTime">0:00</div><div class="recWave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="recStat" id="recStat">Tippe 🎙️ und sprich deine Antwort</div></div></div>
 <div class="recFb" id="recFb"><b>Umweg nötig</b> <span class="small" id="recWhy"></span><br>
  1) <b>Sprachmemos</b>-App: aufnehmen → Teilen → „In Dateien sichern“ → hier auswählen:<br>
  <label class="btn fileBtn">📂 Aufnahme auswählen<input type="file" accept="audio/*" onchange="BYTE.recFile(this)"></label><br>
  2) oder AnkiMobile: Menü beim Lernen → <b>Stimme aufnehmen</b> / <b>abspielen</b>.</div>
 <div class="recPlay" id="recPlay"></div>
</div>
<p class="small">Danach umdrehen: BYTE zeigt dir die Lösung, deine Antwort landet im Tresor und deine Aufnahme kannst du dort nochmal hören.</p></div>
""" + JS + "BYTE.front();\n</script></div>"

AFMT = HEAD.replace("%SPEECH%", "Piep! Auflösung. {{text:Merkbild}}") + """
<div class="tabs"><button data-t="lsg" onclick="BYTE.tab('lsg')">✅ Lösung</button>{{#Nachher}}<button data-t="vn" onclick="BYTE.tab('vn')">👀 Vorher / Nachher</button>{{/Nachher}}{{#Code}}<button data-t="code" onclick="BYTE.tab('code')">🧩 Code</button>{{/Code}}<button data-t="tr" onclick="BYTE.tab('tr')">🗄️ Tresor</button></div>
<div class="pane" id="pane-lsg">
 <div class="box you"><div class="h">⌨️ Du hast geschrieben</div><div id="myAns" class="ansTxt"></div>
  <div class="row2"><button class="btn say" onclick="BYTE.speakMine()">🔊 Meine Antwort vorlesen</button><button class="btn" onclick="BYTE.stop()">⏹</button></div></div>
 <div class="box voice"><div class="h">🎧 Deine Aufnahme</div><div class="recPlay" id="recPlay"></div><p class="small" id="recNone">Keine Aufnahme zu dieser Karte. Vorne 🎙️ antippen und sprechen.</p></div>
 <div class="box sol"><div class="h">✅ BYTEs Lösung</div>{{Loesung}}</div>
 <div class="box wz"><div class="h">🧠 Merkbild</div>{{Merkbild}}</div>
 {{#Notizen}}<div class="box"><div class="h">📝 Notizen</div>{{Notizen}}</div>{{/Notizen}}
</div>
{{#Nachher}}<div class="pane" id="pane-vn">
 <div class="vn"><div class="box"><div class="h">Vorher</div>{{Vorher}}</div><div class="box nach"><div class="h">Nachher ✨</div>{{Nachher}}</div></div>
 <p class="small">Gelb gestrichelt = genau das hat der Code-Baustein verändert.</p>
</div>{{/Nachher}}
{{#Code}}<div class="pane" id="pane-code">
 <div class="box code"><div class="h">🧩 Code-Baustein <button class="btn" onclick="BYTE.copy('codeSrc')">📋 Kopieren</button></div><div class="cb" id="codeSrc">{{Code}}</div></div>
</div>{{/Code}}
<div class="pane" id="pane-tr">
 {{#MeinPlan}}<div class="box plan"><div class="h">⭐ Mein Plan / mein Code</div>{{MeinPlan}}</div>{{/MeinPlan}}
 <div class="box"><div class="h">🗄️ BYTE-Tresor · deine letzten Antworten</div><div id="tres"></div>
 <p class="small"><b>Dauerhaft sichern:</b> Antwort kopieren → Karte bearbeiten ✏️ → Feld <b>MeinPlan</b> → einfügen. So wächst aus den Karten dein eigenes App-Handbuch.</p></div>
</div>
<div class="box chk"><div class="h">✅ BYTE-Check · wie gut saß es?</div><div class="checks"><span>🧩 Code erkannt</span><span>💡 Funktion erklärt</span><span>📱 Wirkung in der App</span><span>🛠️ Selbst geändert</span></div>
<p class="small">Alles da → <b>Einfach</b> · 1 fehlt → <b>Gut</b> · 2–3 fehlen → <b>Schwer</b> · keine Ahnung → <b>Nochmal</b></p></div>
""" + JS + "BYTE.back();\n</script></div>"

FIELDS = ["Sortierung", "Bereich", "Thema", "Level", "Layout", "Pose", "Art", "Titel", "ByteSpricht",
          "Aufgabe", "Code", "Vorher", "Nachher", "Schritte", "Loesung", "Merkbild", "MeinPlan", "Notizen"]
