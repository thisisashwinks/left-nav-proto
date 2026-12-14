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
} from "@/design/branding";
import { useBranding, useBrandingOptional } from "./branding-provider";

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
  const topbarFixed = proto.topbarFixed ?? false;
  const selected = proto.navSelected ?? "solid";
  const ink = proto.inkRule ?? "white3";
  // Dec 14, 2026: accent reach "all" also ends the window gradient in an accent shade.
  const accentGradient = (proto.accentReach ?? "all") === "all";
  return React.useMemo(() => {
    const theme = resolved(live);
    const chrome = isDefaultTheme(theme)
      ? null
      : deriveChrome(theme, mode, { railStep, darkStrength, topbarFixed, selected, ink, accentGradient });
    return {
      accountId: activeThemeAccount,
      theme,
      mode,
      chrome,
      assets: resolveAssets(live, activeThemeAccount),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, activeThemeAccount, mode, railStep, darkStrength, topbarFixed, selected, ink, accentGradient, minimal, keepGradient, keepMode]);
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
      delete root.dataset.brandingFont;
      delete root.dataset.brandingTopbar;
      delete root.dataset.accentReach;
      delete root.dataset.railAvatarFlip;
      delete root.dataset.askBorder;
    };
    if (!chrome) {
      clear();
      return;
    }
    const vars = cssVarsFor(chrome);
    if (chrome.gradient) vars["--brd-gradient"] = chrome.gradient;
    if (chrome.gradientX) vars["--brd-gradient-x"] = chrome.gradientX;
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
    if ((proto.railAvatarFlip ?? true) && chrome.rail.fg.toLowerCase() === "#ffffff") root.dataset.railAvatarFlip = "on";
    else delete root.dataset.railAvatarFlip;
    // Dec 14, 2026 (proto askAiBorder): Ask AI's ring takes the top bar's icon color.
    root.dataset.askBorder = proto.askAiBorder ?? "icon";
    if (chrome.gradient) root.dataset.brandingGradient = "on";
    else delete root.dataset.brandingGradient;
    // Dec 8, 2026: a top bar with no color of its own (kept fixed, or themed to the
    // platform's own ground) leaves the whole top bar area unbranded: no colored
    // gaps or canvas ground around a plain bar (branding.css "Mapping: top bar").
    const plainTop = (proto.topbarFixed ?? false) || chrome.topbar.bg.toUpperCase() === PLAIN_TOPBAR[mode].toUpperCase();
    if (plainTop) root.dataset.brandingTopbar = "plain";
    else delete root.dataset.brandingTopbar;
    if (font && font.id !== "inter") root.dataset.brandingFont = proto.fontScope;
    else delete root.dataset.brandingFont;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- theme moves with chrome
  }, [chrome, mode, font, proto.fontScope, proto.topbarFixed, proto.primaryReach, proto.accentReach, proto.railAvatarFlip, proto.askAiBorder]);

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
      delete root.dataset.brandingFont;
    },
    [],
  );

  useFontLink(fontId);
  // Color mode in Themes (Dec 10, 2026) takes the canvas with it: light stays white, dark goes dark.
  // A user's own choice takes the canvas too, even on the platform's default theme.
  const userChoice = useUserMode().choice;
  useAppModeReach(userChoice || (chrome && (proto.modeScope === "app" || (proto.themeMode ?? true))) ? mode : null);

  useTabTitle(assets.tabTitle?.trim() || undefined);
  useFavicon(assets.favicon || undefined);
  return null;
}
