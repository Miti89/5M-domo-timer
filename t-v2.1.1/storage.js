/**
 * CASPER — Local Study Archive & Preferences Storage (storage.js)
 * Persists study sessions, lifetimeMinutes, active session, resume vault,
 * subjects, atelier state, safety prompts, and JSON backup/restore.
 */
(function (global) {
  'use strict';

  const LOGS_KEY = 'no5_chrono_logs_v1';
  const PREFS_KEY = 'no5_chrono_prefs_v1';
  const ATELIER_KEY = 'no1_pro_atelier_v1';
  const DEV_DEFAULT_FLAG_KEY = 'no1_pro_devdefault_v1';
  const DEFAULT_NO2_FLAG_KEY = 'no1_pro_default_no2_v585';

  // Phase 1 (v1.7) non-punitive persistence keys (existing keys preserved untouched)
  const LIFETIME_KEY = 'no1_pro_lifetime_v1';
  const LIFETIME_SECONDS_KEY = 'no1_pro_lifetime_seconds_v1';
  // 1.9.0: under-a-minute stops go into today's pocket instead of making a log card
  const POCKET_KEY = 'no1_pro_pocket_v1';
  const POCKET_FLUSH_SECONDS = 60;
  // 1.9.0: time the user chose not to keep can be brought back for 24 hours
  const DISCARD_KEY = 'no1_pro_discarded_v1';
  const DISCARD_WINDOW_MS = 24 * 60 * 60 * 1000;
  const ACTIVE_SESSION_KEY = 'no1_pro_active_session_v1';
  const RESUME_VAULT_KEY = 'no1_pro_resume_vault_v1';
  const SAFETY_META_KEY = 'no1_pro_safety_v1';
  // Phase 3 (v1.7) onboarding, narrative & one-time hints persistence key
  const NARRATIVE_META_KEY = 'no1_pro_narrative_v1';

  const MAX_INDIVIDUAL_LOGS = 900;
  const LOG_COMPACT_THRESHOLD = 1000;
  const RESUME_WINDOW_MS = 30 * 60 * 1000;

  const DEFAULT_SUBJECTS = ['전공', '어학', '코딩', '독서', '자격증'];
  const DEFAULT_POMODORO_PRESETS = [
    { focus: 15, break: 5 },
    { focus: 25, break: 5 },
    { focus: 50, break: 10 }
  ];
  const DEFAULT_PREFS = {
    theme: 'steel',          // Brushed Steel single design
    selectedSubject: '전공',
    subjects: DEFAULT_SUBJECTS.slice(),
    mannerMode: false,
    alarmType: 'gong',
    hourlyChime: false,
    focusMinutes: 25,
    breakMinutes: 5,
    pomodoroPresets: DEFAULT_POMODORO_PRESETS.map(p => ({ focus: p.focus, break: p.break })),
    activePomodoroSlot: 1,
    countdownMinutes: 25,
    cheersEnabled: true,
    musicAutoSync: true,
    musicVolume: 75,
    musicBookmarks: []
  };

  function getStore() {
    return global.localStorage;
  }

  function getLocalDateKey(dateObj) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function sanitizeBookmarks(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter(b => b && typeof b.url === 'string' && b.url.trim())
      .slice(0, 16)
      .map((b, idx) => ({
        id: String(b.id || ('bm-' + idx)),
        title: String(b.title || '내 플레이리스트').trim().slice(0, 28),
        url: String(b.url).trim().slice(0, 300)
      }));
  }

  function sanitizePomodoroPresets(list) {
    return DEFAULT_POMODORO_PRESETS.map((def, idx) => {
      const item = Array.isArray(list) ? list[idx] : null;
      const focus = item && Number.isFinite(Number(item.focus))
        ? Math.min(60, Math.max(1, Math.round(Number(item.focus))))
        : def.focus;
      const brk = item && Number.isFinite(Number(item.break))
        ? Math.min(30, Math.max(1, Math.round(Number(item.break))))
        : def.break;
      return { focus, break: brk };
    });
  }

  function loadPrefs() {
    try {
      const store = getStore();
      const raw = store ? store.getItem(PREFS_KEY) : null;
      if (!raw) {
        return Object.assign({}, DEFAULT_PREFS, {
          subjects: DEFAULT_SUBJECTS.slice(),
          pomodoroPresets: sanitizePomodoroPresets(null),
          musicBookmarks: []
        });
      }
      const parsed = JSON.parse(raw);
      const subjects = Array.isArray(parsed.subjects) && parsed.subjects.length > 0
        ? parsed.subjects.slice(0, 12).map(s => String(s).trim()).filter(Boolean)
        : DEFAULT_SUBJECTS.slice();
      const musicBookmarks = sanitizeBookmarks(parsed.musicBookmarks);
      const pomodoroPresets = sanitizePomodoroPresets(parsed.pomodoroPresets);
      const rawSlot = Number(parsed.activePomodoroSlot);
      const activePomodoroSlot = Number.isFinite(rawSlot) ? Math.min(2, Math.max(0, Math.round(rawSlot))) : 1;
      return Object.assign({}, DEFAULT_PREFS, parsed, {
        theme: 'steel',
        subjects,
        pomodoroPresets,
        activePomodoroSlot,
        musicBookmarks
      });
    } catch (e) {
      return Object.assign({}, DEFAULT_PREFS, {
        subjects: DEFAULT_SUBJECTS.slice(),
        pomodoroPresets: sanitizePomodoroPresets(null),
        musicBookmarks: []
      });
    }
  }

  function savePrefs(prefs) {
    try {
      const store = getStore();
      if (store) store.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (e) {}
  }

  function loadLogs() {
    try {
      const store = getStore();
      const raw = store ? store.getItem(LOGS_KEY) : null;
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function sumLogMinutes(logs) {
    const arr = Array.isArray(logs) ? logs : [];
    let totalSec = 0;
    for (let i = 0; i < arr.length; i++) {
      if (!arr[i]) continue;
      totalSec += getItemSeconds(arr[i]);
    }
    return Math.floor(totalSec / 60);
  }

  /**
   * Compacts older logs beyond LOG_COMPACT_THRESHOLD into daily summary entries
   * so historical stats remain intact and no minutes are ever dropped.
   */
  function compactLogsIfNeeded(logs) {
    const arr = Array.isArray(logs) ? logs.slice() : [];
    if (arr.length <= LOG_COMPACT_THRESHOLD) {
      return arr;
    }

    // Separate recent individual entries to keep vs older entries (plus existing summaries) to fold by dateKey
    const recentIndividual = [];
    const toCompact = [];

    for (let i = 0; i < arr.length; i++) {
      const item = arr[i];
      if (!item) continue;
      if (!item.isSummary && recentIndividual.length < MAX_INDIVIDUAL_LOGS) {
        recentIndividual.push(item);
      } else {
        toCompact.push(item);
      }
    }

    const byDate = {};
    for (let i = 0; i < toCompact.length; i++) {
      const item = toCompact[i];
      const dk = String(item.dateKey || getLocalDateKey(item.endedAt));
      const secs = getItemSeconds(item);
      const cnt = item.isSummary ? Math.max(1, Math.round(Number(item.sessionCount) || 1)) : 1;
      const endedAt = Number(item.endedAt) || 0;
      if (!byDate[dk]) {
        byDate[dk] = {
          id: `summary-${dk}`,
          subject: '일일 요약',
          mode: 'summary',
          seconds: secs,
          minutes: 0,
          sessionCount: cnt,
          memo: '',
          endedAt: endedAt,
          dateKey: dk,
          isSummary: true
        };
      } else {
        byDate[dk].seconds += secs;
        byDate[dk].sessionCount += cnt;
        if (endedAt > byDate[dk].endedAt) {
          byDate[dk].endedAt = endedAt;
        }
      }
    }

    const summaries = Object.keys(byDate).map(function (dk) {
      const s = byDate[dk];
      s.minutes = Number((s.seconds / 60).toFixed(4));
      s.memo = `${s.sessionCount}개 세션 일일 요약`;
      return s;
    }).sort(function (a, b) {
      return (b.endedAt || 0) - (a.endedAt || 0);
    });

    return recentIndividual.concat(summaries);
  }

  function saveLogs(logs) {
    try {
      const store = getStore();
      if (!store) return;
      const compacted = compactLogsIfNeeded(logs);
      store.setItem(LOGS_KEY, JSON.stringify(compacted));
    } catch (e) {}
  }

  /**
   * Non-decreasing lifetime cumulative minutes counter.
   * On first run, migrates cleanly from the sum of existing logs.
   */
  function getLifetimeMinutes() {
    try {
      const store = getStore();
      if (!store) return sumLogMinutes(loadLogs());
      const raw = store.getItem(LIFETIME_KEY);
      if (raw !== null && raw !== undefined && raw !== '') {
        const parsed = JSON.parse(raw);
        if (typeof parsed === 'number' && Number.isFinite(parsed)) {
          return Math.max(0, Math.round(parsed));
        }
        if (parsed && typeof parsed.minutes === 'number' && Number.isFinite(parsed.minutes)) {
          return Math.max(0, Math.round(parsed.minutes));
        }
      }
      // First-run migration from existing logs
      const initial = sumLogMinutes(loadLogs());
      store.setItem(LIFETIME_KEY, JSON.stringify({ minutes: initial, migratedAt: Date.now() }));
      return initial;
    } catch (e) {
      return sumLogMinutes(loadLogs());
    }
  }

  function setLifetimeMinutesMonotonic(nextMinutes) {
    const current = getLifetimeMinutes();
    const target = Math.max(current, Math.max(0, Math.round(Number(nextMinutes) || 0)));
    try {
      const store = getStore();
      if (store) {
        store.setItem(LIFETIME_KEY, JSON.stringify({ minutes: target, updatedAt: Date.now() }));
      }
    } catch (e) {}
    return target;
  }

  function incrementLifetimeMinutes(deltaMinutes) {
    const add = Math.max(0, Math.round(Number(deltaMinutes) || 0));
    const current = getLifetimeMinutes();
    if (add <= 0) return current;
    return setLifetimeMinutesMonotonic(current + add);
  }

  function getItemSeconds(item) {
    if (!item) return 0;
    if (item.seconds !== undefined && item.seconds !== null && Number.isFinite(Number(item.seconds))) {
      return Math.max(0, Math.round(Number(item.seconds)));
    }
    return Math.max(0, Math.round((Number(item.minutes) || 0) * 60));
  }

  function getLifetimeSeconds() {
    const minFloor = getLifetimeMinutes() * 60;
    try {
      const store = getStore();
      if (!store) return minFloor;
      const raw = store.getItem(LIFETIME_SECONDS_KEY);
      if (raw !== null && raw !== undefined && raw !== '') {
        const parsed = JSON.parse(raw);
        if (typeof parsed === 'number' && Number.isFinite(parsed)) {
          return Math.max(minFloor, Math.round(parsed));
        }
        if (parsed && typeof parsed.seconds === 'number' && Number.isFinite(parsed.seconds)) {
          return Math.max(minFloor, Math.round(parsed.seconds));
        }
      }
      store.setItem(LIFETIME_SECONDS_KEY, JSON.stringify({ seconds: minFloor, migratedAt: Date.now() }));
      return minFloor;
    } catch (e) {
      return minFloor;
    }
  }

  function addLifetimeSeconds(deltaSeconds) {
    const addSec = Math.max(0, Math.round(Number(deltaSeconds) || 0));
    const currentSec = getLifetimeSeconds();
    if (addSec <= 0) return currentSec;
    const targetSec = currentSec + addSec;
    try {
      const store = getStore();
      if (store) {
        store.setItem(LIFETIME_SECONDS_KEY, JSON.stringify({ seconds: targetSec, updatedAt: Date.now() }));
      }
    } catch (e) {}
    setLifetimeMinutesMonotonic(Math.floor(targetSec / 60));
    return targetSec;
  }

  function loadPocket() {
    try {
      const store = getStore();
      const raw = store ? store.getItem(POCKET_KEY) : null;
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (!p || !Number.isFinite(Number(p.seconds)) || Number(p.seconds) <= 0) return null;
      return {
        seconds: Math.max(0, Math.round(Number(p.seconds))),
        subject: String(p.subject || '전공').slice(0, 24),
        dateKey: String(p.dateKey || getLocalDateKey(p.endedAt)),
        endedAt: Number(p.endedAt) || Date.now(),
        count: Math.max(1, Math.round(Number(p.count) || 1))
      };
    } catch (e) {
      return null;
    }
  }

  function savePocket(p) {
    try {
      const store = getStore();
      if (!store) return;
      if (!p || !p.seconds) store.removeItem(POCKET_KEY);
      else store.setItem(POCKET_KEY, JSON.stringify(p));
    } catch (e) {}
  }

  // Writes a log card WITHOUT touching the lifetime counters (the pocket already counted them).
  function pushLogCard(clean) {
    const logs = loadLogs();
    logs.unshift(clean);
    saveLogs(logs);
  }

  function makeLogCard(subject, mode, seconds, memo, endedAt) {
    return {
      id: `log-${endedAt}-${Math.random().toString(36).slice(2, 6)}`,
      subject: String(subject || '전공').slice(0, 24),
      mode: String(mode || 'pomodoro'),
      seconds: seconds,
      minutes: Number((seconds / 60).toFixed(4)),
      memo: String(memo || '').trim().slice(0, 140),
      endedAt: endedAt,
      dateKey: getLocalDateKey(endedAt)
    };
  }

  /** A pocket left over from an earlier day becomes that day's log card, so no second is ever lost. */
  function flushStalePocket(nowMs) {
    const p = loadPocket();
    if (!p) return null;
    const todayKey = getLocalDateKey(nowMs || Date.now());
    if (p.dateKey === todayKey) return null;
    const card = makeLogCard(p.subject, 'pocket', p.seconds, '', p.endedAt);
    card.dateKey = p.dateKey;
    pushLogCard(card);
    savePocket(null);
    return card;
  }

  function getPocketSeconds(nowMs) {
    const p = loadPocket();
    if (!p) return 0;
    return p.dateKey === getLocalDateKey(nowMs || Date.now()) ? p.seconds : 0;
  }

  // 1.10.4: today's pocket with its last save time (for the log list)
  function getPocketInfo(nowMs) {
    const p = loadPocket();
    if (!p || p.dateKey !== getLocalDateKey(nowMs || Date.now())) return null;
    return { seconds: p.seconds, endedAt: p.endedAt, count: p.count, subject: p.subject };
  }

  function addLog(entry) {
    // Ensure lifetime counters are migrated from existing logs BEFORE adding the new log
    getLifetimeMinutes();
    const now = entry.endedAt || Date.now();
    flushStalePocket(now);
    const cleanSeconds = (entry.seconds !== undefined && entry.seconds !== null && Number.isFinite(Number(entry.seconds)))
      ? Math.max(1, Math.round(Number(entry.seconds)))
      : Math.max(1, Math.round((Number(entry.minutes) || 1) * 60));

    // 1.9.0: short partial/stopwatch stops (< 1 min) are counted at once but kept in the pocket.
    const pocketable = (entry.mode === 'partial' || entry.mode === 'stopwatch') && !entry.noPocket;
    if (pocketable && cleanSeconds < POCKET_FLUSH_SECONDS) {
      addLifetimeSeconds(cleanSeconds);
      const prev = loadPocket();
      const todayKey = getLocalDateKey(now);
      const base = (prev && prev.dateKey === todayKey) ? prev : { seconds: 0, count: 0 };
      const total = base.seconds + cleanSeconds;
      if (total >= POCKET_FLUSH_SECONDS) {
        savePocket(null);
        const card = makeLogCard(entry.subject, 'pocket', total, '', now);
        pushLogCard(card);
        card.fromPocket = true;
        card.addedSeconds = cleanSeconds;
        return card;
      }
      savePocket({
        seconds: total,
        subject: String(entry.subject || '전공').slice(0, 24),
        dateKey: todayKey,
        endedAt: now,
        count: (base.count || 0) + 1
      });
      return { pocketed: true, seconds: cleanSeconds, pocketSeconds: total, subject: String(entry.subject || '전공') };
    }

    const logs = loadLogs();
    const clean = {
      id: `log-${now}-${Math.random().toString(36).slice(2, 6)}`,
      subject: String(entry.subject || '전공').slice(0, 24),
      mode: String(entry.mode || 'pomodoro'),
      seconds: cleanSeconds,
      minutes: Number((cleanSeconds / 60).toFixed(4)),
      memo: String(entry.memo || '').trim().slice(0, 140),
      endedAt: now,
      dateKey: getLocalDateKey(now)
    };
    logs.unshift(clean);
    saveLogs(logs);
    addLifetimeSeconds(cleanSeconds);
    return clean;
  }

  // 2.0.0: '이어 하기' — 정지 직후 보관을 되돌리기 위해 보관 전후의 기록 키를 그대로 떠 둔다.
  // 되돌릴 때는 그 사이 다른 변화가 없을 때만(지금 값 === 보관 직후 값) 보관 전 값으로 돌린다.
  const ARCHIVE_UNDO_KEYS = [LOGS_KEY, LIFETIME_KEY, LIFETIME_SECONDS_KEY, POCKET_KEY];

  function captureArchiveState() {
    try {
      const store = getStore();
      if (!store) return null;
      const snap = {};
      ARCHIVE_UNDO_KEYS.forEach(function (k) { snap[k] = store.getItem(k); });
      return snap;
    } catch (e) {
      return null;
    }
  }

  function restoreArchiveState(before, after) {
    try {
      const store = getStore();
      if (!store || !before || !after) return false;
      for (let i = 0; i < ARCHIVE_UNDO_KEYS.length; i++) {
        const k = ARCHIVE_UNDO_KEYS[i];
        if (store.getItem(k) !== after[k]) return false;
      }
      ARCHIVE_UNDO_KEYS.forEach(function (k) {
        if (before[k] === null || before[k] === undefined) store.removeItem(k);
        else store.setItem(k, before[k]);
      });
      return true;
    } catch (e) {
      return false;
    }
  }

  function deleteLog(logId) {
    // Lock in migrated lifetimeMinutes first so deleting logs NEVER reduces progress
    getLifetimeMinutes();
    const logs = loadLogs().filter(l => l.id !== logId);
    saveLogs(logs);
    return logs;
  }

  function updateLogMemo(logId, memo) {
    const logs = loadLogs();
    const cleanMemo = String(memo || '').trim().slice(0, 140);
    for (let i = 0; i < logs.length; i++) {
      if (logs[i].id === logId) {
        logs[i].memo = cleanMemo;
        saveLogs(logs);
        return logs[i];
      }
    }
    return null;
  }

  function clearAllLogs() {
    // Lock in migrated lifetimeMinutes first so clearing logs NEVER reduces progress
    getLifetimeMinutes();
    saveLogs([]);
    savePocket(null);
  }

  // ---- 1.9.0: "보관하지 않고 나가기" can be undone for 24 hours ----
  function loadDiscarded(nowMs) {
    const now = nowMs || Date.now();
    try {
      const store = getStore();
      const raw = store ? store.getItem(DISCARD_KEY) : null;
      const arr = raw ? JSON.parse(raw) : [];
      return (Array.isArray(arr) ? arr : []).filter(function (d) {
        return d && Number(d.seconds) > 0 && (now - Number(d.discardedAt || 0)) < DISCARD_WINDOW_MS;
      });
    } catch (e) {
      return [];
    }
  }

  function saveDiscarded(list) {
    try {
      const store = getStore();
      if (!store) return;
      if (!list || !list.length) store.removeItem(DISCARD_KEY);
      else store.setItem(DISCARD_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (e) {}
  }

  function addDiscarded(item) {
    const secs = Math.max(0, Math.round(Number(item && item.seconds) || 0));
    if (secs < 1) return null;
    const now = Date.now();
    const d = {
      id: `discard-${now}-${Math.random().toString(36).slice(2, 6)}`,
      seconds: secs,
      subject: String((item && item.subject) || '전공').slice(0, 24),
      mode: String((item && item.mode) || 'partial'),
      endedAt: Number(item && item.endedAt) || now,
      discardedAt: now
    };
    const list = loadDiscarded(now);
    list.unshift(d);
    saveDiscarded(list);
    return d;
  }

  function restoreDiscarded(discardId) {
    const list = loadDiscarded();
    const idx = list.findIndex(function (d) { return d.id === discardId; });
    if (idx < 0) return null;
    const d = list[idx];
    list.splice(idx, 1);
    saveDiscarded(list);
    return addLog({
      subject: d.subject,
      mode: d.mode === 'stopwatch' ? 'stopwatch' : 'partial',
      seconds: d.seconds,
      memo: '',
      endedAt: d.endedAt,
      noPocket: true
    });
  }

  function getStatsSummary(logs) {
    const list = Array.isArray(logs) ? logs : loadLogs();
    const todayKey = getLocalDateKey(new Date());
    let todaySeconds = 0;
    let todaySessions = 0;
    const bySubjectSec = {};
    const byDaySec = {};
    const pocket = loadPocket();
    if (pocket) {
      byDaySec[pocket.dateKey] = (byDaySec[pocket.dateKey] || 0) + pocket.seconds;
      if (pocket.dateKey === todayKey) {
        todaySeconds += pocket.seconds;
        bySubjectSec[pocket.subject] = (bySubjectSec[pocket.subject] || 0) + pocket.seconds;
      }
    }

    list.forEach(item => {
      if (!item) return;
      const secs = getItemSeconds(item);
      const dk = item.dateKey || getLocalDateKey(item.endedAt);
      byDaySec[dk] = (byDaySec[dk] || 0) + secs;
      if (dk === todayKey) {
        todaySeconds += secs;
        todaySessions += item.isSummary ? Math.max(1, Number(item.sessionCount) || 1) : 1;
        const sub = item.subject || '기타';
        bySubjectSec[sub] = (bySubjectSec[sub] || 0) + secs;
      }
    });

    // Build last 7 days heatmap array (oldest -> today)
    const last7 = [];
    const base = new Date();
    base.setHours(12, 0, 0, 0);
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(base.getTime() - offset * 86400000);
      const dk = getLocalDateKey(d);
      const secs = byDaySec[dk] || 0;
      const mins = Math.floor(secs / 60);
      const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
      last7.push({
        dateKey: dk,
        label: dayNames[d.getDay()],
        seconds: secs,
        minutes: mins,
        level: secs === 0 ? 0 : secs < 1800 ? 1 : secs < 5400 ? 2 : secs < 10800 ? 3 : 4
      });
    }

    const subjectShares = Object.keys(bySubjectSec)
      .map(name => ({
        name,
        seconds: bySubjectSec[name],
        minutes: Math.floor(bySubjectSec[name] / 60),
        pct: todaySeconds > 0 ? Math.round((bySubjectSec[name] / todaySeconds) * 100) : 0
      }))
      .sort((a, b) => b.seconds - a.seconds);

    return {
      todayKey,
      todaySeconds,
      todayMinutes: Math.floor(todaySeconds / 60),
      todaySessions,
      subjectShares,
      last7
    };
  }

  function loadAtelier() {
    const defaultDevOn = Boolean(global.CasperAtelier && global.CasperAtelier.DEFAULT_DEV_MODE);
    try {
      const store = getStore();
      const raw = store ? store.getItem(ATELIER_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        let dirty = false;
        if (defaultDevOn && !store.getItem(DEV_DEFAULT_FLAG_KEY)) {
          parsed.devMode = true;
          store.setItem(DEV_DEFAULT_FLAG_KEY, '1');
          dirty = true;
        }
        if (!store.getItem(DEFAULT_NO2_FLAG_KEY)) {
          parsed.activeWatch = 'cal-b';
          store.setItem(DEFAULT_NO2_FLAG_KEY, '1');
          dirty = true;
        }
        const resolved = (global.CasperAtelier && typeof global.CasperAtelier.sanitizeAtelierState === 'function')
          ? global.CasperAtelier.sanitizeAtelierState(parsed)
          : parsed;
        if (dirty) {
          store.setItem(ATELIER_KEY, JSON.stringify(resolved));
        }
        return resolved;
      }
      if (store) {
        if (defaultDevOn) {
          store.setItem(DEV_DEFAULT_FLAG_KEY, '1');
        }
        store.setItem(DEFAULT_NO2_FLAG_KEY, '1');
      }
    } catch (e) {
      // ignore storage errors
    }
    if (global.CasperAtelier && typeof global.CasperAtelier.createDefaultAtelierState === 'function') {
      return global.CasperAtelier.createDefaultAtelierState();
    }
    const fallbackParts = {};
    ['cal-b', 'cal-d', 'cal-c', 'cal-e', 'cal-f', 'cal-g', 'cal-h', 'cal-i', 'cal-j', 'cal-a'].forEach(function (cid) {
      fallbackParts[cid] = [];
    });
    return { activeWatch: 'cal-b', activeFinish: 'steel', devMode: defaultDevOn, assembledParts: fallbackParts };
  }

  function saveAtelier(state) {
    const clean = (global.CasperAtelier && typeof global.CasperAtelier.sanitizeAtelierState === 'function')
      ? global.CasperAtelier.sanitizeAtelierState(state)
      : state;
    try {
      const store = getStore();
      if (store) store.setItem(ATELIER_KEY, JSON.stringify(clean));
    } catch (e) {
      // ignore quota errors
    }
    return clean;
  }

  // Phase 1-3: Active session persistence
  function saveActiveSession(snapshot) {
    try {
      const store = getStore();
      if (!store) return;
      if (!snapshot) {
        store.removeItem(ACTIVE_SESSION_KEY);
        return;
      }
      store.setItem(ACTIVE_SESSION_KEY, JSON.stringify(snapshot));
    } catch (e) {}
  }

  function loadActiveSession() {
    try {
      const store = getStore();
      const raw = store ? store.getItem(ACTIVE_SESSION_KEY) : null;
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function clearActiveSession() {
    try {
      const store = getStore();
      if (store) store.removeItem(ACTIVE_SESSION_KEY);
    } catch (e) {}
  }

  // Phase 1-2: 30-minute resumable partial session vault
  function saveResumeVault(entry) {
    try {
      const store = getStore();
      if (!store) return;
      if (!entry) {
        store.removeItem(RESUME_VAULT_KEY);
        return;
      }
      const now = Number(entry.savedAtMs) || Date.now();
      const payload = Object.assign({}, entry, {
        savedAtMs: now,
        expiresAtMs: Number(entry.expiresAtMs) || (now + RESUME_WINDOW_MS)
      });
      store.setItem(RESUME_VAULT_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function loadResumeVault(nowMs) {
    try {
      const store = getStore();
      const raw = store ? store.getItem(RESUME_VAULT_KEY) : null;
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const now = typeof nowMs === 'number' ? nowMs : Date.now();
      if (!parsed || typeof parsed !== 'object' || !parsed.expiresAtMs || now > parsed.expiresAtMs) {
        store.removeItem(RESUME_VAULT_KEY);
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function clearResumeVault() {
    try {
      const store = getStore();
      if (store) store.removeItem(RESUME_VAULT_KEY);
    } catch (e) {}
  }

  // Phase 1-4: Storage safety & milestone prompt state
  function loadSafetyMeta() {
    const def = {
      storagePersistRequested: false,
      backupPromptedHours: [],
      iosInstallPrompted: false
    };
    try {
      const store = getStore();
      const raw = store ? store.getItem(SAFETY_META_KEY) : null;
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return {
        storagePersistRequested: Boolean(parsed.storagePersistRequested),
        backupPromptedHours: Array.isArray(parsed.backupPromptedHours) ? parsed.backupPromptedHours : [],
        iosInstallPrompted: Boolean(parsed.iosInstallPrompted)
      };
    } catch (e) {
      return def;
    }
  }

  function saveSafetyMeta(meta) {
    try {
      const store = getStore();
      if (store) store.setItem(SAFETY_META_KEY, JSON.stringify(meta));
    } catch (e) {}
  }

  // Phase 3: Onboarding, Prologue, Epilogue & One-Time Feature Hints (+ Cheers)
  function loadNarrativeMeta() {
    const def = {
      onboardingSeen: false,
      prologueSeen: false,
      epilogueSeen: false,
      hintsSeen: { deck: false, crown: false, screenOn: false },
      myCheer: '',
      cheerState: { lastShownDateKey: '', lastShownId: '', seenIds: [] }
    };
    try {
      const store = getStore();
      const raw = store ? store.getItem(NARRATIVE_META_KEY) : null;
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      const rawHints = (parsed && parsed.hintsSeen && typeof parsed.hintsSeen === 'object') ? parsed.hintsSeen : {};
      const rawCheerState = (parsed && parsed.cheerState && typeof parsed.cheerState === 'object') ? parsed.cheerState : {};
      return {
        onboardingSeen: Boolean(parsed.onboardingSeen),
        prologueSeen: Boolean(parsed.prologueSeen),
        epilogueSeen: Boolean(parsed.epilogueSeen),
        hintsSeen: {
          deck: Boolean(rawHints.deck),
          crown: Boolean(rawHints.crown),
          screenOn: Boolean(rawHints.screenOn)
        },
        myCheer: typeof parsed.myCheer === 'string' ? parsed.myCheer.slice(0, 60) : '',
        lastWelcomeAt: Number(parsed.lastWelcomeAt) || 0,
        cheerState: {
          lastShownDateKey: String(rawCheerState.lastShownDateKey || ''),
          lastShownId: String(rawCheerState.lastShownId || ''),
          seenIds: Array.isArray(rawCheerState.seenIds) ? rawCheerState.seenIds.map(String) : []
        }
      };
    } catch (e) {
      return def;
    }
  }

  function saveNarrativeMeta(meta) {
    try {
      const store = getStore();
      if (store) store.setItem(NARRATIVE_META_KEY, JSON.stringify(meta));
    } catch (e) {}
  }

  /**
   * Determines whether the current visitor is a brand-new user who should see onboarding:
   * - onboardingSeen flag is false
   * - no saved logs
   * - lifetimeMinutes is 0 (read-only check without mutating LIFETIME_KEY)
   * - no saved atelier state key (ATELIER_KEY)
   */
  function isNewUser() {
    const narrative = loadNarrativeMeta();
    if (narrative.onboardingSeen) return false;
    try {
      const store = getStore();
      if (!store) return false;
      const rawAtelier = store.getItem(ATELIER_KEY);
      if (rawAtelier !== null && rawAtelier !== undefined && rawAtelier !== '') {
        return false;
      }
      const logs = loadLogs();
      if (logs.length > 0) return false;
      const rawLifetime = store.getItem(LIFETIME_KEY);
      if (rawLifetime !== null && rawLifetime !== undefined && rawLifetime !== '') {
        const parsed = JSON.parse(rawLifetime);
        const mins = typeof parsed === 'number'
          ? parsed
          : (parsed && typeof parsed.minutes === 'number' ? parsed.minutes : 0);
        if (mins > 0) return false;
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Dev-mode-only complete progress reset (the sole exception allowed to zero lifetimeMinutes).
   * Strictly refuses to run unless isDevMode === true.
   */
  function devResetAllProgress(isDevMode) {
    if (isDevMode !== true) return false;
    try {
      const store = getStore();
      if (!store) return false;
      store.setItem(LOGS_KEY, JSON.stringify([]));
      store.setItem(LIFETIME_KEY, JSON.stringify({ minutes: 0, updatedAt: Date.now(), devReset: true }));
      store.setItem(LIFETIME_SECONDS_KEY, JSON.stringify({ seconds: 0, updatedAt: Date.now(), devReset: true }));
      store.removeItem(POCKET_KEY);
      store.removeItem(DISCARD_KEY);
      store.removeItem(ACTIVE_SESSION_KEY);
      store.removeItem(RESUME_VAULT_KEY);

      const curAtelier = loadAtelier();
      const emptyParts = {};
      const order = (global.CasperAtelier && Array.isArray(global.CasperAtelier.BUILD_ORDER))
        ? global.CasperAtelier.BUILD_ORDER
        : ['cal-b', 'cal-d', 'cal-c', 'cal-e', 'cal-f', 'cal-g', 'cal-h', 'cal-i', 'cal-j', 'cal-a'];
      order.forEach(function (cid) { emptyParts[cid] = []; });
      saveAtelier(Object.assign({}, curAtelier, {
        activeWatch: 'cal-b',
        devMode: true,
        assembledParts: emptyParts
      }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function mergeAssembledPartsNonDecreasing(currentAtelier, importedAtelier) {
    const cleanCur = (global.CasperAtelier && typeof global.CasperAtelier.sanitizeAtelierState === 'function')
      ? global.CasperAtelier.sanitizeAtelierState(currentAtelier)
      : (currentAtelier || {});
    const cleanImp = (global.CasperAtelier && typeof global.CasperAtelier.sanitizeAtelierState === 'function')
      ? global.CasperAtelier.sanitizeAtelierState(importedAtelier)
      : (importedAtelier || {});
    const cur = (cleanCur && cleanCur.assembledParts) || {};
    const imp = (cleanImp && cleanImp.assembledParts) || {};
    const order = (global.CasperAtelier && Array.isArray(global.CasperAtelier.BUILD_ORDER))
      ? global.CasperAtelier.BUILD_ORDER
      : ['cal-b', 'cal-d', 'cal-c', 'cal-e', 'cal-f', 'cal-g', 'cal-h', 'cal-i', 'cal-j', 'cal-a'];
    const merged = {};
    order.forEach(function (cid) {
      const a = Array.isArray(cur[cid]) ? cur[cid] : [];
      const b = Array.isArray(imp[cid]) ? imp[cid] : [];
      merged[cid] = b.length > a.length ? b.slice() : a.slice();
    });
    return Object.assign({}, cleanCur, cleanImp, { assembledParts: merged });
  }

  function exportBackupJson() {
    const narrative = loadNarrativeMeta();
    return JSON.stringify({
      app: 'CASPER',
      schema: 3,
      exportedAt: new Date().toISOString(),
      lifetimeMinutes: getLifetimeMinutes(),
      lifetimeSeconds: getLifetimeSeconds(),
      myCheer: narrative.myCheer || '',
      prefs: loadPrefs(),
      atelier: loadAtelier(),
      logs: loadLogs()
    }, null, 2);
  }

  function importBackupJson(rawText) {
    const parsed = JSON.parse(rawText);
    if (!parsed || !Array.isArray(parsed.logs)) {
      throw new Error('올바른 CASPER 백업 파일이 아닙니다.');
    }
    const existingLifetime = getLifetimeMinutes();
    const existing = loadLogs();
    const seen = new Set(existing.map(l => l.id));
    const merged = existing.slice();
    let added = 0;
    parsed.logs.forEach(item => {
      if (item && item.id && !seen.has(item.id)) {
        seen.add(item.id);
        const cleanItem = {
          id: String(item.id),
          subject: String(item.subject || '전공').slice(0, 24),
          mode: String(item.mode || 'pomodoro'),
          seconds: getItemSeconds(item),
          minutes: Number((getItemSeconds(item) / 60).toFixed(4)),
          memo: String(item.memo || '').slice(0, 140),
          endedAt: Number(item.endedAt) || Date.now(),
          dateKey: String(item.dateKey || getLocalDateKey(item.endedAt))
        };
        if (cleanItem.seconds <= 0) return;
        if (item.isSummary) {
          cleanItem.isSummary = true;
          cleanItem.sessionCount = Math.max(1, Math.round(Number(item.sessionCount) || 1));
        }
        merged.push(cleanItem);
        added++;
      }
    });
    merged.sort((a, b) => (b.endedAt || 0) - (a.endedAt || 0));
    saveLogs(merged);

    const importedLifetime = typeof parsed.lifetimeMinutes === 'number' && Number.isFinite(parsed.lifetimeMinutes)
      ? Math.max(0, Math.round(parsed.lifetimeMinutes))
      : 0;
    const mergedLogTotal = sumLogMinutes(merged);
    const nextLifetime = setLifetimeMinutesMonotonic(Math.max(existingLifetime, importedLifetime, mergedLogTotal));
    // keep the seconds counter in step (never lower than the minute counter or the merged logs)
    try {
      const store = getStore();
      if (store) {
        const importedSec = typeof parsed.lifetimeSeconds === 'number' && Number.isFinite(parsed.lifetimeSeconds)
          ? Math.max(0, Math.round(parsed.lifetimeSeconds)) : 0;
        let mergedSec = 0;
        merged.forEach(function (l) { mergedSec += getItemSeconds(l); });
        const nextSec = Math.max(getLifetimeSeconds(), importedSec, mergedSec, nextLifetime * 60);
        store.setItem(LIFETIME_SECONDS_KEY, JSON.stringify({ seconds: nextSec, updatedAt: Date.now() }));
      }
    } catch (e) {}

    if (parsed.atelier && typeof parsed.atelier === 'object') {
      const curAtelier = loadAtelier();
      saveAtelier(mergeAssembledPartsNonDecreasing(curAtelier, parsed.atelier));
    }
    if (typeof parsed.myCheer === 'string' && parsed.myCheer.trim()) {
      const narrative = loadNarrativeMeta();
      if (!narrative.myCheer) {
        narrative.myCheer = parsed.myCheer.trim().slice(0, 60);
        saveNarrativeMeta(narrative);
      }
    }
    return { total: merged.length, added, lifetimeMinutes: nextLifetime };
  }

  global.ChronoStorage = {
    loadPrefs,
    savePrefs,
    loadAtelier,
    saveAtelier,
    loadLogs,
    saveLogs,
    addLog,
    deleteLog,
    captureArchiveState,
    restoreArchiveState,
    updateLogMemo,
    clearAllLogs,
    getPocketSeconds,
    getPocketInfo,
    flushStalePocket,
    loadDiscarded,
    addDiscarded,
    restoreDiscarded,
    getLifetimeSeconds,
    getLifetimeMinutes,
    incrementLifetimeMinutes,
    setLifetimeMinutesMonotonic,
    compactLogsIfNeeded,
    saveActiveSession,
    loadActiveSession,
    clearActiveSession,
    saveResumeVault,
    loadResumeVault,
    clearResumeVault,
    loadSafetyMeta,
    saveSafetyMeta,
    loadNarrativeMeta,
    saveNarrativeMeta,
    isNewUser,
    devResetAllProgress,
    getStatsSummary,
    exportBackupJson,
    importBackupJson
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.ChronoStorage;
  }
})(typeof window !== 'undefined' ? window : globalThis);
