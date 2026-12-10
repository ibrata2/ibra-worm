// يرسم أيقونة اللعبة (SVG ← PNG 1024) — node tools/make-icon.js
const fs = require('fs'), path = require('path');
const S = 1024, cx = 512, cy = 540;
let segs = '';
// دودة ملتفة (حلزون) من الذيل للراس
const pts = [];
for (let i = 0; i < 46; i++) {
  const t = i / 45, a = -0.6 + t * 4.6 * Math.PI * 0.62, rad = 330 - t * 250;
  pts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad * 0.92, r: 44 + t * 40 });
}
// ترتيب الرسم: الذيل الخارجي أول؟ نخلي الراس بالمركز فوگ
const cols = [['#ffe0a0', '#ffb22e', '#c47b06'], ['#ffd1d1', '#ff4d5e', '#b3192f']];
pts.forEach((p, i) => {
  const k = Math.floor((pts.length - 1 - i) / 3) % 2;
  segs += `<circle cx="${p.x.toFixed(1)}" cy="${(p.y + 14).toFixed(1)}" r="${p.r.toFixed(1)}" fill="rgba(0,0,0,.35)"/>`;
  segs += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r.toFixed(1)}" fill="url(#g${k})" stroke="rgba(0,0,0,.25)" stroke-width="5"/>`;
});
const head = { x: cx + Math.cos(-0.6 + 4.6 * Math.PI * 0.62) * 80, y: cy + Math.sin(-0.6 + 4.6 * Math.PI * 0.62) * 80 * 0.92 };
const hx = head.x, hy = head.y, hr = 96;
const a = Math.atan2(hy - cy, hx - cx) + Math.PI / 2;
let eyes = '';
for (const s of [-1, 1]) {
  const ex = hx + Math.cos(a + s * 0.62) * 48, ey = hy + Math.sin(a + s * 0.62) * 48 - 8;
  eyes += `<circle cx="${ex}" cy="${ey}" r="40" fill="#fff" stroke="#1a1a1a" stroke-width="6"/><circle cx="${ex + 10}" cy="${ey + 6}" r="21" fill="#151515"/><circle cx="${ex + 3}" cy="${ey - 2}" r="7" fill="#fff"/>`;
}
const dots = [[170, 200, '#27d3c3'], [860, 230, '#7ddc3c'], [880, 820, '#2aa4ff'], [150, 850, '#ff6fb0'], [520, 140, '#ffe23a'], [890, 520, '#8a5bff']]
  .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="30" fill="${c}" opacity=".35"/><circle cx="${x}" cy="${y}" r="15" fill="${c}"/>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
<defs>
<radialGradient id="bg" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#2a2416"/><stop offset=".65" stop-color="#110f0b"/><stop offset="1" stop-color="#050404"/></radialGradient>
<linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5d77a"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#7a5a10"/></linearGradient>
<radialGradient id="g0" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${cols[0][0]}"/><stop offset=".6" stop-color="${cols[0][1]}"/><stop offset="1" stop-color="${cols[0][2]}"/></radialGradient>
<radialGradient id="g1" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${cols[1][0]}"/><stop offset=".6" stop-color="${cols[1][1]}"/><stop offset="1" stop-color="${cols[1][2]}"/></radialGradient>
<pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0V64" fill="none" stroke="rgba(212,175,55,.10)" stroke-width="3"/></pattern>
</defs>
<rect x="0" y="0" width="${S}" height="${S}" rx="220" fill="url(#bg)"/>
<rect x="0" y="0" width="${S}" height="${S}" rx="220" fill="url(#grid)"/>
${dots}
${segs}
<circle cx="${hx}" cy="${hy + 14}" r="${hr}" fill="rgba(0,0,0,.35)"/>
<circle cx="${hx}" cy="${hy}" r="${hr}" fill="url(#g1)" stroke="rgba(0,0,0,.25)" stroke-width="6"/>
<ellipse cx="${hx - 30}" cy="${hy - 40}" rx="40" ry="24" fill="#fff" opacity=".35"/>
${eyes}
<rect x="14" y="14" width="${S - 28}" height="${S - 28}" rx="208" fill="none" stroke="url(#rim)" stroke-width="28"/>
</svg>`;
fs.writeFileSync(path.join(__dirname, '..', 'build', 'icon.svg'), svg);
console.log('svg ok', hx.toFixed(0), hy.toFixed(0));
