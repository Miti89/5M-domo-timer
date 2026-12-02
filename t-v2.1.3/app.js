/**
 * NO.1 PRO — Application Controller (app.js)
 * Wires TimerCore, SatelliteEngine, ChronoAudio, and ChronoStorage.
 * Zero-Build, file:// safe, 0 inline handlers, XSS-safe rendering.
 */
(function () {
  'use strict';

  // 2.1.2: 시계 엔진들은 매 프레임 바늘·톱니 속성을 다시 씀. 크롬은 '같은 값'을 다시 써도
  // 스타일·배치·그리기를 새로 하므로(특히 clipPath에 쓰이는 path d는 시계 전체 재배치),
  // SVG 요소는 값이 정말 바뀔 때만 쓰게 한다. 결과 화면은 같고, 멈춰 있는 시계는 다시 그리지 않음.
  // 2.1.2: 버튼 '두둑' 원인 하나. 폰은 손가락으로 누르면 :hover가 켜진 채 남는다(끈적한 hover).
  // 그래서 누르는 순간 hover 확대·아이콘 튀기기 애니메이션과 :active 눌림이 서로 끊고 다시 시작하며
  // 덜컥거림. 마우스가 없는 기기(hover: none)에서는 :hover 규칙만 스타일시트에서 걷어 낸다.
  (function stripStickyHoverOnTouch() {
    if (!window.matchMedia || !window.matchMedia('(hover: none)').matches) return;
    const splitSel = function (text) {
      const out = []; let depth = 0, cur = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === '(' || ch === '[') depth++;
        else if (ch === ')' || ch === ']') depth--;
        if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
      }
      out.push(cur);
      return out.map(function (x) { return x.trim(); }).filter(Boolean);
    };
    const walk = function (owner, rules) {
      for (let i = rules.length - 1; i >= 0; i--) {
        const r = rules[i];
        if (typeof r.selectorText === 'string') {
          if (r.selectorText.indexOf(':hover') === -1) continue;
          const keep = splitSel(r.selectorText).filter(function (x) { return x.indexOf(':hover') === -1; });
          try {
            if (keep.length) r.selectorText = keep.join(', ');
            else owner.deleteRule(i);
          } catch (e) { /* 건너뜀 */ }
        } else if (r.cssRules && typeof r.deleteRule === 'function') {
          walk(r, r.cssRules);
        }
      }
    };
    Array.prototype.forEach.call(document.styleSheets, function (sheet) {
      try { walk(sheet, sheet.cssRules); } catch (e) { /* 다른 출처 시트는 건너뜀 */ }
    });
  })();

  (function guardSvgSameValueWrites() {
    if (typeof SVGElement === 'undefined' || !SVGElement.prototype || SVGElement.prototype.__casperSameValueGuard) return;
    const baseSet = Element.prototype.setAttribute;
    SVGElement.prototype.setAttribute = function (name, value) {
      const v = String(value);
      if (this.getAttribute(name) === v) return;
      baseSet.call(this, name, v);
    };
    SVGElement.prototype.__casperSameValueGuard = true;
  })();

  const escapeHtml = window.TimerCore.escapeHtml;

  const MODE_ORDER = ['pomodoro', 'countdown', 'stopwatch'];

  const MODE_LABELS = {
    pomodoro: '포모도로',
    countdown: '타이머',
    stopwatch: '스톱워치',
    clock: '데스크 시계',
    partial: '금고 보관',
    pocket: '자투리 모음',
    summary: '일일 요약'
  };

  // Check brand-new user BEFORE loadAtelier() touches any storage flags
  const isBrandNewUserOnBoot = Boolean(
    window.ChronoStorage && typeof window.ChronoStorage.isNewUser === 'function' && window.ChronoStorage.isNewUser()
  );

  // Load persisted user preferences & watchmaker atelier state
  const prefs = window.ChronoStorage.loadPrefs();
  prefs.theme = 'steel';
  let atelierState = window.ChronoStorage.loadAtelier();
  let narrativeMeta = (window.ChronoStorage && typeof window.ChronoStorage.loadNarrativeMeta === 'function')
    ? window.ChronoStorage.loadNarrativeMeta()
    : { onboardingSeen: false, prologueSeen: false, epilogueSeen: false, hintsSeen: { deck: false, crown: false } };
  let mountedCaliberId = null;
  const timer = window.TimerCore.createTimer({
    mode: 'pomodoro',
    focusMinutes: prefs.focusMinutes,
    breakMinutes: prefs.breakMinutes,
    countdownMinutes: prefs.countdownMinutes
  });

  // Runtime state
  let demoActive = false;
  let demoEpochMs = Date.now();
  let lastPerfMs = performance.now();
  let wakeLockSentinel = null;
  let lastChimedHourKey = '';
  let activeReflectionLogId = null;
  let activeReflectionCanStartBreak = false;
  let toastTimerId = null;
  let resetConfirmArmed = false;
  let resetConfirmTimerId = null;
  let completionTimeoutId = null;
  let notificationPermissionAsked = false;
  let savedAmbience = null; // For M-key quick mute/restore
  let activeMusic = null;   // { id, title, src } — CASPER 자체 음원
  let musicPlaying = false;
  let musicMuted = false;
  let musicDetailOpen = false;
  let drumCurrentMode = 'pomodoro';
  let lastNonClockMode = 'pomodoro';
  let drumAnimTimerId = null;
  let lastDrumWheelMs = 0;
  let lastLockedCrownToastMs = 0;
  let deckFlipped = false;
  let deckFlipTimer = 0;
  const casebackArtEl = document.getElementById('casebackArt');
  let casebackBalT = 0;
  let casebackLastPerf = 0;
  let casebackLastKey = '';
  let casebackParts = null;
  let atelierTapCount = 0;
  let lastAtelierTapMs = 0;
  let lastTitleText = '';
  let lastDigitalText = '';
  let lastPhaseKey = '';
  let expandedCodexCaliberId = null;
  let activeHintKey = null;
  let swRegistration = null;
  let waitingServiceWorker = null;
  let swUpdateRequested = false;
  let swRefreshing = false;
  let lastSwUpdateCheckMs = 0;
  let cheersMessages = [];

  const FEATURE_HINTS = {
    deck: '톱니를 누르면 시계 뒷면 설정으로 가요',
    crown: '숫자를 누르거나 용두를 돌려 시간을 맞춰요',
    screenOn: '화면을 켜 두면 끝날 때 알려 드려요'
  };

  // DOM references
  const dom = {
    metaThemeColor: document.getElementById('metaThemeColor'),
    brandTitle: document.getElementById('brandTitle'),
    brandHomage: document.getElementById('brandHomage'),
    monolithFlipper: document.getElementById('monolithFlipper'),
    backControlDeck: document.getElementById('backControlDeck'),
    devModeBadge: document.getElementById('devModeBadge'),
    atelierDevStrip: document.getElementById('atelierDevStrip'),
    frontAtelierDot: document.getElementById('frontAtelierDot'),
    tabAtelierDot: document.getElementById('tabAtelierDot'),
    atelierProjectTitle: document.getElementById('atelierProjectTitle'),
    atelierProgressMeta: document.getElementById('atelierProgressMeta'),
    atelierBlueprintMount: document.getElementById('atelierBlueprintMount'),
    atelierNextPartLabel: document.getElementById('atelierNextPartLabel'),
    atelierNextPartPct: document.getElementById('atelierNextPartPct'),
    atelierBarFill: document.getElementById('atelierBarFill'),
    atelierPartsGrid: document.getElementById('atelierPartsGrid'),
    atelierDesignNotice: document.getElementById('atelierDesignNotice'),
    btnAssemblePart: document.getElementById('btnAssemblePart'),
    atelierStoryFeedback: document.getElementById('atelierStoryFeedback'),
    atelierCaliberList: document.getElementById('atelierCaliberList'),
    workbenchMeta: document.getElementById('workbenchMeta'),
    workbenchSheet: document.getElementById('workbenchSheet'),
    workbenchSheetBody: document.getElementById('workbenchSheetBody'),
    reflectionAtelierReward: document.getElementById('reflectionAtelierReward'),
    stageStatusStrip: document.getElementById('stageStatusStrip'),
    activeStateLabel: document.getElementById('activeStateLabel'),
    frontSubjectTag: document.getElementById('frontSubjectTag'),
    activeSubjectBadge: document.getElementById('activeSubjectBadge'),
    activeModeBadge: document.getElementById('activeModeBadge'),
    crownModeBadge: document.getElementById('crownModeBadge'),
    wakeLockBadge: document.getElementById('wakeLockBadge'),
    mannerBadge: document.getElementById('mannerBadge'),
    topbarMannerSwitch: document.getElementById('topbarMannerSwitch'),
    topbarStandbySwitch: document.getElementById('topbarStandbySwitch'),
    chkStandbyMode: document.getElementById('chkStandbyMode'),
    topbarDeskClockSwitch: document.getElementById('topbarDeskClockSwitch'),
    chkDeskClockMode: document.getElementById('chkDeskClockMode'),
    standbyHud: document.getElementById('standbyHud'),
    btnStandbyToggle: document.getElementById('btnStandbyToggle'),
    btnStandbyMusic: document.getElementById('btnStandbyMusic'),
    standbyMusicPill: document.getElementById('standbyMusicPill'),
    satelliteMount: document.getElementById('satelliteMount'),
    watchDesignBadge: document.getElementById('watchDesignBadge'),
    modeDrumChassis: document.getElementById('modeDrumChassis'),
    modeDrumViewport: document.getElementById('modeDrumViewport'),
    modeDrumStage: document.getElementById('modeDrumStage'),
    phaseBadgeRow: document.getElementById('phaseBadgeRow'),
    phaseBadge: document.getElementById('phaseBadge'),
    digitalReadout: document.getElementById('digitalReadout'),
    pomoCycleMeta: document.getElementById('pomoCycleMeta'),
    pomoMetaFocus: document.getElementById('pomoMetaFocus'),
    pomoMetaBreak: document.getElementById('pomoMetaBreak'),
    btnQuickTime: document.getElementById('btnQuickTime'),
    quickTimeLabel: document.getElementById('quickTimeLabel'),
    remainingGauge: document.getElementById('remainingGauge'),
    remainingGaugeFill: document.getElementById('remainingGaugeFill'),
    statusLine: document.getElementById('statusLine'),
    deskTodayMinutes: document.getElementById('deskTodayMinutes'),
    deskTodaySessions: document.getElementById('deskTodaySessions'),
    deskAtelierLabel: document.getElementById('deskAtelierLabel'),
    deskAtelierBarFill: document.getElementById('deskAtelierBarFill'),
    quickTimeSheet: document.getElementById('quickTimeSheet'),
    quickTimeTitle: document.getElementById('quickTimeTitle'),
    qtPickerStage: document.getElementById('qtPickerStage'),
    qtLabelLeft: document.getElementById('qtLabelLeft'),
    qtLabelRight: document.getElementById('qtLabelRight'),
    qtWheelLeft: document.getElementById('qtWheelLeft'),
    qtWheelRight: document.getElementById('qtWheelRight'),
    qtValLeft: document.getElementById('qtValLeft'),
    qtValRight: document.getElementById('qtValRight'),
    qtWheelSep: document.getElementById('qtWheelSep'),
    sheetPresetsPomo: document.getElementById('sheetPresetsPomo'),
    sheetPresetsTimer: document.getElementById('sheetPresetsTimer'),
    subjectSheet: document.getElementById('subjectSheet'),
    quickSubjectChips: document.getElementById('quickSubjectChips'),
    btnReflectionPrimary: document.getElementById('btnReflectionPrimary'),
    btnReflectionSaveOnly: document.getElementById('btnReflectionSaveOnly'),
    btnToggle: document.getElementById('btnToggle'),
    btnReset: document.getElementById('btnReset'),
    btnSaveStopwatch: document.getElementById('btnSaveStopwatch'),
    podClockPlate: document.getElementById('podClockPlate'),
    podDiscardRow: document.getElementById('podDiscardRow'),
    btnDiscardSession: document.getElementById('btnDiscardSession'),
    resumeVaultBanner: document.getElementById('resumeVaultBanner'),
    resumeVaultText: document.getElementById('resumeVaultText'),
    backupPromptBanner: document.getElementById('backupPromptBanner'),
    backupPromptText: document.getElementById('backupPromptText'),
    iosInstallBanner: document.getElementById('iosInstallBanner'),
    featureHintBanner: document.getElementById('featureHintBanner'),
    featureHintText: document.getElementById('featureHintText'),
    swUpdateBanner: document.getElementById('swUpdateBanner'),
    cheerNoticeBanner: document.getElementById('cheerNoticeBanner'),
    cheerNoticeTitle: document.getElementById('cheerNoticeTitle'),
    cheerNoticeText: document.getElementById('cheerNoticeText'),
    chkCheersEnabled: document.getElementById('chkCheersEnabled'),
    appVersionLabel: document.getElementById('appVersionLabel'),
    reflectionCheerBox: document.getElementById('reflectionCheerBox'),
    reflectionCheerTitle: document.getElementById('reflectionCheerTitle'),
    reflectionCheerText: document.getElementById('reflectionCheerText'),
    cheerComposeModal: document.getElementById('cheerComposeModal'),
    cheerComposeForm: document.getElementById('cheerComposeForm'),
    cheerComposeInput: document.getElementById('cheerComposeInput'),
    cheerComposeError: document.getElementById('cheerComposeError'),
    cheerComposeCount: document.getElementById('cheerComposeCount'),
    btnCheerSubmitExternal: document.getElementById('btnCheerSubmitExternal'),
    stopwatchReviewModal: document.getElementById('stopwatchReviewModal'),
    stopwatchReviewForm: document.getElementById('stopwatchReviewForm'),
    stopwatchReviewMinutes: document.getElementById('stopwatchReviewMinutes'),
    onboardingOverlay: document.getElementById('onboardingOverlay'),
    epilogueOverlay: document.getElementById('epilogueOverlay'),
    timeConfigCard: document.getElementById('timeConfigCard'),
    timeConfigTitle: document.getElementById('timeConfigTitle'),
    roundIndicator: document.getElementById('roundIndicator'),
    pomodoroPresetsRow: document.getElementById('pomodoroPresetsRow'),
    fineTuneRow: document.getElementById('fineTuneRow'),
    pomodoroOptionsRow: document.getElementById('pomodoroOptionsRow'),
    configMinutesDisplay: document.getElementById('configMinutesDisplay'),
    configBreakDisplay: document.getElementById('configBreakDisplay'),
    fineTuneRow: document.getElementById('fineTuneRow'),
    fineTuneFocusLabel: document.getElementById('fineTuneFocusLabel'),
    fineTuneBreakRow: document.getElementById('fineTuneBreakRow'),
    chkAutoBreak: document.getElementById('chkAutoBreak'),
    subjectChips: document.getElementById('subjectChips'),
    addSubjectForm: document.getElementById('addSubjectForm'),
    newSubjectInput: document.getElementById('newSubjectInput'),
    chkMannerMode: document.getElementById('chkMannerMode'),
    chkHourlyChime: document.getElementById('chkHourlyChime'),
    musicPresetChips: document.getElementById('musicPresetChips'),
    chkMusicAutoSync: document.getElementById('chkMusicAutoSync'),
    musicPlayerDock: document.getElementById('musicPlayerDock'),
    musicOverlayBackdrop: document.getElementById('musicOverlayBackdrop'),
    musicLiveDot: document.getElementById('musicLiveDot'),
    musicNowTitle: document.getElementById('musicNowTitle'),
    musicTypeBadge: document.getElementById('musicTypeBadge'),
    btnMusicPlayPause: document.getElementById('btnMusicPlayPause'),
    btnMusicToggleDetail: document.getElementById('btnMusicToggleDetail'),
    btnMusicMute: document.getElementById('btnMusicMute'),
    sliderMusicVol: document.getElementById('sliderMusicVol'),
    valMusicVol: document.getElementById('valMusicVol'),
    btnMusicToggleFrame: document.getElementById('btnMusicToggleFrame'),
    musicDetailDrawer: document.getElementById('musicDetailDrawer'),
    dockPresetChips: document.getElementById('dockPresetChips'),
    chkDockAutoSync: document.getElementById('chkDockAutoSync'),
    btnQuickTick: document.getElementById('btnQuickTick'),
    btnQuickRain: document.getElementById('btnQuickRain'),
    btnQuickCafe: document.getElementById('btnQuickCafe'),
    sliderTick: document.getElementById('sliderTick'),
    sliderRain: document.getElementById('sliderRain'),
    sliderCafe: document.getElementById('sliderCafe'),
    valTick: document.getElementById('valTick'),
    valRain: document.getElementById('valRain'),
    valCafe: document.getElementById('valCafe'),
    statTodayMinutes: document.getElementById('statTodayMinutes'),
    statTodaySessions: document.getElementById('statTodaySessions'),
    heatmapGrid: document.getElementById('heatmapGrid'),
    subjectBars: document.getElementById('subjectBars'),
    recentLogsList: document.getElementById('recentLogsList'),
    importFileInput: document.getElementById('importFileInput'),
    reflectionModal: document.getElementById('reflectionModal'),
    presetResetModal: document.getElementById('presetResetModal'),
    reflectionTitle: document.getElementById('reflectionTitle'),
    reflectionDesc: document.getElementById('reflectionDesc'),
    reflectionForm: document.getElementById('reflectionForm'),
    reflectionInput: document.getElementById('reflectionInput'),
    guideModal: document.getElementById('guideModal'),
    toastBanner: document.getElementById('toastBanner')
  };

  // v1.8: 모든 안내는 화면 위쪽 유리 알약에 한 줄로. 넘치면 글자를 조금씩 줄여 맞춤.
  function fitNoticeOneLine(el) {
    if (!el || el.hidden) return;
    const target = el.querySelector('.gentle-banner-copy, .cheer-banner-body') || el;
    target.style.fontSize = '';
    let size = parseFloat(getComputedStyle(target).fontSize) || 13;
    let guard = 0;
    while (target.scrollWidth > target.clientWidth + 0.5 && size > 10.5 && guard < 12) {
      size -= 0.5; guard += 1;
      target.style.fontSize = size + 'px';
    }
  }
  // v1.8: 종료 알림음 같은 세그먼트 버튼 — 유리 알약이 선택된 칸으로 미끄러져 이동
  function setupGlassSegments() {
    document.querySelectorAll('.segmented-row').forEach(function (row) {
      if (row.querySelector('.seg-glass-slider')) return;
      row.classList.add('is-glass-seg');
      const slider = document.createElement('span');
      slider.className = 'seg-glass-slider';
      slider.setAttribute('aria-hidden', 'true');
      row.insertBefore(slider, row.firstChild);
      const place = function (instant) {
        const act = row.querySelector('.seg-btn.is-active');
        if (!act || !act.offsetWidth) { slider.style.opacity = act ? slider.style.opacity : '0'; return; }
        if (instant) slider.classList.add('is-instant');
        slider.style.opacity = '1';
        slider.style.width = act.offsetWidth + 'px';
        slider.style.height = act.offsetHeight + 'px';
        slider.style.transform = 'translate(' + act.offsetLeft + 'px, ' + act.offsetTop + 'px)';
        if (instant) { void slider.offsetHeight; slider.classList.remove('is-instant'); }
      };
      place(true);
      if (window.MutationObserver) {
        new MutationObserver(function () { place(false); })
          .observe(row, { attributes: true, attributeFilter: ['class'], subtree: true });
      }
      if (window.ResizeObserver) new ResizeObserver(function () { place(true); }).observe(row);
    });
  }

  function setupNoticeStack() {
    if (document.getElementById('noticeStack')) return;
    const stack = document.createElement('div');
    stack.id = 'noticeStack';
    stack.className = 'notice-stack';
    document.body.appendChild(stack);
    const items = [];
    if (dom.toastBanner) items.push(dom.toastBanner);
    document.querySelectorAll('.gentle-banner').forEach(function (el) { items.push(el); });
    items.forEach(function (el) { stack.appendChild(el); });
    if (window.MutationObserver) {
      const mo = new MutationObserver(function (muts) {
        muts.forEach(function (m) {
          const el = m.target.closest ? m.target.closest('.gentle-banner, .toast-banner') : null;
          if (el) requestAnimationFrame(function () { fitNoticeOneLine(el); });
          // 안내 카드가 닫히면 복제본을 남겨 위로 스르륵 사라지게
          if (m.type === 'attributes' && m.attributeName === 'hidden' && m.target === el &&
              el.classList.contains('gentle-banner') && el.hidden && m.oldValue === null) {
            const ghost = el.cloneNode(true);
            ghost.removeAttribute('id');
            ghost.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
            ghost.hidden = false;
            ghost.setAttribute('aria-hidden', 'true');
            ghost.classList.add('is-ghost', 'is-leaving');
            el.parentNode.insertBefore(ghost, el);
            setTimeout(function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 560);
          }
        });
      });
      items.forEach(function (el) { mo.observe(el, { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true, childList: true, subtree: true, characterData: true }); });
    }
    window.addEventListener('resize', function () { items.forEach(fitNoticeOneLine); });
  }

  let toastLeaveId = null;
  const TOAST_CHECK_SVG = '<svg class="toast-ico" viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.6" stroke="currentColor" stroke-width="1.3"/><path d="M5.2 8.2l1.9 1.9 3.8-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function setToastContent(el, message, opts) {
    const o = opts || {};
    el.classList.toggle('is-archived', Boolean(o.check));
    el.classList.toggle('has-undo', Boolean(o.undo));
    if (o.check) {
      el.innerHTML = TOAST_CHECK_SVG + '<span class="toast-text">' + escapeHtml(message) + '</span>' +
        (o.undo ? '<button type="button" class="toast-undo" data-action="undo-archive">이어 하기</button>' : '');
    } else {
      el.textContent = message;
    }
  }
  // 1.10.4: 자동 보관 알림 — 위쪽 유리 알약 한 줄 '25분 4초 보관되었습니다'
  // 2.0.0: 알약 오른쪽 '이어 하기' — 실수로 정지했으면 보관을 되돌리고 그 자리에서 다시 시작
  const ARCHIVE_UNDO_MS = 6000;
  let archiveUndo = null;
  function showArchivedToast(seconds, undoable) {
    showToast(`${formatSecondsKo(seconds)} 보관되었습니다`, undoable ? ARCHIVE_UNDO_MS : 2600, { check: true, undo: Boolean(undoable) });
  }
  function showToast(message, durationMs, opts) {
    const el = dom.toastBanner;
    if (!el) return;
    const wasShown = !el.hidden && !el.classList.contains('is-leaving');
    if (toastLeaveId) { clearTimeout(toastLeaveId); toastLeaveId = null; }
    el.classList.remove('is-leaving');
    if (wasShown) {
      // 이미 떠 있으면 다시 튀지 않고 글자만 부드럽게 바꿈
      el.classList.remove('is-swap'); void el.offsetWidth; el.classList.add('is-swap');
      setToastContent(el, message, opts);
    } else {
      setToastContent(el, message, opts);
      el.hidden = false;
      el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop');
    }
    fitNoticeOneLine(el);
    if (toastTimerId) clearTimeout(toastTimerId);
    toastTimerId = setTimeout(function () {
      el.classList.add('is-leaving');
      toastLeaveId = setTimeout(function () {
        el.hidden = true;
        el.classList.remove('is-leaving', 'is-pop', 'is-swap');
        toastLeaveId = null;
      }, 520);
    }, durationMs || 2600);
  }

  function formatMinutesKo(totalMins) {
    const mins = Math.max(0, Math.round(totalMins));
    if (mins >= 60) {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m > 0 ? `${h}시간 ${m}분` : `${h}시간`;
    }
    return `${mins}분`;
  }

  function formatSecondsKo(totalSecs) {
    const secs = Math.max(0, Math.round(Number(totalSecs) || 0));
    if (secs === 0) return '0분';
    if (secs < 60) return `${secs}초`;
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    const parts = [];
    if (h > 0) parts.push(`${h}시간`);
    if (m > 0) parts.push(`${m}분`);
    if (s > 0) parts.push(`${s}초`);
    return parts.join(' ');
  }

  // 1.9.0: friendlier stop copy — seconds only while under a minute
  function formatGentleKo(totalSecs) {
    const secs = Math.max(0, Math.round(Number(totalSecs) || 0));
    if (secs < 60) return `${Math.max(1, secs)}초`;
    return formatMinutesKo(Math.floor(secs / 60));
  }

  const MICROCOPY = {
    pocket: '시동을 거는 중이었네요. 이 조각은 오늘 주머니에 넣어 둘게요.',
    pocketFull: function (t) { return `오늘 주머니가 ${t}이 되어 보관함에 옮겨 두었어요.`; },
    partial: function (t) { return `괜찮습니다. 방금까지 모은 ${t}의 조각도 이미 CASPER의 보관함에 안전하게 들어갔어요. 숨을 고르고 언제든 다시 오세요.`; },
    shortDone: '작은 루비 주얼 1개를 주웠습니다. 보잘것없어 보이는 5분이 오늘의 톱니바퀴를 움직였습니다.',
    welcomeBack: '오랜만이에요. 당신이 자리를 비운 동안에도 모아두신 보물 조각들은 먼지 하나 없이 그대로 지켜두었습니다.',
    discarded: '보관하지 않았어요. 24시간 안에는 금고 탭에서 되살릴 수 있어요.'
  };

  function formatLogDurationKo(item) {
    if (!item) return '0분';
    const secs = (item.seconds !== undefined && item.seconds !== null && Number.isFinite(Number(item.seconds)))
      ? Math.max(0, Math.round(Number(item.seconds)))
      : Math.max(0, Math.round((Number(item.minutes) || 0) * 60));
    return formatSecondsKo(secs);
  }

  // A-4: Background Notification & Exact Completion Timeout
  function requestNotificationPermissionOnce() {
    if (notificationPermissionAsked) return;
    notificationPermissionAsked = true;
    if (typeof Notification !== 'undefined' && Notification.permission === 'default' && typeof Notification.requestPermission === 'function') {
      try {
        const res = Notification.requestPermission();
        if (res && typeof res.catch === 'function') res.catch(function () {});
      } catch (e) {}
    }
  }

  function clearCompletionTimer() {
    if (completionTimeoutId) {
      clearTimeout(completionTimeoutId);
      completionTimeoutId = null;
    }
  }

  function scheduleCompletionTimer() {
    clearCompletionTimer();
    const st = timer.state;
    if (!st.running || (st.mode !== 'pomodoro' && st.mode !== 'countdown')) return;
    const nowMs = Date.now();
    const targetMs = timer.getTargetMs();
    const elapsedMs = timer.getElapsedMs(nowMs);
    const remainingMs = Math.max(0, targetMs - elapsedMs);
    if (targetMs <= 0) return;
    completionTimeoutId = setTimeout(function () {
      completionTimeoutId = null;
      const evt = timer.tick(Date.now());
      if (evt) handleCompletionEvent(evt);
    }, remainingMs + 40);
  }

  function sendBackgroundNotification(title, body) {
    if (!document.hidden) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const notifOpts = {
      body: body,
      tag: 'casper-timer-complete',
      icon: './icon-192.png',
      silent: Boolean(prefs.mannerMode)
    };
    const fallbackNotify = function () {
      try {
        const notif = new Notification(title, notifOpts);
        notif.onclick = function () {
          try { window.focus(); } catch (e) {}
          notif.close();
        };
      } catch (e) {}
    };
    if (swRegistration && typeof swRegistration.showNotification === 'function') {
      try {
        const p = swRegistration.showNotification(title, notifOpts);
        if (p && typeof p.catch === 'function') p.catch(fallbackNotify);
        return;
      } catch (e) {}
    }
    if ('serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistration === 'function') {
      try {
        navigator.serviceWorker.getRegistration().then(function (reg) {
          if (reg && typeof reg.showNotification === 'function') {
            swRegistration = reg;
            return reg.showNotification(title, notifOpts);
          }
          fallbackNotify();
        }).catch(fallbackNotify);
        return;
      } catch (e) {}
    }
    fallbackNotify();
  }

  // Phase 1-3: Active session persistence
  // 1.10.3 — 안드로이드 앱: 백그라운드에 있을 때 알림창에 남은 시간을 띄우도록 타이머 상태를 알려 준다.
  // 같은 내용이면 다시 보내지 않는다. (웹·PWA에서는 CasperAndroid가 없어 아무 일도 하지 않음)
  let lastAndroidNotice = '';
  function syncAndroidTimerNotice() {
    const B = window.CasperAndroid;
    if (!B || typeof B.timerState !== 'function') return;
    const st = timer.state;
    const nowMs = Date.now();
    const running = Boolean(st.running) && st.mode !== 'clock';
    const isBreak = st.mode === 'pomodoro' && st.phase === 'break';
    const subject = String(prefs.selectedSubject || '').trim();
    let endAt = 0;
    let startAt = 0;
    if (running && (st.mode === 'pomodoro' || st.mode === 'countdown')) {
      const targetMs = timer.getTargetMs();
      if (targetMs > 0) endAt = Math.round((nowMs + Math.max(0, targetMs - timer.getElapsedMs(nowMs))) / 1000) * 1000;
    } else if (running) {
      startAt = Math.round((nowMs - timer.getElapsedMs(nowMs)) / 1000) * 1000;
    }
    let text = '';
    if (endAt) {
      const d = new Date(endAt);
      const h = d.getHours();
      text = `${h < 12 ? '오전' : '오후'} ${(h % 12) || 12}:${String(d.getMinutes()).padStart(2, '0')}에 끝나요`;
    } else if (running) {
      text = '시간을 모으는 중이에요';
    }
    const payload = {
      running: running,
      endAt: endAt,
      startAt: startAt,
      title: isBreak ? '휴식 중' : (subject ? `집중 중 · ${subject}` : '집중 중'),
      text: text,
      doneTitle: isBreak ? '휴식이 끝났어요' : '집중을 마쳤어요',
      doneBody: isBreak ? '다음 집중을 시작할 시간이에요' : '앱을 열어 오늘의 조각을 확인해요',
      silent: Boolean(prefs.mannerMode) || prefs.alarmType === 'silent'
    };
    const key = JSON.stringify(payload);
    if (key === lastAndroidNotice) return;
    lastAndroidNotice = key;
    try { B.timerState(key); } catch (e) { /* 이전 버전 앱 */ }
  }

  function persistActiveSession() {
    syncAndroidTimerNotice();
    if (!window.ChronoStorage || typeof window.ChronoStorage.saveActiveSession !== 'function') return;
    const st = timer.state;
    if (st.mode === 'clock') {
      window.ChronoStorage.clearActiveSession();
      return;
    }
    window.ChronoStorage.saveActiveSession(timer.serialize(Date.now()));
  }

  // Phase 1-4: Reusable backup export & storage safety prompts
  function downloadBackupFile() {
    const blob = new Blob([window.ChronoStorage.exportBackupJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `casper-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('백업 파일을 저장했어요');
  }

  function afterSessionRecorded() {
    if (!window.ChronoStorage || typeof window.ChronoStorage.loadSafetyMeta !== 'function') return;
    const safety = window.ChronoStorage.loadSafetyMeta();
    let changed = false;

    // 1-4a: Request persistent storage once after first session
    if (!safety.storagePersistRequested) {
      safety.storagePersistRequested = true;
      changed = true;
      if (navigator.storage && typeof navigator.storage.persist === 'function') {
        try {
          const p = navigator.storage.persist();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (e) {}
      }
    }

    // 1-4b: Gentle one-time backup suggestion at 5h (300m), 20h (1200m), 50h (3000m)
    const lifetimeMins = window.ChronoStorage.getLifetimeMinutes();
    const milestones = [5, 20, 50];
    let hitHour = null;
    for (let i = 0; i < milestones.length; i++) {
      const hrs = milestones[i];
      if (lifetimeMins >= hrs * 60 && !safety.backupPromptedHours.includes(hrs)) {
        hitHour = hrs;
      }
    }
    if (hitHour !== null) {
      for (let i = 0; i < milestones.length; i++) {
        if (milestones[i] <= hitHour && !safety.backupPromptedHours.includes(milestones[i])) {
          safety.backupPromptedHours.push(milestones[i]);
        }
      }
      changed = true;
      if (dom.backupPromptText) {
        dom.backupPromptText.textContent = `누적 ${hitHour}시간이 쌓였습니다. 기기 정리에 대비해 백업 파일을 한 번 저장해 두시겠어요?`;
      }
      if (dom.backupPromptBanner) {
        dom.backupPromptBanner.hidden = false;
      }
    }

    if (changed) {
      window.ChronoStorage.saveSafetyMeta(safety);
    }
  }

  // Phase 3: Narrative, Onboarding, Prologue, Epilogue & One-Time Hints
  function saveNarrativeState() {
    if (window.ChronoStorage && typeof window.ChronoStorage.saveNarrativeMeta === 'function') {
      window.ChronoStorage.saveNarrativeMeta(narrativeMeta);
    }
  }

  function markFeatureHintSeen(hintKey) {
    if (!hintKey || !narrativeMeta.hintsSeen) return;
    if (!narrativeMeta.hintsSeen[hintKey]) {
      narrativeMeta.hintsSeen[hintKey] = true;
      saveNarrativeState();
    }
    if (activeHintKey === hintKey && dom.featureHintBanner) {
      dom.featureHintBanner.hidden = true;
      activeHintKey = null;
    }
  }

  function maybeShowFeatureHint(hintKey) {
    if (!hintKey || !FEATURE_HINTS[hintKey] || !dom.featureHintBanner || !dom.featureHintText) return;
    if (narrativeMeta.hintsSeen && narrativeMeta.hintsSeen[hintKey]) return;
    if (deckFlipped && hintKey === 'deck') {
      markFeatureHintSeen('deck');
      return;
    }
    activeHintKey = hintKey;
    narrativeMeta.hintsSeen[hintKey] = true;
    saveNarrativeState();
    dom.featureHintText.textContent = FEATURE_HINTS[hintKey];
    dom.featureHintBanner.hidden = false;
  }

  function dismissFeatureHint() {
    activeHintKey = null;
    if (dom.featureHintBanner) dom.featureHintBanner.hidden = true;
  }

  // ======================================================================
  // 1.9.4: 인트로 — 사진 · 좌상단 Intro · 상단 중앙 메시지. 처음엔 서사 세 줄, 이후엔 짧은 두 줄.
  // ======================================================================
  const INTRO_SEEN_KEY = 'no1_pro_intro_v1';
  // '|'는 문장을 나눌 자리. 한 줄에 여유 있게 들어가면 한 줄로, 좌우가 빡빡하면 여기서 나눠 여러 줄로 보인다.
  const INTRO_STORY = [
    '오늘도 하루가 손가락 사이로|모래처럼 빠져나갔습니다.',
    '당신은 또 한 번 스스로를|고장 난 톱니바퀴라고 부릅니다.',
    '그때, 어둠 속에서 아주 작은|태엽 감기는 소리가 들립니다.'
  ];
  const INTRO_RETURN = [
    ['오늘 가져온 5분도|여기서는 보물이에요.'],
    ['반듯하게 굴러가지 않아도 괜찮아요.', '공방의 불을 켤게요.'],
    ['주머니 속에 구겨 넣은 조각들,|이리 내어 주시겠어요?'],
    ['세상의 박자는 잠시 내려놓고|당신의 박자로 시작해요.']
  ];
  let introState = null;

  function pickIntroLines(firstTime) {
    if (firstTime) return INTRO_STORY.slice();
    const d = new Date();
    const dayIndex = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
    return INTRO_RETURN[((dayIndex % INTRO_RETURN.length) + INTRO_RETURN.length) % INTRO_RETURN.length].slice();
  }

  function finishIntro(immediate) {
    const el = document.getElementById('introScreen');
    if (!el || !introState || introState.done) { if (el && immediate) el.hidden = true; return; }
    introState.done = true;
    introState.timers.forEach(clearTimeout);
    introState.timers = [];
    try { window.localStorage.setItem(INTRO_SEEN_KEY, '1'); } catch (e) { /* ignore */ }
    if (immediate) {
      el.hidden = true;
      return;
    }
    el.classList.add('is-leaving');
    const leaving = introState;
    setTimeout(function () { if (introState !== leaving) return; el.hidden = true; el.classList.remove('is-leaving'); }, 720);
  }

  // 문장 하나가 메시지 폭의 이만큼을 넘으면 '빡빡하다'고 보고 나눈다
  const INTRO_TIGHT = 0.84;
  function introLineWidth(box, text) {
    const probe = document.createElement('p');
    probe.className = 'intro-line';
    probe.style.cssText = 'position:absolute;visibility:hidden;animation:none;';
    probe.textContent = text;
    box.appendChild(probe);
    const w = probe.scrollWidth;
    box.removeChild(probe);
    return w;
  }
  function splitIntroSentence(box, sentence) {
    const pieces = String(sentence).split('|');
    const whole = pieces.join(' ');
    if (pieces.length < 2 || !box || !box.clientWidth) return [whole];
    return introLineWidth(box, whole) > box.clientWidth * INTRO_TIGHT ? pieces : [whole];
  }

  function showIntroLine(i) {
    const box = document.getElementById('introMsg');
    if (!box || !introState) return;
    // 단락은 한 번에 하나씩: 앞 단락이 흐려지며 빠지고 같은 자리에 다음 단락이 들어온다
    Array.prototype.forEach.call(box.querySelectorAll('.intro-sent:not(.is-out)'), function (prev) {
      prev.classList.add('is-out');
      setTimeout(function () { if (prev.parentNode) prev.parentNode.removeChild(prev); }, 650);
    });
    const sent = document.createElement('div');
    sent.className = 'intro-sent';
    splitIntroSentence(box, introState.lines[i]).forEach(function (piece) {
      const line = document.createElement('p');
      line.className = 'intro-line';
      line.textContent = piece;
      sent.appendChild(line);
    });
    box.appendChild(sent);
    introState.shown = i + 1;
  }

  function scheduleIntro() {
    const st = introState;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gap = st.first ? (reduce ? 2200 : 3000) : (reduce ? 1800 : 2400);
    const startAt = reduce ? 200 : 900;
    for (let i = st.shown; i < st.lines.length; i++) {
      st.timers.push(setTimeout(function () { showIntroLine(i); }, startAt + (i - st.shown) * gap));
    }
    // 2.0.1: 마지막 단락을 읽을 시간을 준 뒤 저절로 메인 화면으로 넘어간다
    const lastAt = st.shown >= st.lines.length ? 0 : startAt + (st.lines.length - 1 - st.shown) * gap;
    st.timers.push(setTimeout(function () { finishIntro(false); }, lastAt + introLastHold(st)));
  }

  function introLastHold(st) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return st.first ? (reduce ? 2600 : 3400) : (reduce ? 2200 : 2800);
  }

  // replay: '프롤로그 다시 읽기' — 처음 켰을 때의 이야기 세 단락을 그림과 함께 다시 보여 준다
  function runIntro(replay) {
    const el = document.getElementById('introScreen');
    if (!el) return;
    // 실행 중인 세션을 되살렸거나 스탠바이로 바로 들어갔으면 인트로로 가리지 않는다
    if (!replay && ((timer && timer.state && timer.state.running) || document.body.classList.contains('is-standby'))) {
      el.hidden = true;
      return;
    }
    if (introState && !introState.done) {
      introState.timers.forEach(clearTimeout);
      introState.done = true;
    }
    let seen = false;
    try { seen = window.localStorage.getItem(INTRO_SEEN_KEY) === '1'; } catch (e) { seen = true; }
    const story = Boolean(replay) || !seen;
    introState = { first: story, replay: Boolean(replay), lines: pickIntroLines(story), shown: 0, timers: [], done: false };
    if (replay) {
      el.classList.remove('is-leaving', 'is-running', 'is-story');
      const box = document.getElementById('introMsg');
      if (box) box.innerHTML = '';
      el.hidden = false;
      void el.offsetWidth; // 애니메이션을 처음부터 다시
    }
    el.classList.add('is-running');
    if (introState.first) el.classList.add('is-story');
    try { el.focus({ preventScroll: true }); } catch (e) { /* ignore */ }

    // 화면을 누르면 다음 단락으로, 마지막 단락에서 누르면 바로 메인 화면으로.
    function advance(e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      if (!introState || introState.done) return;
      introState.timers.forEach(clearTimeout);
      introState.timers = [];
      if (introState.shown < introState.lines.length) {
        showIntroLine(introState.shown);
        scheduleIntro();
      } else {
        finishIntro(false);
      }
    }
    if (!el.dataset.introBound) {
      el.dataset.introBound = '1';
      el.addEventListener('click', advance);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finishIntro(false); return; }
        if (e.key === 'Enter' || e.key === ' ') advance(e);
      });
    }
    scheduleIntro();
  }

  // 2.0.1: 첫 설정 열기 버벅임 줄이기 — 프롤로그가 흐르는 동안(또는 켜진 직후 한가할 때)
  // 설정 뒷면을 보이지 않게 한 번 배치해 두고, 소리용 노이즈도 미리 조금씩 만들어 둔다.
  let bootPrewarmDone = false;
  // 2.0.2: 한 번에 다 하지 않고 뒷면 → 사운드 → 기록 → 공방 탭 순서로 한가할 때 하나씩 (화면 누름이 밀리지 않게)
  const PREWARM_PANELS = ['', 'panelSound', 'panelLog', 'panelAtelier'];
  function prewarmBackDeckStep(step) {
    const flipper = dom.monolithFlipper;
    const back = dom.backControlDeck;
    if (!flipper || !back || deckFlipped || step >= PREWARM_PANELS.length) return;
    const panel = PREWARM_PANELS[step] ? document.getElementById(PREWARM_PANELS[step]) : null;
    flipper.classList.add('is-prewarm');
    if (panel) panel.classList.add('is-prewarm-panel');
    void back.offsetHeight; // 스타일과 배치를 한 번 계산
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        flipper.classList.remove('is-prewarm');
        if (panel) panel.classList.remove('is-prewarm-panel');
        const idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 60); };
        idle(function () { prewarmBackDeckStep(step + 1); }, { timeout: 1500 });
      });
    });
  }
  function prewarmBackDeck() {
    if (bootPrewarmDone) return;
    pruneCasebackVariants();
    bootPrewarmDone = true;
    prewarmBackDeckStep(0);
  }
  function scheduleBootPrewarm() {
    const idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 60); };
    setTimeout(function () {
      idle(function () { if (!deckFlipped) prewarmBackDeck(); }, { timeout: 1500 });
      if (window.ChronoAudio && typeof window.ChronoAudio.prepareNoiseInIdle === 'function') {
        window.ChronoAudio.prepareNoiseInIdle();
      }
    }, 700);
  }

  function openOnboardingOverlay() {
    if (!dom.onboardingOverlay) return;
    // Do NOT mark onboardingSeen here; save only when user explicitly clicks a button
    dom.onboardingOverlay.hidden = false;
  }

  function closeOnboardingOverlay(markSeen) {
    if (markSeen) {
      narrativeMeta.onboardingSeen = true;
      saveNarrativeState();
    }
    if (dom.onboardingOverlay) dom.onboardingOverlay.hidden = true;
  }

  function startOnboardingFiveMinutes() {
    closeOnboardingOverlay(true);
    clearResetConfirm();
    clearCompletionTimer();
    demoActive = false;
    timer.setMode('countdown');
    timer.setOverrideTargetMinutes(5);
    requestNotificationPermissionOnce();
    window.ChronoAudio.ensureContext();
    timer.start(Date.now());
    persistActiveSession();
    scheduleCompletionTimer();
    syncModeUI();
    syncWakeLock(true);
    enterFocusOnTimerStart();
    syncMusicWithTimer(true);
    syncResumeVaultBanner();
    maybeShowFeatureHint('screenOn');
    showToast('5분만 함께 앉아볼까요', 3400);
  }


  function openEpilogueOverlay() {
    if (!dom.epilogueOverlay) return;
    if (!narrativeMeta.epilogueSeen) {
      narrativeMeta.epilogueSeen = true;
      saveNarrativeState();
    }
    dom.epilogueOverlay.classList.remove('is-animating');
    dom.epilogueOverlay.hidden = false;
    void dom.epilogueOverlay.offsetWidth;
    dom.epilogueOverlay.classList.add('is-animating');
  }

  function closeEpilogueOverlay() {
    if (!dom.epilogueOverlay) return;
    const wasOpen = !dom.epilogueOverlay.hidden;
    dom.epilogueOverlay.hidden = true;
    dom.epilogueOverlay.classList.remove('is-animating');
    if (wasOpen && canComposeCurrentCheer()) {
      openCheerComposeModal();
    }
  }

  // Finisher One-Line Cheers: silent loader, daily trigger, and composer modal
  function loadCheersPool() {
    if (!window.CasperCheers || typeof fetch !== 'function') return;
    if (location.protocol === 'file:') return; // file:// skips fetch silently without error
    fetch('./cheers.json').then(function (resp) {
      if (!resp || !resp.ok) return null;
      return resp.json();
    }).then(function (data) {
      cheersMessages = window.CasperCheers.parseCheersPayload(data);
    }).catch(function () {
      cheersMessages = [];
    });
  }

  function getTodayLocalDateKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function canComposeCurrentCheer() {
    if (!window.CasperCheers || !window.CasperAtelier) return false;
    const snap = window.CasperAtelier.computeAtelierSnapshot(
      window.ChronoStorage.loadLogs(),
      atelierState,
      window.ChronoStorage.getLifetimeMinutes()
    );
    return window.CasperCheers.canComposeCheer(snap, Boolean(atelierState.devMode));
  }

  function maybeConsumeDailyCheer() {
    if (!window.CasperCheers) return null;
    const enabled = prefs.cheersEnabled !== false;
    const res = window.CasperCheers.pickDailyCheer(
      cheersMessages,
      narrativeMeta.cheerState,
      getTodayLocalDateKey(),
      enabled
    );
    if (!res || !res.message) return null;
    narrativeMeta.cheerState = res.nextState;
    saveNarrativeState();
    return {
      title: res.title || window.CasperCheers.getCheerTitle(res.message),
      text: res.message.text
    };
  }

  function showCheerBanner(cheer) {
    if (!cheer || !cheer.text || !dom.cheerNoticeBanner || !dom.cheerNoticeText) return;
    if (dom.cheerNoticeTitle) {
      dom.cheerNoticeTitle.textContent = cheer.title || '먼저 완주한 누군가의 한 줄';
    }
    dom.cheerNoticeText.textContent = cheer.text;
    dom.cheerNoticeBanner.hidden = false;
  }

  function syncSwUpdateBanner() {
    if (!dom.swUpdateBanner) return;
    const show = (window.CasperVersion && typeof window.CasperVersion.shouldShowUpdateBanner === 'function')
      ? window.CasperVersion.shouldShowUpdateBanner(Boolean(waitingServiceWorker), Boolean(timer.state.running))
      : (Boolean(waitingServiceWorker) && !timer.state.running);
    dom.swUpdateBanner.hidden = !show;
  }

  function dismissCheerBanner() {
    if (dom.cheerNoticeBanner) dom.cheerNoticeBanner.hidden = true;
  }

  function maybeShowReturningCheer() {
    if (!window.CasperCheers) return;
    const logs = window.ChronoStorage.loadLogs();
    if (window.CasperCheers.isReturningAfterDays(logs, Date.now(), 2)) {
      const cheerText = maybeConsumeDailyCheer();
      if (cheerText) showCheerBanner(cheerText);
    }
  }

  function syncCheerComposeCounter() {
    if (!dom.cheerComposeInput || !dom.cheerComposeCount) return;
    const len = dom.cheerComposeInput.value.length;
    const maxLen = (window.CasperCheers && window.CasperCheers.MAX_CHEER_LENGTH) || 60;
    dom.cheerComposeCount.textContent = `${len} / ${maxLen}`;
  }

  function setCheerComposeError(msg) {
    if (!dom.cheerComposeError) return;
    if (msg) {
      dom.cheerComposeError.textContent = msg;
      dom.cheerComposeError.hidden = false;
    } else {
      dom.cheerComposeError.textContent = '';
      dom.cheerComposeError.hidden = true;
    }
  }

  function openCheerComposeModal() {
    if (!dom.cheerComposeModal || !canComposeCurrentCheer()) return;
    if (dom.cheerComposeInput) {
      dom.cheerComposeInput.value = narrativeMeta.myCheer || '';
    }
    setCheerComposeError('');
    syncCheerComposeCounter();
    if (dom.btnCheerSubmitExternal) {
      const hasUrl = Boolean(window.CasperCheers && String(window.CasperCheers.CHEERS_SUBMIT_URL || '').trim());
      dom.btnCheerSubmitExternal.hidden = !hasUrl;
    }
    dom.cheerComposeModal.hidden = false;
  }

  function closeCheerComposeModal() {
    if (dom.cheerComposeModal) dom.cheerComposeModal.hidden = true;
    setCheerComposeError('');
  }

  function maybeShowIosInstallBanner() {
    if (!dom.iosInstallBanner || !window.ChronoStorage || typeof window.ChronoStorage.loadSafetyMeta !== 'function') return;
    const safety = window.ChronoStorage.loadSafetyMeta();
    if (safety.iosInstallPrompted) return;
    const ua = navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone = Boolean(window.navigator.standalone) || Boolean(
      window.matchMedia && window.matchMedia('(display-mode: standalone)').matches
    );
    if (isIos && !isStandalone) {
      dom.iosInstallBanner.hidden = false;
    }
  }

  function syncResumeVaultBanner() {
    if (!dom.resumeVaultBanner || !window.ChronoStorage || typeof window.ChronoStorage.loadResumeVault !== 'function') return;
    const vault = window.ChronoStorage.loadResumeVault(Date.now());
    const hasActiveRun = timer.state.running || timer.getElapsedMs(Date.now()) > 0;
    if (!vault || hasActiveRun) {
      dom.resumeVaultBanner.hidden = true;
      return;
    }
    if (dom.resumeVaultText) {
      dom.resumeVaultText.textContent = `[${vault.subject || prefs.selectedSubject}] 남은 ${formatMinutesKo(vault.remainingMinutes)}`;
    }
    dom.resumeVaultBanner.hidden = false;
  }

  function openStopwatchReviewModal() {
    if (!dom.stopwatchReviewModal) return;
    if (dom.stopwatchReviewMinutes) dom.stopwatchReviewMinutes.value = '60';
    dom.stopwatchReviewModal.hidden = false;
  }

  function closeStopwatchReviewModal() {
    if (dom.stopwatchReviewModal) dom.stopwatchReviewModal.hidden = true;
  }

  // Phase 1-2: Non-punitive archive ("여기까지 보관") + 30-min resume vault
  function canArchiveCurrentMode() {
    const st = timer.state;
    return (st.mode === 'pomodoro' && st.phase === 'focus') || st.mode === 'countdown' || st.mode === 'stopwatch';
  }

  function clearResetConfirm() {
    resetConfirmArmed = false;
    if (resetConfirmTimerId) {
      clearTimeout(resetConfirmTimerId);
      resetConfirmTimerId = null;
    }
  }

  function handleProtectedReset(doneToastText, opts) {
    const o = opts || {};
    const now = Date.now();
    const st = timer.state;
    const elapsedMs = timer.getElapsedMs(now);
    const archivable = canArchiveCurrentMode();

    clearResetConfirm();
    clearCompletionTimer();

    if (archivable && elapsedMs >= 1000) {
      const savedSeconds = Math.max(1, Math.round(elapsedMs / 1000));
      const savedMinutes = Math.floor(elapsedMs / 60000);
      const targetMs = timer.getTargetMs();
      const remainingMs = targetMs > 0 ? Math.max(0, targetMs - elapsedMs) : 0;

      window.ChronoStorage.addLog({
        subject: prefs.selectedSubject,
        mode: 'partial',
        seconds: savedSeconds,
        memo: '',
        endedAt: now
      });

      if ((st.mode === 'pomodoro' && st.phase === 'focus') || st.mode === 'countdown') {
        if (remainingMs >= 60000 && typeof window.ChronoStorage.saveResumeVault === 'function') {
          window.ChronoStorage.saveResumeVault({
            mode: st.mode,
            phase: st.phase,
            remainingMinutes: Math.max(1, Math.ceil(remainingMs / 60000)),
            subject: prefs.selectedSubject,
            round: st.round,
            savedMinutes: savedMinutes,
            savedAtMs: now
          });
        }
      }

      timer.reset();
      persistActiveSession();
      syncWakeLock(false);
      syncMusicWithTimer(false);
      syncControlLabels();
      syncTimerConfigUI();
      renderLogsAndStats();
      afterSessionRecorded();
      syncResumeVaultBanner();

      if (!o.silent) showArchivedToast(savedSeconds);
      return true;
    }

    timer.reset();
    persistActiveSession();
    syncWakeLock(false);
    syncMusicWithTimer(false);
    syncControlLabels();
    syncTimerConfigUI();
    syncResumeVaultBanner();
    if (!o.silent) {
      showToast(elapsedMs > 0 && archivable
        ? '1분 미만 진행 시간은 기록 없이 정리했습니다'
        : (doneToastText || '타이머를 정리했습니다'));
    }
    return true;
  }

  function discardCurrentSession() {
    const discardedNow = rememberDiscarded(timer.getElapsedMs(Date.now()), timer.state.mode);
    clearResetConfirm();
    clearCompletionTimer();
    timer.reset();
    persistActiveSession();
    syncWakeLock(false);
    syncMusicWithTimer(false);
    syncControlLabels();
    syncTimerConfigUI();
    syncResumeVaultBanner();
    renderLogsAndStats();
    showToast(discardedNow ? MICROCOPY.discarded : '타이머를 비웠습니다', 3200);
  }

  function rememberDiscarded(elapsedMs, mode) {
    if (!window.ChronoStorage || typeof window.ChronoStorage.addDiscarded !== 'function') return false;
    const secs = Math.round(Number(elapsedMs || 0) / 1000);
    if (secs < 1) return false;
    window.ChronoStorage.addDiscarded({
      seconds: secs,
      subject: prefs.selectedSubject,
      mode: mode === 'stopwatch' ? 'stopwatch' : 'partial',
      endedAt: Date.now()
    });
    return true;
  }

  function resumeFromVault() {
    if (!window.ChronoStorage || typeof window.ChronoStorage.loadResumeVault !== 'function') return;
    const vault = window.ChronoStorage.loadResumeVault(Date.now());
    if (!vault) {
      syncResumeVaultBanner();
      showToast('이어서 하기 시간(30분)이 지났어요');
      return;
    }
    window.ChronoStorage.clearResumeVault();
    clearCompletionTimer();
    demoActive = false;

    const nextMode = vault.mode === 'countdown' ? 'countdown' : 'pomodoro';
    const remMins = window.TimerCore.clamp(Number(vault.remainingMinutes) || 1, 1, 720);
    timer.setMode(nextMode);
    if (nextMode === 'pomodoro') {
      timer.state.phase = 'focus';
      timer.state.round = window.TimerCore.clamp(Number(vault.round) || 1, 1, 12);
    }
    timer.setOverrideTargetMinutes(remMins);
    requestNotificationPermissionOnce();
    window.ChronoAudio.ensureContext();
    timer.start(Date.now());
    persistActiveSession();
    scheduleCompletionTimer();
    syncModeUI();
    syncWakeLock(true);
    enterFocusOnTimerStart();
    syncMusicWithTimer(true);
    syncResumeVaultBanner();
    maybeShowFeatureHint('screenOn');
    maybeShowReturningCheer();
    showToast(`남은 ${formatMinutesKo(vault.remainingMinutes)} 이어서 시작`, 3000);
  }

  // Protected Mode Switch (blocks while running; archives paused progress via same vault flow)
  function trySwitchMode(nextMode, drumDir) {
    if (timer.state.running) {
      showToast('일시정지 후 모드를 바꾸세요');
      return false;
    }
    if (nextMode !== timer.state.mode && timer.getElapsedMs(Date.now()) > 0) {
      handleProtectedReset('', { silent: true });
    }
    clearResetConfirm();
    clearCompletionTimer();
    demoActive = false;
    timer.setMode(nextMode);
    persistActiveSession();
    syncWakeLock(false);
    syncModeUI(drumDir);
    syncResumeVaultBanner();
    if (nextMode === 'pomodoro' || nextMode === 'countdown') {
      maybeShowFeatureHint('crown');
    }
    return true;
  }

  // Unified Timer Start/Pause Toggle
  function toggleTimerRun() {
    if (timer.state.mode === 'clock') return;
    if (demoActive) {
      demoActive = false;
    }
    if (satellite && satellite.isCrownPulled()) {
      satellite.setCrownPulled(false, true);
    }
    clearResetConfirm();
    const willStart = !timer.state.running;
    if (willStart && timer.state.mode === 'countdown' && timer.getTargetMs() <= 0) {
      showToast('시간을 설정해 주세요', 1800);
      openQuickTimeSheet();
      return;
    }
    if (willStart) {
      requestNotificationPermissionOnce();
      closeQuickTimeSheet();
      closeSubjectSheet();
    }
    window.ChronoAudio.ensureContext();
    timer.toggle(Date.now());
    persistActiveSession();
    if (timer.state.running) {
      scheduleCompletionTimer();
      maybeShowFeatureHint('screenOn');
      maybeShowReturningCheer();
    } else {
      clearCompletionTimer();
    }
    syncWakeLock(timer.state.running);
    if (willStart && timer.state.running) enterFocusOnTimerStart();
    syncMusicWithTimer(timer.state.running);
    syncWatchHint();
    syncControlLabels();
    syncTimerConfigUI();
    syncResumeVaultBanner();
  }

  // B-2 & B-4: Front Quick Time Sheet & Quick Subject Picker
  let quickTimeSnapshot = null;

  function openQuickTimeSheet() {
    if (timer.state.mode !== 'pomodoro' && timer.state.mode !== 'countdown') return;
    if (timer.state.running) {
      showToast('일시정지 후 시간을 변경할 수 있습니다');
      return;
    }
    quickTimeSnapshot = {
      mode: timer.state.mode,
      focusMinutes: timer.state.focusMinutes,
      breakMinutes: timer.state.breakMinutes,
      countdownMinutes: timer.state.countdownMinutes,
      overrideTargetMinutes: timer.state.overrideTargetMinutes,
      accumulatedMs: timer.state.accumulatedMs,
      activePomodoroSlot: prefs.activePomodoroSlot
    };
    syncTimerConfigUI();
    if (dom.quickTimeSheet) dom.quickTimeSheet.hidden = false;
    if (dom.btnQuickTime) dom.btnQuickTime.setAttribute('aria-expanded', 'true');
  }

  function closeQuickTimeSheet(opts) {
    const commit = Boolean(opts && opts.commit);
    if (!commit && quickTimeSnapshot && !timer.state.running) {
      const snap = quickTimeSnapshot;
      if (snap.mode === 'pomodoro') {
        timer.setPomodoroPreset(snap.focusMinutes, snap.breakMinutes);
      } else if (snap.mode === 'countdown') {
        timer.setCountdownMinutes(snap.countdownMinutes);
      }
      if (snap.overrideTargetMinutes !== null && snap.overrideTargetMinutes !== undefined) {
        timer.setOverrideTargetMinutes(snap.overrideTargetMinutes);
      }
      timer.state.accumulatedMs = snap.accumulatedMs || 0;
      if (snap.activePomodoroSlot !== prefs.activePomodoroSlot) {
        prefs.activePomodoroSlot = snap.activePomodoroSlot;
        window.ChronoStorage.savePrefs(prefs);
      }
      persistTimerMinutes();
      persistActiveSession();
      syncTimerConfigUI();
      syncControlLabels();
    }
    quickTimeSnapshot = null;
    if (dom.quickTimeSheet) dom.quickTimeSheet.hidden = true;
    if (dom.btnQuickTime) dom.btnQuickTime.setAttribute('aria-expanded', 'false');
  }

  // v1.8.4: Liquid Glass Drum Wheel Picker helpers
  function padQt(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function wrapQtVal(val, min, max) {
    const span = max - min + 1;
    return min + ((((val - min) % span) + span) % span);
  }

  function renderQtWheelCol(colEl, prev, curr, next, meta) {
    if (!colEl) return;
    const prevEl = colEl.querySelector('.is-prev');
    const currEl = colEl.querySelector('.is-curr');
    const nextEl = colEl.querySelector('.is-next');
    if (prevEl) prevEl.textContent = padQt(prev);
    if (currEl) currEl.textContent = padQt(curr);
    if (nextEl) nextEl.textContent = padQt(next);
    if (meta) {
      colEl.setAttribute('aria-label', meta.label);
      colEl.setAttribute('aria-valuemin', String(meta.min));
      colEl.setAttribute('aria-valuemax', String(meta.max));
      colEl.setAttribute('aria-valuenow', String(curr));
      colEl.setAttribute('aria-valuetext', meta.text);
    }
  }

  function syncQuickTimeWheelUI() {
    if (!dom.qtPickerStage) return;
    const st = timer.state;
    const isPomo = st.mode === 'pomodoro';
    const isCountdown = st.mode === 'countdown';
    if (!isPomo && !isCountdown) return;

    dom.qtPickerStage.setAttribute('data-mode', st.mode);
    if (dom.quickTimeTitle) {
      dom.quickTimeTitle.textContent = isPomo ? '포모도로 시간 설정' : '타이머 시간 설정';
    }
    if (dom.sheetPresetsPomo) dom.sheetPresetsPomo.hidden = !isPomo;
    if (dom.sheetPresetsTimer) dom.sheetPresetsTimer.hidden = !isCountdown;

    if (isPomo) {
      if (dom.qtLabelLeft) dom.qtLabelLeft.textContent = '집중 (분)';
      if (dom.qtLabelRight) dom.qtLabelRight.textContent = '휴식 (분)';
      if (dom.qtWheelSep) dom.qtWheelSep.textContent = '/';
      const f = st.focusMinutes;
      const b = st.breakMinutes;
      renderQtWheelCol(
        dom.qtWheelLeft,
        wrapQtVal(f - 1, 1, 60), f, wrapQtVal(f + 1, 1, 60),
        { label: '집중 시간(분)', min: 1, max: 60, text: `${f}분` }
      );
      renderQtWheelCol(
        dom.qtWheelRight,
        wrapQtVal(b - 1, 1, 30), b, wrapQtVal(b + 1, 1, 30),
        { label: '휴식 시간(분)', min: 1, max: 30, text: `${b}분` }
      );
      if (dom.sheetPresetsPomo) {
        dom.sheetPresetsPomo.querySelectorAll('.qt-preset-pill').forEach(function (btn) {
          const pf = Number(btn.getAttribute('data-focus'));
          const pb = Number(btn.getAttribute('data-break'));
          const active = f === pf && b === pb;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
      }
    } else {
      if (dom.qtLabelLeft) dom.qtLabelLeft.textContent = '시간';
      if (dom.qtLabelRight) dom.qtLabelRight.textContent = '분';
      if (dom.qtWheelSep) dom.qtWheelSep.textContent = ':';
      const total = st.countdownMinutes;
      const h = Math.floor(total / 60);
      const m = total % 60;
      renderQtWheelCol(
        dom.qtWheelLeft,
        wrapQtVal(h - 1, 0, 12), h, wrapQtVal(h + 1, 0, 12),
        { label: '시간', min: 0, max: 12, text: `${h}시간` }
      );
      const mPrev = h === 12 ? 59 : wrapQtVal(m - 1, 0, 59);
      const mNext = h === 12 ? 1 : wrapQtVal(m + 1, 0, 59);
      renderQtWheelCol(
        dom.qtWheelRight,
        mPrev, m, mNext,
        { label: '분', min: 0, max: 59, text: `${m}분` }
      );
      if (dom.sheetPresetsTimer) {
        dom.sheetPresetsTimer.querySelectorAll('.qt-preset-pill').forEach(function (btn) {
          const pm = Number(btn.getAttribute('data-minutes'));
          const active = total === pm;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
      }
    }
  }

  function stepQuickTimeWheel(side, delta) {
    if (!delta || timer.state.running) return;
    const st = timer.state;
    if (st.mode === 'pomodoro') {
      if (side === 'left') {
        const nextFocus = wrapQtVal(st.focusMinutes + delta, 1, 60);
        timer.setPomodoroPreset(nextFocus, st.breakMinutes);
      } else {
        const nextBreak = wrapQtVal(st.breakMinutes + delta, 1, 30);
        timer.setPomodoroPreset(st.focusMinutes, nextBreak);
      }
    } else if (st.mode === 'countdown') {
      let h = Math.floor(st.countdownMinutes / 60);
      let m = st.countdownMinutes % 60;
      if (side === 'left') {
        h = wrapQtVal(h + delta, 0, 12);
        if (h === 12) m = 0;
      } else {
        if (h === 12) {
          if (delta > 0) {
            h = 0;
            m = wrapQtVal(delta, 0, 59);
          } else {
            h = 11;
            m = wrapQtVal(60 + delta, 0, 59);
          }
        } else {
          m = wrapQtVal(m + delta, 0, 59);
        }
      }
      timer.setCountdownMinutes(h * 60 + m);
    } else {
      return;
    }
    clearResetConfirm();
    window.ChronoAudio.playCrownRatchet();
    persistTimerMinutes();
    persistActiveSession();
    syncTimerConfigUI();
    syncControlLabels();
  }

  function bindQuickTimeWheels() {
    const wheels = [
      { el: dom.qtWheelLeft, side: 'left' },
      { el: dom.qtWheelRight, side: 'right' }
    ];
    wheels.forEach(function (w) {
      if (!w.el) return;
      let wheelAcc = 0;
      let wheelResetTimer = 0;
      let dragActive = false;
      let dragMoved = false;
      let dragLastY = 0;
      let dragPointerId = null;

      w.el.addEventListener('wheel', function (e) {
        e.preventDefault();
        wheelAcc += e.deltaY;
        clearTimeout(wheelResetTimer);
        wheelResetTimer = setTimeout(function () { wheelAcc = 0; }, 160);
        const threshold = 28;
        while (Math.abs(wheelAcc) >= threshold) {
          const dir = wheelAcc > 0 ? 1 : -1;
          wheelAcc -= dir * threshold;
          stepQuickTimeWheel(w.side, dir);
        }
      }, { passive: false });

      w.el.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        dragActive = true;
        dragMoved = false;
        dragLastY = e.clientY;
        dragPointerId = e.pointerId;
      });

      w.el.addEventListener('pointermove', function (e) {
        if (!dragActive || e.pointerId !== dragPointerId) return;
        const dy = dragLastY - e.clientY;
        if (!dragMoved && Math.abs(dy) >= 8) {
          dragMoved = true;
          try { w.el.setPointerCapture(e.pointerId); } catch (_) {}
        }
        if (dragMoved && Math.abs(dy) >= 26) {
          const steps = Math.trunc(dy / 26);
          if (steps !== 0) {
            dragLastY -= steps * 26;
            stepQuickTimeWheel(w.side, steps);
          }
        }
      });

      function endDrag(e) {
        if (!dragActive) return;
        if (dragPointerId !== null && w.el.hasPointerCapture && w.el.hasPointerCapture(dragPointerId)) {
          try { w.el.releasePointerCapture(dragPointerId); } catch (_) {}
        }
        const wasMoved = dragMoved;
        dragActive = false;
        dragPointerId = null;
        if (wasMoved) {
          w.el.dataset.qtSuppressClick = '1';
          setTimeout(function () { delete w.el.dataset.qtSuppressClick; }, 60);
        }
      }

      w.el.addEventListener('pointerup', endDrag);
      w.el.addEventListener('pointercancel', endDrag);

      w.el.addEventListener('click', function (e) {
        if (w.el.dataset.qtSuppressClick === '1') return;
        const btn = e.target.closest('[data-qt-step]');
        if (!btn) return;
        const delta = Number(btn.getAttribute('data-delta')) || 0;
        if (delta) stepQuickTimeWheel(w.side, delta);
      });

      w.el.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowUp') { e.preventDefault(); stepQuickTimeWheel(w.side, -1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); stepQuickTimeWheel(w.side, 1); }
        else if (e.key === 'PageUp') { e.preventDefault(); stepQuickTimeWheel(w.side, -5); }
        else if (e.key === 'PageDown') { e.preventDefault(); stepQuickTimeWheel(w.side, 5); }
      });
    });
  }

  // v1.7.3: subject picker drops down right under the tag instead of opening a sheet
  let subjectDropTimer = 0;
  // v1.7.3: one glass pill slides between subjects (follows the finger or mouse, glides to the pick)
  let subjectSlideDrag = false;
  let subjectSuppressClick = false;
  function moveSubjectSlider(chip, instant) {
    const box = dom.quickSubjectChips;
    const slider = box && box.querySelector('.subject-slider');
    if (!slider) return;
    if (!chip) { slider.style.opacity = '0'; return; }
    if (instant) slider.classList.add('is-instant');
    slider.style.opacity = '1';
    slider.style.height = chip.offsetHeight + 'px';
    slider.style.transform = 'translateY(' + chip.offsetTop + 'px)';
    if (instant) { void slider.offsetHeight; slider.classList.remove('is-instant'); }
  }
  // v1.8: 설정의 과목 칩도 유리 알약이 부드럽게 미끄러져 이동
  function moveBackSubjectSlider(chip, instant) {
    const box = dom.subjectChips;
    const slider = box && box.querySelector('.back-subject-slider');
    if (!slider) return;
    if (!chip || !chip.offsetWidth) { slider.style.opacity = chip ? slider.style.opacity : '0'; return; }
    if (instant) slider.classList.add('is-instant');
    slider.style.opacity = '1';
    slider.style.width = chip.offsetWidth + 'px';
    slider.style.height = chip.offsetHeight + 'px';
    slider.style.transform = 'translate(' + chip.offsetLeft + 'px, ' + chip.offsetTop + 'px)';
    if (instant) { void slider.offsetHeight; slider.classList.remove('is-instant'); }
  }
  function bindBackSubjectSlider() {
    const box = dom.subjectChips;
    if (!box || box.dataset.sliderBound) return;
    box.dataset.sliderBound = '1';
    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        moveBackSubjectSlider(box.querySelector('.subject-chip.is-active'), true);
      }).observe(box);
    }
  }
  function selectSubjectBack(sub, chip) {
    if (!sub || !dom.subjectChips) return;
    const changed = prefs.selectedSubject !== sub;
    dom.subjectChips.querySelectorAll('.subject-chip').forEach(function (c) { c.classList.toggle('is-active', c === chip); });
    moveBackSubjectSlider(chip, false);
    prefs.selectedSubject = sub;
    window.ChronoStorage.savePrefs(prefs);
    if (changed && window.ChronoAudio && window.ChronoAudio.playCrownRatchet) window.ChronoAudio.playCrownRatchet();
    clearTimeout(selectSubjectBack.t);
    selectSubjectBack.t = setTimeout(renderSubjects, 340);
  }
  function subjectChipAt(x, y) {
    const el = document.elementFromPoint(x, y);
    const chip = el && el.closest ? el.closest('.subject-drop-chips .subject-chip') : null;
    return chip && dom.quickSubjectChips && dom.quickSubjectChips.contains(chip) ? chip : null;
  }
  function selectSubjectQuick(sub, chip) {
    if (!sub) return;
    const box = dom.quickSubjectChips;
    if (box) {
      box.querySelectorAll('.subject-chip').forEach(function (c) { c.classList.toggle('is-active', c === chip); });
      moveSubjectSlider(chip, false);
    }
    const changed = prefs.selectedSubject !== sub;
    prefs.selectedSubject = sub;
    window.ChronoStorage.savePrefs(prefs);
    if (changed) window.ChronoAudio.playCrownRatchet();
    clearTimeout(subjectDropTimer);
    subjectDropTimer = setTimeout(function () {
      closeSubjectSheet();
      renderSubjects();
    }, 260);
  }
  function bindSubjectSlider() {
    const box = dom.quickSubjectChips;
    if (!box || box.dataset.sliderBound) return;
    box.dataset.sliderBound = '1';
    box.addEventListener('pointerdown', function (e) {
      const chip = subjectChipAt(e.clientX, e.clientY);
      if (!chip) return;
      subjectSlideDrag = true;
      moveSubjectSlider(chip, false);
    });
    box.addEventListener('pointermove', function (e) {
      if (!subjectSlideDrag && e.pointerType !== 'mouse') return;
      const chip = subjectChipAt(e.clientX, e.clientY);
      if (chip) moveSubjectSlider(chip, false);
      if (subjectSlideDrag && e.pointerType !== 'mouse') e.preventDefault();
    });
    box.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse' && !subjectSlideDrag) moveSubjectSlider(box.querySelector('.subject-chip.is-active'), false);
    });
    const finish = function (e) {
      if (!subjectSlideDrag) return;
      subjectSlideDrag = false;
      const chip = subjectChipAt(e.clientX, e.clientY);
      if (chip) {
        subjectSuppressClick = true;
        setTimeout(function () { subjectSuppressClick = false; }, 400);
        selectSubjectQuick(chip.getAttribute('data-subject'), chip);
      } else {
        moveSubjectSlider(box.querySelector('.subject-chip.is-active'), false);
      }
    };
    document.addEventListener('pointerup', finish);
    document.addEventListener('pointercancel', function () { subjectSlideDrag = false; moveSubjectSlider(box.querySelector('.subject-chip.is-active'), false); });
    box.addEventListener('click', function (e) {
      if (subjectSuppressClick) { e.stopPropagation(); e.preventDefault(); subjectSuppressClick = false; }
    }, true);
  }
  function openSubjectSheet() {
    if (!dom.subjectSheet) return;
    if (!dom.subjectSheet.hidden && dom.subjectSheet.classList.contains('is-open')) { closeSubjectSheet(); return; }
    renderSubjects();
    bindSubjectSlider();
    clearTimeout(subjectDropTimer);
    dom.subjectSheet.hidden = false;
    void dom.subjectSheet.offsetHeight;
    moveSubjectSlider(dom.quickSubjectChips && dom.quickSubjectChips.querySelector('.subject-chip.is-active'), true);
    dom.subjectSheet.classList.add('is-open');
    if (dom.frontSubjectTag) dom.frontSubjectTag.setAttribute('aria-expanded', 'true');
  }

  function closeSubjectSheet() {
    if (!dom.subjectSheet) return;
    dom.subjectSheet.classList.remove('is-open');
    if (dom.frontSubjectTag) dom.frontSubjectTag.setAttribute('aria-expanded', 'false');
    clearTimeout(subjectDropTimer);
    subjectDropTimer = setTimeout(function () {
      if (!dom.subjectSheet.classList.contains('is-open')) dom.subjectSheet.hidden = true;
    }, 260);
  }

  function isAnyModalOpen() {
    return Boolean(
      (dom.onboardingOverlay && !dom.onboardingOverlay.hidden) ||
      (dom.epilogueOverlay && !dom.epilogueOverlay.hidden) ||
      (dom.cheerComposeModal && !dom.cheerComposeModal.hidden) ||
      (dom.guideModal && !dom.guideModal.hidden) ||
      (dom.reflectionModal && !dom.reflectionModal.hidden) ||
      (dom.presetResetModal && !dom.presetResetModal.hidden) ||
      (dom.stopwatchReviewModal && !dom.stopwatchReviewModal.hidden) ||
      (dom.quickTimeSheet && !dom.quickTimeSheet.hidden)
    );
  }

  function applySteelTheme() {
    document.documentElement.setAttribute('data-theme', 'steel');
    if (dom.metaThemeColor) {
      dom.metaThemeColor.setAttribute('content', '#080B0F');
    }
  }

  function applyMannerMode(enabled, persist) {
    const on = Boolean(enabled);
    prefs.mannerMode = on;
    window.ChronoAudio.updateSettings({ mannerMode: on });
    if (musicAudio) musicAudio.volume = musicEffectiveVolume();
    syncMusicControlsUI();
    if (dom.chkMannerMode) dom.chkMannerMode.checked = on;
    if (dom.mannerBadge) dom.mannerBadge.hidden = true;
    if (dom.topbarMannerSwitch) {
      dom.topbarMannerSwitch.classList.toggle('is-active', on);
    }
    if (persist) {
      window.ChronoStorage.savePrefs(prefs);
      showToast(
        on
          ? '무음 모드 ON'
          : '무음 모드 OFF'
      );
    }
  }

  // 1.10.3 — CASPER 자체 음원 플레이어 (YouTube Music 연동 제거)
  // 음원 목록은 music-player.js의 CASPER_TRACKS. 오디오 요소 하나로 한 곡씩 반복 재생한다.
  const musicAudio = (typeof Audio === 'function') ? new Audio() : null;
  if (musicAudio) {
    musicAudio.loop = true;
    musicAudio.preload = 'none';
    musicAudio.addEventListener('playing', function () { musicPlaying = true; syncMusicControlsUI(); });
    musicAudio.addEventListener('pause', function () { musicPlaying = false; syncMusicControlsUI(); });
    musicAudio.addEventListener('error', function () {
      if (!activeMusic) return;
      musicPlaying = false;
      showToast('음원을 불러오지 못했어요');
      syncMusicControlsUI();
    });
  }

  function getAllMusicItems() {
    return (window.ChronoMusic && typeof window.ChronoMusic.listTracks === 'function') ? window.ChronoMusic.listTracks() : [];
  }

  function buildMusicChipsHtml() {
    const items = getAllMusicItems();
    if (!items.length) return '<p class="music-empty-note">CASPER가 만든 음원을 준비하고 있어요</p>';
    return items.map(function (item) {
      const isAct = activeMusic && activeMusic.id === item.id;
      return [
        `<span class="music-chip-wrap${isAct ? ' is-active' : ''}">`,
        `  <button type="button" class="music-chip-btn" data-action="play-music-preset" data-music-id="${escapeHtml(item.id)}">${escapeHtml(item.title)}</button>`,
        '</span>'
      ].join('');
    }).join('');
  }

  function renderMusicPresets() {
    const html = buildMusicChipsHtml();
    if (dom.musicPresetChips) dom.musicPresetChips.innerHTML = html;
    if (dom.dockPresetChips) dom.dockPresetChips.innerHTML = buildMusicListHtml();
  }

  // 2.1.1 r3 — 음악창 'CASPER 음원' 곡 목록. 음원이 아직 없으면 옅은 빈 줄 3개로 자리만 보여 준다.
  function buildMusicListHtml() {
    const items = getAllMusicItems();
    if (!items.length) {
      return [1, 2, 3].map(function (n) {
        return '<div class="md-track-row is-placeholder" aria-hidden="true"><span class="md-track-no">0' + n + '</span><span class="md-track-skel"></span><span class="md-track-len">–:––</span></div>';
      }).join('');
    }
    return items.map(function (item, i) {
      const isAct = activeMusic && activeMusic.id === item.id;
      const no = String(i + 1).padStart(2, '0');
      return `<button type="button" role="listitem" class="md-track-row${isAct ? ' is-active' : ''}" data-action="play-music-preset" data-music-id="${escapeHtml(item.id)}"><span class="md-track-no">${no}</span><span class="md-track-name">${escapeHtml(item.title)}</span><span class="md-track-len">${isAct && musicPlaying ? '재생 중' : ''}</span></button>`;
    }).join('');
  }

  function fmtMusicTime(sec) {
    const v = Math.max(0, Math.floor(Number(sec) || 0));
    return Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');
  }

  function syncMusicProgress() {
    const cur = document.getElementById('musicTimeCur');
    const dur = document.getElementById('musicTimeDur');
    const fill = document.getElementById('musicTimeFill');
    const d = (musicAudio && activeMusic && isFinite(musicAudio.duration)) ? musicAudio.duration : 0;
    const c = (musicAudio && activeMusic) ? musicAudio.currentTime : 0;
    if (cur) cur.textContent = fmtMusicTime(c);
    if (dur) dur.textContent = fmtMusicTime(d);
    if (fill) fill.style.width = (d ? Math.min(100, (c / d) * 100) : 0) + '%';
  }
  if (musicAudio) {
    musicAudio.addEventListener('timeupdate', syncMusicProgress);
    musicAudio.addEventListener('loadedmetadata', syncMusicProgress);
  }

  let musicDockLeaveTimerId = null;
  // 2.1.1: 설정 타이머 탭 — 프리셋을 누르면 그 아래 상세 설정이 펼쳐진다
  let presetDetailOpen = false;
  let musicDrawerLeaveTimerId = null;

  function isMusicSheetVisible() {
    return Boolean(
      dom.musicPlayerDock &&
      !dom.musicPlayerDock.hidden &&
      !dom.musicPlayerDock.classList.contains('is-leaving') &&
      !dom.musicPlayerDock.classList.contains('is-sheet-closed')
    );
  }

  function showMusicDock() {
    if (!dom.musicPlayerDock) return;
    if (musicDockLeaveTimerId) {
      clearTimeout(musicDockLeaveTimerId);
      musicDockLeaveTimerId = null;
    }
    dom.musicPlayerDock.style.maxHeight = '';
    dom.musicPlayerDock.style.borderWidth = '';
    dom.musicPlayerDock.classList.remove('is-leaving', 'is-sheet-closed');
    dom.musicPlayerDock.hidden = false;
    if (dom.musicDetailDrawer) {
      dom.musicDetailDrawer.classList.remove('is-leaving');
      dom.musicDetailDrawer.hidden = false;
    }
    if (dom.musicOverlayBackdrop) {
      dom.musicOverlayBackdrop.classList.remove('is-leaving');
      dom.musicOverlayBackdrop.hidden = false;
    }
  }

  function hideMusicDock(immediate) {
    if (!dom.musicPlayerDock) return;
    if (musicDockLeaveTimerId) {
      clearTimeout(musicDockLeaveTimerId);
      musicDockLeaveTimerId = null;
    }
    const hideBackdropNow = function () {
      if (!dom.musicOverlayBackdrop) return;
      dom.musicOverlayBackdrop.classList.remove('is-leaving');
      dom.musicOverlayBackdrop.hidden = true;
    };
    if (dom.musicPlayerDock.hidden || dom.musicPlayerDock.classList.contains('is-sheet-closed')) {
      hideBackdropNow();
      dom.musicPlayerDock.classList.remove('is-leaving');
      dom.musicPlayerDock.style.maxHeight = '';
      dom.musicPlayerDock.style.borderWidth = '';
      if (!activeMusic) {
        dom.musicPlayerDock.classList.remove('is-sheet-closed');
        dom.musicPlayerDock.hidden = true;
      }
      syncMusicControlsUI();
      return;
    }
    const finishHide = function () {
      hideBackdropNow();
      if (!dom.musicPlayerDock) return;
      dom.musicPlayerDock.classList.remove('is-leaving');
      dom.musicPlayerDock.style.maxHeight = '';
      dom.musicPlayerDock.style.borderWidth = '';
      if (activeMusic) {
        // Keep iframe alive in background while hiding the settings overlay
        dom.musicPlayerDock.classList.add('is-sheet-closed');
      } else {
        dom.musicPlayerDock.classList.remove('is-sheet-closed');
        dom.musicPlayerDock.hidden = true;
      }
      syncMusicControlsUI();
    };
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (immediate || reduced) {
      finishHide();
      return;
    }
    dom.musicPlayerDock.classList.remove('is-leaving');
    void dom.musicPlayerDock.offsetWidth;
    dom.musicPlayerDock.classList.add('is-leaving');
    // 2.1.1: 뒤 흐림막도 창과 함께 서서히 걷어 냄(한꺼번에 사라지며 덜컹거리던 것 수정)
    if (dom.musicOverlayBackdrop && !dom.musicOverlayBackdrop.hidden) {
      dom.musicOverlayBackdrop.classList.add('is-leaving');
    }
    musicDockLeaveTimerId = setTimeout(function () {
      musicDockLeaveTimerId = null;
      finishHide();
    }, 280);
  }

  function setMusicDetailOpen(open, opts) {
    musicDetailOpen = Boolean(open);
    const immediate = Boolean(opts && opts.immediate);
    if (dom.musicDetailDrawer) {
      if (musicDrawerLeaveTimerId) {
        clearTimeout(musicDrawerLeaveTimerId);
        musicDrawerLeaveTimerId = null;
      }
      if (musicDetailOpen) {
        dom.musicDetailDrawer.classList.remove('is-leaving');
        dom.musicDetailDrawer.hidden = false;
      } else if (!dom.musicDetailDrawer.hidden) {
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (immediate || reduced) {
          dom.musicDetailDrawer.classList.remove('is-leaving');
          dom.musicDetailDrawer.hidden = true;
        } else {
          dom.musicDetailDrawer.classList.remove('is-leaving');
          void dom.musicDetailDrawer.offsetWidth;
          dom.musicDetailDrawer.classList.add('is-leaving');
          musicDrawerLeaveTimerId = setTimeout(function () {
            musicDrawerLeaveTimerId = null;
            if (dom.musicDetailDrawer && !musicDetailOpen) {
              dom.musicDetailDrawer.hidden = true;
              dom.musicDetailDrawer.classList.remove('is-leaving');
            }
          }, 340);
        }
      }
    }
    if (dom.musicPlayerDock) dom.musicPlayerDock.classList.toggle('is-detail-open', musicDetailOpen);
    if (dom.btnMusicToggleDetail) {
      dom.btnMusicToggleDetail.classList.toggle('is-active', musicDetailOpen);
      dom.btnMusicToggleDetail.setAttribute('aria-expanded', String(musicDetailOpen));
      dom.btnMusicToggleDetail.textContent = '목록';
    }
  }

  let musicDuckFactor = 1.0;
  let musicDuckRafId = 0;

  function musicEffectiveVolume() {
    const vol = Math.max(0, Math.min(100, Number(prefs.musicVolume != null ? prefs.musicVolume : 75)));
    return (musicMuted || prefs.mannerMode) ? 0 : Math.max(0, Math.min(1, (vol / 100) * musicDuckFactor));
  }

  function setMusicDuckFactor(target, durationMs) {
    const clampedTarget = Math.max(0.05, Math.min(1, Number(target) || 1));
    const dur = Math.max(0, Number(durationMs) || 0);
    if (musicDuckRafId) {
      cancelAnimationFrame(musicDuckRafId);
      musicDuckRafId = 0;
    }
    if (dur <= 16 || Math.abs(clampedTarget - musicDuckFactor) < 0.005) {
      musicDuckFactor = clampedTarget;
      if (musicAudio) musicAudio.volume = musicEffectiveVolume();
      return;
    }
    const startVal = musicDuckFactor;
    const t0 = performance.now();
    function step(now) {
      const u = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - u, 2.2);
      musicDuckFactor = startVal + (clampedTarget - startVal) * ease;
      if (musicAudio) musicAudio.volume = musicEffectiveVolume();
      if (u < 1) {
        musicDuckRafId = requestAnimationFrame(step);
      } else {
        musicDuckFactor = clampedTarget;
        if (musicAudio) musicAudio.volume = musicEffectiveVolume();
        musicDuckRafId = 0;
      }
    }
    musicDuckRafId = requestAnimationFrame(step);
  }

  function syncMusicControlsUI() {
    const inStandby = document.body.classList.contains('is-standby');
    const dockVisible = isMusicSheetVisible();
    const effectivelyMuted = Boolean(musicMuted || prefs.mannerMode || Number(prefs.musicVolume) === 0);

    document.body.classList.remove('has-standby-music-open');
    if (dom.btnStandbyMusic) dom.btnStandbyMusic.classList.toggle('is-active', inStandby && dockVisible);
    if (dom.standbyMusicPill) dom.standbyMusicPill.hidden = true;
    // 2.1.1: 위 줄은 '지금 재생 중'만 보여 준다(음원 + 화이트 노이즈). 음원이 없으면 음원 조작 영역은 숨김.
    // 2.1.1 r3: 음원 칸은 늘 보이고, 음원이 없으면 조작을 잠근 빈 상태로 둔다(나중에 음원만 넣으면 됨).
    const trackCount = getAllMusicItems().length;
    const trackCard = document.getElementById('musicTrackCard');
    if (trackCard) {
      trackCard.classList.toggle('is-empty', trackCount === 0);
      trackCard.classList.toggle('is-playing', Boolean(activeMusic && musicPlaying));
      trackCard.querySelectorAll('.music-dock-controls .dock-mini-btn, #sliderMusicVol').forEach(function (el) { el.disabled = trackCount === 0; });
    }
    const trackHint = document.getElementById('musicTrackHint');
    if (trackHint) trackHint.textContent = trackCount ? trackCount + '곡' : '곧 추가돼요';
    const trackTitle = document.getElementById('musicTrackTitle');
    if (trackTitle) trackTitle.textContent = activeMusic ? activeMusic.title : (trackCount ? '곡을 골라 주세요' : '첫 음원을 만들고 있어요');
    const trackRows = dom.dockPresetChips ? dom.dockPresetChips.querySelectorAll('.md-track-row[data-music-id]') : [];
    Array.prototype.forEach.call(trackRows, function (row) {
      const on = Boolean(activeMusic && activeMusic.id === row.getAttribute('data-music-id'));
      row.classList.toggle('is-active', on);
      const len = row.querySelector('.md-track-len');
      if (len) len.textContent = on && musicPlaying ? '재생 중' : '';
    });
    syncMusicProgress();
    syncNowPlayingLine();
    if (dom.musicTypeBadge) dom.musicTypeBadge.hidden = true;
    if (dom.btnMusicPlayPause) {
      dom.btnMusicPlayPause.textContent = (activeMusic && musicPlaying) ? '❚❚' : '▶';
      dom.btnMusicPlayPause.setAttribute('aria-label', (activeMusic && musicPlaying) ? '일시정지' : '재생');
    }
    if (dom.btnMusicMute) {
      dom.btnMusicMute.classList.toggle('is-active', effectivelyMuted);
      dom.btnMusicMute.setAttribute('aria-pressed', String(effectivelyMuted));
      dom.btnMusicMute.textContent = effectivelyMuted ? '음소거됨' : '음소거';
    }
    const vol = Math.max(0, Math.min(100, Number(prefs.musicVolume != null ? prefs.musicVolume : 75)));
    if (dom.sliderMusicVol) dom.sliderMusicVol.value = String(vol);
    if (dom.valMusicVol) dom.valMusicVol.textContent = `${vol}%`;
  }

  function syncNowPlayingLine() {
    if (!dom.musicNowTitle) return;
    let ambienceOn = false;
    try { ambienceOn = Boolean(timer && timer.state && timer.state.running && timer.state.mode !== 'clock'); } catch (e) { ambienceOn = false; }
    const noiseNames = [];
    if (dom.sliderTick && Number(dom.sliderTick.value) > 0) noiseNames.push('초침');
    if (dom.sliderRain && Number(dom.sliderRain.value) > 0) noiseNames.push('빗소리');
    if (dom.sliderCafe && Number(dom.sliderCafe.value) > 0) noiseNames.push('카페');
    const parts = [];
    if (activeMusic && musicPlaying) parts.push(activeMusic.title);
    if (ambienceOn) Array.prototype.push.apply(parts, noiseNames);
    let text = parts.length ? parts.join(' · ') : '없음';
    if (!parts.length && activeMusic) text = activeMusic.title + ' (멈춤)';
    dom.musicNowTitle.textContent = text;
    if (dom.musicLiveDot) {
      const live = parts.length > 0 && !prefs.mannerMode;
      dom.musicLiveDot.classList.toggle('is-playing', live);
      dom.musicLiveDot.classList.toggle('is-idle', !live);
    }
    const hint = document.getElementById('dockNoiseHint');
    if (hint) hint.textContent = (!ambienceOn && noiseNames.length) ? '타이머가 돌 때만 나와요' : (ambienceOn ? '' : '타이머가 돌 때만 나와요');
  }

  function applyMusicVolume(volNum, persist) {
    const vol = Math.max(0, Math.min(100, Math.round(Number(volNum) || 0)));
    prefs.musicVolume = vol;
    if (vol > 0 && musicMuted) musicMuted = false;
    if (musicAudio) musicAudio.volume = musicEffectiveVolume();
    syncMusicControlsUI();
    if (persist) window.ChronoStorage.savePrefs(prefs);
  }

  function playMusicAudio() {
    if (!musicAudio || !activeMusic) return;
    if (prefs.mannerMode) showToast('독서실 무음 모드를 끄면 음악이 들립니다');
    musicAudio.volume = musicEffectiveVolume();
    const p = musicAudio.play();
    if (p && typeof p.catch === 'function') p.catch(function () { musicPlaying = false; syncMusicControlsUI(); });
  }

  // 예전 호출 모양(주소, 제목, id)을 그대로 받되, id로 CASPER 음원을 찾는다
  function loadMusicTrack(rawUrl, customTitle, presetId) {
    const items = getAllMusicItems();
    const found = items.find(function (t) { return t.id === presetId; }) || items.find(function (t) { return t.src === rawUrl; });
    if (!found || !musicAudio || !window.ChronoMusic.isSafeTrackSrc(found.src)) {
      showToast('들을 수 있는 음원이 없어요');
      return false;
    }
    activeMusic = { id: found.id, title: found.title, src: found.src };
    musicAudio.src = found.src;
    showMusicDock();
    renderMusicPresets();
    playMusicAudio();
    syncMusicControlsUI();
    return true;
  }

  function unloadMusicTrack() {
    activeMusic = null;
    musicPlaying = false;
    if (musicAudio) {
      musicAudio.pause();
      musicAudio.removeAttribute('src');
      try { musicAudio.load(); } catch (e) { /* ignore */ }
    }
    setMusicDetailOpen(false, { immediate: true });
    hideMusicDock();
    renderMusicPresets();
    syncMusicControlsUI();
  }

  function toggleMusicPlayPause() {
    if (!activeMusic) {
      const items = getAllMusicItems();
      if (items.length > 0) {
        loadMusicTrack(items[0].src, items[0].title, items[0].id);
      } else {
        setMusicDetailOpen(true);
        showMusicDock();
        syncMusicControlsUI();
        showToast('CASPER 음원을 준비하고 있어요');
      }
      return;
    }
    if (musicAudio && !musicAudio.paused) musicAudio.pause();
    else playMusicAudio();
    syncMusicControlsUI();
  }

  function stepMusicTrack(delta) {
    const items = getAllMusicItems();
    if (items.length === 0) return;
    let idx = activeMusic ? items.findIndex(function (it) { return it.id === activeMusic.id; }) : -1;
    idx = idx === -1 ? 0 : (idx + delta + items.length) % items.length;
    loadMusicTrack(items[idx].src, items[idx].title, items[idx].id);
  }

  function syncMusicWithTimer(isRunning) {
    if (!prefs.musicAutoSync || !activeMusic || !musicAudio) return;
    if (prefs.mannerMode && isRunning) return;
    if (isRunning) playMusicAudio();
    else musicAudio.pause();
  }

  function setMusicAutoSync(enabled) {
    prefs.musicAutoSync = Boolean(enabled);
    if (dom.chkMusicAutoSync) dom.chkMusicAutoSync.checked = prefs.musicAutoSync;
    if (dom.chkDockAutoSync) dom.chkDockAutoSync.checked = prefs.musicAutoSync;
    window.ChronoStorage.savePrefs(prefs);
  }

  function triggerRockerRebound(btn) {
    btn.classList.remove('is-rebounding');
    void btn.offsetWidth;
    btn.classList.add('is-rebounding');
    btn.addEventListener('animationend', function () {
      btn.classList.remove('is-rebounding');
    }, { once: true });
  }

  function applyAlarmType(type, persist) {
    // 2.1.1: '단발 차임'은 없앰 — 예전에 고른 'chime'은 공으로 옮김
    const picked = type === 'chime' ? 'gong' : type;
    const valid = ['gong', 'repeater', 'chime', 'silent'].includes(picked) ? picked : 'gong';
    prefs.alarmType = valid;
    window.ChronoAudio.updateSettings({ alarmType: valid });
    document.querySelectorAll('[data-action="set-alarm"]').forEach(function (btn) {
      const nextActive = btn.getAttribute('data-alarm') === valid;
      const wasActive = btn.classList.contains('is-active');
      btn.classList.toggle('is-active', nextActive);
      btn.setAttribute('aria-pressed', String(nextActive));
      if (wasActive && !nextActive) triggerRockerRebound(btn);
    });
    if (persist) {
      window.ChronoStorage.savePrefs(prefs);
    }
  }

  /**
   * Unified session-complete & test alarm runner respecting prefs.alarmType ('gong' | 'repeater' | 'chime' | 'silent').
   * Syncs NO.8 HARMONIC hammer/governor when mounted, ducks musicAudio during repeater chime, and handles manner/silent cleanly.
   */
  function playConfiguredCompleteAlarm(opts) {
    const o = opts || {};
    const isTest = Boolean(o.isTest);
    const type = prefs.alarmType;
    const isHarmonic = mountedCaliberId === 'cal-h';

    if (prefs.mannerMode) {
      if (isTest && satellite) satellite.triggerVisualAlarm();
      if (type === 'repeater' && isHarmonic) {
        startHarmonicRepeaterSession('complete', { withSlideSound: false, silentAudio: true, silentToast: true });
        if (isTest) showToast('무음 모드 · 빛과 해머로 알렸어요');
      } else if (isTest) {
        showToast('무음 모드 · 빛으로 알렸어요');
      }
      return false;
    }

    if (type === 'silent') {
      if (isTest && satellite) satellite.triggerVisualAlarm();
      if (isTest) showToast('무음 설정 · 빛으로 알렸어요');
      return false;
    }

    window.ChronoAudio.ensureContext();
    if (type === 'repeater') {
      if (isTest && !isHarmonic && satellite) {
        satellite.triggerVisualAlarm();
      }
      window.ChronoAudio.playSessionCompleteAlarm({
        leadDelaySec: 0.04,
        onStart: function () {
          if (isHarmonic) cbGovernorActive = true;
          setMusicDuckFactor(0.3, 160);
        },
        onStrike: function (ev) {
          if (isHarmonic && satellite) {
            if (typeof satellite.strikeHammer === 'function') {
              satellite.strikeHammer(ev && ev.kind ? ev.kind : 'low');
            } else if (typeof satellite.triggerRepeater === 'function') {
              satellite.triggerRepeater({ strike: true, kind: ev && ev.kind ? ev.kind : 'low' });
            }
          }
        },
        onComplete: function () {
          if (isHarmonic) cbGovernorActive = false;
          setMusicDuckFactor(1.0, 340);
        }
      });
      if (isTest) showToast('NO.8 리피터 평면 공 테스트');
      return true;
    }

    window.ChronoAudio.playSessionCompleteAlarm();
    return true;
  }

  // Screen Wake Lock management
  async function syncWakeLock(shouldKeepAwake) {
    if (!('wakeLock' in navigator)) return;
    try {
      if (shouldKeepAwake && !wakeLockSentinel && !document.hidden) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        if (dom.wakeLockBadge) dom.wakeLockBadge.hidden = false;
        wakeLockSentinel.addEventListener('release', function () {
          wakeLockSentinel = null;
          if (dom.wakeLockBadge) dom.wakeLockBadge.hidden = true;
        });
      } else if (!shouldKeepAwake && wakeLockSentinel) {
        await wakeLockSentinel.release();
        wakeLockSentinel = null;
        if (dom.wakeLockBadge) dom.wakeLockBadge.hidden = true;
      }
    } catch (e) {
      // Ignore permission/battery-saver rejection silently
    }
  }

  function syncWatchHint() {
    // Watch hint text was replaced by the rotating 3D mode drum selector;
    // keep this no-op hook so crown/demo callers remain decoupled.
  }

  function syncModeDrum(nextMode, explicitDir) {
    if (!dom.modeDrumStage) return;
    const faces = dom.modeDrumStage.querySelectorAll('.mode-drum-face');
    if (!faces.length) return;

    const prevMode = drumCurrentMode;
    drumCurrentMode = nextMode;
    dom.modeDrumStage.setAttribute('data-active-mode', nextMode);

    if (drumAnimTimerId) {
      clearTimeout(drumAnimTimerId);
      drumAnimTimerId = null;
    }

    const animate = prevMode && prevMode !== nextMode;
    const prevIdx = MODE_ORDER.indexOf(prevMode);
    const nextIdx = MODE_ORDER.indexOf(nextMode);
    const dir = explicitDir || (nextIdx > prevIdx ? 'up' : 'down');

    faces.forEach(function (face) {
      face.classList.remove('is-active', 'is-exiting-up', 'is-exiting-down', 'is-entering-up', 'is-entering-down');
      const fMode = face.getAttribute('data-drum-mode');
      if (!animate) {
        const on = fMode === nextMode;
        face.classList.toggle('is-active', on);
        face.setAttribute('aria-hidden', on ? 'false' : 'true');
      } else {
        face.setAttribute('aria-hidden', fMode === nextMode ? 'false' : 'true');
      }
    });

    if (!animate) return;

    void dom.modeDrumStage.offsetWidth;

    const prevEl = dom.modeDrumStage.querySelector(`.mode-drum-face[data-drum-mode="${prevMode}"]`);
    const nextEl = dom.modeDrumStage.querySelector(`.mode-drum-face[data-drum-mode="${nextMode}"]`);

    if (prevEl) prevEl.classList.add(dir === 'up' ? 'is-exiting-up' : 'is-exiting-down');
    if (nextEl) nextEl.classList.add(dir === 'up' ? 'is-entering-up' : 'is-entering-down');

    if (dom.modeDrumChassis) {
      dom.modeDrumChassis.querySelectorAll('.mode-drum-knurl').forEach(function (knurl) {
        knurl.classList.remove('is-scrolling-up', 'is-scrolling-down');
        void knurl.offsetWidth;
        knurl.classList.add(dir === 'up' ? 'is-scrolling-up' : 'is-scrolling-down');
      });
    }

    drumAnimTimerId = setTimeout(function () {
      drumAnimTimerId = null;
      faces.forEach(function (face) {
        const isCurrent = face.getAttribute('data-drum-mode') === drumCurrentMode;
        face.classList.remove('is-exiting-up', 'is-exiting-down', 'is-entering-up', 'is-entering-down');
        face.classList.toggle('is-active', isCurrent);
        face.setAttribute('aria-hidden', isCurrent ? 'false' : 'true');
      });
      if (dom.modeDrumChassis) {
        dom.modeDrumChassis.querySelectorAll('.mode-drum-knurl').forEach(function (knurl) {
          knurl.classList.remove('is-scrolling-up', 'is-scrolling-down');
        });
      }
    }, 290);
  }

  function stepModeDrum(delta) {
    const idx = MODE_ORDER.indexOf(timer.state.mode);
    const nextIdx = idx === -1 ? 0 : (idx + delta + MODE_ORDER.length) % MODE_ORDER.length;
    const nextMode = MODE_ORDER[nextIdx];
    const dir = delta >= 0 ? 'up' : 'down';
    if (trySwitchMode(nextMode, dir)) {
      window.ChronoAudio.playCrownRatchet();
    }
  }

  function syncLiveStatusStrip() {
    const st = timer.state;
    const crownPos = satellite && typeof satellite.getCrownPosition === 'function'
      ? satellite.getCrownPosition()
      : 0;
    if (dom.crownModeBadge) {
      dom.crownModeBadge.hidden = true;
      dom.crownModeBadge.classList.remove('is-pos-1', 'is-pos-2');
    }
    if (dom.activeSubjectBadge) {
      dom.activeSubjectBadge.textContent = prefs.selectedSubject;
    }
    if (dom.activeModeBadge) {
      dom.activeModeBadge.textContent = MODE_LABELS[st.mode] || st.mode;
    }
    if (!dom.stageStatusStrip || !dom.activeStateLabel) return;

    let label = '대기 중';
    let isRunningCls = false;
    let isBreakCls = false;
    let isPausedCls = false;
    let isDemoCls = false;
    let isClockCls = false;

    if (demoActive) {
      label = '600× 시연 중';
      isDemoCls = true;
    } else if (st.mode === 'clock') {
      label = '실시간 시계';
      isClockCls = true;
    } else if (st.running) {
      isRunningCls = true;
      if (st.mode === 'stopwatch') {
        label = '측정 중';
      } else if (st.mode === 'pomodoro' && st.phase === 'break') {
        label = '휴식 진행 중';
        isBreakCls = true;
      } else {
        label = '집중 진행 중';
      }
    } else if (st.accumulatedMs > 0) {
      label = '일시정지';
      isPausedCls = true;
    }

    dom.activeStateLabel.textContent = label;
    dom.stageStatusStrip.classList.toggle('is-running', isRunningCls);
    dom.stageStatusStrip.classList.toggle('is-break', isBreakCls);
    dom.stageStatusStrip.classList.toggle('is-paused', isPausedCls);
    dom.stageStatusStrip.classList.toggle('is-demo', isDemoCls);
    dom.stageStatusStrip.classList.toggle('is-clock', isClockCls);
  }

  function toggleDemoMode() {
    demoActive = !demoActive;
    if (demoActive) {
      if (satellite && satellite.isCrownPulled()) {
        satellite.setCrownPulled(false, true);
      }
      demoEpochMs = Date.now();
      showToast('600× 시연 시작 · 더블 클릭으로 종료');
    } else {
      showToast('600× 시연을 종료했습니다');
    }
    syncWatchHint();
    syncLiveStatusStrip();
    syncMotivationLine();
  }

  function openGuideModal() {
    if (dom.guideModal) dom.guideModal.hidden = false;
  }

  function closeGuideModal() {
    if (dom.guideModal) dom.guideModal.hidden = true;
  }

  // 1.9.2: 용두 햅틱 — 돌릴 때 톱니 한 칸마다 짧은 틱, 뽑고 넣을 때 또렷한 딸깍, 끝에 닿으면 묵직하게
  let lastCrownHapticMs = 0;
  function crownHaptic(kind) {
    const now = (window.performance && performance.now) ? performance.now() : Date.now();
    if (kind === 'tick' && now - lastCrownHapticMs < 28) return;
    lastCrownHapticMs = now;
    try {
      if (window.CasperAndroid && typeof window.CasperAndroid.haptic === 'function') {
        window.CasperAndroid.haptic(kind);
        return;
      }
    } catch (e) { /* fall through to the web vibration API */ }
    try {
      if (navigator.vibrate) {
        const pattern = kind === 'tick' ? 6 : (kind === 'pull' ? [12, 36, 10] : (kind === 'limit' ? 24 : 14));
        navigator.vibrate(pattern);
      }
    } catch (e) { /* vibration unavailable */ }
  }

  // Dynamic Watch Caliber Mount (NO.1 PRO Satellite ↔ NO.2 JUMP Turret)
  let satellite = null;
  const watchCallbacks = {
    onCrownPullChange: function (pos) {
      if (pos > 0) {
        if (demoActive) {
          if (satellite) satellite.setCrownPosition(0, true);
          showToast('시연 모드에서는 용두 인출이 비활성화됩니다');
          return;
        }
        if (timer.state.running) {
          if (satellite) satellite.setCrownPosition(0, true);
          showToast('일시정지 후 용두로 조절하세요');
          return;
        }
        if (timer.state.mode === 'clock' || timer.state.mode === 'stopwatch') {
          if (satellite) satellite.setCrownPosition(0, true);
          showToast('포모도로·타이머에서 용두로 설정해요');
          return;
        }
        window.ChronoAudio.playCrownPull(true);
        crownHaptic('pull');
        markFeatureHintSeen('crown');
        if (pos === 1) {
          showToast('용두 1단 · ±1분');
        } else {
          showToast('용두 2단 · ±5분');
        }
      } else {
        window.ChronoAudio.playCrownPull(false);
        crownHaptic('push');
        showToast('용두 잠김');
      }
      syncWatchHint();
      syncLiveStatusStrip();
    },
    onCrownLockedAttempt: function () {
      const now = performance.now();
      if (now - lastLockedCrownToastMs < 1400) return;
      lastLockedCrownToastMs = now;
      if (demoActive) {
        showToast('시연 모드에서는 용두 조절이 비활성화됩니다');
      } else if (timer.state.running) {
        showToast('일시정지 후 용두로 조절하세요');
      } else if (timer.state.mode === 'clock' || timer.state.mode === 'stopwatch') {
        showToast('포모도로·타이머에서 용두로 설정해요');
      } else {
        showToast('용두를 눌러 뽑은 뒤 돌려요');
      }
    },
    onCrownStep: function (deltaMinutes) {
      if (demoActive) {
        showToast('시연 모드에서는 용두 조절이 비활성화됩니다');
        return;
      }
      if (timer.state.running) {
        showToast('일시정지 후 용두로 조절하세요');
        return;
      }
      const changed = timer.adjustMinutes(deltaMinutes);
      if (changed) {
        window.ChronoAudio.playCrownRatchet();
        crownHaptic('tick');
        persistTimerMinutes();
        syncTimerConfigUI();
      } else if (timer.state.mode === 'clock' || timer.state.mode === 'stopwatch') {
        showToast('포모도로·타이머에서 용두로 설정해요');
      } else {
        crownHaptic('limit');
      }
    },
    onDialClick: function () {
      if (document.body.classList.contains('is-standby') && timer.state.mode !== 'clock') {
        toggleTimerRun();
        showToast(timer.state.running ? '타이머 시작' : '타이머 일시정지', 1400);
      }
    },
    onDialDoubleClick: function () {
      toggleDemoMode();
    },
    onRepeaterActuate: function () {
      startHarmonicRepeaterSession('time', { withSlideSound: true });
    },
    onPusherStartStop: function () {
      if (window.ChronoAudio && typeof window.ChronoAudio.playChronoPusher === 'function') {
        window.ChronoAudio.playChronoPusher('start');
      }
      crownHaptic('pull');
      if (demoActive) {
        showToast('시연 모드에서는 크로노 푸셔가 비활성화됩니다', 1500);
        return;
      }
      if (timer.state.mode === 'clock') {
        showToast('시계 모드 · 타이머 모드에서 시작/정지', 1500);
        return;
      }
      toggleTimerRun();
      showToast(timer.state.running ? '크로노그래프 시작' : '크로노그래프 일시정지', 1400);
    },
    onPusherReset: function () {
      if (window.ChronoAudio && typeof window.ChronoAudio.playChronoPusher === 'function') {
        window.ChronoAudio.playChronoPusher('reset');
      }
      crownHaptic('limit');
      if (demoActive) {
        showToast('시연 모드에서는 크로노 푸셔가 비활성화됩니다', 1500);
        return;
      }
      if (timer.state.mode === 'clock') {
        showToast('시계 모드 · 크로노 초침 정위치', 1400);
        return;
      }
      if (timer.state.running) {
        showToast('2시 푸셔로 일시정지 후 4시 푸셔로 리셋하세요', 1700);
        return;
      }
      handleProtectedReset('크로노그래프 리셋');
    },
    onSlideRuleTick: function () {
      if (window.ChronoAudio && typeof window.ChronoAudio.playChronoPusher === 'function') {
        window.ChronoAudio.playChronoPusher('bezel');
      }
    }
  };

  let cbGovernorActive = false;
  let cbGovernorAngle = 0;
  let cbGovernorSpeed = 0;

  function stopHarmonicRepeaterSession() {
    if (window.ChronoAudio && typeof window.ChronoAudio.stopHarmonicRepeater === 'function') {
      window.ChronoAudio.stopHarmonicRepeater();
    }
    cbGovernorActive = false;
    setMusicDuckFactor(1.0, 260);
  }

  function startHarmonicRepeaterSession(mode, opts) {
    const o = opts || {};
    const audio = window.ChronoAudio;
    if (!audio || typeof audio.playHarmonicRepeater !== 'function') return false;

    // Clicking the slide lever while a manual 'time' repeater is already chiming cleanly cancels it
    if (mode === 'time' && typeof audio.isHarmonicRepeaterPlaying === 'function' && audio.isHarmonicRepeaterPlaying()) {
      stopHarmonicRepeaterSession();
      showToast('미니트 리피터 타종 중지', 1500);
      return false;
    }

    if (o.withSlideSound) {
      crownHaptic('pull');
      if (!prefs.mannerMode && typeof audio.playRepeaterSlide === 'function') {
        audio.playRepeaterSlide();
      }
    }

    const silentAudio = Boolean(prefs.mannerMode || o.silentAudio || (mode === 'complete' && prefs.alarmType === 'silent'));
    audio.playHarmonicRepeater({
      mode: mode === 'complete' ? 'complete' : 'time',
      date: o.date || new Date(),
      leadDelaySec: o.withSlideSound ? 0.22 : 0.04,
      silentAudio: silentAudio,
      onStart: function () {
        cbGovernorActive = true;
        if (!silentAudio) {
          setMusicDuckFactor(0.3, 160);
        }
      },
      onStrike: function (ev) {
        if (mountedCaliberId === 'cal-h' && satellite) {
          if (typeof satellite.strikeHammer === 'function') {
            satellite.strikeHammer(ev && ev.kind ? ev.kind : 'low');
          } else if (typeof satellite.triggerRepeater === 'function') {
            satellite.triggerRepeater({ strike: true, kind: ev && ev.kind ? ev.kind : 'low' });
          }
        }
      },
      onComplete: function () {
        cbGovernorActive = false;
        setMusicDuckFactor(1.0, 340);
      }
    });

    if (mode === 'time' && !o.silentToast) {
      if (prefs.mannerMode) {
        showToast('무음 모드 · 리피터 해머 & 원심 조속기 작동');
      } else {
        showToast('NO.8 HARMONIC 미니트 리피터 타종 중 (다시 누르면 중지)');
      }
    }
    return true;
  }

  const WATCH_ENGINES = {
    'cal-a': 'AlgebraWatchEngine',
    'cal-b': 'JumpWatchEngine',
    'cal-c': 'CycloidWatchEngine',
    'cal-d': 'DeltaWatchEngine',
    'cal-e': 'SatelliteEngine',
    'cal-f': 'SatelliteEngine',
    'cal-g': 'GeometryWatchEngine',
    'cal-h': 'HarmonicWatchEngine',
    'cal-i': 'SatelliteEngine',
    'cal-j': 'SatelliteEngine'
  };

  const CALIBER_META = {
    'cal-a': {
      title: 'NO.1 ALGEBRA',
      homage: 'CASPER · GOLDEN RATIO MOONPHASE'
    },
    'cal-b': {
      title: 'NO.2 BINARY',
      homage: 'CASPER · 0/1 JUMPING HOUR'
    },
    'cal-c': {
      title: 'NO.3 CYCLOID',
      homage: 'CASPER · DOUBLE RETROGRADE'
    },
    'cal-d': {
      title: 'NO.4 DELTA',
      homage: 'CASPER · SLIDE RULE CHRONOGRAPH'
    },
    'cal-e': {
      title: 'NO.5 ELLIPSE',
      homage: 'CASPER · SATELLITE ORBIT'
    },
    'cal-f': {
      title: 'NO.6 FRACTAL (설계 중)',
      homage: 'CASPER · SKELETON RECURSIVE'
    },
    'cal-g': {
      title: 'NO.7 GEOMETRY',
      homage: 'CASPER · BAUHAUS MINIMAL'
    },
    'cal-h': {
      title: 'NO.8 HARMONIC',
      homage: 'CASPER · MINUTE REPEATER'
    },
    'cal-i': {
      title: 'NO.9 INTEGRAL (설계 중)',
      homage: 'CASPER · LINEAR CUMULATIVE GAUGE'
    },
    'cal-j': {
      title: 'NO.10 JOULE (설계 중)',
      homage: 'CASPER · POWER RESERVE DYNAMOMETER'
    }
  };

  // 2.1.2: 시계마다 케이스 지름(마운트 폭 대비). 그림자 원 크기에 씀
  const CASE_DIAMETER = { 'cal-a': 0.823, 'cal-b': 0.841, 'cal-c': 0.847, 'cal-d': 0.81, 'cal-e': 0.81, 'cal-g': 0.786, 'cal-h': 0.798 };
  function mountActiveCaliber(caliberId, finishId) {
    const requestedId = Object.prototype.hasOwnProperty.call(WATCH_ENGINES, caliberId) ? caliberId : 'cal-b';
    const engineKey = WATCH_ENGINES[requestedId] || 'SatelliteEngine';
    const engineObj = (window[engineKey] && typeof window[engineKey].mount === 'function')
      ? window[engineKey]
      : window.SatelliteEngine;
    const targetId = (window[engineKey] && typeof window[engineKey].mount === 'function') ? requestedId : 'cal-e';

    if (mountedCaliberId !== targetId && engineObj) {
      stopHarmonicRepeaterSession();
      mountedCaliberId = targetId;
      if (typeof syncCasebackCaliber === 'function') syncCasebackCaliber(targetId);
      satellite = engineObj.mount(dom.satelliteMount, watchCallbacks);
      // 2.1.2: 그림자는 필터 대신 케이스 크기 원 하나로 (styles.css .satellite-mount::before)
      if (dom.satelliteMount) dom.satelliteMount.style.setProperty('--case-d', String(CASE_DIAMETER[targetId] || 0.82));
      const meta = CALIBER_META[targetId] || CALIBER_META['cal-e'];
      if (dom.brandTitle) {
        dom.brandTitle.textContent = meta.title;
      }
      if (dom.brandHomage) {
        dom.brandHomage.textContent = meta.homage;
      }
      lastTitleText = '';
    }
    if (satellite && typeof satellite.setFinish === 'function') {
      satellite.setFinish(finishId || 'steel');
    }
    if (satellite && typeof satellite.setModelLabel === 'function') {
      const calDef = window.CasperAtelier && typeof window.CasperAtelier.getCaliberDef === 'function'
        ? window.CasperAtelier.getCaliberDef(targetId)
        : null;
      satellite.setModelLabel(calDef ? calDef.name : 'NO.5 ELLIPSE');
    }
    if (dom.watchDesignBadge) {
      const inDesign = Boolean(
        window.CasperAtelier && typeof window.CasperAtelier.isCaliberInDesign === 'function' && window.CasperAtelier.isCaliberInDesign(targetId)
      );
      dom.watchDesignBadge.hidden = !inDesign;
    }
    syncLiveStatusStrip();
  }

  mountActiveCaliber('cal-b', 'steel');

  function persistTimerMinutes() {
    prefs.focusMinutes = timer.state.focusMinutes;
    prefs.breakMinutes = timer.state.breakMinutes;
    prefs.countdownMinutes = timer.state.countdownMinutes;
    window.ChronoStorage.savePrefs(prefs);
  }

  function triggerManualGong() {
    if (mountedCaliberId === 'cal-h') {
      if (satellite && typeof satellite.triggerRepeater === 'function') {
        satellite.triggerRepeater({ slide: true });
      }
      if (prefs.mannerMode && satellite) satellite.triggerVisualAlarm();
      const mode = timer.state.mode === 'clock' ? 'time' : 'complete';
      startHarmonicRepeaterSession(mode, { withSlideSound: true, silentToast: mode === 'complete' });
      if (mode === 'complete') {
        showToast(prefs.mannerMode ? '무음 모드 · 리피터 해머 & 원심 조속기 작동' : 'NO.8 HARMONIC 평면 공 타종');
      }
      return;
    }
    if (prefs.mannerMode) {
      if (satellite) satellite.triggerVisualAlarm();
      showToast('무음 모드 · 빛으로 알림 테스트');
      return;
    }
    if (timer.state.mode === 'clock') {
      window.ChronoAudio.playMinuteRepeaterDemo(new Date());
      showToast('미닛 리피터 타종 중');
    } else {
      window.ChronoAudio.strikeClassicGong('low', 0);
      window.ChronoAudio.strikeClassicGong('high', 0.24);
      showToast('클래식 공 타종');
    }
  }

  function syncModeUI(drumDir) {
    const mode = timer.state.mode;
    const isClock = mode === 'clock';
    if (!isClock) {
      lastNonClockMode = mode;
    }
    if (dom.chkDeskClockMode) dom.chkDeskClockMode.checked = isClock;
    if (dom.topbarDeskClockSwitch) dom.topbarDeskClockSwitch.classList.toggle('is-active', isClock);
    syncModeDrum(isClock ? lastNonClockMode : mode, drumDir);
    document.querySelectorAll('[data-action="set-mode"]').forEach(function (btn) {
      const nextActive = btn.getAttribute('data-mode') === mode;
      const wasActive = btn.classList.contains('is-active');
      btn.classList.toggle('is-active', nextActive);
      btn.setAttribute('aria-pressed', nextActive ? 'true' : 'false');
      if (wasActive && !nextActive) triggerRockerRebound(btn);
    });

    const isStopwatch = mode === 'stopwatch';
    const isPomodoro = mode === 'pomodoro';

    if ((isClock || isStopwatch) && satellite && satellite.isCrownPulled()) {
      satellite.setCrownPulled(false, true);
    }

    if (dom.timeConfigCard) dom.timeConfigCard.hidden = isClock || isStopwatch;
    if (dom.pomodoroPresetsRow) dom.pomodoroPresetsRow.hidden = !isPomodoro;
    if (dom.pomodoroOptionsRow) dom.pomodoroOptionsRow.hidden = !isPomodoro;
    if (dom.roundIndicator) dom.roundIndicator.hidden = !isPomodoro;

    if (dom.timeConfigTitle) {
      dom.timeConfigTitle.textContent = isPomodoro ? '포모도로 구성' : '타이머 목표 시간';
    }

    if (dom.btnToggle) dom.btnToggle.hidden = isClock;
    if (dom.btnReset) dom.btnReset.hidden = isClock;
    if (dom.podClockPlate) dom.podClockPlate.hidden = !isClock;

    syncWatchHint();
    syncTimerConfigUI();
    syncControlLabels();
    syncLiveStatusStrip();
    syncMotivationLine();
  }

  function getPomodoroPresets() {
    if (!Array.isArray(prefs.pomodoroPresets) || prefs.pomodoroPresets.length !== 3) {
      prefs.pomodoroPresets = [
        { focus: 15, break: 5 },
        { focus: 25, break: 5 },
        { focus: 50, break: 10 }
      ];
    }
    return prefs.pomodoroPresets;
  }

  function getActivePomodoroSlot() {
    const raw = Number(prefs.activePomodoroSlot);
    if (Number.isFinite(raw) && raw >= 0 && raw <= 2) return Math.round(raw);
    return 1;
  }

  function updateActivePomodoroSlot(focusMin, breakMin) {
    const presets = getPomodoroPresets();
    const slot = getActivePomodoroSlot();
    const f = Math.min(60, Math.max(1, Math.round(Number(focusMin) || 25)));
    const b = Math.min(30, Math.max(1, Math.round(Number(breakMin) || 5)));
    presets[slot] = { focus: f, break: b };
    prefs.pomodoroPresets = presets;
    prefs.activePomodoroSlot = slot;
    window.ChronoStorage.savePrefs(prefs);
  }

  function syncPomodoroPresetButtons() {
    const presets = getPomodoroPresets();
    const activeSlot = getActivePomodoroSlot();
    const st = timer.state;
    const syncContainer = function (root) {
      if (!root) return;
      root.querySelectorAll('[data-slot]').forEach(function (btn) {
        const idx = Number(btn.getAttribute('data-slot'));
        const p = presets[idx];
        if (!p) return;
        btn.setAttribute('data-focus', String(p.focus));
        btn.setAttribute('data-break', String(p.break));
        const valEl = btn.querySelector('.preset-slot-val');
        if (valEl && root === dom.pomodoroPresetsRow) {
          valEl.innerHTML = `${p.focus}<small>분</small>`;
          const tagEl = btn.querySelector('.preset-slot-tag');
          if (tagEl) tagEl.textContent = `휴식 ${p.break}분`;
          btn.setAttribute('aria-label', `집중 ${p.focus}분, 휴식 ${p.break}분`);
        } else if (valEl) {
          valEl.textContent = `${p.focus} / ${p.break}`;
        } else {
          btn.textContent = `${p.focus} / ${p.break}`;
        }
        const nextActive = (idx === activeSlot) && st.focusMinutes === p.focus && st.breakMinutes === p.break;
        const wasActive = btn.classList.contains('is-active');
        btn.classList.toggle('is-active', nextActive);
        btn.setAttribute('aria-pressed', String(nextActive));
        if (wasActive && !nextActive && btn.classList.contains('preset-btn')) {
          triggerRockerRebound(btn);
        }
      });
    };
    syncContainer(dom.pomodoroPresetsRow);
    syncContainer(dom.sheetPresetsPomo);
  }

  function syncTimerConfigUI() {
    const st = timer.state;
    const isPomo = st.mode === 'pomodoro';
    const isAdjustableMode = isPomo || st.mode === 'countdown';
    const hasOverride = st.overrideTargetMinutes !== null && (st.mode === 'countdown' || (isPomo && st.phase === 'focus'));
    const currentMins = hasOverride
      ? st.overrideTargetMinutes
      : (isPomo
        ? (st.phase === 'break' ? st.breakMinutes : st.focusMinutes)
        : st.countdownMinutes);
    const formattedMins = formatMinutesKo(currentMins);

    if (dom.roundIndicator) {
      const phaseTxt = st.phase === 'break' ? '휴식' : '집중';
      dom.roundIndicator.textContent = `라운드 #${st.round} (${phaseTxt})`;
    }
    if (dom.timeConfigCard) {
      dom.timeConfigCard.classList.toggle('is-pomo', isPomo);
      dom.timeConfigCard.classList.toggle('is-detail-open', !isPomo || presetDetailOpen);
      dom.timeConfigCard.querySelectorAll('#pomodoroPresetsRow .preset-btn').forEach(function (btn) {
        btn.setAttribute('aria-expanded', String(isPomo && presetDetailOpen && btn.classList.contains('is-active')));
      });
    }
    if (dom.fineTuneBreakRow) {
      dom.fineTuneBreakRow.hidden = !isPomo;
    }
    if (dom.fineTuneFocusLabel) {
      dom.fineTuneFocusLabel.hidden = !isPomo;
    }
    if (dom.fineTuneRow) {
      dom.fineTuneRow.classList.toggle('is-no-label', !isPomo);
    }
    if (dom.configMinutesDisplay && isAdjustableMode) {
      dom.configMinutesDisplay.textContent = isPomo ? formatMinutesKo(st.focusMinutes) : formattedMins;
    }
    if (dom.configBreakDisplay && isPomo) {
      dom.configBreakDisplay.textContent = formatMinutesKo(st.breakMinutes);
    }
    syncPomodoroPresetButtons();
    syncQuickTimeWheelUI();
    if (dom.btnQuickTime) {
      dom.btnQuickTime.hidden = false;
      dom.btnQuickTime.classList.toggle('is-mode-hidden', !isAdjustableMode);
      dom.btnQuickTime.disabled = !isAdjustableMode || Boolean(st.running);
      dom.btnQuickTime.classList.toggle('is-disabled', Boolean(st.running));
      dom.btnQuickTime.tabIndex = isAdjustableMode ? 0 : -1;
      dom.btnQuickTime.setAttribute('aria-hidden', String(!isAdjustableMode));
      dom.btnQuickTime.setAttribute('aria-label', st.running
        ? `현재 목표 ${formattedMins} (실행 중 변경 불가)`
        : `목표 시간 ${formattedMins} 빠르게 변경`);
    }
    if (dom.digitalReadout) {
      const canTap = isAdjustableMode && !st.running;
      dom.digitalReadout.classList.toggle('is-tappable', canTap);
      dom.digitalReadout.tabIndex = canTap ? 0 : -1;
      dom.digitalReadout.setAttribute('aria-label', canTap ? `목표 시간 ${formattedMins}, 눌러서 설정` : '남은 시간');
    }
    if (dom.quickTimeLabel && isAdjustableMode) {
      dom.quickTimeLabel.textContent = formattedMins;
    }
    if (dom.pomoCycleMeta) {
      const isPomo = st.mode === 'pomodoro';
      dom.pomoCycleMeta.hidden = false;
      dom.pomoCycleMeta.classList.toggle('is-mode-hidden', !isPomo);
      dom.pomoCycleMeta.setAttribute('aria-hidden', String(!isPomo));
      dom.pomoCycleMeta.tabIndex = isPomo ? 0 : -1;
      dom.pomoCycleMeta.disabled = !isPomo || Boolean(st.running);
      if (isPomo) {
        const focusM = hasOverride ? st.overrideTargetMinutes : st.focusMinutes;
        const breakM = st.breakMinutes;
        if (dom.pomoMetaFocus) {
          dom.pomoMetaFocus.textContent = `집중 ${formatMinutesKo(focusM)}`;
          dom.pomoMetaFocus.classList.toggle('is-current', st.phase !== 'break');
        }
        if (dom.pomoMetaBreak) {
          dom.pomoMetaBreak.textContent = `휴식 ${formatMinutesKo(breakM)}`;
          dom.pomoMetaBreak.classList.toggle('is-current', st.phase === 'break');
        }
        dom.pomoCycleMeta.setAttribute(
          'aria-label',
          `포모도로 집중 ${formatMinutesKo(focusM)}, 휴식 ${formatMinutesKo(breakM)} (눌러서 변경)`
        );
      }
    }
    syncPomodoroPresetButtons();
  }

  function syncControlLabels() {
    const st = timer.state;
    let label = '집중 시작';
    if (st.running) {
      label = '일시정지';
    } else if (st.accumulatedMs > 0) {
      label = '계속하기';
    } else if (st.mode === 'pomodoro' && st.phase === 'break') {
      label = '휴식 시작';
    } else if (st.mode === 'stopwatch') {
      label = '스톱워치 시작';
    } else if (st.mode === 'countdown') {
      label = '타이머 시작';
    }

    if (dom.btnToggle) {
      const ico = st.running
        ? '<svg class="ctrl-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="3.6" height="14" rx="1.2"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.2"/></svg>'
        : '<svg class="ctrl-ico" viewBox="0 0 24 24" aria-hidden="true"><path transform="translate(-1 0)" d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10-6.4c.6-.4.6-1.3 0-1.7l-10-6.4C8.9 4.3 8 4.8 8 5.6z"/></svg>';
      if (dom.btnToggle.dataset.ico !== String(st.running)) {
        dom.btnToggle.innerHTML = ico;
        dom.btnToggle.dataset.ico = String(st.running);
      }
      dom.btnToggle.setAttribute('aria-label', label);
      dom.btnToggle.title = label;
      dom.btnToggle.classList.add('is-icon');
      dom.btnToggle.classList.toggle('is-running', st.running);
    }
    if (dom.btnStandbyToggle) {
      dom.btnStandbyToggle.hidden = st.mode === 'clock';
      dom.btnStandbyToggle.textContent = st.running ? '일시정지' : '시작';
    }
    const sbPlay = document.getElementById('btnStandbyPlay');
    if (sbPlay) {
      sbPlay.hidden = st.mode === 'clock';
      if (sbPlay.dataset.ico !== String(st.running)) {
        sbPlay.innerHTML = st.running
          ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5.5" width="3.4" height="13" rx="1.1"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1.1"/></svg>'
          : '<svg viewBox="0 0 24 24" aria-hidden="true"><path transform="translate(-0.8 0)" d="M8.5 6.1v11.8c0 .75.82 1.2 1.46.8l9.2-5.9c.58-.37.58-1.22 0-1.6l-9.2-5.9c-.64-.4-1.46.05-1.46.8z"/></svg>';
        sbPlay.dataset.ico = String(st.running);
      }
      sbPlay.setAttribute('aria-label', st.running ? '일시정지' : '계속하기');
    }
    // 1.10.4: 스탠바이 왼쪽 버튼 — 타이머 모드에선 정지(■, 누르면 자동 보관), 데스크 시계에선 대기 보드로
    const sbExit = dom.btnStandbyExit || document.getElementById('btnStandbyExit');
    if (sbExit) {
      // 2.1.1: 모양은 예전 '대기 보드로 돌아가기' 아이콘으로 통일(동작은 그대로: 타이머 모드에선 자동 보관 후 대기 화면으로)
      const exitIco = 'board';
      const exitKey = st.mode === 'clock' ? 'board-clock' : 'board-archive';
      if (sbExit.dataset.ico !== exitKey) {
        sbExit.innerHTML = exitIco === 'stop'
          ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2.2"/></svg>'
          : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9.5 4.5v15"/><path d="M16 12h-4"/><path d="M13.5 9.8 11.3 12l2.2 2.2"/></svg>';
        sbExit.dataset.ico = exitKey;
        sbExit.classList.toggle('is-stop', false);
        const exitLabel = exitKey === 'board-archive' ? '대기 화면으로 · 지금까지 보관' : '대기 보드로 돌아가기';
        sbExit.setAttribute('aria-label', exitLabel);
        sbExit.title = exitLabel;
      }
    }
    const sbMode = document.getElementById('btnStandbyMode');
    if (sbMode) {
      sbMode.hidden = st.mode === 'clock';
      const modeIcons = {
        clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v4.8l3.2 1.8"/></svg>',
        pomodoro: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.2" r="7.4"/><path d="M12 5.8c0-1.6 1-2.8 2.4-3.3"/><path d="M9.4 6.2c1.4-.9 3.8-.9 5.2 0"/><path d="M12 9.4v3.8l2.6 1.5"/></svg>',
        countdown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 4.5h9.6"/><path d="M7.2 19.5h9.6"/><path d="M8.4 4.5v3.2c0 1.8 1.6 3.1 3.6 4.3-2 1.2-3.6 2.5-3.6 4.3v3.2"/><path d="M15.6 4.5v3.2c0 1.8-1.6 3.1-3.6 4.3 2 1.2 3.6 2.5 3.6 4.3v3.2"/></svg>',
        stopwatch: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.8 3.2h4.4"/><path d="M12 3.2v2.4"/><path d="M17.8 7.4l1.3-1.3"/><circle cx="12" cy="13.2" r="7.6"/><path d="M12 13.2l3-3"/></svg>'
      };
      const modeNames = {
        clock: '데스크 시계',
        pomodoro: '포모도로',
        countdown: '타이머',
        stopwatch: '스톱워치'
      };
      if (sbMode.dataset.mode !== st.mode) {
        sbMode.innerHTML = modeIcons[st.mode] || modeIcons.pomodoro;
        sbMode.dataset.mode = st.mode;
      }
      const modeLabel = modeNames[st.mode] || '모드';
      sbMode.setAttribute('aria-label', `모드 변경 (현재: ${modeLabel})`);
      sbMode.title = `모드: ${modeLabel} (눌러서 변경)`;
    }
    const isSw = st.mode === 'stopwatch';
    if (dom.btnSaveStopwatch) {
      dom.btnSaveStopwatch.hidden = true;
      dom.btnSaveStopwatch.classList.add('is-collapsed');
      dom.btnSaveStopwatch.setAttribute('aria-hidden', 'true');
      dom.btnSaveStopwatch.tabIndex = -1;
      dom.btnSaveStopwatch.disabled = true;
    }
    const elapsedNow = timer.getElapsedMs(Date.now());
    const showArchiveLabel = !isSw && canArchiveCurrentMode() && elapsedNow > 0;
    if (dom.btnReset) {
      dom.btnReset.hidden = isSw;
      dom.btnReset.textContent = showArchiveLabel ? '여기까지 보관' : '리셋';
      dom.btnReset.classList.toggle('is-archive-ready', showArchiveLabel);
    }
    if (dom.podDiscardRow) {
      dom.podDiscardRow.hidden = !(st.mode !== 'clock' && !isSw && elapsedNow > 0);
    }
    syncLiveStatusStrip();
    syncSwUpdateBanner();
  }

  function renderSubjects() {
    syncLiveStatusStrip();
    const canDelete = prefs.subjects.length > 1;
    const htmlBack = prefs.subjects.map(function (sub) {
      const isAct = sub === prefs.selectedSubject;
      const safe = escapeHtml(sub);
      const delBtn = canDelete
        ? `<button type="button" class="subject-chip-del" data-action="delete-subject" data-subject="${safe}" aria-label="${safe} 삭제" title="${safe} 삭제">×</button>`
        : '';
      return `<div class="subject-chip has-del${isAct ? ' is-active' : ''}" role="button" tabindex="0" data-action="select-subject" data-subject="${safe}"><span class="subject-chip-name">${safe}</span>${delBtn}</div>`;
    }).join('');
    if (dom.subjectChips) {
      dom.subjectChips.innerHTML = '<span class="subject-slider back-subject-slider" aria-hidden="true"></span>' + htmlBack;
      moveBackSubjectSlider(dom.subjectChips.querySelector('.subject-chip.is-active'), true);
      bindBackSubjectSlider();
    }
    if (dom.quickSubjectChips) {
      dom.quickSubjectChips.innerHTML = '<span class="subject-slider" aria-hidden="true"></span>' + prefs.subjects.map(function (sub) {
        const isAct = sub === prefs.selectedSubject;
        const safe = escapeHtml(sub);
        return `<button type="button" class="subject-chip${isAct ? ' is-active' : ''}" data-action="select-subject-quick" data-subject="${safe}">${safe}</button>`;
      }).join('');
      moveSubjectSlider(dom.quickSubjectChips.querySelector('.subject-chip.is-active'), true);
    }
  }

  // B-3 & B-5: Front Motivation One-Liner + Desktop Summary (reuses Storage & Atelier snapshots!)
  function syncMotivationLine(precomputedSummary, precomputedSnap) {
    const logs = window.ChronoStorage.loadLogs();
    const summary = precomputedSummary || window.ChronoStorage.getStatsSummary(logs);
    const snap = precomputedSnap || (window.CasperAtelier
      ? window.CasperAtelier.computeAtelierSnapshot(logs, atelierState, window.ChronoStorage.getLifetimeMinutes())
      : null);
    const fmt = (window.CasperAtelier && window.CasperAtelier.formatMinutesShortKo) || formatMinutesKo;
    const todaySecs = summary.todaySeconds != null ? summary.todaySeconds : (summary.todayMinutes || 0) * 60;
    const todayText = formatSecondsKo(todaySecs);

    if (dom.deskTodayMinutes) dom.deskTodayMinutes.textContent = todayText;
    if (dom.deskTodaySessions) dom.deskTodaySessions.textContent = `${summary.todaySessions || 0}회`;

    let line = '';
    if (demoActive) {
      line = '600× 기계식 고속 시연 중 · 다이얼 더블 클릭 종료';
    } else if (snap) {
      const todayPart = todaySecs > 0 ? `오늘 ${todayText}` : '첫 세션을 시작해 보세요';
      if (snap.allProjectsComplete) {
        line = `${todayPart} · 공방 전 칼리버 완성`;
      } else if (snap.readyPart) {
        const prefix = todaySecs > 0 ? `오늘 ${todayText}` : '오늘 0분';
        line = `${prefix} · ${snap.readyPart.name} 획득`;
      } else if (snap.machiningPart) {
        line = `${todayPart} · ${snap.machiningPart.name}까지 ${fmt(snap.machiningPart.remainingMinutes)} 남음`;
      } else {
        line = todayPart;
      }

      if (dom.deskAtelierLabel && dom.deskAtelierBarFill) {
        if (snap.allProjectsComplete) {
          dom.deskAtelierLabel.textContent = '공방 10종 칼리버(NO.1~NO.10) 조립 완료';
          dom.deskAtelierBarFill.style.width = '100%';
        } else {
          // v1.8: 게이지 = 아직 시간이 안 찬 다음 부품까지 남은 시간 (전체 칼리버 순서 기준)
          const parts = [];
          Object.keys(snap.projects || {}).forEach(function (k) {
            const pr = snap.projects[k];
            if (pr && Array.isArray(pr.parts)) pr.parts.forEach(function (pt) { parts.push(pt); });
          });
          const lifeMins = (snap.metrics && Number(snap.metrics.totalMinutes)) || Number(window.ChronoStorage.getLifetimeMinutes()) || 0;
          const target = parts.find(function (pt) { return pt && pt.status !== 'assembled' && pt.cumMinutes > lifeMins; }) || null;
          const remain = target ? Math.max(0, Math.ceil(target.cumMinutes - lifeMins)) : 0;
          if (target && remain > 0) {
            const step = Math.max(1, target.stepMinutes);
            const pct = Math.max(0, Math.min(100, Math.round(((step - Math.min(step, remain)) / step) * 100)));
            dom.deskAtelierLabel.textContent = `${target.name}까지 ${fmt(remain)} 남음`;
            dom.deskAtelierBarFill.style.width = `${pct}%`;
          } else if (snap.readyPart) {
            dom.deskAtelierLabel.textContent = `${snap.readyPart.name} 획득 · 조립 대기`;
            dom.deskAtelierBarFill.style.width = '100%';
          } else if (target) {
            dom.deskAtelierLabel.textContent = `${target.name} 획득 가능`;
            dom.deskAtelierBarFill.style.width = '100%';
          }
        }
      }
    } else {
      line = todayMins > 0 ? `오늘 ${formatMinutesKo(todayMins)} 집중` : '첫 세션을 시작해 보세요';
    }

    if (dom.statusLine) {
      dom.statusLine.textContent = line;
    }
  }

  // v1.8: 스탠바이 시간 아래 = 종 아이콘 · 오전/오후 · 타이머가 끝나는 시각
  let lastEndTimeKey = '';
  function syncStandbyEndTime(snap, nowMs) {
    const box = document.getElementById('standbyEndTime');
    if (!box) return;
    const show = Boolean(snap && snap.isCountdown) && !demoActive && Number(snap.remainingMs) > 0;
    if (!show) {
      if (!box.hidden) { box.hidden = true; lastEndTimeKey = ''; }
      return;
    }
    const end = new Date(nowMs + Number(snap.remainingMs));
    const h24 = end.getHours();
    const ampm = h24 < 12 ? '오전' : '오후';
    const h12 = (h24 % 12) || 12;
    const clock = h12 + ':' + String(end.getMinutes()).padStart(2, '0');
    const key = ampm + clock;
    if (key !== lastEndTimeKey) {
      lastEndTimeKey = key;
      const a = document.getElementById('standbyEndAmPm');
      const c = document.getElementById('standbyEndClock');
      if (a) a.textContent = ampm;
      if (c) c.textContent = clock;
      box.setAttribute('aria-label', '끝나는 시각 ' + ampm + ' ' + clock);
    }
    if (box.hidden) box.hidden = false;
  }

  function syncPhaseBadge(snap) {
    if (!dom.phaseBadge || !snap) return;
    const key = `${demoActive}:${snap.mode}:${snap.phase}:${snap.round}:${snap.running}`;
    if (key === lastPhaseKey) return;
    lastPhaseKey = key;

    let label = '집중 #1';
    let isBreak = false;
    if (demoActive) {
      label = '600× 시연';
    } else if (snap.mode === 'pomodoro') {
      isBreak = snap.phase === 'break';
      label = isBreak ? `휴식 #${snap.round}` : `집중 #${snap.round}`;
    } else if (snap.mode === 'countdown') {
      label = '타이머';
    } else if (snap.mode === 'stopwatch') {
      label = '스톱워치';
    } else if (snap.mode === 'clock') {
      label = '데스크 시계';
    }
    dom.phaseBadge.textContent = label;
    dom.phaseBadge.classList.toggle('is-break', isBreak);
    dom.phaseBadge.classList.toggle('is-running', Boolean(snap.running) && !demoActive);
  }

  // 1.10.4: 세션 저장 일시 — '11월 30일 (일) 오후 8:49' (올해가 아니면 연도도)
  function formatSavedAtKo(ms) {
    const d = new Date(Number(ms) || Date.now());
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const h = d.getHours();
    const ampm = h < 12 ? '오전' : '오후';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    const mm = String(d.getMinutes()).padStart(2, '0');
    const yearTxt = d.getFullYear() !== new Date().getFullYear() ? `${d.getFullYear()}년 ` : '';
    return `${yearTxt}${d.getMonth() + 1}월 ${d.getDate()}일 (${days[d.getDay()]}) ${ampm} ${h12}:${mm}`;
  }

  // 2.1.1: 기록 탭 '오늘의 순공 시간' — 합계, 어제와 비교, 하루 타임라인, 첫 시작·가장 긴 집중·마지막
  function formatClockKo(ms) {
    const d = new Date(ms);
    const h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    return `${h < 12 ? '오전' : '오후'} ${h % 12 === 0 ? 12 : h % 12}:${m}`;
  }

  function renderTodayDetail(logs, summary, todaySecs) {
    const deltaEl = document.getElementById('todayDelta');
    const lineEl = document.getElementById('todayTimeline');
    const factsEl = document.getElementById('todayFacts');
    const now = Date.now();
    const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
    const startMs = dayStart.getTime();
    const endMs = startMs + 86400000;

    const sessions = (logs || []).filter(function (it) {
      return it && !it.isSummary && Number(it.endedAt) >= startMs && Number(it.endedAt) < endMs;
    }).map(function (it) {
      const secs = it.seconds != null ? Math.max(0, Number(it.seconds) || 0) : Math.max(0, (Number(it.minutes) || 0) * 60);
      const end = Number(it.endedAt);
      return { start: Math.max(startMs, end - secs * 1000), end: end, secs: secs, subject: it.subject || '' };
    }).filter(function (x) { return x.secs > 0; }).sort(function (a, b) { return a.start - b.start; });

    if (deltaEl) {
      const last7 = summary.last7 || [];
      const y = last7.length >= 2 ? last7[last7.length - 2] : null;
      const ySecs = y ? (y.seconds != null ? y.seconds : (y.minutes || 0) * 60) : 0;
      const diff = todaySecs - ySecs;
      if (ySecs > 0 && Math.abs(diff) >= 60) {
        deltaEl.hidden = false;
        deltaEl.textContent = `어제보다 ${formatSecondsKo(Math.abs(diff))} ${diff > 0 ? '더' : '덜'}`;
        deltaEl.classList.toggle('is-up', diff > 0);
      } else {
        deltaEl.hidden = true;
        deltaEl.textContent = '';
      }
    }

    if (lineEl) {
      if (!sessions.length) {
        lineEl.hidden = true;
        lineEl.innerHTML = '';
      } else {
        lineEl.hidden = false;
        const firstH = new Date(sessions[0].start).getHours();
        const lastEnd = Math.max(sessions[sessions.length - 1].end, now);
        let fromH = firstH;
        let toH = Math.min(24, Math.ceil((lastEnd - startMs) / 3600000));
        if (toH - fromH < 6) { toH = Math.min(24, fromH + 6); fromH = Math.max(0, toH - 6); }
        const from = startMs + fromH * 3600000;
        const span = (toH - fromH) * 3600000;
        const pct = function (ms) { return Math.max(0, Math.min(100, ((ms - from) / span) * 100)); };
        const blocks = sessions.map(function (x) {
          const l = pct(x.start);
          const w = Math.max(0.9, pct(x.end) - l);
          return `<span class="today-block" style="left:${l.toFixed(2)}%;width:${w.toFixed(2)}%"></span>`;
        }).join('');
        const nowMark = (now >= from && now <= from + span) ? `<span class="today-now" style="left:${pct(now).toFixed(2)}%"></span>` : '';
        const hourLabel = function (hh) { const h12 = hh % 12 === 0 ? 12 : hh % 12; return `${hh < 12 || hh === 24 ? '오전' : '오후'} ${h12}시`; };
        const midH = Math.round((fromH + toH) / 2);
        lineEl.innerHTML = `<div class="today-track">${blocks}${nowMark}</div>` +
          `<div class="today-scale"><span>${hourLabel(fromH)}</span><span>${hourLabel(midH)}</span><span>${hourLabel(toH)}</span></div>`;
      }
    }

    if (factsEl) {
      if (!sessions.length) {
        factsEl.innerHTML = `<p class="today-empty">${todaySecs > 0 ? '짧은 자투리 시간이 모였어요' : '아직 오늘 기록이 없어요'}</p>`;
      } else {
        const longest = sessions.reduce(function (a, b) { return b.secs > a.secs ? b : a; });
        const facts = [
          ['시작 시간', formatClockKo(sessions[0].start)],
          ['가장 긴 집중', formatSecondsKo(longest.secs)],
          ['마지막 기록', formatClockKo(sessions[sessions.length - 1].end)]
        ];
        factsEl.innerHTML = facts.map(function (f) {
          return `<div class="today-fact"><span>${escapeHtml(f[0])}</span><strong>${escapeHtml(f[1])}</strong></div>`;
        }).join('');
      }
    }
  }

  function renderLogsAndStats() {
    const logs = window.ChronoStorage.loadLogs();
    const summary = window.ChronoStorage.getStatsSummary(logs);

    const todaySecs = summary.todaySeconds != null ? summary.todaySeconds : (summary.todayMinutes || 0) * 60;
    if (dom.statTodayMinutes) {
      dom.statTodayMinutes.textContent = formatSecondsKo(todaySecs);
    }
    renderTodayDetail(logs, summary, todaySecs);

    // 2.1.1: 이번주(월~일) 순공 시간 — 지난 7일 데이터에서 이번 주 날만 골라 채우고, 아직 안 온 날은 비워 둔다
    if (dom.heatmapGrid) {
      const byKey = {};
      (summary.last7 || []).forEach(function (day) { byKey[day.dateKey] = day; });
      const keyOf = function (d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
      const today = new Date(); today.setHours(12, 0, 0, 0);
      const todayKey = keyOf(today);
      const monday = new Date(today.getTime() - ((today.getDay() + 6) % 7) * 86400000);
      const names = ['월', '화', '수', '목', '금', '토', '일'];
      let weekSecs = 0;
      dom.heatmapGrid.innerHTML = names.map(function (nm, i) {
        const d = new Date(monday.getTime() + i * 86400000);
        const dk = keyOf(d);
        const isToday = dk === todayKey;
        const isFuture = d.getTime() > today.getTime() && !isToday;
        const day = byKey[dk];
        const daySecs = day ? (day.seconds != null ? day.seconds : (day.minutes || 0) * 60) : 0;
        if (!isFuture) weekSecs += daySecs;
        const level = day ? day.level : 0;
        const mins = Math.floor(daySecs / 60);
        const numLabel = mins > 0 ? `${mins}` : (daySecs > 0 ? `${daySecs}s` : '');
        const titleAttr = escapeHtml(`${dk}: ${formatSecondsKo(daySecs)}`);
        return [
          `<div class="heat-cell${isToday ? ' is-today' : ''}${isFuture ? ' is-future' : ''}" title="${titleAttr}"${isFuture ? '' : ` data-heat-date="${escapeHtml(dk)}" data-heat-secs="${daySecs}"`}>`,
          `  <div class="heat-box lvl-${level}">${escapeHtml(numLabel)}</div>`,
          `  <span class="heat-day">${escapeHtml(isToday ? '오늘' : nm)}</span>`,
          '</div>'
        ].join('');
      }).join('');
      const wt = document.getElementById('weekTotal');
      if (wt) wt.textContent = weekSecs > 0 ? formatSecondsKo(weekSecs) : '';
    }

    // Today's subject breakdown bars
    if (dom.subjectBars) {
      if (summary.subjectShares.length === 0) {
        dom.subjectBars.innerHTML = '';
        const subWrap = dom.subjectBars.closest('.today-subjects');
        if (subWrap) subWrap.hidden = true;
      } else {
        const subWrap2 = dom.subjectBars.closest('.today-subjects');
        if (subWrap2) subWrap2.hidden = false;
        dom.subjectBars.innerHTML = summary.subjectShares.map(function (item) {
          const itemSecs = item.seconds != null ? item.seconds : (item.minutes || 0) * 60;
          return [
            '<div class="sub-bar-item">',
            '  <div class="sub-bar-meta">',
            `    <span>${escapeHtml(item.name)}</span>`,
            `    <span>${escapeHtml(formatSecondsKo(itemSecs))} (${item.pct}%)</span>`,
            '  </div>',
            '  <div class="sub-bar-track">',
            `    <div class="sub-bar-fill" style="width:${Math.max(4, item.pct)}%"></div>`,
            '  </div>',
            '</div>'
          ].join('');
        }).join('');
      }
    }

    // 1.9.0: CASPER'S VAULT header (lifetime, never decreases)
    const vaultTotalEl = document.getElementById('vaultTotal');
    if (vaultTotalEl && typeof window.ChronoStorage.getLifetimeMinutes === 'function') {
      const lm = window.ChronoStorage.getLifetimeMinutes();
      const vh = Math.floor(lm / 60);
      const vm = lm % 60;
      vaultTotalEl.textContent = vh > 0 ? (vm > 0 ? `${vh}시간 ${vm}분` : `${vh}시간`) : `${vm}분`;
    }

    // 1.9.0: today's pocket + 24h restore rows above the log list
    let extraRowsHtml = '';
    const pocketInfo = typeof window.ChronoStorage.getPocketInfo === 'function' ? window.ChronoStorage.getPocketInfo(Date.now()) : null;
    const pocketSecs = pocketInfo ? pocketInfo.seconds : (typeof window.ChronoStorage.getPocketSeconds === 'function' ? window.ChronoStorage.getPocketSeconds(Date.now()) : 0);
    if (pocketSecs > 0) {
      extraRowsHtml += [
        '<div class="log-row is-pocket">',
        '  <div class="log-main"><div class="log-top">',
        `    <span class="log-tag">오늘 주머니</span><span>${escapeHtml(formatSecondsKo(pocketSecs))}</span>`,
        '    <span class="log-time">1분이 모이면 기록으로 옮겨져요</span>',
        '  </div>',
        pocketInfo ? `  <div class="log-saved-at">${escapeHtml(formatSavedAtKo(pocketInfo.endedAt))} 마지막 저장</div>` : '',
        '  </div>',
        '</div>'
      ].join('');
    }
    const discardedList = typeof window.ChronoStorage.loadDiscarded === 'function' ? window.ChronoStorage.loadDiscarded(Date.now()) : [];
    discardedList.forEach(function (d) {
      extraRowsHtml += [
        '<div class="log-row is-restore">',
        '  <div class="log-main"><div class="log-top">',
        `    <span class="log-tag">${escapeHtml(d.subject)}</span><span>${escapeHtml(formatGentleKo(d.seconds))}</span>`,
        '    <span class="log-time">보관하지 않은 시간 · 24시간 안에 되살릴 수 있어요</span>',
        '  </div></div>',
        `  <button type="button" class="log-restore-btn" data-action="restore-discarded" data-discard-id="${escapeHtml(d.id)}">되살리기</button>`,
        '</div>'
      ].join('');
    });

    // Recent session log list
    if (dom.recentLogsList) {
      if (logs.length === 0 && extraRowsHtml) {
        dom.recentLogsList.innerHTML = extraRowsHtml;
      } else if (logs.length === 0) {
        dom.recentLogsList.innerHTML = '<div class="empty-note">타이머를 완주하거나 순공 기록을 저장하면 여기에 차곡차곡 쌓입니다.</div>';
      } else {
        dom.recentLogsList.innerHTML = extraRowsHtml + logs.slice(0, 25).map(function (item) {
          const modeTxt = MODE_LABELS[item.mode] || item.mode;
          const savedAtTxt = formatSavedAtKo(item.endedAt);
          const memoHtml = item.memo
            ? `<div class="log-memo">${escapeHtml(item.memo)}</div>`
            : '';
          return [
            '<div class="log-row">',
            '  <div class="log-main">',
            '    <div class="log-top">',
            `      <span class="log-tag">${escapeHtml(item.subject)}</span>`,
            `      <span>${escapeHtml(formatLogDurationKo(item))}</span>`,
            `      <span class="log-time">${escapeHtml(modeTxt)}</span>`,
            '    </div>',
            `    <div class="log-saved-at">${escapeHtml(savedAtTxt)} 저장</div>`,
            memoHtml,
            '  </div>',
            `  <button type="button" class="log-del-btn" data-action="delete-log" data-log-id="${escapeHtml(item.id)}" aria-label="기록 삭제">삭제</button>`,
            '</div>'
          ].join('');
        }).join('');
      }
    }
    renderAtelier();
  }

  // ======================================================================
  // v1.9.1: 작업대 열 칸 (Calibre 컬렉션 대체) — 칸 상태 5종 · i 조립 상태 · 천 걷기
  // ======================================================================
  const WB_SEEN_KEY = 'no1_pro_workbench_v1';
  let wbSeen = null;
  let wbSheet = { mode: null, calId: null };
  let wbRevealTimer = null;
  let lastAtelierSnap = null;

  const WB_CASPER = {
    locked: function (pins) {
      return pins === 0
        ? '이 칸은 마지막에 열어요. 나머지 아홉 개가 열쇠가 되어 줄 거예요.'
        : `핀이 ${pins}개 맞춰졌어요. 시계 하나를 완성할 때마다 하나씩 딸깍 들어가요.`;
    },
    covered: function () { return '아직은 덮어 둘게요. 지금 손에 든 것 하나면 충분하니까요.'; },
    next: function () { return '곧 이 천을 걷을 거예요. 서두를 필요는 없어요.'; },
    current: function () { return '당신이 가져온 5분 조각들, 여기 하나씩 끼워 두고 있어요.'; },
    done: function () { return '실패라고 부르던 조각들로 맞춘 시계예요. 정확하게 가고 있죠.'; },
    first: function () { return '두 번째 칸부터 시작해요. 첫 시계는 30분이면 충분해요.'; },
    unlock: function () { return '아홉 개가 모두 제자리를 찾았어요. 이 자물쇠, 같이 열어 볼까요?'; }
  };
  const WB_STATE_LABEL = { locked: '잠김', covered: '기다리는 중', next: '곧 열림', current: '작업 중', done: '완성' };

  function loadWbSeen() {
    try {
      const raw = window.localStorage.getItem(WB_SEEN_KEY);
      const o = raw ? JSON.parse(raw) : null;
      if (o && Array.isArray(o.revealed)) return o;
    } catch (e) { /* storage unavailable */ }
    return null;
  }
  function saveWbSeen() {
    try { window.localStorage.setItem(WB_SEEN_KEY, JSON.stringify(wbSeen)); } catch (e) { /* ignore */ }
  }

  function wbNoLabel(c) {
    return c.num ? 'NO.' + parseInt(c.num, 10) : c.letter;
  }
  function wbShortName(c) {
    return String(c.name).replace(/^NO\.\s*\d+\s*/i, '');
  }

  function computeWorkbench(snap) {
    const order = snap.calibers.slice().sort(function (a, b) { return a.startMinutes - b.startMinutes; }).map(function (c) { return c.id; });
    const pins = snap.calibers.filter(function (c) { return c.id !== 'cal-a' && c.completed; }).length;
    const map = {};
    snap.calibers.forEach(function (c) {
      let st;
      if (c.completed) st = 'done';
      else if (c.isCurrentProject) st = 'current';
      else if (c.id === 'cal-a') st = 'locked';
      else st = 'covered';
      map[c.id] = { c: c, st: st, pins: pins, pct: c.completed ? 100 : Math.max(0, Math.min(100, c.buildPct || 0)), veiled: false };
    });
    const cur = order.find(function (id) { return map[id].st === 'current'; });
    if (cur && map[cur].pct >= 80) {
      const nx = order[order.indexOf(cur) + 1];
      if (nx && map[nx].st === 'covered') map[nx].st = 'next';
    }
    if (!wbSeen) {
      wbSeen = loadWbSeen();
      if (!wbSeen) {
        const binary = snap.projects && snap.projects['cal-b'];
        const fresh = snap.metrics.totalMinutes < 1 && !(binary && binary.assembledCount > 0);
        wbSeen = {
          revealed: fresh ? [] : order.filter(function (id) { return map[id].st === 'current' || map[id].st === 'done'; })
        };
        saveWbSeen();
      }
    }
    Object.keys(map).forEach(function (id) {
      const s = map[id];
      s.veiled = (s.st === 'current' || s.st === 'done') && wbSeen.revealed.indexOf(id) < 0;
    });
    return { order: order, map: map, pins: pins };
  }

  function wbLockSvg(pins) {
    let dots = '';
    for (let i = 0; i < 9; i++) {
      const on = i < pins;
      dots += `<circle class="wb-pin${on ? ' is-on' : ''}" cx="${30 + i * 9}" cy="96" r="2.9"/>`;
    }
    return [
      '<svg class="wb-lock" viewBox="0 0 132 118" aria-hidden="true">',
      '<defs>',
      '<linearGradient id="wbLockBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E9C6"/><stop offset=".45" stop-color="#CDAE6E"/><stop offset="1" stop-color="#8E6F36"/></linearGradient>',
      '<linearGradient id="wbLockShackle" x1="0" x2="1"><stop offset="0" stop-color="#8F97A3"/><stop offset=".5" stop-color="#F7F9FB"/><stop offset="1" stop-color="#7B838F"/></linearGradient>',
      '<clipPath id="wbLockClip"><rect x="18" y="44" width="96" height="64" rx="11"/></clipPath>',
      '</defs>',
      '<ellipse cx="66" cy="113" rx="42" ry="3.6" fill="rgba(20,28,42,.16)"/>',
      '<path d="M42 48V30a24 24 0 0 1 48 0v18" fill="none" stroke="url(#wbLockShackle)" stroke-width="9" stroke-linecap="round"/>',
      '<rect x="18" y="44" width="96" height="64" rx="11" fill="url(#wbLockBody)" stroke="rgba(92,70,30,.75)" stroke-width="1.2"/>',
      '<rect x="24" y="48" width="84" height="3" rx="1.5" fill="#FFF9E6" opacity=".75"/>',
      '<circle cx="66" cy="68" r="6.5" fill="#2A2210"/><path d="M63 71h6l2 12h-10z" fill="#2A2210"/>',
      `<g clip-path="url(#wbLockClip)">${dots}<rect class="wb-lock-glint" x="44" y="38" width="12" height="80" fill="#fff" opacity="0" transform="skewX(-20)"/></g>`,
      '</svg>'
    ].join('');
  }

  function wbRingSvg(pct, assembled, total) {
    const r = 33;
    const c = 2 * Math.PI * r;
    let dots = '';
    for (let i = 0; i < total; i++) {
      const a = (i * (360 / total) - 90) * Math.PI / 180;
      const x = (42 + 17 * Math.cos(a)).toFixed(1);
      const y = (42 + 17 * Math.sin(a)).toFixed(1);
      dots += `<circle class="wb-ring-dot${i < assembled ? ' is-on' : ''}" cx="${x}" cy="${y}" r="4.4"/>`;
    }
    return [
      '<svg class="wb-ring" viewBox="0 0 84 84" aria-hidden="true">',
      `<circle class="wb-ring-track" cx="42" cy="42" r="${r}"/>`,
      pct > 0 ? `<circle class="wb-ring-fill" cx="42" cy="42" r="${r}" stroke-dasharray="${(c * pct / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 42 42)"/>` : '',
      dots,
      `<text class="wb-ring-text" x="42" y="46" text-anchor="middle">${assembled}/${total}</text>`,
      '</svg>'
    ].join('');
  }

  function wbWatchSvg(calId) {
    const dark = calId === 'cal-b' || calId === 'cal-f';
    let ticks = '';
    for (let i = 0; i < 12; i++) {
      ticks += `<rect x="41.3" y="15" width="1.4" height="${i % 3 ? 3 : 6}" fill="${dark ? '#C9D0DA' : '#39424E'}" transform="rotate(${i * 30} 42 42)"/>`;
    }
    return [
      '<svg class="wb-watch" viewBox="0 0 84 84" aria-hidden="true">',
      '<defs><linearGradient id="wbBezel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FDFEFF"/><stop offset=".5" stop-color="#B3BAC4"/><stop offset="1" stop-color="#6C7480"/></linearGradient></defs>',
      '<circle cx="42" cy="44.5" r="36" fill="rgba(20,28,42,.14)"/>',
      '<circle cx="42" cy="42" r="36" fill="url(#wbBezel)" stroke="rgba(57,66,78,.75)" stroke-width="1"/>',
      `<circle cx="42" cy="42" r="29" fill="${dark ? '#1C212A' : '#FBFBFA'}" stroke="rgba(57,66,78,.35)"/>`,
      ticks,
      `<rect x="40.8" y="24" width="2.4" height="19" rx="1.2" fill="${dark ? '#F4F6F9' : '#181C22'}" transform="rotate(-60 42 42)"/>`,
      `<rect x="41.3" y="17" width="1.4" height="26" rx=".7" fill="${dark ? '#F4F6F9' : '#181C22'}" transform="rotate(60 42 42)"/>`,
      '<circle cx="42" cy="42" r="2.4" fill="#C84B31"/>',
      '</svg>'
    ].join('');
  }

  // 1.9.3: 완성된 칸에는 그 시계의 실제 앞면을 축소해 놓는다.
  // 같은 엔진을 화면 밖에서 한 번 그려 SVG만 복제하고(id는 칸별 접두어로 바꿔 충돌 방지), 세션 동안 캐시한다.
  // 1.9.11 — 작업대의 완성 시계는 실제 엔진을 하나씩 살려 두고 지금 시각을 따라 움직인다.
  // 같은 엔진이 여러 번 떠도 그라데이션 등이 엉키지 않게 SVG id를 인스턴스마다 접두어로 바꾼다.
  // (엔진은 id로 요소를 찾지 않고 처음 만든 요소 참조를 그대로 쓰므로 바꿔도 된다)
  const wbLive = {};
  let wbLiveLastMs = 0;
  const WB_LIVE_STEP_MS = 250; // 초당 4번: 째깍이며 따라가되 휴대폰에 부담이 없게

  function wbClockSnap() {
    const now = Date.now();
    return timer.getDialSnapshot(now, now);
  }

  function wbPrefixSvgIds(svg, prefix) {
    const ids = {};
    svg.querySelectorAll('[id]').forEach(function (el) { ids[el.id] = true; el.id = prefix + el.id; });
    const fixUrl = function (v) {
      return v.replace(/url\((['"]?)#([^)'"]+)\1\)/g, function (m, q, id) { return ids[id] ? 'url(' + q + '#' + prefix + id + q + ')' : m; });
    };
    [svg].concat(Array.prototype.slice.call(svg.querySelectorAll('*'))).forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (attr) {
        const v = attr.value;
        if (!v || v.indexOf('#') === -1) return;
        if ((attr.name === 'href' || attr.name === 'xlink:href') && v.charAt(0) === '#' && ids[v.slice(1)]) {
          el.setAttributeNS(attr.namespaceURI, attr.name, '#' + prefix + v.slice(1));
        } else if (v.indexOf('url(') !== -1) {
          const nv = fixUrl(v);
          if (nv !== v) el.setAttribute(attr.name, nv);
        }
      });
      if (el.tagName && el.tagName.toLowerCase() === 'style' && el.textContent.indexOf('url(') !== -1) {
        el.textContent = fixUrl(el.textContent);
      }
    });
  }

  function wbLiveSvg(calId, key) {
    if (wbLive[key]) return wbLive[key].svg;
    const engKey = WATCH_ENGINES[calId];
    const eng = (engKey && window[engKey] && typeof window[engKey].mount === 'function') ? window[engKey] : null;
    if (!eng || !document.body) return null;
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:-10000px;top:0;width:340px;height:340px;pointer-events:none;visibility:hidden;';
    document.body.appendChild(host);
    let svg = null;
    try {
      const inst = eng.mount(host, {});
      if (inst && typeof inst.setFinish === 'function') inst.setFinish('steel');
      const def = window.CasperAtelier && typeof window.CasperAtelier.getCaliberDef === 'function' ? window.CasperAtelier.getCaliberDef(calId) : null;
      if (inst && typeof inst.setModelLabel === 'function') inst.setModelLabel(def ? def.name : '');
      if (inst && typeof inst.render === 'function') {
        try { inst.render(wbClockSnap(), performance.now()); } catch (e) { /* 정지 화면이어도 괜찮다 */ }
      }
      svg = host.querySelector('svg');
      if (svg) {
        wbPrefixSvgIds(svg, 'wbl-' + key + '-');
        ['id', 'width', 'height', 'style'].forEach(function (a) { svg.removeAttribute(a); });
        svg.setAttribute('class', ((svg.getAttribute('class') || '') + ' wb-thumb-svg').trim());
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        svg.querySelectorAll('[tabindex]').forEach(function (el) { el.setAttribute('tabindex', '-1'); });
        svg.parentNode.removeChild(svg);
        wbLive[key] = { svg: svg, inst: inst };
      }
    } catch (e) {
      svg = null;
    }
    if (host.parentNode) host.parentNode.removeChild(host);
    return svg;
  }

  function wbLiveHtml(calId, key) {
    return WATCH_ENGINES[calId] ? `<span class="wb-live" data-live-cal="${escapeHtml(calId)}" data-live-key="${escapeHtml(key)}"></span>` : wbWatchSvg(calId);
  }

  function wbMountOne(ph) {
    if (!ph.isConnected || ph.firstChild) return;
    const calId = ph.getAttribute('data-live-cal');
    const svg = wbLiveSvg(calId, ph.getAttribute('data-live-key'));
    if (svg) ph.appendChild(svg);
    else ph.outerHTML = wbWatchSvg(calId);
  }
  // 2.0.2: 작업대 칸 시계는 공방 탭이 실제로 보일 때만, 처음 두 개는 바로·나머지는 한가할 때 하나씩 그린다.
  // (이미 한 번 그린 시계는 wbLive에 남아 있어 다시 붙이기만 하므로 가볍다)
  let wbMountJob = 0;
  function wbAtelierVisible() {
    const panel = document.getElementById('panelAtelier');
    return Boolean(deckFlipped && panel && !panel.hidden);
  }
  function wbMountLive(root, opts) {
    if (!root) return;
    const lazy = !(opts && opts.now);
    if (lazy && root === dom.atelierCaliberList && !wbAtelierVisible()) return; // 공방 탭을 열 때 다시 부른다
    const phs = Array.prototype.slice.call(root.querySelectorAll('[data-live-key]'));
    const job = ++wbMountJob;
    let i = 0;
    while (i < phs.length && (i < 2 || !lazy || wbLive[phs[i].getAttribute('data-live-key')])) { wbMountOne(phs[i]); i++; }
    if (i >= phs.length) return;
    const idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 16); };
    (function next() {
      idle(function () {
        if (job !== wbMountJob) return;
        while (i < phs.length && wbLive[phs[i].getAttribute('data-live-key')]) { wbMountOne(phs[i]); i++; }
        if (i < phs.length) { wbMountOne(phs[i]); i++; }
        if (i < phs.length) next();
      }, { timeout: 300 });
    })();
  }

  // renderFrame에서 매 프레임 부르지만, 화면에 보이는 시계만 초당 4번 다시 그린다
  function wbLiveTick() {
    const now = Date.now();
    if (now - wbLiveLastMs < WB_LIVE_STEP_MS) return;
    wbLiveLastMs = now;
    if (document.hidden) return;
    let snap = null;
    Object.keys(wbLive).forEach(function (key) {
      const live = wbLive[key];
      if (!live.svg.isConnected || !live.svg.getClientRects().length) return;
      if (!snap) snap = wbClockSnap();
      try { live.inst.render(snap, performance.now()); } catch (e) { /* 한 시계가 실패해도 나머지는 돈다 */ }
    });
  }

  function renderWorkbench(snap) {
    if (!dom.atelierCaliberList) return;
    const wb = computeWorkbench(snap);
    const list = dom.atelierCaliberList;
    list.classList.add('wb-tray');
    list.setAttribute('role', 'list');
    list.innerHTML = snap.calibers.map(function (c) {
      const s = wb.map[c.id];
      const proj = snap.projects[c.id];
      const no = wbNoLabel(c);
      const hidden = s.st === 'covered' || s.st === 'next';
      let obj = '';
      if (s.st === 'locked') obj = wbLockSvg(s.pins);
      else if (s.st === 'current') obj = wbRingSvg(s.pct, proj ? proj.assembledCount : 0, proj ? proj.totalParts : 6);
      else if (s.st === 'done') obj = wbLiveHtml(c.id, 'slot-' + c.id);
      const cloth = (hidden || s.veiled)
        ? `<div class="wb-cloth" aria-hidden="true"><span class="wb-cloth-tag">${escapeHtml(no)}</span></div>`
        : '';
      let stateText = WB_STATE_LABEL[s.st];
      if (s.veiled) stateText = '곧 열림';
      else if (s.st === 'current') stateText = `작업 중 · ${s.pct}%`;
      else if (s.st === 'locked') stateText = `잠김 · 핀 ${s.pins}/9`;
      else if (s.st === 'done' && c.active) stateText = '장착 중';
      const cls = [
        'wb-slot',
        'is-' + s.st,
        c.active ? 'is-equipped' : '',
        s.veiled ? 'is-veiled' : ''
      ].filter(Boolean).join(' ');
      return [
        `<div class="${cls}" role="listitem" data-caliber="${escapeHtml(c.id)}">`,
        `  <div class="wb-slot-hit" role="button" tabindex="0" data-action="wb-open" data-caliber="${escapeHtml(c.id)}" aria-label="${escapeHtml(no)} ${escapeHtml(hidden ? '' : wbShortName(c))} ${escapeHtml(stateText)}">`,
        '    <div class="wb-well">',
        `      <div class="wb-object">${obj}</div>`,
        `      ${cloth}`,
        '      <span class="wb-lens-glare" aria-hidden="true"></span>',
        '    </div>',
        '    <div class="wb-cap">',
        `      <span class="wb-no">${escapeHtml(no)}</span>`,
        `      <span class="wb-name">${hidden || s.veiled ? '····' : escapeHtml(wbShortName(c))}</span>`,
        '    </div>',
        `    <div class="wb-state">${escapeHtml(stateText)}</div>`,
        '  </div>',
        `  <button type="button" class="wb-info-btn" data-action="wb-info" data-caliber="${escapeHtml(c.id)}" aria-label="${escapeHtml(no)} 조립 상태 보기"><span aria-hidden="true">i</span></button>`,
        '</div>'
      ].join('');
    }).join('');
    wbMountLive(list);
    const done = snap.calibers.filter(function (c) { return c.completed; }).length;
    if (dom.workbenchMeta) dom.workbenchMeta.innerHTML = `완성 <b>${done}</b>/10`;
    renderWorkbenchSheet(snap, wb);
  }

  function wbStoryPanelHtml(snap, c) {
    const projInfo = snap.projects[c.id];
    if (!projInfo || !Array.isArray(projInfo.parts)) return '';
    const assembledCnt = projInfo.assembledCount;
    const totalPartsCnt = projInfo.totalParts;
    const segmentsHtml = projInfo.parts.map(function (part, idx) {
      const revealed = idx < assembledCnt;
      const cls = revealed ? 'story-seg is-revealed' : 'story-seg is-veiled';
      const ariaAttr = revealed ? '' : ' aria-hidden="true"';
      return `<span class="${cls}"${ariaAttr}>${escapeHtml(part.story || '')}</span>`;
    }).join(' ');
    const completeBadge = assembledCnt >= totalPartsCnt
      ? '<span class="caliber-story-complete-tag">서사 완성</span>'
      : `<span>해금 ${assembledCnt}/${totalPartsCnt}</span>`;
    const canCheer = Boolean(c.id === 'cal-a' && window.CasperCheers && window.CasperCheers.canComposeCheer(snap, Boolean(snap.devMode)));
    const myCheerSlotHtml = (canCheer && narrativeMeta.myCheer)
      ? '<div class="caliber-my-cheer"><div class="caliber-my-cheer-label">내가 남긴 한 줄</div><div class="caliber-my-cheer-text" data-my-cheer-slot="1"></div></div>'
      : '';
    const algebraActions = [];
    if (c.id === 'cal-a' && (c.completed || narrativeMeta.epilogueSeen)) {
      algebraActions.push('<button type="button" class="small-btn is-solid" data-action="open-epilogue">에필로그 다시 보기</button>');
    }
    if (canCheer) {
      const cheerBtnLabel = narrativeMeta.myCheer ? '내가 남긴 한 줄 수정' : '다음 사람에게 한 줄 남기기';
      algebraActions.push(`<button type="button" class="small-btn" data-action="open-cheer-compose">${cheerBtnLabel}</button>`);
    }
    return [
      '<div class="caliber-story-panel wb-story">',
      '  <div class="caliber-story-head">',
      `    <span>${escapeHtml(c.name)} 서사</span>`,
      `    ${completeBadge}`,
      '  </div>',
      `  <div class="caliber-story-body">${segmentsHtml}</div>`,
      myCheerSlotHtml,
      algebraActions.length ? `<div class="caliber-story-actions">${algebraActions.join('')}</div>` : '',
      '</div>'
    ].join('');
  }

  function renderWorkbenchSheet(snap, wbOpt) {
    if (!dom.workbenchSheet || !dom.workbenchSheetBody) return;
    if (!wbSheet.mode || !snap) {
      dom.workbenchSheet.hidden = true;
      return;
    }
    const wb = wbOpt || computeWorkbench(snap);
    const s = wb.map[wbSheet.calId];
    if (!s) { closeWorkbenchSheet(); return; }
    const c = s.c;
    const fmt = window.CasperAtelier.formatMinutesShortKo;
    const no = wbNoLabel(c);
    const hidden = (s.st === 'covered' || s.st === 'next') && !snap.devMode;
    const stLabel = s.veiled ? '곧 열림' : WB_STATE_LABEL[s.st];
    const title = hidden ? '천 아래' : (s.st === 'locked' && wbSheet.mode === 'info' ? '황동 자물쇠' : wbShortName(c));
    const sub = hidden ? '아직 이름을 밝히지 않은 칸이에요' : (s.st === 'locked' ? (c.lockedSubtitle || c.subtitle) : c.unlockedSubtitle || c.subtitle);
    const head = [
      '<div class="wb-sh-head">',
      '  <div class="wb-sh-titles">',
      `    <div class="wb-sh-eyebrow"><span class="wb-sh-no">${escapeHtml(no)}</span><span class="wb-sh-pill is-${s.st}">${escapeHtml(wbSheet.mode === 'info' ? '조립 상태' : stLabel)}</span></div>`,
      `    <h3 class="wb-sh-title" id="workbenchSheetTitle">${escapeHtml(title)}</h3>`,
      `    <div class="wb-sh-sub">${escapeHtml(sub)}</div>`,
      '  </div>',
      '  <button type="button" class="qt-close-btn" data-action="close-wb-sheet" aria-label="닫기">✕</button>',
      '</div>'
    ].join('');

    let body = '';
    if (wbSheet.mode === 'detail') {
      const firstVisit = c.id === 'cal-b' && s.st === 'current' && (snap.projects['cal-b'] || {}).assembledCount === 0;
      const line = firstVisit ? WB_CASPER.first() : (c.id === 'cal-a' && s.st === 'current' && s.pct < 3 ? WB_CASPER.unlock() : WB_CASPER[s.st](s.pins));
      const showStory = (s.st === 'current' || s.st === 'done') && !s.veiled;
      let equipLabel = '완성 후 장착할 수 있어요';
      if (c.active) equipLabel = '장착 중';
      else if (c.unlocked) equipLabel = '장착하기';
      const equipDisabled = (!c.unlocked || c.active) ? ' disabled' : '';
      const heroThumb = (s.st === 'done' && !s.veiled) ? wbLiveHtml(c.id, 'hero-' + c.id) : '';
      body = [
        heroThumb ? `<div class="wb-sh-watch">${heroThumb}</div>` : '',
        `<div class="wb-sh-casper"><span class="wb-sh-casper-label">CASPER</span><p>${escapeHtml(line)}</p></div>`,
        showStory ? wbStoryPanelHtml(snap, c) : '',
        '<div class="wb-sh-actions">',
        `  <button type="button" class="wb-sh-btn" data-action="wb-info" data-caliber="${escapeHtml(c.id)}">조립 상태</button>`,
        `  <button type="button" class="qt-done-btn wb-sh-primary" data-action="select-caliber" data-caliber="${escapeHtml(c.id)}"${equipDisabled}>${escapeHtml(equipLabel)}</button>`,
        '</div>'
      ].join('');
    } else {
      const proj = snap.projects[c.id];
      if (s.st === 'locked' && !snap.devMode) {
        const rows = wb.order.filter(function (id) { return id !== 'cal-a'; }).map(function (id) {
          const o = wb.map[id];
          const okPin = o.st === 'done';
          return [
            `<div class="wb-pin-row${okPin ? ' is-on' : ''}">`,
            `  <span class="wb-pin-no">${escapeHtml(wbNoLabel(o.c))}</span>`,
            `  <span class="wb-pin-name">${okPin ? escapeHtml(wbShortName(o.c)) : '····'}</span>`,
            `  <span class="wb-pin-state">${okPin ? '핀 맞춤' : '대기'}</span>`,
            '</div>'
          ].join('');
        }).join('');
        body = [
          `<div class="wb-sh-meta"><span>핀 ${s.pins}/9</span><span>부품은 자물쇠가 열리면 보여요</span></div>`,
          `<div class="wb-sh-bar"><i style="width:${Math.round(s.pins / 9 * 100)}%"></i></div>`,
          `<div class="wb-pin-list">${rows}</div>`
        ].join('');
      } else if (hidden) {
        const cells = [];
        for (let i = 0; i < 6; i++) {
          cells.push(`<div class="wb-part is-hidden"><span class="wb-part-code">0${i + 1}</span><span class="wb-part-name">····</span><span class="wb-part-state">대기</span></div>`);
        }
        body = [
          '<div class="wb-sh-meta"><span>부품 6개</span><span>천을 걷으면 보여요</span></div>',
          `<div class="wb-parts">${cells.join('')}</div>`
        ].join('');
      } else if (proj) {
        const span = Math.max(1, proj.totalMinutes - proj.startMinutes);
        const earned = proj.isComplete ? span : Math.max(0, Math.min(span, snap.metrics.totalMinutes - proj.startMinutes));
        const cells = proj.parts.map(function (p) {
          let txt = '대기';
          if (p.status === 'assembled') txt = '조립 완료';
          else if (p.status === 'ready') txt = '조립 가능';
          else if (p.status === 'machining') txt = `가공 중 ${p.pct}%`;
          return [
            `<div class="wb-part is-${p.status}" title="${escapeHtml(p.desc || '')}">`,
            `  <span class="wb-part-code">${escapeHtml(p.code)}</span>`,
            `  <span class="wb-part-name">${escapeHtml(p.name)}</span>`,
            `  <span class="wb-part-state">${escapeHtml(txt)}</span>`,
            '</div>'
          ].join('');
        }).join('');
        let nowLeft = '모든 부품 조립 완료';
        let nowRight = '완성';
        if (!proj.isComplete) {
          if (proj.readyPart) { nowLeft = `${proj.readyPart.name} 가공 완료`; nowRight = '조립 가능'; }
          else if (proj.machiningPart) { nowLeft = `${proj.machiningPart.name} 가공 중`; nowRight = `전체 ${proj.overallPct}%`; }
          else { nowLeft = '아직 이 칸 차례가 아니에요'; nowRight = `전체 ${proj.overallPct}%`; }
        }
        const canAssemble = Boolean(proj.readyPart && c.isCurrentProject);
        body = [
          `<div class="wb-sh-meta"><span>조립 ${proj.assembledCount}/${proj.totalParts}</span><span>${escapeHtml(fmt(earned))} / ${escapeHtml(fmt(span))}</span></div>`,
          `<div class="wb-sh-bar"><i style="width:${proj.isComplete ? 100 : proj.overallPct}%"></i></div>`,
          `<div class="wb-sh-now"><span>${escapeHtml(nowLeft)}</span><span>${escapeHtml(nowRight)}</span></div>`,
          `<div class="wb-parts">${cells}</div>`,
          canAssemble ? `<div class="wb-sh-actions"><button type="button" class="qt-done-btn wb-sh-primary is-ready" data-action="assemble-part">${escapeHtml(proj.readyPart.name)} 조립하기</button></div>` : ''
        ].join('');
      }
      body += `<div class="wb-sh-actions is-back"><button type="button" class="wb-sh-btn" data-action="wb-open" data-caliber="${escapeHtml(c.id)}">칸 정보로</button></div>`;
    }
    dom.workbenchSheetBody.innerHTML = head + body;
    wbMountLive(dom.workbenchSheetBody, { now: true });
    const myCheerSlot = dom.workbenchSheetBody.querySelector('[data-my-cheer-slot="1"]');
    if (myCheerSlot) myCheerSlot.textContent = narrativeMeta.myCheer || '';
    dom.workbenchSheet.hidden = false;
  }

  function openWorkbenchSheet(mode, calId) {
    if (!calId || !window.CasperAtelier) return;
    const sameOpen = dom.workbenchSheet && !dom.workbenchSheet.hidden;
    wbSheet = { mode: mode, calId: calId };
    const snap = lastAtelierSnap || window.CasperAtelier.computeAtelierSnapshot(window.ChronoStorage.loadLogs(), atelierState, window.ChronoStorage.getLifetimeMinutes());
    if (dom.workbenchSheet) dom.workbenchSheet.classList.toggle('is-switching', sameOpen);
    renderWorkbenchSheet(snap);
    if (dom.workbenchSheetBody) dom.workbenchSheetBody.scrollTop = 0;
    const closeBtn = dom.workbenchSheetBody && dom.workbenchSheetBody.querySelector('.qt-close-btn');
    if (closeBtn && !sameOpen) { try { closeBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }

  function closeWorkbenchSheet() {
    const prevCal = wbSheet.calId;
    wbSheet = { mode: null, calId: null };
    if (dom.workbenchSheet) dom.workbenchSheet.hidden = true;
    if (prevCal && dom.atelierCaliberList) {
      const hit = dom.atelierCaliberList.querySelector(`.wb-slot[data-caliber="${prevCal}"] .wb-slot-hit`);
      if (hit) { try { hit.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    }
  }

  if (dom.atelierCaliberList) {
    dom.atelierCaliberList.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('wb-slot-hit')) {
        e.preventDefault();
        openWorkbenchSheet('detail', e.target.getAttribute('data-caliber'));
      }
    });
  }

  // 천 걷기: 아직 본 적 없는 열린 칸만, 공방 탭이 실제로 보일 때 한 번씩
  function maybePlayWorkbenchReveal(delayMs) {
    clearTimeout(wbRevealTimer);
    wbRevealTimer = setTimeout(function () {
      const panel = document.getElementById('panelAtelier');
      if (!panel || panel.hidden || !dom.atelierCaliberList || !wbSeen) return;
      const veiled = Array.prototype.slice.call(dom.atelierCaliberList.querySelectorAll('.wb-slot.is-veiled'));
      if (!veiled.length) return;
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const step = reduce ? 0 : 520;
      let firstBinary = false;
      veiled.forEach(function (el) { if (el.getAttribute('data-caliber') === 'cal-b') firstBinary = true; });
      const lead = (firstBinary && !reduce) ? 900 : 0;
      veiled.forEach(function (el, i) {
        const id = el.getAttribute('data-caliber');
        if (wbSeen.revealed.indexOf(id) < 0) wbSeen.revealed.push(id);
        setTimeout(function () { el.classList.add('is-revealing'); }, lead + i * step);
      });
      saveWbSeen();
      const lock = dom.atelierCaliberList.querySelector('.wb-slot.is-locked');
      if (lock && firstBinary && !reduce) lock.classList.add('is-glinting');
      setTimeout(function () {
        renderAtelier();
        if (firstBinary) showToast('두 번째 칸의 천을 걷었어요', 3600);
      }, reduce ? 0 : lead + (veiled.length - 1) * step + 1250);
    }, typeof delayMs === 'number' ? delayMs : 420);
  }

  function renderAtelier() {
    if (!window.CasperAtelier) return;
    const logs = window.ChronoStorage.loadLogs();
    const snap = window.CasperAtelier.computeAtelierSnapshot(logs, atelierState, window.ChronoStorage.getLifetimeMinutes());
    const fmt = window.CasperAtelier.formatMinutesShortKo;
    lastAtelierSnap = snap;

    // Keep mounted watch in lockstep with unlocked state
    mountActiveCaliber(snap.activeWatch, 'steel');

    if (dom.frontAtelierDot) dom.frontAtelierDot.hidden = true; // v1.7.3: 앞면 설정 버튼의 빨간 점은 표시하지 않음
    if (dom.tabAtelierDot) dom.tabAtelierDot.hidden = !snap.hasActionablePart;
    if (dom.devModeBadge) dom.devModeBadge.hidden = !snap.devMode;
    if (dom.atelierDevStrip) dom.atelierDevStrip.hidden = !snap.devMode;

    const proj = snap.activeProject;
    if (dom.atelierDevStrip) {
      dom.atelierDevStrip.querySelectorAll('.dev-cal-btn').forEach(function (btn) {
        const active = btn.getAttribute('data-caliber') === snap.activeWatch;
        btn.classList.toggle('is-solid', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    if (dom.atelierProjectTitle) {
      dom.atelierProjectTitle.textContent = snap.allProjectsComplete
        ? `전 칼리버 완성 · ${proj.name}`
        : `제작 중 · ${proj.name}`;
    }
    if (dom.atelierProgressMeta) {
      dom.atelierProgressMeta.textContent = `조립 ${proj.assembledCount}/${proj.totalParts} · 누적 ${fmt(snap.metrics.totalMinutes)} / ${fmt(proj.totalMinutes)}`;
    }

    if (dom.atelierBlueprintMount) {
      window.CasperAtelier.renderBlueprintSvg(dom.atelierBlueprintMount, snap);
    }

    if (dom.atelierNextPartLabel && dom.atelierNextPartPct && dom.atelierBarFill) {
      if (snap.allProjectsComplete) {
        dom.atelierNextPartLabel.textContent = '모든 칼리버 조립 완료';
        dom.atelierNextPartPct.textContent = '100%';
        dom.atelierBarFill.style.width = '100%';
      } else if (snap.readyPart) {
        dom.atelierNextPartLabel.textContent = `${snap.readyPart.name} 가공 완료`;
        dom.atelierNextPartPct.textContent = '조립 가능';
        dom.atelierBarFill.style.width = '100%';
      } else if (snap.machiningPart) {
        dom.atelierNextPartLabel.textContent = `${snap.machiningPart.name} 가공 중`;
        dom.atelierNextPartPct.textContent = `${snap.machiningPart.pct}%`;
        dom.atelierBarFill.style.width = `${snap.machiningPart.pct}%`;
      }
    }

    if (dom.atelierPartsGrid) {
      dom.atelierPartsGrid.innerHTML = snap.parts.map(function (p) {
        const badge = p.status === 'assembled'
          ? '완료'
          : (p.status === 'ready' ? '조립 가능' : `${p.pct}%`);
        return [
          `<div class="atelier-part-chip is-${p.status}" title="${escapeHtml(p.desc)} (목표 누적 ${fmt(p.cumMinutes)})">`,
          `  <span class="part-code">${escapeHtml(p.code)}</span>`,
          `  <span class="part-name">${escapeHtml(p.name)}</span>`,
          `  <span class="part-state">${escapeHtml(badge)}</span>`,
          '</div>'
        ].join('');
      }).join('');
    }

    if (dom.atelierDesignNotice) {
      const isProjInDesign = Boolean(
        !snap.allProjectsComplete &&
        window.CasperAtelier &&
        typeof window.CasperAtelier.isCaliberInDesign === 'function' &&
        window.CasperAtelier.isCaliberInDesign(proj.id)
      );
      dom.atelierDesignNotice.hidden = !isProjInDesign;
    }

    if (dom.btnAssemblePart) {
      if (snap.allProjectsComplete) {
        dom.btnAssemblePart.disabled = true;
        dom.btnAssemblePart.classList.remove('is-ready');
        dom.btnAssemblePart.textContent = '공방 10종 칼리버 조립 완료';
      } else if (snap.readyPart) {
        dom.btnAssemblePart.disabled = false;
        dom.btnAssemblePart.classList.add('is-ready');
        dom.btnAssemblePart.textContent = `${snap.readyPart.name} 조립하기`;
      } else if (snap.machiningPart) {
        dom.btnAssemblePart.disabled = true;
        dom.btnAssemblePart.classList.remove('is-ready');
        dom.btnAssemblePart.textContent = `${snap.machiningPart.name}까지 ${fmt(snap.machiningPart.remainingMinutes)} 남음`;
      }
    }

    renderWorkbench(snap);
    syncMotivationLine(null, snap);
  }

  function openReflectionModal(logEntry, titleText, opts) {
    const o = opts || {};
    activeReflectionLogId = logEntry.id;
    activeReflectionCanStartBreak = Boolean(o.canStartBreak);
    if (dom.reflectionTitle) dom.reflectionTitle.textContent = titleText;
    if (dom.reflectionDesc) {
      const durText = formatLogDurationKo(logEntry);
      dom.reflectionDesc.textContent = o.isPartial
        ? `[${logEntry.subject}] ${durText} 보관되었습니다. 원하시면 1줄 메모를 남겨보세요.`
        : `[${logEntry.subject}] ${durText} 세션이 저장되었습니다. 1줄 회고 메모를 남겨보세요.`;
    }
    if (dom.btnReflectionPrimary) {
      dom.btnReflectionPrimary.textContent = activeReflectionCanStartBreak
        ? '메모 저장하고 휴식 시작'
        : '메모 저장';
    }
    if (dom.btnReflectionSaveOnly) {
      dom.btnReflectionSaveOnly.hidden = !activeReflectionCanStartBreak;
    }
    if (dom.reflectionAtelierReward && window.CasperAtelier) {
      const snap = window.CasperAtelier.computeAtelierSnapshot(
        window.ChronoStorage.loadLogs(),
        atelierState,
        window.ChronoStorage.getLifetimeMinutes()
      );
      const fmt = window.CasperAtelier.formatMinutesShortKo;
      let rewardHtml = '';
      const durText = formatLogDurationKo(logEntry);
      if (snap.readyPart) {
        rewardHtml = `<strong>+${durText} 공방 반영</strong> · <span>${escapeHtml(snap.readyPart.name)} 가공 완료 · 공방에서 조립하기</span>`;
      } else if (snap.machiningPart) {
        rewardHtml = `<strong>+${durText} 공방 반영</strong> · <span>${escapeHtml(snap.machiningPart.name)}까지 ${fmt(snap.machiningPart.remainingMinutes)} 남음</span>`;
      } else if (snap.allProjectsComplete) {
        rewardHtml = `<strong>+${durText} 기록 완료</strong> · <span>누적 순공 ${fmt(snap.metrics.totalMinutes)} 달성</span>`;
      }
      if (rewardHtml) {
        dom.reflectionAtelierReward.innerHTML = rewardHtml;
        dom.reflectionAtelierReward.hidden = false;
      } else {
        dom.reflectionAtelierReward.hidden = true;
      }
    }
    if (dom.reflectionInput) dom.reflectionInput.value = '';
    if (dom.reflectionCheerBox && dom.reflectionCheerText) {
      if (o.isPartial) {
        const cheer = maybeConsumeDailyCheer();
        if (cheer && cheer.text) {
          if (dom.reflectionCheerTitle) {
            dom.reflectionCheerTitle.textContent = cheer.title || '먼저 완주한 누군가의 한 줄';
          }
          dom.reflectionCheerText.textContent = cheer.text;
          dom.reflectionCheerBox.hidden = false;
        } else {
          dom.reflectionCheerBox.hidden = true;
        }
      } else {
        dom.reflectionCheerBox.hidden = true;
      }
    }
    if (dom.reflectionModal) dom.reflectionModal.hidden = false;
    // B-6: Do NOT auto-focus on touch/mobile devices so keyboard never hides atelier reward text
    const isDesktopFinePointer = Boolean(
      window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches
    );
    if (isDesktopFinePointer) {
      setTimeout(function () {
        if (dom.reflectionInput) dom.reflectionInput.focus();
      }, 30);
    }
  }

  function closeReflectionModal() {
    activeReflectionLogId = null;
    activeReflectionCanStartBreak = false;
    if (dom.reflectionModal) dom.reflectionModal.hidden = true;
    if (!deckFlipped) {
      maybeShowFeatureHint('deck');
    }
  }

  function saveReflectionMemoIfAny() {
    if (!activeReflectionLogId) return false;
    const val = dom.reflectionInput ? dom.reflectionInput.value.trim() : '';
    if (val) {
      window.ChronoStorage.updateLogMemo(activeReflectionLogId, val);
      renderLogsAndStats();
      return true;
    }
    return false;
  }

  function handleCompletionEvent(evt) {
    if (!evt) return;
    clearCompletionTimer();
    clearResetConfirm();
    if (satellite) satellite.triggerVisualAlarm();
    playConfiguredCompleteAlarm({ isTest: false });

    if (evt.finishedPhase === 'focus' || evt.finishedPhase === 'countdown') {
      const saved = window.ChronoStorage.addLog({
        subject: prefs.selectedSubject,
        mode: evt.mode,
        seconds: Math.max(1, Math.round((Number(evt.minutes) || 0) * 60)),
        minutes: evt.minutes,
        memo: '',
        endedAt: evt.endedAtMs
      });
      renderLogsAndStats();
      afterSessionRecorded();
      const canStartBreak = evt.mode === 'pomodoro' && timer.state.phase === 'break' && !timer.state.running;
      openReflectionModal(saved, `${formatMinutesKo(evt.minutes)} 집중을 마쳤습니다`, { canStartBreak: canStartBreak });
      if (Number(evt.minutes) >= 5 && Number(evt.minutes) <= 15) {
        showToast(MICROCOPY.shortDone, 4200);
      }
      sendBackgroundNotification(
        `CASPER — ${formatMinutesKo(evt.minutes)} 집중 완료`,
        `[${prefs.selectedSubject}] 세션이 기록되었습니다.${canStartBreak ? ' 휴식을 시작할 준비가 되었습니다.' : ''}`
      );
    } else if (evt.finishedPhase === 'break') {
      showToast(`휴식 끝 · 집중 #${evt.nextRound} 준비`);
      sendBackgroundNotification(
        'CASPER — 휴식 완료',
        `집중 라운드 #${evt.nextRound}를 시작할 시간입니다.`
      );
    }

    persistActiveSession();
    if (timer.state.running) {
      scheduleCompletionTimer();
    }
    syncWakeLock(timer.state.running);
    syncMusicWithTimer(timer.state.running);
    syncTimerConfigUI();
    syncControlLabels();
    syncResumeVaultBanner();
  }

  function handleAtelierDevTap() {
    const now = Date.now();
    if (now - lastAtelierTapMs > 2500) {
      atelierTapCount = 0;
    }
    lastAtelierTapMs = now;
    atelierTapCount += 1;
    if (atelierTapCount === 4) {
      showToast(atelierState.devMode ? '한 번 더 누르면 개발자 모드 해제' : '한 번 더 누르면 개발자 모드 켜짐', 1600);
      return;
    }
    if (atelierTapCount >= 5) {
      atelierTapCount = 0;
      atelierState.devMode = !atelierState.devMode;
      atelierState = window.ChronoStorage.saveAtelier(atelierState);
      window.ChronoAudio.playCrownPull(atelierState.devMode);
      renderAtelier();
      showToast(
        atelierState.devMode
          ? '개발자 모드 ON — 모든 시계·마감·기능이 해제되었습니다 (공방 5회 클릭 시 해제)'
          : '개발자 모드 OFF — 실제 순공 진행도로 복귀했습니다',
        3800
      );
    }
  }

  function switchTab(tabName) {
    const map = { timer: 'panelTimer', sound: 'panelSound', log: 'panelLog', atelier: 'panelAtelier' };
    if (!map[tabName]) return;
    if (tabName !== 'atelier') {
      atelierTapCount = 0;
    }
    document.querySelectorAll('[data-action="switch-tab"]').forEach(function (btn) {
      const active = btn.getAttribute('data-tab') === tabName;
      const wasActive = btn.classList.contains('is-active');
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      if (wasActive && !active) triggerRockerRebound(btn);
    });
    Object.keys(map).forEach(function (key) {
      const panel = document.getElementById(map[key]);
      if (!panel) return;
      const active = key === tabName;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    if (tabName === 'log') {
      renderLogsAndStats();
    } else if (tabName === 'atelier') {
      renderAtelier();
      maybePlayWorkbenchReveal();
    }
  }

  // 1.8.3: match caseback outer bezel 1:1 to the front watch's centre & case diameter
  // (always for caseback peek / standby swipes on every viewport; settings keeps its own layout on narrow screens).
  let casebackPreAnchored = false;
  function anchorCasebackToWatch(forceAnchor) {
    const art = document.getElementById('casebackArt');
    const flipper = dom.monolithFlipper;
    const mount = dom.satelliteMount || document.querySelector('.satellite-mount');
    const svg = mount ? mount.querySelector('svg') : document.querySelector('.satellite-mount svg');
    if (!art || !flipper || (!svg && !mount)) return false;
    art.classList.remove('is-anchored');
    const isStandby = document.body.classList.contains('is-standby');
    const isPeek = Boolean(forceAnchor || casebackPeek || casebackPeekPending);
    if (!isStandby && !isPeek && window.innerWidth < 861) return false;

    const rawSvgRect = svg ? svg.getBoundingClientRect() : null;
    const mountRect = mount ? mount.getBoundingClientRect() : null;
    const svgRect = (rawSvgRect && rawSvgRect.width >= 40 && rawSvgRect.height >= 40) ? rawSvgRect : mountRect;
    const fr = flipper.getBoundingClientRect();
    if (!svgRect || svgRect.width < 40 || svgRect.height < 40 || !fr.width) return false;

    let bestR = 0;
    let bestCx = 150;
    let bestCy = 150;
    if (svg) {
      svg.querySelectorAll('circle').forEach(function (c) {
        if (c.closest && c.closest('defs')) return;
        if (c.classList.contains('visual-alarm-ring')) return;
        const fill = c.getAttribute('fill');
        if (fill === 'none' || fill === 'transparent') return;
        const r = parseFloat(c.getAttribute('r'));
        if (r > bestR) {
          bestR = r;
          const cxVal = parseFloat(c.getAttribute('cx'));
          const cyVal = parseFloat(c.getAttribute('cy'));
          if (!isNaN(cxVal)) bestCx = cxVal;
          if (!isNaN(cyVal)) bestCy = cyVal;
        }
      });
    }

    let vb = { x: 0, y: 0, width: svgRect.width, height: svgRect.height };
    if (svg) {
      const vbAttr = svg.getAttribute('viewBox');
      if (vbAttr) {
        const parts = vbAttr.trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
          vb = { x: parts[0], y: parts[1], width: parts[2], height: parts[3] };
        }
      } else if (svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width > 0) {
        vb = svg.viewBox.baseVal;
      }
    }

    const scale = Math.min(svgRect.width / vb.width, svgRect.height / vb.height);
    const ox = svgRect.left + (svgRect.width - vb.width * scale) / 2;
    const oy = svgRect.top + (svgRect.height - vb.height * scale) / 2;
    const caseDiameter = bestR > 0 ? (bestR * 2 * scale) : Math.min(svgRect.width, svgRect.height) * 0.80;
    const caseCenterX = bestR > 0 ? (ox + (bestCx - vb.x) * scale) : (svgRect.left + svgRect.width / 2);
    const caseCenterY = bestR > 0 ? (oy + (bestCy - vb.y) * scale) : (svgRect.top + svgRect.height / 2);

    const cx = caseCenterX - fr.left;
    if (!isStandby && !isPeek && Math.abs(cx - fr.width / 2) < 40) return false;
    const size = caseDiameter / 0.80; // caseback outer steel case = 320 of the 400 viewBox
    const cy = caseCenterY - fr.top;
    art.style.setProperty('--cb-left', (cx - size / 2).toFixed(1) + 'px');
    art.style.setProperty('--cb-top', (cy - size / 2).toFixed(1) + 'px');
    art.style.setProperty('--cb-size', size.toFixed(1) + 'px');
    art.classList.add('is-anchored');
    return true;
  }
  window.addEventListener('resize', function () {
    const art = document.getElementById('casebackArt');
    if (!art) return;
    if (deckFlipped && casebackPeek) {
      if (!anchorCasebackToWatch(true)) {
        // Keep previous anchored geometry if front face is hidden during resize
        if (art.style.getPropertyValue('--cb-size')) art.classList.add('is-anchored');
      }
    } else {
      art.classList.remove('is-anchored');
    }
  });

  let casebackHoldUntil = 0;
  function setDeckFlipped(flipped, silent) {
    const next = Boolean(flipped);
    if (next === deckFlipped) return;
    deckFlipped = next;
    if (next) {
      pruneCasebackVariants();
      if (!casebackPreAnchored) anchorCasebackToWatch();
      casebackPreAnchored = false;
    } else {
      casebackPreAnchored = false;
    }
    if (next) {
      // 2.0.2: 뒤집히는 동안(앞면 0.3초 + 뒷면 등장 약 0.65초)은 케이스백 톱니를 멈춰 GPU 부담을 덜어 준다
      casebackHoldUntil = performance.now() + (silent ? 0 : 950);
      // 공방 탭이 열린 채로 설정을 펼치면, 뒤집기가 끝난 뒤 작업대 시계를 붙인다
      setTimeout(function () { if (wbAtelierVisible()) wbMountLive(dom.atelierCaliberList); }, silent ? 0 : 420);
      if (!casebackPeekPending) setCasebackPeek(false, 1);
      casebackPeekPending = false;
      maybePlayWorkbenchReveal(1300);
    } else {
      clearTimeout(wbRevealTimer);
      if (wbSheet.mode) closeWorkbenchSheet();
    }
    if (dom.monolithFlipper) {
      // v1.7.3: on phones the visible face first turns away to 90deg, then the other face turns in,
      // so the watch reads as one continuous 180deg turn.
      const flipper = dom.monolithFlipper;
      const wantFlipped = deckFlipped;
      clearTimeout(deckFlipTimer);
      // v1.8: same motion in portrait and landscape (was phones only)
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduceMotion && !silent) {
        tagGlassFadeAll(GF_FRONT_SEL);
        tagGlassFadeAll(GF_BACK_SEL);
      }
      if (!reduceMotion && !silent && !flipper.classList.contains('is-flip-out')) {
        flipper.classList.add('is-flip-out');
        deckFlipTimer = setTimeout(function () {
          flipper.classList.remove('is-flip-out');
          flipper.classList.toggle('is-flipped', deckFlipped);
          if (!deckFlipped && casebackPeek) {
            setCasebackPeek(false, 1);
          }
        }, 300);
      } else {
        flipper.classList.remove('is-flip-out');
        flipper.classList.toggle('is-flipped', wantFlipped);
        if (!wantFlipped && casebackPeek) {
          setCasebackPeek(false, 1);
        }
      }
    }
    if (dom.backControlDeck) {
      dom.backControlDeck.setAttribute('aria-hidden', String(!deckFlipped));
    }
    const gearBtn = document.getElementById('btnFlipToBack');
    if (gearBtn) {
      if (deckFlipped) {
        setTimeout(function () { if (deckFlipped) gearBtn.classList.add('is-turning'); }, 0);
      } else {
        // coming back: brass fades to steel again once the front is visible
        gearBtn.classList.add('is-turning');
        setTimeout(function () { if (!deckFlipped) gearBtn.classList.remove('is-turning'); }, 760);
      }
    }
    if (deckFlipped) {
      markFeatureHintSeen('deck');
    }
    if (deckFlipped && satellite && satellite.isCrownPulled()) {
      satellite.setCrownPosition(0, true);
      syncLiveStatusStrip();
    }
    if (!silent) {
      window.ChronoAudio.playCrownRatchet();
    }
  }

  // v1.7.3: smooth standby swap (FLIP) — the watch and time glide to their new spot instead of jumping
  let standbySwapTimer = 0;

  // 2.1.2: 리퀴드 글래스가 '툭' 바뀌던 원인.
  // 크롬은 부모가 투명도(opacity)·filter 애니메이션 중이면 그 안의 유리(backdrop-filter)가 부모 바깥을
  // 못 보게 해서, 흐려지는 내내 유리가 맑은 판처럼 보이다가 애니메이션이 끝나는 순간 흐림이 켜짐.
  // 그래서 유리를 품은 묶음은 묶음째 흐리게 하지 않고, 안의 조각(유리 자신 포함)을 각각 흐리게 한다.
  // 묶음에는 data-gfs(나눔), 실제로 흐려질 조각에는 data-gfl(조각)을 붙이고 CSS가 애니메이션을 나눠 건다.
  function gfIsGlass(el) {
    if (!el || el.nodeType !== 1 || el instanceof SVGElement) return false;
    const cs = getComputedStyle(el);
    const v = cs.backdropFilter || cs.webkitBackdropFilter;
    return Boolean(v) && v !== 'none';
  }
  function gfHasLooseGlass(el) {
    const kids = el.children;
    for (let i = 0; i < kids.length; i++) {
      const c = kids[i];
      if (c instanceof SVGElement) continue;
      if (gfIsGlass(c) || gfHasLooseGlass(c)) return true;
    }
    return false;
  }
  function tagGlassFade(container) {
    if (!container || container.nodeType !== 1) return;
    const want = new Map(); // el -> 'gfs' | 'gfl'
    if (!gfIsGlass(container) && gfHasLooseGlass(container)) {
      (function split(el) {
        want.set(el, 'gfs');
        const kids = el.children;
        for (let i = 0; i < kids.length; i++) {
          const c = kids[i];
          if (!(c instanceof SVGElement) && !gfIsGlass(c) && gfHasLooseGlass(c)) split(c);
          else want.set(c, 'gfl');
        }
      })(container);
    }
    const had = [container].concat(Array.prototype.slice.call(container.querySelectorAll('[data-gfs],[data-gfl]')));
    had.forEach(function (el) {
      const w = want.get(el);
      if (w !== 'gfs' && el.hasAttribute('data-gfs')) el.removeAttribute('data-gfs');
      if (w !== 'gfl' && el.hasAttribute('data-gfl')) el.removeAttribute('data-gfl');
    });
    want.forEach(function (w, el) {
      const name = 'data-' + w;
      if (!el.hasAttribute(name)) el.setAttribute(name, '');
    });
  }
  function tagGlassFadeAll(selector) {
    const list = document.querySelectorAll(selector);
    for (let i = 0; i < list.length; i++) tagGlassFade(list[i]);
  }
  const GF_FRONT_SEL = '.monolith-face.is-front .front-console-col, .monolith-face.is-front .front-meta-left, .monolith-face.is-front .stage-flag-slot, #btnFlipToBack';
  const GF_BACK_SEL = '#backControlDeck > .v18-pane';
  const GF_SWAP_SEL = '.standby-hud, .topbar .brand-group, .monolith-face-bar, .desktop-summary-card, .shortcut-bar, .quick-time-chip';

  function animateStandbySwap(apply) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = [dom.satelliteMount || document.getElementById('satelliteMount'), document.querySelector('.hero-stage .readout-block')]
      .filter(function (el) { return el && el.getBoundingClientRect; });
    if (reduce || !targets.length) {
      apply();
      return;
    }
    clearTimeout(standbySwapTimer);
    targets.forEach(function (el) { el.style.transition = ''; el.style.transform = ''; el.style.transformOrigin = ''; });
    const before = targets.map(function (el) { return el.getBoundingClientRect(); });
    // 1.8.5: the swap class goes on BEFORE the layout changes, so width/padding transitions are off
    // and the "after" rect is the real end position (otherwise the watch glided to a half-grown spot,
    // then grew again = jolt).
    document.body.classList.remove('is-mode-swapping');
    void document.body.offsetWidth;
    document.body.classList.add('is-mode-swapping');
    apply();
    tagGlassFadeAll(GF_SWAP_SEL);
    targets.forEach(function (el, i) {
      const a = before[i];
      const b = el.getBoundingClientRect();
      if (!a.width || !b.width) return;
      const dx = (a.left + a.width / 2) - (b.left + b.width / 2);
      const dy = (a.top + a.height / 2) - (b.top + b.height / 2);
      // 1.8.5: only the watch scales; the time text just glides (its width changes with the format)
      const sc = el.classList.contains('readout-block') ? 1 : a.width / b.width;
      el.style.transition = 'none';
      el.style.transformOrigin = 'center center';
      el.style.transform = 'translate(' + dx + 'px, ' + dy + 'px) scale(' + sc + ')';
    });
    void document.body.offsetWidth;
    requestAnimationFrame(function () {
      targets.forEach(function (el) {
        el.style.transition = 'transform 0.46s cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = '';
      });
    });
    standbySwapTimer = setTimeout(function () {
      targets.forEach(function (el) { el.style.transition = ''; el.style.transformOrigin = ''; });
      document.body.classList.remove('is-mode-swapping');
    }, 520);
  }

  // v1.7.3: starting a timer switches to the standby layout.
  // Web: "focus" middle mode (standby UI without fullscreen). Android app: standby (the shell hides system bars).
  function enterFocusOnTimerStart() {
    if (document.body.classList.contains('is-standby')) return;
    toggleStandby({ fullscreen: false, auto: true });
  }

  function formatDurationKo(ms) {
    const totalSec = Math.max(0, Math.round(Number(ms || 0) / 1000));
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return mins > 0 ? `${hrs}시간 ${mins}분` : `${hrs}시간`;
    }
    if (mins > 0) {
      return secs > 0 ? `${mins}분 ${secs}초` : `${mins}분`;
    }
    return `${Math.max(1, secs)}초`;
  }

  function needsStandbyArchive() {
    if (!document.body.classList.contains('is-standby')) return false;
    const st = timer.state;
    const now = Date.now();
    const elapsedMs = timer.getElapsedMs(now);
    if (st.mode === 'stopwatch') {
      return elapsedMs >= 1000;
    }
    const isTargetMode = (st.mode === 'pomodoro' && st.phase === 'focus') || st.mode === 'countdown';
    if (!isTargetMode) return false;
    const targetMs = timer.getTargetMs();
    const remainingMs = targetMs > 0 ? Math.max(0, targetMs - elapsedMs) : 0;
    return targetMs > 0 && elapsedMs >= 1000 && remainingMs > 0;
  }

  // 1.10.4: 스탠바이에서 정지(나가기)하면 묻지 않고 자동 보관 — 확인 창 없음, 위쪽에 '보관되었습니다' 알림
  function archiveAndExitStandby(destination) {
    const dest = destination === 'clock' ? 'clock' : 'waiting';
    const st = timer.state;
    const now = Date.now();
    if (st.running) timer.pause(now);
    clearCompletionTimer();
    const mode = st.mode;
    const elapsedMs = timer.getElapsedMs(now);
    const savedSeconds = Math.max(1, Math.round(elapsedMs / 1000));
    const canUndo = typeof window.ChronoStorage.captureArchiveState === 'function';
    const undoBefore = canUndo ? window.ChronoStorage.captureArchiveState() : null;
    const undoTimer = timer.serialize(now);
    const undoSubject = prefs.selectedSubject;
    window.ChronoStorage.addLog({
      subject: prefs.selectedSubject,
      mode: mode === 'stopwatch' ? 'stopwatch' : 'partial',
      seconds: savedSeconds,
      memo: '',
      endedAt: now
    });
    timer.reset();
    persistActiveSession();
    syncWakeLock(false);
    syncMusicWithTimer(false);
    syncControlLabels();
    syncTimerConfigUI();
    renderLogsAndStats();
    afterSessionRecorded();
    syncResumeVaultBanner();
    finishStandbyExitNavigation(dest);
    const undoAfter = canUndo ? window.ChronoStorage.captureArchiveState() : null;
    archiveUndo = (undoBefore && undoAfter) ? {
      before: undoBefore,
      after: undoAfter,
      timer: undoTimer,
      subject: undoSubject,
      expiresAt: Date.now() + ARCHIVE_UNDO_MS + 600
    } : null;
    showArchivedToast(savedSeconds, Boolean(archiveUndo));
    return true;
  }

  function hideToastNow() {
    const el = dom.toastBanner;
    if (!el) return;
    if (toastTimerId) { clearTimeout(toastTimerId); toastTimerId = null; }
    if (toastLeaveId) { clearTimeout(toastLeaveId); toastLeaveId = null; }
    el.classList.add('is-leaving');
    toastLeaveId = setTimeout(function () {
      el.hidden = true;
      el.classList.remove('is-leaving', 'is-pop', 'is-swap', 'has-undo');
      toastLeaveId = null;
    }, 520);
  }

  // 2.0.0: 보관을 되돌리고 멈춘 자리부터 다시 집중
  function undoArchiveAndResume() {
    const u = archiveUndo;
    archiveUndo = null;
    hideToastNow();
    if (!u || Date.now() > u.expiresAt) return;
    if (timer.state.running || (timer.state.mode !== 'clock' && timer.getElapsedMs(Date.now()) > 0)) return;
    if (!window.ChronoStorage.restoreArchiveState(u.before, u.after)) {
      showToast('그사이 기록이 바뀌어 되돌리지 못했어요', 2600);
      return;
    }
    clearCompletionTimer();
    demoActive = false;
    if (u.subject) prefs.selectedSubject = u.subject;
    timer.restore(u.timer, Date.now());
    if (dom.chkDeskClockMode) dom.chkDeskClockMode.checked = false;
    if (dom.topbarDeskClockSwitch) dom.topbarDeskClockSwitch.classList.remove('is-active');
    persistActiveSession();
    syncModeUI();
    renderLogsAndStats();
    syncResumeVaultBanner();
    toggleTimerRun();
  }

  function finishStandbyExitNavigation(destination) {
    if (deckFlipped && casebackPeek) setDeckFlipped(false, true);
    setCasebackPeek(false, 1);
    if (destination === 'clock') {
      if (document.body.classList.contains('is-standby')) {
        trySwitchMode('clock');
      } else {
        animateStandbySwap(function () {
          trySwitchMode('clock');
          applyStandbyState(true, { fullscreen: false, auto: true });
        });
      }
      return;
    }
    if (document.body.classList.contains('is-standby')) {
      toggleStandby();
    }
  }


  function toggleStandby(opts) {
    const o = (opts && typeof opts === 'object' && !opts.type) ? opts : {};
    const willEnter = !document.body.classList.contains('is-standby');
    animateStandbySwap(function () { applyStandbyState(willEnter, o); });
  }

  function applyStandbyState(willEnter, o) {
    if (deckFlipped) {
      setDeckFlipped(false, true);
    }
    if (casebackPeek) {
      setCasebackPeek(false, 1);
    }
    document.body.classList.toggle('is-standby', willEnter);
    if (dom.standbyHud) dom.standbyHud.setAttribute('aria-hidden', String(!willEnter));
    if (willEnter) {
      const isDesktopFinePointer = Boolean(
        window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches
      );
      document.body.classList.toggle('is-focus-mode', Boolean(o.auto));
      // v1.8: 스탠바이는 스탠바이만 — 브라우저 전체 화면으로 바꾸지 않음 (사용자 요구)
      void isDesktopFinePointer;
      if (o.auto) {
        if (timer.state.mode !== 'clock') showToast('시계를 누르면 일시정지', 3000);
      } else {
        showToast('스탠바이 · 시계를 눌러 시작/정지', 3400);
      }
    } else {
      document.body.classList.remove('is-focus-mode');
      // v1.8: 데스크 시계를 뺀 모든 모드는 스탠바이에서만 작동 — 대기 보드로 돌아오면 멈춤
      if (timer.state.running && timer.state.mode !== 'clock') {
        toggleTimerRun();
      }
      if (!activeMusic && dom.musicPlayerDock) {
        dom.musicPlayerDock.hidden = true;
        setMusicDetailOpen(false);
      }
    }
    syncMusicControlsUI();
  }

  let pendingFullscreenWidths = null;
  let fsAnimCleanupTimer = 0;

  function getFullscreenAnimTargets() {
    if (document.body.classList.contains('is-standby')) {
      return [
        dom.satelliteMount || document.getElementById('satelliteMount'),
        document.querySelector('.hero-stage .readout-block')
      ].filter(function (el) { return el && el.getBoundingClientRect; });
    }
    const scene = document.querySelector('.monolith-scene');
    return scene ? [scene] : [];
  }

  function captureFullscreenWidths() {
    const targets = getFullscreenAnimTargets();
    pendingFullscreenWidths = targets.map(function (el) {
      return el.getBoundingClientRect().width;
    });
  }

  function runFullscreenOrganicGlide(entering) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      pendingFullscreenWidths = null;
      return;
    }
    const targets = getFullscreenAnimTargets();
    if (!targets.length) {
      pendingFullscreenWidths = null;
      return;
    }
    const prevWidths = pendingFullscreenWidths;
    pendingFullscreenWidths = null;

    clearTimeout(fsAnimCleanupTimer);
    document.body.classList.add('is-fullscreen-gliding');
    void document.body.offsetWidth;
    targets.forEach(function (el, i) {
      const afterW = el.getBoundingClientRect().width;
      if (!afterW) return;
      let sc;
      if (prevWidths && prevWidths[i] > 0) {
        sc = prevWidths[i] / afterW;
      } else {
        sc = entering ? 0.88 : 1.12;
      }
      sc = Math.max(0.62, Math.min(1.5, sc));
      if (Math.abs(sc - 1) < 0.015) return;
      el.style.transition = 'none';
      el.style.willChange = 'transform';
      el.style.transformOrigin = 'center center';
      el.style.transform = 'scale(' + sc.toFixed(4) + ')';
    });

    void document.body.offsetWidth;
    requestAnimationFrame(function () {
      targets.forEach(function (el) {
        if (!el.style.transform) return;
        el.style.transition = 'transform 0.56s cubic-bezier(0.16, 1, 0.3, 1)';
        el.style.transform = 'scale(1)';
      });
    });

    fsAnimCleanupTimer = setTimeout(function () {
      document.body.classList.remove('is-fullscreen-gliding');
      targets.forEach(function (el) {
        el.style.transition = '';
        el.style.transform = '';
        el.style.transformOrigin = '';
        el.style.willChange = '';
      });
    }, 600);
  }

  function isFullscreenActive() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function syncFullscreenSwitch() {
    const wasActive = document.body.classList.contains('is-fullscreen');
    const active = isFullscreenActive();
    document.body.classList.toggle('is-fullscreen', active);
    if (dom.chkStandbyMode) dom.chkStandbyMode.checked = active;
    if (dom.topbarStandbySwitch) dom.topbarStandbySwitch.classList.toggle('is-active', active);
    if (wasActive !== active) {
      runFullscreenOrganicGlide(active);
    }
  }

  function toggleFullscreen(wantFullscreen) {
    const active = isFullscreenActive();
    const target = typeof wantFullscreen === 'boolean' ? wantFullscreen : !active;
    if (target === active) {
      syncFullscreenSwitch();
      return;
    }
    captureFullscreenWidths();
    if (target) {
      const root = document.documentElement;
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      if (!req) {
        syncFullscreenSwitch();
        showToast('이 브라우저에서는 전체 화면을 지원하지 않습니다');
        return;
      }
      try {
        const res = req.call(root);
        if (res && typeof res.then === 'function') {
          res.then(syncFullscreenSwitch).catch(function () {
            syncFullscreenSwitch();
            showToast('전체 화면 전환이 차단되었습니다');
          });
        } else {
          syncFullscreenSwitch();
        }
      } catch (_) {
        syncFullscreenSwitch();
        showToast('전체 화면 전환이 차단되었습니다');
      }
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit && active) {
        try {
          const res = exit.call(document);
          if (res && typeof res.then === 'function') {
            res.then(syncFullscreenSwitch).catch(syncFullscreenSwitch);
          } else {
            syncFullscreenSwitch();
          }
        } catch (_) {
          syncFullscreenSwitch();
        }
      } else {
        syncFullscreenSwitch();
      }
    }
  }

  function updateDocumentTitle(snapshot) {
    const watchTitle = (CALIBER_META[mountedCaliberId] && CALIBER_META[mountedCaliberId].title) || 'NO.5 ELLIPSE';
    if (demoActive) {
      document.title = `[600× 시연] ${watchTitle}`;
      return;
    }
    if (snapshot.mode === 'clock') {
      document.title = `[${snapshot.digitalText}] ${watchTitle}`;
      return;
    }
    if (snapshot.running) {
      const phaseShort = snapshot.mode === 'stopwatch'
        ? '스톱워치'
        : (snapshot.phase === 'break' ? '휴식' : '집중');
      document.title = `[${snapshot.digitalText}] ${phaseShort} · ${watchTitle}`;
    } else {
      document.title = `CASPER — 시간을 보관하는 공방`;
    }
  }

  function checkHourlyChime(nowMs) {
    if (!prefs.hourlyChime || timer.state.mode !== 'clock' || demoActive) return;
    const d = new Date(nowMs);
    if (d.getMinutes() === 0 && d.getSeconds() <= 2) {
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${d.getHours()}`;
      if (key !== lastChimedHourKey) {
        lastChimedHourKey = key;
        if (prefs.mannerMode) {
          if (satellite) satellite.triggerVisualAlarm();
        } else if (prefs.alarmType === 'repeater' && typeof window.ChronoAudio.strikeHarmonicGong === 'function') {
          window.ChronoAudio.strikeHarmonicGong('low', 0);
          window.ChronoAudio.strikeHarmonicGong('high', 0.21);
        } else {
          window.ChronoAudio.strikeClassicGong('low', 0);
          window.ChronoAudio.strikeClassicGong('high', 0.25);
        }
      }
    }
  }

  function toggleAmbienceMute() {
    const t = Number(dom.sliderTick.value);
    const r = Number(dom.sliderRain.value);
    const c = Number(dom.sliderCafe.value);
    if (t > 0 || r > 0 || c > 0) {
      savedAmbience = { t: t, r: r, c: c };
      dom.sliderTick.value = '0';
      dom.sliderRain.value = '0';
      dom.sliderCafe.value = '0';
      syncMixerUI();
      showToast('백색소음 음소거됨 (M으로 복원)');
    } else if (savedAmbience) {
      dom.sliderTick.value = String(savedAmbience.t);
      dom.sliderRain.value = String(savedAmbience.r);
      dom.sliderCafe.value = String(savedAmbience.c);
      syncMixerUI();
      showToast('백색소음이 복원되었습니다');
    } else {
      window.ChronoAudio.stopAllAmbience();
      showToast('백색소음이 꺼져 있습니다');
    }
  }

  function syncMixerUI() {
    const t = Number(dom.sliderTick.value) || 0;
    const r = Number(dom.sliderRain.value) || 0;
    const c = Number(dom.sliderCafe.value) || 0;
    if (dom.valTick) dom.valTick.textContent = `${t}%`;
    if (dom.valRain) dom.valRain.textContent = `${r}%`;
    if (dom.valCafe) dom.valCafe.textContent = `${c}%`;
    if (dom.btnQuickTick) { dom.btnQuickTick.classList.toggle('is-on', t > 0); dom.btnQuickTick.setAttribute('aria-pressed', String(t > 0)); }
    if (dom.btnQuickRain) { dom.btnQuickRain.classList.toggle('is-on', r > 0); dom.btnQuickRain.setAttribute('aria-pressed', String(r > 0)); }
    if (dom.btnQuickCafe) { dom.btnQuickCafe.classList.toggle('is-on', c > 0); dom.btnQuickCafe.setAttribute('aria-pressed', String(c > 0)); }
    window.ChronoAudio.updateSettings({
      tickVol: t / 100,
      rainVol: r / 100,
      cafeVol: c / 100
    });
    syncNowPlayingLine();
  }

  // Delegated click handler (also handles backdrop dismissal & <summary> action isolation)
  document.addEventListener('click', function (e) {
    const heatCell = e.target && e.target.closest ? e.target.closest('.heat-cell[data-heat-date]') : null;
    if (heatCell) {
      const dk = heatCell.getAttribute('data-heat-date') || '';
      const secs = Number(heatCell.getAttribute('data-heat-secs')) || 0;
      const parts = dk.split('-');
      const label = parts.length === 3 ? `${Number(parts[1])}월 ${Number(parts[2])}일` : dk;
      showToast(`${heatCell.classList.contains('is-today') ? '오늘 · ' : ''}${label} · ${secs > 0 ? formatSecondsKo(secs) : '기록 없음'}`, 1600);
    }
    if (e.target === dom.workbenchSheet) {
      closeWorkbenchSheet();
      return;
    }
    if (e.target === dom.quickTimeSheet) {
      closeQuickTimeSheet();
      return;
    }
    if (dom.subjectSheet && dom.subjectSheet.classList.contains('is-open') &&
        !dom.subjectSheet.contains(e.target) &&
        !(dom.frontSubjectTag && dom.frontSubjectTag.contains(e.target))) {
      closeSubjectSheet();
    }
    if (e.target === dom.guideModal) {
      closeGuideModal();
      return;
    }
    if (e.target === dom.presetResetModal) {
      if (dom.presetResetModal) dom.presetResetModal.hidden = true;
      return;
    }
    if (e.target === dom.musicOverlayBackdrop) {
      hideMusicDock();
      return;
    }

    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.getAttribute('data-action');

    switch (action) {
      case 'toggle-manner':
        applyMannerMode(!prefs.mannerMode, true);
        break;

      case 'toggle-standby':
        toggleStandby();
        break;

      case 'open-guide':
        openGuideModal();
        break;

      case 'close-guide':
        closeGuideModal();
        break;

      case 'open-quick-time':
        if (document.body.classList.contains('is-standby')) break;
        openQuickTimeSheet();
        break;

      case 'confirm-quick-time':
        closeQuickTimeSheet({ commit: true });
        break;

      case 'close-quick-time':
        closeQuickTimeSheet();
        break;

      case 'open-subject-picker':
        openSubjectSheet();
        break;

      case 'close-subject-picker':
        closeSubjectSheet();
        break;

      case 'open-subject-manage':
        closeSubjectSheet();
        switchTab('timer');
        setDeckFlipped(true, false);
        break;

      case 'open-back-tab': {
        const tabId = target.getAttribute('data-tab') || 'atelier';
        switchTab(tabId);
        setDeckFlipped(true, false);
        break;
      }

      case 'toggle-timer':
        toggleTimerRun();
        break;

      case 'reset-timer':
        handleProtectedReset('타이머를 정리했습니다');
        break;

      case 'discard-session':
        discardCurrentSession();
        break;

      case 'restore-discarded': {
        const did = target.getAttribute('data-discard-id');
        const back = did && window.ChronoStorage.restoreDiscarded ? window.ChronoStorage.restoreDiscarded(did) : null;
        renderLogsAndStats();
        afterSessionRecorded();
        showToast(back ? `${formatGentleKo(back.seconds)}을 되살려 보관함에 넣었어요.` : '되살릴 수 있는 시간이 지났어요', 3000);
        break;
      }

      case 'resume-vault-session':
        resumeFromVault();
        break;

      case 'dismiss-resume-vault':
        if (window.ChronoStorage && typeof window.ChronoStorage.clearResumeVault === 'function') {
          window.ChronoStorage.clearResumeVault();
        }
        syncResumeVaultBanner();
        break;

      case 'accept-backup-prompt':
        downloadBackupFile();
        if (dom.backupPromptBanner) dom.backupPromptBanner.hidden = true;
        break;

      case 'dismiss-backup-prompt':
        if (dom.backupPromptBanner) dom.backupPromptBanner.hidden = true;
        break;

      case 'dismiss-ios-install':
        if (dom.iosInstallBanner) dom.iosInstallBanner.hidden = true;
        if (window.ChronoStorage && typeof window.ChronoStorage.loadSafetyMeta === 'function') {
          const meta = window.ChronoStorage.loadSafetyMeta();
          meta.iosInstallPrompted = true;
          window.ChronoStorage.saveSafetyMeta(meta);
        }
        break;

      case 'pick-sw-review': {
        const picked = Math.max(1, Math.min(720, Number(target.getAttribute('data-minutes')) || 60));
        if (dom.stopwatchReviewMinutes) dom.stopwatchReviewMinutes.value = String(picked);
        break;
      }

      case 'discard-sw-review':
        closeStopwatchReviewModal();
        persistActiveSession();
        showToast('스톱워치 기록을 비웠습니다');
        break;

      case 'save-stopwatch': {
        const elapsed = timer.getElapsedMs(Date.now());
        if (elapsed < 1000) {
          showToast('1초 이상 측정 후 저장할 수 있습니다');
          break;
        }
        const secs = Math.max(1, Math.round(elapsed / 1000));
        const saved = window.ChronoStorage.addLog({
          subject: prefs.selectedSubject,
          mode: 'stopwatch',
          seconds: secs,
          memo: '',
          endedAt: Date.now()
        });
        timer.reset();
        persistActiveSession();
        syncWakeLock(false);
        syncControlLabels();
        renderLogsAndStats();
        afterSessionRecorded();
        openReflectionModal(saved, `스톱워치 ${formatSecondsKo(secs)} 기록 완료`);
        break;
      }

      case 'flip-deck':
        if (!deckFlipped && target && target.id === 'btnFlipToBack') {
          // v1.7.3: the steel wheel turns to brass first, then the watch flips over
          if (target.classList.contains('is-turning')) break;
          startCasebackMotion();
          const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (reduce) { setDeckFlipped(true, false); break; }
          target.classList.add('is-turning');
          // 2.0.2: 톱니가 금색으로 도는 연출과 뒤집기를 거의 동시에 (280ms → 90ms)
          setTimeout(function () { setDeckFlipped(true, false); }, 90);
        } else {
          setDeckFlipped(!deckFlipped, false);
        }
        break;

      case 'switch-tab': {
        const nextTab = target.getAttribute('data-tab');
        switchTab(nextTab);
        if (nextTab === 'atelier') {
          handleAtelierDevTap();
        }
        break;
      }

      case 'dev-toggle-demo':
        if (!atelierState.devMode) break;
        setDeckFlipped(false, true);
        toggleDemoMode();
        break;

      case 'dev-add-session':
        if (!atelierState.devMode) break;
        window.ChronoStorage.addLog({
          subject: prefs.selectedSubject,
          mode: 'pomodoro',
          minutes: 60,
          memo: '[DEV] 테스트 가공 세션',
          endedAt: Date.now()
        });
        window.ChronoAudio.playCrownRatchet();
        renderLogsAndStats();
        showToast('[DEV] +60분 기록 추가');
        break;

      case 'dev-reset-parts': {
        if (!atelierState.devMode) break;
        const resetParts = {};
        const order = (window.CasperAtelier && Array.isArray(window.CasperAtelier.BUILD_ORDER))
          ? window.CasperAtelier.BUILD_ORDER
          : [];
        order.forEach(function (cid) { resetParts[cid] = []; });
        atelierState.assembledParts = resetParts;
        atelierState = window.ChronoStorage.saveAtelier(atelierState);
        if (dom.atelierStoryFeedback) dom.atelierStoryFeedback.hidden = true;
        window.ChronoAudio.playCrownRatchet();
        renderAtelier();
        showToast('[DEV] 부품 조립 초기화');
        break;
      }

      case 'dev-reset-all': {
        if (!atelierState.devMode) break;
        if (!window.confirm('[DEV] 누적 시간(lifetimeMinutes), 모든 기록, 조립 부품을 0으로 완전히 초기화할까요?')) break;
        if (window.ChronoStorage && typeof window.ChronoStorage.devResetAllProgress === 'function') {
          window.ChronoStorage.devResetAllProgress(Boolean(atelierState.devMode));
          atelierState = window.ChronoStorage.loadAtelier();
          timer.reset({ resetRound: true });
          clearCompletionTimer();
          if (dom.atelierStoryFeedback) dom.atelierStoryFeedback.hidden = true;
          syncModeUI();
          renderLogsAndStats();
          syncResumeVaultBanner();
          window.ChronoAudio.playCrownRatchet();
          showToast('[DEV] 전체 초기화 완료', 3200);
        }
        break;
      }

      case 'dev-preview-epilogue':
        if (!atelierState.devMode) break;
        openEpilogueOverlay();
        break;

      case 'onboarding-start-5m':
        startOnboardingFiveMinutes();
        break;

      case 'onboarding-dismiss':
        closeOnboardingOverlay(true);
        break;

      case 'open-prologue':
        runIntro(true);
        break;

      case 'open-epilogue':
        if (wbSheet.mode) closeWorkbenchSheet();
        openEpilogueOverlay();
        break;

      case 'wb-open':
        openWorkbenchSheet('detail', target.getAttribute('data-caliber'));
        break;

      case 'wb-info':
        openWorkbenchSheet('info', target.getAttribute('data-caliber'));
        break;

      case 'close-wb-sheet':
        closeWorkbenchSheet();
        break;

      case 'close-epilogue':
        closeEpilogueOverlay();
        break;

      case 'dismiss-feature-hint':
        dismissFeatureHint();
        break;

      case 'dismiss-cheer-banner':
        dismissCheerBanner();
        break;

      case 'apply-sw-update':
        if (waitingServiceWorker) {
          swUpdateRequested = true;
          persistActiveSession();
          waitingServiceWorker.postMessage({ type: 'SKIP_WAITING' });
        }
        break;

      case 'open-cheer-compose':
        openCheerComposeModal();
        break;

      case 'close-cheer-compose':
        closeCheerComposeModal();
        break;

      case 'submit-cheer-external': {
        if (!window.CasperCheers || !dom.cheerComposeInput) break;
        const check = window.CasperCheers.validateCheerText(dom.cheerComposeInput.value);
        if (!check.ok) {
          setCheerComposeError(check.message);
          break;
        }
        const url = window.CasperCheers.buildSubmitUrl(check.text);
        if (!url) {
          setCheerComposeError('외부 제출 링크가 아직 설정되지 않았습니다');
          break;
        }
        narrativeMeta.myCheer = check.text;
        saveNarrativeState();
        renderAtelier();
        closeCheerComposeModal();
        window.open(url, '_blank', 'noopener,noreferrer');
        showToast('응원 보관 · 제출 양식을 열었어요', 3400);
        break;
      }

      case 'toggle-codex-story': {
        const calId = target.getAttribute('data-caliber');
        if (!calId) break;
        expandedCodexCaliberId = (expandedCodexCaliberId === calId) ? null : calId;
        renderAtelier();
        break;
      }

      case 'assemble-part': {
        if (!window.CasperAtelier) break;
        const logs = window.ChronoStorage.loadLogs();
        const res = window.CasperAtelier.assembleNextPart(logs, atelierState, window.ChronoStorage.getLifetimeMinutes());
        if (!res.ok) {
          showToast('아직 조립 가능한 부품이 없습니다');
          break;
        }
        atelierState = window.ChronoStorage.saveAtelier(res.state);
        if (dom.atelierStoryFeedback && res.assembledPart && res.assembledPart.story) {
          dom.atelierStoryFeedback.innerHTML = [
            `<div class="atelier-story-feedback-meta">${escapeHtml(res.assembledPart.name)} 조립 완료</div>`,
            `<div class="atelier-story-feedback-quote">“${escapeHtml(res.assembledPart.story)}”</div>`
          ].join('');
          dom.atelierStoryFeedback.hidden = false;
        }
        if (res.completedCaliber && res.completedCaliberId) {
          atelierState.activeWatch = res.completedCaliberId;
          atelierState = window.ChronoStorage.saveAtelier(atelierState);
          window.ChronoAudio.strikeClassicGong('low', 0);
          window.ChronoAudio.strikeClassicGong('high', 0.24);
          showToast(`${res.completedCaliberName} 완성! 앞면에 장착했어요`, 4200);
          if (res.completedCaliberId === 'cal-a') {
            openEpilogueOverlay();
          } else {
            const cheerText = maybeConsumeDailyCheer();
            if (cheerText) showCheerBanner(cheerText);
          }
        } else {
          window.ChronoAudio.playCrownPull(true);
          const storyPreview = res.assembledPart.story ? ` — ${res.assembledPart.story}` : '';
          void storyPreview; showToast(`${res.assembledPart.name} 조립 완료`, 3000);
        }
        renderAtelier();
        maybePlayWorkbenchReveal(700);
        break;
      }

      case 'select-caliber': {
        const calId = target.getAttribute('data-caliber');
        if (!calId || !window.CasperAtelier) break;
        const snap = window.CasperAtelier.computeAtelierSnapshot(
          window.ChronoStorage.loadLogs(),
          atelierState,
          window.ChronoStorage.getLifetimeMinutes()
        );
        const found = snap.calibers.find(function (c) { return c.id === calId; });
        if (!found || !found.unlocked) {
          showToast('아직 완성되지 않은 칼리버입니다');
          break;
        }
        atelierState.activeWatch = calId;
        atelierState = window.ChronoStorage.saveAtelier(atelierState);
        window.ChronoAudio.playCrownRatchet();
        renderAtelier();
        showToast(`${found.name} 장착 완료`);
        break;
      }

      case 'set-mode':
        trySwitchMode(target.getAttribute('data-mode'));
        break;

      case 'step-mode-drum':
        stepModeDrum(Number(target.getAttribute('data-dir')) || 1);
        break;

      case 'undo-archive':
        undoArchiveAndResume();
        break;

      case 'standby-exit': {
        if (needsStandbyArchive()) {
          archiveAndExitStandby();
          break;
        }
        if (deckFlipped && casebackPeek) setDeckFlipped(false, true);
        setCasebackPeek(false, 1);
        if (timer.state.mode === 'clock') {
          if (document.body.classList.contains('is-standby')) {
            animateStandbySwap(function () {
              trySwitchMode('pomodoro');
              applyStandbyState(false, {});
            });
          } else {
            trySwitchMode('pomodoro');
          }
        } else if (document.body.classList.contains('is-standby')) {
          toggleStandby();
        }
        break;
      }

      case 'standby-cycle-mode': {
        if (timer.state.running) {
          timer.pause(Date.now());
          clearCompletionTimer();
          syncWakeLock(false);
          syncMusicWithTimer(false);
        }
        stepModeDrum(1);
        const modeNames = {
          clock: '데스크 시계',
          pomodoro: '포모도로',
          countdown: '타이머',
          stopwatch: '스톱워치'
        };
        showToast(modeNames[timer.state.mode] || '모드 변경', 1400);
        break;
      }

      case 'qt-preset-pomo': {
        if (timer.state.running) {
          showToast('일시정지 후 프리셋을 변경할 수 있습니다');
          break;
        }
        const slotAttr = target.getAttribute('data-slot');
        if (slotAttr !== null && slotAttr !== '') {
          prefs.activePomodoroSlot = Math.min(2, Math.max(0, Math.round(Number(slotAttr) || 0)));
          window.ChronoStorage.savePrefs(prefs);
        }
        const focus = Number(target.getAttribute('data-focus')) || 25;
        const brk = Number(target.getAttribute('data-break')) || 5;
        clearResetConfirm();
        timer.setPomodoroPreset(focus, brk);
        persistTimerMinutes();
        persistActiveSession();
        syncTimerConfigUI();
        syncControlLabels();
        window.ChronoAudio.playCrownRatchet();
        break;
      }

      case 'qt-preset-timer': {
        if (timer.state.running) {
          showToast('일시정지 후 프리셋을 변경할 수 있습니다');
          break;
        }
        const mins = Number(target.getAttribute('data-minutes')) || 15;
        clearResetConfirm();
        timer.setCountdownMinutes(mins);
        persistTimerMinutes();
        persistActiveSession();
        syncTimerConfigUI();
        syncControlLabels();
        window.ChronoAudio.playCrownRatchet();
        break;
      }

      case 'set-preset': {
        if (timer.state.running) {
          showToast('일시정지 후 프리셋을 변경할 수 있습니다');
          break;
        }
        if (dom.pomodoroPresetsRow && dom.pomodoroPresetsRow.contains(target)) {
          if (target.classList.contains('is-active') && presetDetailOpen) {
            presetDetailOpen = false;
            syncTimerConfigUI();
            break;
          }
          presetDetailOpen = true;
        }
        const slotAttr = target.getAttribute('data-slot');
        if (slotAttr !== null && slotAttr !== '') {
          prefs.activePomodoroSlot = Math.min(2, Math.max(0, Math.round(Number(slotAttr) || 0)));
          window.ChronoStorage.savePrefs(prefs);
        }
        const focus = Number(target.getAttribute('data-focus')) || 25;
        const brk = Number(target.getAttribute('data-break')) || 5;
        clearResetConfirm();
        timer.setPomodoroPreset(focus, brk);
        persistTimerMinutes();
        persistActiveSession();
        syncTimerConfigUI();
        syncControlLabels();
        window.ChronoAudio.playCrownRatchet();
        break;
      }

      case 'adjust-min': {
        const delta = Number(target.getAttribute('data-delta')) || 0;
        if (timer.state.running) {
          showToast('일시정지 후 조절할 수 있어요');
          break;
        }
        if (timer.state.mode === 'pomodoro') {
          const nextFocus = Math.min(60, Math.max(1, timer.state.focusMinutes + delta));
          if (nextFocus !== timer.state.focusMinutes) {
            clearResetConfirm();
            timer.setPomodoroPreset(nextFocus, timer.state.breakMinutes);
            updateActivePomodoroSlot(nextFocus, timer.state.breakMinutes);
            window.ChronoAudio.playCrownRatchet();
            persistTimerMinutes();
            persistActiveSession();
            syncTimerConfigUI();
            syncControlLabels();
          }
          break;
        }
        if (timer.adjustMinutes(delta)) {
          clearResetConfirm();
          window.ChronoAudio.playCrownRatchet();
          persistTimerMinutes();
          persistActiveSession();
          syncTimerConfigUI();
        }
        break;
      }

      case 'adjust-break': {
        const delta = Number(target.getAttribute('data-delta')) || 0;
        if (timer.state.running) {
          showToast('일시정지 후 조절할 수 있어요');
          break;
        }
        if (timer.state.mode !== 'pomodoro') break;
        const nextBreak = Math.min(30, Math.max(1, timer.state.breakMinutes + delta));
        if (nextBreak !== timer.state.breakMinutes) {
          clearResetConfirm();
          timer.setPomodoroPreset(timer.state.focusMinutes, nextBreak);
          updateActivePomodoroSlot(timer.state.focusMinutes, nextBreak);
          window.ChronoAudio.playCrownRatchet();
          persistTimerMinutes();
          persistActiveSession();
          syncTimerConfigUI();
          syncControlLabels();
        }
        break;
      }

      case 'reset-pomo-presets': {
        if (timer.state.running) {
          showToast('일시정지 후 초기화할 수 있어요');
          break;
        }
        if (dom.presetResetModal) {
          dom.presetResetModal.hidden = false;
        }
        break;
      }

      case 'close-preset-reset': {
        if (dom.presetResetModal) {
          dom.presetResetModal.hidden = true;
        }
        break;
      }

      case 'confirm-reset-pomo-presets': {
        if (dom.presetResetModal) {
          dom.presetResetModal.hidden = true;
        }
        if (timer.state.running) {
          showToast('일시정지 후 초기화할 수 있어요');
          break;
        }
        prefs.pomodoroPresets = [
          { focus: 15, break: 5 },
          { focus: 25, break: 5 },
          { focus: 50, break: 10 }
        ];
        prefs.activePomodoroSlot = 1;
        clearResetConfirm();
        timer.setPomodoroPreset(25, 5);
        window.ChronoStorage.savePrefs(prefs);
        persistTimerMinutes();
        persistActiveSession();
        syncTimerConfigUI();
        syncControlLabels();
        window.ChronoAudio.playCrownRatchet();
        showToast('프리셋을 기본값(15/5, 25/5, 50/10)으로 초기화했습니다');
        break;
      }

      case 'delete-subject': {
        const sub = target.getAttribute('data-subject');
        if (!sub) break;
        if (prefs.subjects.length <= 1) {
          showToast('최소 1개의 과목은 남겨야 합니다');
          break;
        }
        prefs.subjects = prefs.subjects.filter(function (s) { return s !== sub; });
        if (prefs.selectedSubject === sub) {
          prefs.selectedSubject = prefs.subjects[0];
        }
        window.ChronoStorage.savePrefs(prefs);
        renderSubjects();
        syncMotivationLine();
        window.ChronoAudio.playCrownRatchet();
        showToast(`'${sub}' 태그를 삭제했습니다`);
        break;
      }

      case 'reset-round':
        clearResetConfirm();
        clearCompletionTimer();
        timer.reset({ resetRound: true });
        persistActiveSession();
        syncWakeLock(false);
        syncTimerConfigUI();
        syncControlLabels();
        showToast('포모도로 라운드를 #1로 초기화했습니다');
        break;

      case 'select-subject':
      case 'select-subject-quick': {
        const sub = target.getAttribute('data-subject');
        if (sub && action === 'select-subject-quick') {
          selectSubjectQuick(sub, target);
        } else if (sub) {
          selectSubjectBack(sub, target);
        }
        break;
      }

      case 'set-alarm': {
        // 2.1.1: '미리 듣기' 버튼 대신 고르면 바로 그 소리가 울린다(무음은 빛으로)
        const nextAlarm = target.getAttribute('data-alarm');
        applyAlarmType(nextAlarm, true);
        if (window.ChronoAudio && typeof window.ChronoAudio.stopHarmonicRepeater === 'function') {
          window.ChronoAudio.stopHarmonicRepeater();
        }
        playConfiguredCompleteAlarm({ isTest: true });
        break;
      }

      case 'test-alarm':
        playConfiguredCompleteAlarm({ isTest: true });
        break;

      case 'mute-ambience':
        toggleAmbienceMute();
        break;

      case 'export-json':
        downloadBackupFile();
        break;

      case 'trigger-import':
        if (dom.importFileInput) dom.importFileInput.click();
        break;

      case 'clear-logs':
        if (window.confirm('저장된 모든 공부 기록을 삭제하시겠습니까?')) {
          window.ChronoStorage.clearAllLogs();
          renderLogsAndStats();
          showToast('공부 기록을 비웠습니다');
        }
        break;

      case 'delete-log': {
        const logId = target.getAttribute('data-log-id');
        if (logId) {
          window.ChronoStorage.deleteLog(logId);
          renderLogsAndStats();
        }
        break;
      }

      case 'save-reflection-only': {
        const savedMemo = saveReflectionMemoIfAny();
        closeReflectionModal();
        if (savedMemo) showToast('회고 메모가 저장되었습니다');
        break;
      }

      case 'close-reflection':
        closeReflectionModal();
        break;

      case 'play-music-preset': {
        const musicId = target.getAttribute('data-music-id');
        const found = getAllMusicItems().find(function (m) { return m.id === musicId; });
        if (found) loadMusicTrack(found.src, found.title, found.id);
        break;
      }

      case 'standby-toggle-music': {
        if (!isMusicSheetVisible()) {
          showMusicDock();
          musicDetailOpen = true;
        } else {
          hideMusicDock();
        }
        syncMusicControlsUI();
        break;
      }

      case 'close-music-sheet':
        hideMusicDock();
        break;

      case 'music-toggle-play':
        toggleMusicPlayPause();
        break;

      case 'music-stop': {
        // 2.1.1 r3: 정지 = 멈추고 처음으로(곡 선택은 유지)
        if (musicAudio && activeMusic) {
          musicAudio.pause();
          try { musicAudio.currentTime = 0; } catch (e) { /* ignore */ }
        }
        musicPlaying = false;
        syncMusicControlsUI();
        break;
      }

      case 'music-prev':
        stepMusicTrack(-1);
        break;

      case 'music-next':
        stepMusicTrack(1);
        break;

      case 'music-toggle-detail':
        setMusicDetailOpen(!musicDetailOpen);
        syncMusicControlsUI();
        break;

      case 'music-toggle-mute':
        if (prefs.mannerMode) {
          showToast('독서실 무음 매너 모드가 켜져 있습니다');
          break;
        }
        musicMuted = !musicMuted;
        if (musicAudio) musicAudio.volume = musicEffectiveVolume();
        syncMusicControlsUI();
        break;

      case 'quick-ambient': {
        const ch = target.getAttribute('data-channel');
        const map = { tick: dom.sliderTick, rain: dom.sliderRain, cafe: dom.sliderCafe };
        const slider = map[ch];
        if (slider) {
          window.ChronoAudio.ensureContext();
          const cur = Number(slider.value) || 0;
          slider.value = cur > 0 ? '0' : '40';
          syncMixerUI();
          const labels = { tick: '시계 초침 소리', rain: '빗소리', cafe: '카페' };
          const idleNote = (cur > 0 || (timer.state.running && timer.state.mode !== 'clock')) ? '' : ' · 타이머와 함께 재생';
          showToast(`${labels[ch] || ch} ${cur > 0 ? '꺼짐' : '켜짐'}${idleNote}`);
        }
        break;
      }

      case 'music-unload':
        unloadMusicTrack();
        break;
    }
  });

  // Form & Input Listeners
  if (dom.addSubjectForm) {
    dom.addSubjectForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const val = dom.newSubjectInput.value.trim().slice(0, 16);
      if (!val) return;
      if (!prefs.subjects.includes(val)) {
        prefs.subjects.push(val);
        if (prefs.subjects.length > 12) prefs.subjects.shift();
      }
      prefs.selectedSubject = val;
      window.ChronoStorage.savePrefs(prefs);
      dom.newSubjectInput.value = '';
      renderSubjects();
    });
  }

  if (dom.reflectionForm) {
    dom.reflectionForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const shouldStartBreak = activeReflectionCanStartBreak;
      const savedMemo = saveReflectionMemoIfAny();
      closeReflectionModal();
      if (shouldStartBreak && timer.state.mode === 'pomodoro' && timer.state.phase === 'break' && !timer.state.running) {
        requestNotificationPermissionOnce();
        window.ChronoAudio.ensureContext();
        timer.start(Date.now());
        persistActiveSession();
        scheduleCompletionTimer();
        syncWakeLock(true);
        syncMusicWithTimer(true);
        syncControlLabels();
        syncTimerConfigUI();
        enterFocusOnTimerStart();
        showToast(savedMemo ? '메모 저장 · 휴식 시작' : '휴식을 시작합니다');
      } else if (savedMemo) {
        showToast('회고 메모가 저장되었습니다');
      }
    });
  }

  if (dom.stopwatchReviewForm) {
    dom.stopwatchReviewForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const rawMins = dom.stopwatchReviewMinutes ? Number(dom.stopwatchReviewMinutes.value) : 60;
      const mins = Math.max(1, Math.min(720, Math.round(rawMins || 60)));
      const saved = window.ChronoStorage.addLog({
        subject: prefs.selectedSubject,
        mode: 'partial',
        minutes: mins,
        memo: '',
        endedAt: Date.now()
      });
      closeStopwatchReviewModal();
      persistActiveSession();
      renderLogsAndStats();
      afterSessionRecorded();
      showToast(`${formatMinutesKo(mins)} 금고에 보관`);
      openReflectionModal(saved, `${formatMinutesKo(mins)}이 금고에 보관되었습니다`, { isPartial: true });
    });
  }

  if (dom.chkAutoBreak) {
    dom.chkAutoBreak.addEventListener('change', function () {
      timer.state.autoStartBreak = dom.chkAutoBreak.checked;
    });
  }

  if (dom.chkCheersEnabled) {
    dom.chkCheersEnabled.addEventListener('change', function () {
      prefs.cheersEnabled = dom.chkCheersEnabled.checked;
      window.ChronoStorage.savePrefs(prefs);
      if (!prefs.cheersEnabled) {
        dismissCheerBanner();
      }
    });
  }

  if (dom.cheerComposeInput) {
    dom.cheerComposeInput.addEventListener('input', function () {
      syncCheerComposeCounter();
      setCheerComposeError('');
    });
  }

  if (dom.cheerComposeForm) {
    dom.cheerComposeForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!window.CasperCheers || !dom.cheerComposeInput) return;
      const check = window.CasperCheers.validateCheerText(dom.cheerComposeInput.value);
      if (!check.ok) {
        setCheerComposeError(check.message);
        return;
      }
      narrativeMeta.myCheer = check.text;
      saveNarrativeState();
      renderAtelier();
      closeCheerComposeModal();
      showToast('내가 남긴 한 줄을 공방에 보관했습니다', 3000);
    });
  }

  const topbarSwitchStackEl = document.querySelector('.topbar .topbar-switch-stack');
  let topbarEngageTimer = 0;
  function pulseTopbarSwitchEngage() {
    if (!topbarSwitchStackEl) return;
    topbarSwitchStackEl.classList.add('is-engaged');
    clearTimeout(topbarEngageTimer);
    topbarEngageTimer = setTimeout(function () {
      topbarSwitchStackEl.classList.remove('is-engaged');
    }, 1800);
  }
  if (topbarSwitchStackEl) {
    topbarSwitchStackEl.addEventListener('pointerdown', pulseTopbarSwitchEngage, { passive: true });
    topbarSwitchStackEl.addEventListener('change', pulseTopbarSwitchEngage);
  }

  // 2.1.1 — 스탠바이 설정 버튼: 들어가면 위쪽 3스위치가 차례로(쪼르르) 이 버튼 안으로 날아 들어가고,
  // 나가면 차례로 제자리로 돌아감. 스위치 노드를 그대로 옮기므로 체크 상태·이벤트는 그대로 유지.
  (function setupStandbySwitchDock() {
    const stack = topbarSwitchStackEl;
    const gear = document.getElementById('btnStandbySwitches');
    const pop = document.getElementById('standbySwitchPop');
    if (!stack || !gear || !pop) return;
    const home = stack.parentNode;
    const homeNext = stack.nextSibling;
    const layer = document.createElement('div');
    layer.className = 'sb-swc sb-switch-flight';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    let inStandby = document.body.classList.contains('is-standby');
    let lastGearRect = null;
    let runId = 0;
    let startTimer = 0;
    let anims = [];

    function reduceMotion() {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    function chips() { return Array.prototype.slice.call(stack.querySelectorAll('.topbar-switch-row')); }
    function stopFlights() {
      clearTimeout(startTimer);
      anims.forEach(function (a) { try { a.cancel(); } catch (e) { /* ignore */ } });
      anims = [];
      layer.textContent = '';
      stack.classList.remove('is-docking');
      chips().forEach(function (c) { c.style.visibility = ''; });
    }
    function gearRect() {
      const r = gear.getBoundingClientRect();
      if (r.width && r.height) lastGearRect = r;
      return lastGearRect;
    }
    function offsetTo(rect, target) {
      return {
        x: (target.left + target.width / 2) - (rect.left + rect.width / 2),
        y: (target.top + target.height / 2) - (rect.top + rect.height / 2)
      };
    }
    function gulp() {
      gear.classList.remove('is-gulp');
      void gear.offsetWidth;
      gear.classList.add('is-gulp');
    }
    function setPop(open) {
      if (open) {
        if (stack.parentNode !== pop) pop.appendChild(stack);
        pop.classList.remove('is-leaving');
        pop.hidden = false;
      } else if (!pop.hidden) {
        pop.classList.add('is-leaving');
        setTimeout(function () {
          if (pop.classList.contains('is-leaving')) { pop.hidden = true; pop.classList.remove('is-leaving'); }
        }, 200);
      }
      gear.setAttribute('aria-expanded', String(Boolean(open)));
    }

    // 2.1.1 r4: 복제본 대신 실제 칩을 움직임(바꿔치기 순간의 깜빡임 제거). 트랙 유리는 함께 서서히 사라지고/나타남.
    function chipAnim(chip, from, to, i, out) {
      return chip.animate([
        { transform: from, opacity: out ? 1 : 0 },
        { transform: to, opacity: out ? 0 : 1 }
      ], {
        duration: out ? 640 : 700,
        delay: (out ? 60 : 160) + i * 110,
        easing: out ? 'cubic-bezier(0.45, 0, 0.2, 1)' : 'cubic-bezier(0.16, 0.84, 0.3, 1)',
        fill: 'both'
      });
    }
    function flyTransform(rect, target, sc) {
      const d = offsetTo(rect, target);
      return 'translate(' + d.x.toFixed(1) + 'px, ' + d.y.toFixed(1) + 'px) scale(' + sc + ')';
    }

    // 들어갈 때: 시계 자리바꿈(0.46s)이 거의 끝난 뒤, 칩 하나씩 설정 버튼으로 스르륵
    function dockIn() {
      const id = ++runId;
      stopFlights();
      setPop(false);
      if (stack.parentNode !== home) home.insertBefore(stack, homeNext);
      startTimer = setTimeout(function () {
        if (id !== runId) return;
        const target = gearRect();
        const list = chips();
        const rects = list.map(function (c) { return c.getBoundingClientRect(); });
        if (reduceMotion() || !target || !rects.length || !rects[0].width) {
          pop.appendChild(stack);
          return;
        }
        stack.classList.add('is-docking');
        list.forEach(function (chip, i) {
          const sc = Math.min(0.4, target.height / Math.max(1, rects[i].height) * 0.45).toFixed(3);
          const a = chipAnim(chip, 'translate(0px, 0px) scale(1)', flyTransform(rects[i], target, sc), i, true);
          anims.push(a);
          a.onfinish = function () {
            if (id !== runId) return;
            gulp();
            if (i === list.length - 1) {
              anims.forEach(function (x) { try { x.cancel(); } catch (e) { /* ignore */ } });
              anims = [];
              pop.appendChild(stack);
              stack.classList.remove('is-docking');
            }
          };
        });
      }, 380);
    }

    // 나갈 때: 칩을 원래 자리에 두되 설정 버튼 자리에서 하나씩 스르륵 날아와 내려앉음
    function dockOut() {
      const id = ++runId;
      const from = lastGearRect;
      stopFlights();
      pop.hidden = true;
      pop.classList.remove('is-leaving');
      gear.setAttribute('aria-expanded', 'false');
      home.insertBefore(stack, homeNext);
      if (reduceMotion() || !from) return;
      stack.classList.add('is-docking');
      const list = chips();
      const rects = list.map(function (c) { return c.getBoundingClientRect(); });
      list.forEach(function (chip, i) {
        if (!rects[i].width) return;
        const sc = Math.min(0.4, from.height / Math.max(1, rects[i].height) * 0.45).toFixed(3);
        const a = chipAnim(chip, flyTransform(rects[i], from, sc), 'translate(0px, 0px) scale(1)', i, false);
        anims.push(a);
        a.onfinish = function () {
          if (id !== runId) return;
          if (i === list.length - 1) {
            anims.forEach(function (x) { try { x.cancel(); } catch (e) { /* ignore */ } });
            anims = [];
            stack.classList.remove('is-docking');
          }
        };
      });
    }

    gear.addEventListener('click', function (e) {
      e.stopPropagation();
      if (stack.parentNode !== pop) {
        // 날아 들어가는 중에 누르면 바로 정리하고 펼침
        runId++;
        stopFlights();
        pop.appendChild(stack);
      }
      gearRect();
      setPop(pop.hidden || pop.classList.contains('is-leaving'));
    });
    pop.addEventListener('click', function (e) { e.stopPropagation(); });
    pop.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    document.addEventListener('pointerdown', function (e) {
      if (pop.hidden || pop.contains(e.target) || gear.contains(e.target)) return;
      setPop(false);
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !pop.hidden) setPop(false);
    });
    window.addEventListener('resize', function () { if (inStandby) gearRect(); });

    new MutationObserver(function () {
      const now = document.body.classList.contains('is-standby');
      if (now === inStandby) return;
      inStandby = now;
      if (now) dockIn(); else dockOut();
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    if (inStandby) dockIn();
  })();

  if (dom.chkMannerMode) {
    dom.chkMannerMode.addEventListener('change', function () {
      applyMannerMode(dom.chkMannerMode.checked, true);
    });
  }

  if (dom.chkDeskClockMode) {
    dom.chkDeskClockMode.addEventListener('change', function () {
      const wantClock = dom.chkDeskClockMode.checked;
      if (wantClock) {
        if (needsStandbyArchive()) {
          dom.chkDeskClockMode.checked = false;
          if (dom.topbarDeskClockSwitch) dom.topbarDeskClockSwitch.classList.remove('is-active');
          archiveAndExitStandby('clock');
          return;
        }
        if (timer.state.running) {
          timer.pause(Date.now());
          clearCompletionTimer();
          syncWakeLock(false);
          syncMusicWithTimer(false);
        }
        // 1.8.5: measure the board layout BEFORE the mode changes, so the watch glides from where it
        // really was (switching mode first reflowed the board and the watch jumped/zoomed).
        if (document.body.classList.contains('is-standby')) {
          trySwitchMode('clock');
        } else {
          animateStandbySwap(function () {
            trySwitchMode('clock');
            applyStandbyState(true, { fullscreen: false, auto: true });
          });
        }
      } else {
        if (document.body.classList.contains('is-standby')) {
          animateStandbySwap(function () {
            trySwitchMode('pomodoro');
            applyStandbyState(false, {});
          });
        } else {
          trySwitchMode('pomodoro');
        }
      }
    });
  }

  if (dom.chkStandbyMode) {
    dom.chkStandbyMode.addEventListener('change', function () {
      toggleFullscreen(dom.chkStandbyMode.checked);
    });
  }
  document.addEventListener('fullscreenchange', syncFullscreenSwitch);
  document.addEventListener('webkitfullscreenchange', syncFullscreenSwitch);
  document.addEventListener('fullscreenerror', syncFullscreenSwitch);
  document.addEventListener('webkitfullscreenerror', syncFullscreenSwitch);

  if (dom.chkHourlyChime) {
    dom.chkHourlyChime.addEventListener('change', function () {
      prefs.hourlyChime = dom.chkHourlyChime.checked;
      window.ChronoStorage.savePrefs(prefs);
      // 2.1.1: 켜면 정각에 울릴 공 소리를 한 번 들려준다
      if (prefs.hourlyChime && !prefs.mannerMode && window.ChronoAudio) {
        window.ChronoAudio.ensureContext();
        if (prefs.alarmType === 'repeater' && typeof window.ChronoAudio.strikeHarmonicGong === 'function') {
          window.ChronoAudio.strikeHarmonicGong('low', 0);
          window.ChronoAudio.strikeHarmonicGong('high', 0.21);
        } else if (typeof window.ChronoAudio.strikeClassicGong === 'function') {
          window.ChronoAudio.strikeClassicGong('low', 0);
          window.ChronoAudio.strikeClassicGong('high', 0.25);
        }
      }
    });
  }

  if (dom.chkMusicAutoSync) {
    dom.chkMusicAutoSync.addEventListener('change', function () {
      setMusicAutoSync(dom.chkMusicAutoSync.checked);
    });
  }

  if (dom.chkDockAutoSync) {
    dom.chkDockAutoSync.addEventListener('change', function () {
      setMusicAutoSync(dom.chkDockAutoSync.checked);
    });
  }

  if (dom.sliderMusicVol) {
    dom.sliderMusicVol.addEventListener('input', function () {
      applyMusicVolume(dom.sliderMusicVol.value, false);
    });
    dom.sliderMusicVol.addEventListener('change', function () {
      applyMusicVolume(dom.sliderMusicVol.value, true);
    });
  }

  [dom.sliderTick, dom.sliderRain, dom.sliderCafe].forEach(function (slider) {
    if (slider) {
      slider.addEventListener('input', syncMixerUI);
    }
  });

  // v1.7.3: white noise plays only while a pomodoro/countdown/stopwatch is actually running
  let lastAmbienceActive = null;
  function syncAmbienceGate() {
    const active = Boolean(timer.state.running) && timer.state.mode !== 'clock';
    if (active === lastAmbienceActive) return;
    lastAmbienceActive = active;
    document.body.classList.toggle('is-timer-running', active);
    window.ChronoAudio.updateSettings({ ambienceActive: active });
    syncNowPlayingLine();
  }
  syncAmbienceGate();
  setInterval(syncAmbienceGate, 400);

  // 2.1.1: 설정의 분 숫자를 누르면 직접 입력(Enter·바깥 누르기로 적용, Esc로 취소)
  (function setupDirectMinuteInput() {
    const applyValue = function (kind, raw) {
      const st = timer.state;
      if (st.running) { showToast('일시정지 후 조절할 수 있어요'); return; }
      const v = Math.round(Number(raw));
      if (!Number.isFinite(v)) return;
      let changed = false;
      if (st.mode === 'pomodoro') {
        const f = kind === 'break' ? st.focusMinutes : Math.min(60, Math.max(1, v));
        const b = kind === 'break' ? Math.min(30, Math.max(1, v)) : st.breakMinutes;
        if (f !== st.focusMinutes || b !== st.breakMinutes) {
          timer.setPomodoroPreset(f, b);
          updateActivePomodoroSlot(f, b);
          changed = true;
        }
        if (kind === 'break' ? v !== b : v !== f) showToast(kind === 'break' ? '휴식은 1~30분이에요' : '집중은 1~60분이에요');
      } else if (st.mode === 'countdown' && kind !== 'break') {
        const cur = st.overrideTargetMinutes !== null ? st.overrideTargetMinutes : st.countdownMinutes;
        if (v !== cur) changed = Boolean(timer.adjustMinutes(v - cur));
      }
      if (changed) {
        clearResetConfirm();
        window.ChronoAudio.playCrownRatchet();
        persistTimerMinutes();
        persistActiveSession();
        syncPomodoroPresetButtons();
        syncControlLabels();
      }
      syncTimerConfigUI();
    };
    const open = function (el) {
      if (!el || el.querySelector('input')) return;
      if (timer.state.running) { showToast('일시정지 후 조절할 수 있어요'); return; }
      const kind = el.id === 'configBreakDisplay' ? 'break' : 'focus';
      const cur = parseInt(el.textContent, 10) || '';
      el.classList.add('is-editing');
      el.innerHTML = '';
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.pattern = '[0-9]*';
      input.maxLength = 3;
      input.className = 'finetune-input';
      input.value = String(cur);
      input.setAttribute('aria-label', kind === 'break' ? '휴식 분 입력' : '집중 분 입력');
      el.appendChild(input);
      let done = false;
      const finish = function (apply) {
        if (done) return;
        done = true;
        el.classList.remove('is-editing');
        const val = input.value.replace(/[^0-9]/g, '');
        if (apply && val !== '') applyValue(kind, val);
        else syncTimerConfigUI();
      };
      input.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if (e.key === 'Enter') { e.preventDefault(); finish(true); }
        else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
      });
      input.addEventListener('blur', function () { finish(true); });
      setTimeout(function () { input.focus(); input.select(); }, 0);
    };
    ['configMinutesDisplay', 'configBreakDisplay'].forEach(function (id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('title', '눌러서 직접 입력');
      el.addEventListener('click', function () { open(el); });
      el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !el.querySelector('input')) { e.preventDefault(); open(el); } });
    });
  })();

  // 2.1.1: 설정 ± 버튼은 꾹 누르면 계속 바뀐다(처음엔 천천히, 점점 빠르게)
  (function setupStepHoldRepeat() {
    let holdTimer = null;
    let holdBtn = null;
    let holdCount = 0;
    const stopHold = function () {
      if (holdTimer) clearTimeout(holdTimer);
      holdTimer = null;
      holdBtn = null;
      holdCount = 0;
    };
    const tick = function () {
      if (!holdBtn || !document.body.contains(holdBtn)) { stopHold(); return; }
      holdCount += 1;
      holdBtn.click();
      holdTimer = setTimeout(tick, holdCount > 8 ? 70 : 140);
    };
    document.addEventListener('pointerdown', function (e) {
      const btn = e.target && e.target.closest ? e.target.closest('#timeConfigCard .step-btn') : null;
      if (!btn) return;
      stopHold();
      holdBtn = btn;
      holdTimer = setTimeout(tick, 420);
    });
    ['pointerup', 'pointercancel', 'pointerleave', 'blur'].forEach(function (ev) {
      (ev === 'blur' ? window : document).addEventListener(ev, function (e) {
        if (ev === 'pointerleave' && e.target !== holdBtn) return;
        stopHold();
      }, true);
    });
  })();

  if (dom.importFileInput) {
    dom.importFileInput.addEventListener('change', function () {
      const file = dom.importFileInput.files && dom.importFileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const res = window.ChronoStorage.importBackupJson(String(reader.result || ''));
          atelierState = window.ChronoStorage.loadAtelier();
          renderLogsAndStats();
          showToast(`복원 완료 · ${res.added}건 추가`);
        } catch (err) {
          showToast(err.message || 'JSON 복원 실패');
        }
        dom.importFileInput.value = '';
      };
      reader.readAsText(file);
    });
  }

  // Watch-side 3D Rotating Mode Drum (wheel, touch/pointer swipe, tap, keyboard)
  if (dom.modeDrumChassis) {
    dom.modeDrumChassis.addEventListener('wheel', function (e) {
      e.preventDefault();
      const now = performance.now();
      if (now - lastDrumWheelMs < 130) return;
      lastDrumWheelMs = now;
      stepModeDrum(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
  }

  if (dom.modeDrumViewport) {
    let drumDragStartY = null;
    let drumDragSwiped = false;

    dom.modeDrumViewport.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      drumDragStartY = e.clientY;
      drumDragSwiped = false;
      if (dom.modeDrumViewport.setPointerCapture) {
        try { dom.modeDrumViewport.setPointerCapture(e.pointerId); } catch (err) {}
      }
    });

    dom.modeDrumViewport.addEventListener('pointermove', function (e) {
      if (drumDragStartY === null) return;
      const dy = e.clientY - drumDragStartY;
      if (Math.abs(dy) >= 16) {
        drumDragSwiped = true;
        drumDragStartY = e.clientY;
        stepModeDrum(dy < 0 ? 1 : -1);
      }
    });

    dom.modeDrumViewport.addEventListener('pointerup', function () {
      if (drumDragStartY !== null && !drumDragSwiped) {
        stepModeDrum(1);
      }
      drumDragStartY = null;
      drumDragSwiped = false;
    });

    dom.modeDrumViewport.addEventListener('pointercancel', function () {
      drumDragStartY = null;
      drumDragSwiped = false;
    });

    dom.modeDrumViewport.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        stepModeDrum(-1);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        e.stopPropagation();
        stepModeDrum(1);
      }
    });
  }

  // Keyboard shortcuts (A-1 modifier guard, A-2 restore Tab -> S, A-3 session protection)
  document.addEventListener('keydown', function (e) {
    const targetEl = e.target;
    const tag = (targetEl && targetEl.tagName) || '';
    const isTextInput = tag === 'TEXTAREA' || tag === 'SELECT' || (
      tag === 'INPUT' && targetEl.type !== 'checkbox' && targetEl.type !== 'range'
    );
    if (isTextInput) {
      if (e.key === 'Escape' && dom.reflectionModal && !dom.reflectionModal.hidden) {
        closeReflectionModal();
      }
      return;
    }

    // A-1: Never hijack browser/OS shortcuts (Cmd+F, Ctrl+P, Cmd+1..4, Ctrl+R, etc.)
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Escape') {
      if (dom.cheerComposeModal && !dom.cheerComposeModal.hidden) {
        closeCheerComposeModal();
      } else if (dom.workbenchSheet && !dom.workbenchSheet.hidden) {
        closeWorkbenchSheet();
      } else if (dom.epilogueOverlay && !dom.epilogueOverlay.hidden) {
        closeEpilogueOverlay();
      } else if (dom.onboardingOverlay && !dom.onboardingOverlay.hidden) {
        closeOnboardingOverlay(true);
      } else if (dom.quickTimeSheet && !dom.quickTimeSheet.hidden) {
        closeQuickTimeSheet();
      } else if (dom.subjectSheet && !dom.subjectSheet.hidden) {
        closeSubjectSheet();
      } else if (dom.guideModal && !dom.guideModal.hidden) {
        closeGuideModal();
      } else if (dom.presetResetModal && !dom.presetResetModal.hidden) {
        dom.presetResetModal.hidden = true;
      } else if (isMusicSheetVisible()) {
        hideMusicDock();
      } else if (dom.reflectionModal && !dom.reflectionModal.hidden) {
        closeReflectionModal();
      } else if (document.body.classList.contains('is-standby')) {
        if (needsStandbyArchive()) {
          archiveAndExitStandby();
        } else {
          toggleStandby();
        }
      } else if (deckFlipped) {
        setDeckFlipped(false, false);
      }
      return;
    }

    // Block single-key shortcuts while any modal or bottom sheet is open
    if (isAnyModalOpen()) return;

    if (e.code === 'Space') {
      if (timer.state.mode !== 'clock') {
        e.preventDefault();
        toggleTimerRun();
      }
      return;
    }

    const lower = (e.key || '').toLowerCase();
    if (lower === 's' && !document.body.classList.contains('is-standby')) {
      setDeckFlipped(!deckFlipped, false);
    } else if (lower === 'r' && timer.state.mode !== 'clock') {
      handleProtectedReset('타이머 초기화');
    } else if (lower === 'f') {
      toggleFullscreen();
    } else if (lower === 'p') {
      toggleMusicPlayPause();
    } else if (lower === 'm') {
      toggleAmbienceMute();
    } else if (e.key === '1') {
      trySwitchMode('clock');
    } else if (e.key === '2') {
      trySwitchMode('pomodoro');
    } else if (e.key === '3') {
      trySwitchMode('countdown');
    } else if (e.key === '4') {
      trySwitchMode('stopwatch');
    }
  });

  // Re-acquire Wake Lock, snap immediately & check for SW updates (at most once/hour) when returning
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      syncWakeLock(timer.state.running);
      const evt = timer.tick(Date.now());
      if (evt) handleCompletionEvent(evt);
      if (swRegistration && typeof swRegistration.update === 'function') {
        const nowMs = Date.now();
        const shouldCheck = (window.CasperVersion && typeof window.CasperVersion.shouldCheckForUpdate === 'function')
          ? window.CasperVersion.shouldCheckForUpdate(lastSwUpdateCheckMs, nowMs)
          : (nowMs - lastSwUpdateCheckMs >= 3600000);
        if (shouldCheck) {
          lastSwUpdateCheckMs = nowMs;
          swRegistration.update().catch(function () {});
        }
      }
    }
  });

  // v1.7.3: the caseback movement runs off the same snapshot as the front watch,
  // so it turns, reverses and stops exactly when the front movement does.
  let cbAlgebraTiltEls = null;
  let cbAlgebraTiltKey = '';
  function stepAlgebraTiltSheen() {
    if (!cbGravity.ok || !casebackArtEl) return;
    if (!cbAlgebraTiltEls) {
      cbAlgebraTiltEls = {
        plate: casebackArtEl.querySelector('.a1-tilt-sheen'),
        glass: casebackArtEl.querySelector('.a1-glass-sheen')
      };
    }
    const tx = Math.max(-6, Math.min(6, (cbGravity.x / 9.8) * 6));
    const ty = Math.max(-6, Math.min(6, (cbGravity.y / 9.8) * 6));
    const key = tx.toFixed(1) + '|' + ty.toFixed(1);
    if (key === cbAlgebraTiltKey) return;
    cbAlgebraTiltKey = key;
    if (cbAlgebraTiltEls.plate) {
      cbAlgebraTiltEls.plate.style.transform = 'translate(' + tx.toFixed(1) + 'px, ' + ty.toFixed(1) + 'px)';
    }
    if (cbAlgebraTiltEls.glass) {
      cbAlgebraTiltEls.glass.style.transform = 'translate(' + (tx * 0.7).toFixed(1) + 'px, ' + (ty * 0.7).toFixed(1) + 'px)';
    }
  }

  function syncCaseback(snap, nowPerf) {
    if (!casebackArtEl || !snap) return;
    const dt = casebackLastPerf ? Math.min(100, Math.max(0, nowPerf - casebackLastPerf)) : 0;
    casebackLastPerf = nowPerf;
    if (!deckFlipped) return;
    if (nowPerf < casebackHoldUntil) return;
    const cbCal = casebackArtEl.getAttribute('data-caseback') || '';
    const isManualCaseback = cbCal === 'cal-a' || cbCal === 'cal-g' || cbCal === 'cal-h';
    if (!isManualCaseback) {
      stepCasebackRotor(dt);
    } else if (cbCal === 'cal-a') {
      stepAlgebraTiltSheen();
    }
    const isTimerMode = snap.mode === 'pomodoro' || snap.mode === 'countdown' || snap.mode === 'stopwatch';
    const hours = isTimerMode && typeof snap.rawHours === 'number' ? snap.rawHours : (Number(snap.tHours) || 0);
    const minutes = hours * 60;
    const sec = Number(snap.secondsSweep) || 0;
    if (snap.running) casebackBalT += dt;
    const bal = 46 * Math.sin(casebackBalT * 0.001 * Math.PI * 2 * 3);

    // NO.8 HARMONIC silent centrifugal governor: high-speed smooth spin during repeater chimes + inertial coast-down
    const dtSec = dt * 0.001;
    if (cbGovernorActive) {
      cbGovernorSpeed += (1080 - cbGovernorSpeed) * Math.min(1, dtSec * 12);
    } else if (cbGovernorSpeed > 0.5) {
      cbGovernorSpeed *= Math.exp(-dtSec * 4.2);
      if (cbGovernorSpeed <= 0.5) cbGovernorSpeed = 0;
    }
    if (cbGovernorSpeed > 0) {
      cbGovernorAngle = (cbGovernorAngle + cbGovernorSpeed * dtSec) % 360;
    }

    const key = sec.toFixed(3) + '|' + minutes.toFixed(3) + '|' + bal.toFixed(1) + '|' + cbGovernorAngle.toFixed(1);
    if (key === casebackLastKey) return;
    casebackLastKey = key;
    if (!casebackParts) {
      casebackParts = {};
      ['sec', 'esc', 'bal', 'center', 'third', 'barrel', 'governor'].forEach(function (k) {
        casebackParts[k] = Array.prototype.slice.call(casebackArtEl.querySelectorAll('.cb-' + k));
      });
    }
    const setRot = function (k, deg) {
      const list = casebackParts[k];
      for (let i = 0; i < list.length; i++) list[i].style.transform = 'rotate(' + deg + 'deg)';
    };
    setRot('sec', (sec * 6).toFixed(2));
    setRot('esc', String(-Math.round(sec * 8) * 12));
    setRot('bal', bal.toFixed(1));
    setRot('center', (minutes * 6).toFixed(2));
    setRot('third', (-minutes * 48).toFixed(2));
    setRot('barrel', (-minutes * 0.75).toFixed(2));
    setRot('governor', cbGovernorAngle.toFixed(1));
  }

  // v1.7.3: the automatic rotor swings to hang toward the ground, driven by the phone's motion sensor.
  // Mass side of the rotor points at 215deg (screen coords) when the pivot rotation is 0.
  const CB_ROTOR_MASS_DEG = 220;
  const cbGravity = { x: 0, y: 0, ok: false };
  let cbRotorAngle = 0;
  let cbRotorVel = 0;
  let cbRotorEls = null;
  let cbMotionAsked = false;
  function onCasebackMotion(e) {
    const g = e && e.accelerationIncludingGravity;
    if (!g || g.x === null || g.y === null) return;
    let gx = Number(g.x) || 0;
    let gy = Number(g.y) || 0;
    if (/iPhone|iPad|iPod/.test(navigator.userAgent)) { gx = -gx; gy = -gy; }
    const ang = (screen.orientation && typeof screen.orientation.angle === 'number')
      ? screen.orientation.angle
      : (typeof window.orientation === 'number' ? window.orientation : 0);
    const r = -ang * Math.PI / 180;
    // device frame: x right, y up the screen. Rotate into the current screen frame.
    const sx = gx * Math.cos(r) - gy * Math.sin(r);
    const sy = gx * Math.sin(r) + gy * Math.cos(r);
    // "down" in screen coordinates (y grows downward) is opposite the reaction vector
    cbGravity.x = -sx;
    cbGravity.y = sy;
    if (!cbGravity.ok) {
      cbGravity.ok = true;
      if (casebackArtEl) casebackArtEl.classList.add('has-gravity');
    }
  }
  // v1.8: iOS는 '사용자 터치 안'에서만 센서 권한을 물을 수 있음. 스와이프(pointerup)는 제스처로 안 쳐서
  // 거절되던 문제 → touchend/click에서도 요청하고, 실패하면 다음 터치 때 다시 시도.
  let cbMotionListening = false;
  let cbMotionPending = false;
  function startCasebackMotion() {
    if (cbMotionListening || cbMotionPending || typeof window.DeviceMotionEvent === 'undefined') return;
    const listen = function () {
      if (cbMotionListening) return;
      cbMotionListening = true;
      cbMotionAsked = true;
      window.addEventListener('devicemotion', onCasebackMotion);
    };
    const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS && typeof DeviceMotionEvent.requestPermission === 'function') {
      cbMotionPending = true;
      let req;
      try { req = DeviceMotionEvent.requestPermission(); } catch (err) { cbMotionPending = false; return; }
      Promise.resolve(req).then(function (res) {
        cbMotionPending = false;
        if (res === 'granted') listen();
      }).catch(function () { cbMotionPending = false; });
    } else {
      listen();
    }
  }
  ['touchend', 'click'].forEach(function (type) {
    [document.querySelector('.watch-frame .satellite-mount'), dom.backControlDeck, document.getElementById('btnFlipToBack')].forEach(function (el) {
      if (el) el.addEventListener(type, function () { startCasebackMotion(); }, { passive: true });
    });
  });
  function stepCasebackRotor(dtMs) {
    if (!cbGravity.ok || !casebackArtEl) return;
    if (!cbRotorEls) cbRotorEls = Array.prototype.slice.call(casebackArtEl.querySelectorAll('.cb-rotor-pivot'));
    if (!cbRotorEls.length) return;
    const dt = Math.min(0.05, Math.max(0, dtMs / 1000));
    if (!dt) return;
    const mag = Math.hypot(cbGravity.x, cbGravity.y);
    const target = Math.atan2(cbGravity.y, cbGravity.x);
    const mass = (CB_ROTOR_MASS_DEG + cbRotorAngle) * Math.PI / 180;
    // pendulum: pull toward gravity in proportion to how upright the phone is, with bearing friction
    const pull = 90 * Math.min(1, mag / 9.8) * Math.sin(target - mass);
    const acc = pull - 2.4 * cbRotorVel;
    cbRotorVel += acc * dt;
    cbRotorAngle += cbRotorVel * dt * 180 / Math.PI;
    cbRotorAngle = ((cbRotorAngle % 360) + 360) % 360;
    const rotCss = 'rotate(' + cbRotorAngle.toFixed(2) + 'deg)';
    for (let i = 0; i < cbRotorEls.length; i++) {
      cbRotorEls[i].style.transform = rotCss;
    }
  }

  if (typeof window.DeviceMotionEvent !== 'undefined' &&
      !(/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))) {
    startCasebackMotion();
  }

  // v1.7.3: swipe the watch sideways on the main screen to turn it over and look at the caseback
  // (caseback only, no settings panels). Swipe again or tap to turn it back.
  var casebackPeek = false;
  var casebackPeekPending = false;

  // 2.1.2: 케이스백 그림에는 시계 10개분(약 3,700개 요소)이 다 들어 있고, 안 쓰는 것은 숨겨만 둠.
  // 설정을 열 때마다 숨긴 것까지 스타일 계산을 해서 첫 프레임이 늦었음 → 지금 시계의 것만 문서에 두고
  // 나머지는 자리표(주석)만 남겨 잠시 빼 둔다. 시계를 바꾸면 다시 넣고 그 시계 기준으로 다시 고른다.
  let cbPrunedFor = null;
  const cbStash = [];
  function pruneCasebackVariants() {
    if (!casebackArtEl) return;
    const cal = casebackArtEl.getAttribute('data-caseback') || '';
    if (cal === cbPrunedFor) return;
    const svg = casebackArtEl.querySelector('svg');
    if (!svg) return;
    cbPrunedFor = cal;
    // 1) 빼 둔 것을 모두 제자리로
    cbStash.forEach(function (it) { if (!it.el.parentNode && it.ph.parentNode) it.ph.parentNode.insertBefore(it.el, it.ph.nextSibling); });
    syncCasebackCaliber(cal); // 빼 두었던 동안 못 받은 각인 글자도 맞춤
    // 2) 후보(시계별 크라운·무브먼트 묶음)에 자리표를 한 번만 만들어 둠
    Array.prototype.forEach.call(svg.children, function (el) {
      const cls = el.getAttribute('class') || '';
      if (!/(^|\s)(cb-crown|cb-v-[a-z0-9-]+)(\s|$)/.test(cls)) return;
      if (cbStash.some(function (it) { return it.el === el; })) return;
      const ph = document.createComment('cb');
      el.parentNode.insertBefore(ph, el);
      cbStash.push({ el: el, ph: ph });
    });
    // 3) 지금 시계에서 안 보이는 것만 뺌
    const hide = cbStash.filter(function (it) { return getComputedStyle(it.el).display === 'none'; });
    hide.forEach(function (it) { it.el.remove(); });
    casebackParts = null;
    cbRotorEls = null;
    cbAlgebraTiltEls = null;
    casebackLastKey = '';
  }
  function setCasebackPeek(on, dir) {
    casebackPeek = Boolean(on);
    const flipper = dom.monolithFlipper;
    if (!flipper) return;
    if (casebackPeek) pruneCasebackVariants();
    if (casebackPeek) {
      const front = flipper.querySelector('.monolith-face.is-front');
      const h = front ? front.getBoundingClientRect().height : 0;
      if (h > 120) flipper.style.setProperty('--peek-h', Math.round(h) + 'px');
    }
    flipper.classList.toggle('is-peek', casebackPeek);
    flipper.classList.toggle('turn-rev', dir < 0);
  }
  function bindSwipe(el, onSwipe, onTap) {
    if (!el) return;
    let sx = 0, sy = 0, st = 0, id = null, suppressClick = false;
    el.addEventListener('click', function (e) {
      if (!suppressClick) return;
      suppressClick = false;
      e.stopPropagation();
      e.preventDefault();
    }, true);
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('.delta-bezel-hit, .delta-pusher, .delta-pusher-overlay, .crown-control, .crown-touch-overlay, .harmonic-repeater-lever, .harmonic-lever-overlay')) {
        return;
      }
      suppressClick = false;
      id = e.pointerId; sx = e.clientX; sy = e.clientY; st = Date.now();
    }, true);
    el.addEventListener('pointerup', function (e) {
      if (id !== e.pointerId) return;
      id = null;
      const dx = e.clientX - sx, dy = e.clientY - sy, t = Date.now() - st;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4 && t < 900) {
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 120);
        onSwipe(dx > 0 ? 1 : -1);
      } else if (onTap && Math.abs(dx) < 8 && Math.abs(dy) < 8 && t < 400) {
        onTap();
      }
    }, true);
    el.addEventListener('pointercancel', function () { id = null; }, true);
  }
  bindSwipe(document.querySelector('.watch-frame .satellite-mount'), function (dir) {
    if (deckFlipped || isAnyModalOpen()) return;
    if (satellite && satellite.isCrownPulled && satellite.isCrownPulled()) return;
    startCasebackMotion();
    // Anchor BEFORE toggling .is-peek so .monolith-face.is-front is still flat at rotateY(0deg)
    casebackPreAnchored = anchorCasebackToWatch(true);
    setCasebackPeek(true, dir);
    casebackPeekPending = true;
    setDeckFlipped(true, false);
  });
  bindSwipe(dom.backControlDeck, function (dir) {
    if (!deckFlipped || !casebackPeek) return;
    dom.monolithFlipper.classList.toggle('turn-rev', dir < 0);
    setDeckFlipped(false, false);
  }, function () {
    if (deckFlipped && casebackPeek) setDeckFlipped(false, false);
  });
  bindSwipe(casebackArtEl, function (dir) {
    if (!deckFlipped || !casebackPeek) return;
    dom.monolithFlipper.classList.toggle('turn-rev', dir < 0);
    setDeckFlipped(false, false);
  }, function () {
    if (deckFlipped && casebackPeek) setDeckFlipped(false, false);
  });

  function syncCasebackCaliber(caliberId) {
    if (!casebackArtEl) return;
    casebackArtEl.setAttribute('data-caseback', caliberId);
    const meta = CALIBER_META[caliberId];
    if (!meta) return;
    const title = String(meta.title).replace(/\s*\(.*\)\s*$/, '');
    const m = /^NO\.(\d+)\s+(.*)$/.exec(title);
    const num = m ? m[1] : '5';
    const name = m ? m[2] : title;
    const put = function (cls, text) {
      const list = casebackArtEl.querySelectorAll(cls);
      for (let i = 0; i < list.length; i++) list[i].textContent = text;
    };
    put('.pb-t-no', 'NO.' + num);
    put('.pb-t-name', name);
    put('.pb-t-serial', 'C0' + num + '-00001');
    put('.pb-t-cal', 'C0' + num);
  }

  // Smooth mechanical hand/disc glide when switching modes (no abrupt hand snapping)
  let lastDialMode = null;
  let lastRenderedDial = null;
  let dialGlide = null;

  function lerpAngleWrap(fromVal, toVal, period, t) {
    const half = period / 2;
    let delta = ((toVal - fromVal) % period + period) % period;
    if (delta > half) delta -= period;
    return ((fromVal + delta * t) % period + period) % period;
  }

  // 2.1.2: 매 프레임 matchMedia를 새로 만들지 않게 한 번만 만들어 둠
  const REDUCE_MOTION_MQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function getSmoothDialSnapshot(snap, nowPerf) {
    if (!snap) return snap;
    const reduce = REDUCE_MOTION_MQ ? REDUCE_MOTION_MQ.matches : false;
    const targetRaw = typeof snap.rawHours === 'number' ? snap.rawHours : (Number(snap.tHours) || 0);
    const targetT = Number(snap.tHours) || 0;
    const targetS = Number(snap.secondsSweep) || 0;

    if (demoActive || reduce || !lastRenderedDial) {
      dialGlide = null;
      lastDialMode = snap.mode;
      lastRenderedDial = { rawHours: targetRaw, tHours: targetT, secondsSweep: targetS };
      return snap;
    }

    if (snap.mode !== lastDialMode) {
      lastDialMode = snap.mode;
      const diffRaw = Math.abs(targetRaw - lastRenderedDial.rawHours);
      const diffS = Math.abs(targetS - lastRenderedDial.secondsSweep);
      if (diffRaw > 0.005 || diffS > 0.15) {
        dialGlide = {
          startPerf: nowPerf,
          durationMs: 560,
          fromRaw: lastRenderedDial.rawHours,
          fromT: lastRenderedDial.tHours,
          fromS: lastRenderedDial.secondsSweep
        };
      }
    }

    if (!dialGlide) {
      lastRenderedDial = { rawHours: targetRaw, tHours: targetT, secondsSweep: targetS };
      return snap;
    }

    const p = Math.min(1, Math.max(0, (nowPerf - dialGlide.startPerf) / dialGlide.durationMs));
    const ease = 1 - Math.pow(1 - p, 4); // smooth mechanical ease-out quart
    if (p >= 1) {
      dialGlide = null;
      lastRenderedDial = { rawHours: targetRaw, tHours: targetT, secondsSweep: targetS };
      return snap;
    }

    const curRaw = dialGlide.fromRaw + (targetRaw - dialGlide.fromRaw) * ease;
    const curT = ((curRaw % 12) + 12) % 12;
    const curS = lerpAngleWrap(dialGlide.fromS, targetS, 60, ease);
    lastRenderedDial = { rawHours: curRaw, tHours: curT, secondsSweep: curS };

    const angles = (window.TimerCore && typeof window.TimerCore.computeSatelliteAngles === 'function')
      ? window.TimerCore.computeSatelliteAngles(curT, curS)
      : snap.angles;

    return Object.assign({}, snap, {
      rawHours: curRaw,
      tHours: curT,
      secondsSweep: curS,
      angles: angles
    });
  }

  // Main Animation Loop (foreground 60fps) + 1s background heartbeat
  let lastGaugeShow = null, lastGaugeTransform = '', lastGaugePct = '';
  function renderFrame(nowPerf) {
    const dt = Math.min(100, Math.max(0, nowPerf - lastPerfMs));
    lastPerfMs = nowPerf;

    const nowMs = Date.now();
    if (demoActive) {
      demoEpochMs += dt * 600;
    }

    const evt = timer.tick(nowMs);
    if (evt) handleCompletionEvent(evt);

    const snap = timer.getDialSnapshot(nowMs, demoActive ? demoEpochMs : undefined);
    const dialSnap = getSmoothDialSnapshot(snap, nowPerf);
    if (satellite) satellite.render(dialSnap, nowPerf);
    syncCaseback(dialSnap, nowPerf);
    wbLiveTick();

    if (dom.digitalReadout && snap.digitalText !== lastDigitalText) {
      lastDigitalText = snap.digitalText;
      dom.digitalReadout.innerHTML = String(snap.digitalText).replace(/[^0-9:\-+ ]/g, '').replace(/:/g, '<span class="dr-colon">:</span>');
    }
    if (dom.remainingGauge && dom.remainingGaugeFill) {
      const showReserve = Boolean(snap.isCountdown) && !demoActive;
      // 2.1.2: 값이 바뀔 때만 DOM에 씀(매 프레임 같은 값을 다시 쓰지 않게)
      if (dom.remainingGauge.hidden) dom.remainingGauge.hidden = false;
      if (lastGaugeShow !== showReserve) {
        lastGaugeShow = showReserve;
        dom.remainingGauge.classList.toggle('is-inactive', !showReserve);
        dom.remainingGauge.setAttribute('aria-hidden', String(!showReserve));
      }
      if (showReserve) {
        const ratio = Math.max(0, Math.min(1, Number(snap.remainingRatio) || 0));
        const tf = `scaleX(${ratio.toFixed(4)})`;
        if (tf !== lastGaugeTransform) { lastGaugeTransform = tf; dom.remainingGaugeFill.style.transform = tf; }
        const pct = String(Math.round(ratio * 100));
        if (pct !== lastGaugePct) { lastGaugePct = pct; dom.remainingGauge.setAttribute('aria-valuenow', pct); }
        dom.remainingGauge.classList.toggle('is-break', snap.phase === 'break');
        dom.remainingGauge.classList.toggle('is-warning', Boolean(snap.isWarning));
      }
    }
    syncStandbyEndTime(snap, nowMs);
    syncPhaseBadge(snap);

    const titleKey = `${snap.mode}:${snap.running}:${snap.digitalText}:${demoActive}`;
    if (titleKey !== lastTitleText) {
      lastTitleText = titleKey;
      updateDocumentTitle(snap);
    }

    requestAnimationFrame(renderFrame);
  }

  // Background-safe 1-second heartbeat for completion detection, title sync, and hourly chime
  setInterval(function () {
    const nowMs = Date.now();
    const evt = timer.tick(nowMs);
    if (evt) handleCompletionEvent(evt);
    checkHourlyChime(nowMs);
    syncAndroidTimerNotice();
    if (document.hidden) {
      const snap = timer.getDialSnapshot(nowMs);
      updateDocumentTitle(snap);
    }
  }, 1000);

  // Persist active session cleanly before tab unload / iOS background suspension
  window.addEventListener('pagehide', function () {
    stopHarmonicRepeaterSession();
    persistActiveSession();
  });
  window.addEventListener('beforeunload', function () {
    stopHarmonicRepeaterSession();
    persistActiveSession();
  });

  // Initial Hydrate (Brushed Steel single theme)
  applySteelTheme();
  applyMannerMode(prefs.mannerMode, false);
  applyAlarmType(prefs.alarmType, false);
  if (dom.chkHourlyChime) dom.chkHourlyChime.checked = Boolean(prefs.hourlyChime);
  if (dom.chkCheersEnabled) dom.chkCheersEnabled.checked = prefs.cheersEnabled !== false;
  if (dom.appVersionLabel && window.CASPER_VERSION) {
    dom.appVersionLabel.textContent = 'v' + String(window.CASPER_VERSION).replace(/\.0$/, '');
  }
  setMusicAutoSync(prefs.musicAutoSync !== false);
  renderMusicPresets();
  syncMusicControlsUI();
  renderSubjects();

  setupNoticeStack();
  setupGlassSegments();

  // Phase 1-3: Restore active session (if any) from localStorage
  (function restoreSavedSessionOnBoot() {
    if (!window.ChronoStorage || typeof window.ChronoStorage.loadActiveSession !== 'function') return;
    const saved = window.ChronoStorage.loadActiveSession();
    if (!saved || saved.mode === 'clock') return;
    const res = timer.restore(saved, Date.now());
    if (!res.restored) return;
    if (res.completedEvent) {
      // Save stopped state first so a reload cannot double-complete
      persistActiveSession();
      syncModeUI();
      handleCompletionEvent(res.completedEvent);
    } else if (res.needsStopwatchReview) {
      persistActiveSession();
      syncModeUI();
      openStopwatchReviewModal();
    } else {
      syncModeUI();
      if (timer.state.running) {
        scheduleCompletionTimer();
        syncWakeLock(true);
        showToast('진행 중이던 세션을 불러왔어요', 2800);
        enterFocusOnTimerStart();
      }
    }
  })();

  bindQuickTimeWheels();
  if (window.ChronoStorage && typeof window.ChronoStorage.flushStalePocket === 'function') {
    window.ChronoStorage.flushStalePocket(Date.now());
  }
  syncModeUI();
  renderLogsAndStats();
  (function maybeWelcomeBack() {
    if (isBrandNewUserOnBoot) return;
    try {
      const recent = window.ChronoStorage.loadLogs();
      let lastAt = 0;
      recent.forEach(function (l) { if (l && Number(l.endedAt) > lastAt) lastAt = Number(l.endedAt); });
      const now = Date.now();
      const gapDays = lastAt ? (now - lastAt) / 86400000 : 0;
      const lastWelcome = Number(narrativeMeta.lastWelcomeAt) || 0;
      if (gapDays >= 3 && (now - lastWelcome) > 3 * 86400000) {
        narrativeMeta.lastWelcomeAt = now;
        if (typeof window.ChronoStorage.saveNarrativeMeta === 'function') window.ChronoStorage.saveNarrativeMeta(narrativeMeta);
        setTimeout(function () { showToast(MICROCOPY.welcomeBack, 5200); }, 900);
      }
    } catch (e) {}
  })();
  syncResumeVaultBanner();
  maybeShowIosInstallBanner();
  loadCheersPool();
  if (isBrandNewUserOnBoot) {
    openOnboardingOverlay();
  }
  runIntro();
  tagGlassFadeAll(GF_FRONT_SEL); // 2.1.2: 켜질 때 앞면 조작부가 나타나는 애니메이션도 유리가 툭 바뀌지 않게
  scheduleBootPrewarm();
  requestAnimationFrame(renderFrame);

  // Safe PWA Service Worker registration (http/https only; skipped safely on file://)
  // Never force-reloads while a timer is running; surfaces an update banner when idle.
  if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      const shouldReload = (window.CasperVersion && typeof window.CasperVersion.shouldReloadOnControllerChange === 'function')
        ? window.CasperVersion.shouldReloadOnControllerChange({ requested: swUpdateRequested, alreadyReloading: swRefreshing })
        : (swUpdateRequested && !swRefreshing);
      if (!shouldReload) return;
      swRefreshing = true;
      window.location.reload();
    });

    navigator.serviceWorker.register('sw.js').then(function (reg) {
      swRegistration = reg;
      lastSwUpdateCheckMs = Date.now();

      function trackWaiting(worker) {
        if (!worker) return;
        waitingServiceWorker = worker;
        syncSwUpdateBanner();
      }

      if (reg.waiting) {
        trackWaiting(reg.waiting);
      }

      reg.addEventListener('updatefound', function () {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', function () {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            trackWaiting(reg.waiting || newWorker);
          }
        });
      });
    }).catch(function () {});
  }
})();
