"use client";

/**
 * Card layouts for the Custom theme's swatch variants (Dec 15, 2026): each
 * color is a card with its name on top and a solid band of the color below.
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import type { CustomLook } from "@/design/branding";
import { ContrastFixTag, inlineFixFor, type ContrastAgainst } from "./contrast-picker";
import { InfoTip } from "@/components/calendars/settings/edit-controls";
import { AutoTag, PickButton, ResetToAuto, SWATCH_LOOKS, SWATCH_LOOK_NAMES, type SwatchVariantProps } from "./custom-swatch-shared";

/** The border is drawn as an overlay (after:) so it sits above the color band — white bands keep their edges. */
const EDGE = "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--pg-border)]";
const CARD = `relative overflow-hidden rounded-[10px] bg-pg-surface ${EDGE}`;
/** Hairline on top of a band, so white or very light colors don't vanish. */
const BAND = "block w-full shadow-[inset_0_1px_0_var(--pg-border)]";
/** A 2px ring drawn above the band, so it shows all round. */
const RING = "pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_2px_var(--pg-heading)]";

/** The name row at the top of a card, with the hex (or an Auto tag, "under") below it. */
function CardHeader({ name, hex, showHex, below, padRight = 0, wrap, after }: { name: string; hex: string; showHex: boolean; below?: React.ReactNode; padRight?: number; wrap?: boolean; after?: React.ReactNode }) {
  return (
    <span className="flex min-w-0 flex-col items-stretch gap-[2px] px-[10px] py-[10px] text-left" style={padRight ? { paddingRight: 10 + padRight } : undefined}>
      <span className="flex w-full items-center gap-[4px]">
        <span className={cn("text-[13px] leading-[18px] font-medium text-pg-heading", wrap ? "whitespace-nowrap" : "min-w-0 truncate")}>{name}</span>
        {after}
      </span>
      {showHex ? <span className="max-w-full truncate font-mono text-[12px] leading-[16px] text-pg-muted">{hex.toUpperCase()}</span> : null}
      {below}
    </span>
  );
}

type AutoPlace = NonNullable<SwatchVariantProps["autoPlace"]>;
type ResetPlace = NonNullable<SwatchVariantProps["resetPlace"]>;

/** One pickable color as a card: header, then a band. Auto tag, reset ×, and info go where the proto puts them. */
function ColorCard({
  name,
  value,
  against,
  bandHeight,
  fill,
  showHex,
  disabled,
  auto,
  autoPlace = "header",
  resetPlace = "header",
  info,
  onPick,
  onReset,
}: {
  name: string;
  value: string;
  against?: ContrastAgainst;
  bandHeight: number;
  /** Single-row layout: the band grows to fill the card's height. */
  fill?: boolean | undefined;
  showHex: boolean;
  disabled?: boolean | undefined;
  /** true: shows Auto; false: hand-set, offers a reset; unset: neither. */
  auto?: boolean;
  autoPlace?: AutoPlace | undefined;
  resetPlace?: ResetPlace | undefined;
  info?: string | undefined;
  onPick: (hex: string) => void;
  onReset?: () => void;
}) {
  const showAuto = auto === true;
  const showReset = auto === false && !!onReset && !disabled;
  const autoInHeader = showAuto && autoPlace === "header";
  const resetInHeader = showReset && resetPlace !== "band";
  // The name row's right end: info, then the Auto tag or the reset ×.
  const pad = resetInHeader ? 22 : 0;
  return (
    // Not clipped (Dec 15, 2026): the Accent card's info tip has to spill out, so the band rounds its own bottom corners.
    <div className={cn(CARD, "group/card min-w-0 overflow-visible", fill && "flex flex-col")}>
      <PickButton
        label={name}
        value={value}
        against={against}
        onPick={onPick}
        disabled={disabled}
        className={cn("group flex w-full flex-col items-stretch rounded-[inherit] hover:bg-pg-bg", fill && "flex-1")}
      >
        <CardHeader
          name={name}
          hex={value}
          showHex={showHex}
          padRight={pad}
          wrap={fill}
          // Right after the name (Dec 15, 2026). A click on it shouldn't open the picker.
          after={
            info || autoInHeader ? (
              <>
                {info ? <span className="relative z-[2] inline-flex shrink-0" onClick={(e) => e.stopPropagation()}><InfoTip text={info} oneLine align="end" /></span> : null}
                {autoInHeader ? <AutoTag className="pointer-events-none ml-auto shrink-0 pl-[6px]" /> : null}
              </>
            ) : null
          }
          below={showAuto && autoPlace === "under" ? <AutoTag /> : null}
        />
        <span aria-hidden="true" className={cn(BAND, "rounded-b-[10px]", fill && "min-h-[24px] flex-1")} style={{ ...(fill ? {} : { height: bandHeight }), background: value }} />
        <span aria-hidden="true" className={cn(RING, "hidden group-data-[picking]:block")} />
      </PickButton>
      {pad ? (
        <span className="absolute top-[9px] right-[8px] flex items-center gap-[2px]">
          {resetInHeader ? (
            <ResetToAuto label={name} onReset={onReset!} className={cn(resetPlace === "hover" && "opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100")} />
          ) : null}
        </span>
      ) : null}
      {showAuto && autoPlace === "band" ? <AutoTag className="pointer-events-none absolute right-[8px] bottom-[8px] bg-pg-surface" /> : null}
      {showAuto && autoPlace === "bandTop" ? <AutoTag className="pointer-events-none absolute right-[8px] bg-pg-surface" style={{ top: 46 }} /> : null}
      {showReset && resetPlace === "band" ? <ResetToAuto label={name} onReset={onReset!} className="absolute right-[6px] bottom-[6px] bg-pg-surface" /> : null}
    </div>
  );
}

/** Sidebar, Text & icons, and Accent (when shown). `fill` = the single-row layout. */
function DetailRow(p: SwatchVariantProps & { fill?: boolean }) {
  const shared = { showHex: p.showHex, disabled: p.disabled, autoPlace: p.autoPlace, resetPlace: p.resetPlace, fill: p.fill, bandHeight: 44 };
  return (
    // Single row (Dec 15, 2026): each card is at least as wide as its name and tag on one line; the rest is shared.
    <div
      className={cn("grid gap-[12px]", !p.fill && (p.showAccent ? "grid-cols-3" : "grid-cols-2"), p.fill && "min-h-[88px]")}
      style={p.fill ? { gridTemplateColumns: `repeat(${p.showAccent ? 3 : 2}, minmax(max-content, 1fr))` } : undefined}
    >
      <ColorCard {...shared} name="Sidebar" value={p.sidebar} against={{ color: p.text, min: 4.5 }} onPick={p.onSidebar} />
      <ColorCard
        {...shared}
        name="Text & icons"
        value={p.text}
        against={{ color: p.sidebar, min: 4.5 }}
        auto={p.textAuto}
        onPick={(hex) => p.onText(hex)}
        onReset={() => p.onText(null)}
      />
      {p.showAccent ? (
        <ColorCard
          {...shared}
          name="Accent"
          value={p.accent}
          against={{ color: p.sidebar, min: 3 }}
          auto={p.accentAuto}
          info={p.accentInfo}
          onPick={(hex) => p.onAccent(hex)}
          onReset={() => p.onAccent(null)}
        />
      ) : null}
    </div>
  );
}

/**
 * The brand is picked on the Custom tile (proto customBrandPicker "tile", the
 * default, Dec 15, 2026), so the column is one row: Sidebar, Text & icons,
 * and Accent, as tall as the two rows of themes beside it. Soft and Bold, when
 * turned on (proto customTileLooks), sit in a compact row above.
 */
export function SwatchCardsRow(p: SwatchVariantProps & { showLooks: boolean }) {
  return (
    <div className="flex w-full flex-col gap-[12px]">
      {p.showLooks ? (
        <div role="radiogroup" aria-label="Look" className="grid grid-cols-2 gap-[8px]">
          {SWATCH_LOOKS.map((k: CustomLook) => {
            const sel = p.look === k;
            const bg = p.looks[k].bg;
            return (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={sel}
                aria-label={`${SWATCH_LOOK_NAMES[k]} look`}
                disabled={p.disabled}
                onClick={() => p.onLook(k)}
                className={cn(CARD, "motion-tap flex h-[36px] items-center gap-[8px] bg-pg-surface px-[10px] hover:bg-pg-bg", p.disabled && "cursor-not-allowed opacity-50")}
              >
                <span aria-hidden="true" className="size-[16px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(16,24,40,0.16)]" style={{ background: bg }} />
                <span className={cn("text-[13px] leading-[18px]", sel ? "font-medium text-pg-heading" : "text-pg-text")}>{SWATCH_LOOK_NAMES[k]}</span>
                {sel ? <span aria-hidden="true" className={RING} /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
      <DetailRow {...p} fill={!p.showLooks} />
    </div>
  );
}

/**
 * Variant A, the default (Dec 15, 2026): Brand, Soft, and Bold as three
 * equal cards on top (Soft and Bold are a radio group that paints the
 * sidebar), then Sidebar, Text & icons, and Accent below.
 */
export function SwatchCards(p: SwatchVariantProps) {
  return (
    <div className="flex w-full flex-col gap-[12px]">
      <div className="grid grid-cols-3 gap-[12px]">
        <div className={cn(CARD, "min-w-0")}>
          <PickButton label="Brand color" value={p.brand} onPick={p.onBrand} disabled={p.disabled} className="group flex w-full flex-col items-stretch rounded-[inherit] hover:bg-pg-bg">
            <CardHeader name="Brand color" hex={p.brand} showHex={p.showHex} />
            <span aria-hidden="true" className={BAND} style={{ height: 44, background: p.brand }} />
            <span aria-hidden="true" className={cn(RING, "hidden group-data-[picking]:block")} />
          </PickButton>
        </div>
        <div role="radiogroup" aria-label="Look" className="contents">
          {SWATCH_LOOKS.map((k: CustomLook) => {
            const sel = p.look === k;
            const bg = p.looks[k].bg;
            return (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={sel}
                aria-label={`${SWATCH_LOOK_NAMES[k]} look`}
                disabled={p.disabled}
                onClick={() => p.onLook(k)}
                className={cn(CARD, "motion-tap flex min-w-0 flex-col items-stretch hover:bg-pg-bg", p.disabled && "cursor-not-allowed opacity-50")}
              >
                <CardHeader name={SWATCH_LOOK_NAMES[k]} hex={bg} showHex={p.showHex} />
                <span aria-hidden="true" className={BAND} style={{ height: 44, background: bg }} />
                {sel ? <span aria-hidden="true" className={RING} /> : null}
              </button>
            );
          })}
        </div>
      </div>
      <DetailRow {...p} />
    </div>
  );
}

/**
 * Variant A2 (Dec 15, 2026): like A, but Soft and Bold sit inside the brand
 * card as two compact tiles beside the brand band, so row 1 is one card.
 */
export function SwatchCardsInline(p: SwatchVariantProps) {
  return (
    <div className="flex w-full flex-col gap-[12px]">
      <div className={CARD}>
        <CardHeader name="Brand color" hex={p.brand} showHex={p.showHex} />
        <div className="flex items-stretch gap-[8px] px-[12px] pb-[12px]">
          <PickButton
            label="Brand color"
            value={p.brand}
            onPick={p.onBrand}
            disabled={p.disabled}
            className="group relative h-[52px] min-w-0 flex-1 overflow-hidden rounded-[8px] shadow-[inset_0_0_0_1px_var(--pg-border)]"
            style={{ background: p.brand }}
          >
            <span aria-hidden="true" className={cn(RING, "hidden group-data-[picking]:block")} />
          </PickButton>
          <div role="radiogroup" aria-label="Look" className="flex shrink-0 gap-[8px]">
            {SWATCH_LOOKS.map((k: CustomLook) => {
              const sel = p.look === k;
              const bg = p.looks[k].bg;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  aria-label={`${SWATCH_LOOK_NAMES[k]} look`}
                  disabled={p.disabled}
                  onClick={() => p.onLook(k)}
                  className={cn(
                    `motion-tap relative flex w-[88px] flex-col items-stretch overflow-hidden rounded-[8px] bg-pg-surface hover:bg-pg-bg ${EDGE}`,
                    p.disabled && "cursor-not-allowed opacity-50",
                  )}
                >
                  <span aria-hidden="true" className="block h-[32px] w-full shadow-[inset_0_-1px_0_var(--pg-border)]" style={{ background: bg }} />
                  <span className={cn("px-[8px] py-[2px] text-left text-[12px] leading-[20px]", sel ? "font-medium text-pg-heading" : "text-pg-text")}>{SWATCH_LOOK_NAMES[k]}</span>
                  {sel ? <span aria-hidden="true" className={RING} /> : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <DetailRow {...p} />
    </div>
  );
}

/**
 * The Custom drill-down's colors (Dec 15, 2026, proto customBrandPicker "drill"):
 * 2 small cards, Sidebar and Text & icons, smaller than the theme tiles so
 * they read as part of Custom rather than a panel of their own.
 */
export function SwatchMiniPair({
  sidebar,
  text,
  textAuto,
  showHex,
  disabled,
  onSidebar,
  onText,
  stack,
  sidebarLabel = "Sidebar",
  height = 32,
  gap = 8,
  contrast = true,
  hideAuto = false,
  bare = false,
}: Pick<SwatchVariantProps, "sidebar" | "text" | "textAuto" | "showHex" | "disabled" | "onSidebar" | "onText"> & {
  /** One above the other (the dropdown). */ stack?: boolean;
  /** The first card's name (proto customSidebarLabel, Dec 17, 2026). */ sidebarLabel?: string;
  /** Card height and the gap between the 2 (the inline Custom card fits them to the theme rows). */ height?: number;
  gap?: number;
  /** Contrast help (proto customContrastWarn): the Use tag, and the picker's readability line. */ contrast?: boolean;
  /** No "Auto" text (inside the one Custom card, Dec 18, 2026, where the 2 colors share a theme column's width). */ hideAuto?: boolean;
  /** No box around each color (Dec 21, 2026, inside the one Custom card): just the swatch and its name, a soft fill on hover; the swatch lines up with the card's dot. */ bare?: boolean;
}) {
  // The right end, over the card: the "Use" fix tag when it is hard to read, then Auto or the reset ×.
  // Tall cards (40px, side by side under the inline Custom card, Dec 17, 2026): "Auto" is plain muted
  // text on the name's line instead of a tag, with 10px side padding and a 20px swatch.
  const twoLine = height >= 40;
  const mini = (name: string, value: string, onPick: (h: string) => void, against: ContrastAgainst, auto?: boolean, onReset?: () => void) => {
    const fix = contrast ? inlineFixFor(value, against) : null;
    const reset = !auto && !!onReset && !disabled;
    const tagAuto = auto && !twoLine && !hideAuto;
    return (
      <div className="group/mini relative min-w-0">
        <PickButton
          label={name}
          value={value}
          against={contrast ? against : undefined}
          onPick={onPick}
          disabled={disabled}
          className={cn(
            bare
              ? "relative flex w-full min-w-0 items-center gap-[8px] rounded-[6px] pr-[8px] pl-[6px] text-left hover:bg-pg-bg data-[picking]:bg-pg-bg"
              : "relative flex w-full min-w-0 items-center gap-[8px] rounded-[8px] bg-pg-surface pr-[8px] pl-[6px] text-left hover:after:shadow-[inset_0_0_0_1px_var(--pg-muted)] data-[picking]:after:shadow-[inset_0_0_0_1.5px_var(--pg-heading)]",
            !bare && EDGE,
          )}
          style={{ height, paddingLeft: twoLine ? (bare ? 4 : 10) : undefined, paddingRight: twoLine ? (bare ? 4 : 10) + (fix ? 64 : 0) + (reset ? 22 : 0) : 8 + (fix ? 64 : 0) + (tagAuto || reset ? 34 : 0) }}
        >
          <span aria-hidden="true" className={cn("shrink-0 rounded-[5px] shadow-[inset_0_0_0_1px_rgba(16,24,40,0.14)]", height < 30 ? "size-[16px] rounded-[4px]" : "size-[20px]")} style={{ background: value }} />
          <span className="min-w-0 truncate text-[13px] leading-[18px] text-pg-heading" title={name}>{name}</span>
          {auto && twoLine && !hideAuto ? <span className="ml-auto shrink-0 text-[13px] leading-[18px] text-pg-muted">Auto</span> : null}
          {showHex ? <span className="ml-auto shrink-0 font-mono text-[12px] leading-[16px] text-pg-muted">{value.toUpperCase()}</span> : null}
        </PickButton>
        <span className="absolute top-1/2 right-[6px] flex -translate-y-1/2 items-center gap-[4px]">
          {fix && !disabled ? <ContrastFixTag value={value} against={against} onPick={onPick} /> : null}
          {tagAuto ? <AutoTag className="pointer-events-none" /> : null}
          {reset ? <ResetToAuto label={name} onReset={onReset!} /> : null}
        </span>
      </div>
    );
  };
  return (
    <div className={cn("grid", stack ? "grid-cols-1" : "grid-cols-2")} style={{ gap }}>
      {mini(sidebarLabel, sidebar, onSidebar, { color: text, min: 4.5 })}
      {mini("Text & icons", text, (h) => onText(h), { color: sidebar, min: 4.5 }, textAuto, () => onText(null))}
    </div>
  );
}
