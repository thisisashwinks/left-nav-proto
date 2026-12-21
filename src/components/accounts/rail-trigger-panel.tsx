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
  RAIL_HOVER_ZONES,
  RAIL_HOVER_ZONE_LABELS,
  RAIL_OPEN_ONS,
  RAIL_OPEN_ON_LABELS,
  type RailHoverZone,
  type RailOpenOn,
} from "@/design/theme";
import { cn } from "@/lib/utils";

const MAX_MS = 10000;
const PRESETS = [0, 500, 800, 1000, 2000, 3000, 5000];
const DEFAULT_MS = Number(DEFAULT_THEME.railHoverDelay);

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

export function RailTriggerPanel() {
  const state = useTheme();
  const { setRailOpenOn, setRailHoverDelayMs, setRailHoverRest, setRailHoverZone } = state;
  const [min, setMin] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const openOn = state.railOpenOn;
  const delay = state.railHoverDelayMs ?? (Number(state.railHoverDelay) || DEFAULT_MS);
  const rest = state.railHoverRest;
  const zone = state.railHoverZone;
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
    // Once, on load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reset = () => {
    setRailOpenOn(DEFAULT_THEME.railOpenOn);
    setRailHoverDelayMs(null);
    setRailHoverRest(DEFAULT_THEME.railHoverRest);
    setRailHoverZone(DEFAULT_THEME.railHoverZone);
  };

  const copy = async () => {
    const q = new URLSearchParams({ open: openOn, delay: String(delay), rest: rest ? "1" : "0", zone });
    const lines = [
      "Sub-account rail: my pick",
      `• Opens on: ${RAIL_OPEN_ON_LABELS[openOn]}`,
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
      className="fixed right-[24px] bottom-[20px] z-[9500] flex w-[400px] flex-col overflow-hidden rounded-[12px] bg-white text-[#101828] shadow-[0_20px_24px_-4px_rgba(16,24,40,0.12),0_8px_8px_-4px_rgba(16,24,40,0.04),0_0_0_1px_#e4e7ec]"
    >
      <header className="flex items-center gap-[6px] border-b border-[#e4e7ec] px-[16px] pt-[12px] pb-[10px]">
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] leading-[22px] font-semibold">Prototype controls</h2>
          <p className="text-[13px] leading-[18px] text-[#667085]">How the sub-account rail opens</p>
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

      <div className="flex flex-col gap-[16px] p-[16px]">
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

        <label className={cn("flex items-start gap-[10px]", !hover && "opacity-50")}>
          <input
            type="checkbox"
            checked={rest}
            disabled={!hover}
            onChange={(e) => setRailHoverRest(e.target.checked)}
            className="mt-[2px] size-[16px] accent-[#155eef]"
          />
          <span className="flex flex-col">
            <span className="text-[14px] leading-[20px] font-medium">Pointer must rest</span>
            <span className="text-[13px] leading-[18px] text-[#667085]">
              The delay starts over whenever the pointer moves, so passing across the rail never opens it.
            </span>
          </span>
        </label>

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
