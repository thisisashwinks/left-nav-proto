"use client";

import * as React from "react";
import { Check, ClipboardPaste, Copy, Eye, GripVertical, PanelBottom, PanelLeft, PanelRight, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { useBranding } from "@/components/branding/branding-provider";
import { BRANDING_PRESETS, MINIMAL_PRESET_IDS, applyPreset, deriveChrome, themeFromPreset, type BrandingTheme, type DeriveOptions } from "@/design/branding";
import {
  CUSTOM_FAMILIES,
  darkDefaults,
  exportDarkValues,
  importDarkValues,
  resetCustomTune,
  CUSTOM_DARK_TUNE,
  resetDarkValues,
  resetThemeTune,
  setCustomTune,
  setDarkTune,
  setThemeTune,
  type BandTune,
  type DarkCoachStyle,
  type DarkTagStyle,
  type DarkTipStyle,
} from "@/design/dark-tune";
import { showNavTourPreview } from "@/components/nav/nav-tour";
import { usePanelPlacement, type PanelDock } from "@/components/tuning/panel-placement";
import { Btn, Range, customTheme } from "./dark-values-page";
import { useDarkTune } from "./use-dark-tune";
import { useTheme } from "./theme-provider";
import { cn } from "@/lib/utils";

/**
 * Dark mode values panel (Dec 21, 2026), the prototype controls at
 * /dark-mode/values, the link shared with Khoi. In place of the full tuning
 * panel, open on load, with the prototype controls' own header (dock left,
 * bottom, or right, drag to float, resize). Turns dark with the app.
 *
 * Kept plain on purpose (Ashwin): one switch to change every dark sidebar at
 * once; off, each of the 6 themes on the Themes page and each custom color
 * family no theme covers gets its own two sliders. No mini previews: "Show"
 * puts that theme or color on the real page instead. No image dimming here
 * (Ashwin, Dec 21, 2026): it stays at its 30% default.
 * "Copy values" is the hand-back; loading values is tucked at the end.
 */

/** Where the link opens: the agency's White label theme section. */
const THEME_ANCHOR = "branding-theme-section";
/** The 6 themes the Themes page shows. */
const PAGE_THEMES = MINIMAL_PRESET_IDS.slice(0, 6).map((id) => BRANDING_PRESETS.find((p) => p.id === id)!);
const NEUTRAL: BandTune = { l: 0, c: 100 };

const noopSubscribe = () => () => {};

/**
 * Client-only: the values route's defaults are read from the URL and
 * localStorage, which the server render can't see, so rendering it there
 * would hydrate against different values.
 */
export function DarkValuesPanel() {
  const mounted = React.useSyncExternalStore(noopSubscribe, () => true, () => false);
  return mounted ? <DarkValuesPanelBody /> : null;
}

function DarkValuesPanelBody() {
  const { proto, openCompany, live, setAgencyTheme } = useBranding();
  const tune = useDarkTune();
  const { effective } = useTheme();
  const { placement, setDock, onGripDown, onResizeDown, style: placementStyle, shadow, resizeHandle, dragging } = usePanelPlacement();
  const bottom = placement.dock === "bottom";
  const [open, setOpen] = React.useState(true);
  const [copied, setCopied] = React.useState(false);
  const [pasteOpen, setPasteOpen] = React.useState(false);
  const [pasteText, setPasteText] = React.useState("");
  const [pasteState, setPasteState] = React.useState<"idle" | "done" | "bad">("idle");

  // Land on the agency themes once the shell has registered its handler.
  const opened = React.useRef(false);
  React.useEffect(() => {
    if (opened.current) return;
    // Marked when it fires, not when it is scheduled: a dev double-mount clears
    // the first timer, and marking early would leave the second run nothing to do.
    const id = window.setTimeout(() => {
      opened.current = true;
      openCompany("White label", THEME_ANCHOR, true);
    }, 400);
    return () => window.clearTimeout(id);
  }, [openCompany]);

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
  const darkOf = React.useCallback((theme: BrandingTheme) => deriveChrome(theme, "dark", { ...base, darkTune: tune }).sidebar.bg, [base, tune]);

  const current = live.agency.theme;
  const show = (theme: BrandingTheme) => setAgencyTheme({ ...theme, appearance: current.appearance });
  const showing = (id: string) => current.presetId === id;
  const showingCustom = (sample: string) => !current.presetId && (current.custom?.bg ?? "").toLowerCase() === sample;

  const copy = async () => {
    const rows = BRANDING_PRESETS.map((p) => ({ id: p.id, hex: darkOf(themeFromPreset(p)) }));
    await navigator.clipboard.writeText(exportDarkValues(tune, rows));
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

  // Against the defaults in force (Khoi's set on this route).
  const D = darkDefaults();
  const sameBands = (a: Record<string, BandTune | undefined>, b: Record<string, BandTune | undefined>) =>
    [...new Set([...Object.keys(a), ...Object.keys(b)])].every((k) => (a[k]?.l ?? 0) === (b[k]?.l ?? 0) && (a[k]?.c ?? 100) === (b[k]?.c ?? 100));
  const changed =
    tune.canvasL !== D.canvasL ||
    tune.canvasTint !== D.canvasTint ||
    tune.mode !== D.mode ||
    tune.navL !== D.navL ||
    tune.navC !== D.navC ||
    !sameBands(tune.themes, D.themes) ||
    !sameBands(tune.customs, D.customs) ||
    tune.tagStyle !== D.tagStyle ||
    tune.tagTint !== D.tagTint ||
    tune.tipStyle !== D.tipStyle ||
    tune.coachStyle !== D.coachStyle;
  const all = tune.mode === "all";

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open dark mode controls"
        title="Dark mode controls"
        className="motion-tap fixed top-1/2 right-0 z-[100] flex size-[36px] -translate-y-1/2 items-center justify-center rounded-l-[10px] bg-pg-overlay text-pg-surface shadow-[0_4px_16px_0_rgba(15,23,42,0.28)] hover:pr-[3px]"
      >
        <SlidersHorizontal size={16} aria-hidden="true" />
      </button>
    );
  }

  return (
    <aside
      aria-label="Dark mode controls"
      data-nav-overlay=""
      // Turns dark with the app, unlike the prototype controls.
      data-page-theme={effective.appTheme}
      data-untinted=""
      style={placementStyle}
      // The outline keeps it from melting into the page behind it, in dark especially (Dec 21, 2026).
      className={cn("fixed z-[100] flex flex-col overflow-hidden bg-pg-surface font-sans text-pg-text ring-1 ring-[var(--pg-border-strong)]", shadow, dragging ? "select-none" : "transition-[width,height] duration-150")}
    >
      <div onPointerDown={onResizeDown} aria-hidden="true" className={cn("absolute z-10 hover:bg-brand/20", resizeHandle, placement.dock === "float" ? "rounded-br-[12px]" : "")} />
      <header className="flex shrink-0 items-center justify-between py-[12px] pr-[14px] pl-[6px] shadow-[inset_0_-1px_0_0_var(--pg-border)]">
        <div className="flex min-w-0 items-center gap-[4px]">
          <button
            type="button"
            onPointerDown={onGripDown}
            title="Drag to move — throw it at an edge to dock"
            aria-label="Move dark mode controls"
            className={cn("motion-tap flex size-[26px] shrink-0 items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg-row-border hover:text-pg-text", dragging ? "cursor-grabbing" : "cursor-grab")}
          >
            <GripVertical size={14} aria-hidden="true" />
          </button>
          <span className="truncate text-[13px] leading-none font-semibold text-pg-heading">Dark mode</span>
        </div>
        <div className="flex items-center gap-[2px]">
          {(
            [
              ["left", PanelLeft, "Dock left"],
              ["bottom", PanelBottom, "Dock bottom"],
              ["right", PanelRight, "Dock right"],
            ] as const
          ).map(([dock, Icon, label]) => (
            <button
              key={dock}
              type="button"
              onClick={() => setDock(dock as PanelDock)}
              title={label}
              aria-label={label}
              aria-pressed={placement.dock === dock}
              className={cn(
                "motion-tap flex size-[26px] items-center justify-center rounded-[6px]",
                placement.dock === dock ? "bg-pg-row-border text-pg-text" : "text-pg-muted hover:bg-pg-row-border hover:text-pg-text",
              )}
            >
              <Icon size={14} aria-hidden="true" />
            </button>
          ))}
          <span aria-hidden="true" className="mx-[3px] h-[16px] w-px bg-pg-border" />
          <button
            type="button"
            onClick={resetDarkValues}
            disabled={!changed}
            title="Reset everything"
            aria-label="Reset everything"
            className="motion-tap flex size-[26px] items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg-row-border hover:text-pg-text disabled:opacity-40"
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close dark mode controls" className="motion-tap flex size-[26px] items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg-row-border hover:text-pg-text">
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className={cn("min-h-0 flex-1 overflow-y-auto p-[14px]", bottom ? "grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] items-start gap-x-[24px] gap-y-[16px]" : "flex flex-col gap-[18px]")}>
        {/* Page background */}
        <section className="flex flex-col gap-[10px]">
          <div>
            <h3 className="text-[13px] leading-[18px] font-semibold text-pg-heading">Page background</h3>
            <p className="mt-[2px] text-[12px] leading-[16px] text-pg-muted">The dark page behind the content, the cards on it, and the top bar.</p>
          </div>
          <div className="grid grid-cols-2 gap-[12px]">
            <Range label="Lightness" value={tune.canvasL} min={-8} max={10} base={D.canvasL} format={(x) => (x === 0 ? "0" : `${x > 0 ? "+" : ""}${x}`)} onChange={(x) => setDarkTune({ canvasL: x })} />
            <Range label="Theme tint" value={tune.canvasTint} min={0} max={100} step={5} base={D.canvasTint} format={(x) => `${x}%`} onChange={(x) => setDarkTune({ canvasTint: x })} />
          </div>
          <p className="text-[12px] leading-[16px] text-pg-muted">Theme tint at 0% is pure gray. Higher adds the sidebar&apos;s color, like a hint of blue for Mist.</p>
        </section>

        {/* Sidebar colors */}
        <section className="flex flex-col gap-[12px]">
          <div>
            <h3 className="text-[13px] leading-[18px] font-semibold text-pg-heading">Dark sidebar colors</h3>
            <p className="mt-[2px] text-[12px] leading-[16px] text-pg-muted">Changes show on the page’s sidebar in dark mode.</p>
          </div>
          <label className="flex items-center justify-between gap-[12px] text-[13px] leading-[18px] text-pg-text">
            Change all colors at once
            <input type="checkbox" role="switch" checked={all} onChange={(e) => setDarkTune({ mode: e.target.checked ? "all" : "each" })} className="size-[16px] accent-[var(--hr-primary-600)]" />
          </label>
          {all ? (
            <div className="flex flex-col gap-[10px]">
              <p className="text-[12px] leading-[16px] text-pg-muted">Every theme and custom color moves together. Turn this off to change them one by one.</p>
              <Pair v={{ l: tune.navL, c: tune.navC }} def={{ l: D.navL, c: D.navC }} onL={(x) => setDarkTune({ navL: x })} onC={(x) => setDarkTune({ navC: x })} />
            </div>
          ) : (
            <>
              <Group title="Themes">
                {PAGE_THEMES.map((p) => (
                  <Row
                    key={p.id}
                    label={p.label}
                    hex={darkOf(themeFromPreset(p))}
                    v={tune.themes[p.id] ?? NEUTRAL}
                    def={D.themes[p.id] ?? NEUTRAL}
                    onL={(x) => setThemeTune(p.id, { l: x })}
                    onC={(x) => setThemeTune(p.id, { c: x })}
                    onReset={() => resetThemeTune(p.id)}
                    onShow={() => show(applyPreset(current, p))}
                    shown={showing(p.id)}
                  />
                ))}
              </Group>
              <Group title="Custom colors" hint="Colors people often pick that no theme covers.">
                {CUSTOM_FAMILIES.map((f) => (
                  <Row
                    key={f.band}
                    label={f.label}
                    hex={darkOf(customTheme(f.sample))}
                    v={tune.customs[f.band] ?? CUSTOM_DARK_TUNE}
                    def={D.customs[f.band] ?? CUSTOM_DARK_TUNE}
                    onL={(x) => setCustomTune(f.band, { l: x })}
                    onC={(x) => setCustomTune(f.band, { c: x })}
                    onReset={() => resetCustomTune(f.band)}
                    onShow={() => show(customTheme(f.sample))}
                    shown={showingCustom(f.sample)}
                  />
                ))}
              </Group>
            </>
          )}
        </section>

        {/*
          Tags, tooltips, and coachmarks (Dec 22, 2026). Pointer-downs stop
          here so an open account menu stays open while its tags are tuned:
          React listens on the document, as the menu's click-away does, and
          was there first, so stopping the rest of the document's listeners works.
        */}
        <section className="flex flex-col gap-[12px]" onPointerDown={(e) => e.nativeEvent.stopImmediatePropagation()}>
          <div>
            <h3 className="text-[13px] leading-[18px] font-semibold text-pg-heading">Tags, tooltips, and coachmarks</h3>
            <p className="mt-[2px] text-[12px] leading-[16px] text-pg-muted">How they look on this page in dark mode. Show opens the real one.</p>
          </div>
          <Choice<DarkTagStyle>
            label="Tags"
            hint="Offer, New, and Beta, in the sidebar and in menus."
            value={tune.tagStyle}
            base={D.tagStyle}
            options={TAG_OPTIONS}
            onChange={(tagStyle) => setDarkTune({ tagStyle })}
            show={{ label: "Show menu", onClick: showAccountMenu }}
          />
          {tune.tagStyle === "subtle" ? (
            <Range label="Tint strength" value={tune.tagTint} min={5} max={40} step={1} base={D.tagTint} format={(x) => `${x}%`} onChange={(x) => setDarkTune({ tagTint: x })} />
          ) : null}
          <Choice<DarkTipStyle>
            label="Tooltips"
            value={tune.tipStyle}
            base={D.tipStyle}
            options={TIP_OPTIONS}
            onChange={(tipStyle) => setDarkTune({ tipStyle })}
            show={{ label: "Show tooltip", onClick: showTooltip }}
          />
          <Choice<DarkCoachStyle>
            label="Coachmarks"
            value={tune.coachStyle}
            base={D.coachStyle}
            options={COACH_OPTIONS}
            onChange={(coachStyle) => setDarkTune({ coachStyle })}
            show={{ label: "Show coachmark", onClick: showNavTourPreview }}
          />
        </section>

        {/* Share */}
        <section className="flex flex-col gap-[8px] border-t border-pg-border pt-[14px]">
          <Btn compact onClick={copy} icon={copied ? Check : Copy} primary>
            {copied ? "Copied" : "Copy values to share"}
          </Btn>
          <p className="text-[12px] leading-[16px] text-pg-muted">Copies every value above as text you can send back.</p>
          <button type="button" onClick={() => setPasteOpen((o) => !o)} className="flex items-center gap-[6px] self-start text-[12px] leading-[16px] font-medium text-[var(--hr-primary-600)] hover:underline">
            <ClipboardPaste size={12} aria-hidden="true" /> Got values from someone? Paste them here
          </button>
          {pasteOpen ? (
            <div className="flex flex-col gap-[8px]">
              <textarea
                aria-label="Paste values"
                value={pasteText}
                onChange={(e) => {
                  setPasteText(e.target.value);
                  setPasteState("idle");
                }}
                rows={3}
                className="w-full resize-y rounded-[8px] bg-pg px-[10px] py-[8px] font-mono text-[12px] leading-[16px] text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border-strong)] outline-none focus:shadow-[inset_0_0_0_1px_var(--hr-primary-600)]"
              />
              <Btn compact onClick={apply} icon={pasteState === "done" ? Check : ClipboardPaste}>
                {pasteState === "done" ? "Applied" : "Apply values"}
              </Btn>
              {pasteState === "bad" ? (
                <span role="alert" className="text-[12px] leading-[16px] text-[var(--hr-error-400,#f97066)]">
                  That isn&apos;t a copied set of values. Copy them again and paste the whole text.
                </span>
              ) : null}
            </div>
          ) : null}
        </section>
      </div>
    </aside>
  );
}

const TAG_OPTIONS: { value: DarkTagStyle; label: string }[] = [
  { value: "subtle", label: "Subtle" },
  { value: "solid", label: "Solid" },
  { value: "outline", label: "Outline" },
];
const TIP_OPTIONS: { value: DarkTipStyle; label: string }[] = [
  { value: "raised", label: "Dark gray" },
  { value: "inverted", label: "Light" },
];
const COACH_OPTIONS: { value: DarkCoachStyle; label: string }[] = [
  { value: "neutral", label: "Dark gray" },
  { value: "inverted", label: "Light" },
  { value: "theme", label: "Theme" },
];

/** Opens the real avatar menu in the app bar, unless it is already open. */
function showAccountMenu() {
  const avatar = document.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"][aria-label="Account"]');
  if (avatar && avatar.getAttribute("aria-expanded") !== "true") avatar.click();
}

/**
 * Opens a real RailTooltip (nav/rail-tooltip.tsx) as if the pointer were on
 * its trigger: the nav's pin (`data-pin-tip`), a set one first. It stays until
 * the pointer passes over that pin or Esc is pressed.
 */
function showTooltip() {
  const visible = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !el.closest('[aria-label="Dark mode controls"]');
  };
  // The pin's tooltip — a set pin first, since it is already on screen.
  const pins = [...document.querySelectorAll<HTMLElement>("[data-pin-tip]")].filter(visible);
  const pin =
    pins.find((el) => (el.matches("button") ? el : el.querySelector("button"))?.getAttribute("aria-pressed") === "true") ??
    pins[0];
  if (!pin) return;
  const target = pin.matches("button") ? pin : (pin.querySelector<HTMLElement>("button") ?? pin);
  for (const type of ["pointerover", "pointerenter", "mouseover", "mouseenter"]) {
    target.dispatchEvent(
      type.startsWith("pointer")
        ? new PointerEvent(type, { bubbles: type.endsWith("over"), pointerType: "mouse" })
        : new MouseEvent(type, { bubbles: type.endsWith("over") }),
    );
  }
}

/** A labelled segmented control, with its "Show" link. */
function Choice<T extends string>({
  label,
  hint,
  value,
  base,
  options,
  onChange,
  show,
}: {
  label: string;
  hint?: string;
  value: T;
  base: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  show: { label: string; onClick: () => void };
}) {
  return (
    <div className="flex flex-col gap-[6px]">
      <div className="flex items-center justify-between gap-[8px]">
        <span className={cn("text-[13px] leading-[18px]", value !== base ? "font-semibold text-pg-heading" : "text-pg-text")}>{label}</span>
        <button type="button" onClick={show.onClick} className="flex items-center gap-[4px] text-[12px] leading-[16px] font-medium text-[var(--hr-primary-600)] hover:underline">
          <Eye className="size-[12px]" aria-hidden="true" /> {show.label}
        </button>
      </div>
      <div role="radiogroup" aria-label={label} className="flex gap-[2px] rounded-[8px] bg-pg p-[2px] shadow-[inset_0_0_0_1px_var(--pg-border)]">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "motion-tap h-[28px] min-w-0 flex-1 truncate rounded-[6px] px-[8px] text-[12px] leading-[16px] font-medium",
              value === o.value ? "bg-pg-surface text-pg-heading shadow-[0_1px_2px_rgba(16,24,40,0.12),inset_0_0_0_1px_var(--pg-border-strong)]" : "text-pg-muted hover:text-pg-text",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      {hint ? <p className="text-[12px] leading-[16px] text-pg-muted">{hint}</p> : null}
    </div>
  );
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[8px]">
      <div>
        <h4 className="text-[12px] leading-[16px] font-semibold tracking-[0.02em] text-pg-muted uppercase">{title}</h4>
        {hint ? <p className="mt-[2px] text-[12px] leading-[16px] text-pg-muted">{hint}</p> : null}
      </div>
      <div className="flex flex-col">{children}</div>
    </div>
  );
}

function Row({
  label,
  hex,
  v,
  def,
  onL,
  onC,
  onReset,
  onShow,
  shown,
}: {
  label: string;
  hex: string;
  v: BandTune;
  def: BandTune;
  onL: (x: number) => void;
  onC: (x: number) => void;
  onReset: () => void;
  onShow: () => void;
  shown: boolean;
}) {
  const changed = v.l !== def.l || v.c !== def.c;
  return (
    <div className="flex flex-col gap-[6px] border-t border-pg-border py-[10px] first:border-t-0 first:pt-[2px]">
      <div className="flex h-[24px] items-center justify-between gap-[8px]">
        <span className="flex min-w-0 items-center gap-[8px] text-[13px] leading-[18px] font-medium text-pg-heading">
          <span className="size-[12px] shrink-0 rounded-[3px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.15)]" style={{ background: hex }} />
          <span className="truncate">{label}</span>
        </span>
        <span className="flex shrink-0 items-center gap-[10px] text-[12px] leading-[16px]">
          {changed ? (
            <button type="button" onClick={onReset} className="flex items-center gap-[4px] text-pg-muted hover:text-pg-heading">
              <RotateCcw className="size-[12px]" aria-hidden="true" /> Reset
            </button>
          ) : null}
          {shown ? (
            <span className="text-pg-muted">On the page</span>
          ) : (
            <button type="button" onClick={onShow} className="flex items-center gap-[4px] font-medium text-[var(--hr-primary-600)] hover:underline">
              <Eye className="size-[12px]" aria-hidden="true" /> Show
            </button>
          )}
        </span>
      </div>
      <Pair v={v} def={def} onL={onL} onC={onC} />
    </div>
  );
}

function Pair({ v, def = NEUTRAL, onL, onC }: { v: BandTune; def?: BandTune; onL: (x: number) => void; onC: (x: number) => void }) {
  return (
    <div className="grid grid-cols-2 gap-[12px]">
      <Range label="Lightness" value={v.l} min={-15} max={10} base={def.l} format={(x) => (x === 0 ? "0" : `${x > 0 ? "+" : ""}${x}`)} onChange={onL} />
      <Range label="Saturation" value={v.c} min={0} max={150} step={5} base={def.c} format={(x) => `${x}%`} onChange={onC} />
    </div>
  );
}
