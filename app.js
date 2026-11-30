/* AdGuard VPN — локальный интерфейс. Прототип.
   Всё состояние — мок. Записей в реальный CLI нет. */

const GB = 1024 ** 3;
const MB = 1024 ** 2;
const START = Date.now();
const CONTROL_MS = 30 * 60 * 1000;

const SNAP = {
  host: 'home-router',
  address: '192.168.1.1',
  version: '1.10.0',
  iface: 'tun0',
  socks: { host: '127.0.0.1', port: 1080 },
  connectedAt: START - (3 * 3600 + 12 * 60) * 1000,
  traffic: { down: 1.24 * GB, up: 218 * MB },
  latency: 42,
  latencyAt: START - 60 * 1000,
  locationId: 'nl-ams',
  account: {
    email: 'demo@example.com',
    plan: 'AdGuard VPN · годовая',
    quotaUsed: 12.4,
    quotaTotal: 50,
    resetAt: '14 декабря',
    expiredAt: '12 ноября',
    device: 'Роутер · Entware',
  },
  api: { version: 'v1', socket: '/run/adguardvpn-cli.sock', token: 'a1b2-c3d4-e5f6-7890' },
  locations: [
    { id: 'fastest', iso: 'A', city: 'Самая быстрая', country: 'выбирается по задержке', ping: 42, load: 'авто' },
    { id: 'nl-ams', iso: 'NL', city: 'Амстердам', country: 'Нидерланды', ping: 42, load: 'низкая' },
    { id: 'de-fra', iso: 'DE', city: 'Франкфурт', country: 'Германия', ping: 48, load: 'низкая' },
    { id: 'fi-hel', iso: 'FI', city: 'Хельсинки', country: 'Финляндия', ping: 55, load: 'средняя' },
    { id: 'pl-waw', iso: 'PL', city: 'Варшава', country: 'Польша', ping: 61, load: 'низкая' },
    { id: 'tr-ist', iso: 'TR', city: 'Стамбул', country: 'Турция', ping: 74, load: 'высокая' },
    { id: 'kz-ala', iso: 'KZ', city: 'Алматы', country: 'Казахстан', ping: 89, load: 'низкая' },
    { id: 'ae-dxb', iso: 'AE', city: 'Дубай', country: 'ОАЭ', ping: 96, load: 'средняя' },
    { id: 'us-nyc', iso: 'US', city: 'Нью-Йорк', country: 'США', ping: 128, load: 'средняя' },
    { id: 'jp-tyo', iso: 'JP', city: 'Токио', country: 'Япония', ping: 164, load: 'низкая' },
    { id: 'sg-sin', iso: 'SG', city: 'Сингапур', country: 'Сингапур', ping: 178, load: 'низкая' },
  ],
  exclusions: [
    { id: 'e1', value: '*.bank.example', enabled: true },
    { id: 'e2', value: 'gosuslugi.ru', enabled: true },
    { id: 'e3', value: '*.local', enabled: true },
    { id: 'e4', value: '192.168.0.0/16', enabled: false },
    { id: 'e5', value: '*.youtube.com', enabled: false },
  ],
  settings: {
    protocol: 'http2', dns: 'automatic', routing: 'auto',
    debugLogging: false, notifications: true, channel: 'release',
    socksHost: '127.0.0.1', socksPort: '1080',
  },
  journal: [
    { at: START - 40 * 1000, kind: 'state', text: 'Соединение установлено', detail: 'Амстердам · HTTP/2 · 42 мс' },
    { at: START - 8 * 60 * 1000, kind: 'change', text: 'Локация изменена из CLI', detail: 'Франкфурт → Амстердам' },
    { at: START - 3 * 3600 * 1000, kind: 'state', text: 'Подключение запущено при загрузке', detail: 'wan.d · adguardvpn-cli connect' },
    { at: START - 3 * 3600 * 1000 - 4000, kind: 'warn', text: 'Сессия автозапуска не найдена', detail: 'Повторный вызов создал новую сессию' },
    { at: START - 26 * 3600 * 1000, kind: 'change', text: 'Протокол изменён', detail: 'QUIC → HTTP/2' },
    { at: START - 30 * 3600 * 1000, kind: 'account', text: 'Вход выполнен', detail: 'demo@example.com' },
    { at: START - 2 * 24 * 3600 * 1000, kind: 'state', text: 'Роутер перезагружен', detail: 'Туннель поднят через 12 секунд' },
  ],
};

const S = {
  theme: 'auto',
  view: 'status',
  phase: 'connected',
  service: 'ok',
  signedIn: true,
  accountExpired: false,
  profileError: false,
  trafficStall: false,
  offline: false,
  streamLost: false,
  autostart: 'boot',
  controlUntil: 0,           // 0 = режим наблюдения
  lan: false,
  mode: 'tun',
  locationId: 'nl-ams',
  exclusionMode: 'selective',
  exclusions: SNAP.exclusions.map((x) => ({ ...x })),
  settings: { ...SNAP.settings },
  journalFilter: 'all',
  search: '',
  remoteChange: null,
  firstRun: false,
  sessionExpiresAt: START + 30 * 60000,
  sessionExpired: false,
  conflictArmed: false,
  scenario: null,
  rev: 1,
  wizardStep: 0,
  wizardToken: '',
  wizardLoc: 'nl-ams',
  wizardAccount: 'pending',
  pending: null,
  lastSync: START,
  live: {
    down: SNAP.traffic.down,
    up: SNAP.traffic.up,
    rateDown: 26,
    rateUp: 3.2,
    hist: Array.from({ length: 36 }, (_, i) => Math.max(2, 18 + Math.round(12 * Math.sin(i / 3.1) + 8 * Math.sin(i / 1.7)))),
  },
};

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function fmtBytes(n) {
  if (!n) return '0';
  if (n >= GB) return (n / GB).toFixed(2).replace('.', ',') + ' ГБ';
  if (n >= MB) return Math.round(n / MB) + ' МБ';
  return Math.round(n / 1024) + ' КБ';
}
function fmtDur(ms) {
  const m = Math.max(0, Math.floor(ms / 60000));
  const h = Math.floor(m / 60);
  return h > 0 ? `${h} ч ${m % 60} м` : `${m} м`;
}
function fmtClock(ts) {
  return new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}
function ago(ts) {
  const m = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (m < 1) return 'только что';
  if (m < 60) return `${m} мин назад`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ч назад`;
  return `${Math.round(h / 24)} дн назад`;
}
function agoSec(ts) {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 5) return 'только что';
  if (s < 60) return `${s} с назад`;
  return ago(ts);
}
function plural(n, forms) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}
function fastestLoc() {
  return SNAP.locations.filter((l) => l.id !== 'fastest').slice().sort((a, b) => a.ping - b.ping)[0];
}
function loc(id = S.locationId) {
  if (id === 'fastest') return fastestLoc();
  return SNAP.locations.find((l) => l.id === id) || fastestLoc();
}
const PROTO = { auto: 'Авто', http2: 'HTTP/2', quic: 'QUIC' };
const DNS = { automatic: 'Авто', '1.1.1.1': 'Cloudflare', '94.140.14.14': 'AdGuard DNS' };
const ROUTING = { auto: 'Авто', script: 'Скрипт', none: 'Без маршрутов' };
const CHANNEL = { release: 'Релиз', beta: 'Бета', nightly: 'Nightly' };

function isTransition() { return S.phase === 'connecting' || S.phase === 'reconnecting'; }
function tunnelUp() { return S.phase === 'connected'; }
function serviceOk() { return S.service === 'ok'; }
function liveData() { return serviceOk() && !S.streamLost; }
function controlOn() { return Date.now() < S.controlUntil; }
function canWrite() { return controlOn() && !S.profileError; }

/* ---------------- health ---------------- */

function checks() {
  const out = [];
  const l = loc();

  if (!serviceOk()) {
    out.push({ id: 'service', label: 'Сервис CLI', status: 'fail', reason: 'Не отвечает на локальном сокете', action: { label: 'Проверить', cmd: 'retry' } });
  } else {
    out.push({ id: 'service', label: 'Сервис CLI', status: 'ok', reason: `Отвечает · версия ${SNAP.version}` });
  }

  if (S.profileError) {
    out.push({ id: 'profile', label: 'Профиль и настройки', status: 'fail', reason: 'Не читается на этой платформе. Изменения заблокированы, чтобы не повредить данные', action: { label: 'Журнал', cmd: 'journal' } });
  } else {
    out.push({ id: 'profile', label: 'Профиль и настройки', status: 'ok', reason: 'Читаются, запись разрешена' });
  }

  if (!serviceOk()) {
    out.push({ id: 'tunnel', label: 'Туннель', status: 'unknown', reason: 'Нет связи с сервисом' });
  } else if (tunnelUp()) {
    out.push({ id: 'tunnel', label: 'Туннель', status: 'ok', reason: `Поднят ${fmtDur(Date.now() - SNAP.connectedAt)} назад` });
  } else if (isTransition()) {
    out.push({ id: 'tunnel', label: 'Туннель', status: 'warn', reason: S.phase === 'connecting' ? 'Устанавливается соединение' : 'Восстанавливаем соединение' });
  } else {
    out.push({ id: 'tunnel', label: 'Туннель', status: 'warn', reason: 'Выключен, трафик идёт напрямую', action: { label: 'Подключить', cmd: 'connect' } });
  }

  if (tunnelUp() && serviceOk()) {
    if (S.trafficStall) {
      out.push({ id: 'traffic', label: 'Трафик', status: 'fail', reason: 'Туннель поднят, но данные не проходят', action: { label: 'Переподключить', cmd: 'reconnect' } });
    } else if (S.streamLost) {
      out.push({ id: 'traffic', label: 'Трафик', status: 'warn', reason: `Данные не обновляются с ${fmtClock(S.lastSync)}`, action: { label: 'Восстановить', cmd: 'resync' } });
    } else {
      out.push({ id: 'traffic', label: 'Трафик', status: 'ok', reason: `Проходит · ${Math.round(S.live.rateDown)} Мбит/с` });
    }
  }

  if (S.autostart === 'hidden') {
    out.push({ id: 'autostart', label: 'Запуск после перезагрузки', status: 'warn', reason: 'Туннель поднят при загрузке, но CLI не находит эту сессию', action: { label: 'Исправить', cmd: 'reconnect' } });
  } else if (S.autostart === 'off') {
    out.push({ id: 'autostart', label: 'Запуск после перезагрузки', status: 'warn', reason: 'После перезагрузки роутера VPN не поднимется', action: { label: 'Включить', cmd: 'autostart-on' } });
  } else {
    out.push({ id: 'autostart', label: 'Запуск после перезагрузки', status: 'ok', reason: 'Включён · поднимается через wan.d' });
  }

  if (!S.signedIn) {
    out.push({ id: 'account', label: 'Аккаунт и лимит', status: 'warn', reason: 'Не подключён. Лицензия и локации недоступны', action: { label: 'Войти', cmd: 'account' } });
  } else if (S.accountExpired) {
    out.push({ id: 'account', label: 'Аккаунт и лимит', status: 'fail', reason: `Подписка закончилась ${SNAP.account.expiredAt}`, action: { label: 'Продлить', cmd: 'account' } });
  } else if (S.offline) {
    out.push({ id: 'account', label: 'Аккаунт и лимит', status: 'warn', reason: `Из кэша · данные на ${fmtClock(S.lastSync)}` });
  } else if (SNAP.account.quotaUsed / SNAP.account.quotaTotal > 0.9) {
    out.push({ id: 'account', label: 'Аккаунт и лимит', status: 'warn', reason: 'Осталось меньше 10% лимита', action: { label: 'Аккаунт', cmd: 'account' } });
  } else {
    out.push({ id: 'account', label: 'Аккаунт и лимит', status: 'ok', reason: `${String(SNAP.account.quotaUsed).replace('.', ',')} из ${SNAP.account.quotaTotal} ГБ · сброс ${SNAP.account.resetAt}` });
  }

  if (!serviceOk() || S.streamLost) {
    out.push({ id: 'location', label: 'Локация', status: 'unknown', reason: `Последний замер ${ago(SNAP.latencyAt)} · ${l.ping} мс` });
  } else if (tunnelUp()) {
    out.push({ id: 'location', label: 'Локация', status: 'ok', reason: `${l.city}, ${l.country} · ${l.ping} мс` });
  } else {
    out.push({ id: 'location', label: 'Локация', status: 'unknown', reason: `Выбрана ${l.city}, соединения нет` });
  }

  return out;
}

function verdict() {
  const list = checks();
  const fails = list.filter((c) => c.status === 'fail');
  const warns = list.filter((c) => c.status === 'warn');
  if (fails.length) return { level: 'fail', title: `${fails.length} ${plural(fails.length, ['проблема', 'проблемы', 'проблем'])}`, sub: fails[0].reason };
  if (warns.length) return { level: 'warn', title: `${warns.length} ${plural(warns.length, ['замечание', 'замечания', 'замечаний'])}`, sub: warns[0].reason };
  return { level: 'ok', title: 'Всё в порядке', sub: `${list.length} проверок пройдено` };
}

/* ---------------- render ---------------- */

const NAV = [
  ['status', 'Статус', 'power'],
  ['diag', 'Проверка', 'pulse'],
  ['locations', 'Локации', 'globe'],
  ['rules', 'Правила', 'list'],
  ['more', 'Ещё', 'more'],
];
const GROUP = { journal: 'more', settings: 'more', account: 'more', device: 'more', api: 'more' };

function render() {
  document.documentElement.dataset.theme = S.theme;
  $('#host-label').textContent = `${SNAP.host} · ${SNAP.address}`;
  const gated = S.firstRun || S.sessionExpired;
  $('#banners').innerHTML = gated ? '' : renderBanners();
  $('#nav').innerHTML = gated ? '' : NAV.map(([id, label, ico]) => {
    const active = (GROUP[S.view] || S.view) === id;
    const alarm = id === 'diag' && verdict().level === 'fail';
    return `<button class="nav-item" data-action="nav" data-view="${id}" aria-current="${active}">
      ${icon(ico, 20)}<span>${label}</span>${alarm ? '<i class="dot"></i>' : ''}
    </button>`;
  }).join('');
  document.querySelector('.app').classList.toggle('wide', !gated && S.view === 'status');
  $('#view').innerHTML = S.firstRun ? pageWizard() : S.sessionExpired ? pageSessionGate() : renderView();
  $('#demo-body').innerHTML = renderDemo();
}

function renderBanners() {
  const out = [];
  if (S.offline) {
    out.push(`<div class="banner warn">
      <span class="banner-icon">${icon('offline', 16)}</span>
      <div><strong>Нет интернета.</strong> Локации и остаток лимита — из кэша на ${fmtClock(S.lastSync)}. Туннель работает.</div>
    </div>`);
  }
  if (S.streamLost && !S.firstRun) {
    out.push(`<div class="banner warn">
      <span class="banner-icon">${icon('alert', 16)}</span>
      <div><strong>Поток обновлений потерян.</strong> Сервис отвечает, но данные не обновляются с ${fmtClock(S.lastSync)}.</div>
      <button class="banner-action" data-action="resync">Восстановить</button>
    </div>`);
  }
  if (S.remoteChange) {
    out.push(`<div class="banner info">
      <span class="banner-icon" style="color:var(--muted)">${icon('pulse', 16)}</span>
      <div><strong>Состояние изменил другой клиент.</strong> ${esc(S.remoteChange.text)} · ${ago(S.remoteChange.at)}</div>
      <button class="banner-action" data-action="dismiss-remote">Понятно</button>
    </div>`);
  }
  if (S.lan) {
    out.push(`<div class="banner warn">
      <span class="banner-icon">${icon('wifi', 16)}</span>
      <div><strong>Доступ из локальной сети включён.</strong> Страницу может открыть любое устройство в этой сети. Изменения — только в режиме управления.</div>
      <button class="banner-action" data-action="lan-off">Выключить</button>
    </div>`);
  }
  if (S.scenario === 'powerloss') {
    out.push(`<div class="banner warn">
      <span class="banner-icon">${icon('alert', 16)}</span>
      <div><strong>После потери питания туннель не поднялся.</strong> Автозапуск выключен, роутер загрузился без VPN.</div>
      <button class="banner-action" data-action="fix-autostart">Включить</button>
    </div>`);
  }
  if (!controlOn() && !S.firstRun) {
    out.push(`<div class="banner info">
      <span class="banner-icon" style="color:var(--muted)">${icon('eye', 16)}</span>
      <div><strong>Режим наблюдения.</strong> Состояние обновляется, изменения выключены.</div>
      <button class="banner-action" data-action="control-on">Управлять</button>
    </div>`);
  }
  return out.join('');
}

function renderView() {
  switch (S.view) {
    case 'diag': return pageDiag();
    case 'locations': return pageLocations();
    case 'rules': return pageRules();
    case 'journal': return pageJournal();
    case 'settings': return pageSettings();
    case 'account': return pageAccount();
    case 'device': return pageDevice();
    case 'api': return pageApi();
    case 'more': return pageMore();
    default: return pageStatus();
  }
}

/* ---------------- status ---------------- */

function pageStatus() {
  const side = renderHero() + renderTraffic() + renderAccess();
  const main = renderHealthCard() + renderSessionCard() + renderEventsCard();
  return `<div class="layout"><div class="side">${side}</div><div>${main}</div></div>`;
}

function renderAccess() {
  return `<section class="card desk-only">
    <div class="card-head"><h2>Доступ</h2><button class="btn-quiet" data-action="nav" data-view="device">Настроить</button></div>
    <div class="rows">
      <div class="row"><span class="label">Хост</span><span class="value mono">${esc(SNAP.host)}</span></div>
      <div class="row"><span class="label">Сеть</span><span class="value ${S.lan ? 'bad' : ''}">${S.lan ? 'локальная сеть' : 'только этот хост'}</span></div>
      <div class="row"><span class="label">Управление</span><span class="value ${canWrite() ? 'good' : ''}">${S.profileError ? 'заблокировано' : canWrite() ? `до ${fmtClock(S.controlUntil)}` : 'наблюдение'}</span></div>
      <div class="row"><span class="label">Сессия</span><span class="value">до ${fmtClock(START + 30 * 60000)}</span></div>
    </div>
  </section>`;
}

function heroState() {
  if (!serviceOk() && tunnelUp()) return { kind: 'stale', cls: 'transition', label: 'Нет связи с сервисом' };
  if (!serviceOk()) return { kind: 'unavailable', cls: 'disconnected', label: 'Сервис недоступен' };
  if (S.streamLost && tunnelUp()) return { kind: 'nostream', cls: 'transition', label: 'Данные устарели' };
  if (S.phase === 'connecting') return { kind: 'connecting', cls: 'transition', label: 'Подключение' };
  if (S.phase === 'reconnecting') return { kind: 'reconnecting', cls: 'transition', label: 'Переподключение' };
  if (tunnelUp() && S.trafficStall) return { kind: 'stalled', cls: 'transition', label: 'Подключено, трафика нет' };
  if (tunnelUp()) return { kind: 'connected', cls: 'connected', label: 'Подключено' };
  return { kind: 'disconnected', cls: 'disconnected', label: 'Не подключено' };
}

function renderHero() {
  const st = heroState();
  const l = loc();
  const locked = !controlOn();
  let title = l.city;
  let sub = `${l.country} · ${l.ping} мс`;
  let meta = '';
  let action = '';
  let note = '';

  if (['connected', 'stale', 'stalled', 'nostream'].includes(st.kind)) {
    meta = [
      S.mode === 'tun' ? `<span><b>TUN</b> ${esc(SNAP.iface)}</span>` : `<span><b>SOCKS</b> ${esc(S.settings.socksHost)}:${esc(S.settings.socksPort)}</span>`,
      `<span>${fmtDur(Date.now() - SNAP.connectedAt)}</span>`,
      `<span id="sync-age">обновлено ${agoSec(S.lastSync)}</span>`,
    ].join('');
  }
  if (st.kind === 'stale') {
    sub = `Последние данные · ${ago(S.lastSync)}`;
    note = 'Сервис не отвечает. Показано последнее известное состояние, действия недоступны.';
    action = `<button class="btn btn-ghost btn-block" data-action="retry">Проверить снова</button>`;
  }
  if (st.kind === 'nostream') {
    sub = `Сервис отвечает, данные не обновляются с ${fmtClock(S.lastSync)}`;
    note = 'Туннель работает. Переподключение не нужно — восстановите поток.';
    action = `<button class="btn btn-ghost btn-block" data-action="resync">Восстановить поток</button>`;
  }
  if (st.kind === 'stalled') {
    sub = 'Туннель поднят, но данные не проходят';
    note = `Последние данные ${ago(S.lastSync)}. Переподключение безопасно.`;
    action = `<button class="btn btn-primary btn-block" data-action="check" data-cmd="reconnect" ${locked ? '' : ''}>Переподключить</button>`;
  }
  if (st.kind === 'unavailable') {
    if (S.scenario === 'reboot') {
      title = 'Устройство перезагружается';
      sub = 'Страница вернётся, когда роутер загрузится';
      note = 'Туннель поднимется сам, если включён автозапуск.';
      action = `<button class="btn btn-ghost btn-block" data-action="retry">Проверить</button>`;
    } else {
      title = 'Сервис не отвечает';
      sub = 'Локальный процесс CLI не запущен или не отвечает';
      note = 'Запустите <span style="font-family:var(--mono)">adguardvpn-cli web</span> на этом устройстве.';
      action = `<button class="btn btn-ghost btn-block" data-action="retry">Проверить снова</button>`;
    }
  }
  if (st.kind === 'disconnected') {
    if (!S.signedIn) {
      sub = 'Сначала подключите аккаунт AdGuard';
      action = `<button class="btn btn-primary btn-block" data-action="nav" data-view="account">Начать настройку</button>`;
      meta = `<span>локация ${esc(l.city)} уже выбрана</span>`;
    } else {
      sub = `Последняя локация · ${l.city}`;
      action = `<button class="btn btn-primary btn-block" data-action="connect">Подключиться</button>`;
      meta = `<span><b>${PROTO[S.settings.protocol]}</b></span><span>DNS ${DNS[S.settings.dns]}</span><span>${S.autostart === 'off' ? 'автозапуск выключен' : 'автозапуск включён'}</span>`;
    }
  }
  if (st.kind === 'connecting') {
    sub = 'Устанавливаем соединение…';
    action = `<button class="btn btn-ghost btn-block" data-action="cancel">Отменить</button>`;
    meta = `<span><b>${PROTO[S.settings.protocol]}</b></span><span>${esc(l.country)}</span>`;
  }
  if (st.kind === 'reconnecting') {
    sub = S.scenario === 'netchange' ? 'Сменился внешний адрес, переподключаемся…' : 'Связь прервалась, переподключаемся…';
    action = `<button class="btn btn-ghost btn-block" data-action="cancel">Остановить</button>`;
  }
  if (st.kind === 'connected') {
    action = `<button class="btn btn-danger btn-block" data-action="disconnect">Отключить</button>`;
  }
  if (S.profileError && st.kind !== 'unavailable') {
    note = 'Профиль не читается — изменения заблокированы, чтобы не повредить настройки.';
  }

  return `<section class="hero ${st.cls}" aria-live="polite">
    <div class="hero-top"><span class="state-dot ${st.cls}"></span><span class="state-label">${st.label}</span></div>
    <div class="hero-place"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>
    ${meta ? `<div class="hero-meta">${meta}</div>` : ''}
    <div class="hero-action">${action}</div>
    ${note ? `<div class="hero-note alert">${note}</div>` : ''}
  </section>`;
}

function sparkline() {
  const h = S.live.hist;
  const max = Math.max(40, ...h);
  const n = h.length;
  const pts = h.map((v, i) => `${(i * 300) / (n - 1)},${44 - (v / max) * 38}`).join(' ');
  const area = `M0 44 L ${pts.replace(/ /g, ' L ')} L300 44 Z`;
  return `<svg viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true">
    <line class="axis" x1="0" y1="43.5" x2="300" y2="43.5"/>
    <path class="area" d="${area}"/>
    <polyline class="line" id="t-line" points="${pts}"/>
  </svg>`;
}

function renderTraffic() {
  const live = tunnelUp() && serviceOk();
  if (!live) return '';
  const stalled = S.trafficStall;
  const frozen = S.streamLost;
  const rd = stalled ? 0 : Math.round(S.live.rateDown);
  const ru = stalled ? 0 : Math.round(S.live.rateUp * 10) / 10;
  return `<section class="card traffic ${stalled ? 'stalled' : ''}">
    <div class="traffic-head">
      <h2>${frozen ? `Трафик · остановлено ${fmtClock(S.lastSync)}` : 'Трафик сейчас'}</h2>
      <div class="traffic-rate"><b id="t-rate">${rd}</b><span>Мбит/с ↓</span></div>
    </div>
    <div class="traffic-sub">
      <span>↑ <b id="t-up">${String(ru).replace('.', ',')}</b> Мбит/с</span>
      <span>всего <b id="t-down">${fmtBytes(S.live.down)}</b> / <b id="t-up-total">${fmtBytes(S.live.up)}</b></span>
    </div>
    ${sparkline()}
  </section>`;
}

function renderHealthCard() {
  const list = checks();
  const order = { fail: 0, warn: 1, ok: 2, unknown: 3 };
  const problems = list.filter((c) => c.status === 'fail' || c.status === 'warn').sort((a, b) => order[a.status] - order[b.status]);
  const priority = ['tunnel', 'traffic', 'account', 'autostart', 'service', 'profile', 'location'];
  const chosen = problems.slice(0, 3);
  for (const id of priority) {
    if (chosen.length >= 3) break;
    const c = list.find((x) => x.id === id);
    if (c && !chosen.includes(c)) chosen.push(c);
  }
  const many = problems.length >= 2;
  const v = verdict();
  return `<section class="card">
    <div class="card-head">
      <h2>Проверки</h2>
      <button class="btn-quiet" data-action="nav" data-view="diag">Все ${list.length}</button>
    </div>
    ${many ? `<div class="verdict ${v.level}" style="margin-bottom:10px">
      <span class="v-ico">${icon(v.level === 'fail' ? 'x' : 'alert', 17)}</span>
      <div><b>${esc(v.title)}</b><div style="font-size:11.5px;color:var(--faint)">${esc(v.sub)}</div></div>
    </div>` : ''}
    <div class="checks">${chosen.map(checkRow).join('')}</div>
  </section>`;
}

function checkRow(c) {
  return `<div class="check">
    <span class="check-ico ${c.status}">${icon(statusIcon(c.status), 17)}</span>
    <div class="check-main"><b>${esc(c.label)}</b><span class="${c.status === 'fail' ? 'bad' : c.status === 'warn' ? 'warn' : ''}">${esc(c.reason)}</span></div>
    ${c.action ? `<button class="btn btn-ghost btn-sm" data-action="check" data-cmd="${c.action.cmd}">${esc(c.action.label)}</button>` : ''}
  </div>`;
}

function renderSessionCard() {
  const hidden = S.autostart === 'hidden';
  const on = S.autostart !== 'off';
  return `<section class="card">
    <div class="card-head"><h2>Сессия</h2><span class="hint">${hidden ? 'не видна CLI' : 'одна на устройство'}</span></div>
    <div class="rows">
      <div class="row">
        <span class="label">Запуск${hidden ? '<small>поднята при загрузке</small>' : ''}</span>
        <span class="value ${hidden ? 'bad' : ''}">${hidden ? 'сессия не найдена' : !tunnelUp() ? 'нет активной сессии' : S.autostart === 'boot' ? `при загрузке · ${fmtClock(SNAP.connectedAt)}` : `вручную · ${fmtClock(SNAP.connectedAt)}`}</span>
      </div>
      <div class="row">
        <span class="label">Подключение после перезагрузки</span>
        <button class="switch" role="switch" aria-checked="${on}" data-action="autostart" aria-label="Автозапуск"></button>
      </div>
      ${hidden ? `<div class="row"><span class="label" style="color:var(--faint)">Повторный вызов CLI создаёт вторую сессию</span><button class="btn btn-ghost btn-sm" data-action="check" data-cmd="reconnect">Переподключить</button></div>` : ''}
    </div>
  </section>`;
}

function renderEventsCard() {
  const evs = SNAP.journal.slice(0, 2).map(eventRow).join('');
  return `<section class="card">
    <div class="card-head"><h2>Пока вас не было</h2><button class="btn-quiet" data-action="nav" data-view="journal">Весь журнал</button></div>
    <div class="journal">${evs}</div>
  </section>`;
}

/* ---------------- sub page head ---------------- */

function subhead(title, back) {
  return `<div class="subhead">
    ${back ? `<button class="back-btn" data-action="nav" data-view="status">${icon('back', 16)} Назад</button>` : ''}
    <h1>${esc(title)}</h1>
  </div>`;
}

/* ---------------- diagnostics ---------------- */

function pageDiag() {
  const v = verdict();
  const list = checks();
  const order = { fail: 0, warn: 1, unknown: 2, ok: 3 };
  const sorted = [...list].sort((a, b) => order[a.status] - order[b.status]);
  return `${subhead('Проверка')}
    <div class="verdict ${v.level}">
      <span class="v-ico">${icon(v.level === 'ok' ? 'check' : v.level === 'warn' ? 'alert' : 'x', 18)}</span>
      <div><b>${esc(v.title)}</b><div style="font-size:11.5px;color:var(--faint)">${esc(v.sub)}</div></div>
      <button class="btn btn-ghost btn-sm" data-action="retry">Повторить</button>
    </div>
    <section class="card" style="margin-top:10px">
      <div class="checks">${sorted.map(checkRow).join('')}</div>
    </section>
    <p style="font-size:11.5px;color:var(--faint);margin:10px 2px 0">Проверки выполняются локально и не ходят в интернет, кроме замера задержки локации. Сырые логи — в <button class="btn-quiet" style="padding:0;text-decoration:underline" data-action="nav" data-view="journal">журнале</button>.</p>`;
}

/* ---------------- locations ---------------- */

function pageLocations() {
  const l = loc();
  return `${subhead('Локации')}
    <section class="card">
      <label class="search">${icon('search', 16)}<input id="loc-search" type="text" placeholder="Страна или город" value="${esc(S.search)}" autocomplete="off"></label>
      <div class="loc-list" id="loc-list">${locationRows()}</div>
      ${S.offline ? `<p style="font-size:11.5px;color:var(--orange);margin-top:8px">Нет интернета. Список и задержки — из кэша на ${fmtClock(S.lastSync)}.</p>` : ''}
    </section>
    <p style="font-size:11.5px;color:var(--faint);margin:10px 2px 0">Задержка измеряется локально. Если локация не отвечает, она помечается и остаётся в списке.</p>
    <div class="card" style="margin-top:10px">
      <div class="rows">
        <div class="row"><span class="label">Текущая</span><span class="value">${S.locationId === 'fastest' ? `Авто · ${esc(l.city)}` : `${esc(l.city)}, ${esc(l.country)}`}</span></div>
        <div class="row"><span class="label">Смена локации</span><span class="value">${tunnelUp() ? 'перезапустит соединение' : 'применится при подключении'}</span></div>
      </div>
    </div>`;
}

function locationRows() {
  const q = S.search.trim().toLowerCase();
  const list = SNAP.locations.filter((l) => l.id === 'fastest' || !q || `${l.city} ${l.country} ${l.iso}`.toLowerCase().includes(q));
  if (!list.length) return `<div class="empty"><b>Ничего не найдено</b><p>Проверьте название страны или города.</p></div>`;
  return list.map((l) => {
    const cur = l.id === S.locationId;
    const w = Math.max(8, Math.min(100, Math.round((l.ping / 180) * 100)));
    return `<button class="loc ${l.id === 'fastest' ? 'fast' : ''}" data-action="loc" data-id="${l.id}" aria-current="${cur}">
      <span class="iso">${l.iso}</span>
      <span class="loc-main"><b>${esc(l.city)}</b><span>${esc(l.country)}${l.id === 'fastest' ? '' : ` · нагрузка ${esc(l.load)}`}</span></span>
      <span class="ping"><b>${l.id === 'fastest' ? 'авто' : l.ping + ' мс'}</b>${cur ? '<span>выбрана</span>' : ''}${l.id === 'fastest' ? '' : `<span class="bar"><i style="width:${w}%"></i></span>`}</span>
    </button>`;
  }).join('');
}

/* ---------------- rules ---------------- */

function pageRules() {
  const items = S.exclusions.map((x) => `
    <div class="row">
      <span class="label" style="font-family:var(--mono);font-size:12px;color:var(--text)">${esc(x.value)}</span>
      <button class="switch" role="switch" aria-checked="${x.enabled}" data-action="ex-toggle" data-id="${x.id}" aria-label="${esc(x.value)}"></button>
    </div>`).join('');
  const selective = S.exclusionMode === 'selective';
  return `${subhead('Правила')}
    <section class="card">
      <div class="card-head"><h2>Режим исключений</h2><span class="hint">${S.exclusions.filter((x) => x.enabled).length} правил включено</span></div>
      <div class="seg" style="width:100%;display:flex">
        <button style="flex:1" data-action="ex-mode" data-mode="general" aria-pressed="${!selective}">Общий</button>
        <button style="flex:1" data-action="ex-mode" data-mode="selective" aria-pressed="${selective}">Выборочный</button>
      </div>
      <p style="font-size:11.5px;color:var(--faint);margin-top:8px">${selective ? 'Через VPN идёт только перечисленное. Остальное — напрямую.' : 'Через VPN идёт всё, кроме перечисленного.'}</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Правила</h2><span class="hint">${selective ? 'включённые идут через VPN' : 'включённые идут напрямую'}</span></div>
      <div class="rows">${items}</div>
      <div style="display:flex;gap:8px;margin-top:12px">
        <input id="ex-input" type="text" placeholder="example.com" style="flex:1;padding:9px 11px;border-radius:10px;border:1px solid var(--border-strong);background:var(--surface-2);color:var(--text);font:inherit">
        <button class="btn btn-ghost" data-action="ex-add">Добавить</button>
      </div>
      <p style="font-size:11px;color:var(--faint);margin-top:8px">Поддерживаются домены, маски и подсети. Изменение правил не рвёт соединение.</p>
    </section>`;
}

/* ---------------- journal ---------------- */

function eventRow(e) {
  return `<div class="ev ${e.kind === 'warn' ? 'warn' : e.kind === 'error' ? 'err' : ''}">
    <time>${fmtClock(e.at)}</time>
    <p>${esc(e.text)}<span>${esc(e.detail || '')}</span></p>
  </div>`;
}

function dayLabel(ts) {
  const d = new Date(ts);
  const t = new Date();
  const day = 86400000;
  const diff = Math.floor((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / day);
  if (diff === 0) return 'Сегодня';
  if (diff === 1) return 'Вчера';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

function pageJournal() {
  const filters = [['all', 'Все'], ['state', 'Состояние'], ['change', 'Изменения'], ['account', 'Аккаунт'], ['warn', 'Внимание']];
  const list = SNAP.journal.filter((e) => S.journalFilter === 'all' || e.kind === S.journalFilter);
  let html = '';
  let day = '';
  list.forEach((e) => {
    const d = dayLabel(e.at);
    if (d !== day) { html += `<div class="daysep">${d}</div>`; day = d; }
    html += eventRow(e);
  });
  return `${subhead('Журнал', true)}
    <div class="seg" style="margin-bottom:10px;flex-wrap:wrap">${filters.map(([v, t]) => `<button data-action="jfilter" data-f="${v}" aria-pressed="${S.journalFilter === v}">${t}</button>`).join('')}</div>
    <section class="card">
      <div class="journal">${html || '<div class="empty"><b>Пусто</b><p>Событий этого типа нет.</p></div>'}</div>
    </section>
    <p style="font-size:11.5px;color:var(--faint);margin:10px 2px 0">Журнал ограничен по размеру и не содержит ключей. Сырые логи выгружаются командой <span style="font-family:var(--mono)">export-logs</span>.</p>`;
}

/* ---------------- more ---------------- */

function pageMore() {
  return `${subhead('Ещё')}
    <section class="card">
      <button class="listrow" data-action="nav" data-view="journal">
        <span class="lr-ico">${icon('clock', 16)}</span>
        <span class="lr-main"><b>Журнал</b><span>${SNAP.journal.length} событий · что произошло без вас</span></span>
        <span class="lr-chev">${icon('chev', 16)}</span>
      </button>
      <button class="listrow" data-action="nav" data-view="settings">
        <span class="lr-ico">${icon('gear', 16)}</span>
        <span class="lr-main"><b>Настройки</b><span>${PROTO[S.settings.protocol]} · ${S.mode === 'tun' ? 'TUN' : 'SOCKS'} · DNS ${DNS[S.settings.dns]}</span></span>
        <span class="lr-chev">${icon('chev', 16)}</span>
      </button>
      <button class="listrow" data-action="nav" data-view="account">
        <span class="lr-ico">${icon('user', 16)}</span>
        <span class="lr-main"><b>Аккаунт</b><span>${!S.signedIn ? 'не подключён' : S.accountExpired ? 'подписка закончилась' : `${SNAP.account.email} · 12,4 из 50 ГБ`}</span></span>
        <span class="lr-chev">${icon('chev', 16)}</span>
      </button>
      <button class="listrow" data-action="nav" data-view="device">
        <span class="lr-ico">${icon('device', 16)}</span>
        <span class="lr-main"><b>Устройство и доступ</b><span>${SNAP.host} · ${S.lan ? 'локальная сеть' : 'только этот хост'}</span></span>
        <span class="lr-chev">${icon('chev', 16)}</span>
      </button>
      <button class="listrow" data-action="nav" data-view="api">
        <span class="lr-ico">${icon('code', 16)}</span>
        <span class="lr-main"><b>Для интеграторов</b><span>API ${SNAP.api.version} · спецификация и клиенты</span></span>
        <span class="lr-chev">${icon('chev', 16)}</span>
      </button>
    </section>
    <p style="font-size:11.5px;color:var(--faint);margin:10px 2px 0">CLI и сторонние клиенты видят то же состояние. Изменения из терминала появляются здесь в течение секунды.</p>`;
}

/* ---------------- settings ---------------- */

function segRow(label, key, opts, map) {
  return `<div class="row">
    <span class="label">${label}</span>
    <span class="seg">${opts.map((v) => `<button data-action="setting" data-key="${key}" data-value="${v}" aria-pressed="${S.settings[key] === v}">${map[v]}</button>`).join('')}</span>
  </div>`;
}
function switchRow(label, key, hint) {
  return `<div class="row">
    <span class="label">${label}${hint ? `<small>${hint}</small>` : ''}</span>
    <button class="switch" role="switch" aria-checked="${S.settings[key]}" data-action="setting-toggle" data-key="${key}" aria-label="${label}"></button>
  </div>`;
}

function pageSettings() {
  return `${subhead('Настройки', true)}
    <section class="card">
      <div class="card-head"><h2>Соединение</h2></div>
      <div class="rows">
        <div class="row">
          <span class="label">Режим</span>
          <span class="seg">
            <button data-action="mode" data-v="tun" aria-pressed="${S.mode === 'tun'}">TUN</button>
            <button data-action="mode" data-v="socks" aria-pressed="${S.mode === 'socks'}">SOCKS</button>
          </span>
        </div>
        ${segRow('Протокол', 'protocol', ['auto', 'http2', 'quic'], PROTO)}
        ${segRow('Маршрутизация', 'routing', ['auto', 'script', 'none'], ROUTING)}
        ${S.mode === 'socks' ? `<div class="row"><span class="label">SOCKS</span><button class="btn-quiet" style="font-family:var(--mono);font-size:12px" data-action="socks">${esc(S.settings.socksHost)}:${esc(S.settings.socksPort)} ${icon('chev', 14)}</button></div>` : ''}
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h2>Сеть</h2></div>
      <div class="rows">${segRow('DNS', 'dns', ['automatic', '1.1.1.1', '94.140.14.14'], DNS)}</div>
      <p style="font-size:11px;color:var(--faint);margin-top:8px">При TUN DNS применяется к системе. В SOCKS-режиме — только к прокси.</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Служебное</h2></div>
      <div class="rows">
        ${switchRow('Подробный лог', 'debugLogging', 'нужен перезапуск сервиса')}
        ${switchRow('Уведомления о статусе', 'notifications')}
        ${segRow('Канал обновлений', 'channel', ['release', 'beta', 'nightly'], CHANNEL)}
      </div>
    </section>
    <p style="font-size:11.5px;color:var(--faint);margin:10px 2px 0">Каждое изменение требует подтверждения: до применения показывается, что произойдёт с соединением.</p>`;
}

/* ---------------- account ---------------- */

function pageAccount() {
  if (!S.signedIn) {
    return `${subhead('Аккаунт', true)}
      <section class="card">
        <div class="empty" style="padding:30px 10px"><b>Аккаунт не подключён</b><p>Без аккаунта доступны только настройки и журнал.</p></div>
        <button class="btn btn-primary btn-block" data-action="signin">Войти через браузер</button>
        <p style="font-size:11px;color:var(--faint);margin-top:10px;text-align:center">Откроется страница AdGuard. Эта страница обновится сама.</p>
      </section>`;
  }
  const a = SNAP.account;
  const pct = Math.round((a.quotaUsed / a.quotaTotal) * 100);
  return `${subhead('Аккаунт', true)}
    <section class="card">
      <div class="card-head"><h2>${esc(a.plan)}</h2><span class="badge ${S.accountExpired ? 'bad' : 'good'}">${S.accountExpired ? 'закончилась' : 'активна'}</span></div>
      <div class="rows">
        <div class="row"><span class="label">Почта</span><span class="value">${esc(a.email)}</span></div>
        <div class="row"><span class="label">Устройство</span><span class="value">${esc(a.device)}</span></div>
        <div class="row"><span class="label">${S.accountExpired ? 'Закончилась' : 'Сброс лимита'}</span><span class="value">${S.accountExpired ? esc(a.expiredAt) : esc(a.resetAt)}</span></div>
      </div>
      ${S.accountExpired
        ? `<div class="quota"><div class="cap"><span>Доступ приостановлен. Данные на ${esc(a.expiredAt)}.</span></div></div>`
        : `<div class="quota">
            <div class="track"><i class="${pct > 90 ? 'warn' : ''}" style="width:${pct}%"></i></div>
            <div class="cap"><span>${String(a.quotaUsed).replace('.', ',')} ГБ из ${a.quotaTotal} ГБ${S.offline ? ' · из кэша' : ''}</span><span>${pct}%</span></div>
          </div>`}
      ${S.accountExpired ? `<button class="btn btn-primary btn-block" style="margin-top:14px" data-action="renew">Продлить подписку</button>` : ''}
      <button class="btn btn-danger btn-block" style="margin-top:14px" data-action="signout">Выйти из аккаунта</button>
      <p style="font-size:11px;color:var(--faint);margin-top:10px">Выход отключит туннель на этом устройстве.</p>
    </section>`;
}

/* ---------------- device ---------------- */

function pageDevice() {
  return `${subhead('Устройство', true)}
    <section class="card">
      <div class="card-head"><h2>Это устройство</h2></div>
      <div class="rows">
        <div class="row"><span class="label">Хост</span><span class="value mono">${esc(SNAP.host)}</span></div>
        <div class="row"><span class="label">Адрес</span><span class="value mono">${esc(SNAP.address)}</span></div>
        <div class="row"><span class="label">Версия CLI</span><span class="value mono">${esc(SNAP.version)}</span></div>
        <div class="row"><span class="label">Сервис</span><span class="value ${serviceOk() ? 'good' : 'bad'}">${serviceOk() ? 'работает' : 'не отвечает'}</span></div>
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h2>Доступ</h2></div>
      <div class="rows">
        <div class="row">
          <span class="label">Из локальной сети<small>по умолчанию выключено</small></span>
          <button class="switch" role="switch" aria-checked="${S.lan}" data-action="lan" aria-label="Доступ из локальной сети"></button>
        </div>
        <div class="row">
          <span class="label">Управление<small>${controlOn() ? `до ${fmtClock(S.controlUntil)}` : 'по умолчанию выключено'}</small></span>
          <button class="switch" role="switch" aria-checked="${controlOn()}" data-action="control" aria-label="Режим управления"></button>
        </div>
      </div>
      ${S.lan ? `<p style="font-size:11.5px;color:var(--orange);margin-top:8px">Страница открыта в сети. Любой, кто знает адрес, увидит статус. Изменения доступны только в режиме управления.</p>` : ''}
    </section>
    <section class="card">
      <div class="card-head"><h2>Сессия браузера</h2></div>
      <div class="rows">
        <div class="row"><span class="label">Хост</span><span class="value mono">${S.lan ? esc(SNAP.address) : '127.0.0.1'}</span></div>
        <div class="row"><span class="label">Выдана</span><span class="value">${fmtClock(START)}</span></div>
        <div class="row"><span class="label">Истекает</span><span class="value">${fmtClock(START + 30 * 60000)}</span></div>
        <div class="row"><span class="label">Права</span><span class="value">${controlOn() ? 'чтение и изменения' : 'только чтение'}</span></div>
      </div>
      <button class="btn btn-ghost btn-block" style="margin-top:12px" data-action="session">Продлить сессию</button>
      <p style="font-size:11px;color:var(--faint);margin-top:8px">Токен печатается в терминале при запуске и меняется при перезапуске сервиса.</p>
    </section>`;
}

/* ---------------- api ---------------- */

function snapshotJson() {
  const l = loc();
  return JSON.stringify({
    api_version: 'v1',
    service: serviceOk() ? 'ok' : 'unavailable',
    tunnel: S.phase,
    location: `${S.locationId} · ${l.city}`,
    latency_ms: l.ping,
    mode: S.mode,
    socks: S.mode === 'socks' ? `${S.settings.socksHost}:${S.settings.socksPort}` : null,
    rate_down_mbps: Math.round(S.live.rateDown),
    account: S.signedIn ? `ok · ${String(SNAP.account.quotaUsed).replace('.', ',')} из ${SNAP.account.quotaTotal} ГБ` : 'none',
    updated_at: new Date(S.lastSync).toISOString(),
  }, null, 2);
}

function pageApi() {
  return `${subhead('Для интеграторов', true)}
    <section class="card">
      <div class="card-head"><h2>Локальный API</h2><span class="badge good">${SNAP.api.version}</span></div>
      <div class="rows">
        <div class="row"><span class="label">Транспорт</span><span class="value mono">unix · ${esc(SNAP.api.socket)}</span></div>
        <div class="row"><span class="label">Доступ</span><span class="value">только эта машина</span></div>
        <div class="row"><span class="label">Версия</span><span class="value mono">v1 · ломающие — только v2</span></div>
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h2>Снимок состояния</h2><button class="btn-quiet" data-action="copy" data-copy="curl --unix-socket /run/adguardvpn-cli.sock http://localhost/v1/snapshot">Скопировать запрос</button></div>
      <pre style="margin:0;font-family:var(--mono);font-size:10.5px;line-height:1.5;white-space:pre;overflow:auto;max-height:190px;color:var(--muted)">${esc(snapshotJson())}</pre>
      <p style="font-size:11px;color:var(--faint);margin-top:8px">Это тот же снимок, из которого собрана страница. CLI и сторонний клиент получают его же.</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Спецификация и клиенты</h2></div>
      <div class="rows">
        <div class="row"><span class="label">Спецификация</span><button class="btn-quiet mono" style="font-size:11.5px" data-action="copy" data-copy="openapi/openapi.yaml">openapi/openapi.yaml</button></div>
        <div class="row"><span class="label">Сгенерированные клиенты</span><span class="value">Go · TypeScript</span></div>
        <div class="row"><span class="label">Проверка контракта</span><span class="value good">в CI</span></div>
      </div>
      <p style="font-size:11px;color:var(--faint);margin-top:8px">Клиенты собираются из спецификации в репозитории. Расхождение контракта и кода ломает сборку.</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Пример</h2><button class="btn-quiet" data-action="copy" data-copy="curl --unix-socket /run/adguardvpn-cli.sock http://localhost/v1/snapshot">Скопировать</button></div>
      <pre style="margin:0;font-family:var(--mono);font-size:11px;line-height:1.5;white-space:pre-wrap;color:var(--muted)">curl --unix-socket /run/adguardvpn-cli.sock \\
  http://localhost/v1/snapshot</pre>
    </section>
    <section class="card">
      <div class="card-head"><h2>Токен</h2></div>
      <div class="row"><span class="label mono">${esc(SNAP.api.token.slice(0, 4))}••••••••${esc(SNAP.api.token.slice(-4))}</span><button class="btn-quiet" data-action="copy" data-copy="${esc(SNAP.api.token)}">Скопировать</button></div>
      <p style="font-size:11px;color:var(--faint);margin-top:8px">Токен создаётся при первом запуске. Веб-интерфейс обменивает его на сессию в cookie.</p>
    </section>`;
}

/* ---------------- conflict ---------------- */

function showConflict(fn) {
  const what = S.remoteChange ? S.remoteChange.text : 'Другой клиент изменил состояние';
  openSheet({
    title: 'Состояние изменилось',
    body: `<p>${esc(what)}${S.remoteChange ? ` · ${ago(S.remoteChange.at)}` : ''}.</p><p style="color:var(--faint)">Если применить, ваше действие перезапишет это изменение. Если нет — сначала посмотрите, что стало.</p>`,
    confirm: 'Всё равно применить',
    danger: true,
    guard: false,
    onConfirm: () => { closeSheet(); if (fn) fn(); },
  });
}

/* ---------------- session ---------------- */

function pageSessionGate() {
  return `<div class="wizard">
    <div class="wiz-head"><div><div class="wiz-step">Сессия</div><h1>Сессия истекла</h1></div></div>
    <p class="wiz-lead">Туннель не отключался. Введите токен из терминала, чтобы снова открыть страницу.</p>
    <div class="field"><label>Токен</label><input id="gate-token" type="text" placeholder="токен из терминала" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
    <p class="note">Токен печатается при запуске <span class="mono">adguardvpn-cli web</span> и меняется при перезапуске сервиса.</p>
    <div class="wiz-foot"><button class="btn btn-primary btn-block" data-action="gate-submit">Продолжить</button></div>
    <p class="wiz-note">Без токена страница недоступна — это защита от чужих в локальной сети.</p>
  </div>`;
}

function gateSubmit() {
  const v = ($('#gate-token')?.value || '').trim();
  if (v.length < 8) { toast('Введите токен из терминала'); return; }
  S.sessionExpired = false;
  S.sessionExpiresAt = Date.now() + CONTROL_MS;
  S.controlUntil = 0;
  render();
  toast('Сессия восстановлена');
}

/* ---------------- router scenarios ---------------- */

function scenarioReboot() {
  S.scenario = 'reboot';
  S.service = 'down';
  S.phase = 'disconnected';
  render();
  setTimeout(() => {
    S.service = 'ok';
    S.phase = 'connected';
    S.scenario = null;
    SNAP.connectedAt = Date.now();
    S.lastSync = Date.now();
    SNAP.journal.unshift({ at: Date.now(), kind: 'state', text: 'Роутер перезагружен', detail: 'Туннель поднят через 12 секунд' });
    S.rev += 1;
    render();
    toast('Устройство вернулось в сеть');
  }, 2800);
}

function scenarioNetchange() {
  S.scenario = 'netchange';
  S.phase = 'reconnecting';
  S.service = 'ok';
  render();
  setTimeout(() => {
    S.phase = 'connected';
    S.scenario = null;
    SNAP.connectedAt = Date.now();
    S.lastSync = Date.now();
    SNAP.journal.unshift({ at: Date.now(), kind: 'state', text: 'Сменился внешний адрес', detail: 'Переподключение заняло 4 с' });
    S.rev += 1;
    render();
    toast('Соединение восстановлено');
  }, 2400);
}

function scenarioPowerloss() {
  S.scenario = 'powerloss';
  S.autostart = 'off';
  S.phase = 'disconnected';
  S.service = 'ok';
  SNAP.journal.unshift({ at: Date.now(), kind: 'warn', text: 'После потери питания VPN не поднялся', detail: 'Автозапуск выключен' });
  S.rev += 1;
  render();
}

/* ---------------- wizard ---------------- */

const WIZ = [
  { title: 'Токен доступа', sub: 'Шаг 1 из 4' },
  { title: 'Аккаунт AdGuard', sub: 'Шаг 2 из 4' },
  { title: 'Локация', sub: 'Шаг 3 из 4' },
  { title: 'Готово', sub: 'Шаг 4 из 4' },
];

function pageWizard() {
  const step = S.wizardStep;
  let body = '';
  let primary = 'Далее';
  let primaryAction = 'wiz-next';
  let canNext = true;

  if (step === 0) {
    body = `<p class="wiz-lead">Токен напечатан в терминале при запуске <span class="mono">adguardvpn-cli web</span>. Он меняется при каждом перезапуске сервиса.</p>
      <div class="field"><label>Токен</label><input id="wiz-token" type="text" value="${esc(S.wizardToken)}" placeholder="токен из терминала" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
      <p class="note">Токен не сохраняется в браузере. Взамен выдаётся сессия на 30 минут.</p>`;
    canNext = S.wizardToken.trim().length >= 8;
  }
  if (step === 1) {
    body = `<p class="wiz-lead">Откройте ссылку на телефоне и введите код. Эта страница обновится сама.</p>
      <div class="wiz-code">K7Q2 9F4M</div>
      <div style="display:flex;justify-content:center"><button class="btn-quiet" data-action="copy" data-copy="K7Q2 9F4M">Скопировать код</button></div>
      <div class="field"><label>Ссылка</label><input type="text" readonly value="https://auth.adguardaccount.com/device/8f3c-2a71"></div>
      <button class="btn-quiet" style="padding-left:0" data-action="copy" data-copy="https://auth.adguardaccount.com/device/8f3c-2a71">Скопировать ссылку</button>
      <p class="note">${S.wizardAccount === 'confirmed' ? '<span style="color:var(--green-strong)">Вход подтверждён · demo@example.com</span>' : '<span class="spinner"></span> Ожидаем подтверждения… Код действует 10 минут.'}</p>`;
    if (S.wizardAccount !== 'confirmed') {
      primary = 'Я подтвердил';
      primaryAction = 'wiz-confirm';
    }
  }
  if (step === 2) {
    const list = SNAP.locations.slice(1, 6).map((l) => `
      <button class="loc" data-action="wiz-loc" data-id="${l.id}" aria-current="${S.wizardLoc === l.id}">
        <span class="iso">${l.iso}</span>
        <span class="loc-main"><b>${esc(l.city)}</b><span>${esc(l.country)}</span></span>
        <span class="ping"><b>${l.ping} мс</b>${S.wizardLoc === l.id ? '<span>выбрана</span>' : ''}</span>
      </button>`).join('');
    body = `<p class="wiz-lead">Можно сменить позже. «Самая быстрая» выбирается по задержке при каждом подключении.</p>
      <div class="loc-list" style="margin-top:0">${list}</div>`;
  }
  if (step === 3) {
    const l = loc(S.wizardLoc);
    body = `<p class="wiz-lead">Всё готово. После подключения страница откроется в режиме наблюдения — изменения включаются отдельно.</p>
      <div class="rows">
        <div class="row"><span class="label">Аккаунт</span><span class="value">demo@example.com</span></div>
        <div class="row"><span class="label">Локация</span><span class="value">${esc(l.city)}, ${esc(l.country)}</span></div>
        <div class="row"><span class="label">Доступ</span><span class="value">наблюдение</span></div>
        <div class="row"><span class="label">Управление</span><span class="value">включается на 30 минут</span></div>
      </div>`;
    primary = 'Подключиться';
    primaryAction = 'wiz-connect';
  }

  return `<div class="wizard">
    <div class="wiz-head">
      <div>
        <div class="wiz-step">${WIZ[step].sub}</div>
        <h1>${WIZ[step].title}</h1>
      </div>
      <button class="btn-quiet" data-action="wiz-exit">Выйти</button>
    </div>
    <div class="wiz-bar">${WIZ.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
    <div class="wiz-body">${body}</div>
    <div class="wiz-foot">
      ${step > 0 ? `<button class="btn btn-ghost" data-action="wiz-back">Назад</button>` : ''}
      <button class="btn btn-primary" data-action="${primaryAction}" ${canNext ? '' : 'disabled'}>${primary}</button>
    </div>
    <p class="wiz-note">${step < 3 ? 'Настройка займёт меньше минуты. Конфиги править не нужно.' : 'Пароль от аккаунта вводится только на странице AdGuard.'}</p>
  </div>`;
}

/* ---------------- demo ---------------- */

function renderDemo() {
  const phases = [['disconnected', 'Отключено'], ['connecting', 'Подключение'], ['connected', 'Подключено'], ['reconnecting', 'Переподключение']];
  const auto = [['boot', 'При загрузке'], ['off', 'Вручную'], ['hidden', 'Сессия не видна']];
  const themes = [['auto', 'Системная'], ['light', 'Светлая'], ['dark', 'Тёмная']];
  return `
    <div class="demo-group"><span>Состояние</span>
      <div class="demo-chips">${phases.map(([v, t]) => `<button class="demo-chip" data-action="demo-phase" data-v="${v}" aria-pressed="${S.phase === v}">${t}</button>`).join('')}</div>
    </div>
    <div class="demo-group"><span>Сбои</span>
      <div class="demo-chips">
        <button class="demo-chip" data-action="demo-service" aria-pressed="${!serviceOk()}">Сервис недоступен</button>
        <button class="demo-chip" data-action="demo-stall" aria-pressed="${S.trafficStall}">Трафик встал</button>
        <button class="demo-chip" data-action="demo-stream" aria-pressed="${S.streamLost}">Поток потерян</button>
        <button class="demo-chip" data-action="demo-offline" aria-pressed="${S.offline}">Нет интернета</button>
        <button class="demo-chip" data-action="demo-profile" aria-pressed="${S.profileError}">Профиль не читается</button>
        <button class="demo-chip" data-action="demo-expired" aria-pressed="${S.accountExpired}">Подписка истекла</button>
      </div>
    </div>
    <div class="demo-group"><span>Сценарии</span>
      <div class="demo-chips">
        <button class="demo-chip" data-action="demo-firstrun" aria-pressed="${S.firstRun}">Первый запуск</button>
        <button class="demo-chip" data-action="demo-remote" aria-pressed="${!!S.remoteChange}">Изменение из CLI</button>
      </div>
    </div>
    <div class="demo-group"><span>Роутер</span>
      <div class="demo-chips">
        <button class="demo-chip" data-action="scenario-reboot">Перезагрузка</button>
        <button class="demo-chip" data-action="scenario-net">Смена сети</button>
        <button class="demo-chip" data-action="scenario-power">Потеря питания</button>
      </div>
    </div>
    <div class="demo-group"><span>Сессия и запись</span>
      <div class="demo-chips">
        <button class="demo-chip" data-action="demo-session" aria-pressed="${S.sessionExpired}">Сессия истекла</button>
        <button class="demo-chip" data-action="demo-conflict" aria-pressed="${S.conflictArmed}">Конфликт при подтверждении</button>
      </div>
    </div>
    <div class="demo-group"><span>Запуск</span>
      <div class="demo-chips">${auto.map(([v, t]) => `<button class="demo-chip" data-action="demo-auto" data-v="${v}" aria-pressed="${S.autostart === v}">${t}</button>`).join('')}</div>
    </div>
    <div class="demo-group"><span>Доступ</span>
      <div class="demo-chips">
        <button class="demo-chip" data-action="demo-control" aria-pressed="${controlOn()}">Управление ${controlOn() ? 'вкл' : 'выкл'}</button>
        <button class="demo-chip" data-action="demo-lan" aria-pressed="${S.lan}">LAN ${S.lan ? 'вкл' : 'выкл'}</button>
      </div>
    </div>
    <div class="demo-group"><span>Аккаунт и тема</span>
      <div class="demo-chips">
        <button class="demo-chip" data-action="demo-account" data-v="in" aria-pressed="${S.signedIn}">Вход есть</button>
        <button class="demo-chip" data-action="demo-account" data-v="out" aria-pressed="${!S.signedIn}">Без аккаунта</button>
      </div>
      <div class="demo-chips" style="margin-top:5px">${themes.map(([v, t]) => `<button class="demo-chip" data-action="demo-theme" data-v="${v}" aria-pressed="${S.theme === v}">${t}</button>`).join('')}</div>
    </div>`;
}

/* ---------------- icons ---------------- */

function icon(name, size = 18) {
  const p = {
    power: '<path d="M12 3v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6.2 6.6a8 8 0 1 0 11.6 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    pulse: '<path d="M2.5 12h4l2.5-6 4 12 2.5-6h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    globe: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M3.5 12h17M12 3.5c2.4 2.6 3.6 5.4 3.6 8.5s-1.2 5.9-3.6 8.5c-2.4-2.6-3.6-5.4-3.6-8.5S9.6 6.1 12 3.5Z" stroke="currentColor" stroke-width="1.4" fill="none"/>',
    list: '<path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    more: '<circle cx="5.5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor"/>',
    check: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="m8.4 12.2 2.4 2.4 4.8-4.9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    alert: '<path d="M12 3.7 21 19.5H3L12 3.7Z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/><path d="M12 9v4.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.4" r="1" fill="currentColor"/>',
    x: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="m9 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    q: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .9-1 1.6v.4" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1" fill="currentColor"/>',
    chev: '<path d="m9.5 6 6 6-6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    back: '<path d="m14.5 6-6 6 6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    wifi: '<path d="M2.5 8.5a14 14 0 0 1 19 0M5.5 12a9.5 9.5 0 0 1 13 0M8.5 15.4a5 5 0 0 1 7 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/>',
    offline: '<path d="M2.5 8.5a14 14 0 0 1 6-3.4M15.5 5.1a14 14 0 0 1 6 3.4M5.5 12a9.5 9.5 0 0 1 4-2.3M14.5 9.7a9.5 9.5 0 0 1 4 2.3M8.5 15.4a5 5 0 0 1 2-.9M3 3l18 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/>',
    eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="12" cy="12" r="2.6" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    search: '<circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    clock: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M12 7.6V12l3 1.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/>',
    gear: '<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    user: '<circle cx="12" cy="8.5" r="3.6" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M5 19.5c.9-3.3 3.6-5 7-5s6.1 1.7 7 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/>',
    device: '<rect x="4" y="4" width="16" height="12" rx="2" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M9 20h6M12 16v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  }[name] || '';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${p}</svg>`;
}

function statusIcon(s) {
  return s === 'ok' ? 'check' : s === 'warn' ? 'alert' : s === 'fail' ? 'x' : 'q';
}

/* ---------------- sheet / toast ---------------- */

function openSheet({ title, body = '', confirm = 'Применить', cancel = 'Отмена', danger = false, onConfirm = null, hideCancel = false, guard = true }) {
  S.pending = onConfirm;
  S.pendingGuard = guard;
  S.pendingRev = S.rev;
  if (guard && S.conflictArmed) {
    setTimeout(() => {
      if (!S.pending || S.pendingRev !== S.rev) return;
      const to = S.locationId === 'de-fra' ? 'nl-ams' : 'de-fra';
      S.rev += 1;
      S.locationId = to;
      S.remoteChange = { at: Date.now(), text: `Локация изменена на ${loc(to).city}` };
      SNAP.journal.unshift({ at: Date.now(), kind: 'change', text: 'Локация изменена из CLI', detail: `→ ${loc(to).city}` });
    }, 2200);
  }
  $('#sheet-root').innerHTML = `<div class="sheet-backdrop" data-action="sheet-backdrop">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <h3 id="sheet-title">${esc(title)}</h3>
      ${body}
      <div class="sheet-actions" style="${hideCancel ? 'grid-template-columns:1fr' : ''}">
        ${hideCancel ? '' : `<button class="btn btn-ghost btn-block" data-action="close-sheet">${esc(cancel)}</button>`}
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-block" data-action="confirm">${esc(confirm)}</button>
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

/* ---------------- control ---------------- */

function requireWritable(retry) {
  if (S.profileError) { toast('Профиль не читается — изменения заблокированы'); return false; }
  if (controlOn()) return true;
  openSheet({
    title: 'Включить управление?',
    body: `<p>Страница открыта в режиме наблюдения: состояние обновляется, изменения выключены.</p><p style="color:var(--faint)">Управление включится на 30 минут для этого браузера. Каждое изменение всё равно потребует подтверждения.</p>`,
    confirm: 'Управлять 30 минут',
    guard: false,
    onConfirm: () => {
      closeSheet();
      S.controlUntil = Date.now() + CONTROL_MS;
      render();
      toast('Управление включено на 30 минут');
      if (typeof retry === 'function') retry();
    },
  });
  return false;
}

function controlSheet() {
  if (controlOn()) {
    openSheet({
      title: 'Завершить управление?',
      body: '<p>Страница вернётся в режим наблюдения. Текущее соединение продолжится.</p>',
      confirm: 'Завершить',
      onConfirm: () => { closeSheet(); S.controlUntil = 0; render(); toast('Режим наблюдения'); },
    });
  } else {
    requireWritable();
  }
}

/* ---------------- actions ---------------- */

function connect() {
  if (!requireWritable(() => connect())) return;
  const l = loc();
  const auto = S.locationId === 'fastest';
  openSheet({
    title: auto ? 'Подключиться к самой быстрой?' : `Подключиться к ${l.city}?`,
    body: `<p>Весь трафик пойдёт через <b>${esc(l.country)}</b>. Текущие соединения могут прерваться на несколько секунд.</p><p style="color:var(--faint)">${auto ? `Будет выбрана по задержке: сейчас ${esc(l.city)} · ${l.ping} мс` : `${esc(l.city)} · ${l.ping} мс`} · ${PROTO[S.settings.protocol]}</p>`,
    confirm: 'Подключиться',
    onConfirm: () => {
      closeSheet();
      S.phase = 'connecting';
      S.service = 'ok';
      render();
      setTimeout(() => {
        if (S.phase !== 'connecting') return;
        S.phase = 'connected';
        S.trafficStall = false;
        SNAP.connectedAt = Date.now();
        render();
        toast('Подключено');
      }, 1200);
    },
  });
}

function disconnect() {
  if (!requireWritable(() => disconnect())) return;
  openSheet({
    title: 'Отключить VPN?',
    body: '<p>Трафик пойдёт напрямую через провайдера. Автозапуск останется включённым.</p>',
    confirm: 'Отключить',
    danger: true,
    onConfirm: () => { closeSheet(); S.phase = 'disconnected'; render(); toast('Отключено'); },
  });
}

function reconnect() {
  if (!requireWritable(() => reconnect())) return;
  S.phase = 'reconnecting';
  S.trafficStall = false;
  S.service = 'ok';
  S.autostart = S.autostart === 'hidden' ? 'boot' : S.autostart;
  render();
  setTimeout(() => { S.phase = 'connected'; SNAP.connectedAt = Date.now(); render(); toast('Соединение восстановлено'); }, 1300);
}

function selectLocation(id) {
  if (id === S.locationId) return;
  if (!requireWritable(() => selectLocation(id))) return;
  const l = loc(id);
  const was = tunnelUp();
  openSheet({
    title: `Сменить локацию на ${l.city}?`,
    body: `<p>${was ? 'Текущее соединение будет перезапущено.' : 'Локация сохранится для следующего подключения.'}</p><p style="color:var(--faint)">${l.id === 'fastest' ? 'Выбирается по задержке при каждом подключении' : `${esc(l.country)} · ${l.ping} мс`}</p>`,
    confirm: 'Сменить',
    onConfirm: () => {
      closeSheet();
      S.locationId = id;
      if (was) {
        S.phase = 'connecting';
        render();
        setTimeout(() => { S.phase = 'connected'; SNAP.connectedAt = Date.now(); render(); }, 1200);
      } else render();
      toast('Локация изменена');
    },
  });
}

function toggleExclusion(id) {
  if (!requireWritable(() => toggleExclusion(id))) return;
  const item = S.exclusions.find((x) => x.id === id);
  item.enabled = !item.enabled;
  render();
  toast(item.enabled ? 'Правило включено' : 'Правило выключено');
}

function setExclusionMode(mode) {
  if (mode === S.exclusionMode) return;
  if (!requireWritable(() => setExclusionMode(mode))) return;
  openSheet({
    title: mode === 'general' ? 'Перейти в общий режим?' : 'Перейти в выборочный режим?',
    body: `<p>${mode === 'general' ? 'Через VPN пойдёт весь трафик, кроме списка.' : 'Через VPN пойдёт только трафик из списка.'}</p><p style="color:var(--faint)">Соединение не прервётся, правила применятся сразу.</p>`,
    confirm: 'Переключить',
    onConfirm: () => { closeSheet(); S.exclusionMode = mode; render(); toast('Режим изменён'); },
  });
}

function addExclusion() {
  if (!requireWritable(() => addExclusion())) return;
  const input = $('#ex-input');
  const v = (input?.value || '').trim();
  if (!v) return;
  S.exclusions.push({ id: 'e' + Date.now(), value: v, enabled: true });
  render();
  toast('Правило добавлено');
}

const SETTING_LABEL = {
  protocol: 'Протокол', dns: 'DNS', routing: 'Маршрутизация', debugLogging: 'Подробный лог',
  notifications: 'Уведомления', channel: 'Канал обновлений',
};
const SETTING_IMPACT = {
  protocol: 'Соединение будет перезапущено.',
  dns: 'Применится к новым запросам, соединение сохранится.',
  routing: 'Маршруты будут пересобраны, соединение может прерваться.',
  debugLogging: 'Нужен перезапуск сервиса. Логи станут подробнее.',
  notifications: 'Применится сразу.',
  channel: 'Обновления будут приходить из выбранного канала.',
};

function changeSetting(key, value) {
  if (S.settings[key] === value) return;
  if (!requireWritable(() => changeSetting(key, value))) return;
  openSheet({
    title: `${SETTING_LABEL[key]}: ${value}?`,
    body: `<p>${SETTING_IMPACT[key]}</p>`,
    confirm: 'Применить',
    onConfirm: () => { closeSheet(); S.settings[key] = value; render(); toast('Применено'); },
  });
}

function toggleSetting(key) {
  const v = !S.settings[key];
  if (!requireWritable(() => toggleSetting(key))) return;
  openSheet({
    title: `${v ? 'Включить' : 'Выключить'}: ${SETTING_LABEL[key]}?`,
    body: `<p>${SETTING_IMPACT[key]}</p>`,
    confirm: v ? 'Включить' : 'Выключить',
    onConfirm: () => { closeSheet(); S.settings[key] = v; render(); toast('Применено'); },
  });
}

function setMode(v) {
  if (v === S.mode) return;
  if (!requireWritable(() => setMode(v))) return;
  openSheet({
    title: v === 'tun' ? 'Перейти в режим TUN?' : 'Перейти в режим SOCKS?',
    body: v === 'tun'
      ? '<p>Весь трафик устройства пойдёт через туннель. Соединение будет перезапущено.</p>'
      : '<p>VPN станет локальным прокси. Приложения подключаются к нему сами. Соединение будет перезапущено.</p>',
    confirm: 'Сменить режим',
    onConfirm: () => {
      closeSheet();
      S.mode = v;
      S.phase = 'connecting';
      render();
      setTimeout(() => { S.phase = 'connected'; SNAP.connectedAt = Date.now(); render(); toast('Режим изменён'); }, 1200);
    },
  });
}

function editSocks() {
  if (!requireWritable(() => editSocks())) return;
  openSheet({
    title: 'Адрес SOCKS',
    body: `<p>К этому адресу подключаются приложения. Для не-localhost нужен логин и пароль — они задаются в CLI.</p>
      <div class="field"><label>Хост</label><input id="sh" type="text" value="${esc(S.settings.socksHost)}"></div>
      <div class="field"><label>Порт</label><input id="sp" type="text" inputmode="numeric" value="${esc(S.settings.socksPort)}"></div>`,
    confirm: 'Сохранить',
    onConfirm: () => {
      const h = ($('#sh')?.value || '').trim();
      const port = parseInt($('#sp')?.value || '', 10);
      if (!h || !(port > 0 && port < 65536)) { toast('Проверьте хост и порт'); return; }
      closeSheet();
      S.settings.socksHost = h;
      S.settings.socksPort = String(port);
      render();
      toast('Адрес SOCKS изменён');
    },
  });
}

function toggleAutostart() {
  if (!requireWritable(() => toggleAutostart())) return;
  const on = S.autostart === 'off';
  openSheet({
    title: on ? 'Включить автозапуск?' : 'Выключить автозапуск?',
    body: on
      ? '<p>После перезагрузки роутера туннель поднимется сам. Это основной сценарий для роутера.</p>'
      : '<p>После перезагрузки роутера VPN не поднимется, пока вы не зайдёте и не включите его снова.</p>',
    confirm: on ? 'Включить' : 'Выключить',
    danger: !on,
    onConfirm: () => { closeSheet(); S.autostart = on ? 'boot' : 'off'; render(); toast(on ? 'Автозапуск включён' : 'Автозапуск выключен'); },
  });
}

function signIn() {
  if (!requireWritable(() => signIn())) return;
  openSheet({
    title: 'Вход в аккаунт',
    body: `<p>Откройте ссылку на телефоне или компьютере и введите код. Страница обновится сама.</p>
      <div class="wiz-code" style="margin-top:12px">K7Q2 9F4M</div>
      <div class="field"><label>Ссылка</label><input type="text" readonly value="https://auth.adguardaccount.com/device/8f3c-2a71"></div>
      <p class="note"><span class="spinner"></span> Ожидаем подтверждения…</p>`,
    confirm: 'Открыть ссылку',
    hideCancel: true,
    onConfirm: () => toast('Ссылка открыта'),
  });
  setTimeout(() => {
    if (!$('#sheet-root').innerHTML) return;
    S.signedIn = true;
    S.accountExpired = false;
    closeSheet();
    render();
    toast('Вход выполнен');
  }, 2400);
}

function signOut() {
  if (!requireWritable(() => signOut())) return;
  openSheet({
    title: 'Выйти из аккаунта?',
    body: '<p>Туннель будет отключён, настройки и правила сохранятся.</p>',
    confirm: 'Выйти',
    danger: true,
    onConfirm: () => { closeSheet(); S.signedIn = false; S.phase = 'disconnected'; render(); toast('Вы вышли'); },
  });
}

function sessionSheet() {
  openSheet({
    title: 'Сессия этого браузера',
    body: `<div class="rows">
      <div class="row"><span class="label">Хост</span><span class="value mono">${S.lan ? SNAP.address : '127.0.0.1'}</span></div>
      <div class="row"><span class="label">Выдана</span><span class="value">${fmtClock(START)}</span></div>
      <div class="row"><span class="label">Истекает</span><span class="value">${fmtClock(START + 30 * 60000)}</span></div>
      <div class="row"><span class="label">Права</span><span class="value">${controlOn() ? 'чтение и изменения' : 'только чтение'}</span></div>
    </div>
    <p class="note">Токен печатается в терминале при запуске и меняется при перезапуске сервиса.</p>`,
    confirm: 'Продлить',
    cancel: 'Закрыть',
    guard: false,
    onConfirm: () => { closeSheet(); toast('Сессия продлена'); },
  });
}

function runCheck(cmd) {
  if (cmd === 'retry') { S.service = 'ok'; render(); toast('Сервис отвечает'); return; }
  if (cmd === 'resync') { S.streamLost = false; S.lastSync = Date.now(); render(); toast('Поток восстановлен'); return; }
  if (cmd === 'reconnect') return reconnect();
  if (cmd === 'connect') return connect();
  if (cmd === 'autostart-on') { requireWritable(() => { S.autostart = 'boot'; render(); toast('Автозапуск включён'); }); return; }
  if (cmd === 'account') { S.view = 'account'; render(); window.scrollTo({ top: 0 }); return; }
  if (cmd === 'journal') { S.view = 'journal'; render(); window.scrollTo({ top: 0 }); return; }
}

/* ---------------- wizard actions ---------------- */

function wizNext() {
  if (S.wizardStep === 0) {
    if (S.wizardToken.trim().length < 8) { toast('Введите токен из терминала'); return; }
    S.wizardStep = 1;
  } else if (S.wizardStep === 1) {
    if (S.wizardAccount !== 'confirmed') { toast('Подтвердите вход на телефоне'); return; }
    S.wizardStep = 2;
  } else if (S.wizardStep === 2) {
    S.wizardStep = 3;
  }
  render();
}

function wizConfirm() {
  S.wizardAccount = 'confirmed';
  S.signedIn = true;
  render();
  toast('Вход подтверждён');
}

function wizConnect() {
  S.firstRun = false;
  S.signedIn = true;
  S.locationId = S.wizardLoc;
  S.controlUntil = 0;
  S.sessionExpiresAt = Date.now() + CONTROL_MS;
  S.phase = 'connecting';
  S.service = 'ok';
  render();
  setTimeout(() => {
    S.phase = 'connected';
    S.trafficStall = false;
    S.streamLost = false;
    SNAP.connectedAt = Date.now();
    S.lastSync = Date.now();
    render();
    toast('Подключено. Страница в режиме наблюдения');
  }, 1400);
}

function wizExit() {
  S.firstRun = false;
  S.controlUntil = 0;
  render();
}

/* ---------------- events ---------------- */

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-action]');
  if (!t) return;
  const a = t.dataset.action;

  if (a === 'nav') {
    S.view = t.dataset.view;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  if (a.startsWith('wiz-')) {
    if (a === 'wiz-next') return wizNext();
    if (a === 'wiz-back') { S.wizardStep = Math.max(0, S.wizardStep - 1); render(); return; }
    if (a === 'wiz-confirm') return wizConfirm();
    if (a === 'wiz-connect') return wizConnect();
    if (a === 'wiz-exit') return wizExit();
    if (a === 'wiz-loc') { S.wizardLoc = t.dataset.id; render(); return; }
  }
  if (a === 'check') return runCheck(t.dataset.cmd);
  if (a === 'connect') return connect();
  if (a === 'disconnect') return disconnect();
  if (a === 'cancel') { S.phase = 'disconnected'; render(); toast('Отменено'); return; }
  if (a === 'retry') { S.service = 'ok'; render(); toast('Проверка выполнена'); return; }
  if (a === 'resync') { S.streamLost = false; S.lastSync = Date.now(); render(); toast('Поток восстановлен'); return; }
  if (a === 'dismiss-remote') { S.remoteChange = null; render(); return; }
  if (a === 'loc') return selectLocation(t.dataset.id);
  if (a === 'ex-mode') return setExclusionMode(t.dataset.mode);
  if (a === 'ex-toggle') return toggleExclusion(t.dataset.id);
  if (a === 'ex-add') return addExclusion();
  if (a === 'setting') return changeSetting(t.dataset.key, t.dataset.value);
  if (a === 'setting-toggle') return toggleSetting(t.dataset.key);
  if (a === 'mode') return setMode(t.dataset.v);
  if (a === 'socks') return editSocks();
  if (a === 'autostart') return toggleAutostart();
  if (a === 'control') return controlSheet();
  if (a === 'control-on') return requireWritable();
  if (a === 'signin') return signIn();
  if (a === 'signout') return signOut();
  if (a === 'renew') { requireWritable(() => { S.accountExpired = false; render(); toast('Подписка продлена'); }); return; }
  if (a === 'jfilter') { S.journalFilter = t.dataset.f; render(); return; }
  if (a === 'copy') return copyText(t.dataset.copy || '');
  if (a === 'lan' || a === 'lan-off') {
    if (a === 'lan') {
      if (!S.lan) {
        openSheet({
          title: 'Открыть доступ из локальной сети?',
          body: '<p>Страницу сможет открыть любое устройство в этой сети. Изменения доступны только в режиме управления.</p><p style="color:var(--faint)">Рекомендуется только в доверенной сети.</p>',
          confirm: 'Открыть',
          onConfirm: () => { closeSheet(); S.lan = true; render(); toast('Доступ из сети включён'); },
        });
      } else { S.lan = false; render(); toast('Доступ из сети выключен'); }
    } else { S.lan = false; render(); toast('Доступ из сети выключен'); }
    return;
  }
  if (a === 'session') return sessionSheet();

  if (a === 'scenario-reboot') return scenarioReboot();
  if (a === 'scenario-net') return scenarioNetchange();
  if (a === 'scenario-power') return scenarioPowerloss();
  if (a === 'gate-submit') return gateSubmit();
  if (a === 'fix-autostart') {
    requireWritable(() => {
      S.autostart = 'boot';
      S.scenario = null;
      SNAP.journal.unshift({ at: Date.now(), kind: 'change', text: 'Автозапуск включён', detail: 'После загрузки туннель поднимется сам' });
      S.rev += 1;
      render();
      toast('Автозапуск включён');
    });
    return;
  }
  if (a === 'demo-session') {
    S.sessionExpired = !S.sessionExpired;
    if (!S.sessionExpired) S.sessionExpiresAt = Date.now() + CONTROL_MS;
    render();
    return;
  }
  if (a === 'demo-conflict') { S.conflictArmed = !S.conflictArmed; render(); return; }
  if (a === 'demo-phase') { S.phase = t.dataset.v; S.service = 'ok'; render(); return; }
  if (a === 'demo-service') { S.service = serviceOk() ? 'down' : 'ok'; render(); return; }
  if (a === 'demo-stall') { S.trafficStall = !S.trafficStall; render(); return; }
  if (a === 'demo-stream') {
    S.streamLost = !S.streamLost;
    if (S.streamLost) S.lastSync = Date.now() - 4 * 60000;
    render();
    return;
  }
  if (a === 'demo-offline') { S.offline = !S.offline; render(); return; }
  if (a === 'demo-profile') { S.profileError = !S.profileError; render(); return; }
  if (a === 'demo-expired') { S.accountExpired = !S.accountExpired; render(); return; }
  if (a === 'demo-auto') { S.autostart = t.dataset.v; render(); return; }
  if (a === 'demo-account') { S.signedIn = t.dataset.v === 'in'; render(); return; }
  if (a === 'demo-control') { S.controlUntil = controlOn() ? 0 : Date.now() + CONTROL_MS; render(); return; }
  if (a === 'demo-lan') { S.lan = !S.lan; render(); return; }
  if (a === 'demo-theme') { S.theme = t.dataset.v; render(); return; }
  if (a === 'demo-firstrun') {
    S.firstRun = !S.firstRun;
    S.wizardStep = 0;
    S.wizardToken = '';
    S.wizardAccount = 'pending';
    render();
    return;
  }
  if (a === 'demo-remote') {
    if (S.remoteChange) S.remoteChange = null;
    else {
      S.remoteChange = { at: Date.now() - 60 * 1000, text: 'Локация изменена на Франкфурт' };
      S.locationId = 'de-fra';
      SNAP.journal.unshift({ at: Date.now() - 60 * 1000, kind: 'change', text: 'Локация изменена из CLI', detail: 'Амстердам → Франкфурт' });
      S.lastSync = Date.now();
    }
    render();
    return;
  }

  if (a === 'sheet-backdrop') { if (e.target === t) closeSheet(); return; }
  if (a === 'close-sheet') return closeSheet();
  if (a === 'confirm') {
    const fn = S.pending;
    const guard = S.pendingGuard;
    const rev = S.pendingRev;
    S.pending = null;
    S.pendingGuard = false;
    if (guard && rev !== S.rev) { showConflict(fn); return; }
    if (fn) fn();
    return;
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'loc-search') {
    S.search = e.target.value;
    const list = $('#loc-list');
    if (list) list.innerHTML = locationRows();
  }
  if (e.target.id === 'wiz-token') {
    S.wizardToken = e.target.value;
    const btn = document.querySelector('[data-action="wiz-next"]');
    if (btn) btn.disabled = S.wizardToken.trim().length < 8;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheet();
  if (e.key === 'Enter') {
    if (e.target.id === 'ex-input') addExclusion();
    if (e.target.id === 'wiz-token') wizNext();
  }
});

$('#theme-btn').addEventListener('click', () => {
  S.theme = S.theme === 'auto' ? 'light' : S.theme === 'light' ? 'dark' : 'auto';
  render();
});
$('#session-btn').addEventListener('click', sessionSheet);
$('#demo-toggle').addEventListener('click', (e) => {
  e.stopPropagation();
  const body = $('#demo-body');
  const open = body.hidden;
  body.hidden = !open;
  e.currentTarget.setAttribute('aria-expanded', String(open));
});

/* ---------------- live traffic ---------------- */

setInterval(() => {
  if (!tunnelUp() || !liveData() || S.trafficStall) {
    S.live.rateDown = 0;
    S.live.rateUp = 0;
    return;
  }
  const t = performance.now() / 1000;
  S.live.rateDown = 26 + 10 * Math.sin(t / 7) + 5 * Math.sin(t / 2.3);
  S.live.rateUp = 3.2 + 1.6 * Math.sin(t / 5.1) + 0.8 * Math.sin(t / 1.9);
  S.live.hist.push(S.live.rateDown);
  S.live.hist.shift();
  S.live.down += (S.live.rateDown * 1e6 / 8) * 1.5;
  S.live.up += (S.live.rateUp * 1e6 / 8) * 1.5;
  S.lastSync = Date.now();

  const rd = Math.round(S.live.rateDown);
  const ru = String(Math.round(S.live.rateUp * 10) / 10).replace('.', ',');
  const n1 = $('#t-rate'); if (n1) n1.textContent = rd;
  const n2 = $('#t-up'); if (n2) n2.textContent = ru;
  const n3 = $('#t-down'); if (n3) n3.textContent = fmtBytes(S.live.down);
  const n4 = $('#t-up-total'); if (n4) n4.textContent = fmtBytes(S.live.up);
  const age = $('#sync-age'); if (age) age.textContent = `обновлено ${agoSec(S.lastSync)}`;
  const line = $('#t-line');
  if (line) {
    const h = S.live.hist;
    const max = Math.max(40, ...h);
    const pts = h.map((v, i) => `${(i * 300) / (h.length - 1)},${44 - (v / max) * 38}`).join(' ');
    line.setAttribute('points', pts);
    const area = document.querySelector('.traffic .area');
    if (area) area.setAttribute('d', `M0 44 L ${pts.replace(/ /g, ' L ')} L300 44 Z`);
  }
}, 1500);

/* ---------------- query ---------------- */

(function applyQuery() {
  const q = new URLSearchParams(location.search);
  const v = q.get('view');
  if (v) S.view = v;
  if (['disconnected', 'connecting', 'connected', 'reconnecting'].includes(q.get('phase'))) S.phase = q.get('phase');
  if (q.get('service') === 'down') S.service = 'down';
  if (q.get('stall') === '1') S.trafficStall = true;
  if (q.get('stream') === '1') { S.streamLost = true; S.lastSync = Date.now() - 4 * 60000; }
  if (q.get('offline') === '1') S.offline = true;
  if (q.get('profile') === '1') S.profileError = true;
  if (q.get('expired') === '1') S.accountExpired = true;
  if (['boot', 'off', 'hidden'].includes(q.get('autostart'))) S.autostart = q.get('autostart');
  if (q.get('account') === 'out') S.signedIn = false;
  if (q.get('lan') === '1') S.lan = true;
  if (q.get('writable') === '1') S.controlUntil = Date.now() + CONTROL_MS;
  if (q.get('firstrun') === '1') S.firstRun = true;
  if (q.get('session') === 'expired') S.sessionExpired = true;
  if (q.get('conflict') === '1') S.conflictArmed = true;
  if (q.get('remote') === '1') {
    S.remoteChange = { at: Date.now() - 60 * 1000, text: 'Локация изменена на Франкфурт' };
    S.locationId = 'de-fra';
    SNAP.journal.unshift({ at: Date.now() - 60 * 1000, kind: 'change', text: 'Локация изменена из CLI', detail: 'Амстердам → Франкфурт' });
  }
  if (['auto', 'light', 'dark'].includes(q.get('theme'))) S.theme = q.get('theme');
})();

setInterval(() => {
  if (!S.firstRun && !S.sessionExpired && Date.now() > S.sessionExpiresAt) {
    S.sessionExpired = true;
    closeSheet();
    render();
  }
}, 5000);

render();
