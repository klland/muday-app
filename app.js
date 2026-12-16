// ============================================================
// Firebase 設定
// ============================================================
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyB1Z7I7LoZ6q4nUTTIKViXbSn3jyaTZ-rM",
  authDomain: "muday-app.firebaseapp.com",
  databaseURL: "https://muday-app-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "muday-app",
  storageBucket: "muday-app.firebasestorage.app",
  messagingSenderId: "247833012135",
  appId: "1:247833012135:web:99d46fe214086f287bf882"
};
const guestMode = Boolean(window.guestDatabase);
if (!guestMode) firebase.initializeApp(FIREBASE_CONFIG);
const db = guestMode ? window.guestDatabase : firebase.database();

// ============================================================
// 群組隔離：從 URL 讀取 ?group=xxx，預設 'default'
// ============================================================
const GROUP_ID = guestMode ? 'local' : new URLSearchParams(window.location.search).get('group') || 'default';

// ============================================================
// LIFF ID
// ============================================================
const LIFF_ID = '2009621528-uT75vRTv';

const THEME_EN = {
  green: 'Pure Tea', pink: 'Flavor Tea', brown: 'Milk Tea',
  gold: 'Cheese Cap', blue: 'Fresh Milk', teal: 'Winter Melon',
};

// 茶湯主色；奶蓋沿用對應原茶的顏色。
const DRINK_COLORS = {
  216: '#e48d83', 312: '#e9ab9e',
  101: '#bda345', 102: '#ebc77d', 103: '#91380f', 104: '#774019', 105: '#dfcc92', 106: '#c8c669',
  201: '#c9b56b', 202: '#d8bd87', 203: '#f7d58c', 204: '#96462a', 205: '#bfaa48',
  206: '#efd183', 207: '#f7db91', 208: '#edc271', 209: '#cc8d30', 210: '#eddbba',
  211: '#ae501d', 212: '#d4c463', 213: '#e3c581', 214: '#ed8772', 215: '#ed8772',
  301: '#cdbf9e', 302: '#e0c8aa', 303: '#d4ae8d', 304: '#dfceaa', 305: '#d5b696',
  306: '#978f8b', 307: '#d5a58a', 308: '#c19e84', 309: '#c8c6a5', 311: '#d7b99e',
  501: '#d5c9a9', 502: '#e7cfb5', 503: '#e4d5b0', 504: '#cfaf94', 505: '#d9a78c',
  506: '#ada5a2', 508: '#dcbb9a', 509: '#ccd0af',
  601: '#893f18', 602: '#b5893c', 603: '#df973b', 604: '#a56531', 605: '#c6a367', 606: '#94531b',
};

function citrusSvg(id) {
  const grapefruit = id === 214 || id === 215 || id === 216;
  const rind = grapefruit ? '#ffca84' : id === 205 ? '#bdd44c' : '#ffdc55';
  const pulp = grapefruit ? '#f57361' : id === 205 ? '#dcde63' : '#ffdb61';
  return `<g transform="translate(25 36) rotate(14)">
    <circle r="11" fill="${rind}"/><circle r="9.6" fill="${pulp}" stroke="#fff5cf" stroke-width="1.4"/>
    <path d="M0 -9V9 M-9 0H9 M-6.4 -6.4L6.4 6.4 M6.4 -6.4L-6.4 6.4" stroke="#fff5cf" stroke-width="1"/>
    <circle r="1.5" fill="#fff5cf"/>
  </g>`;
}

function cupToppings(drink, opts, toppings) {
  const swap = opts.find(opt => String(opt).includes('換'));
  const base = swap ? TOPPINGS.findIndex(t => swap.endsWith(t.label)) : drink?.builtInTopping;
  const kinds = [base, ...toppings.map(label => TOPPINGS.findIndex(t => t.label === label))]
    .filter(i => i >= 0).flatMap(i => i === 2 ? [0, 3] : i === 7 ? [0, 1] : [i]);
  if (!kinds.length) return '';
  const colors = ['#efa916', '#526533', null, '#673419', '#fffbed', '#39291e', '#f8ead7'];
  return [[20,62], [30,63], [40,62], [25,55], [36,54], [30,60]].map(([x,y], n) => {
    const kind = kinds[n % kinds.length];
    const round = kind === 1 || kind === 3;
    return `<rect x="${x-5}" y="${y-5}" width="10" height="10" rx="${round ? 5 : 1.6}"
      transform="rotate(${n % 2 ? 24 : -17} ${x} ${y})" fill="${colors[kind]}" opacity="${n % 2 ? .94 : .76}"/>`;
  }).join('');
}

let cupSerial = 0;
function cupSvg(theme, id, order = {}) {
  const drink = MENU.flatMap(cat => cat.items).find(item => item.id === id);
  const name = drink?.name || '';
  const opts = toArr(order.opts);
  const cap = theme === 'gold';
  const liquid = DRINK_COLORS[cap ? id - 300 : id] || '#b17a4b';
  const clip = 'tea-cup-' + ++cupSerial;
  const ice = opts.some(o => /熱飲|去冰/.test(o)) ? 0 : opts.includes('微冰') ? 1 : opts.includes('少冰') ? 2 : 3;
  const cubes = [[39,32,30], [23,42,-24], [36,53,18]].slice(0, ice).map(([x,y,a]) =>
    `<rect x="-7" y="-6" width="14" height="12" rx="2.4" transform="translate(${x} ${y}) rotate(${a})"/>`).join('');
  const flowers = [[41,27],[45,43],[17,51]].map(([x,y]) =>
    `<path transform="translate(${x} ${y})" d="M0 0C-5 -2 -1 -5 0 -1C2 -5 5 -1 1 0C5 2 1 5 0 1C-2 5 -5 1 0 0" fill="#e89718"/>`).join('');

  return `<svg width="56" height="70" viewBox="0 0 60 75" style="display:block" aria-hidden="true">
    <defs><clipPath id="${clip}"><path d="M7 16H53L47.8 65Q47.4 69 43 69H17Q12.6 69 12.2 65Z"/></clipPath></defs>
    <path d="M32 22L40 3H45L37 22Z" fill="#205b38"/>
    <g clip-path="url(#${clip})">
      <rect x="7" y="16" width="46" height="7" fill="#e9e5df" opacity=".66"/>
      <rect x="7" y="${cap ? 27 : 22}" width="46" height="48" fill="${liquid}"/>
      ${cap ? '<path d="M7 22H53V27H7Z" fill="#fffefa"/>' : ''}
      <g fill="#fff9ed" opacity="${name.includes('奶茶') ? '.12' : '.21'}">${cubes}</g>
      ${theme === 'brown' && name.includes('奶茶') ? `<path fill="#fff8ed" opacity=".47"
        d="M8 48Q17 41 28 46T51 40Q44 55 28 51T8 56Z"/>` : ''}
      ${theme === 'blue' ? `<path fill="#fff7e6" opacity=".52" d="M10 61Q19 48 29 51T51 39V70H10Z"/>
        <path fill="#fffaf1" opacity=".82" d="M12 67Q20 55 30 57T49 46V52Q41 64 30 62T16 67Z"/>` : ''}
      ${name.includes('黑糖') ? '<path d="M10 70V48Q18 64 27 54T42 46L51 38Q44 55 28 58T12 70Z M10 70Q29 54 38 59L50 54V70Z" fill="#864019" opacity=".82"/>' : ''}
      ${/檸|紅柚/.test(name) ? citrusSvg(id) : ''}
      ${name.includes('桂花') ? flowers : ''}
      ${id === 312 ? `<g fill="#fff1dc">
        <rect x="17" y="53" width="9" height="8" rx="2" transform="rotate(-15 21 57)"/>
        <rect x="34" y="51" width="10" height="8" rx="2" transform="rotate(20 39 55)"/>
        <circle cx="17" cy="64" r="1.8"/><circle cx="23" cy="66" r="1.7"/>
        <circle cx="28" cy="61" r="1.8"/><circle cx="32" cy="66" r="1.7"/>
        <circle cx="38" cy="63" r="1.8"/><circle cx="44" cy="65" r="1.7"/>
      </g>` : ''}
      ${cupToppings(drink, opts, toArr(order.toppings))}
      <path d="M13 28L14.5 43" stroke="white" stroke-width="2.2" stroke-linecap="round" opacity=".93"/>
    </g>
    <rect x="5" y="13" width="50" height="5" rx="2.5" fill="#d6d1ca" opacity=".8"/>
    <path d="M9 14.5H49" stroke="white" opacity=".7" stroke-width="1.5"/>
  </svg>`;
}

// 每個 series 的流水編號前綴
const SERIES_PREFIX = { '茶人系列': 'T', '講究系列': 'F', '香醇系列': 'M', '濃韻系列': 'C', '自然系列': 'N', '堅持系列': 'W' };

// 每張卡片的 item 在該 series 中的排序（1-based）
function itemSeriesIndex(item) {
  const cat = MENU.find(c => c.items.some(i => i.id === item.id));
  if (!cat) return 0;
  return cat.items.findIndex(i => i.id === item.id) + 1;
}

// 每張卡片的英文飲品名
const DRINK_EN = {
  101: 'Light Oolong Green',   102: 'Glutinous Rice Tea',
  103: 'Island Black Tea',     104: 'Charcoal Oolong',
  105: 'Buckwheat Tea',        106: 'High Mountain Green',
  201: 'Peony High Mountain',  202: 'Peony Buckwheat',
  203: 'Tapioca Peony Lemon',  204: 'Plum Oolong',
  205: 'Lemon Oolong',         206: 'Glutinous Lemon',
  207: 'Osmanthus Lemon',      208: 'Brown Sugar Lemon',
  209: 'Lychee Oolong',        210: 'Lychee Aloe',
  211: 'Lemon Black Tea',      212: 'Lemon High Mountain',
  213: 'Osmanthus Buckwheat',  214: 'Peony Red Pomelo',
  215: 'Tapioca Peony Pomelo',
  216: 'Pink Guava Grapefruit',
  312: 'Pink Guava Sago',
  301: 'Oolong Green Milk',    302: 'Glutinous Milk Tea',
  303: 'Brown Sugar Milk',     304: 'Buckwheat Milk Tea',
  305: 'Taiwan Milk Tea',      306: 'Black Sesame Milk',
  307: 'Island Milk Tea',      308: 'Oolong Milk Tea',
  309: 'High Mountain Milk',   311: 'Grass Jelly Milk',
  401: 'Cheese Oolong Green',  402: 'Cheese Glutinous',
  403: 'Cheese Island Black',  404: 'Cheese Oolong',
  405: 'Cheese Buckwheat',     406: 'Cheese High Mountain',
  501: 'Fresh Oolong Green',   502: 'Glutinous Fresh Milk',
  503: 'Buckwheat Fresh Milk', 504: 'Oolong Fresh Milk',
  505: 'Island Fresh Milk',    506: 'Black Sesame Fresh',
  508: 'Brown Sugar Fresh',    509: 'High Mountain Fresh',
  601: 'Winter Melon Black',   602: 'Winter Melon Green',
  603: 'Winter Melon Lemon',   604: 'Winter Melon Jelly',
  605: 'Winter Melon Buck',    606: 'Winter Melon Oolong',
};

// ===== 菜單資料 =====
// kcal: 大杯正常甜估算值  caffeine: 0=無 1=微量(<100mg) 2=中(101-200mg) 3=高(>200mg)
const MENU = [
  {
    series: '茶人系列', category: '原味茶', emoji_cat: '🌿', theme: 'green', baseKcal: 0,
    items: [
      { id: 101, name: '輕香烏龍綠',  emoji: '🌿', price: 45, kcal: 200, caffeine: 2, canHot: true },
      { id: 102, name: '糯米香茶',    emoji: '🍶', price: 45, kcal: 200, caffeine: 2, canHot: true },
      { id: 103, name: '島韻紅茶',    emoji: '🍂', price: 40, kcal: 200, caffeine: 3, canHot: true },
      { id: 104, name: '炭培烏龍',    emoji: '🫖', price: 40, kcal: 200, caffeine: 2 },
      { id: 105, name: '油切蕎麥茶',  emoji: '🌾', price: 40, kcal: 10, caffeine: 0, caffeineFree: true, canCustomNoCaff: true, popular: true, canHot: true },
      { id: 106, name: '手採高山青',  emoji: '🏔️', price: 40, kcal: 200, caffeine: 2, canHot: true },
    ]
  },
  {
    series: '講究系列', category: '風味茶', emoji_cat: '🌸', theme: 'pink', baseKcal: 0,
    items: [
      { id: 214, name: '牡丹紅柚',      emoji: '🌸🍊', price: 70, kcal: 300, caffeine: 2, fixedSugar: true },
      { id: 215, name: '粉粿牡丹紅柚',  emoji: '🌸🍊', price: 85, kcal: 460, caffeine: 2, fixedSugar: true, builtInKcal: 160, builtInTopping: 0, builtInToppingLabel: '粉粿' },
      { id: 216, name: '芭樂紅柚', emoji: '🍊', price: 65, kcal: 280 },
      { id: 201, name: '牡丹高山青',    emoji: '🌸🏔️', price: 60, kcal: 150, caffeine: 2, limitedSugar: true },
      { id: 202, name: '牡丹蕎麥茶',    emoji: '🌸🌾', price: 60, kcal: 130, caffeine: 0, limitedSugar: true, caffeineFree: true, canHot: true },
      { id: 203, name: '粉粿牡丹檸檬',  emoji: '🌸🍋', price: 70, kcal: 470, caffeine: 1, limitedSugar: true, traceCaffeine: true, builtInKcal: 160, builtInTopping: 0, builtInToppingLabel: '粉粿' },
      { id: 204, name: '酸梅湯烏龍綠',  emoji: '🍑🌿', price: 65, kcal: 170, caffeine: 2, fixedSweetIce: true },
      { id: 205, name: '輕檸烏龍綠',    emoji: '🍋🌿', price: 65, kcal: 200, caffeine: 2 },
      { id: 206, name: '糯香檸檬茶',    emoji: '🍋🍶', price: 65, kcal: 390, caffeine: 2, canHot: true },
      { id: 207, name: '粉粿桂花檸檬',  emoji: '🌼🍋', price: 70, kcal: 360, caffeine: 1, limitedSugar: true, traceCaffeine: true, builtInKcal: 160, builtInTopping: 0, builtInToppingLabel: '粉粿' },
      { id: 208, name: '粉粿黑糖檸檬',  emoji: '🤎🍋', price: 70, kcal: 350, caffeine: 1, limitedSugar: true, traceCaffeine: true, builtInKcal: 160, builtInTopping: 0, builtInToppingLabel: '粉粿' },
      { id: 209, name: '荔枝烏龍',      emoji: '🍒🫖', price: 60, kcal: 350, caffeine: 2, inherentSweetKcal: 180 },
      { id: 210, name: '荔枝蘆薈',      emoji: '🍒', price: 65, kcal: 270, caffeine: 2, fixedSweetIce: true, builtInKcal: 100, builtInTopping: 4, builtInToppingLabel: '蘆薈' },
      { id: 211, name: '檸檬紅茶',      emoji: '🍋🍂', price: 60, kcal: 390, caffeine: 3, canHot: true },
      { id: 212, name: '檸檬高山青',    emoji: '🍋🏔️', price: 60, kcal: 390, caffeine: 2, canHot: true },
      { id: 213, name: '桂花蕎麥茶',    emoji: '🌼🌾', price: 60, kcal: 130, caffeine: 0, limitedSugar: true, caffeineFree: true, canHot: true },
    ]
  },
  {
    series: '香醇系列', category: '奶茶', emoji_cat: '🧋', theme: 'brown', baseKcal: 200,
    items: [
      { id: 301, name: '烏龍綠奶茶',   emoji: '🌿', price: 60, kcal: 500, caffeine: 2, canHot: true },
      { id: 302, name: '糯香奶茶',     emoji: '🍶', price: 60, kcal: 440, caffeine: 2, canHot: true },
      { id: 303, name: '粉粿黑糖奶茶', emoji: '🤎', price: 70, kcal: 450, caffeine: 1, limitedSugar: true, traceCaffeine: true, builtInKcal: 160, builtInTopping: 0, builtInToppingLabel: '粉粿' },
      { id: 304, name: '黃金蕎麥奶茶', emoji: '🌾', price: 55, kcal: 500, caffeine: 0, caffeineFree: true, canHot: true },
      { id: 305, name: '逮丸奶茶',     emoji: '🟢', price: 75, kcal: 630, caffeine: 2, includesGrass: true, builtInKcal: 90, builtInTopping: 1, builtInToppingLabel: '草仔粿', canHot: true },
      { id: 306, name: '極黑芝麻奶茶', emoji: '⚫', price: 70, kcal: 550, caffeine: 2, canHot: true },
      { id: 307, name: '島韻紅奶茶',   emoji: '🍂', price: 55, kcal: 500, caffeine: 3, canHot: true },
      { id: 308, name: '烏龍奶茶',     emoji: '🫖', price: 55, kcal: 490, caffeine: 2, canHot: true },
      { id: 309, name: '高山青奶茶',   emoji: '🏔️', price: 55, kcal: 500, caffeine: 2, canHot: true },
      { id: 311, name: '嫩仙草奶茶',   emoji: '🌿', price: 65, kcal: 360, caffeine: 2, builtInKcal: 90, builtInTopping: 5, builtInToppingLabel: '嫩仙草' },
      { id: 312, name: '芭樂甘露', emoji: '🍧', price: 75, kcal: 380, caffeine: 0, caffeineFree: true },
    ]
  },
  {
    series: '濃韻系列', category: '芝士奶蓋', emoji_cat: '🫙', theme: 'gold', baseKcal: 230,
    items: [
      { id: 401, name: '奶蓋烏龍綠', emoji: '🌿', price: 75, kcal: 430, caffeine: 2 },
      { id: 402, name: '奶蓋糯香茶', emoji: '🍶', price: 75, kcal: 430, caffeine: 2 },
      { id: 403, name: '奶蓋島韻紅', emoji: '🍂', price: 70, kcal: 430, caffeine: 3 },
      { id: 404, name: '奶蓋烏龍茶', emoji: '🫖', price: 70, kcal: 430, caffeine: 2 },
      { id: 405, name: '奶蓋蕎麥茶', emoji: '🌾', price: 70, kcal: 230, caffeine: 0, caffeineFree: true, canCustomNoCaff: true },
      { id: 406, name: '奶蓋高山青', emoji: '🏔️', price: 70, kcal: 430, caffeine: 2 },
    ]
  },
  {
    series: '自然系列', category: '鮮奶茶', emoji_cat: '🥛', theme: 'blue', baseKcal: 100,
    items: [
      { id: 501, name: '烏龍綠鮮奶茶',   emoji: '🌿', price: 80, kcal: 320, caffeine: 2, canHot: true },
      { id: 502, name: '糯香鮮奶茶',     emoji: '🍶', price: 80, kcal: 300, caffeine: 2, canHot: true },
      { id: 503, name: '蕎麥鮮奶茶',     emoji: '🌾', price: 75, kcal: 320, caffeine: 0, caffeineFree: true, canHot: true },
      { id: 504, name: '烏龍鮮奶茶',     emoji: '🫖', price: 75, kcal: 290, caffeine: 2, canHot: true },
      { id: 505, name: '島韻紅鮮奶茶',   emoji: '🍂', price: 75, kcal: 320, caffeine: 3, canHot: true },
      { id: 506, name: '極黑芝麻鮮奶茶', emoji: '⚫', price: 85, kcal: 500, caffeine: 2, canHot: true },
      { id: 508, name: '粉粿黑糖鮮奶茶', emoji: '🤎', price: 85, kcal: 480, caffeine: 1, limitedSugar: true, traceCaffeine: true, builtInKcal: 160, builtInTopping: 0, builtInToppingLabel: '粉粿' },
      { id: 509, name: '高山青鮮奶茶',   emoji: '🏔️', price: 75, kcal: 330, caffeine: 2, canHot: true },
    ]
  },
  {
    series: '堅持系列', category: '冬瓜茶', emoji_cat: '🍵', theme: 'teal', baseKcal: 0,
    items: [
      { id: 601, name: '冬瓜紅茶',   emoji: '🍂', price: 50, kcal: 350, caffeine: 3, inherentSweetKcal: 220 },
      { id: 602, name: '冬瓜青茶',   emoji: '🏔️', price: 50, kcal: 350, caffeine: 2, inherentSweetKcal: 220 },
      { id: 603, name: '冬瓜檸檬',   emoji: '🍋', price: 55, kcal: 410, caffeine: 2, inherentSweetKcal: 220 },
      { id: 604, name: '冬瓜仙草蜜', emoji: '🍯', price: 55, kcal: 300, caffeine: 2, fixedIce: true, inherentSweetKcal: 220, builtInKcal: 80, builtInTopping: 5, builtInToppingLabel: '嫩仙草' },
      { id: 605, name: '冬瓜蕎麥茶', emoji: '🌾', price: 50, kcal: 350, caffeine: 0, caffeineFree: true, inherentSweetKcal: 220 },
      { id: 606, name: '冬瓜烏龍茶', emoji: '🫖', price: 50, kcal: 350, caffeine: 2, inherentSweetKcal: 220 },
    ]
  },
];

const SUGARS_FULL    = ['正常甜', '七分甜', '五分甜', '三分甜', '一分糖', '無糖'];
const SUGARS_LIMITED = ['正常甜', '半糖'];
const ICES           = ['正常冰', '少冰', '微冰', '去冰(小碎冰)', '完全去冰'];
const PEPPERCORN     = ['不麻', '微麻', '正常麻', '多麻'];
const TOPPINGS = [
  { label: '招牌粉粿',        price: 15, kcal: 160 },
  { label: '草仔粿',          price: 15, kcal: 280 },
  { label: '雙粉(粉粿+粉圓)', price: 15, kcal: 210 },
  { label: '琥珀粉圓',        price: 10, kcal: 250 },
  { label: '蘆薈',            price: 15, kcal: 100 },
  { label: '嫩仙草',          price: 10, kcal: 90 },
  { label: '荔枝凍',          price: 15, kcal: null },
  { label: '雙粉(粉粿+草仔粿)', price: 15, kcal: null },
];

// 糖度對應比例（正常甜→無糖）
const SUGAR_RATIOS         = [1.0, 0.7, 0.5, 0.3, 0.1, 0.0];
const SUGAR_RATIOS_LIMITED = [1.0, 0.5]; // 正常甜, 半糖

// ===== localStorage =====
const LS_FAVORITES = guestMode ? 'muday_guest_favorites' : 'muday_favorites';
const LS_HISTORY   = 'muday_history';
const LS_CART      = guestMode ? 'muday_guest_cart' : 'muday_cart';

function getFavorites() {
  return new Set(JSON.parse(localStorage.getItem(LS_FAVORITES) || '[]'));
}
function saveFavorites(favSet) {
  localStorage.setItem(LS_FAVORITES, JSON.stringify([...favSet]));
}
function toggleFavorite(id) {
  const favs = getFavorites();
  if (favs.has(id)) favs.delete(id); else favs.add(id);
  saveFavorites(favs);
  return favs.has(id);
}

function saveCart() {
  localStorage.setItem(LS_CART, JSON.stringify(cart));
}

// 歷史訂單（Firebase 同步版）

// ===== Firebase =====
function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
async function submitToFirebase(name, items, total) {
  const key = db.ref(`orders/${GROUP_ID}/${getTodayKey()}`).push().key;
  await db.ref(`orders/${GROUP_ID}/${getTodayKey()}/${key}`).set({ name, items, total, timestamp: Date.now() });
}
function toArr(val) {
  if (!val) return [];
  return Array.isArray(val) ? val : Object.values(val);
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}
async function loadTodayOrders() {
  const snap = await db.ref(`orders/${GROUP_ID}/${getTodayKey()}`).get();
  if (!snap.exists()) return [];
  const val = snap.val();
  // 保留 Firebase key，方便後續刪除
  return Object.entries(val).map(([fbKey, order]) => ({
    ...order,
    _fbKey: fbKey,
    items: toArr(order.items).map((item, idx) => ({
      ...item,
      _itemIdx: idx,
      opts:     toArr(item.opts),
      toppings: toArr(item.toppings),
    }))
  })).sort((a, b) => a.timestamp - b.timestamp);
}

// ===== Toast 通知 =====
function showToast(msg, type = 'success') {
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.textContent = msg;
  c.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 400);
  }, 2800);
}

function showAddToCartFeedback(item, opts, toppings, itemQty) {
  document.querySelectorAll('.cart-feedback').forEach(el => el.remove());

  const cat = MENU.find(c => c.items.some(i => i.id === item.id));
  const theme = (cat && cat.theme) || 'brown';
  const detail = [...opts, ...(toppings.length ? ['加料'] : [])]
    .filter(Boolean)
    .filter((value, idx, arr) => arr.indexOf(value) === idx)
    .slice(0, 2)
    .join('・');

  const feedback = document.createElement('button');
  feedback.type = 'button';
  feedback.className = 'cart-feedback';
  feedback.setAttribute('aria-label', `已加入 ${item.name}，查看茶籃`);
  feedback.innerHTML = `
    <span class="cart-feedback-cup">${cupSvg(theme, item.id, { opts, toppings })}</span>
    <span class="cart-feedback-main">
      <span class="cart-feedback-stamp">已入籃</span>
      <span class="cart-feedback-name">${escapeHtml(item.name)}${itemQty > 1 ? ` × ${itemQty}` : ''}</span>
      ${detail ? `<span class="cart-feedback-detail">${escapeHtml(detail)}</span>` : ''}
    </span>
    <span class="cart-feedback-next">
      <span>下一步</span>
      <strong>查看茶籃</strong>
    </span>`;

  feedback.addEventListener('click', () => {
    feedback.remove();
    openCart();
  });

  document.body.appendChild(feedback);
  requestAnimationFrame(() => feedback.classList.add('show'));

  cartBtn.classList.add('cart-pulse');
  const stickyBar = document.getElementById('stickyBar');
  if (stickyBar) stickyBar.classList.add('cart-pulse');

  setTimeout(() => {
    cartBtn.classList.remove('cart-pulse');
    if (stickyBar) stickyBar.classList.remove('cart-pulse');
  }, 900);

  setTimeout(() => {
    feedback.classList.remove('show');
    feedback.classList.add('hide');
    setTimeout(() => feedback.remove(), 300);
  }, 3200);
}

// ===== State =====
let cart = JSON.parse(localStorage.getItem(LS_CART) || '[]');
let currentItem = null;
let selectedSugar = 0;
let selectedIce   = 0;
let selectedPeppercorn = 0;
let selectedToppings   = [];
let selectedBuiltInTopping = null;
let selectedAddAcid    = false;
let selectedThickenTea = false;
let selectedNoCaff     = false;
let selectedHot        = false;
let selectedHalved     = false;
let qty = 1;
let lineProfile = null;
let isInLiff    = false;

// ===== DOM =====
const categoryNav  = document.getElementById('categoryNav');
const menuSection  = document.getElementById('menuSection');
const cartBtn      = document.getElementById('cartBtn');
const cartBadge    = document.getElementById('cartBadge');
const cartPanel    = document.getElementById('cartPanel');
const closeCart    = document.getElementById('closeCart');
const overlay      = document.getElementById('overlay');
const cartBody     = document.getElementById('cartBody');
const cartFooter   = document.getElementById('cartFooter');
const cartTotalEl  = document.getElementById('cartTotal');
const checkoutBtn  = document.getElementById('checkoutBtn');
const customModal  = document.getElementById('customModal');
const closeModal   = document.getElementById('closeModal');
const successModal = document.getElementById('successModal');
const closeSuccess = document.getElementById('closeSuccess');
const nameInput    = document.getElementById('nameInput');
const nameRow      = document.getElementById('nameRow');
const historyBtn   = document.getElementById('historyBtn');
const groupBtn     = document.getElementById('groupBtn');
const historyModal = document.getElementById('historyModal');
const groupModal   = document.getElementById('groupModal');
const groupSubtitleInput = document.getElementById('groupSubtitle');

// ===== 建立菜單 =====
function buildMenu(filterCat = null) {
  categoryNav.innerHTML = '';
  categoryNav.appendChild(createCatBtn('全部', null, filterCat === null, 'All'));
  categoryNav.appendChild(createCatBtn('最愛', 'favorites', filterCat === 'favorites', 'Favorites'));
  MENU.forEach(cat => categoryNav.appendChild(createCatBtn(cat.category, cat.category, filterCat === cat.category, THEME_EN[cat.theme] || '')));

  menuSection.innerHTML = '';

  if (filterCat === 'favorites') {
    const favs = getFavorites();
    const favItems = MENU.flatMap(cat => cat.items).filter(item => favs.has(item.id));
    if (favItems.length === 0) {
      menuSection.innerHTML = '<p class="empty-hint">還沒有最愛，點飲料卡片右上角的 ★ 加入</p>';
      return;
    }
    const title = document.createElement('div');
    title.className = 'category-title';
    title.innerHTML = `<div class="category-title-left"><span class="series-name">favorites</span><span class="cat-name">我的最愛</span></div><span class="cat-count">${favItems.length} items</span>`;
    menuSection.appendChild(title);
    const grid = document.createElement('div');
    grid.className = 'menu-grid';
    favItems.forEach(item => grid.appendChild(createDrinkCard(item)));
    menuSection.appendChild(grid);
    return;
  }

  MENU.forEach(cat => {
    if (filterCat && cat.category !== filterCat) return;
    const title = document.createElement('div');
    title.className = 'category-title';
    title.innerHTML = `<div class="category-title-left"><span class="series-name">${THEME_EN[cat.theme] || cat.series}</span><span class="cat-name">${cat.category}</span></div><span class="cat-count">${cat.items.length} items</span>`;
    menuSection.appendChild(title);
    const grid = document.createElement('div');
    grid.className = 'menu-grid';
    cat.items.forEach(item => grid.appendChild(createDrinkCard(item)));
    menuSection.appendChild(grid);
  });
}

function createCatBtn(label, value, active, enLabel = '') {
  const btn = document.createElement('button');
  btn.className = 'cat-btn' + (active ? ' active' : '');
  btn.innerHTML = `${label}${enLabel ? `<span class="cat-en">${enLabel}</span>` : ''}`;
  btn.addEventListener('click', () => buildMenu(value));
  return btn;
}

function itemTags(item) {
  const t = [];
  if (item.includesGrass)        t.push({ text: '含草仔粿',      cls: 'tag-green'  });
  if (item.name.includes('粉粿')) t.push({ text: '含粉粿',        cls: 'tag-yellow' });
  if (item.name.includes('仙草')) t.push({ text: '含仙草',        cls: 'tag-green'  });
  if (item.hotOnly)         t.push({ text: '僅限熱飲',      cls: 'tag-red'    });
  if (item.fixedIce)        t.push({ text: '冰量固定',      cls: 'tag-gray'   });
  if (item.recommendNoSugar)t.push({ text: '推薦無糖',      cls: 'tag-blue'   });
  return t;
}

const CAFFEINE_LABELS = ['無咖啡因', '微咖啡因', '中咖啡因', '高咖啡因'];
const CAFFEINE_COLORS = ['caff-none', 'caff-low', 'caff-mid', 'caff-high'];

function createDrinkCard(item) {
  const tags = itemTags(item);
  const isFav = getFavorites().has(item.id);
  const card = document.createElement('div');
  card.className = `drink-card`;
  const caffeineIdx = item.caffeine ?? 2;
  const cat = MENU.find(c => c.items.some(i => i.id === item.id));
  const prefix = cat ? (SERIES_PREFIX[cat.series] || 'X') : 'X';
  const idx = itemSeriesIndex(item);
  const code = `${prefix}·${String(idx).padStart(2, '0')}`;
  const enName = DRINK_EN[item.id] || '';
  const drinkEn = enName || (THEME_EN[item.theme || 'green'] || '');

  // badge: 人氣 for popular items (kcal > 450), 特調 for special
  let badge = '';
  if (item.includesGrass || item.name.includes('逮丸')) badge = '特調';
  else if (item.popular) badge = '人氣';

  const theme = item.theme || (cat && cat.theme) || 'brown';
  card.innerHTML = `
    ${badge ? `<div class="drink-badge">${badge}</div>` : ''}
    <div class="drink-code">${code}</div>
    <div class="drink-img">
      ${cupSvg(theme, item.id)}
      <button class="fav-btn${isFav ? ' active' : ''}" data-id="${item.id}">★</button>
    </div>
    <div class="drink-info">
      <div class="drink-name">${item.name}</div>
      <div class="drink-name-en">${drinkEn}</div>
      ${tags.length ? `<div class="drink-tags">${tags.map(t => `<span class="tag ${t.cls}">${t.text}</span>`).join('')}</div>` : ''}
      <div class="drink-meta">
        <span>${item.kcal == null ? '熱量未公布' : item.kcal + 'kc'}</span>
        ${item.caffeine == null ? '' : `<span class="meta-caff ${CAFFEINE_COLORS[caffeineIdx]}"></span>`}
      </div>
      <div class="drink-divider"></div>
      <div class="drink-price"><span class="nt">NT$</span>${item.price}</div>
    </div>`;
  card.querySelector('.fav-btn').addEventListener('click', e => {
    e.stopPropagation();
    const isNowFav = toggleFavorite(item.id);
    e.currentTarget.classList.toggle('active', isNowFav);
  });
  card.addEventListener('click', e => {
    if (e.target.closest('.fav-btn')) return;
    openModal(item);
  });
  return card;
}

function itemHasLemon(item) {
  return item.name.includes('檸');
}
function itemCanThickenTea() {
  return true;
}
function itemCanHot(item) {
  return item.canHot === true;
}

// ===== Modal 客製化 =====
function openModal(item) {
  document.querySelector('.cart-feedback')?.remove();
  currentItem = item;
  selectedSugar = selectedIce = selectedPeppercorn = 0;
  selectedToppings = [];
  selectedBuiltInTopping = null;
  selectedAddAcid = false;
  selectedThickenTea = false;
  selectedNoCaff = false;
  selectedHot = false;
  selectedHalved = false;
  qty = 1;

  document.getElementById('modalTitle').textContent = item.name;
  document.getElementById('modalDrinkPreview')?.remove();
  if (item.id === 312) {
    const preview = document.createElement('div');
    preview.id = 'modalDrinkPreview';
    preview.style.cssText = 'display:grid;justify-items:center;margin-bottom:12px';
    preview.innerHTML = cupSvg('brown', item.id);
    document.getElementById('modalPrice').before(preview);
  }
  document.getElementById('modalPrice').textContent = `$${item.price}`;
  document.getElementById('qtyDisplay').textContent = 1;
  document.getElementById('modalTags').innerHTML = itemTags(item).map(t => `<span class="tag ${t.cls}">${t.text}</span>`).join('');

  const fixedNote  = document.getElementById('fixedNote');
  const sugarGroup = document.getElementById('sugarGroup');
  const iceGroup   = document.getElementById('iceGroup');
  const ppGroup    = document.getElementById('peppercornGroup');

  // 草仔粿備注
  let grassNote = document.getElementById('grassNote');
  if (!grassNote) {
    grassNote = document.createElement('div');
    grassNote.id = 'grassNote';
    grassNote.className = 'fixed-note';
    grassNote.style.background = '#e8f5e9';
    grassNote.style.borderColor = '#a5d6a7';
    grassNote.style.color = '#2d8a5a';
    grassNote.textContent = '🌿 本品已含招牌草仔粿';
    fixedNote.parentNode.insertBefore(grassNote, fixedNote);
  }
  grassNote.style.display = item.includesGrass ? 'block' : 'none';

  if (item.fixedSweetIce) {
    fixedNote.textContent = '此飲品甜度與冰量固定，不可調整';
    fixedNote.style.display  = 'block';
    sugarGroup.style.display = 'none';
    iceGroup.style.display   = 'none';
  } else {
    fixedNote.textContent = '此飲品甜度固定，不可調整';
    fixedNote.style.display  = item.fixedSugar ? 'block' : 'none';
    sugarGroup.style.display = item.fixedSugar ? 'none' : 'block';
    if (!item.fixedSugar) {
      renderChips('sugarOptions', item.limitedSugar ? SUGARS_LIMITED : SUGARS_FULL, 0, 'sugar');
    }
    if (item.hotOnly || item.fixedIce) {
      iceGroup.style.display = 'none';
    } else {
      iceGroup.style.display = 'block';
      renderChips('iceOptions', ICES, 0, 'ice');
    }
  }

  ppGroup.style.display = item.hasPeppercorn ? 'block' : 'none';
  if (item.hasPeppercorn) renderChips('peppercornOptions', PEPPERCORN, 0, 'peppercorn');

  const acidGroup    = document.getElementById('addAcidGroup');
  const thickenGroup = document.getElementById('thickenTeaGroup');
  const noCaffGroup  = document.getElementById('noCaffGroup');
  const hotGroup     = document.getElementById('hotGroup');
  acidGroup.style.display    = itemHasLemon(item) ? 'block' : 'none';
  thickenGroup.style.display = 'block';
  noCaffGroup.style.display  = item.canCustomNoCaff ? 'block' : 'none';
  hotGroup.style.display     = itemCanHot(item) ? 'block' : 'none';
  if (itemHasLemon(item))   renderToggleChip('addAcidOptions',    '加酸',     'acid');
                            renderToggleChip('thickenTeaOptions', '茶加厚',   'thicken');
  if (item.canCustomNoCaff) renderToggleChip('noCaffOptions',     '無咖啡因', 'nocaff');
  if (itemCanHot(item))     renderToggleChip('hotOptions',        '熱飲',     'hot');

  renderReplacementChips();
  renderToppingChips();
  updateModalTotal();
  customModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCustomModal() {
  customModal.classList.remove('open');
  document.body.style.overflow = '';
}

function renderChips(containerId, options, selectedIdx, type) {
  const el = document.getElementById(containerId);
  el.innerHTML = '';
  options.forEach((opt, i) => {
    const chip = document.createElement('span');
    chip.className = 'opt-chip' + (i === selectedIdx ? ' selected' : '');
    chip.textContent = opt;
    chip.addEventListener('click', () => {
      if (type === 'sugar')           selectedSugar      = i;
      else if (type === 'ice')        selectedIce        = i;
      else if (type === 'peppercorn') selectedPeppercorn = i;
      renderChips(containerId, options, i, type);
      updateModalTotal();
    });
    el.appendChild(chip);
  });
}

function renderToggleChip(containerId, label, type) {
  const el = document.getElementById(containerId);
  el.innerHTML = '';
  const stateMap = { acid: () => selectedAddAcid, thicken: () => selectedThickenTea, nocaff: () => selectedNoCaff, hot: () => selectedHot };
  const isSelected = stateMap[type]();
  const chip = document.createElement('span');
  chip.className = 'opt-chip' + (isSelected ? ' selected' : '');
  chip.textContent = label;
  chip.addEventListener('click', () => {
    if      (type === 'acid')    selectedAddAcid    = !selectedAddAcid;
    else if (type === 'thicken') selectedThickenTea = !selectedThickenTea;
    else if (type === 'nocaff')  selectedNoCaff     = !selectedNoCaff;
    else                         selectedHot        = !selectedHot;
    renderToggleChip(containerId, label, type);
    updateHotPowderWarning();
    updateIceGroup();
    updateModalTotal();
  });
  el.appendChild(chip);
}

function updateIceGroup() {
  const iceGroup = document.getElementById('iceGroup');
  if (!iceGroup) return;
  if (selectedHot) {
    iceGroup.style.display = 'none';
  } else if (currentItem && !currentItem.fixedSweetIce && !currentItem.hotOnly && !currentItem.fixedIce) {
    iceGroup.style.display = 'block';
  }
}

function calcToppingExtra() {
  if (selectedHalved && selectedToppings.length === 2) {
    return Math.max(...selectedToppings.map(i => TOPPINGS[i].price));
  }
  return selectedToppings.reduce((s, i) => s + TOPPINGS[i].price, 0);
}

function renderToppingChips() {
  const el = document.getElementById('toppingOptions');
  el.innerHTML = '';
  TOPPINGS.forEach((t, i) => {
    const chip = document.createElement('span');
    chip.className = 'opt-chip topping' + (selectedToppings.includes(i) ? ' selected' : '');
    chip.textContent = `${t.label} +$${t.price}`;
    chip.addEventListener('click', () => {
      selectedToppings = selectedToppings.includes(i)
        ? selectedToppings.filter(x => x !== i)
        : [...selectedToppings, i];
      if (selectedToppings.length !== 2 || selectedToppings.includes(2)) selectedHalved = false;
      renderToppingChips();
      updateHotPowderWarning();
      updateModalTotal();
    });
    el.appendChild(chip);
  });

  // 各半 chip — 只在選了 2 種加料時可用
  const halvedChip = document.createElement('span');
  const canHalve = selectedToppings.length === 2 && !selectedToppings.includes(2); // 雙粉不可各半
  halvedChip.className = 'opt-chip topping halved-chip' + (selectedHalved ? ' selected' : '') + (canHalve ? '' : ' disabled');
  halvedChip.textContent = '各半';
  halvedChip.title = '選兩種加料後可選各半，以較貴的料計價';
  halvedChip.addEventListener('click', () => {
    if (!canHalve) return;
    selectedHalved = !selectedHalved;
    renderToppingChips();
    updateModalTotal();
  });
  el.appendChild(halvedChip);
}

const HOT_MELT_TOPPINGS = { 0: '粉粿', 2: '粉粿', 5: '仙草', 7: '粉粿' };
function updateHotPowderWarning() {
  const activeBuiltIn = selectedBuiltInTopping === null
    ? currentItem?.builtInTopping
    : selectedBuiltInTopping;
  const toppingIndexes = [...selectedToppings];
  if (Number.isInteger(activeBuiltIn)) toppingIndexes.push(activeBuiltIn);
  const meltNames = [...new Set(toppingIndexes.filter(i => i in HOT_MELT_TOPPINGS).map(i => HOT_MELT_TOPPINGS[i]))];
  const note = document.getElementById('hotPowderNote');
  if (!note) return;
  if (selectedHot && meltNames.length > 0) {
    note.textContent = `⚠️ ${meltNames.join('、')}遇熱會融化，請確認是否仍要加料`;
    note.style.display = 'block';
  } else {
    note.style.display = 'none';
  }
}

function getItemBaseKcal(item) {
  const cat = MENU.find(c => c.items.some(i => i.id === item.id));
  return cat?.baseKcal ?? 0;
}

function ensureReplacementGroup() {
  let group = document.getElementById('replacementGroup');
  if (group) return group;

  const toppingGroup = document.getElementById('toppingOptions')?.closest('.option-group');
  if (!toppingGroup) return null;

  group = document.createElement('div');
  group.id = 'replacementGroup';
  group.className = 'option-group';
  group.innerHTML = `
    <label>內含料替換 <small>（不加價、不退差價）</small></label>
    <div class="option-row" id="replacementOptions"></div>`;
  toppingGroup.parentNode.insertBefore(group, toppingGroup);
  return group;
}

function renderReplacementChips() {
  const group = ensureReplacementGroup();
  if (!group) return;

  const originalIndex = currentItem?.builtInTopping;
  const canReplace = Number.isInteger(originalIndex);
  group.style.display = canReplace ? 'block' : 'none';
  if (!canReplace) return;

  const el = document.getElementById('replacementOptions');
  const originalLabel = currentItem.builtInToppingLabel || TOPPINGS[originalIndex].label;
  const options = [{ index: null, label: `保留${originalLabel}` }]
    .concat(TOPPINGS
      .map((t, index) => ({ index, label: `換${t.label}` }))
      .filter(option => option.index !== originalIndex));

  el.innerHTML = '';
  options.forEach(option => {
    const chip = document.createElement('span');
    chip.className = 'opt-chip replacement' + (selectedBuiltInTopping === option.index ? ' selected' : '');
    chip.textContent = option.label;
    chip.addEventListener('click', () => {
      selectedBuiltInTopping = option.index;
      renderReplacementChips();
      updateHotPowderWarning();
      updateModalTotal();
    });
    el.appendChild(chip);
  });
}

function getReplacementText(item) {
  if (!item || selectedBuiltInTopping === null) return '';
  const originalLabel = item.builtInToppingLabel || TOPPINGS[item.builtInTopping]?.label;
  const replacementLabel = TOPPINGS[selectedBuiltInTopping]?.label;
  return originalLabel && replacementLabel ? `${originalLabel}換${replacementLabel}` : '';
}

function getDrinkMeta(item) {
  const drinkId = Number(item.drinkId || 0);
  let cat = MENU.find(c => c.items.some(i => i.id === drinkId));
  let menuItem = cat ? cat.items.find(i => i.id === drinkId) : null;

  if (!menuItem) {
    cat = MENU.find(c => c.items.some(i => i.name === item.name));
    menuItem = cat ? cat.items.find(i => i.name === item.name) : null;
  }

  return {
    id: menuItem?.id || drinkId || null,
    theme: item.theme || cat?.theme || 'brown',
  };
}

function calcEstKcal() {
  if (!currentItem) return null;
  const item = currentItem;
  if (item.kcal == null || selectedToppings.some(i => TOPPINGS[i].kcal == null)
      || (selectedBuiltInTopping !== null && TOPPINGS[selectedBuiltInTopping]?.kcal == null)) return null;
  const baseKcal = getItemBaseKcal(item);

  let sugarRatio = 1.0;
  if (!item.fixedSweetIce && !item.fixedSugar) {
    const ratios = item.limitedSugar ? SUGAR_RATIOS_LIMITED : SUGAR_RATIOS;
    sugarRatio = ratios[selectedSugar] ?? 1.0;
  }

  const builtIn = item.builtInKcal || 0;
  const replacementKcal = selectedBuiltInTopping === null
    ? builtIn
    : (TOPPINGS[selectedBuiltInTopping]?.kcal ?? builtIn);
  const inherentSweet = item.inherentSweetKcal || 0;
  const originalFixedKcal = baseKcal + builtIn + inherentSweet;
  const fixedKcal = baseKcal + replacementKcal + inherentSweet;
  const adjustableKcal = Math.max(item.kcal - originalFixedKcal, 0);
  const drinkKcal = fixedKcal + adjustableKcal * sugarRatio;

  let toppingKcal = 0;
  if (selectedHalved && selectedToppings.length === 2) {
    toppingKcal = (TOPPINGS[selectedToppings[0]].kcal + TOPPINGS[selectedToppings[1]].kcal) / 2;
  } else {
    toppingKcal = selectedToppings.reduce((s, i) => s + TOPPINGS[i].kcal, 0);
  }

  return Math.round((drinkKcal + toppingKcal) / 10) * 10;
}

function calcItemPrice() {
  if (!currentItem) return 0;
  return (currentItem.price + calcToppingExtra()) * qty;
}

function updateModalTotal() {
  document.getElementById('modalTotalPrice').textContent = `$${calcItemPrice()}`;
  const kcal = calcEstKcal();
  const el = document.getElementById('modalKcalEst');
  if (el) el.textContent = kcal !== null ? `約 ${kcal} kcal` : '';
}

document.getElementById('qtyMinus').addEventListener('click', () => {
  if (qty > 1) { qty--; document.getElementById('qtyDisplay').textContent = qty; updateModalTotal(); }
});
document.getElementById('qtyPlus').addEventListener('click', () => {
  qty++; document.getElementById('qtyDisplay').textContent = qty; updateModalTotal();
});
closeModal.addEventListener('click', closeCustomModal);
customModal.addEventListener('click', e => { if (e.target === customModal) closeCustomModal(); });

// ===== 加入購物車 =====
document.getElementById('addToCartBtn').addEventListener('click', () => {
  const item   = currentItem;
  const sugars = item.limitedSugar ? SUGARS_LIMITED : SUGARS_FULL;
  const opts   = [];

  if (item.fixedSweetIce) {
    opts.push('甜度/冰量固定');
  } else {
    opts.push(item.fixedSugar ? '甜度固定' : sugars[selectedSugar]);
    if (selectedHot || item.hotOnly) {
      opts.push('熱飲');
    } else {
      if (!item.fixedIce) opts.push(ICES[selectedIce]);
      if (item.fixedIce) opts.push('冰量固定');
    }
  }
  if (item.hasPeppercorn) opts.push(PEPPERCORN[selectedPeppercorn] + '麻');
  if (selectedAddAcid)    opts.push('加酸');
  if (selectedThickenTea) opts.push('茶加厚');
  if (selectedNoCaff)     opts.push('無咖啡因');
  const replacementText = getReplacementText(item);
  if (replacementText) opts.push(replacementText);

  const toppingExtra = calcToppingExtra();
  const toppingLabels = selectedToppings.map(i => TOPPINGS[i].label);
  if (selectedHalved && selectedToppings.length === 2) toppingLabels.push('各半');

  cart.push({
    id: Date.now(),
    drinkId: item.id,
    name: item.name,
    emoji: item.emoji,
    opts,
    toppings: toppingLabels,
    qty,
    unitPrice: item.price + toppingExtra,
    totalPrice: calcItemPrice(),
  });

  saveCart();
  updateCartBadge();
  closeCustomModal();
  showAddToCartFeedback(item, opts, toppingLabels, qty);
  cartBtn.style.transform = 'scale(1.18)';
  setTimeout(() => { cartBtn.style.transform = ''; }, 200);
});

// ===== 購物車 =====
cartBtn.addEventListener('click', openCart);
closeCart.addEventListener('click', closeCartPanel);
overlay.addEventListener('click', closeCartPanel);

function openCart() {
  document.querySelector('.cart-feedback')?.remove();
  renderCart();
  cartPanel.classList.add('open');
  overlay.classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeCartPanel() {
  cartPanel.classList.remove('open');
  overlay.classList.remove('show');
  document.body.style.overflow = '';
}

function updateCartBadge() {
  const n = cart.reduce((s, i) => s + i.qty, 0);
  cartBadge.textContent = n;
  cartBadge.classList.remove('bounce');
  void cartBadge.offsetWidth;
  cartBadge.classList.add('bounce');
  updateStickyBar();
}

async function updateGroupBadge() {
  try {
    const snap = await db.ref(`orders/${GROUP_ID}/${getTodayKey()}`).get();
    const badge = document.getElementById('groupBadge');
    if (!badge) return;
    if (!snap.exists()) { badge.style.display = 'none'; return; }
    const orders = Object.values(snap.val());
    const cups = orders.reduce((s, o) => s + (toArr(o.items).reduce((ss, i) => ss + (i.qty || 1), 0)), 0);
    if (cups > 0) {
      badge.textContent = cups;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  } catch(e) { /* ignore */ }
}

function updateGroupBadgeFromOrders(orders) {
  const badge = document.getElementById('groupBadge');
  if (!badge) return;

  const cups = toArr(orders).reduce((s, o) => (
    s + toArr(o.items).reduce((ss, i) => ss + (i.qty || 1), 0)
  ), 0);

  if (cups > 0) {
    badge.textContent = cups;
    badge.style.display = 'flex';
  } else {
    badge.style.display = 'none';
  }
}

function updateStickyBar() {
  const stickyBar = document.getElementById('stickyBar');
  const n = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.totalPrice, 0);
  if (n > 0) {
    stickyBar.classList.add('show');
    document.getElementById('stickyBadge').textContent = n;
    document.getElementById('stickyCups').textContent = `${n} 杯・合計`;
    document.getElementById('stickyTotal').textContent = total;
  } else {
    stickyBar.classList.remove('show');
  }
}

async function fetchHistory() {
  try {
    const snap = await db.ref(`history/${GROUP_ID}`).get();
    if (!snap.exists()) return [];
    return Object.values(snap.val())
      .map(entry => ({
        ...entry,
        items: toArr(entry.items).map(item => ({
          ...item,
          opts:     toArr(item.opts),
          toppings: toArr(item.toppings),
        }))
      }))
      .sort((a, b) => b.timestamp - a.timestamp);
  } catch(e) { return []; }
}

async function renderCart() {
  const countEl = document.getElementById('cartHeaderCount');
  if (countEl) countEl.textContent = `· ${cart.reduce((s,i)=>s+i.qty,0)} items`;

  if (cart.length === 0) {
    cartBody.innerHTML = `
      <div class="cart-empty-block">
        <div class="cart-empty-kanji">空</div>
        <div class="cart-empty-zh">茶籃尚未有茶</div>
        <div class="cart-empty-en">your basket is empty</div>
        <button class="cart-pick-btn" id="cartPickBtn">選一杯茶 →</button>
      </div>`;
    document.getElementById('cartPickBtn').addEventListener('click', () => {
      cartPanel.classList.remove('open');
      overlay.classList.remove('show');
      document.body.style.overflow = '';
    });
    cartFooter.style.display = 'none';
    return;
  }
  cartBody.innerHTML = '';
  cart.forEach(item => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    const detail = [...item.opts, ...(item.toppings.length ? ['加：' + item.toppings.join('、')] : [])].join(' · ');
    const drinkId = item.drinkId || item.id;
    const cat = MENU.find(c => c.items.some(i => i.id === drinkId));
    const prefix = cat ? (SERIES_PREFIX[cat.series] || 'X') : 'X';
    const idx = cat ? cat.items.findIndex(i => i.id === drinkId) + 1 : 0;
    const code = `${prefix}·${String(idx).padStart(2, '0')}`;
    const itemTheme = item.theme || (cat && cat.theme) || 'brown';
    div.innerHTML = `
      <div class="cart-item-cup">
        ${cupSvg(itemTheme, item.drinkId || item.id, item)}
      </div>
      <div class="cart-item-info">
        <div class="cart-item-code">${code}</div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-opts">${detail}</div>
        <div class="cart-item-qty">
          <button class="qty-sm-btn" data-id="${item.id}" data-delta="-1">－</button>
          <span class="qty-sm-val">${item.qty}</span>
          <button class="qty-sm-btn" data-id="${item.id}" data-delta="1">＋</button>
        </div>
      </div>
      <div class="cart-item-right">
        <button class="remove-btn" data-id="${item.id}">✕</button>
        <span class="cart-item-price">${item.totalPrice}</span>
      </div>`;
    cartBody.appendChild(div);
  });
  cartBody.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      cart = cart.filter(i => i.id !== Number(btn.dataset.id));
      saveCart();
      updateCartBadge();
      renderCart();
    });
  });
  cartBody.querySelectorAll('.qty-sm-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const delta = Number(btn.dataset.delta);
      const idx = cart.findIndex(i => i.id === id);
      if (idx === -1) return;
      cart[idx].qty = Math.max(1, cart[idx].qty + delta);
      cart[idx].totalPrice = cart[idx].unitPrice * cart[idx].qty;
      saveCart();
      updateCartBadge();
      renderCart();
    });
  });
  cartTotalEl.textContent = cart.reduce((s, i) => s + i.totalPrice, 0);
  cartFooter.style.display = 'block';
}

async function reorderLast() {
  const history = await fetchHistory();
  if (history.length === 0) return;
  cart = history[0].items.map(item => ({ ...item, id: Date.now() + Math.random() }));
  saveCart();
  updateCartBadge();
}

// ===== 產生訂單文字 =====
function buildOrderText(name) {
  const total = cart.reduce((s, i) => s + i.totalPrice, 0);
  const cups  = cart.reduce((s, i) => s + i.qty, 0);
  const lines = [
    `☀️ 一沐日｜${name} 的訂單`,
    `─────────────`,
  ];
  cart.forEach((item, idx) => {
    const detail = [...item.opts, ...(item.toppings.length ? ['加：' + item.toppings.join('、')] : [])].join('・');
    lines.push(`${idx + 1}. ${item.name} × ${item.qty}　$${item.totalPrice}`);
    lines.push(`   ${detail}`);
  });
  lines.push(`─────────────`);
  lines.push(`共 ${cups} 杯｜合計 $${total}`);
  return lines.join('\n');
}

// ===== 送出訂單 =====
checkoutBtn.addEventListener('click', async () => {
  if (cart.length === 0) return;

  const name = nameInput.value.trim() || (lineProfile ? lineProfile.displayName : '匿名');

  const total = cart.reduce((s, i) => s + i.totalPrice, 0);
  const cartSnapshot = [...cart];

  try {
    await submitToFirebase(name, cartSnapshot, total);
  } catch(e) {
    console.warn('Firebase:', e);
    showToast(guestMode ? '儲存失敗，請檢查瀏覽器儲存空間' : '訂單送出失敗，請檢查網路後再試', 'error');
    return;
  }

  document.getElementById('successName').textContent = `${name} 的訂單`;
  document.getElementById('successItems').innerHTML = cartSnapshot
    .map(i => `<div class="success-item"><span>${escapeHtml(i.name)} × ${i.qty}</span><span>$${i.totalPrice}</span></div>`)
    .join('');

  cart = [];
  saveCart();
  updateCartBadge();
  updateGroupBadge();
  closeCartPanel();
  successModal.classList.add('open');
});


closeSuccess.addEventListener('click', () => successModal.classList.remove('open'));
successModal.addEventListener('click', e => { if (e.target === successModal) successModal.classList.remove('open'); });

// ===== 歷史訂單 =====
let historyCache = [];

function formatDate(ts) {
  const d   = new Date(ts);
  const now = new Date();
  const hm  = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  const dayDiff = Math.floor((now - d) / 86400000);
  const weekDays = ['日','一','二','三','四','五','六'];
  let prefix;
  if (dayDiff === 0)      prefix = '今日';
  else if (dayDiff === 1) prefix = '昨日';
  else if (dayDiff < 7)  prefix = `週${weekDays[d.getDay()]}`;
  else                   prefix = `${d.getMonth()+1}/${d.getDate()}`;
  return `${prefix} ${hm}`;
}

function parseHistoryTextGroups(text) {
  const groups = [];
  let currentGroup = null;
  let currentItem = null;

  String(text || '').split('\n').forEach(rawLine => {
    const line = rawLine.trim();
    if (!line || line.includes('────') || line.startsWith('共 ')) return;

    const personMatch = line.match(/^【(.+)】$/);
    if (personMatch) {
      currentGroup = { name: personMatch[1].trim() || '匿名', items: [] };
      groups.push(currentGroup);
      currentItem = null;
      return;
    }

    const itemMatch = line.match(/^\d+\.\s+(.+?)\s+×\s*(\d+)\s+[$＄]\s*(\d+)/);
    if (itemMatch && currentGroup) {
      currentItem = {
        name: itemMatch[1].trim(),
        qty: Number(itemMatch[2]) || 1,
        totalPrice: Number(itemMatch[3]) || 0,
        opts: [],
        toppings: [],
      };
      currentGroup.items.push(currentItem);
      return;
    }

    if (currentItem) currentItem.opts = [line];
  });

  return groups.filter(group => group.items.length > 0);
}

function historyPeople(order) {
  const textPeople = String(order.text || '')
    .split('\n')
    .map(line => line.match(/^【(.+)】$/)?.[1])
    .filter(Boolean);
  const itemPeople = toArr(order.items)
    .map(item => item.customerName)
    .filter(Boolean);
  const people = [...toArr(order.people), ...textPeople, ...itemPeople]
    .map(name => String(name || '').trim())
    .filter(Boolean)
    .filter((name, idx, arr) => arr.indexOf(name) === idx);

  if (people.length > 0) return people;

  return [String(order.name || '匿名').trim() || '匿名'];
}

function historyGroups(order) {
  const items = toArr(order.items);

  if (items.some(item => item.customerName)) {
    const groups = [];
    items.forEach(item => {
      const name = String(item.customerName || '匿名').trim() || '匿名';
      let group = groups.find(g => g.name === name);
      if (!group) {
        group = { name, items: [] };
        groups.push(group);
      }
      group.items.push(item);
    });
    return groups;
  }

  const parsedGroups = parseHistoryTextGroups(order.text);
  if (parsedGroups.length > 0) return parsedGroups;

  return [{ name: String(order.name || '匿名').trim() || '匿名', items }];
}

historyBtn.addEventListener('click', async () => {
  historyModal.classList.add('open');
  document.body.style.overflow = 'hidden';
  const body = document.getElementById('historyBody');
  body.innerHTML = `<div style="padding:16px;display:flex;flex-direction:column;gap:12px">
    ${[1,2,3].map(()=>`<div><div class="skeleton-line medium"></div><div class="skeleton-line short"></div></div>`).join('')}
  </div>`;

  try {
    const snap = await db.ref(`history/${GROUP_ID}`).get();
    if (!snap.exists()) {
      body.innerHTML = '<p class="empty-hint">還沒有歷史訂單</p>';
      return;
    }
    // 和 loadTodayOrders 一樣：把 Firebase object 全部轉回 array
    historyCache = Object.values(snap.val())
      .map(entry => ({
        ...entry,
        items: toArr(entry.items).map(item => ({
          ...item,
          opts:     toArr(item.opts),
          toppings: toArr(item.toppings),
        }))
      }))
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 50);

    body.innerHTML = '';
    historyCache.forEach((order, idx) => {
      const div = document.createElement('div');
      div.className = 'history-item';
      const orderNum = `#M${String(241 - idx).padStart(3,'0')}`;
      const groups = historyGroups(order);
      const itemsHtml = groups.map(group => {
        const groupTotal = group.items.reduce((sum, i) => sum + (Number(i.totalPrice) || 0), 0);
        const groupCups = group.items.reduce((sum, i) => sum + (Number(i.qty) || 1), 0);
        const drinksHtml = group.items.map(i => {
          const opts = [...toArr(i.opts), ...(toArr(i.toppings).length ? [toArr(i.toppings).join('・')] : [])].join('・');
          const drinkMeta = getDrinkMeta(i);
          return `
            <div class="history-drink">
              <div class="history-drink-mark">
                <div class="history-cup">${cupSvg(drinkMeta.theme, drinkMeta.id, i)}</div>
                <span class="history-qty">×${i.qty || 1}</span>
              </div>
              <div class="history-drink-info">
                <span class="history-drink-name">${escapeHtml(i.name)}</span>
                ${opts ? `<div class="history-opts">${escapeHtml(opts)}</div>` : ''}
              </div>
              <span class="history-drink-price">$${i.totalPrice || 0}</span>
            </div>`;
        }).join('');

        return `
          <div class="history-person-group">
            <div class="history-person-row">
              <span class="history-person-stamp">${escapeHtml(group.name.charAt(0) || '?')}</span>
              <span class="history-person-name">${escapeHtml(group.name)}</span>
              <span class="history-person-summary">${groupCups} 杯 · NT$ ${groupTotal}</span>
            </div>
            ${drinksHtml}
          </div>`;
      }).join('');
      const people = historyPeople(order);
      const personLabel = `點餐人 ${people.length} 位`;
      div.innerHTML = `
        <div class="history-header">
          <div class="history-header-left">
            <span class="history-order-num">${orderNum}</span>
            <span class="history-date">${formatDate(order.timestamp)}</span>
            <span class="history-person">${escapeHtml(personLabel)}</span>
          </div>
          <span class="history-total">NT$ ${order.total}</span>
        </div>
        <div class="history-items">${itemsHtml}</div>
        <div class="history-actions">
          <button class="history-btn history-reorder" data-idx="${idx}">再來一單</button>
        </div>
      `;
      body.appendChild(div);
    });

    body.querySelectorAll('.history-reorder').forEach(btn => {
      btn.addEventListener('click', () => {
        const order = historyCache[Number(btn.dataset.idx)];
        cart = order.items.map(item => ({ ...item, id: Date.now() + Math.random() }));
        saveCart();
        updateCartBadge();
        historyModal.classList.remove('open');
        document.body.style.overflow = '';
        openCart();
      });
    });

  } catch(e) {
    body.innerHTML = `<p style="text-align:center;color:#c0392b;padding:30px">載入失敗：${e.message}</p>`;
  }
});

document.getElementById('closeHistory').addEventListener('click', () => {
  historyModal.classList.remove('open');
  document.body.style.overflow = '';
});
historyModal.addEventListener('click', e => {
  if (e.target === historyModal) { historyModal.classList.remove('open'); document.body.style.overflow = ''; }
});

// ===== 今日團購 =====
let groupOrders = [];

// ===== 今日團購：群組備註（Firebase 同步） =====
// 需求：同一個 GROUP_ID + 同一天，跨裝置看到相同的備註文字。
function groupMetaPath() {
  return `group_meta/${GROUP_ID}/${getTodayKey()}`;
}

let groupMetaRef = null;
let groupMetaValueHandler = null;
let subtitleSaveTimer = null;
let suppressRemoteSubtitleUntil = 0;

async function loadGroupSubtitleOnce() {
  if (!groupSubtitleInput) return;
  try {
    const snap = await db.ref(groupMetaPath()).get();
    const val = snap.exists() ? snap.val() : null;
    const remoteSubtitle = (val && typeof val.subtitle === 'string') ? val.subtitle : '';
    // 不覆蓋使用者正在輸入的內容
    if (document.activeElement === groupSubtitleInput) return;
    if ((groupSubtitleInput.value || '').trim() === (remoteSubtitle || '').trim()) return;
    groupSubtitleInput.value = remoteSubtitle || '';
  } catch (e) {
    console.warn('group subtitle load failed:', e);
  }
}

function startGroupSubtitleSync() {
  if (!groupSubtitleInput) return;
  if (guestMode) {
    loadGroupSubtitleOnce();
    return;
  }
  if (groupMetaRef) return; // already listening

  groupMetaRef = db.ref(groupMetaPath());
  loadGroupSubtitleOnce();

  groupMetaValueHandler = snap => {
    const now = Date.now();
    if (now < suppressRemoteSubtitleUntil) return;

    const val = snap.exists() ? snap.val() : null;
    const remoteSubtitle = (val && typeof val.subtitle === 'string') ? val.subtitle : '';

    // 避免在輸入時被遠端覆蓋
    if (document.activeElement === groupSubtitleInput) return;
    if ((groupSubtitleInput.value || '').trim() === (remoteSubtitle || '').trim()) return;

    groupSubtitleInput.value = remoteSubtitle || '';
  };

  groupMetaRef.on('value', groupMetaValueHandler);
}

function stopGroupSubtitleSync() {
  if (!groupMetaRef) return;
  if (groupMetaValueHandler) groupMetaRef.off('value', groupMetaValueHandler);
  groupMetaRef = null;
  groupMetaValueHandler = null;
  if (subtitleSaveTimer) {
    clearTimeout(subtitleSaveTimer);
    subtitleSaveTimer = null;
  }
}

function queueSaveGroupSubtitle() {
  if (!groupSubtitleInput) return;
  const subtitle = (groupSubtitleInput.value || '').trim();

  if (subtitleSaveTimer) clearTimeout(subtitleSaveTimer);
  subtitleSaveTimer = setTimeout(async () => {
    subtitleSaveTimer = null;
    try {
      await db.ref(groupMetaPath()).update({ subtitle, updatedAt: Date.now() });
    } catch (e) {
      console.warn('group subtitle save failed:', e);
    }
  }, 350);
}

if (groupSubtitleInput) {
  groupSubtitleInput.addEventListener('input', () => {
    // 本地輸入後短時間內忽略遠端推送，避免「打字被跳動」
    suppressRemoteSubtitleUntil = Date.now() + 1200;
    queueSaveGroupSubtitle();
  });
  groupSubtitleInput.addEventListener('blur', () => {
    // 離開欄位時再補一次保存，確保最後字元有寫入
    queueSaveGroupSubtitle();
    suppressRemoteSubtitleUntil = 0;
  });
}

function closeGroupModal() {
  groupModal.classList.remove('open');
  document.body.style.overflow = '';
  stopGroupSubtitleSync();
}

groupBtn.addEventListener('click', async () => {
  groupModal.classList.add('open');
  document.body.style.overflow = 'hidden';
  startGroupSubtitleSync();
  const body = document.getElementById('groupBody');
  body.innerHTML = `<div style="padding:16px;display:flex;flex-direction:column;gap:12px">
    ${[1,2,3].map(()=>`<div><div class="skeleton-line medium"></div><div class="skeleton-line short"></div></div>`).join('')}
  </div>`;
  try {
    groupOrders = await loadTodayOrders();
    renderGroupOrders();
  } catch(e) {
    body.innerHTML = `<p style="text-align:center;color:#c0392b;padding:30px">載入失敗：${e.message}</p>`;
  }
});

document.getElementById('closeGroup').addEventListener('click', () => {
  closeGroupModal();
});
groupModal.addEventListener('click', e => {
  if (e.target === groupModal) closeGroupModal();
});

function renderGroupOrders() {
  const body    = document.getElementById('groupBody');
  const footer  = document.getElementById('groupFooter');
  const totalEl = document.getElementById('groupFooterTotal');

  const activeOrders = groupOrders.filter(o => o.items.length > 0);

  if (activeOrders.length === 0) {
    body.innerHTML = '<p class="empty-hint">今天還沒有人點餐</p>';
    footer.style.display = 'none';
    return;
  }

  footer.style.display = '';
  let totalCups = 0, totalPrice = 0;

  // 先算總計
  activeOrders.forEach(order => {
    order.items.forEach(item => { totalCups += item.qty; totalPrice += item.totalPrice; });
  });

  // 統計列
  let html = `<div class="group-stats">
    <div class="group-stat-cell">
      <div class="group-stat-label">人數<br><span class="group-stat-en">people</span></div>
      <div class="group-stat-val">${activeOrders.length}</div>
    </div>
    <div class="group-stat-cell">
      <div class="group-stat-label">杯數<br><span class="group-stat-en">cups</span></div>
      <div class="group-stat-val">${totalCups}</div>
    </div>
    <div class="group-stat-cell accent">
      <div class="group-stat-label">合計<br><span class="group-stat-en">total</span></div>
      <div class="group-stat-val accent">NT$${totalPrice}</div>
    </div>
  </div>`;

  // 每人方格
  activeOrders.forEach(order => {
    const name = order.name || '匿名';
    const firstChar = name.charAt(0);
    const orderCups  = order.items.reduce((s, i) => s + i.qty, 0);
    const orderTotal = order.items.reduce((s, i) => s + i.totalPrice, 0);
    html += `<div class="group-person">
      <div class="group-person-header">
        <div class="group-person-stamp">${escapeHtml(firstChar)}</div>
        <div class="group-person-meta">
          <span class="group-person-name">${escapeHtml(name)}</span>
          <span class="group-person-cups">${orderCups} cups</span>
        </div>
        <span class="group-person-subtotal">NT$ ${orderTotal}</span>
      </div>`;
    order.items.forEach(item => {
      const detail = [...item.opts, ...(item.toppings.length ? [item.toppings.join('・')] : [])].join('・');
      const drinkMeta = getDrinkMeta(item);
      html += `
        <div class="group-item">
          <div class="group-item-mark">
            <div class="group-cup">${cupSvg(drinkMeta.theme, drinkMeta.id, item)}</div>
            <span class="group-item-qty-badge">×${item.qty}</span>
          </div>
          <div class="group-item-info">
            <div class="group-item-name">${escapeHtml(item.name)}</div>
            <div class="group-item-opts">${escapeHtml(detail)}</div>
          </div>
          <span class="group-item-price">$${item.totalPrice}</span>
          <button class="group-del-btn" data-fbkey="${order._fbKey}" data-idx="${item._itemIdx}">✕</button>
        </div>`;
    });
    html += `</div>`;
  });

  body.innerHTML = html;
  if (totalEl) totalEl.textContent = `NT$ ${totalPrice}`;

  // 刪除按鈕：真正從 Firebase 刪除
  body.querySelectorAll('.group-del-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const fbKey   = btn.dataset.fbkey;
      const itemIdx = Number(btn.dataset.idx);

      // 找到對應的 order，等 Firebase 成功後再更新本地畫面
      const order = groupOrders.find(o => o._fbKey === fbKey);
      if (!order) return;

      const nextItems = order.items.filter(i => i._itemIdx !== itemIdx);

      try {
        if (nextItems.length === 0) {
          await db.ref(`orders/${GROUP_ID}/${getTodayKey()}/${fbKey}`).remove();
          groupOrders = groupOrders.filter(o => o._fbKey !== fbKey);
        } else {
          const cleanItems = nextItems.map(({ _itemIdx, ...rest }) => rest);
          const newTotal   = nextItems.reduce((s, i) => s + i.totalPrice, 0);
          await db.ref(`orders/${GROUP_ID}/${getTodayKey()}/${fbKey}`).update({ items: cleanItems, total: newTotal });
          order.items = nextItems;
          order.total = newTotal;
        }
      } catch(e) {
        console.warn('刪除失敗:', e);
        showToast('刪除失敗，請稍後再試', 'error');
        return;
      }

      renderGroupOrders();
      updateGroupBadgeFromOrders(groupOrders);
    });
  });
}

function buildGroupText() {
  const activeOrders = groupOrders.filter(o => o.items.length > 0);
  const d       = new Date();
  const dateStr = `${d.getMonth()+1}/${d.getDate()}`;
  const subtitle = (document.getElementById('groupSubtitle')?.value || '').trim();
  const lines   = [`☀️ 一沐日｜${dateStr} 眾人茶單`, subtitle ? subtitle : '', `─────────────`].filter(Boolean);

  activeOrders.forEach(order => {
    lines.push(`【${order.name}】`);
    order.items.forEach((item, idx) => {
      const detail = [...item.opts, ...(item.toppings.length ? ['加：'+item.toppings.join('、')] : [])].join('・');
      lines.push(`${idx+1}. ${item.name} × ${item.qty}　$${item.totalPrice}`);
      if (detail) lines.push(`   ${detail}`);
    });
  });

  lines.push(`─────────────`);
  let totalCups = 0, totalPrice = 0;
  activeOrders.forEach(order => {
    order.items.forEach(item => {
      totalCups  += item.qty;
      totalPrice += item.totalPrice;
    });
  });
  lines.push(`共 ${totalCups} 杯・合計 $${totalPrice}`);
  return lines.join('\n');
}


let pendingGroupSummary = null;

async function finalizePendingGroupSummary() {
  if (!pendingGroupSummary || pendingGroupSummary.finalized) return true;

  const summary = pendingGroupSummary;
  summary.finalized = true;

  try {
    await db.ref(`history/${GROUP_ID}`).push({
      timestamp: Date.now(),
      name: '團購匯總',
      items: summary.items,
      total: summary.totalPrice,
      text: summary.text,
      people: summary.people,
    });
  } catch(e) {
    summary.finalized = false;
    showToast('⚠️ 歷史儲存失敗：' + e.message, 'error');
    return false;
  }

  try { await db.ref(`orders/${GROUP_ID}/${getTodayKey()}`).remove(); } catch(e) {}
  try { await db.ref(groupMetaPath()).remove(); } catch(e) {}
  groupOrders = [];
  pendingGroupSummary = null;
  updateGroupBadge();
  return true;
}

document.getElementById('sendGroupBtn').addEventListener('click', async () => {
  try {
    groupOrders = await loadTodayOrders();
    renderGroupOrders();
  } catch(e) {
    showToast('眾人茶單重新整理失敗，請再試一次', 'error');
    return;
  }

  const activeOrders = groupOrders.filter(o => o.items.length > 0);
  if (activeOrders.length === 0) return;
  const text = buildGroupText();

  pendingGroupSummary = {
    finalized: false,
    text,
    totalPrice: activeOrders.reduce((s, o) => s + o.total, 0),
    people: activeOrders.map(o => o.name || '匿名'),
    items: activeOrders.flatMap(o => o.items.map(({ _itemIdx, ...rest }) => ({
      ...rest,
      customerName: o.name || '匿名',
    }))),
  };

  closeGroupModal();

  // 顯示複製 modal
  document.getElementById('copyText').value = text;
  document.getElementById('manualFinalizeBtn').style.display = 'none';
  document.getElementById('copyModal').classList.add('open');
});

// ===== 複製 Modal =====
document.getElementById('closeCopyModal').addEventListener('click', () => {
  document.getElementById('copyModal').classList.remove('open');
  document.body.style.overflow = '';
});

document.getElementById('doCopyBtn').addEventListener('click', async () => {
  const text = document.getElementById('copyText').value;
  try {
    await navigator.clipboard.writeText(text);
    const finalized = await finalizePendingGroupSummary();
    if (finalized) showToast('✅ 已複製！請貼給店家');
  } catch(e) {
    // fallback：選取 textarea 讓使用者手動複製
    const ta = document.getElementById('copyText');
    ta.select(); ta.setSelectionRange(0, text.length);
    document.getElementById('manualFinalizeBtn').style.display = 'block';
    showToast('請手動複製後按「完成茶單」', 'error');
  }
});

document.getElementById('manualFinalizeBtn').addEventListener('click', async () => {
  const finalized = await finalizePendingGroupSummary();
  if (finalized) {
    document.getElementById('manualFinalizeBtn').style.display = 'none';
    showToast('✅ 已完成茶單，請貼給店家');
  }
});

// ===== LINE LIFF 初始化 =====
async function initLiff() {
  try {
    await liff.init({ liffId: LIFF_ID });
    if (!liff.isLoggedIn()) { liff.login(); return; }
    isInLiff = liff.isInClient();
    lineProfile = await liff.getProfile();
    document.getElementById('lineUserName').textContent = `· ${lineProfile.displayName} ·`;
    nameInput.value = lineProfile.displayName;
    nameRow.style.display = 'flex';
  } catch (e) {
    console.warn('LIFF 初始化失敗，改為瀏覽器模式', e);
    nameRow.style.display = 'flex';
  }
}

// ===== Sticky Bar =====
document.getElementById('stickyCheckout').addEventListener('click', () => {
  openCart();
});
document.getElementById('stickyCartIcon').addEventListener('click', () => {
  openCart();
});

// ===== 啟動 =====
buildMenu();
updateCartBadge();
updateGroupBadge();
if (guestMode) nameRow.style.display = 'flex';
else initLiff();
