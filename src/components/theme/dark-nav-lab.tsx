"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, RotateCcw } from "lucide-react";
import { useBranding } from "@/components/branding/branding-provider";
import {
  BRANDING_PRESETS,
  deriveChrome,
  isDefaultTheme,
  themeFromPreset,
  type BrandingTheme,
  type DeriveOptions,
  type SurfaceTokens,
} from "@/design/branding";
import {
  DEFAULT_DARK_TUNE,
  HUE_BANDS,
  HUE_BAND_LABELS,
  HUE_BAND_SWATCH,
  darkNavSpec,
  hueBandOf,
  resetDarkNav,
  setBand,
  setDarkTune,
  type DarkTune,
  type HueBand,
} from "@/design/dark-tune";
import { DARK_CANVAS, DARK_SURFACE, contrast, hexToOklch } from "@/design/platform-theme";
import { useDarkTune } from "./use-dark-tune";
import { cn } from "@/lib/utils";

/**
 * Dark nav lab (Dec 18, 2026), /dark-mode/nav-lab.
 *
 * Every prototype preset's dark nav, before and after the darkening controls
 * (design/dark-tune.ts), on the page's dark canvas so the sidebar-to-canvas
 * step can be judged. The same controls are in the tuning panel's Dark mode
 * section; both write one store, and the live nav follows it.
 *
 * Export gives eng the rule and every preset's before/after values.
 */

const PROTO_CANVAS = { canvas: "#0b0b0e", surface: "#15151a" };

interface Row {
  id: string;
  label: string;
  before: SurfaceTokens;
  after: SurfaceTokens;
}

const fmtL = (hex: string) => {
  const [l, c, h] = hexToOklch(hex);
  return { l: l.toFixed(3), c: c.toFixed(3), h: Math.round(h) };
};

export function DarkNavLab() {
  const { proto, saved } = useBranding();
  const tune = useDarkTune();
  const [copied, setCopied] = React.useState<"json" | "md" | null>(null);
  const planes = tune.engine === "staging" ? { canvas: DARK_CANVAS, surface: DARK_SURFACE } : PROTO_CANVAS;

  const rows: Row[] = React.useMemo(() => {
    const base: DeriveOptions = {
      railStep: proto.railStep,
      darkStrength: proto.darkStrength,
      topbarFixed: proto.topbarFixed ?? true,
      selected: proto.navSelected ?? "white",
      ink: proto.inkRule ?? "white3",
    };
    const off: DarkTune = { ...tune, navOn: false };
    const themes: { id: string; label: string; theme: BrandingTheme }[] = [];
    const own = saved.agency.theme;
    if (!isDefaultTheme(own) && !BRANDING_PRESETS.some((p) => p.id === own.presetId))
      themes.push({ id: "yours", label: "Your theme", theme: own });
    for (const p of BRANDING_PRESETS) if (p.id !== "highrise") themes.push({ id: p.id, label: p.label, theme: themeFromPreset(p) });
    return themes.map(({ id, label, theme }) => ({
      id,
      label,
      before: deriveChrome(theme, "dark", { ...base, darkTune: off }).sidebar,
      after: deriveChrome(theme, "dark", { ...base, darkTune: tune }).sidebar,
    }));
  }, [proto.railStep, proto.darkStrength, proto.topbarFixed, proto.navSelected, proto.inkRule, saved.agency.theme, tune]);

  const copy = async (kind: "json" | "md") => {
    const presets = rows.map((r) => ({
      preset: r.label,
      band: hueBandOf(r.before.bg),
      before: { hex: r.before.bg, oklch: fmtL(r.before.bg) },
      after: { hex: r.after.bg, oklch: fmtL(r.after.bg), ink: r.after.fg },
    }));
    const text =
      kind === "json"
        ? JSON.stringify({ darkNav: darkNavSpec(tune), presets }, null, 2)
        : [
            `Dark nav darkening (OKLCH). ${darkNavSpec(tune).rule}`,
            "",
            `Overall: L ${tune.navL >= 0 ? "+" : ""}${(tune.navL / 100).toFixed(2)}, C ×${(tune.navC / 100).toFixed(2)}, max L ${(tune.navMaxL / 100).toFixed(2)}`,
            ...HUE_BANDS.filter((b) => tune.bands[b].l !== 0 || tune.bands[b].c !== 100).map(
              (b) => `${HUE_BAND_LABELS[b]}: L ${tune.bands[b].l >= 0 ? "+" : ""}${(tune.bands[b].l / 100).toFixed(2)}, C ×${(tune.bands[b].c / 100).toFixed(2)}`,
            ),
            "",
            "| Preset | Band | Before | After | After OKLCH (L C H) |",
            "|---|---|---|---|---|",
            ...presets.map((p) => `| ${p.preset} | ${p.band ?? "gray"} | ${p.before.hex} | ${p.after.hex} | ${p.after.oklch.l} ${p.after.oklch.c} ${p.after.oklch.h} |`),
          ].join("\n");
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    window.setTimeout(() => setCopied(null), 1600);
  };

  return (
    <div data-page-theme="dark" className="min-h-screen font-sans" style={{ background: "var(--pg-bg)", color: "var(--pg-text)" }}>
      <div className="mx-auto flex max-w-[1440px] gap-[24px] p-[24px]">
        <aside className="sticky top-[24px] flex h-fit w-[300px] shrink-0 flex-col gap-[16px] rounded-[12px] bg-pg-surface p-[16px] shadow-[inset_0_0_0_1px_var(--pg-card-border)]">
          <Link href="/dark-mode" className="flex items-center gap-[6px] text-[13px] leading-[18px] text-pg-muted hover:text-pg-heading">
            <ArrowLeft className="size-[14px]" /> Back to /dark-mode
          </Link>
          <div>
            <h1 className="text-[16px] leading-[22px] font-semibold text-pg-heading">Dark nav lab</h1>
            <p className="mt-[4px] text-[13px] leading-[18px] text-pg-muted">
              Move every dark nav surface in OKLCH. Hue never changes; text, hover, and selected colors are re-derived from the new ground.
            </p>
          </div>
          <label className="flex items-center justify-between text-[13px] leading-[18px] text-pg-text">
            Darken dark nav
            <input type="checkbox" checked={tune.navOn} onChange={(e) => setDarkTune({ navOn: e.target.checked })} className="accent-[var(--hr-primary-600)]" />
          </label>
          <Slider label="Lightness (overall)" value={tune.navL} min={-15} max={10} suffix=" pts" base={0} onChange={(v) => setDarkTune({ navL: v })} />
          <Slider label="Saturation (overall)" value={tune.navC} min={0} max={150} step={5} suffix="%" base={100} onChange={(v) => setDarkTune({ navC: v })} />
          <Slider label="Max lightness" value={tune.navMaxL} min={10} max={100} suffix="" base={100} onChange={(v) => setDarkTune({ navMaxL: v })} />
          <div className="flex flex-col gap-[10px] border-t border-pg-border pt-[12px]">
            <span className="text-[13px] leading-[18px] font-medium text-pg-heading">Per hue</span>
            {HUE_BANDS.map((b) => (
              <BandControl key={b} band={b} tune={tune} />
            ))}
          </div>
          <div className="flex flex-col gap-[8px] border-t border-pg-border pt-[12px]">
            <LabButton onClick={() => copy("md")} icon={copied === "md" ? Check : Copy}>
              {copied === "md" ? "Copied" : "Copy table for eng"}
            </LabButton>
            <LabButton onClick={() => copy("json")} icon={copied === "json" ? Check : Copy}>
              {copied === "json" ? "Copied" : "Copy spec as JSON"}
            </LabButton>
            <LabButton onClick={resetDarkNav} icon={RotateCcw}>
              Reset nav darkening
            </LabButton>
          </div>
          <p className="text-[12px] leading-[16px] text-pg-faint">
            Page planes: {tune.engine === "staging" ? "staging" : "prototype"} ({planes.canvas} canvas, {planes.surface} card). Change it in the tuning panel › Dark mode.
          </p>
        </aside>

        <main className="grid min-w-0 flex-1 grid-cols-1 gap-[16px] lg:grid-cols-2 2xl:grid-cols-3">
          {rows.map((r) => (
            <PresetCard key={r.id} row={r} planes={planes} />
          ))}
        </main>
      </div>
    </div>
  );
}

function PresetCard({ row, planes }: { row: Row; planes: { canvas: string; surface: string } }) {
  const band = hueBandOf(row.before.bg);
  const moved = row.before.bg !== row.after.bg;
  return (
    <section className="flex flex-col gap-[12px] rounded-[12px] bg-pg-surface p-[16px] shadow-[inset_0_0_0_1px_var(--pg-card-border)]">
      <header className="flex items-center justify-between">
        <h2 className="text-[14px] leading-[20px] font-semibold text-pg-heading">{row.label}</h2>
        <span className="flex items-center gap-[6px] text-[12px] leading-[16px] text-pg-muted">
          {band ? <span className="size-[8px] rounded-full" style={{ background: HUE_BAND_SWATCH[band] }} /> : null}
          {band ? HUE_BAND_LABELS[band] : "Gray"}
        </span>
      </header>
      <div className="grid grid-cols-2 gap-[8px]">
        <MiniNav title="Before" t={row.before} planes={planes} />
        <MiniNav title={moved ? "After" : "After (unchanged)"} t={row.after} planes={planes} />
      </div>
      <dl className="grid grid-cols-2 gap-[8px] font-mono text-[11px] leading-[16px] text-pg-muted">
        <Values t={row.before} canvas={planes.canvas} />
        <Values t={row.after} canvas={planes.canvas} highlight={moved} />
      </dl>
    </section>
  );
}

/** A sidebar slice on the page canvas: five rows, one hovered, one selected, beside a card. */
export function MiniNav({ title, t, planes }: { title: string; t: SurfaceTokens; planes: { canvas: string; surface: string } }) {
  const rows = ["Dashboard", "Conversations", "Contacts", "Calendars", "Payments"];
  return (
    <div className="flex flex-col gap-[6px]">
      <span className="text-[12px] leading-[16px] text-pg-muted">{title}</span>
      <div className="flex h-[176px] overflow-hidden rounded-[8px]" style={{ background: planes.canvas }}>
        <div className="flex w-[62%] flex-col gap-[2px] p-[8px]" style={{ background: t.bg }}>
          {rows.map((r, i) => {
            const sel = i === 2;
            const hov = i === 1;
            return (
              <div
                key={r}
                className="flex h-[28px] items-center gap-[8px] rounded-[6px] px-[8px] text-[12px] leading-none"
                style={{
                  background: sel ? t.selBg : hov ? t.hover : "transparent",
                  color: sel ? t.selFg : t.fg,
                  boxShadow: sel && t.selRing ? `inset 0 0 0 1px ${t.selRing}` : undefined,
                }}
              >
                <span className="size-[12px] shrink-0 rounded-[3px]" style={{ background: sel ? t.selFg : t.muted, opacity: 0.85 }} />
                <span className="truncate">{r}</span>
              </div>
            );
          })}
        </div>
        <div className="flex flex-1 p-[8px]">
          <div className="flex-1 rounded-[6px] p-[8px]" style={{ background: planes.surface }}>
            <div className="h-[6px] w-[70%] rounded-full" style={{ background: "#f5f5f6", opacity: 0.8 }} />
            <div className="mt-[8px] h-[5px] w-[50%] rounded-full" style={{ background: "#94979e" }} />
            <div className="mt-[16px] h-[18px] w-[60%] rounded-[4px]" style={{ background: t.indicator }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Values({ t, canvas, highlight = false }: { t: SurfaceTokens; canvas: string; highlight?: boolean }) {
  const o = fmtL(t.bg);
  return (
    <div className={cn("flex flex-col gap-[2px]", highlight && "text-pg-heading")}>
      <span className="flex items-center gap-[6px]">
        <span className="size-[10px] rounded-[2px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.15)]" style={{ background: t.bg }} />
        {t.bg}
      </span>
      <span>
        L {o.l} · C {o.c} · H {o.h}
      </span>
      <span>
        vs canvas {contrast(t.bg, canvas).toFixed(2)}:1 · ink {contrast(t.fg, t.bg).toFixed(1)}:1
      </span>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  suffix,
  base,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix: string;
  base: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex flex-col gap-[6px]">
      <span className="flex items-baseline justify-between text-[13px] leading-[18px] text-pg-text">
        {label}
        <span className={cn("font-mono text-[12px] tabular-nums", value !== base ? "font-semibold text-pg-heading" : "text-pg-muted")}>
          {value > 0 && suffix === " pts" ? `+${value}` : value}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--hr-primary-600)]"
      />
    </label>
  );
}

function BandControl({ band, tune }: { band: HueBand; tune: DarkTune }) {
  const v = tune.bands[band];
  const d = DEFAULT_DARK_TUNE.bands[band];
  const changed = v.l !== d.l || v.c !== d.c;
  return (
    <div className="flex flex-col gap-[4px]">
      <span className="flex items-center justify-between text-[12px] leading-[16px] text-pg-text">
        <span className="flex items-center gap-[6px]">
          <span className="size-[8px] rounded-full" style={{ background: HUE_BAND_SWATCH[band] }} />
          {HUE_BAND_LABELS[band]}
        </span>
        <span className={cn("font-mono tabular-nums", changed ? "font-semibold text-pg-heading" : "text-pg-muted")}>
          L {v.l > 0 ? `+${v.l}` : v.l} · C {v.c}%
        </span>
      </span>
      <span className="grid grid-cols-2 gap-[8px]">
        <input aria-label={`${HUE_BAND_LABELS[band]} lightness`} type="range" min={-15} max={10} value={v.l} onChange={(e) => setBand(band, { l: Number(e.target.value) })} className="w-full accent-[var(--hr-primary-600)]" />
        <input aria-label={`${HUE_BAND_LABELS[band]} saturation`} type="range" min={0} max={150} step={5} value={v.c} onChange={(e) => setBand(band, { c: Number(e.target.value) })} className="w-full accent-[var(--hr-primary-600)]" />
      </span>
    </div>
  );
}

function LabButton({ onClick, icon: Icon, children }: { onClick: () => void; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[36px] items-center justify-center gap-[6px] rounded-[8px] text-[14px] leading-[20px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border-strong)] hover:bg-[var(--hr-gray-100)]"
    >
      <Icon className="size-[16px]" />
      {children}
    </button>
  );
}
