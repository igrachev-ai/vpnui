#!/usr/bin/env python3
"""Локальный мост AdGuard VPN CLI -> веб-интерфейс (igrachev-ai/vpnui).

Запуск из папки репозитория:  python3 bridge.py [--port 8766] [--host 127.0.0.1]
Открывать:                    http://127.0.0.1:8766/

Только stdlib. CLI вызывается с LC_ALL=C и без \r (RU-локаль ломает list-locations);
пустой list-locations повторяется один раз (issue #205 в vpn-cli).
По умолчанию слушает только localhost — наружу ничего не смотрит.
"""
import argparse
import json
import os
import posixpath
import re
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

CLI = os.environ.get("ADGUARDVPN_CLI", "adguardvpn-cli")
MASK_EMAIL = os.environ.get("VPNUI_MASK_EMAIL") == "1"  # для публичных скриншотов
HERE = os.path.dirname(os.path.abspath(__file__))
ANSI = re.compile(r"\x1b\[[0-9;]*m")
CLI_LOCK = threading.Lock()  # параллельные вызовы CLI конфликтуют — сериализуем

# ---------------------------------------------------------------- CLI-обвязка

def run(args, timeout=90, cmd_override=None):
    """Запуск adguardvpn-cli (или другой команды); возврат (exit_code, чистый вывод)."""
    env = dict(os.environ, LC_ALL="C")
    t0 = time.time()
    cmd = (cmd_override if cmd_override is not None else [CLI]) + list(args)
    try:
        with CLI_LOCK:
            p = subprocess.run(cmd, capture_output=True, text=True,
                               env=env, timeout=timeout, stdin=subprocess.DEVNULL,
                               start_new_session=True)  # без этого CLI может ждать угасающий tty
    except FileNotFoundError:
        return 127, "adguardvpn-cli не найден. Установи CLI и повтори."
    except subprocess.TimeoutExpired:
        print("cli timeout: %s" % args, file=sys.stderr, flush=True)
        return 124, "Таймаут ожидания CLI."
    out = ANSI.sub("", (p.stdout or "") + (p.stderr or "")).replace("\r", "").strip()
    print("cli %s -> %d (%.2fs)" % (args, p.returncode, time.time() - t0), file=sys.stderr, flush=True)
    return p.returncode, out

# ------------------------------------------------------------------- парсеры

STATUS_PATTERNS = [
    (r"^Connected to (?P<loc>.*) in (?P<mode>\w+) mode(?P<rest>.*)$", "connected"),
    (r"^Connecting to (?P<loc>.*) in (?P<mode>\w+) mode", "connecting"),
    (r"^Connection lost\. Waiting to reconnect to (?P<loc>.*) in (?P<mode>\w+) mode", "waitrecovery"),
    (r"^Reconnecting to (?P<loc>.*) in (?P<mode>\w+) mode", "recovering"),
    (r"^Network lost\. Waiting to connect to (?P<loc>.*) in (?P<mode>\w+) mode", "waitnetwork"),
    (r"^VPN is disconnected", "disconnected"),
    (r"^VPN active, but status unavailable", "unavailable"),
]

def parse_status(out):
    for line in out.splitlines():
        line = line.strip()
        if not line:
            continue
        if "not logged in" in line.lower():
            return {"state": "disconnected", "raw": line, "logged_out": True}
        for pat, state in STATUS_PATTERNS:
            m = re.match(pat, line)
            if m:
                d = {"state": state, "raw": line}
                if m.groupdict().get("loc"):
                    d["location"] = m.group("loc").strip()
                if m.groupdict().get("mode"):
                    d["mode"] = m.group("mode").lower()
                return d
        break  # смотрим только первую содержательную строку, как CLI
    return {"state": "unavailable", "raw": out.splitlines()[0] if out else ""}

def parse_license(out):
    d = {"logged_in": "Logged in as" in out, "raw": out}
    m = re.search(r"Logged in as (.+)", out)
    d["email"] = m.group(1).strip() if m else ""
    if MASK_EMAIL and d["email"]:
        local, _, dom = d["email"].partition("@")
        d["email"] = "%s••••@%s" % (local[0], dom) if dom else "••••"
    m = re.search(r"using the (\w+) version", out)
    d["kind"] = m.group(1).upper() if m else ""
    m = re.search(r"Up to (\d+) devices", out)
    d["devices"] = int(m.group(1)) if m else None
    fixed = re.search(r"subscription is valid until (\d{4}-\d{2}-\d{2})", out)
    subs = re.search(r"subscription will be renewed on (\d{4}-\d{2}-\d{2})", out)
    d["date"] = (fixed or subs).group(1) if (fixed or subs) else None
    d["renews"] = bool(subs)
    m = re.search(r"([\d.]+) GB left", out)
    d["trafficLeft"] = float(m.group(1)) if m else None
    d["noTraffic"] = "out of free VPN traffic" in out
    return d

LOC_RE = re.compile(r"^([A-Z]{2})\s+(.+?)\s{2,}(.+?)\s{2,}(\d+)\s*$")

def parse_locations():
    rows = []
    for _ in range(2):  # первый вызов может вернуть пусто (issue #205)
        rc, out = run(["list-locations"])
        if rc == 127:
            return rows, out
        rows = [LOC_RE.match(l.rstrip()) for l in out.splitlines()]
        rows = [m for m in rows if m]
        if rows:
            break
    locs, seen = [], {}
    for m in rows:
        iso, country, city_raw, ping = m.group(1), m.group(2).strip(), m.group(3).strip(), int(m.group(4))
        virtual = city_raw.endswith("(Virtual)")
        city_en = city_raw[:-len("(Virtual)")].strip() if virtual else city_raw
        code = CODES.get(city_en) or re.sub(r"[^a-z0-9]", "", city_en.lower())[:3]
        cid = "%s-%s" % (iso.lower(), code)
        seen[cid] = seen.get(cid, 0) + 1
        if seen[cid] > 1:
            cid = "%s-%d" % (cid, seen[cid])
        locs.append({
            "id": cid, "iso": iso,
            "country": COUNTRY_RU.get(country, country), "ecn": country,
            "city": CITY_RU.get(city_en, city_en), "en": city_en,
            "q": city_raw, "ping": ping, "virtual": virtual,
        })
    return locs, ""

def boolval(v):
    v = v.lower()
    if v.startswith("default"):
        return "on" in v
    return v in ("on", "true", "yes")

CONFIG_LABELS = {
    "Mode": ("mode", lambda v: v.lower()),
    "SOCKS port": ("socksPort", lambda v: int(v)),
    "SOCKS host": ("socksHost", str),
    "SOCKS username": ("socksUser", str),
    "DNS upstream": ("dns", lambda v: "" if v.lower().startswith("default") else v),
    "Update channel": ("channel", lambda v: v.lower()),
    "Protocol": ("protocol", lambda v: "quic" if ("QUIC" in v or "HTTP/3" in v) else ("http2" if "HTTP/2" in v else "auto")),
    "Post-quantum cryptography": ("postQuantum", boolval),
    "Change system DNS": ("systemDns", boolval),
    "Crash reporting": ("crash", boolval),
    "Send anonymized usage data": ("telemetry", boolval),
    "Show hints": ("hints", boolval),
    "Debug logging": ("debug", boolval),
    "Show notifications": ("notifications", boolval),
    "Exclusions TCP early ACK": ("tcpEarlyAck", boolval),
    "Exclusions pre-resolve": ("preresolve", boolval),
    "TUN interface name": ("tunName", lambda v: "" if v == "not set" else v),
}

def parse_config():
    rc, out = run(["config", "show"])
    if rc != 0:
        return {}, out
    raw = {}
    for l in out.splitlines():
        m = re.match(r"^\t(.+?): (.*)$", l)
        if m:
            raw[m.group(1)] = m.group(2).strip()
    d = {}
    for label, (key, fn) in CONFIG_LABELS.items():
        if label in raw:
            try:
                d[key] = fn(raw[label])
            except (ValueError, AttributeError):
                pass
    d["raw"] = raw
    return d, ""

def parse_exclusions():
    rc, out = run(["site-exclusions", "mode"])
    m = re.search(r"mode is (\w+)", out)
    mode = m.group(1).lower() if m else "general"
    if rc != 0:
        return {"mode": mode, "general": [], "selective": [], "error": out}
    lists = {}
    for fm in ("general", "selective"):
        rc2, out2 = run(["site-exclusions", "show", "--for-mode", fm])
        items = []
        if rc2 == 0:
            for l in out2.splitlines():
                l = l.strip()
                if not l or l.lower().startswith("exclusions for"):
                    continue
                items.append(l)
        lists[fm] = items
    return {"mode": mode, "general": lists["general"], "selective": lists["selective"]}

_VERSION_CACHE = {}

def version_info():
    if "v" in _VERSION_CACHE:
        return _VERSION_CACHE["v"]
    rc, out = run(["--version"], timeout=20)
    m = re.search(r"(\d+)\.(\d+)\.(\d+)(\S*)", out or "")
    res = (tuple(int(x) for x in m.groups()[:3]), out.splitlines()[0] if out else CLI) if m else (None, out or CLI)
    _VERSION_CACHE["v"] = res
    return res

def parse_check_update():
    rc, out = run(["check-update"], timeout=120)
    cur, ver_str = version_info()
    m = re.search(r"(?<![\d.])(\d+)\.(\d+)\.(\d+)(?:[-\w.]*)", out or "")
    latest = tuple(int(x) for x in m.groups()) if m else None
    available = bool(latest and cur and latest > cur)
    return {"available": available,
            "version": "%s.%s.%s" % latest if latest else "",
            "current": ver_str, "raw": out}

# ------------------------------------------------------------------ вход/логин

LOGIN = {"stage": "idle", "link": "", "ttl": 0, "error": "", "log": []}
LOGIN_LOCK = threading.Lock()

def login_start():
    with LOGIN_LOCK:
        if LOGIN["stage"] in ("running", "waiting"):
            return
        LOGIN.update(stage="running", link="", ttl=0, error="", log=[])

    def worker():
        env = dict(os.environ, LC_ALL="C")
        try:
            import pty
            import select
            master, slave = pty.openpty()
            p = subprocess.Popen([CLI, "login"], stdout=slave,
                                 stderr=subprocess.STDOUT,
                                 env=env, stdin=subprocess.DEVNULL,
                                 start_new_session=True)
            os.close(slave)
        except FileNotFoundError:
            LOGIN.update(stage="error", error="adguardvpn-cli не найден")
            return
        buf = ""
        deadline = time.time() + 300
        while time.time() < deadline:
            r, _, _ = select.select([master], [], [], 2)
            if not r:
                if p.poll() is not None:
                    break
                continue
            try:
                chunk = os.read(master, 4096)
            except OSError:
                break
            if not chunk:
                break
            buf += chunk.decode("utf-8", "replace")
            while "\n" in buf:
                line, buf = buf.split("\n", 1)
                line = ANSI.sub("", line).replace("\r", "").strip()
                if not line:
                    continue
                LOGIN["log"].append(line)
                m = re.search(r"available for (\d+) seconds: (\S+)", line)
                if m:
                    LOGIN.update(stage="waiting", ttl=int(m.group(1)), link=m.group(2))
                if "Successfully Logged in" in line or "already logged in" in line:
                    LOGIN["stage"] = "done"
        try:
            os.close(master)
        except OSError:
            pass
        rc = p.wait()
        line = ANSI.sub("", buf).replace("\r", "").strip()
        if line:
            LOGIN["log"].append(line)
        if LOGIN["stage"] not in ("done",):
            if rc == 0:
                LOGIN["stage"] = "done"
            else:
                LOGIN.update(stage="error", error=" · ".join(LOGIN["log"][-3:]) or "login failed")

    threading.Thread(target=worker, daemon=True).start()

# ------------------------------------------------------------- настройки -> CLI

BOOL_KEYS = {"postQuantum", "systemDns", "crash", "telemetry", "hints", "debug",
             "notifications", "tcpEarlyAck", "preresolve"}
BOOL_CMD = {
    "postQuantum": "set-post-quantum", "systemDns": "set-change-system-dns",
    "crash": "set-crash-reporting", "telemetry": "set-telemetry",
    "hints": "set-show-hints", "debug": "set-debug-logging",
    "notifications": "set-show-notifications",
    "tcpEarlyAck": "set-exclusions-tcp-early-ack", "preresolve": "set-exclusions-preresolve",
}
SETTINGS_CMD = {
    "mode": "set-mode", "socksPort": "set-socks-port", "socksHost": "set-socks-host",
    "socksUser": "set-socks-username", "socksPass": "set-socks-password",
    "socksClearAuth": "clear-socks-auth", "dns": "set-dns", "protocol": "set-protocol",
    "channel": "set-update-channel", "routing": "set-tun-routing-mode",
    "tunName": "set-tun-device-name", "boundIf": "set-bound-if-override",
    "maxQueries": "set-exclusions-preresolve-max-queries",
    "scannablePorts": "set-exclusions-scannable-ports",
}

def apply_setting(key, value):
    if key == "dns":
        return run(["config", "set-dns", value or "default"])
    if key == "socksClearAuth":
        return run(["config", "clear-socks-auth"])
    if key in BOOL_KEYS:
        return run(["config", BOOL_CMD[key], "on" if value else "off"])
    if key in SETTINGS_CMD:
        if value in (None, ""):
            return 2, "Пустое значение для %s" % SETTINGS_CMD[key]
        return run(["config", SETTINGS_CMD[key], str(value)])
    return 2, "Неизвестная настройка: %s" % key

# ------------------------------------------------------------- переводы интерфейса
# Те же словари, что в генераторе мок-данных (реальный вывод list-locations 10.12.2026).

CITY_RU = {
    'Sofia': 'София', 'Istanbul': 'Стамбул', 'Zagreb': 'Загреб', 'Bucharest': 'Бухарест', 'Bratislava': 'Братислава',
    'Kyiv': 'Киев', 'Brussels': 'Брюссель', 'Copenhagen': 'Копенгаген', 'Milan': 'Милан', 'Luxembourg': 'Люксембург',
    'Marseille': 'Марсель', 'Zurich': 'Цюрих', 'Paris': 'Париж', 'Athens': 'Афины', 'London': 'Лондон', 'Riga': 'Рига',
    'Amsterdam': 'Амстердам', 'Frankfurt': 'Франкфурт', 'Warsaw': 'Варшава', 'Vilnius': 'Вильнюс', 'Prague': 'Прага',
    'Stockholm': 'Стокгольм', 'Vienna': 'Вена', 'Helsinki': 'Хельсинки', 'Dublin': 'Дублин', 'Oslo': 'Осло',
    'Palermo': 'Палермо', 'Rome': 'Рим', 'Chișinău': 'Кишинёв', 'Berlin': 'Берлин', 'Cairo': 'Каир',
    'Manchester': 'Манчестер', 'Tallinn': 'Таллин', 'Belgrade': 'Белград', 'Lisbon': 'Лиссабон', 'Barcelona': 'Барселона',
    'Madrid': 'Мадрид', 'Budapest': 'Будапешт', 'Tel Aviv': 'Тель-Авив', 'Moscow': 'Москва', 'Nicosia': 'Никосия',
    'New York': 'Нью-Йорк', 'Montreal': 'Монреаль', 'Boston': 'Бостон', 'Chicago': 'Чикаго', 'Toronto': 'Торонто',
    'Atlanta': 'Атланта', 'Miami': 'Майами', 'Lagos': 'Лагос', 'Dallas': 'Даллас', 'Denver': 'Денвер',
    'Mexico City': 'Мехико', 'Vancouver': 'Ванкувер', 'Manila': 'Манила', 'Mumbai': 'Мумбаи',
    'Silicon Valley': 'Кремниевая долина', 'Los Angeles': 'Лос-Анджелес', 'Phnom Penh': 'Пномпень', 'Jakarta': 'Джакарта',
    'Las Vegas': 'Лас-Вегас', 'Singapore': 'Сингапур', 'Seattle': 'Сиэтл', 'Hanoi': 'Ханой', 'Kathmandu': 'Катманду',
    'Phoenix': 'Финикс', 'Taipei': 'Тайбэй', 'Bogota': 'Богота', 'Bangkok': 'Бангкок', 'Johannesburg': 'Йоханнесбург',
    'Dubai': 'Дубай', 'Astana': 'Астана', 'Lima': 'Лима', 'Santiago': 'Сантьяго', 'São Paulo': 'Сан-Паулу',
    'Buenos Aires': 'Буэнос-Айрес', 'Hong Kong': 'Гонконг', 'Seoul': 'Сеул', 'Shanghai': 'Шанхай', 'Tokyo': 'Токио',
    'Sydney': 'Сидней', 'Auckland': 'Окленд',
}
COUNTRY_RU = {
    'Bulgaria': 'Болгария', 'Turkey': 'Турция', 'Croatia': 'Хорватия', 'Romania': 'Румыния', 'Slovakia': 'Словакия',
    'Ukraine': 'Украина', 'Belgium': 'Бельгия', 'Denmark': 'Дания', 'Italy': 'Италия', 'Luxembourg': 'Люксембург',
    'France': 'Франция', 'Switzerland': 'Швейцария', 'Greece': 'Греция', 'United Kingdom': 'Великобритания',
    'Latvia': 'Латвия', 'Netherlands': 'Нидерланды', 'Germany': 'Германия', 'Poland': 'Польша', 'Lithuania': 'Литва',
    'Czechia': 'Чехия', 'Sweden': 'Швеция', 'Austria': 'Австрия', 'Finland': 'Финляндия', 'Ireland': 'Ирландия',
    'Norway': 'Норвегия', 'Moldova': 'Молдова', 'Egypt': 'Египет', 'Estonia': 'Эстония', 'Serbia': 'Сербия',
    'Portugal': 'Португалия', 'Spain': 'Испания', 'Hungary': 'Венгрия', 'Israel': 'Израиль', 'Russia': 'Россия',
    'Cyprus': 'Кипр', 'United States': 'США', 'Canada': 'Канада', 'Nigeria': 'Нигерия', 'Mexico': 'Мексика',
    'Philippines': 'Филиппины', 'India': 'Индия', 'Cambodia': 'Камбоджа', 'Indonesia': 'Индонезия',
    'Singapore': 'Сингапур', 'Vietnam': 'Вьетнам', 'Nepal': 'Непал', 'Taiwan': 'Тайвань', 'Colombia': 'Колумбия',
    'Thailand': 'Таиланд', 'South Africa': 'Южная Африка', 'UAE': 'ОАЭ', 'Kazakhstan': 'Казахстан', 'Peru': 'Перу',
    'Chile': 'Чили', 'Brazil': 'Бразилия', 'Argentina': 'Аргентина', 'Hong Kong': 'Гонконг', 'South Korea': 'Южная Корея',
    'China': 'Китай', 'Japan': 'Япония', 'Australia': 'Австралия', 'New Zealand': 'Новая Зеландия',
}
CODES = {
    'Sofia': 'sof', 'Istanbul': 'ist', 'Zagreb': 'zag', 'Bucharest': 'otp', 'Bratislava': 'bts', 'Kyiv': 'kbp',
    'Brussels': 'bru', 'Copenhagen': 'cph', 'Milan': 'mil', 'Luxembourg': 'lux', 'Marseille': 'mrs', 'Zurich': 'zrh',
    'Paris': 'par', 'Athens': 'ath', 'London': 'lon', 'Riga': 'rix', 'Amsterdam': 'ams', 'Frankfurt': 'fra',
    'Warsaw': 'waw', 'Vilnius': 'vno', 'Prague': 'prg', 'Stockholm': 'sto', 'Vienna': 'vie', 'Helsinki': 'hel',
    'Dublin': 'dub', 'Oslo': 'osl', 'Palermo': 'pmo', 'Rome': 'rome', 'Chișinău': 'kiv', 'Berlin': 'ber',
    'Cairo': 'cai', 'Manchester': 'man', 'Tallinn': 'tll', 'Belgrade': 'beg', 'Lisbon': 'lis', 'Barcelona': 'bcn',
    'Madrid': 'mad', 'Budapest': 'bud', 'Tel Aviv': 'tlv', 'Moscow': 'mow', 'Nicosia': 'nic', 'New York': 'nyc',
    'Montreal': 'mtl', 'Boston': 'bos', 'Chicago': 'chi', 'Toronto': 'tor', 'Atlanta': 'atl', 'Miami': 'mia',
    'Lagos': 'los', 'Dallas': 'dal', 'Denver': 'den', 'Mexico City': 'mex', 'Vancouver': 'van', 'Manila': 'mnl',
    'Mumbai': 'bom', 'Silicon Valley': 'svc', 'Los Angeles': 'lax', 'Phnom Penh': 'pnh', 'Jakarta': 'jkt',
    'Las Vegas': 'las', 'Singapore': 'sin', 'Seattle': 'sea', 'Hanoi': 'han', 'Kathmandu': 'ktm', 'Phoenix': 'phx',
    'Taipei': 'tpe', 'Bogota': 'bog', 'Bangkok': 'bkk', 'Johannesburg': 'jnb', 'Dubai': 'dxb', 'Astana': 'ast',
    'Lima': 'lim', 'Santiago': 'scl', 'São Paulo': 'gru', 'Buenos Aires': 'bue', 'Hong Kong': 'hkg', 'Seoul': 'icn',
    'Shanghai': 'sha', 'Tokyo': 'tyo', 'Sydney': 'syd', 'Auckland': 'akl',
}

# ---------------------------------------------------------------- HTTP-слой

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):  # тихо
        pass

    def send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        if not n:
            return {}
        try:
            return json.loads(self.rfile.read(n).decode("utf-8") or "{}")
        except ValueError:
            return {}

    def do_GET(self):
        path = urlparse(self.path).path
        try:
            if path == "/api/health":
                cur, ver = version_info()
                rc, _ = run(["status"], timeout=20)
                return self.send_json({"ok": True, "cli": CLI, "version": ver, "cliReachable": rc != 127,
                                       "root": os.geteuid() == 0})
            if path == "/api/status":
                rc, out = run(["status"], timeout=30)
                if rc == 127:
                    return self.send_json({"ok": False, "error": out}, 500)
                d = parse_status(out)
                d["ok"] = True
                return self.send_json(d)
            if path == "/api/license":
                rc, out = run(["license"], timeout=60)
                d = parse_license(out)
                d["ok"] = True
                return self.send_json(d)
            if path == "/api/config":
                d, err = parse_config()
                if err:
                    return self.send_json({"ok": False, "error": err}, 500)
                d["ok"] = True
                return self.send_json(d)
            if path == "/api/locations":
                locs, err = parse_locations()
                if err:
                    return self.send_json({"ok": False, "error": err}, 500)
                return self.send_json({"ok": True, "locations": locs})
            if path == "/api/exclusions":
                return self.send_json(dict(parse_exclusions(), ok=True))
            if path == "/api/check-update":
                return self.send_json(dict(parse_check_update(), ok=True))
            if path == "/api/login/state":
                return self.send_json(dict(LOGIN, ok=True))
            return self.serve_static(path)
        except BrokenPipeError:
            pass
        except Exception as e:  # не ронять сервер на ошибке парсера
            return self.send_json({"ok": False, "error": "bridge: %s" % e}, 500)

    def do_POST(self):
        path = urlparse(self.path).path
        body = self.read_json()
        try:
            if path == "/api/connect":
                args = ["connect"]
                if body.get("fastest"):
                    args.append("-f")
                elif body.get("q"):
                    args += ["-l", str(body["q"])]
                if os.geteuid() != 0:
                    # привилегии только на запуск сервиса: sudo NOPASSWD на сам CLI
                    rc0, _ = run(["-n", "-E", CLI, "--version"], timeout=15, cmd_override=["sudo"])
                    if rc0 != 0:
                        return self.send_json({"ok": False, "needSudo": True,
                                               "error": "Нет NOPASSWD для adguardvpn-cli: добавь в /etc/sudoers.d "
                                                        "строку '<user> ALL=(ALL) NOPASSWD: <путь к adguardvpn-cli>' "
                                                        "(нужны оба пути — симлинк и Cellar) или запусти мост через sudo"}, 401)
                    rc, out = run(["-n", "-E", CLI] + args, timeout=120, cmd_override=["sudo"])
                else:
                    rc, out = run(args, timeout=120)
                return self.send_json({"ok": rc == 0, "output": out, **({"error": out} if rc else {})},
                                      200 if rc == 0 else 500)
            if path == "/api/disconnect":
                rc, out = run(["disconnect"], timeout=60)
                return self.send_json({"ok": rc == 0, "output": out, **({"error": out} if rc else {})},
                                      200 if rc == 0 else 500)
            if path == "/api/exclusions":
                op = body.get("op")
                fm = body.get("mode") if body.get("mode") in ("general", "selective") else None
                if op not in ("add", "remove", "clear", "mode"):
                    return self.send_json({"ok": False, "error": "op?"}, 400)
                if op == "mode":
                    args = ["site-exclusions", "mode", fm or "general"]
                else:
                    args = ["site-exclusions", op]
                    if fm:
                        args += ["--for-mode", fm]
                    if op in ("add", "remove") and body.get("domains"):
                        args += [str(d) for d in body["domains"]]
                rc, out = run(args, timeout=60)
                return self.send_json({"ok": rc == 0, "output": out, **({"error": out} if rc else {})},
                                      200 if rc == 0 else 500)
            if path == "/api/settings":
                key, value = body.get("key"), body.get("value")
                rc, out = apply_setting(key, value)
                return self.send_json({"ok": rc == 0, "output": out, **({"error": out} if rc else {})},
                                      200 if rc == 0 else 500)
            if path == "/api/login":
                login_start()
                return self.send_json(dict(LOGIN, ok=True))
            if path == "/api/login/state":
                return self.send_json(dict(LOGIN, ok=True))
            if path == "/api/logout":
                rc, out = run(["logout"], timeout=60)
                return self.send_json({"ok": rc == 0, "output": out, **({"error": out} if rc else {})},
                                      200 if rc == 0 else 500)
            if path == "/api/export-logs":
                args = ["export-logs"]
                if body.get("out"):
                    args += ["-o", str(body["out"])]
                if body.get("force"):
                    args.append("-f")
                rc, out = run(args, timeout=120)
                return self.send_json({"ok": rc == 0, "output": out, **({"error": out} if rc else {})},
                                      200 if rc == 0 else 500)
            if path == "/api/update":
                rc, out = run(["update", "-y"], timeout=300)
                return self.send_json({"ok": rc == 0, "output": out, **({"error": out} if rc else {})},
                                      200 if rc == 0 else 500)
            return self.send_json({"ok": False, "error": "нет такого API"}, 404)
        except BrokenPipeError:
            pass
        except Exception as e:
            return self.send_json({"ok": False, "error": "bridge: %s" % e}, 500)

    def serve_static(self, path):
        if path in ("/", ""):
            path = "/index.html"
        safe = posixpath.normpath(path).lstrip("/")
        if safe.startswith(".."):
            return self.send_json({"ok": False, "error": "404"}, 404)
        full = os.path.join(HERE, safe)
        if not os.path.isfile(full):
            return self.send_json({"ok": False, "error": "404 %s" % path}, 404)
        ext = os.path.splitext(full)[1].lower()
        types = {".html": "text/html", ".js": "text/javascript", ".css": "text/css",
                 ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
                 ".ico": "image/x-icon", ".json": "application/json"}
        ctype = types.get(ext)
        if not ctype:
            return self.send_json({"ok": False, "error": "404"}, 404)
        with open(full, "rb") as f:
            body = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype + ("; charset=utf-8" if ctype.startswith("text") else ""))
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

def main():
    ap = argparse.ArgumentParser(description="AdGuard VPN CLI bridge для веб-интерфейса")
    ap.add_argument("--port", type=int, default=8766)
    ap.add_argument("--host", default="127.0.0.1", help="по умолчанию только localhost")
    ap.add_argument("--cli", default=os.environ.get("ADGUARDVPN_CLI", "adguardvpn-cli"))
    a = ap.parse_args()
    globals()["CLI"] = a.cli
    srv = ThreadingHTTPServer((a.host, a.port), Handler)
    print("vpnui bridge: http://%s:%d/  (CLI: %s)" % (a.host, a.port, CLI))
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass

if __name__ == "__main__":
    main()
