import { DEFAULT_DARK_PLANES, hexToOklch, oklchToHex, type DarkPlanes } from "./platform-theme";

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
  /**
   * Custom color formula (Dec 21, 2026, Khoi sync): a custom theme's dark nav
   * is its color moved to one OKLCH lightness, hue kept, chroma capped at
   * CUSTOM_CHROMA_PER_L × L. Only when no dark sidebar was picked by hand.
   */
  formulaOn: boolean;
  /** The formula's single control: target OKLCH lightness, in points (0–100). */
  formulaL: number;
  /**
   * Per-theme dark nav (Dec 21, 2026): a lightness shift and chroma scale on
   * a standard theme's shipped dark sidebar, keyed by preset id. A theme
   * listed here takes only these values (not the overall or per-hue ones).
   */
  themes: Record<string, BandTune>;
  /**
   * Dec 21, 2026 (Khoi's panel): "all" moves every dark sidebar together with
   * the overall lightness and saturation (navL, navC, plus the per-hue bands);
   * "each" moves each theme (themes) and each custom color family (customs) on its own.
   */
  mode: "all" | "each";
  /** Custom colors no theme covers, by hue family (yellow, orange, teal, pink): used while mode is "each". */
  customs: Partial<Record<HueBand, BandTune>>;
  /** Page background (Dec 21, 2026): canvas lightness shift in points; cards keep their step above it. */
  canvasL: number;
  /** How much of the sidebar's hue tints the canvas, cards, and dark top bar, in percent. 0 = pure gray. */
  canvasTint: number;
  /**
   * Tags, tooltips, and coachmarks (Dec 22, 2026): looks to try on
   * /dark-mode/values only; /dark-mode keeps its own until Ashwin approves.
   * Tag style: a low-opacity wash of the tag's color with light text, a solid
   * fill, or an outline.
   */
  tagStyle: DarkTagStyle;
  /** The subtle tag's wash, in percent of the tag color. */
  tagTint: number;
  /** Tooltips: a dark gray pill a step above the cards, or near-white with dark text. */
  tipStyle: DarkTipStyle;
  /** Coachmarks: a neutral dark card, an inverted light card, or the sidebar theme's color. */
  coachStyle: DarkCoachStyle;
}

export type DarkTagStyle = "subtle" | "solid" | "outline";
export type DarkTipStyle = "raised" | "inverted";
export type DarkCoachStyle = "neutral" | "inverted" | "theme";

const NEUTRAL_BAND: BandTune = { l: 0, c: 100 };

/**
 * Per-theme dark sidebars (Dec 23, 2026), shared by /dark-mode and
 * /dark-mode/values. The principle: the left side darker with some color, the
 * page on the right more neutral. Each sidebar lands near OKLCH L 0.18–0.19,
 * under the content panels (L ~0.21) and over the canvas (L ~0.17), with
 * chroma around 0.035–0.045 on the colored themes.
 */
export const THEME_DARK_TUNE: Record<string, BandTune> = {
  highrise: { l: -4, c: 100 },
  mist: { l: -11, c: 65 },
  sage: { l: -15, c: 60 },
  lavender: { l: -12, c: 50 },
  slate: { l: -11, c: 60 },
  blush: { l: -12, c: 50 },
};

/**
 * Custom colors in dark mode (Dec 23, 2026): every custom color, whatever its
 * hue, saturation, or lightness, lands at the formula's lightness moved down
 * 11 points (OKLCH L ~0.20), next to the standard themes. A hue family with a
 * value of its own on the panel takes that one instead.
 */
export const CUSTOM_DARK_TUNE: BandTune = { l: -11, c: 100 };

export const DEFAULT_DARK_TUNE: DarkTune = {
  engine: "staging",
  navOn: true,
  navL: 0,
  navC: 100,
  navMaxL: 100,
  bands: Object.fromEntries(HUE_BANDS.map((b) => [b, { ...NEUTRAL_BAND }])) as Record<HueBand, BandTune>,
  imageDim: true,
  imageDimAmount: 30,
  imageHoverRestore: true,
  imageScope: "all",
  formulaOn: true,
  formulaL: 31,
  themes: THEME_DARK_TUNE,
  mode: "each",
  customs: { yellow: { ...CUSTOM_DARK_TUNE }, orange: { ...CUSTOM_DARK_TUNE }, teal: { ...CUSTOM_DARK_TUNE }, pink: { ...CUSTOM_DARK_TUNE } },
  canvasL: -1,
  canvasTint: 25,
  tagStyle: "subtle",
  tagTint: 15,
  tipStyle: "raised",
  coachStyle: "neutral",
};

/** The custom color families the panel offers (Dec 21, 2026): hues no standard theme covers. */
export const CUSTOM_FAMILIES: { band: HueBand; label: string; sample: string }[] = [
  { band: "yellow", label: "Yellow", sample: "#facc15" },
  { band: "orange", label: "Orange", sample: "#f97316" },
  { band: "teal", label: "Teal", sample: "#14b8a6" },
  { band: "pink", label: "Pink", sample: "#ec4899" },
];

/** The formula's chroma ceiling per unit of lightness: the shipped dark sidebars sit at or under ~0.36. */
export const CUSTOM_CHROMA_PER_L = 0.3;

const KEY = "proto.dark-tune.v1";

/**
 * Khoi's link, /dark-mode/values (Dec 22, 2026): its own saved values and its
 * own defaults, the set Ashwin tuned there (pasted Dec 22). /dark-mode and the
 * main prototype keep DEFAULT_DARK_TUNE until he approves these for them too.
 */
const VALUES_ROUTE = "/dark-mode/values";
const VALUES_KEY = "proto.dark-tune.values.v1";
const VALUES_DEFAULT_LINE =
  '{"darkModeValues":1,"changeAllAtOnce":false,"pageBackground":{"lightnessShift":-0.01,"themeTint":0.25},"allColors":{"lightnessShift":0,"saturationScale":1},"formula":{"on":true,"lightness":0.31},"images":{"dim":true,"opacity":0.3,"hoverRestores":true},"themes":{"highrise":{"lightnessShift":-0.04,"chromaScale":1},"mist":{"lightnessShift":-0.11,"chromaScale":0.65},"sage":{"lightnessShift":-0.15,"chromaScale":0.6},"lavender":{"lightnessShift":-0.12,"chromaScale":0.5},"slate":{"lightnessShift":-0.11,"chromaScale":0.6},"blush":{"lightnessShift":-0.12,"chromaScale":0.5}},"customColors":{"yellow":{"lightnessShift":-0.11,"saturationScale":1},"orange":{"lightnessShift":-0.11,"saturationScale":1},"teal":{"lightnessShift":-0.11,"saturationScale":1},"pink":{"lightnessShift":-0.11,"saturationScale":1}},"overlays":{"tooltips":{"style":"inverted"},"coachmarks":{"style":"inverted"}}}';

let onValuesRoute = false;
let defaults: DarkTune = DEFAULT_DARK_TUNE;
let storeKey = KEY;

/** Whether this is Khoi's link, /dark-mode/values: the tag, tooltip, and coachmark looks apply only here. */
export function onDarkValuesRoute(): boolean {
  load();
  return onValuesRoute;
}

/** The defaults in force: Khoi's set on /dark-mode/values, DEFAULT_DARK_TUNE everywhere else. */
export function darkDefaults(): DarkTune {
  load();
  return defaults;
}

let state: DarkTune = DEFAULT_DARK_TUNE;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  onValuesRoute = window.location.pathname.startsWith(VALUES_ROUTE);
  if (onValuesRoute) {
    defaults = { ...DEFAULT_DARK_TUNE, ...parseDarkValues(VALUES_DEFAULT_LINE) };
    storeKey = VALUES_KEY;
  }
  state = defaults;
  try {
    const raw = window.localStorage.getItem(storeKey);
    if (!raw) return;
    const p = JSON.parse(raw) as Partial<DarkTune>;
    // Dec 21, 2026: the overlay default moved 24% → 30%; a saved 24 was the old default, not a choice.
    if (p.imageDimAmount === 24) p.imageDimAmount = DEFAULT_DARK_TUNE.imageDimAmount;
    state = { ...defaults, ...p, bands: { ...defaults.bands, ...(p.bands ?? {}) }, themes: { ...(p.themes ?? defaults.themes) }, customs: { ...(p.customs ?? defaults.customs) } };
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
    window.localStorage.setItem(storeKey, JSON.stringify(state));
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
  setDarkTune({ navOn: d.navOn, navL: d.navL, navC: d.navC, navMaxL: d.navMaxL, bands: d.bands, mode: d.mode, themes: d.themes });
}

export function setThemeTune(id: string, patch: Partial<BandTune>) {
  const s = getDarkTune();
  setDarkTune({ themes: { ...s.themes, [id]: { ...NEUTRAL_BAND, ...s.themes[id], ...patch } } });
}

export function setCustomTune(band: HueBand, patch: Partial<BandTune>) {
  const s = getDarkTune();
  setDarkTune({ customs: { ...s.customs, [band]: { ...NEUTRAL_BAND, ...s.customs[band], ...patch } } });
}

export function resetCustomTune(band: HueBand) {
  const rest = { ...getDarkTune().customs };
  const d = darkDefaults().customs[band];
  if (d) rest[band] = d;
  else delete rest[band];
  setDarkTune({ customs: rest });
}

export function resetThemeTune(id: string) {
  const rest = { ...getDarkTune().themes };
  const d = darkDefaults().themes[id];
  if (d) rest[id] = d;
  else delete rest[id];
  setDarkTune({ themes: rest });
}

/** Puts back everything the dark values panel sets: formula, per-theme values, image overlay. */
export function resetDarkValues() {
  const d = darkDefaults();
  setDarkTune({ canvasL: d.canvasL, canvasTint: d.canvasTint, mode: d.mode, navL: d.navL, navC: d.navC, customs: d.customs, formulaOn: d.formulaOn, formulaL: d.formulaL, themes: d.themes, imageDim: d.imageDim, imageDimAmount: d.imageDimAmount, imageHoverRestore: d.imageHoverRestore, tagStyle: d.tagStyle, tagTint: d.tagTint, tipStyle: d.tipStyle, coachStyle: d.coachStyle });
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
export function tuneDarkSurface(hex: string, t: DarkTune = getDarkTune(), presetId?: string | null, custom = false): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  // "each": a theme takes its own values, a custom color its family's; nothing else moves it.
  if (t.mode === "each") {
    const band = custom ? hueBandOf(hex) : null;
    const own = custom ? ((band ? t.customs[band] : undefined) ?? CUSTOM_DARK_TUNE) : presetId ? t.themes[presetId] : undefined;
    if (!t.navOn || !own || (own.l === 0 && own.c === 100)) return hex;
    const [L, C, H] = hexToOklch(hex.toLowerCase());
    const l = Math.max(0, Math.min(1, L + own.l / 100));
    // A custom color's chroma stays under the formula's ceiling at its new lightness (Dec 23, 2026).
    const c = Math.max(0, C * (own.c / 100));
    return oklchToHex(l, custom ? Math.min(c, CUSTOM_CHROMA_PER_L * l) : c, H);
  }
  if (!navTuneActive(t)) return hex;
  const [L, C, H] = hexToOklch(hex.toLowerCase());
  const band = hueBandOf(hex);
  const bt = band ? t.bands[band] : NEUTRAL_BAND;
  const l = Math.min(t.navMaxL / 100, Math.max(0, Math.min(1, L + (t.navL + bt.l) / 100)));
  const c = Math.max(0, C * (t.navC / 100) * (bt.c / 100));
  return oklchToHex(l, c, H);
}

/** Chroma the canvas takes at full tint, as a share of the sidebar's (capped): tint 50% on Mist ≈ 0.015. */
const CANVAS_CHROMA_SHARE = 0.5;
const CANVAS_CHROMA_MAX = 0.04;

/**
 * The dark page planes for a sidebar color (Dec 21, 2026): canvas, card, and
 * raised surfaces keep staging's lightness steps (moved together by canvasL)
 * and take the sidebar's hue at canvasTint. The dark top bar wears the canvas.
 */
export function darkPlanes(sidebarHex: string | null | undefined, t: DarkTune = getDarkTune()): DarkPlanes {
  const [, sc, sh] = sidebarHex && /^#[0-9a-f]{6}$/i.test(sidebarHex) ? hexToOklch(sidebarHex.toLowerCase()) : [0, 0, 0];
  const c = Math.min(CANVAS_CHROMA_MAX, sc * CANVAS_CHROMA_SHARE) * (t.canvasTint / 100);
  const move = (hex: string) => {
    const [l] = hexToOklch(hex);
    return oklchToHex(Math.max(0, Math.min(1, l + t.canvasL / 100)), c, sh);
  };
  return { canvas: move(DEFAULT_DARK_PLANES.canvas), surface: move(DEFAULT_DARK_PLANES.surface), raised: move(DEFAULT_DARK_PLANES.raised) };
}

/** The custom color formula: one lightness, the color's hue, chroma capped. */
export function darkFromCustom(hex: string, t: DarkTune = getDarkTune()): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const [, C, H] = hexToOklch(hex.toLowerCase());
  const l = t.formulaL / 100;
  return oklchToHex(l, Math.min(C, CUSTOM_CHROMA_PER_L * l), H);
}

/** Whether the custom color formula paints custom dark navs. */
export const formulaActive = (t: DarkTune) => t.navOn && t.formulaOn;

/** Every value Khoi's page sets (formula, per-theme, image dimming), as one line to paste back with importDarkValues. */
export function exportDarkValues(t: DarkTune, rows: { id: string; hex: string }[]): string {
  return JSON.stringify({
    darkModeValues: 1,
    changeAllAtOnce: t.mode === "all",
    pageBackground: { lightnessShift: t.canvasL / 100, themeTint: t.canvasTint / 100 },
    allColors: { lightnessShift: t.navL / 100, saturationScale: t.navC / 100 },
    customColors: Object.fromEntries(CUSTOM_FAMILIES.map(({ band }) => { const v = t.customs[band] ?? CUSTOM_DARK_TUNE; return [band, { lightnessShift: v.l / 100, saturationScale: v.c / 100 }]; })),
    formula: { on: t.formulaOn, lightness: t.formulaL / 100, chromaMax: `${CUSTOM_CHROMA_PER_L} × lightness`, hue: "kept" },
    images: { dim: t.imageDim, opacity: t.imageDimAmount / 100, hoverRestores: t.imageHoverRestore },
    overlays: { tags: { style: t.tagStyle, tint: t.tagTint / 100 }, tooltips: { style: t.tipStyle }, coachmarks: { style: t.coachStyle } },
    themes: Object.fromEntries(
      rows.map(({ id, hex }) => {
        const v = t.themes[id] ?? NEUTRAL_BAND;
        return [id, { lightnessShift: v.l / 100, chromaScale: v.c / 100, hex }];
      }),
    ),
  });
}

/** A line from exportDarkValues as store fields; null when it isn't one. */
export function parseDarkValues(text: string): Partial<DarkTune> | null {
  try {
    const p = JSON.parse(text.trim());
    if (!p || p.darkModeValues !== 1) return null;
    const themes: Record<string, BandTune> = {};
    for (const [id, v] of Object.entries((p.themes ?? {}) as Record<string, { lightnessShift?: number; chromaScale?: number }>)) {
      const l = Math.round((v.lightnessShift ?? 0) * 100);
      const c = Math.round((v.chromaScale ?? 1) * 100);
      if (l !== 0 || c !== 100) themes[id] = { l, c };
    }
    const customs: Partial<Record<HueBand, BandTune>> = {};
    for (const [b, v] of Object.entries((p.customColors ?? {}) as Record<string, { lightnessShift?: number; saturationScale?: number }>)) {
      const l = Math.round((v.lightnessShift ?? 0) * 100);
      const c = Math.round((v.saturationScale ?? 1) * 100);
      // Kept even at 0 / 100: a family left out falls back to CUSTOM_DARK_TUNE, not to no change.
      if ((HUE_BANDS as readonly string[]).includes(b)) customs[b as HueBand] = { l, c };
    }
    return {
      ...(typeof p.changeAllAtOnce === "boolean" ? { mode: p.changeAllAtOnce ? ("all" as const) : ("each" as const) } : {}),
      ...(p.allColors ? { navL: Math.round((p.allColors.lightnessShift ?? 0) * 100), navC: Math.round((p.allColors.saturationScale ?? 1) * 100) } : {}),
      customs,
      ...(p.pageBackground
        ? { canvasL: Math.round((p.pageBackground.lightnessShift ?? 0) * 100), canvasTint: Math.round((p.pageBackground.themeTint ?? DEFAULT_DARK_TUNE.canvasTint / 100) * 100) }
        : {}),
      formulaOn: p.formula?.on ?? DEFAULT_DARK_TUNE.formulaOn,
      formulaL: typeof p.formula?.lightness === "number" ? Math.round(p.formula.lightness * 100) : DEFAULT_DARK_TUNE.formulaL,
      themes,
      ...(p.images
        ? {
            imageDim: p.images.dim ?? DEFAULT_DARK_TUNE.imageDim,
            imageDimAmount: typeof p.images.opacity === "number" ? Math.round(p.images.opacity * 100) : DEFAULT_DARK_TUNE.imageDimAmount,
            imageHoverRestore: p.images.hoverRestores ?? DEFAULT_DARK_TUNE.imageHoverRestore,
          }
        : {}),
      ...parseOverlays(p.overlays),
    };
  } catch {
    return null;
  }
}

const TAG_STYLES: readonly DarkTagStyle[] = ["subtle", "solid", "outline"];
const TIP_STYLES: readonly DarkTipStyle[] = ["raised", "inverted"];
const COACH_STYLES: readonly DarkCoachStyle[] = ["neutral", "inverted", "theme"];

/** The overlays block of a copied line; only the keys it carries, so an older line leaves them as they are. */
function parseOverlays(o: unknown): Partial<DarkTune> {
  if (!o || typeof o !== "object") return {};
  const v = o as { tags?: { style?: string; tint?: number }; tooltips?: { style?: string }; coachmarks?: { style?: string } };
  const out: Partial<DarkTune> = {};
  if (TAG_STYLES.includes(v.tags?.style as DarkTagStyle)) out.tagStyle = v.tags!.style as DarkTagStyle;
  if (typeof v.tags?.tint === "number") out.tagTint = Math.max(5, Math.min(40, Math.round(v.tags.tint * 100)));
  if (TIP_STYLES.includes(v.tooltips?.style as DarkTipStyle)) out.tipStyle = v.tooltips!.style as DarkTipStyle;
  if (COACH_STYLES.includes(v.coachmarks?.style as DarkCoachStyle)) out.coachStyle = v.coachmarks!.style as DarkCoachStyle;
  return out;
}

/** Applies a line from exportDarkValues. False when it isn't one. */
export function importDarkValues(text: string): boolean {
  const v = parseDarkValues(text);
  if (!v) return false;
  setDarkTune(v);
  return true;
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
