"""Servidor local sin caché, para iterar el diseño sin recargas forzadas.

    python3 servidor.py          # http://localhost:5178
"""
import functools
import http.server
import pathlib
import sys

PUERTO = int(sys.argv[1]) if len(sys.argv) > 1 else 5178
RAIZ = pathlib.Path(__file__).resolve().parent


class SinCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    manejador = functools.partial(SinCache, directory=str(RAIZ))
    with http.server.ThreadingHTTPServer(("127.0.0.1", PUERTO), manejador) as s:
        print(f"App del rendidor en http://localhost:{PUERTO}")
        s.serve_forever()
