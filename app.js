/* ==========================================================================
   Планер — приложение: таймер, напоминания, экспорт/импорт, настройки, запуск.
   ========================================================================== */

'use strict';

const TIMER_CHECKPOINT_MS = 30000;

/* ================================ Тема ================================ */

function applyTheme(theme) {
  const value = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', value);
  state.settings.theme = value;
  /* Цвет строки браузера / системной панели телефона под текущую тему */
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', value === 'light' ? '#f4f6fb' : '#0e1116');
  /* Новогодний слой (необязательный) перекрашивает строку браузера поверх темы */
  if (window.XmasStyle && XmasStyle.chrome) XmasStyle.chrome();
}

/* ================================ Таймер ================================ */

let tickHandle = null;
const shownReminderCards = new Set();

function timerElapsedSeconds() {
  if (!state.timer) return 0;
  return Math.max(0, (Date.now() - state.timer.startedAt) / 1000);
}

function commitTimer() {
  if (!state.timer) return;
  const found = findTaskEverywhere(state.timer.taskId);
  if (!found) {
    state.timer = null;
    return;
  }
  const now = Date.now();
  const elapsed = Math.max(0, (now - state.timer.lastCommit) / 1000);
  if (elapsed >= 1) {
    /* Факт хранится в минутах; секунды не теряются — пишем минуты с дробной частью */
    found.task.factMinutes = Math.round(((Number(found.task.factMinutes) || 0) + elapsed / 60) * 1000) / 1000;
    addWorkLog(todayISO(), elapsed);
    state.timer.lastCommit = now;
  }
}

function startTimer(taskId) {
  const target = findTaskEverywhere(taskId);
  if (!target) return;

  const previous = state.timer && state.timer.taskId !== taskId
    ? findTaskEverywhere(state.timer.taskId)
    : null;
  if (state.timer) commitTimer();

  if (target.task.done) {
    setTaskDone(target.project, taskId, false);
    toast('Задача снова активна — идёт отсчёт времени', 'info', 2600);
  }

  const now = Date.now();
  state.timer = { taskId, startedAt: now, lastCommit: now };
  saveState();
  renderAll();

  if (previous) {
    toast('Таймер переключён: «' + truncate(previous.task.title, 40) + '» остановлена', 'info', 3000);
  }
}

function stopTimer() {
  if (!state.timer) return;
  commitTimer();
  state.timer = null;
  saveState();
  renderAll();
}

function toggleTimer(taskId) {
  if (state.timer && state.timer.taskId === taskId) stopTimer();
  else startTimer(taskId);
}

/** Если задача таймера удалена или отмечена выполненной — таймер останавливается. */
function ensureTimerIntegrity() {
  if (!state.timer) return;
  const found = findTaskEverywhere(state.timer.taskId);
  if (!found) {
    state.timer = null;
    saveState();
    renderTimerPill();
    return;
  }
  if (found.task.done) stopTimer();
}

function renderTimerPill() {
  const pill = $('#timerPill');
  if (!pill) return;
  const found = state.timer ? findTaskEverywhere(state.timer.taskId) : null;
  if (!found) {
    pill.classList.add('hidden');
    pill.innerHTML = '';
    return;
  }
  pill.classList.remove('hidden');
  pill.innerHTML = '<span class="pill-dot"></span>'
    + '<span class="pill-title" title="' + escapeHtml(found.task.title) + '">' + escapeHtml(found.task.title) + '</span>'
    + '<span class="pill-time" data-elapsed>00:00:00</span>'
    + '<button class="btn small ghost" id="pillStop" title="Остановить таймер">Стоп</button>';
}

function updateTimerDisplays() {
  const elapsed = timerElapsedSeconds();
  $$('[data-elapsed]').forEach((el) => { el.textContent = fmtTimer(elapsed); });
  document.title = state.timer ? '\u23F1 ' + fmtTimer(elapsed) + ' — ' + APP_NAME : APP_NAME;
}

function startTicker() {
  if (tickHandle) return;
  tickHandle = window.setInterval(() => {
    if (!state.timer) return;
    if (Date.now() - state.timer.lastCommit >= TIMER_CHECKPOINT_MS) {
      commitTimer();
      saveState();
      renderProjectView();
    }
    updateTimerDisplays();
  }, 1000);
}

/* ============================ Напоминания ============================ */

function notificationSupported() {
  return typeof window.Notification !== 'undefined';
}

function notificationPermission() {
  return notificationSupported() ? window.Notification.permission : 'unsupported';
}

/**
 * Пока страница открыта, раз в 20 секунд проверяем наступившие напоминания.
 * Каждое напоминание показывается ровно один раз (флаг reminderShown).
 */
function checkReminders() {
  if (!state.settings.notifications) return;
  if (!state.projects.length) return;

  const now = Date.now();
  const due = [];
  state.projects.forEach((project) => {
    walkTasks(project.tasks, (task) => {
      if (!task.reminderAt || task.reminderShown) return;
      const date = parseLocalDateTime(task.reminderAt);
      if (date && date.getTime() <= now) due.push({ project, task });
    });
  });
  if (!due.length) return;

  due.forEach((entry) => {
    entry.task.reminderShown = true;
    showReminderCard(entry.project.id, entry.task);
    showSystemNotification(entry.project, entry.task);
  });

  saveState();
  renderProjectView();
}

function showReminderCard(projectId, task) {
  if (shownReminderCards.has(task.id)) return;
  shownReminderCards.add(task.id);

  const project = findProjectById(projectId);
  const card = document.createElement('div');
  card.className = 'reminder-card';
  card.dataset.task = task.id;
  card.innerHTML = '<div class="rc-head">' + ICONS.bell + 'Напоминание</div>'
    + '<div class="rc-title"></div>'
    + '<div class="rc-sub"></div>'
    + '<div class="rc-actions">'
    + '<button class="btn primary small" data-rc="open">Открыть</button>'
    + '<button class="btn ghost small" data-rc="snooze">+10 мин</button>'
    + '<button class="btn ghost small" data-rc="close">Закрыть</button>'
    + '</div>';
  card.querySelector('.rc-title').textContent = task.title;
  card.querySelector('.rc-sub').textContent = (project ? project.name : '')
    + (task.reminderAt ? ' · ' + fmtDateTimeFull(task.reminderAt) : '');

  card.addEventListener('click', (event) => {
    const button = event.target.closest('[data-rc]');
    if (!button) return;
    const action = button.dataset.rc;
    card.remove();
    if (action === 'open') revealTask(projectId, task.id);
    if (action === 'snooze') snoozeReminder(task.id);
  });

  $('#reminderStack').appendChild(card);
}

function snoozeReminder(taskId) {
  const found = findTaskEverywhere(taskId);
  if (!found) return;
  const next = new Date(Date.now() + 10 * 60000);
  found.task.reminderAt = toLocalInputValue(next);
  found.task.reminderShown = false;
  shownReminderCards.delete(taskId);
  saveState();
  renderProjectView();
  toast('Напоминание отложено на 10 минут', 'info', 2600);
}

function clearReminderCards() {
  $$('#reminderStack .reminder-card').forEach((card) => card.remove());
  shownReminderCards.clear();
}

function showSystemNotification(project, task) {
  if (notificationPermission() !== 'granted') return;
  try {
    const notification = new window.Notification('Напоминание: ' + task.title, {
      body: (project ? project.name : '')
        + (task.note ? ' — ' + truncate(firstLine(task.note), 90) : ''),
      tag: 'planner-' + task.id
    });
    notification.onclick = () => {
      try { window.focus(); } catch (error) { /* браузер может запретить фокус */ }
      revealTask(project ? project.id : null, task.id);
      notification.close();
    };
  } catch (error) {
    /* некоторые браузеры не дают создавать Notification напрямую — тихо пропускаем */
  }
}

function requestNotificationPermission() {
  if (!notificationSupported()) return Promise.resolve('unsupported');
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      resolve(value || 'default');
    };
    try {
      const result = window.Notification.requestPermission(finish);
      if (result && typeof result.then === 'function') {
        result.then(finish).catch(() => finish('error'));
      }
    } catch (error) {
      finish('error');
    }
  });
}

function updatePermissionUi() {
  const status = $('#permStatus');
  const button = $('#settingsPermBtn');
  if (!status || !button) return;

  const permission = notificationPermission();
  status.className = 'perm-status';

  if (permission === 'granted') {
    status.classList.add('ok');
    status.textContent = 'Уведомления разрешены. Напоминания приходят, пока страница открыта.';
    button.classList.add('hidden');
  } else if (permission === 'denied') {
    status.classList.add('bad');
    status.textContent = 'Уведомления запрещены в настройках браузера. Разрешите их для этого сайта, если хотите получать системные уведомления. Напоминания пока показываются прямо в приложении.';
    button.classList.add('hidden');
  } else if (permission === 'default') {
    status.textContent = 'Разрешение на уведомления ещё не выдано.';
    button.classList.remove('hidden');
  } else {
    status.textContent = 'Этот браузер не поддерживает системные уведомления. Напоминания будут показываться внутри приложения, пока вкладка открыта.';
    button.classList.add('hidden');
  }

  const banner = $('#permBanner');
  if (banner) {
    banner.classList.toggle('hidden', !(state.settings.notifications && permission === 'default'));
  }
}

function maybeAskOnFirstRun() {
  if (!notificationSupported() || !state.settings.notifications) return;
  if (notificationPermission() !== 'default') return;
  if (state.settings.permAsked) return;

  state.settings.permAsked = true;
  saveState();
  requestNotificationPermission().then((result) => {
    updatePermissionUi();
    if (result === 'granted') toast('Уведомления включены', 'success');
    else if (result === 'denied') toast('Уведомления запрещены — напоминания будут показываться внутри приложения', 'warn', 5200);
  });
}

/* ============================ Экспорт и импорт ============================ */

function exportData() {
  commitTimer();
  if (state.timer) saveState();

  try {
    const payload = Object.assign({}, state, {
      app: 'planner',
      version: DATA_VERSION,
      exportedAt: new Date().toISOString()
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'planner-backup-' + todayISO() + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Резервная копия скачана', 'success');
  } catch (error) {
    toast('Не удалось скачать файл: ' + (error && error.message ? error.message : error), 'danger', 5200);
  }
}

async function importFromFile(file) {
  try {
    const text = await file.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error('файл не является корректным JSON');
    }
    if (!data || typeof data !== 'object' || !Array.isArray(data.projects)) {
      throw new Error('в файле нет списка проектов — это резервная копия Планера?');
    }

    const incoming = normalizeState(data);
    const currentCount = state.projects.length;
    const ok = await confirmDialog({
      title: 'Загрузить данные из файла?',
      message: 'Текущие данные (' + currentCount + ' ' + word(currentCount, 'проект', 'проекта', 'проектов')
        + ') будут заменены данными из файла (' + incoming.projects.length + ' '
        + word(incoming.projects.length, 'проект', 'проекта', 'проектов') + '). Сначала стоит скачать резервную копию текущих данных.',
      confirmText: 'Загрузить',
      danger: false
    });
    if (!ok) return;

    state = incoming;
    applyTheme(state.settings.theme);
    saveState();
    clearReminderCards();
    renderAll();
    updatePermissionUi();
    checkReminders();
    toast('Данные загружены', 'success');
  } catch (error) {
    toast('Не удалось загрузить файл: ' + (error && error.message ? error.message : error), 'danger', 6000);
  }
}

function eraseAllData() {
  state = normalizeState(null);
  applyTheme('dark');
  saveState();
  clearReminderCards();
  renderAll();
  updatePermissionUi();
  toast('Все данные удалены');
}

/* ============================ Настройки ============================ */

function openSettings() {
  $('#settingsTheme').value = state.settings.theme;
  $('#settingsNotifications').checked = !!state.settings.notifications;
  updatePermissionUi();
  updateTrashButton();
  renderGroupsList();
  openDialog('settingsDialog');
}

function updateTrashButton() {
  const button = $('#settingsTrash');
  if (!button) return;
  const count = state.trash.length;
  button.textContent = count ? 'Корзина: ' + count : 'Корзина пуста';
  button.disabled = count === 0;
}

function showStorageWarning() {
  const banner = $('#storageWarning');
  if (banner) banner.classList.remove('hidden');
}

/* ================================ Старт ================================ */

function bindApp() {
  $('#timerPill').addEventListener('click', (event) => {
    if (event.target.closest('#pillStop')) {
      stopTimer();
      return;
    }
    const found = state.timer ? findTaskEverywhere(state.timer.taskId) : null;
    if (found) revealTask(found.project.id, found.task.id);
  });

  $('#btnExport').addEventListener('click', exportData);
  $('#btnImport').addEventListener('click', () => $('#importFile').click());
  $('#importFile').addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (file) importFromFile(file);
  });
  $('#btnSettings').addEventListener('click', openSettings);
  $('#settingsTrash').addEventListener('click', () => openTrashDialog());

  $('#settingsTheme').addEventListener('change', () => {
    applyTheme($('#settingsTheme').value);
    saveState();
  });
  $('#settingsNotifications').addEventListener('change', () => {
    state.settings.notifications = $('#settingsNotifications').checked;
    saveState();
    if (state.settings.notifications) {
      updatePermissionUi();
      checkReminders();
    } else {
      clearReminderCards();
    }
  });
  $('#settingsPermBtn').addEventListener('click', () => {
    requestNotificationPermission().then((result) => {
      updatePermissionUi();
      if (result === 'granted') toast('Уведомления включены', 'success');
      else if (result === 'denied') toast('Браузер запретил уведомления — напоминания будут показываться внутри приложения', 'warn', 5200);
      else toast('Разрешение не выдано', 'info');
    });
  });
  $('#settingsErase').addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Удалить все данные?',
      message: 'Все проекты, задачи, часы и напоминания будут удалены безвозвратно. Перед этим лучше скачать резервную копию.',
      confirmText: 'Удалить всё'
    });
    if (ok) eraseAllData();
  });

  $('#permAllow').addEventListener('click', () => {
    state.settings.permAsked = true;
    saveState();
    requestNotificationPermission().then((result) => {
      updatePermissionUi();
      if (result === 'granted') toast('Уведомления включены', 'success');
      else if (result === 'denied') toast('Уведомления запрещены — напоминания будут показываться внутри приложения', 'warn', 5200);
    });
  });
  $('#permLater').addEventListener('click', () => {
    state.settings.permAsked = true;
    saveState();
    $('#permBanner').classList.add('hidden');
    toast('Уведомления можно включить позже в настройках', 'info');
  });
}

function init() {
  storage.onFail = showStorageWarning;
  if (!storage.ok) showStorageWarning();

  applyTheme(state.settings.theme);
  ensureActiveProject();

  bindUi();
  bindApp();
  renderAll();
  updatePermissionUi();
  startTicker();
  checkReminders();
  window.setInterval(checkReminders, 20000);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (state.timer) {
        commitTimer();
        saveState();
      }
    } else {
      checkReminders();
      updateTimerDisplays();
    }
  });

  window.addEventListener('pagehide', () => {
    if (state.timer) {
      commitTimer();
      state.timer = null;
      saveState();
    }
  });

  if (loadError) toast(loadError, 'warn', 6000);
  maybeAskOnFirstRun();
  updateTimerDisplays();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
