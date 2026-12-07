"""Statlo Python LAN API, no third-party Python packages required.

This server binds to 0.0.0.0 to make it reachable from an iPhone on the
same trusted Wi-Fi. Do not expose port 8000 on the public internet.
"""
from __future__ import annotations

import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from calculations import calculate

LOCAL_WEB_ORIGINS = frozenset(("http://localhost:8081", "http://127.0.0.1:8081"))

class Handler(BaseHTTPRequestHandler):
    server_version = 'Statlo-Python/2.0'

    def local_web_origin(self):
        origin = self.headers.get('Origin')
        if self.client_address[0] == '127.0.0.1' and origin in LOCAL_WEB_ORIGINS:
            return origin
        return None

    def respond(self,status,payload):
        blob=json.dumps(payload,allow_nan=False,ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Content-Length',str(len(blob)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        origin = self.local_web_origin()
        if origin:
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Vary', 'Origin')
        self.end_headers()
        self.wfile.write(blob)

    def do_OPTIONS(self):
        origin = self.local_web_origin()
        if not origin:
            return self.respond(403, {'ok': False, 'error': 'Web origin not allowed'})
        methods = {'/api/health': 'GET', '/api/calculate': 'POST'}
        method = methods.get(self.path)
        if method is None:
            return self.respond(404, {'ok': False, 'error': 'Not found'})
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', origin)
        self.send_header('Access-Control-Allow-Methods', method)
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Vary', 'Origin')
        self.end_headers()

    def do_GET(self):
        if self.path == '/api/health':
            return self.respond(200,{'ok':True,'engine':'Python','activities':[1,2,3,4,5,6]})
        return self.respond(404,{'ok':False,'error':'Not found'})

    def do_POST(self):
        if self.path!='/api/calculate':return self.respond(404,{'ok':False,'error':'Not found'})
        try:
            ctype=self.headers.get('Content-Type','').lower()
            if not ctype.startswith('application/json'):return self.respond(415,{'ok':False,'error':'Content-Type must be application/json'})
            size=int(self.headers.get('Content-Length','0'))
            if size<=0 or size>100000:return self.respond(413,{'ok':False,'error':'JSON body required (max 100KB)'})
            payload=json.loads(self.rfile.read(size))
            if not isinstance(payload,dict):raise ValueError('Request must be a JSON object')
            act=payload.get('activity')
            if type(act) is not int:raise ValueError('Activity must be an integer')
            result=calculate(act,payload.get('inputs',{}))
            return self.respond(200,{'ok':True,'result':result})
        except (ValueError,TypeError,KeyError,OverflowError,ZeroDivisionError) as exc:
            return self.respond(400,{'ok':False,'error':str(exc)})
        except json.JSONDecodeError:
            return self.respond(400,{'ok':False,'error':'Malformed JSON'})
        except Exception:
            return self.respond(500,{'ok':False,'error':'Unexpected calculation server error'})

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--host',default='0.0.0.0')
    parser.add_argument('--port',type=int,default=8000)
    args=parser.parse_args()
    with ThreadingHTTPServer((args.host,args.port),Handler) as server:
        print('Statlo Python server listening on port',args.port)
        print('Open any activity in Statlo and choose Test connection.')
        print('Only run on a trusted private Wi-Fi. Press Ctrl+C to stop.')
        try:server.serve_forever()
        except KeyboardInterrupt:pass

if __name__=='__main__':main()
