/* AdGuard VPN CLI — локальный веб-интерфейс.
   Покрывает только команды vpn-cli: status, connect/disconnect,
   list-locations, login/logout, license, config, site-exclusions,
   check-update/update, export-logs. Всё состояние — мок. */

const SNAP = {
  host: 'home-router',
  address: '192.168.1.1',
  version: '1.8.3',
  updateVersion: '1.9.3-beta.1',
  license: {
    kind: 'premium',           // premium | free
    devices: 10,
    date: '25.09.2027',
    renews: false,
    trafficLeft: 12.4,
  },
  locations: [
    { id: 'fastest', iso: 'A', country: 'Авто', city: 'Самая быстрая', en: 'Fastest', ping: 0, virtual: false },
    { id: 'ae-dxb', iso: 'AE', country: 'ОАЭ', city: 'Дубай', en: 'Dubai', ecn: 'UAE', ping: 242, virtual: false, premium: true },
    { id: 'ar-bue', iso: 'AR', country: 'Аргентина', city: 'Буэнос-Айрес', en: 'Buenos Aires', ecn: 'Argentina', ping: 285, virtual: false, premium: true },
    { id: 'at-vie', iso: 'AT', country: 'Австрия', city: 'Вена', en: 'Vienna', ecn: 'Austria', ping: 74, virtual: false },
    { id: 'au-syd', iso: 'AU', country: 'Австралия', city: 'Сидней', en: 'Sydney', ecn: 'Australia', ping: 320, virtual: false, premium: true },
    { id: 'be-bru', iso: 'BE', country: 'Бельгия', city: 'Брюссель', en: 'Brussels', ecn: 'Belgium', ping: 60, virtual: false },
    { id: 'bg-sof', iso: 'BG', country: 'Болгария', city: 'София', en: 'Sofia', ecn: 'Bulgaria', ping: 24, virtual: false },
    { id: 'br-gru', iso: 'BR', country: 'Бразилия', city: 'Сан-Паулу', en: 'São Paulo', ecn: 'Brazil', ping: 259, virtual: false, premium: true },
    { id: 'ca-mtl', iso: 'CA', country: 'Канада', city: 'Монреаль', en: 'Montreal', ecn: 'Canada', ping: 146, virtual: false, premium: true },
    { id: 'ca-tor', iso: 'CA', country: 'Канада', city: 'Торонто', en: 'Toronto', ecn: 'Canada', ping: 154, virtual: false, premium: true },
    { id: 'ca-van', iso: 'CA', country: 'Канада', city: 'Ванкувер', en: 'Vancouver', ecn: 'Canada', ping: 196, virtual: false, premium: true },
    { id: 'ch-zrh', iso: 'CH', country: 'Швейцария', city: 'Цюрих', en: 'Zurich', ecn: 'Switzerland', ping: 65, virtual: false },
    { id: 'cl-scl', iso: 'CL', country: 'Чили', city: 'Сантьяго', en: 'Santiago', ecn: 'Chile', ping: 250, virtual: false, premium: true },
    { id: 'cn-sha', iso: 'CN', country: 'Китай', city: 'Шанхай', en: 'Shanghai', ecn: 'China', ping: 296, virtual: true, premium: true },
    { id: 'co-bog', iso: 'CO', country: 'Колумбия', city: 'Богота', en: 'Bogota', ecn: 'Colombia', ping: 209, virtual: false, premium: true },
    { id: 'cy-nic', iso: 'CY', country: 'Кипр', city: 'Никосия', en: 'Nicosia', ecn: 'Cyprus', ping: 125, virtual: false },
    { id: 'cz-prg', iso: 'CZ', country: 'Чехия', city: 'Прага', en: 'Prague', ecn: 'Czechia', ping: 71, virtual: false },
    { id: 'de-ber', iso: 'DE', country: 'Германия', city: 'Берлин', en: 'Berlin', ecn: 'Germany', ping: 80, virtual: false },
    { id: 'de-fra', iso: 'DE', country: 'Германия', city: 'Франкфурт', en: 'Frankfurt', ecn: 'Germany', ping: 71, virtual: false },
    { id: 'dk-cph', iso: 'DK', country: 'Дания', city: 'Копенгаген', en: 'Copenhagen', ecn: 'Denmark', ping: 61, virtual: false },
    { id: 'ee-tll', iso: 'EE', country: 'Эстония', city: 'Таллин', en: 'Tallinn', ecn: 'Estonia', ping: 87, virtual: false },
    { id: 'eg-cai', iso: 'EG', country: 'Египет', city: 'Каир', en: 'Cairo', ecn: 'Egypt', ping: 82, virtual: false, premium: true },
    { id: 'es-bcn', iso: 'ES', country: 'Испания', city: 'Барселона', en: 'Barcelona', ecn: 'Spain', ping: 89, virtual: false },
    { id: 'es-mad', iso: 'ES', country: 'Испания', city: 'Мадрид', en: 'Madrid', ecn: 'Spain', ping: 90, virtual: false },
    { id: 'fi-hel', iso: 'FI', country: 'Финляндия', city: 'Хельсинки', en: 'Helsinki', ecn: 'Finland', ping: 74, virtual: false },
    { id: 'fr-mrs', iso: 'FR', country: 'Франция', city: 'Марсель', en: 'Marseille', ecn: 'France', ping: 65, virtual: false },
    { id: 'fr-par', iso: 'FR', country: 'Франция', city: 'Париж', en: 'Paris', ecn: 'France', ping: 66, virtual: false },
    { id: 'gb-lon', iso: 'GB', country: 'Великобритания', city: 'Лондон', en: 'London', ecn: 'United Kingdom', ping: 67, virtual: false },
    { id: 'gb-man', iso: 'GB', country: 'Великобритания', city: 'Манчестер', en: 'Manchester', ecn: 'United Kingdom', ping: 84, virtual: false },
    { id: 'gr-ath', iso: 'GR', country: 'Греция', city: 'Афины', en: 'Athens', ecn: 'Greece', ping: 67, virtual: false },
    { id: 'hk-hkg', iso: 'HK', country: 'Гонконг', city: 'Гонконг', en: 'Hong Kong', ecn: 'Hong Kong', ping: 291, virtual: false, premium: true },
    { id: 'hr-zag', iso: 'HR', country: 'Хорватия', city: 'Загреб', en: 'Zagreb', ecn: 'Croatia', ping: 46, virtual: false },
    { id: 'hu-bud', iso: 'HU', country: 'Венгрия', city: 'Будапешт', en: 'Budapest', ecn: 'Hungary', ping: 102, virtual: false },
    { id: 'id-jkt', iso: 'ID', country: 'Индонезия', city: 'Джакарта', en: 'Jakarta', ecn: 'Indonesia', ping: 202, virtual: false, premium: true },
    { id: 'ie-dub', iso: 'IE', country: 'Ирландия', city: 'Дублин', en: 'Dublin', ecn: 'Ireland', ping: 75, virtual: false },
    { id: 'il-tlv', iso: 'IL', country: 'Израиль', city: 'Тель-Авив', en: 'Tel Aviv', ecn: 'Israel', ping: 110, virtual: false, premium: true },
    { id: 'in-bom', iso: 'IN', country: 'Индия', city: 'Мумбаи', en: 'Mumbai', ecn: 'India', ping: 198, virtual: true, premium: true },
    { id: 'it-mil', iso: 'IT', country: 'Италия', city: 'Милан', en: 'Milan', ecn: 'Italy', ping: 62, virtual: false },
    { id: 'it-pmo', iso: 'IT', country: 'Италия', city: 'Палермо', en: 'Palermo', ecn: 'Italy', ping: 78, virtual: false },
    { id: 'it-rome', iso: 'IT', country: 'Италия', city: 'Рим', en: 'Rome', ecn: 'Italy', ping: 78, virtual: false },
    { id: 'jp-tyo', iso: 'JP', country: 'Япония', city: 'Токио', en: 'Tokyo', ecn: 'Japan', ping: 315, virtual: false, premium: true },
    { id: 'kh-pnh', iso: 'KH', country: 'Камбоджа', city: 'Пномпень', en: 'Phnom Penh', ecn: 'Cambodia', ping: 200, virtual: false, premium: true },
    { id: 'kr-icn', iso: 'KR', country: 'Южная Корея', city: 'Сеул', en: 'Seoul', ecn: 'South Korea', ping: 293, virtual: false, premium: true },
    { id: 'kz-ast', iso: 'KZ', country: 'Казахстан', city: 'Астана', en: 'Astana', ecn: 'Kazakhstan', ping: 243, virtual: false },
    { id: 'lt-vno', iso: 'LT', country: 'Литва', city: 'Вильнюс', en: 'Vilnius', ecn: 'Lithuania', ping: 71, virtual: false },
    { id: 'lu-lux', iso: 'LU', country: 'Люксембург', city: 'Люксембург', en: 'Luxembourg', ecn: 'Luxembourg', ping: 64, virtual: false },
    { id: 'lv-rix', iso: 'LV', country: 'Латвия', city: 'Рига', en: 'Riga', ecn: 'Latvia', ping: 68, virtual: false },
    { id: 'md-kiv', iso: 'MD', country: 'Молдова', city: 'Кишинёв', en: 'Chișinău', ecn: 'Moldova', ping: 78, virtual: false },
    { id: 'mx-mex', iso: 'MX', country: 'Мексика', city: 'Мехико', en: 'Mexico City', ecn: 'Mexico', ping: 192, virtual: false, premium: true },
    { id: 'ng-los', iso: 'NG', country: 'Нигерия', city: 'Лагос', en: 'Lagos', ecn: 'Nigeria', ping: 168, virtual: false, premium: true },
    { id: 'nl-ams', iso: 'NL', country: 'Нидерланды', city: 'Амстердам', en: 'Amsterdam', ecn: 'Netherlands', ping: 69, virtual: false },
    { id: 'no-osl', iso: 'NO', country: 'Норвегия', city: 'Осло', en: 'Oslo', ecn: 'Norway', ping: 76, virtual: false },
    { id: 'np-ktm', iso: 'NP', country: 'Непал', city: 'Катманду', en: 'Kathmandu', ecn: 'Nepal', ping: 205, virtual: false, premium: true },
    { id: 'nz-akl', iso: 'NZ', country: 'Новая Зеландия', city: 'Окленд', en: 'Auckland', ecn: 'New Zealand', ping: 327, virtual: false, premium: true },
    { id: 'pe-lim', iso: 'PE', country: 'Перу', city: 'Лима', en: 'Lima', ecn: 'Peru', ping: 249, virtual: false, premium: true },
    { id: 'ph-mnl', iso: 'PH', country: 'Филиппины', city: 'Манила', en: 'Manila', ecn: 'Philippines', ping: 198, virtual: false, premium: true },
    { id: 'pl-waw', iso: 'PL', country: 'Польша', city: 'Варшава', en: 'Warsaw', ecn: 'Poland', ping: 71, virtual: false },
    { id: 'pt-lis', iso: 'PT', country: 'Португалия', city: 'Лиссабон', en: 'Lisbon', ecn: 'Portugal', ping: 89, virtual: false },
    { id: 'ro-otp', iso: 'RO', country: 'Румыния', city: 'Бухарест', en: 'Bucharest', ecn: 'Romania', ping: 51, virtual: false },
    { id: 'rs-beg', iso: 'RS', country: 'Сербия', city: 'Белград', en: 'Belgrade', ecn: 'Serbia', ping: 87, virtual: false },
    { id: 'ru-mow', iso: 'RU', country: 'Россия', city: 'Москва', en: 'Moscow', ecn: 'Russia', ping: 121, virtual: true },
    { id: 'se-sto', iso: 'SE', country: 'Швеция', city: 'Стокгольм', en: 'Stockholm', ecn: 'Sweden', ping: 73, virtual: false },
    { id: 'sg-sin', iso: 'SG', country: 'Сингапур', city: 'Сингапур', en: 'Singapore', ecn: 'Singapore', ping: 203, virtual: false, premium: true },
    { id: 'sk-bts', iso: 'SK', country: 'Словакия', city: 'Братислава', en: 'Bratislava', ecn: 'Slovakia', ping: 52, virtual: false },
    { id: 'th-bkk', iso: 'TH', country: 'Таиланд', city: 'Бангкок', en: 'Bangkok', ecn: 'Thailand', ping: 217, virtual: false, premium: true },
    { id: 'tr-ist', iso: 'TR', country: 'Турция', city: 'Стамбул', en: 'Istanbul', ecn: 'Turkey', ping: 40, virtual: false },
    { id: 'tw-tpe', iso: 'TW', country: 'Тайвань', city: 'Тайбэй', en: 'Taipei', ecn: 'Taiwan', ping: 206, virtual: false, premium: true },
    { id: 'ua-kbp', iso: 'UA', country: 'Украина', city: 'Киев', en: 'Kyiv', ecn: 'Ukraine', ping: 55, virtual: false },
    { id: 'us-atl', iso: 'US', country: 'США', city: 'Атланта', en: 'Atlanta', ecn: 'United States', ping: 163, virtual: false, premium: true },
    { id: 'us-bos', iso: 'US', country: 'США', city: 'Бостон', en: 'Boston', ecn: 'United States', ping: 149, virtual: false, premium: true },
    { id: 'us-chi', iso: 'US', country: 'США', city: 'Чикаго', en: 'Chicago', ecn: 'United States', ping: 151, virtual: false, premium: true },
    { id: 'us-dal', iso: 'US', country: 'США', city: 'Даллас', en: 'Dallas', ecn: 'United States', ping: 169, virtual: false, premium: true },
    { id: 'us-den', iso: 'US', country: 'США', city: 'Денвер', en: 'Denver', ecn: 'United States', ping: 171, virtual: false, premium: true },
    { id: 'us-las', iso: 'US', country: 'США', city: 'Лас-Вегас', en: 'Las Vegas', ecn: 'United States', ping: 202, virtual: false, premium: true },
    { id: 'us-lax', iso: 'US', country: 'США', city: 'Лос-Анджелес', en: 'Los Angeles', ecn: 'United States', ping: 199, virtual: false, premium: true },
    { id: 'us-mia', iso: 'US', country: 'США', city: 'Майами', en: 'Miami', ecn: 'United States', ping: 167, virtual: false, premium: true },
    { id: 'us-nyc', iso: 'US', country: 'США', city: 'Нью-Йорк', en: 'New York', ecn: 'United States', ping: 145, virtual: false, premium: true },
    { id: 'us-phx', iso: 'US', country: 'США', city: 'Финикс', en: 'Phoenix', ecn: 'United States', ping: 206, virtual: false, premium: true },
    { id: 'us-sea', iso: 'US', country: 'США', city: 'Сиэтл', en: 'Seattle', ecn: 'United States', ping: 203, virtual: false, premium: true },
    { id: 'us-svc', iso: 'US', country: 'США', city: 'Кремниевая долина', en: 'Silicon Valley', ecn: 'United States', ping: 198, virtual: false, premium: true },
    { id: 'vn-han', iso: 'VN', country: 'Вьетнам', city: 'Ханой', en: 'Hanoi', ecn: 'Vietnam', ping: 204, virtual: false, premium: true },
    { id: 'za-jnb', iso: 'ZA', country: 'Южная Африка', city: 'Йоханнесбург', en: 'Johannesburg', ecn: 'South Africa', ping: 232, virtual: false, premium: true },
  ],
  exclusions: {
    general: ['*.bank.example', 'gosuslugi.ru', '*.local', '192.168.0.0/16'],
    selective: ['*.youtube.com', '*.netflix.com', '*.spotify.com'],
  },
};

const ACCOUNT_EMAIL = 'r••••8@yandex.ru'; // маска реального аккаунта CLI
let REAL = false;               // true = работаем от bridge.py / настоящего CLI
let REAL_POLL = null;
let DEMO_PARAM = null;          // '1' = показать демо-панель (?demo=1)

const S = {
  theme: 'auto',
  view: 'status',              // status | locations | exclusions | settings | account
  state: 'connected',          // disconnected | connecting | connected | waitrecovery | recovering | waitnetwork | unavailable | starting
  email: ACCOUNT_EMAIL,
  license: { ...SNAP.license },
  locationId: 'de-fra',
  mode: 'tun',                 // tun | socks
  protocol: 'quic',            // auto | http2 | quic
  ipFamily: 'auto',            // auto | ipv4 | ipv6
  postQuantum: true,
  routing: 'auto',             // auto | script | none
  systemDns: true,
  dns: '',                     // '' = default (AdGuard VPN)
  socks: { host: '127.0.0.1', port: 1080, user: '', pass: '' },
  debug: false,
  notifications: false,
  hints: true,
  telemetry: false,
  crash: false,
  channel: 'beta',             // release | beta | nightly
  tunName: '',
  boundIf: '',
  tcpEarlyAck: false,
  preresolve: true,
  maxQueries: 0,
  scannablePorts: '',          // '' = library default
  configured: {},              // what the CLI has actually stored (config show)
  exclusionsMode: 'general',   // general | selective
  exViewMode: 'general',       // which list is being viewed/edited
  exError: '',
  ex: {
    general: SNAP.exclusions.general.slice(),
    selective: SNAP.exclusions.selective.slice(),
  },
  updateAvailable: true,
  dnsWarning: false,
  onboarded: true,
  virtual: false,
  search: '',
  searchMain: '',
  routeScript: false,
  advancedOpen: false,
  exportForce: false,
  loginLink: '',
  sessionExpired: false,
  pending: null,
};

try {
  const st = localStorage.getItem('vpnui-theme');
  if (['auto', 'light', 'dark'].includes(st)) S.theme = st;
} catch (e) { /* storage disabled */ }

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f[2]; if (b > 1 && b < 5) return f[1]; if (b === 1) return f[0]; return f[2]; };

const MODE = { tun: 'TUN', socks: 'SOCKS' };
const PROTO = { auto: 'Авто', http2: 'HTTP/2', quic: 'QUIC' };
const ROUTING = { auto: 'Авто', script: 'Скрипт', none: 'Без маршрутов' };
const CHANNEL = { release: 'release', beta: 'beta', nightly: 'nightly' };
const UPDATE_TARGETS = { release: '1.8.3', beta: '1.9.3-beta.1', nightly: '1.9.3-nightly.6' };
/* Арка героя по состояниям — как в десктопном дизайне (Figma, Main states):
   connected → «tengu in the bushes», disconnected/connecting → «tengu»,
   потеря связи/сети/статуса → «confused tengu». */
const HERO_ART = {
  bushes: ['tengu-light.png', 'tengu-dark.png'],
  plain: ['tengu-off-light.png', 'tengu-off-dark.png'],
  confused: ['tengu-confused-light.png', 'tengu-confused-dark.png'],
};
function heroArtKey(state) {
  if (state === 'connected') return 'bushes';
  if (state === 'waitrecovery' || state === 'waitnetwork' || state === 'unavailable') return 'confused';
  return 'plain';
}
const EX_PRESETS = {
  bank: ['*.sberbank.ru', '*.tinkoff.ru', '*.vtb.ru'],
  local: ['192.168.0.0/16', '10.0.0.0/8', '*.local'],
  stream: ['*.netflix.com', '*.youtube.com', '*.ok.ru'],
};
function versionRank(v) {
  const m = String(v).match(/^(\d+)\.(\d+)\.(\d+)(?:-(\w+))?/);
  if (!m) return [0, 0, 0, 0];
  const channel = { release: 0, beta: 1, nightly: 2 }[m[4]] ?? 3;
  return [Number(m[1]), Number(m[2]), Number(m[3]), channel];
}
function isNewer(candidate, current) {
  const a = versionRank(candidate);
  const b = versionRank(current);
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return false;
}
const IPFAMILY = { auto: 'Авто', ipv4: 'IPv4', ipv6: 'IPv6' };

const NAV = [
  ['status', 'Обзор', 'grid'],
  ['locations', 'Локации', 'globe'],
  ['exclusions', 'Исключения', 'route'],
  ['settings', 'Настройки', 'sliders'],
  ['account', 'Аккаунт', 'user'],
];
const VIEW_META = {
  status: ['Локальный интерфейс', 'Обзор', 'Состояние VPN и быстрые действия'],
  locations: ['Серверы', 'Локации', 'Выбор локации и оценка задержки'],
  exclusions: ['Маршрутизация', 'Исключения', 'Что идёт мимо VPN, а что через туннель'],
  settings: ['Конфигурация', 'Настройки', 'Параметры CLI на этом устройстве'],
  account: ['Подписка', 'Аккаунт', 'Вход и лицензия этого устройства'],
};

function loc(id = S.locationId) {
  if (id === 'fastest') return fastest();
  return visLocations().find((l) => l.id === id) || fastest();
}
/* Как в CLI (location_manager.cpp): без Premium premium_only локации
   полностью исключаются из списка, без бейджей. */
function visLocations() {
  return SNAP.locations.filter((l) => l.id === 'fastest' || S.license.kind === 'premium' || !l.premium);
}
function fastest() {
  return visLocations().filter((l) => l.id !== 'fastest').slice().sort((a, b) => a.ping - b.ping)[0] || SNAP.locations[0];
}
function isUp() { return ['connected', 'waitrecovery', 'recovering', 'waitnetwork', 'unavailable', 'starting'].includes(S.state); }
function exCount() { return S.ex[S.exclusionsMode].length; }
function planText() {
  const l = S.license;
  if (l.kind === 'premium') return `Premium · до ${l.date}`;
  return Number(l.trafficLeft) <= 0 ? 'Free · трафик закончился' : `Free · ${String(l.trafficLeft).replace('.', ',')} ГБ`;
}

function exLabel(mode) { return mode === 'selective' ? 'выборочный' : 'общий'; }
function onOff(v) { return v ? 'on' : 'off'; }
function isLoopbackHost(host) {
  const h = String(host || '').trim().replace(/^\[|\]$/g, '').toLowerCase();
  return h === 'localhost' || h === '::1' || h.startsWith('127.');
}
function validPort(p) { return Number.isInteger(p) && p > 0 && p < 65536; }
function validTunName(v) { return /^[a-zA-Z0-9_.-]{1,15}$/.test(v); }
function validIPv4(s) {
  const m = String(s).match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  return !!m && m.slice(1).every((x) => Number(x) <= 255);
}
function isIPv6(s) {
  const v = String(s);
  if (!v.includes(':') || !/^[0-9a-fA-F:.]+$/.test(v)) return false;
  try { new URL(`http://[${v}]/`); return true; } catch (e) { return false; }
}
function validDomain(s) {
  const v = String(s);
  if (!v || v.length > 253) return false;
  return /^([a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/.test(v)
    || /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(v);
}
function validExclusion(raw) {
  const s = String(raw || '').trim();
  if (!s || /\s/.test(s)) return false;
  if (s.startsWith('*.')) return validDomain(s.slice(2));
  if (s.includes('/')) {
    const [addr, mask] = s.split('/');
    if (validIPv4(addr)) return /^\d{1,2}$/.test(mask || '') && Number(mask) <= 32;
    if (isIPv6(addr)) return /^\d{1,3}$/.test(mask || '') && Number(mask) <= 128;
    return false;
  }
  if (s.startsWith('[')) {
    const m = s.match(/^\[([0-9a-fA-F:]+)\](?::(\d{1,5}))?$/);
    return !!m && isIPv6(m[1]) && (!m[2] || validPort(Number(m[2])));
  }
  if (validIPv4(s)) return true;
  const ipv4port = s.match(/^(\d{1,3}(?:\.\d{1,3}){3}):(\d{1,5})$/);
  if (ipv4port) return validIPv4(ipv4port[1]) && validPort(Number(ipv4port[2]));
  if (isIPv6(s)) return true;
  return validDomain(s);
}
function splitExclusions(value) {
  return String(value || '').split(/[\s,]+/).map((x) => x.trim()).filter(Boolean);
}
function validScannablePorts(value) {
  const v = String(value || '').trim();
  if (!v) return true;
  return v.split(',').every((part) => {
    const m = part.trim().match(/^(\d{1,5})(?:-(\d{1,5}))?$/);
    if (!m) return false;
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    return a > 0 && a < 65536 && b >= a && b < 65536;
  });
}
function sheetError(text) {
  const el = $('#sheet-error');
  if (!el) return;
  el.textContent = text;
  el.hidden = !text;
}
function configShowText() {
  const socksUser = S.socks.user || '';
  return [
    'Current configuration:',
    '\tData directory: /opt/adguardvpn_cli',
    `\tMode: ${S.mode}`,
    `\tSOCKS port: ${S.socks.port || 1080}`,
    `\tSOCKS host: ${S.socks.host}`,
    `\tSOCKS username: ${socksUser}`,
    `\tDNS upstream: ${S.dns || 'Default (provided by AdGuard VPN)'}`,
    `\tTunnel routing mode: ${S.configured.routing ? S.routing : 'not set'}`,
    `\tChange system DNS: ${S.configured.systemDns ? onOff(S.systemDns) : 'not set'}`,
    `\tCrash reporting: ${S.configured.crash ? onOff(S.crash) : 'not set'}`,
    `\tSend anonymized usage data: ${S.configured.telemetry ? onOff(S.telemetry) : 'not set'}`,
    `\tUpdate channel: ${CHANNEL[S.channel].toUpperCase()}`,
    `\tProtocol: ${S.configured.protocol ? S.protocol : 'Default (auto)'}`,
    `\tPost-quantum cryptography: ${S.configured.postQuantum ? onOff(S.postQuantum) : 'Default (on)'}`,
    `\tExclusions TCP early ACK: ${S.configured.tcpEarlyAck ? onOff(S.tcpEarlyAck) : 'Default (off)'}`,
    `\tExclusions pre-resolve: ${S.configured.preresolve ? onOff(S.preresolve) : 'Default (on)'}`,
    `\tExclusions pre-resolve max queries: ${S.configured.maxQueries ? S.maxQueries : 'Default (50)'}`,
    `\tExclusions scannable ports: ${S.configured.scannablePorts && S.scannablePorts ? S.scannablePorts : 'Default (443,80,8080,8008,853)'}`,
    `\tShow hints: ${S.configured.hints ? onOff(S.hints) : 'Default (on)'}`,
    `\tDebug logging: ${S.configured.debug ? onOff(S.debug) : 'Default (off)'}`,
    `\tShow notifications: ${S.configured.notifications ? onOff(S.notifications) : 'Default (off)'}`,
    `\tOutbound interface override: ${S.boundIf || 'not set'}`,
    `\tTUN interface name: ${S.tunName || 'not set'}`,
  ].join('\n');
}
function quickInfo() {
  if (!S.email) return { cls: 'power', label: 'Войти в аккаунт' };
  switch (S.state) {
    case 'connected': return { cls: 'power on', label: 'Отключить VPN' };
    case 'disconnected': return { cls: 'power', label: 'Подключиться' };
    case 'unavailable': return { cls: 'power err', label: 'Отключить VPN' };
    case 'connecting':
    case 'recovering':
    case 'starting': return { cls: 'power busy', label: 'Отключить VPN' };
    case 'waitrecovery':
    case 'waitnetwork': return { cls: 'power warn', label: 'Отключить VPN' };
    default: return { cls: 'power', label: 'Подключиться' };
  }
}

/* ---------------- render ---------------- */

function effectiveTheme() {
  if (S.theme !== 'auto') return S.theme;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function render() {
  document.documentElement.dataset.theme = effectiveTheme();
  try { localStorage.setItem('vpnui-theme', S.theme); } catch (e) { /* storage disabled */ }
  renderChrome();
  $('#banners').innerHTML = renderBanners();
  $('#view').innerHTML = renderView();
  const demoRoot = document.querySelector('details.demo');
  const demoOn = !REAL && DEMO_PARAM === '1';
  if (demoRoot) demoRoot.hidden = !demoOn;
  $('#demo-body').innerHTML = demoOn ? renderDemo() : '';
  saveDemo();
}

function renderChrome() {
  const [eyebrow, title, lede] = VIEW_META[S.view];
  document.title = `${title} — AdGuard VPN CLI`;
  $('#crumb-view').textContent = title;
  $('#ver-label').textContent = 'v' + SNAP.version;
  const quick = $('#quick-power');
  if (quick) {
    const q = quickInfo();
    quick.className = 'icon-btn ' + q.cls;
    quick.title = q.label;
    quick.setAttribute('aria-label', q.label);
  }
  $('#page-head').innerHTML = `<div class="page-head">
    <p class="eyebrow">${eyebrow}</p>
    <h1>${title}</h1>
    <p class="lede">${lede}</p>
  </div>`;

  const count = exCount();
  $('#side-nav').innerHTML = NAV.map(([id, label, ico]) => `
    <button class="side-item" type="button" data-action="nav" data-view="${id}" ${S.view === id ? 'aria-current="page"' : ''}>
      ${icon(ico, 17)}<span>${label}</span>
      ${id === 'exclusions' ? `<span class="side-count">${count}</span>` : ''}
    </button>`).join('');
  $('#nav').innerHTML = NAV.map(([id, label, ico]) => `
    <button class="nav-item" type="button" data-action="nav" data-view="${id}" ${S.view === id ? 'aria-current="page"' : ''}>
      ${icon(ico, 19)}<span>${label}</span>
    </button>`).join('');

  const l = loc();
  const state = sideState();
  const initial = S.email ? S.email[0].toUpperCase() : '';
  $('#side-foot').innerHTML = `
    <button class="side-status ${state.cls}" type="button" data-action="nav" data-view="status">
      <span class="st-top"><i class="st-dot"></i>${state.label}</span>
      <b>${S.email ? esc(l.city) : 'Вход не выполнен'}</b>
      <small>${S.email ? `${MODE[S.mode]} · ${PROTO[S.protocol]}` : 'Войдите, чтобы подключиться'}</small>
    </button>
    <button class="side-account" type="button" data-action="nav" data-view="account">
      <span class="avatar">${S.email ? initial : '?'}</span>
      <span class="acc-text">
        <b>${S.email ? esc(S.email) : 'Войти в аккаунт'}</b>
        <small>${S.email ? planText() : 'Лицензия и устройства'}</small>
      </span>
      ${icon('chev', 14)}
    </button>`;
}

function sideState() {
  if (!S.email) return { label: 'Нет входа', cls: 'off' };
  switch (S.state) {
    case 'connected': return { label: 'Подключено', cls: '' };
    case 'disconnected': return { label: 'Выключено', cls: 'off' };
    case 'connecting': return { label: 'Подключение', cls: 'warn' };
    case 'waitrecovery': return { label: 'Связь потеряна', cls: 'warn' };
    case 'recovering': return { label: 'Переподключение', cls: 'warn' };
    case 'waitnetwork': return { label: 'Нет сети', cls: 'warn' };
    case 'unavailable': return { label: 'Статус недоступен', cls: 'err' };
    case 'starting': return { label: 'Запуск', cls: 'warn' };
    default: return { label: 'Выключено', cls: 'off' };
  }
}

function renderBanners() {
  const out = [];
  if (S.updateAvailable && isNewer(SNAP.updateVersion, SNAP.version)) {
    out.push(`<div class="banner">
      <span class="banner-icon">${icon('update', 17)}</span>
      <div><strong>Доступна версия ${esc(SNAP.updateVersion)}.</strong> Канал ${esc(S.channel)}. Обновление прервёт соединение.</div>
      <button class="banner-action" type="button" data-action="update">Обновить</button>
    </div>`);
  }
  if (S.dnsWarning) {
    out.push(`<div class="banner warn">
      <span class="banner-icon">${icon('alert', 17)}</span>
      <div><strong>Системный DNS не применился.</strong> VPN работает, но DNS остался прежним.</div>
      <button class="banner-action" type="button" data-action="dns-help">Что делать</button>
    </div>`);
  }
  if (S.sessionExpired) {
    out.push(`<div class="banner">
      <span class="banner-icon">${icon('alert', 17)}</span>
      <div><strong>Сессия истекла.</strong> Войдите снова, чтобы продолжить.</div>
      <button class="banner-action" type="button" data-action="login">Войти снова</button>
    </div>`);
  }
  return out.join('');
}

function renderView() {
  switch (S.view) {
    case 'locations': return pageLocations();
    case 'exclusions': return pageExclusions();
    case 'settings': return pageSettings();
    case 'account': return pageAccount();
    default: return pageStatus();
  }
}

/* ---------------- hero ---------------- */

function heroCopy() {
  const l = loc();
  const virtual = S.virtual || !!l.virtual;
  const city = `${l.city}${virtual ? ' (Virtual)' : ''}`;
  if (!S.email) {
    return { state: 'disconnected', eyebrow: 'Требуется вход', title: 'Войдите в аккаунт', sub: 'Подключение, локации и лицензия — после входа', action: 'login', label: 'Войти по ссылке' };
  }
  switch (S.state) {
    case 'connected':
      return { state: S.state, eyebrow: 'Подключено', title: 'VPN включён', sub: `${city}, ${l.country} · ${l.ping} мс`, action: 'disconnect', label: 'Отключить' };
    case 'connecting':
      return { state: S.state, eyebrow: 'Подключение', title: 'Соединяемся', sub: `${city} · режим ${MODE[S.mode]}`, action: 'disconnect', label: 'Отключить' };
    case 'waitrecovery':
      return { state: S.state, eyebrow: 'Нет связи с сервером', title: 'Связь потеряна', sub: 'Туннель активен — ждём, когда сервер снова ответит', action: 'disconnect', label: 'Отключить' };
    case 'recovering':
      return { state: S.state, eyebrow: 'Переподключение', title: 'Переподключаемся', sub: `Поднимаем туннель до ${city} заново`, action: 'disconnect', label: 'Отключить' };
    case 'waitnetwork':
      return { state: S.state, eyebrow: 'Нет сети', title: 'Сеть пропала', sub: 'Туннель восстановится сам', action: 'disconnect', label: 'Отключить' };
    case 'unavailable':
      return { state: S.state, eyebrow: 'Статус недоступен', title: 'Сервис не отвечает', sub: 'VPN работает, но статус не отдаёт', action: 'disconnect', label: 'Отключить' };
    case 'starting':
      return { state: S.state, eyebrow: 'Запуск', title: 'VPN запускается', sub: 'Стартует при загрузке устройства', action: 'disconnect', label: 'Отключить' };
    default:
      return { state: 'disconnected', eyebrow: 'Выключен', title: 'VPN выключен', sub: 'Трафик идёт напрямую, без туннеля', action: 'connect', label: 'Подключиться' };
  }
}

function pageStatus() {
  return `${renderHero()}
    <div class="cards two">
      <div class="stack">${renderSessionCard()}${renderDiagnosticsCard()}</div>
      <div class="stack">${renderPrivacyCard()}${renderLicenseCard()}${renderCliCard()}</div>
    </div>`;
}

function renderDiagnosticsCard() {
  return `<section class="card">
    <div class="card-head"><h2>Диагностика</h2></div>
    <div class="rows">
      ${switchRow('Отладочный лог', 'debug', 'подробные логи CLI')}
      <div class="row"><span class="label">Логи<small>архив с конфигурацией</small></span>
        <button class="btn-quiet" type="button" data-action="export-logs">Выгрузить</button></div>
      <div class="row"><span class="label">Обновления<small>${esc(SNAP.version)} · канал ${esc(CHANNEL[S.channel])}</small></span>
        <button class="btn-quiet" type="button" data-action="check-update">${S.updateAvailable ? `доступна ${esc(SNAP.updateVersion)}` : 'проверить'}</button></div>
    </div>
  </section>`;
}

function renderHero() {
  const c = heroCopy();
  const art = HERO_ART[heroArtKey(c.state)];
  const artSrc = art[effectiveTheme() === 'dark' ? 1 : 0];
  const l = loc();
  const virtual = S.virtual || !!l.virtual;
  const showLoc = S.email && (isUp() || S.state === 'connecting');
  const primaryIcon = c.action === 'login' ? 'arrow' : 'power';
  return `<section class="hero" data-state="${c.state}" aria-live="polite">
    <div class="hero-main">
      <div class="hero-art" aria-hidden="true">
        <img class="art" src="assets/${artSrc}" alt="">
      </div>
      <div class="hero-copy">
        <span class="hero-state"><i class="hero-dot"></i>${c.eyebrow}</span>
        <h2>${c.title}</h2>
        <p class="hero-sub">${esc(c.sub)}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" type="button" data-action="${c.action}">${icon(primaryIcon, 16)}${c.label}</button>
          ${S.email ? `<button class="icon-btn lg" type="button" data-action="nav" data-view="locations" aria-label="Сменить локацию" title="Сменить локацию">${icon('globe', 17)}</button>` : ''}
        </div>
        ${showLoc ? `<div class="hero-loc">
          ${flagMark(l)}
          <span class="loc-main"><b>${esc(l.country)}</b><small>${esc(l.city)}${virtual ? ' (Virtual)' : ''}</small></span>
          <span class="ping good">${l.ping} мс</span>
        </div>` : ''}
      </div>
      ${renderLocationsCard()}
    </div>
    <div class="hero-meta">
      <div><span>Локация</span><b>${S.email ? `${esc(l.city)}${virtual ? '<span class="vtag">Virtual</span>' : ''}` : '—'}</b></div>
      <div><span>Режим</span><b>${S.mode === 'tun' ? `TUN · ${esc(S.tunName || 'tun0')}` : `SOCKS · ${esc(S.socks.host)}:${S.socks.port}`}</b></div>
      <div><span>Протокол</span><b>${PROTO[S.protocol]}</b></div>
      <div><span>Исключения</span><b>${exCount()} · ${S.exclusionsMode === 'selective' ? 'выборочный' : 'общий'}</b></div>
    </div>
  </section>`;
}

/* ---------------- status cards ---------------- */

function renderLocationsCard() {
  if (!S.email) {
    return `<aside class="loc-sheet">
      <div class="card-head"><h2>Локации</h2></div>
      <div class="empty"><b>Вход не выполнен</b><p>Список серверов доступен после входа.</p></div>
      <button class="btn btn-soft btn-block" type="button" data-action="login">Войти по ссылке</button>
    </aside>`;
  }
  return `<aside class="loc-sheet">
    <label class="search">${icon('search', 15)}<input id="loc-search-main" type="text" placeholder="Страна, город или ISO" value="${esc(S.searchMain)}" autocomplete="off"></label>
    <div id="loc-sheet-list">${locSheetInner()}</div>
  </aside>`;
}

function locMatches(l, q) { return `${l.city} ${l.country} ${l.ecn || ''} ${l.iso} ${l.en || ''}`.toLowerCase().includes(q); }
function byPing() { return visLocations().filter((x) => x.id !== 'fastest').sort((a, b) => a.ping - b.ping); }
function byName() { return visLocations().filter((x) => x.id !== 'fastest').sort((a, b) => a.country.localeCompare(b.country, 'ru') || a.city.localeCompare(b.city, 'ru')); }
function refreshBtn() { return `<button class="icon-btn sm" type="button" data-action="loc-refresh" aria-label="Обновить задержки" title="Обновить задержки">${icon('refresh', 14)}</button>`; }

function locSheetInner() {
  const q = (S.searchMain || '').trim().toLowerCase();
  if (q) {
    const list = byName().filter((l) => locMatches(l, q));
    return `${list.length
      ? `<div class="loc-list">${list.slice(0, 6).map(locRow).join('')}</div>`
      : `<div class="empty"><b>Ничего не найдено</b><p>Проверьте страну или город.</p></div>`}
      <button class="btn btn-soft btn-block" type="button" data-action="loc-open" data-q="${esc(S.searchMain)}">Показать все локации</button>`;
  }
  const fast = byPing().slice(0, 3);
  const rest = byName().slice(0, 2);
  return `<div class="loc-group"><h3>Быстрые локации</h3>${refreshBtn()}</div>
    <div class="loc-list fast-block">${locRow(SNAP.locations[0])}${fast.map(locRow).join('')}</div>
    <div class="loc-group"><button class="group-link" type="button" data-action="nav" data-view="locations">Все локации ${icon('chev', 13)}</button></div>
    <div class="loc-list">${rest.map(locRow).join('')}</div>`;
}

function renderSessionCard() {
  const active = S.state === 'connected';
  const l = loc();
  return `<section class="card">
    <div class="card-head"><h2>Параметры сессии</h2><span class="hint">${S.state === 'starting' ? 'автоподключение' : active ? 'активна' : isUp() ? 'восстановление' : 'не активна'}</span></div>
    <div class="rows">
      <div class="row"><span class="label">Режим</span><span class="value">${S.mode === 'tun' ? `TUN · ${esc(S.tunName || 'tun0')}` : `SOCKS · ${esc(S.socks.host)}:${S.socks.port}`}</span></div>
      <div class="row"><span class="label">Протокол</span><span class="value">${PROTO[S.protocol]}</span></div>
      <div class="row"><span class="label">IP-адреса</span><span class="value">${IPFAMILY[S.ipFamily]}</span></div>
      ${S.mode === 'tun' ? `<div class="row"><span class="label">Маршрутизация</span><span class="value">${ROUTING[S.routing]}</span></div>` : ''}
      <div class="row"><span class="label">DNS</span><span class="value">${S.dns ? esc(S.dns) : 'по умолчанию'}${S.systemDns ? ' · системный' : ''}</span></div>
      <div class="row"><span class="label">Сервер</span><span class="value">${S.email ? `${esc(l.city)} · ${l.ping} мс` : '—'}</span></div>
      ${S.mode === 'socks' ? `<div class="row"><span class="label">Авторизация SOCKS</span><span class="value">${S.socks.user ? 'задана' : 'нет'}</span></div>` : ''}
    </div>
    <details class="cli mobile-only">
      <summary>Вывод <span class="mono">adguardvpn-cli status</span></summary>
      <pre>${esc(cliStatus())}</pre>
    </details>
  </section>`;
}

function renderCliCard() {
  return `<section class="card desk-only">
    <div class="card-head"><h2>Как в CLI</h2><span class="hint mono">adguardvpn-cli status</span></div>
    <pre class="cli-out">${esc(cliStatus())}</pre>
  </section>`;
}

function cliStatus() {
  if (!S.email) return 'You are not logged in\nYou can log in by running `adguardvpn-cli login`';
  const l = loc();
  const city = `${(l.en || l.city).toUpperCase()}${S.virtual || l.virtual ? ' (Virtual)' : ''}`;
  const run = S.mode === 'tun' ? `, running on ${S.tunName || 'tun0'}` : `, listening on ${S.socks.host}:${S.socks.port}`;
  switch (S.state) {
    case 'connected': return `Connected to ${city} in ${MODE[S.mode]} mode${run}` + exclusionsLine();
    case 'connecting': return `Connecting to ${city} in ${MODE[S.mode]} mode${run}`;
    case 'waitrecovery': return `Connection lost. Waiting to reconnect to ${city} in ${MODE[S.mode]} mode${run}`;
    case 'recovering': return `Reconnecting to ${city} in ${MODE[S.mode]} mode${run}`;
    case 'waitnetwork': return `Network lost. Waiting to connect to ${city} in ${MODE[S.mode]} mode${run}`;
    case 'unavailable': return 'VPN active, but status unavailable';
    case 'starting': return 'VPN is starting';
    default: return 'VPN is disconnected';
  }
}

function exclusionsLine() {
  if (S.exclusionsMode !== 'selective') return '';
  return `\nSELECTIVE exclusion mode is used. The tunnel is only active for ${exCount()} exclusions`;
}

function renderPrivacyCard() {
  return `<section class="card">
    <div class="card-head"><h2>Защита</h2><button class="card-link" type="button" data-action="nav" data-view="settings">Настроить</button></div>
    <div class="rows">
      <div class="row"><span class="label">Post-quantum<small>устойчивость к квантовым атакам</small></span>
        <button class="switch" type="button" role="switch" aria-checked="${S.postQuantum}" data-action="toggle" data-key="postQuantum" aria-label="Post-quantum"></button>
      </div>
      <div class="row"><span class="label">Системный DNS<small>в TUN — для всего устройства</small></span>
        <button class="switch" type="button" role="switch" aria-checked="${S.systemDns}" data-action="toggle" data-key="systemDns" aria-label="Системный DNS"></button>
      </div>
      <div class="row"><span class="label">DNS</span><button class="btn-quiet mono" type="button" data-action="edit-text" data-key="dns">${esc(S.dns || 'по умолчанию')}</button></div>
      <button class="row row-btn" type="button" data-action="nav" data-view="exclusions">
        <span class="label">Исключения</span>
        <span class="value">${exCount()} ${plural(exCount(), ['правило', 'правила', 'правил'])} · ${S.exclusionsMode === 'selective' ? 'выборочный' : 'общий'}</span>
      </button>
    </div>
  </section>`;
}

function renderLicenseCard() {
  if (!S.email) {
    return `<section class="card">
      <div class="card-head"><h2>Лицензия</h2></div>
      <div class="empty"><b>Вход не выполнен</b><p>Лицензия привязана к аккаунту.</p></div>
      <button class="btn btn-soft btn-block" type="button" data-action="login">Войти по ссылке</button>
    </section>`;
  }
  const lic = S.license;
  const free = lic.kind === 'free';
  const freeEmpty = free && Number(lic.trafficLeft) <= 0;
  return `<section class="card">
    <div class="card-head"><h2>Лицензия</h2><button class="card-link" type="button" data-action="nav" data-view="account">Аккаунт</button></div>
    <div class="rows">
      <div class="row"><span class="label">Почта</span><span class="value truncate" title="${esc(S.email)}">${esc(S.email)}</span></div>
      <div class="row"><span class="label">Тариф</span><span class="value"><span class="badge ${free ? 'warn' : 'good'}">${free ? 'Free' : 'Premium'}</span></span></div>
      <div class="row"><span class="label">Устройства</span><span class="value">до ${lic.devices} одновременно</span></div>
      ${free
        ? `<div class="row"><span class="label">Осталось трафика</span><span class="value">${freeEmpty ? '<span class="badge warn">закончился</span>' : `${String(lic.trafficLeft).replace('.', ',')} ГБ на этот месяц`}</span></div>`
        : `<div class="row"><span class="label">${lic.renews ? 'Продлится' : 'Действует до'}</span><span class="value">${esc(lic.date)}</span></div>`}
    </div>
  </section>`;
}

/* ---------------- locations ---------------- */

function flagMark(l) {
  if (l.id === 'fastest') return `<span class="flag fast">${icon('bolt', 12)}</span>`;
  const iso = String(l.iso || '').toLowerCase();
  return `<span class="flag"><b>${esc(l.iso)}</b><img src="https://flagcdn.com/w40/${iso}.png" alt="" loading="lazy" onerror="this.remove()"></span>`;
}

function pingClass(p) { return p <= 60 ? 'good' : p <= 120 ? 'mid' : 'slow'; }

function locRow(l) {
  const cur = l.id === S.locationId;
  const fastest = l.id === 'fastest';
  return `<button class="loc-row" type="button" data-action="loc" data-id="${l.id}" aria-current="${cur ? 'true' : 'false'}">
    ${flagMark(l)}
    <span class="loc-main">
      <b>${fastest ? 'Самая быстрая' : esc(l.country)}</b>
      <small>${fastest ? 'ближайший сервер' : `${esc(l.city)}${l.virtual ? ' (Virtual)' : ''}`}</small>
    </span>
    <span class="ping ${fastest ? '' : pingClass(l.ping)}">${fastest ? 'авто' : `${l.ping} мс`}</span>
    ${cur ? `<span class="sel-check" title="Выбрана">${icon('check', 15)}</span>` : ''}
  </button>`;
}

function locPageInner() {
  const q = S.search.trim().toLowerCase();
  if (q) {
    const list = byName().filter((l) => locMatches(l, q));
    return list.length
      ? `<div class="loc-list">${list.map(locRow).join('')}</div>`
      : `<div class="empty"><b>Ничего не найдено</b><p>Проверьте страну или город.</p></div>`;
  }
  const fast = byPing().slice(0, 3);
  return `<div class="loc-group"><h3>Быстрые локации</h3>${refreshBtn()}</div>
    <div class="loc-list fast-block">${locRow(SNAP.locations[0])}${fast.map(locRow).join('')}</div>
    <div class="loc-group"><h3>Все локации</h3></div>
    <div class="loc-list">${byName().map(locRow).join('')}</div>`;
}

function pageLocations() {
  if (!S.email) {
    return `<section class="card">
      <div class="empty"><b>Вход не выполнен</b><p>CLI покажет локации после входа в аккаунт.</p></div>
      <button class="btn btn-primary btn-block" type="button" data-action="login">Войти по ссылке</button>
    </section>
    <p class="page-note">Без аккаунта доступны настройки, исключения и обновления.</p>`;
  }
  return `<section class="card">
    <label class="search">${icon('search', 15)}<input id="loc-search" type="text" placeholder="Страна, город или ISO" value="${esc(S.search)}" autocomplete="off"></label>
    <div id="loc-list">${locPageInner()}</div>
  </section>
  <p class="page-note">Задержка — оценка из списка локаций, а не живой пинг. Виртуальные локации помечены.${S.license.kind === 'free' ? ' На Free premium-локации скрыты — так работает list-locations.' : ''}</p>`;
}

/* ---------------- exclusions ---------------- */

function pageExclusions() {
  const active = S.exclusionsMode;
  const view = S.exViewMode;
  const list = S.ex[view];
  const activeSelective = active === 'selective';
  const viewSelective = view === 'selective';
  const items = list.length
    ? list.map((v, i) => `<div class="row">
        <span class="label mono ex-value">${esc(v)}</span>
        <button class="btn-quiet" type="button" data-action="ex-remove" data-i="${i}">Удалить</button>
      </div>`).join('')
    : `<div class="empty"><b>Список пуст</b><p>${viewSelective ? 'Ни один сайт не идёт через VPN.' : 'Весь трафик идёт через VPN.'}</p></div>`;
  return `<section class="card">
      <div class="card-head"><h2>Режим</h2><span class="hint">${exCount()} ${plural(exCount(), ['правило', 'правила', 'правил'])}</span></div>
      <div class="seg seg-block">
        <button type="button" data-action="ex-mode" data-mode="general" aria-pressed="${!activeSelective}">Общий</button>
        <button type="button" data-action="ex-mode" data-mode="selective" aria-pressed="${activeSelective}">Выборочный</button>
      </div>
      <p class="card-note">${activeSelective ? 'Через VPN идёт только перечисленное. Остальное — напрямую.' : 'Через VPN идёт всё, кроме перечисленного.'}</p>
    </section>
    <section class="card">
      <div class="card-head">
        <h2>Список · ${viewSelective ? 'выборочный' : 'общий'}</h2>
        ${list.length ? `<button class="card-link" type="button" data-action="ex-clear">Очистить</button>` : ''}
      </div>
      <div class="list-pick">
        <span class="hint">Редактировать</span>
        <span class="seg">
          <button type="button" data-action="ex-view" data-mode="general" aria-pressed="${!viewSelective}">Общий</button>
          <button type="button" data-action="ex-view" data-mode="selective" aria-pressed="${viewSelective}">Выборочный</button>
        </span>
        <span class="hint">${list.length} ${plural(list.length, ['правило', 'правила', 'правил'])}</span>
        ${view !== active ? '<span class="badge neutral">неактивен</span>' : ''}
      </div>
      ${view !== active ? `<p class="inline-note">VPN использует ${exLabel(active)} список. Этот применится после переключения режима.</p>` : ''}
      <div class="rows">${items}</div>
      <div class="ex-presets">
        <span class="hint">Помощник:</span>
        <button class="btn-quiet" type="button" data-action="ex-preset" data-preset="bank">Банковские</button>
        <button class="btn-quiet" type="button" data-action="ex-preset" data-preset="local">Локальная сеть</button>
        <button class="btn-quiet" type="button" data-action="ex-preset" data-preset="stream">Стриминг</button>
        <span class="hint">подставляет типовые адреса — это обычные добавления</span>
      </div>
      <div class="add-row">
        <input id="ex-input" type="text" placeholder="example.com или *.example.com" autocomplete="off" spellcheck="false" aria-label="Новое исключение">
        <button class="btn btn-soft" type="button" data-action="ex-add">Добавить</button>
      </div>
      ${S.exError ? `<p class="form-error" id="ex-error" role="alert">${esc(S.exError)}</p>` : ''}
      <p class="card-note">Домены, маски, IP, IP:порт и CIDR. Списки для общего и выборочного режимов хранятся отдельно. <button class="link-quiet" type="button" data-action="ex-help">Форматы и примеры</button></p>
    </section>`;
}

/* ---------------- settings ---------------- */

function segRow(label, key, opts, map, hint) {
  return `<div class="row">
    <span class="label">${label}${hint ? `<small>${hint}</small>` : ''}</span>
    <span class="seg">${opts.map((v) => `<button type="button" data-action="setting" data-key="${key}" data-value="${v}" aria-pressed="${S[key] === v}">${map[v]}</button>`).join('')}</span>
  </div>`;
}
function switchRow(label, key, hint) {
  return `<div class="row">
    <span class="label">${label}${hint ? `<small>${hint}</small>` : ''}</span>
    <button class="switch" type="button" role="switch" aria-checked="${S[key]}" data-action="toggle" data-key="${key}" aria-label="${label}"></button>
  </div>`;
}
function valueRow(label, value, action, hint) {
  return `<div class="row">
    <span class="label">${label}${hint ? `<small>${hint}</small>` : ''}</span>
    <button class="btn-quiet mono" type="button" ${action}>${value}</button>
  </div>`;
}

function pageSettings() {
  const socksAuth = S.socks.user
    ? `${S.socks.user} · пароль ${S.socks.pass ? 'задан' : 'не задан'}`
    : 'не задана';
  const socksNeedsAuth = !isLoopbackHost(S.socks.host) && (!S.socks.user || !S.socks.pass);

  const connection = `<section class="card">
      <div class="card-head"><h2>Соединение</h2></div>
      <div class="rows">
        <div class="row"><span class="label">Режим</span>
          <span class="seg">
            <button type="button" data-action="mode" data-v="tun" aria-pressed="${S.mode === 'tun'}">TUN</button>
            <button type="button" data-action="mode" data-v="socks" aria-pressed="${S.mode === 'socks'}">SOCKS</button>
          </span>
        </div>
        ${segRow('Протокол', 'protocol', ['auto', 'http2', 'quic'], PROTO)}
        ${segRow('IP-адреса', 'ipFamily', ['auto', 'ipv4', 'ipv6'], IPFAMILY, 'флаг -4 / -6 при подключении; CLI не хранит')}
        ${switchRow('Post-quantum', 'postQuantum')}
      </div>
    </section>`;

  const tun = `<section class="card">
      <div class="card-head"><h2>TUN</h2><span class="hint">${S.mode === 'tun' ? 'активен' : 'при переключении'}</span></div>
      <div class="rows">
        ${segRow('Маршрутизация', 'routing', ['auto', 'script', 'none'], ROUTING)}
        ${valueRow('Имя TUN', esc(S.tunName || 'по умолчанию'), 'data-action="edit-text" data-key="tunName"', 'на macOS — utunN')}
        ${valueRow('Исходящий интерфейс', esc(S.boundIf || 'не задан'), 'data-action="edit-text" data-key="boundIf"')}
      </div>
    </section>`;

  const socks = `<section class="card">
      <div class="card-head"><h2>SOCKS</h2><span class="hint">${S.mode === 'socks' ? 'активен' : 'при переключении'}</span></div>
      <div class="rows">
        ${valueRow('Адрес', `${esc(S.socks.host)}:${S.socks.port}`, 'data-action="edit-socks"', 'хост и порт прокси')}
        ${valueRow('Авторизация', esc(socksAuth), 'data-action="edit-socks"')}
      </div>
      ${socksNeedsAuth ? `<div class="inline-warning">${icon('alert', 14)}<span>Для нелокального хоста нужны логин и пароль. <button class="link-quiet" type="button" data-action="edit-socks">Задать</button></span></div>` : ''}
      <p class="card-note">Прокси слушает этот адрес; приложения подключаются к нему сами.</p>
    </section>`;

  const dns = `<section class="card">
      <div class="card-head"><h2>DNS</h2></div>
      <div class="rows">
        ${valueRow('DNS-сервер', esc(S.dns || 'по умолчанию'), 'data-action="edit-text" data-key="dns"', 'пусто — DNS AdGuard VPN')}
        ${switchRow('Системный DNS', 'systemDns', 'менять DNS устройства в TUN')}
      </div>
    </section>`;

  const updates = `<section class="card">
      <div class="card-head"><h2>Обновления</h2><span class="hint">${esc(SNAP.version)}</span></div>
      <div class="rows">
        ${segRow('Канал', 'channel', ['release', 'beta', 'nightly'], CHANNEL)}
        <div class="row"><span class="label">Проверка</span>
          <button class="btn-quiet" type="button" data-action="check-update">${S.updateAvailable ? `доступна ${esc(SNAP.updateVersion)}` : 'обновлений нет'}</button>
        </div>
      </div>
    </section>`;

  const service = `<section class="card">
      <div class="card-head"><h2>Служебное</h2></div>
      <div class="rows">
        ${switchRow('Подробный лог', 'debug', 'подробные логи CLI')}
        ${switchRow('Уведомления', 'notifications', 'статус соединения')}
        ${switchRow('Подсказки', 'hints', 'после команд')}
        ${switchRow('Отчёты о падениях', 'crash', 'отправлять разработчикам')}
        ${switchRow('Анонимная статистика', 'telemetry', 'обезличенные события')}
        <div class="row"><span class="label">Логи<small>архив с конфигурацией</small></span>
          <button class="btn-quiet" type="button" data-action="export-logs">Выгрузить</button>
        </div>
      </div>
    </section>`;

  const advanced = `<details class="card advanced span-2" ${S.advancedOpen ? 'open' : ''}>
      <summary>Дополнительно · исключения, маршруты, конфигурация</summary>
      <div class="advanced-body">
        ${switchRow('TCP early ACK', 'tcpEarlyAck')}
        ${switchRow('Pre-resolve исключений', 'preresolve')}
        ${valueRow('Max queries', S.maxQueries === 0 ? '0 · по умолчанию' : String(S.maxQueries), 'data-action="edit-text" data-key="maxQueries"', '0 — значение по умолчанию (50)')}
        ${valueRow('Scannable ports', esc(S.scannablePorts || 'по умолчанию'), 'data-action="edit-text" data-key="scannablePorts"', 'пусто — сбросить')}
        <div class="row"><span class="label">Скрипт маршрутов<small>${S.routeScript ? 'создан' : 'не создан'}</small></span>
          <button class="btn-quiet" type="button" data-action="create-route" ${S.routeScript ? 'disabled' : ''}>${S.routeScript ? 'Готово' : 'Создать'}</button>
        </div>
        <div class="row"><span class="label">Конфигурация<small>вывод config show</small></span>
          <button class="btn-quiet" type="button" data-action="show-config">Показать</button>
        </div>
      </div>
    </details>`;

  return `<div class="settings-grid">
    <div class="stack">${connection}${tun}${socks}</div>
    <div class="stack">${dns}${updates}${service}</div>
    ${advanced}
  </div>`;
}

/* ---------------- account ---------------- */

function pageAccount() {
  if (!S.email) {
    return `<section class="plan off">
        <div class="plan-map" aria-hidden="true"><div class="map-dots"></div></div>
        <span class="badge neutral">Нет входа</span>
        <h2>Войдите в аккаунт</h2>
        <p>Аккаунт нужен для списка локаций, лицензии и подключения к VPN.</p>
        <div class="plan-meta"><div><span>Вход</span><b>по ссылке</b></div><div><span>Код</span><b>в ссылке</b></div></div>
      </section>
      <div class="cards">
        <section class="card">
          <div class="card-head"><h2>Вход</h2></div>
          <p class="card-note" style="margin-top:0">CLI печатает ссылку и ждёт подтверждения в браузере. Откройте её на телефоне или компьютере — код уже внутри ссылки.</p>
          <button class="btn btn-primary btn-block" style="margin-top:12px" type="button" data-action="login">Войти по ссылке</button>
        </section>
      </div>`;
  }
  const lic = S.license;
  const free = lic.kind === 'free';
  const freeEmpty = free && Number(lic.trafficLeft) <= 0;
  return `<section class="plan">
      <div class="plan-map" aria-hidden="true"><div class="map-dots"></div></div>
      <span class="badge">${free ? 'Free' : 'Premium'}</span>
      <h2>${freeEmpty ? 'Трафик закончился' : free ? 'Бесплатный тариф' : 'Подписка активна'}</h2>
      <p>${freeEmpty
        ? 'Скорость ограничена до следующего месяца. Premium возвращает полную скорость.'
        : free
        ? `Осталось ${String(lic.trafficLeft).replace('.', ',')} ГБ на этот месяц`
        : `${lic.renews ? 'Подписка продлится' : 'Подписка действует до'} ${esc(lic.date)}`}</p>
      <div class="plan-meta">
        <div><span>Тариф</span><b>${free ? 'Free' : 'Premium'}</b></div>
        <div><span>Устройства</span><b>до ${lic.devices} одновременно</b></div>
        <div><span>${free ? 'Остаток' : lic.renews ? 'Продление' : 'Окончание'}</span><b>${free ? (freeEmpty ? '0 ГБ' : String(lic.trafficLeft).replace('.', ',') + ' ГБ') : esc(lic.date)}</b></div>
      </div>
    </section>
    <div class="cards">
      <section class="card">
        <div class="card-head"><h2>Профиль</h2></div>
        <div class="rows">
          <div class="row"><span class="label">Почта</span><span class="value truncate" title="${esc(S.email)}">${esc(S.email)}</span></div>
          <div class="row"><span class="label">Тариф</span><span class="value"><span class="badge ${free ? 'warn' : 'good'}">${free ? 'Free' : 'Premium'}</span></span></div>
        </div>
        <button class="btn btn-danger btn-block" style="margin-top:14px" type="button" data-action="logout">Выйти</button>
        <p class="card-note">Выход отключит туннель на этом устройстве.</p>
      </section>
    </div>`;
}

/* ---------------- demo ---------------- */

function renderDemo() {
  const states = [
    ['disconnected', 'Отключено'], ['connecting', 'Подключение'], ['connected', 'Подключено'],
    ['waitrecovery', 'Связь потеряна'], ['recovering', 'Переподключение'],
    ['waitnetwork', 'Нет сети'], ['unavailable', 'Статус недоступен'], ['starting', 'Запуск'],
  ];
  const themes = [['auto', 'Системная'], ['light', 'Светлая'], ['dark', 'Тёмная']];
  return `
    <div class="demo-group"><span>Состояние (как в status)</span>
      <div class="demo-chips">${states.map(([v, t]) => `<button class="demo-chip" type="button" data-action="demo-state" data-v="${v}" aria-pressed="${S.state === v}">${t}</button>`).join('')}</div>
    </div>
    <div class="demo-group"><span>Аккаунт и лицензия</span>
      <div class="demo-chips">
        <button class="demo-chip" type="button" data-action="demo-account" data-v="in" aria-pressed="${!!S.email}">Вход есть</button>
        <button class="demo-chip" type="button" data-action="demo-account" data-v="out" aria-pressed="${!S.email}">Без входа</button>
        <button class="demo-chip" type="button" data-action="demo-license" data-v="premium" aria-pressed="${S.license.kind === 'premium' && S.license.renews}">Premium</button>
        <button class="demo-chip" type="button" data-action="demo-license" data-v="fixed" aria-pressed="${S.license.kind === 'premium' && !S.license.renews}">Premium разовый</button>
        <button class="demo-chip" type="button" data-action="demo-license" data-v="free" aria-pressed="${S.license.kind === 'free' && Number(S.license.trafficLeft) > 0}">Free</button>
        <button class="demo-chip" type="button" data-action="demo-license" data-v="empty" aria-pressed="${S.license.kind === 'free' && Number(S.license.trafficLeft) <= 0}">Free без трафика</button>
      </div>
    </div>
    <div class="demo-group"><span>Прочее</span>
      <div class="demo-chips">
        <button class="demo-chip" type="button" data-action="demo-virtual" aria-pressed="${S.virtual}">Virtual</button>
        <button class="demo-chip" type="button" data-action="demo-update" aria-pressed="${S.updateAvailable}">Обновление</button>
        <button class="demo-chip" type="button" data-action="demo-dns" aria-pressed="${S.dnsWarning}">DNS-предупреждение</button>
        <button class="demo-chip" type="button" data-action="demo-onboard" aria-pressed="${!S.onboarded}">Первый запуск</button>
        <button class="demo-chip" type="button" data-action="demo-session" aria-pressed="${S.sessionExpired}">Сессия истекла</button>
        <button class="demo-chip" type="button" data-action="demo-reset">Сбросить демо</button>
      </div>
    </div>
    <div class="demo-group"><span>Тема</span>
      <div class="demo-chips">${themes.map(([v, t]) => `<button class="demo-chip" type="button" data-action="demo-theme" data-v="${v}" aria-pressed="${S.theme === v}">${t}</button>`).join('')}</div>
    </div>`;
}

/* ---------------- icons ---------------- */

function icon(name, size = 18) {
  const p = {
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6" stroke="currentColor" stroke-width="1.6" fill="none"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" stroke="currentColor" stroke-width="1.6" fill="none"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="currentColor" stroke-width="1.6" fill="none"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    globe: '<circle cx="12" cy="12" r="8.2" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M3.8 12h16.4M12 3.8c2.4 2.5 3.6 5.2 3.6 8.2s-1.2 5.7-3.6 8.2c-2.4-2.5-3.6-5.2-3.6-8.2S9.6 6.3 12 3.8Z" stroke="currentColor" stroke-width="1.3" fill="none"/>',
    route: '<path d="M4 7h5.5a4 4 0 0 1 4 4v2a4 4 0 0 0 4 4H20" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="4" cy="7" r="1.7" fill="currentColor"/><circle cx="20" cy="17" r="1.7" fill="currentColor"/><path d="M17.5 14.5 20 17l-2.5 2.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    sliders: '<path d="M4 7h7M15 7h5M4 12h3M11 12h9M4 17h9M17 17h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="13" cy="7" r="2" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="9" cy="12" r="2" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="15" cy="17" r="2" stroke="currentColor" stroke-width="1.5" fill="none"/>',
    user: '<circle cx="12" cy="8.5" r="3.5" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M5 19.5c.9-3.3 3.6-5 7-5s6.1 1.7 7 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/>',
    search: '<circle cx="11" cy="11" r="6.2" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="m15.5 15.5 4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    alert: '<path d="M12 3.8 21 19.4H3L12 3.8Z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linejoin="round"/><path d="M12 9v4.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="16.2" r=".9" fill="currentColor"/>',
    update: '<path d="M12 19V6m0 0-5 5m5-5 5 5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 20h15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    arrow: '<path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    power: '<path d="M12 3v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6.4 6.8a7.8 7.8 0 1 0 11.2 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    chev: '<path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    bolt: '<path d="M13.2 2.5 5.8 13h5.2l-.6 8.5L18 10.5h-5.2l.4-8Z" fill="currentColor"/>',
    refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M19.8 3.6v3.9h-3.9" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  }[name] || '';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${p}</svg>`;
}

/* ---------------- sheet / toast ---------------- */

let loginTimer = null, loginTtlTimer = null;
function openSheet({ title, body = '', confirm = 'Готово', cancel = 'Отмена', danger = false, confirmClass = '', onConfirm = null, hideCancel = false }) {
  S.lastFocus = document.activeElement;
  S.pending = onConfirm;
  $('#sheet-root').innerHTML = `<div class="sheet-backdrop" data-action="sheet-backdrop">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">
      <h3 id="sheet-title">${esc(title)}</h3>
      ${body}
      <div class="sheet-actions" style="${hideCancel ? 'grid-template-columns:1fr' : ''}">
        ${hideCancel ? '' : `<button class="btn btn-soft btn-block" type="button" data-action="close-sheet">${esc(cancel)}</button>`}
        <button class="btn ${confirmClass || (danger ? 'btn-danger' : 'btn-primary')} btn-block" type="button" data-action="confirm">${esc(confirm)}</button>
      </div>
    </div>
  </div>`;
  const sheet = $('#sheet-root .sheet');
  const cancelBtn = $('#sheet-root [data-action="close-sheet"]');
  const editable = $('#sheet-root input:not([readonly]):not([disabled])');
  if (danger && cancelBtn) cancelBtn.focus();
  else if (editable) {
    editable.focus();
    if (editable.select && editable.value) editable.select();
  } else if (sheet) sheet.focus();
}
function closeSheet() {
  if (loginTimer) { clearTimeout(loginTimer); loginTimer = null; }
  if (loginTtlTimer) { clearInterval(loginTtlTimer); loginTtlTimer = null; }
  S.pending = null;
  $('#sheet-root').innerHTML = '';
  const f = S.lastFocus;
  S.lastFocus = null;
  if (f && f !== document.body && document.contains(f) && !f.closest('#sheet-root')) {
    try { f.focus(); } catch (e) { /* ignore */ }
  }
}
function toast(text) {
  const root = $('#toast-root');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  root.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
function copyText(text) {
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Скопировано')).catch(() => toast('Не удалось скопировать'));
  else toast('Не удалось скопировать');
}

/* ---------------- flows ---------------- */

function newLoginLink() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = () => Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
  return `https://auth.adguard.io/device_code?user_code=${part()}-${part()}`;
}

function login() {
  if (REAL) return realLogin();
  if (!S.loginLink) S.loginLink = newLoginLink();
  renderLoginSheet('wait');
}

function renderLoginSheet(mode) {
  const link = S.loginLink || newLoginLink();
  S.loginLink = link;
  const e = esc(link);
  const linkBlock = `<div class="field"><label for="login-link">Ссылка для входа</label><input id="login-link" type="text" readonly value="${e}"></div>
    <div><button class="btn-quiet" type="button" data-action="open-link" data-href="${e}">Открыть в браузере</button> <button class="btn-quiet" type="button" data-action="copy" data-copy="${e}">Скопировать</button></div>`;
  const chip = (v, t) => `<button class="demo-chip" type="button" data-action="auth-state" data-v="${v}" aria-pressed="${mode === v}">${t}</button>`;
  let body, confirmLabel, confirmClass = 'btn-soft', cancel = 'Отмена', hideCancel = false, onConfirm = closeSheet;
  if (mode === 'expired') {
    body = `<p>Ссылка истекла. CLI отдаёт новую при повторном входе.</p>${linkBlock}`;
    confirmLabel = 'Новая ссылка'; confirmClass = 'btn-primary';
    onConfirm = () => { closeSheet(); S.loginLink = newLoginLink(); renderLoginSheet('wait'); };
  } else if (mode === 'browserfail') {
    body = `<p>Не удалось войти через браузер. Попробуйте ещё раз.</p>${linkBlock}`;
    confirmLabel = 'Повторить'; confirmClass = 'btn-primary';
    onConfirm = () => { closeSheet(); renderLoginSheet('wait'); };
  } else if (mode === 'toomany') {
    body = `<p>Вход временно недоступен: слишком много попыток. Попробуйте позже.</p>${linkBlock}`;
    confirmLabel = 'Повторить'; confirmClass = 'btn-primary';
    onConfirm = () => { closeSheet(); renderLoginSheet('wait'); };
  } else {
    body = `<p>CLI запросил ссылку и ждёт подтверждения в браузере. Ссылка будет доступна <b id="login-ttl">600</b> с:</p>${linkBlock}
      <p class="note"><span class="spinner"></span> Ожидание подтверждения — CLI проверяет сам, нажимать ничего не нужно.</p>`;
    confirmLabel = 'Отменить'; hideCancel = true;
  }
  body += `<div class="demo-chips" style="margin-top:12px">${chip('wait', 'Ожидание')}${chip('success', 'Успех')}${chip('expired', 'Ссылка истекла')}${chip('browserfail', 'Ошибка браузера')}${chip('toomany', 'Лимит попыток')}</div>`;
  clearInterval(loginTtlTimer); loginTtlTimer = null;
  clearTimeout(loginTimer); loginTimer = null;
  openSheet({ title: 'Вход в аккаунт', body, confirm: confirmLabel, cancel, confirmClass, hideCancel, onConfirm });
  if (mode === 'wait') {
    let ttl = 600;
    loginTtlTimer = setInterval(() => {
      const el = document.getElementById('login-ttl');
      if (!el) { clearInterval(loginTtlTimer); return; }
      el.textContent = String(ttl);
      if (ttl <= 0) { clearInterval(loginTtlTimer); renderLoginSheet('expired'); }
      ttl -= 1;
    }, 1000);
    loginTimer = setTimeout(completeLogin, 12000);
  }
}

function completeLogin() {
  loginTimer = null;
  if (!document.querySelector('#sheet-root .sheet')) return;
  if (REAL) { closeSheet(); pullReal(); toast('Вы вошли в аккаунт'); return; }
  S.email = ACCOUNT_EMAIL;
  S.sessionExpired = false;
  S.loginLink = '';
  closeSheet();
  render();
  toast('Вы вошли в аккаунт');
}

function logout() {
  openSheet({
    title: 'Выйти из аккаунта?',
    body: '<p>Туннель будет отключён. Настройки и исключения сохранятся.</p>',
    confirm: 'Выйти',
    danger: true,
    onConfirm: () => {
      closeSheet();
      if (REAL) { realLogout(); return; }
      S.email = null;
      S.state = 'disconnected';
      render();
      toast('Вы вышли');
    },
  });
}

function onboarding(next) {
  if (S.onboarded) return next();
  openSheet({
    title: 'Первое подключение',
    body: `<p>Три настройки, которые CLI спрашивает при первом запуске. Их можно изменить позже в настройках.</p>
      <div class="rows" style="margin-top:10px">
        <div class="row"><span class="label">Маршруты в TUN по умолчанию</span>
          <span class="seg">
            <button type="button" data-action="ob-routing" data-v="auto" aria-pressed="${S.obRouting !== 'none'}">Да</button>
            <button type="button" data-action="ob-routing" data-v="none" aria-pressed="${S.obRouting === 'none'}">Нет</button>
          </span>
        </div>
        <div class="row"><span class="label">Разрешить менять системный DNS</span>
          <button class="switch" type="button" role="switch" aria-checked="${S.obDns}" data-action="ob-dns" aria-label="Системный DNS"></button>
        </div>
        <div class="row"><span class="label">Отчёты о падениях и статистика</span>
          <button class="switch" type="button" role="switch" aria-checked="${S.obTelemetry}" data-action="ob-telemetry" aria-label="Телеметрия"></button>
        </div>
      </div>`,
    confirm: 'Подключиться',
    onConfirm: () => {
      S.routing = S.obRouting;
      S.systemDns = S.obDns;
      S.telemetry = S.obTelemetry;
      S.crash = S.obTelemetry;
      S.configured.routing = true;
      S.configured.systemDns = true;
      S.configured.telemetry = true;
      S.configured.crash = true;
      S.onboarded = true;
      closeSheet();
      doConnect();
    },
  });
}

function connect() {
  if (!S.email) { login(); return; }
  if (isUp() || S.state !== 'disconnected') return;
  onboarding(() => doConnect());
}

function doConnect() {
  if (REAL) return realConnect();
  S.state = 'connecting';
  render();
  setTimeout(() => {
    if (S.state !== 'connecting') return;
    S.state = 'connected';
    render();
    toast('Подключено');
  }, 1100);
}

function disconnect() {
  if (REAL) return realDisconnect();
  const wasUp = isUp() || S.state === 'connecting';
  S.state = 'disconnected';
  render();
  toast(wasUp ? 'Отключено' : 'Отменено');
}

function selectLocation(id) {
  if (!S.email) { login(); return; }
  if (id === S.locationId) return;
  const l = loc(id);
  const up = isUp();
  openSheet({
    title: `Сменить локацию на ${l.city}?`,
    body: up ? '<p>Текущее соединение будет перезапущено.</p>' : '<p>Локация применится при следующем подключении.</p>',
    confirm: 'Сменить',
    onConfirm: () => {
      closeSheet();
      S.locationId = id;
      S.virtual = !!l.virtual;
      if (REAL) { realConnect(id); return; }
      if (up) {
        S.state = 'connecting'; render();
        setTimeout(() => { if (S.state !== 'connecting') return; S.state = 'connected'; render(); }, 1100);
      } else render();
      toast('Локация изменена');
    },
  });
}

function setMode(v) {
  if (v === S.mode) return;
  if (v === 'socks' && !isLoopbackHost(S.socks.host) && (!S.socks.user || !S.socks.pass)) {
    openSheet({
      title: 'Сначала авторизация SOCKS',
      body: '<p>Прокси слушает нелокальный адрес. Для него нужны логин и пароль — иначе SOCKS-режим небезопасен.</p>',
      confirm: 'Задать авторизацию',
      onConfirm: () => { closeSheet(); setTimeout(editSocks, 30); },
    });
    return;
  }
  const up = isUp();
  openSheet({
    title: v === 'tun' ? 'Перейти в TUN?' : 'Перейти в SOCKS?',
    body: `<p>${v === 'tun' ? 'Весь трафик устройства пойдёт через туннель.' : 'VPN станет локальным прокси, приложения подключаются сами.'}</p>`,
    confirm: 'Сменить',
    onConfirm: () => {
      closeSheet();
      S.mode = v;
      if (REAL) { realSetting('mode', v, 'Режим изменён'); return; }
      if (up) {
        S.state = 'connecting'; render();
        setTimeout(() => { if (S.state !== 'connecting') return; S.state = 'connected'; render(); }, 1100);
      } else render();
      toast('Режим изменён');
    },
  });
}

const SETTING_LABEL = { protocol: 'Протокол', routing: 'Маршрутизация', channel: 'Канал обновлений', ipFamily: 'IP-адреса' };
const SETTING_MAP = { protocol: PROTO, routing: ROUTING, channel: CHANNEL, ipFamily: IPFAMILY };
function changeSetting(key, value) {
  if (S[key] === value) return;
  const command = { protocol: 'set-protocol', routing: 'set-tun-routing-mode', channel: 'set-update-channel' }[key];
  const body = key === 'ipFamily'
    ? '<p>CLI получит флаг <span class="mono">-4</span> или <span class="mono">-6</span> при следующем подключении. Сам выбор CLI не хранит.</p>'
    : `<p>CLI сохранит значение командой <span class="mono">config ${command}</span>.</p>`;
  openSheet({
    title: `${SETTING_LABEL[key]}: ${SETTING_MAP[key][value]}?`,
    body,
    confirm: 'Применить',
    onConfirm: () => {
      closeSheet();
      if (REAL) { realSetting(key, value, 'Применено'); return; }
      S[key] = value;
      S.configured[key] = true;
      if (key === 'channel') {
        SNAP.updateVersion = UPDATE_TARGETS[value];
        S.updateAvailable = isNewer(SNAP.updateVersion, SNAP.version);
      }
      render();
      toast('Применено');
    },
  });
}

const TOGGLE_LABEL = {
  postQuantum: 'Post-quantum', systemDns: 'Системный DNS',
  debug: 'Подробный лог', notifications: 'Уведомления', hints: 'Подсказки',
  crash: 'Отчёты о падениях', telemetry: 'Анонимная статистика',
  tcpEarlyAck: 'TCP early ACK', preresolve: 'Pre-resolve исключений',
};
const TOGGLE_COMMAND = {
  postQuantum: 'set-post-quantum', systemDns: 'set-change-system-dns',
  debug: 'set-debug-logging', notifications: 'set-show-notifications', hints: 'set-show-hints',
  crash: 'set-crash-reporting', telemetry: 'set-telemetry',
  tcpEarlyAck: 'set-exclusions-tcp-early-ack', preresolve: 'set-exclusions-preresolve',
};
function toggleSetting(key) {
  const v = !S[key];
  openSheet({
    title: `${v ? 'Включить' : 'Выключить'}: ${TOGGLE_LABEL[key]}?`,
    body: `<p>CLI сохранит значение командой <span class="mono">config ${TOGGLE_COMMAND[key]}</span>.</p>`,
    confirm: v ? 'Включить' : 'Выключить',
    onConfirm: () => {
      closeSheet();
      if (REAL) { realSetting(key, v, 'Применено'); return; }
      S[key] = v;
      S.configured[key] = true;
      render();
      toast('Применено');
    },
  });
}

const TEXT_CONFIG = {
  dns: { label: 'DNS-сервер', hint: 'Пусто — DNS AdGuard VPN. Можно указать IP или адрес DNS-сервера.', placeholder: 'по умолчанию' },
  tunName: { label: 'Имя TUN', hint: 'Пусто — имя по умолчанию. На macOS допустимо только utunN.', placeholder: 'например, tun0' },
  boundIf: { label: 'Исходящий интерфейс', hint: 'Пусто — не переопределять. Например, eth0 или en0.', placeholder: 'не задан' },
  maxQueries: { label: 'Max queries', hint: 'Сколько доменов исключений pre-resolve за раз. 0 — значение по умолчанию (50).', placeholder: '50', numeric: true },
  scannablePorts: { label: 'Scannable ports', hint: 'Порты через запятую или диапазоны. Пусто — сбросить к значению по умолчанию.', placeholder: '443,80,8080' },
};
function editText(key) {
  const cfg = TEXT_CONFIG[key];
  if (!cfg) return;
  openSheet({
    title: cfg.label,
    body: `<p>${cfg.hint}</p>
      <div class="field"><label for="edit-value">Значение</label>
        <input id="edit-value" type="text" ${cfg.numeric ? 'inputmode="numeric"' : ''} value="${esc(S[key])}" placeholder="${cfg.placeholder}">
      </div>
      <button class="btn-quiet" type="button" data-action="clear-edit">Сбросить</button>
      <p class="form-error" id="sheet-error" role="alert" hidden></p>`,
    confirm: 'Сохранить',
    onConfirm: () => {
      let v = ($('#edit-value')?.value || '').trim();
      if (key === 'maxQueries') {
        if (!v) v = 0;
        else {
          const n = Number(v);
          if (!Number.isInteger(n) || n < 0 || n > 99999) { sheetError('Введите целое число от 0.'); return; }
          v = n;
        }
      }
      if (key === 'scannablePorts') {
        if (v && !validScannablePorts(v)) { sheetError('Порты: числа или диапазоны через запятую, до 65535.'); return; }
      }
      if (key === 'tunName') {
        if (v && !validTunName(v)) { sheetError('Имя: до 15 символов, буквы, цифры, точка, дефис.'); return; }
      }
      if (key === 'boundIf' && v && !/^[a-zA-Z0-9_.:-]{1,32}$/.test(v)) {
        sheetError('Имя интерфейса содержит недопустимые символы.'); return;
      }
      if (key === 'dns') {
        if (v && (/\s/.test(v) || v.length > 255)) { sheetError('DNS-сервер не должен содержать пробелы.'); return; }
        if (v.toLowerCase() === 'default') v = '';
      }
      closeSheet();
      if (REAL) { realSetting(key, v, 'Сохранено'); return; }
      S[key] = v;
      S.configured[key] = true;
      render();
      toast('Сохранено');
    },
  });
}

function editSocks() {
  openSheet({
    title: 'SOCKS-прокси',
    body: `<p>Приложения подключаются к этому адресу. Для нелокального хоста нужны логин и пароль.</p>
      <div class="field"><label for="socks-host">Хост</label><input id="socks-host" type="text" value="${esc(S.socks.host)}" autocomplete="off"></div>
      <div class="field"><label for="socks-port">Порт</label><input id="socks-port" type="text" inputmode="numeric" value="${S.socks.port}"></div>
      <div class="field"><label for="socks-user">Логин</label><input id="socks-user" type="text" value="${esc(S.socks.user)}" autocomplete="username"></div>
      <div class="field"><label for="socks-pass">Пароль</label><input id="socks-pass" type="password" value="${esc(S.socks.pass)}" autocomplete="new-password"></div>
      <button class="btn-quiet" type="button" data-action="clear-socks-fields">Очистить авторизацию</button>
      <p class="form-error" id="sheet-error" role="alert" hidden></p>
      <p class="note">Пустые логин и пароль отключают авторизацию. Для 127.0.0.1, localhost и ::1 она не обязательна.</p>`,
    confirm: 'Сохранить',
    onConfirm: () => {
      const h = ($('#socks-host')?.value || '').trim();
      const p = Number(($('#socks-port')?.value || '').trim());
      const u = ($('#socks-user')?.value || '').trim();
      const pw = $('#socks-pass')?.value || '';
      if (!h || /\s/.test(h)) { sheetError('Введите хост без пробелов.'); return; }
      if (h.includes(':') && !isIPv6(h) && !/^\[[0-9a-fA-F:]+\]$/.test(h)) { sheetError('Хост и порт задаются отдельно.'); return; }
      if (!validPort(p)) { sheetError('Порт должен быть от 1 до 65535.'); return; }
      if (!!u !== !!pw) { sheetError('Логин и пароль задаются вместе.'); return; }
      if (!isLoopbackHost(h) && (!u || !pw)) { sheetError('Для нелокального хоста нужны логин и пароль.'); return; }
      closeSheet();
      S.socks = { host: h, port: p, user: u, pass: pw };
      if (REAL) { realSocks(h, p, u, pw); return; }
      render();
      toast('SOCKS сохранён');
    },
  });
}

function updateApp() {
  openSheet({
    title: `Обновить до ${SNAP.updateVersion}?`,
    body: '<p>CLI предупреждает: обновление прервёт соединение.</p>',
    confirm: 'Обновить',
    danger: true,
    onConfirm: () => {
      closeSheet();
      if (REAL) { realUpdate(); return; }
      S.updateAvailable = false;
      SNAP.version = SNAP.updateVersion;
      if (S.state === 'connected') {
        S.state = 'connecting'; render();
        setTimeout(() => { if (S.state !== 'connecting') return; S.state = 'connected'; render(); toast('Обновлено до ' + SNAP.updateVersion); }, 1400);
      } else {
        S.state = 'disconnected'; render();
        toast('Обновлено до ' + SNAP.version);
      }
    },
  });
}

function checkUpdate() {
  if (!isNewer(SNAP.updateVersion, SNAP.version)) {
    S.updateAvailable = false;
    render();
    toast('Установлена последняя версия');
    return;
  }
  S.updateAvailable = true;
  render();
  toast(`Доступна версия ${SNAP.updateVersion}`);
}

function exportLogs() {
  if (REAL) {
    apiCall('/export-logs', { force: !!S.exportForce })
      .then((j) => toast(j.output || 'Логи выгружены'))
      .catch((e) => toast(e.message));
    return;
  }
  openSheet({
    title: 'Выгрузить логи',
    body: `<p>CLI соберёт логи и config.txt в zip-архив. В config.txt нет пароля SOCKS.</p>
      <div class="field"><label for="export-path">Путь</label><input id="export-path" type="text" placeholder="по умолчанию — папка данных CLI"></div>
      <div class="row"><span class="label">Перезаписать<small>флаг --force</small></span>
        <button class="switch" type="button" role="switch" aria-checked="${S.exportForce}" data-action="export-force" aria-label="Перезаписать архив"></button>
      </div>
      <p class="note">Можно указать файл или папку. Если архив уже существует, без перезаписи CLI вернёт ошибку.</p>`,
    confirm: 'Выгрузить',
    onConfirm: () => {
      const path = ($('#export-path')?.value || '').trim();
      closeSheet();
      toast(path ? `Архив создан: ${path}` : 'Архив создан в папке данных CLI');
    },
  });
}

function createRoute() {
  if (S.routeScript) return toast('Скрипт уже создан');
  openSheet({
    title: 'Создать скрипт маршрутов?',
    body: '<p>CLI создаст файл скрипта на устройстве. Для установки прав может понадобиться sudo.</p>',
    confirm: 'Создать',
    onConfirm: () => {
      closeSheet();
      S.routeScript = true;
      render();
      toast('Скрипт создан');
    },
  });
}

function showConfig() {
  openSheet({
    title: 'Конфигурация CLI',
    body: `<p>Вывод <span class="mono">config show</span> для текущего состояния.</p>
      <pre class="cli-out config-out" id="config-out">${esc(configShowText())}</pre>
      <button class="btn-quiet" type="button" data-action="copy-config">Скопировать</button>`,
    confirm: 'Закрыть',
    hideCancel: true,
    onConfirm: closeSheet,
  });
}

function dnsHelp() {
  openSheet({
    title: 'Системный DNS не применился',
    body: `<p>VPN работает, но DNS-запросы могут идти мимо туннеля. Проверьте настройки DNS в системе.</p>
      <p>CLI сохраняет готовый <span class="mono">resolv.conf</span> в папке данных. Его можно применить вручную, если в системе нет управления DNS.</p>
      <button class="btn btn-soft btn-block" type="button" data-action="dns-settings">Открыть настройки DNS</button>`,
    confirm: 'Понятно',
  });
}

function exHelp() {
  openSheet({
    title: 'Форматы исключений',
    body: `<p>Домен, маска, IP-адрес, IP с портом или CIDR. Несколько правил можно ввести через пробел или запятую.</p>
      <pre class="cli-out config-out">example.com
*.example.com
192.168.0.0/16
203.0.113.5:443
[2001:db8::1]:443</pre>
      <p>Поддомены не добавляются автоматически: укажите их явно или используйте <span class="mono">*.example.com</span>.</p>
      <p>Схемы (https://), пути и регулярные выражения не поддерживаются.</p>`,
    confirm: 'Понятно',
  });
}

function addExclusions() {
  const input = $('#ex-input');
  if (!input) return;
  const items = splitExclusions(input.value);
  if (!items.length) return;
  const list = S.ex[S.exViewMode];
  const invalid = [];
  const added = [];
  for (const item of items) {
    if (!validExclusion(item)) { invalid.push(item); continue; }
    if (list.some((x) => x.toLowerCase() === item.toLowerCase())) continue;
    list.push(item);
    added.push(item);
  }
  S.exError = invalid.length ? `Не добавлено: ${invalid.join(', ')}. Формат: домен, *.домен, IP, IP:порт или CIDR.` : '';
  render();
  if (added.length) toast(`Добавлено: ${added.length}`);
  else if (invalid.length) toast('Проверьте формат');
  else toast('Уже в списке');
  if (REAL && added.length) realExAdd(added);
  requestAnimationFrame(() => document.querySelector('#ex-input')?.focus());
}

/* ---------------- events ---------------- */

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-action]');
  if (!t) return;
  const a = t.dataset.action;

  if (a === 'nav') { S.view = t.dataset.view; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (a === 'quick') {
    if (!S.email) return login();
    if (S.state === 'connected' || isUp() || S.state === 'connecting') return disconnect();
    return connect();
  }
  if (a === 'connect') return connect();
  if (a === 'disconnect') return disconnect();
  if (a === 'login') return login();
  if (a === 'open-link') { window.open(t.dataset.href, '_blank', 'noopener'); return; }
  if (a === 'logout') return logout();
  if (a === 'update') return updateApp();
  if (a === 'check-update') return checkUpdate();
  if (a === 'export-logs') return exportLogs();
  if (a === 'create-route') return createRoute();
  if (a === 'loc') return selectLocation(t.dataset.id);
  if (a === 'loc-refresh') {
    SNAP.locations.forEach((x) => { if (x.id !== 'fastest') x.ping = Math.max(15, Math.min(400, x.ping + Math.round((Math.random() - .5) * 14))); });
    return render();
  }
  if (a === 'loc-open') { S.search = t.dataset.q || ''; S.searchMain = ''; S.view = 'locations'; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (a === 'mode') return setMode(t.dataset.v);
  if (a === 'setting') return changeSetting(t.dataset.key, t.dataset.value);
  if (a === 'toggle') return toggleSetting(t.dataset.key);
  if (a === 'edit-text') return editText(t.dataset.key);
  if (a === 'edit-socks') return editSocks();
  if (a === 'show-config') return showConfig();
  if (a === 'copy-config') return copyText($('#config-out')?.textContent || '');
  if (a === 'dns-help') return dnsHelp();
  if (a === 'dns-settings') { closeSheet(); S.view = 'settings'; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (a === 'ex-help') return exHelp();
  if (a === 'clear-edit') { const el = $('#edit-value'); if (el) el.value = ''; sheetError(''); return; }
  if (a === 'clear-socks-fields') {
    const u = $('#socks-user'); const p = $('#socks-pass');
    if (u) u.value = ''; if (p) p.value = '';
    sheetError(''); return;
  }
  if (a === 'export-force') {
    S.exportForce = !S.exportForce;
    t.setAttribute('aria-checked', String(S.exportForce));
    return;
  }
  if (a === 'theme') { S.theme = S.theme === 'auto' ? 'light' : S.theme === 'light' ? 'dark' : 'auto'; render(); return; }
  if (a === 'ex-mode') {
    const m = t.dataset.mode;
    if (m === S.exclusionsMode) return;
    openSheet({
      title: m === 'selective' ? 'Выборочный режим?' : 'Общий режим?',
      body: `<p>${m === 'selective' ? 'Через VPN пойдёт только список исключений.' : 'Через VPN пойдёт весь трафик, кроме списка.'}</p><p style="color:var(--faint)">У каждого режима свой список.</p>`,
      confirm: 'Переключить',
      onConfirm: () => { closeSheet(); if (REAL) { realExMode(m); return; } S.exclusionsMode = m; S.exViewMode = m; S.exError = ''; render(); toast('Режим изменён'); },
    });
    return;
  }
  if (a === 'ex-view') { S.exViewMode = t.dataset.mode; S.exError = ''; render(); return; }
  if (a === 'ex-add') return addExclusions();
  if (a === 'ex-preset') {
    const add = EX_PRESETS[t.dataset.preset] || [];
    const list = S.ex[S.exViewMode];
    const before = list.length;
    const toAdd = add.filter((v) => !list.includes(v));
    add.forEach((v) => { if (!list.includes(v)) list.push(v); });
    S.exError = '';
    render();
    if (REAL && toAdd.length) realExAdd(toAdd);
    const n = list.length - before;
    toast(n ? `Добавлено ${n} ${plural(n, ['правило', 'правила', 'правил'])}` : 'Уже в списке');
    return;
  }
  if (a === 'ex-remove') {
    const removed = S.ex[S.exViewMode].splice(Number(t.dataset.i), 1)[0];
    S.exError = ''; render(); toast('Удалено');
    if (REAL && removed) realExRemove([removed]);
    return;
  }
  if (a === 'ex-clear') {
    const label = exLabel(S.exViewMode);
    openSheet({
      title: `Очистить ${label} список?`,
      body: `<p>Все правила списка «${label}» будут удалены. Активный режим не изменится.</p>`,
      confirm: 'Очистить',
      danger: true,
      onConfirm: () => { closeSheet(); if (REAL) { realExClear(S.exViewMode); return; } S.ex[S.exViewMode] = []; S.exError = ''; render(); toast('Список очищен'); },
    });
    return;
  }
  if (a === 'copy') return copyText(t.dataset.copy || '');
  if (a === 'auth-state') {
    clearInterval(loginTtlTimer); clearTimeout(loginTimer); loginTimer = null;
    if (t.dataset.v === 'success') { completeLogin(); return; }
    if (t.dataset.v === 'wait') { S.loginLink = ''; renderLoginSheet('wait'); return; }
    renderLoginSheet(t.dataset.v);
    return;
  }
  if (a === 'ob-routing') {
    S.obRouting = t.dataset.v;
    document.querySelectorAll('[data-action="ob-routing"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === S.obRouting)));
    return;
  }
  if (a === 'ob-dns') { S.obDns = !S.obDns; t.setAttribute('aria-checked', String(S.obDns)); return; }
  if (a === 'ob-telemetry') { S.obTelemetry = !S.obTelemetry; t.setAttribute('aria-checked', String(S.obTelemetry)); return; }

  if (a === 'demo-state') { S.state = t.dataset.v; if (!S.email && S.state !== 'disconnected') { S.email = ACCOUNT_EMAIL; S.sessionExpired = false; } render(); return; }
  if (a === 'demo-account') { S.email = t.dataset.v === 'in' ? ACCOUNT_EMAIL : null; S.sessionExpired = false; if (!S.email) S.state = 'disconnected'; render(); return; }
  if (a === 'demo-license') {
    const v = t.dataset.v;
    S.license.kind = v === 'premium' || v === 'fixed' ? 'premium' : 'free';
    S.license.renews = v !== 'fixed';
    if (v === 'empty') S.license.trafficLeft = 0;
    else if (v === 'free' && Number(S.license.trafficLeft) <= 0) S.license.trafficLeft = 12.4;
    if (S.license.kind === 'free') { const cur = SNAP.locations.find((l) => l.id === S.locationId); if (cur && cur.premium) S.locationId = 'fastest'; }
    render();
    return;
  }
  if (a === 'demo-virtual') {
    S.virtual = !S.virtual;
    S.locationId = S.virtual ? 'ru-mow' : 'de-fra';
    render();
    return;
  }
  if (a === 'demo-update') { S.updateAvailable = !S.updateAvailable; render(); return; }
  if (a === 'demo-dns') { S.dnsWarning = !S.dnsWarning; render(); return; }
  if (a === 'demo-onboard') { S.onboarded = !S.onboarded; if (!S.onboarded) S.state = 'disconnected'; render(); return; }
  if (a === 'demo-session') {
    if (S.sessionExpired) { S.sessionExpired = false; S.email = ACCOUNT_EMAIL; }
    else { S.sessionExpired = true; S.email = ''; }
    render(); return;
  }
  if (a === 'demo-reset') {
    try { localStorage.removeItem('vpnui-demo'); } catch (e) { /* storage disabled */ }
    location.href = location.pathname + '?demo=1' + (S.theme !== 'auto' ? '&theme=' + S.theme : '');
    return;
  }
  if (a === 'demo-theme') { S.theme = t.dataset.v; render(); return; }

  if (a === 'sheet-backdrop') { if (e.target === t) closeSheet(); return; }
  if (a === 'close-sheet') return closeSheet();
  if (a === 'confirm') { const fn = S.pending; if (fn) fn(); return; }
});

document.addEventListener('toggle', (e) => {
  if (e.target.matches && e.target.matches('details.advanced')) S.advancedOpen = e.target.open;
}, true);

document.addEventListener('input', (e) => {
  if (e.target.id === 'edit-value' || ['socks-host', 'socks-port', 'socks-user', 'socks-pass'].includes(e.target.id)) sheetError('');
  if (e.target.id === 'ex-input' && S.exError) {
    S.exError = '';
    document.querySelector('#ex-error')?.remove();
  }
  if (e.target.id === 'loc-search') {
    S.search = e.target.value;
    const box = $('#loc-list');
    if (box) box.innerHTML = locPageInner();
  }
  if (e.target.id === 'loc-search-main') {
    S.searchMain = e.target.value;
    const box = $('#loc-sheet-list');
    if (box) box.innerHTML = locSheetInner();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheet();
  if (e.key === 'Tab' && $('#sheet-root .sheet')) {
    const sheet = $('#sheet-root .sheet');
    const f = [...sheet.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])')]
      .filter((el) => el.offsetParent !== null);
    if (f.length) {
      const first = f[0];
      const last = f[f.length - 1];
      if (document.activeElement === sheet) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && (document.activeElement === first || !sheet.contains(document.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !sheet.contains(document.activeElement))) {
        e.preventDefault(); first.focus();
      }
    }
  }
  if (e.key === 'Enter' && e.target.id === 'ex-input') {
    addExclusions();
  }
  if (e.key === 'Enter' && ['edit-value', 'socks-host', 'socks-port', 'socks-user', 'socks-pass', 'export-path'].includes(e.target.id)) {
    e.preventDefault();
    $('#sheet-root [data-action="confirm"]')?.click();
  }
});

S.obRouting = 'auto';
S.obDns = true;
S.obTelemetry = false;

const schemeQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
if (schemeQuery) {
  const onSchemeChange = () => { if (S.theme === 'auto') render(); };
  if (schemeQuery.addEventListener) schemeQuery.addEventListener('change', onSchemeChange);
  else if (schemeQuery.addListener) schemeQuery.addListener(onSchemeChange);
}

/* Ссылка на состояние: ?view=settings&state=disconnected&theme=dark */
(function applyQuery() {
  const q = new URLSearchParams(location.search);
  const v = q.get('view');
  if (['status', 'locations', 'exclusions', 'settings', 'account'].includes(v)) S.view = v;
  const st = q.get('state');
  if (['disconnected', 'connecting', 'connected', 'waitrecovery', 'recovering', 'waitnetwork', 'unavailable', 'starting'].includes(st)) S.state = st;
  if (['auto', 'light', 'dark'].includes(q.get('theme'))) S.theme = q.get('theme');
  if (q.get('account') === 'out') { S.email = null; S.state = 'disconnected'; }
  if (q.get('free') === '1') S.license.kind = 'free';
  if (q.get('notraffic') === '1') { S.license.kind = 'free'; S.license.trafficLeft = 0; }
  if (q.get('fixed') === '1') { S.license.kind = 'premium'; S.license.renews = false; }
  if (q.get('virtual') === '1') { S.virtual = true; S.locationId = 'ru-mow'; }
  if (q.get('update') === '0') S.updateAvailable = false;
  if (q.get('dns') === '1') S.dnsWarning = true;
  if (q.get('expired') === '1') { S.sessionExpired = true; S.email = ''; }
  if (q.get('onboard') === '1') { S.onboarded = false; S.state = 'disconnected'; }
  if (q.get('mode') === 'socks') S.mode = 'socks';
  const em = q.get('exmode');
  if (['general', 'selective'].includes(em)) { S.exclusionsMode = em; S.exViewMode = em; }
  const ev = q.get('exview');
  if (['general', 'selective'].includes(ev)) S.exViewMode = ev;
  if (S.license.kind === 'free') { const cur = SNAP.locations.find((l) => l.id === S.locationId); if (cur && cur.premium) S.locationId = 'fastest'; }
})();

/* ---------------- real mode: bridge.py (настоящий adguardvpn-cli) ---------------- */

function apiCall(path, body) {
  const opt = body === undefined
    ? { cache: 'no-store' }
    : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) };
  return fetch('api' + path, opt)
    .then((r) => r.json()
      .then((j) => ({ ok: r.ok && j.ok !== false, j }))
      .catch(() => ({ ok: false, j: { error: 'Мост не ответил' } })))
    .then(({ ok, j }) => {
      if (!ok) { const e = new Error(j.error || 'Ошибка моста'); e.needSudo = j.needSudo; throw e; }
      return j;
    });
}

function ruDate(iso) {
  if (!iso) return '';
  const p = String(iso).split('-');
  return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : iso;
}

function applyRealStatus(st) {
  if (!st) return;
  if (st.state) S.state = st.state;
  if (st.mode === 'socks' || st.mode === 'tun') S.mode = st.mode;
  S.virtual = /Virtual/i.test(st.raw || '');
  if (st.location) {
    const m = SNAP.locations.find((l) => l.id !== 'fastest' && (st.location.includes(l.en) || st.location.includes(l.city)));
    if (m) S.locationId = m.id;
  }
}

function applyRealLicense(l) {
  if (l.logged_in) { S.email = l.email || ACCOUNT_EMAIL; S.sessionExpired = false; }
  else { S.email = ''; }
  S.license.kind = l.kind === 'PREMIUM' ? 'premium' : 'free';
  if (l.devices != null) S.license.devices = l.devices;
  if (l.date) S.license.date = ruDate(l.date);
  S.license.renews = !!l.renews;
  if (l.trafficLeft != null) S.license.trafficLeft = l.trafficLeft;
}

function applyRealConfig(c) {
  if (!c) return;
  if (c.mode === 'tun' || c.mode === 'socks') S.mode = c.mode;
  if (c.socksPort != null) S.socks.port = c.socksPort;
  if (c.socksHost != null) S.socks.host = c.socksHost;
  if (c.socksUser != null) S.socks.user = c.socksUser;
  if (c.dns != null) S.dns = c.dns;
  if (c.channel != null) S.channel = c.channel;
  if (c.protocol != null) S.protocol = c.protocol;
  ['postQuantum', 'systemDns', 'crash', 'telemetry', 'hints', 'debug', 'notifications', 'tcpEarlyAck', 'preresolve'].forEach((k) => {
    if (typeof c[k] === 'boolean') S[k] = c[k];
  });
  if (c.tunName != null) S.tunName = c.tunName;
}

function applyRealExclusions(e) {
  if (!e) return;
  if (['general', 'selective'].includes(e.mode)) { S.exclusionsMode = e.mode; S.exViewMode = e.mode; }
  if (Array.isArray(e.general)) S.ex.general = e.general.slice();
  if (Array.isArray(e.selective)) S.ex.selective = e.selective.slice();
}

function applyRealLocations(list) {
  const fastest = SNAP.locations.find((l) => l.id === 'fastest');
  SNAP.locations = [fastest || { id: 'fastest', iso: 'A', country: 'Авто', city: 'Самая быстрая', en: 'Fastest', ping: 0, virtual: false }].concat(list);
  if (!SNAP.locations.some((l) => l.id === S.locationId)) S.locationId = 'fastest';
}

function applyRealUpdate(u) {
  if (!u) return;
  S.updateAvailable = !!u.available;
  if (u.version) SNAP.updateVersion = u.version;
  const m = /(\d+\.\d+\.\d+)/.exec(u.current || '');
  if (m) SNAP.version = m[1];
}

function pullReal() {
  return Promise.all([
    apiCall('/status').catch(() => null),
    apiCall('/license').catch(() => null),
    apiCall('/config').catch(() => null),
    apiCall('/exclusions').catch(() => null),
    apiCall('/locations').catch(() => null),
    apiCall('/check-update').catch(() => null),
  ]).then(([st, lic, cfg, ex, locs, upd]) => {
    if (locs && Array.isArray(locs.locations) && locs.locations.length) applyRealLocations(locs.locations);
    applyRealStatus(st);
    applyRealLicense(lic);
    applyRealConfig(cfg);
    applyRealExclusions(ex);
    applyRealUpdate(upd);
    render();
  });
}

function pollStatusOnce() {
  return apiCall('/status').then((st) => { applyRealStatus(st); render(); }).catch(() => {});
}

function realConnect(id) {
  if (!id) id = S.locationId;
  const l = loc(id);
  S.state = 'connecting'; render();
  const body = (!l || id === 'fastest') ? { fastest: true } : { q: l.q || l.en };
  apiCall('/connect', body)
    .then(() => { toast('Подключение…'); pollStatusOnce(); })
    .catch((e) => {
      S.state = 'disconnected'; render();
      toast(e.needSudo ? 'Нужен root: запусти мост командой sudo python3 bridge.py' : e.message);
    });
}

function realDisconnect() {
  apiCall('/disconnect', {})
    .then(() => { toast('Отключаю…'); pullReal(); })
    .catch((e) => toast(e.message));
}

function realSetting(key, value, msg) {
  apiCall('/settings', { key, value })
    .then(() => { toast(msg || 'Применено'); return apiCall('/config').then((c) => { applyRealConfig(c); render(); }); })
    .catch((e) => { toast(e.message); apiCall('/config').then((c) => { applyRealConfig(c); render(); }).catch(() => {}); });
}

function realSocks(h, p, u, pw) {
  const jobs = [];
  if (h !== undefined) jobs.push(apiCall('/settings', { key: 'socksHost', value: h }));
  if (p !== undefined) jobs.push(apiCall('/settings', { key: 'socksPort', value: p }));
  if (u) jobs.push(apiCall('/settings', { key: 'socksUser', value: u }));
  if (pw) jobs.push(apiCall('/settings', { key: 'socksPass', value: pw }));
  if (!u && !pw) jobs.push(apiCall('/settings', { key: 'socksClearAuth', value: true }));
  Promise.all(jobs)
    .then(() => { toast('SOCKS сохранён'); return apiCall('/config').then((c) => { applyRealConfig(c); render(); }); })
    .catch((e) => toast(e.message));
}

function pullEx() {
  return apiCall('/exclusions').then((e) => { applyRealExclusions(e); render(); }).catch((e) => toast(e.message));
}

function realExAdd(items) {
  apiCall('/exclusions', { op: 'add', domains: items, mode: S.exViewMode })
    .then(pullEx).catch((e) => { toast(e.message); pullEx(); });
}
function realExRemove(items) {
  apiCall('/exclusions', { op: 'remove', domains: items, mode: S.exViewMode })
    .then(pullEx).catch((e) => { toast(e.message); pullEx(); });
}
function realExClear(mode) {
  apiCall('/exclusions', { op: 'clear', mode: mode })
    .then(pullEx).catch((e) => { toast(e.message); pullEx(); });
}
function realExMode(m) {
  apiCall('/exclusions', { op: 'mode', mode: m })
    .then(() => { S.exclusionsMode = m; S.exViewMode = m; render(); toast('Режим изменён'); })
    .catch((e) => toast(e.message));
}

function realLogout() {
  apiCall('/logout', {})
    .then(() => { toast('Вы вышли'); return pullReal(); })
    .catch((e) => toast(e.message));
}

function realUpdate() {
  toast('Обновляю…');
  apiCall('/update', {})
    .then(() => { toast('Обновлено'); return pullReal(); })
    .catch((e) => toast(e.message));
}

function realLogin() {
  openSheet({
    title: 'Вход в аккаунт',
    body: `<p id="rl-note">CLI запускает вход…</p>
      <div id="rl-linkbox" hidden>
        <div class="field"><label for="rl-link">Ссылка для входа</label><input id="rl-link" type="text" readonly value=""></div>
        <div><button class="btn-quiet" type="button" data-action="open-link" data-href="">Открыть в браузере</button> <button class="btn-quiet" type="button" data-action="copy" data-copy="">Скопировать</button></div>
      </div>
      <p class="note" id="rl-wait"><span class="spinner"></span> Ожидание подтверждения в браузере.</p>`,
    confirm: 'Закрыть',
    confirmClass: 'btn-soft',
    hideCancel: true,
    onConfirm: () => { if (loginTtlTimer) { clearInterval(loginTtlTimer); loginTtlTimer = null; } closeSheet(); },
  });
  apiCall('/login', {}).catch((e) => { const t = document.getElementById('rl-note'); if (t) t.textContent = e.message; });
  if (loginTtlTimer) clearInterval(loginTtlTimer);
  loginTtlTimer = setInterval(() => {
    apiCall('/login/state').then((j) => {
      if (j.link) {
        const i = document.getElementById('rl-link');
        if (i && i.value !== j.link) {
          i.value = j.link;
          const box = document.getElementById('rl-linkbox');
          if (box) {
            box.hidden = false;
            const ob = box.querySelector('[data-action="open-link"]');
            const cb = box.querySelector('[data-action="copy"]');
            if (ob) ob.dataset.href = j.link;
            if (cb) cb.dataset.copy = j.link;
          }
        }
        const t = document.getElementById('rl-note');
        if (t && j.ttl) t.textContent = `CLI ждёт подтверждения в браузере. Ссылка будет доступна ${j.ttl} с:`;
      }
      if (j.stage === 'done') {
        if (loginTtlTimer) { clearInterval(loginTtlTimer); loginTtlTimer = null; }
        closeSheet(); pullReal(); toast('Вы вошли в аккаунт');
      }
      if (j.stage === 'error') {
        const t = document.getElementById('rl-note');
        if (t) t.textContent = j.error || 'Не удалось войти';
        const w = document.getElementById('rl-wait');
        if (w) w.hidden = true;
      }
    }).catch(() => {});
  }, 1000);
}

/* ---------------- демо-персист (реальное состояние — источник истины в CLI) ---------------- */

const DEMO_KEY = 'vpnui-demo';
const DEMO_FIELDS = ['locationId', 'mode', 'protocol', 'channel', 'dns', 'systemDns', 'postQuantum',
  'hints', 'debug', 'notifications', 'telemetry', 'crash', 'tcpEarlyAck', 'preresolve',
  'tunName', 'routing', 'ipFamily', 'exclusionsMode'];

function saveDemo() {
  if (REAL) return;
  try {
    const o = {};
    DEMO_FIELDS.forEach((k) => { o[k] = S[k]; });
    o.socks = S.socks;
    o.ex = S.ex;
    o.license = { kind: S.license.kind, renews: S.license.renews, trafficLeft: S.license.trafficLeft };
    localStorage.setItem(DEMO_KEY, JSON.stringify(o));
  } catch (e) { /* storage disabled */ }
}

function loadDemo() {
  if (REAL) return;
  try {
    const o = JSON.parse(localStorage.getItem(DEMO_KEY) || 'null');
    if (!o) return;
    DEMO_FIELDS.forEach((k) => { if (k in o && o[k] !== undefined) S[k] = o[k]; });
    if (o.socks) S.socks = Object.assign({}, S.socks, o.socks);
    if (o.ex && Array.isArray(o.ex.general) && Array.isArray(o.ex.selective)) S.ex = { general: o.ex.general, selective: o.ex.selective };
    if (o.license) S.license = Object.assign({}, S.license, o.license);
    if (['general', 'selective'].includes(S.exclusionsMode)) S.exViewMode = S.exclusionsMode;
  } catch (e) { /* bad json */ }
}

/* ---------------- boot ---------------- */

DEMO_PARAM = new URLSearchParams(location.search).get('demo');
loadDemo();

(function boot() {
  const q = new URLSearchParams(location.search);
  const mayProbe = location.protocol.indexOf('http') === 0 && q.get('real') !== '0';
  if (!mayProbe) { render(); return; }
  apiCall('/health')
    .then((h) => {
      if (!h || !h.ok) return null;
      REAL = true;
      return pullReal().then(() => {
        if (!REAL_POLL) REAL_POLL = setInterval(pollStatusOnce, 3000);
      });
    })
    .catch(() => {})
    .then(() => render());
})();
