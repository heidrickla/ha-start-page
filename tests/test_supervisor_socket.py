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
def socket_path(tmp_path, monkeypatch):
    # Unix sockets have a short address limit even when the test directory is deep.
    monkeypatch.chdir(tmp_path)
    return "supervisor.sock"


@pytest.fixture
def sock(socket_path):
    Handler.seen.clear()
    with UnixServer(socket_path, Handler) as srv:
        thread = threading.Thread(target=srv.serve_forever, args=(0.01,), daemon=True)
        thread.start()
        try:
            yield socket_path
        finally:
            srv.shutdown()
            thread.join()


def test_a_read_over_the_socket_returns_data_and_sends_no_token(sock):
    sup = server.Supervisor("", socket_path=sock)
    assert sup.get("/supervisor/info") == {"path": "/supervisor/info"}
    assert Handler.seen == [("/supervisor/info", None)]


def test_an_error_status_over_the_socket_is_a_supervisor_error(sock):
    with pytest.raises(server.SupervisorError, match="HTTP 404"):
        server.Supervisor("", socket_path=sock).get("/missing")


def test_a_missing_socket_is_a_supervisor_error_not_a_crash(socket_path):
    with pytest.raises(server.SupervisorError, match="could not be read") as exc:
        server.Supervisor("", socket_path=socket_path).get("/supervisor/info")
    assert isinstance(exc.value.__cause__, FileNotFoundError)
