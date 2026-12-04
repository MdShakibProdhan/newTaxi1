OFFLINE READY: YES — Zero outbound non-loopback network requests occur at runtime; all Supabase calls are intercepted by assets/offline-supabase.js and all assets, fonts, SVGs, and course data load locally from 127.0.0.1.

# Offline-Readiness Audit (`OFFLINE_AUDIT.md`)

**Audit Date:** 2026-12-04  
**Workspace:** `/home/shakib/Desktop/New Rules Taxi/edu.taxischoolfinland.fi`  
**Scope:** Phases A–H static, runtime, resource, content, server, dependency, and Chrome airplane-mode verification (`--host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"`).

---

## 1. Executive Summary

**Overall Result:** **PASS WITH WARNINGS**

- **BLOCKER (0):** Zero blocking offline defects exist — no runtime network call reaches a non-loopback host, no external asset or CDN script is loaded, and all 31 SVG diagrams, 5 local WOFF2 fonts, and `data/course-data.json` exist and load locally.
- **REVIEW (5):** Five items require awareness or defensive hardening: Supabase host literals intercepted by `window.fetch`, unpatched global `XMLHttpRequest`/`WebSocket` constructors (proven uninvoked statically and at runtime), the `origFetch` pass-through branch in `assets/offline-supabase.js`, the dead-code Vite preload helper `$D` in `assets/index-BMuUUcLl.js`, and non-executable `https://` documentation strings inside `PROJECT_BLUEPRINT.md`.
- **SAFE (71):** All 11 local `./` asset/script/font/preload references in `index.html`, `assets/fonts/fonts.css`, `assets/offline-supabase.js`, and `assets/index-BMuUUcLl.js`, all `127.0.0.1`/`localhost` references, all 31 local `.svg` W3C XML namespaces + `assets/index-BMuUUcLl.js` XML/math/React/GitHub/Sentry/Cloudflare/Stripe static strings, and all Phase C–G checks pass cleanly offline.

---

## 2. Phase Results Summary Table

| Phase | Result | Evidence Pointer |
| --- | --- | --- |
| **Phase A — Static Source Scan** | PASS (with REVIEW hits) | `index.html:8-15`, `assets/offline-supabase.js:4,71-72,577-584`, `assets/index-BMuUUcLl.js:L33,L37,L71,L73,L79,L96,L305`, `serve.py:122` |
| **Phase B — Runtime Interception Proof** | PASS | `assets/offline-supabase.js:4,577-584`; CDP run (`task-392`): `NON-LOOPBACK REQUESTS: 0 []`, `FAILED REQUESTS: 0 []`, `CONSOLE ERRORS: 0 []` |
| **Phase C — Local Resource Completeness** | PASS | `data/course-data.json` valid (`python3 -m json.tool` & `JSON.parse`), `Missing SVGs: []` (31/31), 5/5 `.woff2`, banner, CSS/JS present |
| **Phase D — Content-Level Offline Check** | PASS | `D.1` `course-data.json` `http(s)://` hits: `0`; `D.2` `materials/*.md` `http(s)://` hits: `0`; `D.3` `index.html`: all tags `./` relative |
| **Phase E — Server-Side Surface** | PASS | `serve.py:3-9` stdlib-only imports; `serve.py:114` binds `127.0.0.1`; zero `urllib`/`requests`/`subprocess` |
| **Phase F — Dependency Surface** | PASS | `Found manifests: []`; all libraries bundled in `assets/index-BMuUUcLl.js`; fonts loaded from `./assets/fonts/font_*.woff2` (`fonts.css:8,18,28,37`) |
| **Phase G — Airplane-Mode Test** | PASS | Headless Chrome with `--host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"` across all 13 routes & 7 flows: 0 failures, 0 alerts, `0/368` clean state |
| **Phase H — Regression Guard** | PASS | `./audit.sh` created & executed (`Static audit checks passed.`, `Airplane-mode audit passed across all 7 routes`) |

---

## 3. Consolidated BLOCKER List

*None — **0 BLOCKERs** found.*

---

## 4. Consolidated REVIEW List

| # | File & Line | Finding / Snippet | Why Review & Interception / Unreachability Evidence | Suggested Hardening (Not Applied) |
| --- | --- | --- | --- | --- |
| R1 | `assets/index-BMuUUcLl.js:L96:61586` & `assets/offline-supabase.js:4` | `FL("https://ehqhajykskqaejglrgrv.supabase.co", ...)` | Works offline solely because `assets/offline-supabase.js:580` checks `if (urlStr.startsWith(SUPABASE_HOST))` and routes all `/auth/v1/*`, `/rest/v1/*`, and `/rest/v1/rpc/*` calls to `handleSupabaseRequest()`. Verified `0` Supabase network requests escaped in Phase B.3 / Phase G. | Keep `offline-supabase.js` loaded before `index-BMuUUcLl.js` (`index.html:12-13`). |
| R2 | `assets/index-BMuUUcLl.js:L71:295743`, `L73:309893`, `L79:352428` & `assets/offline-supabase.js:577-584` | Bundled `@supabase/realtime-js` contains `WebSocket`, `XMLHttpRequest` (`Ad.request`), and `new Worker`. `offline-supabase.js` overrides only `window.fetch`. | Code reading confirms app code (`pos >= 500000`) has `0` `channel(` calls, `0` `storage.` calls, `0` `sendBeacon`, and `0` `EventSource` hits (`SupabaseClient` only invokes `this.realtime.setAuth()`). Phase B.3/G execution confirms `0` WS/XHR requests occur. | Add defensive `window.XMLHttpRequest` / `window.WebSocket` guards in `offline-supabase.js` throwing on non-loopback hosts. |
| R3 | `assets/offline-supabase.js:583` | `return origFetch(input, init);` | Non-Supabase fetches fall through to native `fetch`. Currently only same-origin `./data/course-data.json?v=3` (`line 71-72`) uses `origFetch`, but future off-host URLs would attempt outbound requests unless blocked. | Reject any `urlObj.hostname` not in `{"127.0.0.1", "localhost", "::1"}` before calling `origFetch`. |
| R4 | `assets/index-BMuUUcLl.js:L96:112112-112656` | `$D=function(e){return"/"+e}` inside Vite dynamic import preloader `FD` | Uses root-relative `"/"+e` rather than `./` if dynamic chunk preloading runs; provably unreachable because `FD` is only called inside `WF` (`@613989`, linear-course certificate PDF export when `certificate_no != null`). | None required for `koeharjoittelu` trainer course. |
| R5 | `PROJECT_BLUEPRINT.md:54,175,534,541` | Documentation text mentioning `https://edu.taxischoolfinland.fi` and `fonts.googleapis.com` | Non-executable Markdown documentation only (`SAFE` at runtime, listed here per literal Class S/D rule). | No runtime action required. |

---

## 5. Phase A — Static Source Scan Findings

Scanned all text files (`.html`, `.js`, `.css`, `.py`, `.sh`, `.md`, `.json`, `.svg`), excluding `__pycache__/` and binary media (`.woff2`, `.jpg`, `.png`, `.ico`).

| File | Line | Snippet (≤120 chars) | Class | Loopback? | Verdict | Note |
| --- | --- | --- | --- | --- | --- | --- |
| `index.html` | 8 | `<link rel="icon" href="./favicon.ico" sizes="any" />` | S | Y (relative) | SAFE | Local file verified |
| `index.html` | 9 | `<link rel="apple-touch-icon" href="./apple-touch-icon.png" />` | S | Y (relative) | SAFE | Local file verified |
| `index.html` | 10 | `<link rel="stylesheet" href="./assets/fonts/fonts.css?v=3" />` | S | Y (relative) | SAFE | Local font CSS |
| `index.html` | 11 | `<link rel="preload" as="fetch" crossorigin href="./data/course-data.json?v=3" />` | P, S | Y (relative) | SAFE | Preloads local JSON |
| `index.html` | 12 | `<script src="./assets/offline-supabase.js?v=3"></script>` | S | Y (relative) | SAFE | Preload shim |
| `index.html` | 13 | `<script type="module" crossorigin src="./assets/index-BMuUUcLl.js?v=3"></script>` | S | Y (relative) | SAFE | Local SPA bundle |
| `index.html` | 14 | `<link rel="stylesheet" crossorigin href="./assets/index-BOrnga2C.css?v=3">` | S | Y (relative) | SAFE | Local Tailwind CSS |
| `index.html` | 15 | `<link rel="stylesheet" href="./assets/design-system.css?v=1">` | S | Y (relative) | SAFE | Local design overrides |
| `assets/fonts/fonts.css` | 8,18,28,37,46,55,64,73,82,91,100,109,118 | `src: url(./font_0.woff2) format('woff2');` (fonts `font_0`..`font_4`) | S | Y (relative) | SAFE | 5 local WOFF2 files |
| `assets/offline-supabase.js` | 4 | `const SUPABASE_HOST = "https://ehqhajykskqaejglrgrv.supabase.co";` | S, D | N | REVIEW | Match target for fetch interceptor (R1) |
| `assets/offline-supabase.js` | 71–72 | `const dataUrl = new URL("./data/course-data.json?v=3", window.location.href).href; dbPromise = origFetch(dataUrl)` | R, S | Y (relative) | SAFE | Loads local JSON via same-origin URL |
| `assets/offline-supabase.js` | 583 | `return origFetch(input, init);` | R | N (fallback) | REVIEW | Unfiltered fallback for non-Supabase URLs (R3) |
| `serve.py` | 122 | `url = f"http://127.0.0.1:{port}/#/home"` | S | Y | SAFE | Loopback print/open URL |
| `README.md` | 15 | `Then open: http://127.0.0.1:8088/harjoittelu/koeharjoittelu` | S | Y | SAFE | Loopback doc URL |
| `assets/index-BMuUUcLl.js` | 1:1486 | `fetch(i.href,s)` | R | Y (relative) | SAFE | Vite modulepreload polyfill; no off-host `<link rel="modulepreload">` exists |
| `assets/index-BMuUUcLl.js` | 33:43 | `"https://reactjs.org/docs/error-decoder.html?invariant="` | S | N | SAFE | React error message text formatter only; never fetched |
| `assets/index-BMuUUcLl.js` | 33,37,40,106,221 | `"http://www.w3.org/2000/svg"` (+ `1999/xhtml`, `1999/xlink`, `1998/Math/MathML`, `XML/1998/namespace`) | S | N | SAFE | W3C XML namespace URI constants; never fetched |
| `assets/index-BMuUUcLl.js` | 68:30589 | `src:"./banner/threads.jpg"` | S | Y (relative) | SAFE | Local banner asset |
| `assets/index-BMuUUcLl.js` | 71:13504 | `"Cloudflare Workers detected..."` | D | N | SAFE | Static diagnostic error message string in `realtime-js` |
| `assets/index-BMuUUcLl.js` | 71:295743 | `wsConstructor:WebSocket` | R | N | REVIEW | In `@supabase/realtime-js`; `channel(` = 0 calls in app (R2) |
| `assets/index-BMuUUcLl.js` | 73:309893 | `if(br.XMLHttpRequest){let a=new br.XMLHttpRequest;return this.xhrRequest(...)}` | R | N | REVIEW | In `@supabase/realtime-js` `Ad.request`; never invoked by app (R2) |
| `assets/index-BMuUUcLl.js` | 74:25413 | `https://github.com/supabase/supabase-js/blob/master/packages/core/realtime-js/migrations/httpsend-server-version.md` | S | N | SAFE | Static `console.warn` doc string; never fetched |
| `assets/index-BMuUUcLl.js` | 79:352428 | `this.workerRef=new Worker(t)` | R | N (blob) | REVIEW | `RealtimeClient` heartbeat worker; never constructed (R2) |
| `assets/index-BMuUUcLl.js` | 79:37765 | `h2="http://localhost:9999"` | S | Y | SAFE | Loopback default in `gotrue-js`, overridden by `SUPABASE_HOST` |
| `assets/index-BMuUUcLl.js` | 95:15103 | `https://github.com/supabase/supabase-js/blob/master/packages/core/auth-js/migrations/lockless-coordination.md` | S | N | SAFE | Static `console.warn` doc string; never fetched |
| `assets/index-BMuUUcLl.js` | 96:51844 | `t.push("*.supabase.co","*.supabase.in")` | D | N | SAFE | Trace origin check list inside `@supabase/supabase-js` |
| `assets/index-BMuUUcLl.js` | 96:55071 | `"Sentry detected: set propagateTraceparent: true..."` | D | N | SAFE | Diagnostic string only; no Sentry SDK present |
| `assets/index-BMuUUcLl.js` | 96:61496 | `https://github.com/orgs/supabase/discussions/45715` | S | N | SAFE | Static `console.warn` string (`xj=!1`, unused) |
| `assets/index-BMuUUcLl.js` | 96:61586 | `return FL("https://ehqhajykskqaejglrgrv.supabase.co", ...)` | S, D | N | REVIEW | Intercepted at runtime by `offline-supabase.js:580` (R1) |
| `assets/index-BMuUUcLl.js` | 96:99652 | `` `./course-assets/${encodeURIComponent(e)}/${encodeURIComponent(t)}.svg` `` | S | Y (relative) | SAFE | 31 local SVG files verified |
| `assets/index-BMuUUcLl.js` | 96:112112 | `$D=function(e){return"/"+e}` | S | Y | REVIEW | Dead Vite preload path inside unreachable `WF` PDF export (R4) |
| `assets/index-BMuUUcLl.js` | 221:12790 | `const PF="./assets/logo-RtgtTxQf.png"` | S | Y (relative) | SAFE | Local PNG retained; unused in `NF` |
| `assets/index-BMuUUcLl.js` | 222:4669 | `YE="https://github.com/syntax-tree/hast-util-to-jsx-runtime"` | S | N | SAFE | Static readme link constant in `hast-util-to-jsx-runtime`; never fetched |
| `assets/index-BMuUUcLl.js` | 234:11713 | `j3="https://github.com/remarkjs/react-markdown/blob/main/changelog.md"` | S | N | SAFE | Static changelog string in `react-markdown`; never fetched |
| `assets/index-BMuUUcLl.js` | 305:2 | `\| Stripe \| Verkkokaupan maksut \|` | D | N | SAFE | Static Finnish privacy policy Markdown prose; no Stripe SDK |
| `course-assets/koeharjoittelu/*.svg` (31 files) | 1:12 | `<svg xmlns="http://www.w3.org/2000/svg" ...>` | S | N | SAFE | W3C SVG XML namespace attribute only |
| `data/course-data.json` | 1:776 | `"stripe_price_id":null` | D | N | SAFE | Unused DB schema field (`null`); no Stripe calls |
| `PROJECT_BLUEPRINT.md` | 54,175,534,541 | `https://edu.taxischoolfinland.fi`, `fonts.googleapis.com`, `supabase.co` | S, D | N | REVIEW | Non-executable documentation references (R5) |

---

## 6. Phase B — Runtime Interception Proof

### B.1. Shim Match Conditions & Global API Surface (`assets/offline-supabase.js`)
- **Intercepted Host Constant (`line 4`):** `const SUPABASE_HOST = "https://ehqhajykskqaejglrgrv.supabase.co";`
- **Match Condition (`lines 577–584`):**
  ```js
  window.fetch = function (input, init) {
    const isReq = typeof Request !== "undefined" && input instanceof Request;
    const urlStr = typeof input === "string" ? input : isReq ? input.url : input && input.href ? input.href : "";
    if (urlStr.startsWith(SUPABASE_HOST)) {
      return handleSupabaseRequest(urlStr, init, isReq ? input : null);
    }
    return origFetch(input, init);
  };
  ```
- **API Coverage Proof on `assets/index-BMuUUcLl.js`:**
  - `navigator.sendBeacon`: **0 hits**
  - `EventSource`: **0 hits**
  - `importScripts`: **0 hits**
  - `XMLHttpRequest` (**3 hits** at `L73@309893`): belongs to `@supabase/realtime-js` `Ad` helper (`httpSend`); app code (`pos >= 500000`) has **0** calls to `channel(` or `Ad.request`.
  - `WebSocket` (**23 hits** at `L71@295743`) & `new Worker` (**1 hit** at `L79@352428`): belongs to `@supabase/realtime-js` `RealtimeClient` (`II`); app code (`pos >= 500000`) never creates a channel or calls `realtime.connect()` (only `this.realtime.setAuth()` on auth state changes).

### B.2. Hostname Coverage Table (`assets/index-BMuUUcLl.js`)
| Host | Intercepted? | Proof / Disposition |
| --- | --- | --- |
| `ehqhajykskqaejglrgrv.supabase.co` | **Y** | Matched by `urlStr.startsWith(SUPABASE_HOST)` at `assets/offline-supabase.js:580` (`SUPABASE_HOST` defined at `line 4`) |
| `localhost:9999` | N (Loopback / Unused) | `h2="http://localhost:9999"` at `L79:37765` (overridden by `SUPABASE_HOST`) |
| `www.w3.org` (`svg`, `xhtml`, `xlink`, `MathML`, `XML`) | N (Non-network) | Static XML namespace URI strings (`L33`, `L37`, `L40`, `L106`, `L221`); never requested |
| `github.com` | N (Non-network) | Static console warning / changelog string constants (`L74:25413`, `L95:15103`, `L96:61496`, `L222:4669`, `L234:11713`); never requested |
| `reactjs.org` | N (Non-network) | Minified React invariant error URL string (`L33:43`); never requested |
| `fonts.googleapis.com` / `fonts.gstatic.com` / `stripe` / `sentry` / `google-analytics` | N (Absent / Prose only) | Zero runtime references; `Sentry` (`L96:55071`) & `Stripe` (`L305:2`) are plain warning/policy text strings only |

### B.3. Execution Proof (Chrome DevTools Protocol `Network.*`)
Executed via headless Chrome (`--host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"`, port `18090`, CDP `Network.enable`) across all 13 routes and all 7 interactive flows (`/#/home`, topic practice answer, 3-question mock exam + submit, `/#/study/1`, `/#/dictionary/1`, language switch `FI → EN → SV`, and "Reset my progress"):

| URL Pattern Observed | Method | Loopback? | Intercepted by Shim? | Blocked? |
| --- | --- | --- | --- | --- |
| `http://127.0.0.1:18090/` (18x) | `GET` | Y | N (local static) | N |
| `http://127.0.0.1:18090/assets/fonts/fonts.css?v=3` (18x) | `GET` | Y | N (local static) | N |
| `http://127.0.0.1:18090/data/course-data.json?v=3` (18x) | `GET` | Y | N (fetched by shim `line 72`) | N |
| `http://127.0.0.1:18090/assets/offline-supabase.js?v=3` (18x) | `GET` | Y | N (local static) | N |
| `http://127.0.0.1:18090/assets/index-BMuUUcLl.js?v=3` (18x) | `GET` | Y | N (local static) | N |
| `http://127.0.0.1:18090/assets/index-BOrnga2C.css?v=3` (18x) | `GET` | Y | N (local static) | N |
| `http://127.0.0.1:18090/assets/design-system.css?v=1` (18x) | `GET` | Y | N (local static) | N |
| `http://127.0.0.1:18090/assets/fonts/font_2.woff2`, `font_3.woff2` (18x each) | `GET` | Y | N (local static) | N |
| `http://127.0.0.1:18090/favicon.ico` (1x) | `GET` | Y | N (local static) | N |
| `http://127.0.0.1:18090/banner/threads.jpg` (19x) | `GET` | Y | N (local static) | N |
| `http://127.0.0.1:18090/course-assets/koeharjoittelu/*.svg` (`koroke`, `b6`, `e24`, `bus_right`, `e6`, `c38`, `c1`, `hinnasto`, `abc`) | `GET` | Y | N (local static) | N |
| `https://ehqhajykskqaejglrgrv.supabase.co/*` (all Auth/REST/RPC calls) | `GET` / `POST` | Intercepted before wire | **Y** (`offline-supabase.js:580`) | N |

- **Non-loopback CDP wire requests:** `0`
- **Failed CDP requests:** `0`
- **Console errors:** `0`

### B.4. Service Worker & Cache API Check
Grep across `assets/index-BMuUUcLl.js` and `assets/offline-supabase.js` for `serviceWorker`, `caches.open`, `workbox`, `manifest.json`, `registerSW`: **0 hits** (no service worker registered).

---

## 7. Phase C — Local Resource Completeness

| Referenced Path (as written) | Resolved On-Disk Path | Exists? | Size (Bytes) | Used By (`file:line`) |
| --- | --- | --- | --- | --- |
| `./data/course-data.json?v=3` | `data/course-data.json` | Y | 1,014,980 | `index.html:11`, `assets/offline-supabase.js:71` |
| `./assets/index-BMuUUcLl.js?v=3` | `assets/index-BMuUUcLl.js` | Y | 909,706 | `index.html:13` |
| `./assets/index-BOrnga2C.css?v=3` | `assets/index-BOrnga2C.css` | Y | 29,657 | `index.html:14` |
| `./assets/design-system.css?v=1` | `assets/design-system.css` | Y | 3,141 | `index.html:15` |
| `./assets/offline-supabase.js?v=3` | `assets/offline-supabase.js` | Y | 19,904 | `index.html:12` |
| `./assets/fonts/fonts.css?v=3` | `assets/fonts/fonts.css` | Y | 4,895 | `index.html:10` |
| `./font_0.woff2` | `assets/fonts/font_0.woff2` | Y | 34,464 | `assets/fonts/fonts.css:8` |
| `./font_1.woff2` | `assets/fonts/font_1.woff2` | Y | 86,240 | `assets/fonts/fonts.css:18` |
| `./font_2.woff2` | `assets/fonts/font_2.woff2` | Y | 90,104 | `assets/fonts/fonts.css:28` |
| `./font_3.woff2` | `assets/fonts/font_3.woff2` | Y | 46,752 | `assets/fonts/fonts.css:46` |
| `./font_4.woff2` | `assets/fonts/font_4.woff2` | Y | 20,924 | `assets/fonts/fonts.css:37` |
| `./banner/threads.jpg` | `banner/threads.jpg` | Y | 58,190 | `assets/index-BMuUUcLl.js:L68:30589` |
| `./favicon.ico` | `favicon.ico` | Y | 2,117 | `index.html:8` |
| `./apple-touch-icon.png` | `apple-touch-icon.png` | Y | 2,799 | `index.html:9` |
| `./course-assets/koeharjoittelu/<image>.svg` (31 unique SVGs) | `course-assets/koeharjoittelu/*.svg` | Y (31/31) | 757 – 13,773 | `assets/index-BMuUUcLl.js:L96:99652` |
| `./assets/logo-RtgtTxQf.png` | `assets/logo-RtgtTxQf.png` | Y | 7,467 | `assets/index-BMuUUcLl.js:L221:12790` (legacy/unused) |

- `data/course-data.json` validated cleanly with both `python3 -m json.tool` and Node `JSON.parse` (`368` questions, `31` distinct `image` values, `Missing SVGs: []`).

---

## 8. Phase D — Content-Level Offline Check

- **D.1 (`data/course-data.json`):** Recursive string walk for `https?://`: **0 hits**.
- **D.2 (`materials/**/*.md`):** Scan across all 17 Markdown files in `materials/01_study_material/`, `materials/02_dictionary/`, `materials/03_questions/`: **0 hits**.
- **D.3 (`index.html`):** All `<link>` and `<script>` tags (`lines 8–15`) use relative `./` URLs; **0** non-relative URLs.

---

## 9. Phase E — Server-Side Surface (`serve.py`)

- **E.1 Imports (`serve.py:3–9`):** `argparse`, `http.server`, `mimetypes`, `os`, `re`, `socketserver`, `webbrowser` (stdlib only; zero `urllib`, `requests`, `http.client`, `socket.create_connection`, or `subprocess`).
- **E.2 Bind Address (`serve.py:114`):** `ReusableTCPServer(("127.0.0.1", candidate), SpaHandler)` — binds strictly to `127.0.0.1` (`0.0.0.0` never appears).
- **E.3 Telemetry / Phone-Home:** None (grep for `urllib|requests|http\.client|create_connection|subprocess`: **0 hits**).
- **E.4 MIME Table & Static/Redirect Logic (`serve.py:51–93`):** Registers `.js`, `.css`, `.svg`, `.woff2`, `.json`. Serves local files directly; redirects legacy routes (`resolve_legacy_redirect`, `lines 21–49`) and non-file SPA routes (`lines 82–84`) exclusively to local `/#/...` relative `Location` headers (never external URLs).

---

## 10. Phase F — Dependency & Font Surface

- **F.1 Package Manifests:** Checked for `package.json`, `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `requirements.txt`, `Pipfile`, `pyproject.toml`, `Gemfile`: **none found (`[]`)**.
- **F.2 Bundled Libraries (`assets/index-BMuUUcLl.js`):** All third-party dependencies (`react`, `react-dom`, `scheduler`, `react-router-dom` `v6.30.6`, `@remix-run/router` `v1.23.4`, `@tanstack/react-query`, `@supabase/supabase-js`, `react-markdown`, `remark-gfm`, `hast-util-to-jsx-runtime`, `@radix-ui/*`, `lucide-react` `v0.462.0`, `tailwind-merge`, `clsx`) are compiled directly into `assets/index-BMuUUcLl.js`. Zero CDN `<script>` or external `import("http...")` calls exist.
- **F.3 Fonts Loading:** `index.html:10` loads `./assets/fonts/fonts.css?v=3`; `fonts.css` loads all 5 font subsets exclusively from `./font_0.woff2`–`./font_4.woff2`. Zero `fonts.googleapis.com` or `fonts.gstatic.com` references remain in HTML, CSS, or JS (only system-font fallbacks exist in `index-BOrnga2C.css`).

---

## 11. Phase G — Airplane-Mode Test Results

Executed with `google-chrome --headless=new --host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE 127.0.0.1" --disable-background-networking --disable-sync --no-first-run --disable-features=Translate,OptimizationHints` against `serve.py` (`127.0.0.1:18090`) in a fresh temporary `--user-data-dir`:

| Route Tested | Resolved Hash | DOM OK (`TomCat Gaming School`) | `[role="alert"]` Errors | Clean Progress `0/368` | Network-Blocked Requests | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | `#/home` | Y | 0 | Y | 0 | **PASS** |
| `/#/home` | `#/home` | Y | 0 | Y | 0 | **PASS** |
| `/#/practice/assisting-safety` | `#/practice/assisting-safety` | Y | 0 | N/A | 0 | **PASS** |
| `/#/exam` | `#/exam` | Y | 0 | N/A | 0 | **PASS** |
| `/#/study/1` | `#/study/1` | Y | 0 | N/A | 0 | **PASS** |
| `/#/dictionary/1` | `#/dictionary/1` | Y | 0 | N/A | 0 | **PASS** |
| `/#/privacy` | `#/privacy` | Y | 0 | N/A | 0 | **PASS** |
| `/#/harjoittelu/koeharjoittelu` | `#/home` | Y | 0 | Y | 0 | **PASS** |
| `/#/harjoittelu/koeharjoittelu/aihe/1` | `#/practice/assisting-safety` | Y | 0 | N/A | 0 | **PASS** |
| `/#/harjoittelu/koeharjoittelu/koe` | `#/exam` | Y | 0 | N/A | 0 | **PASS** |
| `/#/harjoittelu/koeharjoittelu/materiaali/6/1` | `#/study/1` | Y | 0 | N/A | 0 | **PASS** |
| `/#/harjoittelu/koeharjoittelu/materiaali/7/1` | `#/dictionary/1` | Y | 0 | N/A | 0 | **PASS** |
| `/#/tietosuojaseloste` | `#/privacy` | Y | 0 | N/A | 0 | **PASS** |

- **Interactive Flows (Phase G.4, resolver-restricted):**
  - Answered question in `/#/practice/assisting-safety` → feedback rendered (`[role="status"]`).
  - Started exam at `/#/exam`, answered 3 questions, submitted via UI dialog → navigated to `#/results/<uuid>` with SVG score gauge (`2/60`).
  - Switched languages `FI` → `EN` → `SV` (`Taksinkuljettajakurssi` → `Taxi Driver Course` → `Taxiförarkurs`) and clicked "Reset my progress" → restored `0/368`.

---

## 12. How to Re-Run This Audit

```bash
cd "/home/shakib/Desktop/New Rules Taxi/edu.taxischoolfinland.fi"

# 1. Automated full audit (syntax, static scan, resource completeness, Chrome airplane-mode CDP check):
./audit.sh

# 2. Manual headless Chrome test against your running server (port 8088):
google-chrome --headless=new \
  --host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE 127.0.0.1" \
  --disable-background-networking --disable-sync --no-first-run \
  --disable-features=Translate,OptimizationHints \
  --dump-dom "http://127.0.0.1:8088/#/home"
```

---

## 13. Regression Guard (`audit.sh`)

Created executable script [audit.sh](file:///home/shakib/Desktop/New%20Rules%20Taxi/edu.taxischoolfinland.fi/audit.sh) in the workspace root. On any future edit, run `./audit.sh` to enforce:
1. Valid syntax (`node --check` on JS files, `py_compile` on `serve.py`, `json.tool` on `data/course-data.json`).
2. Zero off-host links in `index.html`, `assets/fonts/fonts.css`, `data/course-data.json`, and `materials/*.md`.
3. Presence of all 5 local `.woff2` fonts and all 31 question `.svg` files.
4. `127.0.0.1` loopback-only binding and zero networking imports in `serve.py`.
5. Allowlist enforcement on URLs inside `assets/index-BMuUUcLl.js`.
6. Headless Chrome airplane-mode verification across `/`, `/#/home`, `/#/practice/assisting-safety`, `/#/exam`, `/#/study/1`, `/#/dictionary/1`, and `/#/privacy` with `0` non-loopback or failed network requests.
