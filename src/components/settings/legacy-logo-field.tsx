"use client";

/**
 * Legacy navigation › Branding (Dec 4, 2026, Ashwin): the original White
 * label logo row — preview, Upload, and Remove — for the legacy sidebar's one
 * logo. No crop and no checks, as the legacy navigation has it today. Shown
 * only while the new navigation is off in Labs (proto legacyLogoSection).
 */

import { BrandAssetRow } from "./logo-upload-field";
import { setLegacyLogo, useLegacyLogo } from "./legacy-brand-store";

export function LegacyLogoField({ onSaved }: { onSaved?: (msg: string) => void }) {
  const logo = useLegacyLogo();
  return (
    <BrandAssetRow
      label="Logo"
      hint="Shown in the legacy navigation's sidebar and in emails."
      spec="PNG, JPG, or SVG · Max 2.5 MB"
      aspect="wide"
      {...(logo ? { src: logo } : {})}
      onPick={(src) => {
        setLegacyLogo(src);
        onSaved?.("Logo saved.");
      }}
      onRemove={() => {
        setLegacyLogo(null);
        onSaved?.("Logo removed.");
      }}
    />
  );
}
