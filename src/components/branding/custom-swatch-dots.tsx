"use client";

/**
 * Swatch variant D, "Light dots" (Dec 15, 2026, proto customSwatchStyle).
 * No boxes around the colors, just dots and names: a soft band holds the
 * brand dot and the Soft and Bold looks, and below it Sidebar, Text and
 * icons, and Accent sit as plain dots. "Auto" is a tag at the top right of
 * an item; once a color is set by hand, a reset × takes its place.
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import { AutoTag, PickButton, ResetToAuto, SWATCH_LOOKS, SWATCH_LOOK_NAMES, type SwatchVariantProps } from "./custom-swatch-shared";

const HAIRLINE = "shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]";

function DotItem({
  label,
  value,
  against,
  disabled,
  showHex,
  auto,
  onPick,
  onReset,
}: {
  label: string;
  value: string;
  against: { color: string; min: number };
  disabled?: boolean | undefined;
  showHex: boolean;
  /** Unset: a color with no Auto. */
  auto?: boolean;
  onPick: (hex: string) => void;
  onReset?: () => void;
}) {
  return (
    <div className="relative min-w-0">
      <PickButton
        label={label}
        value={value}
        against={against}
        onPick={onPick}
        disabled={disabled}
        className="flex h-full w-full flex-col items-center justify-start gap-[8px] rounded-[10px] px-[4px] py-[12px] hover:bg-pg-bg focus-visible:bg-pg-bg data-[picking]:bg-pg-bg"
      >
        <span aria-hidden="true" className={cn("size-[40px] rounded-full", HAIRLINE)} style={{ background: value }} />
        <span className="flex max-w-full flex-col items-center">
          <span className="max-w-full truncate text-[13px] leading-[18px] font-medium text-pg-heading">{label}</span>
          {showHex ? <span className="font-mono text-[12px] leading-[16px] text-pg-muted">{value.toUpperCase()}</span> : null}
        </span>
      </PickButton>
      {auto === true ? <AutoTag className="pointer-events-none absolute top-[4px] right-[4px]" /> : null}
      {auto === false && onReset && !disabled ? <ResetToAuto label={label} onReset={onReset} className="absolute top-[4px] right-[4px]" /> : null}
    </div>
  );
}

export function SwatchDots({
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
    <div className="flex flex-col gap-[16px]">
      <div className="flex items-center gap-[16px] rounded-[12px] bg-pg-bg p-[16px]">
        <PickButton
          label="Brand color"
          value={brand}
          onPick={onBrand}
          disabled={disabled}
          className="size-[48px] shrink-0 rounded-full hover:scale-105"
          style={{ background: brand, boxShadow: "0 0 0 3px var(--pg-surface, #fff), 0 0 0 4px var(--pg-border-strong, #D0D5DD)" }}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[14px] leading-[20px] font-medium text-pg-heading">Brand color</span>
          <span className="text-[13px] leading-[18px] text-pg-muted">Pick a look for the sidebar</span>
          {showHex ? <span className="font-mono text-[12px] leading-[16px] text-pg-muted">{brand.toUpperCase()}</span> : null}
        </div>
        <div role="radiogroup" aria-label="Look" className="flex shrink-0 gap-[12px]">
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
                  "motion-tap flex flex-col items-center gap-[6px] text-[12px] leading-[16px]",
                  sel ? "font-semibold text-pg-heading" : "text-pg-text",
                  disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-[32px] rounded-full"
                  style={{
                    background: looks[k].bg,
                    boxShadow: sel
                      ? "inset 0 0 0 1px rgba(16,24,40,.12), 0 0 0 2px var(--pg-surface, #fff), 0 0 0 4px var(--pg-heading)"
                      : "inset 0 0 0 1px rgba(16,24,40,.12)",
                  }}
                />
                {SWATCH_LOOK_NAMES[k]}
              </button>
            );
          })}
        </div>
      </div>

      <div className={cn("grid gap-[8px]", showAccent ? "grid-cols-3" : "grid-cols-2")}>
        <DotItem label="Sidebar" value={sidebar} against={{ color: text, min: 4.5 }} disabled={disabled} showHex={showHex} onPick={onSidebar} />
        <DotItem
          label="Text & icons"
          value={text}
          against={{ color: sidebar, min: 4.5 }}
          disabled={disabled}
          showHex={showHex}
          auto={textAuto}
          onPick={(hex) => onText(hex)}
          onReset={() => onText(null)}
        />
        {showAccent ? (
          <DotItem
            label="Accent"
            value={accent}
            against={{ color: sidebar, min: 3 }}
            disabled={disabled}
            showHex={showHex}
            auto={accentAuto}
            onPick={(hex) => onAccent(hex)}
            onReset={() => onAccent(null)}
          />
        ) : null}
      </div>
    </div>
  );
}
