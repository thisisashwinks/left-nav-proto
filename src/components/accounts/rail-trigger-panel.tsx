"use client";

/**
 * Rail trigger (/rail-trigger, Dec 21, 2026): Prototype controls with only
 * the sub-account rail's open options, open on load. Sean flagged the rail
 * opening too easily on hover; this compares click only against a delayed
 * hover. "Copy controls" puts the settings and a link that reopens them on
 * the clipboard, so reviewers can paste their pick back in Slack.
 * Ashwin, Dec 21.
 */

import * as React from "react";
import { Check, ChevronDown, Copy, Minus, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useTheme } from "@/components/theme/theme-provider";
import {
  DEFAULT_THEME,
  RAIL_DASH_FADES,
  RAIL_DASH_TRIGGERS,
  RAIL_DASH_TRIGGER_LABELS,
  RAIL_DASH_FADE_LABELS,
  RAIL_HOVER_CUES,
  RAIL_HOVER_CUE_LABELS,
  RAIL_HOVER_ZONES,
  RAIL_HOVER_ZONE_LABELS,
  RAIL_OPEN_ONS,
  RAIL_OPEN_ON_LABELS,
  type RailDashFade,
  type RailDashTrigger,
  type RailHoverCue,
  type RailHoverZone,
  type RailOpenOn,
} from "@/design/theme";
import { ROUTE_THEMES } from "@/design/route-variants";
import { cn } from "@/lib/utils";

// This page's own starting point (Dec 22, 2026: Khoi's 500 ms and Darker cue).
const START = { ...DEFAULT_THEME, ...ROUTE_THEMES["/rail-trigger"] };

const MAX_MS = 10000;
const PRESETS = [0, 500, 800, 1000, 2000, 3000, 5000];
const DEFAULT_MS = Number(DEFAULT_THEME.railHoverDelay);
const CUE_NOTES: Record<RailHoverCue, string> = {
  none: "The rail looks the same until the names open.",
  darker: "The rail darkens slightly while the pointer is on it.",
  stroke: "A thin outline appears around the rail.",
  dashed: "A dashed outline appears around the rail.",
};

function fmt(ms: number) {
  if (ms < 1000) return `${ms} ms`;
  const s = ms / 1000;
  return `${Number(s.toFixed(2))} s`;
}

function Seg<T extends string>({
  label,
  options,
  value,
  onChange,
  format,
  disabled,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  format: (v: T) => string;
  disabled?: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-[4px]", disabled && "opacity-50")}>
      <span className="text-[13px] leading-[18px] font-medium text-[#344054]">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex rounded-[8px] bg-[#f2f4f7] p-[2px]">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            disabled={disabled}
            onClick={() => onChange(o)}
            className={cn(
              "h-[28px] flex-1 rounded-[6px] px-[10px] text-[13px] font-medium",
              value === o ? "bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.08)]" : "text-[#667085]",
            )}
          >
            {format(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Tick({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className={cn("flex items-start gap-[10px]", disabled && "opacity-50")}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-[2px] size-[16px] shrink-0 accent-[#155eef]"
      />
      <span className="flex flex-col">
        <span className="text-[14px] leading-[20px] font-medium">{label}</span>
        <span className="text-[13px] leading-[18px] text-[#667085]">{hint}</span>
      </span>
    </label>
  );
}

const onOff = (v: boolean) => (v ? "On" : "Off");

export function RailTriggerPanel() {
  const state = useTheme();
  const { setRailOpenOn, setRailHoverDelayMs, setRailHoverRest, setRailHoverZone, setRailHoverCue } = state;
  const { setRailActiveClickOpens, setRailDashSearch, setCmdkSubAccounts } = state;
  const activeClick = state.railActiveClickOpens;
  const dashSearch = state.railDashSearch;
  const dashFade = state.railDashFade;
  const { setRailDashFade, setRailDashTrigger } = state;
  const dashTrigger = state.railDashTrigger;
  const cmdk = state.cmdkSubAccounts;
  const [min, setMin] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const openOn = state.railOpenOn;
  const delay = state.railHoverDelayMs ?? (Number(state.railHoverDelay) || DEFAULT_MS);
  const rest = state.railHoverRest;
  const zone = state.railHoverZone;
  const cue = state.railHoverCue;
  const hover = openOn === "hover";

  // A shared link reopens the settings it was copied with.
  React.useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const o = q.get("open");
    if (o && (RAIL_OPEN_ONS as readonly string[]).includes(o)) setRailOpenOn(o as RailOpenOn);
    const d = Number(q.get("delay"));
    if (q.has("delay") && Number.isFinite(d)) setRailHoverDelayMs(Math.min(MAX_MS, Math.max(0, Math.round(d))));
    if (q.has("rest")) setRailHoverRest(q.get("rest") === "1");
    const z = q.get("zone");
    if (z && (RAIL_HOVER_ZONES as readonly string[]).includes(z)) setRailHoverZone(z as RailHoverZone);
    const c = q.get("cue");
    if (c && (RAIL_HOVER_CUES as readonly string[]).includes(c)) setRailHoverCue(c as RailHoverCue);
    if (q.has("active")) setRailActiveClickOpens(q.get("active") === "1");
    if (q.has("dash")) setRailDashSearch(q.get("dash") === "1");
    const dt = q.get("dashon");
    if (dt && (RAIL_DASH_TRIGGERS as readonly string[]).includes(dt)) setRailDashTrigger(dt as RailDashTrigger);
    const f = q.get("fade");
    if (f && (RAIL_DASH_FADES as readonly string[]).includes(f)) setRailDashFade(f as RailDashFade);
    if (q.has("cmdk")) setCmdkSubAccounts(q.get("cmdk") === "1");
    // Once, on load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reset = () => {
    setRailOpenOn(START.railOpenOn);
    setRailHoverDelayMs(START.railHoverDelayMs);
    setRailHoverRest(START.railHoverRest);
    setRailHoverZone(START.railHoverZone);
    setRailHoverCue(START.railHoverCue);
    setRailActiveClickOpens(START.railActiveClickOpens);
    setRailDashSearch(START.railDashSearch);
    setRailDashFade(START.railDashFade);
    setRailDashTrigger(START.railDashTrigger);
    setCmdkSubAccounts(START.cmdkSubAccounts);
  };

  const copy = async () => {
    const q = new URLSearchParams({
      open: openOn,
      delay: String(delay),
      rest: rest ? "1" : "0",
      zone,
      cue,
      active: activeClick ? "1" : "0",
      dash: dashSearch ? "1" : "0",
      fade: dashFade,
      dashon: dashTrigger,
      cmdk: cmdk ? "1" : "0",
    });
    const lines = [
      "Sub-account rail: my pick",
      `• Active account click opens the rail: ${onOff(activeClick)}`,
      `• Dash turns into search on hover: ${onOff(dashSearch)}`,
      ...(dashSearch
        ? [
            `• Search icon shows on hover of: ${RAIL_DASH_TRIGGER_LABELS[dashTrigger]}`,
            `• Sidebar Search fades: ${RAIL_DASH_FADE_LABELS[dashFade]}`,
          ]
        : []),
      `• ⌘K lists sub-accounts: ${onOff(cmdk)}`,
      `• Opens on: ${RAIL_OPEN_ON_LABELS[openOn]}`,
      `• Hover cue: ${RAIL_HOVER_CUE_LABELS[cue]}`,
      ...(hover
        ? [
            `• Hover delay: ${fmt(delay)}`,
            `• Pointer must rest: ${rest ? "On" : "Off"}`,
            `• What opens it: ${RAIL_HOVER_ZONE_LABELS[zone]}`,
          ]
        : []),
      `${window.location.origin}/rail-trigger?${q.toString()}`,
    ];
    await navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  if (min) {
    return (
      <button
        type="button"
        data-rail-trigger-panel=""
        onClick={() => setMin(false)}
        className="fixed right-[24px] bottom-[20px] z-[9500] flex h-[40px] items-center gap-[8px] rounded-full bg-[#101828] px-[16px] text-[14px] font-medium text-white shadow-[0_12px_16px_-4px_rgba(16,24,40,0.2)]"
      >
        <SlidersHorizontal size={16} aria-hidden="true" />
        Prototype controls
        <ChevronDown size={16} aria-hidden="true" className="rotate-180" />
      </button>
    );
  }

  return (
    <section
      data-rail-trigger-panel=""
      aria-label="Prototype controls"
      className="fixed right-[24px] bottom-[20px] z-[9500] flex max-h-[calc(100dvh-40px)] w-[400px] flex-col overflow-hidden rounded-[12px] bg-white text-[#101828] shadow-[0_20px_24px_-4px_rgba(16,24,40,0.12),0_8px_8px_-4px_rgba(16,24,40,0.04),0_0_0_1px_#e4e7ec]"
    >
      <header className="flex items-center gap-[6px] border-b border-[#e4e7ec] px-[16px] pt-[12px] pb-[10px]">
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] leading-[22px] font-semibold">Prototype controls</h2>
          <p className="text-[13px] leading-[18px] text-[#667085]">How people find and open the sub-account rail</p>
        </div>
        <button
          type="button"
          aria-label="Reset"
          title="Reset"
          onClick={reset}
          className="flex size-[30px] items-center justify-center rounded-[6px] text-[#475467] hover:bg-[#f2f4f7]"
        >
          <RotateCcw size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Minimize"
          onClick={() => setMin(true)}
          className="flex size-[30px] items-center justify-center rounded-[6px] text-[#475467] hover:bg-[#f2f4f7]"
        >
          <Minus size={16} aria-hidden="true" />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-[16px] overflow-y-auto p-[16px]">
        {/* Rail discoverability call (Dec 23, 2026). All on by default. */}
        <Tick
          label="Active account click opens the rail"
          hint="Click the account you're in to open the rail. Leaving it closes it."
          checked={activeClick}
          onChange={setRailActiveClickOpens}
        />
        <Tick
          label="Dash turns into search on hover"
          hint="The dash under the agency shows a search icon. Click it to open the rail with search focused."
          checked={dashSearch}
          onChange={setRailDashSearch}
        />
        <div className="flex flex-col gap-[12px] pl-[26px]">
          <Seg
            label="Search icon shows on hover of"
            options={RAIL_DASH_TRIGGERS}
            value={dashTrigger}
            onChange={setRailDashTrigger}
            format={(v) => RAIL_DASH_TRIGGER_LABELS[v]}
            disabled={!dashSearch}
          />
          <Seg
            label="Sidebar Search fades"
            options={RAIL_DASH_FADES}
            value={dashFade}
            onChange={setRailDashFade}
            format={(v) => RAIL_DASH_FADE_LABELS[v]}
            disabled={!dashSearch}
          />
        </div>
        <Tick
          label="⌘K lists sub-accounts"
          hint="Type a name in search to switch to that sub-account, at agency or sub-account level."
          checked={cmdk}
          onChange={setCmdkSubAccounts}
        />
        <div className="h-px shrink-0 bg-[#e4e7ec]" />

        <div className="flex flex-col gap-[6px]">
          <Seg
            label="Opens on"
            options={RAIL_OPEN_ONS}
            value={openOn}
            onChange={setRailOpenOn}
            format={(v) => RAIL_OPEN_ON_LABELS[v]}
          />
          <p className="text-[13px] leading-[18px] text-[#667085]">
            {hover
              ? "Rest on the rail and the names open after the delay. Leaving closes it."
              : "Hover does nothing. Click the rail's empty space to open; click outside or press Esc to close."}
          </p>
        </div>

        <div className="flex flex-col gap-[6px]">
          <Seg
            label="Hover cue"
            options={RAIL_HOVER_CUES}
            value={cue}
            onChange={setRailHoverCue}
            format={(v) => RAIL_HOVER_CUE_LABELS[v]}
          />
          <p className="text-[13px] leading-[18px] text-[#667085]">
            {CUE_NOTES[cue]} {cue !== "none" && (hover ? "It shows until the names open, to say the rail can be clicked too." : "It shows while the pointer is on the rail.")}
          </p>
        </div>

        <div className={cn("flex flex-col gap-[6px]", !hover && "opacity-50")}>
          <div className="flex items-baseline justify-between">
            <label htmlFor="rail-delay" className="text-[13px] leading-[18px] font-medium text-[#344054]">
              Hover delay
            </label>
            <span className="text-[14px] leading-[20px] font-semibold tabular-nums">{fmt(delay)}</span>
          </div>
          <input
            id="rail-delay"
            type="range"
            min={0}
            max={MAX_MS}
            step={50}
            value={delay}
            disabled={!hover}
            onChange={(e) => setRailHoverDelayMs(Number(e.target.value))}
            className="w-full accent-[#155eef]"
          />
          <div className="flex flex-wrap gap-[4px]">
            {PRESETS.map((ms) => (
              <button
                key={ms}
                type="button"
                disabled={!hover}
                onClick={() => setRailHoverDelayMs(ms)}
                className={cn(
                  "h-[24px] rounded-[6px] px-[8px] text-[12px] font-medium tabular-nums",
                  delay === ms ? "bg-[#eff4ff] text-[#155eef]" : "bg-[#f2f4f7] text-[#475467] hover:bg-[#eaecf0]",
                )}
              >
                {fmt(ms)}
              </button>
            ))}
          </div>
        </div>

        <Tick
          label="Pointer must rest"
          hint="The delay starts over whenever the pointer moves, so passing across the rail never opens it."
          checked={rest}
          onChange={setRailHoverRest}
          disabled={!hover}
        />

        <Seg
          label="What opens it"
          options={RAIL_HOVER_ZONES}
          value={zone}
          onChange={setRailHoverZone}
          format={(v) => RAIL_HOVER_ZONE_LABELS[v]}
          disabled={!hover}
        />
      </div>

      <footer className="flex items-center gap-[8px] border-t border-[#e4e7ec] px-[16px] py-[12px]">
        <button
          type="button"
          onClick={copy}
          className="flex h-[32px] items-center gap-[6px] rounded-[8px] bg-[#155eef] px-[12px] text-[13px] font-medium text-white hover:bg-[#004eeb]"
        >
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {copied ? "Copied" : "Copy controls"}
        </button>
        <span className="min-w-0 flex-1 text-[13px] leading-[18px] text-[#667085]">Paste in Slack to share your pick.</span>
      </footer>
    </section>
  );
}
