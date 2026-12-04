#!/usr/bin/env python3
"""Local SPA + asset server for the cloned Taxi School Finland site."""
import argparse
import http.server
import mimetypes
import os
import re
import socketserver
import webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))

TOPIC_SLUGS = {
    "1": "assisting-safety",
    "2": "special-needs-passengers",
    "3": "customer-service",
    "4": "rights-duties",
    "5": "traffic-safety",
}

LEGACY_REDIRECTS = {
    "/harjoittelu/koeharjoittelu": "/#/home",
    "/harjoittelu/koeharjoittelu/aihe/1": "/#/practice/assisting-safety",
    "/harjoittelu/koeharjoittelu/aihe/2": "/#/practice/special-needs-passengers",
    "/harjoittelu/koeharjoittelu/aihe/3": "/#/practice/customer-service",
    "/harjoittelu/koeharjoittelu/aihe/4": "/#/practice/rights-duties",
    "/harjoittelu/koeharjoittelu/aihe/5": "/#/practice/traffic-safety",
    "/harjoittelu/koeharjoittelu/koe": "/#/exam",
    "/tietosuojaseloste": "/#/privacy",
}


def resolve_legacy_redirect(url_path):
    clean = "/" + url_path.strip("/") if url_path != "/" else "/"
    if clean in LEGACY_REDIRECTS:
        return LEGACY_REDIRECTS[clean]
    m = re.fullmatch(r"/harjoittelu/koeharjoittelu/tulos/([^/]+)", clean)
    if m:
        return f"/#/results/{m.group(1)}"
    m = re.fullmatch(r"/harjoittelu/koeharjoittelu/tulos/([^/]+)/virheet", clean)
    if m:
        return f"/#/results/{m.group(1)}/mistakes"
    m = re.fullmatch(r"/harjoittelu/koeharjoittelu/materiaali/6(?:/([^/]+))?", clean)
    if m:
        return f"/#/study/{m.group(1) or '1'}"
    m = re.fullmatch(r"/harjoittelu/koeharjoittelu/materiaali/7(?:/([^/]+))?", clean)
    if m:
        return f"/#/dictionary/{m.group(1) or '1'}"
    return None

mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("text/css", ".css")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("application/json", ".json")


class SpaHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _handle_route(self):
        url_path = self.path.split("?", 1)[0].split("#", 1)[0]
        rel = url_path.lstrip("/")
        target = os.path.join(ROOT, rel)
        # Serve real files directly; redirect legacy or non-hash routes to hash URLs
        if not rel or os.path.isfile(target):
            return False
        redirect_target = resolve_legacy_redirect(url_path)
        if redirect_target:
            self.send_response(302)
            self.send_header("Location", redirect_target)
            self.end_headers()
            return True
        if "." in os.path.basename(rel) and not rel.endswith(".html"):
            self.send_error(404, "File not found")
            return True
        self.send_response(302)
        self.send_header("Location", f"/#/{rel}")
        self.end_headers()
        return True

    def do_GET(self):
        if not self._handle_route():
            return super().do_GET()

    def do_HEAD(self):
        if not self._handle_route():
            return super().do_HEAD()

    def log_message(self, format, *args):
        pass


class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    parser = argparse.ArgumentParser(description="Serve cloned edu.taxischoolfinland.fi offline")
    parser.add_argument("--port", type=int, default=8088, help="Port to listen on (default: 8088)")
    parser.add_argument("--open", action="store_true", help="Open browser automatically")
    args = parser.parse_args()

    port = args.port
    server = None
    for candidate in range(port, port + 20):
        try:
            server = ReusableTCPServer(("127.0.0.1", candidate), SpaHandler)
            port = candidate
            break
        except OSError:
            continue
    if server is None:
        raise RuntimeError(f"Could not bind any port near {args.port}")

    url = f"http://127.0.0.1:{port}/#/home"
    print(f"Serving offline Taxi School Finland clone at {url}")
    print("Press Ctrl+C to stop.")
    if args.open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
        server.shutdown()


if __name__ == "__main__":
    main()
