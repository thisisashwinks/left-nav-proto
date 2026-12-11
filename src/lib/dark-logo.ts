/**
 * A dark-sidebar version of a light logo (Dec 11, 2026, proto darkLogoAuto).
 *
 * In the product this is an image model. Here it is a client-side stand-in
 * that does what such a model is asked to do:
 *  - a plain white or near-white backdrop (a JPG, a boxed logo) is dropped;
 *  - ink that would not read on a dark sidebar (under 3:1) has its lightness
 *    flipped, so black type turns white and navy turns pale blue, hue kept;
 *  - colors that already read on dark stay exactly as they are.
 */

const DARK_BG: [number, number, number] = [29, 41, 57]; // #1d2939, the dark preview tile.

function lum([r, g, b]: [number, number, number]): number {
  const c = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}
const BG_L = lum(DARK_BG);
const contrastOnDark = (rgb: [number, number, number]) => (Math.max(lum(rgb), BG_L) + 0.05) / (Math.min(lum(rgb), BG_L) + 0.05);

function toHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function fromHsl(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const ch = (t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [ch(h + 1 / 3) * 255, ch(h) * 255, ch(h - 1 / 3) * 255];
}

/** Resolves to a PNG data URL of the dark version; the delay stands in for the model's turnaround. */
export function makeDarkLogo(src: string, delayMs = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onerror = () => reject(new Error("Couldn't read the logo"));
    img.onload = () => {
      const w = img.naturalWidth || 1;
      const h = img.naturalHeight || 1;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("No canvas"));
      ctx.drawImage(img, 0, 0);
      let data: ImageData;
      try {
        data = ctx.getImageData(0, 0, w, h);
      } catch (e) {
        return reject(e);
      }
      const px = data.data;
      // A backdrop to drop: most opaque pixels near-white (a JPG, or a boxed logo
      // inside transparent crop padding).
      let opaque = 0;
      let white = 0;
      for (let i = 0; i < px.length; i += 16) {
        if (px[i + 3]! < 200) continue;
        opaque++;
        if (px[i]! > 235 && px[i + 1]! > 235 && px[i + 2]! > 235) white++;
      }
      const whiteBackdrop = opaque > 0 && white / opaque > 0.4;
      for (let i = 0; i < px.length; i += 4) {
        const a = px[i + 3]!;
        if (a === 0) continue;
        const r = px[i]!;
        const g = px[i + 1]!;
        const b = px[i + 2]!;
        if (whiteBackdrop && r > 235 && g > 235 && b > 235) {
          // Soft edge: fade by how close to white it is.
          const near = Math.min(r, g, b);
          px[i + 3] = Math.round(a * Math.max(0, (255 - near) / 20));
          continue;
        }
        if (contrastOnDark([r, g, b]) >= 3) continue;
        const [hh, ss, ll] = toHsl(r, g, b);
        const out = fromHsl(hh, ss, Math.max(1 - ll, 0.72));
        px[i] = Math.round(out[0]);
        px[i + 1] = Math.round(out[1]);
        px[i + 2] = Math.round(out[2]);
      }
      ctx.putImageData(data, 0, 0);
      const url = canvas.toDataURL("image/png");
      setTimeout(() => resolve(url), delayMs);
    };
    img.src = src;
  });
}
