/* ==========================================================================
   Планер — ядро: утилиты, даты, модель данных, локальное хранилище.
   Подключается первым: core.js -> ui.js -> app.js (обычные скрипты, без модулей,
   чтобы страница работала и при открытии файла напрямую).
   ========================================================================== */

'use strict';

const APP_NAME = 'Планер';
const STORAGE_KEY = 'planner.data.v1';
const DATA_VERSION = 1;
const DAY_MS = 86400000;
const MAX_PLAN_MINUTES = 6000000;
const DEFAULT_WORK_HOURS = 8;
const TRASH_LIMIT = 20;

/* ------------------------------- DOM-хелперы ------------------------------ */

const $ = (selector, root) => (root || document).querySelector(selector);
const $$ = (selector, root) => Array.prototype.slice.call((root || document).querySelectorAll(selector));

/* -------------------------------- Утилиты -------------------------------- */

function uid(prefix) {
  let random;
  if (typeof crypto !== 'undefined' && crypto && typeof crypto.randomUUID === 'function') {
    random = crypto.randomUUID().replace(/-/g, '').slice(0, 10);
  } else {
    random = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }
  return (prefix || 'id') + '_' + random;
}

function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function truncate(text, max) {
  const str = String(text === null || text === undefined ? '' : text);
  return str.length <= max ? str : str.slice(0, max - 1) + '…';
}

function firstLine(text) {
  return String(text === null || text === undefined ? '' : text).split('\n')[0];
}

function clampNum(value, min, max) {
  if (!isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function numOr0(value) {
  const num = parseFloat(String(value === null || value === undefined ? '' : value).replace(',', '.'));
  return isFinite(num) && num > 0 ? num : 0;
}

function round3(value) {
  return Math.round(value * 1000) / 1000;
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function word(count, one, few, many) {
  const abs = Math.abs(count) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

/* --------------------------------- Даты ---------------------------------- */

function isValidISODate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isValidLocalDateTime(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value);
}

function toISODate(date) {
  return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
}

function toLocalInputValue(date) {
  return toISODate(date) + 'T' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
}

function parseISODate(value) {
  if (!isValidISODate(value)) return null;
  const parts = value.split('-').map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return isFinite(date.getTime()) ? date : null;
}

function parseLocalDateTime(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(value || ''));
  if (!match) return null;
  const date = new Date(+match[1], +match[2] - 1, +match[3], +match[4], +match[5]);
  return isFinite(date.getTime()) ? date : null;
}

function todayISO() {
  return toISODate(new Date());
}

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function daysUntil(isoDate) {
  const target = parseISODate(isoDate);
  if (!target) return null;
  return Math.round((target.getTime() - startOfToday().getTime()) / DAY_MS);
}

function isWeekend(date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}

const DEFAULT_WORK_DAYS = { mode: 'mon-fri', skipDates: [] };

/** Рабочий ли день по графику пользователя: пн–пт / пн–сб / все дни и список нерабочих дат. */
function isWorkingDay(date, config) {
  const cfg = config || DEFAULT_WORK_DAYS;
  if (Array.isArray(cfg.skipDates) && cfg.skipDates.indexOf(toISODate(date)) >= 0) return false;
  if (cfg.mode === 'all') return true;
  const day = date.getDay();
  if (cfg.mode === 'mon-sat') return day !== 0;
  return day !== 0 && day !== 6;
}

function addWorkingDays(startDate, count, config) {
  const cursor = new Date(startDate.getTime());
  let remaining = Math.max(0, Math.floor(count));
  let guard = 0;
  while (remaining > 0 && guard < 4000) {
    cursor.setDate(cursor.getDate() + 1);
    if (isWorkingDay(cursor, config)) remaining -= 1;
    guard += 1;
  }
  return cursor;
}

function countWorkingDays(fromDate, toDate, config) {
  let count = 0;
  const cursor = new Date(fromDate.getTime());
  let guard = 0;
  while (cursor.getTime() < toDate.getTime() && guard < 4000) {
    cursor.setDate(cursor.getDate() + 1);
    if (isWorkingDay(cursor, config)) count += 1;
    guard += 1;
  }
  return count;
}

/* ------------------------------ Форматирование --------------------------- */

function fmtDateHuman(isoDate) {
  const date = parseISODate(isoDate);
  if (!date) return '';
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

function fmtDateFull(isoDate) {
  const date = parseISODate(isoDate);
  if (!date) return '';
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

function fmtDateTimeHuman(value) {
  const date = parseLocalDateTime(value);
  if (!date) return '';
  const diff = Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
    - startOfToday().getTime()) / DAY_MS);
  const time = pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  if (diff === 0) return 'сегодня ' + time;
  if (diff === 1) return 'завтра ' + time;
  if (diff === -1) return 'вчера ' + time;
  return fmtDateHuman(toISODate(date)) + ' ' + time;
}

function fmtDateTimeFull(value) {
  const date = parseLocalDateTime(value);
  if (!date) return '';
  return fmtDateFull(toISODate(date)) + ', ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
}

function daysLabel(days) {
  if (days === null) return '';
  if (days < 0) return 'просрочено на ' + Math.abs(days) + ' ' + word(Math.abs(days), 'день', 'дня', 'дней');
  if (days === 0) return 'сегодня';
  if (days === 1) return 'завтра';
  return 'осталось ' + days + ' ' + word(days, 'день', 'дня', 'дней');
}

function fmtHours(value) {
  const num = Math.round((Number(value) || 0) * 100) / 100;
  return num.toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ч';
}

function fmtDurationSec(seconds) {
  const total = Math.max(0, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours > 0) return hours + ' ч' + (minutes > 0 ? ' ' + minutes + ' мин' : '');
  if (minutes > 0) return minutes + ' мин';
  return total + ' сек';
}

function fmtTimer(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return pad2(hours) + ':' + pad2(minutes) + ':' + pad2(secs);
}

/* ------------------------- Время в часах и минутах ----------------------- */

/** Часы задачи (план) — из минут, которые хранятся в данных. */
function taskPlanHours(task) {
  return ((task && Number(task.planMinutes)) || 0) / 60;
}

/** Часы задачи (факт) — из минут, которые хранятся в данных. */
function taskFactHours(task) {
  return ((task && Number(task.factMinutes)) || 0) / 60;
}

/** Минуты из данных; если пришло старое значение в часах — переводим его. */
function normalizeMinutes(primary, legacyHours) {
  const minutes = Number(primary);
  if (isFinite(minutes) && minutes >= 0) return clampNum(Math.round(minutes), 0, MAX_PLAN_MINUTES);
  const hours = Number(legacyHours);
  if (isFinite(hours) && hours > 0) return clampNum(Math.round(hours * 60), 0, MAX_PLAN_MINUTES);
  return 0;
}

/** Часы (дробное число) -> { hours, minutes } для полей ввода. */
function hoursToParts(hours) {
  const total = Math.max(0, Number(hours) || 0);
  let whole = Math.floor(total);
  let minutes = Math.round((total - whole) * 60);
  if (minutes >= 60) {
    whole += 1;
    minutes -= 60;
  }
  return { hours: whole, minutes: minutes };
}

/**
 * Разбирает время из строки: «2:30», «2,5», «2 ч 30 мин», «2ч30», «90 мин», «90м», «2h».
 * Возвращает минуты или null, если строку не поняли.
 */
function parseDurationToMinutes(input) {
  const text = String(input === null || input === undefined ? '' : input).trim().toLowerCase().replace(',', '.');
  if (!text) return 0;

  let match = /^(\d+(?:\.\d+)?)\s*(?:ч|час[а-яё]*|h|hours?)\s*(\d+(?:\.\d+)?)?\s*(?:м|мин[а-яё]*|m|mins?)?$/.exec(text);
  if (match) return Math.round(parseFloat(match[1]) * 60 + (match[2] ? parseFloat(match[2]) : 0));

  match = /^(\d+)\s*:\s*(\d{1,2})$/.exec(text);
  if (match) return parseInt(match[1], 10) * 60 + Math.min(59, parseInt(match[2], 10));

  match = /^(\d+(?:\.\d+)?)\s*(?:м|мин[а-яё]*|m|mins?|minute[s]?)$/.exec(text);
  if (match) return Math.round(parseFloat(match[1]));

  match = /^\d+(?:\.\d+)?$/.exec(text);
  if (match) return Math.round(parseFloat(text) * 60);

  return null;
}

/** «150 мин» -> «2 ч 30 мин» для подсказок в диалоге. */
function fmtMinutesHuman(minutes) {
  const parts = hoursToParts(Math.max(0, Math.round(Number(minutes) || 0)) / 60);
  if (parts.hours > 0 && parts.minutes > 0) return parts.hours + ' ч ' + parts.minutes + ' мин';
  if (parts.hours > 0) return parts.hours + ' ч';
  return parts.minutes + ' мин';
}

/** Рабочий график из настроек — для планировщика дедлайнов и оценки риска. */
function getWorkDaysConfig() {
  const mode = state.settings.workDaysMode;
  return {
    mode: (mode === 'all' || mode === 'mon-sat') ? mode : 'mon-fri',
    skipDates: Array.isArray(state.settings.skipDates) ? state.settings.skipDates : []
  };
}

/* ----------------------------- Цвета плашек ------------------------------ */

/** Десять базовых цветов плашек: id, подпись, фон, контрастный текст. */
const TASK_COLORS = [
  { id: 'blue', label: 'Синий', bg: '#3b6ef0', fg: '#ffffff' },
  { id: 'green', label: 'Зелёный', bg: '#1f9d55', fg: '#ffffff' },
  { id: 'purple', label: 'Фиолетовый', bg: '#7c5cf0', fg: '#ffffff' },
  { id: 'red', label: 'Красный', bg: '#e0524d', fg: '#ffffff' },
  { id: 'orange', label: 'Оранжевый', bg: '#e0812e', fg: '#ffffff' },
  { id: 'yellow', label: 'Жёлтый', bg: '#e0b73a', fg: '#33280a' },
  { id: 'teal', label: 'Бирюзовый', bg: '#17a2a2', fg: '#ffffff' },
  { id: 'pink', label: 'Розовый', bg: '#d9578f', fg: '#ffffff' },
  { id: 'gray', label: 'Серый', bg: '#6b7280', fg: '#ffffff' },
  { id: 'brown', label: 'Коричневый', bg: '#8b5a3c', fg: '#ffffff' }
];

/** Информация о цвете по id. null — цвета нет, плашка нейтральная. */
function taskColorInfo(id) {
  const key = typeof id === 'string' ? id : '';
  return TASK_COLORS.find((item) => item.id === key) || null;
}

/** Цвет из файла: принимаем только из списка базовых, иначе считаем, что цвета нет. */
function normalizeColor(raw) {
  return taskColorInfo(raw) ? raw : '';
}

/* -------------------------------- Группы --------------------------------- */

/** Группа: название + цвет из базовой палитры. */
function createGroup(name, color) {
  return {
    id: uid('g'),
    name: String(name || 'Группа').slice(0, 200),
    color: normalizeColor(color) || 'blue'
  };
}

function normalizeGroup(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = String(raw.name || '').trim();
  if (!name) return null;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid('g'),
    name: name.slice(0, 200),
    color: normalizeColor(raw.color) || 'blue'
  };
}

function findGroupById(id) {
  const key = typeof id === 'string' ? id : '';
  if (!key) return null;
  const list = Array.isArray(state.groups) ? state.groups : [];
  return list.find((group) => group.id === key) || null;
}

/** Цвет плашки: если выбрана группа — её цвет, иначе свой, иначе нейтральная. */
function resolveTaskColor(task) {
  if (!task) return '';
  const group = task.group ? findGroupById(task.group) : null;
  if (group && group.color) return group.color;
  return normalizeColor(task.color);
}

/** Сколько задач привязано к группе (для подтверждения удаления). */
function countTasksInGroup(groupId) {
  let count = 0;
  state.projects.forEach((project) => {
    walkTasks(project.tasks, (task) => {
      if (task.group === groupId) count += 1;
    });
  });
  return count;
}

/** Удаление группы: привязка снимается, задачи остаются и сохраняют цвет. */
function deleteGroup(groupId) {
  const index = state.groups.findIndex((group) => group.id === groupId);
  if (index < 0) return false;
  const removed = state.groups[index];
  state.groups.splice(index, 1);
  state.projects.forEach((project) => {
    walkTasks(project.tasks, (task) => {
      if (task.group === groupId) {
        task.group = '';
        task.color = normalizeColor(removed.color);
      }
    });
  });
  (Array.isArray(state.events) ? state.events : []).forEach((event) => {
    if (event.group === groupId) {
      event.group = '';
      event.color = normalizeColor(removed.color);
    }
  });
  return true;
}

/* ------------------------------- События --------------------------------- */

/** Режимы повтора события и их подписи. */
const EVENT_REPEAT = ['none', 'daily', 'weekly', 'monthly', 'custom'];
const EVENT_REPEAT_LABEL = {
  none: 'Не повторять',
  daily: 'Ежедневно',
  weekly: 'Еженедельно',
  monthly: 'Ежемесячно',
  custom: 'По выбранным дням недели'
};

function isValidTime(value) {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

/** Номер дня недели: 1 — понедельник, 7 — воскресенье. */
function weekdayNumber(date) {
  return ((date.getDay() + 6) % 7) + 1;
}

/** Приводит список дней недели к виду [1..7] без повторов. */
function normalizeRepeatDays(list) {
  const days = [];
  (Array.isArray(list) ? list : []).forEach((value) => {
    const day = Number(value);
    if (day >= 1 && day <= 7 && days.indexOf(day) < 0) days.push(day);
  });
  return days.sort((a, b) => a - b);
}

function createEvent(title, date, options) {
  const opts = options || {};
  return {
    id: uid('e'),
    title: String(title || 'Событие').slice(0, 200),
    date: isValidISODate(date) ? date : todayISO(),
    time: isValidTime(opts.time) ? opts.time : '',
    color: normalizeColor(opts.color),
    group: typeof opts.group === 'string' ? opts.group : '',
    note: String(opts.note || '').slice(0, 2000),
    repeat: EVENT_REPEAT.indexOf(opts.repeat) >= 0 ? opts.repeat : 'none',
    repeatDays: normalizeRepeatDays(opts.repeatDays),
    skipDates: []
  };
}

function normalizeEvent(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title || '').trim();
  if (!title) return null;
  const repeat = EVENT_REPEAT.indexOf(raw.repeat) >= 0 ? raw.repeat : 'none';
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid('e'),
    title: title.slice(0, 200),
    date: isValidISODate(raw.date) ? raw.date : todayISO(),
    time: isValidTime(raw.time) ? raw.time : '',
    color: normalizeColor(raw.color),
    group: typeof raw.group === 'string' ? raw.group.slice(0, 80) : '',
    note: String(raw.note || '').slice(0, 2000),
    repeat: repeat,
    repeatDays: repeat === 'custom' ? normalizeRepeatDays(raw.repeatDays) : [],
    skipDates: (Array.isArray(raw.skipDates) ? raw.skipDates : []).filter(isValidISODate).slice(0, 400)
  };
}

function findEventById(id) {
  const key = typeof id === 'string' ? id : '';
  if (!key) return null;
  const list = Array.isArray(state.events) ? state.events : [];
  return list.find((event) => event.id === key) || null;
}

/** Цвет плашки события: у группы приоритет, иначе свой, иначе нейтральная. */
function resolveEventColor(event) {
  if (!event) return '';
  const group = event.group ? findGroupById(event.group) : null;
  if (group && group.color) return group.color;
  return normalizeColor(event.color);
}

/** Попадает ли событие на дату — с учётом правила повтора и исключений. */
function eventOccursOn(event, iso) {
  if (!event || !isValidISODate(iso)) return false;
  if ((event.skipDates || []).indexOf(iso) >= 0) return false;
  if (event.date === iso) return true;
  if (!event.repeat || event.repeat === 'none') return false;
  if (iso < event.date) return false;
  const from = parseISODate(event.date);
  const to = parseISODate(iso);
  if (!from || !to) return false;
  if (event.repeat === 'daily') return true;
  if (event.repeat === 'weekly') return from.getDay() === to.getDay();
  if (event.repeat === 'monthly') return from.getDate() === to.getDate();
  if (event.repeat === 'custom') return normalizeRepeatDays(event.repeatDays).indexOf(weekdayNumber(to)) >= 0;
  return false;
}

/** События на дату, отсортированные по времени (без времени — в конце). */
function eventsOnDate(iso) {
  const list = (Array.isArray(state.events) ? state.events : []).filter((event) => eventOccursOn(event, iso));
  return list.sort((a, b) => {
    const ta = a.time || '99:99';
    const tb = b.time || '99:99';
    if (ta !== tb) return ta < tb ? -1 : 1;
    return a.title.localeCompare(b.title, 'ru');
  });
}

/** Сколько вхождений события попадает в диапазон дат включительно. */
function eventOccurrenceCount(event, fromISO, toISOValue) {
  const from = parseISODate(fromISO);
  const to = parseISODate(toISOValue);
  if (!event || !from || !to) return 0;
  let count = 0;
  for (let time = from.getTime(); time <= to.getTime(); time += DAY_MS) {
    if (eventOccursOn(event, toISODate(new Date(time)))) count += 1;
  }
  return count;
}

/** Удаление одного вхождения: дата уходит в исключения серии. */
function skipEventOccurrence(eventId, iso) {
  const event = findEventById(eventId);
  if (!event || !isValidISODate(iso)) return false;
  if (!Array.isArray(event.skipDates)) event.skipDates = [];
  if (event.skipDates.indexOf(iso) < 0) event.skipDates.push(iso);
  return true;
}

/** Удаление всей серии. */
function deleteEvent(eventId) {
  const list = Array.isArray(state.events) ? state.events : [];
  const index = list.findIndex((event) => event.id === eventId);
  if (index < 0) return false;
  list.splice(index, 1);
  return true;
}

/** Сколько событий привязано к группе (для подтверждения удаления группы). */
function countEventsInGroup(groupId) {
  return (Array.isArray(state.events) ? state.events : []).filter((event) => event.group === groupId).length;
}

/* ------------------------------- Модель данных --------------------------- */

function createTask(title) {
  return {
    id: uid('t'),
    title: title || 'Новая задача',
    note: '',
    done: false,
    priority: 'medium',
    color: '',
    group: '',
    deadline: '',
    planMinutes: 0,
    factMinutes: 0,
    reminderAt: '',
    reminderShown: false,
    collapsed: false,
    children: []
  };
}

function createProject(name, description, deadline) {
  return {
    id: uid('p'),
    name: name || 'Новый проект',
    description: description || '',
    deadline: isValidISODate(deadline) ? deadline : '',
    createdAt: new Date().toISOString(),
    tasks: []
  };
}

function normalizeTask(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid('t'),
    title: String(raw.title || 'Без названия').slice(0, 300),
    note: String(raw.note || '').slice(0, 8000),
    done: !!raw.done,
    priority: (raw.priority === 'low' || raw.priority === 'high') ? raw.priority : 'medium',
    color: normalizeColor(raw.color),
    group: typeof raw.group === 'string' ? raw.group.slice(0, 80) : '',
    deadline: isValidISODate(raw.deadline) ? raw.deadline : '',
    planMinutes: normalizeMinutes(raw.planMinutes, raw.planHours),
    factMinutes: normalizeMinutes(raw.factMinutes, raw.factHours),
    reminderAt: isValidLocalDateTime(raw.reminderAt) ? raw.reminderAt : '',
    reminderShown: !!raw.reminderShown,
    collapsed: !!raw.collapsed,
    children: Array.isArray(raw.children) ? raw.children.map(normalizeTask).filter(Boolean) : []
  };
}

function normalizeProject(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid('p'),
    name: String(raw.name || 'Проект').slice(0, 200),
    description: String(raw.description || '').slice(0, 4000),
    deadline: isValidISODate(raw.deadline) ? raw.deadline : '',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    tasks: Array.isArray(raw.tasks) ? raw.tasks.map(normalizeTask).filter(Boolean) : []
  };
}

function normalizeState(raw) {
  const clean = {
    version: DATA_VERSION,
    projects: [],
    groups: [],
    events: [],
    activeProjectId: null,
    settings: {
      theme: 'dark',
      notifications: true,
      permAsked: false,
      view: 'project',
      workHoursPerDay: DEFAULT_WORK_HOURS,
      workDaysMode: 'mon-fri',
      skipDates: []
    },
    workLog: {},
    timer: null,
    trash: []
  };

  if (raw && typeof raw === 'object') {
    if (Array.isArray(raw.projects)) {
      clean.projects = raw.projects.map(normalizeProject).filter(Boolean);
    }
    if (Array.isArray(raw.groups)) {
      clean.groups = raw.groups.map(normalizeGroup).filter(Boolean).slice(0, 200);
    }
    if (Array.isArray(raw.events)) {
      clean.events = raw.events.map(normalizeEvent).filter(Boolean).slice(0, 4000);
    }
    if (raw.settings && typeof raw.settings === 'object') {
      clean.settings.theme = raw.settings.theme === 'light' ? 'light' : 'dark';
      clean.settings.notifications = raw.settings.notifications !== false;
      clean.settings.permAsked = !!raw.settings.permAsked;
      clean.settings.view = raw.settings.view === 'today' ? 'today' : 'project';
      const hours = Number(raw.settings.workHoursPerDay);
      clean.settings.workHoursPerDay = (isFinite(hours) && hours >= 0.5 && hours <= 24) ? hours : DEFAULT_WORK_HOURS;
      clean.settings.workDaysMode = (raw.settings.workDaysMode === 'all' || raw.settings.workDaysMode === 'mon-sat')
        ? raw.settings.workDaysMode
        : 'mon-fri';
      if (Array.isArray(raw.settings.skipDates)) {
        const dates = [];
        raw.settings.skipDates.forEach((value) => {
          if (isValidISODate(value) && dates.indexOf(value) === -1 && dates.length < 200) dates.push(value);
        });
        clean.settings.skipDates = dates.sort();
      }
    }
    if (raw.workLog && typeof raw.workLog === 'object') {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 180);
      const cutoffISO = toISODate(cutoff);
      Object.keys(raw.workLog).forEach((key) => {
        const value = Number(raw.workLog[key]);
        if (/^\d{4}-\d{2}-\d{2}$/.test(key) && key >= cutoffISO && isFinite(value) && value > 0) {
          clean.workLog[key] = Math.round(value);
        }
      });
    }
    if (raw.timer && typeof raw.timer === 'object' && raw.timer.taskId) {
      clean.timer = {
        taskId: String(raw.timer.taskId),
        startedAt: Number(raw.timer.startedAt) || Date.now(),
        lastCommit: Number(raw.timer.lastCommit) || Number(raw.timer.startedAt) || Date.now()
      };
      let exists = false;
      clean.projects.forEach((project) => {
        walkTasks(project.tasks, (task) => { if (task.id === clean.timer.taskId) exists = true; });
      });
      if (!exists) clean.timer = null;
    }
    if (Array.isArray(raw.trash)) {
      clean.trash = raw.trash.slice(0, TRASH_LIMIT).map(normalizeTrashEntry).filter(Boolean);
    }
    const ids = clean.projects.map((project) => project.id);
    clean.activeProjectId = ids.indexOf(raw.activeProjectId) >= 0 ? raw.activeProjectId : (ids[0] || null);
  }

  return clean;
}

/* ----------------------------- Операции с деревом ------------------------ */

function walkTasks(list, visit, parents) {
  (list || []).forEach((task) => {
    const path = (parents || []).concat(task);
    visit(task, path);
    walkTasks(task.children, visit, path);
  });
}

function countTasks(project) {
  let count = 0;
  walkTasks(project ? project.tasks : [], () => { count += 1; });
  return count;
}

function findProjectById(id) {
  return state.projects.find((project) => project.id === id) || null;
}

function getActiveProject() {
  return findProjectById(state.activeProjectId);
}

function ensureActiveProject() {
  const exists = findProjectById(state.activeProjectId);
  if (!exists) state.activeProjectId = state.projects.length ? state.projects[0].id : null;
  return getActiveProject();
}

/**
 * Ищет задачу в проекте. Возвращает { task, parents, list },
 * где list — массив, в котором лежит задача (для удаления и перестановок).
 */
function findTaskPath(project, id, list, parents) {
  const currentList = list || (project ? project.tasks : []);
  const currentParents = parents || [];
  for (let i = 0; i < currentList.length; i += 1) {
    const task = currentList[i];
    if (task.id === id) return { task, parents: currentParents, list: currentList };
    const found = findTaskPath(project, id, task.children, currentParents.concat(task));
    if (found) return found;
  }
  return null;
}

function findTaskEverywhere(id) {
  for (let i = 0; i < state.projects.length; i += 1) {
    const project = state.projects[i];
    const found = findTaskPath(project, id);
    if (found) return { project, task: found.task, parents: found.parents, list: found.list };
  }
  return null;
}

function addTaskTo(project, parentTask, title) {
  const task = createTask(title);
  if (parentTask) {
    parentTask.children.push(task);
    parentTask.collapsed = false;
  } else {
    project.tasks.push(task);
  }
  return task;
}

function removeTaskFrom(project, id) {
  const found = findTaskPath(project, id);
  if (!found) return null;
  const index = found.list.indexOf(found.task);
  if (index >= 0) found.list.splice(index, 1);
  return found.task;
}

function moveTaskWithinSiblings(project, id, delta) {
  const found = findTaskPath(project, id);
  if (!found) return false;
  const index = found.list.indexOf(found.task);
  const target = index + delta;
  if (index < 0 || target < 0 || target >= found.list.length) return false;
  found.list.splice(index, 1);
  found.list.splice(target, 0, found.task);
  return true;
}

/** Сделать задачу подзадачей предыдущей задачи того же уровня. */
function indentTask(project, id) {
  const found = findTaskPath(project, id);
  if (!found) return false;
  const index = found.list.indexOf(found.task);
  if (index <= 0) return false;
  const previous = found.list[index - 1];
  found.list.splice(index, 1);
  previous.children.push(found.task);
  previous.collapsed = false;
  return true;
}

/** Вынести задачу из родителя и вставить сразу под ним. */
function outdentTask(project, id) {
  const found = findTaskPath(project, id);
  if (!found || !found.parents.length) return false;
  const parent = found.parents[found.parents.length - 1];
  const grandList = found.parents.length > 1
    ? found.parents[found.parents.length - 2].children
    : project.tasks;
  const index = parent.children.indexOf(found.task);
  if (index < 0) return false;
  parent.children.splice(index, 1);
  grandList.splice(grandList.indexOf(parent) + 1, 0, found.task);
  return true;
}

/** Отметка выполнения: вниз — вместе с подзадачами, вверх — снимает отметку у родителей. */
function setTaskDone(project, id, value) {
  const found = findTaskPath(project, id);
  if (!found) return false;
  found.task.done = !!value;
  walkTasks(found.task.children, (task) => { task.done = !!value; });
  if (!value) {
    found.parents.forEach((parent) => { parent.done = false; });
  }
  return true;
}

function setAllCollapsed(project, value) {
  walkTasks(project.tasks, (task) => {
    if (task.children.length) task.collapsed = !!value;
  });
}

function hasExpandedBranch(project) {
  let expanded = false;
  walkTasks(project.tasks, (task) => {
    if (task.children.length && !task.collapsed) expanded = true;
  });
  return expanded;
}

/* -------------------------------- Статистика ----------------------------- */

function isOverdueTask(task) {
  if (!task || task.done || !task.deadline) return false;
  const days = daysUntil(task.deadline);
  return days !== null && days < 0;
}

function taskSubtreeStats(task) {
  const stats = { total: 0, done: 0, plan: 0, fact: 0, planDone: 0, overdue: 0 };
  walkTasks([task], (item) => {
    const plan = taskPlanHours(item);
    stats.total += 1;
    if (item.done) {
      stats.done += 1;
      stats.planDone += plan;
    }
    stats.plan += plan;
    stats.fact += taskFactHours(item);
    if (isOverdueTask(item)) stats.overdue += 1;
  });
  return stats;
}

function projectStats(project) {
  const stats = {
    total: 0, done: 0, plan: 0, fact: 0, planDone: 0,
    overdue: 0, planActive: 0, factActive: 0
  };
  walkTasks(project.tasks, (task) => {
    const plan = taskPlanHours(task);
    const fact = taskFactHours(task);
    stats.total += 1;
    stats.plan += plan;
    stats.fact += fact;
    if (task.done) {
      stats.done += 1;
      stats.planDone += plan;
    } else {
      stats.planActive += plan;
      stats.factActive += fact;
    }
    if (isOverdueTask(task)) stats.overdue += 1;
  });
  stats.percent = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
  stats.timePercent = stats.plan > 0 ? Math.round((stats.fact / stats.plan) * 100) : null;
  stats.planPercent = stats.plan > 0 ? Math.round((stats.planDone / stats.plan) * 100) : 0;
  return stats;
}

/* ------------------- Распределение дедлайнов по задачам ------------------ */

/**
 * Рекомендует дедлайны задач пропорционально плановым часам
 * от сегодняшнего дня до общего дедлайна проекта.
 * Задачи без плана получают минимальный вес, чтобы тоже иметь срок.
 */
function planProjectDeadlines(project, options) {
  const opts = Object.assign({
    skipDone: true,
    workdays: true,
    hoursPerDay: DEFAULT_WORK_HOURS,
    workDays: DEFAULT_WORK_DAYS
  }, options || {});
  if (!project) return { ok: false, error: 'Проект не выбран.' };
  if (!project.deadline) return { ok: false, error: 'У проекта не задан общий дедлайн — задайте его в свойствах проекта.' };

  const start = startOfToday();
  const end = parseISODate(project.deadline);
  if (!end) return { ok: false, error: 'Не удалось прочитать дедлайн проекта.' };
  if (end.getTime() < start.getTime()) {
    return { ok: false, error: 'Дедлайн проекта уже в прошлом — измените дату проекта.' };
  }

  const items = [];
  (function collect(list, depth) {
    list.forEach((task) => {
      if (opts.skipDone && task.done) return;
      const plan = taskPlanHours(task);
      items.push({
        taskId: task.id,
        title: task.title,
        depth,
        planHours: plan,
        oldDeadline: task.deadline || '',
        weight: Math.max(0.25, plan)
      });
      collect(task.children, depth + 1);
    });
  }(project.tasks, 0));

  if (!items.length) return { ok: false, error: 'Нет активных задач для распределения.' };

  const availDays = opts.workdays
    ? countWorkingDays(start, end, opts.workDays)
    : Math.round((end.getTime() - start.getTime()) / DAY_MS);

  if (availDays < 1) {
    return { ok: false, error: 'До дедлайна проекта не осталось ' + (opts.workdays ? 'рабочих дней' : 'дней') + '.' };
  }

  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  const totalPlan = items.reduce((sum, item) => sum + item.planHours, 0);

  let cumulative = 0;
  items.forEach((item) => {
    cumulative += item.weight;
    let dayIndex = Math.ceil((cumulative / totalWeight) * availDays);
    if (dayIndex < 1) dayIndex = 1;
    if (dayIndex > availDays) dayIndex = availDays;
    const date = opts.workdays
      ? addWorkingDays(start, dayIndex, opts.workDays)
      : new Date(start.getTime() + dayIndex * DAY_MS);
    item.newDeadline = toISODate(date);
  });

  const perDay = totalPlan / availDays;
  return {
    ok: true,
    items,
    availDays,
    totalPlan,
    perDay,
    risk: perDay > opts.hoursPerDay,
    hoursPerDay: opts.hoursPerDay,
    workdays: opts.workdays
  };
}

/* ---------------------------- Хранилище и состояние ---------------------- */

const storage = { ok: true, error: null, onFail: null };
let loadError = null;

function probeStorage() {
  try {
    const key = '__planner_probe__';
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    storage.ok = true;
  } catch (error) {
    storage.ok = false;
    storage.error = error && error.message ? error.message : String(error);
  }
}

function loadState() {
  probeStorage();
  let raw = null;
  if (storage.ok) {
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      storage.ok = false;
      storage.error = String(error);
    }
  }
  let parsed = null;
  if (raw) {
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      loadError = 'Сохранённые данные повреждены — начали с чистого листа.';
    }
  }
  return normalizeState(parsed);
}

function saveState() {
  if (!storage.ok) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    storage.ok = false;
    storage.error = error && error.message ? error.message : String(error);
    if (typeof storage.onFail === 'function') storage.onFail(storage.error);
    return false;
  }
}

function addWorkLog(dateISO, seconds) {
  const value = Math.round(seconds);
  if (value <= 0) return;
  state.workLog[dateISO] = (Number(state.workLog[dateISO]) || 0) + value;
}

/* -------------------------------- Корзина -------------------------------- */

function normalizeTrashEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const type = raw.type === 'project' ? 'project' : (raw.type === 'task' ? 'task' : null);
  if (!type) return null;
  const payload = type === 'project' ? normalizeProject(raw.payload) : normalizeTask(raw.payload);
  if (!payload) return null;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid('tr'),
    type: type,
    title: String(raw.title || payload.title || payload.name || '—').slice(0, 200),
    deletedAt: typeof raw.deletedAt === 'string' ? raw.deletedAt : new Date().toISOString(),
    projectId: typeof raw.projectId === 'string' ? raw.projectId : '',
    projectName: String(raw.projectName || '').slice(0, 200),
    index: clampNum(Number(raw.index) || 0, 0, 100000),
    parentIds: Array.isArray(raw.parentIds) ? raw.parentIds.filter((id) => typeof id === 'string') : [],
    payload: payload
  };
}

function addToTrash(entry) {
  state.trash.unshift(entry);
  if (state.trash.length > TRASH_LIMIT) state.trash.length = TRASH_LIMIT;
}

function findTrashEntry(trashId) {
  return state.trash.find((entry) => entry.id === trashId) || null;
}

/* --------------------------- Панель «Сегодня» ---------------------------- */

/**
 * Задачи из всех проектов: просроченные, с дедлайном сегодня и с напоминанием на сегодня.
 * Каждая задача попадает только в одну группу — дублей нет.
 */
function collectTodayTasks() {
  const today = todayISO();
  const groups = { overdue: [], dueToday: [], reminders: [] };
  const seen = new Set();

  state.projects.forEach((project) => {
    walkTasks(project.tasks, (task, path) => {
      if (task.done || seen.has(task.id)) return;
      const days = task.deadline ? daysUntil(task.deadline) : null;
      let group = null;
      if (days !== null && days < 0) group = 'overdue';
      else if (days === 0) group = 'dueToday';
      else if (task.reminderAt && String(task.reminderAt).slice(0, 10) === today) group = 'reminders';
      if (!group) return;
      seen.add(task.id);
      groups[group].push({ project: project, task: task, path: path.slice(0, -1) });
    });
  });

  groups.overdue.sort((a, b) => String(a.task.deadline).localeCompare(String(b.task.deadline)));
  groups.dueToday.sort((a, b) => String(a.task.deadline).localeCompare(String(b.task.deadline)));
  groups.reminders.sort((a, b) => String(a.task.reminderAt).localeCompare(String(b.task.reminderAt)));

  return {
    groups: groups,
    total: groups.overdue.length + groups.dueToday.length + groups.reminders.length
  };
}

let state = loadState();
