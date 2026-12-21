/**
 * status.ski-greece.gr: one place where each ski centre's person updates its
 * status, and every platform reads it with its own key.
 *
 * - /{centre}: the centre's fixed form link. The passcode (XXXX-XXXX) is typed
 *   on the page, never in the link, and kept in that browser. For now it
 *   redirects to the Ski Greece form (FORMS_ON_SKI_GREECE).
 * - /v1/centres: every centre, read only, `Authorization: Bearer <key>`, one
 *   request per 5 minutes per key.
 * - /docs: how to use the API.
 *
 * Centres, lifts, slopes, passcodes and keys (as hashes) are in centres.json
 * and access.json and change only with a deploy. D1 holds only the current
 * status of each centre and a log of every save.
 */

import CENTRES from "./centres.json";
import ACCESS from "./access.json";
import {applyReport, cleanReport, normalizeCode, publicCentre, sha256} from "./logic.js";
import {centrePage, docsPage, homePage, notFoundPage} from "./pages.js";
import LOGO from "./assets/logo-mark.png";
import FAVICON from "./assets/favicon-32.png";
import TOUCH_ICON from "./assets/apple-touch-icon.png";

/** Ski Greece images, the same files as the ski-greece website. */
const IMAGES = {"/logo-mark.png": LOGO, "/favicon-32.png": FAVICON, "/apple-touch-icon.png": TOUCH_ICON};

const byId = new Map(CENTRES.map((c) => [c.id, c]));

/**
 * For now the forms live on Ski Greece (2026-12-22): /{centre} redirects to
 * ski-greece.gr/admin/ski-centers/{centre} (the centre ids are its slugs) and the form's
 * save is refused, so nothing is saved here that nobody reads. False brings
 * the form back.
 */
const FORMS_ON_SKI_GREECE = true;
const SKI_GREECE_FORM = "https://ski-greece.gr/admin/ski-centers/";

/**
 * @param {unknown} body
 * @param {number} [status]
 * @param {Object} [headers]
 * @return {Response}
 */
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
  status,
  headers: {"content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers},
});

/**
 * @param {string} body
 * @param {number} [status]
 * @return {Response}
 */
const html = (body, status = 200) => new Response(body, {
  status,
  headers: {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer",
  },
});

/**
 * The passcode entry for a code on a centre, or null.
 * @param {string} centreId
 * @param {unknown} code
 * @return {Promise<Object|null>}
 */
async function passcodeOf(centreId, code) {
  const normalized = normalizeCode(code);
  if (!normalized) return null;
  const hash = await sha256(normalized);
  return ACCESS.passcodes.find((p) => p.centre === centreId && p.hash === hash) || null;
}

/**
 * The API key entry for a request's bearer token, or null.
 * @param {Request} request
 * @return {Promise<Object|null>}
 */
async function apiKeyOf(request) {
  const m = /^Bearer\s+([A-Za-z0-9_-]{20,128})$/.exec(request.headers.get("authorization") || "");
  if (!m) return null;
  const hash = await sha256(m[1]);
  return ACCESS.apiKeys.find((k) => k.hash === hash) || null;
}

/**
 * @param {Object} env
 * @param {string} centreId
 * @return {Promise<Object|null>}
 */
async function stateOf(env, centreId) {
  const row = await env.DB.prepare("SELECT data FROM status WHERE centre = ?").bind(centreId).first();
  return row ? JSON.parse(row.data) : null;
}

/** Days to keep IPs and browsers of saves, and wrong passcode attempts. */
const KEEP_DAYS = 90;

/**
 * Who sent a request, for the logs.
 * @param {Request} request
 * @return {{ip: string, country: string|null, ua: string|null}}
 */
const who = (request) => ({
  ip: request.headers.get("cf-connecting-ip") || "local",
  country: request.cf?.country || null,
  ua: (request.headers.get("user-agent") || "").slice(0, 300) || null,
});

/**
 * Forgets IPs and browsers of old saves (the saves stay) and old wrong
 * passcode attempts. Runs with every form call, so it needs no schedule.
 * @param {Object} env
 * @return {Promise<void>}
 */
async function forgetOld(env) {
  const before = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString();
  await env.DB.batch([
    env.DB.prepare("UPDATE log SET ip = NULL, country = NULL, ua = NULL WHERE at < ? AND ip IS NOT NULL").bind(before),
    env.DB.prepare("DELETE FROM failed WHERE at < ?").bind(before),
  ]);
}

/**
 * Form calls: {code} checks a passcode and returns the centre's current
 * values; {code, report} also saves. Every call counts against the IP's
 * limit, so a code can't be guessed.
 * @param {Request} request
 * @param {Object} env
 * @param {ExecutionContext} ctx
 * @param {Object} centre
 * @return {Promise<Response>}
 */
async function formApi(request, env, ctx, centre) {
  const {ip, country, ua} = who(request);
  const {success} = await env.FORM_LIMIT.limit({key: ip});
  if (!success) return json({error: "too-many"}, 429);
  ctx.waitUntil(forgetOld(env));
  let body;
  try {
    body = await request.json();
  } catch {
    return json({error: "bad-request"}, 400);
  }
  const passcode = await passcodeOf(centre.id, body?.code);
  if (!passcode) {
    ctx.waitUntil(env.DB.prepare("INSERT INTO failed (centre, at, ip, country, ua) VALUES (?, ?, ?, ?, ?)")
        .bind(centre.id, new Date().toISOString(), ip, country, ua).run());
    return json({error: "code"}, 403);
  }
  if (body.report === undefined) {
    return json({centre: publicCentre(centre, await stateOf(env, centre.id))});
  }
  const {report, error} = cleanReport(body.report, centre);
  if (error) return json({error}, 400);
  const now = new Date().toISOString();
  const next = applyReport(await stateOf(env, centre.id), report, now);
  await env.DB.batch([
    env.DB.prepare(
        "INSERT INTO status (centre, data, updated_at) VALUES (?1, ?2, ?3) " +
        "ON CONFLICT(centre) DO UPDATE SET data = ?2, updated_at = ?3",
    ).bind(centre.id, JSON.stringify(next), now),
    env.DB.prepare("INSERT INTO log (centre, passcode, at, report, ip, country, ua) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .bind(centre.id, passcode.id, now, JSON.stringify(report), ip, country, ua),
  ]);
  return json({centre: publicCentre(centre, next)});
}

/** Seconds a key waits between API requests. */
const API_EVERY_S = 300;

/**
 * The read API, for platforms with a key: every centre in one request, one
 * request per API_EVERY_S per key. The last request of each key is in
 * api_usage, so the limit needs no other store.
 * @param {Request} request
 * @param {Object} env
 * @param {ExecutionContext} ctx
 * @return {Promise<Response>}
 */
async function readApi(request, env, ctx) {
  const key = await apiKeyOf(request);
  if (!key) return json({error: "unauthorized"}, 401, {"www-authenticate": "Bearer"});
  const last = await env.DB.prepare("SELECT last_at FROM api_usage WHERE key = ? ORDER BY day DESC LIMIT 1")
      .bind(key.id).first();
  const wait = last ? Math.ceil(API_EVERY_S - (Date.now() - Date.parse(last.last_at)) / 1000) : 0;
  if (wait > 0) return json({error: "too-many", retryAfter: wait}, 429, {"retry-after": String(wait)});
  const now = new Date().toISOString();
  ctx.waitUntil(env.DB.prepare(
      "INSERT INTO api_usage (key, day, requests, last_at) VALUES (?1, ?2, 1, ?3) " +
      "ON CONFLICT(key, day) DO UPDATE SET requests = requests + 1, last_at = ?3",
  ).bind(key.id, now.slice(0, 10), now).run());
  const {results} = await env.DB.prepare("SELECT centre, data FROM status").all();
  const states = new Map(results.map((r) => [r.centre, JSON.parse(r.data)]));
  const body = {centres: CENTRES.map((c) => publicCentre(c, states.get(c.id) || null))};
  const text = JSON.stringify(body);
  const etag = `"${(await sha256(text)).slice(0, 32)}"`;
  const headers = {"etag": etag, "cache-control": "no-cache", "access-control-allow-origin": "*"};
  if (request.headers.get("if-none-match") === etag) return new Response(null, {status: 304, headers});
  return new Response(text, {headers: {"content-type": "application/json; charset=utf-8", ...headers}});
}

export default {
  /**
   * @param {Request} request
   * @param {Object} env
   * @param {ExecutionContext} ctx
   * @return {Promise<Response>}
   */
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const method = request.method;

    if (method === "OPTIONS" && path.startsWith("/v1/")) {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-headers": "authorization, if-none-match",
          "access-control-allow-methods": "GET",
          "access-control-max-age": "86400",
        },
      });
    }
    if (path === "/v1/centres" && method === "GET") return readApi(request, env, ctx);

    const form = /^\/api\/([a-z0-9-]+)$/.exec(path);
    if (form && method === "POST") {
      if (FORMS_ON_SKI_GREECE) return json({error: "moved", url: SKI_GREECE_FORM + form[1]}, 410);
      const centre = byId.get(form[1]);
      return centre ? formApi(request, env, ctx, centre) : json({error: "not-found"}, 404);
    }

    if (method !== "GET" && method !== "HEAD") return json({error: "method"}, 405);
    if (IMAGES[path]) {
      return new Response(IMAGES[path], {headers: {"content-type": "image/png", "cache-control": "public, max-age=86400"}});
    }
    if (path === "/") return html(homePage(CENTRES));
    if (path === "/docs") return html(docsPage(url.origin));
    const page = /^\/([a-z0-9-]+)$/.exec(path);
    if (page && byId.has(page[1])) {
      if (FORMS_ON_SKI_GREECE) return Response.redirect(SKI_GREECE_FORM + page[1], 302);
      return html(centrePage(byId.get(page[1])));
    }
    return html(notFoundPage(), 404);
  },
};
