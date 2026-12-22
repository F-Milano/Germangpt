"""Run from repository root with Python and Chromium or Edge."""
import http.server, threading, tempfile, subprocess, sys
from pathlib import Path

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path != '/':
            return super().do_GET()
        html = Path('index.html').read_text(encoding='utf8')
        script = Path('tools/test.js').read_text(encoding='utf8')
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.end_headers()
        self.wfile.write(html.replace('<script type=', '<script>'+script+'</script><script type=').encode())

browser = sys.argv[1] if len(sys.argv)>1 else 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
with http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler) as server, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    result = subprocess.run([browser,'--headless','--disable-gpu','--no-first-run',
        '--user-data-dir='+profile,'--virtual-time-budget=20000','--dump-dom',
        'http://127.0.0.1:'+str(server.server_port)+'/'],capture_output=True,timeout=45)
    server.shutdown()
    if b'<body>PASS</body>' not in result.stdout:
        sys.exit(str(result.stdout[-400:])+str(result.stderr[-400:]))
    print('PASS')
