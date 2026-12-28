(() => {
  'use strict';

  const UKRAINE_REGISTRY = window.UKRAINE_REGISTRY || [];
  const TOP100_STREETS = window.LVIV_STREETS_DATA || [];
  const DISTRICTS_DATA = window.LVIV_DISTRICTS_DATA || [];
  const MICRODISTRICTS_DATA = window.LVIV_MICRODISTRICTS_DATA || [];
  const LANDMARKS_DATA = window.LVIV_LANDMARKS_DATA || [];

  const I18N = {
    uk: {
      brandTitle: 'Знання України',
      brandSub: 'Оберіть область і місто на 3D-карті',
      searchPlaceholder: 'Пошук області або міста…',
      allUkraine: '← Вся Україна',
      mapTipDefault: 'Натисніть на будь-яку 3D-область на карті',
      mapTipOblast: 'Оберіть місто на карті або натисніть «Почати гру»',
      citiesLabel: 'Міста області:',
      statusReady: '✓ Повні дані',
      statusSoon: 'Демо-шаблон',
      startQuiz: 'Почати гру →',
      previewCity: 'Переглянути карту →',
      backToMap: '← Карта',
      modePin: 'Знайти',
      modeChoice: '4 варіанти',
      modeLearn: 'Вивчення',
      btnList: 'Список',
      btnRestart: 'Заново',
      btnHint: '💡 Підказка',
      btnReveal: '👁 Показати',
      statProgress: 'Прогрес',
      statAccuracy: 'Точність',
      statTime: 'Час',
      promptPin: 'Натисніть на:',
      promptChoice: 'Вгадайте назву:',
      promptLearn: 'Режим вивчення:',
      demoPrefix: 'Демо-шаблон:',
      demoHint: 'Наповнення (вулиці, райони, мікрорайони та пам’ятки) буде додано на наступному етапі',
      zoomAll: '🗺 Все місто',
      zoomCenter: '🏛 Центр',
      landmarksBtn: '📍 Орієнтири',
      labelsBtn: '🏷 Підписи',
      satBtn: '🛰 Супутник',
      mapBtn: '🗺 Схема',
      btn3d: '🧊 3D',
      btn2d: '⬜ 2D',
      noResults: 'Нічого не знайдено',
      wrongPrefix: 'Це',
      choiceDistrict: 'Який район підсвічений на карті?',
      choiceLandmark: 'Яке визначне місце підсвічене?',
      choiceMicro: 'Який мікрорайон підсвічений?',
      choiceStreet: 'Яка вулиця підсвічена на карті?',
      nounDistrict: 'районів',
      nounLandmark: 'визначних місць',
      nounMicro: 'мікрорайонів',
      nounStreet: 'вулиць',
      onMap: 'на карті',
    },
    en: {
      brandTitle: 'Explore Ukraine',
      brandSub: 'Pick an oblast and city on the 3D map',
      searchPlaceholder: 'Search oblast or city…',
      allUkraine: '← All Ukraine',
      mapTipDefault: 'Click any 3D oblast on the map to explore',
      mapTipOblast: 'Click a glowing city beacon or press «Start Quiz»',
      citiesLabel: 'Cities in region:',
      statusReady: '✓ Full dataset',
      statusSoon: 'Demo preview',
      startQuiz: 'Start Quiz →',
      previewCity: 'Preview Map →',
      backToMap: '← Map',
      modePin: 'Locate',
      modeChoice: '4 Choices',
      modeLearn: 'Learn',
      btnList: 'Directory',
      btnRestart: 'Restart',
      btnHint: '💡 Hint',
      btnReveal: '👁 Reveal',
      statProgress: 'Progress',
      statAccuracy: 'Accuracy',
      statTime: 'Time',
      promptPin: 'Click on:',
      promptChoice: 'Guess the name:',
      promptLearn: 'Learn mode:',
      demoPrefix: 'Demo template:',
      demoHint: 'Full data (streets, districts, microdistricts & landmarks) will be generated next',
      zoomAll: '🗺 Full City',
      zoomCenter: '🏛 Center',
      landmarksBtn: '📍 Landmarks',
      labelsBtn: '🏷 Labels',
      satBtn: '🛰 Satellite',
      mapBtn: '🗺 Map',
      btn3d: '🧊 3D',
      btn2d: '⬜ 2D',
      noResults: 'No matches found',
      wrongPrefix: 'This is',
      choiceDistrict: 'Which district is glowing on the map?',
      choiceLandmark: 'Which landmark is glowing?',
      choiceMicro: 'Which neighborhood is glowing?',
      choiceStreet: 'Which street is glowing on the map?',
      nounDistrict: 'districts',
      nounLandmark: 'landmarks',
      nounMicro: 'neighborhoods',
      nounStreet: 'streets',
      onMap: 'on map',
    },
  };

  const DISTRICT_SLUGS = {
    'Галицький': 'halytskyi',
    'Франківський': 'frankivskyi',
    'Личаківський': 'lychakivskyi',
    'Шевченківський': 'shevchenkivskyi',
    'Залізничний': 'zaliznychnyi',
    'Сихівський': 'sykhivskyi',
  };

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

  // Coordinate helpers: data uses [lat, lon]; MapLibre uses [lon, lat]
  const toLngLat = (pt) => [pt[1], pt[0]];
  const pathToLngLat = (pts) => pts.map(toLngLat);
  const closeRingLngLat = (ring) => {
    const r = ring.map(toLngLat);
    if (r.length && (r[0][0] !== r[r.length - 1][0] || r[0][1] !== r[r.length - 1][1])) {
      r.push([...r[0]]);
    }
    return r;
  };
  const itemToBoundsLngLat = (item) => {
    if (item.bounds) {
      return [
        [item.bounds[0][1], item.bounds[0][0]],
        [item.bounds[1][1], item.bounds[1][0]],
      ];
    }
    const [lat, lon] = item.center;
    return [
      [lon - 0.012, lat - 0.008],
      [lon + 0.012, lat + 0.008],
    ];
  };

  // DOM Elements
  const elHubView = document.getElementById('hub-view');
  const elQuizView = document.getElementById('quiz-view');
  const elHubBrandTitle = document.getElementById('hub-brand-title');
  const elHubBrandSub = document.getElementById('hub-brand-sub');
  const elBtnHubTheme = document.getElementById('btn-hub-theme');
  const elLangBtns = document.querySelectorAll('.lang-btn');
  const elBtnQuizLang = document.getElementById('btn-quiz-lang');
  const elHubSearch = document.getElementById('hub-search');
  const elHubSearchResults = document.getElementById('hub-search-results');
  const elBtnUaReset = document.getElementById('btn-ua-reset');
  const elUaMapTip = document.getElementById('ua-map-tip');
  const elHubKicker = document.getElementById('hub-kicker');
  const elHubTitle = document.getElementById('hub-title');
  const elHubSubtitle = document.getElementById('hub-subtitle');
  const elHeroCoords = document.getElementById('hero-coords');
  const elHeroBgA = document.getElementById('hero-bg-a');
  const elHeroBgB = document.getElementById('hero-bg-b');
  const elHeroLandmarks = document.getElementById('hero-landmarks');
  const elHeroStatusPill = document.getElementById('hero-status-pill');
  const elModelBadge = document.getElementById('model-badge');
  const elCityPillsLabel = document.getElementById('city-pills-label');
  const elCityPills = document.getElementById('city-pills');
  const elBtnLaunchCity = document.getElementById('btn-launch-city');
  const elBtnBackHub = document.getElementById('btn-back-hub');
  const elQuizCityTitle = document.getElementById('quiz-city-title');
  const elQuizCitySub = document.getElementById('quiz-city-sub');
  const elQuizCityEmoji = document.getElementById('quiz-city-emoji');

  const elPreset = document.getElementById('preset-select');
  const elModeTabs = document.querySelectorAll('.mode-tab');
  const elPromptPrefix = document.getElementById('prompt-prefix');
  const elPromptTarget = document.getElementById('prompt-target');
  const elPromptHint = document.getElementById('prompt-hint-badge');
  const elQuizActions = document.getElementById('hud-quiz-actions');
  const elHudStats = document.getElementById('hud-stats');
  const elHudProgressFill = document.getElementById('hud-progress-fill');
  const elStreakPill = document.getElementById('streak-pill');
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
  const elBtn3DTilt = document.getElementById('btn-3d-tilt');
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

  // Lazy Script Loader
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
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
  }

  // App State
  const state = {
    view: 'hub', // 'hub' | 'quiz'
    lang: localStorage.getItem('ua_quiz_lang') || 'uk',
    selectedOblast: null,
    selectedCity: null,
    mode: 'pin', // 'pin' | 'choice' | 'learn'
    preset: 'top100',
    entityKind: 'street', // 'street' | 'district' | 'point'
    theme: localStorage.getItem('lviv_quiz_theme') || 'dark',
    basemap: localStorage.getItem('lviv_quiz_basemap') || 'map',
    is3D: localStorage.getItem('ua_quiz_3d') !== 'false',
    soundEnabled: localStorage.getItem('lviv_quiz_sound') !== 'false',
    showLandmarks: false,
    showLearnLabels: false,

    activeItems: [],
    itemById: new Map(),
    queue: [],
    currentIndex: 0,
    attemptsOnCurrent: 0,
    revealedCurrent: false,
    totalClicks: 0,
    streak: 0,
    solvedMap: new Map(),
    flashMap: new Map(), // itemId -> 'flashRed' | 'flashWhite'
    hoveredItemId: null,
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
    styleToken: 0,
  };

  function tr(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.uk[key] || key;
  }

  function loc(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[state.lang] || obj.uk || '';
  }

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
        const pitchBoost = Math.min(state.streak, 8) * 18;
        playNote(587.33 + pitchBoost, now, 0.12, 0.11);
        playNote(880.0 + pitchBoost, now + 0.07, 0.16, 0.1);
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

  // =========================================================
  // MapLibre GL 3D Futuristic City Game Engine
  // =========================================================
  const emptyStyle = {
    version: 8,
    sources: {},
    layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#050b18' } }],
  };

  const map = new maplibregl.Map({
    container: 'map',
    style: emptyStyle,
    center: [24.0297, 49.8397],
    zoom: 13,
    minZoom: 10.5,
    maxZoom: 18.5,
    pitch: state.is3D ? 48 : 0,
    bearing: state.is3D ? -12 : 0,
    maxPitch: 68,
    antialias: true,
    attributionControl: true,
  });

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-left');

  const baseStyleCache = new Map();
  let refLandmarkMarkers = [];
  let learnLabelMarkers = [];
  let hoverPopup = null;
  const PICK_LAYERS = ['points-core', 'streets-hit', 'districts-extrusion'];

  function getItemStatus(item) {
    if (state.flashMap.has(item.id)) return state.flashMap.get(item.id);
    const target = getCurrentTarget();

    if (state.mode === 'learn') {
      return state.selectedLearnId === item.id ? 'learn' : 'unanswered';
    }
    if (state.mode === 'choice') {
      if (target && target.id === item.id) return 'choice';
      if (state.solvedMap.has(item.id)) return `try${state.solvedMap.get(item.id)}`;
      return 'dimmed';
    }
    if (state.solvedMap.has(item.id)) return `try${state.solvedMap.get(item.id)}`;
    return 'unanswered';
  }

  function buildQuizFeatureCollection() {
    const features = [];
    state.activeItems.forEach((item) => {
      const props = {
        id: item.id,
        name: item.name,
        status: getItemStatus(item),
        hovered: state.hoveredItemId === item.id ? 1 : 0,
        baseColor: item.color || (state.theme === 'dark' ? '#38bdf8' : '#0284c7'),
      };

      if (state.entityKind === 'district' && item.rings && item.rings.length) {
        features.push({
          type: 'Feature',
          properties: props,
          geometry: {
            type: 'MultiPolygon',
            coordinates: item.rings.map((ring) => [closeRingLngLat(ring)]),
          },
        });
      } else if (state.entityKind === 'point' && item.center) {
        features.push({
          type: 'Feature',
          properties: props,
          geometry: {
            type: 'Point',
            coordinates: toLngLat(item.center),
          },
        });
      } else if (item.segments && item.segments.length) {
        const coords = item.segments
          .filter((seg) => seg && seg.length >= 2)
          .map(pathToLngLat);
        if (coords.length) {
          features.push({
            type: 'Feature',
            properties: props,
            geometry: {
              type: 'MultiLineString',
              coordinates: coords,
            },
          });
        }
      }
    });
    return { type: 'FeatureCollection', features };
  }

  function buildQuizLayers(isDark) {
    const defaultLine = isDark ? '#38bdf8' : '#0284c7';
    const hoverLine = isDark ? '#7dd3fc' : '#0369a1';
    const statusColorExpr = [
      'match',
      ['get', 'status'],
      'try1', '#10b981',
      'try2', '#facc15',
      'try3', '#f97316',
      'try4', '#ef4444',
      'choice', '#a855f7',
      'learn', '#22d3ee',
      'dimmed', isDark ? '#334155' : '#94a3b8',
      'flashRed', '#ef4444',
      'flashWhite', '#ffffff',
      ['case', ['==', ['get', 'hovered'], 1], hoverLine, defaultLine],
    ];

    const distFillExpr = [
      'match',
      ['get', 'status'],
      'try1', '#10b981',
      'try2', '#facc15',
      'try3', '#f97316',
      'try4', '#ef4444',
      'choice', '#a855f7',
      'learn', ['get', 'baseColor'],
      'dimmed', isDark ? '#1e293b' : '#cbd5e1',
      'flashRed', '#ef4444',
      'flashWhite', '#ffffff',
      ['case', ['==', ['get', 'hovered'], 1], '#38bdf8', isDark ? '#0ea5e9' : '#2563eb'],
    ];

    return [
      // 3D Extruded Holographic Districts
      {
        id: 'districts-extrusion',
        type: 'fill-extrusion',
        source: 'quiz-items',
        filter: ['==', ['geometry-type'], 'Polygon'],
        paint: {
          'fill-extrusion-color': distFillExpr,
          'fill-extrusion-opacity': 0.42,
          'fill-extrusion-height': [
            'case',
            ['any', ['==', ['get', 'hovered'], 1], ['==', ['get', 'status'], 'choice'], ['==', ['get', 'status'], 'learn'], ['==', ['get', 'status'], 'flashRed'], ['==', ['get', 'status'], 'flashWhite']],
            state.is3D ? 260 : 12,
            ['in', ['get', 'status'], ['literal', ['try1', 'try2', 'try3', 'try4']]],
            state.is3D ? 175 : 8,
            state.is3D ? 95 : 4,
          ],
          'fill-extrusion-base': 0,
        },
      },
      {
        id: 'districts-outline',
        type: 'line',
        source: 'quiz-items',
        filter: ['==', ['geometry-type'], 'Polygon'],
        paint: {
          'line-color': distFillExpr,
          'line-width': ['case', ['==', ['get', 'hovered'], 1], 4, 2.4],
          'line-opacity': 0.92,
        },
      },
      // Streets: outer neon bloom + bright core + generous invisible hit target
      {
        id: 'streets-glow',
        type: 'line',
        source: 'quiz-items',
        filter: ['==', ['geometry-type'], 'LineString'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': statusColorExpr,
          'line-width': [
            'interpolate', ['linear'], ['zoom'],
            11, ['case', ['==', ['get', 'hovered'], 1], 14, 9],
            14, ['case', ['==', ['get', 'hovered'], 1], 18, 12],
            17, ['case', ['==', ['get', 'hovered'], 1], 24, 17],
          ],
          'line-blur': 6,
          'line-opacity': ['match', ['get', 'status'], 'dimmed', 0.08, 'flashWhite', 0.9, isDark ? 0.52 : 0.34],
        },
      },
      {
        id: 'streets-core',
        type: 'line',
        source: 'quiz-items',
        filter: ['==', ['geometry-type'], 'LineString'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': statusColorExpr,
          'line-width': [
            'interpolate', ['linear'], ['zoom'],
            11, ['case', ['==', ['get', 'hovered'], 1], 5, 3],
            13, ['case', ['==', ['get', 'hovered'], 1], 6.5, 4.2],
            15, ['case', ['==', ['get', 'hovered'], 1], 8.5, 5.8],
            17, ['case', ['==', ['get', 'hovered'], 1], 11, 7.5],
          ],
          'line-opacity': ['match', ['get', 'status'], 'dimmed', 0.25, 0.96],
        },
      },
      {
        id: 'streets-hit',
        type: 'line',
        source: 'quiz-items',
        filter: ['==', ['geometry-type'], 'LineString'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#000000',
          'line-width': 22,
          'line-opacity': 0.001,
        },
      },
      // Points: dual-ring glowing radar beacons
      {
        id: 'points-glow',
        type: 'circle',
        source: 'quiz-items',
        filter: ['==', ['geometry-type'], 'Point'],
        paint: {
          'circle-color': statusColorExpr,
          'circle-radius': ['case', ['==', ['get', 'hovered'], 1], 24, 17],
          'circle-blur': 0.65,
          'circle-opacity': ['match', ['get', 'status'], 'dimmed', 0.14, 0.52],
        },
      },
      {
        id: 'points-core',
        type: 'circle',
        source: 'quiz-items',
        filter: ['==', ['geometry-type'], 'Point'],
        paint: {
          'circle-color': statusColorExpr,
          'circle-radius': ['case', ['==', ['get', 'hovered'], 1], 11, 8.2],
          'circle-stroke-width': 2.5,
          'circle-stroke-color': '#ffffff',
          'circle-opacity': ['match', ['get', 'status'], 'dimmed', 0.4, 0.98],
        },
      },
    ];
  }

  function buildRasterFallbackStyle(isSatellite, isDark) {
    const url = isSatellite
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      : isDark
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';

    return {
      version: 8,
      sources: {
        basemap: {
          type: 'raster',
          tiles: [url],
          tileSize: 256,
          maxzoom: isSatellite ? 18 : 16,
          attribution: 'Tiles &copy; Esri',
        },
        'quiz-items': {
          type: 'geojson',
          data: buildQuizFeatureCollection(),
        },
      },
      layers: [
        { id: 'basemap-layer', type: 'raster', source: 'basemap' },
        ...buildQuizLayers(isDark || isSatellite),
      ],
    };
  }

  async function fetchOpenFreeMapStyle(name) {
    if (baseStyleCache.has(name)) return structuredClone(baseStyleCache.get(name));
    const resp = await fetch(`https://tiles.openfreemap.org/styles/${name}`);
    if (!resp.ok) throw new Error(`Style HTTP ${resp.status}`);
    const style = await resp.json();
    baseStyleCache.set(name, style);
    return structuredClone(style);
  }

  async function applyMapStyle() {
    const token = ++state.styleToken;
    const isDark = state.theme === 'dark';
    const isSat = state.basemap === 'satellite';
    let style;

    if (isSat) {
      style = buildRasterFallbackStyle(true, true);
    } else {
      try {
        style = await fetchOpenFreeMapStyle(isDark ? 'dark' : 'positron');
        // Strip ALL symbol/label layers so zero street names spoil the quiz
        style.layers = style.layers.filter((l) => l.type !== 'symbol');

        // Futuristic cyber tint on background / water / parks
        style.layers.forEach((l) => {
          if (l.id === 'background' && l.paint) {
            l.paint['background-color'] = isDark ? '#060c1b' : '#e8eef7';
          } else if (l.id === 'water' && l.paint) {
            l.paint['fill-color'] = isDark ? '#0a1f3d' : '#b7d5f6';
          } else if (l.id.includes('park') && l.paint && l.paint['fill-color']) {
            l.paint['fill-color'] = isDark ? '#082026' : '#cfead9';
          }
        });

        // Add real 3D extruded buildings from OpenMapTiles!
        style.layers.push({
          id: '3d-buildings',
          type: 'fill-extrusion',
          source: 'openmaptiles',
          'source-layer': 'building',
          minzoom: 13.0,
          paint: {
            'fill-extrusion-color': isDark ? '#162544' : '#cbd5e1',
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], ['get', 'height'], 11],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
            'fill-extrusion-opacity': state.is3D ? (isDark ? 0.62 : 0.55) : 0,
          },
        });

        style.sources['quiz-items'] = {
          type: 'geojson',
          data: buildQuizFeatureCollection(),
        };
        style.layers.push(...buildQuizLayers(isDark));
      } catch {
        style = buildRasterFallbackStyle(false, isDark);
      }
    }

    if (token !== state.styleToken) return;
    map.setStyle(style);
    updateBasemapButtonUI();
    update3DButtonUI();
  }

  function updateBasemapButtonUI() {
    const isSat = state.basemap === 'satellite';
    elBtnBasemap.setAttribute('aria-pressed', String(isSat));
    elBtnBasemap.textContent = isSat ? tr('mapBtn') : tr('satBtn');
  }

  function update3DButtonUI() {
    elBtn3DTilt.setAttribute('aria-pressed', String(state.is3D));
    elBtn3DTilt.textContent = state.is3D ? tr('btn3d') : tr('btn2d');
  }

  function syncQuizSource() {
    const src = map.getSource('quiz-items');
    if (src) src.setData(buildQuizFeatureCollection());
  }

  function refreshMarkerOverlays() {
    refLandmarkMarkers.forEach((m) => m.remove());
    refLandmarkMarkers = [];
    if (state.showLandmarks && state.selectedCity && state.selectedCity.id === 'lviv') {
      REF_LANDMARKS.forEach((lm) => {
        const el = document.createElement('div');
        el.className = 'landmark-pin';
        el.textContent = `${lm.emoji} ${lm.name}`;
        refLandmarkMarkers.push(new maplibregl.Marker({ element: el }).setLngLat(toLngLat(lm.coords)).addTo(map));
      });
    }

    learnLabelMarkers.forEach((m) => m.remove());
    learnLabelMarkers = [];
    if (state.mode === 'learn' && state.showLearnLabels && state.activeItems.length <= 250) {
      state.activeItems.forEach((it) => {
        if (!it.center) return;
        const el = document.createElement('div');
        el.className = 'street-static-label';
        const shortName = it.shortName || (it.emoji ? `${it.emoji} ${it.name}` : it.name.replace(/^(вул\.|вулиця)\s*/i, ''));
        el.textContent = shortName;
        learnLabelMarkers.push(new maplibregl.Marker({ element: el }).setLngLat(toLngLat(it.center)).addTo(map));
      });
    }
  }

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

  function getEntityChoiceHeader() {
    if (state.entityKind === 'district') return tr('choiceDistrict');
    if (state.entityKind === 'point') return state.preset === 'landmarks' ? tr('choiceLandmark') : tr('choiceMicro');
    return tr('choiceStreet');
  }

  function getHintText(item) {
    if (state.entityKind === 'district') return item.hint || '';
    if (state.entityKind === 'point') {
      const prefix = item.district ? `${item.district} р-н` : item.category;
      return prefix ? `${prefix} • ${item.hint}` : item.hint;
    }
    return item.district ? `${item.district} р-н • ${item.hint}` : item.hint;
  }

  async function resolvePresetData(preset) {
    if (preset === 'mistakes') return { kind: state.lastMistakeKind, items: [...state.lastMistakeItems] };
    if (preset === 'top100') return { kind: 'street', items: [...TOP100_STREETS] };
    if (preset === 'top25') return { kind: 'street', items: TOP100_STREETS.filter((s) => s.isTop25) };
    if (preset === 'center') return { kind: 'street', items: TOP100_STREETS.filter((s) => s.isCenter) };
    if (preset === 'districts') return { kind: 'district', items: [...DISTRICTS_DATA] };
    if (preset === 'microdistricts') return { kind: 'point', items: [...MICRODISTRICTS_DATA] };
    if (preset === 'landmarks') return { kind: 'point', items: [...LANDMARKS_DATA] };
    if (preset === 'streets_all') {
      elPromptTarget.textContent = state.lang === 'en' ? 'Loading 1,291 streets…' : 'Завантаження 1291 вулиці…';
      await loadScript('data/streets_all.js');
      return { kind: 'street', items: [...(window.LVIV_ALL_STREETS || [])] };
    }
    if (preset.startsWith('dist_streets:')) {
      const distName = preset.split(':')[1];
      const slug = DISTRICT_SLUGS[distName];
      elPromptTarget.textContent = state.lang === 'en' ? `Loading streets (${distName})…` : `Завантаження вулиць (${distName})…`;
      await loadScript(`data/streets_${slug}.js`);
      const list = (window.LVIV_DISTRICT_STREETS && window.LVIV_DISTRICT_STREETS[distName]) || [];
      return { kind: 'street', items: [...list] };
    }
    return { kind: 'street', items: [...TOP100_STREETS] };
  }

  function showToast(text, kind = 'info', duration = 1700) {
    clearTimeout(state.toastHandle);
    elFeedbackToast.textContent = text;
    elFeedbackToast.className = `feedback-toast toast-${kind}`;
    elFeedbackToast.hidden = false;
    state.toastHandle = setTimeout(() => {
      elFeedbackToast.hidden = true;
    }, duration);
  }

  function showTransientPopup(lngLat, text, className = '', duration = 1300) {
    const p = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      className,
      offset: 10,
    })
      .setLngLat(lngLat)
      .setText(text)
      .addTo(map);
    setTimeout(() => p.remove(), duration);
  }

  function spawnShockwave(lngLat) {
    const el = document.createElement('div');
    el.className = 'shockwave-ring';
    const marker = new maplibregl.Marker({ element: el }).setLngLat(lngLat).addTo(map);
    setTimeout(() => marker.remove(), 760);
  }

  function clearBeaconAndFlash() {
    if (state.flashHandle) {
      clearInterval(state.flashHandle);
      state.flashHandle = null;
    }
    if (state.beaconMarker) {
      state.beaconMarker.remove();
      state.beaconMarker = null;
    }
    state.flashMap.clear();
  }

  function startFlashingTarget(item) {
    clearBeaconAndFlash();
    const el = document.createElement('div');
    el.className = 'laser-beacon';
    el.innerHTML = '<div class="laser-beacon-pillar"></div><div class="laser-beacon-ring"></div>';
    state.beaconMarker = new maplibregl.Marker({ element: el })
      .setLngLat(toLngLat(item.center))
      .addTo(map);

    let toggle = false;
    state.flashHandle = setInterval(() => {
      toggle = !toggle;
      state.flashMap.set(item.id, toggle ? 'flashRed' : 'flashWhite');
      syncQuizSource();
    }, 320);
  }

  function getCurrentTarget() {
    if (state.currentIndex >= state.queue.length) return null;
    return state.queue[state.currentIndex];
  }

  function fitToItems(items, animate = true) {
    if (!items.length) return;
    let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
    items.forEach((it) => {
      const [[w, s], [e, n]] = itemToBoundsLngLat(it);
      if (w < minLng) minLng = w;
      if (s < minLat) minLat = s;
      if (e > maxLng) maxLng = e;
      if (n > maxLat) maxLat = n;
    });
    map.fitBounds([[minLng, minLat], [maxLng, maxLat]], {
      padding: { top: 155, bottom: 55, left: 45, right: 45 },
      maxZoom: 15.5,
      pitch: state.is3D ? 48 : 0,
      bearing: state.is3D ? -12 : 0,
      duration: animate ? 650 : 0,
    });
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
    const pct = total === 0 ? 0 : (solved / total) * 100;
    elHudProgressFill.style.inlineSize = `${pct}%`;

    const acc = state.totalClicks === 0 ? 100 : Math.round((solved / state.totalClicks) * 100);
    elStatAccuracy.textContent = `${acc}%`;
    elStatTimer.textContent = formatTime(state.elapsedSeconds);

    if (state.streak >= 2) {
      elStreakPill.textContent = `🔥 x${state.streak}`;
      elStreakPill.hidden = false;
    } else {
      elStreakPill.hidden = true;
    }
  }

  // Handle click on any map feature
  function handleItemClick(clicked, lngLat) {
    if (state.mode === 'learn') {
      selectLearnItem(clicked, false);
      return;
    }
    if (state.mode !== 'pin') return;

    const target = getCurrentTarget();
    if (!target) return;

    startTimerIfNeeded();

    if (state.solvedMap.has(clicked.id)) {
      showTransientPopup(lngLat, clicked.name, '', 1100);
      return;
    }

    state.totalClicks += 1;

    if (clicked.id === target.id) {
      clearBeaconAndFlash();
      const firstTry = state.attemptsOnCurrent === 0 && !state.revealedCurrent;
      if (firstTry) state.streak += 1;
      else state.streak = 0;

      const attemptBucket = state.revealedCurrent ? 4 : Math.min(4, state.attemptsOnCurrent + 1);
      state.solvedMap.set(target.id, attemptBucket);
      playTone('correct');
      spawnShockwave(lngLat);
      showTransientPopup(lngLat, `✓ ${target.name}`, 'cyber-popup-correct', 1100);

      state.currentIndex += 1;
      state.attemptsOnCurrent = 0;
      state.revealedCurrent = false;
      syncQuizSource();
      updateStatsUI();

      if (state.currentIndex >= state.queue.length) {
        finishRound();
      } else {
        presentCurrentPrompt();
      }
    } else {
      state.attemptsOnCurrent += 1;
      state.streak = 0;
      playTone('wrong');
      updateStatsUI();

      state.flashMap.set(clicked.id, 'flashRed');
      syncQuizSource();
      setTimeout(() => {
        if (state.flashMap.get(clicked.id) === 'flashRed') {
          state.flashMap.delete(clicked.id);
          syncQuizSource();
        }
      }, 450);

      const msg = `${tr('wrongPrefix')} ${clicked.name}`;
      showTransientPopup(lngLat, msg, 'cyber-popup-wrong', 1450);
      showToast(msg, 'wrong', 1550);

      // Authentic Seterra rule: after 3 wrong guesses, flash the 3D laser beacon (NO forced pan!)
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
      const nounKey =
        state.entityKind === 'district' ? 'nounDistrict' :
          state.entityKind === 'point' ? (state.preset === 'landmarks' ? 'nounLandmark' : 'nounMicro') :
            'nounStreet';
      elPromptPrefix.textContent = tr('promptLearn');
      elPromptTarget.textContent = `${state.activeItems.length} ${tr(nounKey)} ${tr('onMap')}`;
      elQuizActions.hidden = true;
      elHudStats.hidden = true;
      elChoicePanel.hidden = true;
      elLearnCard.hidden = false;
      elLegendPill.hidden = true;
      elBtnToggleLabels.hidden = false;
      elBtnToggleLabels.disabled = state.activeItems.length > 250;
      return;
    }

    elLearnCard.hidden = true;
    elBtnToggleLabels.hidden = true;
    elHudStats.hidden = false;
    elLegendPill.hidden = false;

    if (!target) return;

    if (state.mode === 'pin') {
      elPromptPrefix.textContent = tr('promptPin');
      elPromptTarget.textContent = target.name;
      elQuizActions.hidden = false;
      elChoicePanel.hidden = true;
    } else if (state.mode === 'choice') {
      elChoiceHeader.textContent = getEntityChoiceHeader();
      elPromptPrefix.textContent = tr('promptChoice');
      elPromptTarget.textContent = `#${state.currentIndex + 1} / ${state.queue.length}`;
      elQuizActions.hidden = true;
      elChoicePanel.hidden = false;
      presentChoiceQuestion(target);
    }
  }

  function presentChoiceQuestion(target) {
    state.choiceLocked = false;
    syncQuizSource();

    const bounds = itemToBoundsLngLat(target);
    map.fitBounds(bounds, {
      padding: { top: 165, bottom: 205, left: 60, right: 60 },
      maxZoom: state.entityKind === 'district' ? 13 : 16,
      pitch: state.is3D ? 48 : 0,
      duration: 500,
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
      if (state.attemptsOnCurrent === 0) state.streak += 1;
      else state.streak = 0;

      const att = Math.min(4, state.attemptsOnCurrent + 1);
      state.solvedMap.set(target.id, att);
      playTone('correct');
      spawnShockwave(toLngLat(target.center));
      updateStatsUI();

      setTimeout(() => {
        state.currentIndex += 1;
        state.attemptsOnCurrent = 0;
        syncQuizSource();
        if (state.currentIndex >= state.queue.length) {
          finishRound();
        } else {
          presentCurrentPrompt();
        }
      }, 520);
    } else {
      state.attemptsOnCurrent += 1;
      state.streak = 0;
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
    syncQuizSource();

    const kicker =
      state.entityKind === 'district' ? 'Адміністративний район' :
        state.entityKind === 'point' ? (item.district ? `${item.district} район • Мікрорайон` : `${item.category || 'Визначне місце'}`) :
          `${item.district} район${item.isCenter ? ' • Історичний центр' : ''}`;

    elLearnDistrict.textContent = kicker;
    elLearnTitle.textContent = item.emoji ? `${item.emoji} ${item.name}` : item.name;
    elLearnHint.textContent = item.hint || '';
    const tags = [];
    if (item.lengthM) tags.push(`<span class="meta-tag">📏 ~${formatLength(item.lengthM)}</span>`);
    if (item.isTop25) tags.push('<span class="meta-tag">⭐ Топ-25</span>');
    if (item.category) tags.push(`<span class="meta-tag">${item.category}</span>`);
    elLearnMeta.innerHTML = tags.join('');
    elLearnCard.hidden = false;

    if (zoomTo) {
      map.fitBounds(itemToBoundsLngLat(item), {
        padding: { top: 165, bottom: 130, left: 60, right: 60 },
        maxZoom: state.entityKind === 'district' ? 13 : 16,
        pitch: state.is3D ? 48 : 0,
        duration: 500,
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
    try { prevBest = JSON.parse(localStorage.getItem(bestKey)); } catch { prevBest = null; }

    const isNewBest = !prevBest || accuracy > prevBest.accuracy || (accuracy === prevBest.accuracy && state.elapsedSeconds < prevBest.time);
    if (isNewBest) {
      prevBest = { accuracy, time: state.elapsedSeconds };
      localStorage.setItem(bestKey, JSON.stringify(prevBest));
    }

    elResultPresetLabel.textContent = `${getPresetLabel(state.preset)} • ${state.mode === 'pin' ? tr('modePin') : tr('modeChoice')}`;
    elResultScore.textContent = `${accuracy}%`;
    elResultTime.textContent = formatTime(state.elapsedSeconds);
    elResultClicks.textContent = `${state.totalClicks}`;
    elResultBest.textContent = `${prevBest.accuracy}% (${formatTime(prevBest.time)})${isNewBest ? ' 🏆' : ''}`;
    elCount1.textContent = counts[1];
    elCount2.textContent = counts[2];
    elCount3.textContent = counts[3];
    elCount4.textContent = counts[4];

    if (missed.length > 0) {
      elMissedSection.hidden = false;
      elBtnPracticeMistakes.hidden = false;
      elMissedList.innerHTML = missed.sort((a, b) => b.att - a.att).map((m) => `<li>${m.item.name}</li>`).join('');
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
      showToast(err.message || 'Load error', 'wrong', 3000);
      return;
    }

    state.entityKind = resolved.kind;
    state.activeItems = resolved.items;
    state.itemById = new Map(resolved.items.map((it) => [it.id, it]));
    state.queue = shuffle(state.activeItems);
    state.currentIndex = 0;
    state.attemptsOnCurrent = 0;
    state.revealedCurrent = false;
    state.totalClicks = 0;
    state.streak = 0;
    state.solvedMap = new Map();
    state.hoveredItemId = null;
    state.elapsedSeconds = 0;
    state.startTimeMs = null;
    state.selectedLearnId = null;

    if (state.mode !== 'learn') {
      state.showLearnLabels = false;
      elBtnToggleLabels.setAttribute('aria-pressed', 'false');
    }

    syncQuizSource();
    refreshMarkerOverlays();
    updateStatsUI();
    presentCurrentPrompt();

    if (fitCamera && state.mode !== 'choice') {
      fitToItems(state.activeItems, false);
    }
  }

  // MapLibre Interactive Events (single GPU-accelerated handler)
  function queryTopItem(point) {
    const activePickLayers = PICK_LAYERS.filter((id) => map.getLayer(id));
    if (!activePickLayers.length) return null;
    const features = map.queryRenderedFeatures(point, { layers: activePickLayers });
    if (!features.length) return null;
    const id = features[0].properties && features[0].properties.id;
    return state.itemById.get(id) || null;
  }

  map.on('mousemove', (e) => {
    if (state.view !== 'quiz' || !state.activeItems.length) return;
    const item = queryTopItem(e.point);
    const nextId = item ? item.id : null;
    if (nextId !== state.hoveredItemId) {
      state.hoveredItemId = nextId;
      syncQuizSource();
    }
    map.getCanvas().style.cursor = item ? 'pointer' : 'grab';

    if (item && state.mode === 'learn' && !state.showLearnLabels) {
      if (!hoverPopup) {
        hoverPopup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12 });
      }
      hoverPopup.setLngLat(e.lngLat).setText(item.name).addTo(map);
    } else if (hoverPopup) {
      hoverPopup.remove();
    }
  });

  map.on('mouseout', () => {
    if (state.hoveredItemId) {
      state.hoveredItemId = null;
      syncQuizSource();
    }
    if (hoverPopup) hoverPopup.remove();
  });

  map.on('click', (e) => {
    if (state.view !== 'quiz' || !state.activeItems.length) return;
    const item = queryTopItem(e.point);
    if (item) handleItemClick(item, e.lngLat);
  });

  // Directory Modal & CSV Export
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
          presentCurrentPrompt();
        }
        selectLearnItem(it, true);
      });
      elDirectoryList.appendChild(btn);
    });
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
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    localStorage.setItem('lviv_quiz_theme', state.theme);
    elIconMoon.hidden = state.theme === 'dark';
    elIconSun.hidden = state.theme !== 'dark';
    if (window.uaMap3D && window.uaMap3D.setTheme) {
      window.uaMap3D.setTheme(state.theme);
    }
    if (state.view === 'quiz') {
      applyMapStyle();
    }
  }

  function applySoundUI() {
    elBtnSound.setAttribute('aria-pressed', String(state.soundEnabled));
    elIconSoundOn.hidden = !state.soundEnabled;
    elIconSoundOff.hidden = state.soundEnabled;
  }

  // Event Listeners (Quiz)
  elPreset.addEventListener('change', () => {
    state.preset = elPreset.value;
    startRound(true);
  });

  elModeTabs.forEach((tab) => tab.addEventListener('click', () => setMode(tab.dataset.mode)));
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
    state.streak = 0;
    updateStatsUI();
    startFlashingTarget(target);
    elPromptHint.textContent = getHintText(target);
    elPromptHint.hidden = false;
    map.fitBounds(itemToBoundsLngLat(target), {
      padding: { top: 165, bottom: 90, left: 60, right: 60 },
      maxZoom: state.entityKind === 'district' ? 13 : 16,
      pitch: state.is3D ? 48 : 0,
      duration: 600,
    });
  });

  elBtn3DTilt.addEventListener('click', () => {
    state.is3D = !state.is3D;
    localStorage.setItem('ua_quiz_3d', String(state.is3D));
    update3DButtonUI();
    map.easeTo({
      pitch: state.is3D ? 48 : 0,
      bearing: state.is3D ? -12 : 0,
      duration: 550,
    });
    if (map.getLayer('3d-buildings')) {
      map.setPaintProperty('3d-buildings', 'fill-extrusion-opacity', state.is3D ? (state.theme === 'dark' ? 0.62 : 0.55) : 0);
    }
    syncQuizSource();
  });

  elBtnBasemap.addEventListener('click', () => {
    state.basemap = state.basemap === 'satellite' ? 'map' : 'satellite';
    localStorage.setItem('lviv_quiz_basemap', state.basemap);
    applyMapStyle();
  });

  elBtnZoomAll.addEventListener('click', () => fitToItems(state.activeItems, true));
  elBtnZoomCenter.addEventListener('click', () => {
    map.flyTo({ center: [24.0305, 49.8415], zoom: 15.2, pitch: state.is3D ? 52 : 0, bearing: state.is3D ? -14 : 0, duration: 650 });
  });

  elBtnLandmarks.addEventListener('click', () => {
    state.showLandmarks = !state.showLandmarks;
    elBtnLandmarks.setAttribute('aria-pressed', String(state.showLandmarks));
    refreshMarkerOverlays();
  });

  elBtnToggleLabels.addEventListener('click', () => {
    state.showLearnLabels = !state.showLearnLabels;
    elBtnToggleLabels.setAttribute('aria-pressed', String(state.showLearnLabels));
    refreshMarkerOverlays();
  });

  elBtnLearnClose.addEventListener('click', () => { elLearnCard.hidden = true; });
  elBtnSound.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    localStorage.setItem('lviv_quiz_sound', String(state.soundEnabled));
    applySoundUI();
  });
  elBtnTheme.addEventListener('click', () => applyTheme(state.theme === 'light' ? 'dark' : 'light'));
  elBtnList.addEventListener('click', () => {
    elDirectorySearch.value = '';
    elDirectoryDistrict.value = 'all';
    renderDirectory();
    elDirectoryDialog.showModal();
  });
  elDirectorySearch.addEventListener('input', renderDirectory);
  elDirectoryDistrict.addEventListener('change', renderDirectory);
  elBtnExportCsv.addEventListener('click', exportCsv);
  elBtnPlayAgain.addEventListener('click', () => { elResultDialog.close(); startRound(true); });
  elBtnPracticeMistakes.addEventListener('click', () => {
    elResultDialog.close();
    state.preset = 'mistakes';
    elPreset.value = 'mistakes';
    startRound(true);
  });
  [elResultDialog, elDirectoryDialog].forEach((dlg) => {
    dlg.addEventListener('close', () => { dlg.returnValue = ''; });
  });

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input, select, textarea') || elResultDialog.open || elDirectoryDialog.open) return;
    if (state.view === 'quiz' && state.mode === 'pin' && (e.key.toLowerCase() === 'h' || e.key.toLowerCase() === 'р')) {
      elBtnHint.click();
    }
  });

  // =========================================================
  // 3D Holographic Ukraine Hub Controller
  // =========================================================
  const wikiImgCache = new Map();
  let activeBgLayer = 'a';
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
      if (!resp.ok) { wikiImgCache.set(wikiPage, null); return null; }
      const data = await resp.json();
      let img = (data.thumbnail && data.thumbnail.source) || (data.originalimage && data.originalimage.source) || null;
      if (img && img.includes('/thumb/')) img = img.replace(/\/\d+px-/, '/1280px-');
      wikiImgCache.set(wikiPage, img);
      return img;
    } catch {
      wikiImgCache.set(wikiPage, null);
      return null;
    }
  }

  function selectLocation(ob, city = null, zoomMap = true) {
    if (!ob) return;
    const chosenCity = city || ob.cities.find((c) => c.isCenter) || ob.cities[0];
    const changedOblast = !state.selectedOblast || state.selectedOblast.id !== ob.id;
    state.selectedOblast = ob;
    state.selectedCity = chosenCity;

    // 1. Dynamic theme colors + unique 3D architectural hologram
    elHubView.style.setProperty('--hub-accent', ob.accent);
    elHubView.style.setProperty('--hub-accent2', ob.accent2);
    elHubView.style.setProperty('--hub-tint', ob.bgTint || '#091120');
    if (window.hub3d && window.hub3d.setScene) {
      window.hub3d.setScene(ob.model3d, ob.accent, ob.accent2);
    }

    // 2. Showcase Dock info
    const isReady = chosenCity && chosenCity.status === 'ready';
    elHubKicker.textContent = loc(ob.name);
    elHubTitle.textContent = chosenCity ? loc(chosenCity.name) : loc(ob.name);
    const coords = chosenCity ? chosenCity.coords : ob.center;
    elHeroCoords.textContent = `${coords[0].toFixed(4)}° N • ${coords[1].toFixed(4)}° E`;
    elHubSubtitle.textContent = loc(ob.tagline);
    elModelBadge.textContent = loc(ob.modelLabel);
    elHeroStatusPill.textContent = isReady ? tr('statusReady') : tr('statusSoon');
    elHeroStatusPill.classList.toggle('is-ready', Boolean(isReady));
    elBtnLaunchCity.textContent = isReady ? tr('startQuiz') : tr('previewCity');

    elHeroLandmarks.innerHTML = (ob.landmarks || [])
      .map((lm, idx) => `<span class="landmark-chip" style="animation-delay:${idx * 40}ms">${lm.icon} ${loc(lm)}</span>`)
      .join('');

    elCityPillsLabel.textContent = tr('citiesLabel');
    elCityPills.innerHTML = '';
    ob.cities.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `city-pill-btn${chosenCity && c.id === chosenCity.id ? ' active' : ''}`;
      btn.textContent = `${c.status === 'ready' ? '★ ' : ''}${loc(c.name)}`;
      btn.addEventListener('click', () => selectLocation(ob, c, false));
      elCityPills.appendChild(btn);
    });

    // 3. Dynamic photo backdrop crossfade
    if (changedOblast) {
      const myToken = ++bgSwapToken;
      crossfadeHeroImage(satelliteTileUrl(coords[0], coords[1], 13));
      if (ob.wikiPage) {
        fetchWikiLandmarkPhoto(ob.wikiPage).then((photoUrl) => {
          if (!photoUrl || myToken !== bgSwapToken) return;
          const img = new Image();
          img.onload = () => { if (myToken === bgSwapToken) crossfadeHeroImage(photoUrl); };
          img.src = photoUrl;
        });
      }
    }

    // 4. Sync 3D Ukraine Map selection & beacons
    if (window.uaMap3D) {
      window.uaMap3D.selectOblast(ob.id, chosenCity.id, zoomMap);
      if (zoomMap) {
        elBtnUaReset.hidden = false;
        elUaMapTip.textContent = tr('mapTipOblast');
      }
    }
  }

  function renderHubSearch() {
    const q = elHubSearch.value.trim().toLowerCase();
    if (!q) { elHubSearchResults.hidden = true; elHubSearchResults.innerHTML = ''; return; }

    const hits = [];
    UKRAINE_REGISTRY.forEach((ob) => {
      if (ob.name.uk.toLowerCase().includes(q) || ob.name.en.toLowerCase().includes(q)) {
        hits.push({ ob, city: ob.cities[0], label: loc(ob.name), sub: loc(ob.cities[0].name) });
      }
      ob.cities.forEach((c) => {
        if (c.name.uk.toLowerCase().includes(q) || c.name.en.toLowerCase().includes(q)) {
          hits.push({ ob, city: c, label: loc(c.name), sub: loc(ob.name) });
        }
      });
    });

    elHubSearchResults.innerHTML = '';
    if (!hits.length) {
      elHubSearchResults.innerHTML = `<div class="search-res-item"><span class="search-res-sub">${tr('noResults')}</span></div>`;
    } else {
      hits.slice(0, 8).forEach((h) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'search-res-item';
        btn.innerHTML = `<span>${h.city.status === 'ready' ? '★ ' : ''}${h.label}</span><span class="search-res-sub">${h.sub}</span>`;
        btn.addEventListener('click', () => {
          elHubSearch.value = '';
          elHubSearchResults.hidden = true;
          selectLocation(h.ob, h.city, true);
        });
        elHubSearchResults.appendChild(btn);
      });
    }
    elHubSearchResults.hidden = false;
  }

  function applyLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'uk';
    localStorage.setItem('ua_quiz_lang', state.lang);
    document.documentElement.lang = state.lang;

    elLangBtns.forEach((b) => b.classList.toggle('active', b.dataset.lang === state.lang));
    if (elBtnQuizLang) elBtnQuizLang.textContent = state.lang === 'uk' ? 'UA' : 'EN';

    elHubBrandTitle.textContent = tr('brandTitle');
    elHubBrandSub.textContent = tr('brandSub');
    elHubSearch.placeholder = tr('searchPlaceholder');
    elBtnUaReset.textContent = tr('allUkraine');
    elUaMapTip.textContent = !elBtnUaReset.hidden ? tr('mapTipOblast') : tr('mapTipDefault');

    elBtnBackHub.textContent = tr('backToMap');
    const modeMap = { pin: 'modePin', choice: 'modeChoice', learn: 'modeLearn' };
    elModeTabs.forEach((t) => { t.textContent = tr(modeMap[t.dataset.mode]); });
    const listLbl = elBtnList.querySelector('.btn-label');
    if (listLbl) listLbl.textContent = tr('btnList');
    elBtnRestart.textContent = tr('btnRestart');
    elBtnHint.textContent = tr('btnHint');
    elBtnReveal.textContent = tr('btnReveal');
    elBtnZoomAll.textContent = tr('zoomAll');
    elBtnZoomCenter.textContent = tr('zoomCenter');
    elBtnLandmarks.textContent = tr('landmarksBtn');
    elBtnToggleLabels.textContent = tr('labelsBtn');
    const statLabels = document.querySelectorAll('.stat-label');
    if (statLabels[0]) statLabels[0].textContent = tr('statProgress');
    if (statLabels[1]) statLabels[1].textContent = tr('statAccuracy');
    if (statLabels[2]) statLabels[2].textContent = tr('statTime');
    updateBasemapButtonUI();
    update3DButtonUI();

    if (window.uaMap3D && window.uaMap3D.setLang) {
      window.uaMap3D.setLang(state.lang);
    }
    if (state.selectedOblast) {
      selectLocation(state.selectedOblast, state.selectedCity, false);
    }
    if (state.view === 'quiz' && state.selectedCity) {
      elQuizCityTitle.textContent = loc(state.selectedCity.name);
      elQuizCitySub.textContent = loc(state.selectedOblast.name);
      if (state.selectedCity.id === 'lviv') presentCurrentPrompt();
      else {
        elPromptPrefix.textContent = tr('demoPrefix');
        elPromptTarget.textContent = `${loc(state.selectedCity.name)} (${loc(state.selectedOblast.name)})`;
        elPromptHint.textContent = tr('demoHint');
      }
    }
  }

  function openHub() {
    stopTimer();
    clearBeaconAndFlash();
    if (hoverPopup) hoverPopup.remove();
    state.view = 'hub';
    elQuizView.hidden = true;
    elHubView.hidden = false;
    setTimeout(() => {
      if (window.uaMap3D && window.uaMap3D.resize) window.uaMap3D.resize();
      if (window.hub3d && window.hub3d.resize) window.hub3d.resize();
    }, 50);
  }

  function openCityQuiz(oblast, city) {
    state.selectedOblast = oblast;
    state.selectedCity = city;
    state.view = 'quiz';

    elHubView.hidden = true;
    elQuizView.hidden = false;

    const isLviv = city.id === 'lviv';
    elQuizCityEmoji.textContent = isLviv ? '🦁' : '🏙';
    elQuizCityTitle.textContent = loc(city.name);
    elQuizCitySub.textContent = loc(oblast.name);
    elPreset.hidden = !isLviv;
    document.querySelector('.mode-tabs').hidden = !isLviv;
    elBtnList.hidden = !isLviv;
    elBtnRestart.hidden = !isLviv;
    elBtnLandmarks.hidden = !isLviv;
    elBtnZoomCenter.hidden = !isLviv;

    setTimeout(async () => {
      map.resize();
      await applyMapStyle();
      if (isLviv) {
        await startRound(true);
      } else {
        stopTimer();
        clearBeaconAndFlash();
        state.activeItems = [];
        state.itemById.clear();
        state.queue = [];
        state.showLandmarks = false;
        elBtnLandmarks.setAttribute('aria-pressed', 'false');
        refreshMarkerOverlays();
        syncQuizSource();
        elQuizActions.hidden = true;
        elHudStats.hidden = true;
        elHudProgressFill.style.inlineSize = '0%';
        elChoicePanel.hidden = true;
        elLearnCard.hidden = true;
        elLegendPill.hidden = true;
        elBtnToggleLabels.hidden = true;
        elPromptPrefix.textContent = tr('demoPrefix');
        elPromptTarget.textContent = `${loc(city.name)} (${loc(oblast.name)})`;
        elPromptHint.textContent = tr('demoHint');
        elPromptHint.hidden = false;
        map.jumpTo({
          center: toLngLat(city.coords),
          zoom: (city.zoom || 12) + 0.5,
          pitch: state.is3D ? 48 : 0,
          bearing: state.is3D ? -12 : 0,
        });
      }
    }, 60);
  }

  // Hub Listeners
  elBtnHubTheme.addEventListener('click', () => applyTheme(state.theme === 'light' ? 'dark' : 'light'));
  elLangBtns.forEach((btn) => btn.addEventListener('click', () => applyLanguage(btn.dataset.lang)));
  if (elBtnQuizLang) {
    elBtnQuizLang.addEventListener('click', () => applyLanguage(state.lang === 'uk' ? 'en' : 'uk'));
  }
  elHubSearch.addEventListener('input', renderHubSearch);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.hub-search-wrap')) elHubSearchResults.hidden = true;
  });
  elBtnUaReset.addEventListener('click', () => {
    elBtnUaReset.hidden = true;
    elUaMapTip.textContent = tr('mapTipDefault');
    if (window.uaMap3D) window.uaMap3D.resetView();
  });
  elBtnLaunchCity.addEventListener('click', () => {
    if (state.selectedOblast && state.selectedCity) openCityQuiz(state.selectedOblast, state.selectedCity);
  });
  elBtnBackHub.addEventListener('click', openHub);

  // Boot Futuristic 3D Hub
  applySoundUI();
  applyTheme(state.theme);
  if (window.uaMap3D) {
    window.uaMap3D.init({
      lang: state.lang,
      theme: state.theme,
      onSelectOblast: (ob) => selectLocation(ob, null, true),
      onSelectCity: (ob, city) => selectLocation(ob, city, false),
      onLaunchCity: (ob, city) => openCityQuiz(ob, city),
    });
  }
  selectLocation(UKRAINE_REGISTRY[0], UKRAINE_REGISTRY[0].cities[0], false);
  applyLanguage(state.lang);
  openHub();
})();
