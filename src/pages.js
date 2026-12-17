/**
 * The HTML pages: home (list of centres), each centre's form, the API docs.
 * Greek copy is formal (σας, Πατήστε). No frameworks: one small script on the
 * centre page.
 */

/**
 * @param {string} s
 * @return {string}
 */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;",
})[c]);

const STYLE = `
:root{color-scheme:light;--bg:#fafafa;--card:#fff;--fg:#09090b;--muted:#71717a;--line:#e4e4e7;--soft:#f4f4f5;
--primary:#0369a1;--primary-fg:#fff;--accent:#0ea5e9;--open:#059669;--closed:#e11d48;--chains:#d97706;
--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,sans-serif;color:var(--fg);background:var(--bg);-webkit-font-smoothing:antialiased}
main{max-width:640px;margin:0 auto;padding:0 16px 32px}
a{color:inherit}
h1{font-size:26px;line-height:1.2;font-weight:650;letter-spacing:-.025em;margin:8px 0 4px}
h2{font-size:15px;font-weight:600;letter-spacing:-.01em;margin:0}
p{margin:8px 0}
.muted{color:var(--muted);font-size:13px}
.fix{margin:4px 2px 16px}
.bar{display:flex;align-items:stretch;justify-content:space-between;height:56px;margin:0 -16px 12px;padding:0 16px;border-bottom:1px solid var(--line)}
.brand{align-self:center}
.brand{display:inline-flex;align-items:center;gap:8px;text-decoration:none;font-weight:600;font-size:14px;letter-spacing:-.01em}
.brand svg{color:var(--primary)}
.brand span{color:var(--muted);font-weight:500}
nav{display:flex;align-items:stretch;gap:4px}
nav a{display:flex;align-items:center;font-size:14px;font-weight:500;color:var(--muted);text-decoration:none;padding:0 10px;margin-bottom:-1px;border-bottom:2px solid transparent;transition:color .15s,border-color .15s}
nav a:hover{color:var(--fg);border-bottom-color:var(--line)}
nav a[aria-current]{color:var(--fg);border-bottom-color:var(--primary)}
nav .icon{align-self:center;margin-left:4px}
.icon{padding:6px}
svg{flex-shrink:0}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;margin:16px 0;box-shadow:0 1px 2px rgb(0 0 0/.04);overflow:hidden}
.pad{padding:16px}
.head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px;border-bottom:1px solid var(--line)}
.head .title{display:flex;flex-direction:column;gap:1px}
.count{font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
.actions{display:flex;gap:0;margin-right:-8px;flex-shrink:0}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:10px 16px;border-top:1px solid var(--line)}
.row:first-child{border-top:0}
.row .name{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:3px;font-weight:500}
.seg{display:inline-flex;gap:2px;padding:3px;background:var(--soft);border-radius:10px;flex-shrink:0}
.seg button{display:inline-flex;align-items:center;gap:6px;border:0;background:transparent;color:var(--muted);font:inherit;font-size:13px;font-weight:500;padding:5px 10px;border-radius:7px;cursor:pointer;transition:background .15s,color .15s,box-shadow .15s}
.seg button::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--line);transition:background .15s}
.seg button:hover{color:var(--fg)}
.seg button.on{background:var(--card);color:var(--fg);box-shadow:0 1px 2px rgb(0 0 0/.08),0 0 0 1px var(--line)}
.seg button.on[data-v=open]::before{background:var(--open)}
.seg button.on[data-v=closed]::before{background:var(--closed)}
.seg button.on[data-v=chains]::before{background:var(--chains)}
.badge{--c:var(--muted);display:inline-block;font-size:11px;font-weight:600;line-height:18px;padding:0 7px;border-radius:999px;color:var(--c);background:color-mix(in srgb,var(--c) 12%,transparent);border:1px solid color-mix(in srgb,var(--c) 28%,transparent)}
.d-green{--c:#10b981}.d-blue{--c:#3b82f6}.d-red{--c:#ef4444}.d-black{--c:var(--fg)}
label{display:block;font-size:13px;font-weight:500;margin-bottom:6px}
input,textarea{font:inherit;color:var(--fg);width:100%;background:var(--card);border:1px solid var(--line);border-radius:9px;padding:9px 12px;outline:none;transition:border-color .15s,box-shadow .15s}
input:focus,textarea:focus{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 20%,transparent)}
input::placeholder,textarea::placeholder{color:var(--muted)}
textarea{min-height:84px;resize:vertical;display:block}
.code{font-family:var(--mono);font-size:20px;letter-spacing:.25em;text-align:center;padding:12px}
.snow{display:grid;grid-template-columns:1fr 1fr;gap:14px 12px}
.unit{position:relative}
.unit input{padding-right:40px;font-variant-numeric:tabular-nums}
.unit::after{content:"cm";position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:13px;color:var(--muted);pointer-events:none}
.foot{display:flex;justify-content:flex-end;margin-top:6px}
.primary{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 22px;border:0;border-radius:10px;background:var(--primary);color:var(--primary-fg);font:inherit;font-weight:600;cursor:pointer;transition:opacity .15s}
.primary:hover{opacity:.92}
.primary{box-shadow:0 1px 2px rgb(3 105 161/.25)}
.primary[aria-busy=true]{opacity:.6;cursor:progress}
.block{width:100%;margin-top:14px}
.ghost{display:inline-flex;align-items:center;gap:6px;background:none;border:0;color:var(--muted);font:inherit;font-size:13px;font-weight:500;padding:6px 8px;border-radius:8px;cursor:pointer;transition:background .15s,color .15s}
.ghost:hover{background:var(--soft);color:var(--fg)}
.error{color:var(--closed);font-size:13px;font-weight:500}
.saved{color:var(--open);font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px}
.savebar{position:sticky;bottom:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:12px;margin:24px -16px 0;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--bg) 82%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-top:1px solid var(--line)}
.savebar .msg{flex:1;min-width:0}
.login{max-width:380px;margin:40px auto}
.list a{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px;border-top:1px solid var(--line);text-decoration:none;font-weight:500;transition:background .15s}
.list a:first-child{border-top:0}
.list a:hover{background:var(--soft)}
.list a svg{color:var(--muted)}
footer{margin-top:32px;color:var(--muted);font-size:12px;text-align:center}
footer a{color:var(--fg);text-decoration:none;font-weight:500}
code{font-family:var(--mono);font-size:.85em;background:var(--soft);padding:1px 5px;border-radius:5px}
pre{font-family:var(--mono);background:var(--card);color:var(--fg);border:1px solid var(--line);padding:14px 16px;border-radius:12px;overflow:auto;font-size:12.5px;line-height:1.6}
pre code{background:none;padding:0}
main>h2{margin:32px 0 10px}
main>ul{padding-left:20px}
main>ul li{margin:4px 0}
`;

const ICON = {
  snow: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1M9 3l3 3 3-3M9 21l3-3 3 3M3 9l3 3-3 3M21 9l-3 3 3 3"/></svg>`,
  out: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>`,
  next: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
  check: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
};

const FOOTER = `<footer>Powered by <a href="https://ski-greece.gr">ski-greece.gr</a></footer>`;

/**
 * @param {string} title
 * @param {string} body
 * @param {{active?: string, barEnd?: string}} [opts] - Current nav item ("/" or "/docs"), extra top bar content
 * @return {string}
 */
const layout = (title, body, {active = "", barEnd = ""} = {}) => {
  const link = (href, text) => `<a href="${href}"${href === active ? ' aria-current="page"' : ""}>${text}</a>`;
  return `<!DOCTYPE html>
<html lang="el"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(title)}</title><style>${STYLE}</style></head>
<body><main><header class="bar"><a class="brand" href="/">${ICON.snow}Ski Greece <span>Status</span></a>
<nav>${link("/", "Κέντρα")}${link("/docs", "API")}${barEnd}</nav></header>
${body}${FOOTER}</main></body></html>`;
};

/**
 * @param {Array<Object>} centres
 * @return {string}
 */
export function homePage(centres) {
  const list = centres.map((c) => `<a href="/${esc(c.id)}">${esc(c.name.el)}${ICON.next}</a>`).join("");
  return layout("Χιονοδρομικά κέντρα", `
<h1>Χιονοδρομικά κέντρα</h1>
<div class="card list">${list}</div>`, {active: "/"});
}

/** @return {string} */
export function notFoundPage() {
  return layout("Δεν βρέθηκε", `<h1>Η σελίδα δεν βρέθηκε</h1><p><a href="/">Όλα τα κέντρα</a></p>`);
}

/**
 * The centre's form. Without a passcode it shows only the code box; the
 * values are loaded only after the code is accepted.
 * @param {Object} centre
 * @return {string}
 */
export function centrePage(centre) {
  const data = JSON.stringify({id: centre.id}).replace(/</g, "\\u003c");
  return layout(centre.name.el, `
<h1>${esc(centre.name.el)}</h1>
<p class="muted" id="updated"></p>

<section id="login" class="card pad login" hidden>
  <form id="login-form" novalidate>
    <label for="code">Κωδικός</label>
    <input id="code" class="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX" inputmode="text">
    <p class="muted">Μένει αποθηκευμένος σε αυτή τη συσκευή.</p>
    <div id="login-error" class="error" hidden></div>
    <button class="primary block" type="submit">Είσοδος</button>
  </form>
</section>

<section id="form" hidden>
  <div class="card">
    <div class="row"><div class="name">Κέντρο</div><div class="seg" data-field="status"></div></div>
    <div class="row"><div class="name">Δρόμος</div><div class="seg" data-field="road"></div></div>
  </div>

  <div class="card">
    <div class="head"><div class="title"><h2>Αναβατήρες</h2><span class="count" id="lifts-count"></span></div>
      <div class="actions"><button class="ghost" type="button" data-all="lifts" data-v="open">Όλοι ανοιχτοί</button><button class="ghost" type="button" data-all="lifts" data-v="closed">Όλοι κλειστοί</button></div></div>
    <div id="lifts"></div>
  </div>

  <div class="card">
    <div class="head"><div class="title"><h2>Πίστες</h2><span class="count" id="slopes-count"></span></div>
      <div class="actions"><button class="ghost" type="button" data-all="slopes" data-v="open">Όλες ανοιχτές</button><button class="ghost" type="button" data-all="slopes" data-v="closed">Όλες κλειστές</button></div></div>
    <div id="slopes"></div>
  </div>

  <div class="card" id="services-card" hidden>
    <div class="head"><div class="title"><h2>Υπηρεσίες</h2><span class="count" id="services-count"></span></div>
      <div class="actions"><button class="ghost" type="button" data-all="services" data-v="open">Όλες σε λειτουργία</button><button class="ghost" type="button" data-all="services" data-v="closed">Καμία</button></div></div>
    <div id="services"></div>
  </div>

  <div class="card">
    <div class="head"><div class="title"><h2>Χιόνι</h2><span class="count">προαιρετικό</span></div></div>
    <div class="pad snow">
      <div><label for="snow-freshCm">Φρέσκο χιόνι</label><div class="unit"><input id="snow-freshCm" type="number" min="0" max="1000" inputmode="numeric" placeholder="–"></div></div>
      <div><label for="snow-baseCm">Βάση</label><div class="unit"><input id="snow-baseCm" type="number" min="0" max="1000" inputmode="numeric" placeholder="–"></div></div>
      <div><label for="snow-midCm">Μέση</label><div class="unit"><input id="snow-midCm" type="number" min="0" max="1000" inputmode="numeric" placeholder="–"></div></div>
      <div><label for="snow-topCm">Κορυφή</label><div class="unit"><input id="snow-topCm" type="number" min="0" max="1000" inputmode="numeric" placeholder="–"></div></div>
    </div>
  </div>

  <div class="card">
    <div class="head"><div class="title"><h2>Σημείωση</h2><span class="count">προαιρετική</span></div></div>
    <div class="pad">
      <textarea id="note" maxlength="200" placeholder="π.χ. Ανοιχτά μέχρι την Κυριακή"></textarea>
      <div class="foot"><span class="count"><span id="note-count">0</span>/200</span></div>
    </div>
  </div>

  <p class="muted fix">Λείπει ή είναι λάθος κάποιος αναβατήρας, πίστα ή υπηρεσία; Θέλετε να προσθέσετε υπηρεσία; Στείλτε email στο <a href="mailto:info@ski-greece.gr?subject=${encodeURIComponent(centre.name.el)}">info@ski-greece.gr</a>.</p>

  <div class="savebar">
    <div class="msg">
      <div id="save-error" class="error" hidden></div>
      <div id="saved" class="saved" hidden>${ICON.check}Αποθηκεύτηκε</div>
    </div>
    <button class="primary" id="save" type="button">Αποθήκευση</button>
  </div>
</section>

<script type="application/json" id="centre">${data}</script>
<script>${FORM_SCRIPT}</script>`, {barEnd: `<button class="ghost icon" type="button" id="logout" title="Αποσύνδεση" aria-label="Αποσύνδεση" hidden>${ICON.out}</button>`});
}

const FORM_SCRIPT = `
(() => {
  const {id} = JSON.parse(document.getElementById("centre").textContent);
  const KEY = "code:" + id;
  const $ = (s) => document.getElementById(s);
  const SNOW = ["freshCm", "baseCm", "midCm", "topCm"];
  const DIFFICULTY = {green: "Πράσινη", blue: "Μπλε", red: "Κόκκινη", black: "Μαύρη"};
  const LABELS = {
    status: [["open", "Ανοιχτό"], ["closed", "Κλειστό"]],
    road: [["open", "Ανοιχτός"], ["chains", "Αλυσίδες"], ["closed", "Κλειστός"]],
    lift: [["open", "Ανοιχτός"], ["closed", "Κλειστός"]],
    slope: [["open", "Ανοιχτή"], ["closed", "Κλειστή"]],
    service: [["open", "Λειτουργεί"], ["closed", "Δεν λειτουργεί"]],
  };
  const ERRORS = {
    "code": "Λάθος κωδικός.",
    "too-many": "Πολλές προσπάθειες. Δοκιμάστε σε ένα λεπτό.",
    "status": "Επιλέξτε ανοιχτό ή κλειστό.",
    "snow": "Χιόνι: 0 έως 1000 cm.",
    "note-long": "Σημείωση: έως 200 χαρακτήρες.",
    "note-link": "Σημείωση: χωρίς συνδέσμους.",
  };
  const errorText = (e) => ERRORS[e] || "Σφάλμα. Ανανεώστε τη σελίδα.";
  let code = null;
  let centre = null;
  const values = {status: null, road: null, lifts: {}, slopes: {}, services: {}};

  const store = (c) => { try { c ? localStorage.setItem(KEY, c) : localStorage.removeItem(KEY); } catch (e) {} };
  const stored = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };

  const call = async (body) => {
    const res = await fetch("/api/" + id, {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify(body)});
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "error");
    return data;
  };

  const seg = (el, labels, get, set) => {
    el.textContent = "";
    for (const [v, text] of labels) {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.v = v; b.textContent = text;
      b.className = get() === v ? "on" : "";
      b.onclick = () => { set(v); seg(el, labels, get, set); counts(); $("saved").hidden = true; };
      el.appendChild(b);
    }
  };

  const counts = () => {
    if (!centre) return;
    for (const [kind, word] of [["lifts", "ανοιχτοί"], ["slopes", "ανοιχτές"], ["services", "σε λειτουργία"]]) {
      const open = centre[kind].filter((i) => values[kind][i.id] === "open").length;
      $(kind + "-count").textContent = open + "/" + centre[kind].length + " " + word;
    }
  };

  const when = (iso) => iso ? new Date(iso).toLocaleString("el-GR", {weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"}) : null;

  const renderItems = (kind, list) => {
    const box = $(kind);
    box.textContent = "";
    for (const item of list) {
      const row = document.createElement("div"); row.className = "row";
      const name = document.createElement("div"); name.className = "name";
      name.appendChild(document.createTextNode(item.name.el));
      if (DIFFICULTY[item.difficulty]) {
        const b = document.createElement("span"); b.className = "badge d-" + item.difficulty;
        b.textContent = DIFFICULTY[item.difficulty]; name.appendChild(b);
      }
      const s = document.createElement("div"); s.className = "seg";
      row.append(name, s); box.appendChild(row);
      seg(s, LABELS[{lifts: "lift", slopes: "slope", services: "service"}[kind]], () => values[kind][item.id], (v) => { values[kind][item.id] = v; });
    }
  };

  const render = () => {
    values.status = centre.centre.status;
    values.road = centre.road.status;
    for (const l of centre.lifts) values.lifts[l.id] = l.status;
    for (const s of centre.slopes) values.slopes[s.id] = s.status;
    for (const s of centre.services) values.services[s.id] = s.status;
    const u = when(centre.updatedAt);
    $("updated").textContent = u ? "Ενημερώθηκε " + u : "Καμία ενημέρωση ακόμα.";
    seg(document.querySelector('[data-field=status]'), LABELS.status, () => values.status, (v) => { values.status = v; });
    seg(document.querySelector('[data-field=road]'), LABELS.road, () => values.road, (v) => { values.road = v; });
    renderItems("lifts", centre.lifts);
    renderItems("slopes", centre.slopes);
    renderItems("services", centre.services);
    $("services-card").hidden = centre.services.length === 0;
    for (const f of SNOW) $("snow-" + f).value = centre.snow?.[f] ?? "";
    $("note").value = centre.note ? centre.note.text : "";
    $("note-count").textContent = $("note").value.length;
    counts();
    $("login").hidden = true; $("form").hidden = false; $("logout").hidden = false; $("updated").hidden = false;
  };

  const showLogin = (error) => {
    $("form").hidden = true; $("login").hidden = false; $("logout").hidden = true; $("updated").hidden = true;
    $("login-error").hidden = !error; $("login-error").textContent = error ? errorText(error) : "";
  };

  const login = async (c) => {
    try {
      const data = await call({code: c});
      code = c; store(c); centre = data.centre; render();
    } catch (e) {
      if (e.message === "code") store(null);
      showLogin(e.message);
    }
  };

  $("code").addEventListener("input", (e) => {
    const raw = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    e.target.value = raw.length > 4 ? raw.slice(0, 4) + "-" + raw.slice(4) : raw;
  });
  $("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const c = $("code").value;
    if (c.replace("-", "").length !== 8) { showLogin("code"); return; }
    login(c);
  });
  $("note").addEventListener("input", () => { $("note-count").textContent = $("note").value.length; $("saved").hidden = true; });
  for (const b of document.querySelectorAll("[data-all]")) {
    b.onclick = () => {
      const kind = b.dataset.all;
      for (const k of Object.keys(values[kind])) values[kind][k] = b.dataset.v;
      renderItems(kind, centre[kind]); counts(); $("saved").hidden = true;
    };
  }
  $("logout").onclick = () => { store(null); code = null; $("code").value = ""; showLogin(null); };

  $("save").onclick = async () => {
    const btn = $("save");
    if (btn.getAttribute("aria-busy") === "true") return;
    $("save-error").hidden = true; $("saved").hidden = true;
    if (!values.status) { $("save-error").textContent = errorText("status"); $("save-error").hidden = false; return; }
    const pick = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v));
    const report = {
      status: values.status, road: values.road,
      lifts: pick(values.lifts), slopes: pick(values.slopes), services: pick(values.services),
      snow: Object.fromEntries(SNOW.map((f) => [f, $("snow-" + f).value])),
      note: $("note").value,
    };
    btn.setAttribute("aria-busy", "true"); btn.textContent = "Αποθήκευση...";
    try {
      const data = await call({code, report});
      centre = data.centre; render(); $("saved").hidden = false;
    } catch (e) {
      if (e.message === "code") { store(null); showLogin("code"); }
      else { $("save-error").textContent = errorText(e.message); $("save-error").hidden = false; }
    } finally {
      btn.removeAttribute("aria-busy"); btn.textContent = "Αποθήκευση";
    }
  };

  const c = stored();
  if (c) login(c); else showLogin(null);
})();
`;

/**
 * @param {string} origin
 * @return {string}
 */
export function docsPage(origin) {
  const example = JSON.stringify({
    id: "ziria",
    name: {el: "Χιονοδρομικό Κέντρο Ζήρειας", en: "Ziria Ski Center"},
    updatedAt: "2026-12-19T07:42:10.000Z",
    centre: {status: "open", changedAt: "2026-12-19T07:42:10.000Z"},
    road: {status: "chains", changedAt: "2026-12-18T16:05:00.000Z"},
    lifts: [{id: "drag-lift", name: {el: "Συρόμενος", en: "Drag Lift"}, status: "open", changedAt: "2026-12-19T07:42:10.000Z"}],
    slopes: [{id: "main-slope", name: {el: "Κύρια πίστα", en: "Main Slope"}, difficulty: "red", status: "open", changedAt: "2026-12-19T07:42:10.000Z"}],
    services: [{id: "chalet", name: {el: "Σαλέ", en: "Chalet"}, status: "open", changedAt: "2026-12-19T07:42:10.000Z"}],
    snow: {freshCm: 0, baseCm: 20, midCm: 30, topCm: 30, changedAt: "2026-12-19T07:42:10.000Z"},
    note: {text: "Ανοιχτά μέχρι την Κυριακή", changedAt: "2026-12-19T07:42:10.000Z"},
  }, null, 2);
  return layout("API κατάστασης χιονοδρομικών", `
<h1>API κατάστασης χιονοδρομικών</h1>
<p>Το API δίνει την τρέχουσα κατάσταση των χιονοδρομικών κέντρων, όπως τη δηλώνει κάθε κέντρο. Η χρήση είναι δωρεάν, με αναφορά του κέντρου ως πηγής. Για κλειδί, στείλτε email στο <a href="mailto:info@ski-greece.gr">info@ski-greece.gr</a> με το όνομα της πλατφόρμας σας.</p>

<h2>Requests</h2>
<pre>GET ${esc(origin)}/v1/centres
GET ${esc(origin)}/v1/centres/{id}
Authorization: Bearer &lt;key&gt;</pre>
<p class="muted">Poll every 5 minutes; at most 1 request per minute per key. Use <code>/v1/centres</code> for all centres in one request. <code>If-None-Match</code> with the last <code>ETag</code> returns <code>304</code> if unchanged. Server-side only: cache the response on your server.</p>

<h2>Response</h2>
<p class="muted"><code>/v1/centres</code> returns <code>{"centres": [...]}</code>. <code>changedAt</code>: when the value last changed. <code>updatedAt</code>: the centre's last save.</p>
<ul>
<li><code>centre.status</code>: <code>open</code> | <code>closed</code></li>
<li><code>road.status</code>: <code>open</code> | <code>chains</code> | <code>closed</code></li>
<li><code>lifts[].status</code>, <code>slopes[].status</code>: <code>open</code> | <code>closed</code></li>
<li><code>services</code>: each centre's own extras (e.g. chalet, sledges, snowmobile), empty if it has none; <code>services[].status</code>: <code>open</code> (running) | <code>closed</code></li>
<li><code>slopes[].difficulty</code>: <code>green</code> | <code>blue</code> | <code>red</code> | <code>black</code></li>
<li><code>snow</code>: in cm, <code>freshCm</code> (fresh snow), <code>baseCm</code>, <code>midCm</code>, <code>topCm</code> (depth at base, middle, top); each may be <code>null</code>. <code>snow</code> is <code>null</code> if none is set.</li>
<li><code>note</code>: free text from the centre, at most 200 characters, or <code>null</code></li>
</ul>
<p class="muted">Ids never change. Names may.</p>
<pre>${esc(example)}</pre>`, {active: "/docs"});
}
