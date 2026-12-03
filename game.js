import * as THREE from './vendor/three.module.min.js';
/* سلة الذهب - منطق اللعبة */
(function () {
'use strict';

const W = 360;
const H = 640;
const BASKET_Y = H - 70;
const BASKET_H = 26;
const BASKET_W = 84;
const STAGE_COUNT = 30;
const BOSS_EVERY = 6;
const MAX_LIVES = 5;
const START_LIVES = 3;
const KEY = 'goldBasket.v3';
const KEY_V2 = 'goldBasket.v2';
const KEY_BEST = 'goldBasket.best';
const FONT = 'Tahoma, "Segoe UI", "Noto Naskh Arabic", Arial, sans-serif';
const PANELS = ['pMenu', 'pShop', 'pMiss', 'pAch', 'pRec', 'pTut', 'pSet', 'pPause', 'pOver', 'pClear', 'pAll'];
const DPR = Math.min(3, window.devicePixelRatio || 1);

const STAGE_NAMES = [
  'البداية', 'الذهب يزيد', 'الجواهر', 'أحجار طايرة', 'سلسلة الذهب', 'حارس الصخر',
  'المطر الذهبي', 'الليل الطويل', 'العجلة', 'أشواك الوادي', 'الرياح', 'الملك الصخري',
  'قمة الجبل', 'الصدى', 'الشرر', 'الكهف الضيق', 'الصخور المتساقطة', 'عاصفة الجبل',
  'نجوم الليل', 'قمر مكسور', 'ظل البئر', 'الكنز المخفي', 'النيزك', 'ملكة الظلام',
  'مدار الذهب', 'الشفق', 'الكواكب الدوارة', 'نار الصحراء', 'الحلقة الأخيرة', 'تاج الذهب'
];

const WORLDS = [
  { name: 'وادي الذهب', top: '#1b1f5c', bottom: '#0b0e2a' },
  { name: 'جبل الصخر', top: '#3a1f5c', bottom: '#140a2a' },
  { name: 'سماء الليل', top: '#0f3c5c', bottom: '#050a1c' }
];

const SKINS = [
  { id: 'wood', name: 'خشب', price: 0, c1: '#b9793a', c2: '#7a4a1c', rim: '#ffd27a' },
  { id: 'gold', name: 'ذهب', price: 150, c1: '#ffe27a', c2: '#c98a14', rim: '#fff3b0' },
  { id: 'sapphire', name: 'ياقوت أزرق', price: 220, c1: '#4aa8ff', c2: '#1e3fa0', rim: '#bfe6ff' },
  { id: 'rose', name: 'وردي', price: 260, c1: '#ff8fb1', c2: '#b8326a', rim: '#ffd0e0' },
  { id: 'emerald', name: 'زمردي', price: 300, c1: '#56e39b', c2: '#16774a', rim: '#c8ffe2' },
  { id: 'royal', name: 'ملكي', price: 380, c1: '#b08cff', c2: '#4a2a9a', rim: '#e6d8ff' },
  { id: 'fire', name: 'نار', price: 450, c1: '#ffb347', c2: '#d63a1a', rim: '#ffe2a0' },
  { id: 'ice', name: 'ثلج', price: 500, c1: '#e8fbff', c2: '#7fb8d8', rim: '#ffffff' }
];

const TRAILS = [
  { id: 'none', name: 'بلا أثر', price: 0, col: null },
  { id: 'spark', name: 'شرارات', price: 90, col: '#ffd34d' },
  { id: 'star', name: 'نجوم', price: 130, col: '#9fe8ff' },
  { id: 'heart', name: 'قلوب', price: 170, col: '#ff6b8a' },
  { id: 'rainbow', name: 'قوس قزح', price: 240, col: 'rainbow' }
];

const BGS = [
  { id: 'auto', name: 'حسب العالم', price: 0, c: null },
  { id: 'violet', name: 'بنفسجي', price: 120, c: ['#2a1452', '#5a2a8a', '#0b0820'] },
  { id: 'sea', name: 'بحر', price: 160, c: ['#06405a', '#0f6a80', '#041a28'] },
  { id: 'ember', name: 'جمر', price: 200, c: ['#5a1a0a', '#a23a12', '#1a0604'] }
];

const POWERS = {
  magnet: { name: 'مغناطيس', sym: '∪', col: '#ff5577', dur: 7, weight: 3 },
  shield: { name: 'درع', sym: '◇', col: '#5ee8ff', dur: 10, weight: 3 },
  slow: { name: 'تباطؤ', sym: '≈', col: '#b08cff', dur: 6, weight: 2 },
  double: { name: 'ضعف النقاط', sym: '×2', col: '#ffd34d', dur: 9, weight: 2 },
  wide: { name: 'سلة أعرض', sym: '↔', col: '#7dff9b', dur: 9, weight: 2 },
  clean: { name: 'تنظيف الشاشة', sym: '✦', col: '#ffffff', dur: 0, weight: 1 }
};

const RADIUS = { coin: 13, gem: 12, crown: 14, heart: 13, power: 15, rock: 16, spike: 15, bomb: 15, ember: 11 };
const SPEED = { coin: 150, gem: 140, crown: 150, heart: 150, power: 150, rock: 170, spike: 160, bomb: 165, ember: 120 };
const HAZARD = new Set(['rock', 'spike', 'bomb']);
const MAGNETIC = new Set(['coin', 'gem', 'crown']);
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];

const TUNES = [
  { bpm: 112, mel: [0, 2, 4, 2, 5, 4, 2, null, 0, 2, 4, 2, 1, 0, null, null], bass: [0, null, 0, null, 3, null, 3, null, 4, null, 4, null, 0, null, 0, null] },
  { bpm: 124, mel: [4, null, 5, 4, 2, 4, null, 2, 0, 2, 4, 5, 4, 2, 0, null], bass: [0, null, 3, null, 4, null, 3, null, 5, null, 4, null, 3, null, 0, null] },
  { bpm: 136, mel: [2, 4, 5, 7, 5, 4, 2, null, 4, 5, 7, null, 5, 4, 2, 0], bass: [0, 0, null, 0, 4, 4, null, 4, 3, 3, null, 3, 4, null, 0, null] }
];

const BUZZ = {
  coin: 6, gem: 12, crown: [15, 30, 15], heart: 20, power: 18, hit: [60, 40, 60], bomb: 120,
  shield: 30, boss: 25, hitboss: 12, over: [150, 80, 150], clear: [30, 40, 30, 40, 60],
  ach: [20, 30, 20], mission: [20, 40, 20], buy: 10
};

const ACHS = [
  { id: 'first', name: 'أول جولة', desc: 'ابدأ أول جولة', ok: (s) => s.stats.runs >= 1 },
  { id: 'stage1', name: 'أول مرحلة', desc: 'خلّص المرحلة الأولى', ok: (s) => s.stars[0] > 0 },
  { id: 'combo10', name: 'سلسلة عشرة', desc: 'اجمع 10 ذهبات متتالية', ok: (s) => s.stats.maxCombo >= 10 },
  { id: 'combo20', name: 'سلسلة عشرين', desc: 'اجمع 20 ذهبة متتالية', ok: (s) => s.stats.maxCombo >= 20 },
  { id: 'score1000', name: 'ألف نقطة', desc: 'اجمع 1000 نقطة بجولة', ok: (s) => s.best >= 1000 },
  { id: 'survive', name: 'صامد', desc: 'عيش 60 ثانية بجولة', ok: (s) => !!s.stats.survive },
  { id: 'shield', name: 'درع الحماية', desc: 'صدّ ضربة بالدرع', ok: (s) => s.stats.blocks >= 1 },
  { id: 'bomb', name: 'صيّاد القنابل', desc: 'امسك 5 قنابل', ok: (s) => s.stats.bombs >= 5 },
  { id: 'gem50', name: 'جامع الجواهر', desc: 'اجمع 50 جوهرة', ok: (s) => s.gemsTotal >= 50 },
  { id: 'coin500', name: 'كنز الذهب', desc: 'اجمع 500 ذهبة', ok: (s) => s.coinsTotal >= 500 },
  { id: 'boss1', name: 'صيّاد الحراس', desc: 'اهزم حارس', ok: (s) => s.stats.bosses >= 1 },
  { id: 'world2', name: 'جبل الصخر', desc: 'خلّص العالم الثاني', ok: (s) => s.stars.slice(10, 20).every((x) => x > 0) },
  { id: 'world3', name: 'سماء الليل', desc: 'خلّص العالم الثالث', ok: (s) => s.stars.slice(20, 30).every((x) => x > 0) },
  { id: 'all', name: 'ملك الذهب', desc: 'خلّص كل المراحل', ok: (s) => s.stars.every((x) => x > 0) },
  { id: 'endless200', name: 'بلا نهاية', desc: 'اجمع 200 نقطة بالوضع اللا نهائي', ok: (s) => s.endless.best >= 200 },
  { id: 'daily1', name: 'تحدي اليوم', desc: 'خلّص تحدي يوم', ok: (s) => s.stats.dailyDone >= 1 },
  { id: 'power30', name: 'محب القوى', desc: 'امسك 30 قوة', ok: (s) => s.stats.powers >= 30 },
  { id: 'buy1', name: 'أول شراء', desc: 'اشتر شي من المتجر', ok: (s) => s.stats.buys >= 1 }
];

const MISSIONS = [
  { id: 'coins', name: 'اجمع 60 ذهبة بجولة وحدة', key: 'coins', kind: 'max', target: 60, reward: 40 },
  { id: 'combo', name: 'سوّي سلسلة 8 ذهبات متتالية', key: 'maxCombo', kind: 'max', target: 8, reward: 30 },
  { id: 'powers', name: 'امسك 3 قوى بجولة وحدة', key: 'powers', kind: 'max', target: 3, reward: 30 },
  { id: 'runs', name: 'العب 3 جولات اليوم', key: 'runs', kind: 'add', target: 3, reward: 25 },
  { id: 'clears', name: 'خلّص مرحلتين اليوم', key: 'clears', kind: 'add', target: 2, reward: 35 },
  { id: 'gems', name: 'اجمع 10 جواهر اليوم', key: 'gems', kind: 'add', target: 10, reward: 35 }
];
const MISSION_BY_ID = {};
for (const m of MISSIONS) MISSION_BY_ID[m.id] = m;

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const ctx = canvas.getContext('2d');
canvas.width = Math.round(W * DPR);
canvas.height = Math.round(H * DPR);

/* ---------- أدوات عامة ---------- */

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function num(v) { return typeof v === 'number' && isFinite(v) ? v : 0; }
function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
function pad(arr, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(num(Array.isArray(arr) ? arr[i] : 0));
  return out;
}
function byId(list, id) { return list.find((x) => x.id === id) || list[0]; }
function hasId(list, id) { return list.some((x) => x.id === id); }

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function dayKey() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + dd;
}

/* ---------- الحفظ ---------- */

function defaults() {
  return {
    v: 3,
    best: 0,
    coinsTotal: 0,
    gemsTotal: 0,
    wallet: 0,
    cleared: 0,
    stars: pad(null, STAGE_COUNT),
    stageBest: pad(null, STAGE_COUNT),
    ach: {},
    owned: { skins: ['wood'], trails: ['none'], bgs: ['auto'] },
    skin: 'wood',
    trail: 'none',
    bg: 'auto',
    sound: true,
    music: true,
    vib: true,
    sel: 0,
    tutDone: false,
    endless: { best: 0 },
    daily: { day: '', best: 0, done: false },
    missions: { day: '', list: [] },
    stats: { runs: 0, secs: 0, maxCombo: 0, powers: 0, bosses: 0, bombs: 0, blocks: 0, cleans: 0, clears: 0, buys: 0, dailyDone: 0, survive: false }
  };
}

function readJSON(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const v = JSON.parse(raw);
    return isObj(v) ? v : null;
  } catch (e) {
    return null;
  }
}

function normalize(d) {
  const s = defaults();
  s.best = num(d.best);
  s.coinsTotal = num(d.coinsTotal);
  s.gemsTotal = num(d.gemsTotal);
  s.wallet = num(d.wallet);
  s.stars = pad(d.stars, STAGE_COUNT);
  s.stageBest = pad(d.stageBest, STAGE_COUNT);
  s.ach = isObj(d.ach) ? d.ach : {};
  const own = isObj(d.owned) ? d.owned : {};
  s.owned = {
    skins: Array.isArray(own.skins) ? own.skins.filter((x) => hasId(SKINS, x)) : ['wood'],
    trails: Array.isArray(own.trails) ? own.trails.filter((x) => hasId(TRAILS, x)) : ['none'],
    bgs: Array.isArray(own.bgs) ? own.bgs.filter((x) => hasId(BGS, x)) : ['auto']
  };
  s.skin = hasId(SKINS, d.skin) ? d.skin : 'wood';
  s.trail = hasId(TRAILS, d.trail) ? d.trail : 'none';
  s.bg = hasId(BGS, d.bg) ? d.bg : 'auto';
  if (!s.owned.skins.includes(s.skin)) s.owned.skins.push(s.skin);
  if (!s.owned.trails.includes(s.trail)) s.owned.trails.push(s.trail);
  if (!s.owned.bgs.includes(s.bg)) s.owned.bgs.push(s.bg);
  s.sound = d.sound !== false;
  s.music = d.music !== false;
  s.vib = d.vib !== false;
  s.sel = clamp(Math.floor(num(d.sel)), 0, STAGE_COUNT - 1);
  s.tutDone = !!d.tutDone;
  s.endless = { best: num(isObj(d.endless) ? d.endless.best : 0) };
  if (isObj(d.daily)) s.daily = { day: String(d.daily.day || ''), best: num(d.daily.best), done: !!d.daily.done };
  if (isObj(d.missions) && Array.isArray(d.missions.list)) s.missions = { day: String(d.missions.day || ''), list: d.missions.list };
  if (isObj(d.stats)) {
    for (const k of Object.keys(s.stats)) {
      if (k === 'survive') s.stats.survive = !!d.stats.survive;
      else s.stats[k] = num(d.stats[k]);
    }
  }
  syncCleared(s);
  return s;
}

function migrateV2(old) {
  const s = defaults();
  s.best = num(old.best);
  s.coinsTotal = num(old.coinsTotal);
  s.gemsTotal = num(old.gemsTotal);
  s.wallet = s.coinsTotal;
  s.stars = pad(old.stars, STAGE_COUNT);
  s.ach = isObj(old.ach) ? Object.assign({}, old.ach) : {};
  s.sound = old.sound !== false;
  s.vib = old.vib !== false;
  s.sel = clamp(Math.floor(num(old.sel)), 0, STAGE_COUNT - 1);
  syncCleared(s);
  s.tutDone = s.cleared > 0 || s.best > 0;
  const earned = {
    gold: s.coinsTotal >= 200,
    sapphire: s.best >= 1000,
    rose: s.coinsTotal >= 600,
    royal: s.cleared >= 6,
    fire: s.best >= 3000
  };
  for (const k of Object.keys(earned)) if (earned[k] && !s.owned.skins.includes(k)) s.owned.skins.push(k);
  const oldSkin = typeof old.skin === 'string' ? old.skin : 'wood';
  s.skin = hasId(SKINS, oldSkin) ? oldSkin : 'wood';
  if (!s.owned.skins.includes(s.skin)) s.owned.skins.push(s.skin);
  return s;
}

function loadData() {
  const cur = readJSON(KEY);
  if (cur) return cur.v === 3 ? normalize(cur) : migrateV2(cur);
  const old = readJSON(KEY_V2);
  if (old) return migrateV2(old);
  const s = defaults();
  try { s.best = num(Number(localStorage.getItem(KEY_BEST))); } catch (e) { s.best = 0; }
  return s;
}

function syncCleared(s) {
  s.cleared = s.stars.filter((x) => x > 0).length;
}

function saveData() {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
    localStorage.setItem(KEY_BEST, String(save.best));
  } catch (e) {
    /* التخزين غير متاح، اللعبة تكمل بدون حفظ */
  }
}

let save = loadData();

function ensureDaily() {
  const day = dayKey();
  if (save.daily.day !== day) save.daily = { day, best: 0, done: false };
}

function ensureMissions() {
  const day = dayKey();
  if (save.missions.day === day && save.missions.list.length) return;
  const rng = mulberry32(hashStr('gb-missions-' + day));
  const pool = MISSIONS.slice();
  const picked = [];
  while (picked.length < 3 && pool.length) {
    const k = Math.floor(rng() * pool.length);
    picked.push(pool.splice(k, 1)[0]);
  }
  save.missions = { day, list: picked.map((m) => ({ id: m.id, prog: 0, done: false })) };
}

/* ---------- الصوت والاهتزاز ---------- */

let audio = null;
let master = null;
let musicBus = null;

function ensureAudio() {
  if (!audio) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      audio = new AC();
      master = audio.createGain();
      master.gain.value = 0.8;
      master.connect(audio.destination);
      musicBus = audio.createGain();
      musicBus.gain.value = 0.5;
      musicBus.connect(master);
    } catch (e) {
      audio = null;
      return false;
    }
  }
  if (audio.state === 'suspended') audio.resume();
  return true;
}

function voice(f, t0, d, type, vol, dest, toF) {
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  if (toF) o.frequency.exponentialRampToValueAtTime(toF, t0 + d);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g).connect(dest);
  o.start(t0);
  o.stop(t0 + d + 0.05);
}

function tone(f, d, type, vol, at, toF) {
  if (!audio) return;
  voice(f, audio.currentTime + (at || 0), d, type, vol, master, toF);
}

function noise(d, vol) {
  if (!audio) return;
  const len = Math.floor(audio.sampleRate * d);
  const buf = audio.createBuffer(1, len, audio.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audio.createBufferSource();
  src.buffer = buf;
  const g = audio.createGain();
  g.gain.value = vol;
  src.connect(g).connect(master);
  src.start();
}

function sfx(name) {
  if (!audio || !save.sound) return;
  switch (name) {
    case 'coin': tone(880, 0.06, 'square', 0.05); tone(1320, 0.08, 'square', 0.04, 0.05); break;
    case 'gem': tone(660, 0.08, 'triangle', 0.1); tone(990, 0.1, 'triangle', 0.08, 0.06); tone(1320, 0.12, 'triangle', 0.07, 0.12); break;
    case 'crown': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, 'triangle', 0.1, i * 0.08)); break;
    case 'heart': tone(523, 0.1, 'sine', 0.12); tone(784, 0.15, 'sine', 0.1, 0.1); break;
    case 'power': tone(400, 0.3, 'square', 0.05, 0, 1200); break;
    case 'hit': noise(0.25, 0.2); tone(160, 0.25, 'sawtooth', 0.12, 0, 60); break;
    case 'bomb': noise(0.4, 0.3); tone(90, 0.4, 'square', 0.15, 0, 40); break;
    case 'shield': tone(300, 0.1, 'triangle', 0.1); tone(600, 0.15, 'triangle', 0.08, 0.08); break;
    case 'boss': noise(0.3, 0.15); tone(180, 0.25, 'sawtooth', 0.1, 0, 90); break;
    case 'hitboss': tone(440, 0.1, 'square', 0.08, 0, 660); break;
    case 'clear': [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.16, 'triangle', 0.1, i * 0.09)); break;
    case 'over': [440, 349, 294, 220].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.08, i * 0.22)); break;
    case 'ach': tone(784, 0.12, 'triangle', 0.1); tone(1046, 0.18, 'triangle', 0.1, 0.12); break;
    case 'mission': tone(660, 0.1, 'triangle', 0.1); tone(880, 0.14, 'triangle', 0.1, 0.1); break;
    case 'buy': tone(660, 0.08, 'triangle', 0.1); tone(990, 0.12, 'triangle', 0.1, 0.08); break;
    case 'tap': tone(520, 0.04, 'triangle', 0.05); break;
    default: break;
  }
}

function vib(p) {
  if (!save.vib || !navigator.vibrate) return;
  try { navigator.vibrate(p); } catch (e) { /* الجهاز ما يدعم الاهتزاز */ }
}

function cue(name) {
  sfx(name);
  if (BUZZ[name]) vib(BUZZ[name]);
}

const MUSIC = { on: false, step: 0, next: 0, tune: 0 };

function startMusic() {
  if (!audio || !save.music || !save.sound) return;
  MUSIC.on = true;
  MUSIC.step = 0;
  MUSIC.next = audio.currentTime + 0.08;
  if (!R) MUSIC.tune = 0;
  else if (R.mode === 'endless') MUSIC.tune = 2;
  else if (R.mode === 'daily') MUSIC.tune = 1;
  else MUSIC.tune = worldOf(R.idx);
}

function stopMusic() { MUSIC.on = false; }

function playStep(tune, s, t) {
  const m = tune.mel[s];
  if (m != null) voice(330 * Math.pow(2, SCALE[m] / 12), t, 0.2, 'triangle', 0.03, musicBus);
  const b = tune.bass[s];
  if (b != null && s % 2 === 0) voice(110 * Math.pow(2, SCALE[b] / 12), t, 0.4, 'sine', 0.06, musicBus);
}

setInterval(() => {
  if (!MUSIC.on || !audio || !save.music || !save.sound) return;
  const tune = TUNES[MUSIC.tune];
  const stepDur = 60 / tune.bpm / 2;
  while (MUSIC.next < audio.currentTime + 0.12) {
    playStep(tune, MUSIC.step, MUSIC.next);
    MUSIC.next += stepDur;
    MUSIC.step = (MUSIC.step + 1) % 16;
  }
}, 40);

/* ---------- المراحل والأعداء ---------- */

function worldOf(i) { return i < 10 ? 0 : i < 20 ? 1 : 2; }
function isUnlocked(i) { return i === 0 || save.stars[i - 1] > 0; }

function goalLabel(def) {
  if (!def) return '';
  if (def.boss) return 'اهزم الحارس';
  const g = def.goal;
  if (!g) return '';
  if (g.type === 'score') return 'اجمع ' + g.v + ' نقطة';
  if (g.type === 'coins') return 'اجمع ' + g.v + ' ذهبة';
  return 'سلسلة ' + g.v + ' ذهبات متتالية';
}

function stageDef(i) {
  const boss = (i + 1) % BOSS_EVERY === 0;
  const def = {
    index: i,
    name: STAGE_NAMES[i],
    speed: 1 + i * 0.03,
    gap: Math.max(0.36, 0.95 - i * 0.02),
    wind: i >= 10,
    spikes: i >= 8,
    bombs: i >= 3,
    boss: null,
    goal: null
  };
  if (boss) {
    def.boss = { hp: 12 + Math.floor(i / 6) * 4, volley: Math.max(2.6, 4.4 - i * 0.05) };
    def.goal = { type: 'boss', v: 0 };
    def.gap = 1.0;
    def.spikes = false;
    def.bombs = false;
  } else if (i % 4 === 2) {
    def.goal = { type: 'coins', v: 15 + i * 2 };
  } else if (i % 5 === 4) {
    def.goal = { type: 'combo', v: 6 + Math.floor(i / 5) };
  } else {
    def.goal = { type: 'score', v: Math.round((120 + i * 42 + i * i * 1.5) / 10) * 10 };
  }
  return def;
}

function endlessDef(t) {
  const lv = Math.min(40, Math.floor(t / 20));
  return {
    name: 'بلا نهاية',
    speed: Math.min(2.4, 1 + lv * 0.04),
    gap: Math.max(0.3, 0.95 - lv * 0.016),
    wind: lv >= 6,
    spikes: lv >= 3,
    bombs: lv >= 2,
    boss: null,
    goal: null
  };
}

function currentWorld() {
  if (R) {
    if (R.idx >= 0) return worldOf(R.idx);
    return R.mode === 'endless' ? 2 : 0;
  }
  return worldOf(save.sel);
}

/* ---------- حالة الجولة ---------- */

let R = null;
let state = 'menu';

function newRun(mode, idx) {
  return {
    mode, idx, def: null, rng: Math.random, target: 0, dailyWon: false,
    score: 0, lives: START_LIVES, coins: 0, gems: 0, powers: 0, clears: 0,
    combo: 0, maxCombo: 0, time: 0,
    stageScore: 0, stageCoins: 0, stageMaxCombo: 0, stageHits: 0,
    checkpoint: null,
    fx: { magnet: 0, shield: 0, slow: 0, double: 0, wide: 0 },
    items: [], parts: [], floats: [],
    bx: W / 2, tx: W / 2, dragging: false, keyDir: 0,
    windDir: 0, windT: 3, spawnT: 0.8, intro: 2.2,
    shake: 0, flash: 0, achT: 1,
    boss: null, done: false, settled: false
  };
}

function beginStage(run, idx) {
  run.idx = idx;
  run.def = stageDef(idx);
  run.stageScore = 0;
  run.stageCoins = 0;
  run.stageMaxCombo = 0;
  run.stageHits = 0;
  run.combo = 0;
  run.done = false;
  run.items = [];
  run.parts = [];
  run.floats = [];
  run.spawnT = 1.0;
  run.intro = 2.4;
  run.fx = { magnet: 0, shield: 0, slow: 0, double: 0, wide: 0 };
  run.windDir = 0;
  run.windT = 3;
  run.boss = run.def.boss ? { hp: run.def.boss.hp, max: run.def.boss.hp, x: W / 2, t: 0, dropT: 1.2, volT: 2.5, hurt: 0 } : null;
  run.checkpoint = { score: run.score, lives: run.lives, coins: run.coins, gems: run.gems, powers: run.powers };
}

function startRun(mode, idx) {
  ensureAudio();
  if (R && !R.settled) settleRun();
  if (mode === 'stage') {
    const i = clamp(idx, 0, STAGE_COUNT - 1);
    if (!isUnlocked(i)) { toast('المرحلة مقفلة، خلّص اللي قبلها'); return; }
    save.sel = i;
    R = newRun('stage', i);
    beginStage(R, i);
  } else if (mode === 'daily') {
    ensureDaily();
    const rng = mulberry32(hashStr('gb-daily-' + dayKey()));
    R = newRun('daily', -1);
    R.rng = rng;
    R.target = 300 + Math.floor(rng() * 300);
    R.def = Object.assign({}, stageDef(8), { goal: null, boss: null, name: 'تحدي اليوم' });
  } else {
    R = newRun('endless', -1);
  }
  state = 'play';
  showPanel(null);
  startMusic();
  saveData();
  setHud();
}

function restartCurrent() {
  if (!R || state === 'over') return;
  if (R.mode === 'stage') {
    const cp = R.checkpoint;
    if (cp) {
      R.score = cp.score;
      R.lives = cp.lives;
      R.coins = cp.coins;
      R.gems = cp.gems;
      R.powers = cp.powers;
    }
    R.combo = 0;
    beginStage(R, R.idx);
    state = 'play';
    showPanel(null);
    startMusic();
    setHud();
  } else {
    startRun(R.mode, -1);
  }
}

function nextStage() {
  if (!R || state !== 'clear' || R.idx >= STAGE_COUNT - 1) return;
  beginStage(R, R.idx + 1);
  state = 'play';
  showPanel(null);
  startMusic();
  saveData();
  setHud();
}

function toMenu() {
  if (R && !R.settled) settleRun();
  R = null;
  state = 'menu';
  stopMusic();
  showPanel('pMenu');
  setHud();
}

function pause() {
  if (state !== 'play') return;
  state = 'paused';
  stopMusic();
  showPanel('pPause');
  setHud();
}

function resume() {
  if (!R || state !== 'paused') return;
  state = 'play';
  showPanel(null);
  startMusic();
  setHud();
}

function bestFor(mode) {
  if (mode === 'endless') return save.endless.best;
  if (mode === 'daily') { ensureDaily(); return save.daily.best; }
  return save.best;
}

function settleRun() {
  const run = R;
  if (!run || run.settled) return;
  run.settled = true;
  stopMusic();
  save.wallet += run.coins + run.gems * 3;
  save.coinsTotal += run.coins;
  save.gemsTotal += run.gems;
  save.stats.runs += 1;
  save.stats.secs += Math.round(run.time);
  if (run.time >= 60) save.stats.survive = true;
  if (run.mode === 'stage') {
    if (run.score > save.best) save.best = run.score;
  } else if (run.mode === 'endless') {
    if (run.score > save.endless.best) save.endless.best = run.score;
  } else {
    ensureDaily();
    if (run.score > save.daily.best) save.daily.best = run.score;
  }
  updateMissions(run);
  syncCleared(save);
  saveData();
  checkAch();
}

function gameOver() {
  const run = R;
  if (!run || state === 'over') return;
  const prev = bestFor(run.mode);
  const isNew = run.score > 0 && run.score > prev;
  state = 'over';
  settleRun();
  cue('over');
  $('finalScore').textContent = run.score;
  $('newBest').textContent = isNew ? 'رقم قياسي جديد!' : '';
  $('overStage').textContent = modeLine(run);
  $('bestAgain').textContent = bestFor(run.mode);
  $('retryBtn').textContent = run.mode === 'stage' ? 'العب مرة ثانية' : 'العب مرة ثانية';
  showPanel('pOver');
  setHud();
}

function modeLine(run) {
  if (run.mode === 'stage') return 'المرحلة ' + (run.idx + 1) + ': ' + STAGE_NAMES[run.idx];
  if (run.mode === 'daily') return 'تحدي اليوم';
  return 'بلا نهاية، عشت ' + Math.floor(run.time) + ' ثانية';
}

function stageClear(run) {
  if (run.done) return;
  run.done = true;
  const i = run.idx;
  const stars = run.stageHits === 0 ? 3 : run.stageHits === 1 ? 2 : 1;
  save.stars[i] = Math.max(num(save.stars[i]), stars);
  save.stageBest[i] = Math.max(num(save.stageBest[i]), run.stageScore);
  run.clears += 1;
  save.stats.clears += 1;
  syncCleared(save);
  saveData();
  state = 'clear';
  stopMusic();
  cue('clear');
  burst(run, W / 2, BASKET_Y - 30, '#ffc83d', 26);
  const starsEl = $('clearStars');
  starsEl.textContent = '';
  for (let k = 0; k < 3; k++) {
    const sp = document.createElement('span');
    sp.textContent = '★';
    if (k < stars) { sp.className = 'on'; sp.style.animationDelay = (k * 0.15) + 's'; }
    starsEl.appendChild(sp);
  }
  $('clearText').textContent = 'نتيجة المرحلة: ' + run.stageScore + ' نقطة';
  $('clearNote').textContent = run.def.boss ? 'هزمت الحارس!' : (stars === 3 ? 'ولا ضربة! ممتاز.' : 'المرحلة الجاية أصعب شوي.');
  checkAch();
  if (run.idx >= STAGE_COUNT - 1) {
    $('allScore').textContent = run.score;
    showPanel('pAll');
  } else {
    $('clearTitle').textContent = 'المرحلة خلصت!';
    $('nextBtn').textContent = 'المرحلة ' + (i + 2);
    showPanel('pClear');
  }
  setHud();
}

function dailyWin(run) {
  run.dailyWon = true;
  ensureDaily();
  if (!save.daily.done) {
    save.daily.done = true;
    save.wallet += 40;
    save.stats.dailyDone += 1;
    saveData();
    cue('clear');
    toast('خلّصت تحدي اليوم! +40 ذهبة');
    checkAch();
  }
}

function checkGoal(run) {
  if (state !== 'play' || run.done) return;
  if (run.mode === 'daily') {
    if (!run.dailyWon && run.score >= run.target) dailyWin(run);
    return;
  }
  if (run.mode !== 'stage') return;
  if (run.boss) {
    if (run.boss.hp <= 0) stageClear(run);
    return;
  }
  const g = run.def.goal;
  if (g.type === 'score' && run.stageScore >= g.v) stageClear(run);
  else if (g.type === 'coins' && run.stageCoins >= g.v) stageClear(run);
  else if (g.type === 'combo' && run.stageMaxCombo >= g.v) stageClear(run);
}

function checkAch() {
  const got = [];
  for (const a of ACHS) {
    if (save.ach[a.id]) continue;
    if (a.ok(save)) {
      save.ach[a.id] = true;
      save.wallet += 10;
      got.push(a.name);
    }
  }
  if (got.length) {
    cue('ach');
    toast('إنجاز: ' + got[0] + (got.length > 1 ? ' وغيره' : '') + ' (+10)');
    saveData();
  }
  return got.length;
}

function updateMissions(run) {
  ensureMissions();
  const vals = { coins: run.coins, maxCombo: run.maxCombo, powers: run.powers, runs: 1, clears: run.clears, gems: run.gems };
  for (const m of save.missions.list) {
    if (m.done) continue;
    const def = MISSION_BY_ID[m.id];
    if (!def) continue;
    const v = vals[def.key];
    m.prog = def.kind === 'max' ? Math.max(m.prog, v) : m.prog + v;
    if (m.prog >= def.target) {
      m.done = true;
      save.wallet += def.reward;
      cue('mission');
      toast('مهمة خلصت! +' + def.reward);
    }
  }
}

/* ---------- الأعداء والعناصر ---------- */

function spawnItem(run, kind, x, y, def, sub) {
  run.items.push({
    type: kind, sub: sub || null, x, y,
    r: RADIUS[kind], v: SPEED[kind] * def.speed,
    t: 0, ph: run.rng() * Math.PI * 2, dead: false
  });
}

function pickPower(rng) {
  const keys = Object.keys(POWERS);
  const total = keys.reduce((a, k) => a + POWERS[k].weight, 0);
  let roll = rng() * total;
  for (const k of keys) {
    roll -= POWERS[k].weight;
    if (roll <= 0) return k;
  }
  return keys[0];
}

function spawnOne(run, def) {
  const r = run.rng;
  const w = def.boss
    ? { coin: 60, rock: 40 }
    : {
      coin: 34, rock: 26, gem: 8, crown: 3,
      heart: run.lives < MAX_LIVES ? 2 : 0,
      power: 4,
      spike: def.spikes ? 8 : 0,
      bomb: def.bombs ? 4 : 0
    };
  let total = 0;
  for (const k of Object.keys(w)) total += w[k];
  let roll = r() * total;
  let kind = 'coin';
  for (const k of Object.keys(w)) {
    roll -= w[k];
    if (roll <= 0) { kind = k; break; }
  }
  const x = 18 + r() * (W - 36);
  if (kind === 'power') spawnItem(run, 'power', x, -20, def, pickPower(r));
  else spawnItem(run, kind, x, -20, def);
}

function volley(run, def) {
  const gap = Math.floor(run.rng() * 6);
  for (let k = 0; k < 6; k++) {
    if (k === gap) continue;
    spawnItem(run, 'rock', 30 + k * 60, -20, def);
  }
}

function updateBoss(run, dt, def) {
  const b = run.boss;
  if (!b || b.hp <= 0) return;
  b.t += dt;
  b.hurt = Math.max(0, b.hurt - dt);
  b.x = W / 2 + Math.sin(b.t * 0.9) * (W * 0.3);
  b.dropT -= dt;
  if (b.dropT <= 0) { spawnItem(run, 'ember', b.x, 70, def); b.dropT = 1.8; }
  b.volT -= dt;
  if (b.volT <= 0) { volley(run, def); b.volT = def.boss.volley; }
}

function bossHit(run) {
  const b = run.boss;
  if (!b || b.hp <= 0) return;
  b.hp -= 1;
  b.hurt = 0.2;
  gainCombo(run);
  addScore(run, 3);
  burst(run, b.x, 90, '#ffc83d', 10);
  if (b.hp <= 0) {
    save.stats.bosses += 1;
    burst(run, b.x, 90, '#ff9a1f', 36);
    cue('boss');
  } else {
    cue('hitboss');
  }
}

function addScore(run, base) {
  const mult = Math.min(4, 1 + Math.floor(run.combo / 5));
  const dbl = run.fx.double > 0 ? 2 : 1;
  const pts = base * mult * dbl;
  run.score += pts;
  run.stageScore += pts;
  return pts;
}

function gainCombo(run) {
  run.combo += 1;
  if (run.combo > run.maxCombo) run.maxCombo = run.combo;
  if (run.combo > run.stageMaxCombo) run.stageMaxCombo = run.combo;
  if (run.combo > save.stats.maxCombo) save.stats.maxCombo = run.combo;
}

function activatePower(run, sub) {
  if (sub === 'clean') {
    let n = 0;
    for (const it of run.items) {
      if (!it.dead && HAZARD.has(it.type)) {
        it.dead = true;
        n++;
        burst(run, it.x, it.y, '#ffffff', 8);
      }
    }
    if (n) addScore(run, 2 * n);
    save.stats.cleans += 1;
    toast('نظّفت الشاشة');
    return;
  }
  run.fx[sub] = POWERS[sub].dur;
  toast(POWERS[sub].name);
}

function onCatch(run, it) {
  switch (it.type) {
    case 'coin':
      gainCombo(run);
      run.coins += 1;
      run.stageCoins += 1;
      floatText(run, it.x, it.y, '+' + addScore(run, 1), '#ffe27a');
      cue('coin');
      break;
    case 'gem':
      gainCombo(run);
      run.gems += 1;
      floatText(run, it.x, it.y, '+' + addScore(run, 5), '#5ee8ff');
      cue('gem');
      break;
    case 'crown':
      gainCombo(run);
      run.coins += 5;
      run.stageCoins += 5;
      floatText(run, it.x, it.y, '+' + addScore(run, 25), '#ffd34d');
      cue('crown');
      break;
    case 'heart':
      if (run.lives < MAX_LIVES) { run.lives += 1; floatText(run, it.x, it.y, '+1 روح', '#ff5c7a'); } else addScore(run, 5);
      cue('heart');
      break;
    case 'power':
      run.powers += 1;
      save.stats.powers += 1;
      addScore(run, 3);
      activatePower(run, it.sub);
      cue('power');
      break;
    case 'ember':
      bossHit(run);
      break;
    default:
      hurt(run, it);
      break;
  }
  checkGoal(run);
}

function hurt(run, it) {
  const isBomb = it.type === 'bomb';
  if (isBomb) save.stats.bombs += 1;
  burst(run, it.x, BASKET_Y, isBomb ? '#ff9a1f' : '#ff6b6b', isBomb ? 26 : 14);
  if (run.fx.shield > 0) {
    run.fx.shield = 0;
    save.stats.blocks += 1;
    run.flash = 0.12;
    floatText(run, run.bx, BASKET_Y - 24, 'الدرع صدّ!', '#5ee8ff');
    cue('shield');
    return;
  }
  run.lives -= 1;
  run.stageHits += 1;
  run.combo = 0;
  run.shake = 0.35;
  run.flash = 0.3;
  cue(isBomb ? 'bomb' : 'hit');
}

/* ---------- الجسيمات والنصوص ---------- */

function burst(run, x, y, col, n) {
  for (let k = 0; k < n && run.parts.length < 320; k++) {
    run.parts.push({
      x, y,
      vx: (Math.random() - 0.5) * 240,
      vy: -Math.random() * 260,
      life: 0.5 + Math.random() * 0.4,
      t: 0, col, s: 2 + Math.random() * 3
    });
  }
}

function floatText(run, x, y, text, col) {
  run.floats.push({ x, y, text, col, t: 0 });
}

/* ---------- التحديث ---------- */

function updateBasket(run, dt) {
  const fx = run.fx;
  const half = (fx.wide > 0 ? 126 : BASKET_W) / 2;
  if (run.keyDir) run.tx = clamp(run.tx + run.keyDir * 420 * dt, 0, W);
  run.bx += (clamp(run.tx, half, W - half) - run.bx) * Math.min(1, dt * 16);
  run.bx = clamp(run.bx, half, W - half);
}

function emitTrail(run) {
  const tr = byId(TRAILS, save.trail);
  if (!tr.col || Math.random() > 0.7) return;
  const col = tr.col === 'rainbow' ? 'hsl(' + ((run.time * 120) % 360) + ' 100% 65%)' : tr.col;
  const half = (run.fx.wide > 0 ? 126 : BASKET_W) / 2;
  if (run.parts.length < 320) {
    run.parts.push({
      x: run.bx + (Math.random() - 0.5) * half * 1.4,
      y: BASKET_Y + 4,
      vx: (Math.random() - 0.5) * 30,
      vy: -30 - Math.random() * 30,
      life: 0.45, t: 0, col, s: 2.2
    });
  }
}

function update(run, dt) {
  run.time += dt;
  if (!save.stats.survive && run.time >= 60) { save.stats.survive = true; checkAch(); }
  run.achT -= dt;
  if (run.achT <= 0) { run.achT = 1; checkAch(); }
  if (run.intro > 0) run.intro -= dt;
  if (run.shake > 0) run.shake = Math.max(0, run.shake - dt);
  if (run.flash > 0) run.flash = Math.max(0, run.flash - dt);
  const fx = run.fx;
  for (const k of ['magnet', 'shield', 'slow', 'double', 'wide']) {
    if (fx[k] > 0) fx[k] = Math.max(0, fx[k] - dt);
  }
  const def = run.mode === 'endless' ? endlessDef(run.time) : run.def;

  if (def.wind) {
    run.windT -= dt;
    if (run.windT <= 0) {
      run.windDir = [-1, 1, 0][Math.floor(run.rng() * 3)];
      run.windT = 3 + run.rng() * 2;
    }
  } else {
    run.windDir = 0;
  }

  updateBasket(run, dt);
  if (state === 'play' && save.trail !== 'none') emitTrail(run);
  if (def.boss && run.boss) updateBoss(run, dt, def);

  const bossDone = run.boss && run.boss.hp <= 0;
  if (!run.done && !bossDone) {
    run.spawnT -= dt;
    if (run.spawnT <= 0) {
      spawnOne(run, def);
      run.spawnT = def.gap * (0.8 + run.rng() * 0.4);
    }
  }

  const slow = fx.slow > 0 ? 0.5 : 1;
  const half = (fx.wide > 0 ? 126 : BASKET_W) / 2;
  const keep = [];
  for (let k = 0; k < run.items.length; k++) {
    const it = run.items[k];
    if (it.dead) continue;
    it.t += dt;
    let vx = 0;
    if (it.type === 'spike') vx = Math.cos(it.t * 2.6 + it.ph) * 90;
    if (def.wind && it.type !== 'ember') vx += run.windDir * 55;
    if (fx.magnet > 0 && MAGNETIC.has(it.type) && it.y > 0) {
      const dx = run.bx - it.x;
      if (Math.abs(dx) < 160) vx += clamp(dx * 6, -260, 260);
    }
    it.x = clamp(it.x + vx * dt, it.r, W - it.r);
    it.y += it.v * slow * dt;

    const caught = it.y + it.r >= BASKET_Y && it.y - it.r <= BASKET_Y + BASKET_H && Math.abs(it.x - run.bx) <= half + it.r * 0.5;
    if (caught) {
      it.dead = true;
      onCatch(run, it);
      if (state !== 'play') {
        for (let j = k + 1; j < run.items.length; j++) if (!run.items[j].dead) keep.push(run.items[j]);
        break;
      }
      continue;
    }
    if (it.y - it.r > BASKET_Y + BASKET_H) continue;
    keep.push(it);
  }
  run.items = keep;

  for (const p of run.parts) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
  }
  run.parts = run.parts.filter((p) => p.t < p.life);
  for (const f of run.floats) f.t += dt;
  run.floats = run.floats.filter((f) => f.t < 0.9);

  if (state === 'play' && run.lives <= 0) gameOver();
}

/* ---------- الرسم ---------- */

function rrPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function heartPath(x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x, y - s * 0.2, x - s, y - s * 0.2, x - s, y + s * 0.2);
  ctx.bezierCurveTo(x - s, y + s * 0.6, x, y + s * 0.85, x, y + s);
  ctx.bezierCurveTo(x, y + s * 0.85, x + s, y + s * 0.6, x + s, y + s * 0.2);
  ctx.bezierCurveTo(x + s, y - s * 0.2, x, y - s * 0.2, x, y + s * 0.35);
  ctx.closePath();
}

const STAR_POS = (() => {
  const r = mulberry32(7);
  const out = [];
  for (let i = 0; i < 46; i++) out.push([r() * W, r() * H * 0.8, 0.6 + r() * 1.6, r() * 6.28]);
  return out;
})();

function drawBackground(now) {
  paintBackdrop(ctx, currentWorld(), byId(BGS, save.bg), now);
}

function paintBackdrop(c, wi, bg, now) {
  const ctx = c;
  let top = WORLDS[wi].top;
  let bottom = WORLDS[wi].bottom;
  if (bg.c) { top = bg.c[0]; bottom = bg.c[2]; }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(-20, -20, W + 40, H + 40);
  for (const [x, y, s, p] of STAR_POS) {
    const twinkle = now === undefined ? 0.5 : 0.35 + 0.35 * Math.sin(now / 500 + p);
    ctx.fillStyle = 'rgba(255,247,224,' + twinkle.toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  if (wi === 0) {
    ctx.beginPath(); ctx.ellipse(W * 0.3, H + 40, 260, 120, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(W * 0.85, H + 60, 240, 110, 0, 0, Math.PI * 2); ctx.fill();
  } else if (wi === 1) {
    ctx.beginPath();
    ctx.moveTo(0, H); ctx.lineTo(60, H - 150); ctx.lineTo(120, H - 90); ctx.lineTo(200, H - 190);
    ctx.lineTo(280, H - 100); ctx.lineTo(360, H - 160); ctx.lineTo(360, H);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(300, 92, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    ctx.beginPath(); ctx.arc(292, 86, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(309, 102, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBasket(x) {
  const skin = byId(SKINS, save.skin);
  const w = R && R.fx.wide > 0 ? 126 : BASKET_W;
  const top = BASKET_Y;
  const h = BASKET_H;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, top);
  ctx.lineTo(x + w / 2, top);
  ctx.lineTo(x + w / 2 - 10, top + h);
  ctx.lineTo(x - w / 2 + 10, top + h);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, top, 0, top + h);
  g.addColorStop(0, skin.c1);
  g.addColorStop(1, skin.c2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = skin.rim;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.25)';
  ctx.lineWidth = 1.5;
  for (let k = 1; k < 4; k++) {
    const yy = top + (k * h) / 4;
    const inset = 10 * (yy - top) / h;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + inset + 3, yy);
    ctx.lineTo(x + w / 2 - inset - 3, yy);
    ctx.stroke();
  }
  ctx.fillStyle = skin.rim;
  rrPath(x - w / 2 - 4, top - 6, w + 8, 8, 4);
  ctx.fill();
}

function drawItem(it) {
  const x = it.x;
  const y = it.y;
  const r = it.r;
  ctx.save();
  switch (it.type) {
    case 'coin': {
      ctx.translate(x, y);
      ctx.scale(0.35 + 0.65 * Math.abs(Math.cos(it.t * 4 + it.ph)), 1);
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
      g.addColorStop(0, '#fff3b0');
      g.addColorStop(0.6, '#ffc83d');
      g.addColorStop(1, '#b8660c');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case 'gem':
      ctx.fillStyle = '#5ee8ff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.8, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.8, y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    case 'crown':
      ctx.fillStyle = '#ffd34d';
      ctx.strokeStyle = '#b8660c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - r, y + r * 0.5); ctx.lineTo(x - r, y - r * 0.2); ctx.lineTo(x - r * 0.5, y + r * 0.1);
      ctx.lineTo(x, y - r * 0.6); ctx.lineTo(x + r * 0.5, y + r * 0.1); ctx.lineTo(x + r, y - r * 0.2);
      ctx.lineTo(x + r, y + r * 0.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    case 'heart':
      ctx.fillStyle = '#ff5c7a';
      heartPath(x, y - r * 0.4, r * 0.8);
      ctx.fill();
      break;
    case 'power': {
      const p = POWERS[it.sub] || POWERS.shield;
      ctx.fillStyle = p.col;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1b1f5c';
      ctx.font = '900 14px ' + FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.sym, x, y + 1);
      break;
    }
    case 'rock': {
      ctx.fillStyle = '#8a8fb8';
      ctx.strokeStyle = '#50557e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 7; k++) {
        const a = (k * Math.PI * 2) / 7;
        const rr = r * (0.8 + 0.25 * Math.sin(k * 2.3 + it.ph));
        const px = x + Math.cos(a) * rr;
        const py = y + Math.sin(a) * rr;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case 'spike': {
      ctx.translate(x, y);
      ctx.rotate(it.t * 3);
      ctx.fillStyle = '#ff7a3d';
      ctx.strokeStyle = '#ffd0a0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8;
        const rr = k % 2 === 0 ? r : r * 0.55;
        if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case 'bomb': {
      ctx.fillStyle = '#20233a';
      ctx.strokeStyle = '#ff9a1f';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffc83d';
      ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + 5, y - r - 6); ctx.stroke();
      ctx.fillStyle = Math.sin(it.t * 20) > 0 ? '#ffe27a' : '#ff9a1f';
      ctx.beginPath(); ctx.arc(x + 5, y - r - 6, 2.5, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'ember': {
      const pulse = 0.7 + 0.3 * Math.sin(it.t * 10);
      const g = ctx.createRadialGradient(x, y, 1, x, y, r * 1.4);
      g.addColorStop(0, '#fff3b0');
      g.addColorStop(0.5, 'rgba(255,92,42,' + pulse.toFixed(2) + ')');
      g.addColorStop(1, 'rgba(255,92,42,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r * 1.4, 0, Math.PI * 2); ctx.fill();
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

function drawBoss(run) {
  const b = run.boss;
  if (!b) return;
  const x = b.x;
  const y = 70;
  const hurt = b.hurt > 0;
  const g = ctx.createRadialGradient(x - 10, y - 10, 4, x, y, 46);
  g.addColorStop(0, hurt ? '#ffd0d0' : '#b8bee8');
  g.addColorStop(1, hurt ? '#a0304a' : '#4a4f8a');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, 44, 0, Math.PI * 2); ctx.fill();
  const lookX = clamp((run.bx - x) / 60, -2, 2);
  for (const ex of [-15, 15]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x + ex, y - 6, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b1f5c';
    ctx.beginPath(); ctx.arc(x + ex + lookX * 2, y - 5, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#1b1f5c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y + 14, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  const ratio = clamp(b.hp / b.max, 0, 1);
  ctx.fillStyle = 'rgba(8,10,30,.7)';
  rrPath(x - 80, 16, 160, 10, 5); ctx.fill();
  ctx.fillStyle = '#ff5c7a';
  rrPath(x - 80, 16, 160 * ratio, 10, 5); ctx.fill();
}

function drawParts(run) {
  for (const p of run.parts) {
    ctx.globalAlpha = clamp(1 - p.t / p.life, 0, 1);
    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloats(run) {
  ctx.textAlign = 'center';
  ctx.font = '700 15px ' + FONT;
  for (const f of run.floats) {
    ctx.globalAlpha = clamp(1 - f.t / 0.9, 0, 1);
    ctx.fillStyle = f.col;
    ctx.fillText(f.text, f.x, f.y - f.t * 40);
  }
  ctx.globalAlpha = 1;
}

function hudGoal(run) {
  if (run.mode === 'endless') return 'بلا نهاية - ' + Math.floor(run.time) + ' ثانية';
  if (run.mode === 'daily') return 'تحدي اليوم - الهدف ' + run.target + ' نقطة';
  if (run.boss) return 'الحارس: ' + Math.max(0, run.boss.hp) + ' ضربة باقية';
  const g = run.def.goal;
  const have = g.type === 'score' ? run.stageScore : g.type === 'coins' ? run.stageCoins : run.stageMaxCombo;
  return goalLabel(run.def) + ' (' + Math.min(have, g.v) + '/' + g.v + ')';
}

function drawHud(run) {
  for (let k = 0; k < MAX_LIVES; k++) {
    ctx.fillStyle = k < run.lives ? '#ff5c7a' : 'rgba(255,255,255,.18)';
    heartPath(18 + k * 19, 54, 7);
    ctx.fill();
  }
  ctx.font = '700 13px ' + FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = hudGoal(run);
  const tw = ctx.measureText(label).width + 22;
  ctx.fillStyle = 'rgba(8,10,30,.62)';
  rrPath(W / 2 - tw / 2, 10, tw, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#fff7e0';
  ctx.fillText(label, W / 2, 22);

  const mult = Math.min(4, 1 + Math.floor(run.combo / 5));
  if (run.combo >= 2 || mult > 1) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffc83d';
    ctx.font = '800 14px ' + FONT;
    ctx.fillText('سلسلة ' + run.combo + (mult > 1 ? '  x' + mult : ''), W - 14, 56);
  }

  const active = ['magnet', 'shield', 'slow', 'double', 'wide'].filter((k) => run.fx[k] > 0);
  ctx.textAlign = 'left';
  active.forEach((k, idx) => {
    const p = POWERS[k];
    const yy = H - 160 - idx * 26;
    ctx.fillStyle = 'rgba(8,10,30,.62)';
    rrPath(12, yy, 150, 20, 10); ctx.fill();
    ctx.fillStyle = p.col;
    rrPath(12, yy, 150 * clamp(run.fx[k] / p.dur, 0, 1), 20, 10); ctx.fill();
    ctx.fillStyle = '#111433';
    ctx.font = '800 12px ' + FONT;
    ctx.fillText(p.name, 20, yy + 10.5);
  });

  if (run.intro > 0) {
    const a = clamp(run.intro, 0, 1);
    const name = run.mode === 'stage' ? (run.idx + 1) + ': ' + STAGE_NAMES[run.idx] : (run.mode === 'daily' ? 'تحدي اليوم' : 'بلا نهاية');
    const sub = run.mode === 'stage' ? goalLabel(run.def) : (run.mode === 'daily' ? 'الهدف ' + run.target + ' نقطة' : 'كل ما تطول الجولة تزيد الصعوبة');
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(8,10,30,.72)';
    rrPath(W * 0.1, H * 0.42, W * 0.8, 64, 16); ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffc83d';
    ctx.font = '800 20px ' + FONT;
    ctx.fillText(name, W / 2, H * 0.42 + 22);
    ctx.fillStyle = '#fff7e0';
    ctx.font = '600 13px ' + FONT;
    ctx.fillText(sub, W / 2, H * 0.42 + 46);
    ctx.globalAlpha = 1;
  }
  ctx.textBaseline = 'alphabetic';
}

function drawWind(now, run) {
  if (!run.windDir) return;
  ctx.strokeStyle = 'rgba(255,255,255,.18)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 4; k++) {
    const yy = 120 + k * 130 + ((now / 12) * run.windDir) % 20;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 60 * run.windDir, yy);
    ctx.lineTo(W / 2 + 60 * run.windDir, yy);
    ctx.stroke();
  }
}

/* ---------- المشهد ثلاثي الأبعاد (Three.js) ----------
   الكاميرا تنظر مباشرة إلى مستوى اللعب، فإحداثيات اللعب تطابق الشاشة بالضبط
   (x من 0 لـ W، y من 0 لـ H). الأجسام ثلاثية الأبعاد تدور وتتلألأ وعليها إضاءة،
   والنصوص والشريط والعدادات ترسم فوقها بطبقة 2D شفافة. */

const CAM_D = 1000;
const GL = {
  ok: false, renderer: null, scene: null, camera: null, root: null,
  bg: null, bgKey: '', basket: null, basketKey: '', boss: null,
  items: new Map(), mats: new Map(), geos: new Map(), tex: new Map()
};
const toWX = (x) => x - W / 2;
const toWY = (y) => H / 2 - y;

function webglAvailable() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return true;
  } catch (e) {
    return false;
  }
}

function initGL() {
  if (!webglAvailable()) {
    GL.ok = false;
    $('gl').style.display = 'none';
    return;
  }
  try {
    const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(2, DPR));
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x0b0e2a, 1);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera((2 * Math.atan(H / (2 * CAM_D)) * 180) / Math.PI, W / H, 10, 4000);
    camera.position.set(0, 0, CAM_D);
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.0);
    sun.position.set(-160, 260, 420);
    scene.add(sun);
    scene.add(new THREE.HemisphereLight(0xd6e8ff, 0x2a1a40, 0.45));
    const root = new THREE.Group();
    scene.add(root);
    Object.assign(GL, { renderer, scene, camera, root, ok: true });
  } catch (e) {
    GL.ok = false;
    $('gl').style.display = 'none';
  }
}

function canvasTex(size, paint) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  paint(cv.getContext('2d'), size);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowTex() {
  if (!GL.tex.has('glow')) {
    GL.tex.set('glow', canvasTex(64, (c, s) => {
      const g = c.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.45, 'rgba(255,255,255,.35)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, s, s);
    }));
  }
  return GL.tex.get('glow');
}

function symTex(sym) {
  const key = 'sym:' + sym;
  if (!GL.tex.has(key)) {
    GL.tex.set(key, canvasTex(128, (c, s) => {
      c.font = '900 84px ' + FONT;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 10;
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.strokeText(sym, s / 2, s / 2 + 4);
      c.fillStyle = '#1b1f5c';
      c.fillText(sym, s / 2, s / 2 + 4);
    }));
  }
  return GL.tex.get(key);
}

function gGeo(key, make) {
  if (!GL.geos.has(key)) GL.geos.set(key, make());
  return GL.geos.get(key);
}

function gMat(key, make) {
  if (!GL.mats.has(key)) GL.mats.set(key, make());
  return GL.mats.get(key);
}

function gMesh(gk, gm, mk, mm) {
  return new THREE.Mesh(gGeo(gk, gm), gMat(mk, mm));
}

function disposeTree(o) {
  o.traverse((n) => {
    if (n.geometry) n.geometry.dispose();
    if (n.material) n.material.dispose();
  });
}

function ensureBackdrop(wi, bg) {
  const key = wi + '|' + bg.id;
  if (GL.bgKey === key) return;
  GL.bgKey = key;
  const cv = document.createElement('canvas');
  cv.width = W * 2;
  cv.height = H * 2;
  const c2 = cv.getContext('2d');
  c2.scale(2, 2);
  paintBackdrop(c2, wi, bg, undefined);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (!GL.bg) {
    GL.bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ depthWrite: false }));
    GL.bg.position.z = -300;
    GL.bg.renderOrder = -1;
    GL.bg.scale.set(W * 1.38, H * 1.38, 1);
    GL.root.add(GL.bg);
  }
  const old = GL.bg.material.map;
  GL.bg.material.map = tex;
  GL.bg.material.needsUpdate = true;
  if (old) old.dispose();
}

function ensureBasket(skin) {
  if (GL.basketKey === skin.id) return;
  GL.basketKey = skin.id;
  if (GL.basket) {
    GL.root.remove(GL.basket);
    disposeTree(GL.basket);
  }
  const w = BASKET_W;
  const h = BASKET_H;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(w / 2, 0);
  shape.lineTo(w / 2 - 10, -h);
  shape.lineTo(-w / 2 + 10, -h);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 20, bevelEnabled: true, bevelThickness: 3, bevelSize: 2, bevelSegments: 2, curveSegments: 1 });
  geo.translate(0, 0, -10);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c1 = new THREE.Color(skin.c1);
  const c2 = new THREE.Color(skin.c2);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    tmp.copy(c1).lerp(c2, clamp(-pos.getY(i) / h, 0, 1));
    colors.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 50, specular: 0x444444 })));
  const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 8, 8, 30), new THREE.MeshPhongMaterial({ color: skin.rim, shininess: 90, specular: 0xffffff }));
  rim.position.set(0, 2, 0);
  g.add(rim);
  const weave = new THREE.MeshPhongMaterial({ color: 0x000000, transparent: true, opacity: 0.25 });
  for (let k = 1; k < 4; k++) {
    const yy = -(k * h) / 4;
    const inset = (10 * -yy) / h;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w - 2 * inset - 6, 1.2, 1), weave);
    bar.position.set(0, yy, 14);
    g.add(bar);
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex(), color: new THREE.Color(skin.c1), blending: THREE.AdditiveBlending, transparent: true, opacity: 0.35, depthWrite: false
  }));
  glow.scale.set(w * 1.7, 90, 1);
  glow.position.set(0, -h / 2, -20);
  g.add(glow);
  GL.basket = g;
  GL.root.add(g);
}

function makeBoss() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(44, 40, 30), new THREE.MeshPhongMaterial({ color: 0xb8bee8, emissive: 0x1a1d40, specular: 0x6670c0, shininess: 50 }));
  g.add(body);
  const whiteM = new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 60 });
  const darkM = new THREE.MeshBasicMaterial({ color: 0x1b1f5c });
  const pupils = [];
  for (const ex of [-15, 15]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(9, 16, 12), whiteM);
    eye.position.set(ex, 6, 38);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(4, 12, 10), darkM);
    pupil.position.set(0, -1, 8);
    eye.add(pupil);
    pupils.push(pupil);
    g.add(eye);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(12, 1.5, 8, 24, Math.PI * 0.7), darkM);
  mouth.rotation.z = -Math.PI * 0.85;
  mouth.position.set(0, -14, 40);
  g.add(mouth);
  return { g, body, pupils };
}

function syncBoss(run) {
  if (!GL.boss) {
    GL.boss = makeBoss();
    GL.root.add(GL.boss.g);
  }
  const b = run && run.boss;
  GL.boss.g.visible = !!b;
  if (!b) return;
  GL.boss.g.position.set(toWX(b.x), toWY(70), 0);
  const hurt = b.hurt > 0;
  GL.boss.body.material.color.set(hurt ? 0xffd0d0 : 0xb8bee8);
  GL.boss.body.material.emissive.set(hurt ? 0x6a1020 : 0x1a1d40);
  const lookX = clamp((run.bx - b.x) / 60, -2, 2);
  for (const p of GL.boss.pupils) p.position.x = lookX * 2;
}

function crownShape(r) {
  const s = new THREE.Shape();
  s.moveTo(-r, -0.5 * r);
  s.lineTo(-r, 0.2 * r);
  s.lineTo(-0.5 * r, -0.1 * r);
  s.lineTo(0, 0.6 * r);
  s.lineTo(0.5 * r, -0.1 * r);
  s.lineTo(r, 0.2 * r);
  s.lineTo(r, -0.5 * r);
  s.closePath();
  return s;
}

function heartShape(s) {
  const h = new THREE.Shape();
  h.moveTo(0, -0.35 * s);
  h.bezierCurveTo(0, 0.2 * s, -s, 0.2 * s, -s, -0.2 * s);
  h.bezierCurveTo(-s, -0.6 * s, 0, -0.85 * s, 0, -s);
  h.bezierCurveTo(0, -0.85 * s, s, -0.6 * s, s, -0.2 * s);
  h.bezierCurveTo(s, 0.2 * s, 0, 0.2 * s, 0, -0.35 * s);
  return h;
}

function starShape(r) {
  const s = new THREE.Shape();
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    const rr = k % 2 === 0 ? r : r * 0.55;
    if (k === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  s.closePath();
  return s;
}

function buildItem(it) {
  const R0 = RADIUS;
  const g = new THREE.Group();
  const ud = {};
  switch (it.type) {
    case 'coin': {
      g.add(gMesh('coin', () => new THREE.CylinderGeometry(R0.coin, R0.coin, R0.coin * 0.42, 28).rotateX(Math.PI / 2),
        'coin', () => new THREE.MeshPhongMaterial({ color: 0xffc83d, emissive: 0x4a2a00, specular: 0xfff3b0, shininess: 90 })));
      for (const sz of [1, -1]) {
        const ring = gMesh('coinRing', () => new THREE.TorusGeometry(R0.coin * 0.62, R0.coin * 0.07, 8, 28),
          'coinRing', () => new THREE.MeshPhongMaterial({ color: 0xfff3b0, emissive: 0x553300, shininess: 60 }));
        ring.position.z = sz * (R0.coin * 0.22 + 0.6);
        g.add(ring);
      }
      break;
    }
    case 'gem':
      g.add(gMesh('gem', () => new THREE.OctahedronGeometry(R0.gem).scale(0.85, 1.3, 0.85),
        'gem', () => new THREE.MeshPhongMaterial({ color: 0x5ee8ff, emissive: 0x0a3a50, specular: 0xffffff, shininess: 120, flatShading: true })));
      break;
    case 'crown':
      g.add(gMesh('crown', () => new THREE.ExtrudeGeometry(crownShape(R0.crown), { depth: R0.crown * 0.5, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 1.2, bevelSegments: 1, curveSegments: 1 })
        .translate(0, 0, -R0.crown * 0.25),
      'crown', () => new THREE.MeshPhongMaterial({ color: 0xffd34d, emissive: 0x4a3000, specular: 0xfff3b0, shininess: 80 })));
      break;
    case 'heart':
      g.add(gMesh('heart', () => new THREE.ExtrudeGeometry(heartShape(R0.heart * 0.8), { depth: R0.heart * 0.5, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 1.2, bevelSegments: 1, curveSegments: 10 })
        .translate(0, R0.heart * 0.4, -R0.heart * 0.25),
      'heart', () => new THREE.MeshPhongMaterial({ color: 0xff5c7a, emissive: 0x400010, specular: 0xffc0cc, shininess: 60 })));
      break;
    case 'power': {
      const p = POWERS[it.sub] || POWERS.shield;
      g.add(gMesh('powerBall', () => new THREE.SphereGeometry(R0.power, 22, 16), 'pb:' + p.col,
        () => new THREE.MeshPhongMaterial({ color: p.col, emissive: new THREE.Color(p.col).multiplyScalar(0.3), specular: 0xffffff, shininess: 80 })));
      const ring = gMesh('powerRing', () => new THREE.TorusGeometry(R0.power * 1.25, R0.power * 0.08, 8, 32), 'pr:' + p.col, () => new THREE.MeshBasicMaterial({ color: p.col }));
      g.add(ring);
      const sym = new THREE.Sprite(new THREE.SpriteMaterial({ map: symTex(p.sym), transparent: true, depthWrite: false }));
      sym.scale.set(R0.power * 1.9, R0.power * 1.9, 1);
      sym.position.z = R0.power + 2;
      g.add(sym);
      ud.ring = ring;
      break;
    }
    case 'rock': {
      const v = Math.floor((it.ph / (Math.PI * 2)) * 3) % 3;
      g.add(gMesh('rock' + v, () => {
        const ico = new THREE.IcosahedronGeometry(R0.rock, 0);
        const p = ico.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i);
          const y = p.getY(i);
          const z = p.getZ(i);
          const n = 0.84 + 0.28 * Math.abs(Math.sin(x * 12.9 + y * 78.2 + z * 37.7 + v * 5.1));
          p.setXYZ(i, x * n, y * n, z * n);
        }
        ico.computeVertexNormals();
        return ico;
      }, 'rock', () => new THREE.MeshPhongMaterial({ color: 0x8a8fb8, emissive: 0x1a1c30, specular: 0x333355, shininess: 12, flatShading: true })));
      break;
    }
    case 'spike':
      g.add(gMesh('spike', () => new THREE.ExtrudeGeometry(starShape(R0.spike), { depth: 6, bevelEnabled: false }).translate(0, 0, -3),
        'spike', () => new THREE.MeshPhongMaterial({ color: 0xff7a3d, emissive: 0x501800, specular: 0xffd0a0, shininess: 40 })));
      break;
    case 'bomb': {
      const r = R0.bomb;
      g.add(gMesh('bomb', () => new THREE.SphereGeometry(r, 24, 18), 'bomb', () => new THREE.MeshPhongMaterial({ color: 0x20233a, specular: 0x6070a0, shininess: 60 })));
      const fuse = gMesh('fuse', () => new THREE.CylinderGeometry(1.2, 1.2, 7.8, 6), 'fuseM', () => new THREE.MeshBasicMaterial({ color: 0xffc83d }));
      fuse.position.set(2.5, r + 3, 0);
      fuse.rotation.z = -0.69;
      g.add(fuse);
      ud.spark = gMesh('spark', () => new THREE.SphereGeometry(2.6, 8, 6), 'sparkA', () => new THREE.MeshBasicMaterial({ color: 0xffe27a }));
      ud.spark.position.set(5, r + 6, 0);
      ud.sparkA = ud.spark.material;
      ud.sparkB = gMat('sparkB', () => new THREE.MeshBasicMaterial({ color: 0xff9a1f }));
      g.add(ud.spark);
      break;
    }
    case 'ember': {
      g.add(gMesh('ember', () => new THREE.SphereGeometry(R0.ember * 0.55, 12, 10), 'emberM', () => new THREE.MeshBasicMaterial({ color: 0xffd0a0 })));
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff5c2a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
      glow.scale.set(R0.ember * 3.2, R0.ember * 3.2, 1);
      g.add(glow);
      ud.glow = glow;
      break;
    }
    default:
      break;
  }
  g.userData = ud;
  return g;
}

function animateItem(g, it) {
  const ud = g.userData;
  g.scale.setScalar(ud.k || 1);
  switch (it.type) {
    case 'coin': g.rotation.y = it.t * 4 + it.ph; break;
    case 'gem': g.rotation.y = it.t * 2.2; g.rotation.x = 0.25 * Math.sin(it.t * 3); break;
    case 'crown': g.rotation.y = Math.sin(it.t * 2 + it.ph) * 0.7; break;
    case 'heart': g.rotation.y = Math.sin(it.t * 2.4 + it.ph) * 0.5; g.scale.multiplyScalar(1 + 0.08 * Math.sin(it.t * 6)); break;
    case 'power': ud.ring.rotation.z = it.t * 1.5; break;
    case 'rock': g.rotation.x = it.t * 1.5 + it.ph; g.rotation.y = it.t * 2; break;
    case 'spike': g.rotation.z = it.t * 3; break;
    case 'bomb': ud.spark.material = Math.sin(it.t * 20) > 0 ? ud.sparkA : ud.sparkB; break;
    case 'ember': {
      const s = RADIUS.ember * 3.2 * (0.7 + 0.3 * Math.sin(it.t * 10));
      ud.glow.scale.set(s, s, 1);
      break;
    }
    default: break;
  }
}

function syncItems(run) {
  const live = new Set();
  if (run) {
    for (const it of run.items) {
      live.add(it);
      let obj = GL.items.get(it);
      if (!obj) {
        obj = buildItem(it);
        obj.userData.k = it.r / (RADIUS[it.type] || it.r);
        GL.items.set(it, obj);
        GL.root.add(obj);
      }
      obj.position.set(toWX(it.x), toWY(it.y), 0);
      animateItem(obj, it);
    }
  }
  for (const [it, obj] of GL.items) {
    if (!live.has(it)) {
      GL.root.remove(obj);
      GL.items.delete(it);
    }
  }
}

function syncScene(run) {
  ensureBackdrop(currentWorld(), byId(BGS, save.bg));
  ensureBasket(byId(SKINS, save.skin));
  const w = run && run.fx.wide > 0 ? 126 : BASKET_W;
  GL.basket.position.set(toWX(run ? run.bx : W / 2), toWY(BASKET_Y), 0);
  GL.basket.scale.x = w / BASKET_W;
  syncBoss(run);
  syncItems(run);
  const shake = run && run.shake > 0 ? run.shake * 14 : 0;
  GL.root.position.set(shake ? (Math.random() - 0.5) * shake : 0, shake ? (Math.random() - 0.5) * shake : 0, 0);
}

function drawBossBar(run) {
  const b = run.boss;
  const x = b.x;
  const ratio = clamp(b.hp / b.max, 0, 1);
  ctx.fillStyle = 'rgba(8,10,30,.7)';
  rrPath(x - 80, 16, 160, 10, 5); ctx.fill();
  ctx.fillStyle = '#ff5c7a';
  rrPath(x - 80, 16, 160 * ratio, 10, 5); ctx.fill();
}

function draw(now) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  const run = R;
  if (GL.ok) {
    syncScene(run);
    GL.renderer.render(GL.scene, GL.camera);
  } else {
    if (run && run.shake > 0) {
      const s = run.shake * 14;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
    drawBackground(now);
    if (run) {
      if (run.boss) drawBoss(run);
      for (const it of run.items) drawItem(it);
    }
    drawBasket(run ? run.bx : W / 2);
  }
  if (run) {
    drawWind(now, run);
    drawParts(run);
    if (GL.ok && run.boss) drawBossBar(run);
    drawFloats(run);
    drawHud(run);
    if (run.flash > 0) {
      ctx.fillStyle = 'rgba(255,80,100,' + Math.min(0.4, run.flash).toFixed(3) + ')';
      ctx.fillRect(-20, -20, W + 40, H + 40);
    }
  }
  ctx.restore();
}

let lastT = 0;
let lastScore = -1;
function frame(now) {
  const dt = lastT ? Math.min(0.033, (now - lastT) / 1000) : 0.016;
  lastT = now;
  if (state === 'play' && R) update(R, dt);
  draw(now);
  requestAnimationFrame(frame);
}

/* ---------- الواجهة ---------- */

let toastT = 0;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), 1900);
}

function setHud() {
  const run = R;
  const score = run ? run.score : 0;
  const scoreEl = $('score');
  scoreEl.textContent = String(score);
  if (score !== lastScore && score > 0) {
    lastScore = score;
    scoreEl.classList.remove('pop');
    void scoreEl.offsetWidth;
    scoreEl.classList.add('pop');
  }
  $('best').textContent = String(save.best);
  let lvl;
  if (!run) lvl = String(save.sel + 1);
  else if (run.mode === 'stage') lvl = String(run.idx + 1);
  else if (run.mode === 'daily') lvl = 'يوم';
  else lvl = '∞';
  $('lvl').textContent = lvl;
  const pauseBtn = $('pauseBtn');
  pauseBtn.textContent = state === 'paused' ? 'كمّل' : 'وقف';
  $('soundBtn').textContent = 'الصوت: ' + (save.sound ? 'شغال' : 'مطفي');
}

function showPanel(name) {
  for (const p of PANELS) {
    const el = $(p);
    if (el) el.hidden = p !== name;
  }
  $('overlay').hidden = !name;
  const renderers = { pMenu: renderMenu, pShop: renderShop, pMiss: renderMissions, pAch: renderAch, pRec: renderRecords, pSet: renderSettings };
  if (name && renderers[name]) renderers[name]();
}

function renderMenu() {
  if (!isUnlocked(save.sel)) {
    let u = 0;
    while (u + 1 < STAGE_COUNT && save.stars[u] > 0) u++;
    save.sel = u;
  }
  const sel = save.sel;
  const btns = $('stageGrid').querySelectorAll('button');
  btns.forEach((b, i) => {
    const locked = !isUnlocked(i);
    b.disabled = locked;
    b.setAttribute('aria-pressed', i === sel ? 'true' : 'false');
    b.querySelector('small').textContent = locked ? 'مقفلة' : (save.stars[i] ? '★'.repeat(save.stars[i]) : 'جديدة');
  });
  const w = worldOf(sel);
  $('worldName').textContent = 'العالم ' + (w + 1) + ': ' + WORLDS[w].name;
  const def = stageDef(sel);
  $('stageNote').textContent = STAGE_NAMES[sel] + ': ' + goalLabel(def);
  $('startBtn').textContent = 'ابدأ المرحلة ' + (sel + 1);
  ensureDaily();
  $('dailyBtn').textContent = save.daily.done ? 'تحدي اليوم (خلّصته)' : 'تحدي اليوم';
  $('endlessBtn').textContent = 'بلا نهاية';
}

function buildGrid() {
  const grid = $('stageGrid');
  for (let i = 0; i < STAGE_COUNT; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lvlbtn';
    const n = document.createElement('b');
    n.textContent = String(i + 1);
    const s = document.createElement('small');
    b.append(n, s);
    b.addEventListener('click', () => {
      save.sel = i;
      saveData();
      renderMenu();
    });
    grid.appendChild(b);
  }
}

function swatchCss(it) {
  if (it.c1) return 'linear-gradient(135deg, ' + it.c1 + ', ' + it.c2 + ')';
  if (it.col === 'rainbow') return 'linear-gradient(135deg, #ff5577, #ffd34d, #7dff9b, #5ee8ff, #b08cff)';
  if (it.col) return it.col;
  if (it.c) return 'linear-gradient(135deg, ' + it.c[1] + ', ' + it.c[2] + ')';
  return 'linear-gradient(135deg, #1b1f5c, #0b0e2a)';
}

function renderShop() {
  $('walletLine').textContent = 'رصيدك: ' + save.wallet + ' ذهبة';
  const list = $('shopList');
  list.textContent = '';
  addShopGroup(list, 'الأشكال للسلة', SKINS, 'skins', 'skin');
  addShopGroup(list, 'آثار الحركة', TRAILS, 'trails', 'trail');
  addShopGroup(list, 'الخلفيات', BGS, 'bgs', 'bg');
}

function addShopGroup(list, title, items, ownKey, eqKey) {
  const h = document.createElement('li');
  h.className = 'group';
  h.textContent = title;
  list.appendChild(h);
  for (const it of items) {
    const owned = save.owned[ownKey].includes(it.id);
    const equipped = save[eqKey] === it.id;
    const li = document.createElement('li');
    li.className = 'item';
    const sw = document.createElement('span');
    sw.className = 'sw';
    sw.style.background = swatchCss(it);
    const info = document.createElement('div');
    info.className = 'info';
    const name = document.createElement('b');
    name.textContent = it.name;
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = owned ? (equipped ? 'مستعمل الحين' : 'مملوك') : 'السعر: ' + it.price + ' ذهبة';
    info.append(name, tag);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'small';
    if (owned) {
      btn.textContent = equipped ? 'مستعمل' : 'استعمل';
      btn.disabled = equipped;
      btn.addEventListener('click', () => {
        save[eqKey] = it.id;
        saveData();
        renderShop();
      });
    } else {
      btn.textContent = 'اشتر';
      btn.disabled = save.wallet < it.price;
      btn.addEventListener('click', () => {
        if (save.wallet < it.price) return;
        save.wallet -= it.price;
        save.owned[ownKey].push(it.id);
        save[eqKey] = it.id;
        save.stats.buys += 1;
        cue('buy');
        checkAch();
        saveData();
        renderShop();
      });
    }
    li.append(sw, info, btn);
    list.appendChild(li);
  }
}

function renderMissions() {
  ensureMissions();
  $('missNote').textContent = 'تتجدد كل يوم. المكافأة تنزل على رصيدك لما تخلّص المهمة.';
  const list = $('missList');
  list.textContent = '';
  for (const m of save.missions.list) {
    const def = MISSION_BY_ID[m.id];
    if (!def) continue;
    const li = document.createElement('li');
    li.className = 'item' + (m.done ? ' done' : '');
    const info = document.createElement('div');
    info.className = 'info';
    const name = document.createElement('b');
    name.textContent = def.name;
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = m.done ? 'خلصتها' : 'التقدم: ' + Math.min(m.prog, def.target) + ' من ' + def.target;
    info.append(name, tag);
    const val = document.createElement('div');
    val.className = 'val';
    val.textContent = '+' + def.reward;
    li.append(info, val);
    list.appendChild(li);
  }
}

function renderAch() {
  const done = ACHS.filter((a) => save.ach[a.id]).length;
  $('achCount').textContent = 'أنجزت ' + done + ' من ' + ACHS.length;
  const list = $('achList');
  list.textContent = '';
  for (const a of ACHS) {
    const got = !!save.ach[a.id];
    const li = document.createElement('li');
    li.className = 'item' + (got ? ' done' : '');
    const info = document.createElement('div');
    info.className = 'info';
    const name = document.createElement('b');
    name.textContent = a.name;
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = a.desc;
    info.append(name, tag);
    const val = document.createElement('div');
    val.className = 'val';
    val.textContent = got ? 'تم' : 'مقفل';
    li.append(info, val);
    list.appendChild(li);
  }
}

function renderRecords() {
  ensureDaily();
  const rows = [
    ['أعلى نتيجة بالمراحل', String(save.best)],
    ['أعلى نتيجة بلا نهاية', String(save.endless.best)],
    ['أعلى نتيجة اليوم بالتحدي', String(save.daily.best)],
    ['أطول سلسلة', String(save.stats.maxCombo)],
    ['المراحل المخلصة', save.stars.filter((x) => x > 0).length + ' من ' + STAGE_COUNT],
    ['الحراس اللي هزمتهم', String(save.stats.bosses)],
    ['عدد الجولات', String(save.stats.runs)],
    ['وقت اللعب', Math.floor(save.stats.secs / 60) + ' دقيقة'],
    ['الذهب اللي جمعته كله', String(save.coinsTotal)],
    ['الجواهر اللي جمعتها كلها', String(save.gemsTotal)],
    ['القوى اللي امسكتها', String(save.stats.powers)]
  ];
  const list = $('recList');
  list.textContent = '';
  for (const [label, value] of rows) {
    const li = document.createElement('li');
    li.className = 'item';
    const info = document.createElement('div');
    info.className = 'info';
    const b = document.createElement('b');
    b.textContent = label;
    info.appendChild(b);
    const val = document.createElement('div');
    val.className = 'val';
    val.textContent = value;
    li.append(info, val);
    list.appendChild(li);
  }
}

function setPressed(id, on, onText, offText) {
  const b = $(id);
  b.textContent = on ? onText : offText;
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
}

function renderSettings() {
  setPressed('setSound', save.sound, 'شغال', 'مطفي');
  setPressed('setMusic', save.music, 'شغالة', 'مطفية');
  setPressed('setVib', save.vib, 'شغال', 'مطفي');
  $('soundBtn').textContent = 'الصوت: ' + (save.sound ? 'شغال' : 'مطفي');
}

let resetArmed = false;
let resetT = 0;

/* ---------- الأحداث ---------- */

function toCanvasX(e) {
  const rect = canvas.getBoundingClientRect();
  return ((e.clientX - rect.left) / rect.width) * W;
}

canvas.addEventListener('pointerdown', (e) => {
  if (state !== 'play' || !R) return;
  R.dragging = true;
  R.tx = toCanvasX(e);
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* بدون تأكيد الإمساك */ }
  e.preventDefault();
});
canvas.addEventListener('pointermove', (e) => {
  if (R && R.dragging) R.tx = toCanvasX(e);
});
const endDrag = () => { if (R) R.dragging = false; };
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

document.addEventListener('pointerdown', () => ensureAudio(), { capture: true, passive: true });
document.addEventListener('click', (e) => {
  if (e.target && e.target.closest && e.target.closest('button')) cue('tap');
});

document.addEventListener('keydown', (e) => {
  ensureAudio();
  const inButton = e.target && e.target.tagName === 'BUTTON';
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    if (R) R.keyDir = e.key === 'ArrowLeft' ? -1 : 1;
    if (state === 'play') e.preventDefault();
    return;
  }
  if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
    if (inButton) return;
    if (state === 'play') { e.preventDefault(); pause(); }
    else if (state === 'paused') { e.preventDefault(); resume(); }
    return;
  }
  if (e.key === 'Enter' && !inButton) {
    if (state === 'menu' && !$('pMenu').hidden) $('startBtn').click();
    else if (state === 'over') $('retryBtn').click();
    else if (state === 'clear') $('nextBtn').click();
    else if (state === 'paused') resume();
  }
});
document.addEventListener('keyup', (e) => {
  if (!R) return;
  if ((e.key === 'ArrowLeft' && R.keyDir < 0) || (e.key === 'ArrowRight' && R.keyDir > 0)) R.keyDir = 0;
});

window.addEventListener('blur', () => { if (state === 'play') pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pause(); });
window.addEventListener('pagehide', () => { if (R && !R.settled) settleRun(); });

document.querySelectorAll('[data-open]').forEach((b) => {
  b.addEventListener('click', () => showPanel(b.dataset.open));
});

$('startBtn').addEventListener('click', () => startRun('stage', save.sel));
$('dailyBtn').addEventListener('click', () => startRun('daily', -1));
$('endlessBtn').addEventListener('click', () => startRun('endless', -1));
$('tutGo').addEventListener('click', () => {
  save.tutDone = true;
  saveData();
  startRun('stage', 0);
});
$('tutBack').addEventListener('click', () => { save.tutDone = true; saveData(); });
$('resumeBtn').addEventListener('click', resume);
$('pauseRestart').addEventListener('click', restartCurrent);
$('pauseMenu').addEventListener('click', toMenu);
$('overMenu').addEventListener('click', toMenu);
$('clearMenu').addEventListener('click', toMenu);
$('allMenu').addEventListener('click', toMenu);
$('menuBtn').addEventListener('click', toMenu);
$('retryBtn').addEventListener('click', () => {
  const mode = R ? R.mode : 'stage';
  startRun(mode, R && R.idx >= 0 ? R.idx : save.sel);
});
$('nextBtn').addEventListener('click', nextStage);
$('allAgain').addEventListener('click', () => startRun('stage', 0));
$('pauseBtn').addEventListener('click', () => {
  if (state === 'play') pause();
  else if (state === 'paused') resume();
});
$('restartBtn').addEventListener('click', restartCurrent);
$('soundBtn').addEventListener('click', () => {
  save.sound = !save.sound;
  if (!save.sound) stopMusic();
  else if (state === 'play') startMusic();
  saveData();
  renderSettings();
  setHud();
});
$('setSound').addEventListener('click', () => $('soundBtn').click());
$('setMusic').addEventListener('click', () => {
  save.music = !save.music;
  if (!save.music) stopMusic();
  else if (state === 'play') startMusic();
  saveData();
  renderSettings();
});
$('setVib').addEventListener('click', () => {
  save.vib = !save.vib;
  saveData();
  renderSettings();
  if (save.vib) vib(15);
});
$('resetBtn').addEventListener('click', () => {
  if (!resetArmed) {
    resetArmed = true;
    $('resetBtn').textContent = 'متأكد؟ اضغط مرة ثانية';
    clearTimeout(resetT);
    resetT = setTimeout(() => {
      resetArmed = false;
      $('resetBtn').textContent = 'امسح كل التقدم';
    }, 4000);
    return;
  }
  resetArmed = false;
  clearTimeout(resetT);
  save = defaults();
  saveData();
  $('resetBtn').textContent = 'امسح كل التقدم';
  renderSettings();
  renderMenu();
  setHud();
  toast('انمسح كل التقدم');
});

/* ---------- البدء ---------- */

buildGrid();
ensureMissions();
saveData();
renderSettings();
showPanel(save.tutDone ? 'pMenu' : 'pTut');
setHud();
initGL();
requestAnimationFrame(frame);

if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => { /* offline support is optional */ });
  });
}

})();
