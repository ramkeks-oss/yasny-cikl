/* ============================================================
   Ясный цикл — женский календарь
   Чистый JS, без зависимостей и сетевых запросов.
   Данные: localStorage (ключ faza.cycle.v1, оставлен для совместимости).
   ============================================================ */
'use strict';

/* ---------- Константы ---------- */

const STORAGE_KEY = 'faza.cycle.v1';
const LAST_NOTIFY_KEY = 'faza.lastNotified';
const PROFILE_COLORS = ['#9e3f61', '#4f7a63', '#ae7c1f', '#6e5189', '#4f6b93', '#b65c43'];

const MOODS = [
  { id: 'calm', label: 'Спокойно', color: '#4f7a63' },
  { id: 'joy', label: 'Радостно', color: '#ac7a1b' },
  { id: 'energy', label: 'Энергично', color: '#a84465' },
  { id: 'sensitive', label: 'Чувствительно', color: '#7658a1' },
  { id: 'irritable', label: 'Раздражительно', color: '#ad573f' },
  { id: 'anxious', label: 'Тревожно', color: '#536694' },
  { id: 'sad', label: 'Грустно', color: '#5b6b82' },
  { id: 'tired', label: 'Устало', color: '#786b60' },
];
const MOOD_MAP = Object.fromEntries(MOODS.map(m => [m.id, m]));

const SYMPTOMS = [
  'Спазмы',
  'Тянущая боль внизу живота',
  'Головная боль',
  'Мигрень',
  'Вздутие',
  'Усталость',
  'Чувствительность груди',
  'Акне',
  'Тошнота',
  'Тяга к сладкому',
  'Бессонница',
  'Боль в спине',
  'Ломота в теле',
  'Сонливость',
];
const QUICK_SYMPTOMS = ['Спазмы', 'Головная боль', 'Вздутие', 'Усталость'];

const FLOW_LABEL = { 1: 'Слабые', 2: 'Средние', 3: 'Обильные' };
const PAIN_LABELS = ['Нет боли', 'Лёгкая', 'Умеренная', 'Заметная', 'Сильная', 'Очень сильная'];
const ENERGY_LABELS = ['Не отмечала', 'Сил нет', 'Мало сил', 'Средне', 'Много сил', 'Отличная энергия'];

const PHASES = {
  menstruation: {
    name: 'Менструация',
    color: 'var(--berry)',
    soft: 'var(--berry-soft)',
    desc: 'Уровень гормонов низкий, тело обновляется. В эти дни полезны тепло, отдых и больше воды.',
    tips: [
      ['Тепло', 'Грелка или тёплый душ помогают при спазмах.'],
      ['Железо', 'Добавьте в рацион мясо, бобовые и зелень.'],
      ['Щадящий ритм', 'Больше сна и спокойная нагрузка.'],
    ],
  },
  follicular: {
    name: 'Фолликулярная фаза',
    color: 'var(--sage)',
    soft: 'var(--sage-soft)',
    desc: 'Эстроген растёт: сил и энергии обычно становится больше. Хорошее время для новых дел, встреч и спорта.',
    tips: [
      ['Планы', 'Беритесь за важные задачи и проекты.'],
      ['Активность', 'Силовая нагрузка и прогулки даются легче.'],
      ['Питание', 'Белок, зелень и яркие овощи.'],
    ],
  },
  fertile: {
    name: 'Фертильное окно',
    color: 'var(--gold)',
    soft: 'var(--gold-soft)',
    desc: 'Дни с повышенной вероятностью зачатия перед овуляцией. Энергии часто больше, а либидо может расти.',
    tips: [
      ['Внимание', 'Если беременность не в планах — есть смысл подстраховаться.'],
      ['Наблюдение', 'Отметьте выделения и самочувствие в дневнике.'],
      ['Движение', 'Хорошее время для активностей.'],
    ],
  },
  ovulation: {
    name: 'Овуляция',
    color: 'var(--gold)',
    soft: 'var(--gold-soft)',
    desc: 'Пик фертильности: вероятность зачатия выше всего. Многие замечают больше энергии и хорошее настроение.',
    tips: [
      ['Планирование', 'Если хотите ребёнка — самые подходящие дни.'],
      ['Бережность', 'Если нет — обсудите защиту заранее.'],
      ['Тело', 'Возможны лёгкие тянущие ощущения.'],
    ],
  },
  luteal: {
    name: 'Лютеиновая фаза',
    color: 'var(--plum)',
    soft: 'var(--plum-soft)',
    desc: 'Прогестерон растёт. Ближе к концу цикла возможны усталость, перепады настроения и аппетит — это нормально.',
    tips: [
      ['Сон', 'Ложитесь пораньше и берегите режим.'],
      ['Поддержка', 'Магний, орехи, тёплые напитки.'],
      ['Темп', 'Меньше кофеина и спешки.'],
    ],
  },
};

const LOGO_MARK = `<svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
  <circle cx="50" cy="50" r="32.5" stroke="currentColor" stroke-width="6.5" opacity=".45"/>
  <g fill="currentColor">
    <ellipse cx="34.38" cy="51.17" rx="5.08" ry="6.64" transform="rotate(-24 34.38 51.17)"/>
    <ellipse cx="42.58" cy="38.28" rx="5.27" ry="7.23" transform="rotate(-8 42.58 38.28)"/>
    <ellipse cx="57.42" cy="38.28" rx="5.27" ry="7.23" transform="rotate(8 57.42 38.28)"/>
    <ellipse cx="65.63" cy="51.17" rx="5.08" ry="6.64" transform="rotate(24 65.63 51.17)"/>
    <path d="M50 48.05 C42.19 48.05 38.28 55.08 39.84 60.16 C41.41 65.23 46.48 63.67 50 67.97 C53.52 63.67 58.59 65.23 60.16 60.16 C61.72 55.08 57.81 48.05 50 48.05 Z"/>
  </g>
</svg>`;

const CAT_PHRASES = {
  menstruation: ['Мур… Грею тебе грелку.', 'Тёплый плед и отдых — то, что сейчас нужно.', 'Мур-мур. Я рядом.'],
  follicular: ['Мур! Пора просыпаться и творить.', 'Энергия растёт — я готова бегать.', 'Мур-мур, отличный день для планов.'],
  ovulation: ['Мур! Ловлю клубок энергии.', 'Пик сил — я в игре!', 'Мур-мур! Сегодня я особенно обаятельна.'],
  luteal: ['Мур… Сворачиваюсь клубочком.', 'Пора замедлиться и обнять себя.', 'Тихий мур. Береги силы.'],
};

const HERO_ORNAMENT = `<svg class="hero-ornament tr" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true">
  <path d="M24 178C64 138 104 96 172 28"/>
  <path d="M74 128c-20 2-33-7-40-24 20-3 34 7 40 24z"/>
  <path d="M105 97c-15-11-19-25-15-42 17 7 23 22 15 42z"/>
  <path d="M132 70c13-2 24-11 30-24-15-2-26 7-30 24z"/>
  <path d="M55 148c12 2 23-2 32-12-14-4-26 0-32 12z"/>
</svg>
<svg class="hero-ornament bl" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true">
  <path d="M24 178C64 138 104 96 172 28"/>
  <path d="M74 128c-20 2-33-7-40-24 20-3 34 7 40 24z"/>
  <path d="M105 97c-15-11-19-25-15-42 17 7 23 22 15 42z"/>
  <path d="M132 70c13-2 24-11 30-24-15-2-26 7-30 24z"/>
</svg>`;

const I = {
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19c0-8 4-13 14-14 0 10-4 15-11 15"/><path d="M5 19c2-5 5-8 10-10"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4L19 7"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2 12h2.2M19.8 12H22M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M13.5 7.5l3 3"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 7.8 4 4 0 0 1 19 10.5c0 5.1-7 9.5-7 9.5z"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5L16.5 11M5 20h14"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V5M7.5 9L12 4.5 16.5 9M5 20h14"/></svg>',
  printer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="6" rx="1"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7M10 11v5M14 11v5"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.4"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.4"/><path d="M2.8 20c.5-3.7 3-5.6 6.2-5.6s5.7 1.9 6.2 5.6"/><path d="M16 5.2a3.2 3.2 0 0 1 0 6.1M17.6 14.9c2.1.5 3.4 2.2 3.7 4.8"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="4"/><path d="M8 3v4M16 3v4M3 10h18M8 14h3M8 17.5h6"/></svg>',
  paw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="15.5" rx="4.2" ry="3.4"/><circle cx="6.2" cy="12.2" r="1.7"/><circle cx="9.6" cy="8.4" r="1.8"/><circle cx="14.4" cy="8.4" r="1.8"/><circle cx="17.8" cy="12.2" r="1.7"/></svg>',
};

/* ---------- Утилиты ---------- */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
function clampNum(v, min, max, def) {
  const n = Number(v);
  return Number.isFinite(n) ? clamp(n, min, max) : def;
}
function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

function plural(n, one, few, many) {
  const m = Math.abs(Math.round(n)) % 100;
  const m10 = m % 10;
  if (m > 10 && m < 20) return many;
  if (m10 > 1 && m10 < 5) return few;
  if (m10 === 1) return one;
  return many;
}
function daysWord(n) { return plural(n, 'день', 'дня', 'дней'); }

function ymd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function parseYMD(s) {
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
function todayStr() { return ymd(new Date()); }
function addDays(s, n) {
  const d = parseYMD(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
}
function diffDays(from, to) {
  const a = parseYMD(from), b = parseYMD(to);
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}
function startOfMonth(s) {
  const d = parseYMD(s);
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS_NOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_EN_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_ZH = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const WEEKDAYS_RU_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const WEEKDAYS_EN_SHORT = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const WEEKDAYS_ZH_SHORT = ['一', '二', '三', '四', '五', '六', '日'];

function fmtDate(s, withYear = false) {
  if (!s) return '';
  const d = parseYMD(s);
  const addYear = withYear || d.getFullYear() !== new Date().getFullYear();
  const lg = langNow();
  if (lg === 'en') {
    return addYear
      ? `${MONTHS_EN[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
      : `${MONTHS_EN[d.getMonth()]} ${d.getDate()}`;
  }
  if (lg === 'zh') {
    return addYear
      ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
      : `${d.getMonth() + 1}月${d.getDate()}日`;
  }
  return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}${addYear ? ' ' + d.getFullYear() : ''}`;
}
function fmtDateShort(s) {
  if (!s) return '';
  const d = parseYMD(s);
  const lg = langNow();
  if (lg === 'en') return `${MONTHS_EN_SHORT[d.getMonth()]} ${d.getDate()}`;
  if (lg === 'zh') return `${d.getMonth() + 1}月${d.getDate()}日`;
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}
function fmtLong(s) {
  const d = parseYMD(s);
  const lg = langNow();
  if (lg === 'en') return `${WEEKDAYS_EN[d.getDay()]}, ${MONTHS_EN[d.getMonth()]} ${d.getDate()}`;
  if (lg === 'zh') return `${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAYS_ZH[d.getDay()]}`;
  return `${cap(WEEKDAYS[d.getDay()])}, ${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
}
function fmtRangeShort(a, b) {
  if (!a || !b) return '';
  const da = parseYMD(a), db = parseYMD(b);
  const lg = langNow();
  if (lg === 'en') {
    if (da.getFullYear() === db.getFullYear()) {
      if (da.getMonth() === db.getMonth()) {
        return `${MONTHS_EN_SHORT[da.getMonth()]} ${da.getDate()}–${db.getDate()}`;
      }
      return `${MONTHS_EN_SHORT[da.getMonth()]} ${da.getDate()} – ${MONTHS_EN_SHORT[db.getMonth()]} ${db.getDate()}`;
    }
    return `${MONTHS_EN_SHORT[da.getMonth()]} ${da.getDate()}, ${da.getFullYear()} – ${MONTHS_EN_SHORT[db.getMonth()]} ${db.getDate()}, ${db.getFullYear()}`;
  }
  if (lg === 'zh') {
    if (da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth()) {
      return `${da.getMonth() + 1}月${da.getDate()}–${db.getDate()}日`;
    }
    if (da.getFullYear() === db.getFullYear()) {
      return `${da.getMonth() + 1}月${da.getDate()}日 – ${db.getMonth() + 1}月${db.getDate()}日`;
    }
    return `${da.getFullYear()}年${da.getMonth() + 1}月${da.getDate()}日 – ${db.getFullYear()}年${db.getMonth() + 1}月${db.getDate()}日`;
  }
  if (da.getMonth() === db.getMonth() && da.getFullYear() === db.getFullYear()) {
    return `${da.getDate()}–${db.getDate()} ${MONTHS_SHORT[db.getMonth()]}`;
  }
  if (da.getFullYear() === db.getFullYear()) {
    return `${da.getDate()} ${MONTHS_SHORT[da.getMonth()]} – ${db.getDate()} ${MONTHS_SHORT[db.getMonth()]}`;
  }
  return `${fmtDateShort(a)} ${da.getFullYear()} – ${fmtDateShort(b)} ${db.getFullYear()}`;
}
function monthTitle(m, y) {
  const lg = langNow();
  if (lg === 'en') return `${MONTHS_EN[m]} ${y}`;
  if (lg === 'zh') return `${y}年${m + 1}月`;
  return `${MONTHS_NOM[m]} ${y}`;
}
function monthShort(m) {
  const lg = langNow();
  if (lg === 'en') return MONTHS_EN_SHORT[m];
  if (lg === 'zh') return `${m + 1}月`;
  return MONTHS_SHORT[m];
}
function weekdayCap(dow) {
  const lg = langNow();
  if (lg === 'en') return WEEKDAYS_EN[dow];
  if (lg === 'zh') return WEEKDAYS_ZH[dow];
  return cap(WEEKDAYS[dow]);
}
function weekdayShortList() {
  const lg = langNow();
  if (lg === 'en') return WEEKDAYS_EN_SHORT;
  if (lg === 'zh') return WEEKDAYS_ZH_SHORT;
  return WEEKDAYS_RU_SHORT;
}

/* ---------- Языки (RU / EN) ---------- */

const LANGS = ['ru', 'en'];

function detectLang() {
  try {
    const l = String((typeof navigator !== 'undefined' && navigator.language) || '').toLowerCase();
    if (l.indexOf('ru') === 0) return 'ru';
    return 'en';
  } catch (e) { return 'ru'; }
}

function langNow() {
  return store && store.lang === 'en' ? 'en' : 'ru';
}

// Русский текст -> [English, 中文]. Русский вариант остаётся в шаблонах как есть.
const I18N = {
  /* --- бренд, навигация, замок --- */
  'Ясный цикл': ['Yasny Cycle', '清晰周期'],
  'Ясный цикл — женский календарь': ["Yasny Cycle — women's cycle calendar", '清晰周期 — 女性周期日历'],
  'Ясный цикл — женский календарь цикла. Работает офлайн, без рекламы и аккаунтов. Данные остаются на вашем устройстве.': ["Yasny Cycle — women's cycle calendar. Works offline, with no ads and no account. Your data stays on your device.", '清晰周期 — 女性月经周期日历。离线可用，无广告、无需账号。数据仅保存在您的设备上。'],
  'Ясный цикл — на главную': ['Yasny Cycle — home', '清晰周期 — 返回首页'],
  'Политика конфиденциальности': ['Privacy Policy', '隐私政策'],
  'женский календарь': ["women's calendar", '女性日历'],
  'Язык / Language': ['Language', '语言'],
  'Разделы': ['Sections', '栏目'],
  'Сегодня': ['Today', '今天'],
  'Календарь': ['Calendar', '日历'],
  'Дневник': ['Diary', '日记'],
  'Статистика': ['Statistics', '统计'],
  'Профили': ['Profiles', '档案'],
  'Мой профиль': ['My profile', '我的档案'],
  'Добавить профиль': ['Add profile', '添加档案'],
  'Переключить тему': ['Toggle theme', '切换主题'],
  'Светлая / тёмная тема': ['Light / dark theme', '浅色 / 深色主题'],
  'Настройки': ['Settings', '设置'],
  'Я': ['M', '我'],
  'Перейти к содержанию': ['Skip to content', '跳到内容'],
  'Введите код, чтобы открыть календарь': ['Enter the code to open the calendar', '输入密码以打开日历'],
  'Код из 4 цифр': ['4-digit code', '4位数字密码'],
  'Неверный код. Попробуйте ещё раз.': ['Wrong code. Please try again.', '密码错误，请重试。'],
  'Открыть': ['Open', '打开'],

  /* --- настроение --- */
  'Спокойно': ['Calm', '平静'],
  'Радостно': ['Happy', '开心'],
  'Энергично': ['Energetic', '精力充沛'],
  'Чувствительно': ['Sensitive', '敏感'],
  'Раздражительно': ['Irritable', '易怒'],
  'Тревожно': ['Anxious', '焦虑'],
  'Грустно': ['Sad', '难过'],
  'Устало': ['Tired', '疲惫'],

  /* --- симптомы --- */
  'Спазмы': ['Cramps', '痉挛'],
  'Тянущая боль внизу живота': ['Aching in the lower abdomen', '下腹坠痛'],
  'Головная боль': ['Headache', '头痛'],
  'Мигрень': ['Migraine', '偏头痛'],
  'Вздутие': ['Bloating', '腹胀'],
  'Усталость': ['Fatigue', '疲劳'],
  'Чувствительность груди': ['Breast tenderness', '乳房胀痛'],
  'Акне': ['Acne', '痤疮'],
  'Тошнота': ['Nausea', '恶心'],
  'Тяга к сладкому': ['Sugar cravings', '想吃甜食'],
  'Бессонница': ['Insomnia', '失眠'],
  'Боль в спине': ['Back pain', '背痛'],
  'Ломота в теле': ['Body aches', '身体酸痛'],
  'Сонливость': ['Drowsiness', '嗜睡'],

  /* --- интенсивность, боль, энергия --- */
  'Слабые': ['Light', '少量'],
  'Средние': ['Medium', '中等'],
  'Обильные': ['Heavy', '较多'],
  'Нет боли': ['No pain', '无痛'],
  'Лёгкая': ['Mild', '轻微'],
  'Умеренная': ['Moderate', '中度'],
  'Заметная': ['Noticeable', '明显'],
  'Сильная': ['Severe', '强烈'],
  'Очень сильная': ['Very severe', '非常强烈'],
  'Не отмечала': ['Not logged', '未记录'],
  'Сил нет': ['No energy', '毫无力气'],
  'Мало сил': ['Low energy', '力气不足'],
  'Средне': ['Medium', '一般'],
  'Много сил': ['Good energy', '精力不错'],
  'Отличная энергия': ['Great energy', '精力充沛'],

  /* --- фазы --- */
  'Менструация': ['Menstruation', '月经期'],
  'Фолликулярная фаза': ['Follicular phase', '卵泡期'],
  'Фертильное окно': ['Fertile window', '易孕期'],
  'Овуляция': ['Ovulation', '排卵期'],
  'Лютеиновая фаза': ['Luteal phase', '黄体期'],
  'менструация': ['menstruation', '月经期'],
  'фолликулярная фаза': ['follicular phase', '卵泡期'],
  'фертильное окно': ['fertile window', '易孕期'],
  'овуляция': ['ovulation', '排卵期'],
  'лютеиновая фаза': ['luteal phase', '黄体期'],
  'Фолликулярная': ['Follicular', '卵泡期'],
  'Лютеиновая': ['Luteal', '黄体期'],

  'Уровень гормонов низкий, тело обновляется. В эти дни полезны тепло, отдых и больше воды.': ['Hormone levels are low and the body renews itself. Warmth, rest and extra water are helpful on these days.', '激素水平较低，身体正在更新。这几天适合保暖、休息和多喝水。'],
  'Тепло': ['Warmth', '保暖'],
  'Грелка или тёплый душ помогают при спазмах.': ['A heating pad or a warm shower helps with cramps.', '热水袋或温水淋浴有助于缓解痉挛。'],
  'Железо': ['Iron', '补铁'],
  'Добавьте в рацион мясо, бобовые и зелень.': ['Add meat, legumes and greens to your diet.', '饮食中可增加肉类、豆类和绿叶蔬菜。'],
  'Щадящий ритм': ['Gentle pace', '温和节奏'],
  'Больше сна и спокойная нагрузка.': ['More sleep and gentle activity.', '多睡觉，适度活动。'],

  'Эстроген растёт: сил и энергии обычно становится больше. Хорошее время для новых дел, встреч и спорта.': ['Estrogen is rising: strength and energy usually increase. A good time for new projects, meetings and exercise.', '雌激素水平上升，体力和精力通常更充沛。适合开始新计划、社交和运动。'],
  'Планы': ['Plans', '计划'],
  'Беритесь за важные задачи и проекты.': ['Take on important tasks and projects.', '可以着手重要的任务和项目。'],
  'Активность': ['Activity', '运动'],
  'Силовая нагрузка и прогулки даются легче.': ['Strength training and walks feel easier.', '力量训练和散步会感觉更轻松。'],
  'Питание': ['Nutrition', '饮食'],
  'Белок, зелень и яркие овощи.': ['Protein, greens and colourful vegetables.', '多摄入蛋白质、绿叶菜和彩色蔬菜。'],

  'Дни с повышенной вероятностью зачатия перед овуляцией. Энергии часто больше, а либидо может расти.': ['Days before ovulation with a higher chance of conception. Energy is often higher and libido may increase.', '排卵前受孕几率较高的几天。精力往往更旺，性欲也可能增强。'],
  'Внимание': ['Caution', '注意'],
  'Если беременность не в планах — есть смысл подстраховаться.': ['If pregnancy is not planned, it makes sense to use protection.', '如果暂无怀孕计划，建议做好避孕措施。'],
  'Наблюдение': ['Observation', '观察'],
  'Отметьте выделения и самочувствие в дневнике.': ['Note any discharge and how you feel in the diary.', '可在日记中记录分泌物和身体感受。'],
  'Движение': ['Movement', '活动'],
  'Хорошее время для активностей.': ['A good time to be active.', '适合各种活动。'],

  'Пик фертильности: вероятность зачатия выше всего. Многие замечают больше энергии и хорошее настроение.': ['Peak fertility: the chance of conception is highest. Many notice more energy and a better mood.', '受孕高峰：怀孕几率最高。许多人会感到精力更充沛、心情更好。'],
  'Планирование': ['Planning', '备孕'],
  'Если хотите ребёнка — самые подходящие дни.': ['If you want a child, these are the best days.', '如果想要孩子，这是最合适的几天。'],
  'Бережность': ['Care', '谨慎'],
  'Если нет — обсудите защиту заранее.': ['If not, discuss protection in advance.', '如果不想怀孕，请提前商量好避孕措施。'],
  'Тело': ['Body', '身体'],
  'Возможны лёгкие тянущие ощущения.': ['Mild pulling sensations are possible.', '可能会有轻微的牵拉感。'],

  'Прогестерон растёт. Ближе к концу цикла возможны усталость, перепады настроения и аппетит — это нормально.': ["Progesterone is rising. Toward the end of the cycle, fatigue, mood swings and increased appetite are possible — that's normal.", '孕酮水平上升。接近周期末尾时，可能出现疲劳、情绪波动和食欲增加，这都是正常的。'],
  'Сон': ['Sleep', '睡眠'],
  'Ложитесь пораньше и берегите режим.': ['Go to bed earlier and keep a steady routine.', '早点睡觉，保持规律作息。'],
  'Поддержка': ['Support', '调养'],
  'Магний, орехи, тёплые напитки.': ['Magnesium, nuts and warm drinks.', '补充镁、坚果和温热饮品。'],
  'Темп': ['Pace', '节奏'],
  'Меньше кофеина и спешки.': ['Less caffeine and less rushing.', '少喝咖啡因饮品，放慢节奏。'],

  /* --- котик --- */
  'Мур… Грею тебе грелку.': ['Purr… Warming up your heating pad.', '呼噜… 给你暖好热水袋啦。'],
  'Тёплый плед и отдых — то, что сейчас нужно.': ['A warm blanket and rest are just what you need now.', '温暖的毯子和休息，正是现在需要的。'],
  'Мур-мур. Я рядом.': ["Purr-purr. I'm right here.", '呼噜呼噜，我在你身边。'],
  'Мур! Пора просыпаться и творить.': ['Purr! Time to wake up and create.', '喵！该醒来大展身手啦。'],
  'Энергия растёт — я готова бегать.': ["Energy is rising — I'm ready to run.", '精力在上升，我准备跑起来啦。'],
  'Мур-мур, отличный день для планов.': ['Purr-purr, a great day for plans.', '呼噜呼噜，今天很适合做计划。'],
  'Мур! Ловлю клубок энергии.': ['Purr! Catching a ball of energy.', '喵！接住能量毛线球。'],
  'Пик сил — я в игре!': ["Peak energy — I'm in the game!", '精力巅峰，我玩起来啦！'],
  'Мур-мур! Сегодня я особенно обаятельна.': ["Purr-purr! I'm especially charming today.", '呼噜呼噜！今天我特别有魅力。'],
  'Мур… Сворачиваюсь клубочком.': ['Purr… Curling up into a ball.', '呼噜… 蜷成一团啦。'],
  'Пора замедлиться и обнять себя.': ['Time to slow down and hug yourself.', '该放慢脚步，好好抱抱自己了。'],
  'Тихий мур. Береги силы.': ['Quiet purr. Take care of your energy.', '轻轻的呼噜。要爱惜体力哦。'],

  /* --- главный экран --- */
  'Ваш цикл сегодня': ['Your cycle today', '今日周期'],
  'Месячные закончились': ['Period ended', '月经结束了'],
  'Начались месячные': ['Period started', '月经来了'],
  'Начало месячных': ['Start period', '月经开始'],
  'Конец месячных': ['End period', '月经结束'],
  'Месячные уже идут': ['Your period is already ongoing', '经期正在进行'],
  'Месячные сейчас не идут': ['No period is marked right now', '当前没有经期标记'],
  'Месячные завершены': ['Period ended', '月经结束了'],
  'Месячные ожидаются сегодня': ['Your period is expected today', '预计今天来月经'],
  'день цикла': ['cycle day', '周期天数'],
  'Фазы цикла': ['Cycle phases', '周期阶段'],
  'Котик-компаньон: погладить': ['Cat companion: pet', '猫咪伙伴：摸摸它'],
  'Погладить котика': ['Pet the cat', '摸摸猫咪'],
  'Записать день': ['Log this day', '记录今天'],
  'календарная оценка': ['calendar estimate', '日历估算'],
  'дни до и после': ['days before and after', '排卵前后几天'],
  'Средний цикл': ['Average cycle', '平均周期'],
  'по настройкам': ['from settings', '基于设置'],
  'по вашим циклам': ['based on your cycles', '基于您的周期'],
  'Как вы себя чувствуете?': ['How are you feeling?', '您感觉怎么样？'],
  'записывается сразу': ['saved instantly', '即时保存'],
  'Настроение': ['Mood', '心情'],
  'Частые симптомы': ['Common symptoms', '常见症状'],
  'Все остальные симптомы, боль, температуру и заметку можно добавить в дневнике.': ['All other symptoms, pain, temperature and notes can be added in the diary.', '其他症状、疼痛、体温和备注可在日记中添加。'],
  'Открыть дневник': ['Open diary', '打开日记'],
  'Календарный прогноз — не диагноз и не метод контрацепции. Овуляция может сдвигаться из-за стресса, болезни или перелётам.': ['A calendar forecast is not a diagnosis or a method of contraception. Ovulation can shift because of stress, illness or travel.', '日历预测并非诊断，也不是避孕方法。压力、疾病或旅行都可能使排卵时间发生偏移。'],
  'Следующие месячные': ['Next period', '下次月经'],
  'Овуляция (оценка)': ['Ovulation (estimate)', '排卵（估算）'],
  'прошла': ['passed', '已过'],
  'прошло': ['passed', '已过'],
  'идёт': ['ongoing', '进行中'],
  'сегодня': ['today', '今天'],
  'завтра': ['tomorrow', '明天'],
  'Ближайшие даты': ['Upcoming dates', '近期日期'],
  'Если цикл нерегулярный, даты могут сдвигаться. Прогноз обновится, когда вы отметите начало следующих месячных.': ['If your cycle is irregular, dates may shift. The forecast updates when you mark the start of your next period.', '如果周期不规律，日期可能会变动。当您记录下次月经开始时，预测会自动更新。'],
  'Помощь котикам': ['Help the cats', '帮助猫咪'],
  'Помочь котикам': ['Help the cats', '帮助猫咪'],
  'Приложение бесплатное и без рекламы. Если хочется сделать доброе дело, можно поддержать приют «Муркоша»: ссылка ведёт на официальный сайт, пожертвование проходит там.': ['The app is free and ad-free. If you would like to do a good deed, you can support the "Murkosha" shelter: the link opens its official website, where donations are made.', '本应用免费且无广告。如果您想献一份爱心，可以支持“Murkosha”动物收容所：链接指向其官方网站，捐款在网站上完成。'],
  'Помочь': ['Donate', '捐助'],
  'Скрыть блок': ['Hide block', '隐藏此区块'],
  'Данные хранятся только на этом устройстве. Работает без интернета и аккаунта.': ['Data is stored only on this device. Works without the internet or an account.', '数据仅保存在此设备上。无需联网，无需账号。'],

  /* --- онбординг --- */
  'Ваш цикл — спокойно и понятно': ['Your cycle — calm and clear', '了解周期，从容安心'],
  'Отметьте, когда начались последние месячные. «Ясный цикл» посчитает день цикла, фазу и следующие даты. Всё остаётся только на этом устройстве.': ['Enter when your last period started. Yasny Cycle will calculate your cycle day, phase and upcoming dates. Everything stays on this device only.', '请填写上次月经开始的日期。“清晰周期”会计算周期天数、所处阶段和接下来的日期。所有数据仅保存在此设备上。'],
  'Первый день месячных': ['First day of your last period', '上次月经第一天'],
  'Длина цикла, дн.': ['Cycle length, days', '周期长度（天）'],
  'Дней месячных': ['Period length, days', '经期天数'],
  'Создать календарь': ['Create calendar', '创建日历'],
  'Без рекламы и аккаунта': ['No ads, no account', '无广告、无需账号'],
  'Работает офлайн': ['Works offline', '离线可用'],
  'Импортировать резервную копию': ['Import a backup', '导入备份'],

  /* --- внесение прошлых месячных --- */
  'Внести прошлые месячные': ['Add past periods', '补录过去的经期'],
  'Уже вели календарь? Добавьте сразу несколько периодов из прошлого приложения.': ['Already tracked your cycle elsewhere? Add several periods from your previous app at once.', '之前用过其他应用？可以一次补录过去多个经期。'],
  'Если вы вели календарь в другом приложении': ['If you tracked your cycle in another app', '如果您曾在其他应用记录周期'],
  'Внесите периоды, которые отмечали в другом приложении. Достаточно начала и конца месячных — отмечать каждый день вручную не нужно.': ['Add the periods you tracked in another app. Start and end dates are enough — no need to mark every day manually.', '补录您在其他应用中记录的经期。只需填写开始和结束日期，无需逐天标记。'],
  'Если не помните день окончания, оставьте «Конец» пустым — посчитаем по обычной длительности.': ['If you do not remember the end date, leave "End" empty — we will use your usual period length.', '如果不记得结束日期，可将“结束”留空，我们会按通常经期长度计算。'],
  'Начало': ['Start', '开始'],
  'Конец': ['End', '结束'],
  'необязательно': ['optional', '可选'],
  'Убрать период': ['Remove period', '删除这次经期'],
  'Добавить период': ['Add period', '添加经期'],
  'Добавленные периоды': ['Added periods', '已添加的经期'],
  'Такой период уже добавлен': ['This period is already added', '这次经期已添加'],
  'Внести в календарь': ['Add to calendar', '添加到日历'],
  'Прогноз считается от самой поздней отмеченной даты. Внесите все периоды до последних месячных.': ['The forecast is calculated from the latest marked date. Add all periods up to your most recent one.', '预测从最近的标记日期开始计算。请补录到最近一次月经为止的所有经期。'],
  'Укажите хотя бы одну дату начала': ['Enter at least one start date', '请至少填写一个开始日期'],
  'Укажите дату начала': ['Enter a start date', '请填写开始日期'],
  'Конец не может быть раньше начала': ["End can't be earlier than start", '结束日期不能早于开始日期'],
  'Период длиннее 12 дней — проверьте даты': ['The period is longer than 12 days — check the dates', '经期超过12天，请检查日期'],
  'Не удалось прочитать дату': ['Could not read the date', '无法读取日期'],
  'Периоды внесены в календарь': ['Periods added to the calendar', '经期已添加到日历'],

  /* --- календарь --- */
  'Месячные, прогноз и фертильные дни': ['Periods, forecast and fertile days', '月经、预测与易孕期'],
  'Вернуться к текущему месяцу': ['Back to the current month', '返回本月'],
  'Предыдущий месяц': ['Previous month', '上个月'],
  'Следующий месяц': ['Next month', '下个月'],
  'Красным — месячные, пунктир — прогноз месячных, золотым — овуляция, зелёным — фертильные дни. Нажмите на день, чтобы отметить месячные или открыть дневник.': ['Red — period, dashed — predicted period, gold — ovulation, green — fertile days. Tap a day to mark your period or open the diary.', '红色为月经期，虚线为预计月经，金色为排卵日，绿色为易孕期。点击某一天即可标记月经或打开日记。'],
  'Месячные': ['Period', '月经'],
  'Прогноз': ['Forecast', '预测'],
  'Фертильные дни': ['Fertile days', '易孕期'],
  'Есть записи': ['Has entries', '有记录'],
  'Прогноз месячных': ['Period forecast', '月经预测'],
  'Будущая дата': ['Future date', '未来日期'],
  'заметка': ['note', '备注'],
  'Записей за этот день пока нет.': ['No entries for this day yet.', '这一天还没有记录。'],
  'Месячные в этот день': ['Period on this day', '这天来月经'],
  'Отметьте, если в этот день шли месячные — прогноз пересчитается': ['Mark this if you had your period on this day — the forecast will be recalculated', '如果这天来月经请勾选，预测会重新计算'],
  'Интенсивность': ['Flow', '经量'],

  /* --- дневник --- */
  'Дневник самочувствия': ['Wellbeing diary', '身体状态日记'],
  'Предыдущий день': ['Previous day', '前一天'],
  'Следующий день': ['Next day', '后一天'],
  'Выбрать дату': ['Choose a date', '选择日期'],
  'Сохранено': ['Saved', '已保存'],
  'Месячные идут': ['Period is ongoing', '正在经期'],
  'Отметьте день, чтобы обновить прогноз': ['Mark the day to update the forecast', '勾选后更新预测'],
  'можно выбрать несколько': ['you can choose several', '可多选'],
  'Симптомы': ['Symptoms', '症状'],
  'отметьте всё, что замечаете': ['check everything you notice', '勾选所有您注意到的情况'],
  'Самочувствие': ['How you feel', '身体感受'],
  'Детали и заметка': ['Details and note', '详情与备注'],
  'Базальная температура': ['Basal temperature', '基础体温'],
  'Близость': ['Intimacy', '亲密关系'],
  'Отмечено': ['Logged', '已记录'],
  'Не отмечено': ['Not logged', '未记录'],
  'Заметка': ['Note', '备注'],
  'Как прошёл день, что хочется запомнить…': ['How was your day? Anything you want to remember…', '今天过得怎么样，有什么想记下的…'],
  'Последние записи': ['Recent entries', '最近记录'],

  /* --- статистика --- */
  'График пока пуст': ['The chart is empty for now', '图表暂无数据'],
  'Он появится, когда завершится первый цикл: отметьте начало месячных, затем следующие.': ['It will appear once the first cycle is complete: mark the start of your period, then the next one.', '完成第一个周期后就会显示：请先记录月经开始，再记录下一次。'],
  'График длины циклов': ['Cycle length chart', '周期长度图表'],
  'Норма 21–35 дней': ['Normal range 21–35 days', '正常范围 21–35 天'],
  'Ваш цикл': ['Your cycle', '您的周期'],
  'Ваши ритмы': ['Your rhythms', '您的节律'],
  'Считается только по вашим отметкам. Прогноз — оценка по календарю, а не диагноз.': ['Calculated only from your entries. The forecast is a calendar estimate, not a diagnosis.', '仅根据您的记录计算。预测是基于日历的估算，并非诊断。'],
  'Пока нечего считать': ['Nothing to calculate yet', '暂无可统计的数据'],
  'Отметьте начало месячных, и здесь появится статистика циклов, длительности и регулярности.': ['Mark the start of your period and statistics on cycles, duration and regularity will appear here.', '记录月经开始日期后，这里会显示周期、经期长度和规律性的统计。'],
  'Перейти к календарю': ['Go to calendar', '前往日历'],
  'дн.': ['days', '天'],
  'по настройкам: отметьте прошлые месячные': ['from settings: mark past periods', '基于设置：请填写过去的月经'],
  'средняя длительность': ['average duration', '平均经期长度'],
  'Разброс цикла': ['Cycle variation', '周期波动'],
  'Регулярность': ['Regularity', '规律性'],
  'Ровный': ['Steady', '规律'],
  'Умеренный': ['Moderate', '较规律'],
  'Плавает': ['Irregular', '不规律'],
  'разница ≤ 3 дней': ['difference ≤ 3 days', '相差 ≤ 3 天'],
  'появится после двух полных циклов': ['will appear after two full cycles', '两个完整周期后显示'],
  'мало данных': ['not enough data', '数据不足'],
  'Задержка больше 10 дней': ['Period is more than 10 days late', '月经推迟超过10天'],
  'Цикл заметно плавает': ['Your cycle varies noticeably', '周期波动明显'],
  'Есть циклы вне рамок 21–35 дней': ['Some cycles are outside 21–35 days', '存在超出21–35天的周期'],
  'Обычно ориентир — 21–35 дней. Один сдвиг бывает из-за стресса, болезни или перелёта; если повторяется — повод для консультации.': ['The usual reference range is 21–35 days. A single shift can happen because of stress, illness or travel; if it repeats, it is a reason to consult a doctor.', '通常参考范围是21–35天。偶尔一次偏移可能由压力、疾病或旅行引起；如果反复出现，建议咨询医生。'],
  'Месячные дольше 7 дней': ['Periods longer than 7 days', '经期超过7天'],
  'Обычно месячные длятся 2–7 дней. Если дольше повторяется, стоит проверить это у гинеколога.': ['Periods usually last 2–7 days. If they keep lasting longer, it is worth checking with a gynecologist.', '经期通常持续2–7天。如果持续更长，建议到妇科检查。'],
  'На что обратить внимание': ['Things to pay attention to', '需要留意的信号'],
  'не диагноз': ['not a diagnosis', '并非诊断'],
  'Приложение сравнивает ваши цифры с обычными ориентирами. Это не диагноз и не повод для паники.': ['The app compares your numbers with usual reference ranges. This is not a diagnosis or a reason to panic.', '应用会将您的数据与常见参考范围进行比较。这并非诊断，也不必恐慌。'],
  'Длина цикла по месяцам': ['Cycle length by month', '每月周期长度'],
  'норма': ['normal', '正常'],
  'вне нормы': ['out of range', '超出范围'],
  'История циклов': ['Cycle history', '周期历史'],
  'Длит.': ['Duration', '时长'],
  'Цикл': ['Cycle', '周期'],
  'Норма': ['Status', '状态'],
  'Нормальным считается цикл 21–35 дней и месячные 2–7 дней. Если цифры выходят за эти рамки не в первый раз — обсудите это с гинекологом.': ['A cycle of 21–35 days and periods of 2–7 days are considered normal. If your numbers fall outside these ranges more than once, discuss it with a gynecologist.', '通常认为21–35天的周期和2–7天的经期属于正常。如果您的数据多次超出这些范围，建议咨询妇科医生。'],
  'за всё время': ['all time', '全部时间'],
  'Резервная копия ещё не делалась.': ['No backup has been made yet.', '尚未进行备份。'],
  'Отчёт и резервная копия': ['Report and backup', '报告与备份'],
  'Сформируйте печатный отчёт для врача, добавьте прогноз в календарь или сохраните данные файлом. Ничего не отправляется в интернет — файлы остаются у вас.': ['Generate a printable report for your doctor, add the forecast to your calendar or save your data to a file. Nothing is sent to the internet — the files stay with you.', '生成可打印的就医报告、将预测添加到日历，或将数据保存为文件。不会向互联网发送任何内容，文件只保存在您这里。'],
  'Отчёт для врача (PDF)': ["Doctor's report (PDF)", '就医报告（PDF）'],
  'В календарь (.ics)': ['Add to calendar (.ics)', '添加到日历（.ics）'],
  'Экспорт JSON (все профили)': ['Export JSON (all profiles)', '导出 JSON（所有档案）'],
  'Экспорт CSV': ['Export CSV', '导出 CSV'],
  'Импорт из файла': ['Import from file', '从文件导入'],

  /* --- настройки --- */
  'Отменить': ['Undo', '撤销'],
  'Отметка месячных снята': ['Period mark removed', '已取消月经标记'],
  'Отмечено начало месячных': ['Period start marked', '已记录月经开始'],
  'Нельзя отметить месячные в будущем': ["You can't mark a period on a future date", '不能在未来日期标记月经'],
  'Этот браузер не поддерживает уведомления — напоминания работать не будут.': ["This browser does not support notifications — reminders won't work.", '此浏览器不支持通知，提醒将无法使用。'],
  'Выключено. Уведомления работают, пока вкладка с «Ясным циклом» открыта.': ['Off. Notifications work while the Yasny Cycle tab is open.', '已关闭。仅在“清晰周期”标签页打开时才会发送通知。'],
  'Включено. Уведомление придёт, когда до месячных останется указанное число дней.': ['On. You will get a notification when the specified number of days remains before your period.', '已开启。距离月经还有指定天数时您会收到通知。'],
  'Уведомления запрещены в настройках браузера. Разрешите их для этой страницы и включите снова.': ['Notifications are blocked in browser settings. Allow them for this page and turn reminders on again.', '通知已在浏览器设置中被禁止。请为此页面允许通知后重新开启。'],
  'Нужно разрешение на уведомления.': ['Notification permission is needed.', '需要通知权限。'],
  'Профиль': ['Profile', '档案'],
  'Имя (необязательно)': ['Name (optional)', '姓名（可选）'],
  'Как к вам обращаться': ['What should we call you', '怎么称呼您'],
  'Можно вести цикл для нескольких человек: у каждого профиля свои записи, настройки и прогнозы.': ['You can track cycles for several people: each profile has its own entries, settings and forecasts.', '可以为多人记录周期：每个档案都有各自的记录、设置和预测。'],
  'Цикл по умолчанию': ['Default cycle', '默认周期'],
  'Эти значения используются, пока не накоплено двух полных циклов. Дальше «Ясный цикл» считает по вашим отметкам.': ['These values are used until two full cycles have been recorded. After that, Yasny Cycle calculates from your entries.', '在记录满两个完整周期之前会使用这些数值。之后“清晰周期”会根据您的记录计算。'],
  'Напоминания': ['Reminders', '提醒'],
  'Напоминать о месячных': ['Remind me about my period', '月经提醒'],
  'Уведомление браузера, пока открыта вкладка': ['Browser notification while the tab is open', '标签页打开时的浏览器通知'],
  'За сколько дней': ['Days in advance', '提前几天'],
  'Проверить уведомление': ['Test notification', '测试通知'],
  'Тема': ['Theme', '主题'],
  'Тема оформления': ['Color theme', '界面主题'],
  'Светлая': ['Light', '浅色'],
  'Тёмная': ['Dark', '深色'],
  'Код-замок': ['Lock code', '密码锁'],
  'Код-замок включён. Он скрывает календарь от случайных глаз, но не шифрует данные.': ['Lock code is on. It hides the calendar from casual eyes but does not encrypt your data.', '密码锁已开启。它可以防止他人随意查看日历，但不会加密数据。'],
  'Убрать код': ['Remove code', '移除密码'],
  'Новый код из 4 цифр': ['New 4-digit code', '新的4位数字密码'],
  'Включить код': ['Enable code', '启用密码'],
  '4 цифры. Код хранится только на этом устройстве и запросится при следующем открытии.': ['4 digits. The code is stored only on this device and will be asked for next time you open the app.', '4位数字。密码仅保存在此设备上，下次打开时需要输入。'],
  'Данные': ['Data', '数据'],
  'Экспорт JSON': ['Export JSON', '导出 JSON'],
  'Импорт': ['Import', '导入'],
  'Отчёт для врача': ["Doctor's report", '就医报告'],
  'Очистить профиль': ['Clear profile', '清除档案'],
  'Данные не уходят в интернет. Делайте экспорт раз в 1–2 месяца, чтобы не потерять историю при смене браузера или очистке памяти. Экспорт JSON сохраняет все профили, CSV и отчёт — только активный.': ["Data never leaves to the internet. Export once every 1–2 months so you don't lose your history when switching browsers or clearing storage. JSON export saves all profiles; CSV and the report cover only the active one.", '数据不会上传到互联网。建议每1–2个月导出一次，以免在更换浏览器或清除数据时丢失历史。JSON 导出会保存所有档案；CSV 和报告仅包含当前档案。'],
  'Установка на телефон': ['Install on phone', '安装到手机'],
  'Установить приложение': ['Install app', '安装应用'],
  'Нажмите «Установить приложение», и «Ясный цикл» появится на домашнем экране как обычное приложение.': ['Tap "Install app" and Yasny Cycle will appear on your home screen like a regular app.', '点击“安装应用”，“清晰周期”就会像普通应用一样出现在主屏幕上。'],
  'Android (Chrome): меню ⋮ → «Установить приложение». iPhone (Safari): «Поделиться» → «На экран «Домой». Для установки страница должна открываться по https или с localhost; файл с диска тоже работает, просто без установки.': ['Android (Chrome): menu ⋮ → "Install app". iPhone (Safari): "Share" → "Add to Home Screen". For installation the page must be served over https or localhost; opening the file from disk also works, just without installation.', 'Android（Chrome）：菜单 ⋮ →“安装应用”。iPhone（Safari）：“分享”→“添加到主屏幕”。安装时页面需通过 https 或 localhost 打开；直接从磁盘打开文件也可以使用，只是无法安装。'],
  'Добрые дела': ['Good deeds', '善举'],
  'Показывать карточку «Помочь котикам» на главной': ['Show the "Help the cats" card on the home screen', '在首页显示“帮助猫咪”卡片'],
  'Показывать блок помощи котикам': ['Show the cat charity block', '显示帮助猫咪区块'],
  'Приложение остаётся бесплатным и офлайн. Кнопка «Помочь» открывает официальный сайт приюта «Муркоша» в браузере, оплата происходит на сайте фонда. Приложение не получает и не хранит платёжные данные.': ['The app stays free and offline. The "Donate" button opens the official website of the "Murkosha" shelter in your browser; payment happens on the foundation\'s website. The app never receives or stores payment data.', '本应用保持免费和离线。“捐助”按钮会在浏览器中打开“Murkosha”收容所的官方网站，捐款在该基金网站上完成。应用不会获取或保存任何支付信息。'],
  'О приложении': ['About the app', '关于应用'],
  '«Ясный цикл» — женский календарь. Не медицинское приложение и не метод контрацепции. Прогнозы основаны на средней длине ваших циклов и могут ошибаться. При тревожных симптомах обратитесь к врачу.': ["Yasny Cycle is a women's calendar. It is not a medical app or a method of contraception. Forecasts are based on the average length of your cycles and may be wrong. If you have worrying symptoms, see a doctor.", '“清晰周期”是一款女性日历应用，并非医疗应用，也不是避孕方法。预测基于您周期的平均长度，可能有误差。如有令人担忧的症状，请咨询医生。'],

  /* --- тосты, уведомления, профили --- */
  'Приложение установлено на устройство': ['The app has been installed on your device', '应用已安装到您的设备'],
  'Не удалось сохранить данные: память браузера недоступна': ['Could not save data: browser storage is unavailable', '无法保存数据：浏览器存储不可用'],
  'Включить светлую тему': ['Switch to light theme', '切换到浅色主题'],
  'Включить тёмную тему': ['Switch to dark theme', '切换到深色主题'],
  'Код должен состоять из 4 цифр': ['The code must be 4 digits', '密码必须为4位数字'],
  'Код-замок включён': ['Lock code enabled', '密码锁已开启'],
  'Код-замок выключен': ['Lock code disabled', '密码锁已关闭'],
  'Напоминания выключены': ['Reminders turned off', '提醒已关闭'],
  'Напоминания включены': ['Reminders turned on', '提醒已开启'],
  'Этот браузер не поддерживает уведомления': ['This browser does not support notifications', '此浏览器不支持通知'],
  'Разрешите уведомления в настройках браузера': ['Allow notifications in your browser settings', '请在浏览器设置中允许通知'],
  'Сначала включите напоминания и разрешите уведомления': ['First turn on reminders and allow notifications', '请先开启提醒并允许通知'],
  'Ясный цикл · проверка': ['Yasny Cycle · test', '清晰周期 · 测试'],
  'Так будет выглядеть напоминание о месячных.': ['This is how a period reminder will look.', '月经提醒将会这样显示。'],
  'Уведомление отправлено': ['Notification sent', '通知已发送'],
  'Не удалось показать уведомление': ['Could not show the notification', '无法显示通知'],
  'Ясный цикл · скоро месячные': ['Yasny Cycle · period coming soon', '清晰周期 · 月经快来了'],
  'активный': ['active', '当前'],
  'пока нет записей': ['no entries yet', '暂无记录'],
  'Цвет профиля': ['Profile color', '档案颜色'],
  'Закрыть профили': ['Close profiles', '关闭档案'],
  'Закрыть настройки': ['Close settings', '关闭设置'],
  'У каждого профиля свой календарь, дневник, настройки и прогноз. Данные не смешиваются и остаются на этом устройстве.': ['Each profile has its own calendar, diary, settings and forecast. Data is never mixed and stays on this device.', '每个档案都有独立的日历、日记、设置和预测。数据互不混淆，仅保存在此设备上。'],
  'Новый профиль': ['New profile', '新档案'],
  'Имя': ['Name', '姓名'],
  'Например, Анастасия': ['For example, Anastasia', '例如：小美'],
  'Цвет': ['Color', '颜色'],
  'Новый профиль сразу станет активным. Переключаться можно одним нажатием на аватар в шапке.': ['The new profile becomes active right away. You can switch profiles with one tap on the avatar in the header.', '新档案会立即设为当前档案。点击顶部的头像即可随时切换。'],
  'Закрыть': ['Close', '关闭'],
  'Добавьте второго или третьего пользователя. У каждого профиля свои месячные, дневник, настройки и прогноз.': ['Add a second or third user. Each profile has its own periods, diary, settings and forecast.', '添加第二位或第三位使用者。每个档案都有各自的月经记录、日记、设置和预测。'],
  'Создать и заполнить данные': ['Create and fill in data', '创建并填写数据'],
  'Сразу откроется календарь нового профиля, где вы укажете первый день месячных. Потом переключаться можно по аватару в шапке.': ["The new profile's calendar will open right away, where you enter the first day of the period. After that, switch profiles via the avatar in the header.", '新档案的日历会立即打开，请填写月经第一天。之后可通过顶部头像切换档案。'],
  'Нельзя удалить единственный профиль': ["You can't delete the only profile", '不能删除唯一的档案'],
  'Профиль удалён': ['Profile deleted', '档案已删除'],
  'Резервная копия скачана': ['Backup downloaded', '备份已下载'],
  'CSV с записями скачан': ['CSV with entries downloaded', '带记录的 CSV 已下载'],
  'Сначала отметьте начало месячных': ['First mark the start of your period', '请先记录月经开始日期'],
  'Месячные: прогноз': ['Period: forecast', '月经：预测'],
  'Овуляция: оценка': ['Ovulation: estimate', '排卵：估算'],
  'Календарная оценка по вашему среднему циклу. Не является измерением овуляции.': ['A calendar estimate based on your average cycle. Not a measurement of ovulation.', '根据您的平均周期进行的日历估算，并非排卵检测。'],
  'Файл для календаря .ics скачан': ['Calendar file .ics downloaded', '日历文件 .ics 已下载'],
  'Импорт заменит все текущие профили и записи данными из файла. Продолжить?': ['Import will replace all current profiles and entries with the data from the file. Continue?', '导入将用文件中的数据替换当前所有档案和记录。是否继续？'],
  'Данные импортированы': ['Data imported', '数据已导入'],
  'Не удалось прочитать файл резервной копии': ['Could not read the backup file', '无法读取备份文件'],
  'Не удалось открыть файл': ['Could not open the file', '无法打开文件'],
  'Записи профиля удалены': ['Profile entries deleted', '档案记录已删除'],
  'Не удалось открыть печать': ['Could not open the print dialog', '无法打开打印'],
  'Установка доступна по https или на localhost': ['Installation is available over https or on localhost', '安装功能需通过 https 或 localhost 使用'],
  'Блок скрыт. Вернуть можно в настройках': ['Block hidden. You can bring it back in Settings', '区块已隐藏。可在设置中恢复'],
  'Блок «Помочь котикам» включён': ['"Help the cats" block enabled', '“帮助猫咪”区块已显示'],
  'Блок «Помочь котикам» скрыт': ['"Help the cats" block hidden', '“帮助猫咪”区块已隐藏'],
  'Укажите дату начала месячных': ['Please enter the first day of your period', '请填写月经开始日期'],
  'Дата не может быть в будущем': ["The date can't be in the future", '日期不能是未来的日期'],
  'Календарь готов — прогноз уже рассчитан': ['Calendar is ready — the forecast has been calculated', '日历已创建，预测已计算完成'],

  /* --- отчёт, CSV --- */
  'Отчёт о цикле': ['Cycle report', '周期报告'],
  'не указано': ['not specified', '未填写'],
  'Средние месячные': ['Average period', '平均经期'],
  'Циклов в истории': ['Cycles in history', '历史周期数'],
  'Следующие месячные (прогноз)': ['Next period (forecast)', '下次月经（预测）'],
  'Данных о цикле пока нет.': ['No cycle data yet.', '暂无周期数据。'],
  'Отмеченные месячные и длина циклов': ['Marked periods and cycle lengths', '已记录的月经与周期长度'],
  'Начало': ['Start', '开始'],
  'Конец': ['End', '结束'],
  'Нет отмеченных месячных': ['No periods marked', '没有已记录的月经'],
  'Дневник самочувствия (последние записи)': ['Wellbeing diary (recent entries)', '身体状态日记（最近记录）'],
  'Дата': ['Date', '日期'],
  'Настроение, боль, энергия, БТ': ['Mood, pain, energy, BBT', '心情、疼痛、精力、基础体温'],
  'Записей дневника нет': ['No diary entries', '没有日记记录'],
  'да': ['yes', '是'],
  'нет': ['no', '否'],
  'Подпись / дата: ____________________': ['Signature / date: ____________________', '签名 / 日期：____________________'],
  'Врач: ____________________': ['Doctor: ____________________', '医生：____________________'],
  'Прогнозы в приложении — календарная оценка по средней длине предыдущих циклов; они не являются диагнозом, измерением овуляции или методом контрацепции. Отчёт сформирован из записей пользователя и не заменяет консультацию врача.': ["Forecasts in the app are calendar estimates based on the average length of previous cycles; they are not a diagnosis, an ovulation measurement or a method of contraception. This report is generated from the user's entries and does not replace a doctor's consultation.", '应用中的预测是根据以往周期平均长度进行的日历估算，并非诊断、排卵检测或避孕方法。本报告由使用者自行记录生成，不能替代医生面诊。'],
  'Боль (0-5)': ['Pain (0-5)', '疼痛 (0-5)'],
  'Энергия (1-5)': ['Energy (1-5)', '精力 (1-5)'],
  'Температура': ['Temperature', '体温'],
};

function enDays(w) { return w === 'день' ? 'day' : 'days'; }
function enCycles(n) { return Number(n) === 1 ? 'cycle' : 'cycles'; }
function enEntries(n) { return Number(n) === 1 ? 'entry' : 'entries'; }
const FLOW_EN = { 'слабые': 'light', 'средние': 'medium', 'обильные': 'heavy' };
const FLOW_ZH = { 'слабые': '少量', 'средние': '中等', 'обильные': '较多' };

// [RegExp, english, chinese]; english/chinese: строка с $1..$9 или функция (match) => string
const I18N_PATTERNS = [
  [/^Приветствую, (.+)$/, 'Welcome, $1', '你好，$1'],
  [/^Идёт (\d+)-й день месячных$/, 'Day $1 of your period', '经期第$1天'],
  [/^День (\d+) цикла\. Обычная длительность — (\d+) (день|дня|дней); её можно поправить в календаре\.$/,
    m => `Cycle day ${m[1]}. Typical period length is ${m[2]} ${enDays(m[3])}; you can adjust it in the calendar.`,
    m => `周期第${m[1]}天。通常经期为${m[2]}天；可在日历中修改。`],
  [/^Задержка (\d+) (день|дня|дней)$/, m => `Period is late by ${m[1]} ${enDays(m[2])}`, m => `月经推迟${m[1]}天`],
  [/^Месячные ожидались (.+)\. Небольшие сдвиги бывают\. Если задержка затянулась — это повод поговорить с врачом\.$/,
    "Your period was expected on $1. Small shifts happen. If the delay persists, it's a good idea to talk to a doctor.",
    '预计月经日期为$1。小幅波动很常见。如果推迟时间较长，建议咨询医生。'],
  [/^Сегодня (\d+)-й день цикла\. Отметьте начало, когда они начнутся\.$/,
    'Today is cycle day $1. Mark the start when your period begins.',
    '今天是周期第$1天。月经开始后请点击记录。'],
  [/^До следующих месячных (\d+) (день|дня|дней)$/, m => `Next period in ${m[1]} ${enDays(m[2])}`, m => `距离下次月经还有${m[1]}天`],
  [/^Ожидаются (.+?)\. Возможный разброс: (.+?) – (.+?)\.$/, 'Expected on $1. Possible range: $2 – $3.', '预计$1来潮。可能范围为$2 – $3。'],
  [/^Прогноз пока по настройкам \((\d+) (день|дня|дней)\)\. Укажите прошлые месячные — станет точнее\.$/,
    m => `So far the forecast is based on your settings (${m[1]} ${enDays(m[2])}). Add past periods to make it more accurate.`,
    m => `目前预测基于设置（${m[1]}天）。填写过去的月经日期后会更准确。`],
  [/^(.+): что происходит$/, m => `${tr(m[1])}: what's happening`, m => `${tr(m[1])}：身体在发生什么`],
  [/^по (\d+) (циклу|циклам)$/, m => `based on ${m[1]} ${enCycles(m[1])}`, m => `基于${m[1]}个周期`],
  [/^(\d+) (день|дня|дней)$/, m => `${m[1]} ${enDays(m[2])}`, m => `${m[1]}天`],
  [/^(\d+) (запись|записи|записей) в дневнике · цикл (\d+) дн\.$/, m => `${m[1]} ${enEntries(m[1])} in diary · cycle ${m[3]} days`, m => `日记中有${m[1]}条记录 · 周期${m[3]}天`],
  [/^пока нет записей · цикл (\d+) дн\.$/, 'no entries yet · cycle $1 days', '暂无记录 · 周期$1天'],
  [/^(\d+) (запись|записи|записей)$/, m => `${m[1]} ${enEntries(m[1])}`, m => `${m[1]}条记录`],
  [/^симптомов: (\d+)$/, 'symptoms: $1', '症状：$1'],
  [/^Месячные · день (\d+)$/, 'Period · day $1', '月经 · 第$1天'],
  [/^Месячные · (слабые|средние|обильные)$/, m => `Period · ${FLOW_EN[m[1]]}`, m => `月经 · ${FLOW_ZH[m[1]]}`],
  [/^да · (слабые|средние|обильные)$/, m => `yes · ${FLOW_EN[m[1]]}`, m => `是 · ${FLOW_ZH[m[1]]}`],
  [/^день (\d+) цикла$/, 'cycle day $1', '周期第$1天'],
  [/^День (\d+) цикла$/, 'Cycle day $1', '周期第$1天'],
  [/^через (\d+) (день|дня|дней)$/, m => `in ${m[1]} ${enDays(m[2])}`, m => `${m[1]}天后`],
  [/^задержка (\d+) (день|дня|дней)$/, m => `late by ${m[1]} ${enDays(m[2])}`, m => `推迟${m[1]}天`],
  [/^(.+?) · возможный разброс ± (\d+) (день|дня|дней)$/, m => `${m[1]} · possible range ± ${m[2]} ${enDays(m[3])}`, m => `${m[1]} · 可能波动 ± ${m[2]}天`],
  [/^Боль — (\d+)\/5$/, 'Pain — $1/5', '疼痛 — $1/5'],
  [/^Энергия — (\d+)\/5$/, 'Energy — $1/5', '精力 — $1/5'],
  [/^±(\d+) (день|дня|дней)$/, m => `±${m[1]} ${enDays(m[2])}`, m => `±${m[1]}天`],
  [/^от (\d+) до (\d+) дней$/, 'from $1 to $2 days', '从$1天到$2天'],
  [/^разница (\d+) (день|дня|дней) — обсудите с врачом$/, m => `difference of ${m[1]} ${enDays(m[2])} — talk to your doctor`, m => `相差${m[1]}天，建议咨询医生`],
  [/^разница (\d+) (день|дня|дней)$/, m => `difference of ${m[1]} ${enDays(m[2])}`, m => `相差${m[1]}天`],
  [/^Цикл с (.+?): (\d+) (день|дня|дней)$/, m => `Cycle from ${m[1]}: ${m[2]} ${enDays(m[3])}`, m => `自${m[1]}起的周期：${m[2]}天`],
  [/^Среднее: (\d+) (день|дня|дней)$/, m => `Average: ${m[1]} ${enDays(m[2])}`, m => `平均值：${m[1]}天`],
  [/^последние (\d+)$/, 'last $1', '最近$1次'],
  [/^Последняя резервная копия: (.+)\.$/, 'Last backup: $1.', '上次备份：$1。'],
  [/^(.+?) Данные хранятся только в этом браузере\. Делайте экспорт раз в 1–2 месяца — на случай смены браузера или очистки памяти\.$/,
    m => `${tr(m[1])} Data is stored only in this browser. Export once every 1–2 months — in case you switch browsers or clear your storage.`,
    m => `${tr(m[1])}数据仅保存在此浏览器中。建议每1–2个月导出一次，以防更换浏览器或清除数据。`],
  [/^Месячные ожидались (.+)\. Если тест отрицательный, а они так и не начались, стоит показаться гинекологу\.$/,
    "Your period was expected on $1. If a test is negative and your period still hasn't started, it's worth seeing a gynecologist.",
    '预计月经日期为$1。如果检测结果为阴性而月经仍未到来，建议去看妇科医生。'],
  [/^Разница между циклами (\d+) (день|дня|дней) \(от (\d+) до (\d+)\)\. Если это повторяется, обсудите цикл с врачом\.$/,
    m => `The difference between cycles is ${m[1]} ${enDays(m[2])} (from ${m[3]} to ${m[4]}). If this keeps repeating, discuss your cycle with a doctor.`,
    m => `周期之间相差${m[1]}天（从${m[3]}天到${m[4]}天）。如果反复出现，建议与医生讨论。`],
  [/^Ожидаются примерно (.+)\. Календарный прогноз, не метод контрацепции\.$/,
    'Expected around $1. Calendar forecast, not a method of contraception.',
    '预计大约在$1。日历预测，并非避孕方法。'],
  [/^Ожидаются сегодня, (.+)$/, 'Expected today, $1', '预计今天来潮，$1'],
  [/^Ожидаются через (\d+) (день|дня|дней) — (.+)$/, m => `Expected in ${m[1]} ${enDays(m[2])} — ${m[3]}`, m => `预计${m[1]}天后 — ${m[3]}`],
  [/^Профили: (\d+) · переключить или добавить$/, 'Profiles: $1 · switch or add', '档案：$1 · 切换或添加'],
  [/^Профили, текущий: (.+)$/, m => `Profiles, current: ${tr(m[1])}`, m => `档案，当前：${tr(m[1])}`],
  [/^Профили: (.+)$/, m => `Profiles: ${tr(m[1])}`, m => `档案：${tr(m[1])}`],
  [/^Удалить профиль (.+)$/, m => `Delete profile ${tr(m[1])}`, m => `删除档案 ${tr(m[1])}`],
  [/^Профиль «(.+)» создан\. Укажите первый день месячных$/, m => `Profile "${tr(m[1])}" created. Enter the first day of your period`, m => `档案“${tr(m[1])}”已创建。请填写月经第一天`],
  [/^Профиль «(.+)» добавлен$/, m => `Profile "${tr(m[1])}" added`, m => `档案“${tr(m[1])}”已添加`],
  [/^Профиль «(.+)»$/, m => `Profile: ${tr(m[1])}`, m => `档案：${tr(m[1])}`],
  [/^Профиль (\d+)$/, 'Profile $1', '档案 $1'],
  [/^Удалить профиль «(.+)» и все его записи\? Это действие нельзя отменить\.$/, m => `Delete profile "${tr(m[1])}" and all its entries? This action can't be undone.`, m => `删除档案“${tr(m[1])}”及其所有记录？此操作无法撤销。`],
  [/^Удалить все записи профиля «(.+)»\? Это действие нельзя отменить\. Другие профили не пострадают\. Рекомендуем сначала сделать экспорт\.$/, m => `Delete all entries of profile "${tr(m[1])}"? This action can't be undone. Other profiles will not be affected. We recommend exporting first.`, m => `删除档案“${tr(m[1])}”的所有记录？此操作无法撤销。其他档案不受影响。建议先导出备份。`],
  [/^Календарь за (.+)$/, 'Calendar for $1', '$1的日历'],
  [/^Дата формирования: (.+?) · Имя: (.+?) · Приложение «Ясный цикл» \(локальные данные\)$/, m => `Generated: ${m[1]} · Name: ${tr(m[2])} · Yasny Cycle app (local data)`, m => `生成日期：${m[1]} · 姓名：${tr(m[2])} · “清晰周期”应用（本地数据）`],
  [/^Ясный цикл — (.+)$/, m => `Yasny Cycle — ${tr(m[1])}`, m => `清晰周期 — ${tr(m[1])}`],
  [/^Периодов: (\d+) · дней: (\d+)$/, 'Periods: $1 · days: $2', '经期数：$1 · 天数：$2'],
];

const I18N_DAY_SUFFIX = {
  'месячные': ['period', '月经'],
  'прогноз месячных': ['period forecast', '月经预测'],
  'овуляция': ['ovulation', '排卵'],
  'фертильные дни': ['fertile days', '易孕期'],
  'фолликулярная фаза': ['follicular phase', '卵泡期'],
  'лютеиновая фаза': ['luteal phase', '黄体期'],
  'сегодня': ['today', '今天'],
};

function applyTpl(tpl, m) {
  return String(tpl).replace(/\$(\d)/g, (_, i) => (m[Number(i)] == null ? '' : m[Number(i)]));
}

// Перевод одной строки (или null, если перевод не найден)
function lookupTr(key, lang) {
  const li = lang === 'en' ? 0 : 1;
  if (Object.prototype.hasOwnProperty.call(I18N, key)) return I18N[key][li];
  for (let i = 0; i < I18N_PATTERNS.length; i++) {
    const p = I18N_PATTERNS[i];
    const m = key.match(p[0]);
    if (m) {
      const r = p[li + 1];
      const out = typeof r === 'function' ? r(m) : applyTpl(r, m);
      if (out != null) return out;
    }
  }
  return null;
}

function tr(value) {
  if (value == null) return value;
  const lang = langNow();
  if (lang === 'ru') return value;
  const key = String(value);
  if (!key) return key;
  const li = lang === 'en' ? 0 : 1;

  const direct = lookupTr(key, lang);
  if (direct != null) return direct;

  // aria-label дней календаря: "14 декабря 2026, овуляция, сегодня"
  const aria = key.match(/^(.+), (месячные|прогноз месячных|овуляция|фертильные дни|фолликулярная фаза|лютеиновая фаза|сегодня)$/);
  if (aria && I18N_DAY_SUFFIX[aria[2]]) {
    const prefix = tr(aria[1]);
    const suf = I18N_DAY_SUFFIX[aria[2]][li];
    return prefix + (lang === 'zh' ? '，' : ', ') + suf;
  }

  // Составные строки через " · "
  if (key.indexOf(' · ') >= 0) {
    const parts = key.split(' · ');
    const outs = parts.map(p => (p === '' ? '' : lookupTr(p, lang)));
    if (outs.every(o => o != null)) return outs.join(' · ');
  }

  // Строка отчёта: настроение · боль 3/5 · энергия 4/5 · БТ 36,7°C · близость
  if (key.indexOf(' · ') >= 0 || /^(?:боль \d+\/5|энергия \d+\/5|БТ [\d,]+°C|близость)$/.test(key)) {
    const parts = key.split(' · ');
    const tok = /^(?:боль \d+\/5|энергия \d+\/5|БТ [\d,]+°C|близость)$/;
    if (parts.some(p => tok.test(p))) {
      let all = true;
      const mapped = parts.map(p => {
        if (p === '') return '';
        if (tok.test(p)) {
          if (lang === 'en') {
            return p.replace(/^боль /, 'pain ').replace(/^энергия /, 'energy ').replace(/^БТ /, 'BBT ').replace(/^близость$/, 'intimacy');
          }
          return p.replace(/^боль /, '疼痛 ').replace(/^энергия /, '精力 ').replace(/^БТ /, '基础体温 ').replace(/^близость$/, '亲密');
        }
        const t = tr(p);
        if (t === p) all = false;
        return t;
      });
      if (all) {
        if (mapped[0] === '') mapped.shift();
        return mapped.join(' · ');
      }
    }
  }

  // Списки через запятую (симптомы, настроения в отчёте и CSV)
  if (key.indexOf(', ') >= 0) {
    const parts = key.split(', ');
    const outs = parts.map(p => lookupTr(p, lang));
    if (outs.every(o => o != null)) return outs.join(lang === 'zh' ? '、' : ', ');
  }

  return key;
}

// Локализация готового DOM (текстовые узлы и атрибуты). В русском режиме ничего не делает.
const I18N_SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 1 };

function localizeElement(root) {
  if (!root || langNow() === 'ru') return;
  const doc = root.ownerDocument || document;
  const view = doc.defaultView || window;
  const walker = doc.createTreeWalker(root, view.NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) return view.NodeFilter.FILTER_REJECT;
      const pe = node.parentElement;
      if (!pe) return view.NodeFilter.FILTER_REJECT;
      if (I18N_SKIP_TAGS[pe.tagName]) return view.NodeFilter.FILTER_REJECT;
      if (pe.closest && pe.closest('[data-no-i18n]')) return view.NodeFilter.FILTER_REJECT;
      return view.NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const orig = n.nodeValue;
    const m = orig.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m) continue;
    const out = tr(m[2]);
    if (out !== m[2]) n.nodeValue = m[1] + out + m[3];
  }
  if (root.nodeType === 1) {
    const els = [root, ...root.querySelectorAll('[aria-label],[title],[placeholder],[alt]')];
    for (const el of els) {
      if (el.closest && el.closest('[data-no-i18n]')) continue;
      for (const attr of ['aria-label', 'title', 'placeholder', 'alt']) {
        const v = el.getAttribute(attr);
        if (!v) continue;
        const out = tr(v);
        if (out !== v) el.setAttribute(attr, out);
      }
    }
  }
}

/* ---------- Состояние (профили) ---------- */

function uid(prefix = 'p') {
  return prefix + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}

function normalizeDay(v) {
  const mood = Array.isArray(v.mood) ? v.mood.filter(id => MOOD_MAP[id]) : [];
  const symptoms = Array.isArray(v.symptoms) ? v.symptoms.filter(s => typeof s === 'string' && s.trim()) : [];
  const num = Number(v.temp);
  return {
    period: !!v.period,
    flow: [1, 2, 3].includes(Number(v.flow)) ? Number(v.flow) : (v.period ? 2 : 0),
    mood: Array.from(new Set(mood)),
    symptoms: Array.from(new Set(symptoms)),
    pain: [0, 1, 2, 3, 4, 5].includes(Number(v.pain)) ? Number(v.pain) : 0,
    energy: [0, 1, 2, 3, 4, 5].includes(Number(v.energy)) ? Number(v.energy) : 0,
    temp: Number.isFinite(num) && num > 0 ? Math.round(num * 10) / 10 : null,
    sex: !!v.sex,
    note: typeof v.note === 'string' ? v.note : '',
  };
}

function defaultSettings() {
  return { name: '', cycleLength: 28, periodLength: 5, reminders: false, reminderDays: 2 };
}

function normalizeProfile(p, fallbackColor) {
  const src = p && typeof p === 'object' ? p : {};
  const settings = { ...defaultSettings(), ...(src.settings && typeof src.settings === 'object' ? src.settings : {}) };
  settings.name = String(settings.name || '').trim().slice(0, 30);
  settings.cycleLength = clampNum(settings.cycleLength, 15, 60, 28);
  settings.periodLength = clampNum(settings.periodLength, 1, 12, 5);
  settings.reminderDays = clampNum(settings.reminderDays, 0, 14, 2);
  settings.reminders = !!settings.reminders;

  const color = /^#[0-9a-fA-F]{6}$/.test(String(src.color || '')) ? String(src.color) : (fallbackColor || PROFILE_COLORS[0]);
  const days = {};
  if (src.days && typeof src.days === 'object') {
    for (const [k, v] of Object.entries(src.days)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === 'object') days[k] = normalizeDay(v);
    }
  }
  return {
    id: typeof src.id === 'string' && src.id ? src.id : uid(),
    color,
    createdAt: typeof src.createdAt === 'string' ? src.createdAt : new Date().toISOString(),
    settings,
    days,
  };
}

function makeStore() {
  const p = normalizeProfile({ id: uid(), color: PROFILE_COLORS[0] });
  return {
    version: 2,
    theme: 'dark',
    lang: detectLang(),
    pin: '',
    activeProfileId: p.id,
    lastBackupAt: null,
    showCharity: true,
    profiles: { [p.id]: p },
  };
}

function normalizeStore(raw) {
  if (!raw || typeof raw !== 'object') return makeStore();

  // Миграция старого формата v1: один профиль лежал в корне
  if (!raw.profiles && raw.days && typeof raw.days === 'object') {
    const old = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    const prof = normalizeProfile({ id: uid(), color: PROFILE_COLORS[0], createdAt: raw.createdAt, settings: old, days: raw.days });
    return {
      version: 2,
      theme: old.theme === 'light' ? 'light' : 'dark',
      lang: 'ru',
      pin: /^\d{4}$/.test(String(old.pin || '')) ? String(old.pin) : '',
      activeProfileId: prof.id,
      lastBackupAt: null,
      showCharity: true,
      profiles: { [prof.id]: prof },
    };
  }

  const profiles = {};
  if (raw.profiles && typeof raw.profiles === 'object') {
    Object.values(raw.profiles).forEach((p, i) => {
      if (!p || typeof p !== 'object') return;
      const prof = normalizeProfile(p, PROFILE_COLORS[i % PROFILE_COLORS.length]);
      profiles[prof.id] = prof;
    });
  }
  const ids = Object.keys(profiles);
  if (!ids.length) return makeStore();
  return {
    version: 2,
    theme: raw.theme === 'light' ? 'light' : 'dark',
    lang: raw.lang === 'en' ? 'en' : 'ru',
    pin: /^\d{4}$/.test(String(raw.pin || '')) ? String(raw.pin) : '',
    activeProfileId: raw.activeProfileId && profiles[raw.activeProfileId] ? raw.activeProfileId : ids[0],
    lastBackupAt: typeof raw.lastBackupAt === 'string' ? raw.lastBackupAt : null,
    showCharity: raw.showCharity !== false,
    profiles,
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return makeStore();
    return normalizeStore(JSON.parse(raw));
  } catch (e) {
    return makeStore();
  }
}

let store = loadStore();

function activeProfile() {
  return store.profiles[store.activeProfileId] || Object.values(store.profiles)[0];
}

// Живой фасад: код по-прежнему обращается к state.settings и state.days,
// но фактически это данные активного профиля.
const state = {
  get settings() { return activeProfile().settings; },
  get days() { return activeProfile().days; },
  set days(v) { activeProfile().days = v; },
  get theme() { return store.theme; },
  set theme(v) { store.theme = v; },
  get pin() { return store.pin; },
  set pin(v) { store.pin = v; },
};

const ui = {
  view: 'calendar',
  calMonth: startOfMonth(todayStr()),
  selectedDate: todayStr(),
  diaryDate: todayStr(),
};
let remTimer = null;
let newProfileColor = PROFILE_COLORS[0];
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  toast('Приложение установлено на устройство');
});

function resetUi() {
  const t = todayStr();
  ui.view = 'calendar';
  ui.calMonth = startOfMonth(t);
  ui.selectedDate = t;
  ui.diaryDate = t;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (e) {
    toast('Не удалось сохранить данные: память браузера недоступна');
  }
  clearTimeout(remTimer);
  remTimer = setTimeout(checkReminders, 600);
}

/* ---------- Доступ к дням ---------- */

function dayData(key) { return state.days[key] || null; }

function ensureDay(key) {
  if (!state.days[key]) state.days[key] = normalizeDay({});
  return state.days[key];
}

function hasLog(d) {
  if (!d) return false;
  return !!(d.period || d.flow || (d.mood && d.mood.length) || (d.symptoms && d.symptoms.length) ||
    d.pain || d.energy || d.temp || d.sex || (d.note && d.note.trim()));
}

function cleanupDay(key) {
  const d = state.days[key];
  if (d && !hasLog(d)) delete state.days[key];
}

/* ---------- Расчёт цикла ---------- */

function markRange(map, start, end, value = true) {
  let k = start;
  let guard = 0;
  while (diffDays(k, end) >= 0 && guard < 400) {
    map[k] = value;
    k = addDays(k, 1);
    guard++;
  }
}

function computeData(todayS) {
  const days = state.days;

  // 1. Непрерывные отрезки месячных
  const pkeys = Object.keys(days).filter(k => days[k] && days[k].period).sort();
  const runs = [];
  for (const k of pkeys) {
    const last = runs[runs.length - 1];
    if (last && diffDays(last.end, k) === 1) {
      last.end = k;
      last.length += 1;
    } else {
      runs.push({ start: k, end: k, length: 1 });
    }
  }

  // 2. Завершённые циклы (длина = от начала одних месячных до начала следующих)
  const cycles = [];
  for (let i = 1; i < runs.length; i++) {
    const length = diffDays(runs[i - 1].start, runs[i].start);
    cycles.push({
      start: runs[i - 1].start,
      nextStart: runs[i].start,
      length,
      periodLength: runs[i - 1].length,
    });
  }
  const validLens = cycles.map(c => c.length).filter(l => l >= 15 && l <= 60);
  const recent = validLens.slice(-6);
  const avg = recent.length
    ? Math.round(recent.reduce((a, b) => a + b, 0) / recent.length)
    : clampNum(state.settings.cycleLength, 15, 60, 28);

  let spread = 2;
  let minLen = null, maxLen = null;
  if (recent.length >= 2) {
    minLen = Math.min(...recent);
    maxLen = Math.max(...recent);
    spread = clamp(Math.round((maxLen - minLen) / 2), 1, 7);
  }

  // 3. Длительность месячных
  const completedRuns = runs.filter(r => r.end < todayS);
  const periodLens = completedRuns.map(r => r.length).filter(l => l >= 2 && l <= 12).slice(-4);
  const predLen = periodLens.length
    ? clamp(Math.round(periodLens.reduce((a, b) => a + b, 0) / periodLens.length), 2, 10)
    : clampNum(state.settings.periodLength, 1, 10, 5);

  const lastRun = runs.length ? runs[runs.length - 1] : null;
  const lastStart = lastRun ? lastRun.start : null;

  let cycleDay = null, inPeriod = false, periodDay = null, currentRun = null;
  let nextStart = null, ovDay = null, ovDate = null, fertileStart = null, fertileEnd = null;
  let daysToNext = null, overdue = 0, phaseKey = 'follicular';

  if (lastStart) {
    cycleDay = Math.max(1, diffDays(lastStart, todayS) + 1);
    currentRun = runs.find(r => r.start <= todayS && todayS <= r.end) || null;
    inPeriod = !!currentRun;
    if (inPeriod) periodDay = diffDays(currentRun.start, todayS) + 1;

    nextStart = addDays(lastStart, avg);
    ovDay = clamp(avg - 14, 7, Math.max(7, avg - 3));
    ovDate = addDays(lastStart, ovDay - 1);
    fertileStart = addDays(ovDate, -5);
    fertileEnd = addDays(ovDate, 1);
    daysToNext = diffDays(todayS, nextStart);
    overdue = daysToNext < 0 ? -daysToNext : 0;

    if (inPeriod) phaseKey = 'menstruation';
    else if (cycleDay === ovDay) phaseKey = 'ovulation';
    else if (cycleDay >= ovDay - 5 && cycleDay <= ovDay + 1) phaseKey = 'fertile';
    else if (cycleDay < ovDay - 5) phaseKey = 'follicular';
    else phaseKey = 'luteal';
  }

  // 4. Прогноз на 12 циклов вперёд + фертильные дни и овуляция
  const predicted = [];
  const fertileMap = {};
  const ovulationMap = {};
  if (lastStart) {
    if (fertileStart) markRange(fertileMap, fertileStart, fertileEnd);
    if (ovDate) ovulationMap[ovDate] = true;
    for (let k = 0; k < 12; k++) {
      const s = addDays(lastStart, avg * (k + 1));
      const e = addDays(s, predLen - 1);
      predicted.push({ start: s, end: e });
      const o = addDays(s, ovDay - 1);
      ovulationMap[o] = true;
      markRange(fertileMap, addDays(o, -5), addDays(o, 1));
    }
  }
  const predMap = {};
  for (const p of predicted) markRange(predMap, p.start, p.end, p);

  // Текущие месячные: оставшиеся дни до обычной длительности показываем пунктиром-прогнозом
  if (inPeriod && lastStart && predLen > 1) {
    const fullEnd = addDays(lastStart, predLen - 1);
    if (fullEnd > todayS) {
      const cur = { start: addDays(todayS, 1), end: fullEnd };
      markRange(predMap, cur.start, cur.end, cur);
    }
  }

  // 5. Фазы всего цикла по дням: для цветного календаря
  const phaseMap = {};
  const markCyclePhases = (start, len) => {
    const L = len >= 15 && len <= 60 ? len : avg;
    const oDay = clamp(L - 14, 7, Math.max(7, L - 3));
    for (let d = 1; d < L; d++) {
      const key = addDays(start, d - 1);
      const dd = state.days[key];
      if (dd && dd.period) continue;
      if (predMap[key]) continue;
      if (d === oDay) {
        phaseMap[key] = 'fertile';
        ovulationMap[key] = true;
        markRange(fertileMap, addDays(key, -5), addDays(key, 1));
      } else if (d >= oDay - 5 && d <= oDay + 1) {
        phaseMap[key] = 'fertile';
        fertileMap[key] = true;
      } else {
        phaseMap[key] = d < oDay - 5 ? 'follicular' : 'luteal';
      }
    }
  };
  for (let i = 0; i < runs.length; i++) {
    const next = runs[i + 1] ? runs[i + 1].start : null;
    const len = next ? diffDays(runs[i].start, next) : avg;
    markCyclePhases(runs[i].start, len);
  }
  for (const p of predicted) markCyclePhases(p.start, avg);

  return {
    runs, cycles, validLens, recent, avg, spread, minLen, maxLen, predLen, periodFromData: periodLens.length > 0,
    lastStart, cycleDay, inPeriod, periodDay, currentRun,
    nextStart, ovDay, ovDate, fertileStart, fertileEnd,
    daysToNext, overdue, phaseKey,
    predicted, fertileMap, ovulationMap, predMap, phaseMap,
    hasData: runs.length > 0,
  };
}

/* ---------- Тема и навигация ---------- */

function applyTheme() {
  const dark = state.theme === 'dark';
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#17131c' : '#f9f1e7');
}
function updateThemeIcon() {
  const btn = $('#themeBtn');
  if (!btn) return;
  btn.innerHTML = state.theme === 'dark' ? I.sun : I.moon;
  const label = tr(state.theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
  btn.setAttribute('aria-label', label);
  btn.setAttribute('title', label);
}
function updateNav() {
  $$('.tab, .mnav-btn').forEach(b => {
    const on = b.dataset.tab === ui.view;
    b.classList.toggle('active', on);
    if (on) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
}
function scrollTopAll(smooth) {
  const main = $('#main');
  if (main) {
    try { main.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }); } catch (e) { main.scrollTop = 0; }
  }
  try { window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }); } catch (e) { window.scrollTo(0, 0); }
}
function setView(view) {
  ui.view = ['today', 'calendar', 'diary', 'stats'].includes(view) ? view : 'calendar';
  render();
  scrollTopAll(true);
}

/* ---------- Язык интерфейса ---------- */

const LANG_RU_NAMES = { ru: 'Русский', en: 'English' };

function langSwitchHTML() {
  const cur = langNow();
  return LANGS.map(code => `<button type="button" class="seg ${cur === code ? 'on' : ''}" data-act="set-lang" data-lang="${code}" data-no-i18n aria-pressed="${cur === code}">${LANG_RU_NAMES[code]}</button>`).join('');
}

// Статические части страницы (шапка, мобильная навигация, экран замка, title, meta)
function applyLangStatic() {
  document.documentElement.lang = langNow();
  document.title = tr('Ясный цикл — женский календарь');
  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', tr('Ясный цикл — женский календарь цикла. Работает офлайн, без рекламы и аккаунтов. Данные остаются на вашем устройстве.'));
  const mt = document.querySelector('meta[name="apple-mobile-web-app-title"]');
  if (mt) mt.setAttribute('content', tr('Ясный цикл'));

  const skip = $('.skip-link');
  if (skip) skip.textContent = tr('Перейти к содержанию');
  const brand = $('.brand');
  if (brand) {
    brand.setAttribute('aria-label', tr('Ясный цикл — на главную'));
    const bs = $('.brand-text strong');
    if (bs) bs.textContent = tr('Ясный цикл');
    const bl = $('.brand-text small');
    if (bl) bl.textContent = tr('женский календарь');
  }
  const tabRu = { today: 'Сегодня', calendar: 'Календарь', diary: 'Дневник', stats: 'Статистика' };
  $$('.tabs .tab, .mobilenav .mnav-btn').forEach(b => {
    const lab = tr(tabRu[b.dataset.tab] || '');
    const sp = b.querySelector('span');
    if (sp) sp.textContent = lab;
    if (b.classList.contains('tab')) b.setAttribute('aria-label', lab);
  });
  const tabsNav = $('.tabs');
  if (tabsNav) tabsNav.setAttribute('aria-label', tr('Разделы'));
  const mnav = $('.mobilenav');
  if (mnav) mnav.setAttribute('aria-label', tr('Разделы'));
  const addBtn = $('#addProfileBtn');
  if (addBtn) {
    const l = tr('Добавить профиль');
    addBtn.setAttribute('aria-label', l);
    addBtn.setAttribute('title', l);
  }
  const setBtn = $('.top-actions [data-act="open-settings"]');
  if (setBtn) {
    const l = tr('Настройки');
    setBtn.setAttribute('aria-label', l);
    setBtn.setAttribute('title', l);
  }
  const lockT = $('#lockTitle');
  if (lockT) lockT.textContent = tr('Ясный цикл');
  const lockP = $('.lock-card p:not(.lock-error)');
  if (lockP) lockP.textContent = tr('Введите код, чтобы открыть календарь');
  const lockIn = $('#lockInput');
  if (lockIn) lockIn.setAttribute('aria-label', tr('Код из 4 цифр'));
  const lockErr = $('#lockError');
  if (lockErr) lockErr.textContent = tr('Неверный код. Попробуйте ещё раз.');
  const lockBtn = $('#lockForm button[type="submit"]');
  if (lockBtn) lockBtn.textContent = tr('Открыть');
  updateThemeIcon();
  updateProfileButton();
}

function refreshOpenDialogs() {
  const sd = $('#settingsDialog');
  if (sd && sd.open) openSettings();
  const pd = $('#profilesDialog');
  if (pd && pd.open) openProfiles();
  const ad = $('#addProfileDialog');
  if (ad && ad.open) openAddProfile();
}

function setLang(code) {
  if (!LANGS.includes(code)) return;
  if (store.lang === code) return;
  store.lang = code;
  save();
  applyLangStatic();
  render();
  refreshOpenDialogs();
  const pa = $('#printArea');
  if (pa) pa.innerHTML = '';
}

/* ---------- Тосты ---------- */

let toastTimer = null;
let toastAction = null;
function toast(msg, opts) {
  const el = $('#toast');
  if (!el) return;
  toastAction = opts && typeof opts.fn === 'function' ? opts.fn : null;
  el.innerHTML = `<span>${esc(tr(msg))}</span>${toastAction ? `<button type="button" id="toastAction">${esc(tr((opts && opts.label) || 'Отменить'))}</button>` : ''}`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    toastAction = null;
  }, toastAction ? 5200 : 2600);
  const btn = $('#toastAction');
  if (btn) {
    btn.addEventListener('click', () => {
      const fn = toastAction;
      toastAction = null;
      el.classList.remove('show');
      clearTimeout(toastTimer);
      if (fn) fn();
    }, { once: true });
  }
}

let savedTimer = null;
function flashSaved() {
  const el = $('#saveState');
  if (!el) return;
  el.classList.add('show');
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => el.classList.remove('show'), 1600);
}

/* ---------- Главный рендер ---------- */

function render() {
  today = todayStr();
  applyTheme();
  updateThemeIcon();
  if (ui.view !== 'today' && !computeData(today).hasData) ui.view = 'today';
  updateNav();
  updateProfileButton();
  const main = $('#main');
  if (!main) return;
  let html = '';
  if (ui.view === 'calendar') html = viewCalendar();
  else if (ui.view === 'diary') html = viewDiary();
  else if (ui.view === 'stats') html = viewStats();
  else html = viewToday();
  main.innerHTML = html;
  localizeElement(main);
}

let today = todayStr();

/* ---------- Экран «Сегодня» ---------- */

function viewToday() {
  const d = computeData(today);
  const now = parseYMD(today);
  const name = state.settings.name.trim();
  const dateLine = `${weekdayCap(now.getDay())} · ${fmtDate(today, true)}`;
  const head = `<div class="page-head">
    <p class="eyebrow">${dateLine}</p>
    <h1>${name ? `Приветствую, ${esc(name)}` : 'Ваш цикл сегодня'}</h1>
  </div>`;

  if (!d.hasData) return head + onboardHTML();

  const ph = PHASES[d.phaseKey];
  const pname = ph.name;

  let title = '';
  let sub = '';
  let note = '';

  if (d.phaseKey === 'menstruation') {
    title = `Идёт ${d.periodDay}-й день месячных`;
    sub = `День ${d.cycleDay} цикла. Обычная длительность — ${d.predLen} ${daysWord(d.predLen)}; её можно поправить в календаре.`;
  } else if (d.overdue > 0) {
    title = `Задержка ${d.overdue} ${daysWord(d.overdue)}`;
    sub = `Месячные ожидались ${fmtDate(d.nextStart)}. Небольшие сдвиги бывают. Если задержка затянулась — это повод поговорить с врачом.`;
  } else {
    if (d.daysToNext === 0) {
      title = 'Месячные ожидаются сегодня';
      sub = `Сегодня ${d.cycleDay}-й день цикла. Отметьте начало, когда они начнутся.`;
    } else {
      title = d.daysToNext === 1 ? 'До следующих месячных 1 день' : `До следующих месячных ${d.daysToNext} ${daysWord(d.daysToNext)}`;
      const lo = fmtDateShort(addDays(d.nextStart, -d.spread));
      const hi = fmtDateShort(addDays(d.nextStart, d.spread));
      sub = `Ожидаются ${fmtDate(d.nextStart)}. Возможный разброс: ${lo} – ${hi}.`;
    }
  }

  const lastRun = d.runs.length ? d.runs[d.runs.length - 1] : null;
  const endGap = lastRun ? diffDays(lastRun.end, today) : -1;
  const canEnd = d.inPeriod || (lastRun && endGap >= 0 && endGap <= 3 && diffDays(lastRun.start, today) + 1 <= 12);
  const periodBtns = `<div class="period-actions">
    <button type="button" class="btn ${d.inPeriod ? 'btn-secondary' : 'btn-primary'}" data-act="start-period-today">${I.drop}<span>Начало месячных</span></button>
    <button type="button" class="btn ${canEnd ? 'btn-primary' : 'btn-secondary'}" data-act="end-period-today">${I.check}<span>Конец месячных</span></button>
  </div>`;

  // Кольцо
  const R = 88;
  const C = 2 * Math.PI * R;
  const progress = clamp((d.cycleDay || 1) / Math.max(d.avg, 1), 0.02, 1);
  const offset = C * (1 - progress);
  const ring = `<div class="ring-wrap" style="color:${ph.color}">
    <svg class="ring" viewBox="0 0 220 220" aria-hidden="true">
      <circle class="ring-dashes" cx="110" cy="110" r="73"></circle>
      <circle class="ring-track" cx="110" cy="110" r="88"></circle>
      <circle class="ring-progress" cx="110" cy="110" r="88" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 110 110)"></circle>
    </svg>
    <div class="ring-center">
      <div class="ring-num">${d.cycleDay || '—'}</div>
      <div class="ring-label">день цикла</div>
    </div>
  </div>`;

  const activeStep = d.phaseKey === 'fertile' ? 'ovulation' : d.phaseKey;
  const catKey = activeStep;
  const phaseRail = `<div class="phase-rail" aria-label="Фазы цикла">
    ${[['menstruation', 'Менструация'], ['follicular', 'Фолликулярная'], ['ovulation', 'Овуляция'], ['luteal', 'Лютеиновая']]
      .map(([k, label]) => `<span class="phase-step ${k === activeStep ? 'on' : ''}" style="--sc:${PHASES[k].color}">${label}</span>`).join('')}
  </div>`;

  const hero = `<section class="hero" style="--phase:${ph.color};--phase-soft:${ph.soft}">
    ${HERO_ORNAMENT}
    <button type="button" class="hero-cat cat-${catKey}" data-act="pet-cat" aria-label="Котик-компаньон: погладить" title="Погладить котика"></button>
    ${ring}
    <h2 class="hero-title">${esc(title)}</h2>
    <p class="hero-sub">${esc(sub)}</p>
    ${note}
    <div class="hero-actions">
      ${periodBtns}
      <button type="button" class="btn btn-soft" data-act="go-diary" data-date="${today}">${I.edit}<span>Записать день</span></button>
    </div>
    <div class="hero-stats">
      <div class="hero-stat"><div class="k">Овуляция</div><div class="v">${fmtDateShort(d.ovDate)}</div><div class="s">календарная оценка</div></div>
      <div class="hero-stat"><div class="k">Фертильное окно</div><div class="v">${fmtRangeShort(d.fertileStart, d.fertileEnd)}</div><div class="s">дни до и после</div></div>
      <div class="hero-stat"><div class="k">Средний цикл</div><div class="v">${d.avg} ${daysWord(d.avg)}</div><div class="s">${d.recent.length ? `по ${d.recent.length} ${plural(d.recent.length, 'циклу', 'циклам', 'циклам')}` : 'по настройкам'}</div></div>
    </div>
  </section>`;

  // Быстрая отметка
  const tday = dayData(today) || normalizeDay({});
  const moodChips = MOODS.map(m => {
    const on = tday.mood.includes(m.id);
    return `<button type="button" class="chip mood-chip ${on ? 'on' : ''}" style="--mc:${m.color}" data-act="toggle-today-mood" data-id="${m.id}" aria-pressed="${on}"><span class="dot"></span>${esc(m.label)}</button>`;
  }).join('');
  const symChips = QUICK_SYMPTOMS.map(s => {
    const on = tday.symptoms.includes(s);
    return `<button type="button" class="chip ${on ? 'on' : ''}" data-act="toggle-today-symptom" data-id="${esc(s)}" aria-pressed="${on}">${esc(s)}</button>`;
  }).join('');

  const quickCard = `<div class="card quick-card">
    <div class="card-head">
      <span class="card-icon">${I.heart}</span>
      <h3>Как вы себя чувствуете?</h3>
      <span class="hint">записывается сразу</span>
    </div>
    <div class="quick-label">Настроение</div>
    <div class="chips">${moodChips}</div>
    <div class="quick-label" style="margin-top:14px">Частые симптомы</div>
    <div class="chips">${symChips}</div>
    <div class="quick-foot">
      <span class="disclaimer" style="margin-top:0">${I.info}Все остальные симптомы, боль, температуру и заметку можно добавить в дневнике.</span>
      <button type="button" class="link-btn" data-act="go-diary" data-date="${today}">Открыть дневник ${I.arrow}</button>
    </div>
  </div>`;

  // Фаза
  const tips = ph.tips.map(t => `<div class="tip"><strong>${esc(t[0])}</strong>${esc(t[1])}</div>`).join('');
  const phaseCard = `<div class="card phase-card">
    <div class="card-head">
      <span class="card-icon" style="background:${ph.soft};color:${ph.color}">${I.leaf}</span>
      <h3>${esc(pname)}: что происходит</h3>
    </div>
    ${phaseRail}
    <p class="phase-desc">${esc(ph.desc)}</p>
    <div class="phase-grid">${tips}</div>
    <div class="disclaimer">${I.shield}<span>Календарный прогноз — не диагноз и не метод контрацепции. Овуляция может сдвигаться из-за стресса, болезни или перелётам.</span></div>
  </div>`;

  // Ближайшие события
  const events = [];
  if (d.nextStart) {
    const when = d.overdue > 0
      ? `задержка ${d.overdue} ${daysWord(d.overdue)}`
      : d.daysToNext === 0 ? 'сегодня' : d.daysToNext === 1 ? 'завтра' : `через ${d.daysToNext} ${daysWord(d.daysToNext)}`;
    events.push({
      color: 'var(--berry)',
      title: 'Следующие месячные',
      desc: `${fmtDate(d.nextStart)} · возможный разброс ± ${d.spread} ${daysWord(d.spread)}`,
      when,
    });
  }
  if (d.ovDate) {
    const left = diffDays(today, d.ovDate);
    events.push({
      color: 'var(--gold)',
      title: 'Овуляция (оценка)',
      desc: fmtDate(d.ovDate),
      when: left < 0 ? 'прошла' : left === 0 ? 'сегодня' : `через ${left} ${daysWord(left)}`,
    });
  }
  if (d.fertileStart && d.fertileEnd) {
    const started = diffDays(d.fertileStart, today) >= 0;
    const ended = diffDays(today, d.fertileEnd) > 0;
    const left = diffDays(today, d.fertileStart);
    events.push({
      color: 'var(--sage)',
      title: 'Фертильное окно',
      desc: fmtRangeShort(d.fertileStart, d.fertileEnd),
      when: ended ? 'прошло' : started ? (diffDays(today, d.fertileEnd) === 0 ? 'сегодня' : 'идёт') : `через ${left} ${daysWord(left)}`,
    });
  }
  const timeline = events.map(e => `<div class="tl-item" style="--tc:${e.color}">
      <span class="tl-dot"></span>
      <div class="tl-main"><div class="t">${esc(e.title)}</div><div class="d">${esc(e.desc)}</div></div>
      <div class="tl-when">${esc(e.when)}</div>
    </div>`).join('');

  const upcomingCard = `<div class="card">
    <div class="card-head">
      <span class="card-icon gold">${I.clock}</span>
      <h3>Ближайшие даты</h3>
      <span class="hint">${d.recent.length ? 'по вашим циклам' : 'по настройкам'}</span>
    </div>
    <div class="timeline">${timeline}</div>
    <div class="disclaimer">${I.info}<span>Если цикл нерегулярный, даты могут сдвигаться. Прогноз обновится, когда вы отметите начало следующих месячных.</span></div>
  </div>`;

  const charityCard = store.showCharity !== false ? `<div class="section">
    <section class="card charity-card" aria-label="Помощь котикам">
      <div class="charity-icon" aria-hidden="true">${I.paw}</div>
      <div class="charity-text">
        <h3>Помочь котикам</h3>
        <p>Приложение бесплатное и без рекламы. Если хочется сделать доброе дело, можно поддержать приют «Муркоша»: ссылка ведёт на официальный сайт, пожертвование проходит там.</p>
      </div>
      <div class="charity-actions">
        <a class="btn btn-soft btn-sm" href="https://murkosha.ru/kak-pomoch" target="_blank" rel="noopener noreferrer">${I.heart}<span>Помочь</span></a>
        <button type="button" class="link-btn" data-act="hide-charity">Скрыть блок</button>
      </div>
    </section>
  </div>` : '';

  const foot = `<p class="disclaimer" style="justify-content:center;margin-top:22px">${I.shield}<span>Данные хранятся только на этом устройстве. Работает без интернета и аккаунта.</span></p>`;

  return head + hero
    + `<div class="section">${quickCard}</div>`
    + `<div class="section">${phaseCard}</div>`
    + `<div class="section">${upcomingCard}</div>`
    + charityCard
    + foot;
}

function onboardHTML() {
  return `<section class="onboard">
    <span class="onboard-cat" aria-hidden="true"></span>
    <span class="onboard-bloom">${LOGO_MARK}</span>
    <h1>Ваш цикл — спокойно и понятно</h1>
    <p>Отметьте, когда начались последние месячные. «Ясный цикл» посчитает день цикла, фазу и следующие даты. Всё остаётся только на этом устройстве.</p>
    <div class="onboard-lang">
      <div class="segmented" role="group" aria-label="Язык / Language">${langSwitchHTML()}</div>
    </div>
    <form class="onboard-form" id="onboardForm" novalidate>
      <div class="field">
        <label for="obDate">Первый день месячных</label>
        <input class="input" type="date" id="obDate" name="obDate" value="${today}" max="${today}" required>
      </div>
      <div class="field">
        <label for="obCycle">Длина цикла, дн.</label>
        <input class="input input-num" type="number" id="obCycle" name="obCycle" value="${state.settings.cycleLength}" min="15" max="60" inputmode="numeric" required>
      </div>
      <div class="field">
        <label for="obPeriod">Дней месячных</label>
        <input class="input input-num" type="number" id="obPeriod" name="obPeriod" value="${state.settings.periodLength}" min="1" max="12" inputmode="numeric" required>
      </div>
      <button type="submit" class="btn btn-primary">${I.arrow}<span>Создать календарь</span></button>
    </form>
    <div class="onboard-history">
      <button type="button" class="btn btn-secondary btn-block" data-act="open-history">${I.clock}<span>Внести прошлые месячные</span></button>
      <p class="onboard-history-note">Если вы вели календарь в другом приложении</p>
    </div>
    <div class="onboard-foot">
      <span>${I.shield}Без рекламы и аккаунта</span>
      <span>${I.check}Работает офлайн</span>
      <span>${I.upload}<button type="button" class="link-btn" data-act="import-trigger">Импортировать резервную копию</button></span>
      <span>${I.shield}<a class="link-btn" href="privacy.html" target="_blank" rel="noopener">Политика конфиденциальности</a></span>
    </div>
  </section>`;
}

/* ---------- Календарь ---------- */

function viewCalendar() {
  const d = computeData(today);
  const y = ui.calMonth.getFullYear();
  const m = ui.calMonth.getMonth();
  const first = new Date(y, m, 1);
  const offset = (first.getDay() + 6) % 7; // Понедельник — первый
  const gridStart = new Date(y, m, 1 - offset);

  const cells = [];
  for (let i = 0; i < 42; i++) {
    const dt = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    cells.push(renderDayCell(dt, m, d));
  }

  const head = `<div class="page-head page-head-compact">
    <p class="eyebrow" style="margin-bottom:0">Месячные, прогноз и фертильные дни</p>
  </div>`;

  const card = `<div class="card">
    <div class="cal-top">
      <button type="button" class="cal-month" data-act="cal-today" title="Вернуться к текущему месяцу">${monthTitle(m, y)}</button>
      <div class="cal-nav">
        <button type="button" class="btn btn-ghost btn-sm today-btn" data-act="cal-today">Сегодня</button>
        <button type="button" class="icon-btn" data-act="cal-step" data-delta="-1" aria-label="Предыдущий месяц">${I.chevL}</button>
        <button type="button" class="icon-btn" data-act="cal-step" data-delta="1" aria-label="Следующий месяц">${I.chevR}</button>
      </div>
    </div>
    <div class="cal-weekdays">
      ${weekdayShortList().map(w => `<span>${w}</span>`).join('')}
    </div>
    <div class="cal-grid" role="group" aria-label="Календарь за ${monthTitle(m, y)}">
      ${cells.join('')}
    </div>
    <div class="legend">
      <span><i class="sw period"></i>Месячные</span>
      <span><i class="sw predicted"></i>Прогноз</span>
      <span><i class="sw follicular"></i>Фолликулярная</span>
      <span><i class="sw fertile"></i>Фертильные дни</span>
      <span><i class="sw ov"></i>Овуляция</span>
      <span><i class="sw luteal"></i>Лютеиновая</span>
      <span><i class="log-dot" style="background:var(--plum);display:inline-block"></i>Есть записи</span>
    </div>
    <div class="cal-history">
      <button type="button" class="btn btn-ghost btn-sm" data-act="open-history">${I.clock}<span>Внести прошлые месячные</span></button>
    </div>
  </div>`;

  return head + card + dayDetailHTML(ui.selectedDate, d);
}

function renderDayCell(dt, curMonth, d) {
  const key = ymd(dt);
  const dd = dayData(key);
  const isActual = !!(dd && dd.period);
  const isPred = !isActual && !!d.predMap[key];
  const isFertile = !isActual && !isPred && !!d.fertileMap[key];
  const isOv = !isActual && !isPred && !!d.ovulationMap[key];
  const phase = (!isActual && !isPred) ? d.phaseMap[key] : null;
  const cls = ['day'];
  if (dt.getMonth() !== curMonth) cls.push('other');
  if (key === today) cls.push('today');
  if (isActual) cls.push('period');
  if (isPred) cls.push('predicted');
  if (isFertile) cls.push('fertile');
  if (phase === 'follicular') cls.push('follicular');
  if (phase === 'luteal') cls.push('luteal');
  if (isOv) cls.push('ovulation');
  if (key === ui.selectedDate) cls.push('selected');

  const marks = [];
  if (isOv) marks.push('<span class="ov-dot"></span>');
  if (hasLog(dd)) marks.push('<span class="log-dot"></span>');

  let aria = fmtDate(key, true);
  if (isActual) aria += ', месячные';
  else if (isPred) aria += ', прогноз месячных';
  else if (isOv) aria += ', овуляция';
  else if (isFertile) aria += ', фертильные дни';
  else if (phase === 'follicular') aria += ', фолликулярная фаза';
  else if (phase === 'luteal') aria += ', лютеиновая фаза';
  if (key === today) aria += ', сегодня';

  return `<button type="button" class="${cls.join(' ')}" data-act="pick-day" data-date="${key}" aria-label="${aria}" aria-pressed="${key === ui.selectedDate}">
    <span class="num">${dt.getDate()}</span>
    <span class="marks">${marks.join('')}</span>
  </button>`;
}

function dayDetailHTML(key, d) {
  const dk = computeData(key);
  const dd = dayData(key) || normalizeDay({});
  const ph = PHASES[dk.phaseKey] || null;
  const isFuture = key > today;

  const isPred = !!(d.predMap[key] && !dd.period);
  const isFert = !dd.period && !isPred && !!d.fertileMap[key];
  const isOv = !dd.period && !!d.ovulationMap[key];

  const badges = [];
  if (key === today) badges.push('<span class="badge berry">Сегодня</span>');
  if (dd.period) badges.push(`<span class="badge berry">Месячные · день ${dk.periodDay || 1}</span>`);
  else if (isPred) badges.push('<span class="badge berry">Прогноз месячных</span>');
  if (isFert) badges.push('<span class="badge gold">Фертильное окно</span>');
  if (isOv) badges.push('<span class="badge gold">Овуляция</span>');

  let subBits = [];
  if (isFuture) subBits.push('Будущая дата');
  if (d.hasData && dk.cycleDay) subBits.push(`день ${dk.cycleDay} цикла`);
  if (ph && d.hasData) subBits.push(ph.name.toLowerCase());

  const flows = [1, 2, 3].map(f => `<button type="button" class="seg ${dd.flow === f ? 'on' : ''}" data-act="set-day-flow" data-flow="${f}">${FLOW_LABEL[f]}</button>`).join('');

  const logBits = [];
  if (dd.mood.length) logBits.push(...dd.mood.map(id => MOOD_MAP[id]?.label).filter(Boolean));
  if (dd.symptoms.length) logBits.push(...dd.symptoms.slice(0, 3));
  if (dd.note.trim()) logBits.push('заметка');
  const logSummary = logBits.length
    ? `<div class="chips" style="margin-top:14px">${logBits.map(t => `<span class="mini-tag">${esc(t)}</span>`).join('')}</div>`
    : '<p class="dlg-note" style="margin-top:14px">Записей за этот день пока нет.</p>';

  return `<div class="card day-card">
    <div class="day-card-top">
      <div>
        <h3>${fmtLong(key)}</h3>
        <p class="sub">${esc(subBits.join(' · '))}</p>
      </div>
      <div>${badges.join(' ')}</div>
    </div>
    <div class="toggle-row">
      <div class="tl">
        <strong>Месячные в этот день</strong>
        <small>Отметьте, если в этот день шли месячные — прогноз пересчитается</small>
      </div>
      <button type="button" class="switch" role="switch" aria-checked="${dd.period}" aria-label="Месячные в этот день" data-act="toggle-day-period"></button>
    </div>
    ${dd.period ? `<div class="flow-row">
      <div class="quick-label">Интенсивность</div>
      <div class="segmented">${flows}</div>
    </div>` : ''}
    ${logSummary}
    <div class="hero-actions" style="justify-content:flex-start;margin-top:16px">
      <button type="button" class="btn btn-secondary btn-sm" data-act="go-diary" data-date="${key}">${I.edit}<span>Открыть дневник</span></button>
    </div>
  </div>`;
}

/* ---------- Дневник ---------- */

function viewDiary() {
  const key = ui.diaryDate;
  if (key > today) ui.diaryDate = today;
  const d = computeData(today);
  const dd = dayData(key) || normalizeDay({});
  const cycleDay = d.lastStart && key >= d.lastStart ? diffDays(d.lastStart, key) + 1 : null;
  const dayPhase = (() => {
    if (!d.lastStart || key < d.lastStart) return null;
    if (dd.period) return 'menstruation';
    const cd = cycleDay;
    if (cd === d.ovDay) return 'ovulation';
    if (cd >= d.ovDay - 5 && cd <= d.ovDay + 1) return 'fertile';
    if (cd < d.ovDay - 5) return 'follicular';
    return 'luteal';
  })();

  const head = `<div class="page-head">
    <p class="eyebrow">Дневник самочувствия</p>
    <h1>Как вы себя чувствуете?</h1>
  </div>`;

  const nav = `<div class="date-nav">
    <button type="button" class="icon-btn" data-act="diary-step" data-delta="-1" aria-label="Предыдущий день">${I.chevL}</button>
    <div class="date-display">${fmtLong(key)}</div>
    <button type="button" class="icon-btn" data-act="diary-step" data-delta="1" aria-label="Следующий день">${I.chevR}</button>
    <input class="input" type="date" data-bind="diaryDate" value="${key}" max="${today}" aria-label="Выбрать дату">
    <button type="button" class="btn btn-ghost btn-sm" data-act="diary-today">Сегодня</button>
    <span class="save-state" id="saveState">${I.check}Сохранено</span>
  </div>`;

  const meta = `<div class="diary-meta">
    ${key === today ? '<span class="badge sage">Сегодня</span>' : ''}
    ${cycleDay ? `<span class="badge">День ${cycleDay} цикла</span>` : ''}
    ${dayPhase ? `<span class="badge">${PHASES[dayPhase].name}</span>` : ''}
    ${dd.period ? `<span class="badge berry">Месячные${dd.flow ? ' · ' + FLOW_LABEL[dd.flow].toLowerCase() : ''}</span>` : ''}
  </div>`;

  // Месячные
  const flows = [1, 2, 3].map(f => `<button type="button" class="seg ${dd.flow === f ? 'on' : ''}" data-act="set-diary-flow" data-flow="${f}">${FLOW_LABEL[f]}</button>`).join('');
  const periodCard = `<div class="card">
    <div class="card-head">
      <span class="card-icon">${I.drop}</span>
      <h3>Месячные</h3>
    </div>
    <div class="toggle-row">
      <div class="tl"><strong>Месячные идут</strong><small>Отметьте день, чтобы обновить прогноз</small></div>
      <button type="button" class="switch" role="switch" aria-checked="${dd.period}" aria-label="Месячные идут" data-act="toggle-diary-period"></button>
    </div>
    ${dd.period ? `<div class="flow-row">
      <div class="quick-label">Интенсивность</div>
      <div class="segmented">${flows}</div>
    </div>` : ''}
  </div>`;

  // Настроение
  const moodChips = MOODS.map(m => {
    const on = dd.mood.includes(m.id);
    return `<button type="button" class="chip mood-chip ${on ? 'on' : ''}" style="--mc:${m.color}" data-act="toggle-diary-mood" data-id="${m.id}" aria-pressed="${on}"><span class="dot"></span>${esc(m.label)}</button>`;
  }).join('');
  const moodCard = `<div class="card">
    <div class="card-head">
      <span class="card-icon sage">${I.heart}</span>
      <h3>Настроение</h3>
      <span class="hint">можно выбрать несколько</span>
    </div>
    <div class="chips">${moodChips}</div>
  </div>`;

  // Симптомы
  const symChips = SYMPTOMS.map(s => {
    const on = dd.symptoms.includes(s);
    return `<button type="button" class="chip ${on ? 'on' : ''}" data-act="toggle-diary-symptom" data-id="${esc(s)}" aria-pressed="${on}">${esc(s)}</button>`;
  }).join('');
  const symCard = `<div class="card">
    <div class="card-head">
      <span class="card-icon plum" style="background:var(--plum-soft);color:var(--plum)">${I.spark}</span>
      <h3>Симптомы</h3>
      <span class="hint">отметьте всё, что замечаете</span>
    </div>
    <div class="chips">${symChips}</div>
  </div>`;

  // Самочувствие: боль и энергия
  const painBtns = [0, 1, 2, 3, 4, 5].map(v => `<button type="button" class="scale-btn ${dd.pain === v ? 'on' : ''}" data-act="set-diary-pain" data-value="${v}" aria-pressed="${dd.pain === v}">${v}</button>`).join('');
  const energyBtns = [1, 2, 3, 4, 5].map(v => `<button type="button" class="scale-btn ${dd.energy === v ? 'on' : ''}" data-act="set-diary-energy" data-value="${v}" aria-pressed="${dd.energy === v}">${v}</button>`).join('');
  const wellCard = `<div class="card">
    <div class="card-head">
      <span class="card-icon gold">${I.spark}</span>
      <h3>Самочувствие</h3>
    </div>
    <div class="field">
      <span class="field-label">Боль — ${dd.pain}/5</span>
      <div class="scale">${painBtns}</div>
      <div class="scale-caption">${PAIN_LABELS[dd.pain]}</div>
    </div>
    <div class="field" style="margin-top:16px">
      <span class="field-label">Энергия${dd.energy ? ` — ${dd.energy}/5` : ''}</span>
      <div class="scale">${energyBtns}</div>
      <div class="scale-caption">${ENERGY_LABELS[dd.energy]}</div>
    </div>
  </div>`;

  // Детали и заметка
  const detailsCard = `<div class="card">
    <div class="card-head">
      <span class="card-icon sky">${I.edit}</span>
      <h3>Детали и заметка</h3>
    </div>
    <div class="two-col">
      <div class="field">
        <label for="tempInput">Базальная температура</label>
        <div class="temp-wrap">
          <input class="input" id="tempInput" data-bind="diary-temp" inputmode="decimal" placeholder="36,6" value="${dd.temp != null ? String(dd.temp).replace('.', ',') : ''}" autocomplete="off" aria-label="Базальная температура">
          <span class="unit">°C</span>
        </div>
      </div>
      <div class="field">
        <span class="field-label">Близость</span>
        <div class="toggle-row" style="min-height:44px">
          <div class="tl"><strong style="font-size:13.5px">${dd.sex ? 'Отмечено' : 'Не отмечено'}</strong></div>
          <button type="button" class="switch" role="switch" aria-checked="${dd.sex}" aria-label="Близость" data-act="toggle-diary-sex"></button>
        </div>
      </div>
    </div>
    <div class="field" style="margin-top:14px">
      <label for="noteInput">Заметка</label>
      <textarea class="textarea" id="noteInput" data-bind="diary-note" placeholder="Как прошёл день, что хочется запомнить…">${esc(dd.note)}</textarea>
    </div>
  </div>`;

  // Последние записи
  const recentKeys = Object.keys(state.days)
    .filter(k => k <= today && hasLog(state.days[k]))
    .sort().reverse().slice(0, 6);
  let recentCard = '';
  if (recentKeys.length) {
    const rows = recentKeys.map(k => {
      const x = state.days[k];
      const tags = [];
      if (x.period) tags.push(`<span class="mini-tag berry">${FLOW_LABEL[x.flow] || 'Месячные'}</span>`);
      x.mood.slice(0, 2).forEach(id => tags.push(`<span class="mini-tag">${esc(MOOD_MAP[id]?.label || id)}</span>`));
      if (x.symptoms.length) tags.push(`<span class="mini-tag">симптомов: ${x.symptoms.length}</span>`);
      if (x.temp) tags.push(`<span class="mini-tag">${String(x.temp).replace('.', ',')}°</span>`);
      if (x.note.trim()) tags.push('<span class="mini-tag">заметка</span>');
      return `<button type="button" class="recent-item" data-act="go-diary" data-date="${k}">
        <span class="recent-date">${fmtDateShort(k)}${k.slice(0, 4) !== today.slice(0, 4) ? ' ' + k.slice(2, 4) : ''}</span>
        <span class="recent-tags">${tags.join('')}</span>
        <span style="color:var(--muted);display:grid">${I.chevR}</span>
      </button>`;
    }).join('');
    recentCard = `<div class="card">
      <div class="card-head">
        <span class="card-icon">${I.clock}</span>
        <h3>Последние записи</h3>
      </div>
      <div class="recent-list">${rows}</div>
    </div>`;
  }

  return head + nav + meta
    + `<div class="section">${periodCard}</div>`
    + `<div class="section">${moodCard}</div>`
    + `<div class="section">${symCard}</div>`
    + `<div class="section">${wellCard}</div>`
    + `<div class="section">${detailsCard}</div>`
    + (recentCard ? `<div class="section">${recentCard}</div>` : '');
}

/* ---------- Статистика ---------- */

function chartSVG(cycles) {
  const data = cycles.slice(-8);
  if (!data.length) {
    return `<div class="empty" style="padding:26px 10px">
      <h3>График пока пуст</h3>
      <p>Он появится, когда завершится первый цикл: отметьте начало месячных, затем следующие.</p>
    </div>`;
  }
  const W = 640, H = 236;
  const left = 36, right = 14, top = 26, bottom = 36;
  const plotW = W - left - right;
  const plotH = H - top - bottom;
  const lens = data.map(c => c.length);
  const minV = Math.max(0, Math.min(21, ...lens) - 2);
  const maxV = Math.max(35, ...lens) + 4;
  const y = v => top + plotH - ((v - minV) / (maxV - minV)) * plotH;
  const avg = Math.round(lens.reduce((a, b) => a + b, 0) / lens.length);

  const slotW = plotW / data.length;
  const barW = Math.min(34, slotW * 0.48);

  let grid = '';
  const bandTop = y(35), bandBottom = y(21);
  grid += `<rect class="ch-band" x="${left}" y="${bandTop.toFixed(1)}" width="${plotW}" height="${(bandBottom - bandTop).toFixed(1)}" rx="6"></rect>`;
  [21, 28, 35].forEach(v => {
    const yy = y(v);
    grid += `<line class="ch-grid" x1="${left}" y1="${yy.toFixed(1)}" x2="${left + plotW}" y2="${yy.toFixed(1)}"></line>`;
    grid += `<text class="ch-axis" x="${left - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end">${v}</text>`;
  });

  const bars = data.map((c, i) => {
    const cx = left + slotW * i + slotW / 2;
    const yy = y(c.length);
    const h = top + plotH - yy;
    const x = cx - barW / 2;
    const d = parseYMD(c.start);
    const label = monthShort(d.getMonth());
    const tip = `Цикл с ${fmtDate(c.start)}: ${c.length} ${daysWord(c.length)}`;
    return `<g>
      <title>${esc(tip)}</title>
      <rect class="ch-bar" x="${x.toFixed(1)}" y="${yy.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="7"></rect>
      <text class="ch-val" x="${cx.toFixed(1)}" y="${(yy - 8).toFixed(1)}" text-anchor="middle">${c.length}</text>
      <text class="ch-axis" x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle">${label}</text>
    </g>`;
  }).join('');

  const avgY = y(avg);
  const avgLine = `<line class="ch-avg" x1="${left}" y1="${avgY.toFixed(1)}" x2="${left + plotW}" y2="${avgY.toFixed(1)}"></line>`;

  return `<div class="chart-wrap">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="График длины циклов">
      ${grid}
      ${bars}
      ${avgLine}
    </svg>
  </div>
  <div class="chart-legend">
    <span><i style="background:var(--sage-soft);border:1px solid var(--sage)"></i>Норма 21–35 дней</span>
    <span><i style="background:var(--berry)"></i>Ваш цикл</span>
    <span><i style="background:transparent;border-top:2px dashed var(--berry-strong);height:0;width:14px"></i>Среднее: ${avg} ${daysWord(avg)}</span>
  </div>`;
}

function viewStats() {
  const d = computeData(today);
  const head = `<div class="page-head">
    <p class="eyebrow">Ваши ритмы</p>
    <h1>Статистика</h1>
    <p class="lead">Считается только по вашим отметкам. Прогноз — оценка по календарю, а не диагноз.</p>
  </div>`;

  if (!d.hasData) {
    return head + `<div class="card empty">
      <div class="big-ico">${I.spark}</div>
      <h3>Пока нечего считать</h3>
      <p>Отметьте начало месячных, и здесь появится статистика циклов, длительности и регулярности.</p>
      <div class="hero-actions" style="margin-top:18px">
        <button type="button" class="btn btn-primary" data-act="tab" data-tab="today">${I.arrow}<span>Перейти к календарю</span></button>
      </div>
    </div>`;
  }

  const n = d.recent.length;
  const avgCard = `<div class="stat-card">
    <div class="k">Средний цикл</div>
    <div class="v">${d.avg}<small>дн.</small></div>
    <div class="s">${n ? `по ${n} ${plural(n, 'циклу', 'циклам', 'циклам')}` : 'по настройкам: отметьте прошлые месячные'}</div>
  </div>`;
  const periodCard = `<div class="stat-card">
    <div class="k">Месячные</div>
    <div class="v">${d.predLen}<small>дн.</small></div>
    <div class="s">${d.periodFromData ? 'средняя длительность' : 'по настройкам'}</div>
  </div>`;
  let spreadCard, regCard;
  if (n >= 2) {
    const range = d.maxLen - d.minLen;
    spreadCard = `<div class="stat-card">
      <div class="k">Разброс цикла</div>
      <div class="v">±${d.spread}<small>дн.</small></div>
      <div class="s">от ${d.minLen} до ${d.maxLen} дней</div>
    </div>`;
    let regWord, regSub;
    if (range <= 3) { regWord = 'Ровный'; regSub = 'разница ≤ 3 дней'; }
    else if (range <= 7) { regWord = 'Умеренный'; regSub = `разница ${range} ${daysWord(range)}`; }
    else { regWord = 'Плавает'; regSub = `разница ${range} ${daysWord(range)} — обсудите с врачом`; }
    regCard = `<div class="stat-card">
      <div class="k">Регулярность</div>
      <div class="v">${regWord}</div>
      <div class="s">${regSub}</div>
    </div>`;
  } else {
    spreadCard = `<div class="stat-card">
      <div class="k">Разброс цикла</div>
      <div class="v">—</div>
      <div class="s">появится после двух полных циклов</div>
    </div>`;
    regCard = `<div class="stat-card">
      <div class="k">Регулярность</div>
      <div class="v">—</div>
      <div class="s">мало данных</div>
    </div>`;
  }

  const statGrid = `<div class="stat-grid">${avgCard}${periodCard}${spreadCard}${regCard}</div>`;

  // Мягкие ориентиры: не диагноз, а повод присмотреться
  const insights = [];
  if (d.overdue >= 10) {
    insights.push(['Задержка больше 10 дней', `Месячные ожидались ${fmtDate(d.nextStart)}. Если тест отрицательный, а они так и не начались, стоит показаться гинекологу.`]);
  }
  if (d.recent.length >= 2) {
    const range = d.maxLen - d.minLen;
    if (range > 7) {
      insights.push(['Цикл заметно плавает', `Разница между циклами ${range} ${daysWord(range)} (от ${d.minLen} до ${d.maxLen}). Если это повторяется, обсудите цикл с врачом.`]);
    }
  }
  const outOfRange = d.validLens.filter(l => l < 21 || l > 35);
  if (outOfRange.length) {
    insights.push(['Есть циклы вне рамок 21–35 дней', `Обычно ориентир — 21–35 дней. Один сдвиг бывает из-за стресса, болезни или перелёта; если повторяется — повод для консультации.`]);
  }
  const longRuns = d.runs.filter(r => r.length > 7);
  if (longRuns.length) {
    insights.push(['Месячные дольше 7 дней', 'Обычно месячные длятся 2–7 дней. Если дольше повторяется, стоит проверить это у гинеколога.']);
  }
  const insightCard = insights.length ? `<div class="card insight-card">
    <div class="card-head">
      <span class="card-icon gold">${I.info}</span>
      <h3>На что обратить внимание</h3>
      <span class="hint">не диагноз</span>
    </div>
    <div class="timeline">
      ${insights.map(it => `<div class="tl-item" style="--tc:var(--gold)">
        <span class="tl-dot"></span>
        <div class="tl-main"><div class="t">${esc(it[0])}</div><div class="d">${esc(it[1])}</div></div>
      </div>`).join('')}
    </div>
    <div class="disclaimer">${I.info}<span>Приложение сравнивает ваши цифры с обычными ориентирами. Это не диагноз и не повод для паники.</span></div>
  </div>` : '';

  const chartCard = `<div class="card">
    <div class="card-head">
      <span class="card-icon sage">${I.leaf}</span>
      <h3>Длина цикла по месяцам</h3>
      <span class="hint">${d.cycles.length ? `последние ${Math.min(8, d.cycles.length)}` : ''}</span>
    </div>
    ${chartSVG(d.cycles)}
  </div>`;

  // История
  const histRuns = d.runs.map((r, i) => ({
    ...r,
    cycleLen: d.runs[i + 1] ? diffDays(r.start, d.runs[i + 1].start) : null,
    ongoing: i === d.runs.length - 1 && r.end >= today,
  })).reverse().slice(0, 10);
  const histRows = histRuns.map(r => `<div class="hist-row">
      <div class="strong">${fmtDate(r.start)} — ${fmtDate(r.end)}</div>
      <div>${r.length} ${daysWord(r.length)}</div>
      <div>${r.cycleLen ? `${r.cycleLen} ${daysWord(r.cycleLen)}` : '—'}</div>
      <div class="r ${r.ongoing ? 'badge berry' : 'muted'}" style="${r.ongoing ? '' : ''}">${r.ongoing ? 'идёт' : (r.cycleLen ? (r.cycleLen >= 21 && r.cycleLen <= 35 ? 'норма' : 'вне нормы') : '—')}</div>
    </div>`).join('');
  const histCard = `<div class="card">
    <div class="card-head">
      <span class="card-icon">${I.clock}</span>
      <h3>История циклов</h3>
      <span class="hint">${d.runs.length} ${plural(d.runs.length, 'запись', 'записи', 'записей')}</span>
    </div>
    <div class="hist">
      <div class="hist-row head"><div>Месячные</div><div>Длит.</div><div>Цикл</div><div class="r">Норма</div></div>
      ${histRows}
    </div>
    <div class="disclaimer">${I.info}<span>Нормальным считается цикл 21–35 дней и месячные 2–7 дней. Если цифры выходят за эти рамки не в первый раз — обсудите это с гинекологом.</span></div>
  </div>`;

  // Частые симптомы
  const counts = {};
  Object.values(state.days).forEach(x => {
    (x.symptoms || []).forEach(s => { counts[s] = (counts[s] || 0) + 1; });
  });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const topCard = top.length ? `<div class="card">
    <div class="card-head">
      <span class="card-icon gold">${I.spark}</span>
      <h3>Частые симптомы</h3>
      <span class="hint">за всё время</span>
    </div>
    <div class="chips">
      ${top.map(([s, c]) => `<span class="chip" style="cursor:default">${esc(s)} <strong style="color:var(--berry-strong)">${c}</strong></span>`).join('')}
    </div>
  </div>` : '';

  // Отчёт и бэкап
  const lastBackupTxt = store.lastBackupAt
    ? `Последняя резервная копия: ${fmtDate(ymd(new Date(store.lastBackupAt)), true)}.`
    : 'Резервная копия ещё не делалась.';
  const backupCard = `<div class="card">
    <div class="card-head">
      <span class="card-icon sky">${I.shield}</span>
      <h3>Отчёт и резервная копия</h3>
    </div>
    <p class="phase-desc" style="font-size:14px">Сформируйте печатный отчёт для врача, добавьте прогноз в календарь или сохраните данные файлом. Ничего не отправляется в интернет — файлы остаются у вас.</p>
    <div class="actions-grid" style="margin-top:14px">
      <button type="button" class="action-tile" data-act="print-report">${I.printer}Отчёт для врача (PDF)</button>
      <button type="button" class="action-tile" data-act="export-ics">${I.cal}В календарь (.ics)</button>
      <button type="button" class="action-tile" data-act="export-json">${I.download}Экспорт JSON (все профили)</button>
      <button type="button" class="action-tile" data-act="export-csv">${I.download}Экспорт CSV</button>
      <button type="button" class="action-tile" data-act="import-trigger">${I.upload}Импорт из файла</button>
    </div>
    <div class="disclaimer">${I.info}<span>${esc(lastBackupTxt)} Данные хранятся только в этом браузере. Делайте экспорт раз в 1–2 месяца — на случай смены браузера или очистки памяти.</span></div>
  </div>`;

  return head + statGrid
    + (insightCard ? `<div class="section">${insightCard}</div>` : '')
    + `<div class="section">${chartCard}</div>`
    + `<div class="section">${histCard}</div>`
    + (topCard ? `<div class="section">${topCard}</div>` : '')
    + `<div class="section">${backupCard}</div>`;
}

/* ---------- Действия ---------- */

function startPeriodToday() {
  const key = todayStr();
  const cd = computeData(key);
  if (cd.inPeriod) {
    toast('Месячные уже идут');
    return;
  }
  const snap = JSON.stringify(state.days);
  const per = clampNum(state.settings.periodLength, 1, 12, 5);
  for (let i = 0; i < per; i++) {
    const k = addDays(key, i);
    const dd = ensureDay(k);
    dd.period = true;
    dd.flow = dd.flow || 3;
  }
  save();
  render();
  toast('Отмечено начало месячных', {
    label: 'Отменить',
    fn: () => {
      state.days = JSON.parse(snap);
      save();
      render();
    },
  });
}

function clearFuturePeriodDays(afterKey) {
  for (const k of Object.keys(state.days)) {
    if (k > afterKey && state.days[k] && state.days[k].period) {
      state.days[k].period = false;
      state.days[k].flow = 0;
      cleanupDay(k);
    }
  }
}

function endPeriodToday() {
  const key = todayStr();
  const cd = computeData(key);
  const last = cd.runs.length ? cd.runs[cd.runs.length - 1] : null;
  // «Конец месячных» = сегодня последний день. Если по настройке месячные уже кончились,
  // но сдвиг в пределах ±3 дней, продлеваем до сегодня; если ещё идут — обрезаем по сегодня.
  const gap = last ? diffDays(last.end, key) : -1;
  if (!last || (!cd.inPeriod && (gap < 0 || gap > 3 || diffDays(last.start, key) + 1 > 12))) {
    toast('Месячные сейчас не идут');
    return;
  }
  const snap = JSON.stringify(state.days);
  if (gap > 0) {
    for (let k = addDays(last.end, 1); diffDays(k, key) >= 0; k = addDays(k, 1)) {
      const dd = ensureDay(k);
      dd.period = true;
      dd.flow = dd.flow || 3;
    }
  }
  clearFuturePeriodDays(key);
  save();
  render();
  toast('Месячные завершены', {
    label: 'Отменить',
    fn: () => {
      state.days = JSON.parse(snap);
      save();
      render();
    },
  });
}

function togglePeriodToday() {
  const key = todayStr();
  const snap = JSON.stringify(state.days);
  const dd = ensureDay(key);
  const was = dd.period;
  if (was) {
    dd.period = false;
    dd.flow = 0;
    clearFuturePeriodDays(key);
  } else {
    dd.period = true;
    dd.flow = 3;
  }
  cleanupDay(key);
  save();
  render();
  toast(was ? 'Отметка месячных снята' : 'Отмечено начало месячных', {
    label: 'Отменить',
    fn: () => {
      state.days = JSON.parse(snap);
      save();
      render();
    },
  });
}

function toggleDayPeriod(key) {
  if (key > todayStr()) {
    toast('Нельзя отметить месячные в будущем');
    return;
  }
  const dd = ensureDay(key);
  if (dd.period) {
    dd.period = false;
    dd.flow = 0;
  } else {
    dd.period = true;
    dd.flow = dd.flow || 3;
  }
  cleanupDay(key);
  save();
  render();
}

function setDayFlow(key, flow) {
  if (![1, 2, 3].includes(flow)) return;
  const dd = ensureDay(key);
  dd.period = true;
  dd.flow = flow;
  save();
  render();
}

function toggleArrField(key, field, id) {
  if (key > todayStr()) return;
  if (field === 'mood' && !MOOD_MAP[id]) return;
  const dd = ensureDay(key);
  const arr = dd[field];
  const idx = arr.indexOf(id);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(id);
  cleanupDay(key);
  save();
  render();
}

function setNumberField(key, field, value) {
  if (key > todayStr()) return;
  const dd = ensureDay(key);
  dd[field] = value;
  cleanupDay(key);
  save();
  render();
}

function toggleSex(key) {
  if (key > todayStr()) return;
  const dd = ensureDay(key);
  dd.sex = !dd.sex;
  cleanupDay(key);
  save();
  render();
}

/* ---------- Настройки ---------- */

function remStatusText(s) {
  if (!('Notification' in window)) return 'Этот браузер не поддерживает уведомления — напоминания работать не будут.';
  if (!s.reminders) return 'Выключено. Уведомления работают, пока вкладка с «Ясным циклом» открыта.';
  if (Notification.permission === 'granted') return 'Включено. Уведомление придёт, когда до месячных останется указанное число дней.';
  if (Notification.permission === 'denied') return 'Уведомления запрещены в настройках браузера. Разрешите их для этой страницы и включите снова.';
  return 'Нужно разрешение на уведомления.';
}

function openSettings() {
  const dlg = $('#settingsDialog');
  if (!dlg) return;
  const s = state.settings;
  const theme = state.theme;
  const pinOn = !!state.pin;
  dlg.innerHTML = `
    <div class="dlg-head">
      <h2 id="settingsTitle">Настройки</h2>
      <button type="button" class="icon-btn" data-act="close-settings" aria-label="Закрыть настройки">${I.x}</button>
    </div>
    <div class="dlg-body">
      <section class="dlg-section">
        <h3>Профиль</h3>
        <div class="field">
          <label for="setName">Имя (необязательно)</label>
          <input class="input" id="setName" data-bind="set-name" value="${esc(s.name)}" maxlength="30" placeholder="Как к вам обращаться" autocomplete="off">
        </div>
        <div class="dlg-actions">
          <button type="button" class="action-tile" data-act="open-profiles-from-settings">${I.users}Профили: ${Object.keys(store.profiles).length} · переключить или добавить</button>
        </div>
        <p class="dlg-note">Можно вести цикл для нескольких человек: у каждого профиля свои записи, настройки и прогнозы.</p>
      </section>

      <section class="dlg-section">
        <h3>Цикл по умолчанию</h3>
        <div class="dlg-grid">
          <div class="field">
            <label for="setCycle">Длина цикла, дн.</label>
            <input class="input input-num" type="number" id="setCycle" data-bind="set-cycle" value="${s.cycleLength}" min="15" max="60">
          </div>
          <div class="field">
            <label for="setPeriod">Дней месячных</label>
            <input class="input input-num" type="number" id="setPeriod" data-bind="set-period" value="${s.periodLength}" min="1" max="12">
          </div>
        </div>
        <p class="dlg-note">Эти значения используются, пока не накоплено двух полных циклов. Дальше «Ясный цикл» считает по вашим отметкам.</p>
      </section>

      <section class="dlg-section">
        <h3>Напоминания</h3>
        <div class="toggle-row">
          <div class="tl"><strong>Напоминать о месячных</strong><small>Уведомление браузера, пока открыта вкладка</small></div>
          <button type="button" class="switch" role="switch" aria-checked="${s.reminders}" aria-label="Напоминать о месячных" data-act="toggle-reminders"></button>
        </div>
        <div class="dlg-grid" style="margin-top:12px">
          <div class="field">
            <label for="setRemDays">За сколько дней</label>
            <input class="input input-num" type="number" id="setRemDays" data-bind="set-rem-days" value="${s.reminderDays}" min="0" max="14">
          </div>
        </div>
        <div class="dlg-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-act="test-reminder">Проверить уведомление</button>
        </div>
        <p class="dlg-note" id="remStatus">${esc(remStatusText(s))}</p>
      </section>

      <section class="dlg-section">
        <h3>Тема</h3>
        <div class="segmented" role="group" aria-label="Тема оформления">
          <button type="button" class="seg ${theme === 'light' ? 'on' : ''}" data-act="set-theme" data-theme="light">Светлая</button>
          <button type="button" class="seg ${theme === 'dark' ? 'on' : ''}" data-act="set-theme" data-theme="dark">Тёмная</button>
        </div>
      </section>

      <section class="dlg-section">
        <h3>Язык / Language</h3>
        <div class="segmented" role="group" aria-label="Язык / Language">${langSwitchHTML()}</div>
      </section>

      <section class="dlg-section">
        <h3>Код-замок</h3>
        ${pinOn ? `
          <p class="dlg-note" style="margin-top:0">Код-замок включён. Он скрывает календарь от случайных глаз, но не шифрует данные.</p>
          <div class="dlg-actions"><button type="button" class="btn btn-secondary btn-sm" data-act="pin-remove">Убрать код</button></div>
        ` : `
          <div class="pin-row">
            <input class="input" id="pinInput" type="password" inputmode="numeric" maxlength="4" placeholder="••••" aria-label="Новый код из 4 цифр">
            <button type="button" class="btn btn-secondary btn-sm" data-act="pin-set">Включить код</button>
          </div>
          <p class="dlg-note">4 цифры. Код хранится только на этом устройстве и запросится при следующем открытии.</p>
        `}
      </section>

      <section class="dlg-section">
        <h3>Данные</h3>
        <div class="actions-grid">
          <button type="button" class="action-tile" data-act="export-json">${I.download}Экспорт JSON</button>
          <button type="button" class="action-tile" data-act="export-csv">${I.download}Экспорт CSV</button>
          <button type="button" class="action-tile" data-act="export-ics">${I.cal}В календарь (.ics)</button>
          <button type="button" class="action-tile" data-act="import-trigger">${I.upload}Импорт</button>
          <button type="button" class="action-tile" data-act="open-history">${I.clock}Внести прошлые месячные</button>
          <button type="button" class="action-tile" data-act="print-report">${I.printer}Отчёт для врача</button>
          <button type="button" class="action-tile danger" data-act="clear-data">${I.trash}Очистить профиль</button>
        </div>
        <p class="dlg-note">Данные не уходят в интернет. Делайте экспорт раз в 1–2 месяца, чтобы не потерять историю при смене браузера или очистке памяти. Экспорт JSON сохраняет все профили, CSV и отчёт — только активный.</p>
      </section>

      <section class="dlg-section">
        <h3>Установка на телефон</h3>
        ${deferredInstallPrompt ? `<div class="dlg-actions" style="margin-top:0"><button type="button" class="btn btn-primary btn-sm" data-act="install-app">${I.download}<span>Установить приложение</span></button></div>` : ''}
        <p class="dlg-note" style="margin-top:${deferredInstallPrompt ? '10px' : '0'}">${deferredInstallPrompt
          ? 'Нажмите «Установить приложение», и «Ясный цикл» появится на домашнем экране как обычное приложение.'
          : 'Android (Chrome): меню ⋮ → «Установить приложение». iPhone (Safari): «Поделиться» → «На экран «Домой». Для установки страница должна открываться по https или с localhost; файл с диска тоже работает, просто без установки.'}</p>
      </section>

      <section class="dlg-section">
        <h3>Добрые дела</h3>
        <div class="toggle-row">
          <div class="tl"><strong>Помощь котикам</strong><small>Показывать карточку «Помочь котикам» на главной</small></div>
          <button type="button" class="switch" role="switch" aria-checked="${store.showCharity !== false}" aria-label="Показывать блок помощи котикам" data-act="toggle-charity"></button>
        </div>
        <p class="dlg-note">Приложение остаётся бесплатным и офлайн. Кнопка «Помочь» открывает официальный сайт приюта «Муркоша» в браузере, оплата происходит на сайте фонда. Приложение не получает и не хранит платёжные данные.</p>
      </section>

      <section class="dlg-section">
        <h3>О приложении</h3>
        <p class="dlg-note" style="margin-top:0">«Ясный цикл» — женский календарь. Не медицинское приложение и не метод контрацепции. Прогнозы основаны на средней длине ваших циклов и могут ошибаться. При тревожных симптомах обратитесь к врачу.</p>
        <p class="dlg-note" style="margin-top:8px"><a class="link-btn" href="privacy.html" target="_blank" rel="noopener">${I.shield}Политика конфиденциальности</a></p>
      </section>
    </div>`;
  localizeElement(dlg);
  if (!dlg.open) dlg.showModal();
}

async function toggleReminders() {
  const s = state.settings;
  if (s.reminders) {
    s.reminders = false;
    save();
    openSettings();
    toast('Напоминания выключены');
    return;
  }
  if (!('Notification' in window)) {
    toast('Этот браузер не поддерживает уведомления');
    return;
  }
  let perm = Notification.permission;
  if (perm === 'default') {
    try { perm = await Notification.requestPermission(); } catch (e) { perm = 'denied'; }
  }
  if (perm === 'granted') {
    s.reminders = true;
    save();
    openSettings();
    toast('Напоминания включены');
    checkReminders();
  } else {
    s.reminders = false;
    save();
    openSettings();
    toast('Разрешите уведомления в настройках браузера');
  }
}

function testNotification() {
  if (!('Notification' in window)) return toast('Этот браузер не поддерживает уведомления');
  if (Notification.permission !== 'granted') return toast('Сначала включите напоминания и разрешите уведомления');
  try {
    new Notification(tr('Ясный цикл · проверка'), { body: tr('Так будет выглядеть напоминание о месячных.') });
    toast('Уведомление отправлено');
  } catch (e) {
    toast('Не удалось показать уведомление');
  }
}

function checkReminders() {
  try {
    const s = state.settings;
    if (!s.reminders || !('Notification' in window) || Notification.permission !== 'granted') return;
    const t = todayStr();
    const d = computeData(t);
    if (!d.nextStart || d.inPeriod) return;
    const left = diffDays(t, d.nextStart);
    const lead = clampNum(s.reminderDays, 0, 14, 2);
    if (left < 0 || left > lead) return;
    const key = `${store.activeProfileId}|${d.nextStart}|${left}`;
    if (localStorage.getItem(LAST_NOTIFY_KEY) === key) return;
    const body = left === 0
      ? `Ожидаются сегодня, ${fmtDate(d.nextStart)}`
      : `Ожидаются через ${left} ${daysWord(left)} — ${fmtDate(d.nextStart)}`;
    new Notification(tr('Ясный цикл · скоро месячные'), { body: tr(body) });
    localStorage.setItem(LAST_NOTIFY_KEY, key);
  } catch (e) { /* уведомления не критичны */ }
}

function setTheme(t) {
  state.theme = t === 'dark' ? 'dark' : 'light';
  save();
  applyTheme();
  updateThemeIcon();
  render();
  if ($('#settingsDialog').open) openSettings();
}

function setPin() {
  const input = $('#pinInput');
  const v = (input && input.value || '').trim();
  if (!/^\d{4}$/.test(v)) return toast('Код должен состоять из 4 цифр');
  state.pin = v;
  save();
  openSettings();
  toast('Код-замок включён');
}

/* ---------- Профили ---------- */

function profileLabel(p) {
  return (p.settings.name || '').trim() || 'Мой профиль';
}
function profileInitials(p) {
  const nm = (p.settings.name || '').trim();
  return nm ? nm.charAt(0).toUpperCase() : tr('Я');
}
function updateProfileButton() {
  const p = activeProfile();
  if (!p) return;
  const av = $('#profileAvatar');
  const nm = $('#profileName');
  const btn = $('#profileBtn');
  if (av) {
    av.textContent = profileInitials(p);
    av.style.background = p.color;
  }
  if (nm) nm.textContent = tr(profileLabel(p));
  if (btn) {
    btn.setAttribute('aria-label', tr(`Профили, текущий: ${profileLabel(p)}`));
    btn.setAttribute('title', tr(`Профили: ${profileLabel(p)}`));
  }
}

function openProfiles() {
  const dlg = $('#profilesDialog');
  if (!dlg) return;
  const ids = Object.keys(store.profiles);
  const usedColors = new Set(Object.values(store.profiles).map(p => p.color));
  if (!PROFILE_COLORS.includes(newProfileColor) || usedColors.has(newProfileColor)) {
    newProfileColor = PROFILE_COLORS.find(c => !usedColors.has(c)) || PROFILE_COLORS[ids.length % PROFILE_COLORS.length];
  }

  const rows = ids.map(id => {
    const p = store.profiles[id];
    const active = id === store.activeProfileId;
    const logDays = Object.keys(p.days).filter(k => hasLog(p.days[k])).length;
    return `<div class="profile-row ${active ? 'active' : ''}">
      <button type="button" class="profile-pick" data-act="switch-profile" data-id="${esc(id)}" ${active ? 'aria-current="true"' : ''}>
        <span class="avatar big" style="background:${p.color}" aria-hidden="true">${esc(profileInitials(p))}</span>
        <span class="profile-meta">
          <strong>${esc(profileLabel(p))}${active ? '<span class="profile-you">активный</span>' : ''}</strong>
          <small>${logDays ? `${logDays} ${plural(logDays, 'запись', 'записи', 'записей')} в дневнике` : 'пока нет записей'} · цикл ${p.settings.cycleLength} дн.</small>
        </span>
        ${active ? `<span class="profile-check">${I.check}</span>` : ''}
      </button>
      ${ids.length > 1 ? `<button type="button" class="icon-btn profile-del" data-act="delete-profile" data-id="${esc(id)}" aria-label="Удалить профиль ${esc(profileLabel(p))}" title="Удалить профиль">${I.trash}</button>` : ''}
    </div>`;
  }).join('');

  const swatches = PROFILE_COLORS.map(c => `<button type="button" class="color-dot ${newProfileColor === c ? 'on' : ''}" style="--c:${c}" data-act="pick-profile-color" data-color="${c}" aria-label="Цвет профиля" aria-pressed="${newProfileColor === c}"></button>`).join('');

  dlg.innerHTML = `
    <div class="dlg-head">
      <h2 id="profilesTitle">Профили</h2>
      <button type="button" class="icon-btn" data-act="close-profiles" aria-label="Закрыть профили">${I.x}</button>
    </div>
    <div class="dlg-body">
      <p class="dlg-note" style="margin-top:4px">У каждого профиля свой календарь, дневник, настройки и прогноз. Данные не смешиваются и остаются на этом устройстве.</p>
      <div class="profile-list">${rows}</div>
      <section class="dlg-section profile-add">
        <h3>Новый профиль</h3>
        <div class="dlg-grid">
          <div class="field">
            <label for="newProfName">Имя</label>
            <input class="input" id="newProfName" maxlength="20" placeholder="Например, Анастасия" autocomplete="off">
          </div>
          <div class="field">
            <span class="field-label">Цвет</span>
            <div class="color-picker" role="group" aria-label="Цвет профиля">${swatches}</div>
          </div>
        </div>
        <div class="dlg-grid" style="margin-top:12px">
          <div class="field">
            <label for="newProfCycle">Длина цикла, дн.</label>
            <input class="input input-num" type="number" id="newProfCycle" value="28" min="15" max="60" inputmode="numeric">
          </div>
          <div class="field">
            <label for="newProfPeriod">Дней месячных</label>
            <input class="input input-num" type="number" id="newProfPeriod" value="5" min="1" max="12" inputmode="numeric">
          </div>
        </div>
        <div class="dlg-actions">
          <button type="button" class="btn btn-primary" data-act="add-profile">${I.plus}<span>Добавить профиль</span></button>
        </div>
        <p class="dlg-note">Новый профиль сразу станет активным. Переключаться можно одним нажатием на аватар в шапке.</p>
      </section>
    </div>`;
  localizeElement(dlg);
  if (!dlg.open) dlg.showModal();
}

function addProfile() {
  const nameEl = $('#newProfName');
  const cycEl = $('#newProfCycle');
  const perEl = $('#newProfPeriod');
  const count = Object.keys(store.profiles).length;
  const name = String((nameEl && nameEl.value) || '').trim().slice(0, 20) || `Профиль ${count + 1}`;
  const cyc = clampNum(cycEl && cycEl.value, 15, 60, 28);
  const per = clampNum(perEl && perEl.value, 1, 12, 5);
  const color = PROFILE_COLORS.includes(newProfileColor) ? newProfileColor : PROFILE_COLORS[count % PROFILE_COLORS.length];
  const prof = normalizeProfile({ id: uid(), color, settings: { name, cycleLength: cyc, periodLength: per } });
  store.profiles[prof.id] = prof;
  store.activeProfileId = prof.id;
  const used = new Set(Object.values(store.profiles).map(p => p.color));
  newProfileColor = PROFILE_COLORS.find(c => !used.has(c)) || PROFILE_COLORS[0];
  save();
  resetUi();
  const dlg = $('#profilesDialog');
  if (dlg && dlg.open) dlg.close();
  const dlg2 = $('#settingsDialog');
  if (dlg2 && dlg2.open) dlg2.close();
  render();
  toast(`Профиль «${name}» добавлен`);
}

function openAddProfile() {
  const dlg = $('#addProfileDialog');
  if (!dlg) return;
  const count = Object.keys(store.profiles).length;
  const used = new Set(Object.values(store.profiles).map(p => p.color));
  if (!PROFILE_COLORS.includes(newProfileColor) || used.has(newProfileColor)) {
    newProfileColor = PROFILE_COLORS.find(c => !used.has(c)) || PROFILE_COLORS[count % PROFILE_COLORS.length];
  }
  const swatches = PROFILE_COLORS.map(c => `<button type="button" class="color-dot ${newProfileColor === c ? 'on' : ''}" style="--c:${c}" data-act="pick-add-color" data-color="${c}" aria-label="Цвет профиля" aria-pressed="${newProfileColor === c}"></button>`).join('');
  dlg.innerHTML = `
    <div class="dlg-head">
      <h2 id="addProfileTitle">Новый профиль</h2>
      <button type="button" class="icon-btn" data-act="close-add-profile" aria-label="Закрыть">${I.x}</button>
    </div>
    <div class="dlg-body">
      <p class="dlg-note" style="margin-top:4px">Добавьте второго или третьего пользователя. У каждого профиля свои месячные, дневник, настройки и прогноз.</p>
      <section class="dlg-section" style="border-bottom:0; padding-top:14px; padding-bottom:4px">
        <div class="dlg-grid">
          <div class="field">
            <label for="addProfName">Имя</label>
            <input class="input" id="addProfName" maxlength="20" placeholder="Например, Анастасия" autocomplete="off">
          </div>
          <div class="field">
            <span class="field-label">Цвет</span>
            <div class="color-picker" role="group" aria-label="Цвет профиля">${swatches}</div>
          </div>
        </div>
        <div class="dlg-grid" style="margin-top:12px">
          <div class="field">
            <label for="addProfCycle">Длина цикла, дн.</label>
            <input class="input input-num" type="number" id="addProfCycle" value="28" min="15" max="60" inputmode="numeric">
          </div>
          <div class="field">
            <label for="addProfPeriod">Дней месячных</label>
            <input class="input input-num" type="number" id="addProfPeriod" value="5" min="1" max="12" inputmode="numeric">
          </div>
        </div>
        <div class="dlg-actions" style="margin-top:16px">
          <button type="button" class="btn btn-primary" data-act="add-profile-from-dialog">${I.plus}<span>Создать и заполнить данные</span></button>
        </div>
        <p class="dlg-note">Сразу откроется календарь нового профиля, где вы укажете первый день месячных. Потом переключаться можно по аватару в шапке.</p>
      </section>
    </div>`;
  localizeElement(dlg);
  if (!dlg.open) dlg.showModal();
  setTimeout(() => { const inp = $('#addProfName'); if (inp) inp.focus(); }, 80);
}

function addProfileFromDialog() {
  const nameEl = $('#addProfName');
  const cycEl = $('#addProfCycle');
  const perEl = $('#addProfPeriod');
  const count = Object.keys(store.profiles).length;
  const name = String((nameEl && nameEl.value) || '').trim().slice(0, 20) || `Профиль ${count + 1}`;
  const cyc = clampNum(cycEl && cycEl.value, 15, 60, 28);
  const per = clampNum(perEl && perEl.value, 1, 12, 5);
  const color = PROFILE_COLORS.includes(newProfileColor) ? newProfileColor : PROFILE_COLORS[count % PROFILE_COLORS.length];
  const prof = normalizeProfile({ id: uid(), color, settings: { name, cycleLength: cyc, periodLength: per } });
  store.profiles[prof.id] = prof;
  store.activeProfileId = prof.id;
  const used = new Set(Object.values(store.profiles).map(p => p.color));
  newProfileColor = PROFILE_COLORS.find(c => !used.has(c)) || PROFILE_COLORS[0];
  save();
  resetUi();
  const dlg = $('#addProfileDialog');
  if (dlg && dlg.open) dlg.close();
  render();
  toast(`Профиль «${name}» создан. Укажите первый день месячных`);
}

function switchProfile(id) {
  const p = store.profiles[id];
  if (!p) return;
  if (store.activeProfileId === id) {
    const dlg0 = $('#profilesDialog');
    if (dlg0 && dlg0.open) dlg0.close();
    return;
  }
  store.activeProfileId = id;
  save();
  resetUi();
  const dlg = $('#profilesDialog');
  if (dlg && dlg.open) dlg.close();
  render();
  toast(`Профиль «${profileLabel(p)}»`);
}

function deleteProfile(id) {
  const ids = Object.keys(store.profiles);
  const p = store.profiles[id];
  if (!p) return;
  if (ids.length <= 1) {
    toast('Нельзя удалить единственный профиль');
    return;
  }
  if (!window.confirm(tr(`Удалить профиль «${profileLabel(p)}» и все его записи? Это действие нельзя отменить.`))) return;
  delete store.profiles[id];
  if (store.activeProfileId === id) {
    store.activeProfileId = Object.keys(store.profiles)[0];
    resetUi();
  }
  save();
  render();
  const dlg = $('#profilesDialog');
  if (dlg && dlg.open) openProfiles();
  toast('Профиль удалён');
}

/* ---------- Внесение прошлых месячных ---------- */

let historyDraft = [];

function historyRowHTML(r, i) {
  const len = diffDays(r.start, r.end) + 1;
  return `<li class="hist-item">
    <span class="hist-dates">${esc(fmtDate(r.start))} – ${esc(fmtDate(r.end))}</span>
    <span class="hist-len">${len} ${daysWord(len)}</span>
    <button type="button" class="icon-btn hist-del" data-act="history-remove" data-idx="${i}" aria-label="Убрать период">${I.x}</button>
  </li>`;
}

function renderHistoryDraft() {
  const wrap = $('#histDraftWrap');
  if (wrap) {
    wrap.innerHTML = historyDraft.length
      ? `<h3 class="hist-sub">Добавленные периоды</h3><ul class="hist-list">${historyDraft.map(historyRowHTML).join('')}</ul>`
      : '';
    localizeElement(wrap);
  }
  const sum = $('#histSummary');
  if (sum) {
    const total = historyDraft.reduce((acc, r) => acc + diffDays(r.start, r.end) + 1, 0);
    sum.innerHTML = historyDraft.length ? esc(tr(`Периодов: ${historyDraft.length} · дней: ${total}`)) : '';
  }
}

function openHistory() {
  const dlg = $('#historyDialog');
  if (!dlg) return;
  historyDraft = [];
  const t = todayStr();
  dlg.innerHTML = `
    <div class="dlg-head">
      <h2 id="historyTitle">Внести прошлые месячные</h2>
      <button type="button" class="icon-btn" data-act="close-history" aria-label="Закрыть">${I.x}</button>
    </div>
    <div class="dlg-body">
      <p class="dlg-note" style="margin-top:4px">Внесите периоды, которые отмечали в другом приложении. Достаточно начала и конца месячных — отмечать каждый день вручную не нужно.</p>
      <div class="hist-form">
        <div class="dlg-grid">
          <div class="field">
            <label for="histStart">Начало</label>
            <input class="input" type="date" id="histStart" max="${t}">
          </div>
          <div class="field">
            <label for="histEnd">Конец <span class="hist-opt">необязательно</span></label>
            <input class="input" type="date" id="histEnd" max="${t}">
          </div>
        </div>
        <div class="dlg-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-act="history-add">${I.plus}<span>Добавить период</span></button>
        </div>
        <p class="dlg-note">Если не помните день окончания, оставьте «Конец» пустым — посчитаем по обычной длительности.</p>
      </div>
      <div id="histDraftWrap" class="hist-draft"></div>
      <p class="dlg-note hist-forecast">Прогноз считается от самой поздней отмеченной даты. Внесите все периоды до последних месячных.</p>
    </div>
    <div class="hist-foot">
      <p class="hist-summary" id="histSummary"></p>
      <button type="button" class="btn btn-primary" data-act="history-save">${I.check}<span>Внести в календарь</span></button>
    </div>`;
  localizeElement(dlg);
  if (!dlg.open) dlg.showModal();
  renderHistoryDraft();
  setTimeout(() => { const inp = $('#histStart'); if (inp) inp.focus(); }, 80);
}

function readHistoryInput() {
  const startEl = $('#histStart');
  const endEl = $('#histEnd');
  if (!startEl) return null;
  const start = String(startEl.value || '').trim();
  const endRaw = String((endEl && endEl.value) || '').trim();
  const t = todayStr();
  if (!start) { toast('Укажите дату начала'); startEl.focus(); return null; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !Number.isFinite(parseYMD(start).getTime())) { toast('Не удалось прочитать дату'); return null; }
  if (start > t) { toast('Дата не может быть в будущем'); return null; }
  let end;
  if (endRaw) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(endRaw) || !Number.isFinite(parseYMD(endRaw).getTime())) { toast('Не удалось прочитать дату'); return null; }
    if (endRaw < start) { toast('Конец не может быть раньше начала'); if (endEl) endEl.focus(); return null; }
    if (endRaw > t) { toast('Дата не может быть в будущем'); if (endEl) endEl.focus(); return null; }
    end = endRaw;
  } else {
    const pl = clampNum(state.settings.periodLength, 1, 12, 5);
    end = addDays(start, pl - 1);
    if (end > t) end = t;
  }
  const len = diffDays(start, end) + 1;
  if (len < 1) { toast('Не удалось прочитать дату'); return null; }
  if (len > 12) { toast('Период длиннее 12 дней — проверьте даты'); return null; }
  return { start, end };
}

function addHistoryRow() {
  const row = readHistoryInput();
  if (!row) return;
  if (historyDraft.some(r => r.start === row.start)) {
    toast('Такой период уже добавлен');
    return;
  }
  historyDraft.push(row);
  historyDraft.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  renderHistoryDraft();
  const startEl = $('#histStart');
  const endEl = $('#histEnd');
  if (startEl) { startEl.value = ''; startEl.focus(); }
  if (endEl) endEl.value = '';
}

function saveHistory() {
  const startEl = $('#histStart');
  if (startEl && String(startEl.value || '').trim()) {
    const row = readHistoryInput();
    if (!row) return;
    if (!historyDraft.some(r => r.start === row.start)) {
      historyDraft.push(row);
      historyDraft.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
    }
  }
  if (!historyDraft.length) {
    toast('Укажите хотя бы одну дату начала');
    if (startEl) startEl.focus();
    return;
  }
  const snap = JSON.stringify(state.days);
  for (const r of historyDraft) {
    let k = r.start;
    let guard = 0;
    while (diffDays(k, r.end) >= 0 && guard < 40) {
      const dd = ensureDay(k);
      dd.period = true;
      if (!dd.flow) dd.flow = 3;
      k = addDays(k, 1);
      guard++;
    }
  }
  const last = historyDraft[historyDraft.length - 1];
  save();
  historyDraft = [];
  const dlg = $('#historyDialog');
  if (dlg && dlg.open) dlg.close();
  ui.view = 'calendar';
  ui.calMonth = startOfMonth(last.end);
  ui.selectedDate = last.end;
  render();
  toast('Периоды внесены в календарь', {
    label: 'Отменить',
    fn: () => {
      state.days = JSON.parse(snap);
      save();
      render();
    },
  });
}

/* ---------- Экспорт / импорт / отчёт ---------- */

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function exportJSON() {
  const now = new Date().toISOString();
  store.lastBackupAt = now;
  save();
  const data = { ...store, app: 'yasnyy-tsikl', exportedAt: now };
  download(`yasnyy-tsikl-backup-${todayStr()}.json`, JSON.stringify(data, null, 2), 'application/json');
  render();
  toast('Резервная копия скачана');
}

function exportCSV() {
  const keys = Object.keys(state.days).filter(k => hasLog(state.days[k])).sort();
  const head = ['Дата', 'Месячные', 'Интенсивность', 'Настроение', 'Симптомы', 'Боль (0-5)', 'Энергия (1-5)', 'Температура', 'Близость', 'Заметка'].map(x => tr(x));
  const rows = [head];
  for (const k of keys) {
    const dd = state.days[k];
    rows.push([
      k,
      dd.period ? tr('да') : tr('нет'),
      dd.period ? tr(FLOW_LABEL[dd.flow] || '') : '',
      dd.mood.map(id => tr((MOOD_MAP[id] && MOOD_MAP[id].label) || id)).join(', '),
      dd.symptoms.map(x => tr(x)).join(', '),
      dd.pain,
      dd.energy || '',
      dd.temp != null ? String(dd.temp).replace('.', ',') : '',
      dd.sex ? tr('да') : tr('нет'),
      dd.note.replace(/\r?\n/g, ' '),
    ]);
  }
  const csv = '\ufeff' + rows.map(r => r.map(cell => `"${String(cell == null ? '' : cell).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  download(`yasnyy-tsikl-diary-${todayStr()}.csv`, csv, 'text/csv;charset=utf-8');
  toast('CSV с записями скачан');
}

function icsEsc(s) {
  return String(s == null ? '' : s)
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function exportICS() {
  const t = todayStr();
  const d = computeData(t);
  if (!d.hasData || !d.lastStart) {
    toast('Сначала отметьте начало месячных');
    return;
  }
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Yasnyy Tsikl//Cycle Calendar//RU',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEsc(tr('Ясный цикл — ' + profileLabel(activeProfile())))}`,
  ];
  const pushEvent = (uidStr, date, summary, desc) => {
    const start = date.replace(/-/g, '');
    const end = addDays(date, 1).replace(/-/g, '');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${icsEsc(uidStr)}@yasnyy-tsikl.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${icsEsc(summary)}`,
      `DESCRIPTION:${icsEsc(desc)}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT'
    );
  };
  for (let k = 0; k < 6; k++) {
    const s = addDays(d.lastStart, d.avg * (k + 1));
    const o = addDays(s, d.ovDay - 1);
    pushEvent(`period-${k}-${s}`, s, tr('Месячные: прогноз'), tr(`Ожидаются примерно ${fmtDate(s, true)}. Календарный прогноз, не метод контрацепции.`));
    pushEvent(`ovulation-${k}-${o}`, o, tr('Овуляция: оценка'), tr('Календарная оценка по вашему среднему циклу. Не является измерением овуляции.'));
  }
  lines.push('END:VCALENDAR');
  download(`yasnyy-tsikl-calendar-${t}.ics`, lines.join('\r\n') + '\r\n', 'text/calendar;charset=utf-8');
  toast('Файл для календаря .ics скачан');
  return true;
}

function handleImportFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!parsed || typeof parsed !== 'object' || !(parsed.profiles || parsed.days)) throw new Error('bad');
      const imported = normalizeStore(parsed);
      const hasExisting = Object.keys(store.profiles).some(id => Object.keys(store.profiles[id].days).length > 0) ||
        Object.values(store.profiles).some(p => p.settings.name);
      if (hasExisting && !window.confirm(tr('Импорт заменит все текущие профили и записи данными из файла. Продолжить?'))) return;
      const keepTheme = store.theme;
      const keepPin = store.pin;
      const keepLang = langNow();
      store = imported;
      store.theme = keepTheme;
      store.pin = keepPin;
      store.lang = keepLang;
      save();
      applyTheme();
      applyLangStatic();
      resetUi();
      render();
      const sd = $('#settingsDialog');
      if (sd && sd.open) openSettings();
      const pd = $('#profilesDialog');
      if (pd && pd.open) openProfiles();
      toast('Данные импортированы');
    } catch (e) {
      toast('Не удалось прочитать файл резервной копии');
    }
  };
  reader.onerror = () => toast('Не удалось открыть файл');
  reader.readAsText(file);
}

function clearData() {
  const prof = activeProfile();
  const nm = profileLabel(prof);
  if (!window.confirm(tr(`Удалить все записи профиля «${nm}»? Это действие нельзя отменить. Другие профили не пострадают. Рекомендуем сначала сделать экспорт.`))) return;
  prof.days = {};
  prof.settings.cycleLength = 28;
  prof.settings.periodLength = 5;
  prof.settings.reminders = false;
  prof.settings.reminderDays = 2;
  save();
  resetUi();
  const dlg = $('#settingsDialog');
  if (dlg && dlg.open) dlg.close();
  render();
  toast('Записи профиля удалены');
}

function buildReport() {
  const dlg = $('#settingsDialog');
  if (dlg && dlg.open) dlg.close();
  const t = todayStr();
  const d = computeData(t);
  const nameTxt = state.settings.name.trim() || 'не указано';
  const runList = d.runs.map((r, i) => ({
    ...r,
    cycleLen: d.runs[i + 1] ? diffDays(r.start, d.runs[i + 1].start) : null,
  })).reverse().slice(0, 24);

  const runRows = runList.map(r => `<tr>
    <td>${fmtDate(r.start, true)}</td>
    <td>${fmtDate(r.end, true)}</td>
    <td>${r.length}</td>
    <td>${r.cycleLen ? r.cycleLen : '—'}</td>
  </tr>`).join('') || '<tr><td colspan="4">Нет отмеченных месячных</td></tr>';

  const dayKeys = Object.keys(state.days).filter(k => hasLog(state.days[k])).sort().reverse().slice(0, 120);
  const dayRows = dayKeys.map(k => {
    const x = state.days[k];
    const mood = x.mood.map(id => (MOOD_MAP[id] && MOOD_MAP[id].label) || id).join(', ');
    return `<tr>
      <td>${fmtDate(k, true)}</td>
      <td>${x.period ? ('да' + (x.flow ? ' · ' + FLOW_LABEL[x.flow].toLowerCase() : '')) : 'нет'}</td>
      <td>${esc(mood)}${x.pain ? ` · боль ${x.pain}/5` : ''}${x.energy ? ` · энергия ${x.energy}/5` : ''}${x.temp != null ? ` · БТ ${String(x.temp).replace('.', ',')}°C` : ''}${x.sex ? ' · близость' : ''}</td>
      <td>${esc(x.symptoms.join(', '))}</td>
      <td>${esc(x.note)}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="5">Записей дневника нет</td></tr>';

  const summary = d.hasData ? `
    <div class="pr-summary">
      <div>Средний цикл<br><strong>${d.avg} ${daysWord(d.avg)}</strong></div>
      <div>Средние месячные<br><strong>${d.predLen} ${daysWord(d.predLen)}</strong></div>
      <div>Разброс цикла<br><strong>${d.recent.length >= 2 ? '±' + d.spread + ' ' + daysWord(d.spread) : '—'}</strong></div>
      <div>Циклов в истории<br><strong>${d.cycles.length}</strong></div>
      <div>Следующие месячные (прогноз)<br><strong>${d.nextStart ? fmtDate(d.nextStart, true) : '—'}</strong></div>
    </div>` : '<p>Данных о цикле пока нет.</p>';

  const el = $('#printArea');
  el.innerHTML = `
    <h1>Отчёт о цикле</h1>
    <div class="pr-meta">Дата формирования: ${fmtDate(t, true)} · Имя: ${esc(nameTxt)} · Приложение «Ясный цикл» (локальные данные)</div>
    ${summary}
    <h2>Отмеченные месячные и длина циклов</h2>
    <table>
      <thead><tr><th>Начало</th><th>Конец</th><th>Дней месячных</th><th>Длина цикла, дн.</th></tr></thead>
      <tbody>${runRows}</tbody>
    </table>
    <h2>Дневник самочувствия (последние записи)</h2>
    <table>
      <thead><tr><th>Дата</th><th>Месячные</th><th>Настроение, боль, энергия, БТ</th><th>Симптомы</th><th>Заметка</th></tr></thead>
      <tbody>${dayRows}</tbody>
    </table>
    <p class="pr-note">Прогнозы в приложении — календарная оценка по средней длине предыдущих циклов; они не являются диагнозом, измерением овуляции или методом контрацепции. Отчёт сформирован из записей пользователя и не заменяет консультацию врача.</p>
    <div class="pr-sign"><div>Подпись / дата: ____________________</div><div>Врач: ____________________</div></div>
  `;
  localizeElement(el);
  setTimeout(() => { try { window.print(); } catch (e) { toast('Не удалось открыть печать'); } }, 60);
}

/* ---------- Код-замок ---------- */

function initLock() {
  const lock = $('#lock');
  if (!lock) return;
  if (state.pin) {
    lock.hidden = false;
    setTimeout(() => { const inp = $('#lockInput'); if (inp) inp.focus(); }, 80);
  } else {
    lock.hidden = true;
  }
}

function unlock() {
  const input = $('#lockInput');
  const err = $('#lockError');
  if (!input) return;
  if (input.value === state.pin) {
    $('#lock').hidden = true;
    input.value = '';
    if (err) err.hidden = true;
    checkReminders();
  } else {
    const card = $('.lock-card');
    if (card) {
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');
    }
    if (err) err.hidden = false;
    input.value = '';
    input.focus();
  }
}

/* ---------- События ---------- */

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;

  switch (act) {
    case 'tab':
      setView(el.dataset.tab);
      break;
    case 'toggle-theme':
      setTheme(state.theme === 'dark' ? 'light' : 'dark');
      break;
    case 'open-settings':
      openSettings();
      break;
    case 'close-settings': {
      const dlg = $('#settingsDialog');
      if (dlg && dlg.open) dlg.close();
      break;
    }
    case 'open-profiles':
      openProfiles();
      break;
    case 'open-add-profile':
      openAddProfile();
      break;
    case 'close-add-profile': {
      const ad = $('#addProfileDialog');
      if (ad && ad.open) ad.close();
      break;
    }
    case 'pick-add-color': {
      const c = el.dataset.color;
      if (PROFILE_COLORS.includes(c)) {
        newProfileColor = c;
        $$('#addProfileDialog .color-dot').forEach(b => {
          const on = b.dataset.color === c;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', String(on));
        });
      }
      break;
    }
    case 'add-profile-from-dialog':
      addProfileFromDialog();
      break;
    case 'close-profiles': {
      const pd = $('#profilesDialog');
      if (pd && pd.open) pd.close();
      break;
    }
    case 'open-profiles-from-settings': {
      const sd = $('#settingsDialog');
      if (sd && sd.open) sd.close();
      openProfiles();
      break;
    }
    case 'switch-profile':
      switchProfile(el.dataset.id);
      break;
    case 'delete-profile':
      deleteProfile(el.dataset.id);
      break;
    case 'pick-profile-color': {
      const c = el.dataset.color;
      if (PROFILE_COLORS.includes(c)) {
        newProfileColor = c;
        $$('#profilesDialog .color-dot').forEach(b => {
          const on = b.dataset.color === c;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', String(on));
        });
      }
      break;
    }
    case 'add-profile':
      addProfile();
      break;
    case 'export-ics':
      exportICS();
      break;
    case 'pet-cat': {
      const cd = computeData(todayStr());
      const ck = cd.phaseKey === 'fertile' ? 'ovulation' : (cd.phaseKey || 'follicular');
      const lines = CAT_PHRASES[ck] || CAT_PHRASES.follicular;
      toast(lines[Math.floor(Math.random() * lines.length)]);
      break;
    }
    case 'install-app': {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.finally(() => { deferredInstallPrompt = null; if ($('#settingsDialog').open) openSettings(); });
      } else {
        toast('Установка доступна по https или на localhost');
      }
      break;
    }
    case 'hide-charity':
      store.showCharity = false;
      save();
      render();
      toast('Блок скрыт. Вернуть можно в настройках');
      break;
    case 'toggle-charity':
      store.showCharity = !(store.showCharity !== false);
      save();
      render();
      openSettings();
      toast(store.showCharity ? 'Блок «Помочь котикам» включён' : 'Блок «Помочь котикам» скрыт');
      break;
    case 'pick-day': {
      const key = el.dataset.date;
      ui.selectedDate = key;
      const dt = parseYMD(key);
      if (dt.getMonth() !== ui.calMonth.getMonth() || dt.getFullYear() !== ui.calMonth.getFullYear()) {
        ui.calMonth = new Date(dt.getFullYear(), dt.getMonth(), 1);
      }
      render();
      break;
    }
    case 'cal-step':
      ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() + Number(el.dataset.delta), 1);
      render();
      break;
    case 'cal-today':
      ui.calMonth = startOfMonth(todayStr());
      ui.selectedDate = todayStr();
      render();
      break;
    case 'start-period-today':
      startPeriodToday();
      break;
    case 'end-period-today':
      endPeriodToday();
      break;
    case 'toggle-period-today':
      togglePeriodToday();
      break;
    case 'toggle-day-period':
      toggleDayPeriod(ui.selectedDate);
      break;
    case 'set-day-flow':
      setDayFlow(ui.selectedDate, Number(el.dataset.flow));
      break;
    case 'toggle-today-mood':
      toggleArrField(todayStr(), 'mood', el.dataset.id);
      break;
    case 'toggle-today-symptom':
      toggleArrField(todayStr(), 'symptoms', el.dataset.id);
      break;
    case 'go-diary':
      ui.diaryDate = el.dataset.date || ui.selectedDate || todayStr();
      ui.view = 'diary';
      render();
      scrollTopAll(true);
      break;
    case 'diary-step': {
      let next = addDays(ui.diaryDate, Number(el.dataset.delta));
      const t = todayStr();
      if (next > t) next = t;
      ui.diaryDate = next;
      render();
      break;
    }
    case 'diary-today':
      ui.diaryDate = todayStr();
      render();
      break;
    case 'toggle-diary-period':
      toggleDayPeriod(ui.diaryDate);
      break;
    case 'set-diary-flow':
      setDayFlow(ui.diaryDate, Number(el.dataset.flow));
      break;
    case 'toggle-diary-mood':
      toggleArrField(ui.diaryDate, 'mood', el.dataset.id);
      break;
    case 'toggle-diary-symptom':
      toggleArrField(ui.diaryDate, 'symptoms', el.dataset.id);
      break;
    case 'set-diary-pain':
      setNumberField(ui.diaryDate, 'pain', Number(el.dataset.value));
      break;
    case 'set-diary-energy':
      setNumberField(ui.diaryDate, 'energy', Number(el.dataset.value));
      break;
    case 'toggle-diary-sex':
      toggleSex(ui.diaryDate);
      break;
    case 'set-theme':
      setTheme(el.dataset.theme);
      break;
    case 'set-lang':
      setLang(el.dataset.lang);
      break;
    case 'toggle-reminders':
      toggleReminders();
      break;
    case 'test-reminder':
      testNotification();
      break;
    case 'pin-set':
      setPin();
      break;
    case 'pin-remove':
      state.pin = '';
      save();
      openSettings();
      toast('Код-замок выключен');
      break;
    case 'export-json':
      exportJSON();
      break;
    case 'export-csv':
      exportCSV();
      break;
    case 'import-trigger':
      $('#importFile').click();
      break;
    case 'open-history': {
      const sd = $('#settingsDialog');
      if (sd && sd.open) sd.close();
      const pd = $('#profilesDialog');
      if (pd && pd.open) pd.close();
      openHistory();
      break;
    }
    case 'close-history': {
      const hd = $('#historyDialog');
      if (hd && hd.open) hd.close();
      historyDraft = [];
      break;
    }
    case 'history-add':
      addHistoryRow();
      break;
    case 'history-remove':
      historyDraft.splice(Number(el.dataset.idx), 1);
      renderHistoryDraft();
      break;
    case 'history-save':
      saveHistory();
      break;
    case 'print-report':
      buildReport();
      break;
    case 'clear-data':
      clearData();
      break;
    default:
      break;
  }
});

document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-bind]');
  if (!el) return;
  const bind = el.dataset.bind;
  if (bind === 'diary-note') {
    if (ui.diaryDate > todayStr()) return;
    const dd = ensureDay(ui.diaryDate);
    dd.note = el.value;
    save();
    flashSaved();
  } else if (bind === 'diary-temp') {
    if (ui.diaryDate > todayStr()) return;
    const raw = String(el.value).replace(',', '.').trim();
    const dd = ensureDay(ui.diaryDate);
    if (!raw) {
      dd.temp = null;
    } else {
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 30 && n <= 45) dd.temp = Math.round(n * 10) / 10;
    }
    cleanupDay(ui.diaryDate);
    save();
    flashSaved();
  }
});

document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-bind]');
  if (!el) return;
  const bind = el.dataset.bind;
  switch (bind) {
    case 'diaryDate': {
      if (!el.value) return;
      const t = todayStr();
      ui.diaryDate = el.value > t ? t : el.value;
      render();
      break;
    }
    case 'set-name':
      state.settings.name = String(el.value || '').trim().slice(0, 30);
      save();
      render();
      break;
    case 'set-cycle':
      state.settings.cycleLength = clampNum(el.value, 15, 60, 28);
      el.value = state.settings.cycleLength;
      save();
      render();
      break;
    case 'set-period':
      state.settings.periodLength = clampNum(el.value, 1, 12, 5);
      el.value = state.settings.periodLength;
      save();
      render();
      break;
    case 'set-rem-days':
      state.settings.reminderDays = clampNum(el.value, 0, 14, 2);
      el.value = state.settings.reminderDays;
      save();
      break;
    default:
      break;
  }
});

document.addEventListener('submit', (e) => {
  if (e.target.id === 'lockForm') {
    e.preventDefault();
    unlock();
    return;
  }
  if (e.target.id !== 'onboardForm') return;
  e.preventDefault();
  const form = e.target;
  const fd = new FormData(form);
  const date = String(fd.get('obDate') || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    toast('Укажите дату начала месячных');
    return;
  }
  const t = todayStr();
  if (date > t) {
    toast('Дата не может быть в будущем');
    return;
  }
  const cyc = clampNum(fd.get('obCycle'), 15, 60, 28);
  const per = clampNum(fd.get('obPeriod'), 1, 12, 5);
  state.settings.cycleLength = cyc;
  state.settings.periodLength = per;

  // Отмечаем все дни месячных, включая ближайшие дни текущего периода
  const markEnd = addDays(date, per - 1);
  let k = date;
  let guard = 0;
  while (diffDays(k, markEnd) >= 0 && guard < 20) {
    const dd = ensureDay(k);
    dd.period = true;
    dd.flow = 3;
    k = addDays(k, 1);
    guard++;
  }
  save();
  ui.selectedDate = t;
  ui.diaryDate = t;
  ui.calMonth = startOfMonth(date);
  ui.view = 'calendar';
  render();
  scrollTopAll(false);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  toast('Календарь готов — прогноз уже рассчитан');
});

/* ---------- Запуск ---------- */

function init() {
  applyTheme();
  applyLangStatic();
  updateThemeIcon();

  const fileInput = $('#importFile');
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (f) handleImportFile(f);
    });
  }

  const dlg = $('#settingsDialog');
  if (dlg) {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
  }
  const pd = $('#profilesDialog');
  if (pd) {
    pd.addEventListener('click', (e) => {
      if (e.target === pd) pd.close();
    });
  }
  const ad = $('#addProfileDialog');
  if (ad) {
    ad.addEventListener('click', (e) => {
      if (e.target === ad) ad.close();
    });
    ad.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target && e.target.id === 'addProfName') {
        e.preventDefault();
        addProfileFromDialog();
      }
    });
  }
  const hd = $('#historyDialog');
  if (hd) {
    hd.addEventListener('click', (e) => {
      if (e.target === hd) hd.close();
    });
    hd.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target && (e.target.id === 'histStart' || e.target.id === 'histEnd')) {
        e.preventDefault();
        addHistoryRow();
      }
    });
  }
  // Enter в поле имени нового профиля добавляет профиль из менеджера
  if (pd) {
    pd.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target && e.target.id === 'newProfName') {
        e.preventDefault();
        addProfile();
      }
    });
  }

  initLock();
  render();
  if (!state.pin) checkReminders();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then(reg => { reg.update().catch(() => {}); })
      .catch(() => {});
    if (hadController) {
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloaded) return;
        reloaded = true;
        location.reload();
      });
    }
  }

  // Если вкладка открыта через полночь — обновляем «сегодня»
  setInterval(() => {
    const t = todayStr();
    if (t !== today) {
      today = t;
      if (ui.view === 'today') render();
    }
  }, 60000);
}

init();
