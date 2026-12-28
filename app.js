(() => {
  'use strict';

  const STREETS = window.LVIV_STREETS_DATA || [];
  if (!STREETS.length) {
    document.getElementById('prompt-target').textContent = 'Помилка завантаження даних вулиць';
    return;
  }

  // Key Lviv reference landmarks (optional helper pins)
  const LANDMARKS = [
    { name: 'Ратуша / пл. Ринок', coords: [49.8419, 24.0315], emoji: '🏛' },
    { name: 'Оперний театр', coords: [49.8441, 24.0263], emoji: '🎭' },
    { name: 'Головний вокзал', coords: [49.8397, 23.9946], emoji: '🚆' },
    { name: 'Високий замок', coords: [49.8483, 24.0394], emoji: '⛰' },
    { name: 'Стрийський парк', coords: [49.8240, 24.0289], emoji: '🌳' },
    { name: 'Личаківський цвинтар', coords: [49.8327, 24.0566], emoji: '🕯' },
    { name: 'Львівська політехніка', coords: [49.8355, 24.0145], emoji: '🎓' },
    { name: 'Аеропорт «Львів»', coords: [49.8125, 23.9561], emoji: '✈️' },
    { name: 'Арена Львів', coords: [49.7753, 24.0278], emoji: '🏟' },
    { name: 'Сихів / Центр Довженка', coords: [49.7964, 24.0596], emoji: '🏙' },
  ];

  const COLORS = {
    unansweredLight: '#2563eb',
    unansweredDark: '#60a5fa',
    hoverLight: '#1d4ed8',
    hoverDark: '#93c5fd',
    try1: '#16a34a',
    try2: '#eab308',
    try3: '#f97316',
    try4: '#ef4444',
    wrongFlash: '#dc2626',
    choiceTarget: '#7c3aed',
    learnSelected: '#0ea5e9',
    dimmed: '#94a3b8',
  };

  // DOM Elements
  const elPreset = document.getElementById('preset-select');
  const elModeTabs = document.querySelectorAll('.mode-tab');
  const elPromptPrefix = document.getElementById('prompt-prefix');
  const elPromptTarget = document.getElementById('prompt-target');
  const elPromptHint = document.getElementById('prompt-hint-badge');
  const elQuizActions = document.getElementById('hud-quiz-actions');
  const elHudStats = document.getElementById('hud-stats');
  const elStatProgress = document.getElementById('stat-progress');
  const elStatAccuracy = document.getElementById('stat-accuracy');
  const elStatTimer = document.getElementById('stat-timer');
  const elBtnHint = document.getElementById('btn-hint');
  const elBtnReveal = document.getElementById('btn-reveal');
  const elBtnRestart = document.getElementById('btn-restart');
  const elBtnList = document.getElementById('btn-list');
  const elBtnSound = document.getElementById('btn-sound');
  const elIconSoundOn = document.getElementById('icon-sound-on');
  const elIconSoundOff = document.getElementById('icon-sound-off');
  const elBtnTheme = document.getElementById('btn-theme');
  const elIconMoon = document.getElementById('icon-moon');
  const elIconSun = document.getElementById('icon-sun');
  const elBtnBasemap = document.getElementById('btn-basemap');
  const elBtnZoomAll = document.getElementById('btn-zoom-all');
  const elBtnZoomCenter = document.getElementById('btn-zoom-center');
  const elBtnLandmarks = document.getElementById('btn-landmarks');
  const elBtnToggleLabels = document.getElementById('btn-toggle-labels');
  const elLegendPill = document.getElementById('legend-pill');
  const elFeedbackToast = document.getElementById('feedback-toast');
  const elChoicePanel = document.getElementById('choice-panel');
  const elChoiceGrid = document.getElementById('choice-grid');
  const elLearnCard = document.getElementById('learn-card');
  const elLearnDistrict = document.getElementById('learn-district');
  const elLearnTitle = document.getElementById('learn-title');
  const elLearnHint = document.getElementById('learn-hint');
  const elLearnMeta = document.getElementById('learn-meta');
  const elBtnLearnClose = document.getElementById('btn-learn-close');

  // Dialogs
  const elResultDialog = document.getElementById('result-dialog');
  const elResultPresetLabel = document.getElementById('result-preset-label');
  const elResultScore = document.getElementById('result-score');
  const elResultTime = document.getElementById('result-time');
  const elResultClicks = document.getElementById('result-clicks');
  const elResultBest = document.getElementById('result-best');
  const elCount1 = document.getElementById('count-1');
  const elCount2 = document.getElementById('count-2');
  const elCount3 = document.getElementById('count-3');
  const elCount4 = document.getElementById('count-4');
  const elMissedSection = document.getElementById('missed-section');
  const elMissedList = document.getElementById('missed-list');
  const elBtnPracticeMistakes = document.getElementById('btn-practice-mistakes');
  const elBtnPlayAgain = document.getElementById('btn-play-again');

  const elDirectoryDialog = document.getElementById('directory-dialog');
  const elDirectorySearch = document.getElementById('directory-search');
  const elDirectoryDistrict = document.getElementById('directory-district');
  const elDirectoryList = document.getElementById('directory-list');
  const elBtnExportCsv = document.getElementById('btn-export-csv');

  // Fallback light-dismiss for browsers without native <dialog closedby="any"> (e.g. Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    }
  }

  // App State
  const state = {
    mode: 'pin', // 'pin' | 'choice' | 'learn'
    preset: 'all',
    theme: localStorage.getItem('lviv_quiz_theme') || 'light',
    basemap: localStorage.getItem('lviv_quiz_basemap') || 'map', // 'map' | 'satellite'
    soundEnabled: localStorage.getItem('lviv_quiz_sound') !== 'false',
    showLandmarks: false,
    showLearnLabels: false,

    activeStreets: [],
    queue: [],
    currentIndex: 0,
    attemptsOnCurrent: 0,
    revealedCurrent: false,
    totalClicks: 0,
    solvedMap: new Map(), // streetId -> attempts (1,2,3,4)
    lastMistakeIds: [],

    startTimeMs: null,
    elapsedSeconds: 0,
    timerHandle: null,
    flashHandle: null,
    toastHandle: null,
    beaconMarker: null,
    selectedLearnId: null,
    choiceLocked: false,
  };

  // Web Audio lightweight synth for crisp Seterra-like feedback
  let audioCtx = null;
  function playTone(type) {
    if (!state.soundEnabled) return;
    try {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtx) audioCtx = new AudioContextCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const playNote = (freq, start, dur, gainVal, wave = 'sine') => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      };

      if (type === 'correct') {
        playNote(587.33, now, 0.12, 0.11); // D5
        playNote(880.0, now + 0.07, 0.16, 0.1); // A5
      } else if (type === 'wrong') {
        playNote(220, now, 0.15, 0.1, 'triangle');
        playNote(175, now + 0.08, 0.16, 0.09, 'triangle');
      } else if (type === 'win') {
        playNote(523.25, now, 0.14, 0.11);
        playNote(659.25, now + 0.1, 0.14, 0.11);
        playNote(783.99, now + 0.2, 0.16, 0.11);
        playNote(1046.5, now + 0.32, 0.32, 0.13);
      }
    } catch {
      // Ignore audio errors
    }
  }

  // Initialize Leaflet Map with ZERO street labels (CartoDB Positron / Dark Matter No Labels)
  const map = L.map('map', {
    center: [49.8397, 24.0297],
    zoom: 13,
    minZoom: 11,
    maxZoom: 18,
    zoomControl: true,
    preferCanvas: false,
  });

  const TILE_LAYERS = {
    light: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
      maxNativeZoom: 16,
      maxZoom: 19,
    },
    dark: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
      maxNativeZoom: 16,
      maxZoom: 19,
    },
    satellite: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
      maxNativeZoom: 18,
      maxZoom: 19,
    },
  };

  let tileLayer = null;
  function updateBasemap() {
    if (tileLayer) map.removeLayer(tileLayer);
    const key = state.basemap === 'satellite' ? 'satellite' : state.theme;
    const cfg = TILE_LAYERS[key];
    tileLayer = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxNativeZoom: cfg.maxNativeZoom,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
    const isSat = state.basemap === 'satellite';
    elBtnBasemap.setAttribute('aria-pressed', String(isSat));
    elBtnBasemap.textContent = isSat ? '🗺 Схема' : '🛰 Супутник';
  }

  // Layer groups
  const streetsLayerGroup = L.layerGroup().addTo(map);
  const landmarksLayerGroup = L.layerGroup();
  const learnLabelsGroup = L.layerGroup();
  const streetLayers = new Map(); // id -> { street, visibleLines, hitLines, isHovered }

  // Build Landmark Markers
  LANDMARKS.forEach((lm) => {
    const icon = L.divIcon({
      className: '',
      html: `<div class="landmark-pin">${lm.emoji} ${lm.name}</div>`,
      iconSize: null,
      iconAnchor: [0, 12],
    });
    L.marker(lm.coords, { icon, interactive: false }).addTo(landmarksLayerGroup);
  });

  // Helpers
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function formatLength(meters) {
    if (meters >= 1000) return `${(meters / 1000).toFixed(2).replace('.', ',')} км`;
    return `${meters} м`;
  }

  function getStreetsForPreset(preset) {
    if (preset === 'all') return [...STREETS];
    if (preset === 'top25') return STREETS.filter((s) => s.isTop25);
    if (preset === 'center') return STREETS.filter((s) => s.isCenter);
    if (preset === 'mistakes') {
      const set = new Set(state.lastMistakeIds);
      const list = STREETS.filter((s) => set.has(s.id));
      return list.length ? list : STREETS.filter((s) => s.isTop25);
    }
    return STREETS.filter((s) => s.district === preset);
  }

  function getPresetLabel(preset) {
    const opt = elPreset.querySelector(`option[value="${preset}"]`);
    return opt ? opt.textContent : preset;
  }

  function getStrokeWidth(street, isSolvedOrSelected = false) {
    const z = map.getZoom();
    let base = 4.5;
    if (z <= 12) base = 4;
    else if (z === 13) base = 4.8;
    else if (z === 14) base = 5.5;
    else if (z === 15) base = 6.5;
    else base = 8;

    // Make very short historic-center streets slightly easier to spot
    if (street.lengthM < 250 && z <= 14) base += 1;
    if (isSolvedOrSelected) base += 1.5;
    return base;
  }

  function getAttemptColor(attempts) {
    if (attempts <= 1) return COLORS.try1;
    if (attempts === 2) return COLORS.try2;
    if (attempts === 3) return COLORS.try3;
    return COLORS.try4;
  }

  function getStreetStyle(streetId, extra = {}) {
    const entry = streetLayers.get(streetId);
    if (!entry) return {};
    const { street, isHovered } = entry;
    const isDark = state.theme === 'dark' || state.basemap === 'satellite';

    if (extra.flashColor) {
      return {
        color: extra.flashColor,
        weight: getStrokeWidth(street, true) + 2,
        opacity: 1,
        lineCap: 'round',
        lineJoin: 'round',
      };
    }

    if (state.mode === 'learn') {
      const isSelected = state.selectedLearnId === streetId;
      return {
        color: isSelected
          ? COLORS.learnSelected
          : isHovered
            ? (isDark ? COLORS.hoverDark : COLORS.hoverLight)
            : (isDark ? COLORS.unansweredDark : COLORS.unansweredLight),
        weight: getStrokeWidth(street, isSelected || isHovered),
        opacity: isSelected ? 1 : isHovered ? 0.95 : 0.78,
        lineCap: 'round',
        lineJoin: 'round',
      };
    }

    if (state.mode === 'choice') {
      const target = getCurrentTarget();
      if (target && target.id === streetId) {
        return {
          color: COLORS.choiceTarget,
          weight: getStrokeWidth(street, true) + 2,
          opacity: 1,
          lineCap: 'round',
          lineJoin: 'round',
        };
      }
      if (state.solvedMap.has(streetId)) {
        return {
          color: getAttemptColor(state.solvedMap.get(streetId)),
          weight: getStrokeWidth(street, false),
          opacity: 0.75,
          lineCap: 'round',
          lineJoin: 'round',
        };
      }
      return {
        color: COLORS.dimmed,
        weight: Math.max(2.5, getStrokeWidth(street, false) - 1.5),
        opacity: 0.35,
        lineCap: 'round',
        lineJoin: 'round',
      };
    }

    // Pin mode (Classic Seterra)
    if (state.solvedMap.has(streetId)) {
      const att = state.solvedMap.get(streetId);
      return {
        color: getAttemptColor(att),
        weight: getStrokeWidth(street, true),
        opacity: 0.92,
        lineCap: 'round',
        lineJoin: 'round',
      };
    }

    return {
      color: isHovered
        ? (isDark ? COLORS.hoverDark : COLORS.hoverLight)
        : (isDark ? COLORS.unansweredDark : COLORS.unansweredLight),
      weight: getStrokeWidth(street, isHovered),
      opacity: isHovered ? 1 : 0.78,
      lineCap: 'round',
      lineJoin: 'round',
    };
  }

  function applyStyle(streetId, extra = {}) {
    const entry = streetLayers.get(streetId);
    if (!entry) return;
    const style = getStreetStyle(streetId, extra);
    entry.visibleLines.forEach((line) => {
      line.setStyle(style);
      if (extra.bringToFront) line.bringToFront();
    });
  }

  function refreshAllStyles() {
    for (const id of streetLayers.keys()) {
      applyStyle(id);
    }
  }

  function showToast(text, kind = 'info', duration = 1800) {
    clearTimeout(state.toastHandle);
    elFeedbackToast.textContent = text;
    elFeedbackToast.className = `feedback-toast toast-${kind}`;
    elFeedbackToast.hidden = false;
    state.toastHandle = setTimeout(() => {
      elFeedbackToast.hidden = true;
    }, duration);
  }

  function clearBeaconAndFlash() {
    if (state.flashHandle) {
      clearInterval(state.flashHandle);
      state.flashHandle = null;
    }
    if (state.beaconMarker) {
      map.removeLayer(state.beaconMarker);
      state.beaconMarker = null;
    }
  }

  function startFlashingTarget(street) {
    clearBeaconAndFlash();
    const icon = L.divIcon({
      className: '',
      html: '<div class="beacon-ring"></div>',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
    state.beaconMarker = L.marker(street.center, { icon, interactive: false }).addTo(map);

    let toggle = false;
    state.flashHandle = setInterval(() => {
      toggle = !toggle;
      applyStyle(street.id, {
        flashColor: toggle ? '#ef4444' : '#ffffff',
        bringToFront: true,
      });
    }, 320);
  }

  function getCurrentTarget() {
    if (state.currentIndex >= state.queue.length) return null;
    return state.queue[state.currentIndex];
  }

  function fitToStreets(streets, animate = true) {
    if (!streets.length) return;
    const allCoords = [];
    streets.forEach((s) => {
      allCoords.push(s.bounds[0], s.bounds[1]);
    });
    map.fitBounds(L.latLngBounds(allCoords), {
      padding: [36, 36],
      maxZoom: 16,
      animate,
    });
  }

  // Render active street layers on map
  function renderStreetsOnMap() {
    streetsLayerGroup.clearLayers();
    learnLabelsGroup.clearLayers();
    streetLayers.clear();
    clearBeaconAndFlash();

    // Sort longer streets first so shorter Old Town streets render ON TOP and are easy to click!
    const ordered = [...state.activeStreets].sort((a, b) => b.lengthM - a.lengthM);

    ordered.forEach((street) => {
      const visibleLines = [];
      const hitLines = [];

      street.segments.forEach((seg) => {
        // Visible styled polyline
        const vis = L.polyline(seg, {
          interactive: false,
          smoothFactor: 1.1,
        }).addTo(streetsLayerGroup);
        visibleLines.push(vis);

        // Wide invisible hit-target polyline (forgiving Seterra click area)
        const hit = L.polyline(seg, {
          color: '#000',
          weight: 20,
          opacity: 0,
          interactive: true,
        }).addTo(streetsLayerGroup);

        hit.on('mouseover', () => {
          if (map.dragging && map.dragging._draggable && map.dragging._draggable._moving) return;
          const entry = streetLayers.get(street.id);
          if (!entry) return;
          entry.isHovered = true;
          if (state.mode !== 'choice') applyStyle(street.id);

          if (state.mode === 'learn' && !state.showLearnLabels) {
            hit.bindTooltip(street.name, {
              sticky: true,
              direction: 'top',
              offset: [0, -8],
              className: 'street-popup-tooltip',
            }).openTooltip();
          }
        });

        hit.on('mouseout', () => {
          const entry = streetLayers.get(street.id);
          if (!entry) return;
          entry.isHovered = false;
          if (state.mode !== 'choice') applyStyle(street.id);
          if (hit.getTooltip()) hit.unbindTooltip();
        });

        hit.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          handleStreetClick(street, e.latlng);
        });

        hitLines.push(hit);
      });

      // Learn-mode static label
      L.tooltip({
        permanent: true,
        direction: 'center',
        className: 'street-static-label',
        interactive: false,
      })
        .setLatLng(street.center)
        .setContent(street.name.replace(/^вул\.\s*/, ''))
        .addTo(learnLabelsGroup);

      streetLayers.set(street.id, {
        street,
        visibleLines,
        hitLines,
        isHovered: false,
      });
    });

    refreshAllStyles();
  }

  // Timer Management
  function startTimerIfNeeded() {
    if (state.timerHandle) return;
    state.startTimeMs = Date.now() - state.elapsedSeconds * 1000;
    state.timerHandle = setInterval(() => {
      state.elapsedSeconds = Math.floor((Date.now() - state.startTimeMs) / 1000);
      elStatTimer.textContent = formatTime(state.elapsedSeconds);
    }, 250);
  }

  function stopTimer() {
    if (state.timerHandle) {
      clearInterval(state.timerHandle);
      state.timerHandle = null;
    }
  }

  function updateStatsUI() {
    const total = state.queue.length;
    const solved = state.solvedMap.size;
    elStatProgress.textContent = `${solved} / ${total}`;

    // Authentic Seterra accuracy formula: correct_answers / total_clicks * 100
    const acc = state.totalClicks === 0 ? 100 : Math.round((solved / state.totalClicks) * 100);
    elStatAccuracy.textContent = `${acc}%`;
    elStatTimer.textContent = formatTime(state.elapsedSeconds);
  }

  // Handle click on a street polyline
  function handleStreetClick(clickedStreet, latlng) {
    if (state.mode === 'learn') {
      selectLearnStreet(clickedStreet, false);
      return;
    }

    if (state.mode !== 'pin') return;

    const target = getCurrentTarget();
    if (!target) return;

    startTimerIfNeeded();

    // Ignore clicks on already solved streets unless it's not the target
    if (state.solvedMap.has(clickedStreet.id)) {
      showTransientTooltip(latlng, clickedStreet.name, 'street-popup-tooltip', 1100);
      return;
    }

    state.totalClicks += 1;

    if (clickedStreet.id === target.id) {
      // Correct!
      clearBeaconAndFlash();
      const attemptBucket = state.revealedCurrent ? 4 : Math.min(4, state.attemptsOnCurrent + 1);
      state.solvedMap.set(target.id, attemptBucket);
      applyStyle(target.id, { bringToFront: true });
      playTone('correct');
      showTransientTooltip(latlng, `✓ ${target.name}`, 'street-popup-tooltip', 1100);

      state.currentIndex += 1;
      state.attemptsOnCurrent = 0;
      state.revealedCurrent = false;
      updateStatsUI();

      if (state.currentIndex >= state.queue.length) {
        finishRound();
      } else {
        presentCurrentPrompt();
      }
    } else {
      // Wrong street!
      state.attemptsOnCurrent += 1;
      playTone('wrong');
      updateStatsUI();

      // Flash clicked street red briefly + show its true name (key Seterra learning loop!)
      applyStyle(clickedStreet.id, { flashColor: COLORS.wrongFlash, bringToFront: true });
      setTimeout(() => applyStyle(clickedStreet.id), 450);

      showTransientTooltip(latlng, `Це ${clickedStreet.name}`, 'street-wrong-tooltip', 1500);
      showToast(`Це ${clickedStreet.name}`, 'wrong', 1600);

      // Authentic Seterra rule: after 3 wrong guesses, flash the target street!
      if (state.attemptsOnCurrent >= 3) {
        startFlashingTarget(target);
        elPromptHint.textContent = `${target.district} р-н • ${target.hint}`;
        elPromptHint.hidden = false;
      }
    }
  }

  function showTransientTooltip(latlng, text, className, duration = 1400) {
    const tt = L.tooltip({
      direction: 'top',
      offset: [0, -10],
      className,
      interactive: false,
    })
      .setLatLng(latlng)
      .setContent(text)
      .addTo(map);
    setTimeout(() => {
      map.removeLayer(tt);
    }, duration);
  }

  // Present prompt for Pin or Choice mode
  function presentCurrentPrompt() {
    const target = getCurrentTarget();
    elPromptHint.hidden = true;
    elPromptHint.textContent = '';

    if (state.mode === 'learn') {
      elPromptPrefix.textContent = 'Режим вивчення:';
      elPromptTarget.textContent = `${state.activeStreets.length} вулиць на карті`;
      elQuizActions.hidden = true;
      elHudStats.hidden = true;
      elChoicePanel.hidden = true;
      elLearnCard.hidden = false;
      elLegendPill.hidden = true;
      elBtnToggleLabels.hidden = false;
      return;
    }

    elLearnCard.hidden = true;
    elBtnToggleLabels.hidden = true;
    elHudStats.hidden = false;
    elLegendPill.hidden = false;

    if (!target) return;

    if (state.mode === 'pin') {
      elPromptPrefix.textContent = 'Натисніть на:';
      elPromptTarget.textContent = target.name;
      elQuizActions.hidden = false;
      elChoicePanel.hidden = true;
    } else if (state.mode === 'choice') {
      elPromptPrefix.textContent = 'Вгадайте назву:';
      elPromptTarget.textContent = `Вулиця #${state.currentIndex + 1} із ${state.queue.length}`;
      elQuizActions.hidden = true;
      elChoicePanel.hidden = false;
      presentChoiceQuestion(target);
    }
  }

  // Multiple Choice mode question generator (smart distractors from same/nearby district)
  function presentChoiceQuestion(target) {
    state.choiceLocked = false;
    refreshAllStyles();
    applyStyle(target.id, { bringToFront: true });

    // Fly smoothly to frame the highlighted street with comfortable context
    const bounds = L.latLngBounds(target.bounds).pad(0.45);
    map.fitBounds(bounds, {
      paddingTopLeft: [40, 60],
      paddingBottomRight: [40, 170],
      maxZoom: 16,
      animate: true,
      duration: 0.45,
    });

    // Pick 3 distractors: prioritize same district, fallback to full pool
    const sameDistrict = STREETS.filter((s) => s.id !== target.id && s.district === target.district);
    const others = STREETS.filter((s) => s.id !== target.id && s.district !== target.district);
    const distractors = [...shuffle(sameDistrict), ...shuffle(others)].slice(0, 3);
    const options = shuffle([target, ...distractors]);

    elChoiceGrid.innerHTML = '';
    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = opt.name;
      btn.addEventListener('click', () => handleChoiceAnswer(btn, opt, target));
      elChoiceGrid.appendChild(btn);
    });
  }

  function handleChoiceAnswer(btn, picked, target) {
    if (state.choiceLocked) return;
    startTimerIfNeeded();
    state.totalClicks += 1;

    if (picked.id === target.id) {
      state.choiceLocked = true;
      btn.classList.add('is-correct');
      const att = Math.min(4, state.attemptsOnCurrent + 1);
      state.solvedMap.set(target.id, att);
      playTone('correct');
      updateStatsUI();

      setTimeout(() => {
        state.currentIndex += 1;
        state.attemptsOnCurrent = 0;
        if (state.currentIndex >= state.queue.length) {
          finishRound();
        } else {
          presentCurrentPrompt();
        }
      }, 520);
    } else {
      state.attemptsOnCurrent += 1;
      btn.classList.add('is-wrong');
      btn.disabled = true;
      playTone('wrong');
      updateStatsUI();
      if (state.attemptsOnCurrent >= 2) {
        elPromptHint.textContent = `${target.district} р-н • ${target.hint}`;
        elPromptHint.hidden = false;
      }
    }
  }

  // Learn Mode selection
  function selectLearnStreet(street, zoomTo = true) {
    state.selectedLearnId = street.id;
    refreshAllStyles();
    applyStyle(street.id, { bringToFront: true });

    elLearnDistrict.textContent = `${street.district} район${street.isCenter ? ' • Історичний центр' : ''}`;
    elLearnTitle.textContent = street.name;
    elLearnHint.textContent = street.hint;
    elLearnMeta.innerHTML = `
      <span class="meta-tag">📏 ~${formatLength(street.lengthM)}</span>
      ${street.isTop25 ? '<span class="meta-tag">⭐ Топ-25 головних</span>' : ''}
    `;
    elLearnCard.hidden = false;

    if (zoomTo) {
      map.fitBounds(L.latLngBounds(street.bounds).pad(0.35), {
        maxZoom: 16,
        animate: true,
        duration: 0.45,
      });
    }
  }

  // End of Round
  function finishRound() {
    stopTimer();
    clearBeaconAndFlash();
    playTone('win');

    const total = state.queue.length;
    const accuracy = state.totalClicks === 0 ? 100 : Math.round((total / state.totalClicks) * 100);
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const missed = [];

    state.queue.forEach((st) => {
      const att = state.solvedMap.get(st.id) || 4;
      counts[att] += 1;
      if (att >= 2) missed.push({ street: st, att });
    });

    state.lastMistakeIds = missed.map((m) => m.street.id);
    const mistakesOpt = elPreset.querySelector('option[value="mistakes"]');
    if (state.lastMistakeIds.length > 0) {
      mistakesOpt.hidden = false;
      mistakesOpt.textContent = `Робота над помилками (${state.lastMistakeIds.length})`;
    } else {
      mistakesOpt.hidden = true;
    }

    // Save & read personal best
    const bestKey = `lviv_best_${state.mode}_${state.preset}`;
    let prevBest = null;
    try {
      prevBest = JSON.parse(localStorage.getItem(bestKey));
    } catch {
      prevBest = null;
    }

    const isNewBest =
      !prevBest ||
      accuracy > prevBest.accuracy ||
      (accuracy === prevBest.accuracy && state.elapsedSeconds < prevBest.time);

    if (isNewBest) {
      prevBest = { accuracy, time: state.elapsedSeconds };
      localStorage.setItem(bestKey, JSON.stringify(prevBest));
    }

    elResultPresetLabel.textContent = `${getPresetLabel(state.preset)} • ${state.mode === 'pin' ? 'Знайти на карті' : '4 варіанти'}`;
    elResultScore.textContent = `${accuracy}%`;
    elResultTime.textContent = formatTime(state.elapsedSeconds);
    elResultClicks.textContent = `${state.totalClicks}`;
    elResultBest.textContent = `${prevBest.accuracy}% за ${formatTime(prevBest.time)}${isNewBest ? ' 🏆' : ''}`;
    elCount1.textContent = counts[1];
    elCount2.textContent = counts[2];
    elCount3.textContent = counts[3];
    elCount4.textContent = counts[4];

    if (missed.length > 0) {
      elMissedSection.hidden = false;
      elBtnPracticeMistakes.hidden = false;
      elMissedList.innerHTML = missed
        .sort((a, b) => b.att - a.att)
        .map((m) => `<li>${m.street.name}</li>`)
        .join('');
    } else {
      elMissedSection.hidden = true;
      elBtnPracticeMistakes.hidden = true;
    }

    elResultDialog.showModal();
  }

  // Start / Restart Round
  function startRound(fitCamera = true) {
    stopTimer();
    clearBeaconAndFlash();

    state.activeStreets = getStreetsForPreset(state.preset);
    state.queue = shuffle(state.activeStreets);
    state.currentIndex = 0;
    state.attemptsOnCurrent = 0;
    state.revealedCurrent = false;
    state.totalClicks = 0;
    state.solvedMap = new Map();
    state.elapsedSeconds = 0;
    state.startTimeMs = null;
    state.selectedLearnId = null;

    if (state.mode !== 'learn' && map.hasLayer(learnLabelsGroup)) {
      map.removeLayer(learnLabelsGroup);
      state.showLearnLabels = false;
      elBtnToggleLabels.setAttribute('aria-pressed', 'false');
    }

    renderStreetsOnMap();
    updateStatsUI();
    presentCurrentPrompt();

    if (fitCamera && state.mode !== 'choice') {
      fitToStreets(state.activeStreets, false);
    }
  }

  // Directory Modal & CSV Export
  function renderDirectory() {
    const q = elDirectorySearch.value.trim().toLowerCase();
    const dist = elDirectoryDistrict.value;

    const filtered = STREETS.filter((s) => {
      if (dist === 'center' && !s.isCenter) return false;
      else if (dist !== 'all' && dist !== 'center' && s.district !== dist) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.hint.toLowerCase().includes(q) ||
        s.district.toLowerCase().includes(q)
      );
    });

    elDirectoryList.innerHTML = '';
    filtered.forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dir-item';
      btn.innerHTML = `
        <div class="dir-item-top">
          <span class="dir-item-name">${s.name}</span>
          <span class="dir-item-district">${s.district}</span>
        </div>
        <span class="dir-item-hint">${s.hint}</span>
      `;
      btn.addEventListener('click', () => {
        elDirectoryDialog.close();
        setMode('learn');
        if (state.preset !== 'all') {
          state.preset = 'all';
          elPreset.value = 'all';
          startRound(false);
        }
        selectLearnStreet(s, true);
      });
      elDirectoryList.appendChild(btn);
    });
  }

  function exportCsv() {
    const header = ['id', 'name', 'district', 'is_center', 'is_top25', 'lat', 'lon', 'length_m', 'hint'];
    const rows = STREETS.map((s) => [
      s.id,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.district}"`,
      s.isCenter ? '1' : '0',
      s.isTop25 ? '1' : '0',
      s.center[0],
      s.center[1],
      s.lengthM,
      `"${s.hint.replace(/"/g, '""')}"`,
    ].join(','));

    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lviv_100_streets.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // Mode & Theme Helpers
  function setMode(mode) {
    state.mode = mode;
    elModeTabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    startRound(true);
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('lviv_quiz_theme', theme);
    elIconMoon.hidden = theme === 'dark';
    elIconSun.hidden = theme !== 'dark';
    updateBasemap();
    refreshAllStyles();
  }

  function applySoundUI() {
    elBtnSound.setAttribute('aria-pressed', String(state.soundEnabled));
    elIconSoundOn.hidden = !state.soundEnabled;
    elIconSoundOff.hidden = state.soundEnabled;
  }

  // Event Listeners
  elPreset.addEventListener('change', () => {
    state.preset = elPreset.value;
    startRound(true);
  });

  elModeTabs.forEach((tab) => {
    tab.addEventListener('click', () => setMode(tab.dataset.mode));
  });

  elBtnRestart.addEventListener('click', () => startRound(true));

  elBtnHint.addEventListener('click', () => {
    const target = getCurrentTarget();
    if (!target) return;
    elPromptHint.textContent = `${target.district} р-н • ${target.hint}`;
    elPromptHint.hidden = false;
  });

  elBtnReveal.addEventListener('click', () => {
    const target = getCurrentTarget();
    if (!target) return;
    startTimerIfNeeded();
    state.revealedCurrent = true;
    startFlashingTarget(target);
    elPromptHint.textContent = `${target.district} р-н • ${target.hint}`;
    elPromptHint.hidden = false;
    map.fitBounds(L.latLngBounds(target.bounds).pad(0.4), {
      maxZoom: 16,
      animate: true,
      duration: 0.5,
    });
  });

  elBtnBasemap.addEventListener('click', () => {
    state.basemap = state.basemap === 'satellite' ? 'map' : 'satellite';
    localStorage.setItem('lviv_quiz_basemap', state.basemap);
    updateBasemap();
    refreshAllStyles();
  });

  elBtnZoomAll.addEventListener('click', () => {
    fitToStreets(state.activeStreets, true);
  });

  elBtnZoomCenter.addEventListener('click', () => {
    map.setView([49.8415, 24.0305], 15, { animate: true });
  });

  elBtnLandmarks.addEventListener('click', () => {
    state.showLandmarks = !state.showLandmarks;
    elBtnLandmarks.setAttribute('aria-pressed', String(state.showLandmarks));
    if (state.showLandmarks) landmarksLayerGroup.addTo(map);
    else map.removeLayer(landmarksLayerGroup);
  });

  elBtnToggleLabels.addEventListener('click', () => {
    state.showLearnLabels = !state.showLearnLabels;
    elBtnToggleLabels.setAttribute('aria-pressed', String(state.showLearnLabels));
    if (state.showLearnLabels) learnLabelsGroup.addTo(map);
    else map.removeLayer(learnLabelsGroup);
  });

  elBtnLearnClose.addEventListener('click', () => {
    elLearnCard.hidden = true;
  });

  elBtnSound.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    localStorage.setItem('lviv_quiz_sound', String(state.soundEnabled));
    applySoundUI();
  });

  elBtnTheme.addEventListener('click', () => {
    applyTheme(state.theme === 'light' ? 'dark' : 'light');
  });

  elBtnList.addEventListener('click', () => {
    renderDirectory();
    elDirectoryDialog.showModal();
  });

  elDirectorySearch.addEventListener('input', renderDirectory);
  elDirectoryDistrict.addEventListener('change', renderDirectory);
  elBtnExportCsv.addEventListener('click', exportCsv);

  elBtnPlayAgain.addEventListener('click', () => {
    elResultDialog.close();
    startRound(true);
  });

  elBtnPracticeMistakes.addEventListener('click', () => {
    elResultDialog.close();
    state.preset = 'mistakes';
    elPreset.value = 'mistakes';
    startRound(true);
  });

  // Reset returnValue on close per modern-web-guidance
  [elResultDialog, elDirectoryDialog].forEach((dlg) => {
    dlg.addEventListener('close', () => {
      dlg.returnValue = '';
    });
  });

  // Adjust stroke weights dynamically on zoom so streets always look crisp
  map.on('zoomend', refreshAllStyles);

  // Keyboard shortcuts: H / Р = hint (ignore combos like Cmd+C / Ctrl+C)
  document.addEventListener('keydown', (e) => {
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.target.matches('input, select, textarea') ||
      elResultDialog.open ||
      elDirectoryDialog.open
    ) {
      return;
    }
    if (state.mode === 'pin') {
      if (e.key.toLowerCase() === 'h' || e.key.toLowerCase() === 'р') {
        elBtnHint.click();
      }
    }
  });

  // Boot
  applySoundUI();
  applyTheme(state.theme);
  startRound(true);
})();
