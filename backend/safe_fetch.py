"""Bounded HTTPS collector. DNS validated once per hop; connection pins that IP."""
import http.client
import ipaddress
import socket
import ssl
import time
from urllib.parse import urlsplit, urljoin, quote

MAX_BYTES = 2_000_000
MAX_HOPS = 4
TIME_BUDGET = 10
OPERATION_TIMEOUT = 4

class CollectionError(ValueError):
    pass

def destination(url):
    if not isinstance(url, str) or len(url) > 2048 or any(ord(c) < 33 for c in url) or "\\" in url:
        raise CollectionError("Use um endereço HTTPS válido.")
    try:
        parsed = urlsplit(url)
        if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password or parsed.port not in (None, 443):
            raise ValueError()
        host = parsed.hostname.encode("idna").decode("ascii")
        answers = socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)
        if not answers:
            raise ValueError()
        for answer in answers:
            ip = ipaddress.ip_address(answer[4][0])
            mapped = isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped is not None
            if not ip.is_global or ip.is_multicast or mapped:
                raise ValueError()
        return parsed, host, answers[0]
    except (ValueError, OSError, UnicodeError):
        raise CollectionError("O endereço não é público ou não é permitido.") from None

class PinnedHTTPS(http.client.HTTPSConnection):
    def __init__(self, host, answer, timeout):
        super().__init__(host, 443, timeout=timeout, context=ssl.create_default_context())
        self.answer = answer

    def connect(self):
        family, kind, proto, _, address = self.answer
        raw = socket.socket(family, kind, proto)
        try:
            raw.settimeout(self.timeout)
            raw.connect(address)
            self.sock = self._context.wrap_socket(raw, server_hostname=self.host)
        except BaseException:
            raw.close()
            raise

def fetch_html(url):
    deadline = time.monotonic() + TIME_BUDGET
    for hop in range(MAX_HOPS + 1):
        parsed, host, answer = destination(url)
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise CollectionError("A coleta excedeu o tempo permitido.")
        connection = PinnedHTTPS(host, answer, min(remaining, OPERATION_TIMEOUT))
        response = None
        try:
            path = quote(parsed.path or "/", safe="/%:@!$&'()*+,;=-._~")
            if parsed.query:
                path += "?" + quote(parsed.query, safe="/%?:@!$&'()*+,;=-._~")
            connection.request("GET", path, headers={"User-Agent": "C1NC0/1.0 (educational research)", "Accept": "text/html", "Accept-Encoding": "identity"})
            network_socket = connection.sock
            response = connection.getresponse()
            if response.status in (301, 302, 303, 307, 308):
                location = response.getheader("Location")
                if not location or hop == MAX_HOPS:
                    raise CollectionError("Redirecionamentos em excesso ou sem destino.")
                url = urljoin(url, location)
                continue
            if response.status != 200:
                raise CollectionError("O site não disponibilizou a página para coleta.")
            if response.getheader("Content-Encoding", "identity").lower() != "identity":
                raise CollectionError("O site enviou uma compressão não suportada.")
            if response.getheader("Content-Type", "").split(";")[0].lower() not in ("text/html", "application/xhtml+xml"):
                raise CollectionError("O endereço não retornou uma página HTML.")
            chunks, size = [], 0
            while True:
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    raise CollectionError("A coleta excedeu o tempo permitido.")
                network_socket.settimeout(min(remaining, OPERATION_TIMEOUT))
                chunk = response.read1(min(65536, MAX_BYTES + 1 - size))
                if not chunk:
                    break
                size += len(chunk)
                if size > MAX_BYTES:
                    raise CollectionError("A página excedeu o tamanho permitido.")
                chunks.append(chunk)
            return b"".join(chunks), url
        except (OSError, http.client.HTTPException):
            raise CollectionError("Não foi possível coletar a página. Você pode colar o texto.") from None
        finally:
            if response is not None:
                response.close()
            connection.close()
    raise CollectionError("Não foi possível concluir a coleta.")
