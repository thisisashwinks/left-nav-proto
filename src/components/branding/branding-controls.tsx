"use client";

/**
 * Shared branding controls (Nov 18).
 *
 * Used by the Settings › Branding page (A), the Customize side panel (B) and
 * the edit-mode palette (C). Every control is a pure (value, onChange) field
 * over a BrandingTheme — none of them writes to the store, so the page can
 * point them at its draft and the panel and palette at the saved theme.
 *
 * Painted with the page-surface tokens (--pg-*), so they follow whatever
 * [data-page-theme] they sit under; the selection ring is HighRise primary,
 * not the brand being edited, so the control never disappears into the colour
 * it is choosing.
 *
 * Rules they share:
 *   - Editing anything by hand sets `presetId: null` (the tile un-selects).
 *   - Contrast warns, never fixes: the colour stays as chosen.
 */

import * as React from "react";
import { useDarkTune } from "@/components/theme/use-dark-tune";
import { createPortal } from "react-dom";
import { ContrastFixTag, ContrastFlag, ContrastPicker, inlineFixFor, nearestPassing, type ContrastAgainst, type ContrastLook } from "./contrast-picker";
import { InfoTip } from "@/components/calendars/settings/edit-controls";
import { PickButton, type SwatchVariantProps } from "./custom-swatch-shared";
import { SwatchCards, SwatchCardsInline, SwatchCardsRow, SwatchMiniPair } from "./custom-swatch-cards";
import { SwatchDots } from "./custom-swatch-dots";
import { SwatchPreview } from "./custom-swatch-preview";
import { AlertTriangle, Check, CheckCircle2, ChevronDown, ClipboardPaste, Monitor, Moon, Share2, SlidersHorizontal, Sun, X } from "lucide-react";
import { useBranding, useBrandingOptional } from "@/components/branding/branding-provider";
import { useModeFor } from "@/components/branding/branding-applier";
import { useTheme } from "@/components/theme/theme-provider";
import {
  APPEARANCES,
  APPEARANCE_LABELS,
  BRAND_FONTS,
  SHORT_FONT_IDS,
  HIDDEN_FONT_IDS,
  FONT_CATEGORIES,
  FONT_CATEGORY_LABELS,
  applyPreset,
  fontById,
  isDefaultTheme,
  googleFontsHref,
  parseThemeCode,
  themeCode,
  type Appearance,
  type BrandFont,
  type FineKey,
  BRANDING_PRESETS,
  CHROME_STYLES,
  CHROME_STYLE_LABELS,
  CHROME_SURFACES,
  CHROME_SURFACE_LABELS,
  brandRamp,
  deriveChrome,
  isHex,
  normalizeHex,
  contrast,
  DEFAULT_FONT_ID,
  themeFromPreset,
  type BrandingPreset,
  type BrandingTheme,
  type ChromeStyle,
  type ChromeSurface,
  type ContrastIssue,
  type Mode,
  mix,
  type SurfaceChoice,
} from "@/design/branding";
import { cn } from "@/lib/utils";
import { useBrand } from "@/components/accounts/brand-store";
import { logoColors, logoPalette, type LogoPalette } from "@/lib/logo-colors";
import { cssColorToRgb } from "@/lib/logo-traits";
import {
  EXTRA_FONT_SIZES,
  EXTRA_RADII,
  logoSuggestionThemes,
  logoThemeCase,
  minimalPresets,
  type ThemeExtras,
  type CustomColors,
  type CustomLook,
  CUSTOM_LOOKS,
  customLook,
  lightFromDarkPick,
  type ThemeSet,
} from "@/design/branding";

export interface ThemeFieldProps {
  value: BrandingTheme;
  onChange: (next: BrandingTheme) => void;
  /** Disabled = view-only access. */
  disabled?: boolean;
}

/* ---------------------------------------------------------------------- */
/* Shared bits                                                             */
/* ---------------------------------------------------------------------- */

const RING = "shadow-[0_0_0_2px_var(--pg-surface),0_0_0_4px_var(--hr-primary-600)]";
const FIELD =
  "rounded-[8px] bg-pg-surface shadow-[inset_0_0_0_1px_var(--pg-border)] focus-within:shadow-[inset_0_0_0_1.5px_var(--hr-primary-600)]";

/** The mode the app is showing right now: the preview override, else the app's own. */
export function useEffectiveMode(): Mode {
  const { previewMode } = useBranding();
  const { appTheme } = useTheme().effective;
  return previewMode ?? (appTheme === "dark" ? "dark" : "light");
}

function FieldLabel({
  children,
  hint,
  htmlFor,
}: {
  children: React.ReactNode;
  hint?: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="flex flex-col gap-[2px]">
      <label
        htmlFor={htmlFor}
        className="text-[14px] leading-[20px] font-medium text-pg-heading"
      >
        {children}
      </label>
      {hint ? (
        <span className="text-[13px] leading-[18px] text-pg-muted">{hint}</span>
      ) : null}
    </div>
  );
}

/** Light/Brand/Dark/Custom-style segmented control, 36px (HighRise sm). */
function Segmented<T extends string>({
  options,
  value,
  onChange,
  format,
  label,
  disabled,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  format: (v: T) => string;
  label: string;
  disabled?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "flex h-[36px] w-full rounded-[8px] bg-pg-bg p-[3px] shadow-[inset_0_0_0_1px_var(--pg-border)]",
        disabled && "opacity-50",
      )}
    >
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          role="radio"
          aria-checked={opt === value}
          disabled={disabled}
          onClick={() => onChange(opt)}
          className={cn(
            "motion-tap min-w-0 flex-1 truncate rounded-[6px] px-[8px] text-[13px] leading-none font-medium",
            opt === value
              ? "bg-pg-surface text-pg-heading shadow-[inset_0_0_0_1px_var(--pg-border),0_1px_2px_0_rgba(16,24,40,0.06)]"
              : "text-pg-muted hover:text-pg-text",
            disabled && "cursor-not-allowed",
          )}
        >
          {format(opt)}
        </button>
      ))}
    </div>
  );
}

/**
 * Hex text field + native colour well.
 *
 * The text shows `value` until typed in, then exactly what was typed until it
 * parses (same reasoning as AccentPicker: echoing a normalised value on every
 * keystroke makes the field impossible to edit). `draft` returns to null on
 * blur, which is what keeps the stored hex authoritative.
 */
function HexField({
  id,
  label,
  value,
  onChange,
  optional = false,
  placeholder,
  disabled,
  against,
  fixTo,
  inset = false,
  trailing,
  auto,
}: {
  /**
   * The color an empty optional field is using right now (Dec 14, 2026, proto
   * customAutoShow "live"): shown in the swatch and as the field's text, with
   * an Auto tag, so automatic colors read as live, not disabled.
   */
  auto?: string | undefined;
  /** Swatch inside the input box (Dec 14, 2026). */
  inset?: boolean;
  /** Extra controls at the box's right end (Soft and Bold swatches, Dec 14, 2026). */
  trailing?: React.ReactNode;
  /**
   * The shade the fix tag offers, worked out by the caller (Dec 11, 2026). Set
   * (even null) it replaces the field's own check: a hex shows the tag, null none.
   */
  fixTo?: string | null;
  id: string;
  label: string;
  value: string | null;
  /** Called with a normalised hex, or null when an optional field is cleared. */
  onChange: (hex: string | null) => void;
  optional?: boolean;
  placeholder?: string;
  disabled?: boolean;
  /** The color this one is read against (Dec 8, 2026): drives the failing flag and the picker's ratio. */
  against?: ContrastAgainst;
}) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const cproto = useBrandingOptional()?.proto;
  // Proto contrastHelp: "inline" (default, Dec 10, 2026) adds a Use #hex button under the field; "flags" and "both" show the pill. contrastPicker swaps the native picker.
  const help = cproto?.contrastHelp ?? "inline";
  const flags = help === "flags" || help === "both";
  const look: ContrastLook = { showRatio: cproto?.showRatio ?? false, area: cproto?.pickerArea ?? "none", header: cproto?.pickerHeader ?? "none", hatch: cproto?.pickerHatch ?? "steady", fixIcon: cproto?.fixTagIcon ?? false };
  // Inline mode (default): a failing field gets a warning border and a "Use ▭" tag inside it (Dec 8, 2026).
  const fixable =
    fixTo !== undefined
      ? !!fixTo && !!value && !disabled
      : help === "inline" && !!against?.flag && !!value && !disabled && inlineFixFor(value, against) !== null;
  const figma = cproto?.contrastPicker ?? true;
  const swatchRef = React.useRef<HTMLButtonElement>(null);
  const [picking, setPicking] = React.useState(false);
  const shown = draft ?? (value ? value.toUpperCase() : "");
  const live = !value && !!auto;
  const swatchColor = value ?? (live ? auto : null);
  const invalid = draft !== null && draft.trim() !== "" && normalizeHex(draft) === null;

  const type = (text: string) => {
    setDraft(text);
    if (text.trim() === "") {
      if (optional) onChange(null);
      return;
    }
    const hex = normalizeHex(text);
    if (hex && hex !== value) onChange(hex);
  };

  // Inset (Dec 14, 2026): one box, the swatch inside it at the left, instead of a swatch beside the field.
  const box = inset ? "size-[20px] rounded-[4px]" : "size-[36px] rounded-[8px]";
  const swatchEl = figma ? (
          <button
            ref={swatchRef}
            type="button"
            aria-label={`${label} color picker`}
            aria-haspopup="dialog"
            aria-expanded={picking}
            disabled={disabled}
            onClick={() => setPicking((o) => !o)}
            className={cn(
              box, "relative shrink-0 overflow-hidden shadow-[inset_0_0_0_1px_var(--pg-border-strong)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--hr-primary-600)]",
              disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
              !swatchColor && "bg-[repeating-linear-gradient(135deg,var(--pg-bg)_0_4px,var(--pg-border)_4px_5px)]",
            )}
            style={swatchColor ? { background: swatchColor } : undefined}
          />
        ) : (
          <label
            className={cn(
              // A border that still shows on a white swatch (Dec 4, 2026).
              box, "relative shrink-0 overflow-hidden shadow-[inset_0_0_0_1px_var(--pg-border-strong)]",
              disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
              !swatchColor && "bg-[repeating-linear-gradient(135deg,var(--pg-bg)_0_4px,var(--pg-border)_4px_5px)]",
            )}
            style={swatchColor ? { background: swatchColor } : undefined}
          >
            <span className="sr-only">{`${label} color picker`}</span>
            <input
              type="color"
              value={value ?? "#155eef"}
              disabled={disabled}
              onChange={(e) => {
                setDraft(null);
                const hex = normalizeHex(e.target.value);
                // The native picker can echo the value back while open; same value, no write.
                if (hex && hex !== (value ? normalizeHex(value) : null)) onChange(hex);
              }}
              className="absolute inset-0 size-full cursor-[inherit] opacity-0"
            />
          </label>
        );

  return (
    <div className="flex flex-col gap-[4px]">
      <div className="flex items-center gap-[8px]">
        {inset ? null : swatchEl}
        {picking && swatchRef.current ? (
          <ContrastPicker
            anchor={swatchRef.current}
            value={value ?? auto ?? "#155EEF"}
            {...(against ? { against } : {})}
            label={label}
            look={look}
            onClose={() => setPicking(false)}
            onChange={(hex) => {
              setDraft(null);
              onChange(hex);
            }}
          />
        ) : null}
        <div
          className={cn(
            FIELD,
            "flex h-[36px] min-w-0 flex-1 items-center gap-[6px] px-[10px]",
            invalid && "shadow-[inset_0_0_0_1.5px_var(--hr-error-500)] focus-within:shadow-[inset_0_0_0_1.5px_var(--hr-error-500)]",
            !invalid && fixable && "shadow-[inset_0_0_0_1.5px_var(--hr-warning-500)] focus-within:shadow-[inset_0_0_0_1.5px_var(--hr-warning-500)]",
            disabled && "opacity-50",
          )}
        >
          {inset ? swatchEl : null}
          <input
            id={id}
            type="text"
            inputMode="text"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label={`${label} hex`}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? `${id}-err` : undefined}
            placeholder={live ? auto!.toUpperCase() : (placeholder ?? "#155EEF")}
            disabled={disabled}
            value={shown}
            onChange={(e) => type(e.target.value)}
            onBlur={() => setDraft(null)}
            className={cn(
              "min-w-0 flex-1 bg-transparent font-mono text-[14px] leading-[20px] text-pg-heading uppercase outline-none disabled:cursor-not-allowed",
              live ? "placeholder:font-mono placeholder:text-pg-heading" : "placeholder:font-sans placeholder:normal-case placeholder:text-pg-faint",
            )}
          />
          {live && draft === null ? (
            <span className="shrink-0 rounded-[6px] bg-pg-bg px-[6px] text-[12px] leading-[18px] font-medium text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border)]">Auto</span>
          ) : null}
          {trailing}
          {fixable && !invalid ? (
            <ContrastFixTag
              value={value!}
              against={against ?? { color: "#ffffff", min: 4.5 }}
              {...(fixTo !== undefined ? { fixTo } : {})}
              look={look}
              onPick={(hex) => {
                setDraft(null);
                onChange(hex);
              }}
            />
          ) : null}
          {flags && against?.flag && value && !disabled ? (
            <ContrastFlag
              value={value}
              against={against}
              label={label}
              look={look}
              onPick={(hex) => {
                setDraft(null);
                onChange(hex);
              }}
            />
          ) : null}
          {optional && value && !disabled ? (
            <button
              type="button"
              aria-label={`Clear ${label.toLowerCase()}`}
              onClick={() => {
                setDraft(null);
                onChange(null);
              }}
              className="motion-tap -mr-[4px] flex size-[24px] shrink-0 items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg-bg hover:text-pg-heading"
            >
              <X size={14} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
      {invalid ? (
        <span id={`${id}-err`} className="text-[13px] leading-[18px] text-[var(--hr-error-600)]">
          Use a 6-digit hex code, like #155EEF.
        </span>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Presets                                                                 */
/* ---------------------------------------------------------------------- */

/** Split circle: the sidebar colour over the accent, for the current mode (Nov 19). */
function PresetDot({ preset, mode }: { preset: BrandingPreset; mode: Mode }) {
  const { proto } = useBranding();
  const darkTune = useDarkTune();
  const d = React.useMemo(
    () => deriveChrome(themeFromPreset(preset), mode, { railStep: proto.railStep, darkStrength: proto.darkStrength, topbarFixed: proto.topbarFixed ?? true, selected: proto.navSelected ?? "white", ink: proto.inkRule ?? "white3", darkTune }),
    [preset, mode, proto.railStep, proto.darkStrength, darkTune],
  );
  return (
    <span
      aria-hidden="true"
      className="size-[24px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]"
      style={{ background: `linear-gradient(135deg, ${d.sidebar.bg} 0 50%, ${d.accent} 50% 100%)` }}
    />
  );
}

/** PresetDot for a theme that is no preset: the Advanced tile (Dec 11, 2026). */
function ThemeDot({ theme, mode }: { theme: BrandingTheme; mode: Mode }) {
  const { proto } = useBranding();
  const darkTune = useDarkTune();
  const d = React.useMemo(
    () => deriveChrome(theme, mode, { railStep: proto.railStep, darkStrength: proto.darkStrength, topbarFixed: proto.topbarFixed ?? true, selected: proto.navSelected ?? "white", ink: proto.inkRule ?? "white3", darkTune }),
    [theme, mode, proto.railStep, proto.darkStrength, proto.topbarFixed, darkTune],
  );
  return (
    <span
      aria-hidden="true"
      className="size-[24px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]"
      style={{ background: `linear-gradient(135deg, ${d.sidebar.bg} 0 50%, ${d.accent} 50% 100%)` }}
    />
  );
}

/**
 * The agency logo's colours, or [] while there is no logo (Nov 20). Full
 * logo first, the square icon when that is all there is.
 */
export function useAgencyLogoColors(): string[] {
  const { uploads } = useBrand();
  const src = uploads.agency?.wordmarkSrc ?? uploads.agency?.logoSrc;
  const [colors, setColors] = React.useState<{ src: string; list: string[] } | null>(null);
  React.useEffect(() => {
    if (!src) return;
    let live = true;
    logoColors(src).then((list) => {
      if (live) setColors({ src, list });
    });
    return () => {
      live = false;
    };
  }, [src]);
  return src && colors?.src === src ? colors.list : NO_COLORS;
}
const NO_COLORS: string[] = [];

/**
 * "Suggested from your logo": themes built from the agency logo, or []. Under
 * the minimal theme set only the light ones (Nov 24, 2026).
 */
export function useLogoThemeSuggestions(): BrandingPreset[] {
  const on = useBrandingOptional()?.proto.themeFromLogo ?? true;
  const palette = useAgencyLogoPalette(on);
  // Decoupled (default, Dec 3, 2026): no suggestions, just the 8 themes.
  return React.useMemo(() => (on ? logoSuggestionThemes(palette) : []), [on, palette]);
}

/** The agency logo's palette with colour shares, or null (Dec 3, 2026). Only read while `on`. */
export function useAgencyLogoPalette(on = true): LogoPalette | null {
  const { uploads } = useBrand();
  const src = on ? (uploads.agency?.wordmarkSrc ?? uploads.agency?.logoSrc) : undefined;
  const [p, setP] = React.useState<{ src: string; palette: LogoPalette } | null>(null);
  React.useEffect(() => {
    if (!src) return;
    let live = true;
    void logoPalette(src).then((palette) => live && setP({ src, palette }));
    return () => {
      live = false;
    };
  }, [src]);
  return src && p?.src === src ? p.palette : null;
}

/** One line under the themes saying what the logo gave (Dec 3, 2026), or null. */
export function LogoThemeNote() {
  const on = useBrandingOptional()?.proto.themeFromLogo ?? true;
  const palette = useAgencyLogoPalette(on);
  if (!on) return null;
  const kind = logoThemeCase(palette);
  const text =
    kind === "none"
      ? "Upload a logo to get themes in its colors."
      : kind === "neutral-logo"
        ? "Your logo is black, white, or gray, so there are no logo themes. Pick any theme below."
        : kind === "many"
          ? "Your logo has many colors, so its theme keeps the sidebar neutral and uses the main color for the selected item."
          : null;
  return text ? <p className="text-[13px] leading-[18px] text-pg-muted">{text}</p> : null;
}

/**
 * Advanced theme set (Nov 25, 2026): whether the advanced options are open
 * where this renders. Null outside any editor that offers them.
 */
const AdvancedOpenContext = React.createContext<boolean | null>(null);
export const AdvancedOpenProvider = AdvancedOpenContext.Provider;

/** What a theme set shows: Advanced is Minimal until opened, then everything. */
export function themeTier(set: ThemeSet, advancedOpen: boolean): { minimal: boolean; extended: boolean } {
  if (set === "advanced") return { minimal: !advancedOpen, extended: advancedOpen };
  return { minimal: set === "minimal", extended: set === "extended" };
}

/** True when the Extended fields show (Extended, or Advanced opened). */
export function useExtendedThemes(): boolean {
  const set = useBranding().proto.themeSet;
  return themeTier(set, React.useContext(AdvancedOpenContext) ?? false).extended;
}

/** "Advanced options" — opens or hides the rest (Nov 25, 2026). */
export function AdvancedOptionsButton({ open, inline, onClick }: { open: boolean; inline: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-expanded={inline ? open : undefined}
      onClick={onClick}
      className="motion-tap flex h-[36px] items-center gap-[8px] self-start rounded-[8px] px-[12px] text-[14px] leading-[20px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg active:scale-[0.98]"
    >
      <SlidersHorizontal size={16} aria-hidden="true" className="text-pg-muted" />
      {inline && open ? "Hide advanced options" : "Advanced options"}
      {inline ? (
        <ChevronDown size={14} aria-hidden="true" className={cn("text-pg-muted transition-transform", open && "rotate-180")} />
      ) : null}
    </button>
  );
}

/**
 * Advanced options as a full accordion (Nov 25, 2026): a bordered row —
 * icon, title, hint, chevron — whose body holds font and the Extended
 * fields. Used when "Advanced options open" is "Expand below".
 */
export function AdvancedAccordion({
  open,
  onToggle,
  children,
}: {
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const id = React.useId();
  return (
    <div className="flex flex-col rounded-[8px] shadow-[inset_0_0_0_1px_var(--pg-border)]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className={cn(
          "motion-tap flex min-h-[48px] items-center gap-[10px] rounded-[8px] px-[14px] py-[10px] text-left hover:bg-pg",
          open && "rounded-b-none shadow-[inset_0_-1px_0_0_var(--pg-border)]",
        )}
      >
        <SlidersHorizontal size={16} aria-hidden="true" className="shrink-0 text-pg-muted" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[14px] leading-[20px] font-medium text-pg-heading">Advanced options</span>
          <span className="text-[13px] leading-[18px] text-pg-muted">Font, gradient, text size, corners, and item colors</span>
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn("shrink-0 text-pg-muted transition-transform", open && "rotate-180")}
        />
      </button>
      {open ? (
        <div id={id} className="motion-panel-in flex flex-col gap-[20px] p-[14px]">
          {children}
        </div>
      ) : null}
    </div>
  );
}

/** The advanced options in a modal: everything, editing the same theme live. */
export function AdvancedOptionsModal({ value, onChange, disabled, onClose }: ThemeFieldProps & { onClose: () => void }) {
  const { effective } = useTheme();
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  return createPortal(
    <div data-page-theme={effective.appTheme} className="fixed inset-0 z-[125] flex items-center justify-center p-[16px] font-sans">
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="absolute inset-0 cursor-default bg-[#10182899]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Advanced options"
        style={{ width: 640, maxHeight: "min(760px, calc(100dvh - 32px))" }}
        className="motion-panel-in relative flex max-w-full flex-col overflow-hidden rounded-[8px] bg-pg-surface shadow-[0_20px_24px_-4px_rgba(16,24,40,0.08),0_8px_8px_-4px_rgba(16,24,40,0.03)]"
      >
        <header className="flex shrink-0 items-start gap-[10px] px-[16px] pt-[12px] pb-[4px]">
          <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
            <h2 className="text-[16px] leading-[22px] font-semibold text-pg-heading">Advanced options</h2>
            <p className="text-[13px] leading-[18px] text-pg-muted">Changes preview as you make them.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="motion-tap -mt-[2px] flex size-[24px] shrink-0 items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg-row-border hover:text-pg-heading"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-[16px] pt-[12px] pb-[16px]">
          <ThemeEditor value={value} onChange={onChange} disabled={disabled} forceAdvanced />
        </div>
        <footer className="flex shrink-0 justify-end px-[16px] py-[12px] shadow-[inset_0_1px_0_0_var(--pg-border)]">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="motion-tap h-[36px] rounded-[8px] bg-brand px-[14px] text-[14px] font-medium text-white hover:brightness-95 active:scale-[0.98]"
          >
            Done
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Extended theme fields (Nov 24, 2026): sidebar font size, text color, icon
 * color, and corner radius. "Default" / empty keeps the platform's value.
 */
export function ExtendedThemeFields({ value, onChange, disabled }: ThemeFieldProps) {
  const x = value.extras ?? {};
  const set = (patch: Partial<ThemeExtras>) => {
    const next: ThemeExtras = { ...x, ...patch };
    for (const k of Object.keys(next) as (keyof ThemeExtras)[]) if (next[k] === undefined) delete next[k];
    // Nothing changed: no write (a write is a new theme object, and everything downstream re-runs).
    const keys = new Set([...Object.keys(x), ...Object.keys(next)]) as Set<keyof ThemeExtras>;
    if ([...keys].every((k) => x[k] === next[k])) return;
    onChange({ ...value, extras: next, presetId: value.presetId });
  };
  // One row of four compact fields (Nov 25, 2026). The colour fields show
  // the sidebar's actual current colours rather than an empty "Default".
  const defaults = useNavDefaultColors();
  return (
    <div className="@container">
    <div className="grid grid-cols-2 gap-x-[12px] gap-y-[16px] @[700px]:grid-cols-4">
      <ExtraSelect
        id="extras-font-size"
        label="Font size"
        value={x.fontSize}
        {...((useBrandingOptional()?.proto.fontSizeStyle ?? "tshirt") === "tshirt" ? { items: FONT_SIZE_TSHIRT } : { options: EXTRA_FONT_SIZES, defaultPx: 14 })}
        onChange={(fontSize) => set({ fontSize })}
        disabled={disabled}
      />
      {(useBrandingOptional()?.proto.showRadius ?? false) ? (
        <ExtraSelect
          id="extras-radius"
          label="Corner radius"
          value={x.radius}
          options={EXTRA_RADII}
          defaultPx={7}
          onChange={(radius) => set({ radius })}
          disabled={disabled}
        />
      ) : null}
      <div className="flex flex-col gap-[4px]">
        <FieldLabel htmlFor="extras-text">Text color</FieldLabel>
        <HexField
          id="extras-text"
          label="Text color"
          value={x.textColor ?? defaults.text}
          onChange={(hex) => set({ textColor: hex && hex !== defaults.text ? hex : undefined })}
          optional
          placeholder="Default"
          disabled={disabled}
        />
      </div>
      <div className="flex flex-col gap-[4px]">
        <FieldLabel htmlFor="extras-icon">Icon color</FieldLabel>
        <HexField
          id="extras-icon"
          label="Icon color"
          value={x.iconColor ?? defaults.icon}
          onChange={(hex) => set({ iconColor: hex && hex !== defaults.icon ? hex : undefined })}
          optional
          placeholder="Default"
          disabled={disabled}
        />
      </div>
    </div>
    </div>
  );
}

/**
 * Advanced options, Basic and More (Dec 3, 2026, Ashwin). Basic: font,
 * window gradient, text size, and corners. More: the sidebar item's colors
 * in each state — default, hover, and selected — for background, text, and
 * icon, with a live preview. proto advancedLayout: "tabs" (default) shows
 * one at a time; "stacked" shows both, one after the other.
 */
/**
 * Where the Custom theme editor sits (Dec 4, 2026), set by White label's
 * compact By navigation layout: "tab" beside the presets, or "advanced"
 * inside Advanced. Null: follow proto customTheme as before.
 */
export const CustomThemePlace = React.createContext<"tab" | "advanced" | null>(null);

export function AdvancedThemeFields({
  value,
  onChange,
  disabled,
  fontHint,
}: ThemeFieldProps & { fontHint?: string }) {
  const layout = useBrandingOptional()?.proto.advancedLayout ?? "tabs";
  const withCustom = React.useContext(CustomThemePlace) === "advanced";
  // Merged (proto colorMerge, Dec 4, 2026): Custom theme and Item colors become one Colors tab.
  const mergeProto = useBrandingOptional()?.proto.colorMerge ?? "grid";
  const merge = withCustom && mergeProto !== "tabs" ? mergeProto : null;
  const [tab, setTab] = React.useState<"basic" | "more" | "custom">("basic");
  const field = { value, onChange, disabled };
  const basic = <AdvancedBasic {...field} {...(fontHint ? { fontHint } : {})} gradient={!merge} />;
  const more = merge ? <MergedColors {...field} variant={merge} /> : <ItemStateColors {...field} />;
  const custom = withCustom && !merge ? <CustomThemeFields {...field} /> : null;
  // The first tab's name (proto basicTabName, Dec 11, 2026): fonts today, spacing and more later.
  const basicName = BASIC_TAB_NAMES[useBrandingOptional()?.proto.basicTabName ?? "general"];
  // Colors moved into Themes (proto themeCustom, Dec 14, 2026): no tabs, just the fonts (and the gradient, if placed here).
  const protoA = useBrandingOptional()?.proto;
  if ((protoA?.themeCustom ?? "tile") !== "off") {
    return <AdvancedBasic {...field} {...(fontHint ? { fontHint } : {})} gradient={(protoA?.gradientPlace ?? "below") === "advanced"} />;
  }
  if (layout === "stacked") {
    return (
      <div className="flex flex-col gap-[20px]">
        <AdvPart title={basicName} hint="Font, gradient, text size, and corners.">
          {basic}
        </AdvPart>
        <div className="border-t border-pg-border pt-[20px]">
          <AdvPart title={merge ? "Colors" : "Item colors"} hint={merge ? "Your brand color, and the sidebar's colors at rest, on hover, and when selected." : "Sidebar items at rest, on hover, and when selected."}>
            {more}
          </AdvPart>
        </div>
        {custom ? (
          <div className="border-t border-pg-border pt-[20px]">
            <AdvPart title="Custom theme" hint="Set your own sidebar colors from a brand color.">
              {custom}
            </AdvPart>
          </div>
        ) : null}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-[16px]">
      <Tabs
        label="Advanced options"
        tabs={[
          { id: "basic", label: basicName },
          { id: "more", label: merge ? "Colors" : "Item colors" },
          ...(custom ? [{ id: "custom" as const, label: "Custom theme" }] : []),
        ]}
        value={tab === "custom" && !withCustom ? "basic" : tab}
        onChange={setTab}
      />
      {tab === "basic" || (tab === "custom" && !custom) ? basic : tab === "more" ? more : custom}
    </div>
  );
}

function AdvPart({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-[12px]">
      <div className="flex flex-col gap-[2px]">
        <h4 className="text-[14px] leading-[20px] font-semibold text-pg-heading">{title}</h4>
        <p className="text-[13px] leading-[18px] text-pg-muted">{hint}</p>
      </div>
      {children}
    </section>
  );
}

function useExtras(value: BrandingTheme, onChange: (t: BrandingTheme) => void) {
  const x = value.extras ?? {};
  const set = (patch: Partial<ThemeExtras>) => {
    const next: ThemeExtras = { ...x, ...patch };
    for (const k of Object.keys(next) as (keyof ThemeExtras)[]) if (next[k] === undefined) delete next[k];
    // Nothing changed: no write (a write is a new theme object, and everything downstream re-runs).
    const keys = new Set([...Object.keys(x), ...Object.keys(next)]) as Set<keyof ThemeExtras>;
    if ([...keys].every((k) => x[k] === next[k])) return;
    onChange({ ...value, extras: next, presetId: value.presetId });
  };
  return { x, set };
}

function AdvancedBasic({
  value,
  onChange,
  disabled,
  fontHint,
  gradient = true,
}: ThemeFieldProps & { fontHint?: string; gradient?: boolean }) {
  const { x, set } = useExtras(value, onChange);
  const protoB = useBrandingOptional()?.proto;
  const tshirt = (protoB?.fontSizeStyle ?? "tshirt") === "tshirt";
  const showRadius = protoB?.showRadius ?? false;
  /*
   * Dec 4, 2026: three even columns, each control with its own hint under it,
   * instead of odd fixed widths and one stray hint. The window gradient moved
   * to Colors when the colors are merged (`gradient` false); otherwise it
   * closes this tab as its own row.
   */
  // Hints under Font, Font size, and Corner radius: off by default (Dec 8, 2026), proto basicHints brings them back.
  const hint = (t: string) => (protoB?.basicHints ? <p className="text-[13px] leading-[18px] text-pg-muted">{t}</p> : null);
  return (
    <div className="flex flex-col gap-[16px]">
      <div className={`grid grid-cols-1 gap-[16px] ${showRadius ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        <div className="flex min-w-0 flex-col gap-[4px]">
          <FieldLabel>Font</FieldLabel>
          <FontField value={value} onChange={onChange} {...(disabled !== undefined ? { disabled } : {})} bare />
          {hint(fontHint ?? "For the sidebar, rail, and top bar.")}
        </div>
        <div className="flex min-w-0 flex-col gap-[4px]">
          {/* "Font size" (Dec 8, 2026); Small, Medium, and Large unless proto fontSizeStyle is "px". */}
          <ExtraSelect
            id="adv-font-size"
            label="Font size"
            value={x.fontSize}
            {...(tshirt ? { items: FONT_SIZE_TSHIRT } : { options: EXTRA_FONT_SIZES, defaultPx: 14 })}
            onChange={(fontSize) => set({ fontSize })}
            disabled={disabled}
          />
          {hint("Sidebar item labels.")}
        </div>
        {showRadius ? (
          <div className="flex min-w-0 flex-col gap-[4px]">
            <ExtraSelect id="adv-radius" label="Corner radius" value={x.radius} options={EXTRA_RADII} defaultPx={7} onChange={(radius) => set({ radius })} disabled={disabled} />
            {hint("Sidebar items and highlights.")}
          </div>
        ) : null}
      </div>
      {gradient ? (
        <div className="border-t border-pg-border pt-[16px]">
          <GradientField value={value} onChange={onChange} {...(disabled !== undefined ? { disabled } : {})} />
        </div>
      ) : null}
    </div>
  );
}

type StateKey = "default" | "hover" | "selected";
const STATE_ROWS: { id: StateKey; label: string }[] = [
  { id: "default", label: "Default" },
  { id: "hover", label: "Hover" },
  { id: "selected", label: "Selected" },
];
const STATE_FIELDS: Record<StateKey, { bg?: keyof ThemeExtras; text: keyof ThemeExtras; icon: keyof ThemeExtras }> = {
  default: { text: "textColor", icon: "iconColor" },
  hover: { bg: "hoverBg", text: "hoverText", icon: "hoverIcon" },
  selected: { bg: "selectedBg", text: "selectedText", icon: "selectedIcon" },
};

/**
 * Text and icon for a state whose background just changed (Dec 8, 2026): kept
 * while still readable; otherwise plain readable ink if never hand-picked, or
 * the nearest readable shade of a hand-picked color (so its hue stays).
 */
function followInk(
  x: ThemeExtras,
  live: Partial<Record<keyof ThemeExtras, string>>,
  keys: { text: keyof ThemeExtras; icon: keyof ThemeExtras },
  bg: string,
): Partial<ThemeExtras> {
  const out: Partial<ThemeExtras> = {};
  const plain = [readableOn("#FFFFFF"), readableOn("#000000")].map((c) => c.toUpperCase());
  for (const [part, min] of [["text", 4.5], ["icon", 3]] as const) {
    const key = keys[part];
    const cur = (x[key] as string | undefined) ?? live[key] ?? readableOn(bg);
    if (contrast(cur, bg) >= min) continue;
    const auto = x[key] === undefined || plain.includes(cur.toUpperCase());
    (out as Record<string, string>)[key] = auto ? readableOn(bg) : nearestPassing(cur, bg, min);
  }
  return out;
}

/** Sidebar item colors per state (Dec 3, 2026): a grid of hex fields. The sidebar itself is the preview. */
function ItemStateColors({
  value,
  onChange,
  disabled,
  cellFor,
  extraRows = [],
  defaultBg,
  extraButton,
  headers = ["Background", "Text", "Icon"],
  noReset = false,
}: ThemeFieldProps & {
  /** No "Reset item colors" link: Advanced's footer has Reset colors (Dec 11, 2026). */
  noReset?: boolean;
  /** The columns' names (Dec 11, 2026: "Background color", "Text color", "Icon color" under the navigation background). */
  headers?: [string, string, string];
  /** The sidebar's background, so Default text and icon can be checked against it (Dec 8, 2026). */
  defaultBg?: string;
  /** Replaces a cell (merged colors, Dec 4, 2026): e.g. Default background is the sidebar color. */
  cellFor?: (state: StateKey, part: "bg" | "text" | "icon") => React.ReactNode | undefined;
  /** More rows under Selected, e.g. Rail. */
  extraRows?: { id: string; label: string; cells: [React.ReactNode, React.ReactNode, React.ReactNode] }[];
  /** Put the extra rows behind a button with this label (proto colorSet "rows3", Dec 8, 2026). */
  extraButton?: string;
}) {
  const { x, set } = useExtras(value, onChange);
  const d = useNavStateDefaults();
  const def = (k: keyof ThemeExtras): string | null => d[k] ?? null;
  const val = (k: keyof ThemeExtras) => (x[k] as string | undefined) ?? def(k);
  const followBg = (state: StateKey, bg: string) =>
    followInk(x, d, { text: STATE_FIELDS[state].text, icon: STATE_FIELDS[state].icon }, bg);
  const [extraOpen, setExtraOpen] = React.useState(false);
  const cell = (state: StateKey, part: "bg" | "text" | "icon") => {
    const custom = cellFor?.(state, part);
    if (custom !== undefined) return custom;
    const k = STATE_FIELDS[state][part];
    if (!k) {
      return (
        <span className="flex h-[36px] items-center text-[13px] leading-[18px] text-pg-muted">From theme</span>
      );
    }
    const id = `adv-${state}-${part}`;
    const label = `${state === "default" ? "Default" : state === "hover" ? "Hover" : "Selected"} ${part === "bg" ? "background" : part}`;
    // Text needs 4.5:1 on its row's background, icons 3:1; a background shows its text's ratio (Dec 8, 2026).
    const rowBg = state === "default" ? defaultBg : val(STATE_FIELDS[state].bg!);
    const rowText = val(STATE_FIELDS[state].text);
    const against: ContrastAgainst | undefined =
      part === "bg"
        ? rowText ? { color: rowText, min: 4.5 } : undefined
        : rowBg ? { color: rowBg, min: part === "text" ? 4.5 : 3, flag: true } : undefined;
    return (
      <HexField
        id={id}
        label={label}
        value={val(k)}
        {...(against ? { against } : {})}
        onChange={(hex) => {
          const patch: Partial<ThemeExtras> = { [k]: hex && hex !== def(k) ? hex : undefined };
          // A new background carries its row's text and icon with it (Dec 8, 2026): each
          // moves to its nearest readable shade, and the field shows the new value.
          if (part === "bg" && hex) Object.assign(patch, followBg(state, hex));
          set(patch);
        }}
        // Clear only on a changed color; a default has nothing to clear.
        optional={x[k] !== undefined}
        placeholder="Default"
        disabled={disabled}
      />
    );
  };
  const any = STATE_ROWS.some((r) => Object.values(STATE_FIELDS[r.id]).some((k) => k && x[k] !== undefined));
  return (
    <div className="@container flex flex-col gap-[12px]">
      <div>
        <div className="min-w-0">
          {/* Header row, wide only: the columns' names. */}
          <div className="hidden grid-cols-[72px_repeat(3,minmax(0,1fr))] gap-x-[12px] pb-[6px] @[520px]:grid">
            <span />
            {headers.map((h) => (
              <span key={h} className="text-[13px] leading-[18px] font-medium text-pg-text">
                {h}
              </span>
            ))}
          </div>
          <div className="flex flex-col gap-[12px]">
            {STATE_ROWS.map((r) => (
              <div
                key={r.id}
                role="group"
                aria-label={`${r.label} colors`}
                className="grid grid-cols-1 gap-[8px] @[520px]:grid-cols-[72px_repeat(3,minmax(0,1fr))] @[520px]:items-center @[520px]:gap-x-[12px]"
              >
                <span className="text-[14px] leading-[20px] font-medium text-pg-heading">{r.label}</span>
                {cell(r.id, "bg")}
                {cell(r.id, "text")}
                {cell(r.id, "icon")}
              </div>
            ))}
            {extraButton ? (
              <button
                type="button"
                aria-expanded={extraOpen}
                onClick={() => setExtraOpen((o) => !o)}
                className="motion-tap flex w-fit items-center gap-[4px] text-[14px] leading-[20px] font-medium text-[var(--hr-primary-600)] hover:underline"
              >
                {extraButton}
                <ChevronDown size={16} aria-hidden="true" className={cn("transition-transform", extraOpen && "rotate-180")} />
              </button>
            ) : null}
            {(extraButton && !extraOpen ? [] : extraRows).map((r) => (
              <div
                key={r.id}
                role="group"
                aria-label={`${r.label} colors`}
                className="grid grid-cols-1 gap-[8px] @[520px]:grid-cols-[72px_repeat(3,minmax(0,1fr))] @[520px]:items-center @[520px]:gap-x-[12px]"
              >
                <span className="text-[14px] leading-[20px] font-medium text-pg-heading">{r.label}</span>
                {r.cells[0]}
                {r.cells[1]}
                {r.cells[2]}
              </div>
            ))}
          </div>
        </div>
      </div>
      {any && !noReset ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            set({
              textColor: undefined,
              iconColor: undefined,
              hoverBg: undefined,
              hoverText: undefined,
              hoverIcon: undefined,
              selectedBg: undefined,
              selectedText: undefined,
              selectedIcon: undefined,
            })
          }
          className="motion-tap self-start text-[13px] leading-[18px] font-medium text-[var(--hr-primary-600)] hover:underline"
        >
          Reset item colors
        </button>
      ) : null}
    </div>
  );
}

/**
 * What each state's colors are right now, before any override (Dec 3,
 * 2026): read off the sidebar by painting a probe with its variables, so
 * a theme's colors show as the fields' starting values.
 */
function useNavStateDefaults(): Partial<Record<keyof ThemeExtras, string>> {
  const [d, setD] = React.useState<Partial<Record<keyof ThemeExtras, string>>>({});
  const live = useBrandingOptional()?.live;
  React.useEffect(() => {
    const host = document.querySelector("[data-nav-column]");
    if (!host) return;
    const root = document.documentElement;
    const flags = ["brxFg", "brxIcon", "brxHoverBg", "brxHoverFg", "brxHoverIcon", "brxSelBg", "brxSelFg", "brxSelIcon"] as const;
    const had = flags.filter((f) => root.dataset[f] !== undefined);
    for (const f of had) delete root.dataset[f];
    const probe = document.createElement("span");
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    host.appendChild(probe);
    const read = (css: string) => {
      probe.style.color = "";
      probe.style.color = css;
      const rgb = cssColorToRgb(getComputedStyle(probe).color.trim());
      return rgb ? "#" + rgb.map((n) => n.toString(16).padStart(2, "0")).join("") : undefined;
    };
    const text = read("var(--nav-fg)");
    const icon = read("var(--nav-fg-muted)");
    const selText = read("var(--nav-sel-fg, var(--nav-fg))");
    const out = {
      textColor: text,
      iconColor: icon,
      hoverBg: read("var(--nav-hover)"),
      hoverText: text,
      hoverIcon: text,
      selectedBg: read("var(--nav-selected)"),
      selectedText: selText,
      selectedIcon: selText,
    };
    probe.remove();
    for (const f of had) root.dataset[f] = "";
    // Only when a default actually moved, so a theme write doesn't always cost another render.
    setD((cur) => ((Object.keys(out) as (keyof typeof out)[]).every((k) => cur[k] === out[k]) ? cur : out));
  }, [live]);
  return d;
}

/**
 * The sidebar's own text and icon colours right now (its --nav-fg and
 * --nav-fg-muted), as hex — what "Default" means for the Extended fields.
 */
function useNavDefaultColors(): { text: string | null; icon: string | null } {
  const [c, setC] = React.useState<{ text: string | null; icon: string | null }>({ text: null, icon: null });
  React.useEffect(() => {
    const el = document.querySelector("[data-nav-column]") ?? document.documentElement;
    const cs = getComputedStyle(el);
    // Read past any Extended override, so the default is the theme's own.
    const root = document.documentElement;
    const hadFg = root.dataset.brxFg !== undefined;
    const hadIcon = root.dataset.brxIcon !== undefined;
    if (hadFg) delete root.dataset.brxFg;
    if (hadIcon) delete root.dataset.brxIcon;
    const hex = (v: string) => {
      const rgb = cssColorToRgb(v.trim());
      return rgb ? "#" + rgb.map((n) => n.toString(16).padStart(2, "0")).join("") : null;
    };
    // A real row's label and icon, as drawn — the variables alone don't say
    // which one the rows use.
    // The first ordinary row (skips a highlighted one like Launchpad).
    let glyph: Element | null = null;
    let labelEl: Element | null = null;
    for (const g of el.querySelectorAll("[data-nav-glyph]")) {
      const lab = g.closest("a, button, [role='link'], [role='button']")?.querySelector("span.truncate");
      if (lab) {
        glyph = g.querySelector("svg");
        labelEl = lab;
        break;
      }
    }
    const text = hex(labelEl ? getComputedStyle(labelEl).color : cs.getPropertyValue("--nav-fg"));
    const icon = hex(glyph ? getComputedStyle(glyph).color : cs.getPropertyValue("--nav-fg-muted"));
    if (hadFg) root.dataset.brxFg = "";
    if (hadIcon) root.dataset.brxIcon = "";
    setC({ text, icon });
  }, []);
  return c;
}

/** A 36px HighRise select: "Default" plus px values. */
/** One choice in ExtraSelect; `undefined` is the theme's default. */
type ExtraItem = { value: number | undefined; label: string };

/** Font size as Small, Medium, and Large (proto fontSizeStyle "tshirt", Dec 8, 2026). Medium is the default. */
export const FONT_SIZE_TSHIRT: ExtraItem[] = [
  { value: 13, label: "Small" },
  { value: undefined, label: "Medium - Default" },
  { value: 16, label: "Large" },
];

/**
 * A HighRise-style dropdown, not the browser's (Dec 8, 2026): a 36px trigger
 * and a portalled list with a check on the chosen row. Arrow keys, Enter, and
 * Escape work; a click outside closes it.
 */
function ExtraSelect({
  id,
  label,
  value,
  options,
  items: given,
  defaultPx,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  value: number | undefined;
  options?: readonly number[];
  /** Named choices instead of pixel values. */
  items?: ExtraItem[];
  /** What "Default" is, in px (Dec 8, 2026): shown as "7 px - Default", and not repeated in the list. */
  defaultPx?: number;
  onChange: (v: number | undefined) => void;
  disabled?: boolean;
}) {
  const defLabel = defaultPx === undefined ? "Default" : `${defaultPx} px - Default`;
  const items: ExtraItem[] = given ?? [
    { value: undefined, label: defLabel },
    ...(options ?? []).filter((o) => o !== defaultPx).map((o) => ({ value: o, label: `${o} px` })),
  ];
  const chosen = items.find((it) => it.value === value) ?? (value === defaultPx ? items[0] : undefined);
  const shownLabel = chosen?.label ?? (value === undefined ? defLabel : `${value} px`);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const btn = React.useRef<HTMLButtonElement>(null);
  const list = React.useRef<HTMLUListElement>(null);
  const [place, setPlace] = React.useState<{ left: number; width: number; top?: number; bottom?: number } | null>(null);
  const measure = React.useCallback(() => {
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    const need = items.length * 36 + 16;
    const up = window.innerHeight - r.bottom < need && r.top > need;
    setPlace({ left: r.left, width: r.width, ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }) });
  }, [items.length]);
  const show = () => {
    if (disabled) return;
    measure();
    setActive(Math.max(0, items.findIndex((it) => it.value === value)));
    setOpen(true);
  };
  const pick = (it: ExtraItem) => {
    onChange(it.value);
    setOpen(false);
    btn.current?.focus();
  };
  React.useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!btn.current?.contains(t) && !list.current?.contains(t)) setOpen(false);
    };
    const follow = () => measure();
    document.addEventListener("pointerdown", away);
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  }, [open, measure]);
  return (
    <div className="flex flex-col gap-[4px]">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <button
        ref={btn}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) return show();
            setActive((i) => Math.max(0, Math.min(items.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))));
          } else if ((e.key === "Enter" || e.key === " ") && open) {
            e.preventDefault();
            pick(items[active]!);
          } else if (e.key === "Escape" && open) {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          }
        }}
        className={cn(
          FIELD,
          "flex h-[36px] w-full items-center gap-[8px] px-[12px] text-left text-[14px] leading-[20px] text-pg-heading outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--brand)] disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <span className="min-w-0 flex-1 truncate">{shownLabel}</span>
        <ChevronDown size={16} aria-hidden="true" className={cn("shrink-0 text-pg-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && place
        ? createPortal(
            <ul
              ref={list}
              id={`${id}-list`}
              role="listbox"
              aria-label={label}
              data-branding-portal=""
              data-page-theme={btn.current?.closest("[data-page-theme]")?.getAttribute("data-page-theme") ?? undefined}
              style={{ left: place.left, width: place.width, top: place.top, bottom: place.bottom }}
              className="motion-panel-in fixed z-[110] rounded-[8px] bg-pg-surface py-[4px] font-sans shadow-[0_12px_16px_-4px_rgba(16,24,40,0.08),0_4px_6px_-2px_rgba(16,24,40,0.03),0_0_0_1px_var(--pg-border)]"
            >
              {items.map((it, i) => {
                const sel = it.value === value;
                return (
                  <li
                    key={it.label}
                    role="option"
                    aria-selected={sel}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => pick(it)}
                    onMouseMove={() => setActive(i)}
                    className={cn(
                      "mx-[4px] flex h-[36px] cursor-pointer items-center gap-[8px] rounded-[6px] px-[8px] text-[14px] text-pg-heading",
                      i === active && "bg-pg-bg",
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">{it.label}</span>
                    {sel ? <Check size={16} aria-hidden="true" className="shrink-0 text-[var(--hr-primary-600)]" /> : null}
                  </li>
                );
              })}
            </ul>,
            document.body,
          )
        : null}
    </div>
  );
}

/** True when only the minimal set shows (Minimal, or Advanced not opened). */
export function useMinimalThemes(): boolean {
  const set = useBranding().proto.themeSet;
  return themeTier(set, React.useContext(AdvancedOpenContext) ?? false).minimal;
}

/** Preset tiles (BRANDING_PRESETS): dot + name + check. Picking one keeps color mode, gradient, and font. */
export function PresetGrid({
  value,
  onChange,
  disabled,
  columns = 3,
  rows = 2,
  suggested = [],
  segregate = false,
}: ThemeFieldProps & {
  /**
   * Minimal set only: list logo themes under their own heading instead of
   * among the rest. Onboarding sets it (Nov 24, 2026).
   */
  segregate?: boolean;
  columns?: number;
  /** Rows shown before "Show more" (Nov 19). The selected theme is always shown. */
  rows?: number;
  /** Themes from the agency logo, in their own row above the rest (Nov 20). */
  suggested?: readonly BrandingPreset[];
}) {
  const mode = useModeFor(value);
  const { proto } = useBranding();
  /*
   * The Advanced tile (proto advancedSlot, Dec 11, 2026). Changing a color in
   * Advanced clears presetId, so the picked theme deselects and this tile takes
   * over, showing those colors. Before that the slot is left blank.
   * Picking a theme again empties the slot (Dec 11, 2026): the theme is in
   * force, so there are no Advanced colors to show.
   */
  const slotOn = proto.advancedSlot ?? true;
  const slotLabel = (proto.advancedSlotLabel ?? "advanced") === "custom" ? "Custom" : "Advanced";
  const isAdvanced = !value.presetId && !isDefaultTheme(value);
  // 6–8 light themes in every theme set (Nov 25, 2026, Ashwin).
  const minimal = true;
  const limit = columns * rows;
  const selectedIdx = BRANDING_PRESETS.findIndex((p) => p.id === value.presetId);
  // Open from the start when the theme in force sits below the fold.
  const [expanded, setExpanded] = React.useState(() => selectedIdx >= limit);
  const shown = expanded ? BRANDING_PRESETS : BRANDING_PRESETS.slice(0, limit);
  const hiddenCount = BRANDING_PRESETS.length - limit;
  const grid = { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` };
  if (minimal) {
    // 6–8 light themes, no "Show more". Logo themes lead the list, or get
    // their own heading where `segregate` asks (onboarding).
    const all = minimalPresets(suggested);
    const fromLogo = all.filter((p) => suggested.includes(p));
    const rest = all.filter((p) => !suggested.includes(p));
    /*
     * Onboarding (Nov 27, 2026): two sections, Recommended (themes from the
     * logo) on top, then Other themes with Default first — and Default stays
     * the one selected until someone picks.
     */
    if (segregate && fromLogo.length) {
      return (
        <div className="flex flex-col gap-[8px]">
          <div className="text-[13px] leading-[18px] font-medium text-pg-text">Recommended</div>
          <div role="radiogroup" aria-label="Recommended themes" className="grid gap-[8px]" style={grid}>
            {fromLogo.map((p) => tile(p))}
          </div>
          <div className="mt-[4px] text-[13px] leading-[18px] font-medium text-pg-text">Other themes</div>
          <div role="radiogroup" aria-label="Other themes" className="grid gap-[8px]" style={grid}>
            {rest.map((p) => tile(p))}
          </div>
        </div>
      );
    }
    // Everywhere else one grid: Default, then the logo's themes marked
    // "Recommended", then the rest (Nov 27, 2026).
    return (
      <div role="radiogroup" aria-label="Themes" className="grid gap-[8px]" style={grid}>
        {all.map((p) => tile(p, fromLogo.includes(p)))}
        {slotOn ? advancedTile() : null}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-[8px]">
    {suggested.length ? (
      <>
        <div className="text-[13px] leading-[18px] font-medium text-pg-text">Suggested from your logo</div>
        <div role="radiogroup" aria-label="Suggested from your logo" className="grid gap-[8px]" style={grid}>
          {suggested.map((p) => tile(p))}
        </div>
        <div className="mt-[4px] text-[13px] leading-[18px] font-medium text-pg-text">All themes</div>
      </>
    ) : null}
    <div
      role="radiogroup"
      aria-label="Themes"
      className="grid gap-[8px]"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {shown.map((p) => tile(p))}
    </div>
    {hiddenCount > 0 ? (
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((e) => !e)}
        className="motion-tap flex items-center gap-[4px] self-start text-[14px] leading-[20px] font-medium text-[var(--hr-primary-600)] hover:underline"
      >
        {expanded ? "Show less" : `Show ${hiddenCount} more`}
        <ChevronDown size={14} aria-hidden="true" className={cn("transition-transform", expanded && "rotate-180")} />
      </button>
    ) : null}
    </div>
  );

  function advancedTile() {
    if (!isAdvanced) return <span key="advanced-empty" aria-hidden="true" className="h-[40px]" />;
    return (
      <button
        key="advanced"
        type="button"
        role="radio"
        aria-checked
        disabled={disabled}
        title={`${slotLabel} colors`}
        className={cn(
          "motion-tap flex h-[40px] min-w-0 items-center gap-[8px] rounded-[8px] bg-pg-surface px-[10px] text-left shadow-[inset_0_0_0_1.5px_var(--pg-heading)]",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <ThemeDot theme={value} mode={mode} />
        <span className="min-w-0 flex-1 truncate text-[14px] leading-[20px] font-medium text-pg-heading">{slotLabel}</span>
        <Check size={16} aria-hidden="true" className="shrink-0 text-pg-heading" />
      </button>
    );
  }

  function tile(p: BrandingPreset, recommended = false) {
        const selected = value.presetId === p.id;
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            title={recommended ? `${p.label} - Recommended` : p.label}
            onClick={() => onChange(applyPreset(value, p))}
            className={cn(
              "motion-tap flex h-[40px] min-w-0 items-center gap-[8px] rounded-[8px] bg-pg-surface px-[10px] text-left",
              selected
                ? "shadow-[inset_0_0_0_1.5px_var(--pg-heading)]"
                : "shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg-bg",
              disabled && "cursor-not-allowed opacity-50",
            )}
          >
            <PresetDot preset={p} mode={mode} />
            {/* "Recommended" on its own small line, so the name never truncates for it. */}
            <span className="flex min-w-0 flex-1 flex-col">
              <span
                className={cn(
                  "min-w-0 truncate",
                  recommended ? "text-[13px] leading-[16px]" : "text-[14px] leading-[20px]",
                  selected ? "font-medium text-pg-heading" : "text-pg-text",
                )}
              >
                {p.label}
              </span>
              {recommended ? (
                <span className="truncate text-[11px] leading-[14px] text-pg-muted"><span className="sr-only">, </span>Recommended</span>
              ) : null}
            </span>
            {selected ? <Check size={16} aria-hidden="true" className="shrink-0 text-pg-heading" /> : null}
          </button>
        );
  }
}

/* ---------------------------------------------------------------------- */
/* Brand colours                                                           */
/* ---------------------------------------------------------------------- */

function RampStrip({ brand }: { brand: string }) {
  const ramp = React.useMemo(() => brandRamp(brand), [brand]);
  return (
    <div className="flex flex-col gap-[4px]">
      <div
        role="img"
        aria-label={`Generated shades of ${brand.toUpperCase()}, 25 to 950`}
        className="flex h-[20px] overflow-hidden rounded-[6px] shadow-[inset_0_0_0_1px_rgba(16,24,40,0.08)]"
      >
        {ramp.map((r) => (
          <span
            key={r.step}
            title={`${r.step} · ${r.hex.toUpperCase()}`}
            className="min-w-0 flex-1"
            style={{ background: r.hex }}
          />
        ))}
      </div>
      <span className="text-[13px] leading-[18px] text-pg-muted">
        We generate every shade from your brand color.
      </span>
    </div>
  );
}

/** Just the brand hex + colour well, labelled — for the compact edit-mode palette. */
export function BrandHexField({ value, onChange, disabled }: ThemeFieldProps) {
  const uid = React.useId();
  return (
    <div className="flex flex-col gap-[4px]">
      <FieldLabel htmlFor={`${uid}-brand`}>Brand color</FieldLabel>
      <HexField
        id={`${uid}-brand`}
        label="Brand"
        value={value.brand}
        disabled={disabled}
        onChange={(hex) => {
          if (hex) onChange({ ...value, brand: hex, presetId: null });
        }}
      />
    </div>
  );
}

/** Brand + optional accent: hex text input + native colour input each, then the generated ramp. */
export function BrandColorFields({ value, onChange, disabled }: ThemeFieldProps) {
  const uid = React.useId();
  return (
    <div className="flex flex-col gap-[16px]">
      <div className="flex flex-col gap-[4px]">
        <FieldLabel htmlFor={`${uid}-brand`}>Brand</FieldLabel>
        <HexField
          id={`${uid}-brand`}
          label="Brand"
          value={value.brand}
          disabled={disabled}
          onChange={(hex) => {
            if (hex) onChange({ ...value, brand: hex, presetId: null });
          }}
        />
      </div>
      <div className="flex flex-col gap-[4px]">
        <FieldLabel htmlFor={`${uid}-accent`} hint="Selected items and buttons in the sidebar, rail, and top bar.">
          Accent <span className="font-normal text-pg-muted">· optional</span>
        </FieldLabel>
        <HexField
          id={`${uid}-accent`}
          label="Accent"
          optional
          placeholder="Same as brand"
          value={value.accent}
          disabled={disabled}
          onChange={(hex) => onChange({ ...value, accent: hex, presetId: null })}
        />
      </div>
      {isHex(value.brand) ? <RampStrip brand={value.brand} /> : null}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Chrome                                                                  */
/* ---------------------------------------------------------------------- */

function ChoiceField({
  id,
  label,
  choice,
  brand,
  onChange,
  disabled,
  options = CHROME_STYLES,
}: {
  id: string;
  label: string;
  /** Which styles to offer. "Custom" is per-surface only (Nov 18). */
  options?: readonly ChromeStyle[];
  choice: SurfaceChoice;
  brand: string;
  onChange: (c: SurfaceChoice) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-[8px]">
      <Segmented<ChromeStyle>
        label={label}
        options={options}
        value={choice.style}
        format={(s) => CHROME_STYLE_LABELS[s]}
        disabled={disabled}
        onChange={(style) =>
          onChange(
            style === "custom"
              ? { style, hex: isHex(choice.hex) ? choice.hex : brand }
              : { style, hex: choice.hex },
          )
        }
      />
      {choice.style === "custom" ? (
        <HexField
          id={id}
          label={`${label} custom`}
          value={isHex(choice.hex) ? choice.hex : brand}
          disabled={disabled}
          onChange={(hex) => {
            if (hex) onChange({ style: "custom", hex });
          }}
        />
      ) : null}
    </div>
  );
}

/**
 * "Style all 3 together" (default on) + Light/Brand/Dark; unticked → one row
 * per surface, each with Light/Brand/Dark/Custom.
 *
 * No Custom while together (Ashwin, Nov 18): a separate chrome hex for all
 * three bars is just a second brand colour, and two hex fields stacked read as
 * the same question twice. Custom earns its place only when one bar needs a
 * colour that is neither the brand nor light/dark.
 */
const TOGETHER_STYLES: readonly ChromeStyle[] = ["light", "brand", "dark"];

export function ChromeFields({ value, onChange, disabled }: ThemeFieldProps) {
  const uid = React.useId();
  const edit = (patch: Partial<BrandingTheme>) => onChange({ ...value, ...patch, presetId: null });

  const setTogether = (together: boolean) => {
    // Re-ticking: a custom shared choice has no button any more, so fall back
    // to Brand rather than leave nothing selected.
    if (together)
      return edit({
        together,
        chrome: value.chrome.style === "custom" ? { style: "brand" } : value.chrome,
      });
    // Unticking starts every surface where the shared choice was, so nothing
    // on screen jumps until a surface is actually changed.
    const surfaces = Object.fromEntries(
      CHROME_SURFACES.map((s) => [s, { ...value.chrome }]),
    ) as Record<ChromeSurface, SurfaceChoice>;
    edit({ together, surfaces });
  };

  return (
    <div className="flex flex-col gap-[12px]">
      <label
        className={cn(
          "flex items-center gap-[8px] text-[14px] leading-[20px] text-pg-heading",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        )}
      >
        <input
          type="checkbox"
          checked={value.together}
          disabled={disabled}
          onChange={(e) => setTogether(e.target.checked)}
          className="size-[16px] shrink-0 cursor-[inherit] rounded-[4px] accent-[var(--hr-primary-600)]"
        />
        Style all 3 together
      </label>

      {value.together ? (
        <ChoiceField
          id={`${uid}-all`}
          label="Sidebar, rail, and top bar"
          options={TOGETHER_STYLES}
          choice={value.chrome}
          brand={value.brand}
          disabled={disabled}
          onChange={(chrome) => edit({ chrome })}
        />
      ) : (
        <div className="flex flex-col gap-[16px]">
          {CHROME_SURFACES.map((s) => (
            <div key={s} className="flex flex-col gap-[4px]">
              <span className="text-[13px] leading-[18px] font-medium text-pg-text">
                {CHROME_SURFACE_LABELS[s]}
              </span>
              <ChoiceField
                id={`${uid}-${s}`}
                label={CHROME_SURFACE_LABELS[s]}
                choice={value.surfaces[s]}
                brand={value.brand}
                disabled={disabled}
                onChange={(c) => edit({ surfaces: { ...value.surfaces, [s]: c } })}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Contrast                                                                */
/* ---------------------------------------------------------------------- */

const WHAT_COPY: Record<ContrastIssue["what"], (where: string) => string> = {
  text: (where) => `Text on the ${where} may be hard to read`,
  selected: (where) => `Selected items on the ${where} may be hard to read`,
  accent: (where) => `The accent may be hard to see on the ${where}`,
};

const surfaceName = (s: ChromeSurface) => CHROME_SURFACE_LABELS[s].toLowerCase();

function listJoin(parts: string[]): string {
  if (parts.length <= 1) return parts.join("");
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}

const fmtRatio = (r: number) => `${(Math.floor(r * 10) / 10).toFixed(1)}:1`;

interface Warning {
  key: string;
  text: string;
}

/**
 * One sentence per (what, surfaces) pair, modes merged: three surfaces that
 * share a style fail together, and saying so three times reads as an alarm.
 */
export function contrastWarnings(
  theme: BrandingTheme,
  opts?: Parameters<typeof deriveChrome>[2],
): Warning[] {
  const perMode = (["light", "dark"] as const).map((mode) => ({
    mode,
    issues: deriveChrome(theme, mode, opts).issues,
  }));

  // what → mode → { surfaces, min ratio }
  const grouped = new Map<string, { what: ContrastIssue["what"]; surfaces: ChromeSurface[]; modes: Mode[]; ratio: number }>();
  for (const { mode, issues } of perMode) {
    const byWhat = new Map<ContrastIssue["what"], { surfaces: ChromeSurface[]; ratio: number }>();
    for (const i of issues) {
      const g = byWhat.get(i.what) ?? { surfaces: [], ratio: Infinity };
      g.surfaces.push(i.surface);
      g.ratio = Math.min(g.ratio, i.ratio);
      byWhat.set(i.what, g);
    }
    for (const [what, g] of byWhat) {
      const surfaces = CHROME_SURFACES.filter((s) => g.surfaces.includes(s));
      const key = `${what}|${surfaces.join(",")}`;
      const prev = grouped.get(key);
      if (prev) {
        prev.modes.push(mode);
        prev.ratio = Math.min(prev.ratio, g.ratio);
      } else grouped.set(key, { what, surfaces, modes: [mode], ratio: g.ratio });
    }
  }

  return [...grouped.entries()].map(([key, g]) => {
    const where = listJoin(g.surfaces.map(surfaceName));
    const when = g.modes.length === 2 ? "in light and dark mode" : `in ${g.modes[0]} mode`;
    return { key, text: `${WHAT_COPY[g.what](where)} ${when} (${fmtRatio(g.ratio)}).` };
  });
}

/**
 * The warning in 2 lines (Dec 8, 2026, from the content standards review):
 * mode first, the ratio labelled, and the affected areas on their own line.
 * One issue reads as a sentence; several share one line, worst ratio each.
 */

export function contrastSummary(
  theme: BrandingTheme,
  opts?: Parameters<typeof deriveChrome>[2],
  showRatio = false,
  // Dark only where dark mode exists (the /dark-mode route, Dec 11, 2026).
  modes: readonly Mode[] = ["light", "dark"],
): { title: string; areas: string } | null {
  const worst = new Map<ContrastIssue["what"], number>();
  for (const mode of modes) {
    for (const i of deriveChrome(theme, mode, opts).issues) {
      worst.set(i.what, Math.min(worst.get(i.what) ?? Infinity, i.ratio));
    }
  }
  if (worst.size === 0) return null;
  /*
   * Plain words (Dec 10, 2026): one line that something may be hard to read,
   * and what to do. No modes, parts, or areas: the review found them
   * confusing. The ratio only with proto showRatio.
   */
  const r = showRatio ? ` (${fmtRatio(Math.min(...worst.values()))}:1)` : "";
  return { title: `Some colors may be hard to read${r}. Try a lighter or darker shade.`, areas: "" };
}

/** Warn-only contrast notes from deriveChrome(theme, mode).issues, for light AND dark. */
export function ContrastWarnings({
  theme,
  showPass = false,
  onFix,
  force = false,
}: {
  /** Show the message even when the theme check passes: a field elsewhere shows a fix tag (Dec 11, 2026). */
  force?: boolean;
  theme: BrandingTheme;
  /** Option A (Dec 8, 2026): a "Fix colors" button that moves every failing color to its nearest passing shade. */
  onFix?: () => void;
  /** Show a quiet "reads well" line when there is nothing to warn about. */
  showPass?: boolean;
}) {
  const { proto, darkRoute } = useBranding();
  const summary = React.useMemo(
    () =>
      contrastSummary(theme, { railStep: proto.railStep, darkStrength: proto.darkStrength, topbarFixed: proto.topbarFixed ?? true, selected: proto.navSelected ?? "white", ink: proto.inkRule ?? "white3" }, proto.showRatio ?? false, darkRoute ? ["light", "dark"] : ["light"]) ??
      (force ? { title: "Some colors may be hard to read. Try a different shade for better contrast.", areas: "" } : null),
    [theme, proto.railStep, proto.darkStrength, proto.showRatio, proto.topbarFixed, proto.navSelected, proto.inkRule, darkRoute, force],
  );

  if (!summary) {
    return showPass ? (
      <p className="flex items-center gap-[6px] text-[13px] leading-[18px] text-pg-muted">
        <CheckCircle2 size={14} aria-hidden="true" className="shrink-0 text-[var(--hr-success-600)]" />
        Reads well in light and dark mode.
      </p>
    ) : null;
  }

  // At most 2 lines (Dec 8, 2026): what and how much, then where.
  return (
    <div
      role="status"
      className="flex w-fit max-w-full items-center gap-[6px] rounded-[6px] bg-[color-mix(in_oklab,var(--hr-warning-500)_10%,var(--pg-surface))] px-[8px] py-[4px] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--hr-warning-500)_30%,transparent)]"
    >
      {/* One short line, sized to its text (Dec 10, 2026). */}
      <AlertTriangle size={14} aria-hidden="true" className="shrink-0 text-[var(--hr-warning-600)]" />
      <p className="min-w-0 flex-1 text-[13px] leading-[18px] text-pg-text">{summary.title}</p>
      {onFix && ["fix", "both"].includes(proto.contrastHelp ?? "inline") ? (
        <button
          type="button"
          onClick={onFix}
          className="motion-tap h-[32px] shrink-0 self-center rounded-[8px] bg-pg-surface px-[12px] text-[13px] font-medium text-pg-heading shadow-[inset_0_0_0_1px_var(--pg-border-strong)] hover:bg-pg"
        >
          Fix colors
        </button>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Preview mode                                                            */
/* ---------------------------------------------------------------------- */

/** Light/Dark preview switch bound to useBranding().previewMode. */
export function PreviewModeToggle() {
  const { previewMode, setPreviewMode } = useBranding();
  const { appTheme } = useTheme().effective;
  const appMode: Mode = appTheme === "dark" ? "dark" : "light";
  const shown = previewMode ?? appMode;
  return (
    <div className="flex flex-col gap-[6px]">
      <Segmented<Mode>
        label="Preview mode"
        options={["light", "dark"]}
        value={shown}
        format={(m) => (m === "light" ? "Light" : "Dark")}
        // Picking the app's own mode is the same as following it.
        onChange={(m) => setPreviewMode(m === appMode ? null : m)}
      />
      <span className="flex items-center gap-[6px] text-[13px] leading-[18px] text-pg-muted">
        {previewMode === null ? (
          `Following the app (${appMode} mode).`
        ) : (
          <>
            {`Previewing ${previewMode} mode.`}
            <button
              type="button"
              onClick={() => setPreviewMode(null)}
              className="motion-tap font-medium text-[var(--hr-primary-600)] hover:underline"
            >
              Follow app
            </button>
          </>
        )}
      </span>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Color mode (Nov 19)                                                     */
/* ---------------------------------------------------------------------- */

const APPEARANCE_ICONS: Record<Appearance, typeof Sun> = { light: Sun, dark: Moon, system: Monitor };

export function ColorModeField({ value, onChange, disabled }: ThemeFieldProps) {
  return <AppearanceRadios value={value.appearance} onChange={(a) => onChange({ ...value, appearance: a })} disabled={disabled} />;
}

/** Light, Dark, and System as 3 radio buttons; shared by Themes and Business profile (Dec 10, 2026). */
export function AppearanceRadios({
  value,
  onChange,
  disabled,
}: {
  value: Appearance;
  onChange: (a: Appearance) => void;
  disabled?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label="Color mode" className="grid grid-cols-3 gap-[8px]">
      {APPEARANCES.map((a) => {
        const Icon = APPEARANCE_ICONS[a];
        const on = value === a;
        return (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={disabled}
            onClick={() => onChange(a)}
            className={cn(
              "motion-tap flex h-[36px] min-w-0 items-center justify-center gap-[6px] rounded-[8px] bg-pg-surface px-[8px] text-[14px] leading-[20px]",
              on
                ? "font-medium text-pg-heading shadow-[inset_0_0_0_1.5px_var(--pg-heading)]"
                : "text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg-bg",
              disabled && "cursor-not-allowed opacity-50",
            )}
          >
            <Icon size={16} aria-hidden="true" className="shrink-0" />
            <span className="truncate">{APPEARANCE_LABELS[a]}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Light, Dark, and System above the theme grid (proto themeMode, Dec 10, 2026,
 * on by default). Null while it's off.
 */
export function ThemeModeRow({ value, onChange, disabled }: ThemeFieldProps) {
  const { proto } = useBranding();
  // Only when mode is saved with the theme (themeModeLayout "shared", Dec 23, 2026); "separate" is its own section.
  if (!(proto.themeMode ?? true) || (proto.themeModeLayout ?? "separate") !== "shared") return null;
  return (
    <div className="flex flex-col gap-[4px]">
      <span className="text-[14px] leading-[20px] font-medium text-pg-text">Color mode</span>
      <div className="max-w-[360px]">
        <ColorModeField value={value} onChange={onChange} disabled={disabled} />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Custom theme (Nov 19)                                                   */
/* ---------------------------------------------------------------------- */

const FINE_LABELS: Record<FineKey, string> = {
  sidebar: "Sidebar",
  accent: "Accent",
  rail: "Account rail",
  topbar: "Top bar",
};

function FineRow({
  id,
  k,
  hex,
  onChange,
  disabled,
}: {
  id: string;
  k: FineKey;
  hex: string;
  onChange: (hex: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-[12px]">
      <label htmlFor={id} className="text-[14px] leading-[20px] text-pg-text">
        {FINE_LABELS[k]}
      </label>
      <HexField id={id} label={FINE_LABELS[k]} value={hex} disabled={disabled} onChange={(h) => h && onChange(h)} />
    </div>
  );
}

function ThemeCodeField({ value, onChange, disabled }: ThemeFieldProps) {
  const uid = React.useId();
  const { proto } = useBranding();
  const opts = { railStep: proto.railStep, darkStrength: proto.darkStrength, topbarFixed: proto.topbarFixed ?? true, selected: proto.navSelected ?? "white", ink: proto.inkRule ?? "white3" };
  const code = React.useMemo(() => themeCode(value, opts), [value, opts.railStep, opts.darkStrength]); // eslint-disable-line react-hooks/exhaustive-deps
  const [draft, setDraft] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const invalid = draft !== null && draft.trim() !== "" && parseThemeCode(draft) === null;

  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <div className="flex flex-col gap-[4px]">
      <FieldLabel htmlFor={`${uid}-code`} hint="Copy it to use this theme somewhere else, or paste one here.">
        Theme code
      </FieldLabel>
      <div className="flex gap-[8px]">
        <div
          className={cn(
            FIELD,
            "flex h-[36px] min-w-0 flex-1 items-center px-[10px]",
            invalid && "shadow-[inset_0_0_0_1.5px_var(--hr-error-500)] focus-within:shadow-[inset_0_0_0_1.5px_var(--hr-error-500)]",
            disabled && "opacity-50",
          )}
        >
          <input
            id={`${uid}-code`}
            type="text"
            spellCheck={false}
            disabled={disabled}
            aria-invalid={invalid || undefined}
            value={draft ?? code}
            onChange={(e) => {
              setDraft(e.target.value);
              const fine = parseThemeCode(e.target.value);
              if (fine) onChange({ ...value, fine, together: true, presetId: null });
            }}
            onBlur={() => setDraft(null)}
            className="min-w-0 flex-1 truncate bg-transparent font-mono text-[13px] leading-[20px] text-pg-heading uppercase outline-none disabled:cursor-not-allowed"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => {});
          }}
          className="motion-tap flex h-[36px] w-[72px] shrink-0 items-center justify-center rounded-[8px] bg-pg-surface text-[14px] font-medium text-pg-heading shadow-[inset_0_0_0_1px_var(--pg-border-strong)] hover:bg-pg-bg"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {invalid ? (
        <span className="text-[13px] leading-[18px] text-[var(--hr-error-600)]">
          Use 6 hex codes separated by commas.
        </span>
      ) : null}
    </div>
  );
}

/**
 * Custom theme tab: one brand colour drives light and dark; fine-tune then
 * sets exact colours for the mode on screen; the theme code carries all six.
 */
/** The custom theme's derived colors for the mode on screen, and a setter for one. */
function useFineColors({ value, onChange }: ThemeFieldProps) {
  const { proto } = useBranding();
  const mode = useModeFor(value);
  const d = React.useMemo(() => {
    // Without hand-set rail and top bar ink, so `derived` holds the readable defaults.
    const { railText: _a, railIcon: _b, topbarText: _c, topbarIcon: _d, ...extras } = value.extras ?? {};
    void [_a, _b, _c, _d];
    return deriveChrome({ ...value, extras }, mode, { railStep: proto.railStep, darkStrength: proto.darkStrength, topbarFixed: proto.topbarFixed ?? true, selected: proto.navSelected ?? "white", ink: proto.inkRule ?? "white3" });
  }, [value, mode, proto.railStep, proto.darkStrength]);
  const shown: Record<FineKey, string> = {
    sidebar: d.sidebar.bg,
    accent: d.accent,
    rail: d.rail.bg,
    topbar: d.topbar.bg,
  };
  const fineWith = (k: FineKey, hex: string) => ({ ...value.fine, [mode]: { ...value.fine?.[mode], [k]: hex } });
  const setFine = (k: FineKey, hex: string) => onChange({ ...value, presetId: null, fine: fineWith(k, hex) });
  return { mode, shown, setFine, fineWith, derived: d };
}

export function CustomThemeFields({ value, onChange, disabled }: ThemeFieldProps) {
  const uid = React.useId();
  const { proto } = useBranding();
  const { mode, shown, setFine } = useFineColors({ value, onChange });
  // A fixed top bar (proto topbarFixed, off by default) has no color to set here (Dec 8, 2026).
  const topFixed = proto.topbarFixed ?? true;
  const keys: FineKey[] = value.together || topFixed ? ["sidebar", "accent", "rail"] : ["sidebar", "topbar", "accent", "rail"];
  const modeLabel = mode === "dark" ? "Dark" : "Light";

  return (
    <div className="flex flex-col gap-[16px]">
      <div className="flex flex-col gap-[4px]">
        <FieldLabel htmlFor={`${uid}-brand`} hint="Pick 1 color and the whole theme follows, for light and dark. Fine-tune below.">
          Brand color
        </FieldLabel>
        <HexField
          id={`${uid}-brand`}
          label="Brand"
          value={value.brand}
          disabled={disabled}
          onChange={(hex) => {
            if (hex) onChange({ ...value, brand: hex, accent: null, fine: {}, chrome: { style: "brand" }, presetId: null });
          }}
        />
      </div>
      <div className="h-px bg-pg-border" />
      <div className="flex flex-col gap-[12px]">
        <FieldLabel hint={`Set the ${modeLabel.toLowerCase()} colors. Text colors adjust automatically so the navigation stays readable.`}>
          Fine-tune the {modeLabel.toLowerCase()} look
        </FieldLabel>
        {keys.map((k) => (
          <FineRow key={k} id={`${uid}-${k}`} k={k} hex={shown[k]} disabled={disabled} onChange={(h) => setFine(k, h)} />
        ))}
        {topFixed ? null : (
        <label
          className={cn(
            "flex items-center gap-[8px] text-[14px] leading-[20px] text-pg-heading",
            disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          )}
        >
          <input
            type="checkbox"
            checked={value.together}
            disabled={disabled}
            onChange={(e) => {
              const together = e.target.checked;
              // Unticking starts every surface where the shared choice was,
              // so nothing on screen jumps until a surface is changed.
              const surfaces = Object.fromEntries(
                CHROME_SURFACES.map((x) => [x, { ...value.chrome }]),
              ) as Record<ChromeSurface, SurfaceChoice>;
              onChange({ ...value, together, surfaces, presetId: null });
            }}
            className="size-[16px] shrink-0 cursor-[inherit] rounded-[4px] accent-[var(--hr-primary-600)]"
          />
          Top bar matches sidebar
        </label>
        )}
      </div>
      {/* Theme code (Dec 4, 2026): hidden unless proto themeCode is on. */}
      {proto.themeCode ? (
        <>
          <div className="h-px bg-pg-border" />
          <ThemeCodeField value={value} onChange={onChange} disabled={disabled} />
        </>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Custom theme and item colors, merged (Dec 4, 2026)                       */
/* ---------------------------------------------------------------------- */

/**
 * One "Colors" area instead of the Custom theme and Item colors tabs
 * (proto colorMerge):
 *  one       Brand color, then Sidebar · Accent · Rail, then the state grid,
 *            where Default and Selected backgrounds point at Sidebar and Accent.
 *  grid      Brand color, then one grid: Default background is the sidebar,
 *            Selected background is the accent. Rail and Top bar below it.
 *  finetune  Brand color only; "Fine-tune colors" opens the grid, with Rail
 *            as a 4th row (default).
 * Theme code at the end only with proto themeCode.
 */
/** `hex` moved toward white (dark colors) or black (light ones), enough to read as a separate surface. */
function shadeOff(hex: string): string {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const dark = readableOn(hex) === "#ffffff";
  const out = rgb.map((c) => Math.round(dark ? c + (255 - c) * 0.18 : c * 0.9));
  return "#" + out.map((c) => c.toString(16).padStart(2, "0")).join("");
}

/** White or near-black, whichever reads better on `hex`. */
function readableOn(hex: string): string {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const l = 0.2126 * ch[0]! + 0.7152 * ch[1]! + 0.0722 * ch[2]!;
  return l > 0.4 ? "#101828" : "#ffffff";
}

export function MergedColors({ value, onChange, disabled, variant }: ThemeFieldProps & { variant: "one" | "grid" | "finetune" }) {
  const uid = React.useId();
  const { proto, darkRoute } = useBranding();
  const summaryModes: readonly Mode[] = darkRoute ? ["light", "dark"] : ["light"];
  const { mode, shown, setFine, fineWith, derived } = useFineColors({ value, onChange });
  const [open, setOpen] = React.useState(false);
  const x = value.extras ?? {};
  // What the sidebar actually paints right now, for cells with an item override (Selected background).
  const live = useNavStateDefaults();
  // What each surface's text currently is, for the contrast checks (Dec 8, 2026).
  const ink = {
    sidebar: (x.textColor as string | undefined) ?? live.textColor,
    selected: (x.selectedText as string | undefined) ?? live.selectedText,
    rail: (x.railText as string | undefined) ?? derived.rail.fg,
    topbar: (x.topbarText as string | undefined) ?? derived.topbar.fg,
  };
  /*
   * Dec 4, 2026: the brand color IS the sidebar's background (proto
   * brandColorRole "sidebar", default) — what people expect when they change
   * it. "seed": the earlier model, where it seeds a derived sidebar.
   * Top bar (proto topbarControl): "Top bar matches sidebar" (default), or its
   * own field like Rail. Matching keeps the top bar's color in step with
   * every sidebar change; unmatching gives it the plain app top bar.
   */
  const asSidebar = (proto.brandColorRole ?? "sidebar") === "sidebar";
  // Dec 8, 2026: a fixed top bar (proto topbarFixed, off by default) drops its row and checkbox.
  const topFixed = proto.topbarFixed ?? true;
  const topField = !topFixed && (proto.topbarControl ?? "field") === "field";
  // Which colors show up front (Dec 8, 2026): 4 (default), the 3 state rows, or the full grid.
  const colorSet = proto.colorSet ?? "navRows";
  const stacked = (proto.fourLayout ?? "stacked") === "stacked";
  const matched = !topField && value.together;
  const plainTop = mode === "dark" ? "#101828" : "#ffffff";
  /** Fine colors with the sidebar set, and the top bar with it while they match. */
  const withSidebar = (hex: string) => {
    const f = fineWith("sidebar", hex);
    return matched ? { ...f, [mode]: { ...f[mode], topbar: hex } } : f;
  };
  const brandField = (
    <div className="flex flex-col gap-[4px]">
      <FieldLabel
        htmlFor={`${uid}-brand`}
        hint={
          asSidebar
            ? "Your sidebar's background. Text, hover, and selected colors follow."
            : variant === "finetune"
              ? "Pick 1 color and the whole sidebar follows."
              : "Pick 1 color and everything below follows. Fine-tune any of it."
        }
      >
        Brand color
      </FieldLabel>
      <div className="max-w-[360px]">
      <HexField
        id={`${uid}-brand`}
        label="Brand"
        value={asSidebar ? shown.sidebar : value.brand}
        {...(asSidebar && ink.sidebar ? { against: { color: ink.sidebar, min: 4.5 } } : {})}
        disabled={disabled}
        onChange={(hex) => hex && setBrand(hex)}
      />
      </div>
    </div>
  );
  function setBrand(hex: string) {
          // A new brand color re-derives everything: drop fine-tuned colors and item overrides.
          // Keep font size and corners; only the item colors re-derive.
          const { textColor: _a, iconColor: _b, hoverBg: _c, hoverText: _d, hoverIcon: _e, selectedBg: _f, selectedText: _g, selectedIcon: _h, railText: _i, railIcon: _j, topbarText: _k, topbarIcon: _l, ...keep } = x;
          void [_a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l];
          // The selected item needs to stand off the sidebar: a shade lighter on dark, darker on light.
          const accent = shadeOff(hex);
          // A new brand color starts the top bar on it too (its own row can change it after).
          const fine = asSidebar ? { [mode]: { sidebar: hex, accent, ...(matched || topField ? { topbar: hex } : {}) } } : {};
          onChange({ ...value, brand: hex, accent: null, fine, extras: keep, chrome: { style: "brand" }, presetId: null });
  }
  /*
   * A cell that is another field's color (Dec 4, 2026): its swatch and hex,
   * read-only, labelled with where to change it — "Same as brand color"
   * alone read as an unexplained note.
   */
  const pointer = (to: string) => {
    const hex = to === "brand color" ? shown.sidebar : to === "accent" ? shown.accent : shown.sidebar;
    return (
      <span className="flex h-[36px] min-w-0 items-center gap-[8px]" title={`Change it with the ${to}`}>
        <span aria-hidden="true" className="size-[36px] shrink-0 rounded-[8px] shadow-[inset_0_0_0_1px_var(--pg-border-strong)]" style={{ background: hex }} />
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-mono text-[13px] leading-[18px] text-pg-heading uppercase">{hex}</span>
          <span className="truncate text-[12px] leading-[16px] text-pg-muted">Uses the {to}</span>
        </span>
      </span>
    );
  };
  const bgAgainst = (text: string | undefined): ContrastAgainst | undefined => (text ? { color: text, min: 4.5 } : undefined);
  const fineCell = (k: "sidebar" | "accent" | "rail" | "topbar", label: string, extraKey?: keyof ThemeExtras) => (
    <HexField
      id={`${uid}-cell-${k}`}
      label={label}
      {...(() => {
        const a = bgAgainst(k === "accent" ? ink.selected : ink[k]);
        return a ? { against: a } : {};
      })()}
      value={(extraKey ? ((x[extraKey] as string | undefined) ?? live[extraKey]) : undefined) ?? shown[k]}
      disabled={disabled}
      onChange={(hex) => {
        if (!hex) return;
        // Selected background is the accent: set both so the field shows exactly what was picked,
        // and keep its text and icon readable on it unless they were set by hand.
        const readable = readableOn(hex);
        onChange({
          ...value,
          presetId: null,
          fine: k === "sidebar" ? withSidebar(hex) : fineWith(k, hex),
          ...(k === "topbar" ? { together: false } : {}),
          ...(extraKey
            ? {
                extras: {
                  ...x,
                  [extraKey]: hex,
                  // Dec 8, 2026: text and icon follow the new background to their nearest readable shade.
                  ...(extraKey === "selectedBg" ? followInk(x, live, { text: "selectedText", icon: "selectedIcon" }, hex) : {}),
                },
              }
            : {}),
        });
      }}
    />
  );
  /*
   * Rail and top bar text and icon (Dec 4, 2026): they adjust to stay
   * readable by default, and can be set by hand; clearing one goes back to
   * the readable default.
   */
  const auto = (k: "railText" | "railIcon" | "topbarText" | "topbarIcon", readable: string, label: string) => (
    <HexField
      id={`${uid}-auto-${k}`}
      label={label}
      value={(x[k] as string | undefined) ?? readable}
      against={{ color: k.startsWith("rail") ? shown.rail : shown.topbar, min: k.endsWith("Text") ? 4.5 : 3, flag: true }}
      optional={x[k] !== undefined}
      disabled={disabled}
      onChange={(hex) => {
        const next = { ...x };
        if (hex && hex.toLowerCase() !== readable.toLowerCase()) next[k] = hex;
        else delete next[k];
        onChange({ ...value, presetId: null, extras: next });
      }}
    />
  );
  const topbarCell = fineCell("topbar", "Top bar background");
  const together = topField || topFixed ? null : (
    <label className={cn("flex items-center gap-[8px] text-[14px] leading-[20px] text-pg-heading", disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer")}>
      <input
        type="checkbox"
        checked={value.together}
        disabled={disabled}
        onChange={(e) => {
          const on = e.target.checked;
          const surfaces = Object.fromEntries(CHROME_SURFACES.map((s) => [s, { ...value.chrome }])) as Record<ChromeSurface, SurfaceChoice>;
          // On: the top bar takes the sidebar's color. Off: back to the plain top bar.
          const fine = fineWith("topbar", on ? shown.sidebar : plainTop);
          onChange({ ...value, together: on, surfaces, fine, presetId: null });
        }}
        className="size-[16px] shrink-0 cursor-[inherit] rounded-[4px] accent-[var(--hr-primary-600)]"
      />
      Top bar matches sidebar
    </label>
  );
  const code = proto.themeCode ? (
    <>
      <div className="h-px bg-pg-border" />
      <ThemeCodeField value={value} onChange={onChange} disabled={disabled} />
    </>
  ) : null;
  const modeWord = mode === "dark" ? "dark" : "light";
  // Window gradient lives with the colors when they're merged (Dec 4, 2026).
  const gradientRow = (
    <>
      <div className="h-px bg-pg-border" />
      <GradientField value={value} onChange={onChange} {...(disabled !== undefined ? { disabled } : {})} />
    </>
  );

  /*
   * Option A (Dec 8, 2026): every failing color to its nearest passing shade
   * (same hue). The accent first, since the selected item sits on it; then
   * each text and icon on its background. Undo puts the theme back.
   */
  const [fixed, setFixed] = React.useState<{ from: BrandingTheme; to: BrandingTheme } | null>(null);
  const fixAll = () => {
    const ex: ThemeExtras = { ...x };
    let fine = value.fine;
    const sb = shown.sidebar;
    let acc = shown.accent;
    if (contrast(acc, sb) < 3) {
      acc = nearestPassing(acc, sb, 3);
      fine = fineWith("accent", acc);
    }
    const selBg = (x.selectedBg as string | undefined) ?? (acc !== shown.accent ? acc : (live.selectedBg ?? acc));
    const hoverBg = (x.hoverBg as string | undefined) ?? live.hoverBg;
    const pairs: [keyof ThemeExtras, string | undefined, string | undefined, number][] = [
      ["textColor", ink.sidebar, sb, 4.5],
      ["iconColor", (x.iconColor as string | undefined) ?? live.iconColor, sb, 3],
      ["hoverText", (x.hoverText as string | undefined) ?? live.hoverText, hoverBg, 4.5],
      ["hoverIcon", (x.hoverIcon as string | undefined) ?? live.hoverIcon, hoverBg, 3],
      ["selectedText", ink.selected, selBg, 4.5],
      ["selectedIcon", (x.selectedIcon as string | undefined) ?? live.selectedIcon, selBg, 3],
      ["railText", ink.rail, shown.rail, 4.5],
      ["railIcon", (x.railIcon as string | undefined) ?? derived.rail.muted, shown.rail, 3],
      ["topbarText", ink.topbar, shown.topbar, 4.5],
      ["topbarIcon", (x.topbarIcon as string | undefined) ?? derived.topbar.muted, shown.topbar, 3],
    ];
    for (const [k, fg, bg, min] of pairs) {
      if (fg && bg && contrast(fg, bg) < min) (ex as Record<string, unknown>)[k] = nearestPassing(fg, bg, min);
    }
    const next: BrandingTheme = { ...value, presetId: null, fine, extras: ex };
    setFixed({ from: value, to: next });
    onChange(next);
  };
  const warnings = isDefaultTheme(value) ? null : fixed && fixed.to === value ? (
    <div role="status" className="flex items-center gap-[8px] rounded-[8px] bg-[var(--hr-success-50)] px-[12px] py-[8px] text-[13px] leading-[18px] text-pg-text shadow-[inset_0_0_0_1px_var(--hr-success-200)]">
      <CheckCircle2 size={14} aria-hidden="true" className="shrink-0 text-[var(--hr-success-600)]" />
      <span className="flex-1">Colors adjusted to stay readable.</span>
      <button
        type="button"
        onClick={() => {
          onChange(fixed.from);
          setFixed(null);
        }}
        className="motion-tap font-medium text-[var(--hr-primary-600)] hover:underline"
      >
        Undo
      </button>
    </div>
  ) : (
    <ContrastWarnings theme={value} showPass={false} onFix={fixAll} />
  );
  /*
   * Where the contrast warning sits (proto warnPlace, Dec 9, 2026). At the bottom
   * people missed it, so by default it sits right under the 4 colors (or the brand
   * color in the other layouts). "beside" puts it in a column next to them.
   */
  const warnPlace = proto.warnPlace ?? "under";
  const hasWarn =
    !isDefaultTheme(value) &&
    ((!!fixed && fixed.to === value) ||
      !!contrastSummary(value, { railStep: proto.railStep, darkStrength: proto.darkStrength, topbarFixed: proto.topbarFixed ?? true, selected: proto.navSelected ?? "white", ink: proto.inkRule ?? "white3" }, false, summaryModes));
  const warnTop = warnPlace === "top" ? warnings : null;
  const warnBottom = warnPlace === "bottom" ? warnings : null;
  const withWarn = (block: React.ReactNode) =>
    warnPlace === "beside" && hasWarn ? (
      <div className="grid grid-cols-1 items-start gap-[16px] lg:grid-cols-[minmax(0,1fr)_minmax(220px,300px)]">
        <div className="min-w-0">{block}</div>
        {warnings}
      </div>
    ) : warnPlace === "under" ? (
      <>
        {block}
        {warnings}
      </>
    ) : (
      block
    );
  if (variant === "one") {
    return (
      <div className="flex flex-col gap-[16px]">
        {warnTop}
        {withWarn(brandField)}
        <div className="h-px bg-pg-border" />
        <div className="flex flex-col gap-[12px]">
          <FieldLabel hint={`The ${modeWord} sidebar's base colors.`}>Base colors</FieldLabel>
          <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-3">
            {(["sidebar", "accent", "rail", "topbar"] as const)
              .filter((k) => !(asSidebar && k === "sidebar") && (k !== "topbar" || topField))
              .map((k) => (
                <div key={k} className="flex flex-col gap-[4px]">
                  <span className="text-[13px] leading-[18px] text-pg-text">{FINE_LABELS[k]}</span>
                  {k === "topbar" ? (
                    topbarCell
                  ) : (
                    <HexField
                      id={`${uid}-base-${k}`}
                      label={FINE_LABELS[k]}
                      value={shown[k]}
                      disabled={disabled}
                      onChange={(h) => h && (k === "sidebar" ? onChange({ ...value, presetId: null, fine: withSidebar(h) }) : setFine(k, h))}
                    />
                  )}
                </div>
              ))}
          </div>
          {together}
        </div>
        <div className="h-px bg-pg-border" />
        <div className="flex flex-col gap-[12px]">
          <FieldLabel hint="Sidebar items at rest, on hover, and when selected.">Item colors</FieldLabel>
          <ItemStateColors
            value={value}
            onChange={onChange}
            disabled={disabled}
            cellFor={(state, part) =>
              part === "bg" && state === "default"
                ? pointer(asSidebar ? "brand color" : "Sidebar")
                : part === "bg" && state === "selected"
                  ? pointer("accent")
                  : undefined
            }
          />
        </div>
        {warnBottom}
        {gradientRow}
        {code}
      </div>
    );
  }

  const grid = (
    <ItemStateColors
      value={value}
      onChange={onChange}
      disabled={disabled}
      defaultBg={shown.sidebar}
      cellFor={(state, part) =>
        part === "bg" && state === "default"
          ? asSidebar
            ? // Editable here too (Dec 4, 2026): it is the brand color, so it changes it — and only it; the other rows keep their colors.
              <HexField id={`${uid}-cell-default-bg`} label="Default background" value={shown.sidebar} {...(ink.sidebar ? { against: { color: ink.sidebar, min: 4.5 } } : {})} disabled={disabled} onChange={(hex) => hex && onChange({ ...value, brand: hex, presetId: null, fine: withSidebar(hex) })} />
            : fineCell("sidebar", "Sidebar background")
          : part === "bg" && state === "selected"
            ? fineCell("accent", "Selected background", "selectedBg")
            : undefined
      }
      extraRows={[
        // Rail is a row of the grid (Dec 4, 2026), like Top bar.
        { id: "rail", label: "Rail", cells: [fineCell("rail", "Rail background"), auto("railText", derived.rail.fg, "Rail text"), auto("railIcon", derived.rail.muted, "Rail icon")] as [React.ReactNode, React.ReactNode, React.ReactNode] },
        ...(topField ? [{ id: "topbar", label: "Top bar", cells: [topbarCell, auto("topbarText", derived.topbar.fg, "Top bar text"), auto("topbarIcon", derived.topbar.muted, "Top bar icon")] as [React.ReactNode, React.ReactNode, React.ReactNode] }] : []),
      ]}
      {...(colorSet === "rows3" ? { extraButton: topField ? "Rail and top bar colors" : "Rail colors" } : {})}
    />
  );

  /*
   * 4 colors (proto colorSet "four", default, Dec 8, 2026): Brand, Primary,
   * Selected, and Hover. Text & icons follow each background on their own;
   * everything else is under "More colors".
   */
  const hoverBgNow = (x.hoverBg as string | undefined) ?? live.hoverBg;
  const selBgNow = (x.selectedBg as string | undefined) ?? live.selectedBg ?? shown.accent;
  const hoverInk = (x.hoverText as string | undefined) ?? live.hoverText;
  const setStateBg = (bgKey: "hoverBg" | "selectedBg", hex: string) =>
    onChange({
      ...value,
      presetId: null,
      extras: {
        ...x,
        [bgKey]: hex,
        ...followInk(x, live, bgKey === "hoverBg" ? { text: "hoverText", icon: "hoverIcon" } : { text: "selectedText", icon: "selectedIcon" }, hex),
      },
    });
  /** A new brand: the sidebar takes it, and Primary moves to a shade of it that stands out (3:1) unless it already does. */
  const brandFine = (hex: string) => {
    // The rail is the sidebar (Dec 11, 2026): a new navigation background colors both.
    const s0 = withSidebar(hex);
    const f = { ...s0, [mode]: { ...s0[mode], rail: hex } };
    if (contrast(shown.accent, hex) >= 3) return f;
    return { ...f, [mode]: { ...f[mode], accent: nearestPassing(hex, hex, 3) } };
  };
  // Stacked (proto fourLayout, default, Dec 10, 2026): Brand alone on top, the other 3 in one row below.
  const four = (
    <div className={cn("grid grid-cols-1 gap-[16px]", stacked ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
      {(
        [
          ["brand", "Brand color", shown.sidebar, ink.sidebar ? { color: ink.sidebar, min: 4.5 } : undefined, (hex: string) => onChange({ ...value, brand: hex, presetId: null, fine: brandFine(hex) })],
          ["primary", "Primary color", shown.accent, { color: shown.sidebar, min: 3, flag: true }, (hex: string) => setFine("accent", hex)],
          ["selected", "Selected color", selBgNow, ink.selected ? { color: ink.selected, min: 4.5 } : undefined, (hex: string) => setStateBg("selectedBg", hex)],
          ["hover", "Hover color", hoverBgNow, hoverInk ? { color: hoverInk, min: 4.5 } : undefined, (hex: string) => setStateBg("hoverBg", hex)],
        ] as const
      ).map(([id, label, v, against, set]) => (
        <div key={id} className={cn("flex min-w-0 flex-col gap-[4px]", stacked && id === "brand" && "sm:col-start-1 sm:col-end-2 sm:[grid-row:1]", stacked && id !== "brand" && "sm:[grid-row:2]")}>
          <FieldLabel htmlFor={`${uid}-four-${id}`}>{label}</FieldLabel>
          <HexField
            id={`${uid}-four-${id}`}
            label={label}
            value={v ?? null}
            {...(against ? { against } : {})}
            disabled={disabled}
            onChange={(hex) => hex && set(hex)}
          />
        </div>
      ))}
    </div>
  );

  /*
   * 2 colors (proto colorSet "two", default, Dec 11, 2026): the navigation
   * background and the primary color (launchpad, buttons, and selected states).
   * Hover and selected are worked out from these two, so either change drops
   * any hand-set item colors and lets them follow again.
   */
  const { hoverBg: _hb, hoverText: _ht, hoverIcon: _hi, selectedBg: _sb, selectedText: _st, selectedIcon: _si, ...derivedStates } = x;
  void [_hb, _ht, _hi, _sb, _st, _si];
  const two = (
    <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
      {(
        [
          ["nav", "Navigation background color", undefined, shown.sidebar, ink.sidebar ? { color: ink.sidebar, min: 4.5 } : undefined, (hex: string) => onChange({ ...value, brand: hex, presetId: null, fine: brandFine(hex), extras: derivedStates })],
          ["primary", "Primary color", "Buttons, the launchpad, and selected items.", shown.accent, { color: shown.sidebar, min: 3, flag: true }, (hex: string) => onChange({ ...value, presetId: null, fine: fineWith("accent", hex), extras: derivedStates })],
        ] as const
      ).map(([id, label, hint, v, against, set]) => (
        <div key={id} className="flex min-w-0 flex-col gap-[4px]">
          <FieldLabel htmlFor={`${uid}-two-${id}`} {...(hint ? { hint } : {})}>{label}</FieldLabel>
          <HexField
            id={`${uid}-two-${id}`}
            label={label}
            value={v ?? null}
            {...(against ? { against } : {})}
            disabled={disabled}
            onChange={(hex) => hex && set(hex)}
          />
        </div>
      ))}
    </div>
  );
  /*
   * Navigation background, then rows (proto colorSet "navRows", default,
   * Dec 11, 2026): the navigation background up front (with Primary beside it
   * when proto navPrimary is on), and "More colors" opens the rows: Default,
   * Hover, and Selected (proto moreRows "3", default), or with Rail and Top
   * bar too ("5"; Top bar only when the top bar can be colored). Columns:
   * Background color, Text color, Icon color. Default's background is the
   * navigation background itself.
   */
  const navPrimary = proto.navPrimary ?? false;
  const fiveRows = (proto.moreRows ?? "3") === "5";
  const rowsOff = proto.moreRows === "off";
  /*
   * The navigation background's readability help (proto navWarn, reworked
   * Dec 11, 2026): one check drives both. When anything in the theme would be
   * hard to read, the field gets the "Use ▭" fix tag AND the one-line message,
   * beside the field (default) or under it. The tag offers the nearest shade
   * of the navigation background that clears the whole theme, since hover,
   * selected, text, and icons all follow it.
   */
  const navWarnBelow = proto.navWarn === "below";
  const navCandidate = (hex: string): BrandingTheme => ({ ...value, brand: hex, presetId: null, fine: brandFine(hex), extras: derivedStates });
  const summaryOpts = { railStep: proto.railStep, darkStrength: proto.darkStrength, topbarFixed: proto.topbarFixed ?? true, selected: proto.navSelected ?? "white", ink: proto.inkRule ?? "white3" };
  // Plain calculation, not a hook: the one-color layout returns earlier (Dec 11, 2026).
  const navFix = ((): string | null => {
    if (!hasWarn || (fixed && fixed.to === value)) return null;
    const base = shown.sidebar;
    for (let step = 1; step <= 40; step++) {
      for (const toward of ["#000000", "#ffffff"]) {
        const c = mix(toward, base, step * 0.02);
        if (!contrastSummary(navCandidate(c), summaryOpts, false, summaryModes)) return c.toUpperCase();
      }
    }
    return null;
  })();
  const navAgainst: ContrastAgainst | undefined = ink.sidebar ? { color: ink.sidebar, min: 4.5 } : undefined;
  /*
   * Any fix tag under More colors also brings the message (Dec 11, 2026): the
   * same check those fields run (inlineFixFor on each text and icon against
   * its row's background), so a tag never shows without it.
   */
  const rowTag = (() => {
    const v = (k: keyof ThemeExtras) => (x[k] as string | undefined) ?? (live[k] as string | undefined);
    const rows: [string | undefined, string | undefined, number][] = [
      [v("textColor"), shown.sidebar, 4.5],
      [v("iconColor"), shown.sidebar, 3],
      [v("hoverText"), v("hoverBg"), 4.5],
      [v("hoverIcon"), v("hoverBg"), 3],
      [v("selectedText"), v("selectedBg") ?? shown.accent, 4.5],
      [v("selectedIcon"), v("selectedBg") ?? shown.accent, 3],
      ...(fiveRows
        ? ([
            [(x.railText as string | undefined) ?? derived.rail.fg, shown.rail, 4.5],
            [(x.railIcon as string | undefined) ?? derived.rail.muted, shown.rail, 3],
            ...(!topFixed
              ? ([
                  [(x.topbarText as string | undefined) ?? derived.topbar.fg, shown.topbar, 4.5],
                  [(x.topbarIcon as string | undefined) ?? derived.topbar.muted, shown.topbar, 3],
                ] as [string, string, number][])
              : []),
          ] as [string, string, number][])
        : []),
    ];
    return rows.some(([fg, bg, min]) => !!fg && !!bg && inlineFixFor(fg, { color: bg, min }) !== null);
  })();
  const navMsg = hasWarn ? warnings : rowTag ? <ContrastWarnings theme={value} showPass={false} force /> : null;
  const msgBeside = !navWarnBelow;
  const setNav = (hex: string) => onChange({ ...value, brand: hex, presetId: null, fine: brandFine(hex), extras: derivedStates });
  const navField = (
    <HexField
      id={`${uid}-nr-nav`}
      label="Navigation background color"
      value={shown.sidebar}
      {...(navAgainst ? { against: navAgainst } : {})}
      fixTo={navFix}
      disabled={disabled}
      onChange={(hex) => hex && setNav(hex)}
    />
  );
  const navRowsTop = (
    <div className={cn("grid grid-cols-1 gap-[16px]", navPrimary && "sm:grid-cols-2")}>
      <div className="flex min-w-0 flex-col gap-[4px]">
        <FieldLabel htmlFor={`${uid}-nr-nav`}>Navigation background color</FieldLabel>
        {/* One tree whether or not the message shows, so the field never remounts
            and an open color picker stays open while the warning comes and goes. */}
        <div className={cn("flex gap-x-[12px] gap-y-[8px]", msgBeside ? "flex-wrap items-center" : "flex-col items-start")}>
          <div className={cn("w-full", (msgBeside || !navPrimary) && "max-w-[360px]")}>{navField}</div>
          {navMsg}
        </div>
      </div>
      {navPrimary ? (
        <div className="flex min-w-0 flex-col gap-[4px]">
          <FieldLabel htmlFor={`${uid}-nr-primary`} hint="Buttons, the launchpad, and selected items.">Primary color</FieldLabel>
          <HexField
            id={`${uid}-nr-primary`}
            label="Primary color"
            value={shown.accent}
            against={{ color: shown.sidebar, min: 3, flag: true }}
            disabled={disabled}
            onChange={(hex) => hex && onChange({ ...value, presetId: null, fine: fineWith("accent", hex), extras: derivedStates })}
          />
        </div>
      ) : null}
    </div>
  );
  const navRowsGrid = (
    <ItemStateColors
      value={value}
      onChange={onChange}
      disabled={disabled}
      defaultBg={shown.sidebar}
      headers={["Background color", "Text color", "Icon color"]}
      noReset
      cellFor={(state, part) =>
        part === "bg" && state === "default"
          ? <HexField id={`${uid}-nr-default-bg`} label="Default background color" value={shown.sidebar} {...(ink.sidebar ? { against: { color: ink.sidebar, min: 4.5 } } : {})} disabled={disabled} onChange={(hex) => hex && onChange({ ...value, brand: hex, presetId: null, fine: brandFine(hex) })} />
          : part === "bg" && state === "selected"
            ? fineCell("accent", "Selected background color", "selectedBg")
            : undefined
      }
      extraRows={
        fiveRows
          ? [
              { id: "rail", label: "Rail", cells: [fineCell("rail", "Rail background color"), auto("railText", derived.rail.fg, "Rail text color"), auto("railIcon", derived.rail.muted, "Rail icon color")] as [React.ReactNode, React.ReactNode, React.ReactNode] },
              ...(!topFixed ? [{ id: "topbar", label: "Top bar", cells: [topbarCell, auto("topbarText", derived.topbar.fg, "Top bar text color"), auto("topbarIcon", derived.topbar.muted, "Top bar icon color")] as [React.ReactNode, React.ReactNode, React.ReactNode] }] : []),
            ]
          : []
      }
    />
  );
  // More colors and its rows (proto moreRows): off, 3 rows (default), or 5. Also under 2 colors (Dec 11, 2026).
  const moreBlock = rowsOff ? null : (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="motion-tap flex w-fit items-center gap-[4px] text-[14px] leading-[20px] font-medium text-[var(--hr-primary-600)] hover:underline"
      >
        More colors
        <ChevronDown size={16} aria-hidden="true" className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open ? navRowsGrid : null}
    </>
  );
  if (variant === "grid" && colorSet === "navRows") {
    return (
      <div className="flex flex-col gap-[16px]">
        {/* The warning sits with the field here (proto navWarn), not by warnPlace. */}
        {navRowsTop}
        {moreBlock}
        {gradientRow}
        {code}
      </div>
    );
  }

  if (variant === "grid" && colorSet === "two") {
    return (
      <div className="flex flex-col gap-[16px]">
        {warnTop}
        {withWarn(two)}
        {moreBlock}
        {warnBottom}
        {gradientRow}
        {code}
      </div>
    );
  }

  // "fourOnly" (Dec 9, 2026): the 4 colors and nothing more, no More colors disclosure.
  if (variant === "grid" && (colorSet === "four" || colorSet === "fourOnly")) {
    return (
      <div className="flex flex-col gap-[16px]">
        {warnTop}
        {withWarn(four)}
        {/* No "Text & icons adjust to stay readable." line (Dec 10, 2026): only problems get a message. */}
        {colorSet === "four" ? (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="motion-tap flex w-fit items-center gap-[4px] text-[14px] leading-[20px] font-medium text-[var(--hr-primary-600)] hover:underline"
        >
          More colors
          <ChevronDown size={16} aria-hidden="true" className={cn("transition-transform", open && "rotate-180")} />
        </button>
        ) : null}
        {colorSet === "four" && open ? (
          <div className="flex flex-col gap-[12px]">
            {grid}
            {together}
          </div>
        ) : null}
        {warnBottom}
        {gradientRow}
        {code}
      </div>
    );
  }

  if (variant === "grid") {
    return (
      <div className="flex flex-col gap-[16px]">
        {warnTop}
        {withWarn(brandField)}
        <div className="h-px bg-pg-border" />
        <div className="flex flex-col gap-[12px]">
          {grid}
          {together}
        </div>
        {/* Right under the colors, above the gradient (Dec 8, 2026). */}
        {warnBottom}
        {gradientRow}
        {code}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[16px]">
      {warnTop}
      {withWarn(brandField)}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="motion-tap flex w-fit items-center gap-[4px] text-[14px] leading-[20px] font-medium text-[var(--hr-primary-600)] hover:underline"
      >
        Fine-tune colors
        <ChevronDown size={16} aria-hidden="true" className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div className="flex flex-col gap-[12px]">
          {grid}
          {together}
        </div>
      ) : null}
      {warnBottom}
      {gradientRow}
      {code}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Window gradient + font (Nov 19)                                         */
/* ---------------------------------------------------------------------- */

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "motion-tap relative h-[20px] w-[36px] shrink-0 rounded-full transition-colors",
        checked ? "bg-[var(--hr-primary-600)]" : "bg-pg-border-strong",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      <span
        className={cn(
          "absolute top-[2px] left-[2px] size-[16px] rounded-full bg-white shadow-[0_1px_2px_rgba(16,24,40,0.15)] transition-transform",
          checked && "translate-x-[16px]",
        )}
      />
    </button>
  );
}

export function GradientField({ value, onChange, disabled }: ThemeFieldProps) {
  return (
    <div className="flex items-start gap-[12px]">
      <div className="min-w-0 flex-1">
        <FieldLabel hint="One gradient across the sidebar, rail, and top bar.">Window gradient</FieldLabel>
      </div>
      <Switch
        label="Window gradient"
        checked={value.gradient}
        disabled={disabled}
        onChange={(gradient) => onChange({ ...value, gradient })}
      />
    </div>
  );
}

/** Appends a stylesheet while mounted. */
function useStylesheet(href: string | null) {
  React.useEffect(() => {
    if (!href) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
    return () => link.remove();
  }, [href]);
}

/** Every font's name, in itself, for the list — subset to the glyphs the names use. */
const LIST_PREVIEW_HREF = (() => {
  const fams = BRAND_FONTS.filter((f) => f.google).map((f) => `family=${f.label.replace(/ /g, "+")}`);
  const glyphs = [...new Set(BRAND_FONTS.map((f) => f.label).join(""))].join("");
  return `https://fonts.googleapis.com/css2?${fams.join("&")}&display=swap&text=${encodeURIComponent(glyphs)}`;
})();

/** Searchable font picker, grouped by category (Nov 19). */
export function FontField({
  value,
  onChange,
  disabled,
  bare = false,
}: ThemeFieldProps & {
  /** No label of its own: the page row beside it carries the label (Nov 19). */
  bare?: boolean;
}) {
  const uid = React.useId();
  const { proto } = useBranding();
  const current = fontById(value.font);
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState<string | null>(null);
  const [active, setActive] = React.useState(0);
  const wrap = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  // Where the list goes: portalled and fixed (Nov 19), so the modal's scroll
  // box and footer cannot clip it; above the field when below is short.
  const [place, setPlace] = React.useState<{ left: number; width: number; top?: number; bottom?: number; maxH: number } | null>(null);
  const measure = React.useCallback(() => {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return;
    const below = window.innerHeight - r.bottom - 12;
    const above = r.top - 12;
    const up = below < 240 && above > below;
    setPlace({
      left: r.left,
      width: r.width,
      ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }),
      maxH: Math.min(320, up ? above : below),
    });
  }, []);

  // Names in their own faces once the list has been opened; the chosen
  // font in full for the preview card.
  const [listLoaded, setListLoaded] = React.useState(false);
  useStylesheet(listLoaded ? LIST_PREVIEW_HREF : null);
  useStylesheet(googleFontsHref([current]));

  const q = (query ?? "").trim().toLowerCase();
  const short = useBrandingOptional()?.proto.fontSet === "short";
  const matches = React.useMemo(
    () =>
      BRAND_FONTS.filter(
        (f) =>
          (f.id === value.font || (!HIDDEN_FONT_IDS.includes(f.id) && (!short || SHORT_FONT_IDS.includes(f.id)))) &&
          (!q || f.label.toLowerCase().includes(q) || FONT_CATEGORY_LABELS[f.category].toLowerCase().includes(q)),
      ),
    [q, short, value.font],
  );
  // The short list is one flat list in its own order, no Sans serif / Serif headings (Dec 8, 2026).
  const groups: { c: (typeof FONT_CATEGORIES)[number] | null; fonts: BrandFont[] }[] = short
    ? [{ c: null, fonts: [...matches].sort((a, b) => (SHORT_FONT_IDS.indexOf(a.id) + 99) % 99 - (SHORT_FONT_IDS.indexOf(b.id) + 99) % 99) }].filter((g) => g.fonts.length)
    : FONT_CATEGORIES.map((c) => ({ c, fonts: matches.filter((f) => f.category === c) })).filter((g) => g.fonts.length);
  const fontName = (f: BrandFont) => (f.id === DEFAULT_FONT_ID ? `${f.label} - Default` : f.label);
  const flat = groups.flatMap((g) => g.fonts);

  const openList = () => {
    if (disabled) return;
    measure();
    setOpen(true);
    setListLoaded(true);
    setActive(Math.max(0, flat.findIndex((f) => f.id === current.id)));
  };
  const close = () => {
    setOpen(false);
    setQuery(null);
  };
  const pick = (f: BrandFont) => {
    onChange({ ...value, font: f.id });
    close();
  };

  React.useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!wrap.current?.contains(t) && !listRef.current?.contains(t)) close();
    };
    // The field moves when its scroll box scrolls; the list goes with it.
    const follow = () => measure();
    document.addEventListener("pointerdown", away);
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  }, [open, measure]);

  React.useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const hint =
    proto.fontScope === "app"
      ? "Used in the navigation, the top bar, and pages that use the standard font."
      : "Used in the sidebar, rail, and top bar.";

  return (
    <div className="flex flex-col gap-[8px]">
      {bare ? null : (
        <FieldLabel htmlFor={`${uid}-font`} hint={hint}>
          Font
        </FieldLabel>
      )}
      <div ref={wrap} className="relative">
        <div className={cn(FIELD, "flex h-[36px] items-center gap-[6px] px-[10px]", disabled && "opacity-50")}>
          <input
            id={`${uid}-font`}
            role="combobox"
            aria-label={bare ? "Font" : undefined}
            aria-expanded={open}
            aria-controls={`${uid}-list`}
            aria-autocomplete="list"
            disabled={disabled}
            value={query ?? fontName(current)}
            onFocus={(e) => {
              e.target.select();
              openList();
            }}
            onClick={openList}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
              if (!open) openList();
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                if (!open) openList();
                else setActive((i) => Math.min(flat.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter" && open && flat[active]) {
                e.preventDefault();
                pick(flat[active]!);
              } else if (e.key === "Escape" && open) {
                e.preventDefault();
                e.stopPropagation();
                close();
              }
            }}
            className="min-w-0 flex-1 bg-transparent text-[14px] leading-[20px] text-pg-heading outline-none disabled:cursor-not-allowed"
          />
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={cn("shrink-0 text-pg-muted transition-transform", open && "rotate-180")}
          />
        </div>
        {open && place ? createPortal(
          <ul
            ref={listRef}
            id={`${uid}-list`}
            role="listbox"
            aria-label="Fonts"
            // Marked so the popover/panel doors treat a click in it as inside.
            data-branding-portal=""
            data-page-theme={wrap.current?.closest("[data-page-theme]")?.getAttribute("data-page-theme") ?? undefined}
            style={{ left: place.left, width: place.width, top: place.top, bottom: place.bottom, maxHeight: place.maxH }}
            className="motion-panel-in fixed z-[110] overflow-y-auto rounded-[8px] bg-pg-surface pb-[4px] font-sans shadow-[0_12px_16px_-4px_rgba(16,24,40,0.08),0_4px_6px_-2px_rgba(16,24,40,0.03),0_0_0_1px_var(--pg-border)]"
          >
            {groups.length === 0 ? (
              <li className="px-[12px] py-[8px] text-[14px] text-pg-muted">No fonts match.</li>
            ) : (
              groups.map((g) => (
                <li key={g.c ?? "all"} role="presentation" className={g.c ? undefined : "pt-[4px]"}>
                  {/* Solid, so names scroll UNDER it rather than through it. */}
                  {g.c ? (
                    <div className="sticky top-0 z-[1] bg-pg-surface px-[12px] pt-[8px] pb-[4px] text-[12px] leading-[16px] font-medium tracking-[0.04em] text-pg-muted uppercase shadow-[inset_0_-1px_0_0_var(--pg-border)]">
                      {FONT_CATEGORY_LABELS[g.c]}
                    </div>
                  ) : null}
                  <ul role="group" aria-label={g.c ? FONT_CATEGORY_LABELS[g.c] : "Fonts"}>
                    {g.fonts.map((f) => {
                      const idx = flat.indexOf(f);
                      const sel = f.id === current.id;
                      return (
                        <li
                          key={f.id}
                          role="option"
                          aria-selected={sel}
                          data-idx={idx}
                          onPointerDown={(e) => e.preventDefault()}
                          onClick={() => pick(f)}
                          onMouseMove={() => setActive(idx)}
                          className={cn(
                            "mx-[4px] flex h-[36px] cursor-pointer items-center gap-[8px] rounded-[6px] px-[8px] text-[14px] text-pg-heading",
                            idx === active && "bg-pg-bg",
                          )}
                        >
                          <span className="min-w-0 flex-1 truncate" style={{ fontFamily: f.stack }}>
                            {fontName(f)}
                          </span>
                          {sel ? <Check size={16} aria-hidden="true" className="shrink-0 text-[var(--hr-primary-600)]" /> : null}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))
            )}
          </ul>,
          document.body,
        ) : null}
      </div>
      {/* No sample card (Ashwin, Nov 19): it named pages the font never reaches. */}
    </div>
  );
}

/** Underline tabs, HighRise sm. */
function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: readonly { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-[16px] shadow-[inset_0_-1px_0_0_var(--pg-border)]">
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.id)}
            className={cn(
              "motion-tap -mb-px pb-[8px] text-[14px] leading-[20px]",
              on
                ? "font-medium text-pg-heading shadow-[inset_0_-2px_0_0_var(--pg-heading)]"
                : "text-pg-muted hover:text-pg-text",
            )}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

/** Themes / Custom theme, tabs and all — for page rows that lay out their own labels. */
export function ThemePicker({
  value,
  onChange,
  disabled,
  columns = 3,
  segregate = false,
}: ThemeFieldProps & { columns?: number; segregate?: boolean }) {
  const field = { value, onChange, disabled };
  const [tabState, setTab] = React.useState<ThemeTab>(value.presetId ? "themes" : "custom");
  const suggested = useLogoThemeSuggestions();
  const place = React.useContext(CustomThemePlace);
  const protoCustom = useBranding().proto.customTheme;
  const customOn = place ? place === "tab" : protoCustom;
  const tab: ThemeTab = customOn ? tabState : "themes";
  // Custom colors in Themes (proto themeCustom, default "tile", Dec 14, 2026). Not in onboarding.
  const themeCustom = useBranding().proto.themeCustom ?? "tile";
  if (themeCustom !== "off" && !segregate) {
    return (
      <div className="flex flex-col gap-[12px]">
        {/* No "Upload a logo…" note here (Dec 14, 2026). */}
        <ThemesWithCustom {...field} look={themeCustom} />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-[12px]">
      {customOn ? <Tabs label="Theme" tabs={THEME_TABS} value={tab} onChange={setTab} /> : null}
      {tab === "themes" ? (
        <>
          <PresetGrid {...field} columns={columns} suggested={suggested} segregate={segregate} />
          <LogoThemeNote />
        </>
      ) : (
        <CustomThemeFields {...field} />
      )}
    </div>
  );
}

/** Item colors that belong to a Custom theme, dropped when a preset is picked. */
const CUSTOM_COLOR_EXTRAS = ["textColor", "iconColor", "hoverBg", "hoverText", "hoverIcon", "selectedBg", "selectedText", "selectedIcon", "railText", "railIcon", "topbarText", "topbarIcon"] as const;
function withoutColorExtras(x: ThemeExtras | undefined): ThemeExtras {
  const n = { ...(x ?? {}) } as Record<string, unknown>;
  for (const k of CUSTOM_COLOR_EXTRAS) delete n[k];
  return n as ThemeExtras;
}

const LOOK_NAMES: Record<CustomLook, string> = { soft: "Soft", bold: "Bold" };

/** The color the looks are made from: the brand (logo, theme, or typed color). */
const lookSource = (c: CustomColors) => c.brand ?? c.base ?? c.bg;
/**
 * Soft and Bold for a custom color (Dec 14, 2026). Soft is the color already in
 * view when Custom opened (a theme's background, the logo's soft tint), so it is
 * selected from the start with nothing changed; after a typed color it is that
 * color's soft tint. Bold is always the source's softened mid-tone.
 */
function looksFor(c: CustomColors): Record<CustomLook, { bg: string; accent: string | null }> {
  const src = lookSource(c);
  const softBg = c.soft ?? customLook(src, "soft").bg;
  const softAccent = customLook(src, "soft").accent;
  return {
    soft: { bg: softBg, accent: c.soft && !c.picked ? null : contrast(softAccent, softBg) >= 3 ? softAccent : null },
    bold: customLook(src, "bold"),
  };
}

/**
 * The color card (Dec 14, 2026): one color, and the looks made from it as
 * small sidebar previews beside it. The looks come from CUSTOM_LOOKS, so a
 * dark-mode "Deep" slots in without a new layout. No look picked yet means
 * nothing has been applied from it.
 */
function ColorLooksCard({ id, title, color, looks, look, disabled, onColor, onLook, showLooks }: {
  id: string;
  title: string;
  color: string;
  looks: ReturnType<typeof looksFor>;
  look: CustomLook | null;
  disabled?: boolean | undefined;
  onColor: (hex: string) => void;
  onLook: (look: CustomLook | null) => void;
  /** Only once a color has been picked (Dec 14, 2026). */
  showLooks: boolean;
}) {
  return (
    <div className="flex items-end gap-[12px] rounded-[10px] p-[12px] shadow-[inset_0_0_0_1px_var(--pg-border)]">
      <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
        <FieldLabel htmlFor={id}>{title}</FieldLabel>
        <HexField id={id} label={title} value={color} inset disabled={disabled} onChange={(h) => h && onColor(h)} />
      </div>
      {showLooks ? <div role="radiogroup" aria-label="Look" className="flex shrink-0 gap-[8px]">
        {CUSTOM_LOOKS.map((k) => {
          const v = looks[k];
          const fg = readableOn(v.bg);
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
                "motion-tap flex w-[64px] flex-col items-stretch gap-[4px] rounded-[8px] bg-pg-surface p-[4px] text-[12px] leading-[16px]",
                sel ? "font-medium text-pg-heading shadow-[inset_0_0_0_1.5px_var(--pg-heading)]" : "text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg-bg",
                disabled && "cursor-not-allowed opacity-50",
              )}
            >
              <span aria-hidden="true" className="flex h-[24px] flex-col justify-center gap-[3px] rounded-[5px] px-[5px] shadow-[inset_0_0_0_1px_rgba(16,24,40,0.08)]" style={{ background: v.bg }}>
                <i className="block h-[4px] w-[70%] rounded-full" style={{ background: mix(fg, v.bg, 0.5) }} />
                <i className="block h-[4px] w-[90%] rounded-full" style={{ background: v.accent ?? mix(fg, v.bg, 0.3) }} />
              </span>
              {LOOK_NAMES[k]}
            </button>
          );
        })}
      </div> : null}
    </div>
  );
}

/**
 * Soft and Bold as a row of chips under the color (proto customLookUi "row",
 * Dec 14, 2026). A typed color that is neither leaves both unselected.
 */
function LookChips({ looks, look, disabled, onLook }: { looks: ReturnType<typeof looksFor>; look: CustomLook | null; disabled?: boolean | undefined; onLook: (look: CustomLook | null) => void }) {
  return (
    <div role="radiogroup" aria-label="Look" className="flex flex-wrap gap-[6px]">
      {CUSTOM_LOOKS.map((k) => {
        const sel = look === k;
        const dot = looks[k].bg;
        return (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={sel}
            disabled={disabled}
            onClick={() => onLook(k)}
            className={cn(
              "motion-tap flex h-[28px] items-center gap-[6px] rounded-full bg-pg-surface pr-[10px] pl-[4px] text-[13px] leading-[18px]",
              sel ? "font-medium text-pg-heading shadow-[inset_0_0_0_1.5px_var(--pg-heading)]" : "text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg-bg",
              disabled && "cursor-not-allowed opacity-50",
            )}
          >
            <span aria-hidden="true" className="size-[20px] rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: dot }} />
            {LOOK_NAMES[k]}
          </button>
        );
      })}
    </div>
  );
}

/** Soft and Bold as two swatches inside the field's right end (proto customLookUi "inField", default, Dec 14, 2026). */
function LookSwatches({ looks, look, disabled, onLook }: { looks: ReturnType<typeof looksFor>; look: CustomLook | null; disabled?: boolean | undefined; onLook: (look: CustomLook | null) => void }) {
  return (
    <span role="radiogroup" aria-label="Look" className="flex shrink-0 items-center gap-[4px]">
      {CUSTOM_LOOKS.map((k) => {
        const sel = look === k;
        return (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={sel}
            aria-label={LOOK_NAMES[k]}
            title={LOOK_NAMES[k]}
            disabled={disabled}
            onClick={() => onLook(k)}
            className={cn(
              "motion-tap flex h-[24px] items-center gap-[4px] rounded-[6px] px-[6px] text-[12px] leading-[16px]",
              sel ? "bg-pg-bg font-medium text-pg-heading shadow-[inset_0_0_0_1px_var(--pg-heading)]" : "text-pg-muted hover:bg-pg-bg",
            )}
          >
            <span aria-hidden="true" className="size-[12px] rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: looks[k].bg }} />
            {LOOK_NAMES[k]}
          </button>
        );
      })}
    </span>
  );
}

/** The contrast picker's look, as the prototype controls set it (shared by the swatch layout). */
function usePickerLook(): ContrastLook {
  const cproto = useBrandingOptional()?.proto;
  return { showRatio: cproto?.showRatio ?? false, area: cproto?.pickerArea ?? "none", header: cproto?.pickerHeader ?? "none", hatch: cproto?.pickerHatch ?? "steady", fixIcon: cproto?.fixTagIcon ?? false };
}

/**
 * One color as a tile (proto customLayout "swatches", Dec 14, 2026): a round
 * swatch and its name; the hex only when proto customHex is on, since the
 * picker shows it anyway. An automatic color shows the color in use, with an
 * Auto note, and a hand-set one can be reset to Auto.
 */
function SwatchTile({ label, color, auto, against, disabled, showHex, onChange }: {
  label: string;
  color: string;
  /** True while the color is worked out, not set; false once set by hand (offers a reset). Unset: a color with no Auto. */
  auto?: boolean;
  against?: ContrastAgainst;
  disabled?: boolean | undefined;
  showHex: boolean;
  /** null resets to Auto. */
  onChange: (hex: string | null) => void;
}) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const [picking, setPicking] = React.useState(false);
  const look = usePickerLook();
  return (
    <div className="relative h-full min-w-0">
      <button
        ref={ref}
        type="button"
        aria-label={`${label} color`}
        aria-haspopup="dialog"
        aria-expanded={picking}
        disabled={disabled}
        onClick={() => setPicking((o) => !o)}
        className={cn(
          "motion-tap flex h-full w-full flex-col items-center justify-start gap-[6px] rounded-[10px] bg-pg-surface px-[8px] pt-[12px] pb-[10px] shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg-bg",
          picking && "shadow-[inset_0_0_0_1.5px_var(--pg-heading)]",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span aria-hidden="true" className="size-[32px] rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: color }} />
        <span className="max-w-full truncate text-[13px] leading-[18px] font-medium text-pg-heading">{label}</span>
        {showHex || auto ? (
          <span className="-mt-[4px] max-w-full truncate text-[12px] leading-[16px] text-pg-muted">
            {showHex ? <span className="font-mono">{color.toUpperCase()}</span> : null}
            {showHex && auto ? " · " : null}
            {auto ? "Auto" : null}
          </span>
        ) : null}
      </button>
      {auto === false && !disabled ? (
        <button type="button" aria-label={`Reset ${label.toLowerCase()} to auto`} title="Reset to auto" onClick={() => onChange(null)} className="motion-tap absolute top-[4px] right-[4px] grid size-[20px] place-items-center rounded-[5px] text-pg-muted hover:bg-pg-bg hover:text-pg-heading">
          <X size={12} aria-hidden="true" />
        </button>
      ) : null}
      {picking && ref.current ? (
        <ContrastPicker anchor={ref.current} value={color} {...(against ? { against } : {})} label={label} look={look} onClose={() => setPicking(false)} onChange={(h) => onChange(h)} />
      ) : null}
    </div>
  );
}

/**
 * The brand card (proto customLayout "swatches", Dec 14, 2026): the brand
 * color as a round swatch with its name, and two suggestions made from it,
 * Soft and Bold, as small sidebar previews. Picking one paints the sidebar.
 */
function BrandCard({ color, looks, look, disabled, showHex, onColor, onLook }: {
  color: string;
  looks: ReturnType<typeof looksFor>;
  look: CustomLook | null;
  disabled?: boolean | undefined;
  showHex: boolean;
  onColor: (hex: string) => void;
  onLook: (look: CustomLook) => void;
}) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const [picking, setPicking] = React.useState(false);
  const pLook = usePickerLook();
  return (
    <div className="flex items-center gap-[12px] rounded-[10px] bg-pg-surface p-[12px] shadow-[inset_0_0_0_1px_var(--pg-border)]">
      <button
        ref={ref}
        type="button"
        aria-label="Brand color"
        aria-haspopup="dialog"
        aria-expanded={picking}
        disabled={disabled}
        onClick={() => setPicking((o) => !o)}
        className={cn("motion-tap grid size-[40px] shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_var(--pg-border-strong)] hover:scale-105", picking && "shadow-[inset_0_0_0_2px_var(--hr-primary-600)]", disabled && "cursor-not-allowed opacity-50")}
      >
        <span aria-hidden="true" className="size-[30px] rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: color }} />
      </button>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[14px] leading-[20px] font-medium text-pg-heading">Brand color</span>
        {showHex ? <span className="font-mono text-[12px] leading-[16px] text-pg-muted">{color.toUpperCase()}</span> : null}
      </div>
      <div role="radiogroup" aria-label="Look" className="flex shrink-0 gap-[8px]">
        {CUSTOM_LOOKS.map((k) => {
          const v = looks[k];
          const fg = readableOn(v.bg);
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
                "motion-tap flex w-[64px] flex-col items-stretch gap-[4px] rounded-[8px] bg-pg-surface p-[4px] text-[12px] leading-[16px]",
                sel ? "font-medium text-pg-heading shadow-[inset_0_0_0_1.5px_var(--pg-heading)]" : "text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg-bg",
                disabled && "cursor-not-allowed opacity-50",
              )}
            >
              <span aria-hidden="true" className="flex h-[24px] flex-col justify-center gap-[3px] rounded-[5px] px-[5px] shadow-[inset_0_0_0_1px_rgba(16,24,40,0.08)]" style={{ background: v.bg }}>
                <i className="block h-[4px] w-[70%] rounded-full" style={{ background: mix(fg, v.bg, 0.5) }} />
                <i className="block h-[4px] w-[90%] rounded-full" style={{ background: v.accent ?? mix(fg, v.bg, 0.3) }} />
              </span>
              {LOOK_NAMES[k]}
            </button>
          );
        })}
      </div>
      {picking && ref.current ? (
        <ContrastPicker anchor={ref.current} value={color} label="Brand color" look={pLook} onClose={() => setPicking(false)} onChange={onColor} />
      ) : null}
    </div>
  );
}

/**
 * Share and Import for the custom colors (proto customShare, Dec 14, 2026),
 * like Slack's theme string. Share copies "#hex,#hex,…"; Import opens a small
 * field to paste one into.
 */
function ShareImport({ value, onImport, disabled }: { value: string; onImport: (text: string) => boolean; disabled?: boolean | undefined }) {
  const [copied, setCopied] = React.useState(false);
  const [importing, setImporting] = React.useState(false);
  const [text, setText] = React.useState("");
  const [bad, setBad] = React.useState(false);
  const share = async () => {
    try { await navigator.clipboard.writeText(value); } catch { /* the prototype shows Copied either way */ }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  const apply = () => {
    if (onImport(text)) { setImporting(false); setText(""); setBad(false); }
    else setBad(true);
  };
  const btn = "motion-tap flex h-[28px] items-center gap-[4px] rounded-[6px] px-[6px] text-[13px] leading-[18px] font-medium text-pg-text hover:bg-pg-bg disabled:cursor-not-allowed disabled:opacity-50";
  return (
    <span className="relative flex items-center gap-[2px]">
      <button type="button" disabled={disabled} onClick={() => setImporting((o) => !o)} aria-expanded={importing} title="Paste colors, like #0071A4,#E3F8FF" className={btn}>
        <ClipboardPaste size={14} aria-hidden="true" />
        Import
      </button>
      <button type="button" disabled={disabled} onClick={share} title={value} className={btn}>
        {copied ? <Check size={14} aria-hidden="true" /> : <Share2 size={14} aria-hidden="true" />}
        {copied ? "Copied" : "Share"}
      </button>
      {importing ? (
        <div className="absolute top-[calc(100%+6px)] right-0 z-30 flex w-[300px] flex-col gap-[8px] rounded-[8px] bg-pg-surface p-[12px] shadow-[0_0_0_1px_var(--pg-border),0_12px_16px_-4px_rgba(16,24,40,0.08),0_4px_6px_-2px_rgba(16,24,40,0.03)]">
          <label className="text-[13px] leading-[18px] font-medium text-pg-heading" htmlFor="custom-colors-import">Paste colors</label>
          <input
            id="custom-colors-import"
            autoFocus
            value={text}
            onChange={(e) => { setText(e.target.value); setBad(false); }}
            onKeyDown={(e) => { if (e.key === "Enter") apply(); if (e.key === "Escape") setImporting(false); }}
            placeholder="#0071A4,#E3F8FF,#4CC894,#67D7F8"
            spellCheck={false}
            className={cn(FIELD, "h-[36px] px-[10px] font-mono text-[13px] uppercase outline-none placeholder:normal-case placeholder:text-pg-faint", bad && "shadow-[inset_0_0_0_1.5px_var(--hr-error-500)]")}
          />
          {bad ? <span className="text-[13px] leading-[18px] text-[var(--hr-error-600)]">Use hex codes separated by commas.</span> : null}
          <div className="flex justify-end gap-[8px]">
            <button type="button" onClick={() => setImporting(false)} className="motion-tap h-[32px] rounded-[8px] px-[12px] text-[13px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg-bg">Cancel</button>
            <button type="button" onClick={apply} className="motion-tap h-[32px] rounded-[8px] bg-[var(--hr-primary-600)] px-[12px] text-[13px] font-medium text-white hover:brightness-95">Apply colors</button>
          </div>
        </div>
      ) : null}
    </span>
  );
}

/**
 * Themes with a Custom theme in them (proto themeCustom, Dec 14, 2026).
 *
 * "tile" (default): never more than 2 rows. 5 themes and a Custom tile on the
 * left; once Custom has been picked, Background, Text, and Icon color and the
 * window gradient sit in a column on the right. "dropdown": every theme, and
 * a "Custom colors" disclosure under them with the same fields in one row.
 *
 * The custom colors live on the theme (`custom`) and stay there when a preset
 * is picked, so a stray click on a theme never loses them: the column stays
 * up, and picking Custom (or editing a field) brings them back. No reset.
 * Hover and selected follow the background; text and icon default to it too.
 */
/** The window gradient switch on its own, for the Themes footer's left end (proto gradientPlace "footer", Dec 14, 2026). */
export function WindowGradientToggle({ value, onChange, disabled }: ThemeFieldProps) {
  const proto = useBrandingOptional()?.proto;
  // One line (Dec 14, 2026): what the gradient is made of. With accent reach
  // "all" it ends in a shade of the accent; otherwise in a deeper sidebar tone.
  // Names the color the way the Custom theme's field does (proto customColorLabel).
  // With the brand picked on the Custom tile (proto customBrandPicker "tile"), the column's colors are Sidebar, Text & icons, and Accent: name the sidebar.
  const brandInTile = (proto?.themeCustom ?? "tile") === "tile" && (proto?.customLayout ?? "swatches") === "swatches" && (proto?.customBrandPicker ?? "inline") !== "card";
  const main = brandInTile ? "sidebar color" : { bg: "background color", brand: "brand color", theme: "theme color", base: "base color" }[proto?.customColorLabel ?? "theme"];
  const tip = (proto?.accentReach ?? "all") === "all" && (proto?.gradientShade ?? "base") === "accent" ? `Blends the ${main} into the accent color.` : `Blends the ${main} into a deeper shade of it.`;
  return (
    <div className="flex items-center gap-[12px]">
      <span className="flex items-center gap-[4px]">
        <FieldLabel>Window gradient</FieldLabel>
        {/* Hidden by default (proto gradientInfo, Dec 15, 2026). */}
        {proto?.gradientInfo ? <InfoTip text={tip} oneLine /> : null}
      </span>
      <Switch label="Window gradient" checked={value.gradient} disabled={disabled} onChange={(g) => onChange({ ...value, gradient: g })} />
    </div>
  );
}

function ThemesWithCustom({ value, onChange, disabled, look }: ThemeFieldProps & { look: "tile" | "dropdown" }) {
  const uid = React.useId();
  const { proto } = useBranding();
  const mode = useModeFor(value);
  const { shown, derived } = useFineColors({ value, onChange });
  // Auto colors show live (proto customAutoShow "live", default, Dec 14, 2026).
  const autoLive = (proto.customAutoShow ?? "live") === "live";
  const suggested = useLogoThemeSuggestions();
  // Logo color (Dec 14, 2026, proto logoColor): "custom" (default) keeps the presets as they are and puts the logo's color into Custom.
  const logoIntoCustom = (proto.logoColor ?? "custom") === "custom";
  const logoMain = logoIntoCustom ? (suggested[0]?.brand ?? null) : null;
  const all = minimalPresets(logoIntoCustom ? [] : suggested);
  // Inline Custom (proto customBrandPicker "inline", default, Dec 17, 2026): 6 themes, Custom beside them.
  const inline = look === "tile" && (proto.customLayout ?? "swatches") === "swatches" && (proto.customBrandPicker ?? "inline") === "inline";
  const presets = look === "tile" ? all.slice(0, inline ? 6 : 5) : all;
  const inlinePlace = proto.customInlinePlace ?? "card";
  // One card (Dec 18, 2026): the Custom card itself grows down over both rows and holds the 2 colors.
  const oneCard = inlinePlace === "card";
  // Stacked: the theme rows grow 20% (40 → 48px) so Custom and its 2 colors fit in the same 2 rows.
  const tileH = inline && inlinePlace === "stack" ? 48 : undefined;
  const sidebarLabel = { sidebar: "Sidebar", navBg: "Navigation background", navBgColor: "Navigation background color" }[proto.customSidebarLabel ?? "sidebar"];
  const isCustom = !value.presetId && (!!value.custom || !isDefaultTheme(value));
  const layout = proto.customLayout ?? "swatches";
  const sepBrand = layout === "looks" && (proto.customBrand ?? "merged") === "separate";
  const oneInk = (proto.customInk ?? "one") === "one";
  const closable = proto.customClosable ?? false;
  const fromLogo: CustomColors | null = logoMain
    ? layout !== "fields"
      ? (() => { const soft = customLook(logoMain, "soft").bg; return { base: soft, soft, look: "soft" as const, bg: soft, brand: logoMain, picked: true }; })()
      : { bg: customLook(logoMain, "soft").bg, brand: logoMain }
    : null;
  const current: CustomColors = { bg: shown.sidebar, brand: value.brand, ...(layout !== "fields" ? { base: shown.sidebar, soft: shown.sidebar, look: "soft" as const } : {}) };
  const savedStash: CustomColors = value.custom ?? fromLogo ?? current;
  // One mode at a time (Dec 23, 2026): custom colors are picked in light or in
  // dark, and the other mode follows. Viewed in the other mode, the fields
  // show that mode's colors as painted, so an edit there starts from them and
  // makes this mode the one picked by hand.
  const otherMode = !!value.custom && isCustom && (value.custom.authored ?? "light") !== mode;
  const stash: CustomColors = otherMode
    ? (() => { const c: CustomColors = { ...savedStash, bg: derived.sidebar.bg, base: derived.sidebar.bg }; delete c.look; delete c.soft; delete c.text; delete c.icon; delete c.accent; return c; })()
    : savedStash;
  // A logo's color is only a recommendation (Dec 15, 2026): until Custom is
  // picked, the column shows the theme in use, not the logo's colors. The
  // Custom tile still carries the logo color; picking Custom applies it.
  const viewStash: CustomColors = !value.custom && fromLogo && !isCustom ? current : stash;
  const logoTagged = !!logoMain && (!value.custom || (value.custom.base ?? value.custom.brand)?.toLowerCase() === logoMain.toLowerCase());
  // The Logo tag stays while the colors are still the logo's (Dec 15, 2026), selected or not;
  // it goes once any color is changed (a different pick, the sidebar, text, or accent).
  const logoUntouched = logoTagged && (!value.custom || (!value.custom.text && !value.custom.accent && !value.custom.bgSet));
  const gradientPlace = proto.gradientPlace ?? "below";
  const reserve = (proto.customSpace ?? "resize") === "reserve";
  // When the custom colors show (proto customOpen, Dec 14, 2026): "always" open
  // (default), "hidden" until Custom is picked, or hidden until a logo is uploaded.
  const openRule = proto.customOpen ?? "always";
  const [open, setOpen] = React.useState(() => openRule === "always" || isCustom || !!value.custom);
  const [logoOpened, setLogoOpened] = React.useState(false);
  const lastLogo = React.useRef(logoMain);
  React.useEffect(() => {
    // A new logo color arriving is an upload: open the custom colors with it.
    if (openRule === "logo" && logoMain && logoMain !== lastLogo.current) {
      setLogoOpened(true);
      setOpen(true);
    }
    lastLogo.current = logoMain;
  }, [logoMain, openRule]);
  // Same top bar rule as Advanced's colors: it follows the sidebar only while they match.
  const topField = !(proto.topbarFixed ?? true) && (proto.topbarControl ?? "field") === "field";
  const matched = !topField && value.together;
  const accentField = proto.customAccentField ?? true;
  // The brand picked on the Custom tile itself (proto customBrandPicker "tile", default, Dec 15, 2026).
  const brandInTile = look === "tile" && layout === "swatches" && (proto.customBrandPicker ?? "inline") === "tile";
  // The tile's first click opens the picker; after that only the color well does.
  const [tilePickerUsed, setTilePickerUsed] = React.useState(false);
  const [tilePickerSignal, setTilePickerSignal] = React.useState(0);
  // The Custom drill-down (proto customBrandPicker "drill", default, Dec 15, 2026): Custom is
  // a tile that opens a small tray under the themes with Sidebar and Text & icons.
  const drill = look === "tile" && layout === "swatches" && (proto.customBrandPicker ?? "inline") === "drill";
  // Sidebar color only (proto customBrandPicker "swatch", Dec 16, 2026): the Custom card holds a
  // color swatch, shown at all times: a rainbow while another theme is picked, the sidebar color once Custom is.
  const swatchOnly = look === "tile" && layout === "swatches" && (proto.customBrandPicker ?? "inline") === "swatch";
  // Closed until the Custom card is clicked; the card opens and closes it (a dropdown, Dec 15, 2026).
  const [drillOpen, setDrillOpen] = React.useState(false);
  // Where the Custom dropdown's contrast warning sits (proto customDropWarn, Dec 15, 2026):
  // "left" (default) under the 2nd row, cols 1–2, gradient below; "right" beside the gradient; "inside" the dropdown.
  // "card" (default, Dec 15, 2026): no banner; a warning mark on the Custom card itself, with the message on hover.
  // Contrast help on the custom colors is off by default (proto customContrastWarn, Dec 18, 2026): no mark, banner, Use tags, or picker hints.
  const warnOn = proto.customContrastWarn ?? false;
  const warnPlace = (() => { if (!warnOn) return "none" as const; const v = proto.customDropWarn ?? "card"; return v === "outside" ? "left" : v; })();
  const warnBadge = proto.customWarnBadge ?? "tagText";
  const warnInside = warnPlace === "inside";
  // The one color field's label (proto customColorLabel, Dec 14, 2026): "Theme color" by default.
  const mainLabel = { bg: "Background color", brand: "Brand color", theme: "Theme color", base: "Base color" }[proto.customColorLabel ?? "theme"];
  const lookAccent = (c: CustomColors) => (layout !== "fields" && c.look ? looksFor(c)[c.look].accent : null);
  const build = (c: CustomColors, md: Mode = mode): BrandingTheme => {
    const base = value.fine ?? {};
    const sameMode = (value.custom?.authored ?? "light") === md;
    const m: Partial<Record<FineKey, string>> = { ...(sameMode ? base[md] : {}), sidebar: c.bg, rail: c.bg, ...(matched ? { topbar: c.bg } : {}) };
    // Accent (Dec 14, 2026): set by hand, else the look's, else nudged off the background only if it would vanish.
    const auto = lookAccent(c);
    if (c.accent && accentField) m.accent = c.accent;
    else if (auto) m.accent = auto;
    else if (contrast(shown.accent, c.bg) < 3) m.accent = nearestPassing(c.bg, c.bg, 3);
    // One ink (proto customInk "one"): the text color paints the icons too.
    const icon = oneInk ? c.text : c.icon;
    const extras: ThemeExtras = { ...withoutColorExtras(value.extras), ...(c.text ? { textColor: c.text } : {}), ...(icon ? { iconColor: icon } : {}) };
    // Dec 14, 2026: the brand only follows a background edit. Opening Custom
    // (or editing text/icon) keeps the current selected color; a white
    // background used as the brand had turned it red.
    // The other mode follows (Dec 23, 2026), same hue: picked in light, dark
    // takes the custom formula (nothing set by hand there); picked in dark,
    // light takes the dark color's Soft look and its accent becomes the brand.
    if (md === "dark") {
      const soft = lightFromDarkPick(c.bg);
      const light: Partial<Record<FineKey, string>> = { sidebar: soft.bg, rail: soft.bg, ...(matched ? { topbar: soft.bg } : {}), accent: soft.accent };
      return { ...value, presetId: null, brand: soft.accent, fine: { light, dark: m }, extras, custom: { ...c, authored: "dark" } };
    }
    return { ...value, presetId: null, brand: c.brand ?? value.brand, fine: { light: m }, extras, custom: { ...c, authored: "light" } };
  };
  // Picking Custom (Dec 15, 2026): nothing on screen changes until a color is
  // actually changed. Only a stash with edits of its own (sidebar, text, icon,
  // accent, or a logo pick) is built into the theme; an untouched one keeps
  // the theme in use (Default stays Default: same selected row and accent).
  const stashEdited = !!(savedStash.bgSet || savedStash.text || savedStash.icon || savedStash.accent || savedStash.picked);
  const openCustom = (): BrandingTheme => (stashEdited ? build(savedStash, savedStash.authored ?? "light") : { ...value, presetId: null, custom: savedStash });
  const commit = (next: CustomColors) => {
    for (const k of ["text", "icon", "accent"] as const) if (next[k] === undefined) delete next[k];
    onChange(build(next));
  };
  const edit = (patch: Partial<CustomColors>) => commit({ ...stash, ...patch, ...(patch.bg ? { brand: patch.bg } : {}) });
  // The card's color: the background itself ("merged"), or the brand the looks come from ("separate").
  // A typed color is used exactly as typed (Dec 14, 2026): it is neither Soft
  // nor Bold, so both go unselected, and both are now made from it.
  const editBase = (hex: string) => {
    const keepBg = sepBrand && stash.bgSet;
    const next: CustomColors = { ...stash, base: hex, brand: hex, picked: true, bg: keepBg ? stash.bg : hex };
    delete next.look;
    delete next.soft;
    commit(next);
  };
  // Soft or Bold puts its color in the field ("merged"); with a separate Brand
  // color field it sets the background behind it.
  const pickLook = (lk: CustomLook | null) => {
    if (!lk) return;
    const v = looksFor(stash)[lk].bg;
    const keepBg = sepBrand && stash.bgSet;
    const next: CustomColors = { ...stash, look: lk, base: sepBrand ? (stash.base ?? lookSource(stash)) : v, bg: keepBg ? stash.bg : v };
    commit(next);
  };
  const lookUi = proto.customLookUi ?? "inField";
  const showLooks = lookUi !== "off" && ((proto.customLookShow ?? "always") === "always" || !!stash.picked);
  const looks = looksFor(stash);
  const lookBg = stash.look ? looks[stash.look].bg : stash.bg;
  const pick = (p: BrandingPreset) => {
    const t = applyPreset(value, p);
    // Follow (proto customOnTheme, default, Dec 14, 2026): the custom colors
    // restart from the picked theme's background, with text and accent back on
    // Auto, so editing one builds on the theme in view. Keep: what was set stays.
    const follow = (proto.customOnTheme ?? "follow") === "follow";
    const bg = deriveChrome(t, mode, { railStep: proto.railStep, darkStrength: proto.darkStrength, topbarFixed: proto.topbarFixed ?? true }).sidebar.bg;
    // The tile's color well keeps the last picked color (proto customWellKeep "always", Dec 15, 2026).
    const kept = (proto.customWellKeep ?? "always") === "always" ? (value.custom?.picked ? lookSource(value.custom) : value.custom?.lastPick) : undefined;
    const followed: CustomColors = layout !== "fields" ? { bg, brand: t.brand, base: bg, soft: bg, look: "soft" as const } : { bg, brand: t.brand };
    const custom = follow ? (kept ? { ...followed, lastPick: kept } : followed) : value.custom;
    // The window gradient is the theme's, whichever is picked (Dec 14, 2026).
    onChange({ ...t, extras: withoutColorExtras(value.extras), ...(custom ? { custom } : {}) });
  };
  const tileClass = (sel: boolean) =>
    cn(
      "motion-tap flex h-[40px] min-w-0 items-center gap-[8px] rounded-[8px] bg-pg-surface px-[10px] text-left",
      sel ? "shadow-[inset_0_0_0_1.5px_var(--pg-heading)]" : "shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg-bg",
      disabled && "cursor-not-allowed opacity-50",
    );
  const label = (text: string, sel: boolean) => (
    <span className={cn("min-w-0 flex-1 truncate text-[14px] leading-[20px]", sel ? "font-medium text-pg-heading" : "text-pg-text")}>{text}</span>
  );
  const tiles = presets.map((p) => {
    const sel = value.presetId === p.id;
    return (
      <button key={p.id} type="button" role="radio" aria-checked={sel} disabled={disabled} title={suggested.includes(p) ? `${p.label} - Recommended` : p.label} onClick={() => pick(p)} className={tileClass(sel)} style={tileH ? { height: tileH } : undefined}>
        <PresetDot preset={p} mode={mode} />
        {label(p.label, sel)}
        {sel ? <Check size={16} aria-hidden="true" className="shrink-0 text-pg-heading" /> : null}
      </button>
    );
  });
  const customTile = (
    <button
      key="custom"
      type="button"
      role="radio"
      aria-checked={isCustom}
      disabled={disabled}
      title={logoTagged ? "Custom - From your logo" : "Custom"}
      onClick={() => {
        setOpen(true);
        // Nothing kept from before: just switch to Custom and keep today's colors (Dec 14, 2026).
        // A logo color is a real recommendation, so it is applied.
        if (!isCustom) onChange(openCustom());
      }}
      className={tileClass(isCustom)}
    >
      {/* Its own multicolor mark (Dec 14, 2026), not the colors it holds, so it reads as "your colors". */}
      <span aria-hidden="true" className="size-[20px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: "conic-gradient(#f04438, #f79009, #fdb022, #12b76a, #2e90fa, #7a5af8, #ee46bc, #f04438)" }} />
      {label("Custom", isCustom)}
      {logoUntouched ? <span className="shrink-0 rounded-[6px] bg-[var(--hr-success-50,#ecfdf3)] px-[6px] text-[12px] leading-[18px] font-medium text-[var(--hr-success-700,#067647)]">Logo</span> : null}
      {isCustom ? <Check size={16} aria-hidden="true" className="shrink-0 text-pg-heading" /> : null}
    </button>
  );
  const tileColor = stash.picked ? lookSource(stash) : (proto.customWellKeep ?? "always") === "always" ? (stash.lastPick ?? null) : null;
  const customTileWithPicker = (
    <div key="custom" className="relative min-w-0">
      <button
        type="button"
        role="radio"
        aria-checked={isCustom}
        disabled={disabled}
        title={logoTagged ? "Custom - From your logo" : "Custom"}
        onClick={() => {
          setOpen(true);
          // Coming back to Custom brings the kept color back (proto customWellKeep "always").
          if (!isCustom && !stash.picked && stash.lastPick && (proto.customWellKeep ?? "always") === "always") editBrand(stash.lastPick);
          else if (!isCustom) onChange(openCustom());
          if (!tilePickerUsed) {
            setTilePickerUsed(true);
            setTilePickerSignal((n) => n + 1);
          }
        }}
        className={cn(tileClass(isCustom), "w-full pl-[40px]")}
      >
        {label("Custom", isCustom)}
        {logoUntouched ? <span className="shrink-0 rounded-[6px] bg-[var(--hr-success-50,#ecfdf3)] px-[6px] text-[12px] leading-[18px] font-medium text-[var(--hr-success-700,#067647)]">Logo</span> : null}
        {isCustom ? <Check size={16} aria-hidden="true" className="shrink-0 text-pg-heading" /> : null}
      </button>
      {/* A color well (Dec 15, 2026): a rainbow ring that always reads as a picker; the picked color fills its center. */}
      <PickButton
        label="Custom color"
        title="Pick a custom color"
        value={lookSource(stash)}
        onPick={(h: string) => { setTilePickerUsed(true); editBrand(h); }}
        disabled={disabled}
        openSignal={tilePickerSignal}
        className="absolute top-1/2 left-[8px] grid size-[26px] -translate-y-1/2 place-items-center rounded-full hover:scale-110 data-[picking]:scale-110"
      >
        <span aria-hidden="true" className="grid size-[22px] place-items-center rounded-full" style={{ background: "conic-gradient(#f04438, #f79009, #fdb022, #12b76a, #2e90fa, #7a5af8, #ee46bc, #f04438)" }}>
          {tileColor ? <span className="size-[14px] rounded-full shadow-[0_0_0_2px_#fff,inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: tileColor }} /> : null}
        </span>
      </PickButton>
    </div>
  );
  // In step with the dropdown's "Use" fix tags: the same 2 checks, on the same colors.
  const drillSidebar = viewStash.bg;
  const drillText = viewStash.text ?? derived.sidebar.fg;
  const drillFails = !disabled && (!!inlineFixFor(drillSidebar, { color: drillText, min: 4.5 }) || !!inlineFixFor(drillText, { color: drillSidebar, min: 4.5 }));
  const warnMessage = "Some colors may be hard to read. Try a lighter or darker shade.";
  const cardWarn = (((drill || inline) && warnPlace === "card") || (swatchOnly && warnOn)) && isCustom && drillFails ? (
    <span className="group/warn relative inline-flex shrink-0" aria-label={warnMessage} role="img">
      <span
        className={cn(
          "inline-flex items-center gap-[4px] text-[var(--hr-warning-700)]",
          (warnBadge === "tagIcon" || warnBadge === "tagText") && "h-[20px] rounded-full bg-[var(--hr-warning-50)] shadow-[inset_0_0_0_1px_var(--hr-warning-200)]",
          warnBadge === "tagIcon" && "w-[24px] justify-center",
          warnBadge === "tagText" && "px-[6px]",
        )}
      >
        <AlertTriangle size={warnBadge === "icon" || warnBadge === "iconText" ? 16 : 13} aria-hidden="true" className="shrink-0 text-[var(--hr-warning-600)]" />
        {warnBadge === "iconText" || warnBadge === "tagText" ? <span className="text-[12px] leading-[16px] font-medium whitespace-nowrap">Hard to read</span> : null}
      </span>
      <span role="tooltip" className="pointer-events-none absolute right-[-8px] bottom-[calc(100%+8px)] z-[40] hidden w-max max-w-[260px] rounded-[8px] bg-[var(--hr-gray-900,#101828)] px-[10px] py-[6px] text-left text-[12px] leading-[16px] font-normal text-white shadow-lg group-hover/warn:block">
        {warnMessage}
      </span>
    </span>
  ) : null;
  // The Custom card's dot (Dec 17, 2026): the sidebar color once one is set and Custom is the
  // theme in use; the rainbow otherwise (another theme picked, or nothing changed yet).
  // A rainbow by default (Dec 18, 2026); proto customDotColor shows the sidebar color once one is set.
  const customDot = (proto.customDotColor ?? false) && isCustom && (stash.bgSet || stash.picked) ? stash.bg : "conic-gradient(#f04438, #f79009, #fdb022, #12b76a, #2e90fa, #7a5af8, #ee46bc, #f04438)";
  const customTileDrillButton = (
    <button
      type="button"
      role="radio"
      aria-checked={isCustom}
      aria-expanded={drillOpen}
      disabled={disabled}
      title={logoTagged ? "Custom - From your logo" : "Custom"}
      onClick={() => {
        // Opening only looks (Dec 16, 2026): the theme in use stays selected until a color is
        // changed. Saved custom colors (or a logo's) come back as soon as Custom is opened.
        if (drillOpen) { setDrillOpen(false); return; }
        setDrillOpen(true);
        if (!isCustom && stashEdited) onChange(build(stash));
      }}
      className={cn(tileClass(isCustom), "w-full")}
    >
      <span aria-hidden="true" className="size-[20px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: customDot }} />
      {label("Custom", isCustom)}
      {logoUntouched ? <span className="shrink-0 rounded-[6px] bg-[var(--hr-success-50,#ecfdf3)] px-[6px] text-[12px] leading-[18px] font-medium text-[var(--hr-success-700,#067647)]">Logo</span> : null}
      {cardWarn}
      {/* Picked: the same tick as the other themes, open or closed (Dec 16, 2026). */}
      {isCustom ? <Check size={16} aria-hidden="true" className="shrink-0 text-pg-heading" /> : null}
      <ChevronDown size={16} aria-hidden="true" className={cn("shrink-0 transition-transform", isCustom || drillOpen ? "text-pg-heading" : "text-pg-muted", drillOpen && "rotate-180")} />
    </button>
  );
  const RAINBOW = "conic-gradient(#f04438, #f79009, #fdb022, #12b76a, #2e90fa, #7a5af8, #ee46bc, #f04438)";
  const customTileSwatch = (
    <div key="custom" className="relative min-w-0">
      <button
        type="button"
        role="radio"
        aria-checked={isCustom}
        disabled={disabled}
        title={logoTagged ? "Custom - From your logo" : "Custom"}
        onClick={() => {
          // Opens the picker; the theme in use stays selected until a color is picked (Dec 16, 2026).
          // Saved custom colors (or a logo's) come back right away.
          if (!isCustom && stashEdited) onChange(build(stash));
          setTilePickerSignal((n) => n + 1);
        }}
        className={cn(tileClass(isCustom), "w-full pl-[38px]")}
      >
        {label("Custom", isCustom)}
        {logoUntouched ? <span className="shrink-0 rounded-[6px] bg-[var(--hr-success-50,#ecfdf3)] px-[6px] text-[12px] leading-[18px] font-medium text-[var(--hr-success-700,#067647)]">Logo</span> : null}
        {cardWarn}
        {isCustom ? <Check size={16} aria-hidden="true" className="shrink-0 text-pg-heading" /> : null}
      </button>
      <PickButton
        label="Sidebar"
        title="Pick a sidebar color"
        value={viewStash.bg}
        {...(warnOn ? { against: { color: viewStash.text ?? derived.sidebar.fg, min: 4.5 } } : {})}
        onPick={(h: string) => { const next: CustomColors = { ...viewStash, bg: h, base: h, brand: h, bgSet: true }; delete next.look; delete next.accent; commit(next); }}
        disabled={disabled}
        openSignal={tilePickerSignal}
        className="absolute top-1/2 left-[10px] grid size-[20px] -translate-y-1/2 place-items-center rounded-full hover:scale-110 data-[picking]:scale-110"
      >
        <span aria-hidden="true" className="size-[20px] rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: isCustom ? viewStash.bg : RAINBOW }} />
      </PickButton>
    </div>
  );
  // Functions, called at render below: the inside warning is worked out further down.
  // How Custom opens (proto customDrillUi, Dec 15, 2026): "dropdown" (default) floats under the card,
  // "accordion" opens in place under it and pushes the page down, "modal" opens a dialog.
  const drillUi = proto.customDrillUi ?? "dropdown";
  // A click outside closes the dropdown (proto customDropAwayClose, default on, Dec 16, 2026).
  // Clicks in the color picker (portaled with data-branding-portal) count as inside.
  const drillWrap = React.useRef<HTMLDivElement>(null);
  const awayClose = proto.customDropAwayClose ?? true;
  React.useEffect(() => {
    if (!drillOpen || drillUi !== "dropdown" || !awayClose) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || drillWrap.current?.contains(t) || t.closest?.("[data-branding-portal]")) return;
      setDrillOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [drillOpen, drillUi, awayClose]);
  const drillPair = (o: { stack?: boolean; height?: number; gap?: number; hideAuto?: boolean; bare?: boolean } = {}) => (
    <SwatchMiniPair
      stack={o.stack ?? true}
      sidebarLabel={sidebarLabel}
      contrast={warnOn}
      hideAuto={o.hideAuto ?? false}
      bare={o.bare ?? false}
      {...(o.height ? { height: o.height } : {})}
      {...(o.gap !== undefined ? { gap: o.gap } : {})}
      sidebar={viewStash.bg}
      text={viewStash.text ?? derived.sidebar.fg}
      textAuto={!viewStash.text}
      showHex={showHex}
      disabled={disabled}
      onSidebar={(h) => { const next: CustomColors = { ...viewStash, bg: h, base: h, brand: h, bgSet: true }; delete next.look; delete next.accent; commit(next); }}
      onText={(h) => { const next: CustomColors = { ...viewStash, text: h ?? undefined, icon: undefined }; delete next.accent; commit(next); }}
    />
  );
  const drillDropdown = () => {
    if (!drillOpen) return null;
    if (drillUi === "modal") {
      return createPortal(
        <div className="fixed inset-0 z-[125] grid place-items-center bg-[#10182899] p-[16px] font-sans" onMouseDown={(e) => { if (e.target === e.currentTarget) setDrillOpen(false); }} onKeyDown={(e) => { if (e.key === "Escape") setDrillOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-label="Custom colors" className="motion-fade-in flex w-full max-w-[400px] flex-col rounded-[8px] bg-pg-surface shadow-[0_20px_24px_-4px_rgba(16,24,40,0.08),0_8px_8px_-4px_rgba(16,24,40,0.03)]">
            <div className="flex items-center justify-between gap-[8px] px-[16px] pt-[12px]">
              <h3 className="text-[16px] leading-[24px] font-semibold text-pg-heading">Custom colors</h3>
              <button type="button" aria-label="Close" onClick={() => setDrillOpen(false)} className="motion-tap grid size-[28px] place-items-center rounded-[6px] text-pg-text hover:bg-pg-bg">
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col gap-[8px] p-[16px]">
              {drillPair()}
              {warnInside ? warning : null}
            </div>
            <div className="flex justify-end gap-[12px] px-[16px] pb-[16px]">
              <button type="button" onClick={() => setDrillOpen(false)} className="motion-tap h-[36px] rounded-[8px] bg-[var(--hr-primary-600)] px-[14px] text-[14px] leading-[20px] font-medium text-white hover:opacity-90">Done</button>
            </div>
          </div>
        </div>,
        document.body,
      );
    }
    if (drillUi === "accordion") {
      return (
        <div role="group" aria-label="Custom theme colors" className="motion-fade-in mt-[8px] flex flex-col gap-[8px]">
          {drillPair()}
          {warnInside ? warning : null}
        </div>
      );
    }
    return (
      <div
        role="group"
        aria-label="Custom theme colors"
        onKeyDown={(e) => { if (e.key === "Escape") setDrillOpen(false); }}
        className="motion-fade-in absolute top-full right-0 left-0 z-[30] mt-[4px] flex flex-col gap-[8px] rounded-[10px] bg-pg-surface p-[8px] shadow-[0_0_0_1px_var(--pg-border),0_12px_16px_-4px_rgba(16,24,40,0.08),0_4px_6px_-2px_rgba(16,24,40,0.03)]"
      >
        {drillPair()}
        {warnInside ? warning : null}
      </div>
    );
  };
  // The inline Custom card (Dec 17, 2026): one click selects Custom (today's colors kept); the card
  // stays one row tall and its 2 colors open outside it (customInlinePlace). They stay while Custom
  // is picked and fold away when another theme is. Chevron only with customInlineChevron.
  const inlineChevron = proto.customInlineChevron ?? false;
  const customInlineCard = () => (
    <button
      key="custom"
      type="button"
      role="radio"
      aria-checked={isCustom}
      aria-expanded={isCustom}
      disabled={disabled}
      title={logoTagged ? "Custom - From your logo" : "Custom"}
      onClick={() => { if (!isCustom) onChange(openCustom()); }}
      className={cn(tileClass(isCustom), "w-full")}
      style={tileH ? { height: 40 } : undefined}
    >
      <span aria-hidden="true" className="size-[20px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: customDot }} />
      {label("Custom", isCustom)}
      {logoUntouched ? <span className="shrink-0 rounded-[6px] bg-[var(--hr-success-50,#ecfdf3)] px-[6px] text-[12px] leading-[18px] font-medium text-[var(--hr-success-700,#067647)]">Logo</span> : null}
      {cardWarn}
      {isCustom ? <Check size={16} aria-hidden="true" className="shrink-0 text-pg-heading" /> : null}
      {inlineChevron ? <ChevronDown size={16} aria-hidden="true" className={cn("shrink-0 transition-transform", isCustom ? "rotate-180 text-pg-heading" : "text-pg-muted")} /> : null}
    </button>
  );
  // Custom picked, one card: the card grows to 2 rows (40 + 8 + 40), its header on top and
  // Sidebar and Text & icons side by side under it. Clicking the header does nothing (it stays open).
  const customOneCard = () =>
    isCustom ? (
      <div key="custom" className={cn("motion-fade-in flex h-[88px] min-w-0 flex-col rounded-[8px] bg-pg-surface shadow-[inset_0_0_0_1.5px_var(--pg-heading)]", disabled && "opacity-50")}>
        <div role="radio" aria-checked="true" aria-expanded="true" title={logoTagged ? "Custom - From your logo" : "Custom"} className="flex h-[42px] shrink-0 items-center gap-[8px] px-[10px]">
          <span aria-hidden="true" className="size-[20px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.12)]" style={{ background: customDot }} />
          {label("Custom", true)}
          {logoUntouched ? <span className="shrink-0 rounded-[6px] bg-[var(--hr-success-50,#ecfdf3)] px-[6px] text-[12px] leading-[18px] font-medium text-[var(--hr-success-700,#067647)]">Logo</span> : null}
          {cardWarn}
          <Check size={16} aria-hidden="true" className="shrink-0 text-pg-heading" />
        </div>
        <div role="group" aria-label="Custom theme colors" className="px-[6px] pb-[6px]">
          {drillPair({ stack: false, height: 40, gap: 6, hideAuto: true, bare: !(proto.customMiniBorder ?? false) })}
        </div>
      </div>
    ) : (
      customInlineCard()
    );
  const customTileDrill = () => (
    <div key="custom" ref={drillWrap} className="relative min-w-0">
      {customTileDrillButton}
      {drillDropdown()}
    </div>
  );
  type FieldDef = { key: string; name: string; v: string | null; optional: boolean; placeholder?: string; against?: { color: string; min: number; flag: boolean }; set: (h: string | null) => void; info?: string; trailing?: React.ReactNode; after?: React.ReactNode; auto?: string };
  const inkDefs: FieldDef[] = oneInk
    ? [{ key: "text", name: "Text & icons", v: stash.text ?? null, optional: true, auto: derived.sidebar.fg, against: { color: stash.bg, min: 4.5, flag: true }, set: (h) => edit({ text: h ?? undefined, icon: undefined }) }]
    : [
        { key: "text", name: "Text color", v: stash.text ?? null, optional: true, auto: derived.sidebar.fg, against: { color: stash.bg, min: 4.5, flag: true }, set: (h) => edit({ text: h ?? undefined }) },
        { key: "icon", name: "Icon color", v: stash.icon ?? null, optional: true, auto: derived.sidebar.muted, against: { color: stash.bg, min: 3, flag: true }, set: (h) => edit({ icon: h ?? undefined }) },
      ];
  const autoAccent = lookAccent(stash) ?? shown.accent;
  // One line (Dec 14, 2026): what the accent paints, with no scope named, so it
  // still holds when dark mode takes it platform-wide.
  const accentDef: FieldDef = { key: "accent", name: "Accent", info: `A complementary color used with the ${(sepBrand ? "Brand color" : mainLabel).toLowerCase()}.`, v: stash.accent ?? null, optional: true, placeholder: autoAccent.toUpperCase(), auto: derived.accent, against: { color: stash.bg, min: 3, flag: true }, set: (h) => edit({ accent: h ?? undefined }) };
  const baseColor = stash.base ?? stash.bg;
  const baseDef: FieldDef = {
    key: "base",
    name: sepBrand ? "Brand color" : mainLabel,
    v: baseColor,
    optional: false,
    set: (h) => h && editBase(h),
    ...(showLooks && lookUi === "inField" ? { trailing: <LookSwatches looks={looks} look={stash.look ?? null} disabled={disabled} onLook={pickLook} /> } : {}),
    ...(showLooks && lookUi === "row" ? { after: <LookChips looks={looks} look={stash.look ?? null} disabled={disabled} onLook={pickLook} /> } : {}),
  };
  const fieldDefs: FieldDef[] =
    layout === "fields"
      ? [{ key: "bg", name: "Background color", v: stash.bg, optional: false, ...(stash.text ? { against: { color: stash.text, min: 4.5, flag: true } } : {}), set: (h) => h && edit({ bg: h }) }, ...inkDefs]
      : [
          ...(lookUi === "card" ? [] : [baseDef]),
          ...(sepBrand
            ? [{ key: "bg", name: "Background color", v: stash.bgSet ? stash.bg : null, optional: true, placeholder: lookBg.toUpperCase(), set: (h: string | null) => commit({ ...stash, bg: h ?? lookBg, bgSet: !!h }) }]
            : []),
          ...inkDefs,
          // Accent field (proto customAccentField, Dec 14, 2026): off hides it,
          // and the accent stays automatic.
          ...(accentField ? [accentDef] : []),
        ];
  const hex = (f: FieldDef) => (
    <HexField
      id={`${uid}-${f.key}`}
      label={f.name}
      value={f.v}
      optional={f.optional}
      {...(f.optional ? { placeholder: f.placeholder ?? "Auto" } : {})}
      {...(f.against ? { against: f.against } : {})}
      inset
      disabled={disabled}
      {...(f.trailing ? { trailing: f.trailing } : {})}
      {...(f.auto && autoLive ? { auto: f.auto } : {})}
      onChange={(h) => f.set(h)}
    />
  );
  // The color card (Dec 14, 2026, layout "looks"): the color, then Soft and Bold made from it.
  const cardColor = stash.base ?? stash.bg;
  const card = layout === "looks" && lookUi === "card" ? (
    <ColorLooksCard
      id={`${uid}-base`}
      title={sepBrand ? "Brand color" : mainLabel}
      color={cardColor}
      looks={looks}
      look={stash.look ?? null}
      disabled={disabled}
      onColor={editBase}
      onLook={pickLook}
      showLooks={showLooks}
    />
  ) : null;
  // Brand card and swatches (proto customLayout "swatches", Dec 14, 2026).
  const showHex = proto.customHex ?? false;
  const editBrand = (hex: string) => {
    const next: CustomColors = { ...stash, brand: hex, base: hex, picked: true };
    delete next.soft;
    const lk = stash.look ?? "soft";
    next.look = lk;
    next.bg = looksFor(next)[lk].bg;
    delete next.bgSet;
    commit(next);
  };
  const pickSwatchLook = (lk: CustomLook) => commit({ ...stash, look: lk, bg: looks[lk].bg, base: lookSource(stash) });
  /*
   * Import and share (proto customShare, Dec 14, 2026), the way Slack shares a
   * theme: the colors as one comma-separated string, in the order the fields
   * show in this layout. Share copies it; Import takes one pasted, and any
   * color left off stays as it is.
   */
  type ShareKey = "brand" | "base" | "bg" | "text" | "icon" | "accent";
  const shareKeys: ShareKey[] = layout === "swatches" ? ["brand", "bg", "text", ...(accentField ? (["accent"] as const) : [])] : (fieldDefs.map((f) => f.key) as ShareKey[]);
  const shareValue = (k: ShareKey): string =>
    ({ brand: lookSource(stash), base: stash.base ?? stash.bg, bg: stash.bg, text: stash.text ?? derived.sidebar.fg, icon: stash.icon ?? derived.sidebar.muted, accent: stash.accent ?? derived.accent })[k].toUpperCase();
  const shareString = shareKeys.map(shareValue).join(",");
  const importColors = (text: string): boolean => {
    const hexes = text.split(/[\s,;]+/).map((t) => normalizeHex(t)).filter((h): h is string => !!h);
    if (!hexes.length) return false;
    const next: CustomColors = { ...stash, picked: true };
    shareKeys.forEach((k, i) => {
      const h = hexes[i];
      if (!h) return;
      if (k === "brand") { next.brand = h; next.base = h; delete next.soft; }
      else if (k === "base") { next.base = h; next.brand = h; if (!sepBrand) next.bg = h; delete next.look; delete next.soft; }
      else if (k === "bg") { next.bg = h; if (sepBrand || layout === "swatches") next.bgSet = true; delete next.look; }
      else next[k] = h;
    });
    commit(next);
    return true;
  };
  const shareUi = (proto.customShare ?? false) ? <ShareImport value={shareString} onImport={importColors} disabled={disabled} /> : null;
  // Swatch variants (proto customSwatchStyle, Dec 15, 2026): "cardsInline" (default), "cards", cards with
  // Soft and Bold inside the brand card, light dots, live preview, or the earlier tiles.
  const swatchStyle = proto.customSwatchStyle ?? "cards";
  const swatchProps: SwatchVariantProps = {
    brand: lookSource(stash),
    looks,
    look: stash.look ?? null,
    sidebar: viewStash.bg,
    text: viewStash.text ?? derived.sidebar.fg,
    textAuto: !viewStash.text,
    accent: viewStash.accent ?? derived.accent,
    accentAuto: !viewStash.accent,
    showAccent: accentField,
    showHex,
    disabled,
    onBrand: editBrand,
    onLook: pickSwatchLook,
    onSidebar: (h) => { const next: CustomColors = { ...viewStash, bg: h, base: lookSource(viewStash), bgSet: true }; delete next.look; commit(next); },
    onText: (h) => commit({ ...viewStash, text: h ?? undefined, icon: undefined }),
    onAccent: (h) => commit({ ...viewStash, accent: h ?? undefined }),
    autoPlace: proto.customAutoTag ?? "header",
    resetPlace: proto.customResetPlace ?? "header",
    accentInfo: brandInTile ? "A complementary color used with the custom color." : `A complementary color used with the ${mainLabel.toLowerCase()}.`,
  };
  const swatchVariant =
    brandInTile ? <SwatchCardsRow {...swatchProps} showLooks={proto.customTileLooks ?? false} />
    : swatchStyle === "cards" ? <SwatchCards {...swatchProps} />
    : swatchStyle === "cardsInline" ? <SwatchCardsInline {...swatchProps} />
    : swatchStyle === "dots" ? <SwatchDots {...swatchProps} />
    : swatchStyle === "preview" ? <SwatchPreview {...swatchProps} />
    : null;
  const swatches = layout === "swatches" ? swatchVariant ?? (
    <>
      <BrandCard color={lookSource(stash)} looks={looks} look={stash.look ?? null} disabled={disabled} showHex={showHex} onColor={editBrand} onLook={pickSwatchLook} />
      <div className={cn("grid gap-[8px]", accentField ? "grid-cols-3" : "grid-cols-2")}>
        <SwatchTile label="Sidebar" color={stash.bg} disabled={disabled} showHex={showHex} {...(stash.text ? { against: { color: stash.text, min: 4.5 } } : {})} onChange={(h) => { if (!h) return; const next: CustomColors = { ...stash, bg: h, base: lookSource(stash), bgSet: true }; delete next.look; commit(next); }} />
        <SwatchTile label="Text & icons" color={stash.text ?? derived.sidebar.fg} auto={!stash.text} against={{ color: stash.bg, min: 4.5 }} disabled={disabled} showHex={showHex} onChange={(h) => edit({ text: h ?? undefined, icon: undefined })} />
        {accentField ? <SwatchTile label="Accent" color={stash.accent ?? derived.accent} auto={!stash.accent} against={{ color: stash.bg, min: 3 }} disabled={disabled} showHex={showHex} onChange={(h) => edit({ accent: h ?? undefined })} /> : null}
      </div>
    </>
  ) : null;
  // Same label treatment as Font size (Dec 14, 2026): the label above, then the control.
  const gradient = <WindowGradientToggle value={value} onChange={onChange} disabled={disabled} />;
  // Label left, field right (Dec 14, 2026), the label in the same style as Font size's.
  // One grid for all three, so the labels take only the width they need and the fields line up.
  const sideBySide = swatches ?? (
    <>
    {card}
    <div className="grid grid-cols-[max-content_minmax(0,1fr)] items-center gap-x-[12px] gap-y-[8px]">
      {fieldDefs.map((f) => (
        <React.Fragment key={f.key}>
          {f.info ? (
            <span className="flex items-center gap-[4px]">
              <FieldLabel htmlFor={`${uid}-${f.key}`}>{f.name}</FieldLabel>
              <InfoTip text={f.info} oneLine />
            </span>
          ) : (
            <FieldLabel htmlFor={`${uid}-${f.key}`}>{f.name}</FieldLabel>
          )}
          {hex(f)}
          {f.after ? (<><span aria-hidden="true" />{f.after}</>) : null}
        </React.Fragment>
      ))}
    </div>
    </>
  );
  /*
   * The warning message (Dec 14, 2026), on the same rule as Advanced's colors:
   * it shows whenever any field here shows a fix tag, or the theme as a whole
   * has colors that are hard to read.
   */
  const { darkRoute } = useBranding();
  const tagged = fieldDefs.some((f) => f.v && f.against && inlineFixFor(f.v, f.against) !== null);
  const failing = !!contrastSummary(value, { railStep: proto.railStep, darkStrength: proto.darkStrength, topbarFixed: proto.topbarFixed ?? true, selected: proto.navSelected ?? "white", ink: proto.inkRule ?? "white3" }, false, darkRoute ? ["light", "dark"] : ["light"]);
  const warning = isCustom && (tagged || failing) ? <ContrastWarnings theme={value} showPass={false} force /> : null;
  // "heading" (default, Dec 15, 2026) lives on the Themes heading row; the
  // dropdown layout has no heading row, so there it sits below the themes.
  const gradientHead = gradientPlace === "heading" && look === "tile" ? gradient : null;
  const gradientBelow = gradientPlace === "below" || (gradientPlace === "heading" && look !== "tile") ? gradient : null;
  const gradientWithCustom = gradientPlace === "custom" ? gradient : null;
  if (look === "tile") {
    // Closable (proto customClosable, Dec 14, 2026): the column can be shut while Custom stays selected.
    const shownRule = openRule === "always" || (openRule === "logo" && logoOpened) || isCustom || !!value.custom;
    const column = !drill && !swatchOnly && !inline && shownRule && (!closable || open);
    const reopen = closable && shownRule && !open ? (
      <button type="button" onClick={() => setOpen(true)} className="motion-tap text-[14px] leading-[20px] font-medium text-[var(--hr-primary-600)] hover:underline">
        Edit custom colors
      </button>
    ) : null;
    // Resize (default): no space for the column until Custom is picked, then the tiles narrow for it.
    const split = column || (reserve && !swatchOnly && !inline);
    // Column headings (Dec 14, 2026, proto themeHeadings): the same height on both sides keeps the rows level.
    const heads = proto.themeHeadings ?? true;
    // With the Custom column beside the themes, an empty row keeps both sides level under its heading.
    const headSpace = heads && split && !inline ? <div aria-hidden="true" className="mb-[8px] h-[20px]" /> : null;
    return (
      <div className="flex flex-col gap-[16px]">
        {/* Side by side only when this block is wide enough (800px; a container query, Dec 15, 2026), else the column drops below the themes. */}
        <div className="@container">
        <div className={cn("grid grid-cols-1 gap-[16px]", split && (brandInTile ? "@min-[800px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" : "@min-[800px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"))}>
          {/* The window gradient is the left column's 3rd row (Dec 14, 2026), level with the custom colors' 3rd. */}
          <div className="flex flex-col">
            {gradientHead ? (
              <div className="mb-[8px] flex min-h-[20px] items-center justify-between gap-[12px]">
                {/* No "Themes" label (Dec 23, 2026): the section or accordion header already names it. */}
                <span />
                <div className="-my-[4px]">{gradientHead}</div>
              </div>
            ) : headSpace}
            {inline ? (
              // 4 columns: the 6 themes fill the first 3, Custom heads the 4th. Wider by default:
              // 1.2x stacked, 1.6x side by side (20% narrower than before, Dec 17, 2026).
              // Divider (proto customInlineDivider): a line between the themes and the Custom column.
              <div>
                <div role="radiogroup" aria-label="Themes" className="grid items-start gap-[8px]" style={{ gridTemplateColumns: `repeat(3, minmax(0, 1fr)) minmax(0, ${!oneCard && (proto.customInlineWide ?? true) ? (inlinePlace === "row" ? 1.95 : 1.2) : 1}fr)` }}>
                  <div className="col-span-3 grid content-start gap-[8px]" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>{tiles}</div>
                  <div className={cn("flex min-w-0 flex-col", (proto.customInlineDivider ?? false) && "self-stretch border-l border-pg-border pl-[8px]")}>
                    {oneCard ? customOneCard() : customInlineCard()}
                    {isCustom && !oneCard ? (
                      <div role="group" aria-label="Custom theme colors" className="motion-fade-in mt-[8px]">
                        {inlinePlace === "stack" ? drillPair({ height: 26, gap: 4 }) : drillPair({ stack: false, height: 40, gap: 8 })}
                      </div>
                    ) : null}
                  </div>
                </div>
                {isCustom && warnInside && warning ? <div className="mt-[8px]">{warning}</div> : null}
              </div>
            ) : (
            <div role="radiogroup" aria-label="Themes" className="grid content-start gap-[8px]" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
              {tiles}
              {drill ? customTileDrill() : swatchOnly ? customTileSwatch : brandInTile ? customTileWithPicker : customTile}
            </div>
            )}
            {(drill || inline) && isCustom && warnPlace === "left" && warning ? (
              <div className="mt-[8px] grid grid-cols-3 gap-[8px]"><div className="col-span-3 @min-[800px]:col-span-2">{warning}</div></div>
            ) : null}
            {/* 36px tall from the tiles' bottom: the same box as the Icon color row beside it. */}
            {/* 8px more room under the tiles (Dec 14, 2026). */}
            {(drill || inline) && isCustom && warnPlace === "right" && warning ? (
              <div className="mt-[8px] grid grid-cols-1 items-start gap-[8px] @min-[800px]:grid-cols-3">
                <div className="flex min-h-[36px] items-center">{gradientBelow}</div>
                <div className="@min-[800px]:col-span-2">{warning}</div>
              </div>
            ) : gradientBelow || reopen ? <div className="mt-[8px] flex h-[36px] items-center justify-between gap-[12px]">{gradientBelow ?? <span />}{reopen}</div> : null}
          </div>
          {column ? (
            <div role="group" aria-label="Custom theme colors" className="flex flex-col gap-[12px] border-t border-pg-border pt-[16px] @min-[800px]:border-t-0 @min-[800px]:border-l @min-[800px]:pt-0 @min-[800px]:pl-[16px]">
              {heads || closable || shareUi ? (
                <div className="-mb-[4px] flex min-h-[20px] items-center gap-[8px]">
                  {heads ? <h3 className="text-[14px] leading-[20px] font-medium text-pg-heading">Custom theme</h3> : null}
                  {heads && brandInTile ? <span className="-my-[4px]"><InfoTip text="Your theme color sets these colors automatically." oneLine /></span> : null}
                  {shareUi ? <div className="-my-[4px] ml-auto flex items-center gap-[2px]">{shareUi}</div> : null}
                  {closable ? (
                    <button type="button" aria-label="Close custom colors" title="Close custom colors" onClick={() => setOpen(false)} className={cn("motion-tap -my-[4px] grid size-[28px] place-items-center rounded-[6px] text-pg-text hover:bg-pg-bg", !shareUi && "ml-auto")}>
                      <X size={16} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              ) : null}
              {sideBySide}
              {gradientWithCustom}
              {warning}
            </div>
          ) : null}
        </div>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-[12px]">
      <div role="radiogroup" aria-label="Themes" className="grid gap-[8px]" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
        {tiles}
      </div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="motion-tap flex w-fit items-center gap-[4px] text-[14px] leading-[20px] font-medium text-[var(--hr-primary-600)] hover:underline"
      >
        Custom colors
        <ChevronDown size={16} aria-hidden="true" className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div role="group" aria-label="Custom theme colors" className="flex flex-col gap-[12px]">
          {shareUi ? <div className="flex items-center gap-[2px]">{shareUi}</div> : null}
          {swatches}
          {swatches ? null : card}
          {swatches ? null : <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-3">
            {fieldDefs.map((f) => (
              <div key={f.key} className="flex min-w-0 flex-col gap-[4px]">
                <FieldLabel htmlFor={`${uid}-${f.key}`}>{f.name}</FieldLabel>
                {hex(f)}
              </div>
            ))}
          </div>}
          {gradientWithCustom}
          {warning}
        </div>
      ) : null}
      {gradientBelow}
    </div>
  );
}

type ThemeTab = "themes" | "custom";
const BASIC_TAB_NAMES = { basic: "Basic", style: "Style", general: "General", typography: "Typography" } as const;
const THEME_TABS = [
  { id: "themes", label: "Themes" },
  { id: "custom", label: "Custom theme" },
] as const;

/* ---------------------------------------------------------------------- */
/* Everything, stacked                                                     */
/* ---------------------------------------------------------------------- */

function Section({
  title,
  hint,
  children,
  compact,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <section className={cn("flex flex-col", compact ? "gap-[8px]" : "gap-[12px]")}>
      <div className="flex flex-col gap-[2px]">
        <h3 className="text-[14px] leading-[20px] font-semibold text-pg-heading">{title}</h3>
        {hint ? <p className="text-[13px] leading-[18px] text-pg-muted">{hint}</p> : null}
      </div>
      {children}
    </section>
  );
}

/**
 * Brand & theme, stacked (Nov 19): color mode, Themes / Custom theme,
 * window gradient, font, contrast notes. `compact` for the 320px panel and
 * the palette popover.
 */
export function ThemeEditor({
  value,
  onChange,
  disabled,
  compact = false,
  columns,
  segregate = false,
  forceAdvanced = false,
}: ThemeFieldProps & {
  compact?: boolean;
  columns?: number;
  segregate?: boolean;
  /** Inside the Advanced options modal: everything open, no button. */
  forceAdvanced?: boolean;
}) {
  const { proto } = useBranding();
  const [advOpen, setAdvOpen] = React.useState(false);
  const advanced = proto.themeSet === "advanced";
  const inline = proto.advancedOpens === "inline";
  // What the tiles and fields below read: open only when expanded in place,
  // or inside the modal.
  const shownOpen = forceAdvanced || (inline && advOpen);
  return (
    <AdvancedOpenProvider value={shownOpen}>
      <ThemeEditorBody
        value={value}
        onChange={onChange}
        disabled={disabled}
        compact={compact}
        columns={columns}
        segregate={segregate}
        button={
          advanced && !forceAdvanced && !inline ? (
            <AdvancedOptionsButton open={advOpen} inline={false} onClick={() => setAdvOpen((o) => !o)} />
          ) : null
        }
        accordion={
          advanced && !forceAdvanced && inline
            ? { open: advOpen, toggle: () => setAdvOpen((o) => !o) }
            : null
        }
      />
      {advanced && !forceAdvanced && !inline && advOpen ? (
        <AdvancedOptionsModal value={value} onChange={onChange} disabled={disabled} onClose={() => setAdvOpen(false)} />
      ) : null}
    </AdvancedOpenProvider>
  );
}

/**
 * Brand & theme, stacked (Nov 19): color mode, Themes / Custom theme,
 * window gradient, font, contrast notes. Under Advanced the extra sections
 * sit below the "Advanced options" button instead (Nov 25, 2026).
 */
function ThemeEditorBody({
  value,
  onChange,
  disabled,
  compact = false,
  columns,
  segregate = false,
  button,
  accordion,
}: ThemeFieldProps & {
  compact?: boolean;
  columns?: number;
  segregate?: boolean;
  button: React.ReactNode;
  /** Advanced, "Expand below": font + Extended inside a full accordion. */
  accordion: { open: boolean; toggle: () => void } | null;
}) {
  const suggested = useLogoThemeSuggestions();
  const minimal = useMinimalThemes();
  const extended = useExtendedThemes();
  const field = { value, onChange, disabled };
  const [tabState, setTab] = React.useState<ThemeTab>(value.presetId ? "themes" : "custom");
  const customOn = useBranding().proto.customTheme;
  const advancedSet = useBranding().proto.themeSet === "advanced";
  const tab: ThemeTab = customOn ? tabState : "themes";
  return (
    <div className={cn("flex flex-col", compact ? "gap-[20px]" : "gap-[24px]")}>
      {/* No window gradient here; color mode only with proto themeMode (Dec 10, 2026). */}
      <ThemeModeRow {...field} />
      <Section compact={compact} title="Theme">
        <div className="flex flex-col gap-[12px]">
          {customOn ? <Tabs label="Theme" tabs={THEME_TABS} value={tab} onChange={setTab} /> : null}
          {tab === "themes" ? (
            <PresetGrid
              {...field}
              columns={columns ?? (compact ? 2 : 3)}
              suggested={suggested}
              segregate={segregate}
            />
          ) : (
            <CustomThemeFields {...field} />
          )}
        </div>
      </Section>
      {button}
      {accordion ? (
        <AdvancedAccordion open={accordion.open} onToggle={accordion.toggle}>
          <AdvancedThemeFields {...field} />
        </AdvancedAccordion>
      ) : advancedSet && extended ? (
        <AdvancedThemeFields {...field} />
      ) : (
        <>
          {minimal ? null : <FontField {...field} />}
          {extended ? (
            <Section compact={compact} title="Extended" hint="Fine-tune the sidebar's text, icons, and corners.">
              <ExtendedThemeFields {...field} />
            </Section>
          ) : null}
        </>
      )}
      {/* The untouched platform default paints nothing, so there is nothing to warn about. */}
      {isDefaultTheme(value) ? null : <ContrastWarnings theme={value} showPass={false} />}
    </div>
  );
}

export type { Mode };
