/* ==========================================================================
   Новогоднее оформление «Планера» — необязательный слой.

   Всё состояние живёт в ОТДЕЛЬНОМ ключе localStorage (planner.xmas.v1),
   поэтому экспорт и импорт JSON планера оформление с собой не тащат.

   Что внутри: ёлка в сайдбаре (4 варианта по дате), подарки под ней,
   гирлянда с режимами, цвет огней, снег, акценты в календарях и строка
   «до Нового года». Выключение — в «Настройках» → «Оформление», либо
   автоматически вне сезона (15 января — 14 ноября).
   ========================================================================== */

const XMAS_KEY = 'planner.xmas.v1';
const XMAS_CUTOFF = '01-14'; /* последний день сезона по умолчанию */

/** Режимы гирлянды: порядок = порядок перебора по клику на звезду. */
const XMAS_GARLANDS = ['steady', 'blink', 'wave', 'alternate', 'multicolor'];
const XMAS_GARLAND_LABELS = {
  steady: 'Спокойно',
  blink: 'Медленное мерцание',
  wave: 'Бегущая волна',
  alternate: 'Попеременное',
  multicolor: 'Разноцветное переливание'
};

/** Цвет огней — параметр в настройках. */
const XMAS_LIGHTS = ['warm', 'cold', 'multi'];
const XMAS_LIGHT_LABELS = { warm: 'Тёплый', cold: 'Холодный', multi: 'Разноцветный' };
const XMAS_LIGHT_FILL = { warm: '#ffc964', cold: '#d9ecff' };

/** Палитра шариков: они всегда разноцветные. */
const XMAS_BAUBLE_COLORS = ['#e8483f', '#f7b731', '#3f8ce8', '#3fbf7f', '#b566e8', '#ff7a45'];

const XMAS_VIEW_W = 156;
const XMAS_VIEW_H = 262;

/* --------------------------- Четыре ёлки -------------------------------- */
/* tiers: ярусы — y (верх), w (ширина низа), h (высота), гapы между ярусами дают объём.
   snow: 0 — без снега, 1 — снег на верхушках, 2 — снежная крона (белый градиент). */
const XMAS_TREES = {
  1: {
    name: 'Ель',
    snow: 1,
    apexHalf: 0.17,
    notches: 8,
    tiers: [{ y: 26, w: 62, h: 48 }, { y: 68, w: 94, h: 56 }, { y: 116, w: 128, h: 62 }],
    trunk: { w: 15, h: 36 },
    baubles: [{ x: -0.3, y: 66, r: 6 }, { x: 0.28, y: 58, r: 5.4 }, { x: 0, y: 92, r: 6.4 }, { x: -0.36, y: 118, r: 5.8 }, { x: 0.34, y: 132, r: 6.2 }, { x: 0.02, y: 148, r: 6.6 }]
  },
  2: {
    name: 'Ель в снегу',
    snow: 2,
    apexHalf: 0.19,
    notches: 8,
    tiers: [{ y: 22, w: 58, h: 48 }, { y: 62, w: 90, h: 54 }, { y: 108, w: 124, h: 60 }],
    trunk: { w: 14, h: 32 },
    baubles: [{ x: -0.26, y: 62, r: 5.6 }, { x: 0.3, y: 74, r: 6.2 }, { x: -0.34, y: 112, r: 5.8 }, { x: 0.3, y: 122, r: 6.4 }, { x: 0, y: 140, r: 5.4 }]
  },
  3: {
    name: 'Сосна',
    snow: 1,
    apexHalf: 0.21,
    notches: 6,
    tiers: [{ y: 30, w: 46, h: 40 }, { y: 80, w: 78, h: 44 }, { y: 130, w: 112, h: 50 }],
    trunk: { w: 17, h: 46 },
    baubles: [{ x: -0.24, y: 76, r: 5.6 }, { x: 0.26, y: 90, r: 6 }, { x: -0.3, y: 138, r: 6.2 }, { x: 0.32, y: 152, r: 5.6 }]
  },
  4: {
    name: 'Нарядная',
    snow: 1,
    apexHalf: 0.18,
    notches: 7,
    tiers: [{ y: 20, w: 66, h: 50 }, { y: 64, w: 102, h: 56 }, { y: 112, w: 138, h: 64 }],
    trunk: { w: 15, h: 32 },
    baubles: [
      { x: -0.3, y: 62, r: 7 }, { x: 0.3, y: 54, r: 6.4 }, { x: 0.02, y: 84, r: 6.8 },
      { x: -0.36, y: 110, r: 6.6 }, { x: 0.36, y: 118, r: 7 }, { x: -0.16, y: 146, r: 7 },
      { x: 0.18, y: 158, r: 6.4 }, { x: 0.02, y: 176, r: 6.8 }
    ]
  }
};

/* ------------------------- Подарки под ёлкой ---------------------------- */
/* Шесть разных коробок: размеры, цвета, банты и ленты. */
const XMAS_GIFTS = [
  { w: 40, h: 30, box: '#c0392b', lid: '#e74c3c', ribbon: '#f6d365', bow: 'left', dots: false },
  { w: 28, h: 38, box: '#2b6cb0', lid: '#3182ce', ribbon: '#ffffff', bow: 'top', dots: false },
  { w: 46, h: 26, box: '#2f855a', lid: '#38a169', ribbon: '#ffe066', bow: 'double', dots: true },
  { w: 33, h: 33, box: '#805ad5', lid: '#9f7aea', ribbon: '#fdf6b2', bow: 'top', dots: true },
  { w: 24, h: 24, box: '#d69e2e', lid: '#ecc94b', ribbon: '#7b341e', bow: 'left', dots: false },
  { w: 42, h: 32, box: '#0987a0', lid: '#22b8cf', ribbon: '#ffffff', bow: 'double', dots: false }
];

/* ------------------------- Хранилище оформления ------------------------- */

function xmasDefaults() {
  return { manual: false, on: true, garland: 'steady', lights: 'warm' };
}

function xmasLoad() {
  const base = xmasDefaults();
  try {
    const raw = window.localStorage.getItem(XMAS_KEY);
    if (!raw) return base;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return base;
    return {
      manual: data.manual === true,
      on: data.on !== false,
      garland: XMAS_GARLANDS.indexOf(data.garland) >= 0 ? data.garland : base.garland,
      lights: XMAS_LIGHTS.indexOf(data.lights) >= 0 ? data.lights : base.lights
    };
  } catch (error) {
    return base;
  }
}

function xmasSave(patch) {
  const next = Object.assign(xmasLoad(), patch || {});
  try {
    window.localStorage.setItem(XMAS_KEY, JSON.stringify(next));
  } catch (error) {
    /* хранилище недоступно — оформление просто не запомнится */
  }
  return next;
}

/* ----------------------------- Дата и режим ----------------------------- */

function xmasTodayISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

/** Сезон: с 15 ноября по 14 января. */
function xmasSeasonRange(iso) {
  const md = String(iso || xmasTodayISO()).slice(5);
  return md >= '11-15' || md <= XMAS_CUTOFF;
}

/** Вне сезона новогоднее включается только вручную. */
function xmasAutoOff(iso) {
  return !xmasSeasonRange(iso);
}

function xmasActive() {
  const cfg = xmasLoad();
  if (cfg.manual) return cfg.on;
  return !xmasAutoOff(xmasTodayISO());
}

/** Вариант ёлки по дате: 31.12 и 01.01 — 4 (нарядная), иначе 1..3. */
function xmasVariantForDate(iso) {
  const md = String(iso).slice(5);
  if (md === '12-31' || md === '01-01') return 4;
  const day = Number(String(iso).slice(8, 10));
  const month = Number(String(iso).slice(5, 7));
  return ((day + month * 31) % 3) + 1;
}

/** Зимние акценты рядом с числами: 31.12, 01.01, 07.01. */
function xmasMarkForDate(iso) {
  const md = String(iso).slice(5);
  if (md === '12-31' || md === '01-01') return 'star';
  if (md === '01-07') return 'snow';
  return '';
}

/** Разметка акцента для клетки календаря (пусто — если акцента нет). */
function xmasMarkHtml(iso) {
  if (!xmasActive() || !iso) return '';
  const kind = xmasMarkForDate(iso);
  if (!kind) return '';
  return '<span class="xmas-mark xmas-mark-' + kind + '" aria-hidden="true">' + (kind === 'star' ? '\u2605' : '\u2744') + '</span>';
}

function xmasDaysWord(n) {
  const tail = n % 100;
  if (tail >= 11 && tail <= 14) return 'дней';
  const last = n % 10;
  if (last === 1) return 'день';
  if (last >= 2 && last <= 4) return 'дня';
  return 'дней';
}

/** Строка для панели «Сегодня» (пустая — когда её не показывать). */
function xmasTodayNote(iso) {
  const value = iso || xmasTodayISO();
  const md = String(value).slice(5);
  if (md >= '01-01' && md <= XMAS_CUTOFF) return 'С Новым годом!';
  if (md >= '11-15' && md <= '12-30') {
    const target = new Date(Number(String(value).slice(0, 4)), 11, 31);
    const now = new Date(String(value) + 'T00:00:00');
    const days = Math.round((target - now) / 86400000);
    if (days > 0) return 'До Нового года осталось ' + days + ' ' + xmasDaysWord(days);
  }
  return '';
}

/* ------------------------- Детерминированный выбор ---------------------- */

/** Простой генератор по строке даты: один и тот же день — один и тот же набор. */
function xmasSeed(iso) {
  let h = 2166136261;
  const text = String(iso);
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function xmasRandom(seed) {
  let state = seed || 1;
  return function next() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** План подарков на дату: от трёх до пяти, часть за ёлкой, часть перед ней. */
function xmasGiftPlan(iso) {
  const rnd = xmasRandom(xmasSeed('gifts-' + iso));
  const count = 3 + Math.floor(rnd() * 3); /* 3..5 */
  const plan = [];
  const step = XMAS_VIEW_W / (count + 1);
  for (let i = 0; i < count; i++) {
    const kind = Math.floor(rnd() * XMAS_GIFTS.length);
    const jitter = (rnd() - 0.5) * step * 0.4;
    plan.push({
      kind,
      x: Math.round(step * (i + 1) + jitter),
      front: rnd() > 0.55,
      flip: rnd() > 0.5
    });
  }
  plan.sort((a, b) => a.x - b.x);
  return plan;
}

/* ------------------------------- Рисование ------------------------------ */

function xmasTierPath(cx, tier, apexHalf, notches) {
  const left = cx - tier.w / 2;
  const right = cx + tier.w / 2;
  const bottom = tier.y + tier.h;
  const step = tier.w / notches;
  let d = 'M' + left.toFixed(1) + ' ' + bottom.toFixed(1);
  d += ' L' + (cx - tier.w * apexHalf).toFixed(1) + ' ' + tier.y.toFixed(1);
  d += ' L' + (cx + tier.w * apexHalf).toFixed(1) + ' ' + tier.y.toFixed(1);
  d += ' L' + right.toFixed(1) + ' ' + bottom.toFixed(1);
  for (let i = 0; i < notches; i++) {
    const up = right - step * (i + 0.5);
    const down = right - step * (i + 1);
    d += ' L' + up.toFixed(1) + ' ' + (bottom - tier.h * 0.15).toFixed(1);
    if (i < notches - 1) d += ' L' + down.toFixed(1) + ' ' + bottom.toFixed(1);
  }
  return d + ' Z';
}

function xmasStarPath(cx, cy, r) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.44;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    d += (i === 0 ? 'M' : 'L') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1);
  }
  return d + ' Z';
}

/** Огни на ярусах: цвет зависит от настройки «Цвет огней». */
function xmasLightColor(lights, index) {
  if (lights === 'multi') return 'hsl(' + Math.round((index * 47) % 360) + ' 88% 62%)';
  return XMAS_LIGHT_FILL[lights] || XMAS_LIGHT_FILL.warm;
}

/** Подарок: коробка, крышка, лента, бант и мелкий рисунок. */
function xmasGiftSvg(gift, x, y, flip) {
  const g = XMAS_GIFTS[gift] || XMAS_GIFTS[0];
  const left = x - g.w / 2;
  const top = y - g.h;
  const lidH = Math.max(6, g.h * 0.26);
  const ribbonW = Math.max(4, g.w * 0.13);
  const bowX = flip ? left + g.w * 0.3 : left + g.w * 0.7;
  let out = '<g class="xmas-gift">';
  out += '<rect x="' + left + '" y="' + top + '" width="' + g.w + '" height="' + g.h + '" rx="3" fill="' + g.box + '"/>';
  out += '<rect x="' + left + '" y="' + top + '" width="' + g.w + '" height="' + lidH + '" rx="3" fill="' + g.lid + '"/>';
  out += '<rect x="' + (x - ribbonW / 2) + '" y="' + top + '" width="' + ribbonW + '" height="' + g.h + '" fill="' + g.ribbon + '" opacity="0.9"/>';
  out += '<rect x="' + left + '" y="' + (top + lidH) + '" width="' + g.w + '" height="' + Math.max(3, g.h * 0.12) + '" fill="' + g.ribbon + '" opacity="0.85"/>';
  if (g.dots) {
    out += '<circle cx="' + (left + g.w * 0.22).toFixed(1) + '" cy="' + (top + g.h * 0.62).toFixed(1) + '" r="2" fill="' + g.ribbon + '"/>';
    out += '<circle cx="' + (left + g.w * 0.78).toFixed(1) + '" cy="' + (top + g.h * 0.68).toFixed(1) + '" r="2" fill="' + g.ribbon + '"/>';
  }
  const bowR = Math.max(4, g.w * 0.13);
  if (g.bow === 'double') {
    out += '<circle cx="' + (bowX - bowR * 1.1).toFixed(1) + '" cy="' + (top - bowR * 0.5).toFixed(1) + '" r="' + bowR.toFixed(1) + '" fill="' + g.ribbon + '"/>';
    out += '<circle cx="' + (bowX + bowR * 1.1).toFixed(1) + '" cy="' + (top - bowR * 0.5).toFixed(1) + '" r="' + bowR.toFixed(1) + '" fill="' + g.ribbon + '"/>';
  } else if (g.bow === 'top') {
    out += '<circle cx="' + bowX.toFixed(1) + '" cy="' + (top - bowR * 0.6).toFixed(1) + '" r="' + (bowR * 1.2).toFixed(1) + '" fill="' + g.ribbon + '"/>';
  } else {
    out += '<path d="M' + (bowX - bowR * 1.6).toFixed(1) + ' ' + (top - bowR * 0.2).toFixed(1)
      + ' q' + (bowR * 1.2).toFixed(1) + ' -' + (bowR * 1.6).toFixed(1) + ' ' + (bowR * 3.2).toFixed(1) + ' 0'
      + ' q-' + (bowR * 1.6).toFixed(1) + ' ' + (bowR * 0.9).toFixed(1) + ' -' + (bowR * 3.2).toFixed(1) + ' 0 Z" fill="' + g.ribbon + '"/>';
  }
  out += '</g>';
  return out;
}

/** Полная картинка: подарки за ёлкой, сама ёлка, подарки перед ней. */
function xmasTreeSvg(variant, iso, lights) {
  const cfg = XMAS_TREES[variant] || XMAS_TREES[1];
  const cx = XMAS_VIEW_W / 2;
  const last = cfg.tiers[cfg.tiers.length - 1];
  const groundY = XMAS_VIEW_H - 6;
  const trunkTop = last.y + last.h - 6;
  const lightMode = XMAS_LIGHTS.indexOf(lights) >= 0 ? lights : 'warm';
  const plan = xmasGiftPlan(iso || xmasTodayISO());

  const behind = plan.filter((g) => !g.front).map((g) => xmasGiftSvg(g.kind, g.x, groundY, g.flip)).join('');
  const front = plan.filter((g) => g.front).map((g) => xmasGiftSvg(g.kind, g.x, groundY, g.flip)).join('');

  let tiers = '';
  let caps = '';
  let dots = '';
  let bulbs = 0;
  cfg.tiers.forEach((tier) => {
    tiers += '<path d="' + xmasTierPath(cx, tier, cfg.apexHalf, cfg.notches) + '" fill="url(#xmBody' + cfg.snow + ')"/>';
    if (cfg.snow > 0) {
      caps += '<path d="M' + (cx - tier.w * (cfg.snow === 2 ? 0.28 : 0.22)).toFixed(1) + ' ' + tier.y.toFixed(1)
        + ' Q' + cx.toFixed(1) + ' ' + (tier.y - (cfg.snow === 2 ? 11 : 7)).toFixed(1) + ' '
        + (cx + tier.w * (cfg.snow === 2 ? 0.28 : 0.22)).toFixed(1) + ' ' + tier.y.toFixed(1) + ' Z" fill="var(--xm-snow)"/>';
    }
    const count = Math.max(4, Math.round(tier.w / 19));
    for (let i = 0; i < count; i++) {
      const t = (i / (count - 1)) * 2 - 1;
      const x = cx + t * tier.w * 0.34;
      const y = tier.y + tier.h * 0.6 + Math.abs(t) * tier.h * 0.14;
      dots += '<circle class="xmas-tdot" style="--i:' + bulbs + ';--dot:' + xmasLightColor(lightMode, bulbs) + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.1"/>';
      bulbs += 1;
    }
  });

  let baubles = '';
  cfg.baubles.forEach((b, i) => {
    const x = cx + b.x * last.w * 0.5;
    const color = XMAS_BAUBLE_COLORS[i % XMAS_BAUBLE_COLORS.length];
    baubles += '<circle class="xmas-bauble" cx="' + x.toFixed(1) + '" cy="' + b.y.toFixed(1) + '" r="' + b.r + '" fill="' + color + '"/>'
      + '<circle class="xmas-bauble-shine" cx="' + (x - b.r * 0.32).toFixed(1) + '" cy="' + (b.y - b.r * 0.34).toFixed(1) + '" r="' + (b.r * 0.28).toFixed(1) + '" fill="#ffffff"/>';
  });

  const trunk = '<rect x="' + (cx - cfg.trunk.w / 2).toFixed(1) + '" y="' + (trunkTop - 2).toFixed(1) + '" width="' + cfg.trunk.w
    + '" height="' + (cfg.trunk.h + 6) + '" rx="4" fill="var(--xm-trunk)"/>'
    + '<rect x="' + (cx - cfg.trunk.w / 2).toFixed(1) + '" y="' + (trunkTop - 2).toFixed(1) + '" width="' + (cfg.trunk.w * 0.4).toFixed(1)
    + '" height="' + (cfg.trunk.h + 6) + '" rx="4" fill="rgba(255,255,255,.16)"/>';

  const shadow = '<ellipse class="xmas-shadow" cx="' + cx + '" cy="' + (groundY + 2) + '" rx="70" ry="9"/>';

  return '<svg class="xmas-tree" viewBox="0 0 ' + XMAS_VIEW_W + ' ' + XMAS_VIEW_H + '" aria-hidden="true" focusable="false">'
    + '<defs>'
    + '<linearGradient id="xmBody1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--xm-a)"/><stop offset="1" stop-color="var(--xm-b)"/></linearGradient>'
    + '<linearGradient id="xmBody2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.42" stop-color="var(--xm-a)"/><stop offset="1" stop-color="var(--xm-b)"/></linearGradient>'
    + '</defs>'
    + shadow + behind + trunk + tiers + caps + baubles + front
    + '<g class="xmas-tdots">' + dots + '</g>'
    + '</svg>';
}

/** Кнопка-звезда: единственный кликабельный элемент ёлки. */
function xmasStarButton() {
  const label = XMAS_GARLAND_LABELS[xmasLoad().garland] || 'Спокойно';
  return '<button type="button" class="xmas-star" data-act="xmas-garland"'
    + ' title="Гирлянда: ' + label + '. Нажмите, чтобы сменить режим"'
    + ' aria-label="Сменить режим гирлянды. Сейчас: ' + label + '">'
    + '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
    + '<path d="' + xmasStarPath(12, 12, 10.5) + '" fill="var(--xm-star)"/></svg>'
    + '</button>';
}

/* --------------------------------- Снег --------------------------------- */

/** Летящий снег: разметка создаётся один раз, дальше всё делает CSS. */
function xmasSnowHtml(count, sizeMin, sizeMax, prefix) {
  let html = '';
  for (let i = 0; i < count; i++) {
    const size = (sizeMin + ((i * 37) % Math.max(1, sizeMax - sizeMin + 1))).toFixed(1);
    const left = ((i * 61 + 13) % 100).toFixed(1);
    const dur = (11 + ((i * 29) % 13)).toFixed(1);
    const delay = (-((i * 17) % 14)).toFixed(1);
    const drift = (((i * 31) % 9) - 4) * 8;
    html += '<i class="' + prefix + '" style="--x:' + left + '%;--s:' + size + 'px;--d:' + dur + 's;--t:' + delay + 's;--drift:' + drift + 'px"></i>';
  }
  return html;
}

/* -------------------------------- Рендер -------------------------------- */

function xmasReduceMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function xmasSiteSnow() {
  let layer = document.getElementById('xmasSnowSite');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'xmasSnowSite';
    layer.className = 'xmas-snow-site';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  if (!layer.childElementCount) layer.innerHTML = xmasSnowHtml(13, 16, 22, 'xmas-flake');
  return layer;
}

/** Точка входа: ёлка, подарки и снег у неё (или ничего, если выключено). */
function renderXmas() {
  const box = document.getElementById('xmasSide');
  const on = xmasActive();
  document.documentElement.classList.toggle('xmas-on', on);
  if (!box) return;
  if (!on) {
    box.classList.add('hidden');
    box.innerHTML = '';
    box.dataset.variant = '';
    return;
  }
  const iso = xmasTodayISO();
  const variant = xmasVariantForDate(iso);
  const cfg = xmasLoad();
  document.documentElement.classList.toggle('xmas-multi', cfg.lights === 'multi');
  document.documentElement.style.setProperty('--xmas-bulb', cfg.lights === 'multi' ? '#ffc964' : (XMAS_LIGHT_FILL[cfg.lights] || XMAS_LIGHT_FILL.warm));
  box.classList.remove('hidden');
  box.className = 'xmas-side variant-' + variant + ' garland-' + cfg.garland
    + ' lights-' + cfg.lights + (xmasReduceMotion() ? ' reduce-motion' : '');
  box.dataset.variant = String(variant);
  box.dataset.date = iso;
  if (!box.querySelector('.xmas-snow-tree')) {
    const snow = document.createElement('div');
    snow.className = 'xmas-snow-tree';
    snow.innerHTML = xmasSnowHtml(30, 6, 10, 'xmas-flake');
    box.appendChild(snow);
  }
  let wrap = box.querySelector('.xmas-tree-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'xmas-tree-wrap';
    box.appendChild(wrap);
  }
  wrap.innerHTML = xmasStarButton() + xmasTreeSvg(variant, iso, cfg.lights);
}

/** Хвост рендера: строка про Новый год в панели «Сегодня». */
function renderXmasPost() {
  const header = document.getElementById('projectHeader');
  const existing = document.getElementById('xmasTodayNote');
  const note = xmasActive() && typeof ui !== 'undefined' && ui.view === 'today' ? xmasTodayNote() : '';
  if (!note) {
    if (existing) existing.remove();
    return;
  }
  if (!header) return;
  if (existing) {
    if (existing.parentElement !== header) header.insertBefore(existing, header.firstChild);
    existing.textContent = note;
    return;
  }
  const el = document.createElement('div');
  el.id = 'xmasTodayNote';
  el.className = 'xmas-today-note';
  el.textContent = note;
  header.insertBefore(el, header.firstChild);
}

/* ------------------------------ Настройки ------------------------------- */

/** Добавляет раздел «Оформление» в окно настроек (сам, без правок чужого кода). */
function xmasEnsureSettings() {
  const dlg = document.getElementById('settingsDialog');
  if (!dlg || dlg.querySelector('#xmasSettings')) return;
  const body = dlg.querySelector('.dialog-body') || dlg;
  const cfg = xmasLoad();
  const lights = XMAS_LIGHTS.map((id) => '<option value="' + id + '"' + (cfg.lights === id ? ' selected' : '') + '>' + XMAS_LIGHT_LABELS[id] + '</option>').join('');
  const box = document.createElement('div');
  box.id = 'xmasSettings';
  box.className = 'xmas-settings';
  box.innerHTML = '<h3>Оформление</h3>'
    + '<div class="field">'
    + '<label class="switch-row"><input type="checkbox" id="xmasToggle"' + (xmasActive() ? ' checked' : '') + '>'
    + '<span>Новогоднее оформление</span></label>'
    + '<small class="hint">Ёлка с подарками, снег и гирлянда. Сами данные планера это не затрагивает.</small>'
    + '</div>'
    + '<label class="field"><span>Цвет огней</span>'
    + '<select id="xmasLights">' + lights + '</select>'
    + '<small class="hint">Тёплый, холодный или разноцветный — как на ёлке, так и в гирлянде календаря.</small>'
    + '</label>';
  const theme = dlg.querySelector('#settingsTheme');
  const anchor = theme && theme.closest ? theme.closest('.field') : null;
  if (anchor && anchor.parentElement) anchor.insertAdjacentElement('afterend', box);
  else body.appendChild(box);
}

/* --------------------------- Переключение ------------------------------- */

function xmasNextGarland() {
  const cfg = xmasLoad();
  const idx = XMAS_GARLANDS.indexOf(cfg.garland);
  const next = XMAS_GARLANDS[(idx + 1) % XMAS_GARLANDS.length];
  xmasSave({ garland: next });
  renderXmas();
  return next;
}

function xmasSetEnabled(on) {
  xmasSave({ manual: true, on: !!on });
  applyXmas();
}

function xmasSetLights(lights) {
  if (XMAS_LIGHTS.indexOf(lights) < 0) return;
  xmasSave({ lights });
  applyXmas();
}

/** Полное применение оформления: ёлка, снег, строка, акценты в календарях. */
function applyXmas() {
  renderXmas();
  renderXmasPost();
  if (typeof renderMiniCalendar === 'function') renderMiniCalendar();
  if (typeof renderAll === 'function') renderAll();
}

/* ------------------------- Обновление по полуночи ----------------------- */

let xmasDayStamp = '';

function xmasRefreshIfDayChanged() {
  const iso = xmasTodayISO();
  if (iso === xmasDayStamp) return;
  xmasDayStamp = iso;
  applyXmas();
}

function xmasBind() {
  document.addEventListener('click', (event) => {
    const star = event.target.closest ? event.target.closest('.xmas-star') : null;
    if (star) {
      event.preventDefault();
      xmasNextGarland();
      return;
    }
    const settings = event.target.closest ? event.target.closest('#btnSettings') : null;
    if (settings) window.setTimeout(xmasEnsureSettings, 0);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const star = event.target.closest ? event.target.closest('.xmas-star') : null;
    if (!star) return;
    event.preventDefault();
    xmasNextGarland();
  });
  document.addEventListener('change', (event) => {
    if (event.target && event.target.id === 'xmasToggle') xmasSetEnabled(event.target.checked);
    if (event.target && event.target.id === 'xmasLights') xmasSetLights(event.target.value);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) xmasRefreshIfDayChanged();
  });
  window.addEventListener('focus', xmasRefreshIfDayChanged);
  window.setInterval(xmasRefreshIfDayChanged, 60000);
  xmasDayStamp = xmasTodayISO();
  xmasSiteSnow();
}

if (typeof document !== 'undefined') {
  const startXmas = () => {
    xmasBind();
    renderXmas();
    renderXmasPost();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startXmas);
  else startXmas();
}

/* Публичный интерфейс: им пользуются окно настроек и тесты. */
window.XmasStyle = {
  key: XMAS_KEY,
  garlands: XMAS_GARLANDS.slice(),
  garlandLabels: XMAS_GARLAND_LABELS,
  lights: XMAS_LIGHTS.slice(),
  lightLabels: XMAS_LIGHT_LABELS,
  gifts: XMAS_GIFTS.length,
  load: xmasLoad,
  save: xmasSave,
  active: xmasActive,
  setEnabled: xmasSetEnabled,
  setLights: xmasSetLights,
  variantForDate: xmasVariantForDate,
  markForDate: xmasMarkForDate,
  markHtml: xmasMarkHtml,
  todayNote: xmasTodayNote,
  autoOff: xmasAutoOff,
  inSeason: xmasSeasonRange,
  giftPlan: xmasGiftPlan,
  nextGarland: xmasNextGarland,
  render: renderXmas,
  renderPost: renderXmasPost,
  ensureSettings: xmasEnsureSettings,
  treeHtml: function (variant, iso, lights) { return xmasTreeSvg(variant, iso, lights); },
  reduceMotion: xmasReduceMotion
};
