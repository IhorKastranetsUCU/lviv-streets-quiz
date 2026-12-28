(() => {
  'use strict';

  const UKRAINE_REGISTRY = window.UKRAINE_REGISTRY || [];
  const UKRAINE_TOP100_CITIES = window.UKRAINE_TOP100_CITIES || [];
  const TOP100_STREETS = window.LVIV_STREETS_DATA || [];
  const DISTRICTS_DATA = window.LVIV_DISTRICTS_DATA || [];
  const MICRODISTRICTS_DATA = window.LVIV_MICRODISTRICTS_DATA || [];
  const LANDMARKS_DATA = window.LVIV_LANDMARKS_DATA || [];

  // Merge all 100 cities by population into UKRAINE_REGISTRY oblasts
  (function mergeTop100Cities() {
    const byId = new Map(UKRAINE_REGISTRY.map((ob) => [ob.id, ob]));
    const fmtUk = (n) => (n >= 1000000 ? `${(n / 1000000).toFixed(2).replace('.', ',')} млн` : `${Math.round(n / 1000)} тис.`);
    const fmtEn = (n) => (n >= 1000000 ? `${(n / 1000000).toFixed(2)}M` : `${Math.round(n / 1000)}k`);

    UKRAINE_TOP100_CITIES.forEach((tc) => {
      const ob = byId.get(tc.oblastId);
      if (!ob) return;
      const existing = ob.cities.find(
        (c) =>
          c.name.uk.toLowerCase() === tc.nameUk.toLowerCase() ||
          c.name.en.toLowerCase() === tc.nameEn.toLowerCase()
      );
      if (existing) {
        existing.rank = tc.rank;
        existing.pop2022 = tc.pop2022;
        if (!existing.stats) existing.stats = {};
        if (!existing.stats.population) {
          existing.stats.population = { uk: fmtUk(tc.pop2022), en: fmtEn(tc.pop2022) };
        }
      } else {
        const slug = tc.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        ob.cities.push({
          id: `top100-${tc.rank}-${slug}`,
          name: { uk: tc.nameUk, en: tc.nameEn },
          isCenter: false,
          status: 'soon',
          coords: tc.coords,
          zoom: 13,
          rank: tc.rank,
          pop2022: tc.pop2022,
          wikiPage: tc.nameUk.replace(/ /g, '_'),
          stats: {
            founded: '—',
            population: { uk: fmtUk(tc.pop2022), en: fmtEn(tc.pop2022) },
            waterway: ob.stats && ob.stats.waterway,
            areaKm2: null,
            elevationM: null,
          },
          funFact: {
            uk: `Місто #${tc.rank} в Україні за чисельністю населення (${tc.pop2022.toLocaleString('uk-UA')} жителів, 2022).`,
            en: `Ranked #${tc.rank} in Ukraine by population (${tc.pop2022.toLocaleString('en-US')} residents, 2022).`,
          },
        });
      }
    });

    UKRAINE_REGISTRY.forEach((ob) => {
      ob.cities.sort((a, b) => (a.isCenter ? -1 : b.isCenter ? 1 : (a.rank || 999) - (b.rank || 999)));
    });
  })();

  const LVIV_CENTER = [49.84192, 24.03152]; // Rynok Square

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
      statusSoon: '3D-огляд міста',
      startQuiz: 'Почати гру →',
      previewCity: 'Відкрити 3D-огляд →',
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
      promptPin: 'Ціль:',
      promptChoice: 'Вгадайте:',
      promptLearn: 'Режим вивчення:',
      previewPrefix: '3D-огляд:',
      zoomAll: '🗺 Все місто',
      zoomCenter: '🏛 Центр',
      landmarksBtn: '📍 Орієнтири',
      labelsBtn: '🏷 Підписи',
      satBtn: '🛰 Супутник',
      mapBtn: '🗺 Схема',
      btn3d: '🧊 3D',
      btn2d: '⬜ 2D',
      orbitBtn: '🔄 Орбіта',
      noResults: 'Нічого не знайдено',
      wrongPrefix: 'Це',
      choiceDistrict: 'Який район підсвічений на карті?',
      choiceLandmark: 'Яке визначне місце підсвічене?',
      choiceMicro: 'Який мікрорайон підсвічений?',
      choiceStreet: 'Яка вулиця підсвічена на карті?',
      nounDistrict: 'районів',
      nounLandmark: 'місць',
      nounMicro: 'мікрорайонів',
      nounStreet: 'вулиць',
      onMap: 'на карті',
      lblFounded: 'Засновано',
      lblPop: 'Населення',
      lblWater: 'Водойма',
      lblGeo: 'Площа / Висота',
      lblFromCenter: 'Від центру',
      lblLength: 'Довжина',
      lblAxis: 'Вісь вулиці',
      lblNearMicro: 'Мікрорайон',
      lblNearLand: 'Поруч орієнтир',
      lblCityCenter: 'Центр міста',
      missionKicker: 'Місія',
      missionTitle: 'Оберіть режим дослідження',
      diffEasy: 'Легко',
      diffMed: 'Середній',
      diffHard: 'Експерт',
      diffAll: 'Усі дані',
      bestLabel: 'Рекорд:',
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
      statusSoon: '3D City Preview',
      startQuiz: 'Start Quiz →',
      previewCity: 'Launch 3D Preview →',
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
      promptPin: 'Target:',
      promptChoice: 'Identify:',
      promptLearn: 'Explore mode:',
      previewPrefix: '3D Preview:',
      zoomAll: '🗺 Full City',
      zoomCenter: '🏛 Center',
      landmarksBtn: '📍 Landmarks',
      labelsBtn: '🏷 Labels',
      satBtn: '🛰 Satellite',
      mapBtn: '🗺 Map',
      btn3d: '🧊 3D',
      btn2d: '⬜ 2D',
      orbitBtn: '🔄 Orbit',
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
      lblFounded: 'Founded',
      lblPop: 'Population',
      lblWater: 'Waterway',
      lblGeo: 'Area / Elev.',
      lblFromCenter: 'From center',
      lblLength: 'Length',
      lblAxis: 'Orientation',
      lblNearMicro: 'Neighborhood',
      lblNearLand: 'Nearest icon',
      lblCityCenter: 'City Center',
      missionKicker: 'Mission',
      missionTitle: 'Select Exploration Mission',
      diffEasy: 'Easy',
      diffMed: 'Medium',
      diffHard: 'Expert',
      diffAll: 'Full Set',
      bestLabel: 'Best:',
    },
  };

  const MISSION_DECK = [
    { id: 'top25', icon: '⚡', uk: 'Топ-25 головних', en: 'Top 25 Main Streets', count: 25, diff: 'diffEasy' },
    { id: 'center', icon: '🏛', uk: 'Історичний центр', en: 'Historic Center', count: 29, diff: 'diffEasy' },
    { id: 'top100', icon: '🛣', uk: 'Топ-100 вулиць', en: 'Top 100 Streets', count: 100, diff: 'diffMed' },
    { id: 'districts', icon: '🧊', uk: '6 районів (3D)', en: '6 Districts (3D)', count: 6, diff: 'diffEasy' },
    { id: 'microdistricts', icon: '📍', uk: '40 мікрорайонів', en: '40 Microdistricts', count: 40, diff: 'diffMed' },
    { id: 'landmarks', icon: '⭐', uk: '36 визначних місць', en: '36 Landmarks', count: 36, diff: 'diffEasy' },
    { id: 'streets_all', icon: '🌐', uk: 'Усі вулиці Львова', en: 'All Lviv Streets', count: 1291, diff: 'diffAll' },
    { id: 'dist_streets:Галицький', icon: '🦁', uk: 'Галицький район', en: 'Halytskyi Streets', count: 237, diff: 'diffHard' },
    { id: 'dist_streets:Франківський', icon: '🎓', uk: 'Франківський район', en: 'Frankivskyi Streets', count: 160, diff: 'diffHard' },
    { id: 'dist_streets:Личаківський', icon: '🌳', uk: 'Личаківський район', en: 'Lychakivskyi Streets', count: 281, diff: 'diffHard' },
    { id: 'dist_streets:Шевченківський', icon: '🧭', uk: 'Шевченківський район', en: 'Shevchenkivskyi Streets', count: 328, diff: 'diffHard' },
    { id: 'dist_streets:Залізничний', icon: '🚆', uk: 'Залізничний район', en: 'Zaliznychnyi Streets', count: 222, diff: 'diffHard' },
    { id: 'dist_streets:Сихівський', icon: '🏙', uk: 'Сихівський район', en: 'Sykhivskyi Streets', count: 112, diff: 'diffMed' },
  ];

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

  // Coordinate helpers
  const toLngLat = (pt) => [pt[1], pt[0]];
  const pathToLngLat = (pts) => pts.map(toLngLat);
  const closeRingLngLat = (ring) => {
    const r = ring.map(toLngLat);
    if (r.length && (r[0][0] !== r[r.length - 1][0] || r[0][1] !== r[r.length - 1][1])) r.push([...r[0]]);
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

  // Spatial Intelligence Math
  function haversineM(p1, p2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(p2[0] - p1[0]);
    const dLon = toRad(p2[1] - p1[1]);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(p1[0])) * Math.cos(toRad(p2[0])) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function bearingDeg(p1, p2) {
    const toRad = (d) => (d * Math.PI) / 180;
    const dLon = toRad(p2[1] - p1[1]);
    const lat1 = toRad(p1[0]);
    const lat2 = toRad(p2[0]);
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  }

  function compassDir(deg) {
    const dirs = state.lang === 'en'
      ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
      : ['Пн', 'Пн-Сх', 'Сх', 'Пд-Сх', 'Пд', 'Пд-Зх', 'Зх', 'Пн-Зх'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function formatDist(m) {
    if (m >= 1000) return `${(m / 1000).toFixed(1).replace('.', state.lang === 'uk' ? ',' : '.')} ${state.lang === 'uk' ? 'км' : 'km'}`;
    return `${Math.round(m / 10) * 10} ${state.lang === 'uk' ? 'м' : 'm'}`;
  }

  function streetAxisLabel(item) {
    if (!item.segments || !item.segments.length) return null;
    const longest = item.segments.reduce((best, s) => (s.length > best.length ? s : best), item.segments[0]);
    if (!longest || longest.length < 2) return null;
    const deg = bearingDeg(longest[0], longest[longest.length - 1]) % 180;
    const isEn = state.lang === 'en';
    if (deg < 22.5 || deg >= 157.5) return isEn ? 'N ↔ S' : 'Пн ↔ Пд';
    if (deg < 67.5) return isEn ? 'SW ↔ NE' : 'Пд-Зх ↔ Пн-Сх';
    if (deg < 112.5) return isEn ? 'W ↔ E' : 'Зх ↔ Сх';
    return isEn ? 'NW ↔ SE' : 'Пн-Зх ↔ Пд-Сх';
  }

  function computeSpatialIntel(item) {
    if (!item || !item.center) return null;
    const refCenter = (state.selectedCity && state.selectedCity.id !== 'lviv')
      ? state.selectedCity.coords
      : LVIV_CENTER;

    const dCenter = haversineM(refCenter, item.center);
    const fromCenter = dCenter < 160
      ? tr('lblCityCenter')
      : `${formatDist(dCenter)} ${compassDir(bearingDeg(refCenter, item.center))}`;

    let nearestMicro = null;
    let nearestLandmark = null;

    if (state.selectedCity && state.selectedCity.id === 'lviv') {
      let bestM = Infinity;
      for (const m of MICRODISTRICTS_DATA) {
        if (m.id === item.id) continue;
        const d = haversineM(item.center, m.center);
        if (d < bestM) { bestM = d; nearestMicro = { name: m.name, dist: d }; }
      }
      let bestL = Infinity;
      for (const l of LANDMARKS_DATA) {
        if (l.id === item.id) continue;
        const d = haversineM(item.center, l.center);
        if (d < bestL) { bestL = d; nearestLandmark = { name: l.name, emoji: l.emoji, dist: d }; }
      }
    }

    return {
      fromCenter,
      axis: streetAxisLabel(item),
      nearestMicro,
      nearestLandmark,
    };
  }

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
  const elHeroVibeTags = document.getElementById('hero-vibe-tags');
  const elStatFounded = document.getElementById('stat-founded');
  const elStatPop = document.getElementById('stat-pop');
  const elStatWater = document.getElementById('stat-water');
  const elStatGeo = document.getElementById('stat-geo');
  const elLblFounded = document.getElementById('lbl-founded');
  const elLblPop = document.getElementById('lbl-pop');
  const elLblWater = document.getElementById('lbl-water');
  const elLblGeo = document.getElementById('lbl-geo');
  const elHeroBgA = document.getElementById('hero-bg-a');
  const elHeroBgB = document.getElementById('hero-bg-b');
  const elHeroLandmarks = document.getElementById('hero-landmarks');
  const elHeroStreetsStrip = document.getElementById('hero-streets-strip');
  const elHeroFunFact = document.getElementById('hero-fun-fact');
  const elHeroStatusPill = document.getElementById('hero-status-pill');
  const elModelBadge = document.getElementById('model-badge');
  const elCityPillsLabel = document.getElementById('city-pills-label');
  const elCityPills = document.getElementById('city-pills');
  const elBtnLaunchCity = document.getElementById('btn-launch-city');
  const elBtnBackHub = document.getElementById('btn-back-hub');
  const elQuizCityTitle = document.getElementById('quiz-city-title');
  const elQuizCitySub = document.getElementById('quiz-city-sub');

  const elPreset = document.getElementById('preset-select');
  const elBtnMissionDeck = document.getElementById('btn-mission-deck');
  const elMissionDeckIcon = document.getElementById('mission-deck-icon');
  const elMissionDeckLabel = document.getElementById('mission-deck-label');
  const elMissionKicker = document.getElementById('mission-kicker');
  const elMissionDialog = document.getElementById('mission-dialog');
  const elMissionDialogKicker = document.getElementById('mission-dialog-kicker');
  const elMissionDialogTitle = document.getElementById('mission-dialog-title');
  const elMissionGrid = document.getElementById('mission-grid');

  const elModeTabs = document.querySelectorAll('.mode-tab');
  const elPromptPrefix = document.getElementById('prompt-prefix');
  const elPromptTarget = document.getElementById('prompt-target');
  const elPromptHint = document.getElementById('prompt-hint-badge');
  const elQuizActions = document.getElementById('hud-quiz-actions');
  const elHudStats = document.getElementById('hud-stats');
  const elHudProgressFill = document.getElementById('hud-progress-fill');
  const elGaugeProgress = document.getElementById('gauge-progress-circle');
  const elGaugeAccuracy = document.getElementById('gauge-accuracy-circle');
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
  const elBtnOrbit = document.getElementById('btn-orbit');
  const elBtnBasemap = document.getElementById('btn-basemap');
  const elBtnZoomAll = document.getElementById('btn-zoom-all');
  const elBtnZoomCenter = document.getElementById('btn-zoom-center');
  const elBtnLandmarks = document.getElementById('btn-landmarks');
  const elBtnToggleLabels = document.getElementById('btn-toggle-labels');
  const elLegendPill = document.getElementById('legend-pill');
  const elCameraTelemetry = document.getElementById('camera-telemetry');
  const elFeedbackToast = document.getElementById('feedback-toast');
  const elChoicePanel = document.getElementById('choice-panel');
  const elChoiceGrid = document.getElementById('choice-grid');
  const elChoiceHeader = document.querySelector('.choice-header');

  const elLearnCard = document.getElementById('learn-card');
  const elLearnPhotoWrap = document.getElementById('learn-photo-wrap');
  const elLearnPhoto = document.getElementById('learn-photo');
  const elLearnDistrict = document.getElementById('learn-district');
  const elLearnTitle = document.getElementById('learn-title');
  const elLearnHint = document.getElementById('learn-hint');
  const elLearnTelemetry = document.getElementById('learn-telemetry-grid');
  const elLearnMeta = document.getElementById('learn-meta');
  const elLearnExtraFact = document.getElementById('learn-extra-fact');
  const elBtnLearnClose = document.getElementById('btn-learn-close');

  const elSolvedIntelCard = document.getElementById('solved-intel-card');
  const elSolvedIntelTitle = document.getElementById('solved-intel-title');
  const elSolvedIntelRow = document.getElementById('solved-intel-row');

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
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e, dialog); });
      dialog.addEventListener('pointerup', (e) => { if (pressedOutside && isOutside(e, dialog)) dialog.close(); });
    }
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cyber-Decode Text Animation
  let scrambleHandle = null;
  function animateCyberText(el, finalStr) {
    clearInterval(scrambleHandle);
    if (prefersReducedMotion || !finalStr || finalStr.length > 42) {
      el.textContent = finalStr;
      return;
    }
    const glyphs = state.lang === 'en' ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789∆◊◈' : 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩ0123456789∆◊';
    let step = 0;
    const totalSteps = 7;
    scrambleHandle = setInterval(() => {
      step += 1;
      const locked = Math.floor((step / totalSteps) * finalStr.length);
      let out = '';
      for (let i = 0; i < finalStr.length; i++) {
        const ch = finalStr[i];
        if (i < locked || ch === ' ' || ch === '.' || ch === '-') out += ch;
        else out += glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
      if (step >= totalSteps) {
        clearInterval(scrambleHandle);
        el.textContent = finalStr;
      }
    }, 28);
  }

  // Lazy Script Loader
  const loadedScripts = new Set();
  function loadScript(src) {
    if (loadedScripts.has(src)) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => { loadedScripts.add(src); resolve(); };
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
  }

  // App State
  const state = {
    view: 'hub',
    lang: localStorage.getItem('ua_quiz_lang') || 'uk',
    selectedOblast: null,
    selectedCity: null,
    mode: 'pin',
    preset: 'top100',
    entityKind: 'street',
    theme: localStorage.getItem('lviv_quiz_theme') || 'dark',
    basemap: localStorage.getItem('lviv_quiz_basemap') || 'map',
    is3D: localStorage.getItem('ua_quiz_3d') !== 'false',
    isOrbiting: false,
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
    flashMap: new Map(),
    hoveredItemId: null,
    lastMistakeItems: [],
    lastMistakeKind: 'street',

    startTimeMs: null,
    elapsedSeconds: 0,
    timerHandle: null,
    flashHandle: null,
    toastHandle: null,
    solvedIntelHandle: null,
    orbitRaf: null,
    orbitLastTs: 0,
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
        const pitchBoost = Math.min(state.streak, 8) * 20;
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
    } catch { /* ignore */ }
  }

  // =========================================================
  // MapLibre GL 3D Futuristic City Engine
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
    pitch: state.is3D ? 56 : 0,
    bearing: state.is3D ? -14 : 0,
    maxPitch: 72,
    antialias: true,
    attributionControl: true,
  });

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-left');

  // Live 3D Camera Telemetry HUD
  function updateCameraTelemetry() {
    if (!elCameraTelemetry) return;
    const p = Math.round(map.getPitch());
    const h = ((Math.round(map.getBearing()) % 360) + 360) % 360;
    const z = map.getZoom().toFixed(1);
    elCameraTelemetry.textContent = `PITCH ${p}° • HDG ${String(h).padStart(3, '0')}° • Z ${z}`;
  }
  map.on('move', updateCameraTelemetry);

  // Smooth 360° Auto-Orbit
  function stopOrbit() {
    state.isOrbiting = false;
    if (state.orbitRaf) {
      cancelAnimationFrame(state.orbitRaf);
      state.orbitRaf = null;
    }
    if (elBtnOrbit) elBtnOrbit.setAttribute('aria-pressed', 'false');
  }

  function startOrbit() {
    if (prefersReducedMotion || state.isOrbiting) return;
    state.isOrbiting = true;
    state.orbitLastTs = performance.now();
    if (elBtnOrbit) elBtnOrbit.setAttribute('aria-pressed', 'true');
    const step = (ts) => {
      if (!state.isOrbiting || state.view !== 'quiz') { stopOrbit(); return; }
      const dt = Math.min((ts - state.orbitLastTs) / 1000, 0.08);
      state.orbitLastTs = ts;
      map.setBearing((map.getBearing() + dt * 5.8) % 360);
      state.orbitRaf = requestAnimationFrame(step);
    };
    state.orbitRaf = requestAnimationFrame(step);
  }

  map.on('mousedown', stopOrbit);
  map.on('touchstart', stopOrbit);
  map.on('wheel', stopOrbit);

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
        const coords = item.segments.filter((seg) => seg && seg.length >= 2).map(pathToLngLat);
        if (coords.length) {
          features.push({
            type: 'Feature',
            properties: props,
            geometry: { type: 'MultiLineString', coordinates: coords },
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
            state.is3D ? 280 : 12,
            ['in', ['get', 'status'], ['literal', ['try1', 'try2', 'try3', 'try4']]],
            state.is3D ? 185 : 8,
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
          'line-width': ['case', ['==', ['get', 'hovered'], 1], 4, 2.5],
          'line-opacity': 0.94,
        },
      },
      // 3-layer laser-conduit streets: bloom + neon core + bright inner filament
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
            11, ['case', ['==', ['get', 'hovered'], 1], 16, 10],
            14, ['case', ['==', ['get', 'hovered'], 1], 21, 14],
            17, ['case', ['==', ['get', 'hovered'], 1], 28, 19],
          ],
          'line-blur': 7,
          'line-opacity': ['match', ['get', 'status'], 'dimmed', 0.08, 'flashWhite', 0.92, isDark ? 0.56 : 0.36],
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
            11, ['case', ['==', ['get', 'hovered'], 1], 5.2, 3.2],
            13, ['case', ['==', ['get', 'hovered'], 1], 6.8, 4.4],
            15, ['case', ['==', ['get', 'hovered'], 1], 8.8, 6.0],
            17, ['case', ['==', ['get', 'hovered'], 1], 11.5, 7.8],
          ],
          'line-opacity': ['match', ['get', 'status'], 'dimmed', 0.24, 0.96],
        },
      },
      {
        id: 'streets-centerline',
        type: 'line',
        source: 'quiz-items',
        filter: ['==', ['geometry-type'], 'LineString'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#e0f2fe',
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.0, 16, 2.1],
          'line-opacity': [
            'case',
            ['any', ['==', ['get', 'hovered'], 1], ['==', ['get', 'status'], 'choice'], ['==', ['get', 'status'], 'learn'], ['in', ['get', 'status'], ['literal', ['try1', 'try2', 'try3', 'try4']]]],
            0.88,
            isDark ? 0.38 : 0.15,
          ],
        },
      },
      {
        id: 'streets-hit',
        type: 'line',
        source: 'quiz-items',
        filter: ['==', ['geometry-type'], 'LineString'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#000000', 'line-width': 22, 'line-opacity': 0.001 },
      },
      {
        id: 'points-glow',
        type: 'circle',
        source: 'quiz-items',
        filter: ['==', ['geometry-type'], 'Point'],
        paint: {
          'circle-color': statusColorExpr,
          'circle-radius': ['case', ['==', ['get', 'hovered'], 1], 26, 19],
          'circle-blur': 0.65,
          'circle-opacity': ['match', ['get', 'status'], 'dimmed', 0.14, 0.56],
        },
      },
      {
        id: 'points-core',
        type: 'circle',
        source: 'quiz-items',
        filter: ['==', ['geometry-type'], 'Point'],
        paint: {
          'circle-color': statusColorExpr,
          'circle-radius': ['case', ['==', ['get', 'hovered'], 1], 11.5, 8.6],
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
        basemap: { type: 'raster', tiles: [url], tileSize: 256, maxzoom: isSatellite ? 18 : 16, attribution: 'Tiles &copy; Esri' },
        'quiz-items': { type: 'geojson', data: buildQuizFeatureCollection() },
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

  function applySkyAtmosphere(isDark) {
    try {
      if (typeof map.setSky === 'function') {
        map.setSky({
          'sky-color': isDark ? '#030816' : '#cfe2ff',
          'horizon-color': isDark ? '#0f2b57' : '#eaf2ff',
          'fog-color': isDark ? '#061024' : '#e2ecfa',
          'sky-horizon-blend': 0.5,
          'horizon-fog-blend': 0.65,
          'fog-ground-blend': 0.45,
        });
      }
    } catch { /* ignore if unavailable */ }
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
        style.layers = style.layers.filter((l) => l.type !== 'symbol');
        style.layers.forEach((l) => {
          if (l.id === 'background' && l.paint) l.paint['background-color'] = isDark ? '#050b18' : '#e8eef7';
          else if (l.id === 'water' && l.paint) l.paint['fill-color'] = isDark ? '#092246' : '#b7d5f6';
          else if (l.id.includes('park') && l.paint && l.paint['fill-color']) l.paint['fill-color'] = isDark ? '#072227' : '#cfead9';
        });

        // Height-graded neon cyber 3D buildings starting at zoom 12!
        style.layers.push({
          id: '3d-buildings',
          type: 'fill-extrusion',
          source: 'openmaptiles',
          'source-layer': 'building',
          minzoom: 12.0,
          paint: {
            'fill-extrusion-color': isDark
              ? ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 10], 0, '#0f1e3a', 14, '#1b3564', 28, '#1d4ed8', 60, '#38bdf8']
              : ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 10], 0, '#cbd5e1', 25, '#94a3b8', 60, '#60a5fa'],
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], ['get', 'height'], 12],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
            'fill-extrusion-opacity': state.is3D ? (isDark ? 0.68 : 0.56) : 0,
          },
        });

        style.sources['quiz-items'] = { type: 'geojson', data: buildQuizFeatureCollection() };
        style.layers.push(...buildQuizLayers(isDark));
      } catch {
        style = buildRasterFallbackStyle(false, isDark);
      }
    }

    if (token !== state.styleToken) return;
    map.setStyle(style);
    map.once('style.load', () => applySkyAtmosphere(isDark));
    setTimeout(() => applySkyAtmosphere(isDark), 250);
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
    const showDemoLandLabels = state.selectedCity && state.selectedCity.id !== 'lviv';
    if ((state.mode === 'learn' && state.showLearnLabels && state.activeItems.length <= 250) || showDemoLandLabels) {
      state.activeItems.forEach((it) => {
        if (!it.center) return;
        const el = document.createElement('div');
        el.className = 'street-static-label';
        const shortName = it.shortName || (it.emoji ? `${it.emoji} ${it.name}` : it.name.replace(/^(вул\.|вулиця)\s*/i, ''));
        el.textContent = shortName;
        learnLabelMarkers.push(new maplibregl.Marker({ element: el, offset: [0, -18] }).setLngLat(toLngLat(it.center)).addTo(map));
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
    if (meters >= 1000) return `${(meters / 1000).toFixed(2).replace('.', ',')} ${state.lang === 'uk' ? 'км' : 'km'}`;
    return `${meters} ${state.lang === 'uk' ? 'м' : 'm'}`;
  }

  function getPresetLabel(preset) {
    const m = MISSION_DECK.find((x) => x.id === preset);
    if (m) return loc(m);
    const opt = elPreset.querySelector(`option[value="${preset}"]`);
    return opt ? opt.textContent : preset;
  }

  function syncMissionTriggerUI() {
    const m = MISSION_DECK.find((x) => x.id === state.preset);
    if (elMissionDeckIcon) elMissionDeckIcon.textContent = m ? m.icon : '🎯';
    if (elMissionDeckLabel) elMissionDeckLabel.textContent = getPresetLabel(state.preset);
    elPreset.value = state.preset;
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
    const intel = computeSpatialIntel(item);
    const extra = intel ? ` • ${intel.fromCenter}` : '';
    return `${item.district ? `${item.district} р-н` : ''}${extra}${item.hint ? ` • ${item.hint}` : ''}`;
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
    state.toastHandle = setTimeout(() => { elFeedbackToast.hidden = true; }, duration);
  }

  function showTransientPopup(lngLat, text, className = '', duration = 1300) {
    const p = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className, offset: 10 })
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

  function showSolvedIntel(item) {
    if (!elSolvedIntelCard || !item) return;
    clearTimeout(state.solvedIntelHandle);
    const intel = computeSpatialIntel(item);
    elSolvedIntelTitle.textContent = `✓ ${item.name}`;
    const parts = [];
    if (intel && intel.fromCenter) parts.push(`🧭 ${intel.fromCenter}`);
    if (item.lengthM) parts.push(`📏 ${formatLength(item.lengthM)}`);
    if (intel && intel.nearestLandmark) parts.push(`${intel.nearestLandmark.emoji || '📍'} ${intel.nearestLandmark.name} (${formatDist(intel.nearestLandmark.dist)})`);
    elSolvedIntelRow.textContent = parts.join(' • ');
    elSolvedIntelCard.hidden = false;
    state.solvedIntelHandle = setTimeout(() => { elSolvedIntelCard.hidden = true; }, 4200);
  }

  function clearBeaconAndFlash() {
    if (state.flashHandle) { clearInterval(state.flashHandle); state.flashHandle = null; }
    if (state.beaconMarker) { state.beaconMarker.remove(); state.beaconMarker = null; }
    state.flashMap.clear();
  }

  function startFlashingTarget(item) {
    clearBeaconAndFlash();
    const el = document.createElement('div');
    el.className = 'laser-beacon';
    el.innerHTML = '<div class="laser-beacon-pillar"></div><div class="laser-beacon-ring"></div>';
    state.beaconMarker = new maplibregl.Marker({ element: el }).setLngLat(toLngLat(item.center)).addTo(map);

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
      padding: { top: 158, bottom: 58, left: 55, right: 120 },
      maxZoom: 15.5,
      pitch: state.is3D ? 56 : 0,
      bearing: state.is3D ? -14 : 0,
      duration: animate ? 650 : 0,
    });
  }

  // Timer
  function startTimerIfNeeded() {
    if (state.timerHandle) return;
    state.startTimeMs = Date.now() - state.elapsedSeconds * 1000;
    state.timerHandle = setInterval(() => {
      state.elapsedSeconds = Math.floor((Date.now() - state.startTimeMs) / 1000);
      elStatTimer.textContent = formatTime(state.elapsedSeconds);
    }, 250);
  }

  function stopTimer() {
    if (state.timerHandle) { clearInterval(state.timerHandle); state.timerHandle = null; }
  }

  function updateStatsUI() {
    const total = state.queue.length;
    const solved = state.solvedMap.size;
    elStatProgress.textContent = `${solved} / ${total}`;
    const pct = total === 0 ? 0 : (solved / total) * 100;
    elHudProgressFill.style.inlineSize = `${pct}%`;
    if (elGaugeProgress) elGaugeProgress.setAttribute('stroke-dashoffset', String(100 - pct));

    const acc = state.totalClicks === 0 ? 100 : Math.round((solved / state.totalClicks) * 100);
    elStatAccuracy.textContent = `${acc}%`;
    if (elGaugeAccuracy) {
      elGaugeAccuracy.setAttribute('stroke-dashoffset', String(100 - acc));
      elGaugeAccuracy.style.stroke = acc >= 80 ? '#10b981' : acc >= 55 ? '#facc15' : '#ef4444';
    }
    elStatTimer.textContent = formatTime(state.elapsedSeconds);

    if (state.streak >= 2) {
      elStreakPill.textContent = `🔥 x${state.streak}`;
      elStreakPill.hidden = false;
    } else {
      elStreakPill.hidden = true;
    }
  }

  function handleItemClick(clicked, lngLat) {
    if (state.selectedCity && state.selectedCity.id !== 'lviv') {
      // Demo city landmark beacon click: fly in close to 3D buildings!
      map.flyTo({ center: toLngLat(clicked.center), zoom: 16.0, pitch: 60, bearing: map.getBearing() + 25, duration: 900 });
      showTransientPopup(toLngLat(clicked.center), `${clicked.emoji || '📍'} ${clicked.name}`, '', 2200);
      return;
    }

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
      if (state.attemptsOnCurrent === 0 && !state.revealedCurrent) state.streak += 1;
      else state.streak = 0;

      const attemptBucket = state.revealedCurrent ? 4 : Math.min(4, state.attemptsOnCurrent + 1);
      state.solvedMap.set(target.id, attemptBucket);
      playTone('correct');
      spawnShockwave(lngLat);
      showTransientPopup(lngLat, `✓ ${target.name}`, 'cyber-popup-correct', 1100);
      showSolvedIntel(target);

      state.currentIndex += 1;
      state.attemptsOnCurrent = 0;
      state.revealedCurrent = false;
      syncQuizSource();
      updateStatsUI();

      if (state.currentIndex >= state.queue.length) finishRound();
      else presentCurrentPrompt();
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
      animateCyberText(elPromptTarget, target.name);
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

    map.fitBounds(itemToBoundsLngLat(target), {
      padding: { top: 165, bottom: 205, left: 60, right: 120 },
      maxZoom: state.entityKind === 'district' ? 13 : 16,
      pitch: state.is3D ? 56 : 0,
      duration: 500,
    });

    const pool = state.activeItems.length >= 4 ? state.activeItems : TOP100_STREETS;
    const sameGroup = pool.filter((s) => s.id !== target.id && (s.district || s.category) === (target.district || target.category));
    const others = pool.filter((s) => s.id !== target.id && (s.district || s.category) !== (target.district || target.category));
    const options = shuffle([target, ...[...shuffle(sameGroup), ...shuffle(others)].slice(0, 3)]);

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

      state.solvedMap.set(target.id, Math.min(4, state.attemptsOnCurrent + 1));
      playTone('correct');
      spawnShockwave(toLngLat(target.center));
      showSolvedIntel(target);
      updateStatsUI();

      setTimeout(() => {
        state.currentIndex += 1;
        state.attemptsOnCurrent = 0;
        syncQuizSource();
        if (state.currentIndex >= state.queue.length) finishRound();
        else presentCurrentPrompt();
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

  function renderLearnTelemetry(cells) {
    if (!cells || !cells.length) {
      elLearnTelemetry.hidden = true;
      return;
    }
    elLearnTelemetry.innerHTML = cells
      .map((c) => `<div class="tel-cell"><span class="tel-label">${c.label}</span><strong class="tel-value">${c.value}</strong></div>`)
      .join('');
    elLearnTelemetry.hidden = false;
  }

  function selectLearnItem(item, zoomTo = true) {
    state.selectedLearnId = item.id;
    syncQuizSource();

    const intel = computeSpatialIntel(item);
    const kicker =
      state.entityKind === 'district' ? (state.lang === 'en' ? 'Administrative District' : 'Адміністративний район') :
        state.entityKind === 'point' ? (item.district ? `${item.district} • ${state.lang === 'en' ? 'Microdistrict' : 'Мікрорайон'}` : (item.category || '')) :
          `${item.district || ''}${item.isCenter ? (state.lang === 'en' ? ' • Historic Core' : ' • Історичний центр') : ''}`;

    elLearnPhotoWrap.hidden = true;
    elLearnDistrict.textContent = kicker;
    elLearnTitle.textContent = item.emoji ? `${item.emoji} ${item.name}` : item.name;
    elLearnHint.textContent = item.hint || '';

    const cells = [];
    if (intel && intel.fromCenter) cells.push({ label: tr('lblFromCenter'), value: intel.fromCenter });
    if (item.lengthM) cells.push({ label: tr('lblLength'), value: formatLength(item.lengthM) });
    else if (intel && intel.nearestMicro) cells.push({ label: tr('lblNearMicro'), value: intel.nearestMicro.name });
    if (intel && intel.axis) cells.push({ label: tr('lblAxis'), value: intel.axis });
    if (intel && intel.nearestLandmark) {
      cells.push({ label: tr('lblNearLand'), value: `${intel.nearestLandmark.name} (${formatDist(intel.nearestLandmark.dist)})` });
    }
    renderLearnTelemetry(cells.slice(0, 4));

    const tags = [];
    if (item.isTop25) tags.push(`<span class="meta-tag">⭐ ${state.lang === 'en' ? 'Top 25 Icon' : 'Топ-25 головних'}</span>`);
    if (item.category) tags.push(`<span class="meta-tag">${item.category}</span>`);
    if (item.center) tags.push(`<span class="meta-tag">📍 ${item.center[0].toFixed(4)}° N, ${item.center[1].toFixed(4)}° E</span>`);
    elLearnMeta.innerHTML = tags.join('');
    elLearnExtraFact.hidden = true;
    elLearnCard.hidden = false;

    if (zoomTo) {
      map.fitBounds(itemToBoundsLngLat(item), {
        padding: { top: 165, bottom: 130, left: 60, right: 120 },
        maxZoom: state.entityKind === 'district' ? 13 : 16,
        pitch: state.is3D ? 56 : 0,
        duration: 500,
      });
    }
  }

  function showCityDossierInLearnCard(ob, city) {
    const stats = city.stats || ob.stats || {};
    const fact = loc(city.funFact || ob.funFact);
    const streets = ob.famousStreets || [];

    elLearnDistrict.textContent = `${loc(ob.name)} • ${tr('statusSoon')}`;
    elLearnTitle.textContent = loc(city.name);
    elLearnHint.textContent = loc(ob.tagline);

    const cells = [
      { label: tr('lblFounded'), value: stats.founded || '—' },
      { label: tr('lblPop'), value: loc(stats.population) || '—' },
      { label: tr('lblWater'), value: loc(stats.waterway) || '—' },
      { label: tr('lblGeo'), value: stats.areaKm2 ? `${stats.areaKm2} ${state.lang === 'uk' ? 'км²' : 'km²'} • ${stats.elevationM || 0}${state.lang === 'uk' ? 'м' : 'm'}` : '—' },
    ];
    renderLearnTelemetry(cells);

    elLearnMeta.innerHTML = streets.map((s) => `<span class="street-chip">${loc(s)}</span>`).join('');
    if (fact) {
      elLearnExtraFact.textContent = `✦ ${fact}`;
      elLearnExtraFact.hidden = false;
    } else {
      elLearnExtraFact.hidden = true;
    }

    elLearnPhotoWrap.hidden = true;
    const wikiKey = city.wikiPage || ob.wikiPage;
    if (wikiKey) {
      fetchWikiLandmarkPhoto(wikiKey).then((photoUrl) => {
        if (!photoUrl || !state.selectedCity || state.selectedCity.id !== city.id) return;
        elLearnPhoto.src = photoUrl;
        elLearnPhoto.alt = loc(city.name);
        elLearnPhotoWrap.hidden = false;
      });
    }
    elLearnCard.hidden = false;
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
    if (elSolvedIntelCard) elSolvedIntelCard.hidden = true;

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

    syncMissionTriggerUI();
    syncQuizSource();
    refreshMarkerOverlays();
    updateStatsUI();
    presentCurrentPrompt();

    if (fitCamera && state.mode !== 'choice') {
      fitToItems(state.activeItems, false);
    }
  }

  // Mission Deck Modal Builder
  function renderMissionDeck() {
    elMissionDialogKicker.textContent = tr('missionKicker');
    elMissionDialogTitle.textContent = tr('missionTitle');
    elMissionGrid.innerHTML = '';

    MISSION_DECK.forEach((m) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mission-card${state.preset === m.id ? ' is-active' : ''}`;
      let best = null;
      try { best = JSON.parse(localStorage.getItem(`lviv_best_${state.mode === 'learn' ? 'pin' : state.mode}_${m.id}`)); } catch { best = null; }
      btn.innerHTML = `
        <div class="mission-card-top">
          <span class="mission-card-icon">${m.icon}</span>
          <span class="mission-diff">${tr(m.diff)}</span>
        </div>
        <span class="mission-card-name">${loc(m)}</span>
        <div class="mission-card-meta">
          <span>${m.count}</span>
          <span>${best ? `${tr('bestLabel')} ${best.accuracy}%` : '—'}</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        state.preset = m.id;
        elMissionDialog.close();
        startRound(true);
      });
      elMissionGrid.appendChild(btn);
    });
  }

  // MapLibre Interactive Events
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
      if (!hoverPopup) hoverPopup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12 });
      hoverPopup.setLngLat(e.lngLat).setText(item.name).addTo(map);
    } else if (hoverPopup) {
      hoverPopup.remove();
    }
  });

  map.on('mouseout', () => {
    if (state.hoveredItemId) { state.hoveredItemId = null; syncQuizSource(); }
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

    elDirectoryList.innerHTML = '';
    filtered.slice(0, 200).forEach((it) => {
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
      s.id, `"${(s.name || '').replace(/"/g, '""')}"`, `"${(s.district || s.category || '').replace(/"/g, '""')}"`,
      s.center[0], s.center[1], `"${(s.hint || '').replace(/"/g, '""')}"`,
    ].join(','));
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `ua_${state.preset.replace(/[^a-z0-9]/gi, '_')}.csv`;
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
    if (window.uaMap3D && window.uaMap3D.setTheme) window.uaMap3D.setTheme(state.theme);
    if (state.view === 'quiz') applyMapStyle();
  }

  function applySoundUI() {
    elBtnSound.setAttribute('aria-pressed', String(state.soundEnabled));
    elIconSoundOn.hidden = !state.soundEnabled;
    elIconSoundOff.hidden = state.soundEnabled;
  }

  // Event Listeners (Cockpit)
  elBtnMissionDeck.addEventListener('click', () => {
    renderMissionDeck();
    elMissionDialog.showModal();
  });
  elPreset.addEventListener('change', () => { state.preset = elPreset.value; startRound(true); });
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
      padding: { top: 165, bottom: 90, left: 60, right: 120 },
      maxZoom: state.entityKind === 'district' ? 13 : 16,
      pitch: state.is3D ? 56 : 0,
      duration: 600,
    });
  });

  elBtn3DTilt.addEventListener('click', () => {
    state.is3D = !state.is3D;
    localStorage.setItem('ua_quiz_3d', String(state.is3D));
    update3DButtonUI();
    map.easeTo({ pitch: state.is3D ? 56 : 0, bearing: state.is3D ? -14 : 0, duration: 550 });
    if (map.getLayer('3d-buildings')) {
      map.setPaintProperty('3d-buildings', 'fill-extrusion-opacity', state.is3D ? (state.theme === 'dark' ? 0.68 : 0.56) : 0);
    }
    syncQuizSource();
  });

  elBtnOrbit.addEventListener('click', () => {
    if (state.isOrbiting) stopOrbit();
    else {
      if (!state.is3D) elBtn3DTilt.click();
      startOrbit();
    }
  });

  elBtnBasemap.addEventListener('click', () => {
    state.basemap = state.basemap === 'satellite' ? 'map' : 'satellite';
    localStorage.setItem('lviv_quiz_basemap', state.basemap);
    applyMapStyle();
  });

  elBtnZoomAll.addEventListener('click', () => fitToItems(state.activeItems, true));
  elBtnZoomCenter.addEventListener('click', () => {
    map.flyTo({ center: [24.0305, 49.8415], zoom: 15.6, pitch: state.is3D ? 60 : 0, bearing: state.is3D ? -18 : 0, duration: 750 });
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
  [elResultDialog, elDirectoryDialog, elMissionDialog].forEach((dlg) => {
    dlg.addEventListener('close', () => { dlg.returnValue = ''; });
  });

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input, select, textarea') || elResultDialog.open || elDirectoryDialog.open || elMissionDialog.open) return;
    if (state.view === 'quiz' && state.mode === 'pin' && (e.key.toLowerCase() === 'h' || e.key.toLowerCase() === 'р')) elBtnHint.click();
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
    const changedCity = !state.selectedCity || state.selectedCity.id !== chosenCity.id;
    state.selectedOblast = ob;
    state.selectedCity = chosenCity;

    // 1. Dynamic theme colors + unique 3D monument
    elHubView.style.setProperty('--hub-accent', ob.accent);
    elHubView.style.setProperty('--hub-accent2', ob.accent2);
    elHubView.style.setProperty('--hub-tint', ob.bgTint || '#091120');
    if (window.hub3d && window.hub3d.setScene) window.hub3d.setScene(ob.model3d, ob.accent, ob.accent2);

    // 2. Enriched urban features (city overrides oblast defaults!)
    const isReady = chosenCity.status === 'ready';
    const stats = chosenCity.stats || ob.stats || {};
    const landmarks = chosenCity.landmarks || ob.landmarks || [];
    const funFact = loc(chosenCity.funFact || ob.funFact);
    const streets = ob.famousStreets || [];

    elHubKicker.textContent = chosenCity.rank
      ? `${loc(ob.name)} • #${chosenCity.rank} ${state.lang === 'uk' ? 'в Україні' : 'in Ukraine'}`
      : loc(ob.name);
    elHubTitle.textContent = loc(chosenCity.name);
    const coords = chosenCity.coords || ob.center;
    elHeroCoords.textContent = `${coords[0].toFixed(4)}° N • ${coords[1].toFixed(4)}° E`;
    elHubSubtitle.textContent = loc(ob.tagline);
    elModelBadge.textContent = loc(ob.modelLabel);
    elHeroStatusPill.textContent = isReady ? tr('statusReady') : tr('statusSoon');
    elHeroStatusPill.classList.toggle('is-ready', Boolean(isReady));
    elBtnLaunchCity.textContent = isReady ? tr('startQuiz') : tr('previewCity');

    elHeroVibeTags.innerHTML = (ob.vibeTags || []).map((t) => `<span class="vibe-tag">${loc(t)}</span>`).join('');
    elLblFounded.textContent = tr('lblFounded');
    elLblPop.textContent = tr('lblPop');
    elLblWater.textContent = tr('lblWater');
    elLblGeo.textContent = tr('lblGeo');
    elStatFounded.textContent = stats.founded || '—';
    elStatPop.textContent = loc(stats.population) || '—';
    elStatWater.textContent = loc(stats.waterway) || '—';
    elStatGeo.textContent = stats.areaKm2 ? `${stats.areaKm2} ${state.lang === 'uk' ? 'км²' : 'km²'} • ${stats.elevationM || 0}${state.lang === 'uk' ? 'м' : 'm'}` : '—';

    elHeroLandmarks.innerHTML = landmarks.map((lm, idx) => `<span class="landmark-chip" style="animation-delay:${idx * 35}ms">${lm.icon} ${loc(lm)}</span>`).join('');
    elHeroStreetsStrip.innerHTML = streets.map((s) => `<span class="street-chip">${loc(s)}</span>`).join('');
    elHeroFunFact.textContent = funFact ? `✦ ${funFact}` : '';
    elHeroFunFact.hidden = !funFact;

    elCityPillsLabel.textContent = `${tr('citiesLabel')} (${ob.cities.length})`;
    elCityPills.innerHTML = '';
    ob.cities.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `city-pill-btn${c.id === chosenCity.id ? ' active' : ''}`;
      const prefix = c.status === 'ready' ? '★ ' : (c.rank ? `#${c.rank} ` : '');
      btn.textContent = `${prefix}${loc(c.name)}`;
      btn.addEventListener('click', () => selectLocation(ob, c, false));
      elCityPills.appendChild(btn);
    });

    // 3. Dynamic image crossfade
    if (changedCity) {
      const myToken = ++bgSwapToken;
      crossfadeHeroImage(satelliteTileUrl(coords[0], coords[1], 13));
      const wikiKey = chosenCity.wikiPage || ob.wikiPage;
      if (wikiKey) {
        fetchWikiLandmarkPhoto(wikiKey).then((photoUrl) => {
          if (!photoUrl || myToken !== bgSwapToken) return;
          const img = new Image();
          img.onload = () => { if (myToken === bgSwapToken) crossfadeHeroImage(photoUrl); };
          img.src = photoUrl;
        });
      }
    }

    // 4. Sync 3D Ukraine map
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
      hits.slice(0, 12).forEach((h) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'search-res-item';
        const rankTag = h.city && h.city.rank ? ` (#${h.city.rank})` : '';
        btn.innerHTML = `<span>${h.city.status === 'ready' ? '★ ' : ''}${h.label}${rankTag}</span><span class="search-res-sub">${h.sub}</span>`;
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
    elMissionKicker.textContent = tr('missionKicker');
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
    elBtnOrbit.textContent = tr('orbitBtn');
    const statLabels = document.querySelectorAll('.stat-label');
    if (statLabels[0]) statLabels[0].textContent = tr('statProgress');
    if (statLabels[1]) statLabels[1].textContent = tr('statAccuracy');
    if (statLabels[2]) statLabels[2].textContent = tr('statTime');
    updateBasemapButtonUI();
    update3DButtonUI();
    syncMissionTriggerUI();

    if (window.uaMap3D && window.uaMap3D.setLang) window.uaMap3D.setLang(state.lang);
    if (state.selectedOblast) selectLocation(state.selectedOblast, state.selectedCity, false);
    if (state.view === 'quiz' && state.selectedCity) {
      elQuizCityTitle.textContent = loc(state.selectedCity.name);
      elQuizCitySub.textContent = loc(state.selectedOblast.name);
      if (state.selectedCity.id === 'lviv') presentCurrentPrompt();
      else {
        elPromptPrefix.textContent = tr('previewPrefix');
        elPromptTarget.textContent = loc(state.selectedCity.name);
        showCityDossierInLearnCard(state.selectedOblast, state.selectedCity);
      }
    }
  }

  function openHub() {
    stopTimer();
    stopOrbit();
    clearBeaconAndFlash();
    if (hoverPopup) hoverPopup.remove();
    if (elSolvedIntelCard) elSolvedIntelCard.hidden = true;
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
    stopOrbit();

    elHubView.hidden = true;
    elQuizView.hidden = false;
    elQuizView.style.setProperty('--city-accent', oblast.accent || '#38bdf8');
    elQuizView.style.setProperty('--city-accent2', oblast.accent2 || '#10b981');

    const isLviv = city.id === 'lviv';
    elQuizCityTitle.textContent = loc(city.name);
    elQuizCitySub.textContent = loc(oblast.name);
    elBtnMissionDeck.hidden = !isLviv;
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
        // Rich Interactive 3D Landmark Preview for all 43 non-Lviv cities!
        stopTimer();
        clearBeaconAndFlash();
        if (elSolvedIntelCard) elSolvedIntelCard.hidden = true;
        const marks = city.landmarks || oblast.landmarks || [];
        state.entityKind = 'point';
        state.activeItems = marks.map((lm, i) => ({
          id: `prev-${city.id}-${i}`,
          name: loc(lm),
          emoji: lm.icon,
          center: lm.coords,
          category: loc(city.name),
          hint: loc(oblast.tagline),
        }));
        state.itemById = new Map(state.activeItems.map((it) => [it.id, it]));
        state.queue = [];
        state.showLandmarks = false;
        elBtnLandmarks.setAttribute('aria-pressed', 'false');
        elQuizActions.hidden = true;
        elHudStats.hidden = true;
        elHudProgressFill.style.inlineSize = '0%';
        elChoicePanel.hidden = true;
        elLegendPill.hidden = true;
        elBtnToggleLabels.hidden = true;
        elPromptPrefix.textContent = tr('previewPrefix');
        animateCyberText(elPromptTarget, loc(city.name));
        elPromptHint.hidden = true;

        syncQuizSource();
        refreshMarkerOverlays();
        showCityDossierInLearnCard(oblast, city);

        map.jumpTo({
          center: toLngLat(city.coords),
          zoom: Math.max((city.zoom || 12.2) + 1.4, 13.8),
          pitch: state.is3D ? 60 : 0,
          bearing: state.is3D ? -20 : 0,
        });
        updateCameraTelemetry();
        if (state.is3D) startOrbit();
      }
    }, 60);
  }

  // Hub Listeners
  elBtnHubTheme.addEventListener('click', () => applyTheme(state.theme === 'light' ? 'dark' : 'light'));
  elLangBtns.forEach((btn) => btn.addEventListener('click', () => applyLanguage(btn.dataset.lang)));
  if (elBtnQuizLang) elBtnQuizLang.addEventListener('click', () => applyLanguage(state.lang === 'uk' ? 'en' : 'uk'));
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

  // Boot Futuristic 3D Experience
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
