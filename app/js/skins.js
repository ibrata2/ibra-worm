// IBRA WORM — دودة إبرا | الأشكال (السكنات)
// كل شكل يرسم "قطعة" دائرية من جسم الدودة. القطع تترسم وحدة فوگ الثانية فيطلع جسم متصل.
// لإضافة شكل جديد: انسخ أي واحد وغيّر الرسم والسعر (cost = مجموع النقاط اللازم لفتحه).
'use strict';

const SPR = 128; // حجم صورة القطعة

function mkCanvas(s) { const c = document.createElement('canvas'); c.width = c.height = s; return c; }
function rnd(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function ball(g, s, c1, c2, c3) {
  const r = s / 2;
  const gr = g.createRadialGradient(r * 0.7, r * 0.6, r * 0.1, r, r, r);
  gr.addColorStop(0, c1); gr.addColorStop(0.65, c2); gr.addColorStop(1, c3 || c2);
  g.fillStyle = gr; g.beginPath(); g.arc(r, r, r - 2, 0, Math.PI * 2); g.fill();
}
function rim(g, s, col, w) { const r = s / 2; g.strokeStyle = col; g.lineWidth = w || s * 0.04; g.beginPath(); g.arc(r, r, r - 2 - (w || s * 0.04) / 2, 0, Math.PI * 2); g.stroke(); }
function shine(g, s, a) { const r = s / 2; const gr = g.createRadialGradient(r * 0.65, r * 0.5, 0, r * 0.65, r * 0.5, r * 0.55); gr.addColorStop(0, `rgba(255,255,255,${a || 0.55})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(r, r, r - 2, 0, Math.PI * 2); g.fill(); }
function stripesSkin(cols, every) { return { variants: cols.length * every, draw(g, s, i) { const c = cols[Math.floor(i / every) % cols.length]; ball(g, s, c[0], c[1], c[2]); rim(g, s, 'rgba(0,0,0,.18)'); shine(g, s, 0.35); } }; }

const SKINS = [
  { id: 'classic', name: { ar: 'كلاسيك', en: 'Classic' }, cost: 0, eye: 'normal', food: '#ff5a5a',
    ...stripesSkin([['#ffd1d1', '#ff4d5e', '#c21f35'], ['#fff1c9', '#ffb22e', '#d8820a']], 3) },
  { id: 'ocean', name: { ar: 'البحر', en: 'Ocean' }, cost: 0, eye: 'normal', food: '#3aa8ff',
    ...stripesSkin([['#d4f1ff', '#2aa4ff', '#1561c9'], ['#e6fffb', '#27d3c3', '#0e9387']], 3) },
  { id: 'lime', name: { ar: 'ليمونة', en: 'Lime' }, cost: 0, eye: 'normal', food: '#7ddc3c',
    ...stripesSkin([['#f2ffd6', '#8be03a', '#4c9c12'], ['#ffffe0', '#e8f04a', '#a7ae0e']], 2) },
  { id: 'cucumber', name: { ar: 'خيارة كرتون', en: 'Toon Cucumber' }, cost: 0, eye: 'normal', food: '#3f8f2c',
    variants: 6, draw(g, s, i) {
      ball(g, s, '#7fc15a', '#3e8a2a', '#1f5418'); const R = rnd(i + 3); const r = s / 2;
      for (let k = 0; k < 14; k++) { const a = R() * 6.28, d = R() * r * 0.8; g.fillStyle = R() < 0.5 ? 'rgba(200,240,170,.7)' : 'rgba(20,60,15,.55)'; g.beginPath(); g.arc(r + Math.cos(a) * d, r + Math.sin(a) * d, s * 0.03 + R() * s * 0.025, 0, 6.28); g.fill(); }
      shine(g, s, 0.25);
    } },
  { id: 'candy', name: { ar: 'مصاصة', en: 'Candy Cane' }, cost: 0, eye: 'normal', food: '#ff7bb5',
    ...stripesSkin([['#ffe0ef', '#ff6fb0', '#c7337a'], ['#ffffff', '#f4eef8', '#cdbfd8']], 2) },
  { id: 'watermelon', name: { ar: 'ركية كرتون', en: 'Toon Melon' }, cost: 300, eye: 'normal', food: '#ff4a5c',
    variants: 3, draw(g, s, i) {
      const r = s / 2;
      g.fillStyle = '#1f6b22'; g.beginPath(); g.arc(r, r, r - 2, 0, 6.28); g.fill();
      g.fillStyle = '#c9f29b'; g.beginPath(); g.arc(r, r, r * 0.84, 0, 6.28); g.fill();
      const gr = g.createRadialGradient(r, r, 0, r, r, r * 0.76); gr.addColorStop(0, '#ff6b78'); gr.addColorStop(1, '#e5283e');
      g.fillStyle = gr; g.beginPath(); g.arc(r, r, r * 0.76, 0, 6.28); g.fill();
      g.fillStyle = '#1b1b1b';
      for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + i * 0.4; g.save(); g.translate(r + Math.cos(a) * r * 0.45, r + Math.sin(a) * r * 0.45); g.rotate(a); g.beginPath(); g.ellipse(0, 0, s * 0.05, s * 0.028, 0, 0, 6.28); g.fill(); g.restore(); }
      shine(g, s, 0.3);
    } },
  { id: 'jelly', name: { ar: 'جلي', en: 'Jelly' }, cost: 500, eye: 'big', food: '#a43cff',
    variants: 1, draw(g, s) { ball(g, s, '#e6b8ff', '#9b30f0', '#5b0fa5'); rim(g, s, 'rgba(60,0,110,.35)', s * 0.05); shine(g, s, 0.7); } },
  { id: 'donut', name: { ar: 'دونات كرتون', en: 'Toon Donut' }, cost: 600, eye: 'normal', food: '#ff8fc8',
    variants: 4, draw(g, s, i) {
      const r = s / 2; ball(g, s, '#f3c07a', '#c98a3c', '#8a5418');
      g.fillStyle = '#ff8fc8'; g.beginPath();
      for (let k = 0; k <= 24; k++) { const a = k / 24 * 6.28, w = r * (0.74 + Math.sin(k * 2.3 + i) * 0.06); g.lineTo(r + Math.cos(a) * w, r + Math.sin(a) * w); }
      g.fill();
      const cs = ['#fff', '#3ad0ff', '#ffe23a', '#7cff5a', '#ff4545']; const R = rnd(i + 9);
      for (let k = 0; k < 12; k++) { const a = R() * 6.28, d = r * (0.3 + R() * 0.38); g.save(); g.translate(r + Math.cos(a) * d, r + Math.sin(a) * d); g.rotate(R() * 6.28); g.fillStyle = cs[k % cs.length]; g.fillRect(-s * 0.035, -s * 0.012, s * 0.07, s * 0.024); g.restore(); }
      g.fillStyle = '#b77632'; g.beginPath(); g.arc(r, r, r * 0.2, 0, 6.28); g.fill();
      shine(g, s, 0.3);
    } },
  { id: 'corn', name: { ar: 'عرنوص كرتون', en: 'Toon Corn' }, cost: 700, eye: 'normal', food: '#ffd23a',
    variants: 2, draw(g, s, i) {
      const r = s / 2; ball(g, s, '#fff2a8', '#ffc928', '#cf8f00');
      g.save(); g.beginPath(); g.arc(r, r, r - 3, 0, 6.28); g.clip();
      const k = s / 7;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const cx = x * k + (y % 2 ? k / 2 : 0) + (i ? k / 3 : 0), cy = y * k; const gr = g.createRadialGradient(cx - k * 0.15, cy - k * 0.15, 1, cx, cy, k * 0.5); gr.addColorStop(0, '#fff6c2'); gr.addColorStop(1, '#f0aa00'); g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, k * 0.44, k * 0.4, 0, 0, 6.28); g.fill(); }
      g.restore(); rim(g, s, 'rgba(150,90,0,.35)');
    } },
  { id: 'rainbow', name: { ar: 'قوس قزح', en: 'Rainbow' }, cost: 1500, eye: 'normal', food: '#ff3ad6',
    variants: 18, draw(g, s, i) { const h = i / 18 * 360; ball(g, s, `hsl(${h},100%,85%)`, `hsl(${h},95%,58%)`, `hsl(${h},90%,38%)`); shine(g, s, 0.4); } },
  { id: 'shrimp', name: { ar: 'روبيان', en: 'Shrimp' }, cost: 800, eye: 'normal', food: '#ff9a6b',
    variants: 2, draw(g, s, i) { const r = s / 2; ball(g, s, '#ffd9c2', '#ff9f73', '#e0663a'); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = s * 0.06; g.beginPath(); g.arc(r, r, r * (i ? 0.55 : 0.68), 0, 6.28); g.stroke(); shine(g, s, 0.3); } },
  { id: 'fluffy', name: { ar: 'فروة سوداء', en: 'Black Fluff' }, cost: 1000, eye: 'big', food: '#777777',
    variants: 4, draw(g, s, i) {
      const r = s / 2, R = rnd(i + 21);
      g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(r, r, r * 0.72, 0, 6.28); g.fill();
      g.lineCap = 'round';
      for (let k = 0; k < 90; k++) { const a = R() * 6.28, d0 = r * 0.3 * R(), d1 = r * (0.78 + R() * 0.2); g.strokeStyle = R() < 0.2 ? '#4a4a4a' : '#0c0c0c'; g.lineWidth = s * (0.018 + R() * 0.02); g.beginPath(); g.moveTo(r + Math.cos(a) * d0, r + Math.sin(a) * d0); g.lineTo(r + Math.cos(a + 0.15) * d1, r + Math.sin(a + 0.15) * d1); g.stroke(); }
    } },
  { id: 'lava', name: { ar: 'بركان', en: 'Lava' }, cost: 1800, eye: 'angry', food: '#ff6a00',
    variants: 4, draw(g, s, i) {
      const r = s / 2; ball(g, s, '#5a1a0a', '#2a0b05', '#100302'); const R = rnd(i + 31);
      g.strokeStyle = '#ff7a1a'; g.lineWidth = s * 0.035; g.shadowColor = '#ffb000'; g.shadowBlur = s * 0.08;
      for (let k = 0; k < 4; k++) { let x = r + (R() - 0.5) * r, y = r + (R() - 0.5) * r; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (R() - 0.5) * r * 0.6; y += (R() - 0.5) * r * 0.6; g.lineTo(x, y); } g.stroke(); }
      g.shadowBlur = 0; rim(g, s, 'rgba(255,120,0,.5)');
    } },
  { id: 'galaxy', name: { ar: 'نجوم', en: 'Starry' }, cost: 2000, eye: 'normal', food: '#8a7bff',
    variants: 5, draw(g, s, i) {
      const r = s / 2; const gr = g.createRadialGradient(r * 0.8, r * 0.7, 2, r, r, r); gr.addColorStop(0, '#6a4bff'); gr.addColorStop(0.5, '#2a1470'); gr.addColorStop(1, '#0a0420');
      g.fillStyle = gr; g.beginPath(); g.arc(r, r, r - 2, 0, 6.28); g.fill(); const R = rnd(i + 41);
      for (let k = 0; k < 16; k++) { const a = R() * 6.28, d = R() * r * 0.85; g.fillStyle = `rgba(255,255,255,${0.5 + R() * 0.5})`; g.beginPath(); g.arc(r + Math.cos(a) * d, r + Math.sin(a) * d, s * (0.008 + R() * 0.02), 0, 6.28); g.fill(); }
      rim(g, s, 'rgba(160,140,255,.45)');
    } },
  { id: 'iraq', name: { ar: 'ألوان العراق', en: 'Iraq Colors' }, cost: 1000, eye: 'normal', food: '#d01c2a',
    ...stripesSkin([['#ff8a8a', '#d01c2a', '#8a0c16'], ['#ffffff', '#f3f3f3', '#c9c9c9'], ['#555', '#1a1a1a', '#000']], 3) },
  { id: 'gold', name: { ar: 'ذهبي IBRA', en: 'IBRA Gold' }, cost: 4000, gems: 3, eye: 'normal', food: '#d4af37',
    variants: 3, draw(g, s, i) { ball(g, s, '#fff4c4', i === 1 ? '#c9a84c' : '#d4af37', '#7a5a10'); rim(g, s, '#0b0a09', s * (i === 1 ? 0.1 : 0.05)); shine(g, s, 0.6); } },
];

// ---------- أشكال مرسومة (صور: راس / جسم / ذيل) — ملفات app/skins/<id>/ ----------
// rarity: common عادي · rare نادر · epic ملحمي · legend أسطوري — gems = جواهر إضافية للشراء
const IMG_SKINS = [
  ['melon', 'ركية', 'Watermelon', 'common', 0, 0, '#e5283e'],
  ['cucumber2', 'خيارة', 'Cucumber', 'common', 300, 0, '#3f8f2c'],
  ['donut2', 'دونات', 'Donut', 'common', 400, 0, '#ff8fc8'],
  ['corn2', 'عرنوص', 'Corn', 'common', 400, 0, '#ffd23a'],
  ['strawberry', 'فراولة', 'Strawberry', 'common', 500, 0, '#ff3b3b'],
  ['orange', 'برتقالة', 'Orange', 'common', 500, 0, '#ff9a1a'],
  ['kiwi', 'كيوي', 'Kiwi', 'common', 600, 0, '#7cc243'],
  ['cookie', 'كوكيز', 'Cookie', 'common', 600, 0, '#c98a3c'],
  ['ladybug', 'دعسوقة', 'Ladybug', 'common', 700, 0, '#e5283e'],
  ['sushi', 'سوشي', 'Sushi', 'rare', 900, 0, '#ff8a5c'],
  ['lollipop', 'مصاصة ملوّنة', 'Lollipop', 'rare', 900, 0, '#ff5fd2'],
  ['iraqflag', 'علم العراق', 'Iraq Flag', 'rare', 1000, 0, '#d01c2a'],
  ['bee', 'نحلة', 'Bee', 'rare', 1000, 0, '#ffd000'],
  ['tiger', 'نمر', 'Tiger', 'rare', 1200, 0, '#ff8a00'],
  ['zebra', 'حمار وحشي', 'Zebra', 'rare', 1200, 0, '#dddddd'],
  ['leopard', 'فهد', 'Leopard', 'rare', 1300, 0, '#e0a83a'],
  ['furball', 'فروة', 'Fur Ball', 'rare', 1400, 0, '#555555'],
  ['slime', 'سلايم', 'Slime', 'rare', 1500, 0, '#7dff2a'],
  ['dino', 'ديناصور', 'Dino', 'epic', 2000, 0, '#5bbf2a'],
  ['dates', 'تمر العراق', 'Iraqi Dates', 'epic', 2000, 0, '#9a4a1a'],
  ['shark', 'قرش', 'Shark', 'epic', 2200, 0, '#5a86b8'],
  ['magma', 'صخر بركاني', 'Magma', 'epic', 2200, 0, '#ff6a00'],
  ['ice', 'ثلج', 'Ice', 'epic', 2400, 0, '#7fd4ff'],
  ['cow', 'بقرة', 'Cow', 'epic', 2500, 0, '#eeeeee'],
  ['galaxy2', 'مجرّة', 'Galaxy', 'epic', 2600, 0, '#8a5bff'],
  ['electric', 'كهرباء', 'Electric', 'epic', 2600, 0, '#2ad4ff'],
  ['fire', 'نار', 'Fire', 'epic', 2800, 0, '#ff5a00'],
  ['robot', 'روبوت', 'Robot', 'epic', 3000, 0, '#ff2a2a'],
  ['cobra', 'كوبرا', 'Cobra', 'legend', 4000, 3, '#c9a04a'],
  ['bull', 'ثور', 'Bull', 'legend', 4000, 3, '#8a4a22'],
  ['babylon', 'بوابة بابل', 'Babylon', 'legend', 4500, 4, '#2a4fd0'],
  ['croc', 'تمساح', 'Crocodile', 'legend', 4500, 4, '#6a8a2a'],
  ['whale', 'حوت', 'Whale', 'legend', 4500, 4, '#2a6ac0'],
  ['royal', 'الملك الذهبي', 'Golden King', 'legend', 5000, 5, '#d4af37'],
  ['swan', 'بجعة', 'Swan', 'legend', 5000, 5, '#ffffff'],
  ['lion', 'أسد', 'Lion', 'legend', 6000, 6, '#e0902a'],
  ['diamond', 'ألماس', 'Diamond', 'legend', 6000, 6, '#bfeaff'],
  ['dragon', 'تنين', 'Dragon', 'legend', 7000, 8, '#ff3a1a'],
];
for (const [id, ar, en, rarity, cost, gems, food] of IMG_SKINS) SKINS.push({ id, img: true, name: { ar, en }, rarity, cost, gems, food, eye: null });
for (const s of SKINS) if (!s.rarity) s.rarity = 'pattern';

const TOP_SKINS = [
  ['viper_top', 'أفعى صحراوية', 'Desert Viper', 'snakes', '#bf8852', '#4f3026'],
  ['python_top', 'بايثون الغابة', 'Jungle Python', 'snakes', '#80994c', '#343925'],
  ['cobra_top', 'كوبرا سوداء', 'Black Cobra', 'snakes', '#575663', '#212330'],
  ['eagle_top', 'عقاب', 'Eagle', 'birds', '#a37047', '#503023'],
  ['owl_top', 'بومة', 'Owl', 'birds', '#b69b79', '#6a4b37'],
  ['falcon_top', 'صقر', 'Falcon', 'birds', '#9d826d', '#432c2e'],
  ['parrot_top', 'ببغاء', 'Parrot', 'birds', '#4aca6d', '#2c7cb7'],
  ['tiger_top', 'نمر', 'Tiger', 'wild', '#ee9741', '#292330'],
  ['wolf_top', 'ذئب', 'Wolf', 'wild', '#8795ab', '#47526b'],
  ['fox_top', 'ثعلب', 'Fox', 'wild', '#e57142', '#8a3327'],
  ['panda_top', 'باندا', 'Panda', 'wild', '#dfded8', '#393841'],
  ['cat_top', 'قط', 'Cat', 'pets', '#e8b99a', '#8e625d'],
  ['dog_top', 'كلب', 'Dog', 'pets', '#bb8d63', '#633c2f'],
  ['rabbit_top', 'أرنب', 'Rabbit', 'pets', '#d2c7db', '#97778b'],
  ['moth_top', 'فراشة وردية', 'Pink Moth', 'cute', '#f695cb', '#b24992'],
  ['pearl_top', 'لؤلؤ وردي', 'Pink Pearl', 'cute', '#f5cee3', '#ba719c'],
  ['violet_top', 'بنفسج', 'Violet', 'cute', '#a082f8', '#59389a'],
  ['carbon_top', 'كاربون', 'Carbon', 'street', '#636576', '#27252c'],
  ['neon_top', 'نيون أخضر', 'Green Neon', 'street', '#67de80', '#164f53'],
  ['flame_top', 'لهب أحمر', 'Red Flame', 'street', '#ed4943', '#59272b'],
  ['alien_top', 'مخلوق فضائي', 'Alien', 'space', '#83e98f', '#395d8b']
];
for (const [id, ar, en, category, food, ink] of TOP_SKINS) {
  SKINS.push({
    id, name: {ar, en}, category, food, ink, rarity: category === 'space' ? 'legend' : 'rare', cost: 1100, gems: 0,
    top: true, variants: 4,
    draw(g, s, i) {
      ball(g, s, food, food, ink);
      g.fillStyle = ink;
      for (let k = -1; k <= 1; k++) {
        const x = s * (0.5 + k * 0.19), y = s * (0.5 + (i % 2 ? k : -k) * 0.12);
        g.beginPath(); g.ellipse(x, y, s * 0.11, s * 0.055, i % 2 ? -0.5 : 0.5, 0, Math.PI * 2); g.fill();
      }
    }
  });
}
const SKIN_GROUPS = {
  snakes: ['cobra'], birds: ['swan'], wild: ['lion', 'croc', 'whale', 'dragon'], pets: ['bull'],
  cute: ['candy', 'rainbow', 'jelly', 'donut'], street: ['electric', 'fire', 'robot', 'lava'], space: ['galaxy']
};
for (const [category, ids] of Object.entries(SKIN_GROUPS)) {
  for (const skin of SKINS) if (ids.includes(skin.id)) skin.category = category;
}
function drawTopHead(ctx, sk, r) {
  const tau = Math.PI * 2;
  const shape = (x, y, rx, ry, fill) => {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x * r, y * r, rx * r, ry * r, 0, 0, tau); ctx.fill();
  };
  if (sk.category === 'pets' || sk.category === 'wild') {
    const length = sk.id === 'rabbit_top' ? 0.65 : 0.3;
    for (const side of [-1, 1]) shape(-0.74, side * 0.65, length, 0.26, sk.ink);
  }
  if (sk.category === 'snakes') shape(-0.34, 0, 0.76, sk.id === 'cobra_top' || sk.id === 'cobra' ? 1.07 : 0.77, sk.ink || '#573924');
  shape(0.08, 0, 1.02, 0.72, sk.food);
  if (sk.category === 'birds') {
    ctx.fillStyle = '#eeb543'; ctx.beginPath(); ctx.moveTo(0.64 * r, -0.3 * r); ctx.lineTo(1.38 * r, 0); ctx.lineTo(0.64 * r, 0.3 * r); ctx.fill();
  }
  for (const side of [-1, 1]) {
    shape(0.35, side * 0.46, 0.23, 0.14, '#fff0b4');
    shape(0.42, side * 0.46, sk.category === 'snakes' ? 0.04 : 0.1, 0.12, '#17141f');
    if (sk.category === 'snakes') shape(0.89, side * 0.18, 0.047, 0.05, '#241822');
  }
}

const RARITY = { pattern: { ar: 'نقوش', en: 'Patterns', c: '#9ab0ff' }, common: { ar: 'عادي', en: 'Common', c: '#b9c2cf' }, rare: { ar: 'نادر', en: 'Rare', c: '#3aa8ff' }, epic: { ar: 'ملحمي', en: 'Epic', c: '#b05bff' }, legend: { ar: 'أسطوري', en: 'Legendary', c: '#f5c542' } };

function loadImg(src) { const i = new Image(); i.decoding = 'async'; i.src = src; return i; }
const imgReady = i => i && i.complete && i.naturalWidth > 0;

// يبني صور القطع لكل شكل مرة وحدة
const SKIN_CACHE = {};
function makeGlow(col) {
  const gl = mkCanvas(SPR); const gg = gl.getContext('2d'); const r = SPR / 2;
  const gr = gg.createRadialGradient(r, r, r * 0.3, r, r, r); gr.addColorStop(0, col + 'aa'); gr.addColorStop(1, col + '00');
  gg.fillStyle = gr; gg.fillRect(0, 0, SPR, SPR); return gl;
}
function skinSprites(id) {
  if (SKIN_CACHE[id]) return SKIN_CACHE[id];
  const sk = SKINS.find(k => k.id === id) || SKINS[0];
  if (sk.img) {
    const base = 'skins/' + sk.id + '/';
    const o = { sk, img: true, head: loadImg(base + 'head.webp'), body: loadImg(base + 'body.webp'), tail: loadImg(base + 'tail.webp'), glow: makeGlow(sk.food) };
    // نسب الراس للجسم (تنحسب بعد التحميل)
    o.ready = () => imgReady(o.head) && imgReady(o.body) && imgReady(o.tail);
    return (SKIN_CACHE[id] = o);
  }
  const arr = [];
  for (let i = 0; i < sk.variants; i++) { const c = mkCanvas(SPR); const g = c.getContext('2d'); sk.draw(g, SPR, i); arr.push(c); }
  return (SKIN_CACHE[id] = { sk, arr, glow: makeGlow(sk.food) });
}
function skinById(id) { return SKINS.find(k => k.id === id) || SKINS[0]; }
