# Project Blueprint: TomCat Gaming School (Offline Clone of `edu.taxischoolfinland.fi`)

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Repository Structure](#2-repository-structure)
- [3. Getting Started](#3-getting-started)
- [4. Dependencies](#4-dependencies)
- [5. Configuration Files](#5-configuration-files)
- [6. Routing & Pages](#6-routing--pages)
- [7. Components](#7-components)
- [8. State Management & Data Flow](#8-state-management--data-flow)
- [9. Styling & Design System](#9-styling--design-system)
- [10. Assets & Static Resources](#10-assets--static-resources)
- [11. API & Integrations](#11-api--integrations)
- [12. Authentication & Authorization](#12-authentication--authorization)
- [13. Build, Deployment & CI/CD](#13-build-deployment--cicd)
- [14. Testing & Quality](#14-testing--quality)
- [15. Security Considerations](#15-security-considerations)
- [16. Performance](#16-performance)
- [17. Scripts & Automation](#17-scripts--automation)
- [18. Conventions & Guidelines](#18-conventions--guidelines)
- [19. Gaps, TODOs & Known Issues](#19-gaps-todos--known-issues)
- [20. Appendix](#20-appendix)
- [Handoff Checklist](#handoff-checklist)

---

## 1. Project Overview

### Name, Purpose, Target Users & Elevator Pitch
- **Name:** TomCat Gaming School (offline clone & rebrand of `edu.taxischoolfinland.fi` — `Taksinkuljettajakurssi` / Taxi Driver Course, slug `koeharjoittelu`).
- **Purpose:** An offline-first Finnish taxi driver exam preparation web application and standalone study-material archive. It provides interactive topic-by-topic practice across 368 exam questions (with Finnish, English, and Swedish support plus English glosses), 45-minute 60-question simulated Traficom mock exams with per-topic pass thresholds, and Finnish/Swedish reference reading materials and dictionaries.
- **Target Users:** Taxi driver license candidates studying for the Finnish Traficom taxi driver theory examination, as well as developers maintaining or extending this offline distribution.
- **Elevator Pitch:** A zero-backend, self-contained single-page application (SPA) combining the original production Vite/React frontend bundle with a client-side `window.fetch` Supabase API emulator backed by a local 1 MB JSON question/material bank and `localStorage` persistence, runnable via any static file server or the bundled Python SPA server.

### Tech Stack Summary
| Layer | Technology / Details | Version / Notes |
| --- | --- | --- |
| Frontend Runtime | React + ReactDOM (production minified bundle) | Bundled in `assets/index-BMuUUcLl.js` |
| Routing | React Router DOM + `@remix-run/router` (patched to hash history) | `react-router-dom` `v6.30.6`, `@remix-run/router` `v1.23.4` |
| Server State / Caching | TanStack React Query (`QueryClient`, `QueryClientProvider`) | Bundled |
| Backend SDK & Shim | `@supabase/supabase-js` intercepted by custom `window.fetch` shim | `assets/offline-supabase.js` |
| Markdown Rendering | `react-markdown` + `remark-gfm` + `hast-util-to-jsx-runtime` | Bundled |
| UI Primitives & Icons | Radix UI (`Dialog`, `RadioGroup`, `FocusScope`, etc.) + `lucide-react` | `lucide-react` `v0.462.0` |
| Styling | Tailwind CSS (precompiled utility + custom token CSS) + `tailwind-merge` + `clsx` | `assets/index-BOrnga2C.css` |
| Data Store | Static JSON dataset + browser `localStorage` | `data/course-data.json` |
| Local HTTP Server | Python `http.server` + `socketserver.ThreadingMixIn` | Tested on Python `3.14.4` (`serve.py`) |
| Launcher Shell | Bash script | GNU bash `5.3.9` (`start.sh`) |
| JS Validation Tooling | Node.js syntax check (`node --check`) | Tested on Node `v24.13.1` |

### Current Status & Version
- **Status:** Functional offline production-bundle clone (`STATE_KEY = "tsf_offline_trainer_state_v2"`, asset cache-buster `?v=3`).
- **Source Origin:** Cloned from `https://edu.taxischoolfinland.fi` (original Supabase project `ehqhajykskqaejglrgrv.supabase.co`) and modified locally to operate offline without authentication prompts.
- **No `package.json` or Git repository** is present in the workspace (the original TypeScript/Vite source repository is external/upstream; this workspace holds the compiled bundle, offline shim, extracted database, local server, and Markdown exports).

---

## 2. Repository Structure

### Full Annotated Directory Tree
Workspace root: `/home/shakib/Desktop/New Rules Taxi/edu.taxischoolfinland.fi`

```text
edu.taxischoolfinland.fi/
├── index.html                                         # SPA HTML entry point; loads fonts, offline Supabase shim, JS bundle, CSS
├── serve.py                                           # Local multithreaded Python static server with legacy route -> #/ redirects
├── start.sh                                           # Bash convenience launcher running `python3 serve.py --open`
├── README.md                                          # User-facing offline setup and materials overview
├── PROJECT_BLUEPRINT.md                               # This architecture & handoff blueprint document
├── favicon.ico                                        # Standard site favicon (2,117 B)
├── apple-touch-icon.png                               # iOS/touch home-screen icon (2,799 B)
├── __pycache__/
│   └── serve.cpython-314.pyc                          # Python bytecode cache generated when running/compiling serve.py
├── assets/
│   ├── offline-supabase.js                            # `window.fetch` interceptor emulating Supabase Auth, PostgREST, and RPCs offline
│   ├── index-BMuUUcLl.js                              # Prebuilt Vite React SPA bundle (patched for hash routing, brand, no sign-in)
│   ├── index-BOrnga2C.css                             # Compiled Tailwind CSS + HSL design tokens + typography utilities
│   ├── logo-RtgtTxQf.png                              # Original Taxi School Finland PNG logo (retained on disk; unused in header)
│   └── fonts/
│       ├── fonts.css                                  # `@font-face` declarations for Archivo (wdth 62-125, wght 400-900) & Schibsted Grotesk
│       ├── font_0.woff2                               # Archivo Vietnamese subset
│       ├── font_1.woff2                               # Archivo Latin-ext subset
│       ├── font_2.woff2                               # Archivo Latin subset
│       ├── font_3.woff2                               # Schibsted Grotesk Latin subset
│       └── font_4.woff2                               # Schibsted Grotesk Latin-ext subset
├── banner/
│   └── threads.jpg                                    # Dark blue abstract line-wave banner background image (58,190 B)
├── course-assets/
│   └── koeharjoittelu/                                # 31 SVG traffic sign & scenario diagrams referenced by question `image` keys
│       ├── a15.svg, a17.svg, abc.svg, asema.svg, b5.svg, b6.svg, bus.svg, bus_right.svg
│       ├── c1.svg, c17.svg, c32.svg, c34.svg, c37.svg, c38.svg, c39.svg, c41.svg, c42.svg
│       ├── e1.svg, e6.svg, e8.svg, e22.svg, e24.svg, e26.svg, e92.svg
│       └── hinnasto.svg, invapaikka.svg, kiekko.svg, koroke.svg, tarra.svg, tram.svg, tram_taxi.svg
├── data/
│   └── course-data.json                               # Minified offline dataset: profile, enrollment, course, 7 units, 12 pages, 368 questions
└── materials/                                         # Human-readable standalone Markdown exports of all course content
    ├── 01_study_material/                             # 6 study guide Markdown files (FI & SV)
    │   ├── 01_kokeen_rakenne.md
    │   ├── 02_osa_1_matkustajien_avustaminen_ja_turvallisuus.md
    │   ├── 03_osa_2_eri_matkustajaryhmien_erityistarpeet.md
    │   ├── 04_osa_3_taksipalvelujen_asiakaspalvelutilanteet.md
    │   ├── 05_osa_4_kuljettajan_oikeudet_ja_velvollisuudet.md
    │   └── 06_osa_5_kuljetusten_ja_liikenteen_turvallisuus.md
    ├── 02_dictionary/                                 # 6 glossary & authority abbreviation Markdown files
    │   ├── 01_osio_1_matkustajien_avustaminen_ja_turvallisuus.md
    │   ├── 02_osio_2_eri_matkustajaryhmien_erityistarpeet.md
    │   ├── 03_osio_3_taksipalvelujen_asiakaspalvelutilanteet.md
    │   ├── 04_osio_4_kuljettajan_oikeudet_ja_velvollisuudet.md
    │   ├── 05_osio_5_kuljetusten_ja_liikenteen_turvallisuus.md
    │   └── 06_viranomaiset_ja_lyhenteet.md
    └── 03_questions/                                  # 5 topic Markdown files containing all 368 Q&A, options, diagrams & FI/EN/SV explanations
        ├── 01_assisting_safety.md
        ├── 02_special_needs_passengers.md
        ├── 03_customer_service.md
        ├── 04_rights_duties.md
        └── 05_traffic_safety.md
```

### Architectural Pattern
- **Client-Side Runtime Virtualization (Shim + Precompiled SPA):** Rather than rewriting the frontend, the workspace wraps the compiled Vite SPA (`assets/index-BMuUUcLl.js`) with a synchronous preload script (`assets/offline-supabase.js`) that monkey-patches `window.fetch` before ES modules execute. Every Supabase SDK HTTP call is transparently fulfilled from `data/course-data.json` and mutated in `localStorage`.
- **Where Artifacts Live:**
  - **Configs:** None (no `package.json`, `vite.config`, or `tsconfig` exists in this compiled distribution; server config is CLI flags in `serve.py`).
  - **Source / Runtime Code:** `index.html`, `assets/offline-supabase.js`, `serve.py`, `start.sh`.
  - **Compiled Build Output:** `assets/index-BMuUUcLl.js`, `assets/index-BOrnga2C.css`.
  - **Assets:** `assets/fonts/`, `banner/`, `course-assets/koeharjoittelu/`, `favicon.ico`, `apple-touch-icon.png`.
  - **Data & Docs:** `data/course-data.json`, `materials/`, `README.md`, `PROJECT_BLUEPRINT.md`.
  - **Tests:** None present (see [Section 14](#14-testing--quality)).

---

## 3. Getting Started

### Prerequisites
- **OS:** Linux (tested), macOS, or Windows (Python 3 works cross-platform; `start.sh` requires Bash).
- **Python:** Python 3.x (standard library only; tested with Python `3.14.4`).
- **Browser:** Any modern browser with ES Modules, `fetch`, `crypto.randomUUID` (fallback implemented), and `localStorage` enabled (tested with Google Chrome `143.0.7499.109`).
- **Optional:**
  - Node.js (tested with `v24.13.1`) for `node --check` syntax verification.
  - VS Code / Antigravity Live Server extension (`127.0.0.1:5500`) as an alternative to `serve.py`.

### Step-by-Step Install & Run Commands
No `npm install` or `pip install` is required.

1. **Run via bundled launcher (auto-opens browser):**
   ```bash
   cd "/home/shakib/Desktop/New Rules Taxi/edu.taxischoolfinland.fi"
   ./start.sh
   ```
2. **Run via Python server (headless / custom port):**
   ```bash
   cd "/home/shakib/Desktop/New Rules Taxi/edu.taxischoolfinland.fi"
   python3 serve.py --port 8088
   ```
   Then open `http://127.0.0.1:8088/#/harjoittelu/koeharjoittelu` (or `http://127.0.0.1:8088/`).
3. **Run via any static HTTP server (e.g., VS Code Live Server or Python `http.server`):**
   ```bash
   python3 -m http.server 5500 --bind 127.0.0.1 --directory "/home/shakib/Desktop/New Rules Taxi/edu.taxischoolfinland.fi"
   ```
   Open `http://127.0.0.1:5500/`. Because routing uses `#/` hashes and relative `./` asset URLs, it also works if served from the parent directory (`http://127.0.0.1:5500/edu.taxischoolfinland.fi/`).
4. **Dev / Build / Test / Lint commands:**
   - **Dev / Build:** Not applicable — no unbundled source or build pipeline exists in this workspace.
   - **Syntax Verification (JS + Python):**
     ```bash
     node --check assets/offline-supabase.js
     node --check assets/index-BMuUUcLl.js
     python3 -m py_compile serve.py
     ```

### Environment Variables
No `.env` files or `process.env` / `import.meta.env` variables exist at runtime. All configuration is hardcoded in source files:

| Constant / Flag | Purpose | Required? | Current / Example Value | Where Used |
| --- | --- | --- | --- | --- |
| `SUPABASE_HOST` | Target host intercepted by offline `fetch` shim | Yes (hardcoded) | `https://ehqhajykskqaejglrgrv.supabase.co` | `assets/offline-supabase.js`, `assets/index-BMuUUcLl.js` |
| Supabase Anon Key | Public JWT anon key passed by `@supabase/supabase-js` | Yes (hardcoded) | `eyJhbGciOi...` (public Supabase anon role) | `assets/index-BMuUUcLl.js` |
| `STORAGE_KEY` | `localStorage` key for mocked Supabase auth session | Yes (hardcoded) | `sb-ehqhajykskqaejglrgrv-auth-token` | `assets/offline-supabase.js` |
| `STATE_KEY` | `localStorage` key for offline user progress & exams | Yes (hardcoded) | `tsf_offline_trainer_state_v2` | `assets/offline-supabase.js` |
| `--port` (CLI) | HTTP port for `serve.py` (auto-probes +20 ports if busy) | No (default `8088`) | `8088` | `serve.py` |
| `--open` (CLI) | Automatically launches default browser | No (`false` by default) | `--open` | `serve.py`, `start.sh` |

### Troubleshooting Common Setup Errors
| Symptom | Cause | Resolution |
| --- | --- | --- |
| `Cannot GET /harjoittelu/koeharjoittelu` on Live Server | Browser tab still points to a pre-hash-routing URL without `#/` | Navigate once to `http://127.0.0.1:5500/` (or `http://127.0.0.1:5500/edu.taxischoolfinland.fi/`); hash URLs (`#/harjoittelu/koeharjoittelu`) survive all refreshes. |
| Old UI or old progress still visible after updates | Browser cached `index-BMuUUcLl.js` or `offline-supabase.js` | Hard-reload (`Ctrl+Shift+R`). Cache-busting query params (`?v=3`) are present in `index.html`. |
| Blank screen when opening `index.html` directly via `file://` | Browsers block ES module `<script type="module">` and `fetch("./data/course-data.json")` over `file://` CORS | Always serve over HTTP via `./start.sh`, `python3 serve.py`, or Live Server. |
| Port `8088` already in use | Another process bound to `8088` | `serve.py` automatically increments up to `8107`, or pass `--port <num>`. |
| Want to wipe all offline progress/exams | Persisted in `localStorage` | Click **"Reset my progress"** in the UI (clears `learnedIds`), or run `localStorage.clear()` in DevTools to clear exams too. |

---

## 4. Dependencies

Because there is no `package.json` or lockfile in this workspace, dependencies fall into two categories: (1) libraries statically bundled into `assets/index-BMuUUcLl.js` and (2) zero-dependency runtime tools (`Python 3` stdlib).

### Bundled Frontend Runtime Dependencies
| Name | Detected Version | Purpose | Where Used |
| --- | --- | --- | --- |
| `react` / `react-dom` / `scheduler` | Production minified (React 18/19 `createRoot`) | UI rendering, hooks, context, JSX runtime | `assets/index-BMuUUcLl.js` |
| `react-router-dom` / `@remix-run/router` | `v6.30.6` / `v1.23.4` | SPA routing, `RouterProvider`, `Link`, `Navigate`, `useParams`, `useLocation` | `assets/index-BMuUUcLl.js` |
| `@tanstack/react-query` | Bundled (`QueryClient`, `QueryClientProvider`) | Server-state caching, invalidation, loading/error states | `assets/index-BMuUUcLl.js` |
| `@supabase/supabase-js` (+ `@supabase/auth-js`, `postgrest-js`, `realtime-js`, `functions-js`) | Bundled | Database queries, RPC calls, and session management (fulfilled by offline shim) | `assets/index-BMuUUcLl.js` |
| `react-markdown` / `remark-gfm` / `hast-util-to-jsx-runtime` | Bundled | Renders Finnish/Swedish study material & dictionary Markdown + GFM tables | `assets/index-BMuUUcLl.js` |
| `@radix-ui/react-dialog` / `@radix-ui/react-radio-group` / `@radix-ui/react-primitive` | Bundled | Accessible drawer/dialog, radio option lists, focus guards, dismissable layers | `assets/index-BMuUUcLl.js` |
| `lucide-react` | `v0.462.0` | SVG icons (arrows, checkmarks, X marks, menus, timers) | `assets/index-BMuUUcLl.js` |
| `tailwind-merge` + `clsx` | Bundled (`EO` / `US` / `J()`) | Conditional class merging and Tailwind utility conflict resolution | `assets/index-BMuUUcLl.js` |

### Dev & Server Dependencies
- **Dev Dependencies:** **None** (no `node_modules`, bundler, linter, or test runner exists in the workspace).
- **Server Runtime:** Python 3 standard library only (`argparse`, `http.server`, `mimetypes`, `os`, `socketserver`, `webbrowser`) in `serve.py`.
- **Peer / Pin Notes:** In `assets/index-BMuUUcLl.js`, `dN` and `fN` rely on `@remix-run/router` `v1.23.4` internal signature `fN(getLocation, createHref, validateLocation, options)`. Any future upgrade of React Router requires replacing the hash-history patch or switching directly to `createHashRouter`.

---

## 5. Configuration Files

No traditional frontend config files (`package.json`, `tsconfig.json`, `vite.config.ts`, `tailwind.config.js`, `eslint.config.js`, `.prettierrc`, `postcss.config.js`) exist in this workspace because the project is a prebuilt production artifact plus an offline wrapper. The effective configuration points are:

1. **`index.html`** — Document shell & asset manifest:
   - `<html lang="fi">`, `<meta name="robots" content="noindex" />`
   - Relative asset URLs (`./favicon.ico`, `./apple-touch-icon.png`, `./assets/fonts/fonts.css?v=3`)
   - Preloads `./data/course-data.json?v=3` (`rel="preload" as="fetch" crossorigin`)
   - Loads `./assets/offline-supabase.js?v=3` synchronously **before** `<script type="module" crossorigin src="./assets/index-BMuUUcLl.js?v=3">` so `window.fetch` and `localStorage` are patched before Supabase initializes.
2. **`serve.py`** — Local HTTP server configuration:
   - Registers MIME types for `.js`, `.css`, `.svg`, `.woff2`, `.json`.
   - Sets `Cache-Control: no-store` on all responses (`end_headers`).
   - Binds to `127.0.0.1` on `--port` (default `8088`, probing `port..port+19`).
   - Redirects non-file SPA routes (e.g. `/harjoittelu/koeharjoittelu`) with HTTP `302` to `/#/<path>` so relative `./` asset URLs always resolve.
3. **`assets/fonts/fonts.css`** — Local `@font-face` declarations mapping `Archivo` (`font-weight: 400 900`, `font-stretch: 62% 125%`) and `Schibsted Grotesk` (`400`, `500`, `600`, `700`, `800`) to `./font_0.woff2`–`./font_4.woff2`.

### Package.json Scripts Table
*Not applicable — `package.json` is absent from this workspace.* Equivalent shell/Python execution commands are documented in [Section 17](#17-scripts--automation).

---

## 6. Routing & Pages

Routing is managed by React Router `v6.30.6` (`PA` router instance `jH` at the bottom of `assets/index-BMuUUcLl.js`) using a custom **hash history** (`dN` + `fN` listening to `popstate` and `hashchange`). All paths below resolve after `#` (e.g., `/#/harjoittelu/koeharjoittelu`).

### Route Inventory
| Path | Component(s) | Purpose | Auth Required? | Params / State |
| --- | --- | --- | --- | --- |
| `/` | `LD` → `Ck` (redirects to `/harjoittelu/koeharjoittelu`) | Course entry resolver; detects single trainer enrollment and redirects to trainer home | Session pre-seeded | None |
| `/harjoittelu/:slug` (index) | `IF` → `mH` | Trainer course home: Mock Exam launcher, recent attempts, 5 topic cards, dictionary links | Session pre-seeded | `:slug` (`koeharjoittelu`) |
| `/harjoittelu/:slug/aihe/:n` | `IF` → `SH` → `W1` (`mode="topic"`) | Interactive topic question practice with instant feedback, explanations, gloss toggle, and round summary | Session pre-seeded | `:slug`, `:n` (`1`–`5`) |
| `/harjoittelu/:slug/koe` | `IF` → `hH` → `fH` | 45-minute, 60-question timed mock exam with question navigator map and auto-submit at 0:00 | Session pre-seeded | `:slug` |
| `/harjoittelu/:slug/tulos/:examId` | `IF` → `wH` | Submitted exam score breakdown by topic (pass/fail per section) and full question review | Session pre-seeded | `:slug`, `:examId`, `location.state.timeUp` |
| `/harjoittelu/:slug/tulos/:examId/virheet` | `IF` → `W1` (`mode="mistakes"`) | Practice queue filtered to questions answered incorrectly in `:examId` | Session pre-seeded | `:slug`, `:examId` |
| `/harjoittelu/:slug/materiaali/:n/:p?` | `IF` → `xH` | Reference study material (`n=6`) & dictionary (`n=7`) Markdown reader with sidebar TOC and prev/next pagination | Session pre-seeded | `:slug`, `:n` (`6` or `7`), `:p` (`1`–`6`, default `1`) |
| `/tietosuojaseloste` | `W5` | Finnish-language privacy policy page | No | None |
| `/kirjaudu` | `<Navigate to="/" replace />` | Legacy login route; patched to redirect immediately home | No | None |
| `/aseta-salasana` | `<Navigate to="/" replace />` | Legacy password-reset confirmation route; patched to redirect home | No | None |
| `/unohtunut-salasana` | `<Navigate to="/" replace />` | Legacy forgot-password route; patched to redirect home | No | None |
| `/vahvista` | `<Navigate to="/" replace />` | Legacy email-verification route; patched to redirect home | No | None |
| `/bolt/:token` | `UF` | Upstream Bolt partner driver registration flow (non-functional offline) | No | `:token` |
| `/kurssi`, `/osio/:n`, `/osio/:n/tehtavat`, `/loppukoe`, `/itsearviointi`, `/valmis` | `LD` → `Ck`, `a8`, `bH`, `j1`, `X6`, `qF` | Upstream linear-course routes (unused by `koeharjoittelu`, which has `format: "trainer"`) | Session pre-seeded | `:n` |
| `/hallinta`, `/hallinta/:slug`, `/hallinta/:slug/sisalto`, `/hallinta/:slug/bolt` | `OF` → `oH`, `u8` → `uH`, `tH`, `d8` | Upstream staff admin portal (unreachable because `is_staff` returns `false`) | Staff (`false`) | `:slug` |
| `*` | `_H` | 404 Not Found screen with link back to `#/` | No | None |

### Navigation Flow & Error / 404 / Redirect Handling
1. **Startup Redirect:** Visiting `/` or `/index.html` mounts `AF` → `LD`. `LD` fetches `enrollments`, `courses`, and `profiles`, finds 1 enrolled course (`koeharjoittelu`, `format: "trainer"`), and `<Navigate to="/harjoittelu/koeharjoittelu" replace />` (`Ij`) updates the URL hash to `#/harjoittelu/koeharjoittelu`.
2. **Legacy Path Redirects:** If a user visits a non-hash path on `serve.py` (e.g., `/harjoittelu/koeharjoittelu`), `serve.py` responds `302` → `/#/harjoittelu/koeharjoittelu`.
3. **Invalid Hash Normalization:** In `dN` (`assets/index-BMuUUcLl.js`), hashes not starting with `/` (e.g. `#anchor`) normalize to `/`. Invalid material page numbers (`:p`) redirect to `/materiaali/:n/1`; invalid topic numbers (`:n`) redirect to trainer home; invalid unknown routes render `_H` (404) with a `#/` link.
4. **Route Error Boundary:** `dk` catches uncaught React rendering/loader errors, displays a localized error alert (`status.errorTitle` / `crashBody`), and offers a `window.location.reload()` button.

---

## 7. Components

All components live in `assets/index-BMuUUcLl.js` (minified function symbols). Below is the complete inventory grouped by layer and feature.

### Parent → Child Component Tree (Active Application)
```text
EH (Root App)
└── QueryClientProvider (CP, client: kH)
    └── UL (Auth Session Provider)
        └── ZL (Language Provider)
            └── RouterProvider (FA, router: jH)
                └── AF (AppShell: Header + <Outlet/> + Footer)
                    ├── HA (ScrollRestoration)
                    ├── header
                    │   ├── Link("/") → NF ("TomCat Gaming School" <h2>)
                    │   └── qj (Language Switcher: FI · EN · SV)
                    ├── main → <Outlet/>
                    │   ├── LD → Redirect to /harjoittelu/koeharjoittelu
                    │   ├── IF (TrainerLayout: course/units context + copy/right-click guard LF)
                    │   │   ├── mH (TrainerHome)
                    │   │   │   ├── ln (Banner: threads.jpg + course title)
                    │   │   │   ├── Mock Exam section → Link to /koe & Kokeen rakenne
                    │   │   │   ├── Recent Exams list → Link to /tulos/:id & /virheet
                    │   │   │   ├── Self-study topic cards (1..5) → Link to /materiaali/6/:p & /aihe/:n
                    │   │   │   ├── Reset progress inline confirmation
                    │   │   │   └── gH (Dictionary section → Link to /materiaali/7/:p)
                    │   │   ├── SH → W1 (PracticeRunner: topic / mistakes)
                    │   │   │   ├── Lb (Page header + progress bar)
                    │   │   │   ├── V1 (QuestionCard + optional SVG diagram + gloss toggle)
                    │   │   │   ├── K1 (OptionRadioList)
                    │   │   │   ├── dH (AnswerFeedback + localized explanation)
                    │   │   │   └── q1 → yH (RoundSummary + All/Wrong/Right filters)
                    │   │   ├── hH → fH (MockExamRunner: 60-question timed exam)
                    │   │   │   ├── nv (ExamLayout: top status, timer, sidebar)
                    │   │   │   ├── rv (QuestionMap grid 1..60)
                    │   │   │   ├── V1 + K1 (Question & options)
                    │   │   │   └── Radix Dialog (Submit/Leave confirmation modals)
                    │   │   ├── wH (ExamResult: pass/fail, per-topic table, question review)
                    │   │   │   └── ln + n8 (QuestionReviewItem)
                    │   │   └── xH (MaterialReader: Markdown & GFM tables)
                    │   │       ├── ln (Banner)
                    │   │       ├── Sidebar TOC (<nav>) + Questions CTA
                    │   │       └── cv → o8 → sp (Markdown renderer)
                    │   ├── W5 (PrivacyPolicy)
                    │   └── _H (NotFound 404)
                    └── footer ("TomCat Gaming School · Privacy Policy")
```

### Component Inventory Table

#### App Providers, Shell & Shared UI Primitives
| Symbol | Role | Props / Signature | State & Side Effects | Used By |
| --- | --- | --- | --- | --- |
| `EH` | Root application wrapper | None | Renders `QueryClientProvider`, `UL`, `ZL`, `FA` | Entry `createRoot(...).render` |
| `UL` | Auth session context provider (`wj`) | `{ children }` | `session` state; calls `ae.auth.getSession()` & subscribes to `onAuthStateChange` | `EH` |
| `ZL` | Language context provider (`vy`) | `{ children }` | `lang` (`fi`/`en`/`sv`), `languages`, `setLang`, `setPageLanguages`; syncs `localStorage` (`tsf-language`) & calls `set_language` RPC | `EH` |
| `AF` | Global page shell | None (uses `<Outlet/>`) | Reads `session`, `course-state`; renders sticky header, `<main>`, footer | Root route in `jH` |
| `NF` | Brand header heading | `{ className, tone }` | Stateless; renders `<h2>TomCat Gaming School</h2>` | `AF` |
| `qj` | Language switcher (`FI · EN · SV`) | `{ size, className }` | Stateless; calls `setLang(lang)` on click; hidden if `< 2` languages | `AF`, `RF` |
| `ln` | Hero/page banner | `{ title, kicker, slim, children }` | Stateless; renders `./banner/threads.jpg` over `bg-banner` | `mH`, `xH`, `wH`, `W5`, `Lb`, `nv`, `Hn` |
| `K` | Button / link button (`asChild`) | `{ variant, size, className, ... }` | Stateless polymorphic button primitive | Across all views |
| `He` | Loading spinner/status placeholder | `{ label }` | Stateless (`role="status"`, `aria-live="polite"`) | `LD`, `IF`, `mH`, `W1`, `hH`, `wH`, `xH` |
| `tt` | Error alert block | `{ error, children }` | Stateless (`role="alert"`) | `LD`, `IF`, `mH`, `W1`, `hH`, `wH`, `xH` |
| `dk` | Router error boundary | None | Uses `useRouteError()`; reload button triggers `window.location.reload()` | `jH` `errorElement` |
| `Hn` | Centered status/message page | `{ title, lead, children }` | Stateless; wraps `ln` + measure container | `_H`, `IF` (expired) |
| `_H` | 404 Not Found page | None | Stateless; renders link to `#/` | Catch-all `*` route |
| `W5` | Finnish Privacy Policy page | None | Stateless; renders static policy Markdown via `Qy` (`react-markdown`) | `/tietosuojaseloste` |
| `cv` / `o8` / `sp` | Markdown / GFM content renderer | `{ children, rich }` / `{ text }` | Stateless; splits rich blocks/tables and parses Markdown via `react-markdown` + `remark-gfm` | `xH`, `a8` |

#### Trainer Feature Components
| Symbol | Role | Props / Signature | State & Side Effects | Used By |
| --- | --- | --- | --- | --- |
| `IF` | Trainer layout & course loader | None (`:slug` param) | Fetches `tD(slug)` (`enrollments`+`courses`+`profiles`) & `nD(courseId)` (`units`); calls `Pj(languages)` & `LF()` (disables copy/contextmenu outside inputs); redirects expired enrollments | `/harjoittelu/:slug` parent |
| `mH` | Trainer course home dashboard | None | `l` (reset-confirm boolean), `h` (visible exam count, step `Ib=3`); queries `ky(course.id)` (`trainer_overview`) & `wy(refUnit.id)` (`pages`); triggers `sD` (`trainer_reset_progress`) | Index of `/harjoittelu/:slug` |
| `gH` | Reference unit card grid (Dictionary) | `{ unit }` | Queries `wy(unit.id)` (`pages`); renders 2-col grid linking to `r.reading(unit.position, page.position)` | `mH` |
| `SH` | Topic practice route wrapper | None (`:n` param) | Passes `mode="topic"` to `W1` | `/harjoittelu/:slug/aihe/:n` |
| `W1` | Topic & mistake practice runner | `{ mode }` (`"topic"` \| `"mistakes"`) | `l` (round counter), `d` (index), `p` (round results array), `g` (round finished flag); queries `rD` (`trainer_queue`), `lk` (`trainer_question`); mutates `iD` (`trainer_answer`) | `SH`, `/tulos/:examId/virheet` |
| `Lb` | Practice header shell | `{ kicker, title, children }` | Stateless; wraps `ln` (`slim`) | `W1` |
| `V1` | Question prompt + SVG diagram + gloss toggle | `{ question, id }` | `s` (show gloss boolean, persisted in `localStorage` `tsf-trainer-gloss`); builds diagram path via `vh(slug, image)` | `W1`, `fH` |
| `bv` | Topic kicker label above question | `{ question }` | Reads `units` from `mr()` context | `V1` |
| `K1` | Answer option radio/button list | `{ question, selected, correctId, disabled, onPick }` | Stateless; highlights picked/correct/wrong states | `W1`, `fH` |
| `dH` | Answer feedback & explanation box | `{ correct, correctLabel, explanation, gloss }` | Stateless (`role="status"`) | `W1` |
| `q1` / `yH` | Round-end summary & filterable review list | `{ items }` / `{ item, n }` | `n` (filter `"all"` \| `"wrong"` \| `"right"`) | `W1` |
| `hH` | Mock exam loader & status guard | None | Calls `oD(course.id)` (`trainer_start_exam`) then `Nj(examId)` (`trainer_get_exam`); redirects submitted exams to `wH` | `/harjoittelu/:slug/koe` |
| `fH` | Timed 60-question mock exam UI | `{ exam }` | `d` (current question index), `p` (overview grid mode); uses `pH(exam)` countdown timer, `uD(exam.id)` 15s presence ping, `aD` (`trainer_save_exam_answer`), `lD` (`trainer_submit_exam`); auto-submits at `0` | `hH` |
| `nv` | Exam two-column layout | `{ kicker, title, status, side, actions, children }` | Stateless; sticky progress/timer bar + desktop sidebar | `fH` |
| `rv` | 60-question navigation map grid | `{ states, current, onGo }` | Stateless; shows answered vs unanswered pills | `fH` |
| `wH` | Exam result & mistake review page | None (`:examId` param) | Queries `Nj(examId)` (`trainer_get_exam`) & `ky(course.id)`; shows pass/fail, per-topic table, retry mistakes button, and full question review | `/harjoittelu/:slug/tulos/:examId` |
| `n8` | Exam review question card | `{ question }` | Stateless; displays prompt, gloss, user's answer, correct answer, explanation | `wH` |
| `xH` | Study material & dictionary Markdown reader | None (`:n`, `:p` params) | Scrolls to top on `[e, t]` change; queries `wy(unit.id)` & `ky(course.id)`; renders TOC sidebar, `cv` Markdown body, practice CTA, prev/next page buttons | `/harjoittelu/:slug/materiaali/:n/:p?` |

#### Upstream Unused / Admin / Linear-Course Components (Present in Bundle)
- `LD`, `Ck`, `cD`, `Lj` (course picker & linear home), `a8`, `bH`, `j1`, `Z6`, `t8`, `X6`, `S1`, `qF`, `WF` (linear lessons, final exam, self-assessment, PDF certificate), `OF`, `u8`, `oH`, `uH`, `tH`, `rH`, `iH`, `sH`, `U1`, `d8`, `lH` (staff course/content/driver management), `JF`, `QF`, `r8`, `l8`, `UF` (sign-in, password reset, email verify, Bolt registration).

---

## 8. State Management & Data Flow

### State Solution
The application separates state into three layers:
1. **React Contexts** (Global UI/Session state):
   - `wj` (`UL`): `{ session, ready }` — tracks the active Supabase auth session.
   - `vy` (`ZL`): `{ lang, languages, englishOn, setLang, setPageLanguages }` — tracks active UI/question language (`"fi"` | `"en"` | `"sv"`).
   - `NS` (`hy` / `mr` / `bu` / `dv`): `<Outlet context={...}/>` passing `{ course, enrollment, units, profile, paths }` down to child routes.
2. **TanStack React Query** (`QueryClient` `kH` with `refetchOnWindowFocus: false`, `retry: 1`): manages all server/async state.
3. **Browser `localStorage`** (Persistent client state):
   - `sb-ehqhajykskqaejglrgrv-auth-token`: Supabase session JSON (auto-seeded by `assets/offline-supabase.js`).
   - `tsf_offline_trainer_state_v2`: Offline trainer database state:
     ```json
     {
       "language": "en",
       "learnedIds": ["<question-uuid>", "..."],
       "openExam": null,
       "customExams": []
     }
     ```
   - `tsf-trainer-gloss` (`"0"` or `"1"`): Whether English question glosses are visible.
   - `tsf-language` / `tsf-language-chosen`: Language preference cache.

### React Query Cache Keys (Active Trainer Flows)
| Query Key | Hook | Stale/GC Policy | Backing Endpoint (Intercepted) |
| --- | --- | --- | --- |
| `["enrollments", userId]` | `xu()` | Default | `GET /rest/v1/enrollments`, `courses`, `profiles` |
| `["is-staff", userId]` | `Vj()` | Default | `POST /rest/v1/rpc/is_staff` |
| `["course-languages", ok]` | In `ZL` | `staleTime: Infinity`, `retry: false` | `POST /rest/v1/rpc/course_languages` |
| `["trainer", "units", courseId]` | `nD(e)` | Default | `GET /rest/v1/units?course_id=eq.<id>&order=position` |
| `["trainer", "pages", unitId]` | `wy(e)` | Default | `GET /rest/v1/pages?unit_id=eq.<id>&order=position` |
| `["trainer", "overview", courseId]` | `ky(e)` | Default | `POST /rest/v1/rpc/trainer_overview` |
| `["trainer", "queue", courseId, unitId, examId, round]` | `rD(e,t,n)` | `staleTime: Infinity`, `gcTime: 0` | `POST /rest/v1/rpc/trainer_queue` |
| `["trainer", "question", questionId]` | `lk(e)` | `staleTime: Infinity` | `POST /rest/v1/rpc/trainer_question` |
| `["trainer", "open-exam", courseId, userId]` | `oD(e)` | `staleTime: Infinity`, `gcTime: 0`, `retry: false` | `POST /rest/v1/rpc/trainer_start_exam` |
| `["trainer", "exam", examId]` | `Nj(e)` | Default | `POST /rest/v1/rpc/trainer_get_exam` |

### Data Flow Diagram
```text
User Action (e.g., picks answer in Topic Practice / Exam or switches language)
   │
   ▼
React Query Hook / Mutation (`iD`, `aD`, `lD`, `setLang`)
   │
   ▼
Supabase JS Client (`ae.from(...)` / `ae.rpc(...)`)
   │
   ▼
`window.fetch` Interceptor (`assets/offline-supabase.js`)
   ├─ First call loads `./data/course-data.json?v=3` (cached in `dbPromise`)
   ├─ Reads/mutates `tsf_offline_trainer_state_v2` in `localStorage`
   └─ Returns synthetic `Response` (JSON / 204)
   │
   ▼
React Query Cache Update / `invalidateQueries(["trainer", ...])`
   │
   ▼
React Component Re-render (progress bar, feedback box, localized text)
```

### Error & Loading Handling
- Queries use `isPending` (rendering `<He />`) and `isError` (rendering `<tt error={...} />`).
- Exam answer saves (`aD`) use **optimistic updates** (`onMutate` updates `["trainer", "exam", examId]` immediately; `onError` invalidates to resync).
- Exam submission (`lD`) writes the graded result directly into `queryClient.setQueryData(["trainer", "exam", examId], result)` and invalidates `["trainer", "overview", courseId]`.

---

## 9. Styling & Design System

### Styling Approach
- Precompiled **Tailwind CSS** utility classes + CSS custom properties (`hsl(var(--token))`) in `assets/index-BOrnga2C.css` (29,657 B), paired with runtime class merging via `J(...args)` (`tailwind-merge` + `clsx`).

### Design Tokens (`:root` in `assets/index-BOrnga2C.css`)

#### Colors
| CSS Variable | HSL Value | Role |
| --- | --- | --- |
| `--background` / `--card` / `--popover` | `0 0% 100%` | Page & card white surface |
| `--foreground` / `--primary` / `--rule-strong` | `212 26% 12%` | Primary dark navy/slate ink & strong borders |
| `--primary-foreground` | `0 0% 100%` | White text on dark primary buttons |
| `--secondary` / `--muted` | `210 20% 96%` | Muted control surfaces |
| `--surface` | `210 20% 97%` | Hover / subtle card surface |
| `--muted-foreground` | `212 12% 40%` | Secondary descriptive copy |
| `--accent` / `--brand` / `--ring` / `--focus` | `204 68% 55%` | Sky-blue accent & focus outline |
| `--brand-deep` | `204 72% 28%` | Deep blue link / success accent |
| `--destructive` | `0 72% 45%` | Crimson error / wrong-answer / not-passed highlight |
| `--border` / `--input` / `--rule` | `212 16% 88%` | Hairline dividers & card borders |
| `--banner` | `215 50% 12%` | Deep navy hero banner fallback background |

#### Typography & Layout Tokens
| Token / Class | Definition | Purpose |
| --- | --- | --- |
| `h1, h2, h3, h4` | `Archivo, Schibsted Grotesk, ui-sans-serif, system-ui, Segoe UI, Arial, sans-serif`; `font-variation-settings: "wdth" 88`; `letter-spacing: -0.025em` | Condensed variable-width display headings |
| Body font (`html`) | `Schibsted Grotesk, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif` | Clean sans-serif reading typography |
| `.text-section` | `clamp(1.75rem, 1.2rem + 2.2vw, 2.75rem)`, `line-height: 1.08`, `letter-spacing: -0.03em`, `font-weight: 700` | Hero `h1` & major results |
| `.text-step` | `clamp(1.375rem, 1.1rem + 1vw, 1.75rem)`, `line-height: 1.15`, `letter-spacing: -0.02em`, `font-weight: 700` | Section `h2` headings |
| `.text-lead` | `clamp(1.0625rem, 1rem + 0.35vw, 1.25rem)`, `line-height: 1.55` | Lead paragraphs & question prompts |
| `.text-body` | `1.0625rem`, `line-height: 1.65` | Article & option body copy |
| `.text-copy` | `0.9375rem`, `line-height: 1.6` | UI copy, metadata, buttons |
| `.text-mark` / `.text-micro` | `0.8125rem` (`1.4`) / `0.75rem` (`1.4`, `letter-spacing: 0.06em`) | Uppercase kickers & badges |
| `.container` | `max-width: 1320px`, horizontal padding `1.25rem` | Centered page width container |
| `.max-w-measure` | `max-width: 68ch` | Optimal reading column width |
| `.h-bar` / `--radius` | `4rem` (`h-bar-lg` at `md`) / `0.25rem` | Sticky header height & border radius |

#### Breakpoints & Accessibility Media Queries
- `sm`: `@media (min-width: 640px)`
- `md`: `@media (min-width: 768px)`
- `lg`: `@media (min-width: 1024px)`
- `xl`: `@media (min-width: 1280px)`
- Container max: `@media (min-width: 1320px)`
- Motion: `@media (prefers-reduced-motion: reduce)`

### Theming & Dark Mode
- Light-only theme (`--background: 0 0% 100%`) with dark navy hero banners (`bg-banner` + `text-white`). No dark mode toggle is implemented.

### Responsive Strategy
- Mobile-first single-column layout (`grid-cols-[minmax(0,1fr)]`), expanding to 2-column grids on `sm:`/`md:` (dictionary cards, side-by-side question diagrams) and sticky sidebar + measure layouts on `lg:` (Study Material TOC `16rem_minmax(0,1fr)`, Mock Exam question map sidebar).

---

## 10. Assets & Static Resources

### Complete Asset Inventory
| Path | Format | Size (Bytes) | Where Used |
| --- | --- | --- | --- |
| `favicon.ico` | ICO | 2,117 | `index.html` `<link rel="icon">` |
| `apple-touch-icon.png` | PNG | 2,799 | `index.html` `<link rel="apple-touch-icon">` |
| `banner/threads.jpg` | JPEG | 58,190 | `ln` Banner component (`./banner/threads.jpg`) |
| `assets/logo-RtgtTxQf.png` | PNG | 7,467 | Retained legacy Taxi School Finland logo (currently unused after `NF` heading change) |
| `assets/fonts/fonts.css` | CSS | 4,895 | `index.html` |
| `assets/fonts/font_0.woff2` | WOFF2 | 34,464 | Archivo (vietnamese) via `fonts.css` |
| `assets/fonts/font_1.woff2` | WOFF2 | 86,240 | Archivo (latin-ext) via `fonts.css` |
| `assets/fonts/font_2.woff2` | WOFF2 | 90,104 | Archivo (latin) via `fonts.css` |
| `assets/fonts/font_3.woff2` | WOFF2 | 46,752 | Schibsted Grotesk (latin) via `fonts.css` |
| `assets/fonts/font_4.woff2` | WOFF2 | 20,924 | Schibsted Grotesk (latin-ext) via `fonts.css` |
| `course-assets/koeharjoittelu/a15.svg` | SVG | 3,565 | Question `image: "a15"` via `vh()` |
| `course-assets/koeharjoittelu/a17.svg` | SVG | 3,360 | Question `image: "a17"` via `vh()` |
| `course-assets/koeharjoittelu/abc.svg` | SVG | 13,773 | Question `image: "abc"` via `vh()` |
| `course-assets/koeharjoittelu/asema.svg` | SVG | 6,621 | Question `image: "asema"` via `vh()` |
| `course-assets/koeharjoittelu/b5.svg` | SVG | 1,421 | Question `image: "b5"` via `vh()` |
| `course-assets/koeharjoittelu/b6.svg` | SVG | 2,930 | Question `image: "b6"` via `vh()` |
| `course-assets/koeharjoittelu/bus.svg` | SVG | 2,987 | Question `image: "bus"` via `vh()` |
| `course-assets/koeharjoittelu/bus_right.svg` | SVG | 4,783 | Question `image: "bus_right"` via `vh()` |
| `course-assets/koeharjoittelu/c1.svg` | SVG | 1,376 | Question `image: "c1"` via `vh()` |
| `course-assets/koeharjoittelu/c17.svg` | SVG | 1,309 | Question `image: "c17"` via `vh()` |
| `course-assets/koeharjoittelu/c32.svg` | SVG | 2,574 | Question `image: "c32"` via `vh()` |
| `course-assets/koeharjoittelu/c34.svg` | SVG | 2,806 | Question `image: "c34"` via `vh()` |
| `course-assets/koeharjoittelu/c37.svg` | SVG | 2,409 | Question `image: "c37"` via `vh()` |
| `course-assets/koeharjoittelu/c38.svg` | SVG | 1,937 | Question `image: "c38"` via `vh()` |
| `course-assets/koeharjoittelu/c39.svg` | SVG | 2,411 | Question `image: "c39"` via `vh()` |
| `course-assets/koeharjoittelu/c41.svg` | SVG | 3,343 | Question `image: "c41"` via `vh()` |
| `course-assets/koeharjoittelu/c42.svg` | SVG | 3,798 | Question `image: "c42"` via `vh()` |
| `course-assets/koeharjoittelu/e1.svg` | SVG | 3,546 | Question `image: "e1"` via `vh()` |
| `course-assets/koeharjoittelu/e6.svg` | SVG | 2,992 | Question `image: "e6"` via `vh()` |
| `course-assets/koeharjoittelu/e8.svg` | SVG | 2,273 | Question `image: "e8"` via `vh()` |
| `course-assets/koeharjoittelu/e22.svg` | SVG | 1,779 | Question `image: "e22"` via `vh()` |
| `course-assets/koeharjoittelu/e24.svg` | SVG | 6,193 | Question `image: "e24"` via `vh()` |
| `course-assets/koeharjoittelu/e26.svg` | SVG | 5,674 | Question `image: "e26"` via `vh()` |
| `course-assets/koeharjoittelu/e92.svg` | SVG | 4,017 | Question `image: "e92"` via `vh()` |
| `course-assets/koeharjoittelu/hinnasto.svg` | SVG | 1,961 | Question `image: "hinnasto"` via `vh()` |
| `course-assets/koeharjoittelu/invapaikka.svg` | SVG | 3,421 | Question `image: "invapaikka"` via `vh()` |
| `course-assets/koeharjoittelu/kiekko.svg` | SVG | 6,713 | Question `image: "kiekko"` via `vh()` |
| `course-assets/koeharjoittelu/koroke.svg` | SVG | 757 | Question `image: "koroke"` via `vh()` |
| `course-assets/koeharjoittelu/tarra.svg` | SVG | 902 | Question `image: "tarra"` via `vh()` |
| `course-assets/koeharjoittelu/tram.svg` | SVG | 3,186 | Question `image: "tram"` via `vh()` |
| `course-assets/koeharjoittelu/tram_taxi.svg` | SVG | 4,222 | Question `image: "tram_taxi"` via `vh()` |

### Serving, Fonts & SEO
- **Asset Resolution:** All static assets are served relative to `index.html` (`./banner/threads.jpg`, `./course-assets/...`, `./assets/...`).
- **Fonts Loading:** Originally loaded from `fonts.googleapis.com`; mirrored locally into `assets/fonts/` with `font-display: swap` so the site operates 100% offline.
- **SEO Assets:** `<meta name="robots" content="noindex" />` is set intentionally; `favicon.ico` and `apple-touch-icon.png` are present; `robots.txt`, `sitemap.xml`, `manifest.json`, and `og-image` are absent.

---

## 11. API & Integrations

All live calls to `https://ehqhajykskqaejglrgrv.supabase.co` are intercepted in-browser by `handleSupabaseRequest()` inside `assets/offline-supabase.js`. **Zero external network requests occur at runtime.**

### Intercepted PostgREST Table Endpoints (`GET /rest/v1/<table>`)
| Endpoint | Query Support | Response Shape |
| --- | --- | --- |
| `/rest/v1/courses` | `select=*`, `eq.`, `in.()`, `order` | Array of `courses` (1 course: `koeharjoittelu`, `format: "trainer"`, `languages: ["en","fi","sv"]`) |
| `/rest/v1/enrollments` | `select=*`, `order=created_at` | Array of 1 enrollment with `expires_at: null` (never expires) |
| `/rest/v1/profiles` | `Accept: application/vnd.pgrst.object+json` (`.maybeSingle()`) | `{ user_id, full_name, created_at, language }` reflecting `state.language` |
| `/rest/v1/units` | `course_id=eq.<id>&order=position` | Array of 7 units (5 `topic` units + 2 `reference` units) |
| `/rest/v1/pages` | `unit_id=eq.<id>&order=position` | Array of 6 pages per reference unit (12 total, with `body_md` + `translations`) |
| `/rest/v1/unit_progress` | `enrollment_id=eq.<id>` | `[]` (unused by trainer format) |

### Intercepted Supabase RPC Endpoints (`POST /rest/v1/rpc/<fn>`)
| RPC Name | Request Body | Response Shape | Behavior |
| --- | --- | --- | --- |
| `is_staff` | `{}` | `false` | Disables admin portal links/guards |
| `course_languages` | `{ p_slug }` | `["en", "fi", "sv"]` | Drives available languages in `qj` |
| `set_language` | `{ p_language }` | `204 No Content` | Persists `state.language` to `localStorage` |
| `trainer_overview` | `{ p_course_id }` | `{ gloss, total, learned, topics[], language, open_exam, expires_at, exam_minutes, recent_exams[] }` | Computes per-topic learned counts; auto-finalizes expired `openExam` |
| `trainer_queue` | `{ p_course_id, p_unit_id, p_exam_id }` | `string[]` (question UUIDs) | If `p_exam_id`: returns wrong question IDs; if `p_unit_id`: returns unlearned (shuffled) then learned (shuffled) |
| `trainer_question` | `{ p_question_id }` | `{ id, gloss, image, prompt, options[], unit_id, source_id }` | Localized by `state.language`; shuffles option order |
| `trainer_answer` | `{ p_question_id, p_option_id, p_exam_id }` | `{ correct, correct_option_id, explanation }` | Adds/removes `p_question_id` in `state.learnedIds`; localized explanation |
| `trainer_reset_progress` | `{ p_course_id }` | `204 No Content` | Resets `state.learnedIds = []` |
| `trainer_start_exam` | `{ p_course_id }` | `string` (exam UUID) | Resumes valid `openExam` or draws 60 questions (`15, 15, 10, 10, 10`) with 45-min deadline |
| `trainer_get_exam` | `{ p_exam_id }` | `{ id, score, total, passed, status, deadline, per_topic, questions[], time_used, started_at, server_time, submitted_at }` | Hides `correct_option_id`/`explanation` while `in_progress`; reveals when `submitted` |
| `trainer_save_exam_answer` | `{ p_exam_id, p_position, p_option_id }` | `204 No Content` | Saves `selected_option_id` on `openExam.questions[p_position - 1]` |
| `trainer_exam_presence` | `{ p_exam_id, p_return }` | `{ deadline }` | Keep-alive heartbeat polled every 15s during active exam |
| `trainer_submit_exam` | `{ p_exam_id }` | Full graded exam object | Grades against `exam_min` (`12, 12, 7, 7, 7`), moves to `customExams` |

### Error Codes, Retries & Third-Party Scripts
- **HTTP Statuses:** Returns `200`, `204`, `400` (bad password on mocked token endpoint), or `404` (missing question/exam or unimplemented path).
- **Retries:** TanStack Query retries failed queries once (`retry: 1`), except `course-languages` and `trainer_start_exam` (`retry: false`).
- **Third-Party Scripts / Analytics / Webhooks:** None. No Google Analytics, Stripe runtime script (only unused `stripe_price_id: null` field in DB), or webhooks exist.

---

## 12. Authentication & Authorization

### Auth Method & Flow
- **Upstream Mechanism:** Supabase GoTrue JWT email/password authentication.
- **Offline Behavior (No Sign-In Required):**
  1. On script execution, `assets/offline-supabase.js` clears `tsf_offline_signed_out` and writes a synthetic session with a long-lived JWT (`exp: 4102444800`, year `2100`) to `localStorage["sb-ehqhajykskqaejglrgrv-auth-token"]`.
  2. Sign-out UI buttons were removed from `AF` and `RF` in `assets/index-BMuUUcLl.js`.
  3. `/kirjaudu`, `/aseta-salasana`, `/unohtunut-salasana`, and `/vahvista` redirect immediately to `/`.
  4. Mock `/auth/v1/token`, `/auth/v1/user`, and `/auth/v1/logout` handlers remain in `offline-supabase.js` (checking `<REDACTED>` password for `mehedi.ek.du@gmail.com` if `/auth/v1/token?grant_type=password` is ever called programmatically).

### Protected Routes & Role Handling
- **User Role:** `authenticated` (`b6eaaffc-6b87-4c85-ac89-3cad0870dff6`).
- **Staff Role (`OF` guard):** Protected by `is_staff()` RPC, which always returns `false`, redirecting `/hallinta/*` away.
- **Course Expiry Check (`kj`):** Bypassed cleanly by returning `expires_at: null`.

---

## 13. Build, Deployment & CI/CD

### Build Pipeline
- **Not present in workspace.** `assets/index-BMuUUcLl.js` and `assets/index-BOrnga2C.css` are prebuilt Vite outputs retrieved from upstream and binary-patched via Python scripts.
- **CSS & Font Pipeline:** `assets/fonts/fonts.css` and `.woff2` files are static local mirrors of the original Google Fonts CSS2 response.

### Hosting Target & Runtime Serving
- Designed for **local static/offline hosting** via:
  1. `start.sh` / `serve.py` (local loopback `127.0.0.1:8088`), or
  2. Any static HTTP server (VS Code Live Server `127.0.0.1:5500`, `python3 -m http.server`, Nginx, GitHub Pages, Netlify, Cloudflare Pages).
- **Environment Configs / CI/CD / DNS / SSL:** None exist in this workspace (no `.github/`, `Dockerfile`, `netlify.toml`, or `vercel.json`).
- **Rollback Strategy:** No Git history exists; backups should be taken manually before editing `assets/index-BMuUUcLl.js` or `data/course-data.json`.

---

## 14. Testing & Quality

### Automated Test Setup
- **Test Framework:** None installed; no unit, integration, or E2E test suites exist in the workspace.
- **Test Files Table:** *None present.*
- **Coverage / Linting / Formatting:** No coverage tools, ESLint, Prettier, or TypeScript compiler configs exist.

### Manual & CLI Verification Performed on Current State
| Check | Command / Tool | Scope Verified |
| --- | --- | --- |
| JS Syntax Check | `node --check assets/offline-supabase.js` & `node --check assets/index-BMuUUcLl.js` | Valid ES module / script syntax after all patches |
| Python Syntax Check | `python3 -m py_compile serve.py` | Valid Python 3 syntax |
| Headless Chrome Render Check | `google-chrome --headless=new --dump-dom` against `python3 -m http.server` | Verified `/` (root & `/edu.taxischoolfinland.fi/` subdirectory), `#/harjoittelu/koeharjoittelu`, `#/harjoittelu/koeharjoittelu/aihe/1`, `#/harjoittelu/koeharjoittelu/koe`, `#/harjoittelu/koeharjoittelu/materiaali/7/1`, and `#/tietosuojaseloste` render `TomCat Gaming School`, `./banner/threads.jpg`, `#/` links, `0/368` progress, and no sign-in/out buttons |

---

## 15. Security Considerations

- **Content Security & Input Validation:** Study material Markdown is rendered through `react-markdown` without raw HTML passthrough enabled in `Qy`. `offline-supabase.js` parses URL search params using `URL` and `URLSearchParams`.
- **Copy/Context-Menu Deterrent (`LF`):** Upstream bundle attaches `contextmenu` and `Ctrl/Cmd+C` prevention listeners outside `<input>`/`<textarea>` elements while inside `/harjoittelu/:slug`.
- **Secrets Handling:**
  - The original Supabase **public** `anon` key and project URL remain embedded in `assets/index-BMuUUcLl.js` (unused offline because `window.fetch` intercepts all calls to that host).
  - **Known Hardening Risk:** `assets/offline-supabase.js` currently contains the original user's email and `<REDACTED>` password inside the unused `grant_type=password` mock branch, as well as the user's `user_id` and `full_name` in `data/course-data.json`. Since sign-in UI is removed, that password check should be removed or replaced before sharing this folder publicly.
- **CORS / Network Binding:** `serve.py` binds strictly to `127.0.0.1` (localhost-only, not `0.0.0.0`).

---

## 16. Performance

### Current Artifact Sizes
| File | Size | Notes |
| --- | --- | --- |
| `data/course-data.json` | 1,014,980 B (~991 KiB) | Minified JSON (`separators=(",",":")`), trimmed of redundant historical exam data |
| `assets/index-BMuUUcLl.js` | 906,517 B (~885 KiB) | Single monolithic prebuilt ES module bundle |
| `assets/fonts/` | 278,484 B (~272 KiB) | 5 WOFF2 variable/static font subsets |
| `banner/threads.jpg` | 58,190 B (~57 KiB) | Hero banner texture |
| `assets/index-BOrnga2C.css` | 29,657 B (~29 KiB) | Compiled Tailwind stylesheet |
| `assets/offline-supabase.js` | 19,904 B (~19 KiB) | Unminified offline backend shim |

### Optimizations & Bottlenecks
- **Preloading:** `index.html` includes `<link rel="preload" as="fetch" crossorigin href="./data/course-data.json?v=3" />` so the dataset fetches in parallel with the JS bundle. `dbPromise` caches the parsed JSON in memory for the session.
- **Caching:** `serve.py` sets `Cache-Control: no-store` for local development convenience; if deployed to a production CDN, assets should be cached aggressively and `index.html` served with `no-cache`.
- **Known Bottlenecks:**
  1. `assets/index-BMuUUcLl.js` (~885 KiB) is not code-split for this trainer subset — it still contains unused `@supabase/realtime-js`, linear-course views, staff management UI, and Bolt registration code.
  2. `offline-supabase.js` fetches the entire ~1 MB `course-data.json` before answering the first query (negligible on `127.0.0.1`, noticeable on slow mobile connections if hosted remotely).

---

## 17. Scripts & Automation

| Script | Purpose | Inputs | Outputs | When Used |
| --- | --- | --- | --- | --- |
| `start.sh` | One-click launcher | Optional args forwarded to `serve.py` | Starts HTTP server & opens default browser | Daily local usage |
| `serve.py` | Local static server + MIME typing + `302` redirect for legacy non-hash routes | `--port <int>` (default `8088`), `--open` | Serves directory on `http://127.0.0.1:<port>/` | Local serving without Live Server |

*No Husky, `lint-staged`, `npm` scripts, or CI workflows exist.*

---

## 18. Conventions & Guidelines

- **File Naming:**
  - Bundled Vite artifacts retain content hashes (`index-BMuUUcLl.js`, `index-BOrnga2C.css`, `logo-RtgtTxQf.png`).
  - Course SVG diagrams match `question.image` field exactly in lowercase (`<name>.svg` in `course-assets/koeharjoittelu/`).
  - Standalone Markdown exports in `materials/` use zero-padded numeric prefixes and `snake_case` slugs (`01_assisting_safety.md`, `02_osa_1_...md`).
- **Route & Language Conventions:**
  - App route slugs use Finnish identifiers (`/harjoittelu/:slug`, `/aihe/:n`, `/koe`, `/tulos/:examId`, `/virheet`, `/materiaali/:n/:p`).
  - Supported language codes: `"fi"` (Finnish), `"en"` (English UI + Finnish question text with English gloss), `"sv"` (Swedish).
- **LocalStorage Prefix:** `tsf-*` (`tsf-language`, `tsf-language-chosen`, `tsf-trainer-gloss`, `tsf_offline_trainer_state_v2`).
- **Commit / Branching Conventions:** None observable (no `.git` directory).

---

## 19. Gaps, TODOs & Known Issues

1. **No Unminified Source Code:** The original TypeScript/React source repository (`src/`, `package.json`, `tsconfig.json`, `vite.config.ts`) is **not** in this workspace. All frontend edits were patched directly onto minified `assets/index-BMuUUcLl.js`. Rebuilding cleanly requires reconstructing source modules or migrating to a fresh Vite project using `data/course-data.json`.
2. **Hardcoded Personal Data & Credential in Offline Files:** `assets/offline-supabase.js` contains the original user's email and `<REDACTED>` password inside the unused `grant_type=password` mock branch and PII (`full_name`, `email`) in `data/course-data.json`. Remove/anonymize before redistribution.
3. **Unused Legacy Assets & Dead Code:** `assets/logo-RtgtTxQf.png` and upstream linear-course/staff-admin/Bolt code inside `index-BMuUUcLl.js` remain bundled but unreachable.
4. **In-Page Anchor Links Inside Hash Routing:** `a8` (unused linear-course component) contains `<a href="#<headingId>">`. While `xH` (trainer reading view) does not use hash anchors, any future TOC anchor links inside `xH` must use `element.scrollIntoView()` instead of `href="#..."` so they do not overwrite `#/harjoittelu/...`.
5. **No Automated Test Suite:** Zero unit/E2E tests exist; exam grading logic (`finalizeOpenExam` in `offline-supabase.js`) and interactive UI flows should be covered with Playwright/Vitest if converted back to a source repo.
6. **`README.md` Minor Stale URL:** Line 15 of `README.md` still prints `http://127.0.0.1:8088/harjoittelu/koeharjoittelu` (though `serve.py` redirects this to `/#/harjoittelu/koeharjoittelu`), and mentions "logo" from before the TomCat Gaming School rebrand.

### Recommended Next Steps
1. Scrub personal credentials/PII from `assets/offline-supabase.js` and `data/course-data.json` if distributing to other students.
2. Update `README.md` to reflect hash URLs and the `TomCat Gaming School` branding.
3. If active feature development is planned, scaffold a clean Vite + React + TypeScript project consuming `data/course-data.json` directly instead of patching the minified bundle.

---

## 20. Appendix

### Glossary
| Term | Meaning |
| --- | --- |
| **Traficom** | Finnish Transport and Communications Agency; administers the official taxi driver exam. |
| **Koeharjoittelu** | Course slug (`"koeharjoittelu"`) for the exam-trainer format (`Taksinkuljettajakurssi`). |
| **Trainer Format** | Course `format: "trainer"` with 5 question topics, 2 reference units, and 60-question timed mock exams (distinct from `"linear"` lesson courses). |
| **Gloss** | English translation shown beneath Finnish exam questions when `language === "en"` (real Traficom exams are only in Finnish or Swedish). |
| **Topic (`kind: "topic"`)** | One of the 5 exam subject areas (Assisting & safety, Special needs, Customer service, Rights & duties, Traffic safety). |
| **Reference (`kind: "reference"`)** | Non-quiz reading unit: Unit 6 (`Itseopiskelumateriaali`) and Unit 7 (`Sanakirja` dictionary). |
| **Hash Routing** | Client-side routing via `#/...` URL fragments so static servers like VS Code Live Server never return `Cannot GET` on reload. |

### File-by-File Quick Index
| Path | One-Line Role |
| --- | --- |
| `index.html` | SPA HTML entry shell loading fonts, data preload, offline shim, JS, and CSS |
| `serve.py` | Python HTTP server serving static assets and redirecting legacy routes to `#/` |
| `start.sh` | Executable Bash launcher for `serve.py --open` |
| `README.md` | Repository usage and materials overview |
| `PROJECT_BLUEPRINT.md` | Comprehensive architecture & handoff blueprint |
| `favicon.ico` | Browser tab icon |
| `apple-touch-icon.png` | Apple touch home-screen icon |
| `assets/offline-supabase.js` | `window.fetch` Supabase Auth/REST/RPC emulator + `localStorage` persistence |
| `assets/index-BMuUUcLl.js` | Prebuilt React SPA bundle patched for hash routing, TomCat branding, and no sign-in |
| `assets/index-BOrnga2C.css` | Compiled Tailwind CSS and HSL design tokens |
| `assets/logo-RtgtTxQf.png` | Original Taxi School Finland logo image (legacy/unused) |
| `assets/fonts/fonts.css` | Local `@font-face` rules for `Archivo` & `Schibsted Grotesk` |
| `assets/fonts/font_0.woff2` – `font_4.woff2` | Local WOFF2 font files |
| `banner/threads.jpg` | Hero banner background image |
| `course-assets/koeharjoittelu/*.svg` (31 files) | Traffic sign & scenario diagrams used in questions |
| `data/course-data.json` | Minified offline JSON database (7 units, 12 pages, 368 Q&A in FI/EN/SV) |
| `materials/01_study_material/*.md` (6 files) | Standalone Markdown exports of `Kokeen rakenne` and `OSA 1`–`OSA 5` |
| `materials/02_dictionary/*.md` (6 files) | Standalone Markdown exports of glossary sections & abbreviations |
| `materials/03_questions/*.md` (5 files) | Standalone Markdown exports of all 368 questions, answers, and FI/EN/SV explanations |

### Change Log (Discoverable Workspace Modifications; No Git Repo)
1. **Initial Clone & Asset Extraction:** Downloaded SPA shell, CSS, JS, banner, 31 SVGs, local WOFF2 fonts, all 12 pages, and all 368 questions across FI/EN/SV; generated `materials/` Markdown exports, `serve.py`, and `start.sh`.
2. **Branding & Auth Removal:** Replaced header logo + `Verkkokoulutus` with `<h2>TomCat Gaming School</h2>`, removed `Sign out` buttons from `AF` and `RF`, and redirected `/kirjaudu` to `/`.
3. **Clean State Fix:** Bumped `STATE_KEY` to `tsf_offline_trainer_state_v2`, removed seeded learned IDs and past exam records so progress starts at `0/368` with 0 exam attempts, removed `expires_at` banner date, and added `finalizeOpenExam` for expired exams.
4. **Routing & Payload Optimization:** Converted router history (`dN` + `fN`) to hash routing (`#/`) with `hashchange` support, converted asset URLs to relative `./` paths, added `?v=3` cache busting + JSON preload, and shrank `course-data.json` from ~2.0 MB to ~1.0 MB.

---

## Handoff Checklist

1. **Enter the project folder:**
   ```bash
   cd "/home/shakib/Desktop/New Rules Taxi/edu.taxischoolfinland.fi"
   ```
2. **Verify syntax (optional):**
   ```bash
   node --check assets/offline-supabase.js && node --check assets/index-BMuUUcLl.js && python3 -m py_compile serve.py
   ```
3. **Start the local server:**
   ```bash
   ./start.sh
   # or: python3 serve.py --port 8088
   ```
4. **Open in browser:** Visit `http://127.0.0.1:8088/` (or `http://127.0.0.1:5500/` if using VS Code Live Server) — ensure you start at the root `/` URL so hash routing (`#/harjoittelu/koeharjoittelu`) engages cleanly.
5. **Confirm clean state:** Verify the header displays **TomCat Gaming School** and `FI · EN · SV`, progress reads **0/368**, and no login prompt appears.
