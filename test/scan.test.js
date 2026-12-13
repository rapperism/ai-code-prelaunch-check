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
  "hardcoded-key", "sql-built", "log-plaintext", "log-whole-request", "weak-password-hash",
  "empty-catch", "fetch-no-timeout", "n-plus-one", "no-limit", "debug-on",
  "payment-no-idempotency", "stock-rmw", "sql-fstring", "csv-formula", "tax-not-in-total",
  "retry-unbounded", "placeholder-name"
];
var missing = must.filter(function (id) { return uniq.indexOf(id) === -1; });
console.log("missing expected:", missing.length ? missing.join(", ") : "none");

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
console.log("\nOK");
