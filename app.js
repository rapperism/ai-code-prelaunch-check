/* Pre-launch Check — scanner + UI (v3)
 * Runs entirely in the page. No network calls, no storage of code.
 */
(function () {
  "use strict";

  var I18N = {
    en: {
      "nav.checklist": "10-point checklist",
      "nav.how": "How it works",
      "hero.eyebrow": "FREE · RUNS IN YOUR BROWSER · NO SIGN-UP",
      "hero.h1": "Your AI-written app runs.<br>Will it survive its first user?",
      "hero.lead": "Drop the folder you are about to launch. In about two minutes you get the findings that actually bite: leaked keys, string-built SQL, tax missing from the total, money lost on a retry, requests with no timeout. The scan runs on your machine — <b>your code is never uploaded</b>.",
      "hero.local": "<b>Local only:</b> the code you drop or paste in is read inside this browser tab — it is never sent to a server, and there is no upload step.",
      "hero.newtab": "Opening this from a post or chat app? Those previews can block the file picker — <a href=\"https://rapperism.github.io/ai-code-prelaunch-check/\" target=\"_blank\" rel=\"noopener\">open the tool in a new tab &#8599;</a>",
      "embed.text": "You are viewing this inside another page. Browsers often block folder picks and drag-and-drop in a preview frame, so a scan may not start here. Open the tool in its own tab and it works as usual.",
      "embed.btn": "Open in a new tab",
      "drop.title": "Drop your project folder here",
      "drop.sub": "or",
      "drop.dir": "Choose folder",
      "drop.files": "Choose files",
      "drop.note": "node_modules, .git, dist and minified files are skipped; files over 2 MB are read up to the first 2 MB. Nothing leaves this page.",
      "drop.real": "No repository to connect and nothing to install: pick any folder on your computer (or a few files) and they are read here in this tab.",
      "demo.btn": "No project handy? Run it on a demo app",
      "how.h1": "What it looks at",
      "cat.secrets": "Secrets",
      "cat.secrets.d": "Keys, tokens and private keys pasted into the code instead of the environment.",
      "cat.data": "Data & SQL",
      "cat.data.d": "Queries built by string joining, weak password hashing, list endpoints with no limit.",
      "cat.money": "Money",
      "cat.money.d": "Floating-point totals, tax worked out but never added, stock read then written, a charge that runs twice on retry.",
      "cat.errors": "Failures",
      "cat.errors.d": "Empty catch blocks, requests with no timeout, retries with no ceiling.",
      "cat.logs": "Logs & exports",
      "cat.logs.d": "Request bodies written to logs in plain text, CSV/XLSX cells that start with = and run in Excel.",
      "how.honest": "This is pattern matching with judgement on top, not a security audit or a guarantee. Every finding shows the file and line so you can check it yourself. It reads your code; it never runs it.",
      "footer.left": 'Built by SM Lab for <a href="https://app.merryshipmas.com" rel="noopener">Merry Shipmas</a> 2026. Free, no account, no upload.',
      "footer.checklist": "Prefer to check by hand? The 10-point checklist",

      "scan.reading": "Reading files…",
      "scan.scanning": "Scanning…",
      "res.score": "Pre-launch score",
      "res.score_how": "How the score works: 100 minus 9 points per P1 finding, 3 per P2 and 1 per P3, never below 0. One P1 costs 9 points.",
      "res.files": "files",
      "res.lines": "lines",
      "res.skipped": "skipped",
      "res.truncated": "{n} file(s) were bigger than 2 MB and were scanned up to the first 2 MB.",
      "res.none": "No findings from this rule set. That is not a clean bill of health — it means the patterns it looks for are not here. Read the two files a stranger will touch first, and get one person to use it.",
      "res.p1": "Fix before launch",
      "res.p2": "Fix before strangers depend on it",
      "res.p3": "Tidy up",
      "res.first": "Fix these first",
      "res.at": "line",
      "res.show": "Where",
      "res.again": "Scan another project",
      "res.copy": "Copy summary",
      "res.download": "Download report",
      "res.copied": "Copied.",
      "res.report_title": "Pre-launch report",
      "res.demo_note": "Demo project — two files with real mistakes planted in them.",
      "res.disclaimer": "Heuristic scan, not an audit. Patterns can be wrong in both directions: check each hit in its file, and do not treat a green score as safety.",
      "res.partial": "Showing the first 3 hits per rule per file; more may exist.",
      "fp.show": "Show fix preview",
      "fp.hide": "Hide fix preview",
      "fp.before": "Before",
      "fp.after": "After",
      "fp.nocode": "This one needs judgement, not a rewrite: read the finding, then apply the fix above in your own code.",
      "cta.title": "Fixing the flagged items by hand?",
      "cta.summary": "Optional: want these findings written up?",
      "cta.body": "A written report reads the same rules against your code and returns a table: file:line, when it breaks, what it costs, priority P1-P3, and a fix example for each item. Delivered by SM Lab. The free scan tells you what it found; the report tells you why it breaks and in what order to fix it.",
      "cta.primary_label": "Get the written report - $6.99",
      "cta.primary_url": "https://smlabai.gumroad.com/l/ai-code-audit-40?utm_source=prelaunch_check&utm_medium=result&utm_campaign=9ho",
      "cta.alt_label": "Korean readers: Kmong review report (KRW 49,000)",
      "cta.alt_url": "https://kmong.com/gig/895198?utm_source=prelaunch_check&utm_medium=result&utm_campaign=7ho",
      "cta.entry_label": "Your scan flagged {n} items - the 40-point checklist lists them in fix order (Korean PDF, KRW 7,000)",
      "cta.entry_url": "https://kmong.com/gig/895220?utm_source=prelaunch_check&utm_medium=result&utm_campaign=8ho",
      "cta.note": "Neither is a security audit or a guarantee. The scan is free and stays free - the report is for the cases where you want the write-up and the fix examples.",
      "band.good": "Ready for a soft launch",
      "band.mid": "Fix the red ones before anyone sees it",
      "band.bad": "Do not put a stranger in front of this yet",
      "err.toobig": "That is a lot of code. Scanning up to 600 files.",
      "err.noext": "No source files found in that selection (JavaScript, TypeScript, Python, SQL, HTML, config)."
    },
    ko: {
      "nav.checklist": "10항목 체크리스트",
      "nav.how": "이렇게 동작합니다",
      "hero.eyebrow": "무료 · 브라우저에서 실행 · 가입 없음",
      "hero.h1": "AI가 짠 앱은 돌아갑니다.<br>첫 사용자를 견딜까요?",
      "hero.lead": "출시하려는 폴더를 그대로 떨궈 넣으세요. 2분쯤 뒤에 실제로 문제가 되는 것만 나옵니다: 새어 나간 키, 문자열로 조립한 SQL, 합계에서 빠진 세금, 재시도로 두 번 결제된 돈, 타임아웃 없는 요청. 분석은 사용자 컴퓨터 안에서만 돌아가고 <b>코드는 어디로도 전송되지 않습니다</b>.",
      "hero.local": "<b>로컬 실행:</b> 떨궈 넣거나 붙여넣은 코드는 이 브라우저 탭 안에서만 읽습니다. 서버로 전송되지 않고, 업로드 단계도 없습니다.",
      "hero.newtab": "게시물이나 채팅 앱 안에서 열었다면 그 미리보기 화면에서는 파일 선택이 막힐 수 있습니다 — <a href=\"https://rapperism.github.io/ai-code-prelaunch-check/\" target=\"_blank\" rel=\"noopener\">새 탭에서 열기 &#8599;</a>",
      "embed.text": "지금 이 도구가 다른 페이지 안에 들어간 채로 열려 있습니다. 브라우저는 이런 미리보기 틀 안에서 폴더 선택과 끌어다 놓기를 막는 경우가 많아 검사가 시작되지 않을 수 있습니다. 새 탭에서 열면 평소처럼 동작합니다.",
      "embed.btn": "새 탭에서 열기",
      "drop.title": "프로젝트 폴더를 여기에 떨궈 넣으세요",
      "drop.sub": "또는",
      "drop.dir": "폴더 선택",
      "drop.files": "파일 선택",
      "drop.note": "node_modules·.git·dist·압축된 파일은 건너뜁니다. 2MB를 넘는 파일은 앞쪽 2MB까지만 읽습니다. 아무것도 이 페이지를 떠나지 않습니다.",
      "drop.real": "연결할 저장소도, 설치할 것도 없습니다. 컴퓨터의 폴더를 고르거나 파일 몇 개를 고르면 이 탭 안에서 읽습니다.",
      "demo.btn": "준비된 프로젝트가 없나요? 데모 앱으로 돌려보기",
      "how.h1": "무엇을 보나",
      "cat.secrets": "비밀키",
      "cat.secrets.d": "환경변수가 아니라 코드에 붙여넣은 키·토큰·개인 키.",
      "cat.data": "데이터·SQL",
      "cat.data.d": "문자열로 조립한 쿼리, 약한 비밀번호 해시, 상한 없는 목록 조회.",
      "cat.money": "돈",
      "cat.money.d": "부동소수점 합계, 계산만 하고 더하지 않은 세금, 읽고 다시 쓰는 재고, 재시도로 두 번 나가는 결제.",
      "cat.errors": "실패 처리",
      "cat.errors.d": "비어 있는 catch, 타임아웃 없는 요청, 끝없는 재시도.",
      "cat.logs": "로그·내보내기",
      "cat.logs.d": "요청 본문을 평문으로 남긴 로그, 엑셀에서 수식으로 실행되는 CSV/XLSX 셀.",
      "how.honest": "보안 감사나 보증이 아니라, 판단을 얹은 패턴 매칭입니다. 모든 지적은 파일과 줄을 함께 보여주니 직접 확인하세요. 코드를 읽기만 하고 실행하지는 않습니다.",
      "footer.left": 'SM Lab이 <a href="https://app.merryshipmas.com" rel="noopener">Merry Shipmas</a> 2026을 위해 만들었습니다. 무료, 계정 없음, 업로드 없음.',
      "footer.checklist": "손으로 직접 점검하시겠어요? 10항목 체크리스트",

      "scan.reading": "파일을 읽는 중…",
      "scan.scanning": "검사하는 중…",
      "res.score": "출시 전 점수",
      "res.score_how": "점수 계산: 100에서 P1 하나당 9점, P2당 3점, P3당 1점을 빼고 0 아래로는 내려가지 않습니다. P1 하나가 9점입니다.",
      "res.files": "개 파일",
      "res.lines": "줄",
      "res.skipped": "건너뜀",
      "res.truncated": "{n}개 파일은 2MB를 넘어 앞쪽 2MB까지만 검사했습니다.",
      "res.none": "이 룰셋에서는 지적이 없습니다. 안전하다는 뜻은 아닙니다 — 찾는 패턴이 없다는 뜻입니다. 낯선 사람이 처음 만질 파일 두 개는 직접 읽어보고, 한 사람에게 실제로 써보게 하세요.",
      "res.p1": "출시 전에 고치세요",
      "res.p2": "남이 의존하기 전에 고치세요",
      "res.p3": "정리하면 좋습니다",
      "res.first": "먼저 고칠 것",
      "res.at": "줄",
      "res.show": "위치",
      "res.again": "다른 프로젝트 검사하기",
      "res.copy": "요약 복사",
      "res.download": "리포트 내려받기",
      "res.copied": "복사했습니다.",
      "res.report_title": "출시 전 리포트",
      "res.demo_note": "데모 프로젝트 — 실제로 나오는 실수를 심어둔 파일 두 개입니다.",
      "res.disclaimer": "휴리스틱 검사이지 감사가 아닙니다. 패턴은 양쪽으로 틀릴 수 있습니다: 지적마다 파일에서 직접 확인하고, 초록 점수를 안전으로 받아들이지 마세요.",
      "res.partial": "룰·파일당 3건까지만 표시합니다. 더 있을 수 있습니다.",
      "fp.show": "수정 예시 보기",
      "fp.hide": "수정 예시 숨기기",
      "fp.before": "고치기 전",
      "fp.after": "고친 뒤",
      "fp.nocode": "이 항목은 기계적으로 바꿀 수 없습니다. 지적을 읽고 위에 적힌 방법대로 직접 고치세요.",
      "cta.title": "걸린 항목을 직접 고치기 어렵다면",
      "cta.summary": "필요한 분만: 이 지적들을 문서로 정리해 드립니다",
      "cta.body": "같은 기준으로 코드를 다시 읽어 파일:줄 · 발생 조건 · 영향 · 우선순위(P1~P3) 표로 정리하고, 항목마다 수정 예제를 붙인 리포트를 드립니다. 크몽에서 SM Lab이 납품하며 STANDARD 49,000원 · 납기 1일 · 재검토 1회입니다. 무료 검사는 걸린 것만 짚고, 리포트는 왜 터지는지와 고치는 순서까지 다룹니다.",
      "cta.primary_label": "검수 리포트 보기 (49,000원)",
      "cta.primary_url": "https://kmong.com/gig/895198?utm_source=prelaunch_check&utm_medium=result&utm_campaign=7ho",
      "cta.alt_label": "English checklist PDF ($6.99)",
      "cta.alt_url": "https://smlabai.gumroad.com/l/ai-code-audit-40?utm_source=prelaunch_check&utm_medium=result&utm_campaign=9ho",
      "cta.entry_label": "지금 결과에서 걸린 항목 {n}개 → 닫는 순서는 클로드 코드 검수 체크리스트 40에 있습니다 (7,000원)",
      "cta.entry_url": "https://kmong.com/gig/895220?utm_source=prelaunch_check&utm_medium=result&utm_campaign=8ho",
      "cta.note": "보안 감사나 보증이 아닙니다. 무료 검사는 계속 무료이고, 리포트는 정리된 문서와 수정 예제가 필요할 때만 쓰시면 됩니다.",
      "band.good": "조용히 공개해도 될 상태",
      "band.mid": "빨간 것부터 고치고 보여주세요",
      "band.bad": "아직 낯선 사람에게 보여주지 마세요",
      "err.toobig": "코드가 많습니다. 최대 600개 파일까지 검사합니다.",
      "err.noext": "선택한 것에서 소스 파일을 찾지 못했습니다(JavaScript·TypeScript·Python·SQL·HTML·설정)."
    }
  };

  var lang = "en";
  try {
    var saved = localStorage.getItem("plc.lang");
    if (saved === "ko" || saved === "en") lang = saved;
    else if ((navigator.language || "").toLowerCase().indexOf("ko") === 0) lang = "ko";
  } catch (e) { lang = "en"; }

  function t(key) {
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

  function applyLang(next) {
    lang = next;
    try { localStorage.setItem("plc.lang", next); } catch (e) {}
    document.documentElement.lang = next === "ko" ? "ko" : "en";
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute("data-i18n");
      nodes[i].innerHTML = t(k);
    }
    var btns = document.querySelectorAll("[data-lang]");
    for (var j = 0; j < btns.length; j++) {
      btns[j].classList.toggle("on", btns[j].getAttribute("data-lang") === next);
    }
    if (lastResult) render(lastResult);
  }

  /* ---------------- file selection ---------------- */

  var Engine = window.Engine;
  var keep = Engine.keep;
  var MAX_FILES = Engine.MAX_FILES;
  var MAX_BYTES = Engine.MAX_BYTES;
  var MAX_TOTAL = Engine.MAX_TOTAL;

  function readEntry(entry, prefix, out, budget) {
    return new Promise(function (resolve) {
      if (out.length >= MAX_FILES || budget.total >= MAX_TOTAL) return resolve();
      if (entry.isFile) {
        var path = prefix + entry.name;
        if (!keep(path)) return resolve();
        entry.file(function (file) {
          var truncated = file.size > MAX_BYTES;
          budget.total += Math.min(file.size, MAX_BYTES);
          var blob = truncated ? file.slice(0, MAX_BYTES) : file;
          var fr = new FileReader();
          fr.onload = function () {
            out.push({ path: path, text: String(fr.result || ""), truncated: truncated });
            resolve();
          };
          fr.onerror = function () { resolve(); };
          fr.readAsText(blob);
        }, function () { resolve(); });
      } else if (entry.isDirectory) {
        var reader = entry.createReader();
        var all = [];
        (function next() {
          reader.readEntries(function (entries) {
            if (!entries.length) {
              return all.reduce(function (p, e) {
                return p.then(function () { return readEntry(e, prefix + entry.name + "/", out, budget); });
              }, Promise.resolve()).then(resolve);
            }
            all = all.concat(Array.prototype.slice.call(entries));
            next();
          }, function () { resolve(); });
        })();
      } else {
        resolve();
      }
    });
  }

  function collectFromInput(fileList) {
    var out = [];
    var budget = { total: 0 };
    var arr = Array.prototype.slice.call(fileList);
    return arr.reduce(function (p, file) {
      return p.then(function () {
        if (out.length >= MAX_FILES || budget.total >= MAX_TOTAL) return;
        var path = file.webkitRelativePath || file.name;
        if (!keep(path)) return;
        var truncated = file.size > MAX_BYTES;
        budget.total += Math.min(file.size, MAX_BYTES);
        var blob = truncated ? file.slice(0, MAX_BYTES) : file;
        return blob.text().then(function (text) { out.push({ path: path, text: text, truncated: truncated }); });
      });
    }, Promise.resolve()).then(function () { return out; });
  }

  /* ---------------- scan ---------------- */

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function scan(files) { return Engine.scan(files, RULES); }
  var score = Engine.score;
  var band = Engine.band;

  /* ---------------- render ---------------- */

  var lastResult = null;
  var resultsEl = document.getElementById("results");

  function render(result) {
    lastResult = result;
    var fs = result.findings;
    var s = score(fs);
    var b = band(s);
    var p1 = fs.filter(function (f) { return f.rule.sev === 1; });
    var p2 = fs.filter(function (f) { return f.rule.sev === 2; });
    var p3 = fs.filter(function (f) { return f.rule.sev === 3; });

    var first = fs.slice().sort(function (a, c) { return a.rule.sev - c.rule.sev; }).slice(0, 3);

    function group(label, list) {
      if (!list.length) return "";
      var ids = [];
      list.forEach(function (f) { if (ids.indexOf(f.rule.id) === -1) ids.push(f.rule.id); });
      var html = '<h3 class="sev sev' + list[0].rule.sev + '">' + esc(label) + ' <small>' + list.length + '</small></h3>';
      ids.forEach(function (id) {
        var rule = list.filter(function (f) { return f.rule.id === id; })[0].rule;
        var hits = list.filter(function (f) { return f.rule.id === id; });
        html += '<details class="finding"><summary><span class="dot sev' + rule.sev + '"></span>' +
          '<span class="ft">' + esc(rule.t[lang].title) + '</span><span class="count">' + hits.length + '</span></summary>' +
          '<p class="why">' + rule.t[lang].why + '</p>' +
          '<p class="fix"><b>' + (lang === "ko" ? "고치는 법" : "Fix") + '</b> ' + rule.t[lang].fix + '</p>' +
          (window.FixPreview ? window.FixPreview.html(hits[0], t, id) : '') +
          '<ul class="hits">' + hits.map(function (h) {
            return '<li><code>' + esc(h.path) + ':' + h.line + '</code>' +
              (h.snippet ? '<pre>' + esc(h.snippet) + '</pre>' : '') + '</li>';
          }).join("") + '</ul></details>';
      });
      return html;
    }

    var html = '' +
      '<div class="card score-card ' + b.cls + '">' +
        '<div class="score-num">' + s + '<span>/100</span></div>' +
        '<div class="score-meta"><b>' + esc(t(b.key)) + '</b>' +
          '<p>' + result.files + ' ' + esc(t("res.files")) + ' · ' + result.lines.toLocaleString() + ' ' + esc(t("res.lines")) +
          (result.demo ? ' · ' + esc(t("res.demo_note")) : '') + '</p>' +
          '<p class="tally"><span class="sev1">P1 ' + p1.length + '</span> <span class="sev2">P2 ' + p2.length + '</span> <span class="sev3">P3 ' + p3.length + '</span></p>' +
          '<p class="score-how">' + esc(t("res.score_how")) + '</p>' +
          (result.truncated ? '<p class="score-how">' + esc(t("res.truncated").replace("{n}", String(result.truncated))) + '</p>' : '') +
        '</div>' +
      '</div>';

    if (fs.length) {
      html += '<div class="card"><h2>' + esc(t("res.first")) + '</h2><ol class="first">' +
        first.map(function (f) {
          return '<li><b>' + esc(f.rule.t[lang].title) + '</b><code>' + esc(f.path) + ':' + f.line + '</code>' +
            (window.FixPreview ? window.FixPreview.html(f, t, 'first') : '') + '</li>';
        }).join("") + '</ol>' +
        '<p class="disclaimer">' + esc(t("res.disclaimer")) + '</p></div>';
      html += '<div class="card">' + group(t("res.p1"), p1) + group(t("res.p2"), p2) + group(t("res.p3"), p3) +
        '<p class="disclaimer">' + esc(t("res.partial")) + '</p></div>';
    } else {
      html += '<div class="card"><p>' + esc(t("res.none")) + '</p><p class="disclaimer">' + esc(t("res.disclaimer")) + '</p></div>';
    }

    html += '<div class="card actions">' +
      '<button type="button" class="btn primary" id="btnAgain">' + esc(t("res.again")) + '</button>' +
      '<button type="button" class="btn" id="btnCopy">' + esc(t("res.copy")) + '</button>' +
      '<button type="button" class="btn" id="btnReport">' + esc(t("res.download")) + '</button>' +
      '</div>';

    /* Optional paid follow-up. Folded and placed after the free result and its actions so the
       scan reads as a free audit, not a funnel: it is only opened by someone who asks for it. */
    if (fs.length) {
      html += '<details class="card upsell">' +
        '<summary>' + esc(t("cta.summary")) + '</summary>' +
        '<div class="upsell-body">' +
          '<h2>' + esc(t("cta.title")) + '</h2>' +
          '<p>' + esc(t("cta.body")) + '</p>' +
          '<p class="cta-actions">' +
            '<a class="btn" href="' + esc(t("cta.primary_url")) + '" target="_blank" rel="noopener">' + esc(t("cta.primary_label")) + '</a>' +
            '<a class="btn" href="' + esc(t("cta.alt_url")) + '" target="_blank" rel="noopener">' + esc(t("cta.alt_label")) + '</a>' +
          '</p>' +
          '<p class="cta-entry"><a href="' + esc(t("cta.entry_url")) + '" target="_blank" rel="noopener">' + esc(t("cta.entry_label").replace("{n}", String(fs.length))) + '</a></p>' +
          '<p class="disclaimer">' + esc(t("cta.note")) + '</p>' +
        '</div></details>';
    }

    resultsEl.innerHTML = html;
    resultsEl.hidden = false;
    if (window.FixPreview) window.FixPreview.wire(resultsEl, t);
    resultsEl.scrollIntoView({ behavior: "smooth", block: "start" });

    document.getElementById("btnAgain").addEventListener("click", function () {
      resultsEl.hidden = true;
      resultsEl.innerHTML = "";
      lastResult = null;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.getElementById("btnCopy").addEventListener("click", function () {
      var txt = summaryText(result, s, b);
      navigator.clipboard.writeText(txt).then(function () {
        var el = document.getElementById("btnCopy");
        var old = el.textContent;
        el.textContent = t("res.copied");
        setTimeout(function () { el.textContent = old; }, 1600);
      });
    });
    document.getElementById("btnReport").addEventListener("click", function () {
      downloadReport(result, s, b);
    });
  }

  function summaryText(result, s, b) {
    var p1 = result.findings.filter(function (f) { return f.rule.sev === 1; }).length;
    var p2 = result.findings.filter(function (f) { return f.rule.sev === 2; }).length;
    var p3 = result.findings.filter(function (f) { return f.rule.sev === 3; }).length;
    var head = (lang === "ko" ? "출시 전 점검 — " : "Pre-launch check — ") + s + "/100 · " + t(b.key);
    var body = result.findings.slice(0, 12).map(function (f) {
      return "• [" + f.rule.sev + "] " + f.rule.t[lang].title + " (" + f.path + ":" + f.line + ")";
    }).join("\n");
    return head + "\nP1 " + p1 + " · P2 " + p2 + " · P3 " + p3 + "\n" + body +
      "\n" + "https://rapperism.github.io/ai-code-prelaunch-check/";
  }

  function downloadReport(result, s, b) {
    var f = result.findings;
    var rows = f.map(function (x) {
      return "<tr><td class='sev" + x.rule.sev + "'>P" + x.rule.sev + "</td><td>" + esc(x.rule.t.en.title) +
        "</td><td><code>" + esc(x.path) + ":" + x.line + "</code></td><td><pre>" + esc(x.snippet) + "</pre></td></tr>";
    }).join("");
    var html = "<!DOCTYPE html><html><head><meta charset='utf-8'><title>" + esc(t("res.report_title")) + "</title>" +
      "<style>body{font:15px/1.5 system-ui,sans-serif;max-width:960px;margin:40px auto;padding:0 20px;color:#111}" +
      "h1{font-size:24px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:8px;vertical-align:top;text-align:left}" +
      "code,pre{font:12px/1.4 ui-monospace,monospace;white-space:pre-wrap;margin:0}.sev1{color:#b42318;font-weight:700}.sev2{color:#b54708}.sev3{color:#475467}" +
      "</style></head><body><h1>" + esc(t("res.report_title")) + " — " + s + "/100</h1>" +
      "<p>" + esc(t(b.key)) + " · " + result.files + " files · " + result.lines + " lines · " + new Date().toISOString().slice(0, 10) + "</p>" +
      "<p style='color:#b42318'><b>" + esc(t("res.disclaimer")) + "</b></p>" +
      "<table><thead><tr><th>Sev</th><th>Finding</th><th>Where</th><th>Code</th></tr></thead><tbody>" + rows + "</tbody></table>" +
      "<p style='margin-top:32px;color:#667085'>Generated by Pre-launch Check · rapperism.github.io/ai-code-prelaunch-check</p></body></html>";
    var blob = new Blob([html], { type: "text/html" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "prelaunch-report-" + new Date().toISOString().slice(0, 10) + ".html";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  /* ---------------- wiring ---------------- */

  var drop = document.getElementById("drop");
  var pickerFiles = document.getElementById("pickerFiles");
  var pickerDir = document.getElementById("pickerDir");

  function runOn(files) {
    if (!files || !files.length) {
      resultsEl.hidden = false;
      resultsEl.innerHTML = '<div class="card"><p>' + esc(t("err.noext")) + '</p></div>';
      return;
    }
    resultsEl.hidden = false;
    resultsEl.innerHTML = '<div class="card"><p>' + esc(t("scan.scanning")) + '</p></div>';
    setTimeout(function () {
      try {
        var r = scan(files);
        render({ findings: r.findings, files: r.files, lines: r.lines, demo: false,
          truncated: files.filter(function (f) { return f.truncated; }).length });
      } catch (err) {
        resultsEl.innerHTML = '<div class="card"><p>' + esc("Scan failed: " + (err && err.message ? err.message : String(err))) + '</p></div>';
      }
    }, 30);
  }

  document.getElementById("btnDir").addEventListener("click", function () { pickerDir.click(); });
  document.getElementById("btnFiles").addEventListener("click", function () { pickerFiles.click(); });
  function bindPicker(el) {
    var handler = function () {
      if (!el.files || !el.files.length) return;
      collectFromInput(el.files).then(runOn).catch(function (err) {
        resultsEl.hidden = false;
        resultsEl.innerHTML = '<div class="card"><p>' + esc("Could not read those files: " + (err && err.message ? err.message : String(err))) + '</p></div>';
      });
    };
    el.addEventListener("change", handler);
    el.addEventListener("input", handler);
  }
  bindPicker(pickerDir);
  bindPicker(pickerFiles);

  document.getElementById("btnDemo").addEventListener("click", function () {
    var r = scan(window.PRELAUNCH_DEMO.map(function (f) { return { path: f.path, text: f.text }; }));
    render({ findings: r.findings, files: r.files, lines: r.lines, demo: true });
  });

  ["dragenter", "dragover"].forEach(function (ev) {
    drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); });
  });
  drop.addEventListener("drop", function (e) {
    var items = e.dataTransfer && e.dataTransfer.items;
    if (!items || !items.length) return;
    var out = [];
    var budget = { total: 0 };
    var chain = Promise.resolve();
    Array.prototype.forEach.call(items, function (item) {
      var entry = item.webkitGetAsEntry && item.webkitGetAsEntry();
      if (!entry) return;
      chain = chain.then(function () { return readEntry(entry, "", out, budget); });
    });
    chain.then(function () { runOn(out); });
  });

  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () { applyLang(b.getAttribute("data-lang")); });
  });

  /* Framed previews (a hackathon card, a chat app): browsers often block folder picks and
     drag-and-drop inside an iframe, so say it before the visitor wonders why nothing starts. */
  var banner = document.getElementById("embedBanner");
  if (banner) {
    var framed = false;
    try { framed = window.self !== window.top; } catch (e) { framed = true; }
    if (framed) {
      document.body.classList.add("embedded");
      banner.hidden = false;
    }
  }

  applyLang(lang);
})();
