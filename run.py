#!/usr/bin/env python3
"""Lance JOSE Studio PRO dans le navigateur avec un serveur local."""
import http.server
import os
import socket
import webbrowser
from functools import partial

PORT = 8765
ROOT = os.path.dirname(os.path.abspath(__file__))


def local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except OSError:
        return "127.0.0.1"


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)


def main():
    os.chdir(ROOT)
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        s.bind(("", PORT))
    handler = partial(Handler)
    httpd = http.server.HTTPServer(("", PORT), handler)
    url = f"http://127.0.0.1:{PORT}/index.html"
    mobile = f"http://{local_ip()}:{PORT}/index.html"
    print("JOSE - Studio PRO")
    print(f"PC     : {url}")
    print(f"Mobile : {mobile}  (meme WiFi)")
    print("Ctrl+C pour quitter")
    webbrowser.open(url)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nArret.")
        httpd.shutdown()


if __name__ == "__main__":
    main()
