import http.server, os, re, sys
class H(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        p=self.translate_path(self.path); r=self.headers.get("Range")
        if not r or not os.path.isfile(p): return super().send_head()
        m=re.match(r"bytes=(\d*)-(\d*)",r); size=os.path.getsize(p)
        a=int(m.group(1) or 0); b=int(m.group(2)) if m.group(2) else size-1
        f=open(p,"rb"); f.seek(a); self.send_response(206)
        self.send_header("Content-Type",self.guess_type(p)); self.send_header("Accept-Ranges","bytes")
        self.send_header("Content-Range","bytes %d-%d/%d"%(a,b,size)); self.send_header("Content-Length",str(b-a+1)); self.end_headers()
        self._n=b-a+1; return f
    def copyfile(self,s,d):
        n=getattr(self,"_n",None)
        d.write(s.read(n) if n else s.read()); self._n=None
os.chdir(sys.argv[1]); http.server.ThreadingHTTPServer(("",8766),H).serve_forever()
