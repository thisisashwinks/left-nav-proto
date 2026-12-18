import { hexToOklch, oklchToHex } from "./platform-theme";

/**
 * Dark mode tuning (Dec 18, 2026): one store for the three dark-mode
 * explorations on /dark-mode.
 *
 * 1. Page engine. "staging" paints pages with the staging OKLCH engine
 *    (platform-theme.ts, ported from spm-ts #14567); "proto" keeps the
 *    prototype's own hand-tuned dark (#15151a planes).
 * 2. Dark nav darkening. The staging slot's dark sidebars still read too
 *    saturated on some presets. These controls move every dark nav surface
 *    (sidebar, rail, top bar) in OKLCH: an overall lightness shift and chroma
 *    scale, then a per-hue-band shift and scale on top. Hue is never touched.
 *    The lab at /dark-mode/nav-lab shows every preset before/after and exports
 *    the result for eng.
 * 3. Bright images. Khoi's suggestion: in dark mode a translucent dark overlay
 *    sits on content images (community banners and other PNGs); hover brings
 *    back full brightness.
 *
 * A pure module store (the hook is components/theme/use-dark-tune.ts), persisted to localStorage, so the
 * tuning panel, the lab page and the applier all read one value.
 */

export type DarkEngine = "staging" | "proto";

export const HUE_BANDS = ["red", "orange", "yellow", "green", "teal", "blue", "purple", "pink"] as const;
export type HueBand = (typeof HUE_BANDS)[number];

export const HUE_BAND_LABELS: Record<HueBand, string> = {
  red: "Red",
  orange: "Orange",
  yellow: "Yellow",
  green: "Green",
  teal: "Teal",
  blue: "Blue",
  purple: "Purple",
  pink: "Pink",
};

/** OKLCH hue ranges, in degrees: [from, to). Red wraps through 0. */
export const HUE_BAND_RANGES: Record<HueBand, [number, number]> = {
  red: [10, 45],
  orange: [45, 75],
  yellow: [75, 115],
  green: [115, 165],
  teal: [165, 220],
  blue: [220, 275],
  purple: [275, 320],
  pink: [320, 370],
};

/** A swatch per band for the controls (OKLCH L 0.62, C 0.16, mid-band hue). */
export const HUE_BAND_SWATCH: Record<HueBand, string> = Object.fromEntries(
  HUE_BANDS.map((b) => {
    const [a, z] = HUE_BAND_RANGES[b];
    return [b, oklchToHex(0.62, 0.16, ((a + z) / 2) % 360)];
  }),
) as Record<HueBand, string>;

export interface BandTune {
  /** OKLCH lightness shift, in points (0.01 L each). Negative = darker. */
  l: number;
  /** Chroma scale, in percent. 100 = as is. */
  c: number;
}

export interface DarkTune {
  engine: DarkEngine;
  /** Apply the nav darkening at all. Off = the dark sidebars exactly as the presets ship. */
  navOn: boolean;
  /** Overall OKLCH lightness shift for dark nav surfaces, in points. */
  navL: number;
  /** Overall chroma scale for dark nav surfaces, in percent. */
  navC: number;
  /** A cap on OKLCH lightness, in points (0–100). 100 = no cap. */
  navMaxL: number;
  bands: Record<HueBand, BandTune>;
  imageDim: boolean;
  /** Overlay opacity, percent. */
  imageDimAmount: number;
  imageHoverRestore: boolean;
  /** Dim every content image on the dark page, or only the community banners. */
  imageScope: "all" | "community";
}

const NEUTRAL_BAND: BandTune = { l: 0, c: 100 };

export const DEFAULT_DARK_TUNE: DarkTune = {
  engine: "staging",
  navOn: true,
  navL: 0,
  navC: 100,
  navMaxL: 100,
  bands: Object.fromEntries(HUE_BANDS.map((b) => [b, { ...NEUTRAL_BAND }])) as Record<HueBand, BandTune>,
  imageDim: true,
  imageDimAmount: 24,
  imageHoverRestore: true,
  imageScope: "all",
};

const KEY = "proto.dark-tune.v1";
let state: DarkTune = DEFAULT_DARK_TUNE;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return;
    const p = JSON.parse(raw) as Partial<DarkTune>;
    state = { ...DEFAULT_DARK_TUNE, ...p, bands: { ...DEFAULT_DARK_TUNE.bands, ...(p.bands ?? {}) } };
  } catch {
    /* a bad value keeps the defaults */
  }
}

export function getDarkTune(): DarkTune {
  load();
  return state;
}

export function setDarkTune(patch: Partial<DarkTune>) {
  load();
  state = { ...state, ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage refused: the value still holds for this session */
  }
  for (const l of listeners) l();
}

export function setBand(band: HueBand, patch: Partial<BandTune>) {
  const s = getDarkTune();
  setDarkTune({ bands: { ...s.bands, [band]: { ...s.bands[band], ...patch } } });
}

export function resetDarkNav() {
  const d = DEFAULT_DARK_TUNE;
  setDarkTune({ navOn: d.navOn, navL: d.navL, navC: d.navC, navMaxL: d.navMaxL, bands: d.bands });
}

export function subscribeDarkTune(l: () => void): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Below this OKLCH chroma a colour reads as gray: it has no band, and only the overall controls move it. */
const NEUTRAL_CHROMA = 0.02;

export function hueBandOf(hex: string): HueBand | null {
  const [, c, h] = hexToOklch(hex);
  if (c < NEUTRAL_CHROMA) return null;
  const hh = h < 10 ? h + 360 : h;
  for (const b of HUE_BANDS) {
    const [a, z] = HUE_BAND_RANGES[b];
    if (hh >= a && hh < z) return b;
  }
  return "red";
}

/** Whether the nav controls change anything at all. */
export function navTuneActive(t: DarkTune): boolean {
  if (!t.navOn) return false;
  if (t.navL !== 0 || t.navC !== 100 || t.navMaxL < 100) return true;
  return HUE_BANDS.some((b) => t.bands[b].l !== 0 || t.bands[b].c !== 100);
}

/**
 * A dark nav surface after the controls: lightness shifted (overall + band),
 * capped, chroma scaled (overall × band). Hue is kept; chroma is pulled into
 * gamut by oklchToHex.
 */
export function tuneDarkSurface(hex: string, t: DarkTune = getDarkTune()): string {
  if (!navTuneActive(t) || !/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const [L, C, H] = hexToOklch(hex.toLowerCase());
  const band = hueBandOf(hex);
  const bt = band ? t.bands[band] : NEUTRAL_BAND;
  const l = Math.min(t.navMaxL / 100, Math.max(0, Math.min(1, L + (t.navL + bt.l) / 100)));
  const c = Math.max(0, C * (t.navC / 100) * (bt.c / 100));
  return oklchToHex(l, c, H);
}

/** The settings as a plain object, for the lab's export. */
export function darkNavSpec(t: DarkTune) {
  return {
    space: "OKLCH",
    overall: { lightnessShift: t.navL / 100, chromaScale: t.navC / 100, maxLightness: t.navMaxL / 100 },
    bands: Object.fromEntries(
      HUE_BANDS.map((b) => [b, { hueRange: HUE_BAND_RANGES[b].map((x) => x % 360), lightnessShift: t.bands[b].l / 100, chromaScale: t.bands[b].c / 100 }]),
    ),
    rule: "L' = min(maxLightness, L + overall.lightnessShift + band.lightnessShift); C' = C × overall.chromaScale × band.chromaScale; H' = H. Colors with C < 0.02 take only the overall values.",
  };
}
