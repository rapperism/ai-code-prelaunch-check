/* Pre-launch Check — scanning engine (shared by the page and the tests) */
(function (root) {
  "use strict";

  var SRC = { js: 1, mjs: 1, cjs: 1, jsx: 1, ts: 1, tsx: 1, py: 1, sql: 1, html: 1, htm: 1, vue: 1, svelte: 1, yml: 1, yaml: 1, json: 1, toml: 1, sh: 1 };
  var SKIP_DIR = /(^|\/)(node_modules|\.git|dist|build|out|vendor|\.next|\.nuxt|coverage|__pycache__|\.venv|venv|target|\.cache)(\/|$)/i;
  var SKIP_FILE = /(\.min\.(js|css)$|\.map$|package-lock\.json$|yarn\.lock$|pnpm-lock\.yaml$|\.(png|jpe?g|gif|webp|svg|ico|woff2?|ttf|otf|mp4|mp3|zip|gz|pdf|wasm|lock|bin)$)/i;
  var MAX_FILES = 600;
  /* A self-contained HTML or bundle from an AI builder is routinely over 1 MB, so a file is never
     dropped for its size: it is read up to MAX_BYTES and marked truncated. MAX_TOTAL is the whole
     scan's read budget, which keeps a huge folder from stalling the tab. */
  var MAX_BYTES = 2 * 1024 * 1024;
  var MAX_TOTAL = 24 * 1024 * 1024;

  function extOf(path) {
    var m = /\.([A-Za-z0-9]+)$/.exec(path);
    return m ? m[1].toLowerCase() : "";
  }

  function keep(path) {
    if (SKIP_DIR.test(path) || SKIP_FILE.test(path)) return false;
    var base = path.split("/").pop();
    if (base === ".env" || /^\.env\./.test(base)) return true;
    return !!SRC[extOf(path)];
  }

  function scan(files, rules) {
    var findings = [];
    var lines = 0;
    files.forEach(function (f) {
      var ls = String(f.text).split(/\r?\n/);
      lines += ls.length;
      f.lines = ls;
      var perRuleFile = {};
      rules.forEach(function (rule) {
        if (rule.line) {
          for (var i = 0; i < ls.length; i++) {
            if (rule.unlessLine && rule.unlessLine.test(ls[i])) continue;
            rule.line.lastIndex = 0;
            if (!rule.line.test(ls[i])) continue;
            if (rule.requiresLine && !rule.requiresLine.test(ls[i])) continue;
            perRuleFile[rule.id] = (perRuleFile[rule.id] || 0) + 1;
            if (perRuleFile[rule.id] > 3) continue;
            findings.push({ rule: rule, path: f.path, line: i + 1, snippet: ls[i].trim().slice(0, 220) });
            break;
          }
        }
        if (rule.file) {
          var r = rule.file(f);
          if (r) {
            var ln = typeof r === "number" ? r : 1;
            findings.push({ rule: rule, path: f.path, line: ln, snippet: (ls[ln - 1] || "").trim().slice(0, 220) });
          }
        }
        if (rule.window) {
          for (var k = 0; k < ls.length; k++) {
            if (rule.window(ls, k)) {
              findings.push({ rule: rule, path: f.path, line: k + 1, snippet: ls[k].trim().slice(0, 220) });
              break;
            }
          }
        }
      });
    });
    return { findings: findings, lines: lines, files: files.length };
  }

  function score(findings) {
    var pen = 0;
    findings.forEach(function (f) {
      pen += f.rule.sev === 1 ? 9 : f.rule.sev === 2 ? 3 : 1;
    });
    return Math.max(0, Math.min(100, 100 - pen));
  }

  function band(s) {
    if (s >= 85) return { key: "band.good", cls: "good" };
    if (s >= 60) return { key: "band.mid", cls: "mid" };
    return { key: "band.bad", cls: "bad" };
  }

  var Engine = { keep: keep, scan: scan, score: score, band: band, MAX_FILES: MAX_FILES, MAX_BYTES: MAX_BYTES, MAX_TOTAL: MAX_TOTAL };

  if (typeof module !== "undefined" && module.exports) { module.exports = Engine; }
  else { root.Engine = Engine; }
})(typeof window !== "undefined" ? window : globalThis);
