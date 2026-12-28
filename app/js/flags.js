// IBRA SNAKE — الأعلام (مرسومة بالكود، تطلع جنب الاسم وبلوحة الأقوى)
'use strict';

function hStripes(cols) { return (g, w, h) => cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, h * i / cols.length, w, h / cols.length + 1); }); }
function vStripes(cols) { return (g, w, h) => cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(w * i / cols.length, 0, w / cols.length + 1, h); }); }
function star(g, x, y, r, col, pts) {
  pts = pts || 5; g.fillStyle = col; g.beginPath();
  for (let i = 0; i < pts * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / pts, rr = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill();
}
function crescent(g, x, y, r, col, bg, dir) {
  g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
  g.fillStyle = bg; g.beginPath(); g.arc(x + r * 0.32 * (dir || 1), y, r * 0.8, 0, 6.29); g.fill();
}
function hoist(col, frac) { return (g, w, h) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * (frac || 0.4), h / 2); g.lineTo(0, h); g.fill(); }; }
function txt(g, s, x, y, size, col) { g.fillStyle = col; g.font = `900 ${size}px "Cairo", Tahoma, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
const all = (...fns) => (g, w, h) => fns.forEach(f => f(g, w, h));

const FLAGS = [
  ['none', 'بدون', 'None', (g, w, h) => { g.fillStyle = '#2a2620'; g.fillRect(0, 0, w, h); txt(g, '—', w / 2, h / 2, h * 0.6, '#888'); }],
  ['iq', 'العراق', 'Iraq', all(hStripes(['#ce1126', '#ffffff', '#000000']), (g, w, h) => txt(g, 'الله اكبر', w / 2, h / 2, h * 0.26, '#007a3d'))],
  ['sa', 'السعودية', 'Saudi Arabia', (g, w, h) => { g.fillStyle = '#006c35'; g.fillRect(0, 0, w, h); txt(g, 'لا إله إلا الله', w / 2, h * 0.42, h * 0.2, '#fff'); g.fillStyle = '#fff'; g.fillRect(w * 0.25, h * 0.68, w * 0.5, h * 0.05); }],
  ['kw', 'الكويت', 'Kuwait', all(hStripes(['#007a3d', '#ffffff', '#ce1126']), (g, w, h) => { g.fillStyle = '#000'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.25, h / 3); g.lineTo(w * 0.25, h * 2 / 3); g.lineTo(0, h); g.fill(); })],
  ['ae', 'الإمارات', 'UAE', all(hStripes(['#00732f', '#ffffff', '#000000']), (g, w, h) => { g.fillStyle = '#ff0000'; g.fillRect(0, 0, w * 0.26, h); })],
  ['qa', 'قطر', 'Qatar', (g, w, h) => { g.fillStyle = '#8a1538'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.3, 0); for (let i = 0; i < 9; i++) { g.lineTo(w * 0.42, h * (i + 0.5) / 9); g.lineTo(w * 0.3, h * (i + 1) / 9); } g.lineTo(0, h); g.fill(); }],
  ['bh', 'البحرين', 'Bahrain', (g, w, h) => { g.fillStyle = '#ce1126'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.25, 0); for (let i = 0; i < 5; i++) { g.lineTo(w * 0.4, h * (i + 0.5) / 5); g.lineTo(w * 0.25, h * (i + 1) / 5); } g.lineTo(0, h); g.fill(); }],
  ['om', 'عُمان', 'Oman', all(hStripes(['#ffffff', '#db161b', '#008000']), (g, w, h) => { g.fillStyle = '#db161b'; g.fillRect(0, 0, w * 0.28, h); })],
  ['ye', 'اليمن', 'Yemen', hStripes(['#ce1126', '#ffffff', '#000000'])],
  ['jo', 'الأردن', 'Jordan', all(hStripes(['#000000', '#ffffff', '#007a3d']), hoist('#ce1126', 0.45), (g, w, h) => star(g, w * 0.15, h / 2, h * 0.1, '#fff', 7))],
  ['sy', 'سوريا', 'Syria', all(hStripes(['#007a3d', '#ffffff', '#000000']), (g, w, h) => [0.32, 0.5, 0.68].forEach(x => star(g, w * x, h / 2, h * 0.11, '#ce1126')))],
  ['lb', 'لبنان', 'Lebanon', all(hStripes(['#ed1c24', '#ffffff', '#ffffff', '#ed1c24']), (g, w, h) => { g.fillStyle = '#00a651'; g.beginPath(); g.moveTo(w / 2, h * 0.28); g.lineTo(w * 0.62, h * 0.68); g.lineTo(w * 0.38, h * 0.68); g.fill(); })],
  ['ps', 'فلسطين', 'Palestine', all(hStripes(['#000000', '#ffffff', '#007a3d']), hoist('#ce1126', 0.4))],
  ['eg', 'مصر', 'Egypt', all(hStripes(['#ce1126', '#ffffff', '#000000']), (g, w, h) => { g.fillStyle = '#c09300'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.11, 0, 6.29); g.fill(); })],
  ['ly', 'ليبيا', 'Libya', all((g, w, h) => { g.fillStyle = '#e70013'; g.fillRect(0, 0, w, h / 4); g.fillStyle = '#000'; g.fillRect(0, h / 4, w, h / 2); g.fillStyle = '#239e46'; g.fillRect(0, h * 3 / 4, w, h / 4); }, (g, w, h) => { crescent(g, w * 0.48, h / 2, h * 0.15, '#fff', '#000'); star(g, w * 0.56, h / 2, h * 0.07, '#fff'); })],
  ['tn', 'تونس', 'Tunisia', (g, w, h) => { g.fillStyle = '#e70013'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.28, 0, 6.29); g.fill(); crescent(g, w / 2, h / 2, h * 0.2, '#e70013', '#fff'); star(g, w * 0.53, h / 2, h * 0.1, '#e70013'); }],
  ['dz', 'الجزائر', 'Algeria', all(vStripes(['#006233', '#ffffff']), (g, w, h) => { crescent(g, w / 2, h / 2, h * 0.24, '#d21034', '#fff', 1); g.fillStyle = '#006233'; g.fillRect(0, 0, 0, 0); star(g, w * 0.56, h / 2, h * 0.11, '#d21034'); })],
  ['ma', 'المغرب', 'Morocco', (g, w, h) => { g.fillStyle = '#c1272d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#006233'; g.lineWidth = h * 0.05; g.beginPath(); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; g.lineTo(w / 2 + Math.cos(a) * h * 0.24, h / 2 + Math.sin(a) * h * 0.24); } g.stroke(); }],
  ['sd', 'السودان', 'Sudan', all(hStripes(['#d21034', '#ffffff', '#000000']), hoist('#007229', 0.38))],
  ['tr', 'تركيا', 'Turkey', (g, w, h) => { g.fillStyle = '#e30a17'; g.fillRect(0, 0, w, h); crescent(g, w * 0.38, h / 2, h * 0.25, '#fff', '#e30a17'); star(g, w * 0.55, h / 2, h * 0.11, '#fff'); }],
  ['ir', 'إيران', 'Iran', hStripes(['#239f40', '#ffffff', '#da0000'])],
  ['pk', 'باكستان', 'Pakistan', (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#01411c'; g.fillRect(w * 0.25, 0, w * 0.75, h); crescent(g, w * 0.62, h / 2, h * 0.26, '#fff', '#01411c', 1); star(g, w * 0.7, h * 0.42, h * 0.08, '#fff'); }],
  ['us', 'أمريكا', 'USA', (g, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#fff' : '#b22234'; g.fillRect(0, h * i / 13, w, h / 13 + 1); } g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, w * 0.42, h * 7 / 13); }],
  ['gb', 'بريطانيا', 'UK', (g, w, h) => { g.fillStyle = '#012169'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = h * 0.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke(); g.strokeStyle = '#c8102e'; g.lineWidth = h * 0.07; g.stroke(); g.fillStyle = '#fff'; g.fillRect(w * 0.4, 0, w * 0.2, h); g.fillRect(0, h * 0.35, w, h * 0.3); g.fillStyle = '#c8102e'; g.fillRect(w * 0.44, 0, w * 0.12, h); g.fillRect(0, h * 0.41, w, h * 0.18); }],
  ['de', 'ألمانيا', 'Germany', hStripes(['#000000', '#dd0000', '#ffce00'])],
  ['fr', 'فرنسا', 'France', vStripes(['#0055a4', '#ffffff', '#ef4135'])],
  ['it', 'إيطاليا', 'Italy', vStripes(['#009246', '#ffffff', '#ce2b37'])],
  ['es', 'إسبانيا', 'Spain', (g, w, h) => { g.fillStyle = '#aa151b'; g.fillRect(0, 0, w, h); g.fillStyle = '#f1bf00'; g.fillRect(0, h / 4, w, h / 2); }],
  ['br', 'البرازيل', 'Brazil', (g, w, h) => { g.fillStyle = '#009c3b'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffdf00'; g.beginPath(); g.moveTo(w / 2, h * 0.1); g.lineTo(w * 0.92, h / 2); g.lineTo(w / 2, h * 0.9); g.lineTo(w * 0.08, h / 2); g.fill(); g.fillStyle = '#002776'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.22, 0, 6.29); g.fill(); }],
  ['ar', 'الأرجنتين', 'Argentina', all(hStripes(['#74acdf', '#ffffff', '#74acdf']), (g, w, h) => { g.fillStyle = '#f6b40e'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.1, 0, 6.29); g.fill(); })],
  ['ibra', 'IBRA', 'IBRA', (g, w, h) => { g.fillStyle = '#0b0a09'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d4af37'; g.lineWidth = h * 0.08; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); txt(g, 'IBRA', w / 2, h / 2 + 1, h * 0.42, '#f5d77a'); }],
];

const FLAG_CACHE = {};
function flagCanvas(id) {
  if (!id || id === 'none') return null;
  if (FLAG_CACHE[id]) return FLAG_CACHE[id];
  const f = FLAGS.find(x => x[0] === id); if (!f) return null;
  const c = document.createElement('canvas'); c.width = 96; c.height = 64; const g = c.getContext('2d');
  f[3](g, 96, 64);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(0, 0, 96, 64);
  return (FLAG_CACHE[id] = c);
}
function flagUrl(id) { const c = flagCanvas(id); if (!c) return ''; if (!c._url) c._url = c.toDataURL(); return c._url; }
