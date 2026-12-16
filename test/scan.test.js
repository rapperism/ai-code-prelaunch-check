/* Engine tests: node test/scan.test.js */
"use strict";
var assert = require("assert");
var Engine = require("../engine.js");
var RULES = require("../rules.js");
var DEMO = require("../demo.js");

function run(files) {
  return Engine.scan(files.map(function (f) { return { path: f.path, text: f.text }; }), RULES);
}

var demo = run(DEMO);
var ids = demo.findings.map(function (f) { return f.rule.id; });
var uniq = ids.filter(function (v, i) { return ids.indexOf(v) === i; }).sort();
console.log("demo files:", demo.files, "lines:", demo.lines, "findings:", demo.findings.length);
console.log("rules hit:", uniq.join(", "));
console.log("score:", Engine.score(demo.findings));

var must = [
  "secret-literal", "sql-built", "log-plaintext", "log-whole-request", "weak-password-hash",
  "empty-catch", "fetch-no-timeout", "n-plus-one", "no-limit", "debug-on",
  "payment-no-idempotency", "stock-rmw", "sql-fstring", "csv-formula", "tax-not-in-total",
  "retry-unbounded", "placeholder-name"
];
var missing = must.filter(function (id) { return uniq.indexOf(id) === -1; });
console.log("missing expected:", missing.length ? missing.join(", ") : "none");

// the demo key is a deliberately fake value, so the provider-prefix rule is checked separately
var KEYTEST = [{ path: "bad/config.js", text: "const k = '" + "sk" + "-" + "live" + "x".repeat(24) + "';" }];
var keyHits = run(KEYTEST).findings.filter(function (f) { return f.rule.id === "hardcoded-key"; });
console.log("provider-prefix key caught:", keyHits.length > 0);
assert.ok(keyHits.length > 0, "a provider-prefix key should be caught");

// negative control: code that does the right thing should stay quiet
var CLEAN = [{
  path: "clean/app.ts",
  text: [
    "import { db } from './db';",
    "import crypto from 'crypto';",
    "",
    "const apiKey = process.env.API_KEY;",
    "const TIMEOUT = 8000;",
    "",
    "export async function listUsers(limit = 20) {",
    "  return db.query('SELECT id, name FROM users LIMIT ?', [limit]);",
    "}",
    "",
    "export async function pay(orderId, amountCents) {",
    "  return stripe.paymentIntents.create({ amount: amountCents, currency: 'usd' }, { idempotencyKey: orderId });",
    "}",
    "",
    "export async function notify(email: string) {",
    "  const ctrl = new AbortController();",
    "  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);",
    "  try {",
    "    await fetch('https://api.example.com/notify', { method: 'POST', body: JSON.stringify({ email }), signal: ctrl.signal });",
    "  } catch (err) {",
    "    console.error('notify failed', err instanceof Error ? err.message : 'unknown');",
    "  } finally {",
    "    clearTimeout(timer);",
    "  }",
    "}",
    "",
    "export function hashPassword(pw: string) {",
    "  return crypto.scryptSync(pw, crypto.randomBytes(16), 64);",
    "}"
  ].join("\n")
}];
var clean = run(CLEAN);
console.log("\nclean findings:", clean.findings.length, clean.findings.map(function (f) { return f.rule.id + ":" + f.line; }).join(", "));
console.log("clean score:", Engine.score(clean.findings));

assert.strictEqual(missing.length, 0, "demo should trigger every expected rule");
assert.ok(clean.findings.length <= 1, "clean sample should be quiet, got " + clean.findings.length);
assert.ok(Engine.score(demo.findings) < 40, "demo score should be low");
assert.strictEqual(Engine.keep("node_modules/foo/bar.js"), false);
assert.strictEqual(Engine.keep("src/.env"), true);
assert.strictEqual(Engine.keep("src/app.min.js"), false);

/* bilingual UI: every key the page asks for must exist in both languages, and the two
   dictionaries must stay the same length, or a key leaks to the screen as "drop.real". */
var fs = require("fs");
var path = require("path");
var root = path.join(__dirname, "..");
var html = fs.readFileSync(path.join(root, "index.html"), "utf8");
var appjs = fs.readFileSync(path.join(root, "app.js"), "utf8");
function dict(lang) {
  var start = appjs.indexOf("\n    " + lang + ": {");
  var end = appjs.indexOf("\n    }", start);
  var body = appjs.slice(start, end);
  var keys = {};
  body.replace(/"([a-z][A-Za-z0-9_.]*)"\s*:/g, function (all, k) { keys[k] = true; return all; });
  return keys;
}
var en = dict("en");
var ko = dict("ko");
var wanted = {};
html.replace(/data-i18n="([^"]+)"/g, function (all, k) { wanted[k] = true; return all; });
var missingEn = Object.keys(wanted).filter(function (k) { return !en[k]; });
var missingKo = Object.keys(wanted).filter(function (k) { return !ko[k]; });
console.log("i18n keys in page:", Object.keys(wanted).length, "en:", Object.keys(en).length, "ko:", Object.keys(ko).length);
assert.deepStrictEqual(missingEn, [], "keys missing from the English dictionary");
assert.deepStrictEqual(missingKo, [], "keys missing from the Korean dictionary");
assert.deepStrictEqual(Object.keys(ko).sort(), Object.keys(en).sort(), "language dictionaries drifted");
console.log("\nOK");
