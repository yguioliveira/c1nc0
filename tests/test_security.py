from unittest.mock import patch
import socket
import pytest
from ml.safe_fetch import destination, fetch_html, CollectionError, MAX_BYTES

def answer(ip):
    return [(socket.AF_INET6 if ':' in ip else socket.AF_INET, socket.SOCK_STREAM, 6, '', (ip,443))]

@pytest.mark.parametrize('url', ['file:///etc/passwd','http://example.com','https://user:pass@example.com','https://example.com:8443','https://example.com\\@localhost','https://example.com/\r\nx:1'])
def test_invalid_urls(url):
    with pytest.raises(CollectionError): destination(url)

@pytest.mark.parametrize('ip',['127.0.0.1','10.0.0.1','169.254.169.254','100.64.0.1','0.0.0.0','224.0.0.1','::1','fc00::1','::ffff:127.0.0.1'])
def test_private_addresses(ip):
    with patch('socket.getaddrinfo',return_value=answer(ip)), pytest.raises(CollectionError): destination('https://example.com')

def test_mixed_dns_rejected():
    with patch('socket.getaddrinfo',return_value=answer('8.8.8.8')+answer('127.0.0.1')), pytest.raises(CollectionError): destination('https://example.com')

class Response:
    def __init__(self,status=200,headers=None,body=b'<html>ok</html>'):
        self.status=status; self.headers=headers or {'Content-Type':'text/html'}; self.body=body
    def getheader(self,key,default=None): return self.headers.get(key,default)
    def read1(self,count):
        result=self.body[:count];self.body=self.body[count:];return result
    def close(self): pass

class Connection:
    instances=[]
    responses=[]
    def __init__(self,*args): self.sock=self;self.instances.append(args)
    def settimeout(self,x): pass
    def request(self,*args,**kwargs): pass
    def getresponse(self): return self.responses.pop(0)
    def close(self): pass

def test_redirect_blocked_before_second_connection():
    Connection.instances=[];Connection.responses=[Response(302,{'Location':'https://localhost'})]
    def dns(host,*args,**kwargs): return answer('127.0.0.1' if host=='localhost' else '8.8.8.8')
    with patch('socket.getaddrinfo',side_effect=dns),patch('ml.safe_fetch.PinnedHTTPS',Connection),pytest.raises(CollectionError): fetch_html('https://example.com')
    assert len(Connection.instances)==1

@pytest.mark.parametrize('response',[Response(headers={'Content-Type':'image/png'}),Response(headers={'Content-Type':'text/html','Content-Encoding':'gzip'}),Response(body=b'x'*(MAX_BYTES+1))])
def test_payload_limits(response):
    Connection.responses=[response]
    with patch('socket.getaddrinfo',return_value=answer('8.8.8.8')),patch('ml.safe_fetch.PinnedHTTPS',Connection),pytest.raises(CollectionError):fetch_html('https://example.com')

def test_ip_pinned_and_hostname_used_for_tls():
    from ml.safe_fetch import PinnedHTTPS
    from unittest.mock import MagicMock
    raw,context=MagicMock(),MagicMock()
    connection=PinnedHTTPS('example.com',answer('8.8.8.8')[0],3)
    connection._context=context
    with patch('socket.socket',return_value=raw):connection.connect()
    raw.connect.assert_called_once_with(('8.8.8.8',443))
    context.wrap_socket.assert_called_once_with(raw,server_hostname='example.com')

def test_connection_close_response_and_unicode_path():
    class ClosingConnection(Connection):
        path=None
        def request(self,method,path,**kwargs): type(self).path=path
        def getresponse(self):
            self.sock=None
            return Response()
    with patch('socket.getaddrinfo',return_value=answer('8.8.8.8')),patch('ml.safe_fetch.PinnedHTTPS',ClosingConnection):
        html,url=fetch_html('https://example.com/notícia')
    assert html==b'<html>ok</html>'
    assert ClosingConnection.path=='/not%C3%ADcia'
