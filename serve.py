"""Minimal static file server for the SPA.

Serves the web/ directory with correct MIME types for ES modules.
"""
from __future__ import annotations

import argparse
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class AppServer(ThreadingHTTPServer):
    # A cold start can queue a burst of module and stylesheet requests.
    request_queue_size = 64


class AppHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 10
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".css": "text/css",
        ".html": "text/html",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def handle(self):
        try:
            super().handle()
        except ConnectionError:
            # The tab closed or navigated away during a transfer.
            self.close_connection = True

    def log_message(self, *args):  # keep test output quiet
        pass


def make_server(directory: str, port: int) -> ThreadingHTTPServer:
    handler = partial(AppHandler, directory=directory)
    return AppServer(("127.0.0.1", port), handler)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    here = os.path.dirname(os.path.abspath(__file__))
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--directory", default=os.path.join(here, "web"))
    args = parser.parse_args()
    httpd = make_server(args.directory, args.port)
    host, port = httpd.server_address
    print(f"serving {args.directory} at http://{host}:{port}/")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        httpd.shutdown()


if __name__ == "__main__":
    main()
