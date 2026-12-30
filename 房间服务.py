#!/usr/bin/env python3
"""双莓岛本机双人房。房间临时运行，岛民账户与经营进度保存在主机。"""
import ipaddress, json, math, os, re, secrets, socket, subprocess, sys, threading, time, webbrowser
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from http.cookies import CookieError, SimpleCookie
from importlib.util import module_from_spec, spec_from_file_location
import sqlite3
from pathlib import Path
from urllib.parse import urlsplit

ROOT=Path(__file__).resolve().parent
GAME=ROOT/'双莓岛_一起度假.html'
accounts=None

def load_accounts():
    folder=ROOT/'源码'
    module=folder/'civic.py'
    catalog=folder/'civic.json'
    if not module.is_file() or not catalog.is_file():
        sys.exit('未找到「源码/civic.py」或「源码/civic.json」。请解压完整游戏包后开房。')
    try:
        spec=spec_from_file_location('twinberry_civic',module)
        service=module_from_spec(spec)
        spec.loader.exec_module(service)
        obj=service.Accounts(json.loads(catalog.read_text(encoding='utf8')))
        obj.live_pair=live_pair
    except (OSError,ValueError,sqlite3.Error,ImportError):
        sys.exit('无法读取岛民资料或初始化本机存档。请检查资料文件、存档目录和磁盘空间。')
    return service,obj

TOKEN=secrets.token_urlsafe(16)
SEATS=[None,None]
shared={'stamps':set(),'dark':False,'sky':1,'screen':False,'start':time.monotonic()}
lock=threading.Lock()
def windows_lan():
    """Read active IPv4 links using the Windows IP Helper API, without a subprocess."""
    import ctypes as ct
    from ctypes.wintypes import DWORD, UINT, BYTE
    # Only fields up to the gateway are read. Windows supplies the allocation
    # size and linked list pointers rather than a fixed adapter record stride.
    class Address(ct.Structure):
        pass
    Address._fields_ = [('next', ct.POINTER(Address)), ('ip', ct.c_char * 16),
                        ('mask', ct.c_char * 16), ('context', DWORD)]

    class Adapter(ct.Structure):
        pass
    Adapter._fields_ = [
        ('next', ct.POINTER(Adapter)), ('combo', DWORD), ('name', ct.c_char * 260),
        ('description', ct.c_char * 132), ('size', UINT), ('address', BYTE * 8),
        ('index', DWORD), ('type', UINT), ('dhcp', UINT), ('current', ct.POINTER(Address)),
        ('addresses', Address), ('gateways', Address)
    ]
    local = '127.0.0.1', ipaddress.IPv4Network('127.0.0.1/32')
    try:
        query = ct.WinDLL('iphlpapi.dll').GetAdaptersInfo
        query.argtypes = (ct.c_void_p, ct.POINTER(DWORD))
        query.restype = DWORD
        n = DWORD(0)
        if query(None, ct.byref(n)) != 111 or not ct.sizeof(Adapter) <= n.value <= 16_777_216:
            return local
        buf = ct.create_string_buffer(n.value)
        if query(buf, ct.byref(n)) != 0:
            return local
        current = ct.cast(buf, ct.POINTER(Adapter))
        candidates = []
        while current:
            nic = current.contents
            current = nic.next
            if nic.type not in (6, 71) or nic.gateways.ip in (b'', b'0.0.0.0'):
                continue
            h = nic.addresses
            while h:
                addr = ipaddress.IPv4Address(h.ip.decode('ascii'))
                if not (addr.is_loopback or addr.is_unspecified or addr.is_link_local or addr.is_multicast):
                    subnet = ipaddress.IPv4Network((str(addr), h.mask.decode('ascii')), strict=False)
                    if subnet.prefixlen < 16:
                        subnet = ipaddress.IPv4Network((str(addr), 24), strict=False)
                    if subnet.prefixlen <= 30:
                        candidates.append((nic.type != 71, str(addr), subnet))
                h = h.next.contents if h.next else None
        if candidates:
            return min(candidates)[1:]
    except (OSError, ValueError, AttributeError):
        pass
    return local



def address():
    if '--local-only' in sys.argv:return '127.0.0.1',ipaddress.IPv4Network('127.0.0.0/8')
    if sys.platform=='win32':return windows_lan()
    # Use only a directly attached interface. Some campus Wi-Fi subnets use
    # globally numbered IPv4 addresses and are not classified as RFC1918.
    for name in ('en0','en1','en2'):
        try:
            def local_option(*opts):
                return subprocess.check_output(['/usr/sbin/ipconfig',*opts],timeout=2,stderr=subprocess.DEVNULL,text=True).strip()
            found=local_option('getifaddr',name)
            addr=ipaddress.IPv4Address(found)
            if addr.is_loopback or addr.is_unspecified or addr.is_multicast:continue
            try:mask=local_option('getoption',name,'subnet_mask')
            except (OSError,subprocess.SubprocessError):mask='255.255.255.0'
            subnet=ipaddress.IPv4Network((found,mask or '255.255.255.0'),strict=False)
            if subnet.prefixlen<16:subnet=ipaddress.IPv4Network((found,24),strict=False)
            return found,subnet
        except (OSError,subprocess.SubprocessError,ValueError):continue
    return '127.0.0.1',ipaddress.IPv4Network('127.0.0.1/32')

class LocalRoom(ThreadingHTTPServer):
    def handle_error(self,request,client_address):
        if isinstance(sys.exc_info()[1],(ConnectionResetError,ConnectionAbortedError,BrokenPipeError,TimeoutError)):
            return
        return super().handle_error(request,client_address)

    def verify_request(self,request,client_address):
        addr=ipaddress.IPv4Address(client_address[0])
        if self.server_address[0]=='127.0.0.1':return addr.is_loopback
        return addr in subnet
    def get_request(self):
        conn,addr=super().get_request()
        conn.settimeout(10)
        return conn,addr

def qrcode(url):
    try:
        from reportlab.graphics.barcode import qrencoder as qt
        q=qt.QRCode(None,qt.QRErrorCorrectLevel.M)
        q.addData(url);q.make()
        n=q.getModuleCount()
        d=''.join('M%d,%dh1v1h-1z'%(x+4,y+4) for y in range(n) for x in range(n) if q.isDark(y,x))
        return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" shape-rendering="crispEdges"><rect width="100%%" height="100%%" fill="white"/><path d="%s" fill="#083d3c"/></svg>'%(n+8,n+8,d)).encode()
    except Exception:return b''

def number(data,key,limit):
    x=float(data.get(key,0))
    if not math.isfinite(x):return 0
    return round(max(-limit,min(limit,x)),3)
def journey(raw):
    # Only numeric activity state and a fixed list of activity IDs cross the LAN.
    # Camera frames, photos and device-local albums are always private.
    if not isinstance(raw,dict) or raw.get('kind') not in ('car104','moonDate103','cable','skyCable','blockPutt10','meadowSport10','meadowPicnic10','groveBird10','lift10','karst10','pearlCruise10','jadeIncline10','passRoad10','airTour10','townLiner','coastRide10','riverRide10','airportRail','isletFerry10','greenBus','hall','cave','race','peak','lodge','wheel','coral','home','summitRail','summitGlide','summitHike','summitWatch','harborFerry','hoodRest','bus9','lantern','beachSurf'):
        return None
    out={'kind':raw['kind']}
    for key in ('id', 'start', 'from', 'to', 'u', 'v', 'd', 'r', 'p', 'q', 'yaw', 'lat', 'age', 'score', 'choice', 'index', 'revision', 'done', 'x', 'z', 'y', 'angle', 'ready', 'driver', 'power', 'points', 'brake', 'left', 'right', 'next', 'slot', 'target', 'curtain', 'lamp', 'mark', 'toast', 'host', 'meal', 'fish', 'item', 'lock', 'tea', 'photo', 'gear', 'food', 'invite', 'hold', 'room', 'cycle', 'action', 'sync', 'bearing', 'stars', 'theme', 'tilt', 'pick', 'switch', 'time', 'split', 'hit', 'light', 'closed', 'card', 'route', 'sign', 'seat', 'found', 'token', 'key', 'mode', 's', 'f', 'speed', 'last', 'best', 'vector', 'a', 'b', 'c', 'k', 'rate', 'leg'):
        if isinstance(raw.get(key),(float,int)) and math.isfinite(raw[key]):
            out[key]=round(max(-1e12,min(raw[key],1e12)),5)
    return out
def mark_local_load(now):
    # A second loopback tab shares this GPU. A one-sided, expiring hint
    # is stored on the *existing* seat only, never in the peer payload.
    active = [s for s in SEATS if s and now - s['last'] < 12]
    if len(active) == 1 and active[0].get('local'):
        active[0]['preparing'] = now + 70

def live_pair():
    # Same two physical seats as /sync. Keep the opaque presence tags off
    # the public peer position and never persist them to disk.
    with lock:
        now=time.monotonic()
        if all(s and now-s['last']<6 and s.get('seatKey') for s in SEATS):
            return tuple(s['seatKey'] for s in SEATS)
    return None

def sync(d, local=False):
    now=time.monotonic()
    ident=d.get('id')
    if not isinstance(ident,str) or not re.fullmatch('[a-z0-9]{10,70}',ident):raise ValueError
    for i,p in enumerate(SEATS):
        if p and now-p['last']>12:SEATS[i]=None
    seat=next((i for i,p in enumerate(SEATS) if p and p['id']==ident),None)
    if d.get('leave'):
        if seat!=None:SEATS[seat]=None
        return {'bye':True}
    if seat==None:
        if None not in SEATS:return {'full':True}
        seat=SEATS.index(None)
    pos={k:number(d,k,lim) for k,lim in [('x',9700),('y',1220),('z',9700),('yaw',100000),('pitch',2),('speed',160),('bank',1),('vy',96),('open',3),('warp',1e8)]}
    if d.get('mode')=='跳跃' and number(d,'second',.29)>0:
        pos['second']=number(d,'second',.29)
        pos['kickFrom']=number(d,'kickFrom',96)
    pos['trip']=journey(d.get('trip'))
    pos['outfit']=d['outfit'] if type(d.get('outfit')) is int and d['outfit'] in (1,2,3) else 0
    pos['appearance']=civic.appearance(d.get('appearance'),accounts.cfg) if accounts else {}
    pos['boat']=bool(d.get('boat'));pos['wave']=bool(d.get('wave'))
    pos['parked']=bool(d.get('parked'));pos['bx']=number(d,'bx',9700);pos['bz']=number(d,'bz',9700);pos['byaw']=number(d,'byaw',100000)
    pos['chat']=str(d.get('chat') or '')[:46];pos['mode']=str(d.get('mode') or '')[:18]
    pos['seq']=str(d.get('seq') or '')[:22]
    preparing=(SEATS[seat] or {}).get('preparing',0) if local else 0
    SEATS[seat]={'id':ident,'last':now,'pos':pos,'local':local}
    tag=d.get('seatKey')
    if isinstance(tag,str) and re.fullmatch('[a-f0-9]{32}',tag):
        SEATS[seat]['seatKey']=tag
    if SEATS[1-seat]:
        SEATS[1-seat].pop('preparing', None)
    elif now < preparing:
        SEATS[seat]['preparing']=preparing
    for k in list(d.get('stamps',[]))[:32]:
        if isinstance(k,str) and re.fullmatch('[a-z0-9_-]{1,18}',k) and len(shared['stamps'])<48:shared['stamps'].add(k)
    for k in ('dark','screen'):
        if type(d.get(k)) is bool:shared[k]=d[k]
    if type(d.get('sky')) is int and d['sky'] in (1,2,3):shared['sky']=d['sky']
    partner=SEATS[1-seat]
    civic_state={'clock':accounts.clock.packet(d.get('clock')),
                 'civicRevision':accounts.revision} if accounts else {}
    if not partner and now < preparing:
        civic_state['localLoad']=True
    return {**civic_state,'seat':seat,'peer':partner['pos'] if partner else None,'age':round(now-partner['last'],1) if partner else 0,
            'dark':shared['dark'],'sky':shared['sky'],'screen':shared['screen'],'time':round(now-shared['start'],2),'stamps':sorted(shared['stamps'])}
class Handler(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*args):pass
    def reply(self,body,ty='application/json',code=200,cookie=None):
        self.send_response(code)
        self.send_header('Content-Type',ty+'; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Cross-Origin-Resource-Policy','same-origin')
        if cookie:self.send_header('Set-Cookie',cookie)
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        try:self.wfile.write(body)
        except OSError: pass
    def ok(self):
        return self.headers.get('Host','') in addresses and self.server.verify_request(self.connection,self.client_address)
    def do_GET(self):
        if not self.ok():return self.reply(b'{}',code=403)
        target=urlsplit(self.path).path
        if target==entry:
            if self.client_address[0]=='127.0.0.1':
                with lock:mark_local_load(time.monotonic())
            return self.reply(GAME.read_bytes().replace(b'<!--ROOM-->',config),'text/html')
        if target==entry+'room.svg' and qr:return self.reply(qr,'image/svg+xml')
        if target=='/' and self.client_address[0]=='127.0.0.1':
            self.send_response(302);self.send_header('Location',entry);self.send_header('Content-Length','0');self.end_headers();return
        self.reply(b'{}',code=404)
    def citizen(self):
        # The room URL, matching Origin and tab-specific HttpOnly cookie
        # are independent. Auth data never enters the movement feed.
        if (not self.ok() or self.headers.get('Origin')!='http://'+self.headers.get('Host','')
                or self.headers.get_content_type()!='application/json'
                or self.headers.get('Transfer-Encoding') is not None):
            self.close_connection=True
            return self.reply(b'{}',code=403)
        fresh=None
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=civic.DESIGN_REQUEST_BYTES:raise ValueError
            payload=json.loads(self.rfile.read(n))
            if not isinstance(payload,dict):raise ValueError
            if n>8192 and not (payload.get('op')=='act' and payload.get('action') in ('build','design')
                               and isinstance(payload.get('args'),dict) and 'blueprint' in payload['args']):
                raise ValueError
            client=payload.get('client')
            if not isinstance(client,str) or not civic.CLIENT.fullmatch(client):raise ValueError
            cookie_name='tb9_'+client
            cookies=SimpleCookie(self.headers.get('Cookie',''))
            current=cookies.get(cookie_name)
            result,fresh=accounts.request(payload,current.value if current else '',self.client_address[0])
        except civic.Denied as err:
            result={'ok':False,'code':err.code,'message':err.message}
        except (TypeError,ValueError,AttributeError,OverflowError,RecursionError,CookieError):
            self.close_connection=True
            return self.reply(b'{}',code=400)
        except (OSError,sqlite3.Error):
            result={'ok':False,'code':'DISK','message':'主机未能完成存档，请检查磁盘空间或稍后再试。'}
        cookie=(f'{cookie_name}={fresh}; Path={entry}; HttpOnly; SameSite=Strict; '
                f'Max-Age={civic.SESSION_LIFETIME}') if fresh else None
        self.reply(json.dumps(result,ensure_ascii=False,allow_nan=False,separators=(',',':')).encode(),cookie=cookie)

    def do_POST(self):
        if self.path==entry+'citizen':return self.citizen()
        if self.client_address[0]=='127.0.0.1' and self.path==entry+'stop' and self.headers.get('Origin')=='http://127.0.0.1:'+str(port) and self.headers.get('Content-Length')=='3' and self.rfile.read(3)==b'end':
            self.reply(b'{}');self.close_connection=True
            threading.Thread(target=server.shutdown,daemon=True).start();return
        if not self.ok() or self.path!=entry+'sync' or self.headers.get('Origin') not in (None,'http://'+self.headers.get('Host','')):
            self.close_connection=True;return self.reply(b'{}',code=403)
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<4096:raise ValueError
            payload=json.loads(self.rfile.read(n))
            if not isinstance(payload,dict):raise ValueError
            with lock:reply=sync(payload, self.client_address[0]=='127.0.0.1')
            self.reply(json.dumps(reply,ensure_ascii=False).encode())
        except (TypeError,ValueError,AttributeError,OverflowError,RecursionError,CookieError):
            self.close_connection=True;return self.reply(b'{}',code=400)

if __name__=='__main__':
    if not GAME.is_file():sys.exit('请将启动器和游戏 HTML 放在同一文件夹。')
    civic,accounts=load_accounts()
    ip,subnet=address()
    for port in range(8796,8846):
        try:
            server=LocalRoom(('127.0.0.1',port),Handler)
            try:lan=LocalRoom((ip,port),Handler) if ip!='127.0.0.1' else None
            except OSError:
                server.server_close();continue
            break
        except OSError:continue
    else:sys.exit('房间端口已被占用，请稍后再试。')
    entry='/'+TOKEN+'/'
    addresses={h+':'+str(port) for h in [ip,'localhost','127.0.0.1']}
    url='http://'+ip+':'+str(port)+entry
    qr=qrcode(url)
    config=('<script>window.ROOM='+json.dumps(dict(url=url,qr=bool(qr)))+'</script>').encode()
    print('岛民档案保存在开房主机。仅在可信局域网内使用，注册请用独立游戏密码。',flush=True)
    print('双莓岛 · 两人房已开启\n同一 Wi-Fi 下的加入地址\n'+url+'\n\n游玩时请保留此窗口。按 Control + C 关闭房间。',flush=True)
    if ip=='127.0.0.1':print('当前仅本机可加入。若要邀请同伴，请确认连接到可信局域网并重新开房。')
    if lan:threading.Thread(target=lan.serve_forever,daemon=True).start()
    if '--open' in sys.argv:webbrowser.open('http://127.0.0.1:'+str(port)+entry)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:
        server.server_close()
        if lan:lan.shutdown();lan.server_close()
