/* ==========================================================================
   Новогоднее оформление «Планера» — необязательный слой.

   Состояние живёт в ОТДЕЛЬНОМ ключе localStorage (planner.xmas.v1), поэтому
   экспорт и импорт JSON планера оформление с собой не тащат.

   Ёлка: 160×158 px в правой части сайдбара, справа от подписей меню и выше
   мини-календаря, так что кнопка «+», пункты «Сегодня»/«Календарь», мини-календарь
   и список проектов остаются свободными. Клики сквозь ёлку проходят: у слоя
   pointer-events: none, кликабельна только звезда.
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

/** Цвет огней — параметр в настройках. «Как на ёлке» — палитра варианта. */
const XMAS_LIGHTS = ['auto', 'warm', 'cold', 'multi'];
const XMAS_LIGHT_LABELS = {
  auto: 'Как на ёлке',
  warm: 'Тёплый',
  cold: 'Холодный',
  multi: 'Разноцветный'
};
const XMAS_LIGHT_FILL = { warm: '#ffc964', cold: '#d9ecff' };

const XMAS_VIEW_W = 160;
const XMAS_VIEW_H = 158;
/* Запас сверху: звезда с лучами и свечением должна рисоваться целиком, поэтому
   поле картинки начинается на 20 px выше кроны (viewBox "0 -20 160 178"). */
const XMAS_TOP = 20;
const XMAS_BOX_H = XMAS_VIEW_H + XMAS_TOP;

/** Цвет звезды по настройке «Цвет огней». Без записи (auto) звезда берёт цвет
    гирлянды своего варианта ёлки из стилей. */
const XMAS_STAR_COLORS = {
  cold: { body: '#cfe9ff', glow: '#7fb6ff' },
  warm: { body: '#ffd23f', glow: '#ffb703' },
  multi: { body: '#ff5257', glow: '#ffd23f' }
};

/** Сугробы у нижнего края окна: два слоя холмиков в системе координат 1000×100.
    Высота холмика задана в пикселях, а слой задаёт масштаб. У квадратичной кривой
    вершина поднимается только наполовину высоты контрольной точки, поэтому
    контрольная точка считается как 100 − 2·h·100/L, где L — высота слоя в стилях.
    Дальний слой выше и светлее, ближний ниже и насыщеннее. */
const XMAS_BANK_LAYER = { far: 124, near: 90 };
const XMAS_SNOWBANK = {
  far: [
    { x: -40, w: 320, h: 40 },
    { x: 240, w: 260, h: 58 },
    { x: 470, w: 340, h: 46 },
    { x: 760, w: 300, h: 56 }
  ],
  near: [
    { x: -20, w: 300, h: 38 },
    { x: 250, w: 240, h: 43 },
    { x: 450, w: 300, h: 34 },
    { x: 700, w: 280, h: 41 },
    { x: 900, w: 220, h: 36 }
  ]
};

/* --------------------------- Четыре ёлки -------------------------------- */
/* tiers: ярусы сверху вниз — y (верх), w (ширина низа), h (высота).
   Между ярусами оставлен зазор, в нём виден ствол.
   snow: 0 — без снега, 2 — белые «шапки» на ярусах (только зелёная со снегом).
   palette: цвета шаров по кругу; star: радиус звезды; stars: нитей гирлянды. */
const XMAS_TREES = {
  1: {
    name: 'Классическая зелёная',
    snow: 0,
    tiers: [{ y: 26, w: 56, h: 34 }, { y: 66, w: 90, h: 36 }, { y: 108, w: 124, h: 34 }],
    trunk: { top: 58, w: 16, bottom: 154 },
    palette: ['#e03131', '#ffd23f'],
    strands: [{ color: '#ffc964' }],
    baubles: [
      { x: -0.24, y: 52, r: 6 }, { x: 0.24, y: 58, r: 5.6 },
      { x: -0.36, y: 90, r: 6.2 }, { x: 0.36, y: 98, r: 5.8 },
      { x: -0.5, y: 130, r: 6.4 }, { x: 0.5, y: 138, r: 6.6 }
    ],
    star: 11,
    sparkles: 0
  },
  2: {
    name: 'Зелёная со снегом',
    snow: 2,
    tiers: [{ y: 26, w: 56, h: 34 }, { y: 66, w: 90, h: 36 }, { y: 108, w: 124, h: 34 }],
    trunk: { top: 58, w: 16, bottom: 154 },
    palette: ['#cfe4f7', '#8fb8e0'],
    strands: [{ color: '#dbeeff' }],
    baubles: [
      { x: -0.24, y: 52, r: 6 }, { x: 0.24, y: 58, r: 5.6 },
      { x: -0.36, y: 90, r: 6.2 }, { x: 0.36, y: 98, r: 5.8 },
      { x: -0.5, y: 130, r: 6.4 }, { x: 0.5, y: 138, r: 6.6 }
    ],
    star: 11,
    sparkles: 0
  },
  3: {
    name: 'Тёплая золотистая',
    snow: 0,
    tiers: [{ y: 28, w: 54, h: 32 }, { y: 66, w: 88, h: 36 }, { y: 108, w: 122, h: 34 }],
    trunk: { top: 58, w: 16, bottom: 154 },
    palette: ['#ffd873', '#e08b2c'],
    strands: [{ color: '#ffce7a' }, { color: '#ffb347' }],
    baubles: [
      { x: -0.24, y: 52, r: 6 }, { x: 0.24, y: 58, r: 5.6 },
      { x: -0.38, y: 90, r: 6.2 }, { x: 0.38, y: 98, r: 5.8 },
      { x: -0.52, y: 130, r: 6.4 }, { x: 0.52, y: 138, r: 6.6 }
    ],
    star: 11.5,
    sparkles: 0
  },
  4: {
    name: 'Новогодняя',
    snow: 0,
    tiers: [{ y: 24, w: 64, h: 36 }, { y: 66, w: 102, h: 38 }, { y: 110, w: 140, h: 34 }],
    trunk: { top: 58, w: 17, bottom: 154 },
    palette: ['#ff4d4f', '#ffd23f'],
    strands: [{ color: '#ffd23f' }, { color: '#ff6b6b' }],
    baubles: [
      { x: -0.26, y: 50, r: 6.2 }, { x: 0.26, y: 56, r: 5.8 }, { x: 0.02, y: 78, r: 5.6 },
      { x: -0.4, y: 90, r: 6.4 }, { x: 0.4, y: 98, r: 6 },
      { x: -0.56, y: 130, r: 6.8 }, { x: 0.56, y: 138, r: 6.6 }, { x: 0.0, y: 142, r: 6.2 }
    ],
    star: 12.5,
    sparkles: 5
  }
};

/* ------------------------- Подарки под ёлкой ---------------------------- */
/* Шесть разных коробок: размеры 20–30 px, яркие цвета и простые узоры. */
const XMAS_GIFTS = [
  { w: 28, h: 24, box: '#e5484d', lid: '#ff6b6b', ribbon: '#ffd23f', bow: 'left', pattern: 'dots' },
  { w: 22, h: 28, box: '#3b82f6', lid: '#60a5fa', ribbon: '#ffffff', bow: 'top', pattern: 'stripes' },
  { w: 30, h: 22, box: '#22a06b', lid: '#34d399', ribbon: '#fde68a', bow: 'double', pattern: 'tree' },
  { w: 24, h: 26, box: '#f0b429', lid: '#fbbf24', ribbon: '#7c2d12', bow: 'top', pattern: 'snowflake' },
  { w: 26, h: 22, box: '#8b5cf6', lid: '#a78bfa', ribbon: '#fef3c7', bow: 'left', pattern: 'stripes' },
  { w: 20, h: 24, box: '#06b6d4', lid: '#22d3ee', ribbon: '#0e7490', bow: 'double', pattern: 'dots' }
];

/* ------------------------- Хранилище оформления ------------------------- */

function xmasDefaults() {
  return { manual: false, on: true, garland: 'steady', lights: 'auto' };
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

/** Вариант ёлки по дате: 31.12 и 01.01 — 4 (новогодняя), иначе 1..3. */
function xmasVariantForDate(iso) {
  const md = String(iso).slice(5);
  if (md === '12-31' || md === '01-01') return 4;
  const day = Number(String(iso).slice(8, 10));
  const month = Number(String(iso).slice(5, 7));
  return ((day + month * 31) % 3) + 1;
}

/** Зимние акценты рядом с числами: 31.12 и 01.01 — звезда, 07.01 — снежинка. */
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

/** Простой генератор по строке: один и тот же день — один и тот же набор. */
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

/** План подарков на дату: не меньше четырёх (правило автора) — 4–5 в обычные дни,
    5–6 — 31 декабря и 1 января. Часть коробок остаётся за кроной, часть выходит
    вперёд — читается глубина. */
function xmasGiftPlan(iso, variant) {
  const v = XMAS_TREES[variant] ? variant : 1;
  const rnd = xmasRandom(xmasSeed('gifts-' + v + '-' + iso));
  const count = v === 4 ? 5 + (rnd() > 0.5 ? 1 : 0) : 4 + Math.floor(rnd() * 2);
  const kinds = [0, 1, 2, 3, 4, 5];
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const t = kinds[i];
    kinds[i] = kinds[j];
    kinds[j] = t;
  }
  const picked = kinds.slice(0, count);
  const behind = count <= 3 ? 1 : (count <= 5 ? 2 : 3);
  const step = (XMAS_VIEW_W - 12) / count;
  const plan = picked.map((kind, i) => ({
    kind,
    x: Math.round(6 + step * (i + 0.5) + (rnd() - 0.5) * step * 0.28),
    front: false,
    flip: rnd() > 0.5
  }));
  plan.sort((a, b) => a.x - b.x);
  /* середина ряда уходит за крону, крайние выходят вперёд */
  const midStart = Math.floor((count - behind) / 2);
  plan.forEach((g, i) => { g.front = i < midStart || i >= midStart + behind; });
  return plan;
}

/* ------------------------------- Рисование ------------------------------ */

function xmasTierPath(cx, tier, apexHalf) {
  const left = cx - tier.w / 2;
  const right = cx + tier.w / 2;
  const bottom = tier.y + tier.h;
  const notches = Math.max(5, Math.round(tier.w / 15));
  const step = tier.w / notches;
  let d = 'M' + left.toFixed(1) + ' ' + bottom.toFixed(1);
  d += ' L' + (cx - tier.w * apexHalf).toFixed(1) + ' ' + tier.y.toFixed(1);
  d += ' L' + (cx + tier.w * apexHalf).toFixed(1) + ' ' + tier.y.toFixed(1);
  d += ' L' + right.toFixed(1) + ' ' + bottom.toFixed(1);
  for (let i = 0; i < notches; i++) {
    const up = right - step * (i + 0.5);
    const down = right - step * (i + 1);
    d += ' L' + up.toFixed(1) + ' ' + (bottom - tier.h * 0.16).toFixed(1);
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

/** Цвет огней: 'auto' — палитра варианта, иначе выбранный в настройках. */
function xmasLightColor(lights, index, variant) {
  if (lights === 'multi') return 'hsl(' + Math.round((index * 47) % 360) + ' 88% 62%)';
  if (lights === 'warm' || lights === 'cold') return XMAS_LIGHT_FILL[lights];
  const tree = XMAS_TREES[variant] || XMAS_TREES[1];
  return tree.strands[index % tree.strands.length].color;
}

/** Звезда: сияние, лучи и тело. Единственный кликабельный элемент ёлки.
    Цвет берётся из настройки «Цвет огней», без записи — из палитры варианта. */
function xmasStarSpot(variant) {
  const cfg = XMAS_TREES[variant] || XMAS_TREES[1];
  return { x: XMAS_VIEW_W / 2, y: cfg.tiers[0].y - cfg.star * 1.7, r: cfg.star };
}

function xmasStarColors(lights) {
  return XMAS_STAR_COLORS[lights] || null;
}

/** Кнопка-звезда: то же место, где звезда стояла бы на картинке, поэтому
    видимая звезда и кликабельная — один и тот же элемент. */
function xmasStarButton(variant, lights) {
  const label = XMAS_GARLAND_LABELS[xmasLoad().garland] || 'Спокойно';
  const spot = xmasStarSpot(variant);
  const colors = xmasStarColors(lights);
  const size = Math.round(spot.r * 3.6);
  const top = Math.round(spot.y + XMAS_TOP - size / 2);
  let rays = '';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    rays += '<line x1="' + (50 + Math.cos(a) * 30).toFixed(1) + '" y1="' + (50 + Math.sin(a) * 30).toFixed(1)
      + '" x2="' + (50 + Math.cos(a) * 46).toFixed(1) + '" y2="' + (50 + Math.sin(a) * 46).toFixed(1)
      + '" stroke="var(--xm-star-glow)" stroke-width="3" stroke-linecap="round" opacity="0.6"/>';
  }
  const style = 'left:' + spot.x + 'px;top:' + top + 'px;width:' + size + 'px;height:' + size + 'px'
    + (colors ? ';--xm-star:' + colors.body + ';--xm-star-glow:' + colors.glow : '');
  return '<button type="button" class="xmas-star" data-act="xmas-garland" style="' + style + '"'
    + ' title="Гирлянда: ' + label + '. Нажмите, чтобы сменить режим"'
    + ' aria-label="Сменить режим гирлянды. Сейчас: ' + label + '">'
    + '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">'
    + '<circle cx="50" cy="50" r="34" fill="var(--xm-star-glow)" opacity="0.3"/>'
    + rays
    + '<path d="' + xmasStarPath(50, 50, 30) + '" fill="var(--xm-star)"/>'
    + '<path d="' + xmasStarPath(50, 50, 16) + '" fill="#ffffff" opacity="0.5"/>'
    + '</svg></button>';
}

/** Простой узор на крышке подарка: снежинка, ёлочка, точки или полоски. */
function xmasGiftPattern(g, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h * 0.62;
  const color = g.ribbon;
  if (g.pattern === 'dots') {
    return '<circle cx="' + (x + w * 0.22).toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="2" fill="' + color + '"/>'
      + '<circle cx="' + (x + w * 0.78).toFixed(1) + '" cy="' + (cy + 3).toFixed(1) + '" r="2" fill="' + color + '"/>';
  }
  if (g.pattern === 'stripes') {
    return '<rect x="' + (x + 3).toFixed(1) + '" y="' + (cy - 5).toFixed(1) + '" width="' + (w - 6).toFixed(1) + '" height="1.6" fill="' + color + '" opacity="0.9"/>'
      + '<rect x="' + (x + 3).toFixed(1) + '" y="' + (cy + 3).toFixed(1) + '" width="' + (w - 6).toFixed(1) + '" height="1.6" fill="' + color + '" opacity="0.9"/>';
  }
  if (g.pattern === 'tree') {
    return '<path d="M' + cx.toFixed(1) + ' ' + (cy - 6).toFixed(1)
      + ' l4 5 h-2.4 l3.4 4.4 h-10 l3.4 -4.4 h-2.4 z" fill="' + color + '"/>';
  }
  /* снежинка */
  return '<g stroke="' + color + '" stroke-width="1.3" stroke-linecap="round">'
    + '<line x1="' + cx.toFixed(1) + '" y1="' + (cy - 6).toFixed(1) + '" x2="' + cx.toFixed(1) + '" y2="' + (cy + 6).toFixed(1) + '"/>'
    + '<line x1="' + (cx - 5).toFixed(1) + '" y1="' + (cy - 3).toFixed(1) + '" x2="' + (cx + 5).toFixed(1) + '" y2="' + (cy + 3).toFixed(1) + '"/>'
    + '<line x1="' + (cx + 5).toFixed(1) + '" y1="' + (cy - 3).toFixed(1) + '" x2="' + (cx - 5).toFixed(1) + '" y2="' + (cy + 3).toFixed(1) + '"/>'
    + '</g>';
}

/** Подарок: коробка, крышка, лента, бант, узор и подсветка сверху. */
function xmasGiftSvg(kind, x, groundY, flip, back) {
  const g = XMAS_GIFTS[kind] || XMAS_GIFTS[0];
  const y = groundY - (back ? 7 : 0) - g.h;
  const left = x - g.w / 2;
  const lidH = Math.max(6, g.h * 0.26);
  const ribbonW = Math.max(3.5, g.w * 0.14);
  const bowX = flip ? left + g.w * 0.28 : left + g.w * 0.72;
  const bowR = Math.max(3.6, g.w * 0.14);
  const edge = 'stroke="rgba(10,14,20,0.35)" stroke-width="0.8"';
  let out = '<g class="xmas-gift' + (back ? ' is-back' : '') + '">';
  out += '<rect x="' + left.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + g.w + '" height="' + g.h + '" rx="3" fill="' + g.box + '" ' + edge + '/>';
  out += '<rect x="' + left.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + g.w + '" height="' + lidH.toFixed(1) + '" rx="3" fill="' + g.lid + '" ' + edge + '/>';
  out += '<rect x="' + left.toFixed(1) + '" y="' + (y + 1).toFixed(1) + '" width="' + g.w + '" height="1.6" fill="#ffffff" opacity="0.28"/>';
  out += '<rect x="' + (x - ribbonW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + ribbonW.toFixed(1) + '" height="' + g.h + '" fill="' + g.ribbon + '" opacity="0.95"/>';
  out += xmasGiftPattern(g, left, y, g.w, g.h);
  if (g.bow === 'double') {
    out += '<circle cx="' + (bowX - bowR * 1.1).toFixed(1) + '" cy="' + (y - bowR * 0.5).toFixed(1) + '" r="' + bowR.toFixed(1) + '" fill="' + g.ribbon + '" ' + edge + '/>';
    out += '<circle cx="' + (bowX + bowR * 1.1).toFixed(1) + '" cy="' + (y - bowR * 0.5).toFixed(1) + '" r="' + bowR.toFixed(1) + '" fill="' + g.ribbon + '" ' + edge + '/>';
  } else if (g.bow === 'top') {
    out += '<circle cx="' + bowX.toFixed(1) + '" cy="' + (y - bowR * 0.6).toFixed(1) + '" r="' + (bowR * 1.2).toFixed(1) + '" fill="' + g.ribbon + '" ' + edge + '/>';
  } else {
    out += '<path d="M' + (bowX - bowR * 1.6).toFixed(1) + ' ' + (y - bowR * 0.2).toFixed(1)
      + ' q' + (bowR * 1.2).toFixed(1) + ' -' + (bowR * 1.6).toFixed(1) + ' ' + (bowR * 3.2).toFixed(1) + ' 0'
      + ' q-' + (bowR * 1.6).toFixed(1) + ' ' + (bowR * 0.9).toFixed(1) + ' -' + (bowR * 3.2).toFixed(1) + ' 0 Z" fill="' + g.ribbon + '" ' + edge + '/>';
  }
  out += '</g>';
  return out;
}

/** Блёстки у новогодней ёлки. */
function xmasSparklesSvg() {
  const spots = [[28, 40], [126, 62], [40, 96], [122, 112], [80, 24]];
  return spots.map((s, i) => '<path class="xmas-sparkle" style="--i:' + i + '" d="M' + s[0] + ' ' + (s[1] - 5)
    + ' L' + (s[0] + 1.7) + ' ' + s[1] + ' L' + (s[0] + 5) + ' ' + (s[1] + 1.7)
    + ' L' + (s[0] + 1.7) + ' ' + (s[1] + 3.4) + ' L' + s[0] + ' ' + (s[1] + 8.4)
    + ' L' + (s[0] - 1.7) + ' ' + (s[1] + 3.4) + ' L' + (s[0] - 5) + ' ' + (s[1] + 1.7)
    + ' L' + (s[0] - 1.7) + ' ' + s[1] + ' Z" fill="#fff7cc"/>').join('');
}

/** Полная картинка: задние подарки, дерево с гирляндой и шарами, передние подарки. */
function xmasTreeSvg(variant, iso, lights) {
  const v = XMAS_TREES[variant] ? variant : 1;
  const cfg = XMAS_TREES[v];
  const cx = XMAS_VIEW_W / 2;
  const groundY = XMAS_VIEW_H - 6;
  const lightMode = XMAS_LIGHTS.indexOf(lights) >= 0 ? lights : 'auto';
  const plan = xmasGiftPlan(iso || xmasTodayISO(), v);

  const behind = plan.filter((g) => !g.front).map((g) => xmasGiftSvg(g.kind, g.x, groundY, g.flip, true)).join('');
  const front = plan.filter((g) => g.front).map((g) => xmasGiftSvg(g.kind, g.x, groundY, g.flip, false)).join('');

  /* ствол: рисуется под ярусами, поэтому виден в зазорах между ними */
  const trunkW = cfg.trunk.w;
  const trunk = '<g class="xmas-trunk">'
    + '<rect x="' + (cx - trunkW / 2).toFixed(1) + '" y="' + cfg.trunk.top + '" width="' + trunkW + '" height="' + (cfg.trunk.bottom - cfg.trunk.top)
    + '" rx="3" fill="var(--xm-trunk)"/>'
    + '<rect x="' + (cx - trunkW / 2).toFixed(1) + '" y="' + cfg.trunk.top + '" width="' + (trunkW * 0.38).toFixed(1) + '" height="' + (cfg.trunk.bottom - cfg.trunk.top)
    + '" rx="3" fill="rgba(255,255,255,.18)"/></g>';

  let tiers = '';
  let caps = '';
  let dots = '';
  let bulb = 0;
  cfg.tiers.forEach((tier) => {
    tiers += '<path class="xmas-tier" d="' + xmasTierPath(cx, tier, 0.17) + '" fill="url(#xmBody' + cfg.snow + ')"/>';
    if (cfg.snow > 0) {
      caps += '<path d="M' + (cx - tier.w * 0.3).toFixed(1) + ' ' + tier.y.toFixed(1)
        + ' Q' + cx.toFixed(1) + ' ' + (tier.y - 12).toFixed(1) + ' ' + (cx + tier.w * 0.3).toFixed(1) + ' ' + tier.y.toFixed(1)
        + ' Z" fill="var(--xm-snow)"/>';
    }
    cfg.strands.forEach((strand, si) => {
      const count = Math.max(4, Math.round(tier.w / 18) - si);
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
        const x = cx + t * tier.w * 0.33;
        const y = tier.y + tier.h * (0.62 - si * 0.22) + Math.abs(t) * tier.h * 0.12;
        const color = (lightMode === 'multi' || lightMode === 'auto')
          ? (lightMode === 'multi' ? xmasLightColor('multi', bulb, v) : strand.color)
          : XMAS_LIGHT_FILL[lightMode];
        dots += '<circle class="xmas-tdot" style="--i:' + bulb + ';--dot:' + color + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.1"/>';
        bulb += 1;
      }
    });
  });

  const widest = cfg.tiers[cfg.tiers.length - 1].w;
  let baubles = '';
  cfg.baubles.forEach((b, i) => {
    const x = cx + b.x * widest * 0.5;
    const color = cfg.palette[i % cfg.palette.length];
    baubles += '<circle class="xmas-bauble" cx="' + x.toFixed(1) + '" cy="' + b.y + '" r="' + b.r + '" fill="' + color + '" stroke="rgba(10,14,20,0.22)" stroke-width="0.7"/>'
      + '<circle class="xmas-bauble-shine" cx="' + (x - b.r * 0.32).toFixed(1) + '" cy="' + (b.y - b.r * 0.34).toFixed(1) + '" r="' + (b.r * 0.3).toFixed(1) + '" fill="#ffffff"/>';
  });

  const shadow = '<ellipse class="xmas-shadow" cx="' + cx + '" cy="' + (groundY + 2) + '" rx="76" ry="8"/>';

  return '<svg class="xmas-tree" viewBox="0 -' + XMAS_TOP + ' ' + XMAS_VIEW_W + ' ' + XMAS_BOX_H + '" aria-hidden="true" focusable="false">'
    + '<defs>'
    + '<linearGradient id="xmBody0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--xm-a)"/><stop offset="1" stop-color="var(--xm-b)"/></linearGradient>'
    + '<linearGradient id="xmBody2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--xm-a)"/><stop offset="1" stop-color="var(--xm-b)"/></linearGradient>'
    + '<filter id="xmBlur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.6"/></filter>'
    + '</defs>'
    + shadow + behind + trunk + tiers + caps + dots + baubles
    + (cfg.sparkles ? xmasSparklesSvg() : '')
    + front
    + '</svg>';
}

/* Кнопка-звезда объявлена выше, рядом с расчётом её места: одна реализация. */

/* --------------------------------- Снег --------------------------------- */

/** Летящий снег: разметка создаётся один раз, дальше всё делает CSS.
    Путь задаётся переменной слоя (--fall), покачивание вбок — двумя длинами
    (--driftA/--driftB) со своим знаком у каждой снежинки, поэтому они идут
    в разные стороны. Единицы сноса зависят от слоя: у общего снега — vh
    (доля окна), у снега вокруг ёлки — px (область ёлки маленькая). */
function xmasSnowHtml(count, sizeMin, sizeMax, prefix, durMin, durMax, driftUnit, driftScale, opacityScale) {
  const dMin = durMin || 12;
  const dMax = durMax || 26;
  const unit = driftUnit || 'px';
  const scale = driftScale || 1;
  const oScale = opacityScale || 1;
  let html = '';
  for (let i = 0; i < count; i++) {
    const size = (sizeMin + ((i * 37) % Math.max(1, sizeMax - sizeMin + 1))).toFixed(1);
    const left = ((i * 61 + 13) % 100).toFixed(1);
    const opacity = ((0.5 + ((i * 23) % 4) * 0.1) * oScale).toFixed(2);
    const dur = (dMin + ((i * 29) % Math.max(1, dMax - dMin + 1))).toFixed(1);
    const delay = (-((i * 17) % 16)).toFixed(1);
    const spin = (7 + ((i * 13) % 9)).toFixed(1);
    const driftA = (((i * 31) % 11) - 5) * scale;
    const driftB = ((3 - ((i * 17) % 7)) * 0.6 * scale).toFixed(2);
    html += '<i class="' + prefix + '" style="--x:' + left + '%;--s:' + size + 'px;--o:' + opacity
      + ';--d:' + dur + 's;--t:' + delay + 's;--sp:' + spin + 's;--driftA:' + driftA.toFixed(2) + unit
      + ';--driftB:' + driftB + unit + '"></i>';
  }
  return html;
}

/* -------------------------------- Рендер -------------------------------- */

function xmasReduceMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Слой снега по всей странице — создаётся только когда оформление включено. */
function xmasSiteSnow() {
  let layer = document.getElementById('xmasSnowSite');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'xmasSnowSite';
    layer.className = 'xmas-snow-site';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  if (!layer.childElementCount) layer.innerHTML = xmasSnowHtml(32, 14, 24, 'xmas-flake', 12, 26, 'vh', 1, 1);
  return layer;
}

/** Сугробы по нижнему краю окна: часть того же новогоднего слоя.
    Два слоя — дальний (выше, светлее) и ближний (ниже, насыщеннее), с градиентом. */
function xmasSnowbankHtml() {
  const layer = (which, id) => {
    let paths = '';
    XMAS_SNOWBANK[which].forEach((hill, i) => {
      const ctrl = (100 - (2 * hill.h * 100) / XMAS_BANK_LAYER[which]).toFixed(1);
      paths += '<path class="xmas-drift" style="--i:' + i + '" d="M' + hill.x + ' 100 Q'
        + (hill.x + hill.w / 2).toFixed(0) + ' ' + ctrl + ' ' + (hill.x + hill.w) + ' 100 Z" fill="url(#' + id + ')"/>';
    });
    return '<svg class="xmas-bank-svg" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
      + '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="var(--bank-top)"/><stop offset="1" stop-color="var(--bank-bottom)"/></linearGradient></defs>'
      + paths + '</svg>';
  };
  return '<div class="xmas-bank-far">' + layer('far', 'xmBankFar') + '</div>'
    + '<div class="xmas-bank-near">' + layer('near', 'xmBankNear') + '</div>';
}

function xmasEnsureSnowbank() {
  let bank = document.getElementById('xmasSnowbank');
  if (!bank) {
    bank = document.createElement('div');
    bank.id = 'xmasSnowbank';
    bank.className = 'xmas-snowbank';
    bank.setAttribute('aria-hidden', 'true');
    bank.innerHTML = xmasSnowbankHtml();
    document.body.appendChild(bank);
  }
  return bank;
}

/** Новогодний колпак на логотип и пара снежинок рядом с надписью. */
function xmasHatHtml() {
  return '<svg class="xmas-hat-svg" viewBox="0 0 36 32" aria-hidden="true" focusable="false">'
    + '<path d="M7.5 21.5 C8.5 10 15 3 22 3.5 C26.5 3.8 29.5 7 29 11.5 C26 9.5 20.5 9 16 14 C13 17.4 10 20.4 7.5 21.5 Z" fill="#e5484d"/>'
    + '<rect x="4" y="19.5" width="22" height="7" rx="3.5" transform="rotate(-9 15 23)" fill="#f7fafc"/>'
    + '<circle cx="29.5" cy="8.5" r="4.2" fill="#f7fafc"/>'
    + '</svg>';
}

function xmasEnsureHat() {
  const head = document.querySelector('.side-head');
  if (!head) return null;
  let hat = document.getElementById('xmasHat');
  if (!hat) {
    hat = document.createElement('div');
    hat.id = 'xmasHat';
    hat.className = 'xmas-hat';
    hat.setAttribute('aria-hidden', 'true');
    hat.innerHTML = xmasHatHtml()
      + '<i class="xmas-flake xmas-brand-flake flake-a"></i>'
      + '<i class="xmas-flake xmas-brand-flake flake-b"></i>'
      + '<i class="xmas-flake xmas-brand-flake flake-c"></i>';
    head.appendChild(hat);
  }
  return hat;
}

/** Мягкое свечение за ёлкой: четыре пятна света, тихо перемигивают. Координаты
    подобраны внутри поля 160×178, поэтому свечение не выходит за сайдбар. */
function xmasGlowHtml() {
  const spots = [
    { x: 36, y: 46, s: 62 },
    { x: 118, y: 38, s: 52 },
    { x: 80, y: 98, s: 66 },
    { x: 46, y: 138, s: 44 }
  ];
  return spots.map((spot, i) => '<i class="xmas-glow" style="--i:' + i + ';left:' + Math.round(spot.x - spot.s / 2)
    + 'px;top:' + Math.round(spot.y - spot.s / 2) + 'px;width:' + spot.s + 'px;height:' + spot.s + 'px"></i>').join('');
}

/** Гирлянда по верхнему краю окна: от правого края сайдбара до края экрана. */
function xmasEnsureTopGarland() {
  let strip = document.getElementById('xmasGarlandTop');
  if (!strip) {
    strip = document.createElement('div');
    strip.id = 'xmasGarlandTop';
    strip.className = 'xmas-garland-top';
    strip.setAttribute('aria-hidden', 'true');
    document.body.appendChild(strip);
  }
  return strip;
}

/* Праздничная строка браузера: заголовок вкладки и цвет системной панели телефона.
   Обычные цвета — те же, что ставит applyTheme в app.js; оформление их перекрывает. */
const XMAS_BASE_TITLE = document.title;
const XMAS_CHROME = { dark: '#12241a', light: '#e8f4ea' };
const XMAS_CHROME_PLAIN = { dark: '#0e1116', light: '#f4f6fb' };

/** Вызывается из renderXmas и из applyTheme (см. app.js): держит заголовок вкладки
    и цвет панели в праздничном виде, а при выключении оформления возвращает исходный. */
function xmasChrome() {
  const meta = document.querySelector('meta[name="theme-color"]');
  const scheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  if (!xmasActive()) {
    document.title = XMAS_BASE_TITLE;
    if (meta) meta.setAttribute('content', XMAS_CHROME_PLAIN[scheme]);
    return;
  }
  const md = xmasTodayISO().slice(5);
  const holiday = md === '12-31' || md === '01-01';
  document.title = holiday ? 'Планер — С Новым годом!' : 'Планер 🎄';
  if (meta) meta.setAttribute('content', XMAS_CHROME[scheme]);
}

/** Точка входа: ёлка, подарки, колпак и снег (или ничего, если выключено). */
function renderXmas() {
  const box = document.getElementById('xmasSide');
  const on = xmasActive();
  document.documentElement.classList.toggle('xmas-on', on);
  const hat = document.getElementById('xmasHat');
  if (!on) {
    if (hat) hat.remove();
    const site = document.getElementById('xmasSnowSite');
    if (site) site.remove();
    const bank = document.getElementById('xmasSnowbank');
    if (bank) bank.remove();
    const strip = document.getElementById('xmasGarlandTop');
    if (strip) strip.remove();
    xmasChrome();
    if (box) {
      box.classList.add('hidden');
      box.innerHTML = '';
      box.dataset.variant = '';
    }
    return;
  }
  const iso = xmasTodayISO();
  const variant = xmasVariantForDate(iso);
  const cfg = xmasLoad();
  document.documentElement.classList.toggle('xmas-multi', cfg.lights === 'multi');
  document.documentElement.style.setProperty('--xmas-bulb', cfg.lights === 'multi' ? '#ffc964' : xmasLightColor(cfg.lights, 0, variant));
  xmasSiteSnow();
  xmasEnsureSnowbank();
  xmasEnsureTopGarland();
  xmasEnsureHat();
  xmasChrome();
  if (!box) return;
  box.classList.remove('hidden');
  box.className = 'xmas-side variant-' + variant + ' garland-' + cfg.garland + ' lights-' + cfg.lights;
  box.dataset.variant = String(variant);
  box.dataset.date = iso;
  if (!box.querySelector('.xmas-snow-tree')) {
    const snow = document.createElement('div');
    snow.className = 'xmas-snow-tree';
    snow.innerHTML = xmasSnowHtml(30, 6, 10, 'xmas-flake', 8, 16, 'px', 1.6, 1.15);
    box.appendChild(snow);
  }
  if (!box.querySelector('.xmas-glow')) {
    const glows = document.createElement('div');
    glows.className = 'xmas-glows';
    glows.setAttribute('aria-hidden', 'true');
    glows.innerHTML = xmasGlowHtml();
    box.insertBefore(glows, box.firstChild);
  }
  let wrap = box.querySelector('.xmas-tree-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'xmas-tree-wrap';
    box.appendChild(wrap);
  }
  wrap.innerHTML = xmasStarButton(variant, cfg.lights) + xmasTreeSvg(variant, iso, cfg.lights);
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
    + '<small class="hint">Ёлка с подарками, снег, гирлянда и новогодний колпак на логотипе. Данные планера это не затрагивает.</small>'
    + '</div>'
    + '<label class="field"><span>Цвет огней</span>'
    + '<select id="xmasLights">' + lights + '</select>'
    + '<small class="hint">«Как на ёлке» — у каждого варианта своя гирлянда: золотая, бело-голубая, тёплая или красно-золотая.</small>'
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

/** Полное применение оформления: ёлка, колпак, снег, строка, акценты в календарях. */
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
  giftList: XMAS_GIFTS,
  trees: XMAS_TREES,
  view: { w: XMAS_VIEW_W, h: XMAS_VIEW_H },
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
  ensureHat: xmasEnsureHat,
  treeHtml: function (variant, iso, lights) { return xmasTreeSvg(variant, iso, lights); },
  starButton: function (variant, lights) { return xmasStarButton(variant, lights); },
  starSpot: xmasStarSpot,
  starColors: XMAS_STAR_COLORS,
  snowbank: xmasSnowbankHtml,
  glowHtml: xmasGlowHtml,
  ensureTopGarland: xmasEnsureTopGarland,
  chrome: xmasChrome,
  box: { w: XMAS_VIEW_W, h: XMAS_VIEW_H, top: XMAS_TOP, boxH: XMAS_BOX_H },
  reduceMotion: xmasReduceMotion
};
