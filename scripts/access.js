/**
 * Issues and revokes passcodes and API keys. Only hashes go into
 * src/access.json; the plain value is printed once and kept in
 * .secrets/secrets.json. Both are git-ignored (passcode hashes are too short
 * to publish). Takes effect with the next deploy.
 *
 *   npm run passcode -- <centre> "<label>"   # e.g. ziria "Centre manager"
 *   npm run key -- "<platform>"              # e.g. "Example Ski App"
 *   npm run revoke -- <id>                   # a passcode or key id from access.json
 */

import {createHash, randomBytes, randomUUID} from "node:crypto";
import {readFileSync, writeFileSync, mkdirSync, existsSync} from "node:fs";
import {CODE_ALPHABET, CODE_LENGTH} from "../src/logic.js";

const ROOT = new URL("..", import.meta.url).pathname;
const ACCESS = `${ROOT}src/access.json`;
const SECRETS_DIR = `${ROOT}.secrets`;
const SECRETS = `${SECRETS_DIR}/secrets.json`;

const centres = JSON.parse(readFileSync(`${ROOT}src/centres.json`, "utf8"));
const access = existsSync(ACCESS) ? JSON.parse(readFileSync(ACCESS, "utf8")) : {passcodes: [], apiKeys: []};
const secrets = existsSync(SECRETS) ? JSON.parse(readFileSync(SECRETS, "utf8")) : [];
const sha = (s) => createHash("sha256").update(s).digest("hex");
const now = new Date().toISOString();

/** 8 characters from the code alphabet, unbiased. */
function randomCode() {
  const limit = 256 - (256 % CODE_ALPHABET.length);
  let out = "";
  while (out.length < CODE_LENGTH) {
    for (const b of randomBytes(16)) {
      if (b < limit && out.length < CODE_LENGTH) out += CODE_ALPHABET[b % CODE_ALPHABET.length];
    }
  }
  return out;
}

const save = () => {
  writeFileSync(ACCESS, JSON.stringify(access, null, 2) + "\n");
  mkdirSync(SECRETS_DIR, {recursive: true});
  writeFileSync(SECRETS, JSON.stringify(secrets, null, 2) + "\n");
};

const [cmd, a, b] = process.argv.slice(2);
if (cmd === "passcode") {
  const centre = centres.find((c) => c.id === a);
  if (!centre || !b) {
    console.error("usage: npm run passcode -- <centre> \"<label>\"\ncentres: " + centres.map((c) => c.id).join(", "));
    process.exit(1);
  }
  const code = randomCode();
  const id = randomUUID().slice(0, 8);
  access.passcodes.push({id, centre: a, label: b, hash: sha(code), createdAt: now});
  const shown = `${code.slice(0, 4)}-${code.slice(4)}`;
  secrets.push({type: "passcode", id, centre: a, label: b, code: shown, createdAt: now});
  save();
  console.log(`${centre.name.el} (${b}): ${shown}\nhttps://status.ski-greece.gr/${a}`);
} else if (cmd === "key") {
  if (!a) {
    console.error("usage: npm run key -- \"<platform>\"");
    process.exit(1);
  }
  const key = randomBytes(24).toString("base64url");
  const id = randomUUID().slice(0, 8);
  access.apiKeys.push({id, name: a, hash: sha(key), createdAt: now});
  secrets.push({type: "key", id, name: a, key, createdAt: now});
  save();
  console.log(`${a}: ${key}`);
} else if (cmd === "revoke") {
  const before = access.passcodes.length + access.apiKeys.length;
  access.passcodes = access.passcodes.filter((p) => p.id !== a);
  access.apiKeys = access.apiKeys.filter((k) => k.id !== a);
  if (access.passcodes.length + access.apiKeys.length === before) {
    console.error(`no passcode or key with id ${a}`);
    process.exit(1);
  }
  save();
  console.log(`revoked ${a}; deploy to apply`);
} else {
  console.error("commands: passcode, key, revoke");
  process.exit(1);
}
