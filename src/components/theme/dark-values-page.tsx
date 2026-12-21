"use client";

import * as React from "react";
import { Check, ClipboardPaste, Copy, RotateCcw } from "lucide-react";
import { useBranding } from "@/components/branding/branding-provider";
import {
  BRANDING_PRESETS,
  deriveChrome,
  themeFromPreset,
  type BrandingTheme,
  type DeriveOptions,
  type SurfaceTokens,
} from "@/design/branding";
import {
  CUSTOM_CHROMA_PER_L,
  DEFAULT_DARK_TUNE,
  exportDarkValues,
  importDarkValues,
  resetThemeTune,
  setDarkTune,
  setThemeTune,
  type DarkTune,
} from "@/design/dark-tune";
import { DARK_CANVAS, DARK_SURFACE, hexToOklch } from "@/design/platform-theme";
import { MiniNav } from "./dark-nav-lab";
import { useDarkTune } from "./use-dark-tune";
import { cn } from "@/lib/utils";

/**
 * Dark mode values (Dec 21, 2026), /dark-mode/tune: the page shared with Khoi.
 *
 * Only what was agreed in the sync, nothing else of the prototype:
 *  - one control for the formula that darkens any custom color;
 *  - per-theme values for every standard theme;
 *  - the bright-image overlay (Khoi's suggestion), default 30%.
 * "Copy values" puts all of it on the clipboard as one line; pasting that line
 * back (here, on any machine) applies it. Writes the same store as the
 * tuning panel, so /dark-mode follows.
 */

const PROTO_CANVAS = { canvas: "#0b0b0e", surface: "#15151a" };
export const SAMPLES = ["#edf3fa", "#fde68a", "#7c3aed", "#0ea5e9", "#ec4899", "#16a34a"];

const oklch = (hex: string) => {
  const [l, c, h] = hexToOklch(hex);
  return `L ${l.toFixed(2)} · C ${c.toFixed(3)} · H ${Math.round(h)}`;
};

export function customTheme(color: string): BrandingTheme {
  const base = themeFromPreset(BRANDING_PRESETS[0]);
  const brand = { style: "brand" as const };
  return {
    ...base,
    presetId: null,
    brand: color,
    accent: null,
    chrome: brand,
    surfaces: { rail: brand, sidebar: brand, topbar: brand },
    fine: { light: { sidebar: color, rail: color } },
    custom: { bg: color },
  };
}

export function DarkValuesPage() {
  const { proto } = useBranding();
  const tune = useDarkTune();
  const planes = tune.engine === "staging" ? { canvas: DARK_CANVAS, surface: DARK_SURFACE } : PROTO_CANVAS;
  const [tryColor, setTryColor] = React.useState("#7c3aed");
  const [copied, setCopied] = React.useState(false);
  const [pasteOpen, setPasteOpen] = React.useState(false);
  const [pasteText, setPasteText] = React.useState("");
  const [pasteState, setPasteState] = React.useState<"idle" | "done" | "bad">("idle");

  const base: DeriveOptions = React.useMemo(
    () => ({
      railStep: proto.railStep,
      darkStrength: proto.darkStrength,
      topbarFixed: proto.topbarFixed ?? true,
      selected: proto.navSelected ?? "white",
      ink: proto.inkRule ?? "white3",
    }),
    [proto.railStep, proto.darkStrength, proto.topbarFixed, proto.navSelected, proto.inkRule],
  );
  const shipped: DarkTune = React.useMemo(() => ({ ...tune, navOn: false }), [tune]);
  const nav = React.useCallback((theme: BrandingTheme, t: DarkTune) => deriveChrome(theme, "dark", { ...base, darkTune: t }).sidebar, [base]);

  const rows = React.useMemo(
    () =>
      BRANDING_PRESETS.map((p) => {
        const theme = themeFromPreset(p);
        return { id: p.id, label: p.label, before: nav(theme, shipped), after: nav(theme, tune) };
      }),
    [nav, shipped, tune],
  );

  const copy = async () => {
    await navigator.clipboard.writeText(exportDarkValues(tune, rows.map((r) => ({ id: r.id, hex: r.after.bg }))));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  const apply = () => {
    const ok = importDarkValues(pasteText);
    setPasteState(ok ? "done" : "bad");
    if (ok) {
      setPasteText("");
      window.setTimeout(() => {
        setPasteOpen(false);
        setPasteState("idle");
      }, 1200);
    }
  };

  return (
    <div data-page-theme="dark" className="h-dvh overflow-y-auto font-sans" style={{ background: "var(--pg-bg)", color: "var(--pg-text)" }}>
      <div className="mx-auto flex max-w-[1320px] flex-col gap-[24px] p-[24px]">
        <header className="flex flex-wrap items-start justify-between gap-[16px]">
          <div>
            <h1 className="text-[16px] leading-[22px] font-semibold text-pg-heading">Dark mode values</h1>
            <p className="mt-[4px] max-w-[640px] text-[13px] leading-[18px] text-pg-muted">
              Tune the dark sidebar for custom colors and for each standard theme. When you&apos;re done, copy the values and send them back.
            </p>
          </div>
          <div className="flex gap-[8px]">
            <Btn onClick={() => setPasteOpen((o) => !o)} icon={ClipboardPaste}>
              Paste values
            </Btn>
            <Btn onClick={copy} icon={copied ? Check : Copy} primary>
              {copied ? "Copied" : "Copy values"}
            </Btn>
          </div>
        </header>

        {pasteOpen ? (
          <div className="flex flex-col gap-[8px] rounded-[12px] bg-pg-surface p-[16px] shadow-[inset_0_0_0_1px_var(--pg-card-border)]">
            <label htmlFor="paste-values" className="text-[13px] leading-[18px] font-medium text-pg-heading">
              Paste the copied values
            </label>
            <textarea
              id="paste-values"
              value={pasteText}
              onChange={(e) => {
                setPasteText(e.target.value);
                setPasteState("idle");
              }}
              rows={3}
              className="w-full resize-y rounded-[8px] bg-pg px-[12px] py-[8px] font-mono text-[12px] leading-[16px] text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border-strong)] outline-none focus:shadow-[inset_0_0_0_1px_var(--hr-primary-600)]"
            />
            <div className="flex items-center gap-[12px]">
              <Btn onClick={apply} icon={pasteState === "done" ? Check : ClipboardPaste} primary>
                {pasteState === "done" ? "Applied" : "Apply values"}
              </Btn>
              {pasteState === "bad" ? (
                <span role="alert" className="text-[13px] leading-[18px] text-[var(--hr-error-400,#f97066)]">
                  These aren&apos;t dark mode values. Copy them again and paste the whole line.
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Custom colors: the formula */}
        <section className="flex flex-col gap-[16px] rounded-[12px] bg-pg-surface p-[16px] shadow-[inset_0_0_0_1px_var(--pg-card-border)]">
          <div className="flex flex-wrap items-start justify-between gap-[16px]">
            <div>
              <h2 className="text-[16px] leading-[22px] font-semibold text-pg-heading">Custom colors</h2>
              <p className="mt-[4px] max-w-[640px] text-[13px] leading-[18px] text-pg-muted">
                One formula for any color someone picks: the dark sidebar keeps the color&apos;s hue at this lightness, with saturation capped at {CUSTOM_CHROMA_PER_L} × lightness.
              </p>
            </div>
            <label className="flex items-center gap-[8px] text-[13px] leading-[18px] text-pg-text">
              <input type="checkbox" checked={tune.formulaOn} onChange={(e) => setDarkTune({ formulaOn: e.target.checked })} className="size-[16px] accent-[var(--hr-primary-600)]" />
              Use formula
            </label>
          </div>
          <Range
            label="Dark sidebar lightness"
            value={tune.formulaL}
            min={15}
            max={50}
            base={31}
            format={(v) => (v / 100).toFixed(2)}
            onChange={(v) => setDarkTune({ formulaL: v })}
            disabled={!tune.formulaOn}
          />
          <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <div className="flex flex-col gap-[8px]">
              <label className="flex items-center gap-[8px] text-[13px] leading-[18px] text-pg-text">
                Try a color
                <input type="color" value={tryColor} onChange={(e) => setTryColor(e.target.value)} className="h-[24px] w-[36px] cursor-pointer rounded-[4px] bg-transparent" />
                <span className="font-mono text-[12px] text-pg-muted">{tryColor}</span>
              </label>
              <BeforeAfter before={nav(customTheme(tryColor), { ...shipped, formulaOn: false })} after={nav(customTheme(tryColor), tune)} planes={planes} />
            </div>
            <div className="flex flex-col gap-[8px]">
              <span className="text-[13px] leading-[18px] text-pg-text">Sample custom colors</span>
              <div className="grid grid-cols-3 gap-[8px]">
                {SAMPLES.map((c) => (
                  <button key={c} type="button" onClick={() => setTryColor(c)} className="flex flex-col gap-[4px] rounded-[8px] text-left" aria-label={`Try ${c}`}>
                    <span className="flex items-center gap-[6px] font-mono text-[11px] leading-[16px] text-pg-muted">
                      <span className="size-[10px] rounded-[2px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.15)]" style={{ background: c }} />
                      {c}
                    </span>
                    <Swatch t={nav(customTheme(c), tune)} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Images: the dark overlay on bright content images */}
        <section className="flex flex-col gap-[16px] rounded-[12px] bg-pg-surface p-[16px] shadow-[inset_0_0_0_1px_var(--pg-card-border)]">
          <div className="flex flex-wrap items-start justify-between gap-[16px]">
            <div>
              <h2 className="text-[16px] leading-[22px] font-semibold text-pg-heading">Images</h2>
              <p className="mt-[4px] max-w-[640px] text-[13px] leading-[18px] text-pg-muted">
                Bright images, like community banners, get a dark overlay in dark mode. Hover one to see it at full brightness.
              </p>
            </div>
            <label className="flex items-center gap-[8px] text-[13px] leading-[18px] text-pg-text">
              <input type="checkbox" checked={tune.imageDim} onChange={(e) => setDarkTune({ imageDim: e.target.checked })} className="size-[16px] accent-[var(--hr-primary-600)]" />
              Dim bright images
            </label>
          </div>
          <Range
            label="Overlay opacity"
            value={tune.imageDimAmount}
            min={0}
            max={60}
            base={DEFAULT_DARK_TUNE.imageDimAmount}
            format={(v) => `${v}%`}
            onChange={(v) => setDarkTune({ imageDimAmount: v })}
            disabled={!tune.imageDim}
          />
          <div className="grid grid-cols-2 gap-[16px] md:grid-cols-4">
            <figure className="flex flex-col gap-[6px]">
              <figcaption className="text-[12px] leading-[16px] text-pg-muted">Original</figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element -- the live dim rule targets plain img elements */}
              <img data-no-dim src="/communities/plant-parents.png" alt="Community banner, original" className="aspect-[16/9] w-full rounded-[8px] object-cover" />
            </figure>
            {["plant-parents", "morning-yoga", "bakers-corner"].map((n) => (
              <figure key={n} className="flex flex-col gap-[6px]">
                <figcaption className="text-[12px] leading-[16px] text-pg-muted">In dark mode</figcaption>
                {/* eslint-disable-next-line @next/next/no-img-element -- the live dim rule targets plain img elements */}
                <img src={`/communities/${n}.png`} alt="Community banner, dimmed" className="aspect-[16/9] w-full rounded-[8px] object-cover" />
              </figure>
            ))}
          </div>
        </section>

        {/* Standard themes: per-theme values */}
        <section className="flex flex-col gap-[12px]">
          <div>
            <h2 className="text-[16px] leading-[22px] font-semibold text-pg-heading">Standard themes</h2>
            <p className="mt-[4px] text-[13px] leading-[18px] text-pg-muted">Move each theme&apos;s shipped dark sidebar. Hue never changes; text, hover, and selected colors follow.</p>
          </div>
          <div className="grid grid-cols-1 gap-[16px] md:grid-cols-2 xl:grid-cols-3">
            {rows.map((r) => (
              <ThemeCard key={r.id} id={r.id} label={r.label} before={r.before} after={r.after} tune={tune} planes={planes} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function ThemeCard({
  id,
  label,
  before,
  after,
  tune,
  planes,
}: {
  id: string;
  label: string;
  before: SurfaceTokens;
  after: SurfaceTokens;
  tune: DarkTune;
  planes: { canvas: string; surface: string };
}) {
  const v = tune.themes[id] ?? { l: 0, c: 100 };
  const changed = v.l !== 0 || v.c !== 100;
  return (
    <article className="flex flex-col gap-[12px] rounded-[12px] bg-pg-surface p-[16px] shadow-[inset_0_0_0_1px_var(--pg-card-border)]">
      <header className="flex h-[24px] items-center justify-between">
        <h3 className="text-[14px] leading-[20px] font-semibold text-pg-heading">{label}</h3>
        {changed ? (
          <button type="button" onClick={() => resetThemeTune(id)} className="flex items-center gap-[4px] text-[13px] leading-[18px] text-pg-muted hover:text-pg-heading">
            <RotateCcw className="size-[14px]" aria-hidden="true" /> Reset
          </button>
        ) : null}
      </header>
      <BeforeAfter before={before} after={after} planes={planes} />
      <Range label="Lightness" value={v.l} min={-15} max={10} base={0} format={(x) => `${x > 0 ? "+" : ""}${(x / 100).toFixed(2)}`} onChange={(x) => setThemeTune(id, { l: x })} />
      <Range label="Saturation" value={v.c} min={0} max={150} step={5} base={100} format={(x) => `${x}%`} onChange={(x) => setThemeTune(id, { c: x })} />
    </article>
  );
}

function BeforeAfter({ before, after, planes }: { before: SurfaceTokens; after: SurfaceTokens; planes: { canvas: string; surface: string } }) {
  return (
    <div className="flex flex-col gap-[8px]">
      <div className="grid grid-cols-2 gap-[8px]">
        <MiniNav title="Before" t={before} planes={planes} />
        <MiniNav title="After" t={after} planes={planes} />
      </div>
      <div className="grid grid-cols-2 gap-[8px] font-mono text-[11px] leading-[16px] text-pg-muted">
        <span>
          {before.bg}
          <br />
          {oklch(before.bg)}
        </span>
        <span className={cn(before.bg !== after.bg && "text-pg-heading")}>
          {after.bg}
          <br />
          {oklch(after.bg)}
        </span>
      </div>
    </div>
  );
}

/** A sample's dark sidebar: a selected row on its ground. */
export function Swatch({ t }: { t: SurfaceTokens }) {
  return (
    <span className="flex h-[56px] flex-col justify-center gap-[4px] rounded-[8px] px-[8px]" style={{ background: t.bg }}>
      <span className="h-[18px] rounded-[4px] px-[6px] text-[11px] leading-[18px]" style={{ background: t.selBg, color: t.selFg }}>
        Contacts
      </span>
      <span className="px-[6px] text-[11px] leading-[14px]" style={{ color: t.fg }}>
        Calendars
      </span>
    </span>
  );
}

export function Range({
  label,
  value,
  min,
  max,
  step = 1,
  base,
  format,
  onChange,
  disabled = false,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  base: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <label className={cn("flex flex-col gap-[6px]", disabled && "opacity-50")}>
      <span className="flex items-baseline justify-between text-[13px] leading-[18px] text-pg-text">
        {label}
        <span className={cn("font-mono text-[12px] tabular-nums", value !== base ? "font-semibold text-pg-heading" : "text-pg-muted")}>{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--hr-primary-600)]"
      />
    </label>
  );
}

export function Btn({ onClick, icon: Icon, children, primary = false, compact = false }: { onClick: () => void; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode; primary?: boolean; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-[36px] items-center justify-center gap-[6px] rounded-[8px] font-medium whitespace-nowrap",
        compact ? "px-[10px] text-[13px] leading-[18px]" : "px-[14px] text-[14px] leading-[20px]",
        primary ? "bg-[var(--hr-primary-600)] text-white hover:bg-[var(--hr-primary-700)]" : "text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border-strong)] hover:bg-[var(--hr-gray-100)]",
      )}
    >
      <Icon className="size-[16px]" />
      {children}
    </button>
  );
}
