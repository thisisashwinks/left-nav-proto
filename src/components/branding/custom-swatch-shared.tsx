"use client";

/**
 * Shared pieces for the Custom theme's swatch variants (Dec 15, 2026, proto
 * customSwatchStyle). Each variant is its own file and only lays things out:
 * the colors, the handlers, and the button that opens the color picker all
 * come from here, so the variants stay interchangeable.
 */

import * as React from "react";
import { ContrastPicker, type ContrastAgainst, type ContrastLook } from "./contrast-picker";
import { useBrandingOptional } from "@/components/branding/branding-provider";
import { cn } from "@/lib/utils";
import type { CustomLook } from "@/design/branding";

export type SwatchLooks = Record<CustomLook, { bg: string; accent: string | null }>;

/** Everything a swatch variant needs. Colors are hex; "Auto" fields still carry the color in use. */
export interface SwatchVariantProps {
  /** The brand color the looks are made from. */
  brand: string;
  /** Soft and Bold, made from the brand: the sidebar color each would paint, and its accent. */
  looks: SwatchLooks;
  /** The look in use, or null when the sidebar was set by hand. */
  look: CustomLook | null;
  sidebar: string;
  text: string;
  /** True while Text & icons is worked out, not set. */
  textAuto: boolean;
  accent: string;
  accentAuto: boolean;
  /** proto customAccentField: false hides Accent entirely. */
  showAccent: boolean;
  /** proto customHex: show hex codes under names. Off by default. */
  showHex: boolean;
  disabled?: boolean | undefined;
  onBrand: (hex: string) => void;
  onLook: (look: CustomLook) => void;
  onSidebar: (hex: string) => void;
  /** null resets to Auto. */
  onText: (hex: string | null) => void;
  /** null resets to Auto. */
  onAccent: (hex: string | null) => void;
  /** Color cards' Auto tag spot (proto customAutoTag). */
  autoPlace?: "band" | "bandTop" | "header" | "under" | undefined;
  /** Color cards' reset × spot (proto customResetPlace). */
  resetPlace?: "header" | "hover" | "band" | undefined;
  /** The Accent card's info tip, when the layout names one. */
  accentInfo?: string | undefined;
}

/** The order the looks show in (Deep slots in here with dark mode). */
export const SWATCH_LOOKS: CustomLook[] = ["soft", "bold"];
export const SWATCH_LOOK_NAMES: Record<CustomLook, string> = { soft: "Soft", bold: "Bold" };

function usePickerLook(): ContrastLook {
  const p = useBrandingOptional()?.proto;
  return { showRatio: p?.showRatio ?? false, area: p?.pickerArea ?? "none", header: p?.pickerHeader ?? "none", hatch: p?.pickerHatch ?? "steady", fixIcon: p?.fixTagIcon ?? false };
}

/**
 * A button that opens the color picker for one color. Lay out its children
 * however the variant likes; `className` styles the button itself. While the
 * picker is open the button carries `data-picking` (style it with
 * `data-[picking]:…`).
 */
export function PickButton({
  label,
  value,
  against,
  onPick,
  disabled,
  className,
  style,
  children,
  openSignal,
  title,
}: {
  /** Names the color for screen readers and the picker's header, e.g. "Accent". */
  label: string;
  value: string;
  against?: ContrastAgainst | undefined;
  onPick: (hex: string) => void;
  disabled?: boolean | undefined;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  /** Opens the picker each time this number goes up (e.g. the first click on a tile that holds the button). */
  openSignal?: number;
  title?: string;
}) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    if (openSignal) setOpen(true);
  }, [openSignal]);
  const look = usePickerLook();
  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={/ colou?r$/i.test(label) ? label : `${label} color`}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-picking={open ? "" : undefined}
        disabled={disabled}
        title={title}
        onClick={() => setOpen((o) => !o)}
        className={cn("motion-tap", disabled && "cursor-not-allowed opacity-50", className)}
        style={style}
      >
        {children}
      </button>
      {open && ref.current ? (
        <ContrastPicker anchor={ref.current} value={value} {...(against ? { against } : {})} label={label} look={look} onClose={() => setOpen(false)} onChange={onPick} />
      ) : null}
    </>
  );
}

/** The small "Auto" tag (Dec 15, 2026): a pill, for the top right of a card. */
export function AutoTag({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <span style={style} className={cn("inline-flex h-[18px] items-center rounded-full bg-pg-bg px-[6px] text-[11px] leading-[16px] font-medium text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border)]", className)}>
      Auto
    </span>
  );
}

/** Resets an Auto-able color back to Auto: a small × for a card's corner. */
export function ResetToAuto({ label, onReset, className }: { label: string; onReset: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-label={`Reset ${label.toLowerCase()} to auto`}
      title="Reset to auto"
      onClick={onReset}
      className={cn("motion-tap grid size-[20px] place-items-center rounded-[5px] text-pg-muted hover:bg-pg-bg hover:text-pg-heading", className)}
    >
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
    </button>
  );
}
