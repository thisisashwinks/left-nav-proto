"use client";

import * as React from "react";
import { useTheme } from "@/components/theme/theme-provider";
import { agency as AGENCY_ACCOUNT, type Account } from "@/components/accounts/accounts-data";
import {
  INK,
  WHITE,
  accentFor,
  brandRamp,
  contrast,
  fromHsl,
  toHsl,
  deriveChrome,
  fontById,
  googleFontsHref,
  isDefaultTheme,
  PLAIN_TOPBAR,
  minimalTheme,
  resolveAppearance,
  isLightSurface,
  mix,
  resolveAssets,
  resolveTheme,
  type BrandAssets,
  type BrandingTheme,
  type DerivedChrome,
  type Appearance,
  type Mode,
  type SurfaceTokens,
  grainAmountDefault,
} from "@/design/branding";
import { useBranding, useBrandingOptional } from "./branding-provider";
import { hexToOklch, oklchToHex } from "@/design/platform-theme";
import { useDarkTune } from "@/components/theme/use-dark-tune";

/**
 * Paints the live branding onto the real app chrome (Nov 18).
 *
 * Reads `live` (draft ?? saved) for the active account, derives the chrome for
 * the current mode and writes it to <html> as custom properties plus
 * `data-branding="on"`. `design/branding.css` maps those onto the nav, rail and
 * header token families — on <html> rather than on the shell because the
 * flyouts, menus and tooltips that open off the chrome are portalled to <body>.
 *
 * Default theme → nothing is written and everything written before is removed,
 * so an unbranded prototype is byte-for-byte what it was.
 *
 * Variables, per palette P in rail | rail-fly | sidebar | sidebar-fly | topbar:
 *   --brd-P-<key>   for every key in PALETTE_KEYS below.
 * `-fly` palettes are the same surface with `flyBg`/`flyLine` as the ground —
 * what L2/L3 flyouts and menus opening off that surface wear.
 */

export const BRANDING_PALETTES = ["rail", "rail-fly", "sidebar", "sidebar-fly", "topbar"] as const;
export type BrandingPalette = (typeof BRANDING_PALETTES)[number];

/** The keys each palette carries. branding.css reads every one of them. */
export const PALETTE_KEYS = [
  "bg",
  "fg",
  "muted",
  "subtle",
  "hover",
  "active",
  "line",
  "dash",
  "seam",
  "sel-bg",
  "sel-fg",
  "sel-fg-muted",
  "sel-fg-subtle",
  "sel-ring",
  "indicator",
  "button-bg",
  "button-fg",
  "button-hover",
  "tooltip-bg",
  "tooltip-fg",
  "raise",
  "key-bg",
  "scrollbar",
  "scrollbar-hover",
  "entry-border",
  "soft",
  "soft-2",
  "strong",
  "shadow",
  "card-bg",
  "tile-bg",
  "highlight",
  "ai-icon",
  "ai-fg",
  "crumb",
] as const;
type PaletteKey = (typeof PALETTE_KEYS)[number];

/**
 * Arc-like grain (proto gradientGrainStyle "arc", default, Dec 17, 2026): fine, crisp
 * specks, white where the noise runs light and black where it runs dark, each with its
 * own alpha, so it reads at a glance without the gray cast a flat noise layer adds.
 * Amount 0–40 maps to the layer's opacity 0–100%.
 */
const arcGrainLayer = (amount: number) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='3' seed='7' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0' result='g'/><feColorMatrix in='g' type='matrix' values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4 0 0 0 -2.05' result='w'/><feColorMatrix in='g' type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4 0 0 0 1.95' result='b'/><feMerge><feMergeNode in='w'/><feMergeNode in='b'/></feMerge></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${Math.min(1, amount / 40).toFixed(2)}'/></svg>`)}")`;
/** The earlier soft grain (gradientGrainStyle "soft"): gray fractal noise at low opacity, tiled at 160px. */
const grainLayer = (amount: number) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${(amount / 100).toFixed(2)}'/></svg>`)}")`;

function palette(t: SurfaceTokens, fly: boolean): Record<PaletteKey, string> {
  const bg = fly ? t.flyBg : t.bg;
  const light = isLightSurface(bg);
  return {
    bg,
    fg: t.fg,
    muted: t.muted,
    subtle: t.subtle,
    hover: t.hover,
    active: t.active,
    line: fly ? t.flyLine : t.line,
    dash: t.dash,
    seam: mix(t.fg, bg, 0.2),
    "sel-bg": t.selBg,
    "sel-fg": t.selFg,
    "sel-fg-muted": t.selMuted ?? mix(t.selFg, t.selBg, 0.74),
    "sel-fg-subtle": t.selSubtle ?? mix(t.selFg, t.selBg, 0.6),
    "sel-ring": t.selRing ?? "transparent",
    indicator: t.indicator,
    "button-bg": t.buttonBg,
    "button-fg": t.buttonFg,
    // Toward its own ink: darker under white text, lighter under dark text.
    "button-hover": mix(t.buttonFg, t.buttonBg, 0.12),
    "tooltip-bg": t.tooltipBg,
    "tooltip-fg": t.tooltipFg,
    // A step UP from the ground: white on a light surface, a lift on a dark one.
    raise: light ? WHITE : t.hover,
    "key-bg": light ? WHITE : t.active,
    scrollbar: mix(t.fg, bg, 0.22),
    "scrollbar-hover": mix(t.fg, bg, 0.34),
    // A hand-set text colour carries to field borders (Ask AI) too (Dec 4, 2026).
    "entry-border": t.ink ? mix(t.ink, bg, 0.5) : mix(t.fg, bg, 0.2),
    soft: mix(t.indicator, bg, light ? 0.12 : 0.22),
    "soft-2": mix(t.indicator, bg, light ? 0.22 : 0.32),
    strong: light ? mix(t.indicator, INK, 0.8) : mix(t.indicator, WHITE, 0.7),
    shadow: light ? "#0000001f" : "#00000066",
    "card-bg": mix(t.fg, bg, 0.03),
    "tile-bg": t.hover,
    // The pin wash: HighRise warning 100 on light, 900 on dark.
    highlight: light ? "#fef0c7" : "#7a2e0e",
    // Ask AI keeps its purple; only the lightness follows the surface.
    "ai-icon": light ? "#9333ea" : "#cb76ff",
    "ai-fg": t.ink ?? (light ? "#7e22ce" : "#e39fff"),
    // Inactive breadcrumbs: the muted ink, or the hand-set text colour a step softer.
    crumb: t.ink ? mix(t.ink, bg, 0.78) : t.muted,
  };
}

function cssVarsFor(chrome: DerivedChrome): Record<string, string> {
  const sets: Record<BrandingPalette, Record<PaletteKey, string>> = {
    rail: palette(chrome.rail, false),
    "rail-fly": palette(chrome.rail, true),
    sidebar: palette(chrome.sidebar, false),
    "sidebar-fly": palette(chrome.sidebar, true),
    topbar: palette(chrome.topbar, false),
  };
  const out: Record<string, string> = { "--brd-accent": chrome.accent };
  for (const p of BRANDING_PALETTES) {
    for (const k of PALETTE_KEYS) out[`--brd-${p}-${k}`] = sets[p][k];
  }
  return out;
}

/* ---------------------------------------------------------------------- */
/* Hooks                                                                   */
/* ---------------------------------------------------------------------- */

const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");
const subscribeSystem = (cb: () => void) => {
  const q = darkQuery();
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};

/** The device's light/dark, live. False on the server. */
export function useSystemDark(): boolean {
  return React.useSyncExternalStore(subscribeSystem, () => darkQuery().matches, () => false);
}

/**
 * The mode a theme paints the chrome in (Nov 19): the branding preview's if
 * one is set, else the theme's own color mode ("system" → the device). The
 * untouched default theme paints nothing, so it follows the app.
 */
export function useModeFor(theme: BrandingTheme | null): Mode {
  const ctx = useBrandingOptional();
  const { effective } = useTheme();
  const systemDark = useSystemDark();
  const previewMode = ctx?.previewMode ?? null;
  // Every theme is light (Nov 25, 2026), unless Themes offers color mode (proto themeMode, Dec 10, 2026).
  const modeOn = ctx?.proto.themeMode ?? true;
  const userMode = useUserMode().choice;
  if (ctx && theme && !modeOn && !isDefaultTheme(minimalTheme(theme, true))) return "light";
  if (previewMode) return previewMode;
  // The user's own choice wins over the agency's (Dec 10, 2026).
  if (userMode) return resolveAppearance(userMode, systemDark);
  if (!theme || isDefaultTheme(theme)) return effective.appTheme === "dark" ? "dark" : "light";
  return resolveAppearance(theme.appearance as Appearance, systemDark);
}

/**
 * The signed-in user's own color mode for the account they're in (Dec 10,
 * 2026). `choice` is null while they follow the agency's mode (`agency`),
 * and always null while Themes has no color mode (proto themeMode off).
 */
export function useUserMode(): {
  key: string;
  choice: Appearance | null;
  agency: Appearance;
  set: (mode: Appearance | null) => void;
} {
  const ctx = useBrandingOptional();
  const { activeThemeAccount } = useTheme();
  const key = activeThemeAccount ?? AGENCY_ACCOUNT.id;
  const on = ctx?.proto.themeMode ?? true;
  const live = ctx?.live ?? null;
  const agency = (live ? resolveTheme(live, activeThemeAccount).appearance : "light") as Appearance;
  const setUserMode = ctx?.setUserMode;
  const set = React.useCallback((mode: Appearance | null) => setUserMode?.(key, mode), [setUserMode, key]);
  return { key, choice: on ? (ctx?.userModes[key] ?? null) : null, agency, set };
}

/** The mode the chrome paints in for the active account's live theme. */
export function useChromeMode(): Mode {
  const { live } = useBranding();
  const { activeThemeAccount } = useTheme();
  return useModeFor(resolveTheme(live, activeThemeAccount));
}

export interface LiveChrome {
  accountId: string | null;
  theme: BrandingTheme;
  mode: Mode;
  /** Null while the theme is the platform default — nothing is painted. */
  chrome: DerivedChrome | null;
  assets: BrandAssets;
}

/** What the chrome is painting right now, for the active account. */
export function useLiveChrome(): LiveChrome {
  const { live, proto } = useBranding();
  const { activeThemeAccount } = useTheme();
  // Always light, no gradient; Minimal also paints the default font.
  const minimal = proto.themeSet === "minimal";
  // Advanced and Extended offer the window gradient (Dec 3, 2026).
  const keepGradient = proto.themeSet === "advanced" || proto.themeSet === "extended";
  const keepMode = proto.themeMode ?? true;
  const resolved = (st: typeof live) => minimalTheme(resolveTheme(st, activeThemeAccount), !minimal, keepGradient, keepMode);
  const mode = useModeFor(resolved(live));
  const { railStep, darkStrength } = proto;
  const topbarFixed = proto.topbarFixed ?? true;
  const selected = proto.navSelected ?? "white";
  const ink = proto.inkRule ?? "white3";
  const hoverShade = (proto.navHover ?? "shade") === "shade";
  // Dec 14, 2026: accent reach "all" also ends the window gradient in an accent shade.
  // Dec 15, 2026: the gradient ends in a deeper shade of the sidebar color by default (proto gradientShade "base").
  const accentGradient = (proto.accentReach ?? "all") === "all" && (proto.gradientShade ?? "base") === "accent";
  // Dec 18, 2026: the dark nav darkening controls (design/dark-tune.ts) re-derive the chrome live.
  const darkTune = useDarkTune();
  return React.useMemo(() => {
    const theme = resolved(live);
    const chrome = isDefaultTheme(theme)
      ? null
      : (() => {
          // The Default theme with only the gradient on (Dec 15, 2026): gray gradient, white selected row, grayscale avatars.
          const grayLook = theme.gradient && isDefaultTheme({ ...theme, gradient: false });
          return deriveChrome(theme, mode, { railStep, darkStrength, topbarFixed, selected: grayLook ? "white" : selected, ink, accentGradient, grayGradient: grayLook, hoverShade, darkTune });
        })();
    return {
      accountId: activeThemeAccount,
      theme,
      mode,
      chrome,
      assets: resolveAssets(live, activeThemeAccount),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, activeThemeAccount, mode, railStep, darkStrength, topbarFixed, selected, ink, accentGradient, hoverShade, minimal, keepGradient, keepMode, darkTune]);
}

/**
 * Swaps an account's mark for its branding logo, light or dark by the surface
 * the mark sits on. Identity-preserving when there is nothing to swap, like
 * `applyBrand` — call it on the result of `applyBrand`, so a branding logo
 * wins and a settings-page upload is the fallback.
 *
 * Whose logo: the agency account wears `agency.assets`; a sub-account wears
 * only ITS override's logo (not the agency's — the rail would otherwise show
 * one agency logo on every tile).
 *
 * Safe outside <BrandingProvider>: returns the identity function.
 */
/**
 * Whether the sidebar and the rail are painted dark right now (Nov 26,
 * 2026) — what picks an account's dark-mode logo and icon.
 */
export function useSurfacesDark(): { sidebar: boolean; rail: boolean } {
  const ctx = useBrandingOptional();
  const { activeThemeAccount } = useTheme();
  const live = ctx?.live ?? null;
  const minimal = ctx?.proto.themeSet === "minimal";
  const railStep = ctx?.proto.railStep ?? "step";
  const darkStrength = ctx?.proto.darkStrength ?? "deep";
  const keepGradient = ctx?.proto.themeSet === "advanced" || ctx?.proto.themeSet === "extended";
  const keepMode = ctx?.proto.themeMode ?? true;
  const theme = live ? minimalTheme(resolveTheme(live, activeThemeAccount), !minimal, keepGradient, keepMode) : null;
  const mode: Mode = useModeFor(theme);
  return React.useMemo(() => {
    if (!theme || isDefaultTheme(theme)) return { sidebar: mode === "dark", rail: mode === "dark" };
    const c = deriveChrome(theme, mode, { railStep, darkStrength });
    return { sidebar: !isLightSurface(c.sidebar.bg), rail: !isLightSurface(c.rail.bg) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, activeThemeAccount, mode, railStep, darkStrength, minimal, keepMode]);
}

export function useBrandLogo(): (account: Account) => Account {
  const ctx = useBrandingOptional();
  const { effective, activeThemeAccount } = useTheme();
  const live = ctx?.live ?? null;
  const railStep = ctx?.proto.railStep ?? "step";
  const darkStrength = ctx?.proto.darkStrength ?? "deep";
  const mode: Mode = useModeFor(live ? resolveTheme(live, activeThemeAccount) : null);
  void effective;
  // Dark ground = the branded sidebar is dark, or (unbranded) the app is dark.
  const darkGround = React.useMemo(() => {
    if (!live) return mode === "dark";
    const theme = resolveTheme(live, activeThemeAccount);
    if (isDefaultTheme(theme)) return mode === "dark";
    return !isLightSurface(deriveChrome(theme, mode, { railStep, darkStrength }).sidebar.bg);
  }, [live, activeThemeAccount, mode, railStep, darkStrength]);

  return React.useCallback(
    (account: Account) => {
      if (!live) return account;
      const assets =
        account.id === AGENCY_ACCOUNT.id ? live.agency.assets : live.overrides[account.id]?.assets;
      if (!assets) return account;
      const src = darkGround
        ? assets.logoDark || assets.logoLight
        : assets.logoLight || assets.logoDark;
      if (!src || src === account.logoSrc) return account;
      return { ...account, logoSrc: src };
    },
    [live, darkGround],
  );
}

/* ---------------------------------------------------------------------- */
/* Tab title                                                               */
/* ---------------------------------------------------------------------- */

/**
 * "Contacts – Switchyard" → "Acme Marketing · Contacts". The product name goes:
 * white label replaces it rather than standing beside it.
 */
function decorateTitle(raw: string, prefix: string): string {
  const base = raw
    .replace(/\s+[–-]\s+Switchyard$/, "")
    .trim();
  if (!base || base === "Switchyard" || base === "Left nav prototype") return prefix;
  return `${prefix} · ${base}`;
}

/**
 * Prefixes the tab title while `prefix` is set.
 *
 * The shell owns `document.title` and re-asserts it with a MutationObserver
 * whenever <head> drifts from what it wrote (app-shell.tsx). A second observer
 * re-prefixing would fight that one forever, so instead the document's own
 * `title` accessor is shadowed: writes are decorated on the way in, and reads
 * hand back the undecorated value, so the shell sees exactly what it wrote and
 * stays quiet. Text Next writes straight into <title> is caught by an observer
 * here. Removed (and the plain title restored) on clear.
 */
function useTabTitle(prefix: string | undefined) {
  React.useEffect(() => {
    // Read here, not at module scope: this file is also evaluated on the server.
    const titleDesc = Object.getOwnPropertyDescriptor(Document.prototype, "title");
    if (!prefix || !titleDesc?.get || !titleDesc.set) return;
    const get = () => titleDesc.get!.call(document) as string;
    const set = (v: string) => titleDesc.set!.call(document, v);
    let raw = get();
    let shown = decorateTitle(raw, prefix);
    set(shown);

    Object.defineProperty(document, "title", {
      configurable: true,
      get: () => {
        const now = get();
        return now === shown ? raw : now;
      },
      set: (v: string) => {
        raw = String(v);
        shown = decorateTitle(raw, prefix);
        if (get() !== shown) set(shown);
      },
    });

    const observer = new MutationObserver(() => {
      const now = get();
      if (now === shown) return;
      raw = now;
      shown = decorateTitle(raw, prefix);
      set(shown);
    });
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });

    return () => {
      observer.disconnect();
      delete (document as unknown as { title?: string }).title;
      if (get() === shown) set(raw);
    };
  }, [prefix]);
}

/* ---------------------------------------------------------------------- */
/* Favicon                                                                 */
/* ---------------------------------------------------------------------- */

/** Appended last in <head> so it outranks Next's own icon link; removed on clear. */
function useFavicon(href: string | undefined) {
  React.useEffect(() => {
    if (!href) return;
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = href;
    link.setAttribute("data-branding-favicon", "");
    document.head.appendChild(link);
    return () => link.remove();
  }, [href]);
}

/* ---------------------------------------------------------------------- */
/* The applier                                                             */
/* ---------------------------------------------------------------------- */

/** The selected font's stylesheet, appended while it is in use. */
function useFontLink(fontId: string | null) {
  React.useEffect(() => {
    const href = fontId ? googleFontsHref([fontById(fontId)]) : null;
    if (!href) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.setAttribute("data-branding-font", "");
    document.head.appendChild(link);
    return () => link.remove();
  }, [fontId]);
}

/**
 * Color mode for the whole app (prototype control `modeScope: "app"`, off by
 * default). Drives the app's own light/dark while it is on and puts back what
 * was there when it goes off. ThemeState is not persisted, so ⌘R resets it
 * with the rest of branding.
 */
function useAppModeReach(want: Mode | null) {
  const t = useTheme();
  type Saved = { appTheme: typeof t.appTheme; navTheme: typeof t.navTheme; headerTheme: typeof t.headerTheme; darkMode: boolean };
  const prev = React.useRef<Saved | null>(null);
  const { appTheme, navTheme, headerTheme, darkMode, setAppTheme, setNavTheme, setHeaderTheme, setDarkMode } = t;
  React.useEffect(() => {
    if (want) {
      if (!prev.current) prev.current = { appTheme, navTheme, headerTheme, darkMode };
      if (want === "dark" && !darkMode) setDarkMode(true);
      if (appTheme !== want) setAppTheme(want);
      /*
       * Dec 10, 2026: the sidebar and top bar too. With only the page dark,
       * the nav kept its light tokens on a dark ground: dim text, a white
       * selected row, white rules. Their own dark tokens fix all of that.
       */
      if (navTheme !== want) setNavTheme(want);
      if (headerTheme !== want) setHeaderTheme(want);
    } else if (prev.current) {
      const p = prev.current;
      prev.current = null;
      setAppTheme(p.appTheme);
      setNavTheme(p.navTheme);
      setHeaderTheme(p.headerTheme);
      setDarkMode(p.darkMode);
    }
  }, [want, appTheme, navTheme, headerTheme, darkMode, setAppTheme, setNavTheme, setHeaderTheme, setDarkMode]);
}

/**
 * The HighRise primary ramp on one color's hue: the color at 600, a step
 * darker at 700. A primary too pale for white button text (4.5:1) is taken
 * down until it reads.
 */
function primaryRampVars(color: string, mode: Mode): Record<string, string> {
  const [h, s] = toHsl(color);
  let l = toHsl(color)[2];
  let primary = color;
  while (l > 10 && contrast(WHITE, primary) < 4.5) primary = fromHsl(h, s, (l -= 3));
  const vars: Record<string, string> = {};
  for (const { step, hex } of brandRamp(primary)) vars[`--hr-primary-${step}`] = hex;
  vars["--hr-primary-600"] = primary;
  vars["--hr-primary-700"] = mix(primary, INK, 0.88);
  /*
   * Dark mode (Dec 10, 2026): the pale steps are washes on a light page —
   * selected rows, soft chips. On the dark canvas they'd glare, so they're
   * mixed into the dark surface instead, and the text steps lighten.
   */
  if (mode === "dark") {
    const ground = "#15151A";
    for (const [step, t] of [[25, 0.08], [50, 0.14], [100, 0.22], [200, 0.32], [300, 0.5]] as const)
      vars[`--hr-primary-${step}`] = mix(primary, ground, t);
    vars["--hr-primary-700"] = mix(primary, WHITE, 0.7);
    vars["--hr-primary-800"] = mix(primary, WHITE, 0.55);
    vars["--hr-primary-900"] = mix(primary, WHITE, 0.4);
  }
  return vars;
}

export function BrandingApplier(): null {
  const { chrome, mode, assets, theme } = useLiveChrome();
  const { proto } = useBranding();
  const written = React.useRef<string[]>([]);
  const fontId = chrome ? theme.font : null;
  const font = fontId ? fontById(fontId) : null;

  React.useEffect(() => {
    const root = document.documentElement;
    const clear = () => {
      for (const k of written.current) root.style.removeProperty(k);
      written.current = [];
      delete root.dataset.branding;
      delete root.dataset.brandingMode;
      delete root.dataset.brandingGradient;
      delete root.dataset.brandingCanvasLine;
      delete root.dataset.sidebarTone;
      delete root.dataset.navHover;
      delete root.dataset.brandingGray;
      delete root.dataset.railSelected;
      root.style.removeProperty("--brd-rail-white-ring");
      root.style.removeProperty("--brd-lp-ink");
      delete root.dataset.brandingFont;
      delete root.dataset.brandingTopbar;
      delete root.dataset.accentReach;
      delete root.dataset.railAvatarFlip;
      delete root.dataset.railAvatarTone;
      delete root.dataset.askBorder;
      delete root.dataset.railAvatarTint;
    };
    if (!chrome) {
      clear();
      return;
    }
    const vars = cssVarsFor(chrome);
    // Dec 15, 2026 (proto askAiBorder "gray", default): the global search and
    // Ask AI borders are gray-300 on every light surface, not a tone of the
    // theme's ink, which read too dark. Dark surfaces keep their own line.
    if ((proto.askAiBorder ?? "gray") === "gray") {
      const pairs = [["sidebar", chrome.sidebar.bg], ["sidebar-fly", chrome.sidebar.flyBg], ["rail", chrome.rail.bg], ["rail-fly", chrome.rail.flyBg], ["topbar", chrome.topbar.bg]] as const;
      for (const [k, bg] of pairs) if (isLightSurface(bg)) vars[`--brd-${k}-entry-border`] = "#D0D5DD";
    }
    // A fixed, subtle grain over the gradient (proto gradientGrain, default on, Dec 15, 2026): a tiled noise layer on top.
    const grainAmt = proto.gradientGrainAmount ?? grainAmountDefault(proto.gradientGrainStyle);
    const grain = (proto.gradientGrain ?? true) && grainAmt > 0 ? `${(proto.gradientGrainStyle ?? "arc") === "arc" ? arcGrainLayer(grainAmt) : grainLayer(grainAmt)}, ` : "";
    if (chrome.gradient) vars["--brd-gradient"] = grain + chrome.gradient;
    if (chrome.gradientX) vars["--brd-gradient-x"] = grain + chrome.gradientX;
    if (font && font.id !== "inter") vars["--brd-font"] = font.stack;
    // Dec 10, 2026: the primary color also reaches canvas buttons and selected
    // states (proto primaryReach "app", default): the HighRise primary ramp
    // is rebuilt on its hue, with the primary itself at 600.
    if ((proto.primaryReach ?? "app") === "app") Object.assign(vars, primaryRampVars(theme.fine.light?.accent ?? accentFor(theme, "light"), mode));
    const keys = Object.keys(vars);
    for (const k of written.current) if (!(k in vars)) root.style.removeProperty(k);
    for (const k of keys) root.style.setProperty(k, vars[k]!);
    written.current = keys;
    root.dataset.branding = "on";
    root.dataset.brandingMode = mode;
    // Dec 14, 2026 (proto accentReach): "all" lets the accent reach the Launchpad
    // mark and the nav's count badges too (branding.css "Accent reach").
    root.dataset.accentReach = proto.accentReach ?? "all";
    // Dec 14, 2026 (proto railAvatarFlip): a rail with white ink turns its
    // inactive avatars into white tiles with gray-700 initials (branding.css).
    // Dec 23, 2026 (proto railAvatarDark "deep", default): in dark mode the
    // inactive avatars stay dark tiles in the rail's hue instead of flipping white.
    // Light mode (proto railAvatarLightTint, default on): the gray tiles take a
    // tint of the theme color, on light rails only (a dark rail keeps the white flip).
    const grayTiles = (proto.railAvatarTint ?? "gray") !== "accent";
    const deepAvatars = mode === "dark" && (proto.railAvatarDark ?? "deep") === "deep" && grayTiles;
    const lightTint = mode === "light" && (proto.railAvatarLightTint ?? true) && grayTiles && !chrome.grayLook && isLightSurface(chrome.rail.bg);
    if (deepAvatars || lightTint) {
      const { from, to, ink } = deepAvatars ? deepAvatar(chrome.rail.bg) : tintedAvatar(chrome.rail.bg, chrome.accent);
      root.style.setProperty("--brd-avd-from", from);
      root.style.setProperty("--brd-avd-to", to);
      root.style.setProperty("--brd-avd-ink", ink);
      root.dataset.railAvatarTone = "on";
      delete root.dataset.railAvatarFlip;
    } else {
      delete root.dataset.railAvatarTone;
      if ((proto.railAvatarFlip ?? true) && chrome.rail.fg.toLowerCase() === "#ffffff") root.dataset.railAvatarFlip = "on";
      else delete root.dataset.railAvatarFlip;
    }
    // Dec 14, 2026 (proto askAiBorder): Ask AI's ring takes the top bar's icon color.
    root.dataset.askBorder = proto.askAiBorder ?? "gray";
    // Dec 14, 2026 (proto railAvatarTint "accent", default): sub-account avatars
    // take a light accent tile with deep accent initials (branding.css).
    if ((proto.railAvatarTint ?? "gray") === "accent" && !chrome.grayLook) {
      const { from, to, ink } = accentAvatar(chrome, proto.railAvatarTintFlip ?? true, proto.railAvatarInk ?? "fallback");
      root.style.setProperty("--brd-av-from", from);
      root.style.setProperty("--brd-av-to", to);
      root.style.setProperty("--brd-av-ink", ink);
      root.dataset.railAvatarTint = "accent";
    } else delete root.dataset.railAvatarTint;
    // Which ink the sidebar takes (Dec 15, 2026), so gradient-only fixes can stay on light sidebars.
    root.dataset.sidebarTone = isLightSurface(chrome.sidebar.bg) ? "light" : "dark";
    root.dataset.navHover = proto.navHover ?? "shade";
    if (chrome.grayLook) root.dataset.brandingGray = "on"; else delete root.dataset.brandingGray;
    // Selected rail tile (proto railSelected, Dec 15, 2026): a white plate, bordered gray-200 near white.
    root.dataset.railSelected = proto.railSelected ?? "white";
    root.style.setProperty("--brd-rail-white-ring", contrast(WHITE, chrome.rail.bg) < 1.06 ? "#EAECF0" : "transparent");
    // Launchpad progress and brand pins (Dec 17, 2026): the accent when it stands out from the
    // sidebar (3:1), else the sidebar's text color, so they read on any light or dark color.
    root.style.setProperty("--brd-lp-ink", contrast(chrome.sidebar.indicator, chrome.sidebar.bg) >= 3 ? chrome.sidebar.indicator : chrome.sidebar.fg);
    if (chrome.gradient) root.dataset.brandingGradient = "on";
    else delete root.dataset.brandingGradient;
    // The canvas edge line over the gradient (proto gradientCanvasLine, Dec 18, 2026; branding.css).
    const canvasLine = proto.gradientCanvasLine ?? "alpha";
    if (chrome.gradient && canvasLine !== "off") root.dataset.brandingCanvasLine = canvasLine;
    else delete root.dataset.brandingCanvasLine;
    // Dec 8, 2026: a top bar with no color of its own (kept fixed, or themed to the
    // platform's own ground) leaves the whole top bar area unbranded: no colored
    // gaps or canvas ground around a plain bar (branding.css "Mapping: top bar").
    const plainTop = (proto.topbarFixed ?? true) || chrome.topbar.bg.toUpperCase() === PLAIN_TOPBAR[mode].toUpperCase();
    if (plainTop) root.dataset.brandingTopbar = "plain";
    else delete root.dataset.brandingTopbar;
    if (font && font.id !== "inter") root.dataset.brandingFont = proto.fontScope;
    else delete root.dataset.brandingFont;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- theme moves with chrome
  }, [chrome, mode, font, proto.fontScope, proto.topbarFixed, proto.primaryReach, proto.accentReach, proto.railAvatarFlip, proto.railAvatarDark, proto.railAvatarLightTint, proto.askAiBorder, proto.railAvatarTint, proto.railAvatarTintFlip, proto.railAvatarInk, proto.gradientGrain, proto.gradientGrainAmount, proto.gradientGrainStyle, proto.gradientCanvasLine, proto.navHover, proto.railSelected]);

  /*
   * Extended theme (Nov 24, 2026): row font size, text color, icon color, and
   * radius. Independent of `chrome`, so they also work on the platform
   * default theme. One flag per property — an unset one leaves the nav's own
   * value alone (see branding.css "Extended theme").
   */
  const extras = proto.themeSet === "extended" || proto.themeSet === "advanced" ? theme.extras : undefined;
  const fontSize = extras?.fontSize, textColor = extras?.textColor;
  const iconColor = extras?.iconColor, radius = extras?.radius;
  // Hover and selected states (Dec 3, 2026).
  const hoverBg = extras?.hoverBg, hoverText = extras?.hoverText, hoverIcon = extras?.hoverIcon;
  const selBg = extras?.selectedBg, selText = extras?.selectedText, selIcon = extras?.selectedIcon;
  React.useEffect(() => {
    const root = document.documentElement;
    const set = (flag: string, prop: string, v: string | undefined) => {
      if (v === undefined) {
        delete root.dataset[flag];
        root.style.removeProperty(prop);
      } else {
        root.dataset[flag] = "";
        root.style.setProperty(prop, v);
      }
    };
    set("brxFont", "--brx-font", fontSize === undefined ? undefined : `${fontSize}px`);
    set("brxFg", "--brx-fg", textColor);
    set("brxIcon", "--brx-icon", iconColor);
    set("brxRadius", "--brx-radius", radius === undefined ? undefined : `${radius}px`);
    set("brxHoverBg", "--brx-hover-bg", hoverBg);
    set("brxHoverFg", "--brx-hover-fg", hoverText);
    set("brxHoverIcon", "--brx-hover-icon", hoverIcon);
    set("brxSelBg", "--brx-sel-bg", selBg);
    set("brxSelFg", "--brx-sel-fg", selText);
    set("brxSelIcon", "--brx-sel-icon", selIcon);
    return () => {
      for (const [f, prop] of [
        ["brxFont", "--brx-font"],
        ["brxFg", "--brx-fg"],
        ["brxIcon", "--brx-icon"],
        ["brxRadius", "--brx-radius"],
        ["brxHoverBg", "--brx-hover-bg"],
        ["brxHoverFg", "--brx-hover-fg"],
        ["brxHoverIcon", "--brx-hover-icon"],
        ["brxSelBg", "--brx-sel-bg"],
        ["brxSelFg", "--brx-sel-fg"],
        ["brxSelIcon", "--brx-sel-icon"],
      ] as const) {
        delete root.dataset[f];
        root.style.removeProperty(prop);
      }
    };
  }, [fontSize, textColor, iconColor, radius, hoverBg, hoverText, hoverIcon, selBg, selText, selIcon]);

  /*
   * Fonts reach the whole platform (proto fontScope "app", Dec 11, 2026): the
   * family already does (branding.css "Font"); the size scales the canvas from
   * the 14px default, since page text is set in fixed pixel sizes.
   */
  const sizeApp = proto.fontScope === "app" && fontSize !== undefined && fontSize !== 14 ? fontSize / 14 : null;
  React.useEffect(() => {
    const root = document.documentElement;
    if (sizeApp === null) {
      delete root.dataset.brxFontApp;
      root.style.removeProperty("--brx-zoom");
      return;
    }
    root.dataset.brxFontApp = "";
    root.style.setProperty("--brx-zoom", String(sizeApp));
    return () => {
      delete root.dataset.brxFontApp;
      root.style.removeProperty("--brx-zoom");
    };
  }, [sizeApp]);

  // Border round uploaded sidebar icons (proto iconEdge, Nov 25, 2026).
  const iconEdge = proto.iconEdge;
  React.useEffect(() => {
    const root = document.documentElement;
    if (iconEdge === "none") root.style.removeProperty("--icon-edge");
    else root.style.setProperty("--icon-edge", `var(--hr-${iconEdge})`);
    return () => {
      root.style.removeProperty("--icon-edge");
    };
  }, [iconEdge]);

  // Unmount: leave the document as it found it.
  React.useEffect(
    () => () => {
      const root = document.documentElement;
      for (const k of written.current) root.style.removeProperty(k);
      delete root.dataset.branding;
      delete root.dataset.brandingMode;
      delete root.dataset.brandingGradient;
      delete root.dataset.brandingCanvasLine;
      delete root.dataset.sidebarTone;
      delete root.dataset.brandingFont;
    },
    [],
  );

  useFontLink(fontId);
  // Color mode in Themes (Dec 10, 2026) takes the canvas with it: light stays white, dark goes dark.
  // A user's own choice takes the canvas too, even on the platform's default theme.
  const userChoice = useUserMode().choice;
  // An unsaved pick in the Color mode section previews the whole page, the default theme included (Dec 23, 2026).
  const previewing = useBranding().previewMode;
  useAppModeReach(previewing || userChoice || (chrome && (proto.modeScope === "app" || (proto.themeMode ?? true))) ? mode : null);

  useTabTitle(assets.tabTitle?.trim() || undefined);
  useFavicon(assets.favicon || undefined);
  return null;
}

/**
 * Dark rail avatars (Dec 23, 2026, proto railAvatarDark "deep"): a tile a few
 * OKLCH steps above the rail, in its hue with a little of its color (gray on a
 * neutral rail), a short gradient downward, and light gray initials tinted the
 * same way. Works off the painted rail, so presets and custom colors alike.
 */
function deepAvatar(rail: string): { from: string; to: string; ink: string } {
  const [l, c, h] = hexToOklch(rail.toLowerCase());
  const tint = Math.min(0.03, c * 0.6);
  return {
    from: oklchToHex(Math.min(0.42, l + 0.13), tint, h),
    to: oklchToHex(Math.min(0.38, l + 0.1), tint, h),
    ink: oklchToHex(0.86, Math.min(0.015, c * 0.3), h),
  };
}

/**
 * Light rail avatars (Dec 23, 2026, proto railAvatarLightTint): the gray tile
 * with a tint of the theme. Hue from the rail when it has color, else from the
 * accent (white and near-white rails); initials a deep gray of the same hue.
 */
function tintedAvatar(rail: string, accent: string): { from: string; to: string; ink: string } {
  const [, rc, rh] = hexToOklch(rail.toLowerCase());
  const [, ac, ah] = hexToOklch(accent.toLowerCase());
  const h = rc >= 0.008 ? rh : ah;
  const base = rc >= 0.008 ? rc : ac;
  const tint = Math.min(0.025, Math.max(0.012, base * 0.5));
  return {
    from: oklchToHex(0.93, tint, h),
    to: oklchToHex(0.87, tint * 1.2, h),
    ink: oklchToHex(0.42, Math.min(0.05, tint * 2), h),
  };
}

/**
 * Accent avatar colors (Dec 15, 2026, proto railAvatarTint "accent"), on the
 * staging build's rule (switchyard-slack-themes, studied Dec 15, 2026):
 *
 * - A flat tile, its lightness 0.16 (OKLCH) away from the rail it sits on:
 *   darker on a light rail, lighter on a dark one, so it flips with the theme
 *   the way the grayscale tiles do (proto railAvatarTintFlip, default on).
 * - Hue from the accent (the sidebar's own when the accent is near grey);
 *   chroma half the accent's, at least the sidebar's, at most 0.09.
 * - Kept apart: while it sits within 0.07 (OKLab) of the rail or the sidebar,
 *   it steps 0.02 further away; while the base ink (#101828 or white) is
 *   under 5:1 on it, it steps 0.015 back. If that fails, the other direction.
 *   One addition to staging: at least 1.3:1 from the rail, so a black rail
 *   doesn't swallow it.
 * - Initials: the tile mixed 85% toward the base ink, then on to 4.5:1.
 *   Ink rule (proto railAvatarInk, Dec 15, 2026): the initials are tiny, so
 *   "fallback" (default) keeps that tinted ink only at 7:1 or more, else gray
 *   900 (white on a dark tile), else pure black. "tinted" stops at 4.5:1;
 *   "neutral" is always gray 900 or white.
 */
function accentAvatar(chrome: DerivedChrome, flip: boolean, inkRule: "fallback" | "tinted" | "neutral" = "fallback"): { from: string; to: string; ink: string } {
  const side = chrome.rail.bg;
  const surfaces = [chrome.rail.bg, chrome.sidebar.bg];
  const dark = flip && contrast(WHITE, side) > contrast(INK, side);
  const base = dark ? WHITE : INK;
  const S = toOklch(side);
  const A = toOklch(chrome.accent);
  const useAccent = A[1] >= 0.04;
  const hue = useAccent ? A[2] : S[2];
  const C = useAccent ? Math.min(Math.max(A[1] / 2, S[1]), 0.09) : Math.min(S[1], 0.03);
  const far = (x: string) => Math.min(...surfaces.map((bg) => oklabDist(x, bg)));
  const tryDir = (dir: number) => {
    let L = Math.max(0, Math.min(1, S[0] + 0.16 * dir));
    let x = fromOklch(L, C, hue);
    for (let i = 0; i < 40 && (far(x) < 0.07 || contrast(x, side) < 1.3) && L > 0 && L < 1; i++) x = fromOklch((L = Math.max(0, Math.min(1, L + 0.02 * dir))), C, hue);
    for (let i = 0; i < 40 && contrast(base, x) < 5 && Math.abs(L - S[0]) > 0.03; i++) x = fromOklch((L -= 0.015 * dir), C, hue);
    return x;
  };
  const passes = (x: string) => contrast(base, x) >= 5 && far(x) >= 0.06 && contrast(x, side) >= 1.3;
  const first = tryDir(dark ? 1 : -1);
  let tile = first;
  if (!passes(first)) {
    const second = tryDir(dark ? -1 : 1);
    tile = passes(second) || (!passes(first) && far(second) > far(first)) ? second : first;
  }
  const tileBase = contrast(WHITE, tile) > contrast(INK, tile) ? WHITE : INK;
  let t = 0.85;
  let ink = mix(tileBase, tile, t);
  while (contrast(ink, tile) < 4.5 && t < 1) ink = mix(tileBase, tile, (t = Math.min(1, t + 0.03)));
  if (inkRule === "neutral" || (inkRule === "fallback" && contrast(ink, tile) < 7)) {
    ink = tileBase;
    if (tileBase === INK && contrast(INK, tile) < 7) ink = "#000000";
  }
  return { from: tile, to: tile, ink };
}

/* OKLab / OKLCH, for the avatar rule above. */
function lin(c: number) { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
function unlin(c: number) { return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; }
function toOklab(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => lin(parseInt(h.slice(i, i + 2), 16)));
  const l = Math.cbrt(0.4122214708 * r! + 0.5363325363 * g! + 0.0514459929 * b!);
  const m = Math.cbrt(0.2119034982 * r! + 0.6806995451 * g! + 0.1073969566 * b!);
  const s = Math.cbrt(0.0883024619 * r! + 0.2817188376 * g! + 0.6299787005 * b!);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function toOklch(hex: string): [number, number, number] {
  const [L, a, b] = toOklab(hex);
  return [L, Math.hypot(a, b), Math.atan2(b, a)];
}
function oklabDist(x: string, y: string) {
  const [a, b] = [toOklab(x), toOklab(y)];
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}
/** OKLCH to hex, pulling chroma in until the color fits sRGB. */
function fromOklch(L: number, C: number, h: number): string {
  for (let c = C; ; c = Math.max(0, c - 0.005)) {
    const a = c * Math.cos(h), b = c * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c === 0 || rgb.every((v) => v >= -0.001 && v <= 1.001)) {
      return "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(1, unlin(Math.max(0, Math.min(1, v))))) * 255).toString(16).padStart(2, "0")).join("");
    }
  }
}
