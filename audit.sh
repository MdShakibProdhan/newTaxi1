#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

echo "=== 1. Syntax & JSON Validation ==="
node --check assets/offline-supabase.js
node --check assets/index-BMuUUcLl.js
python3 -m py_compile serve.py
python3 -m json.tool data/course-data.json >/dev/null

echo "=== 2. Static Network-Leak & Resource Audit ==="
python3 - <<'PY'
import json, os, re, sys

root = os.getcwd()
errors = []

# Check index.html for off-host URLs
with open("index.html", encoding="utf-8") as f:
    html = f.read()
for m in re.finditer(r'(?:src|href)=["\']([^"\']+)["\']', html, re.I):
    val = m.group(1)
    if re.match(r"^(?:https?:)?//", val, re.I):
        errors.append(f"index.html external ref: {val}")

# Check fonts.css for off-host URLs and missing woff2 files
with open("assets/fonts/fonts.css", encoding="utf-8") as f:
    fcss = f.read()
for m in re.finditer(r"url\(([^)]+)\)", fcss):
    u = m.group(1).strip("'\"")
    if re.match(r"^(?:https?:)?//", u, re.I):
        errors.append(f"fonts.css external font: {u}")
    resolved = os.path.normpath(os.path.join("assets/fonts", u))
    if not os.path.isfile(resolved):
        errors.append(f"fonts.css missing font file: {resolved}")

# Check serve.py binds to 127.0.0.1 and has no outbound network imports
with open("serve.py", encoding="utf-8") as f:
    srv_src = f.read()
if "127.0.0.1" not in srv_src or "0.0.0.0" in srv_src:
    errors.append("serve.py bind address check failed")
for bad in ["urllib", "requests", "http.client", "create_connection", "subprocess"]:
    if bad in srv_src:
        errors.append(f"serve.py forbidden module/call: {bad}")

# Check course-data.json has zero http(s):// links and all SVGs exist
with open("data/course-data.json", encoding="utf-8") as f:
    db = json.load(f)
raw_db = json.dumps(db)
if re.search(r"https?://", raw_db):
    errors.append("course-data.json contains http(s):// URL")
for q in db.get("questions", []):
    img = q.get("image")
    if img and not os.path.isfile(f"course-assets/koeharjoittelu/{img}.svg"):
        errors.append(f"Missing question SVG: course-assets/koeharjoittelu/{img}.svg")

# Check materials/*.md have zero http(s):// URLs
for dp, _, fns in os.walk("materials"):
    for fn in fns:
        if fn.endswith(".md"):
            with open(os.path.join(dp, fn), encoding="utf-8") as f:
                if re.search(r"https?://", f.read()):
                    errors.append(f"materials/{fn} contains http(s):// URL")

# Check index-BMuUUcLl.js only contains allowlisted static URLs
with open("assets/index-BMuUUcLl.js", encoding="utf-8") as f:
    js = f.read()
allow_prefixes = (
    "http://localhost:",
    "http://www.w3.org/",
    "https://ehqhajykskqaejglrgrv.supabase.co",
    "https://github.com/orgs/supabase/",
    "https://github.com/remarkjs/",
    "https://github.com/supabase/",
    "https://github.com/syntax-tree/",
    "https://reactjs.org/docs/error-decoder.html",
)
for u in set(re.findall(r"(?:https?|wss?)://[^\s\"'`<>\\)]+", js)):
    if not u.startswith(allow_prefixes):
        errors.append(f"Unexpected URL in index-BMuUUcLl.js: {u}")

if errors:
    for e in errors:
        print("FAIL:", e, file=sys.stderr)
    sys.exit(1)
print("Static audit checks passed.")
PY

echo "=== 3. Headless Chrome Airplane-Mode Audit ==="
python3 - <<'PY'
import json, shutil, subprocess, time, urllib.request

prof = "/tmp/chrome_audit_guard"
shutil.rmtree(prof, ignore_errors=True)
srv = subprocess.Popen(["python3", "serve.py", "--port", "18091"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
chrome = subprocess.Popen([
    "google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu",
    "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
    "--disable-background-networking", "--disable-sync", "--no-first-run",
    "--disable-features=Translate,OptimizationHints",
    "--remote-debugging-port=19225", f"--user-data-dir={prof}", "about:blank"
], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
time.sleep(1.8)
try:
    targets = json.loads(urllib.request.urlopen("http://127.0.0.1:19225/json/list").read().decode())
    ws_url = [t["webSocketDebuggerUrl"] for t in targets if t["type"] == "page"][0]
    node_code = r"""
const ws = new WebSocket(process.argv[1]);
let id = 1;
const pending = new Map();
const nonLoopback = [];
const failed = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.method === "Network.requestWillBeSent") {
    const u = m.params.request.url;
    if (!u.startsWith("http://127.0.0.1:") && !u.startsWith("data:") && !u.startsWith("blob:") && u !== "about:blank") {
      nonLoopback.push(u);
    }
  }
  if (m.method === "Network.loadingFailed") failed.push(m.params.errorText || "failed");
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
};
const send = (method, params={}) => new Promise(r => { const c = id++; pending.set(c, r); ws.send(JSON.stringify({id: c, method, params})); });
ws.onopen = async () => {
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  const routes = ["/", "/#/home", "/#/practice/assisting-safety", "/#/exam", "/#/study/1", "/#/dictionary/1", "/#/privacy"];
  for (const r of routes) {
    await send("Page.navigate", { url: "about:blank" });
    await new Promise(x => setTimeout(x, 100));
    await send("Page.navigate", { url: "http://127.0.0.1:18091" + r });
    await new Promise(x => setTimeout(x, 1000));
    const ev = await send("Runtime.evaluate", {
      expression: "JSON.stringify({brand: document.body.innerText.includes(\x27TomCat Gaming School\x27), alerts: document.querySelectorAll(\x27[role=alert]\x27).length})",
      returnByValue: true
    });
    const res = JSON.parse(ev.result.result.value);
    if (!res.brand || res.alerts > 0) {
      console.error("Route failed:", r, res);
      process.exit(1);
    }
  }
  if (nonLoopback.length || failed.length) {
    console.error("Network violations:", { nonLoopback, failed });
    process.exit(1);
  }
  console.log("Airplane-mode audit passed across all 7 routes (0 non-loopback, 0 failed).");
  ws.close();
};
"""
    p = subprocess.run(["node", "-e", node_code, ws_url], capture_output=True, text=True, timeout=60)
    print(p.stdout, end="")
    if p.stderr:
        print(p.stderr, end="")
    raise SystemExit(p.returncode)
finally:
    chrome.terminate(); srv.terminate()
    chrome.wait(); srv.wait()
    shutil.rmtree(prof, ignore_errors=True)
PY
