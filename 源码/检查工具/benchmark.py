"""Offline WebGL device and real scene checks with a temporary browser profile."""
import argparse
import gzip
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import platform
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
import time

HERE = Path(__file__).resolve().parent
GAME = HERE.parent.parent / '双莓岛_一起度假.html'
PROBE = """<!doctype html><meta charset=utf-8><canvas id="stage" width=800 height=450></canvas>
<script>
const gl=document.querySelector('canvas').getContext('webgl2',{powerPreference:'high-performance'});
if(gl){gl.clearColor(.2,.3,.5,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.finish()}
const ext=gl&&gl.getExtension('WEBGL_debug_renderer_info');
fetch('done',{method:'POST',body:JSON.stringify({ok:!!gl,
renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
vendor:ext&&gl.getParameter(ext.UNMASKED_VENDOR_WEBGL),
maxTexture:gl&&gl.getParameter(gl.MAX_TEXTURE_SIZE),gpuMs:performance.now()})})
</script>"""


def find_browser(value):
    names = [
        value, os.environ.get('CHROME_BIN'),
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
        r'C:\Program Files\Google\Chrome\Application\chrome.exe',
        shutil.which('google-chrome'), shutil.which('chromium')
    ]
    for name in names:
        if name and Path(name).is_file():
            return str(name)
    raise SystemExit('请用 --browser 指定本机 Chrome 或 Edge 的可执行文件。')


def main():
    ap = argparse.ArgumentParser(description='双莓岛 · 隔离的显卡和游戏实机测试')
    ap.add_argument('--probe', action='store_true')
    ap.add_argument('--game', type=Path, default=GAME)
    ap.add_argument('--browser')
    ap.add_argument('--out', type=Path, default=Path('dist/measurements'))
    ap.add_argument('--seconds', type=float, default=4)
    ap.add_argument('--width', type=int, default=1920)
    ap.add_argument('--height', type=int, default=1080)
    ap.add_argument('--quality', choices=['auto', 'light', 'high', 'ultra'], default='high')
    ap.add_argument('--scenes', default='bay,falls,hospital,hotel,avenue,shore,evening,night')
    ap.add_argument('--pictures', action='store_true')
    ap.add_argument('--timeout', type=float, default=330)
    ap.add_argument('--angle', choices=['d3d11', 'metal', 'gl'])
    opts = ap.parse_args()
    browser = find_browser(opts.browser)
    opts.out.mkdir(exist_ok=True, parents=True)
    end = threading.Event()
    result = {}
    prefix = '/' + secrets.token_hex(18) + '/'
    cfg = dict(width=opts.width, height=opts.height, seconds=opts.seconds, pictures=opts.pictures,
               quality=opts.quality, scenes=opts.scenes.split(','))
    if opts.probe:
        page = PROBE.encode()
    else:
        raw = opts.game.read_bytes()
        if raw[:2] == b'\x1f\x8b':
            raw = gzip.decompress(raw)
        result['build'] = hashlib.sha256(raw).hexdigest()
        runner = (HERE / 'videoBench.js').read_text(encoding='utf-8')
        doc = raw.decode('utf-8')
        marker = '})();</script></body>'
        if doc.count(marker) != 1:
            raise RuntimeError('请重新生成游戏网页。')
        doc = doc.replace('requestAnimationFrame(run);', '')
        doc = doc.replace(marker, '\n;const benchCfg=' + json.dumps(cfg) + ';\n' + runner + '\n' + marker)
        page = doc.encode('utf-8')

    class LocalCheck(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            if self.path != prefix:
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(page)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(page)

        def do_POST(self):
            if not self.path.startswith(prefix):
                self.send_error(404)
                return
            size = int(self.headers.get('Content-Length', 0))
            if not 0 < size <= 8_388_608:
                self.send_error(413)
                return
            body = self.rfile.read(size)
            key = self.path[len(prefix):]
            if key in ('log', 'done'):
                obj = json.loads(body)
                if key == 'done':
                    result.update(obj)
                else:
                    print(json.dumps(obj, ensure_ascii=True), flush=True)
            elif opts.pictures and re.fullmatch(r'[a-zA-Z0-9_-]{1,30}\.jpg', key) and body[:2] == b'\xff\xd8':
                (opts.out / key).write_bytes(body)
            else:
                self.send_error(400)
                return
            self.send_response(204)
            self.end_headers()
            if key == 'done':
                end.set()

    server = ThreadingHTTPServer(('127.0.0.1', 0), LocalCheck)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    local_url = 'http://127.0.0.1:%d%s' % (server.server_port, prefix)
    root = Path(tempfile.mkdtemp(dir=opts.out.resolve(), prefix='gpu-profile-'))
    flags = [browser, '--headless=new', '--enable-gpu', '--no-first-run', '--no-default-browser-check',
             '--disable-extensions', '--disable-background-networking', '--disable-default-apps',
             '--disable-sync', '--disable-component-update', '--disable-background-timer-throttling',
             '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
             '--enable-precise-memory-info', '--force-device-scale-factor=1',
             '--user-data-dir=' + str(root), '--disk-cache-dir=' + str(root / 'cache'),
             '--window-size=%d,%d' % (opts.width, opts.height)]
    if opts.angle:
        flags.append('--use-angle=' + opts.angle)
    proc = None
    started = time.monotonic()
    try:
        with open(opts.out / 'browser.log', 'wb') as log:
            proc = subprocess.Popen(flags + [local_url], stdout=log, stderr=log,
                                    env=dict(os.environ, TMP=str(root), TEMP=str(root)))
            while not end.wait(.4):
                if proc.poll() is not None or time.monotonic() - started > opts.timeout:
                    raise RuntimeError('浏览器提前退出或等待超时，请检查输出目录中的 browser.log。')
        result.update({'os': platform.system(), 'browser': Path(browser).name,
                       'elapsed': round(time.monotonic() - started, 2)})
        (opts.out / 'result.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
        print(json.dumps(result, ensure_ascii=True), flush=True)
        return 0 if result.get('ok') else 2
    finally:
        if proc is not None and proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=6)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
        server.shutdown()
        server.server_close()
        for _ in range(8):
            try:
                shutil.rmtree(root)
                break
            except PermissionError:
                time.sleep(.6)
            except FileNotFoundError:
                break


if __name__ == '__main__':
    sys.exit(main())
