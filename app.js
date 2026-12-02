/* AdGuard VPN — локальный веб-интерфейс. Прототип.
   Только возможности, которые есть в vpn-cli (C++): status, connect, disconnect,
   list-locations, login/logout, license, config, site-exclusions, update, export-logs.
   Всё состояние — мок. */

const SNAP = {
  version: '1.8.3',
  updateVersion: '1.10.0',
  email: 'demo@example.com',
  loginLink: 'https://auth.example/adguard-vpn',
  licenses: {
    premium: { devices: 10, date: '14.03.2027', renews: true },
    free: { devices: 2, trafficLeft: 3, trafficMax: 3 },
  },
  locations: [
    { id: 'de-fra', iso: 'DE', country: 'Германия', city: 'Франкфурт', en: 'Frankfurt', ping: 48, virtual: false },
    { id: 'nl-ams', iso: 'NL', country: 'Нидерланды', city: 'Амстердам', en: 'Amsterdam', ping: 42, virtual: false },
    { id: 'fi-hel', iso: 'FI', country: 'Финляндия', city: 'Хельсинки', en: 'Helsinki', ping: 55, virtual: false },
    { id: 'pl-waw', iso: 'PL', country: 'Польша', city: 'Варшава', en: 'Warsaw', ping: 61, virtual: false },
    { id: 'tr-ist', iso: 'TR', country: 'Турция', city: 'Стамбул', en: 'Istanbul', ping: 74, virtual: false },
    { id: 'kz-ala', iso: 'KZ', country: 'Казахстан', city: 'Алматы', en: 'Almaty', ping: 89, virtual: false },
    { id: 'ae-dxb', iso: 'AE', country: 'ОАЭ', city: 'Дубай', en: 'Dubai', ping: 96, virtual: true },
    { id: 'us-nyc', iso: 'US', country: 'США', city: 'Нью-Йорк', en: 'New York', ping: 128, virtual: false },
    { id: 'jp-tyo', iso: 'JP', country: 'Япония', city: 'Токио', en: 'Tokyo', ping: 164, virtual: false },
    { id: 'sg-sin', iso: 'SG', country: 'Сингапур', city: 'Сингапур', en: 'Singapore', ping: 178, virtual: false },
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
  email: SNAP.email,
  license: 'premium',
  locationId: 'de-fra',
  physicalLocationId: 'de-fra',
  mode: 'tun',                 // tun | socks
  protocol: 'quic',            // auto | http2 | quic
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
  exclusionsMode: 'general',   // general | selective
  ex: {
    general: SNAP.exclusions.general.slice(),
    selective: SNAP.exclusions.selective.slice(),
  },
  earlyAck: false,
  preResolve: false,
  maxQueries: '',
  scannablePorts: '',
  version: SNAP.version,
  updateAvailable: true,
  updateTimer: null,
  dnsWarning: false,
  onboarded: true,
  search: '',
  exDraft: '',
  connectionTimer: null,
  toastTimer: null,
  sheetFocus: null,
  applySheet: null,
  details: { cli: false, advanced: false },
};

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RUSSIAN_PLURALS = new Intl.PluralRules('ru');

const MODE = { tun: 'TUN', socks: 'SOCKS' };
const PROTO = { auto: 'Авто', http2: 'HTTP/2', quic: 'QUIC' };
const ROUTING = { auto: 'Авто', script: 'Скрипт', none: 'Без маршрутов' };
const CHANNEL = { release: 'release', beta: 'beta', nightly: 'nightly' };

const LOCATIONS = [...SNAP.locations].sort((a, b) => a.ping - b.ping);
const SYSTEM_THEME = matchMedia('(prefers-color-scheme: dark)');
const NAV = [
  ['status', 'Статус', 'power'],
  ['locations', 'Локации', 'globe'],
  ['exclusions', 'Исключения', 'list'],
  ['settings', 'Настройки', 'gear'],
  ['account', 'Аккаунт', 'user'],
];
const STATES = {
  disconnected: { label: 'Не подключено', sub: 'Трафик идёт напрямую', action: 'connect' },
  connecting: { label: 'Подключение', sub: () => `Подключаемся в режиме ${MODE[S.mode]}`, action: 'cancel' },
  connected: { label: 'Подключено', sub: () => locationNote(), action: 'disconnect' },
  waitrecovery: { label: 'Связь потеряна', sub: 'Ждём восстановления соединения', action: 'cancel' },
  recovering: { label: 'Переподключение', sub: 'Переподключаемся к локации', action: 'cancel' },
  waitnetwork: { label: 'Нет сети', sub: 'Ждём появления сети', action: 'cancel' },
  unavailable: { label: 'Статус недоступен', sub: 'VPN работает, но сервис не отвечает', action: 'disconnect' },
  starting: { label: 'Запуск', sub: 'VPN поднимается при загрузке', action: 'cancel' },
};
const EXPLANATIONS = {
  general: 'Через VPN идёт всё, кроме списка.',
  selective: 'Через VPN идёт только список.',
};

function loc() {
  return LOCATIONS.find((item) => item.id === S.locationId) || LOCATIONS[0];
}

function locationNote() {
  return `${loc().country} · ${loc().ping} мс`;
}

function socksAddress() {
  const { host, port } = S.socks;
  const address = host.includes(':') && !host.startsWith('[') ? `[${host}]` : host;
  return `${address}:${port}`;
}

function listener() {
  return S.mode === 'tun' ? S.tunName || 'tun0' : socksAddress();
}

function hasTunnel() {
  return S.state !== 'disconnected';
}

function dnsWarning() {
  return S.dnsWarning && S.systemDns && hasTunnel();
}

function showUpdate() {
  return S.updateAvailable && S.version !== SNAP.updateVersion && S.updateTimer === null;
}

function applyTheme() {
  document.documentElement.dataset.theme = S.theme === 'auto'
    ? (SYSTEM_THEME.matches ? 'dark' : 'light')
    : S.theme;
}

function focusKey(element) {
  return element.id || (element.dataset.action ? JSON.stringify(element.dataset) : '');
}

function render() {
  const active = document.activeElement;
  const focus = !$('#sheet').open && active ? focusKey(active) : '';
  const fallback = active?.matches('[data-action="ex-remove"], [data-action="ex-clear"]') ? '#ex-input' : null;
  document.querySelectorAll('[data-details]').forEach((details) => {
    S.details[details.dataset.details] = details.open;
  });
  applyTheme();
  $('#nav').querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-current', S.view === button.dataset.view ? 'page' : 'false');
  });
  $('#view').innerHTML = ({ status: pageStatus, locations: pageLocations, exclusions: pageExclusions,
    settings: pageSettings, account: pageAccount })[S.view]();
  $('#demo-body').innerHTML = renderDemo();
  const label = STATES[S.state].label;
  if ($('#status-live').textContent !== label) $('#status-live').textContent = label;
  if (focus && !active.isConnected) {
    const target = [...document.querySelectorAll('[data-action], input, summary')].find((item) => focusKey(item) === focus);
    (target || (fallback && $(fallback)) || $('[data-action="vpn"]') || $('#view h1'))?.focus({ preventScroll: true });
  }
}

function renderBanners() {
  return `<div class="banners">
    ${showUpdate() ? `<div class="banner info">
      <span class="banner-icon">${icon('arrow', 16)}</span>
      <div><strong>Доступна версия ${SNAP.updateVersion}.</strong> <span class="banner-channel">Канал ${S.channel}.</span></div>
      <button class="banner-action" data-action="update">Обновить</button>
      <p class="banner-note">Обновление прервёт соединение на несколько секунд.</p>
    </div>` : ''}
    ${dnsWarning() ? `<div class="banner warn">
      <span class="banner-icon">${icon('alert', 16)}</span>
      <div><strong>Системный DNS не применился.</strong></div>
    </div>` : ''}
  </div>`;
}

function pageStatus() {
  return `${renderBanners()}<div class="layout">
    <div class="side">${renderHero()}${renderSessionCard()}</div>
    <div class="side">${renderExclusionsCard()}${renderLicenseCard()}${renderCliCard()}</div>
  </div>`;
}

function renderHero() {
  const { label, sub, action } = STATES[S.state];
  const current = loc();
  const buttonLabel = {
    connect: S.email ? 'Подключиться' : 'Войти по ссылке',
    disconnect: 'Отключить',
    cancel: 'Отменить',
  }[action];
  return `<section class="hero" data-state="${S.state}">
    <div class="hero-top"><span class="state-dot" aria-hidden="true"></span><span class="state-label">${label}</span></div>
    <div class="hero-place">
      <h1 tabindex="-1">${S.email ? `${esc(current.city)}${current.virtual ? ' <span class="vtag">Virtual</span>' : ''}` : 'Вход не выполнен'}</h1>
      ${S.email && S.state !== 'connected' ? `<p class="location-note">${locationNote()}</p>` : ''}
      <p>${S.email ? (typeof sub === 'function' ? sub() : sub) : 'Войдите в аккаунт, чтобы подключиться'}</p>
    </div>
    ${S.email ? `<div class="chips">
      <span class="chip">${MODE[S.mode]} · <span class="mono">${esc(listener())}</span></span>
      <span class="chip">${PROTO[S.protocol]}</span>
      ${S.postQuantum ? '<span class="chip">Post-quantum</span>' : ''}
      ${S.state === 'starting' ? '<span class="chip">автозапуск</span>' : ''}
    </div>` : ''}
    <div class="hero-action">
      <button class="btn ${action === 'connect' ? 'btn-primary' : 'btn-ghost'} btn-block" data-action="vpn" ${S.updateTimer !== null ? 'disabled' : ''}>${icon('power', 16)}${S.updateTimer !== null ? 'Обновление…' : buttonLabel}</button>
      ${S.email ? '<button class="btn-quiet text-link" data-action="nav" data-view="locations">Сменить локацию</button>' : ''}
    </div>
  </section>`;
}

function row(label, value) {
  return `<div class="row"><span class="label">${label}</span><span class="value">${value}</span></div>`;
}

function renderSessionCard() {
  return `<section class="card">
    <div class="card-head"><h2>Параметры сессии</h2></div>
    <div class="rows">
      ${row('Режим', `${MODE[S.mode]} · <span class="mono">${esc(listener())}</span>`)}
      ${row('Протокол', PROTO[S.protocol])}
      ${S.mode === 'tun' ? row('Маршрутизация', ROUTING[S.routing]) : ''}
      ${row('DNS', S.dns ? `<span class="mono">${esc(S.dns)}</span>` : 'По умолчанию')}
      ${row('Системный DNS', dnsWarning() ? 'Не применился' : S.systemDns ? 'Включён' : 'Выключен')}
      ${row('Post-quantum', S.postQuantum ? 'Включён' : 'Выключен')}
    </div>
    <details class="cli mobile-only" data-details="cli" ${S.details.cli ? 'open' : ''}>
      <summary id="cli-summary">Вывод <span class="mono">adguardvpn-cli status</span></summary>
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
  const { en, virtual } = loc();
  const city = `${en.toUpperCase()}${virtual ? ' (Virtual)' : ''}`;
  const address = S.mode === 'tun' ? 'running on' : 'listening on';
  const target = `${city} in ${MODE[S.mode]} mode, ${address} ${listener()}`;
  const status = {
    disconnected: 'VPN is disconnected',
    connecting: `Connecting to ${target}`,
    connected: `Connected to ${target}`,
    waitrecovery: 'Connection lost. Waiting to reconnect…',
    recovering: `Reconnecting to ${target}`,
    waitnetwork: 'Network lost. Waiting to connect…',
    unavailable: 'VPN active, but status unavailable',
    starting: 'VPN is starting',
  }[S.state];
  const lines = [status];
  if (S.state === 'connected' && S.exclusionsMode === 'selective') {
    lines.push(`SELECTIVE exclusion mode is used. The tunnel is only active for ${S.ex.selective.length} exclusions`);
  }
  if (dnsWarning()) lines.push('System DNS could not be configured');
  return lines.join('\n');
}

function ruleCount() {
  const n = S.ex[S.exclusionsMode].length;
  const form = { one: 'правило', few: 'правила', many: 'правил' };
  return `${n} ${form[RUSSIAN_PLURALS.select(n)]}`;
}

function renderExclusionsCard() {
  return `<section class="card">
    <div class="card-head"><h2>Исключения</h2><button class="btn-quiet text-link" data-action="nav" data-view="exclusions">Настроить</button></div>
    <div class="rows">
      ${row('Режим', S.exclusionsMode === 'selective' ? 'Выборочный' : 'Общий')}
      ${row('Правила', ruleCount())}
    </div>
    <p class="card-note">${EXPLANATIONS[S.exclusionsMode]}</p>
  </section>`;
}

function licenseBadge() {
  const free = S.license === 'free';
  return `<span class="badge ${free ? 'warn' : 'good'}">${free ? 'Free' : 'Premium'}</span>`;
}

function licenseRows() {
  const lic = SNAP.licenses[S.license];
  return `<div class="rows">
    ${row('Почта', esc(S.email))}
    ${row('Лимит устройств', lic.devices)}
    ${S.license === 'free'
      ? row('Осталось трафика', `${lic.trafficLeft.toLocaleString('ru-RU')} из ${lic.trafficMax} ГБ`)
      : row(lic.renews ? 'Дата продления' : 'Действует до', esc(lic.date))}
  </div>`;
}

function signInCard(message) {
  return `<section class="card">
    <div class="empty"><b>Вход не выполнен</b><p>${message}</p></div>
    <button class="btn btn-primary btn-block" data-action="login">Войти по ссылке</button>
  </section>`;
}

function renderLicenseCard() {
  return `<section class="card">
    <div class="card-head"><h2>Лицензия</h2>${S.email ? licenseBadge() : ''}</div>
    ${S.email ? licenseRows() : '<p class="card-note">Войдите в аккаунт, чтобы посмотреть лицензию.</p>'}
  </section>`;
}

/* ---------------- locations ---------------- */

function pageLocations() {
  if (!S.email) return subhead('Локации') + signInCard('Войдите в аккаунт, чтобы посмотреть список локаций.');
  return `${subhead('Локации')}
    <section class="card locations-card">
      <label class="search">${icon('search', 16)}<input id="loc-search" type="search" aria-label="Поиск по стране или городу" placeholder="Страна или город" value="${esc(S.search)}" autocomplete="off"></label>
      <div class="loc-list" id="loc-list">${locationRows()}</div>
    </section>
    <p class="page-note">Задержка — оценка из списка локаций.</p>`;
}

function locationRows() {
  const q = S.search.trim().toLocaleLowerCase('ru');
  const list = LOCATIONS.filter((l) => `${l.city} ${l.country} ${l.iso} ${l.en}`.toLocaleLowerCase('ru').includes(q));
  if (!list.length) return '<div class="empty" role="status"><b>Локации не найдены</b><p>Попробуйте другую страну или город.</p></div>';
  const fastest = S.locationId === 'fastest';
  return `${q ? '' : `<button class="loc fast" data-action="loc" data-id="fastest" aria-current="${fastest}">
      <span class="iso">${icon('arrow', 15)}</span>
      <span class="loc-main"><b>Самая быстрая</b><span>Выбор по задержке</span></span>
      <span class="ping"><b class="mono">-f</b>${fastest ? '<span>Выбрана</span>' : ''}</span>
    </button>`}
    ${list.map((l) => {
      const selected = l.id === S.locationId;
      return `<button class="loc" data-action="loc" data-id="${l.id}" aria-current="${selected}">
        <span class="iso">${l.iso}</span>
        <span class="loc-main"><b>${esc(l.city)}${l.virtual ? ' <span class="vtag">Virtual</span>' : ''}</b><span>${esc(l.country)}</span></span>
        <span class="ping"><b>${l.ping} мс</b>${selected ? '<span>Выбрана</span>' : ''}</span>
      </button>`;
    }).join('')}`;
}

/* ---------------- exclusions ---------------- */

function pageExclusions() {
  const list = S.ex[S.exclusionsMode];
  const selective = S.exclusionsMode === 'selective';
  const items = list.length
    ? list.map((rule, i) => `<div class="row">
        <span class="rule mono">${esc(rule)}</span>
        <button class="btn-quiet" data-action="ex-remove" data-i="${i}" aria-label="Удалить ${esc(rule)}">Удалить</button>
      </div>`).join('')
    : '<div class="empty"><b>Список пуст</b><p>Добавьте домен, маску или подсеть.</p></div>';
  return `${subhead('Исключения')}
    <section class="card">
      <div class="card-head"><h2>Режим</h2><span class="hint">${ruleCount()}</span></div>
      <div class="seg seg-wide" role="group" aria-label="Режим исключений">
        <button data-action="ex-mode" data-mode="general" aria-pressed="${!selective}">Общий</button>
        <button data-action="ex-mode" data-mode="selective" aria-pressed="${selective}">Выборочный</button>
      </div>
      <p class="card-note">${EXPLANATIONS[S.exclusionsMode]}</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>${selective ? 'Через VPN' : 'Напрямую'}</h2>${list.length ? '<button class="btn-quiet text-link" data-action="ex-clear">Очистить</button>' : ''}</div>
      <div class="rows">${items}</div>
      <form class="add-rule" id="ex-form" data-action="ex-add">
        <label for="ex-input" class="sr-only">Домен, маска или подсеть</label>
        <input id="ex-input" name="rule" placeholder="Домен, маска или подсеть" value="${esc(S.exDraft)}" required autocomplete="off" autocapitalize="off" spellcheck="false">
        <button class="btn btn-primary" type="submit">Добавить</button>
      </form>
    </section>
    <p class="page-note">Списки режимов хранятся отдельно.</p>`;
}

/* ---------------- settings ---------------- */

const EDIT_FIELDS = {
  tunName: { label: 'Имя TUN-интерфейса', note: 'Пустое поле вернёт имя по умолчанию.' },
  boundIf: { label: 'Исходящий интерфейс', note: 'Пустое поле вернёт выбор интерфейса по умолчанию.' },
  dns: { label: 'DNS-сервер', note: 'Пустое поле вернёт DNS-сервер по умолчанию.' },
  socksUser: { label: 'Логин SOCKS', note: 'Пустое поле сбросит логин SOCKS.' },
  maxQueries: { label: 'Максимум запросов pre-resolve', type: 'number' },
  scannablePorts: { label: 'Порты для проверки', note: 'Перечислите порты через запятую. Пустое поле вернёт список по умолчанию.' },
};

function segRow(label, key, values) {
  return `<div class="row">
    <span class="label">${label}</span>
    <span class="seg" role="group" aria-label="${label}">${Object.entries(values).map(([value, text]) =>
      `<button data-action="setting" data-key="${key}" data-value="${value}" aria-pressed="${S[key] === value}">${text}</button>`
    ).join('')}</span>
  </div>`;
}

function switchRow(label, key, hint) {
  return `<div class="row">
    <span class="label">${label}${hint ? `<small>${hint}</small>` : ''}</span>
    <button class="switch" role="switch" aria-checked="${S[key]}" data-action="toggle" data-key="${key}" aria-label="${label}"></button>
  </div>`;
}

function settingValue(key) {
  return key === 'socksUser' ? S.socks.user : S[key];
}

function textRow(key) {
  const { label } = EDIT_FIELDS[key];
  const value = settingValue(key);
  return `<div class="row"><span class="label">${label}</span>
    <button class="btn-quiet text-link ${value && key === 'dns' ? 'mono' : ''}" data-action="edit" data-key="${key}" aria-label="Изменить ${label}">${esc(value || 'По умолчанию')}</button>
  </div>`;
}

function pageSettings() {
  const tun = S.mode === 'tun';
  return `${subhead('Настройки')}
    <section class="card">
      <div class="card-head"><h2>Соединение</h2></div>
      <div class="rows">
        ${segRow('Режим', 'mode', MODE)}
        ${segRow('Протокол', 'protocol', PROTO)}
        ${tun ? segRow('Маршрутизация TUN', 'routing', ROUTING) : ''}
        ${switchRow('Post-quantum', 'postQuantum')}
        ${tun ? textRow('tunName') + switchRow('Использовать готовый TUN', 'tunUseExisting', 'Только Linux') : ''}
        ${textRow('boundIf')}
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h2>Сеть</h2></div>
      <div class="rows">
        ${textRow('dns')}
        ${switchRow('Менять системный DNS', 'systemDns')}
        ${tun ? '' : `<div class="row"><span class="label">SOCKS-хост и порт</span>
          <button class="btn-quiet text-link mono" data-action="edit-socks" aria-label="Изменить SOCKS-хост и порт">${esc(socksAddress())}</button>
        </div>${textRow('socksUser')}`}
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h2>Обновления</h2></div>
      <div class="rows">
        ${segRow('Канал', 'channel', CHANNEL)}
        ${row('Текущая версия', S.version)}
        ${S.updateTimer !== null ? row('Обновление', 'Устанавливается…') : ''}
        ${showUpdate() ? `<div class="row"><span class="label">Доступна версия ${SNAP.updateVersion}</span>
          <button class="btn btn-primary btn-sm" data-action="update">Обновить</button>
        </div>` : ''}
        <div class="row"><button class="btn-quiet text-link" data-action="check-update" ${S.updateTimer !== null ? 'disabled' : ''}>Проверить обновления</button></div>
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h2>Служебное</h2></div>
      <div class="rows">
        ${switchRow('Подробный лог', 'debug')}
        ${switchRow('Уведомления о статусе', 'notifications')}
        ${switchRow('Подсказки после команд', 'hints')}
        ${switchRow('Отчёты о падениях', 'crash')}
        ${switchRow('Анонимная статистика', 'telemetry')}
        <div class="row"><button class="btn-quiet text-link" data-action="export-logs">Выгрузить логи</button></div>
      </div>
    </section>
    <details class="card advanced" data-details="advanced" ${S.details.advanced ? 'open' : ''}>
      <summary id="advanced-summary">Дополнительно</summary>
      <div class="rows">
        ${switchRow('TCP early ACK для исключений', 'earlyAck')}
        ${switchRow('Pre-resolve исключений', 'preResolve')}
        ${textRow('maxQueries')}
        ${textRow('scannablePorts')}
        <div class="row"><button class="btn-quiet text-link" data-action="route-script">Создать скрипт маршрутов</button></div>
      </div>
    </details>`;
}

function pageAccount() {
  if (!S.email) return subhead('Аккаунт') + signInCard('Вход нужен для списка локаций, лицензии и подключения.');
  return `${subhead('Аккаунт')}
    <section class="card">
      <div class="card-head"><h2>Лицензия</h2>${licenseBadge()}</div>
      ${licenseRows()}
      <button class="btn btn-danger btn-block account-logout" data-action="logout">Выйти</button>
    </section>`;
}

function subhead(title) {
  return `<div class="subhead"><h1 tabindex="-1">${title}</h1></div>`;
}

/* ---------------- demo ---------------- */

function demoButton(action, label, selected, value = '') {
  return `<button class="demo-chip" data-action="${action}" data-value="${value}" aria-pressed="${selected}">${label}</button>`;
}

function renderDemo() {
  const themes = { auto: 'Системная', light: 'Светлая', dark: 'Тёмная' };
  return `
    <div class="demo-group"><span>Состояние соединения</span>
      <div class="demo-chips">${Object.entries(STATES).map(([state, { label }]) =>
        demoButton('demo-state', label, S.state === state, state)).join('')}</div>
    </div>
    <div class="demo-group"><span>Аккаунт и лицензия</span>
      <div class="demo-chips">
        ${demoButton('demo-account', 'Вход есть', Boolean(S.email), 'in')}
        ${demoButton('demo-account', 'Без входа', !S.email, 'out')}
        ${demoButton('demo-license', 'Premium', S.license === 'premium', 'premium')}
        ${demoButton('demo-license', 'Free', S.license === 'free', 'free')}
      </div>
    </div>
    <div class="demo-group"><span>Условия</span>
      <div class="demo-chips">
        ${demoButton('demo-virtual', 'Виртуальная локация', Boolean(loc().virtual))}
        ${demoButton('demo-update', 'Обновление', showUpdate())}
        ${demoButton('demo-dns', 'Предупреждение DNS', S.dnsWarning)}
        ${demoButton('demo-onboard', 'Первый запуск', !S.onboarded)}
      </div>
    </div>
    <div class="demo-group"><span>Тема</span>
      <div class="demo-chips">${Object.entries(themes).map(([theme, label]) =>
        demoButton('demo-theme', label, S.theme === theme, theme)).join('')}</div>
    </div>`;
}

/* ---------------- sheet and feedback ---------------- */

function icon(name, size = 18) {
  const p = {
    power: '<path d="M12 3v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6.2 6.6a8 8 0 1 0 11.6 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    globe: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M3.5 12h17M12 3.5c2.4 2.6 3.6 5.4 3.6 8.5s-1.2 5.9-3.6 8.5c-2.4-2.6-3.6-5.4-3.6-8.5S9.6 6.1 12 3.5Z" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    list: '<path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    gear: '<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    user: '<circle cx="12" cy="8.5" r="3.6" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M5 19.5c.9-3.3 3.6-5 7-5s6.1 1.7 7 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/>',
    search: '<circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    alert: '<path d="M12 3.7 21 19.5H3L12 3.7Z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/><path d="M12 9v4.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.4" r="1" fill="currentColor"/>',
    arrow: '<path d="M12 19V5m0 0-6 6m6-6 6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  }[name] || '';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${p}</svg>`;
}

function openSheet({ title, body, confirm, danger = false, apply }) {
  const sheet = $('#sheet');
  if (sheet.open) return;
  S.sheetFocus = document.activeElement;
  sheet.innerHTML = `<form id="sheet-form" data-action="sheet-submit">
    <div class="sheet-handle" aria-hidden="true"></div>
    <h2 id="sheet-title" tabindex="-1">${esc(title)}</h2>
    ${body}
    <div class="sheet-actions">
      <button class="btn btn-ghost" type="button" data-action="close-sheet">Отмена</button>
      <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" type="submit">${confirm}</button>
    </div>
  </form>`;
  S.applySheet = apply;
  sheet.showModal();
  (sheet.querySelector('input:not([readonly])') || $('#sheet-title')).focus();
}

function closeSheet() {
  const sheet = $('#sheet');
  if (!sheet.open) return;
  const feedback = $('#toast-root');
  if (feedback.parentElement === sheet) {
    feedback.replaceChildren();
    document.body.append(feedback);
  }
  sheet.close();
  sheet.innerHTML = '';
  S.applySheet = null;
  const previous = S.sheetFocus;
  const focus = previous && focusKey(previous);
  const replacement = focus && [...document.querySelectorAll('[data-action], input, summary')].find((item) => focusKey(item) === focus);
  (previous?.isConnected ? previous : replacement || $('#view h1'))?.focus({ preventScroll: true });
  S.sheetFocus = null;
}

function confirmation(title, message, confirm, action, danger = false) {
  openSheet({
    title,
    body: `<p>${message}</p>`,
    confirm,
    danger,
    apply() {
      closeSheet();
      action();
    },
  });
}

function toast(message) {
  const root = $('#toast-root');
  const item = document.createElement('div');
  item.className = 'toast';
  item.textContent = message;
  const sheet = $('#sheet');
  const destination = sheet.open ? sheet : document.body;
  if (root.parentElement !== destination) destination.append(root);
  root.replaceChildren(item);
  clearTimeout(S.toastTimer);
  S.toastTimer = setTimeout(() => root.replaceChildren(), 2600);
}

function applyChange() {
  render();
  toast('Применено');
}

async function copyLink() {
  const input = $('#login-link');
  try {
    await navigator.clipboard.writeText(input.value);
    toast('Ссылка скопирована');
  } catch {
    input.select();
    if (document.execCommand('copy')) toast('Ссылка скопирована');
    else toast('Ссылка выделена. Скопируйте её вручную');
  }
}

/* ---------------- connection and account ---------------- */

function login() {
  openSheet({
    title: 'Вход по ссылке',
    body: `<div class="field">
        <label for="login-link">Демо-ссылка на страницу авторизации</label>
        <input id="login-link" class="mono" readonly value="${SNAP.loginLink}">
      </div>
      <button class="btn-quiet text-link" type="button" data-action="copy">Скопировать ссылку</button>
      <p class="login-wait"><span class="spinner" aria-hidden="true"></span>Ожидаем подтверждения…</p>`,
    confirm: 'Я подтвердил',
    apply() {
      closeSheet();
      S.email = SNAP.email;
      render();
      toast('Вход выполнен');
    },
  });
}

function logout() {
  confirmation('Выйти из аккаунта?', 'Выход отключит туннель.', 'Выйти', () => {
    cancelConnection();
    S.email = null;
    S.state = 'disconnected';
    S.search = '';
    render();
    toast('Вы вышли из аккаунта');
  }, true);
}

function cancelConnection() {
  clearTimeout(S.connectionTimer);
  S.connectionTimer = null;
}

function startConnection() {
  cancelConnection();
  S.state = 'connecting';
  S.connectionTimer = setTimeout(() => {
    S.connectionTimer = null;
    S.state = 'connected';
    render();
  }, 1100);
  render();
}

function onboarding() {
  openSheet({
    title: 'Первое подключение',
    body: `<div class="rows onboarding">
      <div class="row">
        <span class="label">Ставить маршруты в TUN по умолчанию?</span>
        <span class="seg" role="group" aria-label="Маршруты в TUN по умолчанию">
          <button type="button" data-action="ob-routing" data-value="auto" aria-pressed="true">Да</button>
          <button type="button" data-action="ob-routing" data-value="none" aria-pressed="false">Нет</button>
        </span>
      </div>
      <div class="row"><span class="label">Разрешить менять системный DNS?</span>
        <button type="button" class="switch" role="switch" aria-checked="true" data-action="ob-toggle" id="ob-dns" aria-label="Разрешить менять системный DNS"></button>
      </div>
      <div class="row"><span class="label">Собирать отчёты о падениях и анонимную статистику?</span>
        <button type="button" class="switch" role="switch" aria-checked="false" data-action="ob-toggle" id="ob-telemetry" aria-label="Собирать отчёты о падениях и анонимную статистику"></button>
      </div>
    </div>`,
    confirm: 'Подключиться',
    apply() {
      S.routing = $('[data-action="ob-routing"][aria-pressed="true"]').dataset.value;
      S.systemDns = $('#ob-dns').getAttribute('aria-checked') === 'true';
      S.crash = S.telemetry = $('#ob-telemetry').getAttribute('aria-checked') === 'true';
      S.onboarded = true;
      closeSheet();
      startConnection();
    },
  });
}

function vpnAction() {
  if (S.updateTimer !== null) return;
  if (!S.email) return login();
  if (hasTunnel()) {
    cancelConnection();
    S.state = 'disconnected';
    render();
  } else if (!S.onboarded) {
    onboarding();
  } else {
    startConnection();
  }
}

function setLocation(id) {
  S.locationId = id;
  if (!loc().virtual) S.physicalLocationId = id;
}

function selectLocation(id) {
  if (id === S.locationId || S.updateTimer !== null) return;
  if (!hasTunnel()) {
    setLocation(id);
    return applyChange();
  }
  confirmation('Сменить локацию?', 'Соединение будет перезапущено.', 'Сменить', () => {
    setLocation(id);
    S.view = 'status';
    startConnection();
    $('[data-action="vpn"]').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });
}

function changeSetting(key, value) {
  if (S[key] === value) return;
  if ((key === 'mode' || key === 'protocol') && hasTunnel()) {
    if (S.updateTimer !== null) return;
    return confirmation(key === 'mode' ? 'Сменить режим?' : 'Сменить протокол?',
      'Соединение будет перезапущено.', 'Применить', () => {
        S[key] = value;
        startConnection();
        toast('Применено');
      });
  }
  S[key] = value;
  applyChange();
}

function editText(key) {
  const { label, note, type = 'text' } = EDIT_FIELDS[key];
  openSheet({
    title: label,
    body: `<div class="field">
      <label for="edit-value">Значение</label>
      <input id="edit-value" type="${type}" ${type === 'number' ? 'min="0" step="1"' : ''}
        value="${esc(settingValue(key))}" placeholder="По умолчанию">
    </div>${note ? `<p class="note">${note}</p>` : ''}`,
    confirm: 'Сохранить',
    apply() {
      const input = $('#edit-value');
      const value = input.value.trim();
      if (key === 'scannablePorts' && value && !value.split(',').every((port) => validPort(port.trim()))) {
        input.setCustomValidity('Введите порты от 1 до 65535 через запятую.');
        return input.reportValidity();
      }
      if (key === 'socksUser') S.socks.user = value;
      else S[key] = value;
      closeSheet();
      applyChange();
    },
  });
}

function validPort(value) {
  return /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 65535;
}

function editSocks() {
  openSheet({
    title: 'SOCKS-хост и порт',
    body: `<div class="field"><label for="socks-host">Хост</label>
      <input id="socks-host" value="${esc(S.socks.host)}" placeholder="127.0.0.1" spellcheck="false"></div>
    <div class="field"><label for="socks-port">Порт</label>
      <input id="socks-port" type="number" min="1" max="65535" step="1" value="${S.socks.port}" placeholder="1080"></div>`,
    confirm: 'Сохранить',
    apply() {
      S.socks.host = $('#socks-host').value.trim() || '127.0.0.1';
      S.socks.port = $('#socks-port').valueAsNumber || 1080;
      closeSheet();
      applyChange();
    },
  });
}

function updateApp() {
  if (!showUpdate()) return;
  confirmation(`Обновить до ${SNAP.updateVersion}?`, 'Обновление прервёт соединение на несколько секунд.', 'Обновить', () => {
    const resume = hasTunnel() && S.email;
    cancelConnection();
    if (resume) {
      S.state = 'connecting';
      S.view = 'status';
    }
    S.updateTimer = setTimeout(() => {
      S.updateTimer = null;
      S.version = SNAP.updateVersion;
      S.updateAvailable = false;
      if (resume && S.email && S.state === 'connecting') S.state = 'connected';
      render();
      toast(`Обновлено до ${S.version}`);
    }, 1400);
    render();
    if (resume) {
      $('#view h1').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  });
}

function checkUpdate() {
  toast(showUpdate() ? `Доступна версия ${SNAP.updateVersion}` : 'Обновлений нет');
}

function addExclusion() {
  const input = $('#ex-input');
  const value = input.value.trim();
  const rules = S.ex[S.exclusionsMode];
  if (!value || /\s|:\/\//.test(value) || rules.includes(value)) {
    input.setCustomValidity(rules.includes(value) ? 'Это правило уже есть в списке.' : 'Введите домен, маску или подсеть.');
    return input.reportValidity();
  }
  rules.push(value);
  S.exDraft = '';
  applyChange();
  $('#ex-input').focus();
}

function setDemoState(state) {
  cancelConnection();
  if (state !== 'disconnected') S.email = SNAP.email;
  S.state = state;
}

function showView(view) {
  if (S.view === view) return;
  S.view = view;
  render();
  $('#view h1')?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

/* ---------------- delegated events ---------------- */

const ACTIONS = {
  nav: ({ dataset }) => showView(dataset.view),
  vpn: vpnAction,
  login,
  logout,
  loc: ({ dataset }) => selectLocation(dataset.id),
  setting: ({ dataset }) => changeSetting(dataset.key, dataset.value),
  toggle({ dataset }) {
    S[dataset.key] = !S[dataset.key];
    applyChange();
  },
  edit: ({ dataset }) => editText(dataset.key),
  'edit-socks': editSocks,
  update: updateApp,
  'check-update': checkUpdate,
  'export-logs': () => toast('Демо · архив логов выгружен'),
  'route-script': () => toast('Демо · скрипт маршрутов создан'),
  'close-sheet': closeSheet,
  copy: copyLink,
  'ex-mode'({ dataset }) {
    if (S.exclusionsMode === dataset.mode) return;
    S.exclusionsMode = dataset.mode;
    S.exDraft = '';
    applyChange();
  },
  'ex-remove'({ dataset }) {
    S.ex[S.exclusionsMode].splice(Number(dataset.i), 1);
    applyChange();
  },
  'ex-clear'() {
    confirmation('Очистить список?', 'Все правила этого режима будут удалены.', 'Очистить', () => {
      S.ex[S.exclusionsMode].length = 0;
      applyChange();
      $('#ex-input').focus();
    }, true);
  },
  'ob-routing'(button) {
    document.querySelectorAll('[data-action="ob-routing"]').forEach((item) => {
      item.setAttribute('aria-pressed', String(button === item));
    });
  },
  'ob-toggle'(button) {
    button.setAttribute('aria-checked', String(button.getAttribute('aria-checked') !== 'true'));
  },
  'demo-state'({ dataset }) {
    setDemoState(dataset.value);
    render();
  },
  'demo-account'({ dataset }) {
    S.email = dataset.value === 'in' ? SNAP.email : null;
    if (!S.email) setDemoState('disconnected');
    render();
  },
  'demo-license'({ dataset }) {
    S.license = dataset.value;
    render();
  },
  'demo-virtual'() {
    setLocation(loc().virtual ? S.physicalLocationId : 'ae-dxb');
    render();
  },
  'demo-update'() {
    if (S.updateTimer !== null) return;
    S.updateAvailable = !showUpdate();
    if (S.updateAvailable) S.version = SNAP.version;
    render();
  },
  'demo-dns'() {
    S.dnsWarning = !S.dnsWarning;
    if (S.dnsWarning) {
      S.systemDns = true;
      if (!hasTunnel()) setDemoState('connected');
    }
    render();
  },
  'demo-onboard'() {
    S.onboarded = !S.onboarded;
    if (!S.onboarded) setDemoState('disconnected');
    render();
  },
  'demo-theme'({ dataset }) {
    S.theme = dataset.value;
    render();
  },
};

document.addEventListener('click', (event) => {
  const control = event.target.closest('button[data-action]');
  if (control) ACTIONS[control.dataset.action]?.(control);
});

document.addEventListener('submit', (event) => {
  if (event.target.dataset.action === 'ex-add') {
    event.preventDefault();
    addExclusion();
  }
  if (event.target.dataset.action === 'sheet-submit') {
    event.preventDefault();
    S.applySheet?.();
  }
});

document.addEventListener('input', ({ target }) => {
  if (target.id === 'loc-search') {
    S.search = target.value;
    $('#loc-list').innerHTML = locationRows();
  }
  if (target.id === 'ex-input') {
    S.exDraft = target.value;
    target.setCustomValidity('');
  }
  if (target.id === 'edit-value') target.setCustomValidity('');
});

$('#sheet').addEventListener('cancel', (event) => {
  event.preventDefault();
  closeSheet();
});

$('#sheet').addEventListener('click', (event) => {
  const sheet = event.currentTarget;
  if (event.target !== sheet) return;
  const { left, right, top, bottom } = sheet.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) closeSheet();
});

SYSTEM_THEME.addEventListener('change', applyTheme);

function applyQuery() {
  const q = new URLSearchParams(location.search);
  const state = q.get('state');
  const theme = q.get('theme');
  const view = q.get('view');
  if (Object.hasOwn(STATES, state)) S.state = state;
  if (NAV.some(([id]) => id === view)) S.view = view;
  if (['auto', 'light', 'dark'].includes(theme)) S.theme = theme;
  if (q.get('account') === 'out') {
    S.email = null;
    S.state = 'disconnected';
  }
  if (q.get('free') === '1') S.license = 'free';
  if (q.get('virtual') === '1') setLocation('ae-dxb');
  if (q.get('update') === '0') S.updateAvailable = false;
  if (q.get('dns') === '1') S.dnsWarning = true;
  if (q.get('mode') === 'socks') S.mode = 'socks';
  S.onboarded = q.has('onboard') ? q.get('onboard') === '1' : hasTunnel();
}

$('#nav').innerHTML = NAV.map(([id, label, image]) =>
  `<button class="nav-item" data-action="nav" data-view="${id}">${icon(image, 20)}<span>${label}</span></button>`
).join('');
applyQuery();
render();
