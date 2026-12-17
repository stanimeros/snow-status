/**
 * Shows who saved, wrong passcode attempts and API use, with the names from
 * src/access.json.
 *
 *   npm run logs              # live database
 *   npm run logs -- --local   # local dev database
 */

import {execFileSync} from "node:child_process";
import {readFileSync, existsSync} from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname;
const ACCESS = `${ROOT}src/access.json`;
const access = existsSync(ACCESS) ? JSON.parse(readFileSync(ACCESS, "utf8")) : {passcodes: [], apiKeys: []};
const passcodes = new Map(access.passcodes.map((p) => [p.id, p.label]));
const keys = new Map(access.apiKeys.map((k) => [k.id, k.name]));
const where = process.argv.includes("--local") ? "--local" : "--remote";

/**
 * @param {string} sql
 * @return {Array<Object>}
 */
function query(sql) {
  const out = execFileSync("npx", ["wrangler", "d1", "execute", "snow-status", where, "--json", "--command", sql],
      {cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"]});
  return JSON.parse(out)[0].results;
}

console.log("\nSaves (last 30)");
console.table(query("SELECT centre, passcode, at, ip, country FROM log ORDER BY at DESC LIMIT 30")
    .map((r) => ({...r, passcode: passcodes.get(r.passcode) ?? r.passcode})));

console.log("\nWrong passcodes (last 7 days)");
console.table(query("SELECT centre, COUNT(*) attempts, MAX(at) last, ip, country FROM failed " +
    "WHERE at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 days') GROUP BY centre, ip ORDER BY attempts DESC LIMIT 30"));

console.log("\nAPI use (last 30 days)");
console.table(query("SELECT key, SUM(requests) requests, COUNT(*) days, MAX(last_at) last FROM api_usage " +
    "WHERE day >= date('now', '-30 days') GROUP BY key ORDER BY requests DESC")
    .map((r) => ({...r, key: keys.get(r.key) ?? r.key})));
