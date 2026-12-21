/**
 * The staging platform theme engine, ported (Dec 18, 2026).
 *
 * A line-for-line port of spm-ts PR #14567 ("platform theme — accent and
 * Light/Dark on every page", branding v2), head b74e8e5e1b:
 *
 *   src/pmd/components/branding/theme/colour.ts         → sRGB + OKLCH helpers
 *   src/pmd/components/branding/theme/highriseRamps.ts  → HighRise 4.2.9 ramps
 *   src/pmd/components/branding/theme/themeTokens.ts    → themeValues()
 *   src/pmd/components/branding/theme/highriseBridge.ts → ramp declarations
 *
 * Kept verbatim on purpose: the prototype's "Staging (OKLCH)" dark engine has
 * to paint what the slot paints (switchyard-theming.version.gohighlevel.site),
 * so a design note made here maps 1:1 onto the code eng ships. Only the
 * prototype glue at the bottom (`stagingDarkPageCss`) is new.
 *
 * How staging builds Dark, in one paragraph: one brand accent in, every
 * HighRise ramp out. Grays become Untitled UI's dark neutrals (#0c111d canvas,
 * #161b26 surface, #1f242f raised). Each colored family keeps its hue but its
 * pale steps (25–300) become OKLCH mixes of that hue into the dark surface, and
 * its deep steps (700–900) flip to the light 400/300/200, so a soft badge
 * (50 behind 700) becomes a dark tint behind a light ink. The accent's 500/600
 * are lifted in OKLCH lightness (hue and chroma kept) until they clear 3:1 on
 * every dark surface. Pages that read the ramps follow without changes.
 */

/* ─── colour.ts ─────────────────────────────────────────────────────────── */

export const WHITE = "#ffffff";
export const BLACK = "#000000";

export const channels = (hex: string): number[] => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
export const toHex = (rgb: number[]): string =>
  `#${rgb
    .map((v) =>
      Math.round(Math.min(255, Math.max(0, v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

/** `from` at `1 - amount`, `to` at `amount` (0 keeps `from`, 1 gives `to`). */
export function mixHex(from: string, to: string, amount: number): string {
  const a = channels(from);
  const b = channels(to);
  return toHex(a.map((v, i) => v + (b[i]! - v) * amount));
}

export function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

/** `colour` moved toward `pole` in small steps until it reads at `target` on `background`. */
export function ensureContrast(colour: string, background: string, target: number, pole: string): string {
  let next = colour;
  for (let step = 0; step < 40 && contrast(next, background) < target; step += 1) next = mixHex(next, pole, 0.08);
  return next;
}

/** `rgb(r g b / a)` for a hex colour, for translucent fills that must follow the theme. */
export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = channels(hex);
  return `rgb(${r} ${g} ${b} / ${Math.round(alpha * 100)}%)`;
}

const LABEL_INK = "#101828";
const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** OKLCH of a hex colour: lightness 0–1, chroma, hue in degrees. */
export function hexToOklch(hex: string): [number, number, number] {
  const [r, g, b] = channels(hex).map((v) => toLinear(v / 255)) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const b2 = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  let hue = (Math.atan2(b2, a) * 180) / Math.PI;
  if (hue < 0) hue += 360;
  return [lightness, Math.hypot(a, b2), hue];
}

function oklchToLinear(lightness: number, chroma: number, hue: number): [number, number, number] {
  const rad = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(rad);
  const b = chroma * Math.sin(rad);
  const l_ = lightness + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = lightness - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = lightness - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** OKLCH as sRGB. Chroma is reduced until the colour fits the gamut; hue and lightness stay. */
export function oklchToHex(lightness: number, chroma: number, hue: number): string {
  const inside = (rgb: number[]) => rgb.every((channel) => channel >= -0.001 && channel <= 1.001);
  let low = 0;
  let high = chroma;
  let rgb = oklchToLinear(lightness, chroma, hue);
  if (!inside(rgb)) {
    for (let pass = 0; pass < 24; pass += 1) {
      const mid = (low + high) / 2;
      rgb = oklchToLinear(lightness, mid, hue);
      if (inside(rgb)) low = mid;
      else high = mid;
    }
    rgb = oklchToLinear(lightness, low, hue);
  }
  return toHex(rgb.map((channel) => fromLinear(Math.min(1, Math.max(0, channel))) * 255));
}

/**
 * `from` at `1 - amount`, `to` at `amount`, in OKLCH. Hue stays with the chromatic colour.
 * Hue blends only when both ends are actually chromatic (a dark surface's faint blue would
 * otherwise drag a copper accent toward magenta at the low weights Dark tints use).
 */
export function oklchMix(from: string, to: string, amount: number): string {
  const [l1, c1, h1] = hexToOklch(from);
  const [l2, c2, h2] = hexToOklch(to);
  const chromatic = 0.04;
  let hue = c2 >= c1 ? h2 : h1;
  if (c1 >= chromatic && c2 >= chromatic) {
    let turn = h2 - h1;
    if (turn > 180) turn -= 360;
    if (turn < -180) turn += 360;
    hue = (h1 + turn * amount + 360) % 360;
  }
  return oklchToHex(l1 + (l2 - l1) * amount, Math.max(0, c1 + (c2 - c1) * amount), hue);
}

/**
 * The same OKLCH hue, lightness raised until the fill reads at 3:1 on every dark surface and a
 * button label still reads at 4.5:1. A colour that already does both is returned unchanged.
 */
export function lightenForDark(accent: string, surfaces: string[]): string {
  const readable = (hex: string) => Math.max(contrast(hex, WHITE), contrast(hex, LABEL_INK)) >= 4.5;
  const visible = (hex: string) => surfaces.every((surface) => contrast(hex, surface) >= 3);
  const start = accent.toLowerCase();
  if (visible(start) && readable(start)) return start;
  const [lightness, chroma, hue] = hexToOklch(start);
  let best = readable(start) ? start : "";
  for (let step = 1; step <= 90; step += 1) {
    const next = oklchToHex(Math.min(0.98, lightness + step * 0.01), chroma, hue);
    if (!readable(next)) continue;
    best = next;
    if (visible(next)) return next;
  }
  return best || start;
}

/* ─── highriseRamps.ts ──────────────────────────────────────────────────── */

export const RAMP_STEPS = [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
export type RampStep = (typeof RAMP_STEPS)[number];
export type Ramp = Record<RampStep, string>;

export const HUED_RAMPS: Readonly<Record<string, readonly string[]>> = Object.freeze({
  success: ["#f6fef9", "#ecfdf3", "#d1fadf", "#a6f4c5", "#6ce9a6", "#32d583", "#12b76a", "#039855", "#027a48", "#05603a", "#054f31"],
  warning: ["#fffcf5", "#fffaeb", "#fef0c7", "#fedf89", "#fec84b", "#fdb022", "#f79009", "#dc6803", "#b54708", "#93370d", "#7a2e0e"],
  error: ["#fffbfa", "#fef3f2", "#fee4e2", "#fecdca", "#fda29b", "#f97066", "#f04438", "#d92d20", "#b42318", "#912018", "#7a271a"],
  moss: ["#fafdf7", "#f5fbee", "#e6f4d7", "#ceeab0", "#acdc79", "#86cb3c", "#669f2a", "#4f7a21", "#3f621a", "#335015", "#2b4212"],
  "green-light": ["#fafef5", "#f3fee7", "#e3fbcc", "#d0f8ab", "#a6ef67", "#85e13a", "#66c61c", "#4ca30d", "#3b7c0f", "#326212", "#2b5314"],
  green: ["#f6fef9", "#edfcf2", "#d3f8df", "#aaf0c4", "#73e2a3", "#3ccb7f", "#16b364", "#099250", "#087443", "#095c37", "#084c2e"],
  teal: ["#f6fefc", "#f0fdf9", "#ccfbef", "#99f6e0", "#5fe9d0", "#2ed3b7", "#15b79e", "#0e9384", "#107569", "#125d56", "#134e48"],
  cyan: ["#f5feff", "#ecfdff", "#cff9fe", "#a5f0fc", "#67e3f9", "#22ccee", "#06aed4", "#088ab2", "#0e7090", "#155b75", "#164c63"],
  "blue-light": ["#f5fbff", "#f0f9ff", "#e0f2fe", "#b9e6fe", "#7cd4fd", "#36bffa", "#0ba5ec", "#0086c9", "#026aa2", "#065986", "#0b4a6f"],
  blue: ["#f5faff", "#eff8ff", "#d1e9ff", "#b2ddff", "#84caff", "#53b1fd", "#2e90fa", "#1570ef", "#175cd3", "#1849a9", "#194185"],
  "blue-dark": ["#f5f8ff", "#eff4ff", "#d1e0ff", "#b2ccff", "#84adff", "#528bff", "#2970ff", "#155eef", "#004eeb", "#0040c1", "#00359e"],
  indigo: ["#f5f8ff", "#eef4ff", "#e0eaff", "#c7d7fe", "#a4bcfd", "#8098f9", "#6172f3", "#444ce7", "#3538cd", "#2d31a6", "#2d3282"],
  violet: ["#fbfaff", "#f5f3ff", "#ece9fe", "#ddd6fe", "#c3b5fd", "#a48afb", "#875bf7", "#7839ee", "#6927da", "#5720b7", "#491c96"],
  purple: ["#fafaff", "#f4f3ff", "#ebe9fe", "#d9d6fe", "#bdb4fe", "#9b8afb", "#7a5af8", "#6938ef", "#5925dc", "#4a1fb8", "#3e1c96"],
  fuchsia: ["#fefaff", "#fdf4ff", "#fbe8ff", "#f6d0fe", "#eeaafd", "#e478fa", "#d444f1", "#ba24d5", "#9f1ab1", "#821890", "#6f1877"],
  pink: ["#fef6fb", "#fdf2fa", "#fce7f6", "#fcceee", "#faa7e0", "#f670c7", "#ee46bc", "#dd2590", "#c11574", "#9e165f", "#851651"],
  rose: ["#fff5f6", "#fff1f3", "#ffe4e8", "#fecdd6", "#fea3b4", "#fd6f8e", "#f63d68", "#e31b54", "#c01048", "#a11043", "#89123e"],
  "orange-dark": ["#fff9f5", "#fff4ed", "#ffe6d5", "#ffd6ae", "#ff9c66", "#ff692e", "#ff4405", "#e62e05", "#bc1b06", "#97180c", "#771a0d"],
  orange: ["#fefaf5", "#fef6ee", "#fdead7", "#f9dbaf", "#f7b27a", "#f38744", "#ef6820", "#e04f16", "#b93815", "#932f19", "#772917"],
  yellow: ["#fefdf0", "#fefbe8", "#fef7c3", "#feee95", "#fde272", "#fac515", "#eaaa08", "#ca8504", "#a15c07", "#854a0e", "#713b12"],
});

export const GRAY_RAMP = ["#fcfcfd", "#f9fafb", "#f2f4f7", "#eaecf0", "#d0d5dd", "#98a2b3", "#667085", "#475467", "#344054", "#1d2939", "#101828"] as const;

/* ─── themeTokens.ts ────────────────────────────────────────────────────── */

export const SHIPPED_ACCENT = "#155eef";

const ramp = (values: readonly string[]): Ramp => Object.fromEntries(RAMP_STEPS.map((step, index) => [step, values[index]])) as Ramp;

/** The neutral ramp in Dark, darkest (25) to lightest (900): the order the light ramp is read in. */
export const DARK_GRAY_RAMP: Ramp = ramp([
  "#1a1f2a",
  "#1d222d",
  "#232834",
  "#2c313d",
  "#3b404c",
  // 400–600 carry hints and placeholders on the surface: kept at 4:1 and up on #161b26.
  "#7a7d86",
  "#94979e",
  "#a9acb3",
  "#cecfd2",
  "#e4e5e7",
  "#f5f5f6",
]);

/** Neutral planes in Dark: canvas behind the panel, then the panel/card surface (HighRise base-white). */
export const DARK_CANVAS = "#0c111d";
export const DARK_SURFACE = "#161b26";
export const DARK_RAISED = "#1f242f";

/** The dark page planes (Dec 21, 2026): staging's three by default; the dark values can move and tint them. */
export interface DarkPlanes {
  canvas: string;
  surface: string;
  raised: string;
}
export const DEFAULT_DARK_PLANES: DarkPlanes = { canvas: DARK_CANVAS, surface: DARK_SURFACE, raised: DARK_RAISED };

const LIGHTER: [RampStep, number][] = [
  [25, 0.04],
  [50, 0.08],
  [100, 0.16],
  [200, 0.3],
  [300, 0.45],
  [400, 0.65],
  [500, 0.85],
];
const DARKER: [RampStep, number][] = [
  [700, 0.85],
  [800, 0.7],
  [900, 0.55],
];

/** The accent deepened until white text on it reads at 4.5:1 (HighRise buttons are white on 600). */
export function buttonSafe(accent: string): string {
  return ensureContrast(accent.toLowerCase(), WHITE, 4.5, BLACK);
}

const TINT_SUBTITLE_INK = "#667085";

/** The 25–900 scale HighRise reads as `--primary-*`, with the accent at 600. Steps move in OKLCH so the hue stays. */
export function accentScale(accent: string): Ramp {
  const base = buttonSafe(accent);
  const scale = { 600: base } as Ramp;
  for (const [step, weight] of LIGHTER) scale[step] = oklchMix(WHITE, base, weight);
  for (const step of [25, 50] as const) scale[step] = ensureContrast(scale[step], TINT_SUBTITLE_INK, 4.5, WHITE);
  for (const [step, weight] of DARKER) scale[step] = oklchMix(BLACK, base, weight);
  return scale;
}

const ON_ACCENT_DARK_INK = "#101828";

/**
 * A light-mode ramp read in Dark: the pale steps (backgrounds) become tints of the hue over the dark
 * surface, 600 stays here (themeValues lifts it when it would not show on the page), and the deep
 * steps (text on tints) turn light.
 */
export function darkRamp(light: Ramp, surfaceBase: string = DARK_SURFACE): Ramp {
  const hue = light[500];
  return {
    25: oklchMix(surfaceBase, hue, 0.08),
    50: oklchMix(surfaceBase, hue, 0.12),
    100: oklchMix(surfaceBase, hue, 0.2),
    200: oklchMix(surfaceBase, hue, 0.32),
    300: oklchMix(surfaceBase, hue, 0.5),
    400: light[400],
    500: light[500],
    600: light[600],
    700: light[400],
    800: light[300],
    900: light[200],
  };
}

export type ThemeMode = "light" | "dark";

export interface ThemeInput {
  /** `#rrggbb`; null or the shipped blue keeps HighLevel's accent. */
  accent: string | null;
  mode: ThemeMode;
  /** Dark page planes; unset = staging's own (DEFAULT_DARK_PLANES). */
  planes?: DarkPlanes;
}

export interface ThemeValues {
  mode: ThemeMode;
  tokens: Record<string, string>;
  accentRamp: Ramp;
  grayRamp: Ramp;
  huedRamps: Record<string, Ramp>;
  surfaceWhite: string;
}

const hued = (name: string): Ramp => ramp(HUED_RAMPS[name]!);

const SHIPPED_500_ON_WHITE = contrast("#2970ff", WHITE);
const BRAND_500_ON_WHITE = 4.5;

export function readableLightRamp(scale: Ramp, target = BRAND_500_ON_WHITE): Ramp {
  if (contrast(scale[500], WHITE) >= target || contrast(scale[600], WHITE) < target) return scale;
  let low = 0;
  let high = 1;
  for (let pass = 0; pass < 12; pass += 1) {
    const middle = (low + high) / 2;
    if (contrast(oklchMix(scale[500], scale[600], middle), WHITE) >= target) high = middle;
    else low = middle;
  }
  return { ...scale, 500: oklchMix(scale[500], scale[600], high) };
}

export function themeValues({ accent, mode, planes = DEFAULT_DARK_PLANES }: ThemeInput): ThemeValues {
  const dark = mode === "dark";
  const brand = accent && /^#[0-9a-f]{6}$/i.test(accent) ? accent.toLowerCase() : SHIPPED_ACCENT;
  const lightAccent = accentScale(brand);
  const shadedRamp = dark
    ? darkRamp(lightAccent, planes.surface)
    : readableLightRamp(lightAccent, brand === SHIPPED_ACCENT ? SHIPPED_500_ON_WHITE : BRAND_500_ON_WHITE);
  const grayRamp = dark
    ? {
        ...DARK_GRAY_RAMP,
        500: [planes.surface, planes.raised].reduce((next, behind) => ensureContrast(next, behind, 4.5, WHITE), DARK_GRAY_RAMP[500]),
      }
    : ramp(GRAY_RAMP);
  const huedRamps: Record<string, Ramp> = dark ? Object.fromEntries(Object.keys(HUED_RAMPS).map((name) => [name, darkRamp(hued(name), planes.surface)])) : {};
  const state = (name: string) => (dark ? huedRamps[name]! : hued(name));
  const surface = dark ? planes.surface : WHITE;
  const canvas = dark ? planes.canvas : grayRamp[50];
  const raised = dark ? planes.raised : WHITE;
  const pole = dark ? WHITE : BLACK;
  const pageSurfaces = [canvas, surface, raised, grayRamp[50]];
  const accentInk = (scale: Ramp) =>
    [raised, scale[50], scale[100]].reduce((next, behind) => ensureContrast(next, behind, 4.5, WHITE), scale[700]);
  const lightInk = (scale: Ramp): Ramp => {
    const behind = [WHITE, scale[50], grayRamp[100], mixHex(scale[50], scale[100], 0.5)];
    const ink = behind.reduce((next, tint) => ensureContrast(next, tint, 4.5, BLACK), scale[600]);
    return { ...scale, 600: ink, 700: contrast(scale[700], WHITE) >= contrast(ink, WHITE) ? scale[700] : ink };
  };
  const accentRamp: Ramp = dark
    ? {
        ...shadedRamp,
        500: lightenForDark(shadedRamp[500], pageSurfaces),
        600: lightenForDark(shadedRamp[600], pageSurfaces),
        700: accentInk(shadedRamp),
      }
    : lightInk(shadedRamp);
  const hover = grayRamp[100];
  const sunken = grayRamp[50];
  const readableOn = (colour: string, surfaces: string[], target: number) =>
    surfaces.reduce((next, behind) => ensureContrast(next, behind, target, pole), colour);
  const link = readableOn(accentRamp[dark ? 400 : 600], [surface, hover], 4.5);
  const focusRing = readableOn(accentRamp[dark ? 400 : 300], [canvas, surface, raised, sunken], 3);
  const softInk = (scale: Ramp) => ensureContrast(scale[700], scale[50], 4.5, pole);
  const onAccent = contrast(WHITE, accentRamp[600]) >= contrast(ON_ACCENT_DARK_INK, accentRamp[600]) ? WHITE : ON_ACCENT_DARK_INK;
  const success = state("success");
  const warning = state("warning");
  const error = state("error");
  const info = state("blue");
  const accentHover = ensureContrast(accentRamp[dark ? 500 : 700], onAccent, 5, onAccent === WHITE ? BLACK : WHITE);
  const selected = ensureContrast(accentRamp[50], grayRamp[500], 4.5, dark ? BLACK : WHITE);
  const tokens: Record<string, string> = {
    "--hl-accent": accentRamp[600],
    "--hl-accent-hover": accentHover,
    "--hl-accent-soft": accentRamp[50],
    "--hl-accent-soft-ink": softInk(accentRamp),
    "--hl-on-accent": onAccent,
    "--hl-link": link,
    "--hl-focus-ring": focusRing,
    "--hl-surface-canvas": canvas,
    "--hl-surface": surface,
    "--hl-surface-raised": raised,
    "--hl-surface-sunken": sunken,
    "--hl-surface-hover": hover,
    "--hl-surface-selected": selected,
    "--hl-overlay": dark ? withAlpha(BLACK, 0.6) : withAlpha("#101828", 0.6),
    "--hl-text-primary": grayRamp[900],
    "--hl-text-secondary": grayRamp[600],
    "--hl-text-tertiary": grayRamp[500],
    "--hl-text-disabled": grayRamp[400],
    "--hl-text-inverse": dark ? "#101828" : WHITE,
    "--hl-surface-inverse": dark ? "#f5f5f6" : "#101828",
    "--hl-border": grayRamp[300],
    "--hl-border-subtle": grayRamp[200],
    "--hl-border-strong": grayRamp[400],
    "--hl-success": success[600],
    "--hl-success-soft": success[50],
    "--hl-success-ink": softInk(success),
    "--hl-warning": warning[600],
    "--hl-warning-soft": warning[50],
    "--hl-warning-ink": softInk(warning),
    "--hl-error": error[600],
    "--hl-error-soft": error[50],
    "--hl-error-ink": softInk(error),
    "--hl-info": info[600],
    "--hl-info-soft": info[50],
    "--hl-info-ink": softInk(info),
    "--hl-shadow": dark ? withAlpha(BLACK, 0.5) : withAlpha("#101828", 0.08),
    "--hl-scrollbar": dark ? withAlpha(WHITE, 0.22) : withAlpha(BLACK, 0.25),
  };
  return { mode, tokens, accentRamp, grayRamp, huedRamps, surfaceWhite: surface };
}

/* ─── Prototype glue (new) ──────────────────────────────────────────────── */

/**
 * The page tokens, each pointed at the HighRise step it reads in Light
 * (tokens.css `[data-page-theme="light"]`). Staging doesn't hand-pick dark
 * values; it remaps the ramps and lets the same steps resolve dark. So the
 * dark page re-declares the light expressions over the remapped ramps.
 * The three exceptions are the planes staging names outright (canvas, surface)
 * and danger text, which staging draws in `--hl-error-ink`.
 */
const PAGE_FROM_RAMPS: Record<string, string> = {
  "--pg-heading": "var(--hr-gray-900)",
  "--pg-text": "var(--hr-gray-700)",
  "--pg-text-strong": "var(--hr-gray-600)",
  "--pg-muted": "var(--hr-gray-500)",
  "--pg-faint": "var(--hr-gray-400)",
  "--pg-disabled": "var(--hr-gray-300)",
  "--pg-border": "var(--hr-gray-200)",
  "--pg-border-strong": "var(--hr-gray-300)",
  "--pg-card-border": "var(--hr-gray-200)",
  "--pg-head-border": "var(--hr-gray-100)",
  "--pg-row-border": "var(--hr-gray-100)",
  "--pg-row-selected": "var(--hr-primary-25)",
  "--pg-overlay-bg": "var(--hr-gray-900)",
  "--pg-overlay-fg": "var(--hr-gray-200)",
  "--pg-warn-bg": "var(--hr-warning-50)",
  "--pg-warn-border": "var(--hr-warning-300)",
  "--pg-warn-fg": "var(--hr-warning-700)",
  "--pg-warn-icon": "var(--hr-warning-600)",
  "--pg-chart-1": "var(--hr-primary-500)",
  "--pg-chart-2": "var(--hr-teal-600)",
  "--pg-chart-3": "var(--hr-orange-600)",
  "--pg-chart-4": "var(--hr-purple-500)",
  "--pg-chart-5": "var(--hr-pink-600)",
  "--pg-chart-grid": "var(--hr-gray-200)",
  "--pg-status-inquiry-dot": "var(--hr-blue-500)",
  "--pg-status-inquiry-fg": "var(--hr-primary-700)",
  "--pg-status-subscribed-dot": "var(--hr-success-500)",
  "--pg-status-subscribed-fg": "var(--hr-success-700)",
  "--pg-status-paid-fg": "var(--hr-success-700)",
  "--pg-status-paid-border": "var(--hr-success-300)",
  "--pg-status-overdue-fg": "var(--hr-error-700)",
  "--pg-status-overdue-border": "var(--hr-error-300)",
  "--pg-status-sent-fg": "var(--hr-primary-700)",
  "--pg-status-sent-border": "var(--hr-primary-300)",
  "--pg-av-blue-bg": "var(--hr-primary-50)",
  "--pg-av-blue-fg": "var(--hr-primary-700)",
  "--pg-av-pink-bg": "var(--hr-pink-50)",
  "--pg-av-pink-fg": "var(--hr-pink-600)",
  "--pg-av-green-bg": "var(--hr-success-50)",
  "--pg-av-green-fg": "var(--hr-success-600)",
  "--pg-av-orange-bg": "var(--hr-orange-50)",
  "--pg-av-orange-fg": "var(--hr-orange-600)",
  "--pg-av-purple-bg": "var(--hr-purple-50)",
  "--pg-av-purple-fg": "var(--hr-purple-600)",
  "--pg-av-yellow-bg": "var(--hr-warning-50)",
  "--pg-av-yellow-fg": "var(--hr-warning-600)",
  "--pg-av-teal-bg": "var(--hr-teal-50)",
  "--pg-av-teal-fg": "var(--hr-teal-600)",
};

/** HighRise families as this prototype names them (`--hr-<family>-<step>`). Staging's blue-dark is the prototype's primary default. */
const PROTO_FAMILIES = ["success", "warning", "error", "blue", "blue-light", "cyan", "teal", "indigo", "violet", "purple", "fuchsia", "pink", "rose", "orange", "green", "moss", "yellow", "orange-dark", "green-light"];

/**
 * The stylesheet the "Staging (OKLCH)" dark engine writes: staging's ramps and
 * contract tokens, scoped to dark page planes so the nav keeps its own tokens
 * (staging styles the nav separately too, through `--switchyard-*`).
 */
export function stagingDarkPageCss(accent: string | null, planes: DarkPlanes = DEFAULT_DARK_PLANES): string {
  const v = themeValues({ accent, mode: "dark", planes });
  const decl: string[] = [];
  for (const step of RAMP_STEPS) decl.push(`--hr-gray-${step}:${v.grayRamp[step]}`);
  for (const step of RAMP_STEPS) decl.push(`--hr-primary-${step}:${v.accentRamp[step]}`);
  for (const fam of PROTO_FAMILIES) {
    const r = v.huedRamps[fam];
    if (r) for (const step of RAMP_STEPS) decl.push(`--hr-${fam}-${step}:${r[step]}`);
  }
  decl.push(`--hr-base-white:${v.surfaceWhite}`);
  for (const [k, val] of Object.entries(v.tokens)) decl.push(`${k}:${val}`);
  for (const step of RAMP_STEPS) decl.push(`--hl-accent-${step}:${v.accentRamp[step]}`);
  decl.push(`--pg-bg:${v.tokens["--hl-surface-canvas"]}`);
  decl.push(`--pg-surface:${v.surfaceWhite}`);
  decl.push(`--pg-danger:${v.tokens["--hl-error-ink"]}`);
  for (const [k, val] of Object.entries(PAGE_FROM_RAMPS)) decl.push(`${k}:${val}`);
  const body = decl.join(";");
  return [
    `:root[data-dark-engine="staging"] [data-page-theme="dark"]{${body}}`,
    `:root[data-dark-engine="staging"][data-app-theme="dark"]{--app-bg:${v.tokens["--hl-surface-canvas"]};--app-fg:${v.grayRamp[900]};--app-fg-muted:${v.grayRamp[500]}}`,
    `:root[data-dark-engine="staging"] [data-shell-theme="dark"]{--shell-canvas-ring:${v.grayRamp[200]}}`,
    // Dec 21, 2026: the dark top bar wears the content canvas (tinted with it), not its own fixed gray.
    `:root[data-dark-engine="staging"] [data-header-theme="dark"]{--hdr-bg:${planes.surface};--hdr-border:${planes.raised}}`,
  ].join("\n");
}
