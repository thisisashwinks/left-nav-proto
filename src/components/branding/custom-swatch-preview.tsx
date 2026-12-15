"use client";

/**
 * Swatch variant C, "Live preview" (Dec 15, 2026, proto customSwatchStyle).
 * A mini sidebar on the left repaints as the colors change; the brand color,
 * the Soft and Bold looks, and the Sidebar / Text & icons / Accent rows sit
 * on the right. Sized for a ~420–460px column.
 */

import * as React from "react";
import type { ContrastAgainst } from "./contrast-picker";
import { AutoTag, PickButton, ResetToAuto, SWATCH_LOOKS, SWATCH_LOOK_NAMES, type SwatchVariantProps } from "./custom-swatch-shared";
import { cn } from "@/lib/utils";
import { contrast, mix } from "@/design/branding";

const WHITE = "#ffffff";
/** Label widths for the five mini nav rows. */
const ROW_WIDTHS = ["62%", "48%", "70%", "40%", "56%"];

/** The decorative sidebar: bars only, no real text. */
function MiniSidebar({ sidebar, text, accent }: { sidebar: string; text: string; accent: string }) {
  const onAccent = contrast(WHITE, accent) >= 3 ? WHITE : text;
  const icon = mix(text, sidebar, 0.62);
  const label = mix(text, sidebar, 0.7);
  return (
    <div
      aria-hidden="true"
      className="flex w-[148px] shrink-0 flex-col gap-[6px] self-start rounded-[10px] p-[12px] shadow-[inset_0_0_0_1px_var(--pg-border)] transition-colors"
      style={{ background: sidebar }}
    >
      <i className="mb-[4px] block h-[8px] w-[60%] rounded-full" style={{ background: mix(text, sidebar, 0.85) }} />
      <i className="mb-[2px] block h-[22px] w-full rounded-[6px]" style={{ background: mix(WHITE, sidebar, 0.7) }} />
      {ROW_WIDTHS.map((w, i) => {
        const sel = i === 0;
        return (
          <span key={i} className="flex h-[22px] items-center gap-[6px] rounded-[6px] px-[8px]" style={sel ? { background: accent } : undefined}>
            <i className="block size-[10px] shrink-0 rounded-[3px]" style={{ background: sel ? onAccent : icon }} />
            <i className="block h-[6px] rounded-full" style={{ width: w, background: sel ? onAccent : label }} />
          </span>
        );
      })}
    </div>
  );
}

/** One color row: the picker button, then Auto or a reset at the far end. */
function ColorRow({ name, value, against, auto, showHex, disabled, onPick, onReset }: {
  name: string;
  value: string;
  against: ContrastAgainst;
  /** Unset: a color with no Auto. */
  auto?: boolean;
  showHex: boolean;
  disabled?: boolean | undefined;
  onPick: (hex: string) => void;
  onReset?: () => void;
}) {
  return (
    <div className="relative flex items-center gap-[8px]">
      <PickButton
        label={name}
        value={value}
        against={against}
        onPick={onPick}
        disabled={disabled}
        className="flex min-w-0 flex-1 items-center gap-[10px] rounded-[8px] p-[4px] text-left hover:bg-pg-bg data-[picking]:bg-pg-bg"
      >
        <span aria-hidden="true" className="size-[24px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: value }} />
        <span className="truncate text-[14px] leading-[20px] text-pg-heading">{name}</span>
        {showHex ? <span className="shrink-0 font-mono text-[12px] leading-[16px] text-pg-muted">{value.toUpperCase()}</span> : null}
      </PickButton>
      {auto === true ? <AutoTag className="mr-[4px] shrink-0" /> : null}
      {auto === false && onReset && !disabled ? <ResetToAuto label={name} onReset={onReset} className="mr-[2px] shrink-0" /> : null}
    </div>
  );
}

export function SwatchPreview({
  brand,
  looks,
  look,
  sidebar,
  text,
  textAuto,
  accent,
  accentAuto,
  showAccent,
  showHex,
  disabled,
  onBrand,
  onLook,
  onSidebar,
  onText,
  onAccent,
}: SwatchVariantProps) {
  return (
    <div className="flex gap-[16px]">
      <MiniSidebar sidebar={sidebar} text={text} accent={accent} />

      <div className="flex min-w-0 flex-1 flex-col gap-[14px]">
        <div className="flex flex-col gap-[8px]">
          <span className="text-[13px] leading-[18px] text-pg-muted">Brand color</span>
          <div className="flex flex-wrap items-center gap-[10px]">
            <PickButton
              label="Brand color"
              value={brand}
              onPick={onBrand}
              disabled={disabled}
              className="size-[36px] shrink-0 rounded-full shadow-[0_0_0_2px_var(--pg-surface,#fff),0_0_0_3px_var(--pg-border-strong,#D0D5DD)] hover:scale-105"
              style={{ background: brand }}
            />
            <span aria-hidden="true" className="h-[24px] w-px shrink-0" style={{ background: "var(--pg-border)" }} />
            <div role="radiogroup" aria-label="Look" className="flex items-center gap-[6px]">
              {SWATCH_LOOKS.map((k) => {
                const sel = look === k;
                return (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    disabled={disabled}
                    onClick={() => onLook(k)}
                    className={cn(
                      "motion-tap flex items-center gap-[6px] rounded-full bg-pg-surface py-[6px] pr-[12px] pl-[6px] text-[13px] leading-[18px] font-medium",
                      sel ? "text-pg-heading shadow-[inset_0_0_0_1.5px_var(--pg-heading)]" : "text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg-bg",
                      disabled && "cursor-not-allowed opacity-50",
                    )}
                  >
                    <span aria-hidden="true" className="size-[20px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: looks[k].bg }} />
                    {SWATCH_LOOK_NAMES[k]}
                  </button>
                );
              })}
            </div>
          </div>
          {showHex ? <span className="-mt-[2px] font-mono text-[12px] leading-[16px] text-pg-muted">{brand.toUpperCase()}</span> : null}
        </div>

        <div aria-hidden="true" className="h-px w-full" style={{ background: "var(--pg-border)" }} />

        <div className="flex flex-col gap-[4px]">
          <ColorRow name="Sidebar" value={sidebar} against={{ color: text, min: 4.5 }} showHex={showHex} disabled={disabled} onPick={onSidebar} />
          <ColorRow
            name="Text & icons"
            value={text}
            against={{ color: sidebar, min: 4.5 }}
            auto={textAuto}
            showHex={showHex}
            disabled={disabled}
            onPick={(hex) => onText(hex)}
            onReset={() => onText(null)}
          />
          {showAccent ? (
            <ColorRow
              name="Accent"
              value={accent}
              against={{ color: sidebar, min: 3 }}
              auto={accentAuto}
              showHex={showHex}
              disabled={disabled}
              onPick={(hex) => onAccent(hex)}
              onReset={() => onAccent(null)}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
