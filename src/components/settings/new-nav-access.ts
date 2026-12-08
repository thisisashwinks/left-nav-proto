"use client";

/**
 * What White label shows for the new navigation, from the two Labs flags
 * (Dec 8, 2026):
 *
 *  1. The new navigation itself (Switchyard).
 *  2. "Customize theming and branding for the new navigation" — needs 1.
 *
 * menu   "full"   Both on: Logos, Themes, Advanced, and Custom code.
 *        "logos"  Only 1, with proto navFlagScope "themes": Logos only.
 *        "none"   Otherwise: no New navigation part.
 * legacyToggle  The old "run your custom CSS and JS on the new navigation"
 *        switch. Only while 1 is on and 2 is off; deprecated once 2 is on,
 *        when the new navigation has its own CSS and JS.
 */

import { useBrandingOptional } from "@/components/branding/branding-provider";
import { useLabs } from "./labs-state";

export type NewNavMenu = "full" | "logos" | "none";

export function useNewNavAccess() {
  const labs = useLabs();
  const scope = useBrandingOptional()?.proto.navFlagScope ?? "all";
  const switchyard = labs.agencyOn;
  const full = labs.brandingOn;
  const menu: NewNavMenu = full ? "full" : switchyard && scope === "themes" ? "logos" : "none";
  return { switchyard, full, scope, menu, legacyToggle: switchyard && !full };
}

/** The Labs flag's name: "branding" only while it brings the logos too. */
export function navFlagName(scope: "all" | "themes"): string {
  return scope === "all"
    ? "Customize theming and branding for the new navigation"
    : "Customize theming for the new navigation";
}
