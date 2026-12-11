"use client";

/**
 * Contrast help for Advanced › Colors (Dec 8, 2026, from the "Contrast fix
 * options" artifact, options A and C):
 *
 *  - ContrastFlag: a failing cell shows its ratio as a red pill; clicking it
 *    opens a popover of passing shades (same hue, lightness moved).
 *  - ContrastPicker: a Figma-style picker on the swatch. The ratio and an AA
 *    badge sit at the top; the shade field draws where AA starts, and dots
 *    the area that fails.
 *  - passingShades / nearestPassing: the shades both use, and "Fix colors".
 *  - ContrastInlineFix: a "Use #hex" button under a failing field (default).
 *  - Copy is plain English (readability()); ratios only with proto showRatio.
 *
 * Proto contrastHelp ("flags" default, "fix", "both", "off") and
 * contrastPicker (on by default) decide which show.
 */

import * as React from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Check, Pipette, X } from "lucide-react";
import { contrast, INK, normalizeHex, WHITE } from "@/design/branding";
import { cn } from "@/lib/utils";

/** What a color is read against: the other color of its pair and the ratio it needs. */
export interface ContrastAgainst {
  color: string;
  /** 4.5 for text, 3 for icons and the accent. */
  min: number;
  /** Show a failing pill on this cell (foreground cells); the picker header shows either way. */
  flag?: boolean;
  /**
   * This color is a background whose text adjusts on its own (Dec 9, 2026), so the picker
   * hatches only colors that neither white nor dark text can be read on. Unset: true for
   * background cells (no `flag`), false for text, icon, and accent cells.
   */
  adapts?: boolean;
}

/* ---------------------------------------------------------------- color math */

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((c) => Math.round(clamp(c, 0, 255)).toString(16).padStart(2, "0")).join("").toUpperCase();
}
export function hexToHsv(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map((c) => c / 255) as [number, number, number];
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [((h * 60) + 360) % 360, max ? d / max : 0, max];
}
export function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map((c) => c / 255) as [number, number, number];
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  }
  return [((h * 60) + 360) % 360, s, l];
}
function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

/** The first shade of `hex` (same hue and saturation) that reaches `min` against `bg`, going darker or lighter. */
function walk(hex: string, bg: string, min: number, dir: -1 | 1): string | null {
  const [h, s, l] = hexToHsl(hex);
  for (let L = l; L >= 0 && L <= 1; L += dir * 0.005) {
    const c = hslToHex(h, s, clamp(L, 0, 1));
    if (contrast(c, bg) >= min) return c;
  }
  return null;
}

export interface Shade {
  hex: string;
  ratio: number;
  label: string;
}

/** Passing shades for `hex` on `bg`: the nearest darker and lighter ones, and a stronger one. */
export function passingShades(hex: string, bg: string, min: number): Shade[] {
  const out: Shade[] = [];
  const add = (c: string | null, label: string) => {
    if (c && !out.some((o) => o.hex === c)) out.push({ hex: c, ratio: contrast(c, bg), label });
  };
  const darker = walk(hex, bg, min, -1);
  const lighter = walk(hex, bg, min, 1);
  // The nearer of the two first.
  const near = [darker, lighter].filter(Boolean).sort((a, b) => Math.abs(hexToHsl(a!)[2] - hexToHsl(hex)[2]) - Math.abs(hexToHsl(b!)[2] - hexToHsl(hex)[2]));
  for (const c of near) add(c, c === darker ? "Darker" : "Lighter");
  const strong = min < 4.5 ? 4.5 : 7;
  add(walk(near[0] ?? hex, bg, strong, near[0] === lighter ? 1 : -1), "Stronger");
  return out;
}

/** The nearest passing shade, for "Fix colors". */
export function nearestPassing(hex: string, bg: string, min: number): string {
  if (contrast(hex, bg) >= min) return hex;
  return passingShades(hex, bg, min)[0]?.hex ?? (contrast("#FFFFFF", bg) >= contrast("#101828", bg) ? "#FFFFFF" : "#101828");
}

export const fmtRatio = (r: number) => `${(Math.floor(r * 100) / 100).toFixed(2)}`;

/**
 * Plain English for a ratio (Dec 8, 2026): customers pushed back on
 * "accessibility" and AA, so the UI says how easy a color is to read.
 * Text needs 4.5 ("read"); icons and the accent need 3 ("see").
 */
export function readability(ratio: number, min: number): { label: string; ok: boolean } {
  const verb = min >= 4.5 ? "read" : "see";
  if (ratio >= Math.max(7, min * 1.5)) return { label: `Very easy to ${verb}`, ok: true };
  if (ratio >= min) return { label: `Easy to ${verb}`, ok: true };
  if (ratio >= min * 0.67) return { label: `Might be difficult to ${verb}`, ok: false };
  return { label: `Hard to ${verb}`, ok: false };
}

/** Proto knobs the contrast UI reads; passed in so this file stays free of the branding context. */
export interface ContrastLook {
  /** Show the numeric ratio next to the plain label (off by default). */
  showRatio?: boolean;
  /** How the picker marks colors: a cross-hatch on the hard-to-read area (default, "don't pick here"), a one-way hash, dots on it, or dots on the easy-to-read area. */
  area?: "none" | "cross" | "hash" | "dots" | "reversed";
  /** The picker's top row: nothing (default), plain words ("Easy to read"), or the ratio with an AA badge. */
  header?: "none" | "words" | "ratio";
  /** What the hatch measures: "steady" (default) stays put while you pick; "live" follows the paired color as it changes. */
  hatch?: "steady" | "live";
  /** The warning icon in the Use fix tag (Dec 10, 2026): hidden by default. */
  fixIcon?: boolean;
}

/* ---------------------------------------------------------------- popover */

/** A portalled popover under (or above) `anchor`; closes on a click outside or Escape. */
function Popover({ anchor, onClose, width, children, label }: { anchor: HTMLElement; onClose: () => void; width: number; children: React.ReactNode; label: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState<{ left: number; top: number } | null>(null);
  const place = React.useCallback(() => {
    const r = anchor.getBoundingClientRect();
    const h = ref.current?.offsetHeight ?? 300;
    const below = window.innerHeight - r.bottom - 8 >= h;
    setPos({
      left: clamp(r.left, 8, window.innerWidth - width - 8),
      top: below ? r.bottom + 6 : Math.max(8, r.top - h - 6),
    });
  }, [anchor, width]);
  React.useLayoutEffect(() => place(), [place]);
  React.useEffect(() => {
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !anchor.contains(t)) onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        anchor.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key, true);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key, true);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [anchor, onClose, place]);
  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-label={label}
      data-branding-portal=""
      data-page-theme={anchor.closest("[data-page-theme]")?.getAttribute("data-page-theme") ?? undefined}
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999, width }}
      className="motion-panel-in fixed z-[120] rounded-[8px] bg-pg-surface p-[12px] font-sans shadow-[0_12px_16px_-4px_rgba(16,24,40,0.08),0_4px_6px_-2px_rgba(16,24,40,0.03),0_0_0_1px_var(--pg-border)]"
    >
      {children}
    </div>,
    document.body,
  );
}

/* ---------------------------------------------------------------- C: the flag */

/** The failing pill inside a hex field, and its popover of passing shades. */
export function ContrastFlag({ value, against, label, onPick, look }: { value: string; against: ContrastAgainst; label: string; onPick: (hex: string) => void; look?: ContrastLook }) {
  const [open, setOpen] = React.useState(false);
  const btn = React.useRef<HTMLButtonElement>(null);
  const ratio = contrast(value, against.color);
  const shades = React.useMemo(() => (open ? passingShades(value, against.color, against.min) : []), [open, value, against.color, against.min]);
  if (ratio >= against.min) return null;
  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${readability(ratio, against.min).label.toLowerCase()}. Show easier-to-read shades`}
        title="Show easier-to-read shades"
        onClick={() => setOpen((o) => !o)}
        className="motion-tap flex h-[20px] shrink-0 items-center rounded-full bg-[var(--hr-error-50)] px-[6px] text-[11px] leading-[16px] font-semibold text-[var(--hr-error-700)] tabular-nums shadow-[inset_0_0_0_1px_var(--hr-error-200)] hover:bg-[var(--hr-error-100)]"
      >
        {look?.showRatio ? `${fmtRatio(ratio).replace(/0$/, "")}:1` : readability(ratio, against.min).label.replace(/^Might be difficult/, "Hard")}
      </button>
      {open && btn.current ? (
        <Popover anchor={btn.current} onClose={() => setOpen(false)} width={260} label={`Easier-to-read shades for ${label.toLowerCase()}`}>
          <p className="text-[13px] leading-[18px] font-semibold text-pg-heading">Easier-to-read shades</p>
          <p className="mb-[8px] text-[12px] leading-[16px] text-pg-muted">Same color, lighter or darker, so it stands out on its background.</p>
          <div className="flex flex-col gap-[2px]">
            {shades.map((s) => (
              <button
                key={s.hex}
                type="button"
                onClick={() => {
                  onPick(s.hex);
                  setOpen(false);
                }}
                className="motion-tap flex h-[36px] items-center gap-[8px] rounded-[6px] px-[6px] text-left hover:bg-pg"
              >
                <span aria-hidden="true" className="relative size-[24px] shrink-0 overflow-hidden rounded-[6px] shadow-[inset_0_0_0_1px_var(--pg-border-strong)]" style={{ background: against.color }}>
                  <span className="absolute inset-[6px] rounded-[3px]" style={{ background: s.hex }} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[13px] leading-[18px] text-pg-heading">{s.hex}</span>
                  <span className="block text-[12px] leading-[16px] text-pg-muted">{s.label}</span>
                </span>
                <span className="shrink-0 text-[12px] font-semibold text-[var(--hr-success-700)] tabular-nums">
                  {look?.showRatio ? `${fmtRatio(s.ratio)}:1` : readability(s.ratio, against.min).label.replace(/ to (read|see)$/, "")}
                </span>
              </button>
            ))}
            {shades.length === 0 ? <p className="text-[13px] text-pg-muted">No shade of this color passes. Try another color.</p> : null}
          </div>
        </Popover>
      ) : null}
    </>
  );
}

/* ------------------------------------------------- inline: one-click fix */

/**
 * Under a failing field (Dec 8, 2026): the plain label and one button that
 * applies the nearest easier-to-read shade. No popover.
 */
/** The shade the inline fix would apply, or null when the color already reads well. */
export function inlineFixFor(value: string, against: ContrastAgainst): string | null {
  if (contrast(value, against.color) >= against.min) return null;
  const fix = nearestPassing(value, against.color, against.min);
  return fix.toUpperCase() === value.toUpperCase() ? null : fix;
}

/**
 * The fix as a tag inside the field (Dec 8, 2026): "Use" and a swatch of the
 * nearest easier-to-read shade, no hex. Clicking it applies the shade.
 */
export function ContrastFixTag({ value, against, onPick, look, fixTo }: { value: string; against: ContrastAgainst; onPick: (hex: string) => void; look?: ContrastLook; /** A fix worked out by the caller (Dec 11, 2026), e.g. the shade that clears the whole theme. */ fixTo?: string | null }) {
  const fix = React.useMemo(() => (fixTo !== undefined ? fixTo : inlineFixFor(value, against)), [value, against, fixTo]);
  if (!fix) return null;
  const own = readability(contrast(value, against.color), against.min);
  // A caller's fix is about the whole theme, not this pair: say so plainly.
  const r = fixTo !== undefined ? { ...own, label: "Some colors may be hard to read" } : own;
  return (
    <button
      type="button"
      onClick={() => onPick(fix)}
      aria-label={`${r.label}. Use ${fix} instead`}
      title={`${r.label}${look?.showRatio ? ` (${fmtRatio(contrast(value, against.color))}:1)` : ""}. Click to use this shade.`}
      className="motion-tap flex h-[22px] shrink-0 items-center gap-[5px] rounded-full bg-[color-mix(in_oklab,var(--hr-warning-500)_14%,var(--pg-surface))] pr-[4px] pl-[7px] text-[12px] leading-[16px] font-medium text-[var(--hr-warning-700)] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--hr-warning-500)_40%,transparent)] hover:bg-[color-mix(in_oklab,var(--hr-warning-500)_24%,var(--pg-surface))] focus-visible:outline-2 focus-visible:outline-[var(--hr-primary-600)]"
    >
      {look?.fixIcon ? <AlertTriangle size={12} aria-hidden="true" className="shrink-0" /> : null}
      Use
      <span aria-hidden="true" className="h-[14px] w-[22px] shrink-0 rounded-[4px] shadow-[inset_0_0_0_1px_rgba(16,24,40,0.2)]" style={{ background: fix }} />
    </button>
  );
}

/** The earlier version, a line under the field. Kept for reference; not rendered. */
export function ContrastInlineFix({ value, against, onPick, look }: { value: string; against: ContrastAgainst; onPick: (hex: string) => void; look?: ContrastLook }) {
  const ratio = contrast(value, against.color);
  const fix = React.useMemo(() => (ratio < against.min ? nearestPassing(value, against.color, against.min) : null), [ratio, value, against.color, against.min]);
  if (!fix || fix.toUpperCase() === value.toUpperCase()) return null;
  const r = readability(ratio, against.min);
  return (
    <div className="flex flex-wrap items-center gap-x-[6px] gap-y-[2px] text-[12px] leading-[16px]">
      <span className="flex items-center gap-[4px] text-[var(--hr-warning-700)]">
        <AlertTriangle size={12} aria-hidden="true" className="shrink-0" />
        {r.label}
        {look?.showRatio ? <span className="text-pg-muted tabular-nums">({fmtRatio(ratio)}:1)</span> : null}
      </span>
      <button
        type="button"
        onClick={() => onPick(fix)}
        className="motion-tap flex h-[20px] items-center gap-[4px] rounded-[4px] font-medium text-[var(--hr-primary-700)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--hr-primary-600)]"
      >
        <span aria-hidden="true" className="size-[10px] shrink-0 rounded-[3px] shadow-[inset_0_0_0_1px_rgba(16,24,40,0.2)]" style={{ background: fix }} />
        Use {fix.toUpperCase()}
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------- the picker */

const FIELD_W = 236;
const FIELD_H = 200;

/** The boundaries (in brightness) where `ok` stops and starts holding, per saturation step: [s, vLow?, vHigh?]. */
function boundary(h: number, ok: (hex: string) => boolean) {
  const pts: { s: number; lo: number | null; hi: number | null }[] = [];
  for (let i = 0; i <= 40; i++) {
    const s = i / 40;
    // Ratio against brightness is V-shaped: find where each side drops below `min`.
    let lo: number | null = null, hi: number | null = null;
    let prevPass = ok(hsvToHex(h, s, 0));
    for (let j = 1; j <= 100; j++) {
      const v = j / 100;
      const pass = ok(hsvToHex(h, s, v));
      if (prevPass && !pass && lo === null) lo = v;
      if (!prevPass && pass) hi = v;
      prevPass = pass;
    }
    pts.push({ s, lo, hi });
  }
  return pts;
}

/** Figma-style: ratio and AA at the top, the shade field with the AA line, hue, eyedropper, and hex or HSB. */
export function ContrastPicker({
  anchor,
  value,
  against,
  onChange,
  onClose,
  label,
  look,
}: {
  anchor: HTMLElement;
  value: string;
  against?: ContrastAgainst;
  look?: ContrastLook;
  onChange: (hex: string) => void;
  onClose: () => void;
  label: string;
}) {
  const [hsv, setHsv] = React.useState<[number, number, number]>(() => hexToHsv(value));
  const [h, s, v] = hsv;
  const hex = hsvToHex(h, s, v);
  // Follow outside changes (a suggestion, a typed hex) without fighting the drag.
  React.useEffect(() => {
    if (normalizeHex(value)?.toUpperCase() !== hex) setHsv(hexToHsv(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const commit = (next: [number, number, number]) => {
    setHsv(next);
    const out = hsvToHex(...next);
    if (out !== normalizeHex(value)?.toUpperCase()) onChange(out);
  };
  const ratio = against ? contrast(hex, against.color) : null;
  const area = look?.area ?? "none";
  const header = look?.header ?? "none";
  const verb = (against?.min ?? 4.5) >= 4.5 ? "read" : "see";
  const pass = ratio !== null && against ? ratio >= against.min : true;
  /*
   * The hatch stays put while you pick (Dec 9, 2026). Picking a background re-picks its text
   * live, so measuring against "the text right now" made the hatch jump away from the dot.
   * Steady: a background whose text adapts hatches only colors no text reads on (white or
   * dark); any other color measures against its pair as it was when the picker opened.
   */
  const steady = (look?.hatch ?? "steady") === "steady";
  const [opened] = React.useState(against);
  const adapts = steady && !!against && (against.adapts ?? !against.flag);
  const hatchColor = steady ? (opened ?? against)?.color : against?.color;
  const hatchMin = against?.min ?? 4.5;
  const line = React.useMemo(
    () =>
      !against
        ? null
        : adapts
          ? boundary(h, (c) => contrast(c, WHITE) >= hatchMin || contrast(c, INK) >= hatchMin)
          : boundary(h, (c) => contrast(c, hatchColor!) >= hatchMin),
    [h, !!against, adapts, hatchColor, hatchMin],
  );

  const drag = (el: HTMLElement, at: (x: number, y: number) => void) => (e: React.PointerEvent) => {
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent | React.PointerEvent) => {
      const r = el.getBoundingClientRect();
      at(clamp((ev.clientX - r.left) / r.width, 0, 1), clamp((ev.clientY - r.top) / r.height, 0, 1));
    };
    move(e);
    const up = () => {
      el.removeEventListener("pointermove", move as (ev: PointerEvent) => void);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move as (ev: PointerEvent) => void);
    el.addEventListener("pointerup", up);
  };
  const fieldRef = React.useRef<HTMLDivElement>(null);
  const hueRef = React.useRef<HTMLDivElement>(null);
  const [mode, setMode] = React.useState<"hex" | "hsb">("hex");
  const [draft, setDraft] = React.useState<string | null>(null);
  const eyedrop = typeof window !== "undefined" && "EyeDropper" in window;

  // The AA line(s) and the failing area, in field pixels.
  const y = (vv: number) => (1 - vv) * FIELD_H;
  const xs = (ss: number) => ss * FIELD_W;
  let failPath = "";
  const lines: string[] = [];
  if (line) {
    const top = line.map((p) => [xs(p.s), y(p.hi ?? 1)] as const);
    const bot = line.map((p) => [xs(p.s), y(p.lo ?? (p.hi === null ? 1 : 0))] as const);
    // Fails between `lo` and `hi`: polygon down the top edge, back along the bottom.
    const anyFail = line.some((p) => p.lo !== null);
    if (anyFail) {
      failPath = "M" + top.map((p) => p.join(",")).join(" L") + " L" + [...bot].reverse().map((p) => p.join(",")).join(" L") + " Z";
      if (line.some((p) => p.hi !== null)) lines.push("M" + line.filter((p) => p.hi !== null).map((p) => `${xs(p.s)},${y(p.hi!)}`).join(" L"));
      if (line.some((p) => p.lo !== null)) lines.push("M" + line.filter((p) => p.lo !== null).map((p) => `${xs(p.s)},${y(p.lo!)}`).join(" L"));
    }
  }

  return (
    <Popover anchor={anchor} onClose={onClose} width={FIELD_W + 24} label={`${label} color picker`}>
      {/* The top row (Dec 8, 2026): the field's name by default; plain words or the ratio with AA are proto options. */}
      <div className="mb-[10px] flex items-center gap-[8px]">
        {against && header === "ratio" ? (
          <>
            <span aria-hidden="true" className="relative size-[20px] shrink-0 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_var(--pg-border-strong)]" style={{ background: against.color }}>
              <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: hex }} />
            </span>
            <span className="flex-1 text-[14px] leading-[20px] font-medium text-pg-heading tabular-nums">
              {fmtRatio(ratio!)} <span className="text-pg-muted">: 1</span>
            </span>
            <span
              className={cn(
                "flex h-[22px] items-center gap-[4px] rounded-full px-[8px] text-[12px] font-semibold",
                pass ? "bg-[var(--hr-success-50)] text-[var(--hr-success-700)]" : "bg-[var(--hr-error-50)] text-[var(--hr-error-700)]",
              )}
            >
              {pass ? <Check size={12} aria-hidden="true" /> : <span aria-hidden="true">⊘</span>}
              AA
            </span>
          </>
        ) : against && header === "words" ? (
          <>
            <span aria-hidden="true" className="relative size-[20px] shrink-0 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_var(--pg-border-strong)]" style={{ background: against.color }}>
              <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: hex }} />
            </span>
            {/* Plain words, not "AA" (Dec 8, 2026); the ratio only when proto showRatio is on. */}
            <span
              role="status"
              className={cn(
                "flex min-w-0 flex-1 items-center gap-[6px] text-[14px] leading-[20px] font-medium",
                pass ? "text-[var(--hr-success-700)]" : "text-[var(--hr-error-700)]",
              )}
            >
              {pass ? <Check size={14} aria-hidden="true" className="shrink-0" /> : <AlertTriangle size={14} aria-hidden="true" className="shrink-0" />}
              <span className="truncate">{readability(ratio!, against.min).label}</span>
            </span>
            {look?.showRatio ? <span className="shrink-0 text-[12px] text-pg-muted tabular-nums">{fmtRatio(ratio!)}:1</span> : null}
          </>
        ) : (
          <span className="flex-1 text-[13px] text-pg-muted">{label}</span>
        )}
        <button type="button" aria-label="Close" onClick={onClose} className="motion-tap flex size-[24px] items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg">
          <X size={14} aria-hidden="true" />
        </button>
      </div>

      <div
        ref={fieldRef}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuetext={`${Math.round(s * 100)}% saturation, ${Math.round(v * 100)}% brightness`}
        onPointerDown={(e) => fieldRef.current && drag(fieldRef.current, (px, py) => commit([h, px, 1 - py]))(e)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.1 : 0.01;
          const k = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
          if (k) {
            e.preventDefault();
            commit([h, clamp(s + k[0]!, 0, 1), clamp(v + k[1]!, 0, 1)]);
          }
        }}
        className="relative cursor-crosshair touch-none overflow-hidden rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--hr-primary-600)]"
        style={{ width: FIELD_W, height: FIELD_H, background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${h} 100% 50%))` }}
      >
        {line && area !== "none" ? (
          <svg width={FIELD_W} height={FIELD_H} className="pointer-events-none absolute inset-0" aria-hidden="true">
            <defs>
              <pattern id="cp-dots" width="7" height="7" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="rgba(255,255,255,0.55)" />
              </pattern>
              {/* Diagonal hash: a white and a dark stroke, so it shows on both the pale and the dark corner. */}
              <pattern id="cp-hash" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" />
                <line x1="1.5" y1="0" x2="1.5" y2="6" stroke="rgba(16,24,40,0.22)" strokeWidth="1" />
              </pattern>
              {/* Cross-hatch (Dec 8, 2026): both diagonals, the usual "don't pick from here" mark. */}
              <pattern id="cp-cross" width="7" height="7" patternUnits="userSpaceOnUse">
                <path d="M0,0 L7,7 M7,0 L0,7" stroke="rgba(16,24,40,0.28)" strokeWidth="1.6" />
                <path d="M0,0 L7,7 M7,0 L0,7" stroke="rgba(255,255,255,0.75)" strokeWidth="0.9" />
              </pattern>
            </defs>
            {failPath ? (
              area === "reversed" ? (
                // Mark where it reads well: the whole field minus the hard-to-read area.
                <path d={`M0,0 H${FIELD_W} V${FIELD_H} H0 Z ${failPath}`} fillRule="evenodd" fill="url(#cp-dots)" />
              ) : (
                <path d={failPath} fill={area === "dots" ? "url(#cp-dots)" : area === "hash" ? "url(#cp-hash)" : "url(#cp-cross)"} />
              )
            ) : null}
            {lines.map((d) => (
              <path key={d} d={d} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" />
            ))}
          </svg>
        ) : null}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-[16px] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_0_3px_#fff,0_0_0_4px_rgba(16,24,40,0.25),0_2px_4px_rgba(16,24,40,0.3)]"
          style={{ left: s * FIELD_W, top: (1 - v) * FIELD_H, background: hex }}
        />
      </div>
      {against && area !== "none" ? (
        <p className="mt-[6px] text-[12px] leading-[16px] text-pg-muted">
          {adapts && !failPath
            ? "Text adjusts to stay readable on any of these colors."
            : adapts
              ? area === "reversed"
                ? "Text adjusts to stay readable in the dotted area."
                : `Text can't be read well on colors in the ${area === "dots" ? "dotted" : "hatched"} area.`
              : area === "reversed"
            ? `Dotted area is easy to ${verb}. Pick inside it.`
            : area === "cross"
              ? `Colors in the hatched area might be difficult to ${verb}.`
              : `${area === "dots" ? "Dotted" : "Shaded"} area might be difficult to ${verb}. Pick outside it.`}
        </p>
      ) : null}

      <div className="mt-[10px] flex items-center gap-[10px]">
        {eyedrop ? (
          <button
            type="button"
            aria-label="Pick a color from the screen"
            onClick={async () => {
              try {
                const r = await new (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper().open();
                const n = normalizeHex(r.sRGBHex);
                if (n) commit(hexToHsv(n));
              } catch {
                /* cancelled */
              }
            }}
            className="motion-tap flex size-[28px] shrink-0 items-center justify-center rounded-[6px] text-pg-text hover:bg-pg"
          >
            <Pipette size={16} aria-hidden="true" />
          </button>
        ) : null}
        <div
          ref={hueRef}
          role="slider"
          tabIndex={0}
          aria-label="Hue"
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={Math.round(h)}
          onPointerDown={(e) => hueRef.current && drag(hueRef.current, (px) => commit([px * 359.9, s, v]))(e)}
          onKeyDown={(e) => {
            const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
            if (d) {
              e.preventDefault();
              commit([(h + d * (e.shiftKey ? 10 : 1) + 360) % 360, s, v]);
            }
          }}
          className="relative h-[14px] flex-1 cursor-pointer touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--hr-primary-600)]"
          style={{ background: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 size-[16px] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_0_3px_#fff,0_0_0_4px_rgba(16,24,40,0.25)]"
            style={{ left: `${(h / 360) * 100}%`, background: `hsl(${h} 100% 50%)` }}
          />
        </div>
      </div>

      <div className="mt-[10px] flex items-center gap-[6px]">
        <button
          type="button"
          onClick={() => setMode((m) => (m === "hex" ? "hsb" : "hex"))}
          aria-label={`Showing ${mode === "hex" ? "hex" : "HSB"}. Switch format`}
          className="motion-tap h-[32px] shrink-0 rounded-[6px] px-[8px] text-[13px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg"
        >
          {mode === "hex" ? "Hex" : "HSB"}
        </button>
        {mode === "hex" ? (
          <input
            aria-label={`${label} hex`}
            value={draft ?? hex}
            spellCheck={false}
            onChange={(e) => {
              setDraft(e.target.value);
              const n = normalizeHex(e.target.value);
              if (n) commit(hexToHsv(n));
            }}
            onBlur={() => setDraft(null)}
            className="h-[32px] min-w-0 flex-1 rounded-[6px] bg-pg px-[8px] font-mono text-[13px] text-pg-heading uppercase outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--brand)]"
          />
        ) : (
          ([
            ["H", Math.round(h), 360, (n: number) => commit([clamp(n, 0, 359.9), s, v])],
            ["S", Math.round(s * 100), 100, (n: number) => commit([h, clamp(n / 100, 0, 1), v])],
            ["B", Math.round(v * 100), 100, (n: number) => commit([h, s, clamp(n / 100, 0, 1)])],
          ] as const).map(([k, n, max, set]) => (
            <input
              key={k}
              aria-label={k === "H" ? "Hue" : k === "S" ? "Saturation" : "Brightness"}
              inputMode="numeric"
              value={n}
              onChange={(e) => {
                const num = Number(e.target.value);
                if (Number.isFinite(num) && num >= 0 && num <= max) set(num);
              }}
              className="h-[32px] w-0 min-w-0 flex-1 rounded-[6px] bg-pg px-[6px] text-center text-[13px] text-pg-heading tabular-nums outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--brand)]"
            />
          ))
        )}
      </div>
    </Popover>
  );
}
