// Реєстр областей України та їхніх міст (для хабу «Знання України»)
// Поки що повністю наповнений Львів; решта обласних центрів мають демо-заглушки з реальними координатами.
window.UKRAINE_REGISTRY = [
  {
    id: 'kyiv-city',
    name: 'м. Київ',
    badge: 'Столиця',
    center: [50.4501, 30.5234],
    zoom: 12,
    cities: [
      { id: 'kyiv', name: 'Київ', isCenter: true, status: 'soon', coords: [50.4501, 30.5234], zoom: 12, desc: 'Столиця України — вулиці, райони, мости, метро та пам’ятки' },
    ],
  },
  {
    id: 'lviv',
    name: 'Львівська область',
    badge: 'Захід',
    center: [49.8397, 24.0297],
    zoom: 12,
    cities: [
      { id: 'lviv', name: 'Львів', isCenter: true, status: 'ready', coords: [49.8397, 24.0297], zoom: 12, desc: '1291 вулиця, 6 районів, 40 мікрорайонів, 36 визначних місць' },
      { id: 'drohobych', name: 'Дрогобич', isCenter: false, status: 'soon', coords: [49.3547, 23.5117], zoom: 13, desc: 'Скоро буде наповнення' },
      { id: 'chervonohrad', name: 'Шептицький', isCenter: false, status: 'soon', coords: [50.3867, 24.2289], zoom: 13, desc: 'Скоро буде наповнення' },
      { id: 'stryi', name: 'Стрий', isCenter: false, status: 'soon', coords: [49.2611, 23.8542], zoom: 13, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'vinnytsia',
    name: 'Вінницька область',
    badge: 'Центр',
    center: [49.2331, 28.4682],
    zoom: 12,
    cities: [
      { id: 'vinnytsia', name: 'Вінниця', isCenter: true, status: 'soon', coords: [49.2331, 28.4682], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'volyn',
    name: 'Волинська область',
    badge: 'Захід',
    center: [50.7472, 25.3254],
    zoom: 13,
    cities: [
      { id: 'lutsk', name: 'Луцьк', isCenter: true, status: 'soon', coords: [50.7472, 25.3254], zoom: 13, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'dnipro',
    name: 'Дніпропетровська область',
    badge: 'Схід / Центр',
    center: [48.4647, 35.0462],
    zoom: 12,
    cities: [
      { id: 'dnipro', name: 'Дніпро', isCenter: true, status: 'soon', coords: [48.4647, 35.0462], zoom: 12, desc: 'Скоро буде наповнення' },
      { id: 'kryvyi-rih', name: 'Кривий Ріг', isCenter: false, status: 'soon', coords: [47.9105, 33.3918], zoom: 11, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'donetsk',
    name: 'Донецька область',
    badge: 'Схід',
    center: [48.0159, 37.8029],
    zoom: 12,
    cities: [
      { id: 'donetsk', name: 'Донецьк', isCenter: true, status: 'soon', coords: [48.0159, 37.8029], zoom: 12, desc: 'Скоро буде наповнення' },
      { id: 'mariupol', name: 'Маріуполь', isCenter: false, status: 'soon', coords: [47.0971, 37.5434], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'zhytomyr',
    name: 'Житомирська область',
    badge: 'Північ',
    center: [50.2547, 28.6587],
    zoom: 12,
    cities: [
      { id: 'zhytomyr', name: 'Житомир', isCenter: true, status: 'soon', coords: [50.2547, 28.6587], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'zakarpattia',
    name: 'Закарпатська область',
    badge: 'Захід',
    center: [48.6208, 22.2879],
    zoom: 13,
    cities: [
      { id: 'uzhhorod', name: 'Ужгород', isCenter: true, status: 'soon', coords: [48.6208, 22.2879], zoom: 13, desc: 'Скоро буде наповнення' },
      { id: 'mukachevo', name: 'Мукачево', isCenter: false, status: 'soon', coords: [48.4414, 22.7178], zoom: 13, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'zaporizhzhia',
    name: 'Запорізька область',
    badge: 'Південь',
    center: [47.8388, 35.1396],
    zoom: 12,
    cities: [
      { id: 'zaporizhzhia', name: 'Запоріжжя', isCenter: true, status: 'soon', coords: [47.8388, 35.1396], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'ivano-frankivsk',
    name: 'Івано-Франківська область',
    badge: 'Захід',
    center: [48.9226, 24.7111],
    zoom: 13,
    cities: [
      { id: 'ivano-frankivsk', name: 'Івано-Франківськ', isCenter: true, status: 'soon', coords: [48.9226, 24.7111], zoom: 13, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'kyiv-oblast',
    name: 'Київська область',
    badge: 'Північ',
    center: [50.4501, 30.5234],
    zoom: 10,
    cities: [
      { id: 'bila-tserkva', name: 'Біла Церква', isCenter: false, status: 'soon', coords: [49.7968, 30.1311], zoom: 13, desc: 'Скоро буде наповнення' },
      { id: 'brovary', name: 'Бровари', isCenter: false, status: 'soon', coords: [50.5111, 30.7903], zoom: 13, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'kirovohrad',
    name: 'Кіровоградська область',
    badge: 'Центр',
    center: [48.5079, 32.2623],
    zoom: 13,
    cities: [
      { id: 'kropyvnytskyi', name: 'Кропивницький', isCenter: true, status: 'soon', coords: [48.5079, 32.2623], zoom: 13, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'luhansk',
    name: 'Луганська область',
    badge: 'Схід',
    center: [48.5740, 39.3078],
    zoom: 12,
    cities: [
      { id: 'luhansk', name: 'Луганськ', isCenter: true, status: 'soon', coords: [48.5740, 39.3078], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'mykolaiv',
    name: 'Миколаївська область',
    badge: 'Південь',
    center: [46.9750, 31.9946],
    zoom: 12,
    cities: [
      { id: 'mykolaiv', name: 'Миколаїв', isCenter: true, status: 'soon', coords: [46.9750, 31.9946], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'odesa',
    name: 'Одеська область',
    badge: 'Південь',
    center: [46.4825, 30.7233],
    zoom: 12,
    cities: [
      { id: 'odesa', name: 'Одеса', isCenter: true, status: 'soon', coords: [46.4825, 30.7233], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'poltava',
    name: 'Полтавська область',
    badge: 'Центр',
    center: [49.5883, 34.5514],
    zoom: 12,
    cities: [
      { id: 'poltava', name: 'Полтава', isCenter: true, status: 'soon', coords: [49.5883, 34.5514], zoom: 12, desc: 'Скоро буде наповнення' },
      { id: 'kremenchuk', name: 'Кременчук', isCenter: false, status: 'soon', coords: [49.0680, 33.4204], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'rivne',
    name: 'Рівненська область',
    badge: 'Захід',
    center: [50.6199, 26.2516],
    zoom: 13,
    cities: [
      { id: 'rivne', name: 'Рівне', isCenter: true, status: 'soon', coords: [50.6199, 26.2516], zoom: 13, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'sumy',
    name: 'Сумська область',
    badge: 'Північ',
    center: [50.9077, 34.7981],
    zoom: 12,
    cities: [
      { id: 'sumy', name: 'Суми', isCenter: true, status: 'soon', coords: [50.9077, 34.7981], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'ternopil',
    name: 'Тернопільська область',
    badge: 'Захід',
    center: [49.5535, 25.5948],
    zoom: 13,
    cities: [
      { id: 'ternopil', name: 'Тернопіль', isCenter: true, status: 'soon', coords: [49.5535, 25.5948], zoom: 13, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'kharkiv',
    name: 'Харківська область',
    badge: 'Схід',
    center: [49.9935, 36.2304],
    zoom: 12,
    cities: [
      { id: 'kharkiv', name: 'Харків', isCenter: true, status: 'soon', coords: [49.9935, 36.2304], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'kherson',
    name: 'Херсонська область',
    badge: 'Південь',
    center: [46.6354, 32.6169],
    zoom: 12,
    cities: [
      { id: 'kherson', name: 'Херсон', isCenter: true, status: 'soon', coords: [46.6354, 32.6169], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'khmelnytskyi',
    name: 'Хмельницька область',
    badge: 'Захід',
    center: [49.4230, 26.9871],
    zoom: 12,
    cities: [
      { id: 'khmelnytskyi', name: 'Хмельницький', isCenter: true, status: 'soon', coords: [49.4230, 26.9871], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'cherkasy',
    name: 'Черкаська область',
    badge: 'Центр',
    center: [49.4444, 32.0598],
    zoom: 12,
    cities: [
      { id: 'cherkasy', name: 'Черкаси', isCenter: true, status: 'soon', coords: [49.4444, 32.0598], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'chernivtsi',
    name: 'Чернівецька область',
    badge: 'Захід',
    center: [48.2921, 25.9358],
    zoom: 13,
    cities: [
      { id: 'chernivtsi', name: 'Чернівці', isCenter: true, status: 'soon', coords: [48.2921, 25.9358], zoom: 13, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'chernihiv',
    name: 'Чернігівська область',
    badge: 'Північ',
    center: [51.4982, 31.2893],
    zoom: 12,
    cities: [
      { id: 'chernihiv', name: 'Чернігів', isCenter: true, status: 'soon', coords: [51.4982, 31.2893], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
  {
    id: 'crimea',
    name: 'АР Крим',
    badge: 'Південь',
    center: [44.9521, 34.1024],
    zoom: 12,
    cities: [
      { id: 'simferopol', name: 'Сімферополь', isCenter: true, status: 'soon', coords: [44.9521, 34.1024], zoom: 12, desc: 'Скоро буде наповнення' },
      { id: 'sevastopol', name: 'Севастополь', isCenter: false, status: 'soon', coords: [44.6166, 33.5254], zoom: 12, desc: 'Скоро буде наповнення' },
    ],
  },
];
