/* Pre-launch Check — Before/After fix preview (v1)
 * Deterministic rewrites for the rules where a corrected line is unambiguous.
 * No network, no storage: it reads the finding that was already produced and
 * returns the code a reviewer would write instead.
 */
(function (root) {
  "use strict";

  function isPy(path) {
    return /\.py$/i.test(path || "");
  }

  /* Keep the statement shape of the flagged line so the example is not a
   * different query from the one that was flagged. */
  function sqlShape(snippet) {
    var s = String(snippet || "").toUpperCase();
    if (s.indexOf("INSERT") !== -1) return "insert";
    if (s.indexOf("DELETE") !== -1) return "delete";
    if (s.indexOf("UPDATE") !== -1) return "update";
    return "select";
  }

  /* The value the flagged line actually bound: reuse it in the example so the
   * AFTER line can be pasted back into the same file. Guessing `id` broke every
   * line that read req.body.id or request.args['id']. */
  function paramExpr(snippet, py) {
    var raw = String(snippet || "");
    var m = raw.match(/req\s*\.\s*(body|params|query)\s*\.\s*([A-Za-z_$][\w$]*)/);
    if (m) return "req." + m[1] + "." + m[2];
    m = raw.match(/event\s*\.\s*(body|pathParameters)\s*\.\s*([A-Za-z_$][\w$]*)/);
    if (m) return "event." + m[1] + "." + m[2];
    m = raw.match(/request\s*\.\s*(form|args|json|view_args)\s*(?:\[\s*["']([\w]+)["']\s*\]|\.\s*get\(\s*["']([\w]+)["'])/);
    if (m) return "request." + m[1] + "[\"" + (m[2] || m[3]) + "\"]";
    /* Past here, ignore text inside quotes: a SQL column called user_id looks
     * exactly like a variable. */
    var s = raw.replace(/(['"`])(?:\\.|(?!\1)[^\\])*\1/g, "''");
    m = s.match(/\bbody\s*(?:\[\s*["']([\w]+)["']\s*\]|\.\s*([A-Za-z_$][\w$]*))/);
    if (m) return py ? "payload[\"" + (m[1] || m[2]) + "\"]" : "body." + (m[2] || m[1]);
    m = s.match(/\+\s*([A-Za-z_$][\w$]*(?:\.[\w$]+)*)\s*\)*\s*;?\s*$/);
    if (m) return m[1];
    m = s.match(/\b([A-Za-z_$][\w$]*[Ii]d)\b/);
    if (m) return m[1];
    return py ? "user_id" : "userId";
  }

  function sqlAfter(shape, p, py) {
    if (py) {
      if (shape === "update") return "cur.execute(\"UPDATE stock SET qty = qty - ? WHERE id = ? AND qty >= ?\", (1, " + p + ", 1))";
      if (shape === "insert") return "cur.execute(\"INSERT INTO users (email, password) VALUES (?, ?)\", (email, hashed))";
      if (shape === "delete") return "cur.execute(\"DELETE FROM sessions WHERE user_id = ?\", (" + p + ",))";
      return "cur.execute(\"SELECT id, name FROM users WHERE id = ?\", (" + p + ",))";
    }
    if (shape === "update") return "db.query('UPDATE stock SET qty = qty - ? WHERE id = ? AND qty >= ?', [1, " + p + ", 1]);";
    if (shape === "insert") return "db.query('INSERT INTO users (email, password) VALUES (?, ?)', [email, hash]);";
    if (shape === "delete") return "db.query('DELETE FROM sessions WHERE user_id = ?', [" + p + "]);";
    return "db.query('SELECT id, name FROM users WHERE id = ?', [" + p + "]);";
  }

  /* Every entry returns a string of code, or null when the rewrite is not
   * mechanical enough to show as code. */
  var REWRITE = {
    "sql-built": function (f) {
      var py = isPy(f.path);
      return sqlAfter(sqlShape(f.snippet), paramExpr(f.snippet, py), py);
    },
    "sql-fstring": function (f) {
      var py = isPy(f.path);
      return sqlAfter(sqlShape(f.snippet), paramExpr(f.snippet, py), py);
    },
    "secret-literal": function (f) {
      if (isPy(f.path)) {
        return "API_KEY = os.environ[\"API_KEY\"]  # raise on startup if missing\n# then rotate the key that was already committed: it stays in git history and in logs";
      }
      return "const apiKey = process.env.API_KEY;\n// then rotate the key that was already committed: it stays in git history and in logs";
    },
    "hardcoded-key": function (f) {
      if (isPy(f.path)) {
        return "client = Client(os.environ[\"STRIPE_SECRET_KEY\"])\n# then rotate the exposed key in the provider dashboard";
      }
      return "const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);\n// then rotate the exposed key in the provider dashboard";
    },
    "fetch-no-timeout": function (f) {
      if (isPy(f.path)) {
        return "resp = requests.get(url, timeout=10)  # raises on timeout";
      }
      return "const res = await fetch(url, { signal: AbortSignal.timeout(10000) });";
    },
    "axios-no-timeout": function (f) {
      return "const res = await axios.get(url, { timeout: 10000 });";
    },
    "empty-catch": function (f) {
      if (isPy(f.path)) {
        return "except Exception as exc:\n    log.warning(\"notify failed: %s\", exc)";
      }
      return "} catch (err) {\n  console.warn('notify failed', err);\n}";
    },
    "weak-password-hash": function (f) {
      if (isPy(f.path)) {
        return "hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt())";
      }
      return "const hash = await bcrypt.hash(password, 12);";
    }
  };

  function afterFor(finding) {
    var rule = finding && finding.rule && finding.rule.id ? finding.rule.id : finding.rule;
    var fn = REWRITE[String(rule)];
    if (!fn) return null;
    try {
      return fn(finding);
    } catch (e) {
      return null;
    }
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* Button + hidden panel for one finding. `t` is the page's i18n lookup. */
  function html(finding, t, idSuffix) {
    var after = afterFor(finding);
    var id = "fp-" + (idSuffix || "") + "-" + finding.rule.id;
    var button =
      '<button type="button" class="fp-toggle" data-fp="' + esc(id) + '" aria-expanded="false" aria-controls="' + esc(id) + '">' +
      esc(t("fp.show")) +
      "</button>";
    if (!after) {
      return '<div class="fp">' + button +
        '<div class="fp-panel" id="' + esc(id) + '" hidden><p class="fp-note">' + esc(t("fp.nocode")) + "</p></div></div>";
    }
    var before = finding.snippet || "";
    var body =
      '<div class="fp-panel" id="' + esc(id) + '" hidden>' +
      '<p class="fp-label">' + esc(t("fp.before")) + "</p>" +
      "<pre class=\"fp-code before\"><code>" + esc(before) + "</code></pre>" +
      '<p class="fp-label">' + esc(t("fp.after")) + "</p>" +
      "<pre class=\"fp-code after\"><code>" + esc(after) + "</code></pre>" +
      "</div>";
    return '<div class="fp">' + button + body + "</div>";
  }

  /* One listener per results container; the panels are re-rendered each scan. */
  function wire(container, t) {
    if (!container || container.getAttribute("data-fp-wired") === "1") return;
    container.setAttribute("data-fp-wired", "1");
    container.addEventListener("click", function (event) {
      var target = event.target;
      while (target && target !== container && !(target.classList && target.classList.contains("fp-toggle"))) {
        target = target.parentNode;
      }
      if (!target || target === container) return;
      var id = target.getAttribute("data-fp");
      var panel = document.getElementById(id);
      var open = target.getAttribute("aria-expanded") === "true";
      target.setAttribute("aria-expanded", open ? "false" : "true");
      target.textContent = open ? t("fp.show") : t("fp.hide");
      if (panel) panel.hidden = open;
    });
  }

  root.FixPreview = { afterFor: afterFor, html: html, wire: wire };
})(typeof window !== "undefined" ? window : this);
