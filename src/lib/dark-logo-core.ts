/**
 * Dark-sidebar logo conversion, v2 (Dec 21, 2026). Pure: RGBA in, RGBA out,
 * no DOM, so it runs in the browser (lib/dark-logo.ts) and in a Node test bench.
 *
 * In the product this is an image model. This stand-in does what a designer
 * asked for a dark version does, in four passes:
 *
 * 1. Backdrop. The border says what the backdrop is: if most of the outer
 *    ring is opaque and one colour (white, a grey box, a textured JPG), that
 *    colour is the backdrop, with a tolerance taken from its own noise.
 *    It is flood-filled away from the edges, not keyed out everywhere, so a
 *    white shape INSIDE the logo survives. Edge pixels get a soft alpha and
 *    are un-mixed from the backdrop colour, so no light fringe is left.
 * 2. Counters. Holes in letters (e, o, a) are backdrop pixels the flood can't
 *    reach. A hole is dropped when the ink around it is being re-inked (dark
 *    type turning light); a white shape on a colour badge, whose surround
 *    keeps its colour, stays.
 * 3. Ink. Colours that already read on the dark tile (3:1, 4.5:1 for greys)
 *    are left exactly as they are. Dark neutrals (black type) mirror to
 *    near-white. Dark colours keep their hue and chroma and are lifted in
 *    OKLCH lightness until they read: navy becomes a clear blue, not the
 *    washed-out pastel an HSL flip gives. The lift keeps a share of the
 *    original lightness, so gradients and shading stay gradients.
 * 4. Gamut. Chroma is eased off only as far as sRGB needs.
 */

export type RGB = [number, number, number];

/** The dark preview tile, #1d2939. */
export const DARK_LOGO_BG: RGB = [29, 41, 57];

// --- colour math ----------------------------------------------------------

const toLin = (v: number) => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const fromLin = (v: number) => {
  const s = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
  return s * 255;
};
const relLum = (r: number, g: number, b: number) => 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

function rgbToOklab(r: number, g: number, b: number): [number, number, number] {
  const lr = toLin(r), lg = toLin(g), lb = toLin(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
/** Linear-light sRGB, possibly out of [0,1]. */
function oklabToLin(L: number, a: number, b: number): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
/** OKLCH → sRGB 0–255, chroma eased off until it fits the gamut. */
function oklchToRgb(L: number, C: number, h: number): RGB {
  const ca = Math.cos(h), sa = Math.sin(h);
  let c = C;
  for (let i = 0; i < 24; i++) {
    const [r, g, b] = oklabToLin(L, c * ca, c * sa);
    const e = 1e-4;
    if (r >= -e && r <= 1 + e && g >= -e && g <= 1 + e && b >= -e && b <= 1 + e) {
      return [fromLin(Math.min(1, Math.max(0, r))), fromLin(Math.min(1, Math.max(0, g))), fromLin(Math.min(1, Math.max(0, b)))];
    }
    c *= 0.9;
  }
  const [r, g, b] = oklabToLin(L, 0, 0);
  return [fromLin(Math.min(1, Math.max(0, r))), fromLin(Math.min(1, Math.max(0, g))), fromLin(Math.min(1, Math.max(0, b)))];
}
const lumOfOklch = (L: number, C: number, h: number) => {
  const [r, g, b] = oklchToRgb(L, C, h);
  return relLum(r, g, b);
};

// --- passes -----------------------------------------------------------------

const median = (xs: number[]) => {
  const s = [...xs].sort((p, q) => p - q);
  return s.length ? s[Math.floor(s.length / 2)]! : 0;
};

interface Backdrop {
  rgb: RGB;
  /** Fully backdrop at or under this distance. */
  tol: number;
  /** Fully ink at or over this distance. */
  edge: number;
  /** A white plate inside transparency rather than an edge-to-edge backdrop. */
  plate: boolean;
}

/** The backdrop, read off the outer ring: null when the logo has none (transparent, or a busy edge). */
function findBackdrop(px: Uint8ClampedArray, w: number, h: number): Backdrop | null {
  // Read the ring of the visible content, not of the canvas: the crop modal
  // pads a boxed JPG with transparency, and the box's edge is what tells.
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (px[(y * w + x) * 4 + 3]! >= 200) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return null;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  const ring: RGB[] = [];
  let total = 0;
  const band = Math.max(1, Math.round(Math.min(bw, bh) * 0.02));
  const take = (x: number, y: number) => {
    total++;
    const i = (y * w + x) * 4;
    if (px[i + 3]! >= 200) ring.push([px[i]!, px[i + 1]!, px[i + 2]!]);
  };
  for (let d = 0; d < band; d++) {
    for (let x = x0; x <= x1; x++) {
      take(x, y0 + d);
      take(x, y1 - d);
    }
    for (let y = y0 + band; y <= y1 - band; y++) {
      take(x0 + d, y);
      take(x1 - d, y);
    }
  }
  if (ring.length < total * 0.6) return null;
  const rgb: RGB = [median(ring.map((c) => c[0])), median(ring.map((c) => c[1])), median(ring.map((c) => c[2]))];
  const dist = ring.map((c) => Math.hypot(c[0] - rgb[0], c[1] - rgb[1], c[2] - rgb[2]));
  const sorted = [...dist].sort((p, q) => p - q);
  // One colour: most of the ring sits close to the median.
  const p80 = sorted[Math.floor(sorted.length * 0.8)] ?? 0;
  if (p80 > 60) return null;
  const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0;
  // A coloured box is the logo (a brand tile), not a backdrop: only greys, white, and black go.
  const [, A, B] = rgbToOklab(rgb[0], rgb[1], rgb[2]);
  if (Math.hypot(A, B) > 0.04) return null;
  const tol = Math.min(70, Math.max(14, p95 * 1.15));
  return { rgb, tol, edge: tol * 2.4, plate: false };
}

/**
 * A white plate: no backdrop at the edge, but transparent corners around one
 * big near-white shape (an app-icon tile, a white disc). The plate goes the
 * same way a backdrop does, and so does a thin grey outline around it.
 */
function findPlate(px: Uint8ClampedArray, w: number, h: number): Backdrop | null {
  let opaque = 0, clear = 0, light = 0;
  for (let i = 0; i < px.length; i += 4) {
    const a = px[i + 3]!;
    if (a < 8) clear++;
    else if (a >= 200) {
      opaque++;
      if (px[i]! > 240 && px[i + 1]! > 240 && px[i + 2]! > 240) light++;
    }
  }
  const n = w * h;
  if (clear < n * 0.03 || opaque === 0 || light / opaque < 0.4) return null;
  return { rgb: [255, 255, 255], tol: 14, edge: 34, plate: true };
}

/** How much of a pixel is ink rather than backdrop: 0 backdrop, 1 ink. */
const inkShare = (d: number, bd: Backdrop) => (d <= bd.tol ? 0 : d >= bd.edge ? 1 : (d - bd.tol) / (bd.edge - bd.tol));

/** What the ink pass does to one colour; null = leave it. */
function reink(r: number, g: number, b: number, bgLum: number): RGB | null {
  const lum = relLum(r, g, b);
  const [L, A, B] = rgbToOklab(r, g, b);
  const C = Math.hypot(A, B);
  const h = Math.atan2(B, A);
  const neutral = C < 0.035;
  const need = neutral ? 4.5 : 3;
  if (lum > bgLum && ratio(lum, bgLum) >= need) return null;
  // Type and near-black ink (black, charcoal, navy, aubergine) → near-white,
  // keeping a hint of its hue, the way a designer's reversed logo does. A
  // lighter grey lands a step under it.
  if (neutral || (L < 0.34 && C < 0.13)) {
    const L2 = Math.max(L, 0.96 - 0.3 * L);
    return oklchToRgb(L2, neutral ? C : Math.min(C * 0.35, 0.035), h);
  }
  // The least lightness that reads at this hue and chroma.
  let lo = L, hi = 1;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (ratio(lumOfOklch(mid, C, h), bgLum) >= need) hi = mid;
    else lo = mid;
  }
  // Keep a share of the original lightness, so shading survives the lift.
  const L2 = Math.min(0.94, Math.max(L, hi + 0.22 * L));
  return oklchToRgb(L2, C, h);
}

export interface DarkLogoReport {
  backdrop: RGB | null;
  /** Share of visible pixels re-inked. */
  reinked: number;
}

/**
 * Converts in place. `px` is RGBA, w × h.
 */
export function darkenLogoPixels(px: Uint8ClampedArray, w: number, h: number, bg: RGB = DARK_LOGO_BG): DarkLogoReport {
  const n = w * h;
  const bgLum = relLum(bg[0], bg[1], bg[2]);
  // A white plate in transparency first: otherwise its own outline reads as the backdrop.
  const bd = findPlate(px, w, h) ?? findBackdrop(px, w, h);

  // 1. Backdrop, flooded in from the edges.
  /** 0 = ink, 1 = flooded backdrop (soft), 2 = enclosed backdrop-coloured (a counter candidate). */
  const kind = new Uint8Array(n);
  const dist = new Float32Array(n);
  if (bd) {
    for (let p = 0; p < n; p++) {
      const i = p * 4;
      dist[p] = Math.hypot(px[i]! - bd.rgb[0], px[i + 1]! - bd.rgb[1], px[i + 2]! - bd.rgb[2]);
    }
    const queue = new Int32Array(n);
    let qh = 0, qt = 0;
    // A plate's outline: a light grey between the plate and the transparency.
    const outline = (p: number) => {
      const i = p * 4;
      const [L, A, B] = rgbToOklab(px[i]!, px[i + 1]!, px[i + 2]!);
      return L > 0.7 && Math.hypot(A, B) < 0.035;
    };
    // On a white backdrop a hairline grey ring or frame is part of the
    // backdrop too (Dec 21, 2026): left in, it fenced off the white inside
    // it, which then stayed as a white disc on the dark tile.
    const [bdL] = rgbToOklab(bd.rgb[0], bd.rgb[1], bd.rgb[2]);
    const crossOutlines = bd.plate || bdL > 0.9;
    const passable = (p: number) => px[p * 4 + 3]! < 8 || dist[p]! < bd.edge || (crossOutlines && outline(p));
    const seed = (p: number) => {
      if (kind[p] === 1) return;
      if (passable(p)) {
        kind[p] = 1;
        queue[qt++] = p;
      }
    };
    if (bd.plate) for (let p = 0; p < n; p++) if (px[p * 4 + 3]! < 8) seed(p);
    for (let x = 0; x < w; x++) {
      seed(x);
      seed((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      seed(y * w);
      seed(y * w + w - 1);
    }
    while (qh < qt) {
      const p = queue[qh++]!;
      // Only spread through backdrop proper; soft edge pixels stop the flood.
      const i = p * 4;
      if (px[i + 3]! >= 8 && dist[p]! > bd.tol && !(crossOutlines && outline(p))) continue;
      const x = p % w, y = (p - x) / w;
      if (x > 0) seed(p - 1);
      if (x < w - 1) seed(p + 1);
      if (y > 0) seed(p - w);
      if (y < h - 1) seed(p + w);
    }
    // Despeckle: grain in a textured backdrop the flood stepped around.
    for (let pass = 0; pass < 2; pass++) {
      const add: number[] = [];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const p = y * w + x;
          if (kind[p] !== 0) continue;
          let k = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && kind[p + dy * w + dx] === 1) k++;
          if (k >= 6) add.push(p);
        }
      }
      for (const p of add) kind[p] = 1;
    }
    // Grain islands: tiny clumps of non-backdrop pixels inside the flood.
    {
      const seen = new Uint8Array(n);
      const minArea = Math.max(3, Math.round(n * 0.00008));
      for (let s0 = 0; s0 < n; s0++) {
        if (kind[s0] !== 0 || seen[s0]) continue;
        const comp: number[] = [s0];
        seen[s0] = 1;
        let touchesFlood = true;
        for (let k = 0; k < comp.length && comp.length <= minArea; k++) {
          const p = comp[k]!;
          const x = p % w, y = (p - x) / w;
          for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) {
            if (q < 0) continue;
            if (kind[q] === 0 && !seen[q]) {
              seen[q] = 1;
              comp.push(q);
            } else if (kind[q] !== 0 && kind[q] !== 1) touchesFlood = false;
          }
        }
        if (comp.length <= minArea && touchesFlood) for (const p of comp) kind[p] = 1;
      }
    }
    // Counter candidates: unreached backdrop-coloured pixels, soft edge included.
    for (let p = 0; p < n; p++) if (kind[p] === 0 && px[p * 4 + 3]! >= 200 && dist[p]! < bd.edge) kind[p] = 2;
  }

  // Which ink pixels get re-inked (decided on the un-mixed colour).
  const recolor = new Map<number, RGB>();
  const unmix = (p: number): [RGB, number] => {
    const i = p * 4;
    const a = px[i + 3]!;
    if (!bd || kind[p] !== 1 || a === 0) return [[px[i]!, px[i + 1]!, px[i + 2]!], a];
    // Outline and grain the flood took: gone outright.
    if (dist[p]! >= bd.edge) return [[0, 0, 0], 0];
    // Soft alpha only where it meets ink; out in the open backdrop, grain goes.
    {
      const x = p % w, y = (p - x) / w;
      let nearInk = false;
      for (let dy = -1; dy <= 1 && !nearInk; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx >= 0 && yy >= 0 && xx < w && yy < h && kind[yy * w + xx] !== 1) {
            nearInk = true;
            break;
          }
        }
      if (!nearInk) return [[0, 0, 0], 0];
    }
    const share = inkShare(dist[p]!, bd);
    if (share <= 0) return [[0, 0, 0], 0];
    // c = share·ink + (1 − share)·backdrop → ink = (c − (1 − share)·backdrop) / share
    const ink: RGB = [0, 1, 2].map((k) => Math.min(255, Math.max(0, (px[i + k]! - (1 - share) * bd.rgb[k]!) / share))) as RGB;
    return [ink, Math.round(a * share)];
  };

  let visible = 0, changed = 0;
  for (let p = 0; p < n; p++) {
    if (kind[p] === 2) continue;
    const [c, a] = unmix(p);
    const i = p * 4;
    px[i] = c[0];
    px[i + 1] = c[1];
    px[i + 2] = c[2];
    px[i + 3] = a;
    if (a === 0) continue;
    visible++;
    const out = reink(c[0], c[1], c[2], bgLum);
    if (out) {
      recolor.set(p, out);
      changed++;
    }
  }

  // 2. Counters: enclosed backdrop-coloured regions, dropped when the ink around them is re-inked.
  if (bd) {
    // A neighbour judged by its ink, not its anti-aliased mix with the backdrop.
    // Or by the ink a few pixels further out: the rim right at a counter is
    // a half-and-half anti-aliased grey that reads fine on its own.
    const beyondReinks = (p: number, q: number) => {
      const step = q - p;
      for (let k = 1; k <= 3; k++) {
        const r = q + step * k;
        if (r < 0 || r >= n || (Math.abs(step) === 1 && Math.floor(r / w) !== Math.floor(q / w))) return false;
        if (recolor.has(r)) return true;
        if (kind[r] !== 0) return false;
      }
      return false;
    };
    const inkReinks = (q: number) => {
      const share = inkShare(dist[q]!, bd);
      if (share <= 0) return false;
      const i = q * 4;
      const c = [0, 1, 2].map((k) => Math.min(255, Math.max(0, (px[i + k]! - (1 - share) * bd.rgb[k]!) / share)));
      return reink(c[0]!, c[1]!, c[2]!, bgLum) !== null;
    };
    const seen = new Uint8Array(n);
    const stack: number[] = [];
    for (let s = 0; s < n; s++) {
      if (kind[s] !== 2 || seen[s]) continue;
      const region: number[] = [];
      let around = 0, reinkedAround = 0;
      stack.push(s);
      seen[s] = 1;
      while (stack.length) {
        const p = stack.pop()!;
        region.push(p);
        const x = p % w, y = (p - x) / w;
        const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1];
        for (const q of nb) {
          if (q < 0) continue;
          if (kind[q] === 2) {
            if (!seen[q]) {
              seen[q] = 1;
              stack.push(q);
            }
          } else if (kind[q] === 0 || px[q * 4 + 3]! > 0) {
            around++;
            if (recolor.has(q) || inkReinks(q) || beyondReinks(p, q)) reinkedAround++;
          }
        }
      }
      const drop = around === 0 || reinkedAround / around >= 0.5;
      for (const p of region) {
        const i = p * 4;
        if (drop) {
          // The counter's soft rim is part ink: un-mix it, re-ink what's left.
          const share = inkShare(dist[p]!, bd);
          if (share <= 0) {
            px[i + 3] = 0;
            continue;
          }
          for (let k = 0; k < 3; k++) px[i + k] = Math.min(255, Math.max(0, (px[i + k]! - (1 - share) * bd.rgb[k]!) / share));
          px[i + 3] = Math.round(px[i + 3]! * share);
          const out = reink(px[i]!, px[i + 1]!, px[i + 2]!, bgLum);
          if (out) recolor.set(p, out);
        } else {
          visible++;
          const out = reink(px[i]!, px[i + 1]!, px[i + 2]!, bgLum);
          if (out) {
            recolor.set(p, out);
            changed++;
          }
        }
      }
    }
  }

  // Matting: a rim pixel against removed backdrop is part ink, part backdrop.
  // Its colour comes from the inkiest pixel beside it; how far it sits from the
  // backdrop toward that ink becomes its alpha. No light halo on dark.
  if (bd) {
    const orig = new Uint8ClampedArray(px);
    const clearAt = (q: number) => orig[q * 4 + 3]! === 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x;
        const i = p * 4;
        if (orig[i + 3]! === 0 || kind[p] === 1) continue;
        const rim = (x > 0 && clearAt(p - 1)) || (x < w - 1 && clearAt(p + 1)) || (y > 0 && clearAt(p - w)) || (y < h - 1 && clearAt(p + w));
        if (!rim) continue;
        let best = -1, bestD = dist[p]!;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
            const q = yy * w + xx;
            if (orig[q * 4 + 3]! < 250 || kind[q] === 1) continue;
            if (dist[q]! > bestD) {
              bestD = dist[q]!;
              best = q;
            }
          }
        }
        if (best < 0) continue;
        const j = best * 4;
        let dot = 0, len = 0;
        for (let k = 0; k < 3; k++) {
          const ink = orig[j + k]! - bd.rgb[k]!;
          dot += (orig[i + k]! - bd.rgb[k]!) * ink;
          len += ink * ink;
        }
        const share = len > 0 ? Math.min(1, Math.max(0, dot / len)) : 1;
        if (share >= 0.97) continue;
        px[i] = orig[j]!;
        px[i + 1] = orig[j + 1]!;
        px[i + 2] = orig[j + 2]!;
        px[i + 3] = Math.round(orig[i + 3]! * share);
        const r = recolor.get(best);
        if (r) recolor.set(p, r);
        else recolor.delete(p);
      }
    }
  }

  // 3. Ink.
  for (const [p, c] of recolor) {
    const i = p * 4;
    px[i] = Math.round(c[0]);
    px[i + 1] = Math.round(c[1]);
    px[i + 2] = Math.round(c[2]);
  }
  return { backdrop: bd?.rgb ?? null, reinked: visible ? changed / visible : 0 };
}
