"""The Supervisor read over the Unix socket every add-on gets: no token on the wire, the same answers and errors."""

from __future__ import annotations

import importlib.util
import json
import os
import socketserver
import threading
from http.server import BaseHTTPRequestHandler
from typing import ClassVar

import pytest

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "start_page")
spec = importlib.util.spec_from_file_location("server", os.path.join(ROOT, "server.py"))
server = importlib.util.module_from_spec(spec)
spec.loader.exec_module(server)


class Handler(BaseHTTPRequestHandler):
    seen: ClassVar[list] = []

    def log_message(self, *args):
        pass

    def address_string(self):
        return "unix"

    def do_GET(self):
        Handler.seen.append((self.path, self.headers.get("Authorization")))
        status, doc = (
            (404, {})
            if self.path == "/missing"
            else (200, {"result": "ok", "data": {"path": self.path}})
        )
        body = json.dumps(doc).encode()
        self.send_response(status)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


class UnixServer(socketserver.ThreadingUnixStreamServer):
    def get_request(self):
        request, _ = super().get_request()
        return request, ("unix", 0)


@pytest.fixture
def sock(tmp_path):
    Handler.seen.clear()
    path = str(tmp_path / "supervisor.sock")
    srv = UnixServer(path, Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield path
    srv.shutdown()
    srv.server_close()


def test_a_read_over_the_socket_returns_data_and_sends_no_token(sock):
    sup = server.Supervisor("", socket_path=sock)
    assert sup.get("/supervisor/info") == {"path": "/supervisor/info"}
    assert Handler.seen == [("/supervisor/info", None)]


def test_an_error_status_over_the_socket_is_a_supervisor_error(sock):
    with pytest.raises(server.SupervisorError, match="HTTP 404"):
        server.Supervisor("", socket_path=sock).get("/missing")


def test_a_missing_socket_is_a_supervisor_error_not_a_crash(tmp_path):
    with pytest.raises(server.SupervisorError, match="could not be read"):
        server.Supervisor("", socket_path=str(tmp_path / "none.sock")).get("/supervisor/info")
