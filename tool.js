/* 11호 — AI 코드 출시 전 자가진단 웹툴 v1
 * 항목 출처: 9호 Lite(무료판) 10항목 그대로 (9호 40항목 중 ★14 → Lite 10항목)
 * 새 항목을 만들지 않는다. 배포 전에는 공개하지 않는다.
 */
var ITEMS = [
  { code: "A1", group: "A. 실행", title: "빈 폴더에서 그대로 돌아간다",
    hint: "내 PC에만 있는 파일을 몰래 읽고 있지는 않은지. 코드만 빈 폴더에 복사해 실행해 본다." },
  { code: "A2", group: "A. 실행", title: "존재하지 않는 라이브러리·메서드를 부르지 않는다",
    hint: "AI는 이름을 지어낸다. import를 설치된 목록과 하나씩 맞춰 보고, 모르는 함수는 검색해 본다." },
  { code: "A4", group: "A. 실행", title: "빈 값일 때 화면이 깨지지 않는다",
    hint: "행이 0건, 합계가 비었을 때를 직접 띄워 본다. None·NaN·0으로 나누기가 나오는지." },
  { code: "B2", group: "B. 실패 처리", title: "비어 있는 catch/except가 없다",
    hint: "except: pass를 검색한다. 최소한 오류 메시지는 남겨야 다음에 원인을 찾는다." },
  { code: "B4", group: "B. 실패 처리", title: "같은 재고·잔액이 두 번 빠지지 않는다",
    hint: "\"확인하고 빼기\"가 두 문장으로 나뉘어 있으면 한 문장으로. UPDATE ... WHERE stock >= ?." },
  { code: "C1", group: "C. 보안", title: "SQL은 전부 파라미터로 묶었다",
    hint: "문자열 연결·f-string으로 만든 SQL을 찾는다. 하나라도 있으면 주입 위험." },
  { code: "C2", group: "C. 보안", title: "키·비밀번호가 소스에 없다",
    hint: "저장소 전체에서 sk-, password, secret, token을 검색한다. 나온 것은 환경변수로 옮긴다." },
  { code: "C8", group: "C. 보안", title: "비밀번호를 그대로 저장하지 않는다",
    hint: "md5·sha1 단독은 안 된다. bcrypt·scrypt·argon2." },
  { code: "D1", group: "D. 유지보수", title: "data2·temp3·aaa 같은 이름이 없다",
    hint: "3주 뒤의 내가, 그리고 나를 이어받을 사람이 읽을 파일이다. 검색해서 이름을 바꾼다." },
  { code: "D7", group: "D. 유지보수", title: "핵심 흐름 1개에 테스트가 있다",
    hint: "예: \"주문 넣기 → 다시 읽기 → 합계 확인\". 테스트 없는 기능 100개보다 이게 낫다." }
];

var BANDS = [
  { min: 9, key: "ready", label: "출시 직전 점검만 남았습니다",
    line: "10개 중 9개 이상을 통과했습니다. 남은 항목 하나와, 여기 없는 30항목(9호 전체판)만 확인하면 됩니다." },
  { min: 6, key: "half", label: "절반은 넘겼지만, 남은 게 비쌉니다",
    line: "통과하지 못한 항목부터 고치세요. 특히 C(보안)에서 걸린 항목은 사용자 데이터가 걸린 문제라 순서를 앞당기는 게 좋습니다." },
  { min: 0, key: "early", label: "지금 상태로 공개하면 첫 사용자가 먼저 발견합니다",
    line: "통과하지 못한 항목이 5개 이상입니다. 광고나 배포보다 이 목록을 먼저 지우는 게 순서입니다." }
];

var SHARE_URL = "https://rapperism.github.io/ai-code-prelaunch-check/";

function buildShareText(result) {
  var lines = [
    "AI 코드 출시 전 자가진단 — " + result.score + "/" + result.total + " 통과",
    result.band.label,
    result.failed.length
      ? "미통과: " + result.failed.map(function (it) { return it.code + " " + it.title; }).join(" / ")
      : "미통과 항목 없음",
    "무료 진단: " + SHARE_URL
  ];
  return lines.join("\n");
}

function computeResult(checkedCodes) {
  var total = ITEMS.length;
  var passed = ITEMS.filter(function (it) { return checkedCodes.indexOf(it.code) !== -1; });
  var failed = ITEMS.filter(function (it) { return checkedCodes.indexOf(it.code) === -1; });
  var score = passed.length;
  var band = BANDS.filter(function (b) { return score >= b.min; })[0];
  return { total: total, score: score, band: band, passed: passed, failed: failed };
}

if (typeof document !== "undefined") {
  (function () {
    var list = document.getElementById("items");
    var form = document.getElementById("tool");
    var out = document.getElementById("result");

    ITEMS.forEach(function (it) {
      var row = document.createElement("label");
      row.className = "item";
      row.innerHTML =
        '<input type="checkbox" value="' + it.code + '">' +
        '<span class="body"><span class="code">' + it.code + '</span>' +
        '<span class="title">' + it.title + '</span>' +
        '<span class="hint">' + it.hint + '</span></span>';
      list.appendChild(row);
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var checked = [].slice.call(list.querySelectorAll("input:checked")).map(function (i) { return i.value; });
      var r = computeResult(checked);
      var failedHtml = r.failed.length
        ? '<h3>아직 통과하지 못한 항목</h3><ul>' + r.failed.map(function (it) {
            return '<li><b>' + it.code + '</b> ' + it.title + '<br><span class="hint">' + it.hint + '</span></li>';
          }).join("") + '</ul>'
        : '<p class="allpass">10개 항목을 모두 통과했습니다. 이 점검표에 없는 항목은 9호 전체판(40항목)에 있습니다.</p>';

      out.innerHTML =
        '<div class="score ' + r.band.key + '">' +
          '<div class="num">' + r.score + ' / ' + r.total + '</div>' +
          '<div class="band">' + r.band.label + '</div>' +
          '<p>' + r.band.line + '</p>' +
        '</div>' + failedHtml +
        '<div class="cta">' +
          '<a class="primary" href="https://smlabai.gumroad.com/l/ai-code-audit-40?utm_source=diagnostic&utm_medium=web&utm_campaign=11ho" target="_blank" rel="noopener">40항목 전체 점검표 보기 ($6.99)</a>' +
          '<a href="https://smlabai.gumroad.com/l/pre-launch-check?utm_source=diagnostic&utm_medium=web&utm_campaign=11ho" target="_blank" rel="noopener">이 10항목을 PDF로 받기 (무료)</a>' +
          '<a href="https://kmong.com/gig/895198?utm_source=diagnostic&utm_medium=web&utm_campaign=11ho" target="_blank" rel="noopener">직접 검수를 맡기기 (49,000원부터, 납기 1일)</a>' +
        '</div>' +
        '<button type="button" id="copy-result" class="copy">결과 복사해서 공유하기</button>' +
        '<p class="copy-note" id="copy-note" hidden>결과를 클립보드에 복사했습니다.</p>' +
        '<p class="fine">이 진단은 브라우저 안에서만 계산되고 아무것도 전송하지 않습니다. 결과는 자가 점검이며, 결함이 없다는 보증이 아닙니다.</p>';
      out.hidden = false;
      var copyBtn = document.getElementById("copy-result");
      copyBtn.addEventListener("click", function () {
        var text = buildShareText(r);
        var note = document.getElementById("copy-note");
        function done() { if (note) { note.hidden = false; } }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
        } else {
          fallbackCopy(text, done);
        }
      });
      out.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  })();
}

function fallbackCopy(text, done) {
  var area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try { document.execCommand("copy"); } catch (e) {}
  document.body.removeChild(area);
  done();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { ITEMS: ITEMS, BANDS: BANDS, computeResult: computeResult, buildShareText: buildShareText };
}
