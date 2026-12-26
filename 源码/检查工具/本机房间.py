# 两个本机客户端的独立检查场景。测试不注册任何局域网接口。
from pathlib import Path
import os, tempfile
room_data = tempfile.TemporaryDirectory(prefix="twinberry-check-")
os.environ["TWINBERRY_DATA"] = room_data.name

server = Path(__file__).resolve().parents[2] / '房间服务.py'
code = server.read_text(encoding='utf-8')
source = 'ip,subnet=address()'
if code.count(source) != 1:
    raise RuntimeError('请先检查房间服务的地址选择逻辑')
code = code.replace(source, "ip,subnet='127.0.0.1',ipaddress.IPv4Network('127.0.0.0/8')")
exec(compile(code, str(server), 'exec'), {'__file__': str(server), '__name__': '__main__'})

