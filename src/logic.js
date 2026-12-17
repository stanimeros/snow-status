/**
 * Pure rules of the service, shared by the Worker and the tests: codes,
 * keys, what a report may contain and how a saved report changes the stored
 * state of a centre.
 *
 * The structure of every centre (names, lifts, slopes, and its own optional
 * list of services such as a chalet or sledges) is fixed in centres.json and changes only with a deploy. A centre's person sends only
 * statuses, optional snow values and an optional note.
 */

export const CENTRE_STATUSES = ["open", "closed"];
export const ROAD_STATUSES = ["open", "chains", "closed"];
export const ITEM_STATUSES = ["open", "closed"];
export const MAX_DEPTH_CM = 1000;
export const MAX_NOTE = 200;

/** Capitals and digits that can't be mistaken for each other (no 0/O, 1/I/L). */
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 8;

/**
 * A passcode as typed ("k7mp 4xrt", "K7MP-4XRT") in the form its hash is
 * stored, or null when it can't be one.
 * @param {unknown} code
 * @return {string|null}
 */
export function normalizeCode(code) {
  if (typeof code !== "string") return null;
  const compact = code.replace(/[\s-]/g, "").toUpperCase();
  if (compact.length !== CODE_LENGTH) return null;
  return [...compact].every((c) => CODE_ALPHABET.includes(c)) ? compact : null;
}

/**
 * Hex SHA-256 of a string: how codes and keys are kept in access.json.
 * @param {string} text
 * @return {Promise<string>}
 */
export async function sha256(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Snow values, in cm: fresh snow, and depth at the base, middle and top. */
export const SNOW_FIELDS = ["freshCm", "baseCm", "midCm", "topCm"];

/**
 * A snow value in whole cm, undefined when empty, null when not plausible.
 * @param {unknown} v
 * @return {number|undefined|null}
 */
function depth(v) {
  if (v === null || v === undefined || v === "") return undefined;
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 && n <= MAX_DEPTH_CM ? n : null;
}

/**
 * Checks a report from the form against the centre's fixed structure.
 * Unknown lifts or slopes and unknown values are errors, not dropped, so a
 * stale page never saves half a report.
 * @param {Object} raw
 * @param {{lifts: Array<{id: string}>, slopes: Array<{id: string}>, services?: Array<{id: string}>}} centre
 * @return {{report?: Object, error?: string}}
 */
export function cleanReport(raw, centre) {
  if (!raw || typeof raw !== "object") return {error: "bad-request"};
  if (!CENTRE_STATUSES.includes(raw.status)) return {error: "status"};
  if (raw.road != null && !ROAD_STATUSES.includes(raw.road)) return {error: "road"};
  const items = (given, list) => {
    const out = {};
    for (const [id, v] of Object.entries(given && typeof given === "object" ? given : {})) {
      if (!list.some((x) => x.id === id) || !ITEM_STATUSES.includes(v)) return null;
      out[id] = v;
    }
    return out;
  };
  const lifts = items(raw.lifts, centre.lifts);
  const slopes = items(raw.slopes, centre.slopes);
  if (!lifts) return {error: "lifts"};
  if (!slopes) return {error: "slopes"};
  const services = items(raw.services, centre.services || []);
  if (!services) return {error: "services"};
  const given = raw.snow && typeof raw.snow === "object" ? raw.snow : {};
  let snow = {};
  for (const f of SNOW_FIELDS) {
    const v = depth(given[f]);
    if (v === null) return {error: "snow"};
    snow[f] = v ?? null;
  }
  if (SNOW_FIELDS.every((f) => snow[f] === null)) snow = null;
  let note = typeof raw.note === "string" ? raw.note.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim() : "";
  if (note.length > MAX_NOTE) return {error: "note-long"};
  if (/https?:|www\.|<|>/i.test(note)) return {error: "note-link"};
  if (!note) note = null;
  return {report: {status: raw.status, road: raw.road ?? null, lifts, slopes, services, snow, note}};
}

/**
 * The centre's new stored state after a report. Every value keeps when it
 * last changed (changedAt); updatedAt is the last time the centre saved,
 * which also confirms the values it did not change.
 * @param {Object|null} prev - Stored state, null for the first report
 * @param {Object} report - From cleanReport
 * @param {string} now - ISO time
 * @return {Object}
 */
export function applyReport(prev, report, now) {
  const keep = (old, value) => (old && old.value === value ? old : {value, changedAt: now});
  const items = (old, given) => {
    const out = {...(old || {})};
    for (const [id, v] of Object.entries(given)) out[id] = keep(out[id], v);
    return out;
  };
  const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  return {
    updatedAt: now,
    status: keep(prev?.status, report.status),
    road: report.road == null ? (prev?.road || null) : keep(prev?.road, report.road),
    lifts: items(prev?.lifts, report.lifts),
    slopes: items(prev?.slopes, report.slopes),
    services: items(prev?.services, report.services || {}),
    snow: report.snow == null ? null :
      prev?.snow && same(SNOW_FIELDS.map((f) => prev.snow[f] ?? null), SNOW_FIELDS.map((f) => report.snow[f])) ?
        prev.snow : {...report.snow, changedAt: now},
    note: report.note == null ? null :
      prev?.note?.text === report.note ? prev.note : {text: report.note, changedAt: now},
  };
}

/**
 * One centre as the API gives it: its fixed structure with the stored
 * values, null where the centre has not said anything yet.
 * @param {Object} centre - From centres.json
 * @param {Object|null} state
 * @return {Object}
 */
export function publicCentre(centre, state) {
  const value = (v) => ({status: v?.value ?? null, changedAt: v?.changedAt ?? null});
  return {
    id: centre.id,
    name: centre.name,
    updatedAt: state?.updatedAt ?? null,
    centre: value(state?.status),
    road: value(state?.road),
    lifts: centre.lifts.map((l) => ({id: l.id, name: l.name, ...value(state?.lifts?.[l.id])})),
    slopes: centre.slopes.map((s) => ({
      id: s.id, name: s.name, difficulty: s.difficulty ?? null, ...value(state?.slopes?.[s.id]),
    })),
    services: (centre.services || []).map((s) => ({id: s.id, name: s.name, ...value(state?.services?.[s.id])})),
    snow: state?.snow && SNOW_FIELDS.some((f) => f in state.snow) ?
      {...Object.fromEntries(SNOW_FIELDS.map((f) => [f, state.snow[f] ?? null])), changedAt: state.snow.changedAt} : null,
    note: state?.note ?? null,
  };
}
