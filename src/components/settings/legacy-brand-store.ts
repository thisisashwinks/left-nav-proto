"use client";

/**
 * The legacy navigation's own logo (Dec 3, 2026, Ashwin). One logo, any
 * shape — the legacy sidebar shows whatever the agency uploaded there.
 *
 * Copied once: the first time a legacy logo exists while the new
 * navigation has no rectangle logo, it is copied into the new navigation's
 * Branding. After that the two are separate — changing either one never
 * changes the other.
 *
 * Prototype only: module state for the session. The demo seed is proto
 * legacyLogo ("none", "wide", or "square").
 */

import * as React from "react";
import { agency } from "@/components/accounts/accounts-data";
import { useBrand } from "@/components/accounts/brand-store";
import { useBrandingOptional } from "@/components/branding/branding-provider";

const SEEDS = { none: undefined, wide: "/wordmark-acme-agency.svg", square: "/icon-acme-agency.svg" } as const;

/** undefined = follow the seed; null = removed; a string = uploaded. */
let uploaded: string | null | undefined = undefined;
let copied = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function setLegacyLogo(src: string | null) {
  uploaded = src;
  emit();
}

/** The legacy logo, or undefined. */
export function useLegacyLogo(): string | undefined {
  const seed = useBrandingOptional()?.proto.legacyLogo ?? "none";
  const up = React.useSyncExternalStore(subscribe, () => uploaded, () => undefined);
  return up === undefined ? SEEDS[seed] : (up ?? undefined);
}

/** True once the legacy logo was copied into the new navigation. */
export function useLegacyCopied(): boolean {
  return React.useSyncExternalStore(subscribe, () => copied, () => false);
}

/** The one-time copy into the new navigation. Mounted once, in BrandingApplier. */
export function useLegacyLogoCopy() {
  const logo = useLegacyLogo();
  const brand = useBrand();
  const has = Boolean(brand.uploads[agency.id]?.wordmarkSrc);
  React.useEffect(() => {
    if (copied || !logo || has) return;
    copied = true;
    brand.set(agency.id, "wordmarkSrc", logo);
    emit();
  }, [logo, has, brand]);
}
