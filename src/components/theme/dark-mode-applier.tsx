"use client";

import * as React from "react";
import { useBrandingOptional } from "@/components/branding/branding-provider";
import { useLiveChrome } from "@/components/branding/branding-applier";
import { accentFor } from "@/design/branding";
import { usePathname } from "next/navigation";
import { hexToOklch, oklchToHex, stagingDarkPageCss } from "@/design/platform-theme";
import { darkPlanes } from "@/design/dark-tune";
import { darkOverlaysCss } from "./dark-overlays-css";
import { useDarkTune } from "./use-dark-tune";

/**
 * Dark mode engine + bright-image dimming (Dec 18, 2026). /dark-mode only.
 *
 * Engine: `data-dark-engine` on <html> picks which dark the pages wear.
 *   "staging" writes the staging OKLCH stylesheet (design/platform-theme.ts):
 *   ramps, contract tokens and page tokens, scoped to dark page planes.
 *   The accent fed in is the theme's dark accent, as staging feeds its dark
 *   pair's accent; the platform default (and primary reach "chrome") feeds
 *   null, which staging reads as HighLevel blue.
 *   "proto" writes nothing: the prototype's own dark in tokens.css stays.
 *
 * Images: `data-img-dim` ("all" | "community") with `--img-dim` (0–1) and
 * `data-img-dim-hover`. The CSS is in globals.css ("Dark image dimming").
 * brightness(1 − a) is used for the overlay, which gives the same pixels as a
 * black layer at opacity a, and it works on a bare <img> where ::after can't.
 */
export function DarkModeApplier(): null {
  const branding = useBrandingOptional();
  const darkRoute = branding?.darkRoute ?? false;
  const primaryReach = branding?.proto.primaryReach ?? "app";
  const tune = useDarkTune();
  const { chrome, theme } = useLiveChrome();

  const accent = !chrome || primaryReach !== "app" ? null : (theme.fine?.dark?.accent ?? accentFor(theme, "dark"));
  const engine = darkRoute ? tune.engine : null;
  // Page planes tinted by the sidebar's hue (Dec 21, 2026, dark values › Page background).
  const sidebarBg = chrome?.sidebar.bg ?? null;
  const planes = React.useMemo(() => darkPlanes(sidebarBg, tune), [sidebarBg, tune]);

  React.useEffect(() => {
    const root = document.documentElement;
    const id = "proto-staging-dark";
    let style = document.getElementById(id) as HTMLStyleElement | null;
    if (engine !== "staging") {
      style?.remove();
      if (engine) root.dataset.darkEngine = engine;
      else delete root.dataset.darkEngine;
      return;
    }
    if (!style) {
      style = document.createElement("style");
      style.id = id;
      document.head.appendChild(style);
    }
    style.textContent = stagingDarkPageCss(accent, planes);
    root.dataset.darkEngine = "staging";
  }, [engine, accent, planes]);

  React.useEffect(() => {
    const root = document.documentElement;
    if (darkRoute && tune.imageDim && tune.imageDimAmount > 0) {
      root.dataset.imgDim = tune.imageScope;
      root.style.setProperty("--img-dim", String(tune.imageDimAmount / 100));
      if (tune.imageHoverRestore) root.dataset.imgDimHover = "on";
      else delete root.dataset.imgDimHover;
    } else {
      delete root.dataset.imgDim;
      delete root.dataset.imgDimHover;
      root.style.removeProperty("--img-dim");
    }
  }, [darkRoute, tune.imageDim, tune.imageDimAmount, tune.imageHoverRestore, tune.imageScope]);

  /*
   * Tags, tooltips, and coachmarks (Dec 22, 2026): only on Khoi's link,
   * /dark-mode/values. `data-dv-tags` / `data-dv-tip` / `data-dv-coach` on
   * <html> pick the look; the CSS (dark-overlays-css.ts) is written only here,
   * so /dark-mode is untouched. The coachmark card reads the same store itself
   * (nav-tour.tsx). The tooltip and coachmark grounds step up from the raised plane.
   */
  const pathname = usePathname();
  const valuesRoute = darkRoute && !!pathname?.startsWith("/dark-mode/values");
  React.useEffect(() => {
    const root = document.documentElement;
    const id = "proto-dark-values-overlays";
    let style = document.getElementById(id) as HTMLStyleElement | null;
    if (!valuesRoute) {
      style?.remove();
      delete root.dataset.dvTags;
      delete root.dataset.dvTip;
      delete root.dataset.dvCoach;
      for (const v of ["--dv-tag-tint", "--dv-tip-bg", "--dv-coach-bg", "--dv-coach-theme-bg"]) root.style.removeProperty(v);
      return;
    }
    if (!style) {
      style = document.createElement("style");
      style.id = id;
      document.head.appendChild(style);
    }
    style.textContent = darkOverlaysCss();
    const [l, c, h] = hexToOklch(planes.raised);
    const step = (d: number) => oklchToHex(Math.min(1, l + d), c, h);
    root.dataset.dvTags = tune.tagStyle;
    root.dataset.dvTip = tune.tipStyle;
    root.dataset.dvCoach = tune.coachStyle;
    root.style.setProperty("--dv-tag-tint", `${tune.tagTint}%`);
    root.style.setProperty("--dv-tip-bg", step(0.07));
    root.style.setProperty("--dv-coach-bg", step(0.04));
    root.style.setProperty("--dv-coach-theme-bg", sidebarBg ?? planes.raised);
  }, [valuesRoute, tune.tagStyle, tune.tagTint, tune.tipStyle, tune.coachStyle, planes, sidebarBg]);

  React.useEffect(
    () => () => {
      const root = document.documentElement;
      document.getElementById("proto-staging-dark")?.remove();
      delete root.dataset.darkEngine;
      delete root.dataset.imgDim;
      delete root.dataset.imgDimHover;
      root.style.removeProperty("--img-dim");
      document.getElementById("proto-dark-values-overlays")?.remove();
      delete root.dataset.dvTags;
      delete root.dataset.dvTip;
      delete root.dataset.dvCoach;
    },
    [],
  );

  return null;
}
