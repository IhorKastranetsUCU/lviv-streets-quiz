(() => {
  'use strict';

  const UKRAINE_REGISTRY = window.UKRAINE_REGISTRY || [];
  const TOP100_STREETS = window.LVIV_STREETS_DATA || [];
  const DISTRICTS_DATA = window.LVIV_DISTRICTS_DATA || [];
  const MICRODISTRICTS_DATA = window.LVIV_MICRODISTRICTS_DATA || [];
  const LANDMARKS_DATA = window.LVIV_LANDMARKS_DATA || [];

  const DISTRICT_SLUGS = {
    'Галицький': 'halytskyi',
    'Франківський': 'frankivskyi',
    'Личаківський': 'lychakivskyi',
    'Шевченківський': 'shevchenkivskyi',
    'Залізничний': 'zaliznychnyi',
    'Сихівський': 'sykhivskyi',
  };

  // Optional reference landmarks layer (toggleable helper pins)
  const REF_LANDMARKS = [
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

  // Hub DOM Elements
  const elHubView = document.getElementById('hub-view');
  const elQuizView = document.getElementById('quiz-view');
  const elBtnHubTheme = document.getElementById('btn-hub-theme');
  const elHubKicker = document.getElementById('hub-kicker');
  const elHubTitle = document.getElementById('hub-title');
  const elHubSubtitle = document.getElementById('hub-subtitle');
  const elHeroBgA = document.getElementById('hero-bg-a');
  const elHeroBgB = document.getElementById('hero-bg-b');
  const elHeroLandmarks = document.getElementById('hero-landmarks');
  const elHeroCoords = document.getElementById('hero-coords');
  const elHeroStatusPill = document.getElementById('hero-status-pill');
  const elCrumbUkraine = document.getElementById('crumb-ukraine');
  const elCrumbSep = document.getElementById('crumb-sep');
  const elCrumbOblast = document.getElementById('crumb-oblast');
  const elHubToolbar = document.getElementById('hub-toolbar');
  const elHubSearch = document.getElementById('hub-search');
  const elFilterChips = document.querySelectorAll('.filter-chip');
  const elRegionsGrid = document.getElementById('hub-regions-grid');
  const elCitiesSection = document.getElementById('hub-cities-section');
  const elCitiesGrid = document.getElementById('hub-cities-grid');
  const elBtnBackHub = document.getElementById('btn-back-hub');
  const elQuizCityTitle = document.getElementById('quiz-city-title');
  const elQuizCitySub = document.getElementById('quiz-city-sub');
  const elQuizCityEmoji = document.getElementById('quiz-city-emoji');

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
  const elChoiceHeader = document.querySelector('.choice-header');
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
  const elDirectoryTitle = document.getElementById('directory-title');
  const elDirectorySearch = document.getElementById('directory-search');
  const elDirectoryDistrict = document.getElementById('directory-district');
  const elDirectoryList = document.getElementById('directory-list');
  const elBtnExportCsv = document.getElementById('btn-export-csv');

  // Fallback light-dismiss for Safari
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

  // Lazy Script Loader for large datasets (all 1291 streets & per-district full sets)
  const loadedScripts = new Set();
  function loadScript(src) {
    if (loadedScripts.has(src)) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => {
        loadedScripts.add(src);
        resolve();
      };
      s.onerror = () => reject(new Error(`Не вдалося завантажити ${src}`));
      document.head.appendChild(s);
    });
  }

  // App State
  const state = {
    view: 'hub', // 'hub' | 'quiz'
    selectedOblast: null,
    selectedCity: null,
    hubRegionFilter: 'all',
    mode: 'pin', // 'pin' | 'choice' | 'learn'
    preset: 'top100',
    entityKind: 'street', // 'street' | 'district' | 'point'
    theme: localStorage.getItem('lviv_quiz_theme') || 'light',
    basemap: localStorage.getItem('lviv_quiz_basemap') || 'map',
    soundEnabled: localStorage.getItem('lviv_quiz_sound') !== 'false',
    showLandmarks: false,
    showLearnLabels: false,

    activeItems: [],
    queue: [],
    currentIndex: 0,
    attemptsOnCurrent: 0,
    revealedCurrent: false,
    totalClicks: 0,
    solvedMap: new Map(), // itemId -> attempts (1,2,3,4)
    lastMistakeItems: [],
    lastMistakeKind: 'street',

    startTimeMs: null,
    elapsedSeconds: 0,
    timerHandle: null,
    flashHandle: null,
    toastHandle: null,
    beaconMarker: null,
    selectedLearnId: null,
    choiceLocked: false,
  };

  // Web Audio Synth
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
        playNote(587.33, now, 0.12, 0.11);
        playNote(880.0, now + 0.07, 0.16, 0.1);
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

  // Initialize Leaflet Map (Esri ArcGIS — free, no API key, no street labels)
  const map = L.map('map', {
    center: [49.8397, 24.0297],
    zoom: 13,
    minZoom: 11,
    maxZoom: 18,
    zoomControl: true,
    preferCanvas: false,
  });

  // Dedicated canvas renderer for huge street datasets (e.g. 1291 all Lviv streets)
  const canvasRenderer = L.canvas({ padding: 0.5, tolerance: 11 });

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
  const itemsLayerGroup = L.layerGroup().addTo(map);
  const refLandmarksLayerGroup = L.layerGroup();
  const learnLabelsGroup = L.layerGroup();
  const itemLayers = new Map(); // id -> { item, layers: [], isHovered }

  // Build Reference Landmark Markers (optional helper overlay)
  REF_LANDMARKS.forEach((lm) => {
    const icon = L.divIcon({
      className: '',
      html: `<div class="landmark-pin">${lm.emoji} ${lm.name}</div>`,
      iconSize: null,
      iconAnchor: [0, 12],
    });
    L.marker(lm.coords, { icon, interactive: false }).addTo(refLandmarksLayerGroup);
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
    if (!meters) return '';
    if (meters >= 1000) return `${(meters / 1000).toFixed(2).replace('.', ',')} км`;
    return `${meters} м`;
  }

  function getPresetLabel(preset) {
    const opt = elPreset.querySelector(`option[value="${preset}"]`);
    return opt ? opt.textContent : preset;
  }

  function getAttemptColor(attempts) {
    if (attempts <= 1) return COLORS.try1;
    if (attempts === 2) return COLORS.try2;
    if (attempts === 3) return COLORS.try3;
    return COLORS.try4;
  }

  function getStrokeWidth(item, isSolvedOrSelected = false) {
    const z = map.getZoom();
    const isHuge = state.activeItems.length > 350;
    let base = isHuge ? 3.2 : 4.5;
    if (z <= 12) base = isHuge ? 2.6 : 4;
    else if (z === 13) base = isHuge ? 3.0 : 4.8;
    else if (z === 14) base = isHuge ? 3.8 : 5.5;
    else if (z === 15) base = isHuge ? 4.8 : 6.5;
    else base = isHuge ? 6.2 : 8;

    if (!isHuge && item.lengthM && item.lengthM < 250 && z <= 14) base += 1;
    if (isSolvedOrSelected) base += isHuge ? 1.5 : 1.5;
    return base;
  }

  function getItemBounds(item) {
    if (item.bounds) return L.latLngBounds(item.bounds);
    const [lat, lon] = item.center;
    return L.latLngBounds([[lat - 0.008, lon - 0.012], [lat + 0.008, lon + 0.012]]);
  }

  function getEntityLabels() {
    if (state.entityKind === 'district') {
      return { choiceHeader: 'Який район підсвічений на карті?', learnFallback: 'Натисніть на будь-який район на карті.' };
    }
    if (state.entityKind === 'point') {
      return {
        choiceHeader: state.preset === 'landmarks' ? 'Яке визначне місце підсвічене?' : 'Який мікрорайон підсвічений?',
        learnFallback: 'Натисніть на будь-яку точку на карті.',
      };
    }
    return { choiceHeader: 'Яка вулиця підсвічена на карті?', learnFallback: 'Натисніть на будь-яку вулицю на карті.' };
  }

  // Load dataset for the chosen preset (supports lazy loading)
  async function resolvePresetData(preset) {
    if (preset === 'mistakes') {
      return { kind: state.lastMistakeKind, items: [...state.lastMistakeItems] };
    }
    if (preset === 'top100') {
      return { kind: 'street', items: [...TOP100_STREETS] };
    }
    if (preset === 'top25') {
      return { kind: 'street', items: TOP100_STREETS.filter((s) => s.isTop25) };
    }
    if (preset === 'center') {
      return { kind: 'street', items: TOP100_STREETS.filter((s) => s.isCenter) };
    }
    if (preset === 'districts') {
      return { kind: 'district', items: [...DISTRICTS_DATA] };
    }
    if (preset === 'microdistricts') {
      return { kind: 'point', items: [...MICRODISTRICTS_DATA] };
    }
    if (preset === 'landmarks') {
      return { kind: 'point', items: [...LANDMARKS_DATA] };
    }
    if (preset === 'streets_all') {
      elPromptTarget.textContent = 'Завантаження 1291 вулиці…';
      await loadScript('data/streets_all.js');
      return { kind: 'street', items: [...(window.LVIV_ALL_STREETS || [])] };
    }
    if (preset.startsWith('dist_streets:')) {
      const distName = preset.split(':')[1];
      const slug = DISTRICT_SLUGS[distName];
      elPromptTarget.textContent = `Завантаження вулиць (${distName})…`;
      await loadScript(`data/streets_${slug}.js`);
      const list = (window.LVIV_DISTRICT_STREETS && window.LVIV_DISTRICT_STREETS[distName]) || [];
      return { kind: 'street', items: [...list] };
    }
    return { kind: 'street', items: [...TOP100_STREETS] };
  }

  // Dynamic styling for streets, districts, and point pins
  function getItemStyle(itemId, extra = {}) {
    const entry = itemLayers.get(itemId);
    if (!entry) return {};
    const { item, isHovered } = entry;
    const isDark = state.theme === 'dark' || state.basemap === 'satellite';
    const target = getCurrentTarget();

    if (state.entityKind === 'district') {
      if (extra.flashColor) {
        return { color: extra.flashColor, weight: 3.5, fillColor: extra.flashColor, fillOpacity: 0.52 };
      }
      if (state.mode === 'learn') {
        const isSel = state.selectedLearnId === itemId;
        return {
          color: isSel ? '#0f172a' : item.color,
          weight: isSel ? 4 : isHovered ? 3.5 : 2.2,
          fillColor: item.color,
          fillOpacity: isSel ? 0.52 : isHovered ? 0.40 : 0.25,
        };
      }
      if (state.mode === 'choice') {
        if (target && target.id === itemId) {
          return { color: COLORS.choiceTarget, weight: 4, fillColor: COLORS.choiceTarget, fillOpacity: 0.48 };
        }
        if (state.solvedMap.has(itemId)) {
          const c = getAttemptColor(state.solvedMap.get(itemId));
          return { color: c, weight: 2.5, fillColor: c, fillOpacity: 0.34 };
        }
        return { color: '#64748b', weight: 1.5, fillColor: '#94a3b8', fillOpacity: 0.14 };
      }
      if (state.solvedMap.has(itemId)) {
        const c = getAttemptColor(state.solvedMap.get(itemId));
        return { color: c, weight: 3, fillColor: c, fillOpacity: 0.42 };
      }
      const baseColor = isDark ? '#93c5fd' : '#2563eb';
      return {
        color: isHovered ? (isDark ? '#ffffff' : '#1e3a8a') : baseColor,
        weight: isHovered ? 3.5 : 2.2,
        fillColor: baseColor,
        fillOpacity: isHovered ? 0.35 : 0.18,
      };
    }

    if (state.entityKind === 'point') {
      const rBase = state.mode === 'learn' ? 8 : 9;
      if (extra.flashColor) {
        return { color: '#ffffff', weight: 3, fillColor: extra.flashColor, fillOpacity: 1, radius: rBase + 5 };
      }
      if (state.mode === 'learn') {
        const isSel = state.selectedLearnId === itemId;
        return {
          color: '#ffffff',
          weight: isSel ? 3 : 2,
          fillColor: isSel ? COLORS.learnSelected : (isDark ? COLORS.unansweredDark : COLORS.unansweredLight),
          fillOpacity: 0.95,
          radius: isSel ? rBase + 4 : isHovered ? rBase + 2 : rBase,
        };
      }
      if (state.mode === 'choice') {
        if (target && target.id === itemId) {
          return { color: '#ffffff', weight: 3, fillColor: COLORS.choiceTarget, fillOpacity: 1, radius: rBase + 5 };
        }
        if (state.solvedMap.has(itemId)) {
          const c = getAttemptColor(state.solvedMap.get(itemId));
          return { color: '#ffffff', weight: 2, fillColor: c, fillOpacity: 0.9, radius: rBase };
        }
        return { color: '#ffffff', weight: 1.5, fillColor: COLORS.dimmed, fillOpacity: 0.45, radius: rBase - 2 };
      }
      if (state.solvedMap.has(itemId)) {
        const c = getAttemptColor(state.solvedMap.get(itemId));
        return { color: '#ffffff', weight: 2.5, fillColor: c, fillOpacity: 0.95, radius: rBase + 1 };
      }
      return {
        color: '#ffffff',
        weight: isHovered ? 3 : 2,
        fillColor: isHovered ? (isDark ? COLORS.hoverDark : COLORS.hoverLight) : (isDark ? COLORS.unansweredDark : COLORS.unansweredLight),
        fillOpacity: isHovered ? 1 : 0.88,
        radius: isHovered ? rBase + 3 : rBase,
      };
    }

    // Street polylines
    if (extra.flashColor) {
      return {
        color: extra.flashColor,
        weight: getStrokeWidth(item, true) + 2,
        opacity: 1,
        lineCap: 'round',
        lineJoin: 'round',
      };
    }

    if (state.mode === 'learn') {
      const isSelected = state.selectedLearnId === itemId;
      return {
        color: isSelected
          ? COLORS.learnSelected
          : isHovered
            ? (isDark ? COLORS.hoverDark : COLORS.hoverLight)
            : (isDark ? COLORS.unansweredDark : COLORS.unansweredLight),
        weight: getStrokeWidth(item, isSelected || isHovered),
        opacity: isSelected ? 1 : isHovered ? 0.95 : 0.78,
        lineCap: 'round',
        lineJoin: 'round',
      };
    }

    if (state.mode === 'choice') {
      if (target && target.id === itemId) {
        return {
          color: COLORS.choiceTarget,
          weight: getStrokeWidth(item, true) + 2,
          opacity: 1,
          lineCap: 'round',
          lineJoin: 'round',
        };
      }
      if (state.solvedMap.has(itemId)) {
        return {
          color: getAttemptColor(state.solvedMap.get(itemId)),
          weight: getStrokeWidth(item, false),
          opacity: 0.78,
          lineCap: 'round',
          lineJoin: 'round',
        };
      }
      return {
        color: COLORS.dimmed,
        weight: Math.max(2, getStrokeWidth(item, false) - 1.5),
        opacity: 0.3,
        lineCap: 'round',
        lineJoin: 'round',
      };
    }

    if (state.solvedMap.has(itemId)) {
      return {
        color: getAttemptColor(state.solvedMap.get(itemId)),
        weight: getStrokeWidth(item, true),
        opacity: 0.92,
        lineCap: 'round',
        lineJoin: 'round',
      };
    }

    return {
      color: isHovered
        ? (isDark ? COLORS.hoverDark : COLORS.hoverLight)
        : (isDark ? COLORS.unansweredDark : COLORS.unansweredLight),
      weight: getStrokeWidth(item, isHovered),
      opacity: isHovered ? 1 : 0.78,
      lineCap: 'round',
      lineJoin: 'round',
    };
  }

  function applyStyle(itemId, extra = {}) {
    const entry = itemLayers.get(itemId);
    if (!entry) return;
    const style = getItemStyle(itemId, extra);
    entry.visibleLayers.forEach((layer) => {
      if (layer.setStyle) layer.setStyle(style);
      if (layer.setRadius && style.radius !== undefined) layer.setRadius(style.radius);
      if (extra.bringToFront && layer.bringToFront) layer.bringToFront();
    });
  }

  function refreshAllStyles() {
    for (const id of itemLayers.keys()) {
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

  function startFlashingTarget(item) {
    clearBeaconAndFlash();
    const icon = L.divIcon({
      className: '',
      html: '<div class="beacon-ring"></div>',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
    state.beaconMarker = L.marker(item.center, { icon, interactive: false }).addTo(map);

    let toggle = false;
    state.flashHandle = setInterval(() => {
      toggle = !toggle;
      applyStyle(item.id, {
        flashColor: toggle ? '#ef4444' : '#ffffff',
        bringToFront: true,
      });
    }, 320);
  }

  function getCurrentTarget() {
    if (state.currentIndex >= state.queue.length) return null;
    return state.queue[state.currentIndex];
  }

  function fitToItems(items, animate = true) {
    if (!items.length) return;
    const allCoords = [];
    items.forEach((it) => {
      if (it.bounds) {
        allCoords.push(it.bounds[0], it.bounds[1]);
      } else if (it.center) {
        allCoords.push(it.center);
      }
    });
    if (!allCoords.length) return;
    map.fitBounds(L.latLngBounds(allCoords), {
      padding: [36, 36],
      maxZoom: 15,
      animate,
    });
  }

  function bindInteractiveEvents(layer, item) {
    layer.on('mouseover', () => {
      if (map.dragging && map.dragging._draggable && map.dragging._draggable._moving) return;
      const entry = itemLayers.get(item.id);
      if (!entry) return;
      entry.isHovered = true;
      if (state.mode !== 'choice') applyStyle(item.id);

      if (state.mode === 'learn' && !state.showLearnLabels) {
        layer.bindTooltip(item.name, {
          sticky: true,
          direction: 'top',
          offset: [0, -8],
          className: 'street-popup-tooltip',
        }).openTooltip();
      }
    });

    layer.on('mouseout', () => {
      const entry = itemLayers.get(item.id);
      if (!entry) return;
      entry.isHovered = false;
      if (state.mode !== 'choice') applyStyle(item.id);
      if (layer.getTooltip()) layer.unbindTooltip();
    });

    layer.on('click', (e) => {
      L.DomEvent.stopPropagation(e);
      handleItemClick(item, e.latlng);
    });
  }

  // Render active items (streets, districts, or points) on the map
  function renderItemsOnMap() {
    itemsLayerGroup.clearLayers();
    learnLabelsGroup.clearLayers();
    itemLayers.clear();
    clearBeaconAndFlash();

    if (state.entityKind === 'district') {
      state.activeItems.forEach((dist) => {
        const poly = L.polygon(dist.rings, { smoothFactor: 1.2 }).addTo(itemsLayerGroup);
        bindInteractiveEvents(poly, dist);

        L.tooltip({
          permanent: true,
          direction: 'center',
          className: 'point-pin-label',
          interactive: false,
        })
          .setLatLng(dist.center)
          .setContent(dist.shortName || dist.name)
          .addTo(learnLabelsGroup);

        itemLayers.set(dist.id, { item: dist, visibleLayers: [poly], isHovered: false });
      });
      refreshAllStyles();
      return;
    }

    if (state.entityKind === 'point') {
      state.activeItems.forEach((pt) => {
        const marker = L.circleMarker(pt.center, { radius: 9 }).addTo(itemsLayerGroup);
        bindInteractiveEvents(marker, pt);

        L.tooltip({
          permanent: true,
          direction: 'top',
          offset: [0, -10],
          className: 'point-pin-label',
          interactive: false,
        })
          .setLatLng(pt.center)
          .setContent(pt.emoji ? `${pt.emoji} ${pt.name}` : pt.name)
          .addTo(learnLabelsGroup);

        itemLayers.set(pt.id, { item: pt, visibleLayers: [marker], isHovered: false });
      });
      refreshAllStyles();
      return;
    }

    // Streets: use Canvas renderer when >250 streets for silky 60fps performance
    const useCanvas = state.activeItems.length > 250;
    const ordered = [...state.activeItems].sort((a, b) => (b.lengthM || 0) - (a.lengthM || 0));

    ordered.forEach((street) => {
      const visibleLayers = [];

      street.segments.forEach((seg) => {
        if (useCanvas) {
          // Canvas mode: single interactive polyline with generous tolerance=11
          const line = L.polyline(seg, {
            renderer: canvasRenderer,
            interactive: true,
            smoothFactor: 1.2,
          }).addTo(itemsLayerGroup);
          bindInteractiveEvents(line, street);
          visibleLayers.push(line);
        } else {
          // SVG mode: visible line + wide 20px invisible hit target
          const vis = L.polyline(seg, {
            interactive: false,
            smoothFactor: 1.1,
          }).addTo(itemsLayerGroup);
          visibleLayers.push(vis);

          const hit = L.polyline(seg, {
            color: '#000',
            weight: 20,
            opacity: 0,
            interactive: true,
          }).addTo(itemsLayerGroup);
          bindInteractiveEvents(hit, street);
        }
      });

      if (!useCanvas) {
        L.tooltip({
          permanent: true,
          direction: 'center',
          className: 'street-static-label',
          interactive: false,
        })
          .setLatLng(street.center)
          .setContent(street.name.replace(/^(вул\.|вулиця)\s*/i, ''))
          .addTo(learnLabelsGroup);
      }

      itemLayers.set(street.id, { item: street, visibleLayers, isHovered: false });
    });

    // Enable/disable static labels button when too many streets
    elBtnToggleLabels.disabled = useCanvas;
    elBtnToggleLabels.title = useCanvas
      ? 'Для великих наборів (>250 вулиць) наводьте курсор або натискайте на вулицю'
      : 'Показати підписи на карті у режимі вивчення';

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
    const acc = state.totalClicks === 0 ? 100 : Math.round((solved / state.totalClicks) * 100);
    elStatAccuracy.textContent = `${acc}%`;
    elStatTimer.textContent = formatTime(state.elapsedSeconds);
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

  function getHintText(item) {
    if (state.entityKind === 'district') return item.hint || '';
    if (state.entityKind === 'point') {
      const prefix = item.district ? `${item.district} р-н` : item.category;
      return prefix ? `${prefix} • ${item.hint}` : item.hint;
    }
    return item.district ? `${item.district} р-н • ${item.hint}` : item.hint;
  }

  // Handle click on any map item
  function handleItemClick(clicked, latlng) {
    if (state.mode === 'learn') {
      selectLearnItem(clicked, false);
      return;
    }
    if (state.mode !== 'pin') return;

    const target = getCurrentTarget();
    if (!target) return;

    startTimerIfNeeded();

    if (state.solvedMap.has(clicked.id)) {
      showTransientTooltip(latlng, clicked.name, 'street-popup-tooltip', 1100);
      return;
    }

    state.totalClicks += 1;

    if (clicked.id === target.id) {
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
      state.attemptsOnCurrent += 1;
      playTone('wrong');
      updateStatsUI();

      applyStyle(clicked.id, { flashColor: COLORS.wrongFlash, bringToFront: true });
      setTimeout(() => applyStyle(clicked.id), 450);

      showTransientTooltip(latlng, `Це ${clicked.name}`, 'street-wrong-tooltip', 1500);
      showToast(`Це ${clicked.name}`, 'wrong', 1600);

      // Authentic Seterra rule: after 3 wrong guesses, flash the target (no forced camera jump!)
      if (state.attemptsOnCurrent >= 3) {
        startFlashingTarget(target);
        elPromptHint.textContent = getHintText(target);
        elPromptHint.hidden = false;
      }
    }
  }

  function presentCurrentPrompt() {
    const target = getCurrentTarget();
    elPromptHint.hidden = true;
    elPromptHint.textContent = '';

    if (state.mode === 'learn') {
      const noun =
        state.entityKind === 'district' ? 'районів' :
          state.entityKind === 'point' ? (state.preset === 'landmarks' ? 'визначних місць' : 'мікрорайонів') :
            'вулиць';
      elPromptPrefix.textContent = 'Режим вивчення:';
      elPromptTarget.textContent = `${state.activeItems.length} ${noun} на карті`;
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
      elChoiceHeader.textContent = getEntityLabels().choiceHeader;
      elPromptPrefix.textContent = 'Вгадайте назву:';
      elPromptTarget.textContent = `#${state.currentIndex + 1} із ${state.queue.length}`;
      elQuizActions.hidden = true;
      elChoicePanel.hidden = false;
      presentChoiceQuestion(target);
    }
  }

  function presentChoiceQuestion(target) {
    state.choiceLocked = false;
    refreshAllStyles();
    applyStyle(target.id, { bringToFront: true });

    const bounds = getItemBounds(target).pad(state.entityKind === 'district' ? 0.25 : 0.45);
    map.fitBounds(bounds, {
      paddingTopLeft: [40, 60],
      paddingBottomRight: [40, 170],
      maxZoom: state.entityKind === 'district' ? 13 : 16,
      animate: true,
      duration: 0.45,
    });

    const pool = state.activeItems.length >= 4 ? state.activeItems : TOP100_STREETS;
    const sameGroup = pool.filter((s) => s.id !== target.id && (s.district || s.category) === (target.district || target.category));
    const others = pool.filter((s) => s.id !== target.id && (s.district || s.category) !== (target.district || target.category));
    const distractors = [...shuffle(sameGroup), ...shuffle(others)].slice(0, 3);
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
        elPromptHint.textContent = getHintText(target);
        elPromptHint.hidden = false;
      }
    }
  }

  function selectLearnItem(item, zoomTo = true) {
    state.selectedLearnId = item.id;
    refreshAllStyles();
    applyStyle(item.id, { bringToFront: true });

    const kicker =
      state.entityKind === 'district' ? 'Адміністративний район Львова' :
        state.entityKind === 'point' ? (item.district ? `${item.district} район • Мікрорайон` : `${item.category || 'Визначне місце'}`) :
          `${item.district} район${item.isCenter ? ' • Історичний центр' : ''}`;

    elLearnDistrict.textContent = kicker;
    elLearnTitle.textContent = item.emoji ? `${item.emoji} ${item.name}` : item.name;
    elLearnHint.textContent = item.hint || '';
    const tags = [];
    if (item.lengthM) tags.push(`<span class="meta-tag">📏 ~${formatLength(item.lengthM)}</span>`);
    if (item.isTop25) tags.push('<span class="meta-tag">⭐ Топ-25 головних</span>');
    if (item.category) tags.push(`<span class="meta-tag">${item.category}</span>`);
    elLearnMeta.innerHTML = tags.join('');
    elLearnCard.hidden = false;

    if (zoomTo) {
      map.fitBounds(getItemBounds(item).pad(state.entityKind === 'district' ? 0.2 : 0.35), {
        maxZoom: state.entityKind === 'district' ? 13 : 16,
        animate: true,
        duration: 0.45,
      });
    }
  }

  function finishRound() {
    stopTimer();
    clearBeaconAndFlash();
    playTone('win');

    const total = state.queue.length;
    const accuracy = state.totalClicks === 0 ? 100 : Math.round((total / state.totalClicks) * 100);
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const missed = [];

    state.queue.forEach((it) => {
      const att = state.solvedMap.get(it.id) || 4;
      counts[att] += 1;
      if (att >= 2) missed.push({ item: it, att });
    });

    state.lastMistakeItems = missed.map((m) => m.item);
    state.lastMistakeKind = state.entityKind;
    const mistakesOpt = elPreset.querySelector('option[value="mistakes"]');
    if (state.lastMistakeItems.length > 0) {
      mistakesOpt.hidden = false;
      mistakesOpt.textContent = `Робота над помилками (${state.lastMistakeItems.length})`;
    } else {
      mistakesOpt.hidden = true;
    }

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
        .map((m) => `<li>${m.item.name}</li>`)
        .join('');
    } else {
      elMissedSection.hidden = true;
      elBtnPracticeMistakes.hidden = true;
    }

    elResultDialog.showModal();
  }

  async function startRound(fitCamera = true) {
    stopTimer();
    clearBeaconAndFlash();

    let resolved;
    try {
      resolved = await resolvePresetData(state.preset);
    } catch (err) {
      showToast(err.message || 'Помилка завантаження даних', 'wrong', 3000);
      return;
    }

    state.entityKind = resolved.kind;
    state.activeItems = resolved.items;
    state.queue = shuffle(state.activeItems);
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

    renderItemsOnMap();
    updateStatsUI();
    presentCurrentPrompt();

    if (fitCamera && state.mode !== 'choice') {
      fitToItems(state.activeItems, false);
    }
  }

  // Directory Modal & CSV Export (works for current active set!)
  function renderDirectory() {
    const q = elDirectorySearch.value.trim().toLowerCase();
    const dist = elDirectoryDistrict.value;
    elDirectoryTitle.textContent = `${getPresetLabel(state.preset)} (${state.activeItems.length})`;

    const showDistrictFilter = state.entityKind === 'street' || state.preset === 'microdistricts';
    elDirectoryDistrict.hidden = !showDistrictFilter;

    const filtered = state.activeItems.filter((s) => {
      if (showDistrictFilter) {
        if (dist === 'center' && !s.isCenter) return false;
        else if (dist !== 'all' && dist !== 'center' && s.district !== dist) return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.hint && s.hint.toLowerCase().includes(q)) ||
        (s.district && s.district.toLowerCase().includes(q)) ||
        (s.category && s.category.toLowerCase().includes(q))
      );
    });

    // Limit DOM nodes for huge 1291-street directory so search feels instant
    const slice = filtered.slice(0, 200);
    elDirectoryList.innerHTML = '';
    slice.forEach((it) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dir-item';
      btn.innerHTML = `
        <div class="dir-item-top">
          <span class="dir-item-name">${it.emoji ? `${it.emoji} ` : ''}${it.name}</span>
          <span class="dir-item-district">${it.district || it.category || ''}</span>
        </div>
        <span class="dir-item-hint">${it.hint || ''}</span>
      `;
      btn.addEventListener('click', () => {
        elDirectoryDialog.close();
        if (state.mode !== 'learn') {
          state.mode = 'learn';
          elModeTabs.forEach((tab) => {
            const active = tab.dataset.mode === 'learn';
            tab.classList.toggle('active', active);
            tab.setAttribute('aria-selected', String(active));
          });
          renderItemsOnMap();
          presentCurrentPrompt();
        }
        selectLearnItem(it, true);
      });
      elDirectoryList.appendChild(btn);
    });

    if (filtered.length > slice.length) {
      const note = document.createElement('div');
      note.className = 'directory-note';
      note.style.gridColumn = '1 / -1';
      note.textContent = `Показано перші ${slice.length} із ${filtered.length}. Скористайтесь пошуком або фільтром району.`;
      elDirectoryList.appendChild(note);
    }
  }

  function exportCsv() {
    const header = ['id', 'name', 'district_or_category', 'lat', 'lon', 'hint'];
    const rows = state.activeItems.map((s) => [
      s.id,
      `"${(s.name || '').replace(/"/g, '""')}"`,
      `"${(s.district || s.category || '').replace(/"/g, '""')}"`,
      s.center[0],
      s.center[1],
      `"${(s.hint || '').replace(/"/g, '""')}"`,
    ].join(','));

    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lviv_${state.preset.replace(/[^a-z0-9]/gi, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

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
    elPromptHint.textContent = getHintText(target);
    elPromptHint.hidden = false;
  });

  elBtnReveal.addEventListener('click', () => {
    const target = getCurrentTarget();
    if (!target) return;
    startTimerIfNeeded();
    state.revealedCurrent = true;
    startFlashingTarget(target);
    elPromptHint.textContent = getHintText(target);
    elPromptHint.hidden = false;
    map.fitBounds(getItemBounds(target).pad(state.entityKind === 'district' ? 0.25 : 0.4), {
      maxZoom: state.entityKind === 'district' ? 13 : 16,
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
    fitToItems(state.activeItems, true);
  });

  elBtnZoomCenter.addEventListener('click', () => {
    map.setView([49.8415, 24.0305], 15, { animate: true });
  });

  elBtnLandmarks.addEventListener('click', () => {
    state.showLandmarks = !state.showLandmarks;
    elBtnLandmarks.setAttribute('aria-pressed', String(state.showLandmarks));
    if (state.showLandmarks) refLandmarksLayerGroup.addTo(map);
    else map.removeLayer(refLandmarksLayerGroup);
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
    elDirectorySearch.value = '';
    elDirectoryDistrict.value = 'all';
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

  [elResultDialog, elDirectoryDialog].forEach((dlg) => {
    dlg.addEventListener('close', () => {
      dlg.returnValue = '';
    });
  });

  map.on('zoomend', refreshAllStyles);

  // Keyboard shortcut: H / Р = hint (ignore Cmd/Ctrl/Alt combos)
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
    if (state.mode === 'pin' && (e.key.toLowerCase() === 'h' || e.key.toLowerCase() === 'р')) {
      elBtnHint.click();
    }
  });

  // =========================================================
  // Dynamic Hero Backdrop + 3D Mood + Tilt Cards Engine
  // =========================================================
  const wikiImgCache = new Map();
  let activeBgLayer = 'a';
  let previewedOblastId = null;
  let bgSwapToken = 0;

  function satelliteTileUrl(lat, lon, z = 13) {
    const n = 2 ** z;
    const x = Math.floor(((lon + 180) / 360) * n);
    const latRad = (lat * Math.PI) / 180;
    const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  }

  function crossfadeHeroImage(url) {
    if (!url) return;
    const incoming = activeBgLayer === 'a' ? elHeroBgB : elHeroBgA;
    const outgoing = activeBgLayer === 'a' ? elHeroBgA : elHeroBgB;
    incoming.style.backgroundImage = `url("${url}")`;
    incoming.classList.add('is-active');
    outgoing.classList.remove('is-active');
    activeBgLayer = activeBgLayer === 'a' ? 'b' : 'a';
  }

  async function fetchWikiLandmarkPhoto(wikiPage) {
    if (!wikiPage) return null;
    if (wikiImgCache.has(wikiPage)) return wikiImgCache.get(wikiPage);
    try {
      const resp = await fetch(`https://uk.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiPage)}`);
      if (!resp.ok) {
        wikiImgCache.set(wikiPage, null);
        return null;
      }
      const data = await resp.json();
      let img = (data.thumbnail && data.thumbnail.source) || (data.originalimage && data.originalimage.source) || null;
      if (img && img.includes('/thumb/')) {
        img = img.replace(/\/\d+px-/, '/1280px-');
      }
      wikiImgCache.set(wikiPage, img);
      return img;
    } catch {
      wikiImgCache.set(wikiPage, null);
      return null;
    }
  }

  function showcaseOblastInHero(ob, stepText = null) {
    if (!ob) return;
    const isSame = previewedOblastId === ob.id && !stepText;
    previewedOblastId = ob.id;

    // 1. Update CSS accent mood + 3D sculpture lighting
    elHubView.style.setProperty('--hub-accent', ob.accent || '#3b82f6');
    elHubView.style.setProperty('--hub-accent2', ob.accent2 || '#10b981');
    if (window.hub3d && window.hub3d.setMood) {
      window.hub3d.setMood(ob.accent || '#3b82f6', ob.accent2 || '#10b981');
    }

    if (isSame) return;

    // 2. Update typography & landmark chips
    const hasReady = ob.cities.some((c) => c.status === 'ready');
    elHubKicker.textContent = stepText || `Крок 1 із 2 • ${ob.badge} • Наведіть на область`;
    elHubTitle.textContent = ob.name;
    elHubSubtitle.textContent = ob.tagline || 'Оберіть місто для запуску інтерактивного тренажера.';
    elHeroCoords.textContent = `📍 ${ob.center[0].toFixed(4)}° N, ${ob.center[1].toFixed(4)}° E`;
    elHeroStatusPill.textContent = hasReady
      ? '✓ 1291 вулиця • Повні дані'
      : `✨ ${ob.cities.length} ${ob.cities.length === 1 ? 'місто' : 'міста'} • Демо-дизайн`;

    elHeroLandmarks.innerHTML = (ob.landmarks || [])
      .map((lm, idx) => `<span class="landmark-chip" style="animation-delay:${idx * 45}ms">${lm.icon} ${lm.name}</span>`)
      .join('');

    // 3. Instant crisp satellite aerial backdrop + progressive live Wikimedia landmark photo crossfade
    const myToken = ++bgSwapToken;
    const satUrl = satelliteTileUrl(ob.center[0], ob.center[1], 13);
    crossfadeHeroImage(satUrl);

    if (ob.wikiPage) {
      fetchWikiLandmarkPhoto(ob.wikiPage).then((photoUrl) => {
        if (!photoUrl || myToken !== bgSwapToken) return;
        const preloader = new Image();
        preloader.onload = () => {
          if (myToken === bgSwapToken) crossfadeHeroImage(photoUrl);
        };
        preloader.src = photoUrl;
      });
    }
  }

  // Real 3D Perspective Tilt + Cursor Spotlight Glare on cards
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function attach3DTilt(card) {
    if (prefersReducedMotion) return;
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = (x / rect.width) * 100;
      const py = (y / rect.height) * 100;
      const rotY = ((x / rect.width) - 0.5) * 10;
      const rotX = -((y / rect.height) - 0.5) * 10;
      card.style.setProperty('--mx', `${px}%`);
      card.style.setProperty('--my', `${py}%`);
      card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  }

  // =========================================================
  // Ukraine Hub Navigation (Oblasts -> Cities -> Quiz)
  // =========================================================
  function renderRegionsGrid() {
    const q = elHubSearch.value.trim().toLowerCase();
    const region = state.hubRegionFilter;

    elCrumbUkraine.classList.add('active');
    elCrumbSep.hidden = true;
    elCrumbOblast.hidden = true;
    elHubToolbar.hidden = false;
    elRegionsGrid.hidden = false;
    elCitiesSection.hidden = true;

    const filtered = UKRAINE_REGISTRY.filter((ob) => {
      if (region !== 'all' && !ob.badge.includes(region) && !(region === 'Центр' && ob.badge === 'Столиця')) {
        return false;
      }
      if (!q) return true;
      return (
        ob.name.toLowerCase().includes(q) ||
        ob.cities.some((c) => c.name.toLowerCase().includes(q)) ||
        (ob.landmarks && ob.landmarks.some((l) => l.name.toLowerCase().includes(q)))
      );
    });

    if (filtered.length) {
      showcaseOblastInHero(filtered[0]);
    }

    elRegionsGrid.innerHTML = '';
    filtered.forEach((ob, idx) => {
      const hasReady = ob.cities.some((c) => c.status === 'ready');
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `hub-card${hasReady ? ' is-ready' : ''}`;
      card.style.setProperty('--card-accent', ob.accent || '#3b82f6');
      card.style.animationDelay = `${Math.min(idx, 12) * 28}ms`;
      const centerCity = ob.cities.find((c) => c.isCenter) || ob.cities[0];
      const miniMarks = (ob.landmarks || [])
        .slice(0, 2)
        .map((lm) => `<span class="mini-landmark">${lm.icon} ${lm.name}</span>`)
        .join('');

      card.innerHTML = `
        <div class="hub-card-top">
          <span class="hub-card-title">${ob.name}</span>
          <span class="hub-card-region">${ob.badge}</span>
        </div>
        <div class="hub-card-desc">
          Центр: <strong>${centerCity ? centerCity.name : '—'}</strong>
        </div>
        <div class="hub-card-landmarks">${miniMarks}</div>
        <div class="hub-card-footer">
          <span class="status-badge ${hasReady ? 'status-ready' : 'status-soon'}">
            ${hasReady ? '✓ Повні дані' : 'Демо-дизайн'}
          </span>
          <span class="hub-card-cta">Відкрити →</span>
        </div>
      `;
      attach3DTilt(card);
      card.addEventListener('pointerenter', () => showcaseOblastInHero(ob));
      card.addEventListener('focus', () => showcaseOblastInHero(ob));
      card.addEventListener('click', () => openOblast(ob));
      elRegionsGrid.appendChild(card);
    });
  }

  function openOblast(oblast) {
    state.selectedOblast = oblast;
    showcaseOblastInHero(oblast, `Крок 2 із 2 • Оберіть місто (${oblast.name})`);
    elCrumbUkraine.classList.remove('active');
    elCrumbSep.hidden = false;
    elCrumbOblast.hidden = false;
    elCrumbOblast.textContent = oblast.name;
    elHubToolbar.hidden = true;
    elRegionsGrid.hidden = true;
    elCitiesSection.hidden = false;

    elCitiesGrid.innerHTML = '';
    oblast.cities.forEach((city, idx) => {
      const isReady = city.status === 'ready';
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `hub-card${isReady ? ' is-ready' : ''}`;
      card.style.setProperty('--card-accent', oblast.accent || '#3b82f6');
      card.style.animationDelay = `${idx * 45}ms`;
      card.innerHTML = `
        <div class="hub-card-top">
          <span class="hub-card-title">${city.isCenter ? '★ ' : ''}${city.name}</span>
          <span class="hub-card-region">${city.isCenter ? 'Обл. центр' : 'Місто'}</span>
        </div>
        <div class="hub-card-desc">${city.desc}</div>
        <div class="hub-cats-preview">
          <span class="cat-pill">Вулиці</span>
          <span class="cat-pill">Райони</span>
          <span class="cat-pill">Мікрорайони</span>
          <span class="cat-pill">Пам’ятки</span>
        </div>
        <div class="hub-card-footer">
          <span class="status-badge ${isReady ? 'status-ready' : 'status-soon'}">
            ${isReady ? '✓ Повні дані' : 'Пустушка / демо'}
          </span>
          <span class="hub-card-cta">${isReady ? 'Почати гру →' : 'Переглянути →'}</span>
        </div>
      `;
      attach3DTilt(card);
      card.addEventListener('click', () => openCityQuiz(oblast, city));
      elCitiesGrid.appendChild(card);
    });
  }

  function openHub(keepOblast = false) {
    stopTimer();
    clearBeaconAndFlash();
    state.view = 'hub';
    elQuizView.hidden = true;
    elHubView.hidden = false;
    if (keepOblast && state.selectedOblast) {
      openOblast(state.selectedOblast);
    } else {
      state.selectedOblast = null;
      renderRegionsGrid();
    }
    window.scrollTo(0, 0);
  }

  function openCityQuiz(oblast, city) {
    state.selectedOblast = oblast;
    state.selectedCity = city;
    state.view = 'quiz';

    elHubView.hidden = true;
    elQuizView.hidden = false;

    const isLviv = city.id === 'lviv';
    elQuizCityEmoji.textContent = isLviv ? '🦁' : '🏙';
    elQuizCityTitle.textContent = `Знання: ${city.name}`;
    elQuizCitySub.textContent = oblast.name;
    elPreset.hidden = !isLviv;
    document.querySelector('.mode-tabs').hidden = !isLviv;
    elBtnList.hidden = !isLviv;
    elBtnRestart.hidden = !isLviv;
    elBtnLandmarks.hidden = !isLviv;
    elBtnZoomCenter.hidden = !isLviv;

    setTimeout(() => {
      map.invalidateSize();
      if (isLviv) {
        startRound(true);
      } else {
        stopTimer();
        clearBeaconAndFlash();
        itemsLayerGroup.clearLayers();
        learnLabelsGroup.clearLayers();
        map.removeLayer(refLandmarksLayerGroup);
        state.showLandmarks = false;
        elBtnLandmarks.setAttribute('aria-pressed', 'false');
        itemLayers.clear();
        state.activeItems = [];
        state.queue = [];
        elQuizActions.hidden = true;
        elHudStats.hidden = true;
        elChoicePanel.hidden = true;
        elLearnCard.hidden = true;
        elLegendPill.hidden = true;
        elBtnToggleLabels.hidden = true;
        elPromptPrefix.textContent = 'Демо-шаблон:';
        elPromptTarget.textContent = `${city.name} (${oblast.name})`;
        elPromptHint.textContent = 'Наповнення (вулиці, райони, мікрорайони та визначні місця) буде згенеровано на наступному етапі';
        elPromptHint.hidden = false;
        map.setView(city.coords, city.zoom || 12, { animate: false });
      }
    }, 50);
  }

  elBtnHubTheme.addEventListener('click', () => {
    applyTheme(state.theme === 'light' ? 'dark' : 'light');
  });

  elCrumbUkraine.addEventListener('click', () => {
    state.selectedOblast = null;
    renderRegionsGrid();
  });

  elHubSearch.addEventListener('input', renderRegionsGrid);

  elFilterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      state.hubRegionFilter = chip.dataset.region;
      elFilterChips.forEach((c) => c.classList.toggle('active', c === chip));
      renderRegionsGrid();
    });
  });

  elBtnBackHub.addEventListener('click', () => openHub(true));

  // Boot into Ukraine Hub
  applySoundUI();
  applyTheme(state.theme);
  openHub(false);
})();
