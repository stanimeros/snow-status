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
:root{--fg:#0f172a;--muted:#64748b;--line:#e2e8f0;--bg:#f8fafc;--card:#fff;--accent:#0b63ce;--ok:#15803d;--bad:#b91c1c;--warn:#b45309}
*{box-sizing:border-box}
body{margin:0;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--fg);background:var(--bg)}
main{max-width:640px;margin:0 auto;padding:24px 16px 48px}
h1{font-size:1.5rem;margin:0 0 4px}
h2{font-size:1.05rem;margin:28px 0 10px}
p{margin:8px 0}
.muted{color:var(--muted);font-size:.9rem}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;margin:12px 0}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid var(--line)}
.row:first-child{border-top:0}
.row{flex-wrap:wrap}
.row .name{flex:1;min-width:0}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;flex-shrink:0}
.seg button{border:0;background:#fff;padding:9px 12px;font:inherit;font-size:.9rem;cursor:pointer;color:var(--fg)}
.seg button+button{border-left:1px solid var(--line)}
.seg button.on[data-v=open]{background:var(--ok);color:#fff}
.seg button.on[data-v=closed]{background:var(--bad);color:#fff}
.seg button.on[data-v=chains]{background:var(--warn);color:#fff}
input,textarea{font:inherit;border:1px solid var(--line);border-radius:10px;padding:10px 12px;width:100%;background:#fff}
textarea{min-height:72px;resize:vertical}
.snow{display:grid;grid-template-columns:1fr 96px auto;gap:8px 10px;align-items:center}
.snow input{width:96px}
.primary{display:block;width:100%;border:0;border-radius:12px;background:var(--accent);color:#fff;font:inherit;font-weight:600;padding:14px;margin-top:20px;cursor:pointer}
.primary[aria-busy=true]{opacity:.6;cursor:progress}
.link{background:none;border:0;color:var(--accent);font:inherit;font-size:.9rem;cursor:pointer;padding:0}
.links{display:flex;gap:16px;margin:4px 0 0}
.error{color:var(--bad);font-size:.9rem;margin-top:8px}
.saved{color:var(--ok);font-weight:600;margin-top:8px}
.top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.top .link{margin-top:6px;white-space:nowrap}
.savebar{position:sticky;bottom:0;background:var(--bg);margin:20px -16px 0;padding:12px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}
.savebar .primary{margin-top:0}
.dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:var(--line)}
.d-green{background:#16a34a}.d-blue{background:#2563eb}.d-red{background:#dc2626}.d-black{background:#111}
footer{margin-top:40px;color:var(--muted);font-size:.85rem;text-align:center}
a{color:var(--accent)}
ul.centres{list-style:none;padding:0}
ul.centres li{padding:10px 0;border-top:1px solid var(--line)}
pre{background:#0f172a;color:#e2e8f0;padding:12px;border-radius:10px;overflow:auto;font-size:.85rem}
code{font-size:.9em}
`;

const FOOTER = `<footer>Powered by <a href="https://ski-greece.gr">ski-greece.gr</a></footer>`;

/**
 * @param {string} title
 * @param {string} body
 * @return {string}
 */
const layout = (title, body) => `<!DOCTYPE html>
<html lang="el"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)}</title><style>${STYLE}</style></head>
<body><main>${body}${FOOTER}</main></body></html>`;

/**
 * @param {Array<Object>} centres
 * @return {string}
 */
export function homePage(centres) {
  const list = centres.map((c) => `<li><a href="/${esc(c.id)}">${esc(c.name.el)}</a></li>`).join("");
  return layout("Κατάσταση χιονοδρομικών κέντρων", `
<h1>Κατάσταση χιονοδρομικών κέντρων</h1>
<ul class="centres">${list}</ul>`);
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
<div class="top"><h1>${esc(centre.name.el)}</h1><button class="link" type="button" id="logout" hidden>Αποσύνδεση</button></div>

<section id="login" class="card" hidden>
  <form id="login-form" novalidate>
    <label for="code"><b>Κωδικός</b></label>
    <p class="muted">Μένει αποθηκευμένος σε αυτή τη συσκευή.</p>
    <input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX" inputmode="text">
    <div id="login-error" class="error" hidden></div>
    <button class="primary" type="submit">Είσοδος</button>
  </form>
</section>

<section id="form" hidden>
  <p class="muted" id="updated"></p>
  <div class="card">
    <div class="row"><div class="name"><b>Κέντρο</b></div><div class="seg" data-field="status"></div></div>
    <div class="row"><div class="name"><b>Δρόμος</b></div><div class="seg" data-field="road"></div></div>
  </div>

  <h2>Αναβατήρες</h2>
  <div class="links"><button class="link" type="button" data-all="lifts" data-v="open">Όλοι ανοιχτοί</button><button class="link" type="button" data-all="lifts" data-v="closed">Όλοι κλειστοί</button></div>
  <div class="card" id="lifts"></div>

  <h2>Πίστες</h2>
  <div class="links"><button class="link" type="button" data-all="slopes" data-v="open">Όλες ανοιχτές</button><button class="link" type="button" data-all="slopes" data-v="closed">Όλες κλειστές</button></div>
  <div class="card" id="slopes"></div>

  <h2>Χιόνι (προαιρετικό)</h2>
  <div class="card snow">
    <label for="snow-freshCm">Φρέσκο χιόνι</label><input id="snow-freshCm" type="number" min="0" max="1000" inputmode="numeric"><span>cm</span>
    <label for="snow-baseCm">Ύψος στη βάση</label><input id="snow-baseCm" type="number" min="0" max="1000" inputmode="numeric"><span>cm</span>
    <label for="snow-midCm">Ύψος στη μέση</label><input id="snow-midCm" type="number" min="0" max="1000" inputmode="numeric"><span>cm</span>
    <label for="snow-topCm">Ύψος στην κορυφή</label><input id="snow-topCm" type="number" min="0" max="1000" inputmode="numeric"><span>cm</span>
  </div>

  <h2>Σημείωση (προαιρετική)</h2>
  <div class="card">
    <textarea id="note" maxlength="200" placeholder="π.χ. Ανοιχτά μέχρι την Κυριακή"></textarea>
    <p class="muted"><span id="note-count">0</span>/200</p>
  </div>

  <div class="savebar">
    <button class="primary" id="save" type="button">Αποθήκευση</button>
    <div id="save-error" class="error" hidden></div>
    <div id="saved" class="saved" hidden>Αποθηκεύτηκε.</div>
  </div>
</section>

<script type="application/json" id="centre">${data}</script>
<script>${FORM_SCRIPT}</script>`);
}

const FORM_SCRIPT = `
(() => {
  const {id} = JSON.parse(document.getElementById("centre").textContent);
  const KEY = "code:" + id;
  const $ = (s) => document.getElementById(s);
  const SNOW = ["freshCm", "baseCm", "midCm", "topCm"];
  const LABELS = {
    status: [["open", "Ανοιχτό"], ["closed", "Κλειστό"]],
    road: [["open", "Ανοιχτός"], ["chains", "Αλυσίδες"], ["closed", "Κλειστός"]],
    lift: [["open", "Ανοιχτός"], ["closed", "Κλειστός"]],
    slope: [["open", "Ανοιχτή"], ["closed", "Κλειστή"]],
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
  const values = {status: null, road: null, lifts: {}, slopes: {}};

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
      b.onclick = () => { set(v); seg(el, labels, get, set); $("saved").hidden = true; };
      el.appendChild(b);
    }
  };

  const when = (iso) => iso ? new Date(iso).toLocaleString("el-GR", {weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"}) : null;

  const renderItems = (kind, list) => {
    const box = $(kind);
    box.textContent = "";
    for (const item of list) {
      const row = document.createElement("div"); row.className = "row";
      const name = document.createElement("div"); name.className = "name";
      if (item.difficulty) { const d = document.createElement("span"); d.className = "dot d-" + item.difficulty; name.appendChild(d); }
      name.appendChild(document.createTextNode(item.name.el));
      const s = document.createElement("div"); s.className = "seg";
      row.append(name, s); box.appendChild(row);
      seg(s, LABELS[kind === "lifts" ? "lift" : "slope"], () => values[kind][item.id], (v) => { values[kind][item.id] = v; });
    }
  };

  const render = () => {
    values.status = centre.centre.status;
    values.road = centre.road.status;
    for (const l of centre.lifts) values.lifts[l.id] = l.status;
    for (const s of centre.slopes) values.slopes[s.id] = s.status;
    const u = when(centre.updatedAt);
    $("updated").textContent = u ? "Τελευταία ενημέρωση: " + u : "Καμία ενημέρωση ακόμα.";
    seg(document.querySelector('[data-field=status]'), LABELS.status, () => values.status, (v) => { values.status = v; });
    seg(document.querySelector('[data-field=road]'), LABELS.road, () => values.road, (v) => { values.road = v; });
    renderItems("lifts", centre.lifts);
    renderItems("slopes", centre.slopes);
    for (const f of SNOW) $("snow-" + f).value = centre.snow?.[f] ?? "";
    $("note").value = centre.note ? centre.note.text : "";
    $("note-count").textContent = $("note").value.length;
    $("login").hidden = true; $("form").hidden = false; $("logout").hidden = false;
  };

  const showLogin = (error) => {
    $("form").hidden = true; $("login").hidden = false; $("logout").hidden = true;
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
      renderItems(kind, centre[kind]); $("saved").hidden = true;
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
      lifts: pick(values.lifts), slopes: pick(values.slopes),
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
<p class="muted">60 requests/minute per key. <code>If-None-Match</code> with the last <code>ETag</code> returns <code>304</code> if unchanged. Server-side only.</p>

<h2>Response</h2>
<p class="muted"><code>/v1/centres</code> returns <code>{"centres": [...]}</code>. <code>changedAt</code>: when the value last changed. <code>updatedAt</code>: the centre's last save. <code>null</code>: not set yet.</p>
<ul>
<li><code>centre.status</code>: <code>open</code> | <code>closed</code></li>
<li><code>road.status</code>: <code>open</code> | <code>chains</code> | <code>closed</code></li>
<li><code>lifts[].status</code>, <code>slopes[].status</code>: <code>open</code> | <code>closed</code></li>
<li><code>slopes[].difficulty</code>: <code>green</code> | <code>blue</code> | <code>red</code> | <code>black</code></li>
<li><code>snow</code>: in cm, <code>freshCm</code> (fresh snow), <code>baseCm</code>, <code>midCm</code>, <code>topCm</code> (depth at base, middle, top); each may be <code>null</code>. <code>snow</code> is <code>null</code> if none is set.</li>
<li><code>note</code>: free text from the centre, at most 200 characters, or <code>null</code></li>
</ul>
<p class="muted">Ids never change. Names may.</p>
<pre>${esc(example)}</pre>`);
}
