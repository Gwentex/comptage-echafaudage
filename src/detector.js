// Détecteur par ressemblance (corrélation croisée normalisée), sans dépendance.
// L'utilisateur montre 1 à 3 exemples ; on cherche tout ce qui leur ressemble.
(function (root) {
  'use strict';

  // Redimensionne une image en niveaux de gris (Float32Array) par moyenne de boîte / bilinéaire.
  function resize(src, w, h, nw, nh) {
    const out = new Float32Array(nw * nh);
    const sx = w / nw, sy = h / nh;
    for (let y = 0; y < nh; y++) {
      const y0 = Math.floor(y * sy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy));
      for (let x = 0; x < nw; x++) {
        const x0 = Math.floor(x * sx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx));
        let s = 0, n = 0;
        for (let yy = y0; yy < y1 && yy < h; yy++) for (let xx = x0; xx < x1 && xx < w; xx++) { s += src[yy * w + xx]; n++; }
        out[y * nw + x] = n ? s / n : 0;
      }
    }
    return out;
  }

  function integrals(img, w, h) {
    const W = w + 1;
    const S = new Float64Array(W * (h + 1)), S2 = new Float64Array(W * (h + 1));
    for (let y = 0; y < h; y++) {
      let r = 0, r2 = 0;
      for (let x = 0; x < w; x++) {
        const v = img[y * w + x]; r += v; r2 += v * v;
        S[(y + 1) * W + x + 1] = S[y * W + x + 1] + r;
        S2[(y + 1) * W + x + 1] = S2[y * W + x + 1] + r2;
      }
    }
    return { S, S2, W };
  }

  // Décalages des pixels d'un disque de rayon R (gabarit circulaire).
  function diskOffsets(R, w) {
    const o = [], d = [];
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++)
      if (dx * dx + dy * dy <= R * R + R) { o.push(dy * w + dx); d.push([dx, dy]); }
    return { o: Int32Array.from(o), d };
  }

  // planes: [R,G,B] Float32Array w*h. Gabarit couleur centré, normalisé, sur disque.
  function patch(planes, w, h, cx, cy, R) {
    const { d } = diskOffsets(R, w), n = d.length, t = [];
    let s2 = 0;
    for (const P of planes) {
      const v = new Float32Array(n); let m = 0;
      for (let i = 0; i < n; i++) {
        const x = Math.min(w - 1, Math.max(0, cx + d[i][0])), y = Math.min(h - 1, Math.max(0, cy + d[i][1]));
        v[i] = P[y * w + x]; m += v[i];
      }
      m /= n; for (let i = 0; i < n; i++) { v[i] -= m; s2 += v[i] * v[i]; }
      t.push(v);
    }
    const s = Math.sqrt(s2) || 1; for (const v of t) for (let i = 0; i < n; i++) v[i] /= s;
    return t;
  }

  // Carte de corrélation NCC couleur sur disque, max sur plusieurs gabarits.
  function nccMap(planes, w, h, temps, R, roi) {
    const { o } = diskOffsets(R, w), n = o.length;
    const out = new Float32Array(w * h).fill(-1);
    const x0 = Math.max(R, roi ? Math.floor(roi.x0) : 0), x1 = Math.min(w - R, roi ? Math.ceil(roi.x1) : w);
    const y0 = Math.max(R, roi ? Math.floor(roi.y0) : 0), y1 = Math.min(h - R, roi ? Math.ceil(roi.y1) : h);
    const nt = temps.length, acc = new Float64Array(nt);
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const c = y * w + x;
        let varr = 0; acc.fill(0);
        for (let p = 0; p < planes.length; p++) {
          const P = planes[p];
          let sum = 0, sum2 = 0;
          for (let i = 0; i < n; i++) { const v = P[c + o[i]]; sum += v; sum2 += v * v; }
          varr += sum2 - sum * sum / n;
          for (let k = 0; k < nt; k++) {
            const T = temps[k][p]; let a = 0;
            for (let i = 0; i < n; i++) a += P[c + o[i]] * T[i];
            acc[k] += a; // le gabarit est centré : la moyenne locale s'annule
          }
        }
        if (varr < n * 30) continue; // zone trop uniforme
        const sd = Math.sqrt(varr);
        let best = -1; for (let k = 0; k < nt; k++) if (acc[k] / sd > best) best = acc[k] / sd;
        out[c] = best;
      }
    }
    return out;
  }

  // Prépare la détection : retourne des candidats {x,y,score,r} triés par score,
  // filtrés ensuite instantanément par le curseur de sensibilité.
  // planes: [R,G,B] w*h ; examples: [{x,y}] ; radius: rayon d'une pièce ; roi: zone {x0,y0,x1,y1} ou null.
  function prepare(planes, w, h, examples, radius, opts) {
    opts = opts || {};
    const R = opts.templateRadius || 8;
    const scales = opts.scales || [0.65, 0.8, 1, 1.2];
    const roi = opts.roi || null;
    const base = R / radius;
    const nw0 = Math.round(w * base), nh0 = Math.round(h * base);
    const img0 = planes.map(P => resize(P, w, h, nw0, nh0));
    const temps = examples.map(e => patch(img0, nw0, nh0, Math.round(e.x * base), Math.round(e.y * base), R));
    if (opts.library) for (const t of opts.library) if (t[0].length === temps[0]?.[0]?.length || !temps.length) temps.push(t);
    if (!temps.length) return [];
    const cands = [];
    for (const sc of scales) {
      const f = base * sc, nw = Math.round(w * f), nh = Math.round(h * f);
      if (nw < 2 * R + 3 || nh < 2 * R + 3) continue;
      const img = sc === 1 ? img0 : planes.map(P => resize(P, w, h, nw, nh));
      const sroi = roi && { x0: roi.x0 * f, y0: roi.y0 * f, x1: roi.x1 * f, y1: roi.y1 * f };
      const map = nccMap(img, nw, nh, temps, R, sroi);
      const nr = Math.max(2, Math.round(R * 0.6));
      for (let y = R + nr; y < nh - R - nr; y++) for (let x = R + nr; x < nw - R - nr; x++) {
        const v = map[y * nw + x]; if (v < 0.2) continue;
        let isMax = true;
        for (let dy = -nr; dy <= nr && isMax; dy++) for (let dx = -nr; dx <= nr; dx++)
          if ((dx || dy) && map[(y + dy) * nw + x + dx] > v) { isMax = false; break; }
        if (isMax) cands.push({ x: (x + 0.5) / f, y: (y + 0.5) / f, score: v, r: radius / sc });
      }
    }
    cands.sort((a, b) => b.score - a.score);
    return cands;
  }

  // Filtre par seuil + suppression des doublons trop proches.
  function select(cands, threshold, minDistFactor) {
    const f = minDistFactor || 1.1;
    const kept = [];
    for (const c of cands) {
      if (c.score < threshold) break;
      let ok = true;
      for (const k of kept) {
        const d = Math.min(c.r, k.r) * f;
        if ((c.x - k.x) ** 2 + (c.y - k.y) ** 2 < d * d) { ok = false; break; }
      }
      if (ok) kept.push(c);
    }
    return kept;
  }


  // Extrait les gabarits (format bibliothèque) des exemples donnés.
  function extract(planes, w, h, examples, radius, R) {
    R = R || 8;
    const base = R / radius, nw = Math.round(w * base), nh = Math.round(h * base);
    const img = planes.map(P => resize(P, w, h, nw, nh));
    return examples.map(e => patch(img, nw, nh, Math.round(e.x * base), Math.round(e.y * base), R));
  }

  function dot(a, b) { let s = 0; for (let p = 0; p < a.length; p++) for (let i = 0; i < a[p].length; i++) s += a[p][i] * b[p][i]; return s; }

  // Estime la taille d'une pièce touchée en la comparant aux gabarits de la bibliothèque.
  // Cherche aussi le meilleur centre autour du point touché. Retourne {x,y,r,score}.
  function estimate(planes, w, h, pt, library, R) {
    R = R || 8;
    if (!library || !library.length) return null;
    const M = Math.max(w, h); let best = { score: -2 };
    for (let r = M * 0.008; r <= M * 0.09; r *= 1.08) {
      const base = R / r, nw = Math.round(w * base), nh = Math.round(h * base);
      if (nw < 2 * R + 3 || nh < 2 * R + 3) continue;
      const img = planes.map(P => resize(P, w, h, nw, nh));
      const cx = Math.round(pt.x * base), cy = Math.round(pt.y * base);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const t = patch(img, nw, nh, cx + dx, cy + dy, R);
        for (const L of library) { const v = dot(t, L); if (v > best.score) best = { score: v, r, x: (cx + dx + 0.5) / base, y: (cy + dy + 0.5) / base }; }
      }
    }
    return best;
  }

  // Sérialisation compacte d'un gabarit (entiers -127..127 en base64).
  function pack(t) {
    const n = t[0].length, b = new Int8Array(3 * n);
    let m = 0; for (const v of t) for (const x of v) m = Math.max(m, Math.abs(x));
    t.forEach((v, p) => v.forEach((x, i) => { b[p * n + i] = Math.round(x / m * 127); }));
    let s = ''; for (const x of new Uint8Array(b.buffer)) s += String.fromCharCode(x);
    return (typeof btoa !== 'undefined' ? btoa(s) : Buffer.from(s, 'binary').toString('base64'));
  }
  function unpack(str) {
    const s = typeof atob !== 'undefined' ? atob(str) : Buffer.from(str, 'base64').toString('binary');
    const b = new Int8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = (s.charCodeAt(i) << 24) >> 24;
    const n = b.length / 3, t = [0, 1, 2].map(p => Float32Array.from(b.subarray(p * n, (p + 1) * n)));
    let q = 0; for (const v of t) for (const x of v) q += x * x; q = Math.sqrt(q) || 1;
    for (const v of t) for (let i = 0; i < n; i++) v[i] /= q;
    return t;
  }

  // Garde les k gabarits de la bibliothèque les plus proches de la pièce t (plus rapide, moins de faux repères).
  function nearest(t, library, k) {
    return library.map(L => [dot(t, L), L]).sort((a, b) => b[0] - a[0]).slice(0, k).map(x => x[1]);
  }

  const api = { prepare, select, extract, estimate, nearest, pack, unpack };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Detector = api;
})(typeof self !== 'undefined' ? self : this);
