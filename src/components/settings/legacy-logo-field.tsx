"use client";

/**
 * Legacy navigation › Branding (Dec 3, 2026, Ashwin): one logo, any shape,
 * saved on upload — no crop and no checks, as the legacy navigation has it
 * today.
 */

import * as React from "react";
import { Trash2, UploadCloud } from "lucide-react";
import { setLegacyLogo, useLegacyCopied, useLegacyLogo } from "./legacy-brand-store";

export function LegacyLogoField({ onSaved }: { onSaved?: (msg: string) => void }) {
  const logo = useLegacyLogo();
  const copied = useLegacyCopied();
  const input = React.useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col gap-[12px]">
      <div className="flex flex-col gap-[2px]">
        <span className="text-[14px] leading-[20px] font-medium text-pg-heading">Logo</span>
        <p className="text-[13px] leading-[18px] text-pg-muted">Shown in the legacy navigation&apos;s sidebar. Any shape works.</p>
        <p className="text-[13px] leading-[18px] text-pg-muted">PNG, JPG, or SVG · Max 2.5 MB</p>
      </div>
      <div className="flex flex-wrap items-center gap-[12px]">
        <span
          className={
            logo
              ? "flex h-[64px] w-[200px] items-center justify-center rounded-[8px] bg-white p-[12px] shadow-[inset_0_0_0_1px_rgba(16,24,40,0.08)]"
              : "flex h-[64px] w-[200px] items-center justify-center rounded-[8px] border border-dashed border-pg-border-strong text-[13px] leading-[18px] text-pg-muted"
          }
        >
          {logo ? <img src={logo} alt="Legacy navigation logo" className="max-h-full max-w-full object-contain" /> : "No logo"}
        </span>
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="motion-tap flex h-[36px] items-center gap-[6px] rounded-[8px] px-[12px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg"
        >
          <UploadCloud size={16} aria-hidden="true" className="text-pg-muted" />
          {logo ? "Replace logo" : "Upload logo"}
        </button>
        {logo ? (
          <button
            type="button"
            aria-label="Remove legacy logo"
            onClick={() => {
              setLegacyLogo(null);
              onSaved?.("Legacy logo removed.");
            }}
            className="motion-tap flex size-[36px] items-center justify-center rounded-[8px] text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg hover:text-[var(--hr-error-600)]"
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {copied ? (
        <p className="text-[13px] leading-[18px] text-pg-muted">
          This logo was copied to the new navigation&apos;s Branding. Changing it here won&apos;t change the new navigation.
        </p>
      ) : null}
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f || !f.type.startsWith("image/")) return;
          const r = new FileReader();
          r.onload = () => {
            setLegacyLogo(String(r.result));
            onSaved?.("Legacy logo saved.");
          };
          r.readAsDataURL(f);
        }}
      />
    </div>
  );
}
