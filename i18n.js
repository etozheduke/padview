const messages = {
  "ru": {
    "pageTitle": "Padview — визуализатор геймпада",
    "device": "Контроллер", "inputTest": "Тест стиков", "studio": "Студия оверлея",
    "open": "Открыть оверлей",
    "copy": "Скопировать ссылку для OBS",
    "preview": "Предпросмотр",
    "fullscreen": "На весь экран",
    "bodyModel": "Контроллер",
    "finish": "Цвет корпуса",
    "motion": "Движение стиков",
    "motionMode": "Режим", "normalMotion": "Обычный", "trailMotion": "Со следом",
    "zone": "Мёртвая зона",
    "smooth": "Сглаживание",
    "positions": "Положение стиков",
    "axes": "ОСИ X / Y",
    "left": "Левый стик",
    "right": "Правый стик",
    "waiting": "Ожидание геймпада",
    "connected": "Подключён",
    "unknownController": "Геймпад без имени",
    "connectHint": "Подключите геймпад и нажмите на нём любую кнопку.",
    "deniedHint": "Для подключения геймпада откройте страницу в отдельном окне.",
    "fullscreenHint": "Для полного экрана откройте визуализатор в отдельном окне.",
    "copied": "Ссылка скопирована. Вставьте её в поле URL источника «Браузер» в OBS.",
    "manualCopy": "Скопируйте выделенную ссылку для OBS.",
    "obsLink": "Ссылка для OBS",
    "controller": "Геймпад DualShock 4",
    "language": "Язык интерфейса",
    "classic": "Белый", "midnight": "Полуночный чёрный", "cosmic": "Космический красный",
    "starlight": "Звёздный голубой", "nova": "Неоновый розовый", "galactic": "Галактический фиолетовый",
    "blue": "Полуночный синий",
    "red": "Красная магма",
    "silver": "Ледяное серебро",
    "purple": "Ярко-фиолетовый",
    "yakuza": "Yakuza & Like a Dragon", "nioh3": "Nioh 3", "champion": "Champion Edition",
    "aimlabs": "Aimlabs Edition", "black": "Чёрный", "white": "Белый", "orange": "Оранжевый", "menard": "MenaRD Edition", "sakura": "Сакура"
  },
  "en": {
    "pageTitle": "Padview — Gamepad Viewer",
    "device": "Controller", "inputTest": "Stick test", "studio": "Overlay studio",
    "open": "Open overlay",
    "copy": "Copy OBS link",
    "preview": "Preview",
    "fullscreen": "Full screen",
    "bodyModel": "Controller",
    "finish": "Shell color",
    "motion": "Stick movement",
    "motionMode": "Mode", "normalMotion": "Normal", "trailMotion": "With trail",
    "zone": "Dead zone",
    "smooth": "Smoothing",
    "positions": "Stick positions",
    "axes": "X / Y AXES",
    "left": "Left stick",
    "right": "Right stick",
    "waiting": "Waiting for controller",
    "connected": "Connected",
    "unknownController": "Unnamed controller",
    "connectHint": "Connect your controller and press any button on it.",
    "deniedHint": "Open this page in a separate window to connect your controller.",
    "fullscreenHint": "Open the viewer in a separate window to use full screen.",
    "copied": "Link copied. Paste it into the URL field of a Browser source in OBS.",
    "manualCopy": "Copy the selected link for OBS.",
    "obsLink": "OBS link",
    "controller": "DualShock 4 controller",
    "language": "Interface language",
    "classic": "White", "midnight": "Midnight Black", "cosmic": "Cosmic Red",
    "starlight": "Starlight Blue", "nova": "Nova Pink", "galactic": "Galactic Purple",
    "blue": "Midnight Blue",
    "red": "Magma Red",
    "silver": "Glacier Silver",
    "purple": "Electric Purple",
    "yakuza": "Yakuza & Like a Dragon", "nioh3": "Nioh 3", "champion": "Champion Edition",
    "aimlabs": "Aimlabs Edition", "black": "Black", "white": "White", "orange": "Orange", "menard": "MenaRD Edition", "sakura": "Sakura"
  }
};

function preferredLanguage(){
  let saved;
  try { saved=localStorage.getItem('padview.language'); } catch {}
  const candidates=[new URLSearchParams(location.search).get('lang'),saved,...(navigator.languages || [navigator.language])];
  for(const candidate of candidates){
    const base=candidate?.toLowerCase().split('-')[0];
    if(Object.hasOwn(messages,base)) return base;
  }
  return 'ru';
}
let language=preferredLanguage();
function t(key){ return messages[language][key]; }
function renderLanguage(){
  document.documentElement.lang=language;
  document.title=t('pageTitle');
  for(const node of document.querySelectorAll('[data-i18n]')) node.textContent=t(node.dataset.i18n);
  for(const node of document.querySelectorAll('[data-i18n-label]')) node.setAttribute('aria-label',t(node.dataset.i18nLabel));
  document.getElementById('full').title=t('fullscreen');
  document.getElementById('language').value=language;
}
