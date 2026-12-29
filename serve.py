# Runs Beats Lab on this computer only. Tells the browser to always fetch the newest files.
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Server(ThreadingHTTPServer):
    request_queue_size = 64


class Fresh(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


Server(("127.0.0.1", 8765), Fresh).serve_forever()
