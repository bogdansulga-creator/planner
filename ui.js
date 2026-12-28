/* ==========================================================================
   Планер — интерфейс: рендер, диалоги, контекстное меню, тосты.
   ========================================================================== */

'use strict';

const PRIORITY_LABEL = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };

const ICONS = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="16 9.5 10.8 15 8 12.3"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5.4v13.2L19 12z"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
  chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>',
  chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="2.5"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14.5"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  arrowUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="6"/><polyline points="6 12 12 6 18 12"/></svg>',
  arrowDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="18"/><polyline points="6 12 12 18 18 12"/></svg>',
  indent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 8 7 12 3 16"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="12" x2="11" y2="12"/><line x1="21" y1="18" x2="3" y2="18"/></svg>',
  outdent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 8 3 12 7 16"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="12" x2="11" y2="12"/><line x1="21" y1="18" x2="3" y2="18"/></svg>',
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="2.5"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/><line x1="3" y1="10" x2="21" y2="10"/><polyline points="8.5 15 11 17.5 15.5 13"/></svg>',
  restore: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="2.5"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="7.5" y1="14" x2="7.5" y2="17.5"/><line x1="12" y1="14" x2="12" y2="17.5"/><line x1="16.5" y1="14" x2="16.5" y2="17.5"/></svg>'
};

/* Состояние интерфейса (в localStorage не пишется) */
const ui = {
  search: '',
  filter: 'all',
  editingProjectId: null,
  editingTaskId: null,
  editingTaskProjectId: null,
  editingEventId: null,
  editingEventDate: '',
  editingEventOccurrence: '',
  view: state.settings.view === 'today' ? 'today' : 'project',
  groupFilter: '',
  colorFilter: '',
  quickEventColor: '',
  quickEventGroup: '',
  miniCursor: null,
  miniDay: '',
  calendar: { view: 'month', cursor: null, day: '', hiddenGroups: [], hiddenColors: [] }
};
let searchTimer = null;

/* ============================== Рендер ============================== */

function renderAll() {
  refreshTodayHighlight();
  renderSidebar();
  if (typeof renderXmas === 'function') renderXmas();
  if (ui.view === 'today') renderTodayView();
  else renderProjectView();
  renderTimerPill();
  updateTimerDisplays();
  renderPlannerFilters();
  const calDialog = document.getElementById('calendarDialog');
  if (calDialog && calDialog.open) {
    renderCalendar();
    renderCalendarDay();
  }
  if (typeof renderXmasPost === 'function') renderXmasPost();
}

function renderSidebar() {
  const list = $('#projectList');
  const today = collectTodayTasks();
  const todayHtml = '<button type="button" class="project-item today-item' + (ui.view === 'today' ? ' active' : '') + '" data-act="open-today">'
    + '<span class="today-icon">' + ICONS.today + '</span>'
    + '<span class="today-name">Сегодня</span>'
    + (today.total ? '<span class="today-badge">' + today.total + '</span>' : '')
    + '</button>';
  const calendarHtml = '<button type="button" class="project-item today-item" data-act="open-calendar">'
    + '<span class="today-icon">' + ICONS.calendar + '</span>'
    + '<span class="today-name">Календарь</span>'
    + '</button>'
    + '<div class="mini-cal" id="miniCal"></div>';

  if (!state.projects.length) {
    list.innerHTML = todayHtml + calendarHtml + '<div class="side-empty">Пока нет проектов.<br>Нажмите «+», чтобы создать первый.</div>';
    renderMiniCalendar();
    return;
  }

  const projectsHtml = state.projects.map((project) => {
    const stats = projectStats(project);
    const bits = [stats.done + '/' + stats.total + ' · ' + stats.percent + '%'];
    if (project.deadline) {
      const days = daysUntil(project.deadline);
      const overdue = days !== null && days < 0 && !(stats.total > 0 && stats.done === stats.total);
      bits.push(overdue ? '<span class="pi-overdue">просрочен</span>' : fmtDateHuman(project.deadline));
    }
    return '<div class="project-item' + (project.id === state.activeProjectId && ui.view === 'project' ? ' active' : '') + '" data-project="' + project.id + '" draggable="true">'
      + '<div class="pi-main" data-act="select-project">'
      + '<div class="pi-name">' + escapeHtml(project.name) + '</div>'
      + '<div class="pi-sub">' + bits.join(' · ') + '</div>'
      + '<div class="pi-bar"><i style="width:' + stats.percent + '%"></i></div>'
      + '</div>'
      + '<button class="icon-btn pi-more" data-act="project-menu" aria-label="Действия с проектом">' + ICONS.more + '</button>'
      + '</div>';
  }).join('');

  list.innerHTML = todayHtml + calendarHtml + projectsHtml;
  renderMiniCalendar();
}

function renderProjectView() {
  const project = getActiveProject();
  const header = $('#projectHeader');
  const toolbar = $('#toolbar');
  const tracker = $('#tracker');
  const tree = $('#taskTree');
  const empty = $('#emptyState');

  if (!project) {
    header.innerHTML = '';
    tracker.innerHTML = '';
    tree.innerHTML = '';
    toolbar.classList.add('hidden');
    empty.classList.remove('hidden');
    empty.innerHTML = projectsEmptyHtml();
    return;
  }

  empty.classList.add('hidden');
  empty.innerHTML = '';
  toolbar.classList.remove('hidden');
  header.innerHTML = projectHeaderHtml(project);
  tracker.innerHTML = trackerHtml(project);
  tree.innerHTML = taskTreeHtml(project);
  updateResultCount(project);
  updateCollapseButton(project);
}

function projectsEmptyHtml() {
  return '<div class="empty-emoji">&#128193;</div>'
    + '<h2>Начните с проекта</h2>'
    + '<p>Проект хранит задачи и подзадачи, общий дедлайн и прогресс. Всё автоматически сохраняется в этом браузере.</p>'
    + '<button class="btn primary" id="emptyAddProject">' + ICONS.plus + 'Создать проект</button>';
}

/* --------------------------- Панель «Сегодня» --------------------------- */

function setView(mode) {
  ui.view = mode === 'today' ? 'today' : 'project';
  state.settings.view = ui.view;
  saveState();
  renderAll();
}

function openTodayView() {
  closeSidebarDrawer();
  setView('today');
}

function renderTodayView() {
  const info = collectTodayTasks();
  const header = $('#projectHeader');
  const toolbar = $('#toolbar');
  const tracker = $('#tracker');
  const tree = $('#taskTree');
  const empty = $('#emptyState');

  empty.classList.add('hidden');
  empty.innerHTML = '';
  toolbar.classList.add('hidden');
  tracker.innerHTML = '';
  header.innerHTML = todayHeaderHtml(info);
  tree.innerHTML = todayListHtml(info);
}

function todayHeaderHtml(info) {
  const chips = [
    '<span class="stat-chip' + (info.groups.overdue.length ? ' danger' : '') + '">' + ICONS.alert
      + 'Просрочено <b>' + info.groups.overdue.length + '</b></span>',
    '<span class="stat-chip">' + ICONS.calendar
      + 'Дедлайн сегодня <b>' + info.groups.dueToday.length + '</b></span>',
    '<span class="stat-chip">' + ICONS.bell
      + 'Напоминания <b>' + info.groups.reminders.length + '</b></span>'
  ];
  return '<div class="ph-top">'
    + '<div class="ph-title"><h1>Сегодня</h1><p>' + fmtDateFull(todayISO()) + ' · задачи из всех проектов</p></div>'
    + '<div class="ph-actions"><button class="btn ghost" data-act="today-to-project">' + ICONS.folder + 'К проектам</button></div>'
    + '</div>'
    + '<div class="ph-chips">' + chips.join('') + '</div>';
}

function todayListHtml(info) {
  if (!info.total) {
    return '<div class="tree-empty"><span>На сегодня ничего не запланировано и просроченного нет.</span>'
      + '<small>Задачи попадают сюда, если у них дедлайн сегодня или раньше либо напоминание на сегодня.</small></div>';
  }
  const groups = [
    { key: 'overdue', title: 'Просрочено', items: info.groups.overdue },
    { key: 'dueToday', title: 'Дедлайн сегодня', items: info.groups.dueToday },
    { key: 'reminders', title: 'Напоминания на сегодня', items: info.groups.reminders }
  ];
  return groups.map((group) => {
    if (!group.items.length) return '';
    return '<section class="today-group">'
      + '<h2 class="today-group-title">' + group.title + '<span>' + group.items.length + '</span></h2>'
      + group.items.map((entry) => todayRowHtml(entry, group.key)).join('')
      + '</section>';
  }).join('');
}

function todayRowHtml(entry, groupKey) {
  const task = entry.task;
  const plan = taskPlanHours(task);
  const fact = taskFactHours(task);
  const chips = ['<span class="chip chip-prio-' + task.priority + '">' + PRIORITY_LABEL[task.priority] + '</span>'];
  if (task.deadline) chips.push(deadlineChip(task));
  if (task.reminderAt) chips.push(reminderChip(task));
  if (plan > 0 || fact > 0) {
    chips.push('<span class="chip chip-hours' + (plan > 0 && fact > plan ? ' over' : '') + '">'
      + ICONS.clock + 'план ' + fmtHours(plan) + ' · факт ' + fmtHours(fact) + '</span>');
  }
  return '<div class="today-row' + (groupKey === 'overdue' ? ' overdue' : '') + '" data-task="' + task.id + '" data-project="' + entry.project.id + '">'
    + '<button class="check-btn" data-act="today-done" role="checkbox" aria-checked="false" aria-label="Отметить выполненной"></button>'
    + '<div class="today-main" data-act="today-open">'
    + '<div class="today-task"><span class="plaque ' + taskPlaqueClass(task) + '">' + escapeHtml(task.title) + '</span></div>'
    + '<div class="today-path"><span class="today-project">' + escapeHtml(entry.project.name) + '</span>'
    + (entry.path.length ? ' › ' + entry.path.map((parent) => escapeHtml(parent.title)).join(' › ') : '')
    + '</div>'
    + '<div class="today-chips">' + chips.join('') + '</div>'
    + '</div>'
    + '</div>';
}

function projectHeaderHtml(project) {
  const stats = projectStats(project);
  const chips = [];

  if (project.deadline) {
    const days = daysUntil(project.deadline);
    const completed = stats.total > 0 && stats.done === stats.total;
    let cls = 'stat-chip';
    let text = 'Дедлайн: ' + fmtDateFull(project.deadline);
    if (completed) {
      text += ' · всё готово';
    } else if (days !== null && days < 0) {
      cls += ' danger';
      text += ' · ' + daysLabel(days);
    } else if (days !== null) {
      if (days <= 3) cls += ' warn';
      text += ' · ' + daysLabel(days);
    }
    chips.push('<span class="' + cls + '" title="Общий дедлайн проекта">' + ICONS.calendar + '<span>' + text + '</span></span>');
  }

  chips.push('<span class="stat-chip">' + ICONS.checkCircle + 'Выполнено <b>' + stats.done + '</b> из <b>' + stats.total + '</b></span>');

  if (stats.overdue) {
    chips.push('<span class="stat-chip danger">' + ICONS.alert + 'Просрочено <b>' + stats.overdue + '</b></span>');
  }

  chips.push('<span class="stat-chip">' + ICONS.clock + 'План <b>' + fmtHours(stats.plan) + '</b></span>');
  chips.push('<span class="stat-chip">' + ICONS.clock + 'Факт <b>' + fmtHours(stats.fact) + '</b></span>');

  const todaySeconds = Number(state.workLog[todayISO()]) || 0;
  if (todaySeconds > 0) {
    chips.push('<span class="stat-chip">' + ICONS.play + 'Сегодня <b>' + fmtDurationSec(todaySeconds) + '</b></span>');
  }

  return '<div class="ph-top">'
    + '<div class="ph-title"><h1>' + escapeHtml(project.name) + '</h1>'
    + (project.description ? '<p>' + escapeHtml(project.description) + '</p>' : '')
    + '</div>'
    + '<div class="ph-actions">'
    + '<button class="btn ghost" data-act="edit-project">' + ICONS.edit + 'Редактировать</button>'
    + '<button class="btn primary" data-act="add-task">' + ICONS.plus + 'Задача</button>'
    + '</div>'
    + '</div>'
    + '<div class="ph-chips">' + chips.join('') + '</div>';
}

function trackerHtml(project) {
  const stats = projectStats(project);
  const timePercent = stats.timePercent;
  const planPercent = stats.planPercent;
  const factPercent = timePercent === null ? 0 : Math.min(100, timePercent);
  const over = timePercent !== null && timePercent > 100;

  let cards = '<div class="card">'
    + '<div class="progress-head"><span class="label">Прогресс задач</span><span class="value">' + stats.percent + '%</span></div>'
    + '<div class="bar"><i class="green" style="width:' + stats.percent + '%"></i></div>'
    + '<div class="progress-sub">Выполнено <b>' + stats.done + '</b> из <b>' + stats.total + '</b> задач'
    + (stats.overdue ? ' · просрочено <b>' + stats.overdue + '</b>' : '')
    + '</div></div>';

  cards += '<div class="card">'
    + '<div class="progress-head"><span class="label">Прогресс по времени</span>'
    + '<span class="value">' + (timePercent === null ? '—' : timePercent + '%') + '</span></div>'
    + '<div class="dual-bars">'
    + '<div class="dual-row" title="Сколько плановых часов закрыто выполненными задачами">'
    + '<span class="dual-name">План</span>'
    + '<span class="bar slim"><i class="green" style="width:' + planPercent + '%"></i></span>'
    + '<span class="dual-value">' + fmtHours(stats.planDone) + ' / ' + fmtHours(stats.plan) + '</span>'
    + '</div>'
    + '<div class="dual-row" title="Сколько часов уже отработано относительно плана проекта">'
    + '<span class="dual-name">Факт</span>'
    + '<span class="bar slim' + (over ? ' over' : '') + '"><i style="width:' + factPercent + '%"></i></span>'
    + '<span class="dual-value">' + fmtHours(stats.fact) + ' / ' + fmtHours(stats.plan) + '</span>'
    + '</div>'
    + '</div>'
    + '<div class="progress-sub">' + (over
      ? 'Перерасход: факт больше плана на <b>' + fmtHours(stats.fact - stats.plan) + '</b>'
      : 'Осталось по плану <b>' + fmtHours(stats.planActive) + '</b>')
    + (stats.factActive > 0 && !over ? ' · в активных задачах <b>' + fmtHours(stats.factActive) + '</b>' : '')
    + '</div></div>';

  let risk = '';
  if (project.deadline && !(stats.total > 0 && stats.done === stats.total)) {
    const days = daysUntil(project.deadline);
    const deadlineDate = parseISODate(project.deadline);
    if (days !== null && days < 0) {
      risk = 'Дедлайн проекта уже прошёл (' + fmtDateFull(project.deadline) + '), а выполнены не все задачи.';
    } else if (days !== null && deadlineDate && stats.planActive > 0) {
      const workDaysLeft = countWorkingDays(startOfToday(), deadlineDate, getWorkDaysConfig());
      const norm = state.settings.workHoursPerDay;
      if (workDaysLeft < 1) {
        risk = 'По вашему графику до дедлайна не осталось рабочих дней, а в активных задачах '
          + fmtHours(stats.planActive) + ' плана.';
      } else {
        const needPerDay = stats.planActive / workDaysLeft;
        if (needPerDay > norm) {
          risk = 'Риск просрочки: по графику осталось ' + workDaysLeft + ' '
            + word(workDaysLeft, 'рабочий день', 'рабочих дня', 'рабочих дней')
            + ', а плановых часов в активных задачах ' + fmtHours(stats.planActive)
            + ' — это ≈ ' + fmtHours(needPerDay) + ' в день при норме ' + fmtHours(norm) + '.';
        }
      }
    }
  }

  return '<div class="tracker-top">' + cards + '</div>'
    + (risk ? '<div class="risk-box">' + ICONS.alert + '<span>' + risk + '</span></div>' : '')
    + dayBarsHtml();
}

function dayBarsHtml() {
  const days = [];
  const now = new Date();
  for (let i = 13; i >= 0; i -= 1) {
    days.push(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i));
  }
  const values = days.map((date) => Number(state.workLog[toISODate(date)]) || 0);
  const max = Math.max.apply(null, values.concat([1]));
  const total = values.reduce((sum, value) => sum + value, 0);

  if (total <= 0) {
    return '<div class="card day-card">'
      + '<div class="day-head"><span class="label">Работа по дням (за 14 дней)</span><span class="total">пока пусто</span></div>'
      + '<div class="progress-sub">Часы попадают сюда, когда вы работаете по таймеру: нажмите ▶ на задаче.</div>'
      + '</div>';
  }

  let bars = '';
  days.forEach((date, index) => {
    const value = values[index];
    const height = value > 0 ? Math.max(9, Math.round((value / max) * 100)) : 3;
    const isToday = index === days.length - 1;
    bars += '<div class="day-col' + (value > 0 ? ' has' : '') + (isToday ? ' today' : '') + '"'
      + ' title="' + fmtDateFull(toISODate(date)) + ': ' + fmtDurationSec(value) + '">'
      + '<div class="day-track"><div class="day-fill" style="height:' + height + '%"></div></div>'
      + '<span class="day-label">' + date.getDate() + '</span>'
      + '</div>';
  });

  return '<div class="card day-card">'
    + '<div class="day-head"><span class="label">Работа по дням (за 14 дней, по таймеру)</span>'
    + '<span class="total">итого ' + fmtDurationSec(total) + '</span></div>'
    + '<div class="day-bars">' + bars + '</div>'
    + '</div>';
}

function computeVisibility(project) {
  const query = ui.search.trim().toLowerCase();
  const filter = ui.filter;
  const groupFilter = ui.groupFilter || '';
  const colorFilter = ui.colorFilter || '';
  const isFiltered = !!query || filter !== 'all' || !!groupFilter || !!colorFilter;
  const visible = new Set();

  const matches = (task) => {
    if (query) {
      const haystack = (task.title + '\n' + (task.note || '')).toLowerCase();
      if (haystack.indexOf(query) === -1) return false;
    }
    if (filter === 'active' && task.done) return false;
    if (filter === 'done' && !task.done) return false;
    if (filter === 'overdue' && !isOverdueTask(task)) return false;
    if (groupFilter && task.group !== groupFilter) return false;
    if (colorFilter && resolveTaskColor(task) !== colorFilter) return false;
    return true;
  };

  const walk = (list, ancestors) => {
    list.forEach((task) => {
      if (matches(task)) {
        visible.add(task.id);
        ancestors.forEach((parent) => visible.add(parent.id));
      }
      walk(task.children, ancestors.concat(task));
    });
  };
  walk(project.tasks, []);

  return { visible, isFiltered, query };
}

function taskTreeHtml(project) {
  if (!project.tasks.length) {
    return '<div class="tree-empty"><span>В этом проекте пока нет задач</span>'
      + '<button class="btn primary small" data-act="add-root-task">' + ICONS.plus + 'Добавить задачу</button></div>'
      + quickTaskAddHtml();
  }

  const visibility = computeVisibility(project);
  let html = '';
  const renderList = (list, depth) => {
    list.forEach((task) => {
      if (visibility.isFiltered && !visibility.visible.has(task.id)) return;
      html += taskRowHtml(task, depth, visibility.query, visibility.isFiltered);
      const isOpen = visibility.isFiltered ? true : !task.collapsed;
      if (isOpen) renderList(task.children, depth + 1);
    });
  };
  renderList(project.tasks, 0);

  if (!html.trim()) {
    return '<div class="no-results">Ничего не найдено. Измените запрос или фильтр.</div>';
  }
  return html + quickTaskAddHtml();
}

function taskRowHtml(task, depth, query, filtered) {
  const stats = taskSubtreeStats(task);
  const hasChildren = task.children.length > 0;
  const overdue = isOverdueTask(task);
  const running = !!state.timer && state.timer.taskId === task.id;
  const isOpen = filtered ? true : !task.collapsed;

  const classes = ['task-row'];
  if (task.done) classes.push('done');
  if (overdue) classes.push('overdue');
  if (running) classes.push('running');

  const chevron = hasChildren ? (isOpen ? ICONS.chevronDown : ICONS.chevronRight) : '';

  let actions = '<div class="t-actions">';
  actions += '<button class="icon-btn" data-act="timer" title="' + (running ? 'Остановить таймер' : 'Запустить таймер') + '" aria-label="Таймер">'
    + (running ? ICONS.stop : ICONS.play) + '</button>';
  if (running) actions += '<span class="timer-elapsed" data-elapsed>00:00:00</span>';
  actions += '<button class="icon-btn" data-act="menu" title="Действия" aria-label="Действия с задачей">' + ICONS.more + '</button>';
  actions += '</div>';

  return '<div class="' + classes.join(' ') + '" data-task="' + task.id + '" style="--depth:' + depth + '">'
    + '<button class="tw-btn' + (hasChildren ? '' : ' empty') + '" data-act="collapse" aria-label="Свернуть или развернуть">' + chevron + '</button>'
    + '<button class="check-btn" data-act="toggle-done" role="checkbox" aria-checked="' + (task.done ? 'true' : 'false') + '" aria-label="Отметить выполненной">'
    + (task.done ? ICONS.check : '') + '</button>'
    + '<div class="t-main" data-act="edit">'
    + '<div class="t-title-wrap">'
    + '<div class="t-title"><span class="plaque ' + taskPlaqueClass(task) + '">' + highlightText(task.title, query) + '</span></div>'
    + (task.note ? '<div class="t-note">' + highlightText(firstLine(task.note), query) + '</div>' : '')
    + '</div>'
    + '<div class="t-meta">' + rowChips(task, stats, hasChildren) + '</div>'
    + '</div>'
    + actions
    + '</div>';
}

/** Класс плашки названия задачи: цвет группы или свой цвет, иначе нейтральная. */
function taskPlaqueClass(task) {
  const color = taskColorInfo(resolveTaskColor(task));
  return color ? 'c-' + color.id : 'neutral';
}

function rowChips(task, stats, hasChildren) {
  let html = '<span class="chip chip-prio-' + task.priority + '" title="Приоритет">' + PRIORITY_LABEL[task.priority] + '</span>';

  if (task.deadline) html += deadlineChip(task);

  const plan = taskPlanHours(task);
  const fact = taskFactHours(task);
  if (plan > 0 || fact > 0) {
    const over = plan > 0 && fact > plan;
    html += '<span class="chip chip-hours' + (over ? ' over' : '') + '" title="План ' + fmtHours(plan) + ', факт ' + fmtHours(fact) + '">'
      + ICONS.clock + 'план ' + fmtHours(plan) + ' · факт ' + fmtHours(fact) + '</span>';
  }

  if (task.reminderAt) html += reminderChip(task);

  if (hasChildren) {
    const percent = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
    html += '<span class="chip chip-sub" title="Выполнено ' + stats.done + ' из ' + stats.total + ' задач раздела">'
      + '<span class="mini-bar"><i style="width:' + percent + '%"></i></span>' + stats.done + '/' + stats.total + '</span>';
  }

  return html;
}

function deadlineChip(task) {
  const days = daysUntil(task.deadline);
  let cls = 'chip chip-deadline';
  let text = fmtDateHuman(task.deadline);
  if (task.done) {
    cls += ' muted';
  } else if (days !== null && days < 0) {
    cls += ' danger';
    text += ' · просрочено';
  } else if (days === 0) {
    cls += ' warn';
    text += ' · сегодня';
  } else if (days === 1) {
    cls += ' warn';
    text += ' · завтра';
  } else if (days !== null) {
    text += ' · ' + days + ' ' + word(days, 'день', 'дня', 'дней');
  }
  return '<span class="' + cls + '" title="Дедлайн: ' + fmtDateFull(task.deadline) + ' (' + daysLabel(days) + ')">' + ICONS.calendar + text + '</span>';
}

function reminderChip(task) {
  const date = parseLocalDateTime(task.reminderAt);
  if (!date) return '';
  let cls = 'chip chip-remind';
  if (date.getTime() <= Date.now() && !task.reminderShown && !task.done) cls += ' due';
  return '<span class="' + cls + '" title="Напоминание: ' + fmtDateTimeFull(task.reminderAt) + '">' + ICONS.bell + fmtDateTimeHuman(task.reminderAt) + '</span>';
}

function highlightText(text, query) {
  const safe = escapeHtml(text);
  if (!query) return safe;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  try {
    return safe.replace(new RegExp('(' + escaped + ')', 'ig'), '<mark>$1</mark>');
  } catch (error) {
    return safe;
  }
}

function updateResultCount(project) {
  const el = $('#resultCount');
  if (!el || !project) return;
  const total = countTasks(project);
  const visibility = computeVisibility(project);
  el.textContent = visibility.isFiltered
    ? 'Показано: ' + visibility.visible.size + ' из ' + total
    : 'Всего задач: ' + total;
}

function updateCollapseButton(project) {
  const btn = $('#btnToggleCollapse');
  if (!btn) return;
  btn.textContent = project && hasExpandedBranch(project) ? 'Свернуть всё' : 'Развернуть всё';
}

/* ============================ Тосты и подтверждения ============================ */

function toast(message, type, ms, action) {
  const stack = $('#toasts');
  if (!stack) return null;
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' toast-' + type : '');
  const icon = type === 'success' ? ICONS.checkCircle
    : type === 'warn' ? ICONS.alert
      : type === 'danger' ? ICONS.alert
        : ICONS.info;
  el.innerHTML = icon + '<span></span>';
  el.lastChild.textContent = String(message);

  const hide = () => {
    el.classList.add('hide');
    window.setTimeout(() => el.remove(), 320);
  };

  if (action && action.label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn small ghost toast-action';
    button.textContent = action.label;
    button.addEventListener('click', () => {
      hide();
      if (typeof action.onClick === 'function') action.onClick();
    });
    el.appendChild(button);
  }

  stack.appendChild(el);
  window.setTimeout(hide, ms || 3400);
  return { hide: hide };
}

function confirmDialog(options) {
  const opts = Object.assign({
    title: 'Подтвердите действие',
    message: '',
    confirmText: 'Удалить',
    cancelText: 'Отмена',
    altText: '',
    danger: true
  }, options || {});

  return new Promise((resolve) => {
    const dlg = $('#confirmDialog');
    const okBtn = $('#confirmOk');
    const cancelBtn = $('#confirmCancel');
    $('#confirmTitle').textContent = opts.title;
    $('#confirmMessage').textContent = opts.message;
    okBtn.textContent = opts.confirmText;
    cancelBtn.textContent = opts.cancelText;
    okBtn.className = 'btn ' + (opts.danger ? 'danger' : 'primary');
    const altBtn = $('#confirmAlt');
    altBtn.textContent = opts.altText || 'Только это';
    altBtn.classList.toggle('hidden', !opts.altText);

    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      altBtn.removeEventListener('click', onAlt);
      dlg.removeEventListener('close', onClose);
      if (dlg.open) dlg.close();
      resolve(value);
    };
    const onOk = () => finish(true);
    const onCancel = () => finish(false);
    const onAlt = () => finish('alt');
    altBtn.addEventListener('click', onAlt);
    const onClose = () => finish(false);

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    dlg.addEventListener('close', onClose);
    if (!dlg.open) dlg.showModal();
  });
}

/* ============================ Контекстное меню ============================ */

const ctxState = { items: [], onDocDown: null, onKey: null, onScroll: null };

function openCtxMenu(anchorEl, items) {
  const menu = $('#ctxMenu');
  closeCtxMenu();
  menu.innerHTML = items.map((item, index) => {
    if (item.sep) return '<div class="ctx-sep"></div>';
    return '<button type="button" class="ctx-item' + (item.danger ? ' danger' : '') + '" data-index="' + index + '"'
      + (item.disabled ? ' disabled' : '') + '>'
      + (item.icon || '') + '<span>' + escapeHtml(item.label) + '</span></button>';
  }).join('');
  menu.classList.remove('hidden');

  const rect = anchorEl.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  let left = rect.right - menuRect.width;
  if (left < 8) left = 8;
  if (left + menuRect.width > window.innerWidth - 8) left = window.innerWidth - 8 - menuRect.width;
  let top = rect.bottom + 6;
  if (top + menuRect.height > window.innerHeight - 8) top = Math.max(8, rect.top - menuRect.height - 6);
  menu.style.left = Math.round(left) + 'px';
  menu.style.top = Math.round(top) + 'px';

  ctxState.items = items;
  menu.addEventListener('click', onCtxClick);
  ctxState.onDocDown = (event) => { if (!menu.contains(event.target)) closeCtxMenu(); };
  ctxState.onKey = (event) => { if (event.key === 'Escape') closeCtxMenu(); };
  ctxState.onScroll = () => closeCtxMenu();
  window.setTimeout(() => {
    document.addEventListener('mousedown', ctxState.onDocDown, true);
    document.addEventListener('keydown', ctxState.onKey, true);
    document.addEventListener('scroll', ctxState.onScroll, true);
    window.addEventListener('resize', ctxState.onScroll);
  }, 0);
}

function onCtxClick(event) {
  const button = event.target.closest('.ctx-item');
  if (!button || button.disabled) return;
  const item = ctxState.items[Number(button.dataset.index)];
  closeCtxMenu();
  if (item && typeof item.onSelect === 'function') item.onSelect();
}

function closeCtxMenu() {
  const menu = $('#ctxMenu');
  if (!menu || menu.classList.contains('hidden')) return;
  menu.classList.add('hidden');
  menu.removeEventListener('click', onCtxClick);
  if (ctxState.onDocDown) document.removeEventListener('mousedown', ctxState.onDocDown, true);
  if (ctxState.onKey) document.removeEventListener('keydown', ctxState.onKey, true);
  if (ctxState.onScroll) {
    document.removeEventListener('scroll', ctxState.onScroll, true);
    window.removeEventListener('resize', ctxState.onScroll);
  }
  ctxState.onDocDown = null;
  ctxState.onKey = null;
  ctxState.onScroll = null;
  ctxState.items = [];
}

/* ============================ Диалоги ============================ */

function openDialog(id) {
  const dlg = document.getElementById(id);
  if (dlg && !dlg.open) dlg.showModal();
  return dlg;
}

function closeDialog(id) {
  const dlg = document.getElementById(id);
  if (dlg && dlg.open) dlg.close();
}

/* ============================== Календарь ============================== */

const MONTH_NAMES = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const WEEKDAY_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

/** Понедельник недели, в которую попадает дата. */
function startOfWeek(date) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const shift = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - shift);
  return copy;
}

function openCalendar() {
  if (!ui.calendar.cursor) ui.calendar.cursor = new Date();
  /* сначала показываем окно, иначе сетка ещё без размеров и предел плашек посчитать нельзя */
  openDialog('calendarDialog');
  renderCalendar();
}

function setCalendarView(view) {
  ui.calendar.view = view === 'week' ? 'week' : 'month';
  renderCalendar();
}

function moveCalendar(step) {
  const cursor = ui.calendar.cursor || new Date();
  if (ui.calendar.view === 'week') {
    cursor.setDate(cursor.getDate() + step * 7);
  } else {
    cursor.setDate(1);
    cursor.setMonth(cursor.getMonth() + step);
  }
  ui.calendar.cursor = cursor;
  renderCalendar();
}

function goCalendarToday() {
  ui.calendar.cursor = new Date();
  renderCalendar();
}

function calendarTitle() {
  const cursor = ui.calendar.cursor || new Date();
  if (ui.calendar.view === 'week') {
    const from = startOfWeek(cursor);
    const to = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 6);
    const tail = to.getDate() + ' ' + MONTH_NAMES[to.getMonth()].toLowerCase().slice(0, 3) + '. ' + to.getFullYear();
    if (from.getMonth() === to.getMonth()) return from.getDate() + ' – ' + tail;
    return from.getDate() + ' ' + MONTH_NAMES[from.getMonth()].toLowerCase().slice(0, 3) + '. – ' + tail;
  }
  return MONTH_NAMES[cursor.getMonth()] + ' ' + cursor.getFullYear();
}

/** Сколько недель занимает месяц (4–6 строк). */
function monthRowsCount(cursor) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  return Math.ceil((offset + days) / 7);
}

/**
 * Сколько плашек влезает в клетку месяца при высоте сетки gridHeight и rows строках.
 * Метрики повторяют CSS: обычная плашка ~14.5px, плотная ~12px, строка «+N» ~13px.
 */
function monthPlaqueMetric(gridHeight, rows, dense) {
  const safeRows = Math.max(1, Number(rows) || 6);
  const rowHeight = ((Number(gridHeight) || 0) - (safeRows - 1) * 5) / safeRows;
  const used = dense ? 34 : 44;
  const perPlaque = dense ? 16.4 : 20.1;
  return Math.floor((rowHeight - used) / perPlaque);
}

/** Предел плашек: обычный режим, а если четыре не влезают — плотный. */
function monthPlaqueLimit(gridHeight, rows) {
  const normal = monthPlaqueMetric(gridHeight, rows, false);
  if (normal >= 4) return Math.min(6, normal);
  const dense = monthPlaqueMetric(gridHeight, rows, true);
  if (dense >= 4) return Math.min(6, dense);
  return Math.max(2, Math.min(6, Math.max(normal, dense)));
}

/** Нужен ли плотный режим (иначе четыре плашки не поместятся). */
function monthGridDense(gridHeight, rows) {
  return monthPlaqueMetric(gridHeight, rows, false) < 4 && monthPlaqueMetric(gridHeight, rows, true) >= 4;
}

/** Сетка месяца или недели. */
function renderCalendar() {
  const dialog = document.getElementById('calendarDialog');
  if (!dialog) return;
  if (!ui.calendar.cursor) ui.calendar.cursor = new Date();
  renderCalendarFilters();
  const cursor = ui.calendar.cursor;
  const isWeek = ui.calendar.view === 'week';

  const title = document.getElementById('calTitle');
  if (title) title.textContent = calendarTitle();

  const head = document.getElementById('calGridHead');
  if (head) head.innerHTML = WEEKDAY_SHORT.map((name) => '<div class="cal-wd">' + name + '</div>').join('');

  document.querySelectorAll('#calendarDialog [data-view]').forEach((button) => {
    button.classList.toggle('active', (button.dataset.view === 'week') === isWeek);
  });

  const grid = document.getElementById('calGrid');
  if (!grid) return;
  const cells = [];
  let rows = 1;
  if (isWeek) {
    const from = startOfWeek(cursor);
    for (let i = 0; i < 7; i += 1) cells.push(new Date(from.getFullYear(), from.getMonth(), from.getDate() + i));
  } else {
    rows = monthRowsCount(cursor);
    const from = startOfWeek(new Date(cursor.getFullYear(), cursor.getMonth(), 1));
    for (let i = 0; i < rows * 7; i += 1) cells.push(new Date(from.getFullYear(), from.getMonth(), from.getDate() + i));
  }

  const dense = !isWeek && monthGridDense(grid.clientHeight, rows);
  const limit = isWeek ? 8 : monthPlaqueLimit(grid.clientHeight, rows);
  const today = todayISO();
  grid.className = 'cal-grid' + (isWeek ? ' week' : '') + (dense ? ' dense' : '');
  grid.innerHTML = cells.map((date) => calendarCellHtml(date, isWeek, today, limit)).join('');
}

function calendarCellHtml(date, isWeek, today, limitArg) {
  const iso = toISODate(date);
  const cursor = ui.calendar.cursor || new Date();
  const outside = !isWeek && date.getMonth() !== cursor.getMonth();
  const classes = ['cal-cell'];
  if (outside) classes.push('outside');
  if (iso === today) classes.push('today');
  if (isWeek) classes.push('week');
  classes.push('clickable');

  const events = eventsOnDate(iso).filter(eventVisibleInCalendar);
  const limit = Math.max(1, Number(limitArg) || 3);
  let eventsHtml = '';
  events.slice(0, limit).forEach((event) => {
    eventsHtml += '<span class="cal-ev plaque ' + eventPlaqueClass(event) + '" title="'
      + escapeHtml(event.title + (event.time ? ' · ' + event.time : '')) + '">' + escapeHtml(event.title) + '</span>';
  });
  if (events.length > limit) {
    const hidden = events.slice(limit);
    const names = hidden.slice(0, 8).map((event) => event.title);
    const hiddenTitle = 'Скрыто: ' + names.join(', ')
      + (hidden.length > names.length ? ' и ещё ' + (hidden.length - names.length) : '');
    eventsHtml += '<span class="cal-more" title="' + escapeHtml(hiddenTitle) + '">+' + hidden.length + '</span>';
  }

  return '<div class="' + classes.join(' ') + '" data-act="cal-cell" data-date="' + iso + '">'
    + '<div class="cal-daytop"><span class="cal-daynum">' + date.getDate()
    + (typeof xmasMarkHtml === 'function' ? xmasMarkHtml(iso) : '') + '</span>'
    + (events.length ? '<span class="cal-count">' + events.length + '</span>' : '')
    + '</div>'
    + '<div class="cal-events" data-events="' + iso + '">' + eventsHtml + '</div>'
    + '</div>';
}

/** Класс плашки события: цвет группы или свой цвет, иначе нейтральная. */
function eventPlaqueClass(event) {
  const color = taskColorInfo(resolveEventColor(event));
  return color ? 'c-' + color.id : 'neutral';
}

/** Показывать ли событие в календаре (фильтры по группам и цветам). */
function eventVisibleInCalendar(event) {
  if (!event) return false;
  if (event.group && ui.calendar.hiddenGroups.indexOf(event.group) >= 0) return false;
  const color = resolveEventColor(event);
  if (color && ui.calendar.hiddenColors.indexOf(color) >= 0) return false;
  return true;
}

/** Панель фильтров над сеткой календаря. */
function renderCalendarFilters() {
  const box = document.getElementById('calFilters');
  if (!box) return;
  const usedColors = [];
  (Array.isArray(state.events) ? state.events : []).forEach((event) => {
    const color = resolveEventColor(event);
    if (color && usedColors.indexOf(color) < 0) usedColors.push(color);
  });
  if (!state.groups.length && !usedColors.length) {
    box.innerHTML = '';
    return;
  }
  let html = '<span class="cal-filter-label">Фильтр:</span>';
  state.groups.forEach((group) => {
    const info = taskColorInfo(group.color) || TASK_COLORS[0];
    const off = ui.calendar.hiddenGroups.indexOf(group.id) >= 0;
    html += '<button type="button" class="cal-chip' + (off ? ' off' : '') + '" data-act="cal-filter-group" data-id="' + group.id + '">'
      + '<span class="group-dot" style="--sw: ' + info.bg + '"></span>' + escapeHtml(group.name) + '</button>';
  });
  usedColors.forEach((colorId) => {
    const info = taskColorInfo(colorId);
    if (!info) return;
    const off = ui.calendar.hiddenColors.indexOf(colorId) >= 0;
    html += '<button type="button" class="cal-chip' + (off ? ' off' : '') + '" data-act="cal-filter-color" data-id="' + colorId + '">'
      + '<span class="group-dot" style="--sw: ' + info.bg + '"></span>' + info.label + '</button>';
  });
  const active = ui.calendar.hiddenGroups.length + ui.calendar.hiddenColors.length;
  if (active) {
    html += '<button type="button" class="btn ghost small" data-act="cal-filter-reset">Сбросить (' + active + ')</button>';
  }
  box.innerHTML = html;
}

/** Фильтры планера: группы, цвета и кнопка сброса. */
function renderPlannerFilters() {
  const groupSelect = document.getElementById('groupFilterSelect');
  const colorSelect = document.getElementById('colorFilterSelect');
  if (groupSelect) {
    let html = '<option value="">Все группы</option>';
    state.groups.forEach((group) => {
      html += '<option value="' + group.id + '">' + escapeHtml(group.name) + '</option>';
    });
    groupSelect.innerHTML = html;
    groupSelect.value = findGroupById(ui.groupFilter) ? ui.groupFilter : '';
    ui.groupFilter = groupSelect.value;
    groupSelect.classList.toggle('hidden', !state.groups.length);
  }
  if (colorSelect) {
    let html = '<option value="">Все цвета</option>';
    TASK_COLORS.forEach((color) => {
      html += '<option value="' + color.id + '">' + color.label + '</option>';
    });
    colorSelect.innerHTML = html;
    colorSelect.value = taskColorInfo(ui.colorFilter) ? ui.colorFilter : '';
    ui.colorFilter = colorSelect.value;
  }
  const reset = document.getElementById('btnFilterReset');
  if (reset) {
    const active = !!(ui.groupFilter || ui.colorFilter || ui.filter !== 'all');
    reset.classList.toggle('hidden', !active);
  }
}

/** Панель дня: список событий, добавление, правка и удаление. */
function openCalendarDay(iso) {
  ui.calendar.day = isValidISODate(iso) ? iso : '';
  renderCalendarDay();
}

function closeCalendarDay() {
  ui.calendar.day = '';
  renderCalendarDay();
}

function renderCalendarDay() {
  const side = document.getElementById('calSide');
  if (!side) return;
  const iso = ui.calendar.day;
  if (!iso) {
    side.classList.remove('open');
    side.innerHTML = '';
    return;
  }
  side.classList.add('open');
  side.innerHTML = dayPanelHtml(iso, false);
}

/** Разметка панели дня — общая для большой панели и поповера мини-календаря. */
function dayPanelHtml(iso, forPopover) {
  const allEvents = eventsOnDate(iso);
  const events = allEvents.filter(eventVisibleInCalendar);
  const hiddenCount = allEvents.length - events.length;
  const date = parseISODate(iso);
  const weekday = date ? WEEKDAY_SHORT[weekdayNumber(date) - 1] : '';
  const closeAct = forPopover ? 'mini-pop-close' : 'cal-day-close';
  let html = '<div class="cal-side-head">'
    + '<h3>' + fmtDateHuman(iso) + ' · ' + weekday + '</h3>'
    + '<button type="button" class="icon-btn" data-act="' + closeAct + '" title="Закрыть" aria-label="Закрыть">✕</button>'
    + '</div>'
    + '<button type="button" class="btn primary small" data-act="event-add" data-date="' + iso + '">' + ICONS.plus + 'Добавить событие</button>'
    + quickEventAddHtml(forPopover ? 'miniQuickInput' : 'calQuickInput')
    + (hiddenCount ? '<div class="cal-side-hidden">Скрыто фильтром: ' + hiddenCount + '</div>' : '')
    + '<div class="cal-side-list">';
  if (!events.length) {
    html += '<div class="cal-side-empty">'
      + (hiddenCount ? 'Все события этого дня скрыты фильтром.' : 'На этот день событий нет.')
      + '</div>';
  }
  events.forEach((event) => {
    const info = taskColorInfo(resolveEventColor(event));
    html += '<div class="cal-side-row" data-event="' + event.id + '" data-date="' + iso
      + '" style="--ev: ' + (info ? info.bg : 'transparent') + '">'
      + '<div class="cal-side-main">'
      + '<span class="cal-side-title plaque ' + eventPlaqueClass(event) + '">' + escapeHtml(event.title) + '</span>'
      + '<div class="cal-side-meta">'
      + '<span class="cal-side-time">' + (event.time || 'весь день') + '</span>'
      + (event.repeat && event.repeat !== 'none' ? '<span class="cal-side-rep">' + EVENT_REPEAT_LABEL[event.repeat] + '</span>' : '')
      + (event.note ? '<span class="cal-side-note">' + escapeHtml(firstLine(event.note)) + '</span>' : '')
      + '</div>'
      + '</div>'
      + '<div class="cal-side-actions">'
      + '<button type="button" class="icon-btn" data-act="event-edit" title="Изменить" aria-label="Изменить событие">' + ICONS.edit + '</button>'
      + '<button type="button" class="icon-btn" data-act="event-delete" title="Удалить" aria-label="Удалить событие">' + ICONS.trash + '</button>'
      + '</div>'
      + '</div>';
  });
  html += '</div>';
  return html;
}

/* ------------------------ Мини-календарь в сайдбаре ---------------------- */

function miniCalendarHtml() {
  const cursor = ui.miniCursor || new Date();
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const today = todayISO();
  let html = '<div class="mini-head">'
    + '<button type="button" class="mini-nav" data-act="mini-prev" aria-label="Предыдущий месяц">‹</button>'
    + '<span class="mini-title">' + MONTH_NAMES[cursor.getMonth()] + ' ' + cursor.getFullYear() + '</span>'
    + '<button type="button" class="mini-nav" data-act="mini-next" aria-label="Следующий месяц">›</button>'
    + '</div><div class="mini-grid">';
  WEEKDAY_SHORT.forEach((name) => {
    html += '<span class="mini-wd">' + name.slice(0, 2) + '</span>';
  });
  for (let i = 0; i < offset; i += 1) html += '<span class="mini-day blank"></span>';
  for (let day = 1; day <= days; day += 1) {
    const iso = toISODate(new Date(cursor.getFullYear(), cursor.getMonth(), day));
    const hasEvents = eventsOnDate(iso).filter(eventVisibleInCalendar).length > 0;
    const classes = ['mini-day'];
    if (iso === today) classes.push('today');
    if (hasEvents) classes.push('has');
    if (iso === ui.miniDay) classes.push('open');
    html += '<button type="button" class="' + classes.join(' ') + '" data-act="mini-day" data-date="' + iso + '">' + day
      + (typeof xmasMarkHtml === 'function' ? xmasMarkHtml(iso) : '') + '</button>';
  }
  html += '</div>';
  return html;
}

function renderMiniCalendar() {
  const box = document.getElementById('miniCal');
  if (box) box.innerHTML = miniCalendarHtml();
}

function moveMiniCalendar(step) {
  const cursor = ui.miniCursor || new Date();
  cursor.setDate(1);
  cursor.setMonth(cursor.getMonth() + step);
  ui.miniCursor = cursor;
  closeMiniDay();
  renderMiniCalendar();
}

function openMiniDay(iso) {
  ui.miniDay = isValidISODate(iso) ? iso : '';
  renderMiniCalendar();
  renderMiniDayPopover();
}

function closeMiniDay() {
  ui.miniDay = '';
  renderMiniCalendar();
  const pop = document.getElementById('miniDayPop');
  if (pop) {
    pop.classList.add('hidden');
    pop.innerHTML = '';
  }
}

function renderMiniDayPopover() {
  const pop = document.getElementById('miniDayPop');
  if (!pop) return;
  const iso = ui.miniDay;
  if (!iso) {
    pop.classList.add('hidden');
    pop.innerHTML = '';
    return;
  }
  pop.innerHTML = dayPanelHtml(iso, true);
  pop.classList.remove('hidden');
  positionMiniDayPopover(iso);
}

function positionMiniDayPopover(iso) {
  const pop = document.getElementById('miniDayPop');
  const sidebar = document.querySelector('.sidebar');
  if (!pop || !sidebar) return;
  const sidebarRect = sidebar.getBoundingClientRect();
  const dayEl = document.querySelector('#miniCal .mini-day[data-date="' + iso + '"]');
  const dayRect = dayEl ? dayEl.getBoundingClientRect() : sidebarRect;
  const height = pop.offsetHeight || 240;
  const top = Math.max(12, Math.min(dayRect.top - 30, window.innerHeight - height - 12));
  pop.style.left = Math.round(sidebarRect.right + 10) + 'px';
  pop.style.top = Math.round(top) + 'px';
}

/** Обновляет мини-календарь и его поповер после изменений событий. */
function refreshMiniViews() {
  renderMiniCalendar();
  if (ui.miniDay) renderMiniDayPopover();
}

/* -------------------------- Настоящее «сегодня» -------------------------- */

let lastTodayStamp = todayISO();

/** Пересчитывает текущую дату: наступил новый день — перекрашиваем календари. */
function refreshTodayHighlight() {
  const now = todayISO();
  if (now === lastTodayStamp) return false;
  lastTodayStamp = now;
  renderMiniCalendar();
  const dialog = document.getElementById('calendarDialog');
  if (dialog && dialog.open) renderCalendar();
  if (ui.miniDay) renderMiniDayPopover();
  return true;
}

/* ---- Окно события ---- */

function renderRepeatDays(selected) {
  const box = document.getElementById('eventRepeatDays');
  if (!box) return;
  const days = normalizeRepeatDays(selected);
  box.innerHTML = WEEKDAY_SHORT.map((name, index) => {
    const value = index + 1;
    return '<label class="rd-chip"><input type="checkbox" value="' + value + '"'
      + (days.indexOf(value) >= 0 ? ' checked' : '') + '><span>' + name + '</span></label>';
  }).join('');
}

function readRepeatDays() {
  return Array.prototype.map.call(
    document.querySelectorAll('#eventRepeatDays input:checked'),
    (input) => Number(input.value)
  );
}

function syncRepeatDaysVisibility() {
  const select = document.getElementById('eventRepeat');
  const wrap = document.getElementById('eventRepeatDaysWrap');
  if (!select || !wrap) return;
  wrap.classList.toggle('hidden', select.value !== 'custom');
}

function renderEventColorPicker(selected) {
  const box = document.getElementById('eventColorPick');
  if (!box) return;
  box.innerHTML = colorPickerHtml(selected);
  updateEventColorPreview();
}

function currentEventColor() {
  const select = document.getElementById('eventGroup');
  const group = select ? findGroupById(select.value) : null;
  if (group && group.color) return group.color;
  return pickerColor('eventColorPick');
}

function updateEventColorPreview() {
  const hint = document.getElementById('eventColorHint');
  if (!hint) return;
  const select = document.getElementById('eventGroup');
  const group = select ? findGroupById(select.value) : null;
  hint.textContent = group ? 'Цвет берётся из группы «' + group.name + '».' : 'Цвет — только для вида.';
}

function syncEventGroupColor() {
  const select = document.getElementById('eventGroup');
  const group = select ? findGroupById(select.value) : null;
  if (group) {
    const target = document.querySelector('#eventColorPick .swatch[data-color="' + group.color + '"]');
    if (target) {
      document.querySelectorAll('#eventColorPick .swatch').forEach((el) => el.classList.toggle('on', el === target));
    }
  }
  updateEventColorPreview();
}

function openEventDialog(eventId, dateISO, occurrenceDate) {
  const event = eventId ? findEventById(eventId) : null;
  ui.editingEventId = event ? event.id : null;
  ui.editingEventDate = event ? '' : (isValidISODate(dateISO) ? dateISO : todayISO());
  const dialogDate = event ? event.date : ui.editingEventDate;
  const repeats = !!(event && event.repeat && event.repeat !== 'none');
  ui.editingEventOccurrence = repeats ? (isValidISODate(occurrenceDate) ? occurrenceDate : event.date) : '';

  $('#eventDialogTitle').textContent = event ? 'Событие' : 'Новое событие';
  $('#eventPath').textContent = repeats
    ? 'Повторяющееся событие — изменения применятся ко всей серии'
    : fmtDateHuman(dialogDate);
  $('#eventTitle').value = event ? event.title : '';
  $('#eventDate').value = dialogDate;
  $('#eventTime').value = event ? (event.time || '') : '';
  $('#eventNote').value = event ? event.note : '';
  $('#eventRepeat').value = event ? event.repeat : 'none';
  fillGroupSelect('eventGroup', event ? event.group : '');
  renderRepeatDays(event ? event.repeatDays : []);
  syncRepeatDaysVisibility();
  renderEventColorPicker(event ? event.color : '');
  syncEventGroupColor();
  $('#eventDelete').classList.toggle('hidden', !event);
  openDialog('eventDialog');
  window.setTimeout(() => $('#eventTitle').focus(), 40);
}

function saveEventDialog() {
  const title = $('#eventTitle').value.trim();
  if (!title) {
    toast('Введите название события', 'warn', 3600);
    $('#eventTitle').focus();
    return null;
  }
  const date = $('#eventDate').value;
  if (!isValidISODate(date)) {
    toast('Укажите дату события', 'warn', 3600);
    return null;
  }
  const time = $('#eventTime').value || '';
  if (time && !isValidTime(time)) {
    toast('Не поняла время — нужен формат ЧЧ:ММ', 'warn', 4200);
    return null;
  }
  const repeat = EVENT_REPEAT.indexOf($('#eventRepeat').value) >= 0 ? $('#eventRepeat').value : 'none';
  const repeatDays = repeat === 'custom' ? readRepeatDays() : [];
  if (repeat === 'custom' && !repeatDays.length) {
    toast('Выберите хотя бы один день недели', 'warn', 4200);
    return null;
  }

  let event = ui.editingEventId ? findEventById(ui.editingEventId) : null;
  if (!event) {
    event = createEvent(title, date);
    state.events.push(event);
  }
  event.title = title.slice(0, 200);
  event.date = date;
  event.time = time;
  event.note = $('#eventNote').value.trim().slice(0, 2000);
  event.repeat = repeat;
  event.repeatDays = repeatDays;
  const groupSelect = document.getElementById('eventGroup');
  event.group = groupSelect && findGroupById(groupSelect.value) ? groupSelect.value : '';
  event.color = currentEventColor();

  saveState();
  ui.quickEventColor = event.color;
  ui.quickEventGroup = event.group;
  ui.editingEventId = null;
  ui.editingEventDate = '';
  ui.editingEventOccurrence = '';
  closeDialog('eventDialog');
  renderCalendar();
  renderCalendarDay();
  refreshMiniViews();
  toast('Событие «' + event.title + '» сохранено', 'ok', 3000);
  return event;
}

/** Удаление события: для повторов спрашиваем — вхождение или вся серия. */
async function deleteEventFlow(event, occurrenceDate) {
  if (!event) return false;
  const repeats = !!(event.repeat && event.repeat !== 'none');
  if (!repeats) {
    const ok = await confirmDialog({
      title: 'Удалить событие?',
      message: 'Событие «' + event.title + '» будет удалено.',
      confirmText: 'Удалить'
    });
    if (!ok) return false;
    deleteEvent(event.id);
    saveState();
    renderCalendar();
    renderCalendarDay();
    refreshMiniViews();
    toast('Событие «' + event.title + '» удалено', 'ok', 3600);
    return true;
  }

  const iso = isValidISODate(occurrenceDate) ? occurrenceDate : event.date;
  const answer = await confirmDialog({
    title: 'Повторяющееся событие',
    message: '«' + event.title + '» повторяется: ' + EVENT_REPEAT_LABEL[event.repeat].toLowerCase()
      + '. Всю серию сразу удалять опасно — можно убрать только это вхождение.',
    confirmText: 'Всю серию',
    cancelText: 'Отмена',
    altText: 'Только ' + fmtDateHuman(iso)
  });
  if (answer === 'alt') {
    skipEventOccurrence(event.id, iso);
    saveState();
    renderCalendar();
    renderCalendarDay();
    refreshMiniViews();
    toast('Вхождение ' + fmtDateHuman(iso) + ' удалено, остальные остались', 'ok', 4200);
    return true;
  }
  if (answer === true) {
    deleteEvent(event.id);
    saveState();
    renderCalendar();
    renderCalendarDay();
    refreshMiniViews();
    toast('Серия «' + event.title + '» удалена', 'ok', 3600);
    return true;
  }
  return false;
}

async function deleteEventFromDialog() {
  const event = ui.editingEventId ? findEventById(ui.editingEventId) : null;
  if (!event) return;
  const occurrence = ui.editingEventOccurrence || event.date;
  const done = await deleteEventFlow(event, occurrence);
  if (done) {
    ui.editingEventId = null;
    closeDialog('eventDialog');
  }
}

/* ---- Проект ---- */

function openProjectDialog(projectId) {
  ui.editingProjectId = projectId || null;
  const project = projectId ? findProjectById(projectId) : null;
  $('#projectDialogTitle').textContent = project ? 'Проект' : 'Новый проект';
  $('#projectName').value = project ? project.name : '';
  $('#projectDescription').value = project ? project.description : '';
  $('#projectDeadline').value = project ? project.deadline : '';
  $('#projectDelete').classList.toggle('hidden', !project);
  openDialog('projectDialog');
  window.setTimeout(() => {
    const input = $('#projectName');
    input.focus();
    input.select();
  }, 40);
}

function saveProjectDialog() {
  const name = $('#projectName').value.trim();
  const description = $('#projectDescription').value.trim();
  const deadlineValue = $('#projectDeadline').value;
  const deadline = isValidISODate(deadlineValue) ? deadlineValue : '';
  const project = ui.editingProjectId ? findProjectById(ui.editingProjectId) : null;

  if (project) {
    project.name = name || project.name;
    project.description = description;
    project.deadline = deadline;
    toast('Проект сохранён', 'success', 2000);
  } else {
    const created = createProject(name || 'Новый проект', description, deadline);
    state.projects.push(created);
    state.activeProjectId = created.id;
    toast('Проект создан', 'success', 2000);
  }

  ui.editingProjectId = null;
  closeDialog('projectDialog');
  saveState();
  renderAll();
}

async function deleteProject(project) {
  const target = project && project.id ? project : (ui.editingProjectId ? findProjectById(ui.editingProjectId) : null);
  if (!target) return;

  const total = countTasks(target);
  const ok = await confirmDialog({
    title: 'Удалить проект?',
    message: 'Проект «' + target.name + '» и все его задачи (' + total + ' ' + word(total, 'задача', 'задачи', 'задач') + ') переместятся в корзину — их можно будет восстановить.',
    confirmText: 'Удалить проект'
  });
  if (!ok) return;

  const index = state.projects.indexOf(target);
  const entry = {
    id: uid('tr'),
    type: 'project',
    title: target.name,
    deletedAt: new Date().toISOString(),
    projectId: target.id,
    projectName: target.name,
    index: index,
    parentIds: [],
    payload: JSON.parse(JSON.stringify(target))
  };

  state.projects.splice(index, 1);
  addToTrash(entry);
  if (state.activeProjectId === target.id) {
    const next = state.projects[index] || state.projects[index - 1] || null;
    state.activeProjectId = next ? next.id : null;
  }
  if (state.timer) {
    const found = findTaskEverywhere(state.timer.taskId);
    if (!found) stopTimer();
  }
  ui.editingProjectId = null;
  closeDialog('projectDialog');
  saveState();
  renderAll();
  updateTrashButton();
  toast('Проект «' + truncate(target.name, 30) + '» в корзине', 'info', 9000, {
    label: 'Восстановить',
    onClick: () => restoreTrashEntry(entry.id)
  });
}

function selectProject(projectId) {
  closeSidebarDrawer();
  const changed = state.activeProjectId !== projectId;
  const wasToday = ui.view === 'today';
  state.activeProjectId = projectId;
  if (changed || wasToday) {
    ui.view = 'project';
    state.settings.view = 'project';
  }
  saveState();
  renderAll();
}

function moveProject(index, delta) {
  const target = index + delta;
  if (index < 0 || target < 0 || target >= state.projects.length) return;
  const moved = state.projects.splice(index, 1)[0];
  state.projects.splice(target, 0, moved);
  saveState();
  renderAll();
}

/* ---- Задача ---- */

function openTaskDialog(taskId, projectId) {
  const project = projectId ? findProjectById(projectId) : getActiveProject();
  if (!project) return;
  const found = findTaskPath(project, taskId);
  if (!found) return;
  const task = found.task;

  ui.editingTaskId = taskId;
  ui.editingTaskProjectId = project.id;
  $('#taskPath').textContent = project.name
    + (found.parents.length ? ' › ' + found.parents.map((parent) => parent.title).join(' › ') : '');
  $('#taskTitle').value = task.title;
  $('#taskNote').value = task.note;
  $('#taskPriority').value = task.priority;
  renderGroupOptions(task.group || '');
  renderColorPicker(task.color || '');
  syncGroupColor();
  $('#taskDone').checked = !!task.done;
  $('#taskDeadline').value = task.deadline || '';
  $('#taskReminder').value = task.reminderAt || '';
  fillDurationFields('taskPlan', task.planMinutes);
  fillDurationFields('taskFact', task.factMinutes);
  openDialog('taskDialog');
  window.setTimeout(() => {
    const input = $('#taskTitle');
    input.focus();
    input.select();
  }, 40);
}

/** Заполняет пару полей «ч»/«мин» из минут. */
function fillDurationFields(prefix, minutes) {
  const parts = hoursToParts((Number(minutes) || 0) / 60);
  document.getElementById(prefix + 'H').value = parts.hours ? String(parts.hours) : '';
  document.getElementById(prefix + 'M').value = parts.minutes ? String(parts.minutes) : '';
  updateDurationHint(prefix);
}

/** Минуты из поля «мин»: голое число — это минуты, но понимаем и «1:30», «90 мин». */
function parseMinutesField(raw) {
  const text = String(raw === null || raw === undefined ? '' : raw).trim();
  if (!text) return 0;
  if (/^\d+(?:[.,]\d+)?$/.test(text)) return Math.round(parseFloat(text.replace(',', '.')));
  return parseDurationToMinutes(text);
}

/**
 * Читает пару полей «ч»/«мин». В поле часов можно ввести и целую запись:
 * «2:30», «2 ч 30 мин», «90 мин», «2,5» — всё переводится в минуты.
 */
function readDurationFields(prefix) {
  const hourRaw = String(document.getElementById(prefix + 'H').value || '').trim();
  const minuteRaw = String(document.getElementById(prefix + 'M').value || '').trim();
  const hourMinutes = parseDurationToMinutes(hourRaw);
  if (hourMinutes === null) return { minutes: null, invalid: hourRaw };
  const extraMinutes = parseMinutesField(minuteRaw);
  if (extraMinutes === null) return { minutes: null, invalid: minuteRaw };
  return { minutes: hourMinutes + extraMinutes, invalid: null };
}

function updateDurationHint(prefix) {
  const hint = document.getElementById(prefix + 'Hint');
  if (!hint) return;
  const parsed = readDurationFields(prefix);
  if (parsed.invalid !== null) {
    hint.textContent = 'не поняла «' + parsed.invalid + '» — можно так: 2:30, 2,5, 90 мин';
    hint.classList.add('bad');
    return;
  }
  hint.classList.remove('bad');
  hint.textContent = '= ' + fmtMinutesHuman(parsed.minutes) + ' · ' + parsed.minutes + ' мин';
}

function saveTaskDialog(keepOpen) {
  const project = ui.editingTaskProjectId ? findProjectById(ui.editingTaskProjectId) : getActiveProject();
  const found = project && ui.editingTaskId ? findTaskPath(project, ui.editingTaskId) : null;
  if (!found) {
    closeDialog('taskDialog');
    return null;
  }
  const task = found.task;

  const plan = readDurationFields('taskPlan');
  const fact = readDurationFields('taskFact');
  if (plan.invalid !== null || fact.invalid !== null) {
    const bad = plan.invalid !== null ? plan.invalid : fact.invalid;
    toast('Не поняла время «' + bad + '» — введите, например, 2:30 или 90 мин', 'warn', 5200);
    return null;
  }

  task.title = $('#taskTitle').value.trim() || 'Без названия';
  const groupSelect = document.getElementById('taskGroup');
  if (groupSelect) task.group = findGroupById(groupSelect.value) ? groupSelect.value : '';
  const pickedSwatch = document.querySelector('#taskColorPick .swatch.on');
  if (pickedSwatch) task.color = normalizeColor(String(pickedSwatch.dataset.color || ''));
  task.note = $('#taskNote').value.trim();
  task.priority = $('#taskPriority').value;
  const done = $('#taskDone').checked;
  if (done !== task.done) setTaskDone(project, task.id, done);

  const deadlineValue = $('#taskDeadline').value;
  task.deadline = isValidISODate(deadlineValue) ? deadlineValue : '';

  const reminderValue = $('#taskReminder').value || '';
  if (reminderValue !== task.reminderAt) {
    task.reminderAt = reminderValue;
    task.reminderShown = false;
  }

  task.planMinutes = clampNum(Math.round(plan.minutes), 0, MAX_PLAN_MINUTES);
  task.factMinutes = clampNum(Math.round(fact.minutes), 0, MAX_PLAN_MINUTES);

  saveState();
  ensureTimerIntegrity();
  renderAll();

  if (!keepOpen) {
    ui.editingTaskId = null;
    ui.editingTaskProjectId = null;
    closeDialog('taskDialog');
  }
  checkReminders();
  return task;
}

/** Разметка палитры: десять базовых цветов + «без цвета». */
function colorPickerHtml(selected) {
  const current = normalizeColor(selected);
  let html = '<button type="button" class="swatch neutral' + (current ? '' : ' on')
    + '" data-color="" title="Без цвета" aria-label="Без цвета"></button>';
  TASK_COLORS.forEach((color) => {
    html += '<button type="button" class="swatch' + (current === color.id ? ' on' : '') + '" data-color="' + color.id
      + '" style="--sw: ' + color.bg + '" title="' + color.label + '" aria-label="' + color.label + '"></button>';
  });
  return html;
}

/** Цвет, выбранный в палитре ('' — без цвета). */
function pickerColor(boxId) {
  const on = document.querySelector('#' + boxId + ' .swatch.on');
  return on ? normalizeColor(String(on.dataset.color || '')) : '';
}

/** Клики по палитре: выбранным остаётся один образец. */
function bindColorPicker(boxId, onChange) {
  const box = document.getElementById(boxId);
  if (!box) return;
  box.addEventListener('click', (event) => {
    const swatch = event.target.closest('.swatch');
    if (!swatch) return;
    box.querySelectorAll('.swatch').forEach((el) => el.classList.toggle('on', el === swatch));
    if (onChange) onChange();
  });
}

function renderColorPicker(selected) {
  const box = document.getElementById('taskColorPick');
  if (!box) return;
  box.innerHTML = colorPickerHtml(selected);
  updatePlaquePreview();
}

/** Цвет, выбранный в карточке задачи ('' — без цвета). */
function currentDialogColor() {
  return pickerColor('taskColorPick');
}

/** Цвет плашки в карточке: у выбранной группы приоритет. */
function dialogPlaqueColor() {
  const select = document.getElementById('taskGroup');
  const group = select ? findGroupById(select.value) : null;
  return group && group.color ? group.color : currentDialogColor();
}

/** Живой предпросмотр плашки в карточке задачи. */
function updatePlaquePreview() {
  const preview = document.getElementById('taskPlaquePreview');
  if (!preview) return;
  const color = dialogPlaqueColor();
  preview.className = 'plaque ' + (taskColorInfo(color) ? 'c-' + color : 'neutral');
  const title = document.getElementById('taskTitle');
  preview.textContent = (title && title.value.trim()) || 'Название задачи';
}

/** Список групп в выпадающем списке (общий для задач и событий). */
function fillGroupSelect(selectId, selected) {
  const select = document.getElementById(selectId);
  if (!select) return;
  const current = findGroupById(selected) ? selected : '';
  let html = '<option value="">— без группы —</option>';
  state.groups.forEach((group) => {
    html += '<option value="' + group.id + '">' + escapeHtml(group.name) + '</option>';
  });
  select.innerHTML = html;
  select.value = current;
}

/** Варианты групп в карточке задачи. */
function renderGroupOptions(selected) {
  fillGroupSelect('taskGroup', selected);
}

/** Если выбрана группа — палитра и подсказка показывают её цвет. */
function syncGroupColor() {
  const select = document.getElementById('taskGroup');
  const group = select ? findGroupById(select.value) : null;
  const hint = document.getElementById('taskColorHint');
  if (group) {
    const target = document.querySelector('#taskColorPick .swatch[data-color="' + group.color + '"]');
    if (target) {
      document.querySelectorAll('#taskColorPick .swatch').forEach((el) => el.classList.toggle('on', el === target));
    }
    if (hint) hint.textContent = 'Цвет берётся из группы «' + group.name + '».';
  } else if (hint) {
    hint.textContent = 'Цвет — только для вида: на прогресс и статусы не влияет.';
  }
  updatePlaquePreview();
}

/* ------------------------------- Группы ---------------------------------- */

function groupsListHtml() {
  if (!state.groups.length) {
    return '<div class="group-empty">Групп пока нет. Создайте первую — например, «Работа» с синим цветом.</div>';
  }
  let html = '';
  state.groups.forEach((group) => {
    const info = taskColorInfo(group.color) || TASK_COLORS[0];
    let options = '';
    TASK_COLORS.forEach((color) => {
      options += '<option value="' + color.id + '"' + (color.id === group.color ? ' selected' : '') + '>' + color.label + '</option>';
    });
    html += '<div class="group-row" data-group="' + group.id + '">'
      + '<span class="group-dot" style="--sw: ' + info.bg + '"></span>'
      + '<input class="group-name" type="text" maxlength="200" value="' + escapeHtml(group.name) + '" aria-label="Название группы">'
      + '<select class="group-color" aria-label="Цвет группы">' + options + '</select>'
      + '<button type="button" class="icon-btn" data-act="group-delete" title="Удалить группу" aria-label="Удалить группу">' + ICONS.trash + '</button>'
      + '</div>';
  });
  return html;
}

function renderGroupsList() {
  const box = document.getElementById('groupsList');
  if (box) box.innerHTML = groupsListHtml();
}

/** Список цветов в форме добавления группы (заполняется один раз). */
function fillGroupColorSelect() {
  const select = document.getElementById('groupColor');
  if (!select || select.dataset.filled === '1') return;
  select.innerHTML = TASK_COLORS.map((color) => '<option value="' + color.id + '">' + color.label + '</option>').join('');
  select.dataset.filled = '1';
}

function addGroupFromSettings() {
  const input = document.getElementById('groupName');
  const colorSelect = document.getElementById('groupColor');
  const name = input ? input.value.trim() : '';
  if (!name) {
    toast('Введите название группы', 'warn', 3600);
    if (input) input.focus();
    return null;
  }
  const group = createGroup(name, colorSelect ? colorSelect.value : 'blue');
  state.groups.push(group);
  saveState();
  if (input) input.value = '';
  renderGroupsList();
  renderAll();
  toast('Группа «' + group.name + '» создана', 'ok', 3200);
  return group;
}

/** Удаление группы из настроек: задачи остаются и сохраняют цвет группы. */
async function deleteGroupFromSettings(group) {
  const affected = countTasksInGroup(group.id);
  const ok = await confirmDialog({
    title: 'Удалить группу?',
    message: 'Группа «' + group.name + '» будет удалена.'
      + (affected
        ? ' У ' + affected + ' ' + word(affected, 'задачи', 'задач', 'задач') + ' привязка снимется, задачи останутся и сохранят цвет группы.'
        : ''),
    confirmText: 'Удалить'
  });
  if (!ok) return false;
  deleteGroup(group.id);
  saveState();
  renderGroupsList();
  renderAll();
  toast('Группа «' + group.name + '» удалена, задачи сохранены', 'ok', 4200);
  return true;
}

/** Строка быстрого добавления задачи в конце списка. */
function quickTaskAddHtml() {
  return '<div class="quick-add"><input type="text" id="quickTaskInput" maxlength="200"'
    + ' placeholder="Быстро добавить задачу: название и Enter" aria-label="Быстрая задача"></div>';
}

/** Строка быстрого добавления события в панели дня. */
function quickEventAddHtml(inputId) {
  const info = taskColorInfo(ui.quickEventColor);
  const group = ui.quickEventGroup ? findGroupById(ui.quickEventGroup) : null;
  const hint = group ? 'группа «' + group.name + '»' : (info ? 'цвет: ' + info.label : 'нейтральная плашка');
  const id = inputId || 'calQuickInput';
  return '<div class="quick-add">'
    + '<input type="text" id="' + id + '" maxlength="200" placeholder="Быстро добавить событие: название и Enter" aria-label="Быстрое событие">'
    + '<span class="quick-dot" style="--sw: ' + (info ? info.bg : 'transparent') + '" title="Новое событие: ' + hint + '"></span>'
    + '</div>';
}

/** Быстрое добавление события в выбранный день (Enter в панели дня). */
function quickAddEventFromPanel(inputId, isoArg) {
  const boxId = inputId || 'calQuickInput';
  const input = document.getElementById(boxId);
  if (!input) return null;
  const title = input.value.trim();
  if (!title) return null;
  const iso = isValidISODate(isoArg) ? isoArg : (isValidISODate(ui.calendar.day) ? ui.calendar.day : todayISO());
  const event = createEvent(title, iso, { color: ui.quickEventColor, group: ui.quickEventGroup });
  state.events.push(event);
  saveState();
  renderCalendar();
  renderCalendarDay();
  refreshMiniViews();
  const again = document.getElementById(boxId);
  if (again) again.focus();
  toast('Событие «' + event.title + '» добавлено на ' + fmtDateHuman(iso), 'ok', 3200);
  return event;
}

/** Быстрое добавление задачи в активный проект (Enter в конце списка). */
function quickAddTaskFromList() {
  const input = document.getElementById('quickTaskInput');
  if (!input) return null;
  const title = input.value.trim();
  if (!title) return null;
  const project = getActiveProject();
  if (!project) return null;
  const task = addTaskTo(project, null, title);
  saveState();
  renderAll();
  const again = document.getElementById('quickTaskInput');
  if (again) again.focus();
  toast('Задача «' + task.title + '» добавлена', 'ok', 3000);
  return task;
}

function createRootTask() {
  const project = getActiveProject();
  if (!project) return;
  const task = addTaskTo(project, null, 'Новая задача');
  saveState();
  renderAll();
  openTaskDialog(task.id, project.id);
}

function createSubtask(parentTask, projectArg) {
  const project = projectArg
    || (ui.editingTaskProjectId ? findProjectById(ui.editingTaskProjectId) : null)
    || getActiveProject();
  if (!project) return;
  const child = addTaskTo(project, parentTask, 'Новая задача');
  saveState();
  renderAll();
  openTaskDialog(child.id, project.id);
}

async function addSubtaskFromDialog() {
  const saved = saveTaskDialog(true);
  if (!saved) return;
  createSubtask(saved);
}

function deleteTaskById(taskId, projectArg) {
  const project = projectArg
    || (ui.editingTaskProjectId ? findProjectById(ui.editingTaskProjectId) : null)
    || getActiveProject();
  const found = project ? findTaskPath(project, taskId) : null;
  if (!found) return;

  const ids = new Set();
  walkTasks([found.task], (task) => ids.add(task.id));

  const entry = {
    id: uid('tr'),
    type: 'task',
    title: found.task.title,
    deletedAt: new Date().toISOString(),
    projectId: project.id,
    projectName: project.name,
    index: found.list.indexOf(found.task),
    parentIds: found.parents.map((parent) => parent.id),
    payload: JSON.parse(JSON.stringify(found.task))
  };

  removeTaskFrom(project, taskId);
  addToTrash(entry);
  if (state.timer && ids.has(state.timer.taskId)) stopTimer();

  ui.editingTaskId = null;
  ui.editingTaskProjectId = null;
  closeDialog('taskDialog');
  saveState();
  renderAll();
  updateTrashButton();
  toast('Задача «' + truncate(entry.title, 30) + '» в корзине', 'info', 9000, {
    label: 'Восстановить',
    onClick: () => restoreTrashEntry(entry.id)
  });
}

async function deleteTaskWithConfirm(task, projectArg) {
  const stats = taskSubtreeStats(task);
  const message = stats.total > 1
    ? 'Задача «' + task.title + '» и её подзадачи (' + (stats.total - 1) + ' ' + word(stats.total - 1, 'штука', 'штуки', 'штук') + ') переместятся в корзину — их можно будет восстановить.'
    : 'Задача «' + task.title + '» переместится в корзину — её можно будет восстановить.';
  const ok = await confirmDialog({ title: 'Удалить задачу?', message, confirmText: 'Удалить' });
  if (ok) deleteTaskById(task.id, projectArg);
}

function handleTaskRowAction(action, taskId, anchor) {
  const project = getActiveProject();
  if (!project) return;
  const found = findTaskPath(project, taskId);
  if (!found) return;
  const task = found.task;

  if (action === 'toggle-done') {
    setTaskDone(project, task.id, !task.done);
    ensureTimerIntegrity();
    saveState();
    renderAll();
    return;
  }
  if (action === 'collapse') {
    task.collapsed = !task.collapsed;
    saveState();
    renderProjectView();
    return;
  }
  if (action === 'edit') {
    openTaskDialog(task.id, project.id);
    return;
  }
  if (action === 'timer') {
    toggleTimer(task.id);
    return;
  }
  if (action === 'menu') {
    openTaskMenu(task, found, anchor);
  }
}

function openTaskMenu(task, found, anchor) {
  const project = getActiveProject();
  const index = found.list.indexOf(task);
  const siblings = found.list.length;

  openCtxMenu(anchor, [
    { label: 'Редактировать', icon: ICONS.edit, onSelect: () => openTaskDialog(task.id, project.id) },
    { label: 'Добавить подзадачу', icon: ICONS.plus, onSelect: () => createSubtask(task, project) },
    { sep: true },
    {
      label: 'Выше', icon: ICONS.arrowUp, disabled: index <= 0,
      onSelect: () => { if (moveTaskWithinSiblings(project, task.id, -1)) { saveState(); renderAll(); } }
    },
    {
      label: 'Ниже', icon: ICONS.arrowDown, disabled: index >= siblings - 1,
      onSelect: () => { if (moveTaskWithinSiblings(project, task.id, 1)) { saveState(); renderAll(); } }
    },
    {
      label: 'Сделать подзадачей', icon: ICONS.indent, disabled: index <= 0,
      onSelect: () => { if (indentTask(project, task.id)) { saveState(); renderAll(); } }
    },
    {
      label: 'Вынести на уровень выше', icon: ICONS.outdent, disabled: !found.parents.length,
      onSelect: () => { if (outdentTask(project, task.id)) { saveState(); renderAll(); } }
    },
    { sep: true },
    { label: 'Удалить', icon: ICONS.trash, danger: true, onSelect: () => deleteTaskWithConfirm(task, project) }
  ]);
}

function openProjectMenu(project, anchor) {
  const index = state.projects.indexOf(project);
  openCtxMenu(anchor, [
    { label: 'Открыть', icon: ICONS.folder, onSelect: () => selectProject(project.id) },
    { label: 'Переименовать', icon: ICONS.edit, onSelect: () => openProjectDialog(project.id) },
    { sep: true },
    { label: 'Выше', icon: ICONS.arrowUp, disabled: index <= 0, onSelect: () => moveProject(index, -1) },
    { label: 'Ниже', icon: ICONS.arrowDown, disabled: index >= state.projects.length - 1, onSelect: () => moveProject(index, 1) },
    { sep: true },
    { label: 'Удалить проект', icon: ICONS.trash, danger: true, onSelect: () => deleteProject(project) }
  ]);
}

/* ---- Распределение дедлайнов ---- */

/** Настройки графика: часы в день и рабочие дни берём из настроек приложения. */
function plannerScheduleOptions() {
  return {
    skipDone: $('#plannerSkipDone').checked,
    workdays: true,
    hoursPerDay: numOr0($('#plannerHours').value) || DEFAULT_WORK_HOURS,
    workDays: getWorkDaysConfig()
  };
}

function renderSkipDates() {
  const list = $('#plannerSkipList');
  const dates = state.settings.skipDates.slice().sort();
  list.innerHTML = dates.length
    ? dates.map((date) => '<span class="date-chip">' + fmtDateHuman(date)
      + '<button type="button" class="date-chip-x" data-act="skip-date-remove" data-date="' + date + '" aria-label="Убрать дату">×</button></span>').join('')
    : '<span class="date-chip-empty">Нерабочих дат нет</span>';
}

function syncPlannerControls() {
  $('#plannerHours').value = state.settings.workHoursPerDay;
  $('#plannerMode').value = state.settings.workDaysMode;
  renderSkipDates();
}

function openPlannerDialog() {
  const project = getActiveProject();
  if (!project) return;
  if (!project.deadline) {
    toast('Сначала задайте общий дедлайн проекта', 'warn');
    openProjectDialog(project.id);
    return;
  }
  syncPlannerControls();
  refreshPlannerPreview();
  openDialog('plannerDialog');
}

function refreshPlannerPreview() {
  const project = getActiveProject();
  const summary = $('#plannerSummary');
  const listEl = $('#plannerList');
  const applyBtn = $('#plannerApply');
  if (!project) return;

  const result = planProjectDeadlines(project, plannerScheduleOptions());

  if (!result.ok) {
    summary.className = 'planner-summary error';
    summary.textContent = result.error;
    listEl.innerHTML = '';
    applyBtn.disabled = true;
    return;
  }

  applyBtn.disabled = false;
  summary.className = 'planner-summary';
  const norm = result.hoursPerDay;
  const lines = [
    'Свободное окно: <b>' + result.availDays + '</b> ' + word(result.availDays, 'день', 'дня', 'дней')
      + (result.workdays ? ' по вашему графику' : ' (календарных)')
      + (state.settings.skipDates.length ? ' · нерабочих дат: ' + state.settings.skipDates.length : ''),
    'Суммарный план задач: <b>' + fmtHours(result.totalPlan) + '</b> → ≈ <b>' + fmtHours(result.perDay)
      + '</b> в день при норме <b>' + fmtHours(norm) + '</b>'
  ];
  if (result.risk) {
    lines.push('<span class="risk">Нагрузка выше нормы ' + fmtHours(norm)
      + ' в день — вероятен риск просрочки: отодвиньте дедлайн, уменьшите объём или поднимите норму.</span>');
  }
  summary.innerHTML = lines.map((line) => '<div>' + line + '</div>').join('');

  listEl.innerHTML = result.items.map((item) => '<div class="plan-row" style="--depth:' + item.depth + '">'
    + '<span class="plan-title" title="' + escapeHtml(item.title) + '">' + escapeHtml(item.title) + '</span>'
    + '<span class="plan-hours">' + (item.planHours > 0 ? fmtHours(item.planHours) : '—') + '</span>'
    + '<span class="plan-old">' + (item.oldDeadline ? fmtDateHuman(item.oldDeadline) : '—') + '</span>'
    + '<span class="plan-arrow">→</span>'
    + '<span class="plan-new">' + fmtDateHuman(item.newDeadline) + '</span>'
    + '</div>').join('');
}

function applyPlannedDeadlines() {
  const project = getActiveProject();
  if (!project) return;
  const result = planProjectDeadlines(project, plannerScheduleOptions());
  if (!result.ok) {
    toast(result.error, 'warn');
    return;
  }

  let changed = 0;
  result.items.forEach((item) => {
    const found = findTaskPath(project, item.taskId);
    if (!found) return;
    if (found.task.deadline !== item.newDeadline) changed += 1;
    found.task.deadline = item.newDeadline;
  });

  saveState();
  closeDialog('plannerDialog');
  renderAll();
  toast('Дедлайны обновлены: ' + changed + ' ' + word(changed, 'задача', 'задачи', 'задач'), 'success');
}

/* ---- Корзина ---- */

function openTrashDialog() {
  renderTrashList();
  openDialog('trashDialog');
}

function renderTrashList() {
  const list = $('#trashList');
  if (!state.trash.length) {
    list.innerHTML = '<div class="trash-empty">Корзина пуста. Удалённые проекты и задачи появятся здесь — хранятся последние '
      + TRASH_LIMIT + '.</div>';
    return;
  }
  list.innerHTML = state.trash.map((entry) => {
    const when = new Date(entry.deletedAt);
    const whenText = isFinite(when.getTime())
      ? when.toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
      : '';
    return '<div class="trash-row">'
      + '<div class="trash-main">'
      + '<div class="trash-title">' + escapeHtml(entry.title) + '</div>'
      + '<div class="trash-sub">' + (entry.type === 'project' ? 'проект' : 'задача')
      + (entry.type === 'task' && entry.projectName ? ' · ' + escapeHtml(entry.projectName) : '')
      + (whenText ? ' · ' + whenText : '')
      + '</div>'
      + '</div>'
      + '<button type="button" class="btn ghost small" data-act="trash-restore" data-entry="' + entry.id + '">'
      + ICONS.restore + 'Восстановить</button>'
      + '</div>';
  }).join('');
}

function restoreTrashEntry(trashId) {
  const entry = findTrashEntry(trashId);
  if (!entry) return false;

  if (entry.type === 'project') {
    if (findProjectById(entry.payload.id)) {
      toast('Такой проект уже есть в списке', 'warn');
      return false;
    }
    const project = normalizeProject(entry.payload);
    if (!project) return false;
    const savedIndex = Number(entry.index);
    const at = clampNum(isFinite(savedIndex) ? savedIndex : 0, 0, state.projects.length);
    state.projects.splice(at, 0, project);
    state.trash = state.trash.filter((item) => item.id !== trashId);
    state.activeProjectId = project.id;
    ui.view = 'project';
    state.settings.view = 'project';
    saveState();
    renderAll();
    updateTrashButton();
    renderTrashList();
    toast('Проект «' + truncate(project.name, 30) + '» восстановлен', 'success');
    return true;
  }

  const project = findProjectById(entry.projectId);
  if (!project) {
    toast('Сначала восстановите проект, к которому относилась задача', 'warn', 5200);
    return false;
  }
  const task = normalizeTask(entry.payload);
  if (!task) return false;

  let list = project.tasks;
  let parentLost = false;
  (entry.parentIds || []).forEach((parentId) => {
    const parent = list.find((item) => item.id === parentId);
    if (parent) list = parent.children;
    else parentLost = true;
  });

  const savedIndex = Number(entry.index);
  const at = clampNum(isFinite(savedIndex) ? savedIndex : list.length, 0, list.length);
  list.splice(at, 0, task);
  state.trash = state.trash.filter((item) => item.id !== trashId);
  saveState();
  renderAll();
  updateTrashButton();
  renderTrashList();
  toast(parentLost
    ? 'Задача восстановлена в корне проекта — её родительская задача удалена'
    : 'Задача «' + truncate(task.title, 30) + '» восстановлена', 'success');
  return true;
}

async function clearTrash() {
  if (!state.trash.length) {
    toast('Корзина уже пуста', 'info', 2200);
    return;
  }
  const count = state.trash.length;
  const ok = await confirmDialog({
    title: 'Очистить корзину?',
    message: 'Удалённые элементы (' + count + ' ' + word(count, 'штука', 'штуки', 'штук') + ') будут стёрты навсегда.',
    confirmText: 'Очистить'
  });
  if (!ok) return;
  state.trash = [];
  saveState();
  renderTrashList();
  renderSidebar();
  updateTrashButton();
  toast('Корзина очищена', 'success');
}

/* ---- Переход к задаче ---- */

function revealTask(projectId, taskId) {
  if (projectId) state.activeProjectId = projectId;
  if (ui.view !== 'project') {
    ui.view = 'project';
    state.settings.view = 'project';
  }
  ui.search = '';
  ui.filter = 'all';
  const searchInput = $('#searchInput');
  if (searchInput) searchInput.value = '';
  const filterSelect = $('#filterSelect');
  if (filterSelect) filterSelect.value = 'all';
  const clearBtn = $('#searchClear');
  if (clearBtn) clearBtn.classList.add('hidden');

  const project = getActiveProject();
  if (project) {
    const found = findTaskPath(project, taskId);
    if (found) found.parents.forEach((parent) => { parent.collapsed = false; });
  }
  saveState();
  renderAll();

  window.requestAnimationFrame(() => {
    const row = document.querySelector('.task-row[data-task="' + taskId + '"]');
    if (!row) return;
    row.scrollIntoView({ block: 'center', behavior: 'smooth' });
    row.classList.add('flash');
    window.setTimeout(() => row.classList.remove('flash'), 1700);
  });
}

/* ---- Мобильный сайдбар ---- */

function openSidebarDrawer() {
  $('#sidebar').classList.add('open');
  $('#sideOverlay').classList.remove('hidden');
}

function closeSidebarDrawer() {
  $('#sidebar').classList.remove('open');
  $('#sideOverlay').classList.add('hidden');
}

/* ============================ Привязка событий ============================ */

function bindUi() {
  $('#btnAddProject').addEventListener('click', () => openProjectDialog(null));

  const projectList = $('#projectList');
  projectList.addEventListener('click', (event) => {
    const miniClick = event.target.closest('#miniCal');
    if (miniClick) {
      const miniAction = event.target.closest('[data-act]');
      if (!miniAction) return;
      if (miniAction.dataset.act === 'mini-prev') moveMiniCalendar(-1);
      else if (miniAction.dataset.act === 'mini-next') moveMiniCalendar(1);
      else if (miniAction.dataset.act === 'mini-day') openMiniDay(miniAction.dataset.date);
      return;
    }
    const item = event.target.closest('.project-item');
    if (!item) return;
    if (item.dataset.act === 'open-today') {
      openTodayView();
      return;
    }
    if (item.dataset.act === 'open-calendar') {
      openCalendar();
      return;
    }
    const project = findProjectById(item.dataset.project);
    if (!project) return;
    const actionEl = event.target.closest('[data-act]');
    if (actionEl && actionEl.dataset.act === 'project-menu') {
      openProjectMenu(project, actionEl);
      return;
    }
    selectProject(project.id);
  });

  /* Перетаскивание проектов */
  let dragProjectId = null;
  projectList.addEventListener('dragstart', (event) => {
    const item = event.target.closest('.project-item');
    if (!item) return;
    dragProjectId = item.dataset.project;
    item.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
    try { event.dataTransfer.setData('text/plain', dragProjectId); } catch (error) { /* не критично */ }
  });
  projectList.addEventListener('dragend', () => {
    dragProjectId = null;
    $$('.project-item').forEach((item) => item.classList.remove('dragging', 'drop-before', 'drop-after'));
  });
  projectList.addEventListener('dragover', (event) => {
    if (!dragProjectId) return;
    event.preventDefault();
    const item = event.target.closest('.project-item');
    $$('.project-item').forEach((el) => el.classList.remove('drop-before', 'drop-after'));
    if (!item || item.dataset.project === dragProjectId) return;
    const rect = item.getBoundingClientRect();
    item.classList.add(event.clientY > rect.top + rect.height / 2 ? 'drop-after' : 'drop-before');
  });
  projectList.addEventListener('drop', (event) => {
    if (!dragProjectId) return;
    event.preventDefault();
    const item = event.target.closest('.project-item');
    const from = state.projects.findIndex((project) => project.id === dragProjectId);
    if (from < 0 || !item || item.dataset.project === dragProjectId) return;
    const after = item.classList.contains('drop-after');
    const moved = state.projects.splice(from, 1)[0];
    let to = state.projects.findIndex((project) => project.id === item.dataset.project);
    if (to < 0) to = state.projects.length;
    state.projects.splice(after ? to + 1 : to, 0, moved);
    dragProjectId = null;
    saveState();
    renderAll();
  });

  $('#projectHeader').addEventListener('click', (event) => {
    const actionEl = event.target.closest('[data-act]');
    if (!actionEl) return;
    if (actionEl.dataset.act === 'today-to-project') {
      setView('project');
      return;
    }
    const project = getActiveProject();
    if (!project) return;
    if (actionEl.dataset.act === 'edit-project') openProjectDialog(project.id);
    if (actionEl.dataset.act === 'add-task') createRootTask();
  });

  $('#emptyState').addEventListener('click', (event) => {
    if (event.target.closest('#emptyAddProject')) openProjectDialog(null);
  });

  $('#taskTree').addEventListener('click', (event) => {
    const actionEl = event.target.closest('[data-act]');
    if (!actionEl) return;
    const act = actionEl.dataset.act;

    if (act === 'add-root-task') {
      createRootTask();
      return;
    }

    if (act === 'today-done' || act === 'today-open') {
      const todayRow = actionEl.closest('.today-row');
      if (!todayRow) return;
      const project = findProjectById(todayRow.dataset.project);
      const taskId = todayRow.dataset.task;
      if (!project) return;
      if (act === 'today-done') {
        setTaskDone(project, taskId, true);
        ensureTimerIntegrity();
        saveState();
        renderAll();
        toast('Задача выполнена', 'success', 2200);
        return;
      }
      openTaskDialog(taskId, project.id);
      return;
    }

    const row = actionEl.closest('.task-row');
    if (!row) return;
    handleTaskRowAction(act, row.dataset.task, actionEl);
  });

  $('#searchInput').addEventListener('input', () => {
    ui.search = $('#searchInput').value;
    $('#searchClear').classList.toggle('hidden', !ui.search);
    if (searchTimer) window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(renderProjectView, 110);
  });
  $('#searchClear').addEventListener('click', () => {
    $('#searchInput').value = '';
    ui.search = '';
    $('#searchClear').classList.add('hidden');
    renderProjectView();
  });
  $('#filterSelect').addEventListener('change', () => {
    ui.filter = $('#filterSelect').value;
    renderProjectView();
  });
  $('#btnToggleCollapse').addEventListener('click', () => {
    const project = getActiveProject();
    if (!project) return;
    setAllCollapsed(project, hasExpandedBranch(project));
    saveState();
    renderProjectView();
  });
  $('#btnPlan').addEventListener('click', openPlannerDialog);

  $('#btnMenu').addEventListener('click', openSidebarDrawer);
  $('#sideOverlay').addEventListener('click', closeSidebarDrawer);

  /* Формы диалогов */
  $('#projectForm').addEventListener('submit', (event) => {
    event.preventDefault();
    saveProjectDialog();
  });
  $('#projectDelete').addEventListener('click', () => deleteProject(null));
  $('#projectDeadlineClear').addEventListener('click', () => { $('#projectDeadline').value = ''; });

  $('#taskForm').addEventListener('submit', (event) => {
    event.preventDefault();
    saveTaskDialog(false);
  });
  $('#taskDelete').addEventListener('click', () => {
    const project = ui.editingTaskProjectId ? findProjectById(ui.editingTaskProjectId) : getActiveProject();
    const found = project && ui.editingTaskId ? findTaskPath(project, ui.editingTaskId) : null;
    if (found) deleteTaskWithConfirm(found.task, project);
  });
  $('#taskAddSub').addEventListener('click', addSubtaskFromDialog);
  $('#taskDeadlineClear').addEventListener('click', () => { $('#taskDeadline').value = ''; });
  $('#taskReminderClear').addEventListener('click', () => { $('#taskReminder').value = ''; });
  $('#taskPlanH').addEventListener('input', () => updateDurationHint('taskPlan'));
  $('#taskPlanM').addEventListener('input', () => updateDurationHint('taskPlan'));
  $('#taskFactH').addEventListener('input', () => updateDurationHint('taskFact'));
  $('#taskFactM').addEventListener('input', () => updateDurationHint('taskFact'));

  $('#plannerSkipDone').addEventListener('change', refreshPlannerPreview);
  $('#plannerHours').addEventListener('change', () => {
    state.settings.workHoursPerDay = clampNum(numOr0($('#plannerHours').value) || DEFAULT_WORK_HOURS, 0.5, 24);
    $('#plannerHours').value = state.settings.workHoursPerDay;
    saveState();
    refreshPlannerPreview();
  });
  $('#plannerMode').addEventListener('change', () => {
    const mode = $('#plannerMode').value;
    state.settings.workDaysMode = (mode === 'all' || mode === 'mon-sat') ? mode : 'mon-fri';
    saveState();
    refreshPlannerPreview();
  });
  $('#plannerSkipAdd').addEventListener('click', () => {
    const value = $('#plannerSkipDate').value;
    if (!isValidISODate(value)) {
      toast('Сначала выберите дату', 'warn', 2400);
      return;
    }
    if (state.settings.skipDates.indexOf(value) === -1) {
      state.settings.skipDates.push(value);
      state.settings.skipDates.sort();
      saveState();
    }
    $('#plannerSkipDate').value = '';
    renderSkipDates();
    refreshPlannerPreview();
  });
  $('#plannerSkipList').addEventListener('click', (event) => {
    const button = event.target.closest('[data-act="skip-date-remove"]');
    if (!button) return;
    const date = button.dataset.date;
    state.settings.skipDates = state.settings.skipDates.filter((item) => item !== date);
    saveState();
    renderSkipDates();
    refreshPlannerPreview();
  });
  $('#plannerApply').addEventListener('click', applyPlannedDeadlines);

  document.getElementById('calSide').addEventListener('keydown', (event) => {
    if (event.target && event.target.id === 'calQuickInput' && event.key === 'Enter') {
      event.preventDefault();
      quickAddEventFromPanel('calQuickInput', ui.calendar.day);
    }
  });
  const miniPop = document.getElementById('miniDayPop');
  miniPop.addEventListener('click', (event) => {
    const action = event.target.closest('[data-act]');
    if (!action) return;
    const act = action.dataset.act;
    if (act === 'mini-pop-close') closeMiniDay();
    else if (act === 'event-add') openEventDialog(null, action.dataset.date || ui.miniDay || todayISO());
    else if (act === 'event-edit') {
      const row = action.closest('.cal-side-row');
      if (row) openEventDialog(row.dataset.event, row.dataset.date, row.dataset.date);
    } else if (act === 'event-delete') {
      const row = action.closest('.cal-side-row');
      const event = row ? findEventById(row.dataset.event) : null;
      if (event) deleteEventFlow(event, row.dataset.date);
    }
  });
  miniPop.addEventListener('keydown', (event) => {
    if (event.target && event.target.id === 'miniQuickInput' && event.key === 'Enter') {
      event.preventDefault();
      quickAddEventFromPanel('miniQuickInput', ui.miniDay);
    }
  });
  document.addEventListener('click', (event) => {
    if (!ui.miniDay) return;
    /* мини-календарь перерисовывается на клике, поэтому смотрим путь события, а не DOM */
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    const inside = path.some((el) => el && (el.id === 'miniCal' || el.id === 'miniDayPop'))
      || (event.target.closest && (event.target.closest('#miniDayPop') || event.target.closest('#miniCal')));
    if (inside) return;
    if (event.target.closest && event.target.closest('dialog')) return;
    closeMiniDay();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && ui.miniDay) closeMiniDay();
  });
  window.addEventListener('focus', () => refreshTodayHighlight());
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshTodayHighlight();
  });
  document.getElementById('taskTree').addEventListener('keydown', (event) => {
    if (event.target && event.target.id === 'quickTaskInput' && event.key === 'Enter') {
      event.preventDefault();
      quickAddTaskFromList();
    }
  });
  $('#groupFilterSelect').addEventListener('change', () => {
    ui.groupFilter = $('#groupFilterSelect').value;
    renderProjectView();
    renderPlannerFilters();
  });
  $('#colorFilterSelect').addEventListener('change', () => {
    ui.colorFilter = $('#colorFilterSelect').value;
    renderProjectView();
    renderPlannerFilters();
  });
  $('#btnFilterReset').addEventListener('click', () => {
    ui.groupFilter = '';
    ui.colorFilter = '';
    ui.filter = 'all';
    const statusSelect = $('#filterSelect');
    if (statusSelect) statusSelect.value = 'all';
    renderProjectView();
    renderPlannerFilters();
  });
  const calDialog = $('#calendarDialog');
  calDialog.addEventListener('click', (event) => {
    if (event.target === calDialog) {
      closeDialog('calendarDialog');
      return;
    }
    const action = event.target.closest('[data-act]');
    if (!action) return;
    const act = action.dataset.act;
    if (act === 'cal-prev') moveCalendar(-1);
    else if (act === 'cal-next') moveCalendar(1);
    else if (act === 'cal-today') goCalendarToday();
    else if (act === 'cal-view') setCalendarView(action.dataset.view);
    else if (act === 'cal-close') closeDialog('calendarDialog');
    else if (act === 'cal-filter-group') {
      const key = action.dataset.id;
      const at = ui.calendar.hiddenGroups.indexOf(key);
      if (at >= 0) ui.calendar.hiddenGroups.splice(at, 1);
      else ui.calendar.hiddenGroups.push(key);
      renderCalendar();
      renderCalendarDay();
      refreshMiniViews();
    } else if (act === 'cal-filter-color') {
      const key = action.dataset.id;
      const at = ui.calendar.hiddenColors.indexOf(key);
      if (at >= 0) ui.calendar.hiddenColors.splice(at, 1);
      else ui.calendar.hiddenColors.push(key);
      renderCalendar();
      renderCalendarDay();
      refreshMiniViews();
    } else if (act === 'cal-filter-reset') {
      ui.calendar.hiddenGroups = [];
      ui.calendar.hiddenColors = [];
      renderCalendar();
      renderCalendarDay();
      refreshMiniViews();
    } else if (act === 'cal-cell') openCalendarDay(action.dataset.date);
    else if (act === 'cal-day-close') closeCalendarDay();
    else if (act === 'event-add') openEventDialog(null, action.dataset.date || ui.calendar.day || todayISO());
    else if (act === 'event-edit') {
      const row = action.closest('.cal-side-row');
      if (row) openEventDialog(row.dataset.event, row.dataset.date, row.dataset.date);
    } else if (act === 'event-delete') {
      const row = action.closest('.cal-side-row');
      const event = row ? findEventById(row.dataset.event) : null;
      if (event) deleteEventFlow(event, row.dataset.date);
    }
  });
  $('#taskGroup').addEventListener('change', syncGroupColor);
  fillGroupColorSelect();
  $('#groupAdd').addEventListener('click', () => addGroupFromSettings());
  $('#groupName').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addGroupFromSettings();
    }
  });
  document.getElementById('groupsList').addEventListener('click', (event) => {
    const button = event.target.closest('[data-act="group-delete"]');
    if (!button) return;
    const row = button.closest('.group-row');
    const group = findGroupById(row ? row.dataset.group : '');
    if (group) deleteGroupFromSettings(group);
  });
  document.getElementById('groupsList').addEventListener('input', (event) => {
    const input = event.target.closest('.group-name');
    if (!input) return;
    const row = input.closest('.group-row');
    const group = findGroupById(row ? row.dataset.group : '');
    if (!group) return;
    const name = input.value.trim();
    if (!name) {
      input.value = group.name;
      return;
    }
    group.name = name.slice(0, 200);
    saveState();
    renderAll();
  });
  document.getElementById('groupsList').addEventListener('change', (event) => {
    const select = event.target.closest('.group-color');
    if (!select) return;
    const row = select.closest('.group-row');
    const group = findGroupById(row ? row.dataset.group : '');
    if (!group) return;
    group.color = normalizeColor(select.value) || group.color;
    saveState();
    renderGroupsList();
    renderAll();
  });
  $('#taskTitle').addEventListener('input', updatePlaquePreview);
  bindColorPicker('taskColorPick', updatePlaquePreview);
  bindColorPicker('eventColorPick', updateEventColorPreview);
  $('#eventGroup').addEventListener('change', syncEventGroupColor);
  $('#eventRepeat').addEventListener('change', syncRepeatDaysVisibility);
  $('#eventTimeClear').addEventListener('click', () => { $('#eventTime').value = ''; });
  $('#eventDelete').addEventListener('click', () => deleteEventFromDialog());
  $('#eventForm').addEventListener('submit', (event) => {
    event.preventDefault();
    saveEventDialog();
  });
  $('#eventDialog').addEventListener('close', () => {
    ui.editingEventId = null;
    ui.editingEventDate = '';
    ui.editingEventOccurrence = '';
  });
  $('#taskDialog').addEventListener('close', () => {
    ui.editingTaskId = null;
    ui.editingTaskProjectId = null;
  });
  $('#projectDialog').addEventListener('close', () => { ui.editingProjectId = null; });

  $('#trashClear').addEventListener('click', clearTrash);
  $('#trashDialog').addEventListener('click', (event) => {
    const button = event.target.closest('[data-act="trash-restore"]');
    if (!button) return;
    restoreTrashEntry(button.dataset.entry);
  });

  $$('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = btn.closest('dialog');
      if (dlg) dlg.close();
    });
  });

  window.addEventListener('beforeunload', closeCtxMenu);
  window.addEventListener('pagehide', closeCtxMenu);
}
