/**
 * Agency branding — the contract every branding surface builds on (Nov 18).
 *
 * Phase 1 of the Agency Customizer covers the first four branding items:
 *
 *   1. Logo         light + dark, per sub-account if needed
 *   2. Browser tab  favicon + tab title, per sub-account
 *   3. Brand colours one or two hexes; we derive every shade
 *   4. Chrome       sidebar, sub-account rail and top bar: light, brand or dark
 *
 * Decisions (Ashwin, Nov 18):
 *   - Only an agency on the $497 plan (Agency Pro / `elite`) with edit access
 *     can change it. Sub-accounts never pick; the agency can override per
 *     sub-account.
 *   - The brand colour reaches the chrome only — the rail, sidebar and top bar,
 *     including the buttons that live in them (edit-mode Done, top-bar
 *     controls). The PRIMARY BUTTON ON THE CANVAS IS NOT BRANDED in phase 1.
 *   - Low contrast warns, never auto-fixes. Text colour on a surface is still
 *     picked (white or near-black, whichever reads better) — that is how the
 *     surface works, not a fix — but an accent that fails is left as chosen and
 *     reported.
 *   - "Style together" is the default: one chrome style for all three surfaces.
 *     Unticked, each surface takes its own.
 *   - Light and dark come from one input: keep the hue, move the lightness
 *     (Slack's approach). Brand chrome in dark mode sinks to L ≤ 17%; the
 *     accent lifts to L ≥ 62% so it still reads on a dark surface.
 *
 * Pure module: no React, no DOM. `design/` imports nothing back.
 */

import { hexToOklch, oklchToHex } from "./platform-theme";
import { darkFromCustom, darkPlanes, formulaActive, getDarkTune, tuneDarkSurface, type DarkTune } from "./dark-tune";

/* ---------------------------------------------------------------------- */
/* Types                                                                   */
/* ---------------------------------------------------------------------- */

export type ChromeStyle = "light" | "brand" | "dark" | "custom";

export const CHROME_STYLES: readonly ChromeStyle[] = [
  "light",
  "brand",
  "dark",
  "custom",
];

export const CHROME_STYLE_LABELS: Record<ChromeStyle, string> = {
  light: "Light",
  brand: "Brand",
  dark: "Dark",
  custom: "Custom",
};

export type ChromeSurface = "rail" | "sidebar" | "topbar";

export const CHROME_SURFACES: readonly ChromeSurface[] = [
  "rail",
  "sidebar",
  "topbar",
];

export const CHROME_SURFACE_LABELS: Record<ChromeSurface, string> = {
  rail: "Sub-account rail",
  sidebar: "Sidebar",
  topbar: "Top bar",
};

export interface SurfaceChoice {
  style: ChromeStyle;
  /** Only read when `style === "custom"`. */
  hex?: string;
}

/** Color mode (Nov 19). "system" follows the device. */
export type ThemeModeLayout = "separate" | "shared" | "off";

export type Appearance = "light" | "dark" | "system";
export const APPEARANCES: readonly Appearance[] = ["light", "dark", "system"];
export const APPEARANCE_LABELS: Record<Appearance, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

/** Hand-set colours per mode, from the Custom theme tab or a theme code. */
export type FineKey = "sidebar" | "accent" | "rail" | "topbar";
export type FineTune = Partial<Record<Mode, Partial<Record<FineKey, string>>>>;

export interface BrandingTheme {
  /** Light / dark / follow the device. Chrome only unless proto.modeScope = "app". */
  appearance: Appearance;
  /** One gradient across the rail, sidebar, and top bar. */
  gradient: boolean;
  /** BRAND_FONTS id. Chrome only unless proto.fontScope = "app". */
  font: string;
  /**
   * Exact colours that win over the derived ones, per mode (Nov 19). Empty =
   * everything follows `brand`. Presets from the Nov 19 set carry all six.
   */
  fine: FineTune;
  /** The preset this came from, or null once anything was edited by hand. */
  presetId: string | null;
  /** The brand colour. Drives the ramp, `brand` chrome and the default accent. */
  brand: string;
  /** Optional second colour: selected states, rail ring, chrome buttons. */
  accent: string | null;
  /** True (default): one `chrome` choice for all three surfaces. */
  together: boolean;
  /** The shared choice, used while `together`. */
  chrome: SurfaceChoice;
  /** Per-surface choices, used while `!together`. */
  surfaces: Record<ChromeSurface, SurfaceChoice>;
  /** Extended theme only (Nov 24, 2026). See ThemeExtras. */
  extras?: ThemeExtras;
  /**
   * The Custom theme's own colors (proto themeCustom, Dec 14, 2026), kept even
   * while a preset is picked, so an accidental theme click never loses them.
   */
  custom?: CustomColors;
}

/** Custom theme colors (Dec 14, 2026): hover and selected follow these. */
export interface CustomColors {
  bg: string;
  /** Soft for this color (Dec 14, 2026): the color already in view when Custom opens (a theme's background, or the logo's soft tint); unset = a soft tint of the brand. */
  soft?: string;
  /** The last color picked on the Custom tile (Dec 15, 2026), kept when another theme is picked so the tile's color well still shows it (proto customWellKeep "always"). */
  lastPick?: string;
  /** Unset: worked out from the background. */
  text?: string;
  icon?: string;
  /** The brand (selected row, accent) the custom theme carries. Only a background edit changes it, so opening Custom keeps the current look. */
  brand?: string;
  /** Looks layout (Dec 14, 2026): the color picked in the card, and the look made from it. No look yet = opening Custom changed nothing. */
  base?: string;
  look?: CustomLook;
  /** Separate brand: the Background row was set by hand, so the look no longer drives it. */
  bgSet?: boolean;
  /** Accent set by hand; unset = worked out from the look. */
  accent?: string;
  /** A color was picked here (or came from the logo): only then are Soft and Bold offered. */
  picked?: boolean;
  /**
   * The mode these colors were picked in (Dec 23, 2026); unset = light. One
   * mode is set by hand, the other follows: picked in light, dark mode takes
   * the custom formula (CUSTOM_DARK_TUNE); picked in dark, light mode takes
   * the Soft look of the dark color, as pale as the standard themes.
   */
  authored?: Mode;
}

/** Light mode colors for a custom color picked in dark mode (Dec 23, 2026): its Soft look. */
export function lightFromDarkPick(dark: string): { bg: string; accent: string } {
  return customLook(dark, "soft");
}

/** The looks a custom color offers. Light only for now; "deep" joins with dark mode. */
export type CustomLook = "soft" | "bold";
export const CUSTOM_LOOKS: readonly CustomLook[] = ["soft", "bold"];

/**
 * A look from one color (Dec 14, 2026). Soft: a pale tint of it, with a deep
 * shade as the accent (the logo "calm" theme's formula). Bold: the color
 * itself softened to a mid-tone, with a deep accent. A gray has no hue to borrow,
 * so it stays neutral and takes the platform blue as its accent.
 */
export function customLook(base: string, look: CustomLook): { bg: string; accent: string } {
  const [h, s0, l0] = toHsl(base);
  const grey = s0 < 10;
  const s = Math.min(Math.max(s0, 35), 80);
  const walk = (hh: number, ss: number, l: number, dir: number, ok: (x: string) => boolean) => {
    let x = fromHsl(hh, ss, l);
    for (let i = 0; i < 100 && !ok(x) && l > 2 && l < 98; i++) { l += dir; x = fromHsl(hh, ss, l); }
    return x;
  };
  if (look === "soft") {
    const bg = grey ? fromHsl(h, Math.min(s0, 6), 97) : fromHsl(h, Math.min(s, 65), 94);
    const accent = grey ? "#155EEF" : walk(h, Math.min(Math.max(s, 30), 75), 38, -1, (x) => contrast(x, mix(x, bg, 0.12)) >= 4.5);
    return { bg, accent };
  }
  // Bold (Dec 14, 2026): softer than the color itself but deeper than Soft,
  // never dark, so it never reads as a dark mode. A dark sidebar is a
  // color picked by hand, not a look.
  const bg = grey ? fromHsl(h, Math.min(s0, 8), 90) : fromHsl(h, Math.min(Math.max(s0, 30), 70), Math.max(80, Math.min(l0, 88)));
  const accent = grey ? "#155EEF" : walk(h, Math.min(Math.max(s, 30), 75), 34, -1, (x) => contrast(x, bg) >= 3 && contrast(x, mix(x, bg, 0.12)) >= 4.5);
  return { bg, accent };
}

export interface BrandAssets {
  /** Data URLs (uploads) or public paths. Absent = platform default. */
  logoLight?: string;
  logoDark?: string;
  favicon?: string;
  /** Tab title prefix, e.g. "Acme Marketing" → "Acme Marketing · Contacts". */
  tabTitle?: string;
}

export interface AgencyBranding {
  theme: BrandingTheme;
  assets: BrandAssets;
}

/**
 * What the agency set for ONE sub-account. Per field: anything absent falls
 * through to the agency default. `theme` absent = "Use agency theme".
 */
export interface SubAccountBranding {
  theme?: BrandingTheme;
  assets?: BrandAssets;
}

export interface BrandingState {
  agency: AgencyBranding;
  /**
   * Per sub-account. `theme` here is the account's OWN theme — set when a
   * layout carrying a theme is applied to it, or when it is edited in place —
   * exactly like the account's own nav arrangement. `assets` are per-account
   * logo / favicon / title overrides set on the Settings › Branding page.
   */
  overrides: Record<string, SubAccountBranding>;
  /**
   * Themes carried by layouts (nav templates), keyed by template id (Nov 18).
   *
   * Mirrors how a layout carries an arrangement, with no change to the layout
   * flow: applying a layout copies its theme onto the account
   * (overrides[id].theme); saving an account into a layout ("Save to <layout>"
   * / "Save as new layout") captures the account's theme into it. Absent = the
   * layout carries no theme, and applying it leaves the account's theme alone.
   * The HighLevel default layout never carries one.
   */
  layoutThemes: Record<string, BrandingTheme>;
}

/* ---------------------------------------------------------------------- */
/* Presets                                                                 */
/* ---------------------------------------------------------------------- */

export interface BrandingPreset {
  id: string;
  label: string;
  brand: string;
  accent: string | null;
  chrome: ChromeStyle;
  /** Exact light + dark colours (the Nov 19 set). */
  fine?: FineTune;
}

const fine6 = (
  l: [string, string, string],
  d: [string, string, string],
): FineTune => ({
  light: { sidebar: l[0], accent: l[1], rail: l[2] },
  dark: { sidebar: d[0], accent: d[1], rail: d[2] },
});

/**
 * Preset colours: the rail IS the sidebar (Ashwin, Nov 19). Only a custom
 * theme (fine-tune or a pasted code) gives the rail a colour of its own.
 */
const presetFine = (l: [string, string, string], d: [string, string, string]): FineTune =>
  fine6([l[0], l[1], l[0]], [d[0], d[1], d[0]]);

/** BRAND_FONTS id of the platform font. Up here: presets read it at module load. */
export const DEFAULT_FONT_ID = "inter";

/**
 * The theme set (redone Nov 24). Each theme is a hand-picked pair per mode —
 * sidebar + accent for light, sidebar + accent for dark — not one brand
 * colour pushed through maths, which is what made the first sets read as
 * generated.
 *
 * Two families, the way Slack, Apple, and shadcn each split theirs:
 *
 *   Calm     near-white sidebars with the faintest tint (L 95–97, low
 *            chroma), and a deep accent (the 700–800 step) for the selected
 *            row's text and tint. Quiet enough to live with all day.
 *   Bold     the sidebar IS the colour — deep, saturated, Slack-style — with
 *            white ink, and a light, clean accent for the indicators.
 *
 * Dark mode is never an inversion: every theme gets its own tinted dark
 * sidebar and a lifted accent that clears 3:1 on it. Dec 11, 2026: lifted
 * from L 6–13 to HSL L 19–25 with real saturation, so the sidebar stays
 * clearly apart from the dark canvas (#15151a), at least 1.3:1.
 *
 * Rail = sidebar on every preset (Ashwin, Nov 19).
 */
export const BRANDING_PRESETS: readonly BrandingPreset[] = [
  // First two rows (shown before "Show more") mix calm and bold, so the
  // range is visible at a glance. Calm: near-white + deep accent. Bold: the
  // sidebar is the colour, with a light accent.
  { id: "highrise", label: "Default", brand: "#155eef", accent: null, chrome: "light" },
  { id: "mist", label: "Mist", brand: "#1d4f91", accent: "#1d4f91", chrome: "brand",
    fine: presetFine(["#edf3fa", "#1d4f91", ""], ["#162d4b", "#8db6ec", ""]) },
  { id: "plum", label: "Plum", brand: "#3f0e40", accent: "#e1b3e2", chrome: "brand",
    fine: presetFine(["#3f0e40", "#e1b3e2", ""], ["#4b144d", "#e1b3e2", ""]) },
  { id: "sage", label: "Sage", brand: "#2f5d3a", accent: "#2f5d3a", chrome: "brand",
    fine: presetFine(["#eef3ee", "#2f5d3a", ""], ["#1f412b", "#8cc59b", ""]) },
  { id: "midnight", label: "Midnight", brand: "#1c2433", accent: "#86aefc", chrome: "brand",
    fine: presetFine(["#1c2433", "#86aefc", ""], ["#212e45", "#86aefc", ""]) },
  { id: "lavender", label: "Lavender", brand: "#553c9a", accent: "#553c9a", chrome: "brand",
    fine: presetFine(["#f3f0fa", "#553c9a", ""], ["#30255b", "#b8a5f0", ""]) },
  { id: "forest", label: "Forest", brand: "#163a2b", accent: "#86d3ac", chrome: "brand",
    fine: presetFine(["#163a2b", "#86d3ac", ""], ["#1b4633", "#86d3ac", ""]) },
  { id: "slate", label: "Slate", brand: "#1e293b", accent: "#1e293b", chrome: "brand",
    fine: presetFine(["#f1f5f9", "#1e293b", ""], ["#1c2b4f", "#94a3b8", ""]) },
  { id: "zinc", label: "Zinc", brand: "#18181b", accent: "#18181b", chrome: "brand",
    fine: presetFine(["#f4f4f5", "#18181b", ""], ["#35353b", "#d4d4d8", ""]) },
  { id: "blush", label: "Blush", brand: "#9f1239", accent: "#9f1239", chrome: "brand",
    fine: presetFine(["#fbf0f2", "#9f1239", ""], ["#501b28", "#f9a8b8", ""]) },
  { id: "indigo", label: "Indigo", brand: "#24275a", accent: "#a9b4fb", chrome: "brand",
    fine: presetFine(["#24275a", "#a9b4fb", ""], ["#23275d", "#a9b4fb", ""]) },
  { id: "sand", label: "Sand", brand: "#57401f", accent: "#7a4a12", chrome: "brand",
    fine: presetFine(["#f6f2ea", "#7a4a12", ""], ["#41331f", "#e2bd7e", ""]) },
  { id: "lagoon", label: "Lagoon", brand: "#0d3b47", accent: "#79d4e2", chrome: "brand",
    fine: presetFine(["#0d3b47", "#79d4e2", ""], ["#13404e", "#79d4e2", ""]) },
  { id: "apricot", label: "Apricot", brand: "#9a3412", accent: "#9a3412", chrome: "brand",
    fine: presetFine(["#fcf2ea", "#9a3412", ""], ["#4b2916", "#fdba8c", ""]) },
  { id: "oxblood", label: "Oxblood", brand: "#4a1219", accent: "#f2a9b0", chrome: "brand",
    fine: presetFine(["#4a1219", "#f2a9b0", ""], ["#54171e", "#f2a9b0", ""]) },
  { id: "espresso", label: "Espresso", brand: "#2e221b", accent: "#e3c19b", chrome: "brand",
    fine: presetFine(["#2e221b", "#e3c19b", ""], ["#412d1f", "#e3c19b", ""]) },
  { id: "ink", label: "Ink", brand: "#111113", accent: "#e4e4e7", chrome: "brand",
    fine: presetFine(["#111113", "#e4e4e7", ""], ["#32323e", "#e4e4e7", ""]) },
];

export function themeFromPreset(p: BrandingPreset): BrandingTheme {
  return {
    appearance: "light",
    gradient: false,
    font: DEFAULT_FONT_ID,
    fine: p.fine ?? {},
    presetId: p.id,
    brand: p.brand,
    accent: p.accent,
    together: true,
    chrome: { style: p.chrome },
    surfaces: { rail: { style: p.chrome }, sidebar: { style: p.chrome }, topbar: { style: p.chrome } },
  };
}

/** Picking a preset swaps the colours only: color mode, gradient, and font stay. */
export function applyPreset(theme: BrandingTheme, p: BrandingPreset): BrandingTheme {
  return {
    ...themeFromPreset(p),
    appearance: theme.appearance,
    gradient: theme.gradient,
    font: theme.font,
    ...(theme.extras ? { extras: theme.extras } : {}),
  };
}

export const DEFAULT_THEME: BrandingTheme = themeFromPreset(BRANDING_PRESETS[0]!);

export const DEFAULT_BRANDING: BrandingState = {
  agency: { theme: DEFAULT_THEME, assets: {} },
  overrides: {},
  layoutThemes: {},
};

/**
 * Agency-wide save (proto.saveTarget "agency"): the agency theme becomes
 * `theme` and no sub-account keeps a theme of its own.
 */
export function withAgencyTheme(s: BrandingState, theme: BrandingTheme): BrandingState {
  const overrides: Record<string, SubAccountBranding> = {};
  for (const [id, o] of Object.entries(s.overrides)) {
    const { theme: _drop, ...rest } = o;
    void _drop;
    overrides[id] = rest;
  }
  return { ...s, agency: { ...s.agency, theme }, overrides };
}

/** True when a theme is the untouched platform default — apply nothing. */
export function isDefaultTheme(t: BrandingTheme): boolean {
  // Dec 14, 2026: Custom opened but nothing edited yet is still the default
  // look (same brand, no colors of its own), so nothing on screen changes.
  const untouchedCustom = !t.presetId && !!t.custom && !t.custom.text && !t.custom.icon && t.brand === DEFAULT_THEME.brand;
  return (
    (t.presetId === "highrise" || untouchedCustom) &&
    t.together &&
    t.appearance === "light" &&
    !t.gradient &&
    t.font === DEFAULT_FONT_ID &&
    Object.keys(t.fine ?? {}).length === 0
  );
}

/* ---------------------------------------------------------------------- */
/* Prototype-only axes (prototype controls → Branding)                     */
/* ---------------------------------------------------------------------- */

/** The three doors into branding. Settings page is always the home. */
export interface BrandingEntryPoints {
  /** A — Settings › Branding page. */
  settingsPage: boolean;
  /** B — "Customize" side panel over the app (Slack-style, applies instantly). */
  customizePanel: boolean;
  /** C — palette button in nav edit mode. */
  editPalette: boolean;
}

export type CustomizePanelEntry = "agency-menu" | "edit-mode" | "top-bar";
export const CUSTOMIZE_PANEL_ENTRIES: readonly CustomizePanelEntry[] = ["agency-menu", "edit-mode", "top-bar"];
export const CUSTOMIZE_PANEL_ENTRY_LABELS: Record<CustomizePanelEntry, string> = {
  "agency-menu": "Agency menu",
  "edit-mode": "Nav edit mode",
  "top-bar": "Top bar icon",
};

export type BrandingAccess = "edit" | "view";
export const BRANDING_ACCESS_LABELS: Record<BrandingAccess, string> = {
  edit: "Edit access",
  view: "View only",
};

/** Settings page preview: the real app chrome, or a mock inside the page. */
export type BrandingPreviewTarget = "live" | "inline";
export const BRANDING_PREVIEW_TARGET_LABELS: Record<BrandingPreviewTarget, string> = {
  live: "Live app",
  inline: "Inline mock",
};

/** Under `together`, whether the rail sits one step off the sidebar. */
export type RailStep = "step" | "same";
export const RAIL_STEP_LABELS: Record<RailStep, string> = {
  step: "One step off",
  same: "Same as sidebar",
};

/** How brand chrome looks in dark mode. */
export type DarkStrength = "deep" | "tinted";
export const DARK_STRENGTH_LABELS: Record<DarkStrength, string> = {
  deep: "Deep brand",
  tinted: "Tinted neutral",
};

/** What the settings page does with unsaved edits. */
export type UnsavedUi = "bar-and-modal" | "modal";
export const UNSAVED_UI_LABELS: Record<UnsavedUi, string> = {
  "bar-and-modal": "Save bar + leave prompt",
  modal: "Leave prompt only",
};

/** Color mode / font reach: just the chrome (default) or the whole app. */
export type BrandingReach = "chrome" | "app";
export const BRANDING_REACH_LABELS: Record<BrandingReach, string> = {
  chrome: "Sidebar, rail, top bar",
  app: "Whole app",
};

/**
 * Where a saved theme goes (Nov 19). "agency" (default): one theme for the
 * agency and every sub-account under it. "layout": themes ride on layouts,
 * the Nov 18 behaviour.
 */
export type BrandingSaveTarget = "agency" | "layout";
export const BRANDING_SAVE_TARGET_LABELS: Record<BrandingSaveTarget, string> = {
  agency: "Agency-wide",
  layout: "With layouts",
};

/** What the nav's Edit pill does (Nov 19). */
export type EditEntry = "direct" | "speed-dial";
export const EDIT_ENTRY_LABELS: Record<EditEntry, string> = {
  direct: "Straight to edit mode",
  "speed-dial": "Speed dial",
};

/** How the speed dial's options look (Nov 19). */
export type SpeedDialStyle = "buttons" | "menu";
export const SPEED_DIAL_STYLE_LABELS: Record<SpeedDialStyle, string> = {
  buttons: "Stacked buttons",
  menu: "Dropdown menu",
};

export type SpeedDialDir = "auto" | "above" | "below";
export const SPEED_DIAL_DIR_LABELS: Record<SpeedDialDir, string> = {
  auto: "Above if room",
  above: "Always above",
  below: "Always below",
};

/** The Edit pill's label. "auto" = the existing rule (Edit / Edit nav). */
export type EditLabel = "auto" | "edit" | "edit-nav" | "edit-layout" | "customize" | "customize-nav" | "personalize";
export const EDIT_LABELS: readonly EditLabel[] = ["auto", "edit", "edit-nav", "edit-layout", "customize", "customize-nav", "personalize"];
export const EDIT_LABEL_TEXT: Record<EditLabel, string> = {
  auto: "Auto",
  edit: "Edit",
  "edit-nav": "Edit nav",
  "edit-layout": "Edit layout",
  customize: "Customize",
  "customize-nav": "Customize nav",
  personalize: "Personalize",
};

/** Where "Customize theme" goes (Nov 19). */
export type CustomizeTarget = "modal" | "popover" | "panel" | "white-label-section" | "branding-tab" | "settings-page";
export const CUSTOMIZE_TARGETS: readonly CustomizeTarget[] = ["modal", "popover", "panel", "white-label-section", "branding-tab", "settings-page"];
export const CUSTOMIZE_TARGET_LABELS: Record<CustomizeTarget, string> = {
  modal: "Modal",
  popover: "Popover beside button",
  panel: "Side panel",
  "white-label-section": "White label section",
  "branding-tab": "Tab beside White label",
  "settings-page": "Settings › Branding",
};

/** The modal's way out to White label (Nov 19). */
export type MoreOptionsLabel = "logo-css" | "more-options" | "white-label";
export const MORE_OPTIONS_LABELS: Record<MoreOptionsLabel, string> = {
  "logo-css": "Logo, CSS, and more",
  "more-options": "More options",
  "white-label": "White label settings",
};

/**
 * How many themes agencies get (Nov 24, 2026, Ashwin).
 *
 *  minimal  The default. 6–8 light themes — up to 2 built from the agency's
 *           logo, the rest curated — and nothing else: no light / dark /
 *           system mode, no font, no window gradient. Custom theme stays.
 *  full     Every preset, color mode, font, and gradient.
 */
/**
 * The White label section's footer-left control (Nov 24, 2026, Ashwin).
 *  toggle  The default. A "Customizations" switch: off previews the default
 *          theme without saving, on brings your edits back.
 *  button  "Reset to default", as before.
 */
export type ResetControl = "toggle" | "button";
export const RESET_CONTROL_LABELS: Record<ResetControl, string> = {
  toggle: "Preview toggle",
  button: "Reset button",
};

/**
 * Full logo guidelines (Nov 24, 2026, Ashwin): do's and don'ts.
 *  logoGuide            White label / Business profile: the "Logo
 *                       guidelines" button opens a modal or an accordion.
 *  onboardingLogoGuide  Onboarding's Logos step: always shown under the Full
 *                       logo row, or behind the same button (modal).
 */
export type LogoGuide = "modal" | "accordion";
export const LOGO_GUIDE_LABELS: Record<LogoGuide, string> = {
  modal: "Modal",
  accordion: "Accordion",
};
export type OnboardingLogoGuide = "accordion" | "split" | "inline" | "below" | "button";
export const ONBOARDING_LOGO_GUIDE_LABELS: Record<OnboardingLogoGuide, string> = {
  accordion: "One accordion",
  split: "Do's and don'ts accordions",
  inline: "Always shown",
  below: "Below both rows",
  button: "Behind a button",
};

/**
 * What a sub-account's logo uploads do to its sidebar (Nov 25, 2026, Ashwin).
 *  update  The default: the full logo, sidebar icon, and avatar show in the
 *          sidebar, rail, and header as soon as they are saved.
 *  keep    Saved on Business profile, but the sidebar stays as it is.
 */
/**
 * A sub-account header once it has a full logo (Nov 25, 2026, Ashwin):
 *  logo  The full logo replaces the name.
 *  both  The default. The full logo, with the name under it, above search.
 *  name  The name only, as text.
 */
export type SubHeaderShows = "logo" | "both" | "name";
export const SUB_HEADER_SHOWS_LABELS: Record<SubHeaderShows, string> = {
  logo: "Logo only",
  both: "Logo and name",
  name: "Name only",
};

/**
 * "Logo and name" arrangement (Nov 25, 2026, Ashwin):
 *  name-top  The name above the logo.
 *  logo-top  The logo above the name (the default, as first built).
 *  side      Side by side; the name truncates, full name on hover.
 */
export type SubHeaderLayout = "name-top" | "logo-top" | "side";
export const SUB_HEADER_LAYOUT_LABELS: Record<SubHeaderLayout, string> = {
  "name-top": "Name above logo",
  "logo-top": "Logo above name",
  side: "Side by side",
};

/**
 * The "We adjusted your logo" message (Nov 25, 2026, Ashwin) — shown when
 * "Fix logo edge cases" changed an upload.
 *  placement  below the row's text, below the whole row (default), or hidden
 *  style      text, tag, info callout (default), success alert, neutral note
 *  fixBadge   a wand badge on the preview's corner (default on)
 *  fixTooltip the message on hover over that badge (default off)
 */
export type FixNotePlacement = "text" | "row" | "none";
export const FIX_NOTE_PLACEMENT_LABELS: Record<FixNotePlacement, string> = {
  text: "Below text",
  row: "Below row",
  none: "Hidden",
};
export type FixNoteStyle = "text" | "tag" | "callout" | "success" | "neutral";
export const FIX_NOTE_STYLE_LABELS: Record<FixNoteStyle, string> = {
  text: "Text",
  tag: "Tag",
  callout: "Callout",
  success: "Success",
  neutral: "Neutral",
};

/**
 * A hairline round uploaded sidebar icons, agency and sub-account (Nov 25,
 * 2026, Ashwin): so a transparent, white, or pale icon keeps its edge.
 */
export type IconEdge = "none" | "gray-50" | "gray-100" | "gray-200";
export const ICON_EDGE_LABELS: Record<IconEdge, string> = {
  none: "None",
  "gray-50": "Gray 50",
  "gray-100": "Gray 100",
  "gray-200": "Gray 200",
};

/**
 * A sample full logo for the sub-account header (Nov 26, 2026, Ashwin), to
 * settle the logo width against real shapes before an upload exists. "off"
 * shows whatever the account really has. Prototype only — goes once the
 * width is locked.
 */
export type TestLogo = "off" | "8x1" | "6x1" | "4x1" | "3x1" | "2x1";
export const TEST_LOGO_LABELS: Record<TestLogo, string> = {
  off: "Off",
  "8x1": "8:1",
  "6x1": "6:1",
  "4x1": "4:1",
  "3x1": "3:1",
  "2x1": "2:1",
};
export const TEST_LOGO_SRC: Record<Exclude<TestLogo, "off">, string> = {
  "8x1": "/test-logo-8x1.svg",
  "6x1": "/test-logo-6x1.svg",
  "4x1": "/test-logo-4x1.svg",
  "3x1": "/test-logo-3x1.svg",
  "2x1": "/test-logo-2x1.svg",
};

/**
 * How wide a full logo is drawn in the sidebar header, agency and
 * sub-account (Nov 26, 2026, Ashwin). "auto" is the earlier rule (same
 * visual weight, 16–28px tall, up to 168px). A number is the box the logo
 * fills: width first, height following the aspect, capped at 40px so a
 * squarer logo stops growing. Once one is picked it becomes the only rule.
 */
export type LogoWidth = "auto" | "120" | "140" | "160" | "180" | "200";
export const LOGO_WIDTH_LABELS: Record<LogoWidth, string> = {
  auto: "Auto",
  "120": "120px",
  "140": "140px",
  "160": "160px",
  "180": "180px",
  "200": "200px",
};
export type WlSections = "open" | "fold" | "accordion";
export const WL_SECTIONS_LABELS: Record<WlSections, string> = {
  open: "All open",
  fold: "Fold others",
  accordion: "Accordions",
};
export type WlNav = "none" | "side" | "tabs";
export const WL_NAV_LABELS: Record<WlNav, string> = { none: "None", side: "Scroll", tabs: "Tabs" };
/** Where a White label section's Save and Cancel sit (Nov 26, 2026). */
/** How the Logo check offers the guidelines once a logo is uploaded (Nov 26, 2026). */
export type CheckGuide = "tooltip" | "button" | "off";
export const CHECK_GUIDE_LABELS: Record<CheckGuide, string> = { tooltip: "Info tooltip", button: "Show guidelines button", off: "Hidden" };
/** Brand assets as cards, or open rows split by dividers (Nov 26, 2026). */
export type AssetFrame = "dividers" | "cards";
export const ASSET_FRAME_LABELS: Record<AssetFrame, string> = { dividers: "Dividers", cards: "Cards" };
/**
 * Brand section layout (Dec 2, 2026): Full logo and Sidebar icon side by
 * side with Sidebar avatar under both, upload tile below or beside each
 * asset's copy; or the older stacked rows.
 */
export type BrandAssetLayout = "pair-below" | "pair-beside" | "stacked";
export const BRAND_ASSET_LAYOUT_LABELS: Record<BrandAssetLayout, string> = {
  "pair-below": "Side by side, upload below",
  "pair-beside": "Side by side, upload beside",
  stacked: "Stacked rows",
};
export type WlSavePlace = "bottom" | "top";
export const WL_SAVE_PLACE_LABELS: Record<WlSavePlace, string> = { bottom: "Bottom of section", top: "Section header" };
/** Height cap under a fixed logo width. */
/**
 * Height cap under a fixed logo width: the original 28px (Nov 26, 2026).
 * The box got wider; the logo must not get taller with it.
 */
export const LOGO_MAX_HEIGHT = 28;

export type SubHeaderLogo = "agency" | "sub";
export const SUB_HEADER_LOGO_LABELS: Record<SubHeaderLogo, string> = {
  agency: "Agency logo",
  sub: "Sub-account logo",
};

/**
 * Branding version (Dec 1, 2026, Ashwin). Simple is phase 1: upload saves
 * at once, no crop, no dark versions, no guidelines, no checks. Agencies
 * on the legacy nav already have logos of every shape (wordmarks, favicons,
 * stacked), so phase 1 must keep those working while new uploads work too.
 * Upload modal (Dec 2, 2026, default) is phase 2, "crop decides": every
 * agency logo upload opens the crop modal, which holds the guidelines and
 * Logo check; the page shows neither. Light only, no dark versions. A square
 * upload to the full logo can go to the sidebar icon instead.
 * Full: crop, light/dark, guidelines, and checks, all on the page.
 */
export type BrandingPhase = "simple" | "modal" | "full";
export const BRANDING_PHASE_LABELS: Record<BrandingPhase, string> = {
  simple: "Simple (phase 1)",
  modal: "Upload modal (phase 2)",
  full: "Full (all features)",
};

/**
 * Where the crop modal shows Logo check in the Upload modal version
 * (Dec 2, 2026). The checks are phrased as the guidelines, so there is no
 * separate guidelines list: a side panel beside the crop (default), a list
 * below it, or an info popover. ("accordion" = below the crop.)
 */
export type ModalGuides = "accordion" | "side" | "popover";
export const MODAL_GUIDES_LABELS: Record<ModalGuides, string> = {
  accordion: "Below the logo",
  side: "Side panel",
  popover: "Info popover",
};
/** Agency full logo in the sidebar header: left or centred (Dec 1, 2026). */
export type AgencyLogoAlign = "left" | "center";
/** Agency full logo height in the sidebar, px. Width follows the aspect. */
export const AGENCY_LOGO_HEIGHTS = [24, 28, 32, 36, 40, 48] as const;
export type AgencyLogoHeight = (typeof AGENCY_LOGO_HEIGHTS)[number];

/**
 * Simple and Upload modal switch the page-level logo features off without
 * losing their settings. Upload modal forces crop on: the modal shows its
 * own guidelines and checks.
 */
export function effectiveBrandingProto(p: BrandingProto): BrandingProto {
  /*
   * Color mode in Themes (Dec 10, 2026): dark versions of the logos, by its own
   * three controls (rectangle, square, sub-account), in every branding version.
   */
  if (p.themeMode ?? true) {
    const base = effectivePhase(p);
    return {
      ...base,
      darkLogosAgency: (p.darkWordmark ?? true) || (p.darkIcon ?? true),
      darkLogosSub: p.darkSubLogos ?? true,
    };
  }
  return effectivePhase(p);
}

function effectivePhase(p: BrandingProto): BrandingProto {
  if (p.brandingPhase === "full") return p;
  if (p.brandingPhase === "modal") {
    return {
      ...p,
      logoCrop: true,
      darkLogosAgency: false,
      darkLogosSub: false,
      logoGuides: false,
      logoChecks: false,
      logoCheckBg: false,
      logoAutoFix: false,
    };
  }
  return {
    ...p,
    logoCrop: false,
    darkLogosAgency: false,
    darkLogosSub: false,
    logoGuides: false,
    logoChecks: false,
    logoCheckBg: false,
    logoAutoFix: false,
  };
}

export type SubLogoUploads = "update" | "keep";
export const SUB_LOGO_UPLOADS_LABELS: Record<SubLogoUploads, string> = {
  update: "Update sidebar",
  keep: "Keep sidebar as is",
};

export type ThemeSet = "minimal" | "full" | "extended" | "advanced";
export const THEME_SET_LABELS: Record<ThemeSet, string> = {
  minimal: "Minimal",
  full: "Full",
  extended: "Extended",
  advanced: "Advanced",
};

/**
 * Advanced (Nov 25, 2026, Ashwin): Minimal until "Advanced options" is
 * pressed, then everything — all themes, color mode, gradient, font, and the
 * Extended fields. They open in place below the button (default) or in a
 * modal, in onboarding, White label, and the theme modals alike.
 */
export type AdvancedOpens = "inline" | "modal";
export const ADVANCED_OPENS_LABELS: Record<AdvancedOpens, string> = {
  inline: "Expand below",
  modal: "Modal",
};

/**
 * Extended theme (Nov 24, 2026, Ashwin): Full, plus finer control of the
 * sidebar rows — font size, text color, icon color, and corner radius. Each
 * is optional; unset keeps the platform's own value. Painted only while the
 * prototype control "Theme options" is Extended.
 */
export interface ThemeExtras {
  /** Row label size, px. */
  fontSize?: number;
  /** Row label color. */
  textColor?: string;
  /** Row icon color. */
  iconColor?: string;
  /** Row corner radius, px. */
  radius?: number;
  /** Hover and selected states (Dec 3, 2026): row background, text, and icon. */
  hoverBg?: string;
  hoverText?: string;
  hoverIcon?: string;
  selectedBg?: string;
  selectedText?: string;
  selectedIcon?: string;
  /** Rail and top bar text and icon (Dec 4, 2026): set automatically to stay readable unless set here. */
  railText?: string;
  railIcon?: string;
  topbarText?: string;
  topbarIcon?: string;
}
export const EXTRA_FONT_SIZES = [13, 14, 15, 16] as const;
export const EXTRA_RADII = [0, 4, 7, 10, 16] as const;

/** Curated light presets for the minimal set, in order. Filled to 8 after logo themes. */
export const MINIMAL_PRESET_IDS = [
  "highrise",
  "mist",
  "sage",
  "lavender",
  "blush",
  "slate",
  "sand",
] as const;
/** 7 themes at all times (Dec 11, 2026): Apricot is out; the 8th slot is the Advanced tile. */
export const MINIMAL_MAX_THEMES = 7;

/**
 * Shape of the sidebar icon's preview on White label, Business profile, and
 * onboarding (Nov 24, 2026, Ashwin): a circle by default, so the icon reads
 * as the account's avatar. Square is the comparison.
 */
export type IconShape = "circle" | "square";
export const ICON_SHAPE_LABELS: Record<IconShape, string> = {
  circle: "Circle",
  square: "Square",
};

export type AvatarStyle = "solid" | "gradient";
export const AVATAR_STYLE_LABELS: Record<AvatarStyle, string> = {
  solid: "Solid color",
  gradient: "Gradient",
};
export type LayoutThemeMode = "separate" | "combined";
export const LAYOUT_THEME_LABELS: Record<LayoutThemeMode, string> = {
  separate: "Separate",
  combined: "Combined",
};
export type CombinedTheme = "edit-card" | "current";
export const COMBINED_THEME_LABELS: Record<CombinedTheme, string> = {
  "edit-card": "Edit card icon",
  current: "As it is now",
};
export type PaletteOpens = "inline" | "door";
export const PALETTE_OPENS_LABELS: Record<PaletteOpens, string> = {
  inline: "Inline in edit mode",
  door: "Customize theme door",
};
export type ApplyScope = "all" | "ask";
export const APPLY_SCOPE_LABELS: Record<ApplyScope, string> = {
  all: "All sub-accounts",
  ask: "Ask: all or selected",
};
export type OnboardingThemeStep = "themes" | "full";
export const ONBOARDING_THEME_STEP_LABELS: Record<OnboardingThemeStep, string> = {
  themes: "Themes only",
  full: "Full controls",
};
export type OnboardingStyle = "stepper" | "split";
export const ONBOARDING_STYLE_LABELS: Record<OnboardingStyle, string> = {
  stepper: "Stepper",
  split: "Split preview",
};
export type IconDisplay = "logo" | "avatar";
export const ICON_DISPLAY_LABELS: Record<IconDisplay, string> = {
  logo: "Uploaded icon",
  avatar: "Avatar",
};
export type PriorLogos = "full" | "none";
export const PRIOR_LOGOS_LABELS: Record<PriorLogos, string> = {
  full: "Full logo only",
  none: "No logos",
};

export interface BrandingProto {
  editEntry: EditEntry;
  speedDialStyle: SpeedDialStyle;
  speedDialDir: SpeedDialDir;
  editLabel: EditLabel;
  customizeTarget: CustomizeTarget;
  moreOptions: MoreOptionsLabel;
  /**
   * White label section / Branding tab: "Save and apply" asks first, since
   * the theme reaches every sub-account (Ashwin, Nov 20). On by default.
   */
  applyConfirm: boolean;
  /**
   * Switchyard onboarding (Nov 20): when the agency owner turns Switchyard on
   * in Agency › Labs, a setup modal walks them through logos and theme.
   * Off by default.
   */
  onboarding: boolean;
  /**
   * Layout and theme (Nov 24): Separate (Edit offers "Edit layout" and
   * "Customize theme") or Combined (one Edit button; the theme lives in the
   * edit session).
   */
  layoutTheme: LayoutThemeMode;
  /** Combined only: the theme on the edit card's colour icon, or where it is today. */
  combinedTheme: CombinedTheme;
  /** Combined + edit card: the colour icon opens inline, or the Customize theme door. */
  paletteOpens: PaletteOpens;
  /** Saving an agency theme: always all sub-accounts, or ask all / selected. */
  applyScope: ApplyScope;
  /** Onboarding's Theme step: just the themes, or every control White label has. */
  onboardingThemeStep: OnboardingThemeStep;
  /** Onboarding's look (Nov 23): step list + preview, or card + big preview. */
  onboardingStyle: OnboardingStyle;
  /**
   * Sidebar icon shows (Nov 24): the uploaded square logo, or always the
   * initials avatar. With no upload it is the avatar either way.
   */
  iconDisplay: IconDisplay;
  /** No square icon: initials on a solid colour from the logo, or a gradient. */
  avatarStyle: AvatarStyle;
  /** Agency sidebar icon preview shape (square by default, like its rail mark). */
  agencyIconShape: IconShape;
  /** Sub-account sidebar icon preview shape (circle, like the rail avatars). */
  subIconShape: IconShape;
  /** Border round uploaded sidebar icons. See IconEdge. */
  iconEdge: IconEdge;
  /** Minimal (6–8 light themes, no mode / font / gradient) or Full. See ThemeSet. */
  themeSet: ThemeSet;
  /** Advanced theme set: options expand below, or open a modal. */
  advancedOpens: AdvancedOpens;
  /** White label footer: preview-default toggle or Reset button. See ResetControl. */
  resetControl: ResetControl;
  /** Settings: Logo guidelines open as a modal or an accordion. See LogoGuide. */
  logoGuide: LogoGuide;
  /** Onboarding: logo guidelines always shown, or behind a button. */
  onboardingLogoGuide: OnboardingLogoGuide;
  /**
   * Logo guidelines (Nov 25, 2026): on (default) shows the do's and don'ts in
   * onboarding and on White label / Business profile; off hides them.
   */
  logoGuides: boolean;
  /**
   * White label sections (Nov 26, 2026): all open, every section but Brand
   * and Theme folded, or every section a full accordion.
   */
  wlSections: WlSections;
  /** White label: a vertical section menu that scrolls to each section. */
  wlNav: WlNav;
  wlSavePlace: WlSavePlace;
  checkGuide: CheckGuide;
  assetFrame: AssetFrame;
  /** See BrandAssetLayout. */
  brandAssetLayout: BrandAssetLayout;
  /** Ideal size line: equal-width roomy empty tiles (default), inside the slot-sized tile, or under the description (Dec 2, 2026). */
  specPlace: "desc" | "below" | "box" | "tile" | "text";
  /**
   * Square logo or initials (Dec 2, 2026): "beside" (default) puts the
   * upload tile, "or", and the initials in one row; "link" shows the
   * initials with "Upload a logo instead"; radio or a segmented
   * control choosing between them in the Square logo card; "auto" shows the
   * initials under the upload until a logo is in; "separate" is the earlier
   * Sidebar avatar section.
   */
  squareChoice: "beside" | "link" | "radio" | "segmented" | "auto" | "separate";
  /** How the initials are edited (Dec 2, 2026). See AvatarEditMode. */
  avatarEdit: "inline" | "pencil" | "preview" | "field";
  /** Red dashed border on a failed logo check: inside the crop stage (default) or outside it (Dec 2, 2026). */
  failBorder: "inside" | "outside";
  /**
   * How a missed logo check looks, since it never blocks saving (Dec 14,
   * 2026): red border and crosses; yellow border and crosses; or
   * yellow border and warning marks (default since Dec 14).
   */
  failTone: "red" | "yellowCross" | "yellowWarn";
  /** Square logo in the rectangle slot (Dec 3, 2026): no callout, both buttons in the footer (default); button inside the callout; or callout + footer buttons. */
  /** simple (Dec 4, 2026, default): no Keep / Use choice; Save logo keeps it as the rectangle logo. */
  squareCallout: "simple" | "none" | "inline" | "footer";
  /** Logo upload fields (Dec 2, 2026): two (rectangle + square, default) or one that the modal sorts. */
  logoFields: "two" | "one";
  /** Logo quality flag mark in the sidebar header (Dec 2, 2026): a dot (default) or a triangle. */
  logoFlagMark: "dot" | "triangle";
  /** The same warning beside the agency sidebar's Settings label (Dec 3, 2026): dot (default) or warning icon. Never dismissed. */
  settingsFlagMark: "dot" | "icon";
  /** Sidebar avatar row: controls below the title (default) or beside it (Dec 2, 2026). */
  avatarPlace: "below" | "beside";
  /** Sub-account avatar initials + colour on Business profile (Nov 27, 2026). Off: hidden. */
  subAvatarEdit: boolean;
  /** Onboarding Back button: in the footer, left (default), or the header (Nov 27, 2026). */
  onboardingBack: "footer" | "header";
  /** Light and dark logo slots, agency (Nov 26, 2026). On by default. */
  darkLogosAgency: boolean;
  /** Light and dark logo slots, sub-accounts. Off by default. */
  darkLogosSub: boolean;
  /** Crop step on upload: Upload opens a crop modal; no drag and drop on the row. */
  logoCrop: boolean;
  /** Simple (phase 1), Upload modal (phase 2, default), or Full. See BrandingPhase. */
  brandingPhase: BrandingPhase;
  /** Upload modal only: where the crop modal shows guidelines (Dec 2, 2026). See ModalGuides. */
  modalGuides: ModalGuides;
  /** Upload modal: a delete button on the logo in the crop modal. Off: Cancel does that job (Dec 2, 2026). */
  cropDelete: boolean;
  /** Agency logo in the sidebar header: left (default) or centred. */
  agencyLogoAlign: AgencyLogoAlign;
  /** Sidebar avatar editor (initials + background) in White label and onboarding. On by default. */
  sidebarAvatar: boolean;
  /**
   * What "centred" centres on (Dec 1, 2026): the whole sidebar, or the
   * header row's free space beside the collapse toggle (default), which
   * reads as centred because the toggle's weight is on the right.
   */
  centerOn: "sidebar" | "row";
  /**
   * Square agency logo (Dec 1, 2026): when the full logo is square or tall,
   * the header already shows it, so the rail's agency tile shows initials
   * instead of the same image again. On by default.
   */
  railInitialsForSquare: boolean;
  /**
   * Agency or sub-account NAME in the sidebar header (Dec 1, 2026). Left
   * (default), centred, or auto: centred when an agency logo is applied,
   * left when not.
   */
  headerNameAlign: AgencyLogoAlign | "auto";
  agencyLogoHeight: AgencyLogoHeight;
  /** Sidebar header left inset for the logo and name (Dec 3, 2026): 0 = flush with search (default), 6 = earlier inset. */
  headerInset: 0 | 6;
  /**
   * Fix logo edge cases ourselves (Nov 25, 2026): light or dark logos get a
   * contrasting plate, logos on their own box get rounded with a hairline,
   * tall logos get a taller row. Off by default.
   */
  logoAutoFix: boolean;
  /**
   * Themes from the logo (Dec 3, 2026). Off (default): theming is decoupled —
   * 8 default themes, no suggestions. On: up to 3 themes built from the
   * logo's main colors lead the list.
   */
  themeFromLogo: boolean;
  /**
   * White label menu (Dec 3, 2026): "grouped" (option) — New navigation
   * (Branding, Theming, Custom CSS and JS), then Brand details, Policies,
   * Domains, then Legacy navigation (Branding, Theming, Custom CSS and JS).
   * "flat" (default) is the current single list.
   */
  wlMenu: "grouped" | "flat";
  /** By navigation layout (Dec 4, 2026): compact = Logos, Themes, Advanced (CSS and JS inside), legacy in one item; full = Branding, Theming, Custom CSS and JS. */
  wlGroupStyle: "compact" | "full";
  /** Compact layout: the Custom theme editor as a tab beside the presets, or inside Advanced (Dec 4, 2026). */
  customThemePlace: "tab" | "advanced";
  /** Compact layout: Legacy navigation as a drawer that expands to its 3 items, or one item that opens all 3 (Dec 4, 2026). */
  legacyMenu: "drawer" | "page";
  /** Compact: Advanced inside Themes behind an "Advanced controls" button, with Custom code its own section (default); or Advanced as its own section holding CSS and JS (Dec 4, 2026). */
  advancedIn: "themes" | "section";
  /** Compact, Advanced in Themes: Custom code in the side menu, or only as a section on the page (Dec 4, 2026). */
  codeInMenu: boolean;
  /** Labs new navigation off (Dec 4, 2026): the By navigation page minus New navigation (default), or the original White label page with its "run on the new navigation" switch. */
  labsOffPage: "grouped" | "original";
  /**
   * What the Labs flag "Customize theming and branding for the new
   * navigation" unlocks (Dec 8, 2026). "all": Logos, Themes, Advanced, and
   * Custom code. "themes": the new navigation alone brings Logos; the flag
   * adds Themes, Advanced, and Custom code.
   */
  navFlagScope?: "all" | "themes";
  /**
   * The Labs flag "Customize theming and branding for the new navigation"
   * (Dec 10, 2026). "hidden" (default): no such flag; the new navigation
   * (Switchyard) on means White label shows the new UI with its submenu
   * straight away, off means the old page. "shown": the flag is in Labs, and
   * with Switchyard on but the flag off, White label is the in-between page
   * with the "run your CSS and JS on the new navigation" switch.
   */
  navBrandingFlag?: "hidden" | "shown";
  /** Advanced › Font size as Small, Medium, and Large ("tshirt", default) or pixel values (Dec 8, 2026). */
  fontSizeStyle?: "tshirt" | "px";
  /** Show the Corner radius dropdown in Advanced (off by default; Dec 8, 2026). */
  showRadius?: boolean;
  /** The top bar keeps the platform's color whatever the theme (default true; Dec 8, 2026). Off: themes and Advanced can color it. */
  topbarFixed?: boolean;
  /** Advanced › Colors up front (Dec 8, 2026): "navRows" Navigation background, then Default, Hover, and Selected rows behind More colors (default, Dec 11, 2026); "two" Navigation background and Primary, hover and selected worked out from them (Dec 11, 2026); "four" Brand, Primary, Selected, and Hover with More colors (default); "rows3" the Default, Hover, and Selected rows with Rail behind a button; "full" every row. */
  colorSet?: "navRows" | "two" | "four" | "fourOnly" | "rows3" | "full";
  /** Advanced's first tab name (Dec 11, 2026): "general" (default), "basic", "style", or "typography". Fonts now; spacing may join later. */
  basicTabName?: "basic" | "style" | "general" | "typography";
  /** With topbarFixed: the top bar joins the page in one card (Dec 11, 2026), off by default. */
  topbarInCanvas?: boolean;
  /** Ask AI docked while the top bar sits in the canvas (Dec 15, 2026): "joined" (default) = touches the canvas, no gap, square corners at the join, one hairline between; "inside" = docks inside the canvas under the top bar and pushes the page in; "gap" = its own card with a gap, as before. */
  aiDockStyle?: "joined" | "inside" | "gap";
  /** Scroll bars app-wide (Dec 15, 2026): "overlay" (default) = native bars hidden, one thin thumb drawn over the content 2px from the right edge; "native" = the browser's own. */
  scrollbars?: "overlay" | "native";
  /** With topbarInCanvas: the gap around the card takes the navigation background color (default, Dec 11, 2026) or stays grey. */
  topbarCanvasGround?: "gray" | "nav";
  /** With topbarInCanvas: the card sits under an 8px gap at the top, like docked Ask AI (default), or reaches the top edge (Dec 11, 2026). */
  topbarCanvasTop?: "gap" | "flush";
  /**
   * With topbarInCanvas (Dec 14, 2026): "bleed" (default) runs the card to the
   * window's right and bottom with only its top-left corner rounded; docked
   * Ask AI then rounds both cards' top corners and runs them to the bottom.
   * "all": every corner rounded, inset on every side.
   */
  topbarCanvasCorners?: "bleed" | "all";
  /** Reaching the top: the bar grows by the sidebar's top inset so its row centers on the sidebar's first row (Dec 14, 2026), on by default. */
  topbarAlignNav?: boolean;
  /**
   * Custom colors in Themes (Dec 14, 2026). "tile" (default): 5 themes and a
   * Custom tile, with Background, Text, Icon, and Window gradient beside them.
   * "dropdown": every theme, then a "Custom colors" disclosure with those in a
   * row. "off": the earlier Advanced Colors tab. Either on-mode drops the
   * Colors tab and Reset colors from Advanced.
   */
  themeCustom?: "tile" | "dropdown" | "off";
  /** Custom tile: the colors column takes space only once Custom is picked, and the tiles resize (default), or the space is always kept (Dec 14, 2026). */
  customSpace?: "resize" | "reserve";
  /** Window gradient, for every theme (Dec 14, 2026): under the themes (default), in Advanced with the fonts, or with the custom colors. */
  /** Dec 15, 2026: "heading" (default) puts it at the right end of the Themes heading row. */
  gradientPlace?: "heading" | "below" | "advanced" | "custom" | "footer";
  /**
   * Dark sidebar (Dec 14, 2026): when the sidebar's text flips to white, the
   * agency avatar tile's colors and initials flip with it (default on). Off:
   * the tile keeps its light-sidebar colors.
   */
  avatarFlip?: boolean;
  /** Selected row on themes (Dec 14, 2026): the "solid" accent itself, with white Text & icons when it is dark enough (default since Dec 14), the platform's "white" plate with gray ink, or the accent "tint". The rail never takes "solid": it falls back to "white". */
  navSelected?: "white" | "tint" | "solid";
  /** When nav Text & icons turn white (Dec 14, 2026): from 3:1 ("white3", default, and 3:1 then passes), or whichever reads better ("best", the earlier rule). */
  inkRule?: InkRule;
  /** Inactive rail avatars on a sidebar with white text (Dec 14, 2026): a white gradient with gray-700 initials (default on), or the gray wash. */
  railAvatarFlip?: boolean;
  /**
   * Inactive sub-account avatars on the rail in dark mode (Dec 23, 2026):
   * "deep" (default) = a dark tile a few steps above the rail, in the theme's
   * hue (gray on a neutral rail), with light gray initials; "white" = the
   * white flip (railAvatarFlip). Every preset and custom color.
   */
  railAvatarDark?: "deep" | "white";
  /** Light mode (Dec 23, 2026): inactive sub-account avatars on the rail are a gray tinted with the theme color, not plain grayscale (default on). */
  railAvatarLightTint?: boolean;
  /** "Themes" and "Custom theme" headings over the two columns of the Custom tile layout (Dec 14, 2026), on by default. */
  themeHeadings?: boolean;
  /** Custom theme layout (Dec 14, 2026): "looks" = a color card with Soft and Bold, then Text & icons and Accent (default); "fields" = Background, Text, and Icon rows (the earlier layout). */
  customLayout?: "looks" | "fields" | "swatches";
  /** Hex codes under the swatch layout's colors (Dec 14, 2026): off by default; the picker shows them. */
  customHex?: boolean;
  /** The swatch layout's look (Dec 15, 2026): "cards" (default: name over a band of color), "cardsInline" (Soft and Bold inside the brand card), "dots" (light dots, Auto as a corner tag), "preview" (a live mini sidebar beside the list), or "tiles" (the earlier round tiles). */
  customSwatchStyle?: "cards" | "cardsInline" | "dots" | "preview" | "tiles";
  /** Where the custom colors live. "inline" (default, Dec 17, 2026) = 6 themes in 3 columns, Custom in a 4th; picking Custom selects it at once and opens Sidebar and Text & icons inside the card, which stays open until another theme is picked; "drill" (Dec 15, 2026) = Custom is a tile that opens a small tray under the themes with Sidebar and Text & icons only, no accent; "tile" = a color well on the Custom tile itself, so the column holds only Sidebar, Text & icons, and Accent; "card" = in the Custom theme column (the swatch styles above); "swatch" (Dec 16, 2026) = the sidebar color only, as a swatch on the Custom card: no dropdown, no text & icons; a rainbow while another theme is picked, the custom color once Custom is. */
  customBrandPicker?: "inline" | "drill" | "tile" | "card" | "swatch";
  /** With customBrandPicker "inline" (Dec 17, 2026): where Sidebar and Text & icons go once Custom is picked. "row" (default, Dec 17, 2026) = side by side under the Custom card; "stack" = one below the other under it, the theme rows 20% taller so all fits in 2 rows. */
  /** "card" (default, Dec 18, 2026): one Custom card that grows down over both rows, with Sidebar and Text & icons side by side inside it; the 4 columns are equal. "row"/"stack": the Custom card stays 1 row, the 2 colors sit under it. */
  customInlinePlace?: "card" | "stack" | "row";
  /** With customInlinePlace "card": a box around Sidebar and Text & icons inside the Custom card. Off by default (Dec 21, 2026): just the swatch and its name, so the Custom card's border is the only one. */
  customMiniBorder?: boolean;
  /** Contrast help on the custom colors (Dec 18, 2026): the Hard to read mark, the Use suggestion tags, and the picker's readability line and hints. Off by default: the sidebar color drives everything; text color is the user's call, with Auto (white/black by luminance) as the base. */
  customContrastWarn?: boolean;
  /** The Custom card's dot shows the sidebar color once one is set (Dec 17, 2026). Off by default (Dec 18, 2026): it stays a rainbow. */
  customDotColor?: boolean;
  /** With customBrandPicker "inline": a vertical divider between the 6 themes and the Custom column (false, default, Dec 17, 2026). */
  customInlineDivider?: boolean;
  /** With customBrandPicker "inline": a chevron on the Custom card (false, default, Dec 17, 2026). */
  customInlineChevron?: boolean;
  /** With customBrandPicker "inline": the Custom column is 1.5x a theme column (true, default, Dec 17, 2026) so its 2 colors fit; false = equal. */
  customInlineWide?: boolean;
  /** The Custom colors' first name (Dec 17, 2026): "sidebar" (default) = Sidebar; "navBg" = Navigation background; "navBgColor" = Navigation background color. */
  customSidebarLabel?: "sidebar" | "navBg" | "navBgColor";
  /** The window gradient's far end (Dec 15, 2026): "base" (default) = a deeper shade of the sidebar color; "accent" = a shade of the accent (with accentReach "all"). */
  gradientShade?: "base" | "accent";
  /** Custom dropdown (customBrandPicker "drill"): the contrast warning "card" = a warning mark on the Custom card, message on hover (default); "left" = under the 2nd row of themes, left, with the window gradient below ; "right" = under the 2nd row, right, in the window gradient's row; "inside" = in the dropdown under the 2 colors. "outside" is the earlier name for "left". Dec 15, 2026. */
  /** How Custom opens with customBrandPicker "drill" (Dec 15, 2026): "dropdown" (default) floats under the card; "accordion" opens in place under it, one card below the other, and pushes the page down; "modal" opens a dialog. */
  customDrillUi?: "dropdown" | "accordion" | "modal";
  /** With customDrillUi "dropdown": a click outside closes it (true, default, Dec 16, 2026); false keeps it open until the Custom card is clicked again. */
  customDropAwayClose?: boolean;
  customDropWarn?: "card" | "left" | "right" | "inside" | "outside";
  /** With customDropWarn "card": the mark on the Custom card. "tagText" (default, Dec 15, 2026) = icon and "Hard to read" in a tag; "tagIcon" = the icon in a small tag; "icon" = the icon alone; "iconText" = icon and text, no tag. */
  customWarnBadge?: "icon" | "iconText" | "tagIcon" | "tagText";
  /** A fixed, subtle grain over the window gradient (Dec 15, 2026), so it reads less flat. On by default; no user control. */
  gradientGrain?: boolean;
  /** The grain's strength, 0–40 (% opacity of the noise layer). Dec 15, 2026. Unset = the look's default: 4 for "arc", 20 for "soft" (Dec 17, 2026); picking a look resets it. */
  gradientGrainAmount?: number;
  /** The grain's look (Dec 17, 2026): "arc" (default) = fine white and black specks, Arc-like, visible at a glance; "soft" = the earlier gray noise haze. */
  gradientGrainStyle?: "arc" | "soft";
  /** A crisp 1px line on the canvas card's edge while the window gradient is on (Dec 18, 2026): with grain, the soft shadow/lg alone read as a blurry gray strip. "alpha" (default) = rgba(16,24,40,0.14), so it darkens whatever is under it; "gray" = solid #D0D5DD (gray-300, ~15% darker than the #EAECF0 card border); "off" = the shadow only (earlier). */
  gradientCanvasLine?: "alpha" | "gray" | "off";
  /** Accent avatars flip to a deep accent shade with light initials on a dark rail (Dec 15, 2026), like the grayscale tiles do. On by default. */
  railAvatarTintFlip?: boolean;
  /** The Custom tile's color well after another theme is picked (Dec 15, 2026): "always" (default) keeps showing the last picked color, and picking Custom brings it back; "reset" goes back to the plain rainbow. */
  customWellKeep?: "always" | "reset";
  /** Accent avatars' initials (Dec 15, 2026): "fallback" (default) = tinted only at 7:1 or more, else gray 900 or white (black if gray 900 still fails); "tinted" = tinted at 4.5:1; "neutral" = always gray 900 or white. */
  railAvatarInk?: "fallback" | "tinted" | "neutral";
  /** Sidebar row hover (Dec 15, 2026): "shade" = a lighter shade of the theme (default; Default theme gray), with the gradient on too, as a see-through wash; "ink" = the earlier wash of the text color. */
  navHover?: "shade" | "ink";
  /** With the brand picked on the Custom tile: Soft and Bold as a row above Sidebar (Dec 15, 2026). Off by default. */
  customTileLooks?: boolean;
  /** Color cards' Auto tag (Dec 15, 2026): "header" (default, right end of the name row), "band" (bottom right on the color), "bandTop" (top right on the color), or "under" (under the name). */
  customAutoTag?: "band" | "bandTop" | "header" | "under";
  /** Color cards' reset-to-auto × (Dec 15, 2026): "header" (default, right end of the name row), "hover" (there, on hover only), or "band" (on the color). */
  customResetPlace?: "header" | "hover" | "band";
  /** When the custom colors show (Dec 14, 2026): "always" open (default), "hidden" until Custom is picked, or hidden until a "logo" is uploaded, then open. */
  customOpen?: "always" | "hidden" | "logo";
  /** Import and Share for the custom colors, Slack-style (Dec 14, 2026): off by default. */
  customShare?: boolean;
  /** Sub-account avatars on a theme (Dec 14, 2026): "accent", a light accent tile with deep accent initials on every avatar, collapsed or expanded, or "gray", the grayscale treatment (default, Dec 15, 2026). */
  railAvatarTint?: "accent" | "gray";
  /** The selected sub-account tile on the rail (Dec 15, 2026): "white" = a white plate (default), with a gray-200 border when the sidebar is near white; "accent" = the theme's selected fill ringed in the accent. */
  railSelected?: "white" | "accent";
  /** The info icon (with its tooltip) beside Window gradient (Dec 15, 2026). Off by default. */
  gradientInfo?: boolean;
  /** Looks layout: the card's color IS the background ("merged", default), or a Brand color card plus its own Background row ("separate"). */
  customBrand?: "merged" | "separate";
  /** Text and icon as one color ("one", default) or two ("split"). Both layouts. */
  customInk?: "one" | "split";
  /** The custom colors column has a close button (on by default, Dec 14, 2026); it stays open and editable when another theme is picked. */
  customClosable?: boolean;
  /** How Soft and Bold show once a color is picked (Dec 14, 2026): chips under the field ("row", default), swatches inside the field, the color card, or not at all. */
  customLookUi?: "row" | "inField" | "card" | "off";
  /** When Soft and Bold show (Dec 14, 2026): "always" (default), with Soft selected from the start, or once a color is "picked" (the earlier rule). */
  customLookShow?: "always" | "picked";
  /** The Custom theme's Accent field (Dec 14, 2026): shown (default) or hidden, with the accent left automatic. */
  customAccentField?: boolean;
  /** Search and Ask AI borders on themes (Dec 15, 2026): "gray" = gray-300 on light surfaces (default); or, for Ask AI, the top bar's "icon" color, a "soft" half of it, or the earlier faint "line". */
  askAiBorder?: "gray" | "icon" | "soft" | "line";
  /**
   * The top bar's Ask AI button while the chat is open (Dec 14, 2026).
   * "toggle" (default): always there; it closes the chat when the chat is open,
   * and is disabled on Home and while the chat is full screen. "hide": it only
   * shows while the chat is closed.
   */
  askAiOpen?: "toggle" | "hide";
  /** The Custom theme's color field label (Dec 14, 2026): "theme" (Theme color, default), "bg" (Background color), "brand" (Brand color), or "base" (Base color). */
  customColorLabel?: "bg" | "brand" | "theme" | "base";
  /** Automatic Custom theme fields (Text & icons, Accent) (Dec 14, 2026): "live" (default) shows the color in use, with an Auto tag; "placeholder" is the earlier hatched, grayed look. */
  customAutoShow?: "live" | "placeholder";
  /** Picking a theme (Dec 14, 2026): the custom colors follow it, starting from its background ("follow"), or keep what was set ("keep", default Dec 18, 2026, so returning to Custom brings the colors back). */
  customOnTheme?: "follow" | "keep";
  /** A logo's color: prefills Custom ("custom", default) or adds logo themes to the presets ("preset", the earlier way). */
  logoColor?: "custom" | "preset";
  /** What the accent colors on a theme: selected states, buttons, badges, Launchpad, and the gradient's shade ("all", default), or selected states and buttons only ("selected", the earlier way). */
  accentReach?: "all" | "selected";
  /** Floating nav, flat page (Dec 14, 2026, off by default): the nav and rail are one card on the window, and the page has no canvas. */
  navWidget?: boolean;
  /** The floating nav's edge: a hairline ("line", default; a shadow pulled the eye from the page before) or a soft shadow. */
  navWidgetEdge?: "line" | "shadow";
  /** Where the floating nav card keeps an 8px gap from the window (Dec 14, 2026): none, top only, top and left, or top, left, and bottom (default). Corners touching the window go square. */
  navWidgetGap?: "none" | "top" | "topLeft" | "all";
  /** Apply on Themes and Advanced for $97 and $297 agencies (Dec 11, 2026): a lock with "Upgrade to apply" (default) or "Apply". */
  applyLockLabel?: "apply" | "upgrade";
  /** With colorSet "navRows": Primary color beside the navigation background (off by default; Dec 11, 2026). */
  navPrimary?: boolean;
  /** With colorSet "navRows": the rows behind More colors, Default, Hover, and Selected ("3", default) or with Rail and Top bar ("5"). */
  moreRows?: "off" | "3" | "5";
  /** Navigation background (colorSet "navRows", Dec 11, 2026): when anything is hard to read, the fix tag and the message show together, the message beside the field (default) or under it. */
  navWarn?: "beside" | "below";
  /** How the 4 colors sit (Dec 10, 2026): Brand on its own row with Primary, Selected, and Hover in a row below ("stacked", default), or a 2 by 2 grid. */
  fourLayout?: "stacked" | "grid";
  /** Where the contrast warning sits in Colors (Dec 9, 2026): under the 4 colors or brand color (default), top, beside them, or bottom. */
  warnPlace?: "under" | "top" | "beside" | "bottom";
  /** Descriptions under Font, Font size, and Corner radius in Advanced › Basic (off by default; Dec 8, 2026). */
  basicHints?: boolean;
  /** "Only for new navigation" beside the Themes and Advanced headings: hidden (default, Dec 10, 2026), a tag, or text after a dash. */
  newNavMark?: "off" | "tag" | "text";
  /** Where Logos sits in White label (Dec 10, 2026): first in the list (default), after Domains in the top group, or under New navigation. */
  logosPlace?: "first" | "top" | "newNav";
  /**
   * The 8th tile in the theme grid (Dec 11, 2026): empty until Advanced colors
   * are changed, then it fills with them and is the selected theme (on by default).
   */
  advancedSlot?: boolean;
  /** That tile's name: "Advanced" (default) or "Custom". */
  advancedSlotLabel?: "advanced" | "custom";
  /** "Platform-wide … coming soon" in the Themes and Advanced descriptions. */
  comingSoonNote?: boolean;
  /** The legacy navigation part says it will be deprecated: a tag (default), a sentence, or nothing. */
  legacyDeprecation?: "tag" | "text" | "off";
  /** Custom CSS and JS inside Advanced: behind a button (default) or in its own accordion; closed either way. */
  advCodeStyle?: "button" | "accordion";
  /** Copy the legacy CSS and JS into the new navigation's empty fields when the Labs flag turns on. Off by default (Dec 8, 2026): it's a talking point, not shown. */
  copyLegacyCode?: boolean;
  /** Help when a color fails contrast (Dec 8, 2026): "inline" a Use #hex button under the field (default), "flags" a pill with a shades popover, "fix" a Fix colors button in the warning, "both" (flags and fix), or "off". */
  contrastHelp?: "inline" | "flags" | "fix" | "both" | "off";
  /** A warning icon in the "Use" fix tag (Dec 10, 2026; off by default). */
  fixTagIcon?: boolean;
  /** Show contrast ratios next to the plain-English labels ("Easy to read"). Off by default: customers read ratios and AA as a certification claim. */
  showRatio?: boolean;
  /** How the picker marks colors (Dec 8, 2026): diagonal hash on the hard-to-read area (default), dots on it, or dots on the easy-to-read area. */
  pickerArea?: "none" | "cross" | "hash" | "dots" | "reversed";
  /** The color picker's top row (Dec 8, 2026): nothing (default), plain words, or the ratio with an AA badge. */
  pickerHeader?: "none" | "words" | "ratio";
  /**
   * What the picker's hatch measures (Dec 9, 2026). "steady" (default): on a background whose
   * text adjusts on its own, only colors no text can be read on; on a text or icon color, the
   * background as it was when the picker opened. "live": the color it's paired with right now,
   * so the hatch moves when the text adjusts mid-drag.
   */
  pickerHatch?: "steady" | "live";
  /** A Figma-style picker on every color swatch, with the contrast ratio at the top. On by default. */
  contrastPicker?: boolean;
  /** Legacy navigation › Branding (Dec 4, 2026): shown only while the new navigation is off in Labs. Off: never shown. */
  legacyLogoSection: boolean;
  /** Multiple brands (Dec 4, 2026): each brand has its own logos, themes, and custom code on both navigations. Off: only details, domains, and policies. */
  brandsLinked: boolean;
  /** Which brand the sidebar shows: the one being edited, or the default (put back on leaving White label). */
  brandSidebar: "edited" | "default";
  /** Add new brand asks for a name and domain in a modal first. Off: creates an empty brand at once. */
  brandAddModal: boolean;
  /** Set as default and Delete: in a ⋮ menu beside the dropdown (default), or inside the dropdown on each brand row (Dec 4, 2026). */
  brandActions: "menu" | "dropdown";
  /** Custom theme and Item colors in Advanced (Dec 4, 2026): separate tabs, or merged into one Colors tab (one / grid / finetune). See MergedColors. */
  colorMerge: "tabs" | "one" | "grid" | "finetune";
  /** The theme code field (copy or paste a theme). Hidden by default (Dec 4, 2026). */
  themeCode: boolean;
  /** Font picker (Dec 4, 2026): every font, grouped by style (default), or a short list of 8. */
  fontSet: "full" | "short";
  /** Colors tab: the brand color is the sidebar's background (default), or a seed the sidebar is derived from (Dec 4, 2026). */
  brandColorRole: "sidebar" | "seed";
  /** Colors tab: the top bar follows a "Top bar matches sidebar" checkbox (default), or has its own color field like Rail (Dec 4, 2026). */
  topbarControl: "checkbox" | "field";
  /** Advanced theme options (Dec 3, 2026): Basic and More tabs (default), or everything stacked. */
  advancedLayout: "tabs" | "stacked";
  /** Demo: the logo the agency already had on the legacy navigation (Dec 3, 2026). */
  legacyLogo: "none" | "wide" | "square";
  /** Custom theme tab beside Themes (Dec 2, 2026). Off: presets only, no tabs. Picking a branding version resets it (Simple off, Upload modal and Full on). */
  customTheme: boolean;
  /** Where "We adjusted your logo" shows. See FixNotePlacement. */
  fixNotePlacement: FixNotePlacement;
  /** How it looks. See FixNoteStyle. */
  fixNoteStyle: FixNoteStyle;
  /** A wand badge on the adjusted logo's corner. */
  fixBadge: boolean;
  /** The message as a tooltip on that badge. */
  fixTooltip: boolean;
  /** Sub-account logo uploads update the sidebar, or leave it as is. */
  subLogoUploads: SubLogoUploads;
  /**
   * With "Keep sidebar as is": still apply the avatar's initials and colour
   * (on, default), or not — then Business profile hides the avatar editor.
   */
  keepSubAvatar: boolean;
  /** Sub-account header with a full logo: logo, logo + name, or name. */
  subHeaderShows: SubHeaderShows;
  /** "Logo and name": stacked either way, or side by side. */
  subHeaderLayout: SubHeaderLayout;
  /**
   * Which full logo a sub-account header shows (Nov 25, 2026): the AGENCY's
   * uploaded one with the sub-account name under it (default), or the
   * sub-account's own. See SubHeaderLogo.
   */
  subHeaderLogo: SubHeaderLogo;
  /** Sample full logo in the sub-account header. See TestLogo. */
  testLogo: TestLogo;
  /** Full logo width in the sidebar header. See LogoWidth. */
  logoWidth: LogoWidth;
  /**
   * Smart upload checks (Nov 26, 2026, Ashwin): after a full logo upload,
   * a pass/fail checklist drawn with the uploaded file — shape, size,
   * background, light and dark sidebars — in place of the sample "Acme"
   * guidelines. Off by default.
   */
  logoChecks: boolean;
  /**
   * With checks on: a logo that fails dark mode gets a background behind
   * it on dark sidebars automatically (default on). The user can switch it
   * off per logo from the checklist.
   */
  logoCheckBg: boolean;
  /** What the agency had uploaded before Switchyard — sets up the demo. */
  priorLogos: PriorLogos;
  modeScope: BrandingReach;
  /**
   * Light, Dark, and System above the theme grid in Themes (Dec 10, 2026, on by
   * default). Dark paints the rail, sidebar, and top bar in the theme's dark
   * colors, and the canvas follows: light stays white, dark goes dark.
   */
  themeMode?: boolean;
  /** With themeMode on (Dec 10, 2026): a dark version beside the rectangle logo in White label › Logos. */
  darkWordmark?: boolean;
  /** With themeMode on: a dark version beside the square logo in White label › Logos. */
  darkIcon?: boolean;
  /** With themeMode on: dark versions of both logos in the sub-account's Business profile. */
  darkSubLogos?: boolean;
  /**
   * Dark logos (Dec 11, 2026): "auto" (default) shows only the light tile until
   * a light logo exists, then reveals the dark tile with a version made from it,
   * replaceable by upload. "manual": both tiles from the start, upload each.
   */
  darkLogoAuto?: "auto" | "manual";
  /** Light/dark switch in the top bar, right of Ask AI (Dec 10, 2026): agency and sub-accounts ("both", default), one of them, or "none". Needs themeMode. */
  modeSwitchIn?: "both" | "agency" | "sub" | "none";
  /** The top bar switch: a menu with Light, Dark, and System ("menu", default since Dec 21, 2026), or one icon flipping light and dark ("toggle"). */
  modeSwitchStyle?: "toggle" | "menu";
  /** What the agency's top bar switch changes: the agency user's own view ("me", default), or the agency's mode for everyone, after a confirm. */
  agencyModeSwitch?: "me" | "everyone";
  /**
   * Where the light/dark switch sits (Dec 23, 2026): the top bar ("topbar", default),
   * an Appearance row in the avatar menu ("avatar"; the top bar button is hidden), or
   * "both". modeSwitchIn still says which accounts get it; needs themeMode.
   */
  modeSwitchPlace?: "topbar" | "avatar" | "both";
  /**
   * Color mode (Light, Dark, System) in the agency's Themes (Dec 23, 2026; agency only, never in
   * sub-account settings). "separate" (default): its own section with its own save, beside Themes,
   * so mode and theme are saved apart. "shared": a row above the theme grid, saved with the theme.
   * "off": no color mode; users pick from the top bar. Needs themeMode.
   */
  themeModeLayout?: ThemeModeLayout;
  /** The separate mode accordion's heading (Dec 23, 2026): "Color mode" (default) or "Appearance". */
  modeLabel?: "color-mode" | "appearance";
  /**
   * The separate mode accordion's footer (Dec 23, 2026): "footer" (default), Cancel and Save, a pick
   * previews until saved and leaving unsaved asks; "auto", no footer, a pick saves at once, no prompt.
   */
  modeSave?: "footer" | "auto";
  /** The Appearance card (Light, Dark, System) in the sub-account's Business profile (Dec 21, 2026). Off by default: the card does not render. Needs themeMode. */
  profileAppearance?: boolean;
  /** Where the primary color reaches (Dec 10, 2026): canvas buttons and selected states too ("app", default), or the chrome only. */
  primaryReach?: BrandingReach;
  fontScope: BrandingReach;
  saveTarget: BrandingSaveTarget;
  entryPoints: BrandingEntryPoints;
  panelEntry: CustomizePanelEntry;
  access: BrandingAccess;
  previewTarget: BrandingPreviewTarget;
  railStep: RailStep;
  darkStrength: DarkStrength;
  unsavedUi: UnsavedUi;
}

export const DEFAULT_BRANDING_PROTO: BrandingProto = {
  editEntry: "speed-dial",
  speedDialStyle: "menu",
  speedDialDir: "auto",
  editLabel: "customize",
  customizeTarget: "white-label-section",
  moreOptions: "more-options",
  applyConfirm: true,
  // Off by default again (Dec 8, 2026); the toggle turns it on.
  onboarding: false,
  layoutTheme: "separate",
  combinedTheme: "edit-card",
  paletteOpens: "inline",
  applyScope: "all",
  onboardingStyle: "stepper",
  onboardingThemeStep: "themes",
  iconDisplay: "logo",
  avatarStyle: "solid",
  agencyIconShape: "square",
  subIconShape: "circle",
  iconEdge: "gray-50",
  // Advanced by default (Dec 4, 2026); the window gradient still starts off.
  themeSet: "advanced",
  advancedOpens: "inline",
  resetControl: "toggle",
  logoGuide: "accordion",
  onboardingLogoGuide: "accordion",
  subLogoUploads: "keep",
  keepSubAvatar: true,
  logoGuides: true,
  wlSections: "accordion",
  wlNav: "side",
  wlSavePlace: "bottom",
  checkGuide: "button",
  assetFrame: "dividers",
  brandAssetLayout: "pair-below",
  specPlace: "desc",
  squareChoice: "beside",
  avatarEdit: "pencil",
  logoFlagMark: "dot",
  settingsFlagMark: "dot",
  logoFields: "two",
  squareCallout: "simple",
  failBorder: "inside",
  failTone: "yellowWarn",
  avatarPlace: "below",
  subAvatarEdit: false,
  onboardingBack: "footer",
  darkLogosAgency: true,
  darkLogosSub: false,
  logoCrop: true,
  brandingPhase: "modal",
  modalGuides: "side",
  cropDelete: false,
  agencyLogoAlign: "left",
  sidebarAvatar: false, // Hidden by default (Dec 11, 2026): the tile takes the logo or theme color.
  centerOn: "row",
  railInitialsForSquare: true,
  headerNameAlign: "left",
  agencyLogoHeight: 28, // Default 28px (Dec 14, 2026; was 24px from Dec 3).
  headerInset: 0,
  logoAutoFix: false,
  customTheme: false,
  themeFromLogo: true, // Suggested from the logo by default (Dec 7, 2026); the toggle turns it off.
  wlMenu: "grouped", // By navigation is the default (Dec 4, 2026); the flat menu is the option.
  wlGroupStyle: "compact",
  customThemePlace: "advanced",
  legacyMenu: "page", // One item, no submenu (Dec 4, 2026); the drawer is the option.
  advancedIn: "section", // Own section by default (Dec 7, 2026); the button inside Themes is the option.
  codeInMenu: true,
  labsOffPage: "original", // The original page while the new navigation's flag is off (Dec 8, 2026).
  navFlagScope: "all",
  navBrandingFlag: "hidden",
  fontSizeStyle: "tshirt",
  showRadius: false,
  topbarFixed: true, // On by default (Dec 15, 2026): the top bar keeps the platform color.
  colorSet: "navRows", // Navigation background, rows behind More colors (Dec 11, 2026).
  navPrimary: false,
  basicTabName: "general",
  navWarn: "beside",
  applyLockLabel: "upgrade",
  topbarInCanvas: true,
  topbarCanvasGround: "nav",
  topbarCanvasTop: "flush",
  topbarCanvasCorners: "bleed",
  topbarAlignNav: true,
  themeCustom: "tile",
  customSpace: "resize",
  gradientPlace: "below",
  avatarFlip: true,
  navSelected: "white",
  inkRule: "white3",
  railAvatarFlip: true,
  railAvatarDark: "deep",
  railAvatarLightTint: true,
  themeHeadings: true,
  customLayout: "swatches",
  customHex: false,
  customSwatchStyle: "cards",
  customBrandPicker: "inline",
  customInlinePlace: "card",
  customMiniBorder: false,
  customContrastWarn: false,
  customDotColor: false,
  customInlineDivider: false,
  customInlineChevron: false,
  customInlineWide: true,
  customSidebarLabel: "sidebar",
  scrollbars: "overlay",
  aiDockStyle: "joined",
  gradientShade: "base",
  customDrillUi: "dropdown",
  customDropAwayClose: true,
  customDropWarn: "card",
  customWarnBadge: "tagText",
  gradientGrain: true,
  gradientGrainStyle: "arc",
  gradientCanvasLine: "alpha",
  railAvatarTintFlip: true,
  customWellKeep: "always",
  railAvatarInk: "fallback",
  customTileLooks: false,
  customAutoTag: "header",
  customResetPlace: "header",
  customOpen: "always",
  customShare: false,
  railAvatarTint: "gray",
  railSelected: "white",
  gradientInfo: false,
  customBrand: "merged",
  customInk: "one",
  customClosable: true,
  customLookUi: "inField",
  customLookShow: "always",
  customAccentField: true,
  askAiBorder: "gray",
  askAiOpen: "toggle",
  customColorLabel: "theme",
  customAutoShow: "live",
  customOnTheme: "keep",
  navWidget: false,
  navWidgetEdge: "line",
  navWidgetGap: "all",
  logoColor: "custom",
  accentReach: "all",
  moreRows: "3",
  fourLayout: "stacked",
  warnPlace: "under",
  basicHints: false,
  newNavMark: "off",
  logosPlace: "first",
  advancedSlot: true,
  darkLogoAuto: "auto",
  advancedSlotLabel: "advanced",
  comingSoonNote: true,
  legacyDeprecation: "tag",
  advCodeStyle: "button",
  copyLegacyCode: false,
  fixTagIcon: false,
  contrastHelp: "inline", // Fix tag in the field by default again (Dec 10, 2026).
  showRatio: false,
  pickerArea: "none", // No hatch for now (Dec 10, 2026); the marks are options.
  pickerHeader: "none",
  pickerHatch: "steady",
  contrastPicker: true,
  legacyLogoSection: true,
  brandsLinked: true,
  brandSidebar: "edited",
  brandAddModal: false,
  brandActions: "menu",
  colorMerge: "grid",
  themeCode: false,
  fontSet: "short", // The short list by default (Dec 8, 2026); the full list is the option.
  brandColorRole: "sidebar",
  topbarControl: "field",
  advancedLayout: "tabs",
  legacyLogo: "none",
  fixNotePlacement: "row",
  fixNoteStyle: "callout",
  fixBadge: true,
  fixTooltip: false,
  subHeaderShows: "both",
  subHeaderLayout: "logo-top",
  subHeaderLogo: "agency",
  testLogo: "off",
  logoWidth: "180",
  logoChecks: true,
  logoCheckBg: true,
  priorLogos: "none",
  modeScope: "chrome",
  themeMode: true,
  primaryReach: "app",
  darkWordmark: true,
  darkIcon: true,
  darkSubLogos: true,
  modeSwitchIn: "both",
  modeSwitchStyle: "menu",
  agencyModeSwitch: "me",
  modeSwitchPlace: "topbar",
  themeModeLayout: "separate",
  modeLabel: "color-mode",
  modeSave: "footer",
  profileAppearance: false,
  fontScope: "chrome",
  saveTarget: "agency",
  entryPoints: { settingsPage: true, customizePanel: true, editPalette: true },
  panelEntry: "agency-menu",
  access: "edit",
  previewTarget: "live",
  // Same colour as the sidebar by default (Nov 19); "One step off" stays a control.
  railStep: "same",
  darkStrength: "deep",
  unsavedUi: "bar-and-modal",
};

/** Space-separated, for the tuning panel's search. Every branding control carries it. */
export const BRANDING_KEYWORDS =
  "branding brand theme theming palette customize customise logo favicon tab title sidebar rail top bar chrome white label hex preset font typeface gradient appearance dark light system layout save agency edit nav button speed dial fab floating action modal white label customize onboarding setup coachmarks combined separate selective selected sub-accounts scope apply";

/* ---------------------------------------------------------------------- */
/* Colour engine                                                           */
/* ---------------------------------------------------------------------- */

export type Mode = "light" | "dark";

export const isHex = (h: string | null | undefined): h is string =>
  !!h && /^#[0-9a-f]{6}$/i.test(h);

export function normalizeHex(input: string): string | null {
  let v = input.trim();
  if (!v.startsWith("#")) v = "#" + v;
  if (/^#[0-9a-f]{3}$/i.test(v)) v = "#" + v.slice(1).split("").map((c) => c + c).join("");
  return isHex(v) ? v.toLowerCase() : null;
}

const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");

export function toHsl(hex: string): [number, number, number] {
  const [r, g, b] = rgb(hex).map((v) => v / 255) as [number, number, number];
  const M = Math.max(r, g, b), m = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (M + m) / 2;
  if (M !== m) {
    const d = M - m;
    s = l > 0.5 ? d / (2 - M - m) : d / (M + m);
    h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s * 100, l * 100];
}

export function fromHsl(h: number, s: number, l: number): string {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return toHex(f(0) * 255, f(8) * 255, f(4) * 255);
}

function luminance(hex: string): number {
  return rgb(hex)
    .map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
}

export function contrast(a: string, b: string): number {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** `t` of `a` over `b`. */
export function mix(a: string, b: string, t: number): string {
  const A = rgb(a), B = rgb(b);
  return toHex(A[0] * t + B[0] * (1 - t), A[1] * t + B[1] * (1 - t), A[2] * t + B[2] * (1 - t));
}

export const INK = "#101828";
export const WHITE = "#ffffff";

/** White or near-black, whichever reads better on `bg`. */
export const readableOn = (bg: string) => (contrast(WHITE, bg) >= contrast(INK, bg) ? WHITE : INK);

export const isLightSurface = (bg: string) => luminance(bg) > 0.4;
/**
 * Nav ink on a background (Dec 14, 2026, proto inkRule). "white3" (default):
 * white Text & icons once white reaches 3:1, so a mid-dark brand color gets
 * the white ink people expect; "best": whichever of white or dark reads better.
 */
export type InkRule = "white3" | "best";
export const inkOn = (bg: string, rule: InkRule = "white3") => (rule === "white3" && contrast(WHITE, bg) >= 3 ? WHITE : readableOn(bg));
/** The text contrast a surface must reach: 3:1 when white was picked by the "white3" rule, else 4.5:1. */
const textMin = (fg: string, rule: InkRule) => (rule === "white3" && fg.toLowerCase() === WHITE ? 3 : 4.5);

const RAMP_STEPS: readonly [number, number][] = [
  [25, 98], [50, 96], [100, 92], [200, 84], [300, 74], [400, 64],
  [500, 54], [600, 46], [700, 38], [800, 30], [900, 22], [950, 14],
];

/** The brand's shades, 25–950, hue and saturation held. */
export function brandRamp(hex: string): { step: number; hex: string }[] {
  const [h, s] = toHsl(hex);
  return RAMP_STEPS.map(([step, l]) => ({ step, hex: fromHsl(h, Math.max(s, 12), l) }));
}

/* ---------------------------------------------------------------------- */
/* Derivation: theme + mode → tokens per surface                           */
/* ---------------------------------------------------------------------- */

export interface SurfaceTokens {
  /** Selected row icon and secondary ink, when set apart from the selected text (white selected row, Dec 14, 2026). */
  selMuted?: string;
  selSubtle?: string;
  /** Selected row border (Dec 15, 2026): gray-200 when the white plate sits on a near-white sidebar. */
  selRing?: string;
  /** Hand-set text colour (Dec 4, 2026), when there is one: also drives inactive breadcrumbs and Ask AI. */
  ink?: string;
  bg: string;
  fg: string;
  muted: string;
  subtle: string;
  hover: string;
  active: string;
  line: string;
  /** Edit-mode dashed outlines. */
  dash: string;
  /** Selected row. */
  selBg: string;
  selFg: string;
  /** Ring / indicator colour for the selected thing (rail tile, active bar). */
  indicator: string;
  /** Buttons that live on this surface (edit-mode Done, top-bar actions). */
  buttonBg: string;
  buttonFg: string;
  tooltipBg: string;
  tooltipFg: string;
  /** L2 / L3 flyouts and menus that open off this surface. */
  flyBg: string;
  flyLine: string;
}

export interface ContrastIssue {
  surface: ChromeSurface;
  what: "text" | "selected" | "accent";
  ratio: number;
  min: number;
}

export interface DerivedChrome {
  mode: Mode;
  accent: string;
  rail: SurfaceTokens;
  sidebar: SurfaceTokens;
  topbar: SurfaceTokens;
  issues: ContrastIssue[];
  /** CSS gradient for the whole frame, or null when the theme has none. */
  gradient: string | null;
  /** The top bar's half of the gradient: left to right (Dec 4, 2026). */
  gradientX: string | null;
  /** The Default theme with only the gradient on (Dec 15, 2026): a gray gradient, a white selected row, and grayscale avatars. */
  grayLook?: boolean;
}

export interface DeriveOptions {
  railStep: RailStep;
  darkStrength: DarkStrength;
  /** The top bar keeps the platform's own color (Dec 8, 2026, proto topbarFixed). Unset = false (Dec 9, 2026). */
  topbarFixed?: boolean;
  /** Selected row on a light theme (Dec 14, 2026, proto navSelected): "white" plate with the platform's gray ink, or the accent "tint". Unset = tint. */
  selected?: "white" | "tint" | "solid";
  /** Nav ink rule (Dec 14, 2026, proto inkRule). Unset = "white3". */
  ink?: InkRule;
  /** The window gradient ends in a shade of the accent, not a deeper sidebar tone (Dec 14, 2026, proto accentReach "all"). Unset = false. */
  accentGradient?: boolean;
  /** A pure gray window gradient (Dec 15, 2026): the Default theme with the gradient on. */
  grayGradient?: boolean;
  /** Sidebar hover is a lighter shade of the theme (Dec 15, 2026, proto navHover "shade"). Unset = true. */
  hoverShade?: boolean;
  /** Dark nav darkening (Dec 18, 2026). Unset = the live store's value; the nav lab passes its own for before/after. */
  darkTune?: DarkTune;
}

/** The platform's own top bar ground, per mode: what a plain (unthemed) top bar is. */
export const PLAIN_TOPBAR: Record<Mode, string> = { light: "#FFFFFF", dark: "#101828" };

function surfaceBg(choice: SurfaceChoice, brand: string, mode: Mode, darkStrength: DarkStrength): string {
  const [h, s, l] = toHsl(brand);
  switch (choice.style) {
    case "light":
      return mode === "light" ? WHITE : fromHsl(h, Math.min(s, 14), 11);
    case "dark":
      return mode === "light" ? fromHsl(h, Math.min(s, 28), 12) : fromHsl(h, Math.min(s, 22), 7);
    case "brand":
    case "custom": {
      const base = choice.style === "custom" && isHex(choice.hex) ? choice.hex : brand;
      if (mode === "light") return base;
      const [H, S, L] = toHsl(base);
      return darkStrength === "deep"
        ? fromHsl(H, Math.min(S, 48), Math.min(L, 17))
        : fromHsl(H, Math.min(S, 16), 10);
    }
  }
}

/** The accent for a mode: as chosen in light, lifted in dark if it would sink. */
export function accentFor(theme: BrandingTheme, mode: Mode): string {
  let base = isHex(theme.accent) ? theme.accent : theme.brand;
  // A pale brand with no accent: take a deeper shade of it, or the accent
  // would vanish into the brand-coloured sidebar (Nov 19).
  if (!isHex(theme.accent)) {
    const [h, s, l] = toHsl(base);
    if (l > 70) base = fromHsl(h, Math.max(s, 45), 42);
  }
  if (mode === "light") return base;
  const [h, s, l] = toHsl(base);
  return l < 55 ? fromHsl(h, Math.min(s, 90), 62) : base;
}

/**
 * Hover as a lighter shade of the surface's own hue (Dec 15, 2026, proto
 * navHover "shade"). Light: halfway to white, toward the white selected plate;
 * near-white surfaces (the Default theme) step a little darker in their own hue
 * instead, so Default lands on a light gray. Dark: a lift that keeps the hue.
 */
function hoverShade(bg: string): string {
  const [h, s, l] = toHsl(bg);
  if (isLightSurface(bg)) {
    const up = mix(WHITE, bg, 0.5);
    if (contrast(up, bg) >= 1.05) return up;
    return fromHsl(h, s, Math.max(0, l - 4));
  }
  return fromHsl(h, s, Math.min(100, l + 6));
}

function tokensFor(bg: string, accent: string, mode: Mode, selected: "white" | "tint" | "solid" = "tint", ink: InkRule = "white3", forceWhite = false, shade = false): SurfaceTokens {
  const fg = inkOn(bg, ink);
  const light = isLightSurface(bg);
  // Dec 14, 2026 (proto navSelected "white", default): on a light theme the
  // selected row is the platform's own white plate with its gray-900 text and
  // gray-500 icons, like the default theme. A near-white sidebar keeps the
  // tint, or the white plate would vanish into it.
  // forceWhite (Dec 15, 2026): the Default theme with its gray gradient keeps the white plate even on a white top.
  // Dec 15, 2026: the white plate stays on every sidebar color, dark ones
  // included (forceWhite kept for callers); on a near-white sidebar it gets a
  // gray-200 border instead of vanishing.
  void forceWhite;
  const white = selected === "white";
  const nearWhite = contrast(WHITE, bg) < 1.06;
  // On a white/pale surface the selected row is an accent tint; on a coloured or
  // dark one it is a lift of the text colour, so the accent never fights the bg.
  // Dec 14, 2026 (proto navSelected "solid"): the row is filled with the exact
  // accent (the brand color unless one is set). Dark enough for white text
  // (4.5:1) → white Text & icons; otherwise the platform's gray-900 ink. An
  // accent too close to the sidebar falls back to the tint, or the row vanishes.
  const solid = selected === "solid" && contrast(accent, bg) >= 1.3;
  // Always white text on the solid row (Dec 14, 2026). White needs 3:1 under
  // the "white3" ink rule (4.5:1 under "best"); an accent too light for that
  // is walked a shade deeper until white reads, else it stays exact.
  const solidMin = ink === "white3" ? 3 : 4.5;
  const solidFill = (() => {
    if (!solid || contrast(WHITE, accent) >= solidMin) return accent;
    const [h, s, l0] = toHsl(accent);
    for (let l = l0; l > 5; l -= 1) { const c = fromHsl(h, s, l); if (contrast(WHITE, c) >= solidMin) return c; }
    return fromHsl(h, s, 20);
  })();
  const solidDark = solid;
  // A lift toward the ink on a mid-tone color can sink that ink below its own
  // bar (Dec 14, 2026): the plate goes the other way there instead (a shade
  // deeper under white text, a shade lighter under dark text).
  const lift = mix(fg, bg, 0.16);
  const away = mix(fg.toLowerCase() === WHITE ? INK : WHITE, bg, 0.16);
  const liftOk = contrast(fg, lift) >= textMin(fg, ink);
  const selBg = solid ? solidFill : white ? WHITE : light ? mix(accent, bg, 0.12) : liftOk ? lift : away;
  const selFg = solid ? WHITE : white ? "#101828" : light ? accent : fg;
  const [h, s] = toHsl(bg);
  const tooltipBg = mode === "light" ? fromHsl(h, Math.min(s, 30), 13) : fromHsl(h, Math.min(s, 20), 92);
  return {
    bg,
    fg,
    muted: mix(fg, bg, 0.62),
    subtle: mix(fg, bg, 0.45),
    hover: shade ? hoverShade(bg) : mix(fg, bg, 0.08),
    active: mix(fg, bg, 0.13),
    line: mix(fg, bg, 0.1),
    dash: mix(fg, bg, 0.38),
    selBg,
    selFg,
    ...(white ? { selMuted: "#667085", selSubtle: "#98A2B3" } : {}),
    ...(white && nearWhite ? { selRing: "#EAECF0" } : {}),
    ...(solidDark ? { selMuted: WHITE, selSubtle: mix(WHITE, solidFill, 0.72) } : {}),
    indicator: accent,
    buttonBg: accent,
    buttonFg: readableOn(accent),
    tooltipBg,
    tooltipFg: readableOn(tooltipBg),
    // L2 / L3 panels wear the sidebar's own colour (Ashwin, Nov 19).
    flyBg: bg,
    flyLine: mix(fg, bg, 0.14),
  };
}

function choiceFor(theme: BrandingTheme, surface: ChromeSurface): SurfaceChoice {
  return theme.together ? theme.chrome : theme.surfaces[surface];
}

export function deriveChrome(
  theme: BrandingTheme,
  mode: Mode,
  opts: DeriveOptions = { railStep: "step", darkStrength: "deep" },
): DerivedChrome {
  const f = theme.fine?.[mode] ?? {};
  const pick = (k: FineKey) => (isHex(f[k]) ? f[k] : undefined);
  const accent = pick("accent") ?? accentFor(theme, mode);
  // Dec 21, 2026: a custom theme with no dark sidebar picked by hand takes its
  // dark nav from the custom color formula (design/dark-tune.ts).
  const tune = mode === "dark" ? (opts.darkTune ?? getDarkTune()) : null;
  const custom = !!tune && !theme.presetId && !isDefaultTheme(theme);
  const fromFormula = custom && formulaActive(tune);
  const customPick = theme.custom?.bg ?? theme.fine?.light?.sidebar ?? theme.brand;
  // Dec 23, 2026: the dark color keeps the hue and strength of the color that
  // was picked (custom.base), not the pale light sidebar made from it, so a
  // yellow reads as a dark yellow and not as near-black.
  const picked = theme.custom?.base && isHex(theme.custom.base) && (theme.custom.authored ?? "light") === "light" ? theme.custom.base : undefined;
  const bgOf = (k: ChromeSurface) =>
    fromFormula ? darkFromCustom(picked ?? (isHex(theme.fine?.light?.[k]) ? theme.fine!.light![k]! : customPick), tune) : surfaceBg(choiceFor(theme, k), theme.brand, mode, opts.darkStrength);

  let sidebarBg: string, topbarBg: string, railBg: string;
  if (theme.together) {
    // Together: the top bar is the sidebar; the rail follows it unless set.
    sidebarBg = pick("sidebar") ?? bgOf("sidebar");
    topbarBg = sidebarBg;
    railBg = pick("rail") ?? sidebarBg;
    if (!pick("rail") && opts.railStep === "step") {
      const fg = inkOn(railBg, opts.ink);
      // One step toward the text colour: darker on a light rail, lighter on a dark one.
      railBg = isLightSurface(railBg) ? mix(INK, railBg, 0.04) : mix(fg, railBg, 0.06);
    }
  } else {
    sidebarBg = pick("sidebar") ?? bgOf("sidebar");
    topbarBg = pick("topbar") ?? bgOf("topbar");
    railBg = pick("rail") ?? bgOf("rail");
  }

  // Dec 18, 2026: dark nav darkening (design/dark-tune.ts). Every dark nav
  // surface moves in OKLCH by the overall + per-hue controls before any ink,
  // hover, or selected color is derived from it, so those follow the new ground.
  // Then the dark values (Dec 21, 2026): every color together ("all"), or each
  // theme and custom color family on its own ("each").
  // A custom color picked by hand in dark mode (Dec 23, 2026) is painted as picked.
  if (tune) {
    if (!(custom && pick("sidebar"))) sidebarBg = tuneDarkSurface(sidebarBg, tune, theme.presetId, custom);
    if (!(custom && (pick("rail") ?? pick("sidebar")))) railBg = tuneDarkSurface(railBg, tune, theme.presetId, custom);
    if (!(custom && (pick("topbar") ?? (theme.together ? pick("sidebar") : undefined)))) topbarBg = tuneDarkSurface(topbarBg, tune, theme.presetId, custom);
  }

  // Dec 8, 2026: the top bar keeps the platform's color unless proto topbarFixed is off.
  // Dark, staging engine (Dec 21, 2026): the fixed top bar wears the page canvas, tint and all.
  if (opts.topbarFixed ?? false) topbarBg = tune && tune.engine === "staging" ? darkPlanes(sidebarBg, tune).surface : PLAIN_TOPBAR[mode];

  // Hand-set text and icon colours win over the readable defaults (Dec 4, 2026).
  const ex = theme.extras ?? {};
  const own = (t: SurfaceTokens, text?: string, icon?: string): SurfaceTokens =>
    text || icon ? { ...t, ...(text ? { fg: text, ink: text } : {}), ...(icon ? { muted: icon, subtle: icon } : {}) } : t;
  // Solid accent is for the sidebar's rows only (Dec 14, 2026): on the rail it
  // filled the selected avatar's plate and the account switcher's current row,
  // which read as a mess. The rail and top bar keep the white plate.
  const otherSel = opts.selected === "solid" ? "white" : opts.selected;
  const rail = own(tokensFor(railBg, accent, mode, otherSel, opts.ink), ex.railText, ex.railIcon);
  const sidebar = tokensFor(sidebarBg, accent, mode, opts.selected, opts.ink, opts.grayGradient ?? false, opts.hoverShade ?? true);
  const plainTop = opts.topbarFixed ?? false;
  // A plain top bar ignores hand-set top bar ink too: it is the platform's bar.
  const topbar = plainTop ? tokensFor(topbarBg, accent, mode, otherSel, opts.ink) : own(tokensFor(topbarBg, accent, mode, otherSel, opts.ink), ex.topbarText, ex.topbarIcon);

  const issues: ContrastIssue[] = [];
  // Checked as painted (Dec 8, 2026): hand-set item colors count, so a fix clears its warning.
  const sidebarSeen: SurfaceTokens = {
    ...sidebar,
    ...(ex.textColor ? { fg: ex.textColor } : {}),
    ...(ex.selectedBg ? { selBg: ex.selectedBg } : {}),
    ...(ex.selectedText ? { selFg: ex.selectedText } : {}),
  };
  // A plain top bar isn't the agency's to fix, so it never warns.
  const checked = plainTop ? ([["rail", rail], ["sidebar", sidebarSeen]] as const) : ([["rail", rail], ["sidebar", sidebarSeen], ["topbar", topbar]] as const);
  for (const [k, t] of checked) {
    const rule = opts.ink ?? "white3";
    const text = contrast(t.fg, t.bg);
    const tMin = textMin(t.fg, rule);
    if (text < tMin) issues.push({ surface: k, what: "text", ratio: text, min: tMin });
    const sel = contrast(t.selFg, t.selBg);
    const sMin = textMin(t.selFg, rule);
    if (sel < sMin) issues.push({ surface: k, what: "selected", ratio: sel, min: sMin });
    const acc = contrast(accent, t.bg);
    if (acc < 3) issues.push({ surface: k, what: "accent", ratio: acc, min: 3 });
  }
  const gray = opts.grayGradient ?? false;
  // Gray starts a step off white (gray-50), so the white selected row still reads at the top.
  // Dec 23, 2026: in dark the gray look starts from the dark sidebar; the
  // light gray-50 start had painted a light wash behind white nav text.
  const g = theme.gradient ? windowGradient(gray && mode === "light" ? "#F9FAFB" : sidebarBg, accent, !gray && (opts.accentGradient ?? false), gray) : null;
  return { mode, accent, rail, sidebar, topbar, issues, gradient: g?.y ?? null, gradientX: g?.x ?? null, ...(gray ? { grayLook: true } : {}) };
}

/**
 * Slack-style window gradient (Nov 19, redone Nov 20).
 *
 * In Slack the whole window frame — workspace rail, sidebar, top bar, and the
 * gutters around the message pane — sits on ONE diagonal sweep from the
 * theme's colour to a sister colour. Same here: the CSS paints this on the
 * shell plane and on every opaque chrome layer with `fixed` attachment, so
 * each shows its slice of the same sheet.
 *
 * Redone Dec 4, 2026, to match Slack (screens: Aubergine with the gradient
 * on). Slack keeps the theme's OWN hue and sweeps lightness and saturation:
 * the top-left of the frame glows a little brighter and richer, the bottom
 * settles a little deeper. The old cut turned the hue ~40°, which is why a
 * blue theme drifted to purple — that read as "the gradient is broken".
 *
 *  dark sidebar   glow (L+7, more saturated) → the colour → deeper (L−6)
 *  light sidebar  an accent wash over the colour (so white and grey sidebars
 *                 still show it) → the colour → a whisper of accent
 *
 * Both ends stay inside the band where the nav's ink still reads (a dark
 * sidebar brightens only up to L45; a light one stays at L84 or above), so
 * text, hover, and selected keep their contrast.
 */
/** Dark window gradient (Dec 23, 2026): how far the bottom drops in OKLCH lightness, and the floor. */
export const DARK_GRADIENT_DROP = 0.08;
export const DARK_GRADIENT_FLOOR = 0.07;

export function windowGradient(bg: string, accent: string, accentEnd = false, gray = false): { y: string; x: string } {
  /*
   * Dec 14, 2026 (proto accentReach "all"): the far end is a shade of the
   * accent blended into the sidebar — a light wash on a light sidebar, a
   * lifted accent-tinted dark on a dark one. Pulled back toward the sidebar
   * until the nav's ink still reads on it (4.5:1).
   */
  if (accentEnd) {
    // Lightness from a ~22% (light) / ~25% (dark) blend of the accent into the
    // sidebar; hue and a kept saturation from the accent, so a deep accent
    // still lands as a clear tint of itself rather than a grey.
    const ink = readableOn(bg);
    const lightSide = isLightSurface(bg);
    const [ah, as] = toHsl(accent);
    const sat = Math.min(70, Math.max(18, as * (lightSide ? 0.75 : 0.6)));
    // A dark sidebar only lifts a little: at most 10 lightness steps over its own.
    const capL = lightSide ? 100 : toHsl(bg)[2] + 10;
    const shade = (t: number) => fromHsl(ah, sat, Math.min(capL, toHsl(mix(accent, bg, t))[2]));
    let t = lightSide ? 0.22 : 0.25;
    let end = shade(t);
    while (t > 0.04 && contrast(ink, end) < 4.5) end = shade((t -= 0.02));
    return {
      y: `linear-gradient(to bottom, ${bg} 0%, ${end} 100%)`,
      x: `linear-gradient(to right, ${bg} 0%, ${end} 100%)`,
    };
  }
  /*
   * Redone Dec 4, 2026, to Ashwin's spec (third pass): two STRAIGHT linear
   * gradients sharing one pair of colours — no diagonal, no pools.
   *  y  sidebar, rail, and the frame: the theme colour at the top, a deeper
   *     shade at the bottom.
   *  x  top bar: the theme colour at its left, the same deeper shade at its
   *     far right (by the action icons).
   * "Deeper" is 1–2 tonal steps (think blue-100 → blue-300), with a few
   * degrees of hue drift; near-grey sidebars borrow the accent's hue so
   * white and grey themes still visibly shift.
   */
  const [h0, s0, l] = toHsl(bg);
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const light = isLightSurface(bg);
  /*
   * Dark sidebars (Dec 23, 2026): the tuned dark navs sit near OKLCH L 0.18,
   * where the HSL step below barely moved (and Sage even went lighter). The
   * bottom now drops a clear 2 shades in OKLCH, hue kept (+6°), never lighter.
   */
  if (!light) {
    const [L, C, H] = hexToOklch(bg.toLowerCase());
    const greyDark = C < 0.02;
    const [, ac, ahue] = hexToOklch(accent.toLowerCase());
    const endH = (greyDark && !gray ? ahue : H) + 6;
    const endC = gray ? 0 : greyDark ? Math.min(0.03, ac * 0.25) : C * 1.1;
    const deepDark = oklchToHex(Math.max(DARK_GRADIENT_FLOOR, L - DARK_GRADIENT_DROP), endC, ((endH % 360) + 360) % 360);
    return {
      y: `linear-gradient(to bottom, ${bg} 0%, ${deepDark} 100%)`,
      x: `linear-gradient(to right, ${bg} 0%, ${deepDark} 100%)`,
    };
  }
  const [ah, as] = toHsl(accent);
  const grey = s0 < 10;
  const hue = (grey ? ah : h0) + 6;
  // Gray (Dec 15, 2026): the Default theme keeps its gradient neutral, no hue borrowed from the accent.
  const sat = gray ? 0 : grey ? clamp(as * 0.45, 18, 45) : clamp(s0 + (light ? 12 : 8), 0, 90);
  const deepL = light ? clamp(l - 14, 58, 100) : clamp(l - 8, 7, 100);
  const deep = fromHsl(((hue % 360) + 360) % 360, sat, deepL);
  return {
    y: `linear-gradient(to bottom, ${bg} 0%, ${deep} 100%)`,
    x: `linear-gradient(to right, ${bg} 0%, ${deep} 100%)`,
  };
}

/** "system" → the device's answer. */
export const resolveAppearance = (a: Appearance, systemDark: boolean): Mode =>
  a === "system" ? (systemDark ? "dark" : "light") : a;

/* ---------------------------------------------------------------------- */
/* Theme code (Nov 19)                                                     */
/* ---------------------------------------------------------------------- */

/**
 * Six hexes: light sidebar, accent, rail, then the same for dark. Copied to
 * move a theme between browsers; pasted back as exact colours.
 */
export function themeCode(theme: BrandingTheme, opts?: DeriveOptions): string {
  const l = deriveChrome(theme, "light", opts);
  const d = deriveChrome(theme, "dark", opts);
  return [l.sidebar.bg, l.accent, l.rail.bg, d.sidebar.bg, d.accent, d.rail.bg]
    .map((h) => h.toUpperCase())
    .join(",");
}

/** Null unless the text holds exactly six hex colours. */
export function parseThemeCode(text: string): FineTune | null {
  const parts = text.split(/[\s,;]+/).filter(Boolean).map(normalizeHex);
  if (parts.length !== 6 || parts.some((p) => !p)) return null;
  const [a, b, c, d, e, f] = parts as string[];
  return fine6([a!, b!, c!], [d!, e!, f!]);
}

/* ---------------------------------------------------------------------- */
/* Fonts (Nov 19)                                                          */
/* ---------------------------------------------------------------------- */

export type FontCategory = "sans" | "rounded" | "serif" | "display" | "mono";
export const FONT_CATEGORIES: readonly FontCategory[] = ["sans", "rounded", "serif", "display", "mono"];
export const FONT_CATEGORY_LABELS: Record<FontCategory, string> = {
  sans: "Sans serif",
  rounded: "Rounded",
  serif: "Serif",
  display: "Display",
  mono: "Monospace",
};

export interface BrandFont {
  id: string;
  label: string;
  category: FontCategory;
  /** font-family value. */
  stack: string;
  /** Google Fonts css2 `family=` value, or absent for local fonts. */
  google?: string;
}

const SANS_TAIL = "ui-sans-serif, system-ui, sans-serif";
const g = (
  id: string,
  label: string,
  category: FontCategory,
  weights = "400;500;600",
  tail = SANS_TAIL,
): BrandFont => ({
  id,
  label,
  category,
  stack: `"${label}", ${tail}`,
  google: `${label.replace(/ /g, "+")}:wght@${weights}`,
});
const SERIF_TAIL = "ui-serif, Georgia, serif";
const MONO_TAIL = "ui-monospace, Menlo, monospace";

/** The short font list (proto fontSet "short", Dec 4, 2026): familiar, readable picks. */
// Final list from the font picks review (Dec 10, 2026), in this order.
export const SHORT_FONT_IDS: readonly string[] = ["inter", "open-sans", "outfit", "work-sans", "varela-round", "lora", "merriweather"];
/** Dropped from the font dropdown (Dec 9, 2026). Kept in BRAND_FONTS so saved themes and /fonts still resolve. */
export const HIDDEN_FONT_IDS: readonly string[] = ["roboto", "poppins", "montserrat"];

export const BRAND_FONTS: readonly BrandFont[] = [
  { id: "inter", label: "Inter", category: "sans", stack: `var(--font-inter), ${SANS_TAIL}` },
  {
    id: "system",
    label: "System UI",
    category: "sans",
    stack: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`,
  },
  g("geist", "Geist", "sans"),
  g("manrope", "Manrope", "sans"),
  g("dm-sans", "DM Sans", "sans"),
  g("ibm-plex-sans", "IBM Plex Sans", "sans"),
  g("josefin-sans", "Josefin Sans", "sans"),
  g("plus-jakarta-sans", "Plus Jakarta Sans", "sans"),
  g("figtree", "Figtree", "sans"),
  g("work-sans", "Work Sans", "sans"),
  g("source-sans-3", "Source Sans 3", "sans"),
  g("roboto", "Roboto", "sans", "400;500;700"),
  g("open-sans", "Open Sans", "sans"),
  g("lato", "Lato", "sans", "400;700"),
  g("poppins", "Poppins", "sans"),
  g("montserrat", "Montserrat", "sans"),
  g("nunito-sans", "Nunito Sans", "sans"),
  g("nunito", "Nunito", "rounded"),
  g("quicksand", "Quicksand", "rounded"),
  g("varela-round", "Varela Round", "rounded", "400"),
  g("comfortaa", "Comfortaa", "rounded"),
  g("m-plus-rounded-1c", "M PLUS Rounded 1c", "rounded", "400;500;700"),
  g("merriweather", "Merriweather", "serif", "400;700", SERIF_TAIL),
  g("lora", "Lora", "serif", "400;500;600", SERIF_TAIL),
  g("source-serif-4", "Source Serif 4", "serif", "400;500;600", SERIF_TAIL),
  g("libre-baskerville", "Libre Baskerville", "serif", "400;700", SERIF_TAIL),
  g("playfair-display", "Playfair Display", "serif", "400;500;600", SERIF_TAIL),
  g("space-grotesk", "Space Grotesk", "display"),
  g("outfit", "Outfit", "display"),
  g("sora", "Sora", "display"),
  g("lexend", "Lexend", "display"),
  g("urbanist", "Urbanist", "display"),
  g("raleway", "Raleway", "display"),
  g("jetbrains-mono", "JetBrains Mono", "mono", "400;500;600", MONO_TAIL),
  g("ibm-plex-mono", "IBM Plex Mono", "mono", "400;500;600", MONO_TAIL),
  g("fira-code", "Fira Code", "mono", "400;500;600", MONO_TAIL),
  g("space-mono", "Space Mono", "mono", "400;700", MONO_TAIL),
];

export const fontById = (id: string): BrandFont =>
  BRAND_FONTS.find((f) => f.id === id) ?? BRAND_FONTS[0]!;

/** Google Fonts stylesheet for some fonts; `text` subsets to those glyphs. */
export function googleFontsHref(fonts: readonly BrandFont[], text?: string): string | null {
  const fam = fonts.filter((f) => f.google).map((f) => `family=${f.google}`);
  if (fam.length === 0) return null;
  const t = text ? `&text=${encodeURIComponent(text)}` : "";
  return `https://fonts.googleapis.com/css2?${fam.join("&")}&display=swap${t}`;
}

/** The theme in force for an account: its override, else the agency's. */
export function resolveTheme(state: BrandingState, accountId: string | null): BrandingTheme {
  return (accountId && state.overrides[accountId]?.theme) || state.agency.theme;
}

/** Assets in force for an account, per field. */
export function resolveAssets(state: BrandingState, accountId: string | null): BrandAssets {
  const own = (accountId && state.overrides[accountId]?.assets) || {};
  return { ...state.agency.assets, ...stripEmpty(own) };
}

function stripEmpty(a: BrandAssets): BrandAssets {
  const out: BrandAssets = {};
  for (const [k, v] of Object.entries(a)) if (v) (out as Record<string, string>)[k] = v;
  return out;
}

/* ---------------------------------------------------------------------- */
/* From the logo (Nov 20)                                                  */
/* ---------------------------------------------------------------------- */

/**
 * Themes suggested from a logo's colours (see lib/logo-colors). The first
 * colour leads; a second, when the logo has one, gives a two-tone option.
 *
 *   Light   a pale wash of the logo colour, its deep shade for selection
 *   Bold    the sidebar IS the logo colour, deepened until white reads on it
 *   Duo     the second colour's deep shade, the first colour for selection
 *
 * Shaped as presets so the picker draws and applies them like any other.
 */
export function logoThemes(colors: readonly string[]): BrandingPreset[] {
  const [first, second] = colors;
  if (!first || !isHex(first)) return [];
  const [h, s0] = toHsl(first);
  const s = Math.min(Math.max(s0, 35), 80);
  const deep = (hh: number, ss: number, l: number) => fromHsl(hh, Math.min(Math.max(ss, 30), 75), l);
  const out: BrandingPreset[] = [
    {
      id: "logo-light",
      label: "Logo · Light",
      brand: first,
      accent: deep(h, s, 38),
      chrome: "brand",
      fine: presetFine(
        [fromHsl(h, Math.min(s, 65), 94), deep(h, s, 38), ""],
        [fromHsl(h, Math.min(Math.max(s, 35), 60), 19), fromHsl(h, s, 72), ""],
      ),
    },
    {
      id: "logo-bold",
      label: "Logo · Bold",
      brand: first,
      accent: fromHsl(h, s, 78),
      chrome: "brand",
      fine: presetFine(
        [deep(h, s, 24), fromHsl(h, s, 78), ""],
        [deep(h, s, 12), fromHsl(h, s, 72), ""],
      ),
    },
  ];
  if (second && isHex(second)) {
    const [h2, s2] = toHsl(second);
    out.push({
      id: "logo-duo",
      label: "Logo · Duo",
      brand: second,
      accent: fromHsl(h, s, 70),
      chrome: "brand",
      fine: presetFine(
        [deep(h2, s2, 22), fromHsl(h, s, 70), ""],
        [deep(h2, s2, 11), fromHsl(h, s, 70), ""],
      ),
    });
  }
  return out;
}

/**
 * Light-sidebar themes from a logo, for the minimal set (Nov 24, 2026):
 * "Logo · Light" (a tint of the main colour), and "Logo · Soft" — a tint of
 * the second colour with the first as accent, or, with one colour, a near-
 * neutral sidebar carrying the logo colour as accent.
 */
export function logoLightThemes(colors: readonly string[]): BrandingPreset[] {
  const light = logoThemes(colors).find((p) => p.id === "logo-light");
  if (!light) return [];
  const [first, second] = colors as [string, string | undefined];
  const [h, s0] = toHsl(first);
  const s = Math.min(Math.max(s0, 35), 80);
  const deep = (hh: number, ss: number, l: number) => fromHsl(hh, Math.min(Math.max(ss, 30), 75), l);
  const two = second && isHex(second) ? toHsl(second) : null;
  const soft: BrandingPreset = {
    id: "logo-soft",
    label: "Logo · Soft",
    brand: first,
    accent: deep(h, s, 40),
    chrome: "brand",
    fine: presetFine(
      [two ? fromHsl(two[0], Math.min(two[1], 55), 95) : fromHsl(h, 12, 97), deep(h, s, 40), ""],
      [fromHsl(h, Math.min(s, 30), 11), fromHsl(h, s, 72), ""],
    ),
  };
  return [light, soft];
}

/**
 * Themes from the logo, when theming is coupled to it (proto themeFromLogo,
 * Dec 3, 2026). The rules, for any number of colours:
 *
 *  - White, black, and grays never drive a theme: a black-and-white logo
 *    gets no logo themes, just the 8 defaults.
 *  - Near colours fold into one, so anti-aliasing and shading don't count.
 *  - 1–3 main colours: one light theme per colour that covers at least 15%
 *    of the logo's coloured area, biggest first. A thin accent stripe
 *    doesn't get a theme of its own.
 *  - Many colours (4 or more distinct ones, none covering 40%): a rainbow
 *    tint would clash with the logo, so the sidebar stays neutral and only
 *    the main colour is used, for the selected item — "Logo · Neutral" —
 *    plus a light tint of that main colour.
 *
 * Never more than 3, so the 8-theme grid keeps at least 5 defaults.
 */
export interface LogoThemeInput {
  colors: readonly string[];
  shares: readonly number[];
  hues: number;
  neutral: boolean;
}
export type LogoThemeCase = "none" | "neutral-logo" | "few" | "many";
export function logoThemeCase(p: LogoThemeInput | null): LogoThemeCase {
  if (!p) return "none";
  if (p.neutral || !p.colors.length) return "neutral-logo";
  if (p.hues >= 4 && (p.shares[0] ?? 0) < 0.4) return "many";
  return "few";
}
const HUE_NAMES: [number, string][] = [
  [15, "Red"], [40, "Orange"], [65, "Yellow"], [150, "Green"], [190, "Teal"],
  [250, "Blue"], [285, "Indigo"], [320, "Purple"], [345, "Pink"], [360, "Red"],
];
export function hueName(hex: string): string {
  const [h, s, l] = toHsl(hex);
  if (s < 12) return l > 50 ? "Gray" : "Charcoal";
  return HUE_NAMES.find(([max]) => h < max)?.[1] ?? "Red";
}
function tintTheme(id: string, label: string, color: string): BrandingPreset {
  const [h, s0] = toHsl(color);
  const s = Math.min(Math.max(s0, 35), 80);
  const deep = (l: number) => fromHsl(h, Math.min(Math.max(s, 30), 75), l);
  return {
    id,
    label,
    brand: color,
    accent: deep(38),
    chrome: "brand",
    fine: presetFine([fromHsl(h, Math.min(s, 65), 94), deep(38), ""], [fromHsl(h, Math.min(Math.max(s, 35), 60), 19), fromHsl(h, s, 72), ""]),
  };
}
export function logoSuggestionThemes(p: LogoThemeInput | null): BrandingPreset[] {
  const kind = logoThemeCase(p);
  if (!p || kind === "none" || kind === "neutral-logo") return [];
  const main = p.colors[0]!;
  if (kind === "many") {
    const [h, s0] = toHsl(main);
    const s = Math.min(Math.max(s0, 35), 75);
    return [
      {
        id: "logo-neutral",
        label: "Logo · Neutral",
        brand: main,
        accent: fromHsl(h, s, 38),
        chrome: "brand",
        fine: presetFine([fromHsl(h, 6, 97), fromHsl(h, s, 38), ""], [fromHsl(h, 8, 22), fromHsl(h, s, 72), ""]),
      },
      tintTheme("logo-1", `Logo · ${hueName(main)}`, main),
    ];
  }
  // Two shades of one hue (a light and a dark purple) make the same tint: one theme.
  const picked: string[] = [];
  for (const [i, c] of p.colors.entries()) {
    if (i > 0 && (p.shares[i] ?? 0) < 0.15) continue;
    const h = toHsl(c)[0];
    if (picked.some((q) => Math.min(Math.abs(toHsl(q)[0] - h), 360 - Math.abs(toHsl(q)[0] - h)) < 30)) continue;
    picked.push(c);
  }
  return picked.slice(0, 3).map((c, i) => tintTheme(`logo-${i + 1}`, `Logo · ${hueName(c)}`, c));
}

/** The minimal set: logo themes first, then curated light presets, 7 at most. */
export function minimalPresets(logo: readonly BrandingPreset[]): BrandingPreset[] {
  const curated = MINIMAL_PRESET_IDS.map((id) => BRANDING_PRESETS.find((p) => p.id === id)!).filter(Boolean);
  // Default always leads (Nov 26, 2026): it is how you go back.
  const def = curated.find((p) => p.id === "highrise");
  const rest = [...logo, ...curated].filter((p) => p !== def && p.id !== "highrise");
  return [...(def ? [def] : []), ...rest].slice(0, MINIMAL_MAX_THEMES);
}

/**
 * What a theme paints (Nov 25, 2026): always light, never a gradient — no
 * theme set offers color mode or the window gradient any more. Minimal also
 * drops the font; Full, Extended, and Advanced keep it.
 */
export function minimalTheme(t: BrandingTheme, keepFont = false, keepGradient = false, keepMode = false): BrandingTheme {
  const font = keepFont ? t.font : DEFAULT_FONT_ID;
  // Advanced options offer the window gradient again (Dec 3, 2026).
  const gradient = keepGradient ? t.gradient : false;
  // Color mode in Themes (proto themeMode, Dec 10, 2026) keeps the theme's own mode.
  const appearance = keepMode ? t.appearance : "light";
  if (t.appearance === appearance && t.gradient === gradient && t.font === font) return t;
  return { ...t, appearance, gradient, font };
}

/** The initials avatar's tile from one colour: flat, or a short diagonal. */
export function avatarTile(color: string, style: AvatarStyle): { from: string; to: string } {
  if (style === "solid") return { from: color, to: color };
  const [h, s, l] = toHsl(color);
  return { from: color, to: fromHsl((h + 30) % 360, Math.min(s + 10, 90), Math.min(l + 14, 70)) };
}

/**
 * A logo colour made fit for white initials: dark enough for 3:1, so a pale
 * yellow logo still gives a legible avatar.
 */
export function avatarColorFrom(color: string): string {
  let [h, s, l] = toHsl(color);
  while (l > 10 && contrast(WHITE, fromHsl(h, s, l)) < 3) l -= 4;
  return fromHsl(h, s, l);
}

/** The grain amount when none is set: 4 for the Arc-like specks, 20 for the earlier soft haze (Dec 17, 2026). */
export const grainAmountDefault = (style: BrandingProto["gradientGrainStyle"]) => ((style ?? "arc") === "arc" ? 4 : 20);
