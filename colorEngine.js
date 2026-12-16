/**
 * colorEngine.js
 * Perceptual Color Science, CIELAB/OKLCH, CIEDE2000, K-Means++ Clustering,
 * Undertone Math, Color-Blindness Simulation & WCAG 2.1 Engine
 */

export const NAMED_COLORS = {
  // Custom editorial & fashion colors
  obsidian: '#0B0B0D',
  charcoal: '#1E1E24',
  graphite: '#27272A',
  cobalt: '#1D4ED8',
  emerald: '#10B981',
  sage: '#6B8E78',
  forest: '#1B4332',
  ochre: '#CC7722',
  amber: '#F59E0B',
  terracotta: '#C85A32',
  burgundy: '#6D1A36',
  rose: '#E11D48',
  blush: '#E8B4B8',
  cream: '#EDE6D6',
  sand: '#C2B280',
  espresso: '#3B2314',
  taupe: '#8B7D7B',
  mint: '#3EB489',
  // Standard CSS named colors
  aliceblue: '#F0F8FF', antiquewhite: '#FAEBD7', aqua: '#00FFFF', aquamarine: '#7FFFD4',
  azure: '#F0FFFF', beige: '#F5F5DC', bisque: '#FFE4C4', black: '#000000',
  blanchedalmond: '#FFEBCD', blue: '#0000FF', blueviolet: '#8A2BE2', brown: '#A52A2A',
  burlywood: '#DEB887', cadetblue: '#5F9EA0', chartreuse: '#7FFF00', chocolate: '#D2691E',
  coral: '#FF7F50', cornflowerblue: '#6495ED', cornsilk: '#FFF8DC', crimson: '#DC143C',
  cyan: '#00FFFF', darkblue: '#00008B', darkcyan: '#008B8B', darkgoldenrod: '#B8860B',
  darkgray: '#A9A9A9', darkgreen: '#006400', darkkhaki: '#BDB76B', darkmagenta: '#8B008B',
  darkolivegreen: '#556B2F', darkorange: '#FF8C00', darkorchid: '#9932CC', darkred: '#8B0000',
  darksalmon: '#E9967A', darkseagreen: '#8FBC8F', darkslateblue: '#483D8B', darkslategray: '#2F4F4F',
  darkturquoise: '#00CED1', darkviolet: '#9400D3', deeppink: '#FF1493', deepskyblue: '#00BFFF',
  dimgray: '#696969', dodgerblue: '#1E90FF', firebrick: '#B22222', floralwhite: '#FFFAF0',
  forestgreen: '#228B22', fuchsia: '#FF00FF', gainsboro: '#DCDCDC', ghostwhite: '#F8F8FF',
  gold: '#FFD700', goldenrod: '#DAA520', gray: '#808080', grey: '#808080', green: '#008000',
  greenyellow: '#ADFF2F', honeydew: '#F0FFF0', hotpink: '#FF69B4', indianred: '#CD5C5C',
  indigo: '#4B0082', ivory: '#FFFFF0', khaki: '#F0E68C', lavender: '#E6E6FA',
  lavenderblush: '#FFF0F5', lawngreen: '#7CFC00', lemonchiffon: '#FFFACD', lightblue: '#ADD8E6',
  lightcoral: '#F08080', lightcyan: '#E0FFFF', lightgoldenrodyellow: '#FAFAD2', lightgray: '#D3D3D3',
  lightgreen: '#90EE90', lightpink: '#FFB6C1', lightsalmon: '#FFA07A', lightseagreen: '#20B2AA',
  lightskyblue: '#87CEFA', lightslategray: '#778899', lightsteelblue: '#B0C4DE', lightyellow: '#FFFFE0',
  lime: '#00FF00', limegreen: '#32CD32', linen: '#FAF0E6', magenta: '#FF00FF',
  maroon: '#800000', mediumaquamarine: '#66CDAA', mediumblue: '#0000CD', mediumorchid: '#BA55D3',
  mediumpurple: '#9370DB', mediumseagreen: '#3CB371', mediumslateblue: '#7B68EE', mediumspringgreen: '#00FA9A',
  mediumturquoise: '#48D1CC', mediumvioletred: '#C71585', midnightblue: '#191970', mintcream: '#F5FFFA',
  mistyrose: '#FFE4E1', moccasin: '#FFE4B5', navajowhite: '#FFDEAD', navy: '#000080',
  oldlace: '#FDF5E6', olive: '#808000', olivedrab: '#6B8E23', orange: '#FFA500',
  orangered: '#FF4500', orchid: '#DA70D6', palegoldenrod: '#EEE8AA', palegreen: '#98FB98',
  paleturquoise: '#AFEEEE', palevioletred: '#DB7093', papayawhip: '#FFEFD5', peachpuff: '#FFDAB9',
  peru: '#CD853F', pink: '#FFC0CB', plum: '#DDA0DD', powderblue: '#B0E0E6',
  purple: '#800080', rebeccapurple: '#663399', red: '#FF0000', rosybrown: '#BC8F8F',
  royalblue: '#4169E1', saddlebrown: '#8B4513', salmon: '#FA8072', sandybrown: '#F4A460',
  seagreen: '#2E8B57', seashell: '#FFF5EE', sienna: '#A0522D', silver: '#C0C0C0',
  skyblue: '#87CEEB', slateblue: '#6A5ACD', slategray: '#708090', snow: '#FFFAFA',
  springgreen: '#00FF7F', steelblue: '#4682B4', tan: '#D2B48C', teal: '#008080',
  thistle: '#D8BFD8', tomato: '#FF6347', turquoise: '#40E0D0', violet: '#EE82EE',
  wheat: '#F5DEB3', white: '#FFFFFF', whitesmoke: '#F5F5F5', yellow: '#FFFF00',
  yellowgreen: '#9ACD32'
};

export function normalizeHex(input) {
  if (typeof input !== 'string') return null;
  let hex = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    hex = hex.split('').map((c) => c + c).join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
  return `#${hex.toUpperCase()}`;
}

export function resolveColorToken(token) {
  if (!token || typeof token !== 'string') return null;
  const trimmed = token.trim().toLowerCase();
  if (NAMED_COLORS[trimmed]) return NAMED_COLORS[trimmed];
  return normalizeHex(token);
}

export function hexToRgb(hex) {
  const clean = normalizeHex(hex);
  if (!clean) return null;
  const num = parseInt(clean.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

export function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const toHex = (v) => clamp(v).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (d !== 0) {
    if (max === rn) {
      h = ((gn - bn) / d) % 6;
    } else if (max === gn) {
      h = (bn - rn) / d + 2;
    } else {
      h = (rn - gn) / d + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

export function hslToRgb(h, s, l) {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;

  let rp = 0;
  let gp = 0;
  let bp = 0;

  if (hn < 60) {
    rp = c; gp = x; bp = 0;
  } else if (hn < 120) {
    rp = x; gp = c; bp = 0;
  } else if (hn < 180) {
    rp = 0; gp = c; bp = x;
  } else if (hn < 240) {
    rp = 0; gp = x; bp = c;
  } else if (hn < 300) {
    rp = x; gp = 0; bp = c;
  } else {
    rp = c; gp = 0; bp = x;
  }

  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255)
  };
}

function srgbChannelToLinear(c255) {
  const c = c255 / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgbChannel(lin) {
  const clamped = Math.max(0, Math.min(1, lin));
  const srgb = clamped <= 0.0031308
    ? 12.92 * clamped
    : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(srgb * 255);
}

/**
 * Convert sRGB (0-255) to CIELAB using D65 illuminant (2-degree standard observer)
 */
export function rgbToLab(r, g, b) {
  const rl = srgbChannelToLinear(r);
  const gl = srgbChannelToLinear(g);
  const bl = srgbChannelToLinear(b);

  const x = rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375;
  const y = rl * 0.2126729 + gl * 0.7151522 + bl * 0.0721750;
  const z = rl * 0.0193339 + gl * 0.1191920 + bl * 0.9503041;

  const Xn = 0.95047;
  const Yn = 1.00000;
  const Zn = 1.08883;

  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);

  const fx = f(x / Xn);
  const fy = f(y / Yn);
  const fz = f(z / Zn);

  const L = 116 * fy - 16;
  const a = 500 * (fx - fy);
  const bLab = 200 * (fy - fz);

  return {
    L: Number(L.toFixed(2)),
    a: Number(a.toFixed(2)),
    b: Number(bLab.toFixed(2))
  };
}

/**
 * OKLCH Perceptual Color Space (Björn Ottosson)
 */
export function rgbToOklch(r, g, b) {
  const rl = srgbChannelToLinear(r);
  const gl = srgbChannelToLinear(g);
  const bl = srgbChannelToLinear(b);

  const l = Math.cbrt(0.4122214708 * rl + 0.5363325363 * gl + 0.0514459929 * bl);
  const m = Math.cbrt(0.2119034982 * rl + 0.6806995451 * gl + 0.1073969566 * bl);
  const s = Math.cbrt(0.0883024619 * rl + 0.2817188376 * gl + 0.6299787005 * bl);

  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const bOk = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;

  const C = Math.sqrt(a * a + bOk * bOk);
  let h = (Math.atan2(bOk, a) * 180) / Math.PI;
  if (h < 0) h += 360;

  return {
    L: Number(L.toFixed(3)),
    C: Number(C.toFixed(3)),
    h: Number(h.toFixed(1))
  };
}

export function oklchToRgb(L, C, h) {
  const hRad = (h * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const bOk = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * bOk;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * bOk;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * bOk;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const rl = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gl = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  return {
    r: linearToSrgbChannel(rl),
    g: linearToSrgbChannel(gl),
    b: linearToSrgbChannel(bl)
  };
}

export function hexToOklch(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  return rgbToOklch(rgb.r, rgb.g, rgb.b);
}

export function oklchToHex(L, C, h) {
  const rgb = oklchToRgb(L, C, h);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

export function deltaE76(lab1, lab2) {
  const dL = lab1.L - lab2.L;
  const da = lab1.a - lab2.a;
  const db = lab1.b - lab2.b;
  return Math.sqrt(dL * dL + da * da + db * db);
}

/**
 * CIEDE2000 Perceptual Color Difference (Sharma et al. 2005)
 */
export function deltaE2000(lab1, lab2) {
  const rad = (deg) => (deg * Math.PI) / 180;
  const deg = (r) => (r * 180) / Math.PI;

  const C1 = Math.sqrt(lab1.a * lab1.a + lab1.b * lab1.b);
  const C2 = Math.sqrt(lab2.a * lab2.a + lab2.b * lab2.b);
  const Cbar = (C1 + C2) / 2;

  const Cbar7 = Math.pow(Cbar, 7);
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + Math.pow(25, 7))));

  const a1p = (1 + G) * lab1.a;
  const a2p = (1 + G) * lab2.a;
  const C1p = Math.sqrt(a1p * a1p + lab1.b * lab1.b);
  const C2p = Math.sqrt(a2p * a2p + lab2.b * lab2.b);

  const hp = (b, ap) => {
    if (b === 0 && ap === 0) return 0;
    const angle = deg(Math.atan2(b, ap));
    return angle >= 0 ? angle : angle + 360;
  };

  const h1p = hp(lab1.b, a1p);
  const h2p = hp(lab2.b, a2p);

  const dLp = lab2.L - lab1.L;
  const dCp = C2p - C1p;

  let dhp = 0;
  if (C1p * C2p !== 0) {
    const diff = h2p - h1p;
    if (Math.abs(diff) <= 180) dhp = diff;
    else if (diff > 180) dhp = diff - 360;
    else dhp = diff + 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(rad(dhp / 2));

  const Lbarp = (lab1.L + lab2.L) / 2;
  const Cbarp = (C1p + C2p) / 2;

  let hbarp = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) <= 180) hbarp = (h1p + h2p) / 2;
    else if (h1p + h2p < 360) hbarp = (h1p + h2p + 360) / 2;
    else hbarp = (h1p + h2p - 360) / 2;
  }

  const T =
    1 -
    0.17 * Math.cos(rad(hbarp - 30)) +
    0.24 * Math.cos(rad(2 * hbarp)) +
    0.32 * Math.cos(rad(3 * hbarp + 6)) -
    0.20 * Math.cos(rad(4 * hbarp - 63));

  const dTheta = 30 * Math.exp(-Math.pow((hbarp - 275) / 25, 2));
  const Cbarp7 = Math.pow(Cbarp, 7);
  const RC = 2 * Math.sqrt(Cbarp7 / (Cbarp7 + Math.pow(25, 7)));

  const Lbarp50Sq = Math.pow(Lbarp - 50, 2);
  const SL = 1 + (0.015 * Lbarp50Sq) / Math.sqrt(20 + Lbarp50Sq);
  const SC = 1 + 0.045 * Cbarp;
  const SH = 1 + 0.015 * Cbarp * T;
  const RT = -Math.sin(rad(2 * dTheta)) * RC;

  const termL = dLp / SL;
  const termC = dCp / SC;
  const termH = dHp / SH;

  return Number(
    Math.sqrt(termL * termL + termC * termC + termH * termH + RT * termC * termH).toFixed(2)
  );
}

/**
 * Color-Vision Deficiency (CVD) Simulation (Protanopia, Deuteranopia, Tritanopia)
 */
export function simulateColorBlindness(hex, type = 'deuteranopia') {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;

  const rl = srgbChannelToLinear(rgb.r);
  const gl = srgbChannelToLinear(rgb.g);
  const bl = srgbChannelToLinear(rgb.b);

  const matrices = {
    protanopia: [
      0.56667, 0.43333, 0.00000,
      0.55833, 0.44167, 0.00000,
      0.00000, 0.24167, 0.75833
    ],
    deuteranopia: [
      0.62500, 0.37500, 0.00000,
      0.70000, 0.30000, 0.00000,
      0.00000, 0.30000, 0.70000
    ],
    tritanopia: [
      0.95000, 0.05000, 0.00000,
      0.00000, 0.43333, 0.56667,
      0.00000, 0.47500, 0.52500
    ]
  };

  const m = matrices[type.toLowerCase()];
  if (!m) return { hex: normalizeHex(hex), type: 'normal', label: 'Normal' };

  const sr = linearToSrgbChannel(m[0] * rl + m[1] * gl + m[2] * bl);
  const sg = linearToSrgbChannel(m[3] * rl + m[4] * gl + m[5] * bl);
  const sb = linearToSrgbChannel(m[6] * rl + m[7] * gl + m[8] * bl);

  return {
    hex: rgbToHex(sr, sg, sb),
    type: type.toLowerCase(),
    label: type.charAt(0).toUpperCase() + type.slice(1)
  };
}

/**
 * Browser-Based K-Means++ Image Palette Extractor in CIELAB space
 * Downsamples to max 150x150px, runs 15 clustering iterations,
 * merges near-duplicate clusters (deltaE2000 < 8), and optionally down-weights extreme studio neutrals.
 */
export function extractDominantColors(imageElement, k = 5, options = {}) {
  const { ignoreExtremeNeutrals = true, mergeThreshold = 8 } = options;
  const maxDim = 150;
  const srcW = imageElement.naturalWidth || imageElement.width || maxDim;
  const srcH = imageElement.naturalHeight || imageElement.height || maxDim;
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(imageElement, 0, 0, width, height);

  const { data } = ctx.getImageData(0, 0, width, height);
  const allPixels = [];
  const filteredPixels = [];

  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha < 128) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lab = rgbToLab(r, g, b);
    const chroma = Math.sqrt(lab.a * lab.a + lab.b * lab.b);
    const px = { r, g, b, L: lab.L, a: lab.a, bLab: lab.b };
    allPixels.push(px);

    const isExtremeNeutral = chroma < 5 && (lab.L > 95 || lab.L < 6);
    if (!ignoreExtremeNeutrals || !isExtremeNeutral) {
      filteredPixels.push(px);
    }
  }

  const pixels = filteredPixels.length >= 25 ? filteredPixels : allPixels;
  if (pixels.length === 0) return [];

  const clusterCount = Math.min(k + 2, pixels.length);
  const centroids = [];

  // K-Means++ initialization
  const firstIdx = Math.floor(Math.random() * pixels.length);
  centroids.push({ ...pixels[firstIdx] });

  const minDistances = new Float64Array(pixels.length).fill(Infinity);

  for (let c = 1; c < clusterCount; c++) {
    let distSum = 0;
    const lastCentroid = centroids[c - 1];
    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      const dL = p.L - lastCentroid.L;
      const da = p.a - lastCentroid.a;
      const db = p.bLab - lastCentroid.bLab;
      const d2 = dL * dL + da * da + db * db;
      if (d2 < minDistances[i]) {
        minDistances[i] = d2;
      }
      distSum += minDistances[i];
    }

    if (distSum === 0) {
      centroids.push({ ...pixels[Math.floor(Math.random() * pixels.length)] });
      continue;
    }

    let target = Math.random() * distSum;
    let chosenIdx = pixels.length - 1;
    for (let i = 0; i < pixels.length; i++) {
      target -= minDistances[i];
      if (target <= 0) {
        chosenIdx = i;
        break;
      }
    }
    centroids.push({ ...pixels[chosenIdx] });
  }

  // 15 K-Means clustering iterations
  const assignments = new Int32Array(pixels.length);
  const iterations = 15;

  for (let iter = 0; iter < iterations; iter++) {
    const sums = Array.from({ length: clusterCount }, () => ({
      r: 0, g: 0, b: 0, L: 0, a: 0, bLab: 0, count: 0
    }));

    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      let bestCluster = 0;
      let bestDist = Infinity;

      for (let c = 0; c < clusterCount; c++) {
        const ctr = centroids[c];
        const dL = p.L - ctr.L;
        const da = p.a - ctr.a;
        const db = p.bLab - ctr.bLab;
        const d2 = dL * dL + da * da + db * db;
        if (d2 < bestDist) {
          bestDist = d2;
          bestCluster = c;
        }
      }

      assignments[i] = bestCluster;
      const bucket = sums[bestCluster];
      bucket.r += p.r;
      bucket.g += p.g;
      bucket.b += p.b;
      bucket.L += p.L;
      bucket.a += p.a;
      bucket.bLab += p.bLab;
      bucket.count += 1;
    }

    for (let c = 0; c < clusterCount; c++) {
      const bucket = sums[c];
      if (bucket.count > 0) {
        centroids[c] = {
          r: bucket.r / bucket.count,
          g: bucket.g / bucket.count,
          b: bucket.b / bucket.count,
          L: bucket.L / bucket.count,
          a: bucket.a / bucket.count,
          bLab: bucket.bLab / bucket.count
        };
      } else {
        const fallback = pixels[Math.floor(Math.random() * pixels.length)];
        centroids[c] = { ...fallback };
      }
    }
  }

  const counts = new Array(clusterCount).fill(0);
  for (let i = 0; i < assignments.length; i++) {
    counts[assignments[i]] += 1;
  }

  const totalPixels = pixels.length;
  let clusters = centroids
    .map((ctr, idx) => {
      const count = counts[idx];
      if (count === 0) return null;
      const r = Math.round(ctr.r);
      const g = Math.round(ctr.g);
      const b = Math.round(ctr.b);
      return {
        r,
        g,
        b,
        count,
        lab: rgbToLab(r, g, b)
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.count - a.count);

  // Merge near-duplicate clusters where deltaE2000 < mergeThreshold
  const merged = [];
  for (const cl of clusters) {
    const existing = merged.find((m) => deltaE2000(m.lab, cl.lab) < mergeThreshold);
    if (existing) {
      const combinedCount = existing.count + cl.count;
      existing.r = Math.round((existing.r * existing.count + cl.r * cl.count) / combinedCount);
      existing.g = Math.round((existing.g * existing.count + cl.g * cl.count) / combinedCount);
      existing.b = Math.round((existing.b * existing.count + cl.b * cl.count) / combinedCount);
      existing.count = combinedCount;
      existing.lab = rgbToLab(existing.r, existing.g, existing.b);
    } else {
      merged.push({ ...cl });
    }
  }

  return merged
    .sort((a, b) => b.count - a.count)
    .slice(0, k)
    .map((c) => {
      const hex = rgbToHex(c.r, c.g, c.b);
      return {
        hex,
        rgb: { r: c.r, g: c.g, b: c.b },
        hsl: rgbToHsl(c.r, c.g, c.b),
        lab: c.lab,
        oklch: rgbToOklch(c.r, c.g, c.b),
        percentage: Number(((c.count / totalPixels) * 100).toFixed(1))
      };
    });
}

/**
 * Undertone Analysis using Individual Typology Angle (ITA) and CIELAB a* / b* ratios
 */
export function analyzeUndertone(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const lab = rgbToLab(rgb.r, rgb.g, rgb.b);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const oklch = rgbToOklch(rgb.r, rgb.g, rgb.b);

  const safeB = Math.abs(lab.b) < 0.001 ? (lab.b >= 0 ? 0.001 : -0.001) : lab.b;
  const ita = Number(((Math.atan((lab.L - 50) / safeB) * 180) / Math.PI).toFixed(1));
  const chroma = Number(Math.sqrt(lab.a * lab.a + lab.b * lab.b).toFixed(1));
  const abRatio = Number((lab.b / (Math.abs(lab.a) + 1)).toFixed(2));

  let undertone = 'Neutral';
  let reason = 'Balanced a* (red-green) and b* (yellow-blue) axes with low chromatic bias.';

  if (chroma < 7) {
    undertone = 'Neutral';
    reason = `Low chroma (${chroma}) places this shade in the achromatic/neutral zone.`;
  } else if (lab.b < -2 || (lab.a > 12 && lab.b < 8) || (lab.a < -8 && lab.b < 8)) {
    undertone = 'Cool';
    reason = `Blue/rose axis dominance (a*: ${lab.a}, b*: ${lab.b}, ITA: ${ita}°) creates a cool temperature.`;
  } else if (lab.b > 8 && (lab.b - lab.a > 4 || (lab.a > 8 && lab.b > 12))) {
    undertone = 'Warm';
    reason = `Golden/yellow-red axis dominance (b*: ${lab.b}, a*: ${lab.a}, ITA: ${ita}°) creates a warm temperature.`;
  }

  return {
    hex: normalizeHex(hex),
    undertone,
    ita,
    chroma,
    abRatio,
    lab,
    oklch,
    hsl,
    rgb,
    reason
  };
}

/**
 * Seasonal Color Palette Mapping
 */
export function getSeasonalPalette(undertone, contrastLevel = 'Medium') {
  const normUndertone = (undertone || 'Neutral').toLowerCase();
  const normContrast = (contrastLevel || 'Medium').toLowerCase();
  const isHighContrast = normContrast.includes('high') || normContrast.includes('bright');

  let season = 'Soft Autumn';
  if (normUndertone === 'cool') {
    season = isHighContrast ? 'Deep Winter' : 'True Summer';
  } else if (normUndertone === 'warm') {
    season = isHighContrast ? 'Bright Spring' : 'Soft Autumn';
  } else {
    season = isHighContrast ? 'Deep Winter' : 'Soft Autumn';
  }

  const catalogs = {
    'Deep Winter': {
      season: 'Deep Winter',
      undertone: 'Cool',
      contrastLevel: 'High',
      summary: 'Crisp, high-contrast cool tones anchored by obsidian blacks, icy whites, and saturated jewel pigments.',
      metals: 'Platinum, White Gold, Brushed Silver',
      avoid: 'Muted mustard, dusty peach, warm camel',
      colorTypeAdvice: 'Best color types: Crisp, high-contrast cool tones and deep jewel shades — skip dusty pastels or muted mustard.',
      everydayColors: [
        { name: 'Black', hex: '#0D0E12' },
        { name: 'Pure White', hex: '#FFFFFF' },
        { name: 'Navy Blue', hex: '#1E3A8A' },
        { name: 'Wine Red', hex: '#6D1A36' },
        { name: 'Dark Green', hex: '#065F46' },
        { name: 'Dark Purple', hex: '#581C87' }
      ],
      swatches: [
        { name: 'Obsidian Ink', hex: '#0D0E12', role: 'Core Anchor' },
        { name: 'Glacier White', hex: '#F4F7FA', role: 'Light Neutral' },
        { name: 'Royal Cobalt', hex: '#1E3A8A', role: 'Statement' },
        { name: 'Bordeaux', hex: '#6D1A36', role: 'Deep Accent' },
        { name: 'Pine Emerald', hex: '#065F46', role: 'Jewel Tone' },
        { name: 'Electric Plum', hex: '#581C87', role: 'Highlight' }
      ]
    },
    'True Summer': {
      season: 'True Summer',
      undertone: 'Cool',
      contrastLevel: 'Low–Medium',
      summary: 'Soft, misty, cool-toned hues with gentle contrast—slate blues, dusty rose, and cool pewter.',
      metals: 'Sterling Silver, Pewter, Rose-tinted White Gold',
      avoid: 'Harsh jet black, neon orange, golden yellow',
      colorTypeAdvice: 'Best color types: Soft, dusty cool tones and muted pastels — skip harsh jet black or neon orange.',
      everydayColors: [
        { name: 'Slate Gray', hex: '#475569' },
        { name: 'Soft White', hex: '#F1F5F9' },
        { name: 'Dusty Pink', hex: '#C08497' },
        { name: 'Light Blue', hex: '#7DD3FC' },
        { name: 'Lavender', hex: '#A78BFA' },
        { name: 'Sage Green', hex: '#5E8B7E' }
      ],
      swatches: [
        { name: 'Cool Slate', hex: '#334155', role: 'Core Anchor' },
        { name: 'Mist Gray', hex: '#CBD5E1', role: 'Light Neutral' },
        { name: 'Dusty Rose', hex: '#C08497', role: 'Accent' },
        { name: 'Periwinkle', hex: '#64748B', role: 'Midtone' },
        { name: 'Seafoam Sage', hex: '#5E8B7E', role: 'Soft Cool' },
        { name: 'Plum Berry', hex: '#7C3F58', role: 'Depth' }
      ]
    },
    'Soft Autumn': {
      season: 'Soft Autumn',
      undertone: 'Warm',
      contrastLevel: 'Low–Medium',
      summary: 'Earthy, muted warmth with gentle tonal transitions—olive, terracotta, warm taupe, and espresso.',
      metals: 'Brushed Brass, Antique Gold, Champagne',
      avoid: 'Icy neon, stark optic white, cobalt blue',
      colorTypeAdvice: 'Best color types: Earthy, muted warm tones and soft neutrals — skip icy neons or stark pure white.',
      everydayColors: [
        { name: 'Cream', hex: '#F5EFE6' },
        { name: 'Dark Brown', hex: '#3B2820' },
        { name: 'Olive Green', hex: '#5F6F52' },
        { name: 'Burnt Orange', hex: '#B85D43' },
        { name: 'Warm Beige', hex: '#C2A878' },
        { name: 'Mustard Gold', hex: '#CA8A04' }
      ],
      swatches: [
        { name: 'Espresso', hex: '#3B2820', role: 'Core Anchor' },
        { name: 'Warm Oat', hex: '#E6DEC8', role: 'Light Neutral' },
        { name: 'Muted Olive', hex: '#5F6F52', role: 'Earth Tone' },
        { name: 'Terracotta', hex: '#B85D43', role: 'Warm Accent' },
        { name: 'Camel Sand', hex: '#C2A878', role: 'Midtone' },
        { name: 'Rust Amber', hex: '#9A4E1C', role: 'Depth' }
      ]
    },
    'Bright Spring': {
      season: 'Bright Spring',
      undertone: 'Warm',
      contrastLevel: 'High',
      summary: 'Clear, luminous, high-chroma warm tones—emerald, coral, warm ivory, and vibrant turquoise.',
      metals: 'Polished Yellow Gold, Warm Copper',
      avoid: 'Dusty gray, muddy taupe, muted charcoal',
      colorTypeAdvice: 'Best color types: Clear, bright warm tones and clean light neutrals — skip muddy gray or dusty taupe.',
      everydayColors: [
        { name: 'Warm White', hex: '#FAF6EE' },
        { name: 'Bright Green', hex: '#10B981' },
        { name: 'Coral Pink', hex: '#F97360' },
        { name: 'Golden Yellow', hex: '#F59E0B' },
        { name: 'Turquoise', hex: '#0EA5A4' },
        { name: 'Warm Red', hex: '#DC2626' }
      ],
      swatches: [
        { name: 'Warm Charcoal', hex: '#23201E', role: 'Core Anchor' },
        { name: 'Warm Ivory', hex: '#FAF6EE', role: 'Light Neutral' },
        { name: 'Vivid Emerald', hex: '#10B981', role: 'Statement' },
        { name: 'Bright Coral', hex: '#F97360', role: 'Warm Accent' },
        { name: 'Marigold', hex: '#F59E0B', role: 'Highlight' },
        { name: 'Lagoon Teal', hex: '#0EA5A4', role: 'Clear Pop' }
      ]
    }
  };

  return catalogs[season];
}

/**
 * WCAG 2.1 Relative Luminance & Contrast Ratio
 */
export function getRelativeLuminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const r = srgbChannelToLinear(rgb.r);
  const g = srgbChannelToLinear(rgb.g);
  const b = srgbChannelToLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hex1, hex2) {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  const rounded = Number(ratio.toFixed(2));

  let badge = 'Fail';
  if (rounded >= 7) badge = 'AAA';
  else if (rounded >= 4.5) badge = 'AA';
  else if (rounded >= 3) badge = 'AA Large';

  return {
    ratio: rounded,
    aaNormal: rounded >= 4.5,
    aaLarge: rounded >= 3.0,
    aaaNormal: rounded >= 7.0,
    aaaLarge: rounded >= 4.5,
    badge
  };
}

function shiftOklch(ok, dh, dC = 0, dL = 0) {
  const L = Math.max(0.12, Math.min(0.95, ok.L + dL));
  const C = Math.max(0, Math.min(0.32, ok.C + dC));
  const h = (ok.h + dh + 360) % 360;
  return oklchToHex(L, C, h);
}

/**
 * Generate Perceptually Uniform OKLCH Harmonies + 6-Token Dark UI System
 */
export function generateHarmonies(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const baseHex = normalizeHex(hex);
  const ok = rgbToOklch(rgb.r, rgb.g, rgb.b);

  const bgPrimary = '#09090B';
  const bgSurface = '#121215';

  let accentL = Math.max(0.68, Math.min(0.84, ok.L < 0.6 ? 0.72 : ok.L));
  const accentC = Math.max(ok.C, 0.14);
  let accentHex = oklchToHex(accentL, accentC, ok.h);

  let guard = 0;
  while (getContrastRatio(accentHex, bgSurface).ratio < 4.5 && guard < 12) {
    accentL = Math.min(0.96, accentL + 0.03);
    accentHex = oklchToHex(accentL, accentC, ok.h);
    guard++;
  }

  return {
    base: baseHex,
    complementary: [baseHex, shiftOklch(ok, 180)],
    analogous: [shiftOklch(ok, -30), baseHex, shiftOklch(ok, 30)],
    splitComplementary: [baseHex, shiftOklch(ok, 150), shiftOklch(ok, 210)],
    triadic: [baseHex, shiftOklch(ok, 120), shiftOklch(ok, 240)],
    tetradic: [baseHex, shiftOklch(ok, 90), shiftOklch(ok, 180), shiftOklch(ok, 270)],
    darkUiSystem: {
      'bg-primary': bgPrimary,
      'bg-surface': bgSurface,
      border: '#222228',
      'text-primary': '#F4F4F6',
      'text-muted': '#8E8E98',
      accent: accentHex
    }
  };
}

export const SKIN_TONE_PRESETS = [
  { name: 'Porcelain Cool', hex: '#F6E2DA', depth: 'Fair', undertoneHint: 'Cool' },
  { name: 'Ivory Warm', hex: '#F3DFC8', depth: 'Fair', undertoneHint: 'Warm' },
  { name: 'Light Neutral', hex: '#E8CBB8', depth: 'Light', undertoneHint: 'Neutral' },
  { name: 'Light Olive', hex: '#DEC5A4', depth: 'Light', undertoneHint: 'Warm' },
  { name: 'Medium Rose', hex: '#D6A896', depth: 'Medium', undertoneHint: 'Cool' },
  { name: 'Medium Golden', hex: '#CFA37E', depth: 'Medium', undertoneHint: 'Warm' },
  { name: 'Tan Olive', hex: '#B9926E', depth: 'Tan', undertoneHint: 'Warm' },
  { name: 'Caramel Neutral', hex: '#AD7F5E', depth: 'Tan', undertoneHint: 'Neutral' },
  { name: 'Chestnut Warm', hex: '#8F5E3F', depth: 'Deep', undertoneHint: 'Warm' },
  { name: 'Espresso Cool', hex: '#7A4E45', depth: 'Deep', undertoneHint: 'Cool' },
  { name: 'Rich Mahogany', hex: '#5D3A2A', depth: 'Rich Deep', undertoneHint: 'Warm' },
  { name: 'Ebony Neutral', hex: '#422B23', depth: 'Rich Deep', undertoneHint: 'Neutral' }
];

/**
 * Skin Tone Analysis using Chardon et al. ITA° depth classification + CIELAB undertone
 */
export function analyzeSkinTone(hex) {
  const base = analyzeUndertone(hex);
  if (!base) return null;

  let depth = 'Intermediate';
  if (base.ita > 55) depth = 'Very Light';
  else if (base.ita > 41) depth = 'Light';
  else if (base.ita > 28) depth = 'Intermediate';
  else if (base.ita > 10) depth = 'Tan';
  else if (base.ita > -30) depth = 'Brown';
  else depth = 'Dark';

  const contrast = base.lab.L > 72 || base.lab.L < 38 ? 'High' : 'Medium';
  const season = getSeasonalPalette(base.undertone, contrast);

  return {
    ...base,
    depth,
    season
  };
}

const PRETTY_NAME_MAP = {
  aliceblue: 'Alice Blue', antiquewhite: 'Antique White', aquamarine: 'Aquamarine',
  blueviolet: 'Blue Violet', burlywood: 'Burlywood', cadetblue: 'Cadet Blue',
  cornflowerblue: 'Cornflower Blue', cornsilk: 'Cornsilk', darkblue: 'Dark Blue',
  darkcyan: 'Dark Cyan', darkgoldenrod: 'Dark Goldenrod', darkgray: 'Dark Gray',
  darkgreen: 'Dark Green', darkkhaki: 'Dark Khaki', darkmagenta: 'Dark Magenta',
  darkolivegreen: 'Dark Olive', darkorange: 'Dark Orange', darkorchid: 'Dark Orchid',
  darkred: 'Dark Red', darksalmon: 'Dark Salmon', darkseagreen: 'Dark Sage',
  darkslateblue: 'Dark Slate Blue', darkslategray: 'Dark Slate', darkturquoise: 'Dark Turquoise',
  darkviolet: 'Dark Violet', deeppink: 'Deep Pink', deepskyblue: 'Deep Sky Blue',
  dimgray: 'Dim Gray', dodgerblue: 'Dodger Blue', firebrick: 'Brick Red',
  floralwhite: 'Floral White', forestgreen: 'Forest Green', gainsboro: 'Light Silver',
  ghostwhite: 'Ghost White', goldenrod: 'Goldenrod', greenyellow: 'Lime Yellow',
  honeydew: 'Honeydew', hotpink: 'Hot Pink', indianred: 'Indian Red',
  lavenderblush: 'Lavender Blush', lawngreen: 'Lawn Green', lemonchiffon: 'Lemon Cream',
  lightblue: 'Light Blue', lightcoral: 'Light Coral', lightcyan: 'Light Cyan',
  lightgoldenrodyellow: 'Light Cream', lightgray: 'Light Gray', lightgreen: 'Light Green',
  lightpink: 'Light Pink', lightsalmon: 'Light Salmon', lightseagreen: 'Sea Green',
  lightskyblue: 'Sky Blue', lightslategray: 'Slate Gray', lightsteelblue: 'Steel Blue',
  lightyellow: 'Light Yellow', limegreen: 'Lime Green', mediumaquamarine: 'Aqua Mint',
  mediumblue: 'Medium Blue', mediumorchid: 'Orchid Purple', mediumpurple: 'Soft Purple',
  mediumseagreen: 'Emerald Green', mediumslateblue: 'Periwinkle', mediumspringgreen: 'Spring Green',
  mediumturquoise: 'Turquoise', mediumvioletred: 'Berry Pink', midnightblue: 'Midnight Blue',
  mintcream: 'Mint Cream', mistyrose: 'Misty Rose', moccasin: 'Warm Peach',
  navajowhite: 'Warm Cream', oldlace: 'Old Lace', olivedrab: 'Olive Green',
  orangered: 'Orange Red', palegoldenrod: 'Soft Butter', palegreen: 'Pale Green',
  paleturquoise: 'Pale Cyan', palevioletred: 'Dusty Rose', papayawhip: 'Papaya Cream',
  peachpuff: 'Peach Puff', powderblue: 'Powder Blue', rebeccapurple: 'Royal Purple',
  rosybrown: 'Rosy Brown', royalblue: 'Royal Blue', saddlebrown: 'Saddle Brown',
  sandybrown: 'Sandy Brown', seagreen: 'Sea Green', seashell: 'Seashell',
  skyblue: 'Sky Blue', slateblue: 'Slate Blue', slategray: 'Slate Gray',
  springgreen: 'Spring Green', steelblue: 'Steel Blue', whitesmoke: 'Off White',
  yellowgreen: 'Yellow Green'
};

function formatColorName(key) {
  if (PRETTY_NAME_MAP[key]) return PRETTY_NAME_MAP[key];
  return key.charAt(0).toUpperCase() + key.slice(1);
}

let _namedLabCache = null;

/**
 * Find the closest human-readable color name using CIEDE2000
 */
export function getNearestColorName(hex) {
  const norm = normalizeHex(hex);
  if (!norm) return 'Custom Color';

  for (const [name, val] of Object.entries(NAMED_COLORS)) {
    if (val === norm) return formatColorName(name);
  }

  if (!_namedLabCache) {
    _namedLabCache = Object.entries(NAMED_COLORS).map(([name, val]) => {
      const rgb = hexToRgb(val);
      return { name: formatColorName(name), lab: rgbToLab(rgb.r, rgb.g, rgb.b) };
    });
  }

  const targetRgb = hexToRgb(norm);
  const targetLab = rgbToLab(targetRgb.r, targetRgb.g, targetRgb.b);
  let bestEntry = _namedLabCache[0];
  let bestDist = Infinity;

  for (const entry of _namedLabCache) {
    const d = deltaE2000(targetLab, entry.lab);
    if (d < bestDist) {
      bestDist = d;
      bestEntry = entry;
    }
  }

  let bestName = bestEntry.name;
  const dL = targetLab.L - bestEntry.lab.L;
  const hasLightPrefix = /^(Pale|Light|Soft|Dark|Deep|Misty|Off)\b/i.test(bestName);
  if (!hasLightPrefix) {
    if (dL >= 15) bestName = `Pale ${bestName}`;
    else if (dL >= 6) bestName = `Light ${bestName}`;
    else if (dL <= -15) bestName = `Dark ${bestName}`;
    else if (dL <= -6) bestName = `Deep ${bestName}`;
  }
  return bestName;
}
