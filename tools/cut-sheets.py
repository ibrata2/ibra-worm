"""يقص صور الأشكال (راس | جسم | ذيل بكل سطر) إلى ملفات منفصلة.
الاستخدام: python3 tools/cut-sheets.py sheet.png id1,id2,... [--alpha 150]
كل سطر بالصورة = شكل واحد (أو شكلين إذا السطر بيه 6 قطع). الناتج: app/skins/<id>/{head,body,tail}.png"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
src, ids = sys.argv[1], sys.argv[2].split(',')
thr = int(sys.argv[sys.argv.index('--alpha') + 1]) if '--alpha' in sys.argv else 40
out = os.path.join(os.path.dirname(__file__), '..', 'app', 'skins')
im = Image.open(src).convert('RGBA'); a = np.array(im)
mask = a[:, :, 3] > thr
mask = ndimage.binary_opening(mask, iterations=2)
def runs(prof, minw=25, gap=1):
    out, x = [], 0
    while x < len(prof):
        if prof[x]:
            x0 = x
            while x < len(prof) and prof[x]: x += 1
            if x - x0 > minw: out.append((x0, x))
        x += 1
    return out
def rowsplit(m, nrows):
    rowp = m.sum(1).astype(float); ys = np.where(rowp > 0)[0]; top, bot = ys[0], ys[-1] + 1
    step = (bot - top) / nrows; b = [top]
    for k in range(1, nrows):
        e = int(top + k * step); w = int(step * 0.25); b.append(e - w + int(np.argmin(rowp[e - w:e + w])))
    return b + [bot]
groups = []
blocks = runs(mask.sum(0) > 0)
if len(blocks) % 3 == 0 and len(blocks) >= 3 and '--blocks' not in sys.argv:
    # كل run عمود (راس/جسم/ذيل)
    per = len(blocks) // 3; nrows = len(ids) // per
    for c in range(per):
        cols = blocks[c * 3:c * 3 + 3]
        x0, x1 = cols[0][0], cols[2][1]; b = rowsplit(mask[:, x0:x1], nrows)
        for r in range(nrows): groups.append([(b[r], b[r + 1], cx0, cx1) for cx0, cx1 in cols])
else:
    # كل run مجموعة أعمدة متداخلة: نقسم السطور ثم نلگه الأعمدة بكل سطر
    if '--blocks' in sys.argv: blocks = [tuple(map(int, b.split('-'))) for b in sys.argv[sys.argv.index('--blocks') + 1].split(',')]
    nrows = len(ids) // len(blocks)
    for bx0, bx1 in blocks:
        b = rowsplit(mask[:, bx0:bx1], nrows)
        for r in range(nrows):
            sub = mask[b[r]:b[r + 1], bx0:bx1]
            cs = runs(sub.sum(0) > sub.shape[0] * 0.07, minw=20)
            while len(cs) > 3:  # ندمج أصغر فجوة
                gi = min(range(len(cs) - 1), key=lambda i: cs[i + 1][0] - cs[i][1]); cs[gi:gi + 2] = [(cs[gi][0], cs[gi + 1][1])]
            prof = sub.sum(0)
            while len(cs) < 3:  # قطعتين لازگات: نقسم الأعرض من أضعف نقطة
                best = None
                for wi, (a0, a1) in enumerate(cs):
                    L = a1 - a0; i0, i1 = a0 + int(L * 0.3), a1 - int(L * 0.3)
                    if i1 <= i0: continue
                    c = i0 + int(np.argmin(prof[i0:i1])); score = prof[c] / max(1, prof[a0:a1].max())
                    if best is None or score < best[0]: best = (score, wi, c)
                _, wi, cut = best; a0, a1 = cs[wi]
                cs[wi:wi + 1] = [(a0, cut), (cut, a1)]
            assert len(cs) == 3, (r, cs)
            groups.append([(b[r], b[r + 1], bx0 + c0, bx0 + c1) for c0, c1 in cs])
print(len(groups), 'skins')
for sid, g in zip(ids, groups):
    d = os.path.join(out, sid); os.makedirs(d, exist_ok=True)
    for name, (y0, y1, x0, x1) in zip(['head', 'body', 'tail'], g):
        crop = a[y0:y1, x0:x1].copy()
        m = mask[y0:y1, x0:x1]
        lab, n = ndimage.label(m)
        if n > 1:  # نخلي أكبر قطعة واللي جنبها بس
            sizes = ndimage.sum(m, lab, range(1, n + 1)); big = np.argmax(sizes) + 1
            keep = np.isin(lab, [i + 1 for i, sz in enumerate(sizes) if sz > sizes.max() * 0.04])
            crop[:, :, 3] = np.where(ndimage.binary_dilation(keep, iterations=3), crop[:, :, 3], 0)
        ys, xs = np.where(crop[:, :, 3] > thr)
        crop = crop[max(0, ys.min() - 3):ys.max() + 4, max(0, xs.min() - 3):xs.max() + 4]
        crop[:, :, 3] = np.where(crop[:, :, 3] > thr, crop[:, :, 3], 0)
        img = Image.fromarray(crop)
        if name == 'head': imgs = {}
        imgs[name] = img
    # نفس المقياس للثلاث قطع (الجسم = 256 بكسل) حتى تبقى النسب صحيحة
    k = 256 / max(imgs['body'].size)
    for name, img in imgs.items():
        img = img.resize((max(1, round(img.width * k)), max(1, round(img.height * k))), Image.LANCZOS)
        img.save(os.path.join(d, name + '.webp'), 'WEBP', quality=86, method=6)
    print(sid, end=' ')
print()
