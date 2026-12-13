/* Pre-launch Check — rule set (v3, Merry Shipmas 2026)
 * Heuristics, not a security audit. Every rule reports file:line so a human can confirm.
 * Severity: 1 = fix before launch, 2 = fix before strangers depend on it, 3 = tidy-up.
 */
var RULES = [
  /* ---------- secrets ---------- */
  {
    id: "hardcoded-key", sev: 1, cat: "secrets",
    t: {
      en: { title: "A live-looking API key is pasted in the code",
            why: "Anything in a front-end bundle or a public repo is readable by anyone. Keys you pasted while testing are the first thing a scanner finds.",
            fix: "Move it to an environment variable, rotate the key, and make sure the client only ever holds a publishable key." },
      ko: { title: "실제 키처럼 보이는 API 키가 코드에 그대로 있습니다",
            why: "프론트엔드 번들이나 공개 저장소에 들어간 값은 누구나 읽을 수 있습니다. 테스트하다 붙여넣은 키가 가장 먼저 털립니다.",
            fix: "환경변수로 옮기고, 그 키는 폐기 후 재발급하세요. 브라우저에는 공개용 키만 두세요." }
    },
    line: /(?:sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z\-_]{30,})/
  },
  {
    id: "private-key", sev: 1, cat: "secrets",
    t: {
      en: { title: "A private key block is in the source",
            why: "A committed private key cannot be un-leaked by deleting it later; the history keeps it.",
            fix: "Remove it, regenerate the key pair, and store the private half in your host's secret manager." },
      ko: { title: "소스에 개인 키 블록이 들어 있습니다",
            why: "커밋된 개인 키는 나중에 지워도 소용없습니다. 히스토리에 남습니다.",
            fix: "삭제하고 키 쌍을 다시 만든 뒤, 개인 키는 호스팅의 시크릿 저장소에 두세요." }
    },
    line: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/
  },
  {
    id: "secret-literal", sev: 1, cat: "secrets",
    t: {
      en: { title: "A password or token is hard-coded",
            why: "AI assistants write `password: 'admin123'` into the config because it makes the demo run. It survives into production.",
            fix: "Read it from the environment, and fail loudly when it is missing instead of falling back to a default." },
      ko: { title: "비밀번호·토큰이 코드에 고정되어 있습니다",
            why: "AI는 데모가 돌아가게 하려고 `password: 'admin123'` 같은 값을 설정에 넣습니다. 그게 그대로 운영에 남습니다.",
            fix: "환경변수에서 읽고, 없으면 기본값으로 대체하지 말고 바로 실패하게 만드세요." }
    },
    line: /(?:api[-_]?key|secret|passwd|password|access[-_]?token|auth[-_]?token)\s*[:=]\s*['"][^'"\n]{6,}['"]/i,
    unlessLine: /(?:process\.env|os\.environ|import\.meta\.env|Deno\.env|\$\{[^}]+\}|example|placeholder|xxx|dummy|your[-_])/i
  },
  {
    id: "env-committed", sev: 1, cat: "secrets",
    t: {
      en: { title: "A .env file was included in the project",
            why: "If it is in the folder you deploy from, assume it is public.",
            fix: "Add .env to .gitignore, commit .env.example instead, and rotate anything that was in it." },
      ko: { title: ".env 파일이 프로젝트에 함께 들어 있습니다",
            why: "배포하는 폴더에 있다면 공개된 것으로 보세요.",
            fix: ".gitignore에 .env를 넣고 .env.example을 커밋하세요. 들어 있던 값은 전부 재발급하세요." }
    },
    file: function (f) {
      if (!/(^|\/)\.env(\.|$)/.test(f.path)) return false;
      return /[A-Z0-9_]{3,}\s*=\s*\S+/.test(f.text) ? 1 : false;
    }
  },

  /* ---------- data & SQL ---------- */
  {
    id: "sql-built", sev: 1, cat: "data",
    t: {
      en: { title: "SQL is assembled from strings",
            why: "The single most common AI-generated vulnerability: it works until a name contains a quote. Then it is an injection, or a very confusing 500.",
            fix: "Use parameters (`WHERE id = ?` / `:id`) or your ORM's query builder. Never join user text into a query." },
      ko: { title: "SQL을 문자열로 조립하고 있습니다",
            why: "AI가 만든 코드에서 가장 흔한 취약점입니다. 이름에 따옴표 하나만 들어가도 주입이 되거나 정체불명의 500이 납니다.",
            fix: "파라미터(`WHERE id = ?` / `:id`)나 ORM 쿼리 빌더를 쓰세요. 사용자 입력을 쿼리 문자열에 붙이지 마세요." }
    },
    line: /(?:SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM)[^"'`;\n]{0,160}(?:\$\{|\+\s*[a-zA-Z_'"`]|%s|%\(|\.format\()/i
  },
  {
    id: "sql-fstring", sev: 1, cat: "data",
    t: {
      en: { title: "A query is built with an f-string",
            why: "Same injection risk as string concatenation, and it reads as safe.",
            fix: "Pass values as query parameters, not as text inside the query." },
      ko: { title: "f-string으로 쿼리를 만들고 있습니다",
            why: "문자열 연결과 똑같은 주입 위험인데, 코드만 보면 안전해 보입니다.",
            fix: "값을 쿼리 문자열이 아니라 파라미터로 넘기세요." }
    },
    line: /(?:execute|executemany|raw|query)\s*\(\s*f["']/i
  },
  {
    id: "weak-password-hash", sev: 1, cat: "data",
    t: {
      en: { title: "Passwords are hashed with md5/sha1",
            why: "These are built for speed, which is exactly what a password cracker wants. Leaked hashes come back as plain text in hours.",
            fix: "Use bcrypt, scrypt or argon2 with a per-user salt." },
      ko: { title: "비밀번호를 md5/sha1로 해시하고 있습니다",
            why: "이 알고리즘은 빠르게 만드는 게 목적이라, 비밀번호 크래커가 좋아합니다. 유출되면 몇 시간 안에 평문이 나옵니다.",
            fix: "bcrypt·scrypt·argon2에 사용자별 솔트를 써서 저장하세요." }
    },
    line: /\b(?:md5|sha1)\b/i, requiresLine: /pass|pwd/i
  },
  {
    id: "no-limit", sev: 2, cat: "data",
    t: {
      en: { title: "A list query has no LIMIT",
            why: "It is fast with 20 rows and fatal with 200,000. This is the finding that shows up on launch day, not in testing.",
            fix: "Page the query (`LIMIT`/`take`) and cap it at something a screen can render." },
      ko: { title: "목록 쿼리에 LIMIT이 없습니다",
            why: "20건일 때는 빠르고 20만 건이면 죽습니다. 테스트가 아니라 출시 당일에 드러나는 문제입니다.",
            fix: "`LIMIT`/`take`로 나눠 가져오고, 한 화면이 감당할 크기로 상한을 두세요." }
    },
    file: function (f) {
      if (!/\b(?:SELECT|findMany|findAll|\.find\()\b/i.test(f.text)) return false;
      if (/\b(?:LIMIT\s+(?:\?|\d+)|limit\s*:\s*\d+|take\s*:\s*\d+|first\s*:\s*\d+|slice\(0,\s*\d+)/i.test(f.text)) return false;
      var m = f.lines.findIndex(function (l) { return /\b(?:SELECT|findMany|findAll|\.find\()\b/i.test(l); });
      return m >= 0 ? m + 1 : 1;
    }
  },
  {
    id: "n-plus-one", sev: 2, cat: "data",
    t: {
      en: { title: "A query runs inside a loop",
            why: "The page is fine for one user and takes 4 seconds for ten. Nobody notices until a real account arrives.",
            fix: "Fetch the whole set once (a join or an `IN (...)` query), then map it in memory." },
      ko: { title: "반복문 안에서 쿼리를 실행합니다",
            why: "한 명일 때는 괜찮고 열 명이면 4초가 걸립니다. 실제 계정이 들어오기 전까지는 아무도 모릅니다.",
            fix: "조인이나 `IN (...)`으로 한 번에 가져온 뒤 메모리에서 매핑하세요." }
    },
    window: function (lines, i) {
      if (!/(?:for\s*\(|\.forEach\(|for\s+[a-zA-Z_]+\s+in\s+)/.test(lines[i])) return false;
      for (var j = i; j < Math.min(lines.length, i + 8); j++) {
        if (/\b(?:await\s+)?(?:db|prisma|knex|sequelize|conn|cursor|client|connection|pool)\b[^;\n]*\.(?:query|execute|find|findOne|findMany|get|select|exec)\s*\(/i.test(lines[j])) return true;
        if (/\b(?:SELECT|INSERT|UPDATE|DELETE)\b/i.test(lines[j]) && /(?:execute|query)\s*\(/i.test(lines[j])) return true;
      }
      return false;
    }
  },

  /* ---------- money ---------- */
  {
    id: "tax-not-in-total", sev: 2, cat: "money",
    t: {
      en: { title: "Tax is calculated but the total does not include it",
            why: "A reviewer of this kind of code found the tax field filled in, displayed &mdash; and left out of the amount charged. Customers see one number and pay another.",
            fix: "Add tax into the charged amount in one place, and test the invoice against a known total." },
      ko: { title: "세금은 계산했는데 합계에 들어가지 않았습니다",
            why: "이런 코드를 리뷰하다 보면 세금 값은 채워지고 화면에도 보이는데 청구 금액에서는 빠지는 경우가 나옵니다. 고객은 본 금액과 다른 금액을 냅니다.",
            fix: "세금을 청구 금액에 더하는 계산을 한 곳에만 두고, 알려진 총액으로 청구서를 테스트하세요." }
    },
    file: function (f) {
      var t = f.text;
      if (!/(?:vat|tax|gst|consumption[-_]?tax)/i.test(t)) return false;
      var mTotal = t.match(/(?:total|amount[-_]?due|grand[-_]?total)\s*[:=]\s*([^;\n]+)/i);
      if (!mTotal) return false;
      if (/(?:vat|tax|gst)/i.test(mTotal[1])) return false;
      var i = f.lines.findIndex(function (l) { return /(?:total|amount[-_]?due|grand[-_]?total)\s*[:=]/i.test(l); });
      return i >= 0 ? i + 1 : 1;
    }
  },
  {
    id: "float-money", sev: 2, cat: "money",
    t: {
      en: { title: "Money is kept as a floating-point number",
            why: "0.1 + 0.2 is not 0.3. On a thousand invoices that is a cent per row, and someone reconciles it at month end.",
            fix: "Store cents as integers (or a decimal type); format only when displaying." },
      ko: { title: "금액을 부동소수점으로 다루고 있습니다",
            why: "0.1 + 0.2는 0.3이 아닙니다. 청구서 천 건이면 건당 1원씩 어긋나고, 월말에 누군가 맞추게 됩니다.",
            fix: "센트 단위 정수(또는 decimal 타입)로 저장하고, 표시할 때만 소수점을 만드세요." }
    },
    line: /(?:price|amount|total|subtotal|cost|balance|fee)\w*\s*[:=][^;\n]{0,40}\b\d+\.\d+/i
  },
  {
    id: "stock-rmw", sev: 1, cat: "money",
    t: {
      en: { title: "Stock or balance is read, then written back",
            why: "Two orders at the same second both read 1, both sell it. Invoice says 2, shelf has 1.",
            fix: "Do it in one statement: `UPDATE stock SET qty = qty - ? WHERE id = ? AND qty >= ?`, and check the affected rows." },
      ko: { title: "재고·잔액을 읽은 뒤 다시 써서 차감합니다",
            why: "같은 순간에 들어온 두 주문이 모두 1을 읽고 둘 다 팝니다. 청구서는 2, 선반에는 1.",
            fix: "한 문장으로 처리하세요: `UPDATE stock SET qty = qty - ? WHERE id = ? AND qty >= ?` 후 영향받은 행 수를 확인." }
    },
    file: function (f) {
      var t = f.text;
      if (!/(?:stock|qty|quantity|balance|credits?)/i.test(t)) return false;
      if (!/update\s+\w+\s+set/i.test(t)) return false;
      if (/(?:>=\s*[?:$]|>= \?|where[^;\n]*>=\s*\?)/i.test(t)) return false;
      var i = f.lines.findIndex(function (l) { return /update\s+\w+\s+set/i.test(l); });
      return i >= 0 ? i + 1 : 1;
    }
  },
  {
    id: "payment-no-idempotency", sev: 1, cat: "money",
    t: {
      en: { title: "A payment call has no idempotency key",
            why: "The user double-taps, or the client retries a timeout. The charge goes through twice and you refund by hand.",
            fix: "Send an idempotency key per order attempt, and make the order row unique on it so a retry lands on the same record." },
      ko: { title: "결제 호출에 멱등키가 없습니다",
            why: "사용자가 두 번 누르거나, 타임아웃난 요청을 클라이언트가 재시도합니다. 결제는 두 번 됩니다. 환불은 손으로 하게 됩니다.",
            fix: "결제 시도마다 멱등키를 보내고, 주문 행을 그 키에 유니크로 묶어 재시도가 같은 건에 떨어지게 하세요." }
    },
    file: function (f) {
      var t = f.text;
      if (!/(?:stripe|toss|iamport|paypal|portone|nicepay)[\s\S]{0,80}(?:create|charge|confirm)|(?:charges?|payments?|paymentIntent|payment_intent)\.create/i.test(t)) return false;
      if (/idempoten/i.test(t)) return false;
      var i = f.lines.findIndex(function (l) { return /(?:create|charge|confirm)\s*\(/i.test(l); });
      return i >= 0 ? i + 1 : 1;
    }
  },

  /* ---------- failures ---------- */
  {
    id: "empty-catch", sev: 2, cat: "errors",
    t: {
      en: { title: "An error is swallowed",
            why: "`catch {}` / `except: pass` turns a broken feature into a silent one. This is why “it works on my machine”.",
            fix: "Log the error with enough context to find it later, or let it surface." },
      ko: { title: "에러를 삼키고 있습니다",
            why: "`catch {}` / `except: pass`는 고장난 기능을 조용한 기능으로 바꿉니다. \"내 컴퓨터에선 되는데\"의 정체입니다.",
            fix: "나중에 찾을 수 있을 만큼의 맥락과 함께 기록하거나, 그대로 드러나게 두세요." }
    },
    line: /catch\s*(?:\([^)]*\))?\s*\{\s*\}|except[^:\n]*:\s*pass\b/
  },
  {
    id: "fetch-no-timeout", sev: 2, cat: "errors",
    t: {
      en: { title: "A network call has no timeout",
            why: "One slow third party and your page spins forever. Users call it “broken”, not “slow”.",
            fix: "Pass an AbortSignal with a timeout (or set `timeout` on axios) and handle the abort." },
      ko: { title: "네트워크 호출에 타임아웃이 없습니다",
            why: "외부 서비스 하나만 느려져도 화면이 영원히 돕니다. 사용자는 이걸 \"느리다\"가 아니라 \"고장\"이라고 부릅니다.",
            fix: "AbortSignal에 타임아웃을 걸거나 axios `timeout`을 지정하고, 중단을 처리하세요." }
    },
    file: function (f) {
      if (!/\bfetch\s*\(/.test(f.text)) return false;
      if (/(?:AbortSignal|AbortController|signal\s*:|timeout)/i.test(f.text)) return false;
      var i = f.lines.findIndex(function (l) { return /\bfetch\s*\(/.test(l); });
      return i >= 0 ? i + 1 : 1;
    }
  },
  {
    id: "axios-no-timeout", sev: 2, cat: "errors",
    t: {
      en: { title: "An axios call has no timeout",
            why: "axios waits forever by default. Your loading spinner is not a timeout.",
            fix: "Set `timeout` on the instance and catch the timeout error separately." },
      ko: { title: "axios 호출에 타임아웃이 없습니다",
            why: "axios는 기본값이 무한 대기입니다. 로딩 스피너는 타임아웃이 아닙니다.",
            fix: "인스턴스에 `timeout`을 지정하고, 타임아웃 에러를 따로 처리하세요." }
    },
    file: function (f) {
      if (!/axios\s*\.\s*(?:get|post|put|patch|delete|request)\s*\(/.test(f.text)) return false;
      if (/timeout/i.test(f.text)) return false;
      var i = f.lines.findIndex(function (l) { return /axios\s*\.\s*(?:get|post|put|patch|delete|request)\s*\(/.test(l); });
      return i >= 0 ? i + 1 : 1;
    }
  },
  {
    id: "retry-unbounded", sev: 3, cat: "errors",
    t: {
      en: { title: "A retry loop has no ceiling",
            why: "When the service is down, this becomes a traffic generator from your own IP.",
            fix: "Cap the attempts, add a delay that grows, and give up with a message." },
      ko: { title: "재시도에 상한이 없습니다",
            why: "서비스가 죽어 있을 때 이 코드는 내 IP에서 트래픽을 만들어내는 기계가 됩니다.",
            fix: "시도 횟수를 제한하고, 간격을 늘려가며, 포기할 때는 메시지를 남기세요." }
    },
    window: function (lines, i) {
      if (!/while\s*(?:\(\s*(?:true|1)\s*\)|True\s*:)/.test(lines[i])) return false;
      for (var j = i; j < Math.min(lines.length, i + 12); j++) {
        if (/retry|backoff|attempt|try_send|resend/i.test(lines[j])) return true;
      }
      return false;
    }
  },

  /* ---------- logs & exports ---------- */
  {
    id: "log-plaintext", sev: 1, cat: "logs",
    t: {
      en: { title: "A request body or token is written to the log",
            why: "Logs get shipped, shared and kept. A reviewer found exactly this: passwords and session data sitting in plain text in a log file.",
            fix: "Log an allow-list of fields (id, route, status), never the whole body. Redact tokens at the logger." },
      ko: { title: "요청 본문이나 토큰을 로그에 그대로 남깁니다",
            why: "로그는 수집되고 공유되고 보관됩니다. 리뷰에서 실제로 나온 지적입니다: 비밀번호와 세션 값이 로그 파일에 평문으로 남아 있었습니다.",
            fix: "필드 허용목록(id·경로·상태)만 남기고 본문 전체는 찍지 마세요. 로거 단계에서 토큰을 가리세요." }
    },
    line: /(?:console\s*\.\s*(?:log|info|debug|warn|error)|print|logger\s*\.\s*\w+|log\s*\.\s*\w+)\s*\([^)\n]*(?:req\.body|req\.headers|req\.query|request\.json\(\)|request\.body|payload|password|token|userData)/i
  },
  {
    id: "log-whole-request", sev: 2, cat: "logs",
    t: {
      en: { title: "The whole request object is logged",
            why: "Whatever a user sends ends up in your log: cookies, auth headers, addresses. You cannot un-log it.",
            fix: "Log the method, path and status. Nothing else, until you decide field by field." },
      ko: { title: "요청 객체를 통째로 로그에 남깁니다",
            why: "사용자가 보낸 것이 전부 로그에 남습니다: 쿠키, 인증 헤더, 주소. 남긴 로그는 되돌릴 수 없습니다.",
            fix: "메서드·경로·상태만 남기고, 필드는 하나씩 판단해 추가하세요." }
    },
    line: /(?:console\s*\.\s*(?:log|info|debug)|print|logger\s*\.\s*\w+)\s*\(\s*(?:req|ctx|request|event)\s*\)/
  },
  {
    id: "csv-formula", sev: 2, cat: "logs",
    t: {
      en: { title: "CSV/Excel export with no formula guard",
            why: "A cell that starts with = + - or @ runs as a formula in Excel. AI-generated exports usually skip the apostrophe that defuses it &mdash; and a customer name can carry one.",
            fix: "Prefix untrusted cells with ' (or strip a leading = + - @) when writing CSV/XLSX, and test with a name like `=1+1`." },
      ko: { title: "CSV·엑셀 내보내기에 수식 방어가 없습니다",
            why: "`=` `+` `-` `@`로 시작하는 셀은 엑셀에서 수식으로 실행됩니다. AI가 만든 내보내기는 무력화용 아포스트로피를 빠뜨리기 쉽고, 고객 이름 하나로 열립니다.",
            fix: "신뢰할 수 없는 셀 앞에 ' 를 붙이거나 시작 문자를 제거하고, `=1+1` 같은 이름으로 테스트하세요." }
    },
    file: function (f) {
      var t = f.text;
      if (!/(?:\.csv|to_csv|write_csv|csv\.writer|xlsx|exceljs|sheetjs|SpreadsheetApp)/i.test(t)) return false;
      if (/(?:apostroph|sanitiz|escapeFormula|formula[-_]?guard|startsWith\(\s*['"]?[=+\-@])/i.test(t)) return false;
      var i = f.lines.findIndex(function (l) { return /(?:\.csv|to_csv|write_csv|csv\.writer|xlsx|exceljs|SpreadsheetApp)/i.test(l); });
      return i >= 0 ? i + 1 : 1;
    }
  },

  /* ---------- general ---------- */
  {
    id: "eval", sev: 1, cat: "data",
    t: {
      en: { title: "eval / new Function / dangerouslySetInnerHTML",
            why: "It turns data into code. Fine in a prototype, a hole in a product.",
            fix: "Parse the data (JSON.parse), or render text as text. If you truly need HTML, sanitize it first." },
      ko: { title: "eval / new Function / dangerouslySetInnerHTML",
            why: "데이터를 코드로 바꿉니다. 프로토타입에서는 괜찮고 제품에서는 구멍입니다.",
            fix: "데이터는 파싱하고(JSON.parse), 텍스트는 텍스트로 그리세요. HTML이 정말 필요하면 먼저 정제하세요." }
    },
    line: /[^.\w]eval\s*\(|new\s+Function\s*\(|dangerouslySetInnerHTML/
  },
  {
    id: "cors-star", sev: 2, cat: "data",
    t: {
      en: { title: "CORS is open to every origin",
            why: "Every site on the internet can call this API with the user's cookies once someone opens it in a browser.",
            fix: "List the origins you actually serve, and send credentials only to those." },
      ko: { title: "CORS가 모든 오리진에 열려 있습니다",
            why: "누군가 브라우저에서 열면 인터넷의 모든 사이트가 사용자 쿠키로 이 API를 부를 수 있습니다.",
            fix: "실제로 서비스하는 오리진만 나열하고, 그 오리진에만 자격증명을 허용하세요." }
    },
    line: /Access-Control-Allow-Origin['"]?\s*[,:]\s*['"]\*['"]|cors\s*\(\s*\{\s*origin\s*:\s*['"]\*['"]/
  },
  {
    id: "debug-on", sev: 3, cat: "errors",
    t: {
      en: { title: "Debug mode is on",
            why: "Debug pages show stack traces, settings and sometimes the environment.",
            fix: "Drive it from the environment and default to off." },
      ko: { title: "디버그 모드가 켜져 있습니다",
            why: "디버그 화면은 스택 트레이스와 설정, 때로는 환경변수까지 보여줍니다.",
            fix: "환경변수로 제어하고 기본값을 꺼짐으로 두세요." }
    },
    line: /DEBUG\s*=\s*True|debug\s*[:=]\s*true\s*[,}]/i
  },
  {
    id: "placeholder-name", sev: 3, cat: "errors",
    t: {
      en: { title: "Placeholder names left in the code",
            why: "`data2`, `temp3`, `aaa` are how a file becomes unreadable in three weeks. It is also how a bug hides.",
            fix: "Rename by what the value is: `retryCount`, `invoiceTotal`." },
      ko: { title: "임시 이름이 그대로 남아 있습니다",
            why: "`data2`, `temp3`, `aaa`는 3주 뒤에 파일을 못 읽게 만듭니다. 버그가 숨는 자리이기도 합니다.",
            fix: "값이 무엇인지로 이름을 바꾸세요: `retryCount`, `invoiceTotal`." }
    },
    line: /(?:const|let|var|def|function)\s+(?:data\d+|temp\d+|aaa|asdf|foo|bar)\b/
  },
  {
    id: "todo-left", sev: 3, cat: "errors",
    t: {
      en: { title: "TODO/FIXME left at the launch line",
            why: "Half of these are the real bug. The other half are lies that make the next reader trust the code.",
            fix: "Turn each into an issue, or delete it before you ship." },
      ko: { title: "출시 직전에 TODO/FIXME가 남아 있습니다",
            why: "절반은 진짜 버그입니다. 나머지 절반은 다음 사람이 코드를 믿게 만드는 거짓말입니다.",
            fix: "이슈로 옮기거나, 지우고 출시하세요." }
    },
    line: /(?:TODO|FIXME|HACK)\b[: ]/
  }
];

if (typeof module !== "undefined") { module.exports = RULES; }
