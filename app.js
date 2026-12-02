/* AdGuard VPN CLI — локальный веб-интерфейс.
   Покрывает только команды vpn-cli: status, connect/disconnect,
   list-locations, login/logout, license, config, site-exclusions,
   check-update/update, export-logs. Всё состояние — мок. */

const SNAP = {
  host: 'home-router',
  address: '192.168.1.1',
  version: '1.9.0',
  updateVersion: '1.10.0',
  license: {
    kind: 'premium',           // premium | free
    devices: 5,
    date: '14.03.2027',
    renews: true,
    trafficLeft: 12.4,
    trafficMax: 50,
  },
  locations: [
    { id: 'fastest', iso: 'A', country: 'Авто', city: 'Самая быстрая', en: 'Fastest', ping: 0, virtual: false },
    { id: 'de-fra', iso: 'DE', country: 'Германия', city: 'Франкфурт', en: 'Frankfurt', ping: 48, virtual: false, lat: 50.11, lon: 8.68 },
    { id: 'nl-ams', iso: 'NL', country: 'Нидерланды', city: 'Амстердам', en: 'Amsterdam', ping: 42, virtual: false, lat: 52.37, lon: 4.9 },
    { id: 'fi-hel', iso: 'FI', country: 'Финляндия', city: 'Хельсинки', en: 'Helsinki', ping: 55, virtual: false, lat: 60.17, lon: 24.94 },
    { id: 'pl-waw', iso: 'PL', country: 'Польша', city: 'Варшава', en: 'Warsaw', ping: 61, virtual: false, lat: 52.23, lon: 21.01 },
    { id: 'tr-ist', iso: 'TR', country: 'Турция', city: 'Стамбул', en: 'Istanbul', ping: 74, virtual: false, lat: 41.01, lon: 28.98 },
    { id: 'kz-ala', iso: 'KZ', country: 'Казахстан', city: 'Алматы', en: 'Almaty', ping: 89, virtual: false, lat: 43.24, lon: 76.89 },
    { id: 'ae-dxb', iso: 'AE', country: 'ОАЭ', city: 'Дубай', en: 'Dubai', ping: 96, virtual: true, lat: 25.2, lon: 55.27 },
    { id: 'us-nyc', iso: 'US', country: 'США', city: 'Нью-Йорк', en: 'New York', ping: 128, virtual: false, lat: 40.71, lon: -74.01 },
    { id: 'jp-tyo', iso: 'JP', country: 'Япония', city: 'Токио', en: 'Tokyo', ping: 164, virtual: false, lat: 35.68, lon: 139.65 },
    { id: 'sg-sin', iso: 'SG', country: 'Сингапур', city: 'Сингапур', en: 'Singapore', ping: 178, virtual: false, lat: 1.35, lon: 103.82 },
  ],
  exclusions: {
    general: ['*.bank.example', 'gosuslugi.ru', '*.local', '192.168.0.0/16'],
    selective: ['*.youtube.com', '*.netflix.com', '*.spotify.com'],
  },
};

const S = {
  theme: 'auto',
  view: 'status',              // status | locations | exclusions | settings | account
  state: 'connected',          // disconnected | connecting | connected | waitrecovery | recovering | waitnetwork | unavailable | starting
  email: 'demo@example.com',
  license: { ...SNAP.license },
  locationId: 'de-fra',
  mode: 'tun',                 // tun | socks
  protocol: 'quic',            // auto | http2 | quic
  ipFamily: 'auto',            // auto | ipv4 | ipv6
  postQuantum: true,
  routing: 'auto',             // auto | script | none
  systemDns: true,
  dns: '',                     // '' = default (AdGuard VPN)
  socks: { host: '127.0.0.1', port: 1080, user: '' },
  debug: false,
  notifications: false,
  hints: true,
  telemetry: false,
  crash: false,
  channel: 'release',          // release | beta | nightly
  tunName: '',
  tunUseExisting: false,
  boundIf: '',
  tcpEarlyAck: true,
  preresolve: true,
  maxQueries: 50,
  scannablePorts: '80,443',
  exclusionsMode: 'general',   // general | selective
  ex: {
    general: SNAP.exclusions.general.slice(),
    selective: SNAP.exclusions.selective.slice(),
  },
  updateAvailable: true,
  dnsWarning: false,
  onboarded: false,
  virtual: false,
  search: '',
  pending: null,
};

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f[2]; if (b > 1 && b < 5) return f[1]; if (b === 1) return f[0]; return f[2]; };

const MODE = { tun: 'TUN', socks: 'SOCKS' };
const PROTO = { auto: 'Авто', http2: 'HTTP/2', quic: 'QUIC' };
const ROUTING = { auto: 'Авто', script: 'Скрипт', none: 'Без маршрутов' };
const CHANNEL = { release: 'release', beta: 'beta', nightly: 'nightly' };
const IPFAMILY = { auto: 'Авто', ipv4: 'IPv4', ipv6: 'IPv6' };

const NAV = [
  ['status', 'Обзор', 'grid'],
  ['locations', 'Локации', 'globe'],
  ['exclusions', 'Исключения', 'route'],
  ['settings', 'Настройки', 'sliders'],
  ['account', 'Аккаунт', 'user'],
];
const VIEW_META = {
  status: ['Локальный интерфейс', 'Обзор', 'Состояние VPN и быстрые действия.'],
  locations: ['Серверы', 'Локации', 'Выбор локации и оценка задержки.'],
  exclusions: ['Маршрутизация', 'Исключения', 'Что идёт мимо VPN, а что через туннель.'],
  settings: ['Конфигурация', 'Настройки', 'Параметры CLI на этом устройстве.'],
  account: ['Подписка', 'Аккаунт', 'Вход и лицензия этого устройства.'],
};

function loc(id = S.locationId) {
  if (id === 'fastest') return fastest();
  return SNAP.locations.find((l) => l.id === id) || fastest();
}
function fastest() {
  return SNAP.locations.filter((l) => l.id !== 'fastest').slice().sort((a, b) => a.ping - b.ping)[0];
}
function isUp() { return ['connected', 'waitrecovery', 'recovering', 'waitnetwork', 'unavailable', 'starting'].includes(S.state); }
function exCount() { return S.ex[S.exclusionsMode].length; }
function planText() {
  const l = S.license;
  return l.kind === 'premium' ? `Premium · до ${l.date}` : `Free · ${String(l.trafficLeft).replace('.', ',')} ГБ`;
}

/* ---------------- map ---------------- */

const MAP = { top: 82, bottom: -56 };
function project(l) {
  return {
    x: ((l.lon + 180) / 360) * 100,
    y: ((MAP.top - l.lat) / (MAP.top - MAP.bottom)) * 100,
  };
}

/* ---------------- render ---------------- */

function render() {
  document.documentElement.dataset.theme = S.theme;
  renderChrome();
  $('#banners').innerHTML = renderBanners();
  $('#view').innerHTML = renderView();
  $('#demo-body').innerHTML = renderDemo();
}

function renderChrome() {
  const [eyebrow, title, lede] = VIEW_META[S.view];
  $('#crumb-view').textContent = title;
  $('#ver-label').textContent = 'v' + SNAP.version;
  const service = $('#service-label');
  if (service) {
    const down = S.state === 'unavailable';
    service.classList.toggle('warn', down);
    service.innerHTML = `<i></i>${down ? 'Сервис не отвечает' : 'Сервис работает'}`;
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
    case 'unavailable': return { label: 'Статус недоступен', cls: 'warn' };
    case 'starting': return { label: 'Запуск', cls: 'warn' };
    default: return { label: 'Выключено', cls: 'off' };
  }
}

function renderBanners() {
  const out = [];
  if (S.updateAvailable && SNAP.version !== SNAP.updateVersion) {
    out.push(`<div class="banner">
      <span class="banner-icon">${icon('update', 17)}</span>
      <div><strong>Доступна версия ${esc(SNAP.updateVersion)}.</strong> Канал ${esc(S.channel)}. Обновление прервёт соединение на несколько секунд.</div>
      <button class="banner-action" type="button" data-action="update">Обновить</button>
    </div>`);
  }
  if (S.dnsWarning) {
    out.push(`<div class="banner warn">
      <span class="banner-icon">${icon('alert', 17)}</span>
      <div><strong>Системный DNS не применился.</strong> VPN работает, но DNS остался прежним.</div>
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
    return { state: 'disconnected', eyebrow: 'Требуется вход', title: 'Войдите в аккаунт.', sub: 'Без аккаунта подключение, локации и лицензия недоступны.', action: 'login', label: 'Войти по ссылке' };
  }
  switch (S.state) {
    case 'connected':
      return { state: S.state, eyebrow: 'Соединение защищено', title: 'Вы защищены.', sub: `${city}, ${l.country} · ${l.ping} мс`, action: 'disconnect', label: 'Отключить' };
    case 'connecting':
      return { state: S.state, eyebrow: 'Идёт подключение', title: 'Подключаемся.', sub: `Подключаемся к ${city} в режиме ${MODE[S.mode]}.`, action: 'cancel', label: 'Отменить' };
    case 'waitrecovery':
      return { state: S.state, eyebrow: 'Связь потеряна', title: 'Связь потеряна.', sub: 'Туннель активен, но связь с сервером потеряна. Ждём восстановления.', action: 'cancel', label: 'Отменить' };
    case 'recovering':
      return { state: S.state, eyebrow: 'Восстановление', title: 'Переподключаемся.', sub: `Возвращаем соединение к ${city}.`, action: 'cancel', label: 'Отменить' };
    case 'waitnetwork':
      return { state: S.state, eyebrow: 'Нет сети', title: 'Нет сети.', sub: 'Сеть на устройстве пропала. Туннель восстановится сам.', action: 'cancel', label: 'Отменить' };
    case 'unavailable':
      return { state: S.state, eyebrow: 'Статус недоступен', title: 'Статус недоступен.', sub: 'VPN работает, но сервис не отвечает на запросы статуса.', action: 'disconnect', label: 'Отключить' };
    case 'starting':
      return { state: S.state, eyebrow: 'Запуск', title: 'VPN запускается.', sub: 'Туннель поднимается при загрузке устройства.', action: 'disconnect', label: 'Отключить' };
    default:
      return { state: 'disconnected', eyebrow: 'VPN выключен', title: 'VPN выключен.', sub: 'Трафик идёт напрямую, без туннеля.', action: 'connect', label: 'Подключиться' };
  }
}

function pageStatus() {
  return `${renderHero()}
    <div class="cards two">
      <div class="stack">${renderLocationsCard()}${renderSessionCard()}</div>
      <div class="stack">${renderPrivacyCard()}${renderLicenseCard()}${renderCliCard()}</div>
    </div>`;
}

function renderHero() {
  const c = heroCopy();
  const l = loc();
  const virtual = S.virtual || !!l.virtual;
  const showPin = S.email && (isUp() || S.state === 'connecting');
  const p = project(l);
  const pin = showPin
    ? `<span class="map-pin ${p.x > 62 ? 'flip' : ''}" style="--x:${p.x}%;--y:${p.y}%"><i></i><span>${esc(l.city)}</span></span>`
    : '';
  const primaryIcon = c.action === 'login' ? 'arrow' : 'power';
  return `<section class="hero" data-state="${c.state}" aria-live="polite">
    <div class="hero-main">
      <div class="hero-copy">
        <span class="hero-state"><i class="hero-dot"></i>${c.eyebrow}</span>
        <h2>${c.title}</h2>
        <p class="hero-sub">${esc(c.sub)}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" type="button" data-action="${c.action}">${icon(primaryIcon, 16)}${c.label}</button>
          ${S.email ? `<button class="icon-btn lg" type="button" data-action="nav" data-view="locations" aria-label="Сменить локацию" title="Сменить локацию">${icon('globe', 17)}</button>` : ''}
        </div>
      </div>
      <div class="hero-map" aria-hidden="true">
        <div class="map-dots"></div>
        ${pin}
      </div>
    </div>
    <div class="hero-meta">
      <div><span>Локация</span><b>${esc(l.city)}${virtual ? '<span class="vtag">Virtual</span>' : ''}</b></div>
      <div><span>Режим</span><b>${S.mode === 'tun' ? `TUN · ${esc(S.tunName || 'tun0')}` : `SOCKS · ${esc(S.socks.host)}:${S.socks.port}`}</b></div>
      <div><span>Протокол</span><b>${PROTO[S.protocol]}</b></div>
      <div><span>Исключения</span><b>${exCount()} · ${S.exclusionsMode === 'selective' ? 'выборочный' : 'общий'}</b></div>
    </div>
  </section>`;
}

/* ---------------- status cards ---------------- */

function renderLocationsCard() {
  const rows = SNAP.locations
    .filter((x) => x.id !== 'fastest')
    .sort((a, b) => a.ping - b.ping)
    .slice(0, 3);
  return `<section class="card">
    <div class="card-head"><h2>Локации</h2><button class="card-link" type="button" data-action="nav" data-view="locations">Все локации</button></div>
    <div class="loc-list">${locRow(SNAP.locations[0])}${rows.map(locRow).join('')}</div>
  </section>`;
}

function renderSessionCard() {
  const active = S.state === 'connected';
  const l = loc();
  return `<section class="card">
    <div class="card-head"><h2>Параметры сессии</h2><span class="hint">${S.state === 'starting' ? 'автозапуск' : active ? 'активна' : isUp() ? 'восстановление' : 'не активна'}</span></div>
    <div class="rows">
      <div class="row"><span class="label">Режим</span><span class="value">${S.mode === 'tun' ? `TUN · ${esc(S.tunName || 'tun0')}` : `SOCKS · ${esc(S.socks.host)}:${S.socks.port}`}</span></div>
      <div class="row"><span class="label">Протокол</span><span class="value">${PROTO[S.protocol]}</span></div>
      <div class="row"><span class="label">IP-адреса</span><span class="value">${IPFAMILY[S.ipFamily]}</span></div>
      ${S.mode === 'tun' ? `<div class="row"><span class="label">Маршрутизация</span><span class="value">${ROUTING[S.routing]}</span></div>` : ''}
      <div class="row"><span class="label">DNS</span><span class="value">${S.dns ? esc(S.dns) : 'по умолчанию'}${S.systemDns ? ' · системный' : ''}</span></div>
      <div class="row"><span class="label">Сервер</span><span class="value">${esc(l.city)} · ${l.ping} мс</span></div>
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
      <div class="row"><span class="label">Системный DNS<small>менять DNS всего устройства</small></span>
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
  return `<section class="card">
    <div class="card-head"><h2>Лицензия</h2><button class="card-link" type="button" data-action="nav" data-view="account">Аккаунт</button></div>
    <div class="rows">
      <div class="row"><span class="label">Тариф</span><span class="value"><span class="badge ${free ? 'warn' : 'good'}">${free ? 'Free' : 'Premium'}</span></span></div>
      <div class="row"><span class="label">Лимит устройств</span><span class="value">${lic.devices}</span></div>
      ${free
        ? `<div class="row"><span class="label">Осталось трафика</span><span class="value">${String(lic.trafficLeft).replace('.', ',')} из ${lic.trafficMax} ГБ</span></div>`
        : `<div class="row"><span class="label">${lic.renews ? 'Продлится' : 'Действует до'}</span><span class="value">${esc(lic.date)}</span></div>`}
    </div>
  </section>`;
}

/* ---------------- locations ---------------- */

function locRow(l) {
  const cur = l.id === S.locationId;
  const bars = l.id === 'fastest' ? '' : `<span class="bars ${l.ping <= 60 ? 'good' : l.ping <= 100 ? 'warn' : 'bad'}"><i></i><i></i><i></i></span>`;
  return `<button class="loc-row" type="button" data-action="loc" data-id="${l.id}" aria-current="${cur ? 'true' : 'false'}">
    <span class="iso ${l.id === 'fastest' ? 'fast' : ''}">${l.id === 'fastest' ? icon('bolt', 12) : l.iso}</span>
    <span class="loc-main">
      <b>${esc(l.city)}${l.virtual ? '<span class="vtag">Virtual</span>' : ''}</b>
      <small>${l.id === 'fastest' ? 'ближайший сервер' : esc(l.country)}</small>
    </span>
    <span class="ping">${bars}<b>${l.id === 'fastest' ? 'авто' : l.ping + ' мс'}</b></span>
    ${cur ? '<span class="sel">выбрана</span>' : ''}
  </button>`;
}

function pageLocations() {
  const q = S.search.trim().toLowerCase();
  const list = SNAP.locations.filter((l) => l.id === 'fastest' || !q || `${l.city} ${l.country} ${l.iso} ${l.en || ''}`.toLowerCase().includes(q));
  return `<section class="card">
    <label class="search">${icon('search', 15)}<input id="loc-search" type="text" placeholder="Страна или город" value="${esc(S.search)}" autocomplete="off"></label>
    <div class="loc-list" id="loc-list">${list.length ? list.map(locRow).join('') : `<div class="empty"><b>Ничего не найдено</b><p>Проверьте страну или город.</p></div>`}</div>
  </section>
  <p class="page-note">Задержка — оценка из списка локаций, а не живой пинг. Виртуальные локации помечены.</p>`;
}

/* ---------------- exclusions ---------------- */

function pageExclusions() {
  const list = S.ex[S.exclusionsMode];
  const selective = S.exclusionsMode === 'selective';
  const items = list.length
    ? list.map((v, i) => `<div class="row">
        <span class="label mono" style="font-size:11px;color:var(--text)">${esc(v)}</span>
        <button class="btn-quiet" type="button" data-action="ex-remove" data-i="${i}">Удалить</button>
      </div>`).join('')
    : `<div class="empty"><b>Список пуст</b><p>${selective ? 'Ни один сайт не идёт через VPN.' : 'Весь трафик идёт через VPN.'}</p></div>`;
  return `<section class="card">
      <div class="card-head"><h2>Режим</h2><span class="hint">${list.length} ${plural(list.length, ['правило', 'правила', 'правил'])}</span></div>
      <div class="seg seg-block">
        <button type="button" data-action="ex-mode" data-mode="general" aria-pressed="${!selective}">Общий</button>
        <button type="button" data-action="ex-mode" data-mode="selective" aria-pressed="${selective}">Выборочный</button>
      </div>
      <p class="card-note">${selective ? 'Через VPN идёт только перечисленное. Остальное — напрямую.' : 'Через VPN идёт всё, кроме перечисленного.'}</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>${selective ? 'Через VPN' : 'Напрямую'}</h2>${list.length ? `<button class="card-link" type="button" data-action="ex-clear">Очистить</button>` : ''}</div>
      <div class="rows">${items}</div>
      <div class="add-row">
        <input id="ex-input" type="text" placeholder="example.com" autocomplete="off">
        <button class="btn btn-soft" type="button" data-action="ex-add">Добавить</button>
      </div>
      <p class="card-note">Домены, маски и подсети. Списки для общего и выборочного режимов хранятся отдельно.</p>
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
  const connection = `<section class="card">
      <div class="card-head"><h2>Соединение</h2></div>
      <div class="rows">
        <div class="row"><span class="label">Режим<small>перезапустит туннель</small></span>
          <span class="seg">
            <button type="button" data-action="mode" data-v="tun" aria-pressed="${S.mode === 'tun'}">TUN</button>
            <button type="button" data-action="mode" data-v="socks" aria-pressed="${S.mode === 'socks'}">SOCKS</button>
          </span>
        </div>
        ${segRow('Протокол', 'protocol', ['auto', 'http2', 'quic'], PROTO, 'перезапустит туннель')}
        ${segRow('IP-адреса', 'ipFamily', ['auto', 'ipv4', 'ipv6'], IPFAMILY, 'при подключении')}
        ${S.mode === 'tun' ? segRow('Маршрутизация', 'routing', ['auto', 'script', 'none'], ROUTING) : ''}
        ${switchRow('Post-quantum', 'postQuantum', 'устойчивость к квантовым атакам')}
        ${S.mode === 'tun' ? valueRow('Имя TUN', esc(S.tunName || 'по умолчанию'), 'data-action="edit-text" data-key="tunName"') : ''}
        ${S.mode === 'tun' ? switchRow('Готовый TUN', 'tunUseExisting', 'только Linux') : ''}
        ${valueRow('Исходящий интерфейс', esc(S.boundIf || 'не задан'), 'data-action="edit-text" data-key="boundIf"')}
      </div>
    </section>`;

  const network = `<section class="card">
      <div class="card-head"><h2>Сеть</h2></div>
      <div class="rows">
        ${valueRow('DNS', esc(S.dns || 'по умолчанию'), 'data-action="edit-text" data-key="dns"')}
        ${switchRow('Системный DNS', 'systemDns', S.mode === 'tun' ? 'для всего устройства' : 'только для прокси')}
        ${S.mode === 'socks' ? valueRow('SOCKS-адрес', `${esc(S.socks.host)}:${S.socks.port}`, 'data-action="edit-socks"') : ''}
        ${S.mode === 'socks' ? valueRow('Логин SOCKS', esc(S.socks.user || 'не задан'), 'data-action="edit-user"') : ''}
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
        ${switchRow('Подробный лог', 'debug', 'нужен перезапуск')}
        ${switchRow('Уведомления', 'notifications')}
        ${switchRow('Подсказки', 'hints')}
        ${switchRow('Отчёты о падениях', 'crash')}
        ${switchRow('Анонимная статистика', 'telemetry')}
        <div class="row"><span class="label">Логи</span><button class="btn-quiet" type="button" data-action="export-logs">Выгрузить архив</button></div>
      </div>
    </section>`;

  const advanced = `<details class="card advanced span-2">
      <summary>Дополнительно</summary>
      <div class="advanced-body">
        ${switchRow('TCP early ACK', 'tcpEarlyAck', 'для исключений')}
        ${switchRow('Pre-resolve исключений', 'preresolve')}
        ${valueRow('Max queries', String(S.maxQueries), 'data-action="edit-text" data-key="maxQueries"')}
        ${valueRow('Scannable ports', esc(S.scannablePorts || 'не заданы'), 'data-action="edit-text" data-key="scannablePorts"')}
        <div class="row"><span class="label">Скрипт маршрутов<small>создаётся на устройстве</small></span>
          <button class="btn-quiet" type="button" data-action="create-route">Создать</button>
        </div>
      </div>
    </details>`;

  return `<div class="settings-grid">
    <div class="stack">${connection}${network}</div>
    <div class="stack">${updates}${service}</div>
    ${advanced}
  </div>`;
}

/* ---------------- account ---------------- */

function pageAccount() {
  if (!S.email) {
    return `<section class="plan off">
        <div class="plan-map" aria-hidden="true"><div class="map-dots"></div></div>
        <span class="badge neutral">Нет входа</span>
        <h2>Войдите в аккаунт.</h2>
        <p>Аккаунт нужен для списка локаций, лицензии и подключения к VPN.</p>
        <div class="plan-meta"><div><span>Вход</span><b>по ссылке</b></div><div><span>Код</span><b>не требуется</b></div></div>
      </section>
      <div class="cards">
        <section class="card">
          <div class="card-head"><h2>Вход</h2></div>
          <p class="card-note" style="margin-top:0">CLI печатает ссылку и ждёт подтверждения в браузере. Введите её на телефоне или компьютере.</p>
          <button class="btn btn-primary btn-block" style="margin-top:12px" type="button" data-action="login">Войти по ссылке</button>
        </section>
      </div>`;
  }
  const lic = S.license;
  const free = lic.kind === 'free';
  return `<section class="plan">
      <div class="plan-map" aria-hidden="true"><div class="map-dots"></div></div>
      <span class="badge">${free ? 'Free' : 'Premium'}</span>
      <h2>${free ? 'Бесплатный тариф.' : 'Подписка активна.'}</h2>
      <p>${free
        ? `Осталось ${String(lic.trafficLeft).replace('.', ',')} ГБ из ${lic.trafficMax} ГБ на этот месяц.`
        : `${lic.renews ? 'Подписка продлится' : 'Подписка действует до'} ${esc(lic.date)}. Лимит — ${lic.devices} ${plural(lic.devices, ['устройство', 'устройства', 'устройств'])}.`}</p>
      <div class="plan-meta">
        <div><span>Тариф</span><b>${free ? 'Free' : 'Premium'}</b></div>
        <div><span>Устройств</span><b>${lic.devices}</b></div>
        <div><span>${free ? 'Остаток' : lic.renews ? 'Продление' : 'Окончание'}</span><b>${free ? String(lic.trafficLeft).replace('.', ',') + ' ГБ' : esc(lic.date)}</b></div>
      </div>
    </section>
    <div class="cards">
      <section class="card">
        <div class="card-head"><h2>Профиль</h2></div>
        <div class="rows">
          <div class="row"><span class="label">Почта</span><span class="value">${esc(S.email)}</span></div>
          <div class="row"><span class="label">Лимит устройств</span><span class="value">${lic.devices}</span></div>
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
        <button class="demo-chip" type="button" data-action="demo-license" data-v="premium" aria-pressed="${S.license.kind === 'premium'}">Premium</button>
        <button class="demo-chip" type="button" data-action="demo-license" data-v="free" aria-pressed="${S.license.kind === 'free'}">Free</button>
      </div>
    </div>
    <div class="demo-group"><span>Прочее</span>
      <div class="demo-chips">
        <button class="demo-chip" type="button" data-action="demo-virtual" aria-pressed="${S.virtual}">Virtual</button>
        <button class="demo-chip" type="button" data-action="demo-update" aria-pressed="${S.updateAvailable}">Обновление</button>
        <button class="demo-chip" type="button" data-action="demo-dns" aria-pressed="${S.dnsWarning}">DNS-предупреждение</button>
        <button class="demo-chip" type="button" data-action="demo-onboard" aria-pressed="${!S.onboarded}">Первый запуск</button>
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
  }[name] || '';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${p}</svg>`;
}

/* ---------------- sheet / toast ---------------- */

function openSheet({ title, body = '', confirm = 'Готово', cancel = 'Отмена', danger = false, onConfirm = null, hideCancel = false }) {
  S.pending = onConfirm;
  $('#sheet-root').innerHTML = `<div class="sheet-backdrop" data-action="sheet-backdrop">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <h3 id="sheet-title">${esc(title)}</h3>
      ${body}
      <div class="sheet-actions" style="${hideCancel ? 'grid-template-columns:1fr' : ''}">
        ${hideCancel ? '' : `<button class="btn btn-soft btn-block" type="button" data-action="close-sheet">${esc(cancel)}</button>`}
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-block" type="button" data-action="confirm">${esc(confirm)}</button>
      </div>
    </div>
  </div>`;
  const btn = $('#sheet-root [data-action="confirm"]');
  if (btn) btn.focus();
}
function closeSheet() { S.pending = null; $('#sheet-root').innerHTML = ''; }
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

function login() {
  openSheet({
    title: 'Вход в аккаунт',
    body: `<p>Откройте ссылку на телефоне или компьютере и подтвердите вход. Страница обновится сама.</p>
      <div class="field"><label for="login-link">Ссылка для входа</label><input id="login-link" type="text" readonly value="https://auth.adguardaccount.com/device/8f3c-2a71"></div>
      <button class="btn-quiet" type="button" data-action="copy" data-copy="https://auth.adguardaccount.com/device/8f3c-2a71">Скопировать ссылку</button>
      <p class="note"><span class="spinner"></span> Ожидаем подтверждения…</p>`,
    confirm: 'Я подтвердил',
    onConfirm: () => {
      S.email = 'demo@example.com';
      closeSheet();
      render();
      toast('Вход выполнен');
    },
  });
}

function logout() {
  openSheet({
    title: 'Выйти из аккаунта?',
    body: '<p>Туннель будет отключён. Настройки и исключения сохранятся.</p>',
    confirm: 'Выйти',
    danger: true,
    onConfirm: () => {
      closeSheet();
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
    body: `<p>Три настройки, которые CLI спрашивает при первом запуске. Их можно изменить позже.</p>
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
  const wasUp = isUp();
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
      if (up) {
        S.state = 'connecting'; render();
        setTimeout(() => { S.state = 'connected'; render(); }, 1100);
      } else render();
      toast('Локация изменена');
    },
  });
}

function setMode(v) {
  if (v === S.mode) return;
  const up = isUp();
  openSheet({
    title: v === 'tun' ? 'Перейти в TUN?' : 'Перейти в SOCKS?',
    body: `<p>${v === 'tun' ? 'Весь трафик устройства пойдёт через туннель.' : 'VPN станет локальным прокси, приложения подключаются сами.'}</p>${up ? '<p style="color:var(--faint)">Соединение будет перезапущено.</p>' : ''}`,
    confirm: 'Сменить',
    onConfirm: () => {
      closeSheet();
      S.mode = v;
      if (up) {
        S.state = 'connecting'; render();
        setTimeout(() => { S.state = 'connected'; render(); }, 1100);
      } else render();
      toast('Режим изменён');
    },
  });
}

const SETTING_LABEL = { protocol: 'Протокол', routing: 'Маршрутизация', channel: 'Канал обновлений', ipFamily: 'IP-адреса' };
const SETTING_MAP = { protocol: PROTO, routing: ROUTING, channel: CHANNEL, ipFamily: IPFAMILY };
function changeSetting(key, value) {
  if (S[key] === value) return;
  const restart = (key === 'protocol' || key === 'routing') && isUp();
  const nextConnect = key === 'ipFamily';
  openSheet({
    title: `${SETTING_LABEL[key]}: ${SETTING_MAP[key][value]}?`,
    body: nextConnect ? '<p>Применится при следующем подключении.</p>' : restart ? '<p>Соединение будет перезапущено.</p>' : '<p>Применится сразу.</p>',
    confirm: 'Применить',
    onConfirm: () => {
      closeSheet();
      S[key] = value;
      if (restart) {
        S.state = 'connecting'; render();
        setTimeout(() => { S.state = 'connected'; render(); }, 1100);
      } else render();
      toast('Применено');
    },
  });
}

const TOGGLE_LABEL = {
  postQuantum: 'Post-quantum', systemDns: 'Системный DNS', tunUseExisting: 'Готовый TUN',
  debug: 'Подробный лог', notifications: 'Уведомления', hints: 'Подсказки',
  crash: 'Отчёты о падениях', telemetry: 'Анонимная статистика',
  tcpEarlyAck: 'TCP early ACK', preresolve: 'Pre-resolve исключений',
};
function toggleSetting(key) {
  const v = !S[key];
  const restart = key === 'postQuantum' && isUp();
  openSheet({
    title: `${v ? 'Включить' : 'Выключить'}: ${TOGGLE_LABEL[key]}?`,
    body: `<p>${restart ? 'Соединение будет перезапущено.' : key === 'debug' ? 'Понадобится перезапуск сервиса.' : 'Применится сразу.'}</p>`,
    confirm: v ? 'Включить' : 'Выключить',
    onConfirm: () => {
      closeSheet();
      S[key] = v;
      if (restart) {
        S.state = 'connecting'; render();
        setTimeout(() => { S.state = 'connected'; render(); }, 1100);
      } else render();
      toast('Применено');
    },
  });
}

const TEXT_LABEL = { dns: 'DNS-сервер', tunName: 'Имя TUN', boundIf: 'Исходящий интерфейс', maxQueries: 'Max queries', scannablePorts: 'Scannable ports' };
function editText(key) {
  const numeric = key === 'maxQueries';
  openSheet({
    title: TEXT_LABEL[key],
    body: `<div class="field"><label>Значение</label><input id="edit-value" type="text" ${numeric ? 'inputmode="numeric"' : ''} value="${esc(S[key])}" placeholder="${key === 'dns' ? 'по умолчанию' : 'не задано'}"></div><p class="note">Пустое значение возвращает значение по умолчанию.</p>`,
    confirm: 'Сохранить',
    onConfirm: () => {
      let v = ($('#edit-value')?.value || '').trim();
      if (numeric) {
        const n = parseInt(v, 10);
        if (!(n > 0 && n < 10000)) { toast('Введите число'); return; }
        v = n;
      }
      closeSheet(); S[key] = v; render(); toast('Сохранено');
    },
  });
}

function editSocks() {
  openSheet({
    title: 'SOCKS-адрес',
    body: `<p>К этому адресу подключаются приложения.</p>
      <div class="field"><label>Хост</label><input id="socks-host" type="text" value="${esc(S.socks.host)}"></div>
      <div class="field"><label>Порт</label><input id="socks-port" type="text" inputmode="numeric" value="${S.socks.port}"></div>`,
    confirm: 'Сохранить',
    onConfirm: () => {
      const h = ($('#socks-host')?.value || '').trim();
      const p = parseInt($('#socks-port')?.value || '', 10);
      if (!h || !(p > 0 && p < 65536)) { toast('Проверьте хост и порт'); return; }
      closeSheet(); S.socks.host = h; S.socks.port = p; render(); toast('Сохранено');
    },
  });
}

function editUser() {
  openSheet({
    title: 'Логин SOCKS',
    body: `<div class="field"><label>Имя пользователя</label><input id="socks-user" type="text" value="${esc(S.socks.user)}"></div><p class="note">Пустое значение убирает авторизацию.</p>`,
    confirm: 'Сохранить',
    onConfirm: () => { closeSheet(); S.socks.user = ($('#socks-user')?.value || '').trim(); render(); toast('Сохранено'); },
  });
}

function updateApp() {
  openSheet({
    title: `Обновить до ${SNAP.updateVersion}?`,
    body: '<p>Обновление прервёт соединение на несколько секунд. Настройки и исключения сохранятся.</p>',
    confirm: 'Обновить',
    danger: true,
    onConfirm: () => {
      closeSheet();
      S.updateAvailable = false;
      SNAP.version = SNAP.updateVersion;
      if (S.state === 'connected') {
        S.state = 'connecting'; render();
        setTimeout(() => { S.state = 'connected'; render(); toast('Обновлено до ' + SNAP.updateVersion); }, 1400);
      } else {
        S.state = 'disconnected'; render();
        toast('Обновлено до ' + SNAP.version);
      }
    },
  });
}

function checkUpdate() {
  if (SNAP.version === SNAP.updateVersion) {
    S.updateAvailable = false;
    render();
    toast('Установлена последняя версия');
    return;
  }
  S.updateAvailable = true;
  render();
  toast(`Доступна версия ${SNAP.updateVersion}`);
}

function exportLogs() { toast('Архив создан на устройстве'); }

function createRoute() {
  openSheet({
    title: 'Создать скрипт маршрутов?',
    body: '<p>CLI создаст файл скрипта на устройстве. Существующий скрипт будет перезаписан.</p>',
    confirm: 'Создать',
    onConfirm: () => { closeSheet(); toast('Скрипт создан на устройстве'); },
  });
}

/* ---------------- events ---------------- */

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-action]');
  if (!t) return;
  const a = t.dataset.action;

  if (a === 'nav') { S.view = t.dataset.view; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (a === 'connect') return connect();
  if (a === 'disconnect' || a === 'cancel') return disconnect();
  if (a === 'login') return login();
  if (a === 'logout') return logout();
  if (a === 'update') return updateApp();
  if (a === 'check-update') return checkUpdate();
  if (a === 'export-logs') return exportLogs();
  if (a === 'create-route') return createRoute();
  if (a === 'loc') return selectLocation(t.dataset.id);
  if (a === 'mode') return setMode(t.dataset.v);
  if (a === 'setting') return changeSetting(t.dataset.key, t.dataset.value);
  if (a === 'toggle') return toggleSetting(t.dataset.key);
  if (a === 'edit-text') return editText(t.dataset.key);
  if (a === 'edit-socks') return editSocks();
  if (a === 'edit-user') return editUser();
  if (a === 'theme') { S.theme = S.theme === 'auto' ? 'light' : S.theme === 'light' ? 'dark' : 'auto'; render(); return; }
  if (a === 'ex-mode') {
    const m = t.dataset.mode;
    if (m === S.exclusionsMode) return;
    openSheet({
      title: m === 'selective' ? 'Выборочный режим?' : 'Общий режим?',
      body: `<p>${m === 'selective' ? 'Через VPN пойдёт только список исключений.' : 'Через VPN пойдёт весь трафик, кроме списка.'}</p><p style="color:var(--faint)">У каждого режима свой список.</p>`,
      confirm: 'Переключить',
      onConfirm: () => { closeSheet(); S.exclusionsMode = m; render(); toast('Режим изменён'); },
    });
    return;
  }
  if (a === 'ex-add') {
    const input = $('#ex-input');
    const v = (input?.value || '').trim();
    if (!v) return;
    S.ex[S.exclusionsMode].push(v); render(); toast('Добавлено'); return;
  }
  if (a === 'ex-remove') {
    S.ex[S.exclusionsMode].splice(Number(t.dataset.i), 1); render(); toast('Удалено'); return;
  }
  if (a === 'ex-clear') {
    openSheet({
      title: 'Очистить список?',
      body: '<p>Все правила этого режима будут удалены.</p>',
      confirm: 'Очистить',
      danger: true,
      onConfirm: () => { closeSheet(); S.ex[S.exclusionsMode] = []; render(); toast('Список очищен'); },
    });
    return;
  }
  if (a === 'copy') return copyText(t.dataset.copy || '');
  if (a === 'ob-routing') {
    S.obRouting = t.dataset.v;
    document.querySelectorAll('[data-action="ob-routing"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === S.obRouting)));
    return;
  }
  if (a === 'ob-dns') { S.obDns = !S.obDns; t.setAttribute('aria-checked', String(S.obDns)); return; }
  if (a === 'ob-telemetry') { S.obTelemetry = !S.obTelemetry; t.setAttribute('aria-checked', String(S.obTelemetry)); return; }

  if (a === 'demo-state') { S.state = t.dataset.v; render(); return; }
  if (a === 'demo-account') { S.email = t.dataset.v === 'in' ? 'demo@example.com' : null; if (!S.email) S.state = 'disconnected'; render(); return; }
  if (a === 'demo-license') { S.license.kind = t.dataset.v; render(); return; }
  if (a === 'demo-virtual') {
    S.virtual = !S.virtual;
    S.locationId = S.virtual ? 'ae-dxb' : 'de-fra';
    render();
    return;
  }
  if (a === 'demo-update') { S.updateAvailable = !S.updateAvailable; render(); return; }
  if (a === 'demo-dns') { S.dnsWarning = !S.dnsWarning; render(); return; }
  if (a === 'demo-onboard') { S.onboarded = !S.onboarded; render(); return; }
  if (a === 'demo-theme') { S.theme = t.dataset.v; render(); return; }

  if (a === 'sheet-backdrop') { if (e.target === t) closeSheet(); return; }
  if (a === 'close-sheet') return closeSheet();
  if (a === 'confirm') { const fn = S.pending; S.pending = null; if (fn) fn(); return; }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'loc-search') {
    S.search = e.target.value;
    const q = S.search.trim().toLowerCase();
    const list = SNAP.locations.filter((l) => l.id === 'fastest' || !q || `${l.city} ${l.country} ${l.iso} ${l.en || ''}`.toLowerCase().includes(q));
    const box = $('#loc-list');
    if (box) box.innerHTML = list.length ? list.map(locRow).join('') : `<div class="empty"><b>Ничего не найдено</b><p>Проверьте страну или город.</p></div>`;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheet();
  if (e.key === 'Enter' && e.target.id === 'ex-input') {
    const v = e.target.value.trim();
    if (v) { S.ex[S.exclusionsMode].push(v); render(); toast('Добавлено'); }
  }
});

S.obRouting = 'auto';
S.obDns = true;
S.obTelemetry = false;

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
  if (q.get('virtual') === '1') { S.virtual = true; S.locationId = 'ae-dxb'; }
  if (q.get('update') === '0') S.updateAvailable = false;
  if (q.get('dns') === '1') S.dnsWarning = true;
  if (q.get('onboard') === '1') S.onboarded = true;
  if (q.get('mode') === 'socks') S.mode = 'socks';
})();

render();
