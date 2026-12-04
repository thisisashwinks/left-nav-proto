"use client";

/**
 * Multiple white label brands (Dec 4, 2026, Ashwin). Up to 2 per agency.
 * One is the default; the dropdown picks which one the page edits.
 *
 * Each brand has its own details (name, email, phone, policies, domain)
 * and — while proto brandsLinked is on — its own look: both navigations'
 * logos and themes and both custom CSS and JS. Only the brand being edited
 * lives in the real stores; the others wait here as a snapshot, and a
 * switch swaps them (see useBrandSwitch in brand-bar.tsx).
 *
 * Prototype only: module state for the session.
 */

import * as React from "react";
import type { AvatarTile, BrandName, BrandUpload } from "@/components/accounts/brand-store";
import type { BrandingTheme } from "@/design/branding";
import type { SurfaceTheme } from "@/design/theme";

export const MAX_BRANDS = 2;

export interface BrandDetails {
  brandName: string;
  brandEmail: string;
  brandPhone: string;
  privacy: string;
  terms: string;
  domain: string;
}

/** Everything a brand paints: both navigations' logos, themes, and code. */
export interface BrandLook {
  upload: BrandUpload | undefined;
  name: BrandName | undefined;
  avatar: AvatarTile | undefined;
  theme: BrandingTheme | null;
  legacyLogo: string | null | undefined;
  navTheme: SurfaceTheme;
  code: { css: string; js: string; newCss: string; newJs: string; onNewNav: boolean };
}

export interface Brand {
  id: string;
  details: BrandDetails;
  /** Null while it's the brand being edited: its look is in the live stores. "blank" = a new brand, not yet shown. */
  look: BrandLook | "blank" | null;
}

interface State {
  brands: Brand[];
  activeId: string;
  defaultId: string;
}

const POLICY = "http://www.freeprivacypolicy.com/live/cb4fec29-c7b0-4bd1-90d7-4e3aa62b657c";

let state: State = {
  brands: [
    {
      id: "b1",
      details: {
        brandName: "Acme Agency",
        brandEmail: "korada.chowhan@gohighlevel.com",
        brandPhone: "+1 775 980 2006",
        privacy: POLICY,
        terms: POLICY,
        domain: "app.acmeagency.com",
      },
      look: null,
    },
  ],
  activeId: "b1",
  defaultId: "b1",
};
let seq = 1;

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
function put(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

export function useBrands(): State {
  return React.useSyncExternalStore(subscribe, () => state, () => state);
}
export function getBrands(): State {
  return state;
}

export function activeBrand(s: State = state): Brand {
  return s.brands.find((b) => b.id === s.activeId) ?? s.brands[0]!;
}

export const BLANK_DETAILS: BrandDetails = { brandName: "", brandEmail: "", brandPhone: "", privacy: "", terms: "", domain: "" };

/** Edits the active brand's details (Save on the page). */
export function setActiveDetails(patch: Partial<BrandDetails>) {
  put({
    ...state,
    brands: state.brands.map((b) => (b.id === state.activeId ? { ...b, details: { ...b.details, ...patch } } : b)),
  });
}

/**
 * Makes `id` the brand being edited. `outgoing` is the look leaving the live
 * stores (null when looks aren't per brand). Returns the incoming look to
 * load, or null when there's nothing to load.
 */
export function switchTo(id: string, outgoing: BrandLook | null): BrandLook | "blank" | null {
  if (id === state.activeId) return null;
  const target = state.brands.find((b) => b.id === id);
  if (!target) return null;
  const incoming = target.look;
  put({
    ...state,
    activeId: id,
    brands: state.brands.map((b) =>
      b.id === state.activeId ? { ...b, look: outgoing ?? b.look } : b.id === id ? { ...b, look: null } : b,
    ),
  });
  return outgoing ? incoming : null;
}

/** A new, empty brand. Returns its id, or null at the limit. */
export function addBrand(details: Partial<BrandDetails> = {}): string | null {
  if (state.brands.length >= MAX_BRANDS) return null;
  seq += 1;
  const id = `b${seq}`;
  put({ ...state, brands: [...state.brands, { id, details: { ...BLANK_DETAILS, ...details }, look: "blank" }] });
  return id;
}

export function setDefaultBrand(id: string) {
  put({ ...state, defaultId: id });
}

/** Removes a brand that isn't the default or the one being edited. */
export function removeBrand(id: string) {
  if (id === state.defaultId || id === state.activeId) return;
  put({ ...state, brands: state.brands.filter((b) => b.id !== id) });
}
