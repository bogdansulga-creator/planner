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
  restore: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>'
};

/* Состояние интерфейса (в localStorage не пишется) */
const ui = {
  search: '',
  filter: 'all',
  editingProjectId: null,
  editingTaskId: null,
  editingTaskProjectId: null,
  view: state.settings.view === 'today' ? 'today' : 'project'
};
let searchTimer = null;

/* ============================== Рендер ============================== */

function renderAll() {
  renderSidebar();
  if (ui.view === 'today') renderTodayView();
  else renderProjectView();
  renderTimerPill();
  updateTimerDisplays();
}

function renderSidebar() {
  const list = $('#projectList');
  const today = collectTodayTasks();
  const todayHtml = '<button type="button" class="project-item today-item' + (ui.view === 'today' ? ' active' : '') + '" data-act="open-today">'
    + '<span class="today-icon">' + ICONS.today + '</span>'
    + '<span class="today-name">Сегодня</span>'
    + (today.total ? '<span class="today-badge">' + today.total + '</span>' : '')
    + '</button>';

  if (!state.projects.length) {
    list.innerHTML = todayHtml + '<div class="side-empty">Пока нет проектов.<br>Нажмите «+», чтобы создать первый.</div>';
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

  list.innerHTML = todayHtml + projectsHtml;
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
    + '<div class="today-task">' + escapeHtml(task.title) + '</div>'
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
  const isFiltered = !!query || filter !== 'all';
  const visible = new Set();

  const matches = (task) => {
    if (query) {
      const haystack = (task.title + '\n' + (task.note || '')).toLowerCase();
      if (haystack.indexOf(query) === -1) return false;
    }
    if (filter === 'active' && task.done) return false;
    if (filter === 'done' && !task.done) return false;
    if (filter === 'overdue' && !isOverdueTask(task)) return false;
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
      + '<button class="btn primary small" data-act="add-root-task">' + ICONS.plus + 'Добавить задачу</button></div>';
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
  return html;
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
    + '<div class="t-title">' + highlightText(task.title, query) + '</div>'
    + (task.note ? '<div class="t-note">' + highlightText(firstLine(task.note), query) + '</div>' : '')
    + '</div>'
    + '<div class="t-meta">' + rowChips(task, stats, hasChildren) + '</div>'
    + '</div>'
    + actions
    + '</div>';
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

    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      dlg.removeEventListener('close', onClose);
      if (dlg.open) dlg.close();
      resolve(value);
    };
    const onOk = () => finish(true);
    const onCancel = () => finish(false);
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
    const item = event.target.closest('.project-item');
    if (!item) return;
    if (item.dataset.act === 'open-today') {
      openTodayView();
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
