"use client";

/**
 * Initials avatar, edited on the avatar itself (Dec 2, 2026, Ashwin).
 * Proto `avatarEdit`:
 *  inline   type straight into the avatar; background swatches beside it (default)
 *  pencil   an edit icon on the avatar's top-right opens initials + background
 *  preview  type into the avatar, and a colour dot on its corner picks the background
 *  field    the earlier row: avatar, then an Initials field and swatches
 */

import * as React from "react";
import { createPortal } from "react-dom";
import { Pencil } from "lucide-react";
import { useTheme } from "@/components/theme/theme-provider";
import { AvatarEditor, AvatarSwatches } from "@/components/branding/switchyard-onboarding";
import { avatarTile, type AvatarStyle } from "@/design/branding";
import { cn } from "@/lib/utils";

export type AvatarEditMode = "inline" | "pencil" | "preview" | "field";

const SIZE = 48;

export function AvatarPreviewEditor({
  mode,
  initials,
  onInitials,
  onResetInitials,
  color,
  logoColors,
  style = "solid",
  onColor,
  preview,
}: {
  mode: AvatarEditMode;
  initials: string;
  onInitials: (v: string) => void;
  onResetInitials: () => void;
  color: string;
  logoColors: readonly string[];
  style?: AvatarStyle;
  onColor: (c: string) => void;
  /** The static avatar the "field" row shows. */
  preview: React.ReactNode;
}) {
  if (mode === "field") {
    return (
      <div className="flex flex-wrap items-center gap-[16px]">
        {preview}
        <AvatarEditor
          initials={initials}
          onInitials={onInitials}
          onResetInitials={onResetInitials}
          color={color}
          logoColors={logoColors}
          style={style}
          onColor={onColor}
        />
      </div>
    );
  }
  const swatches = <AvatarSwatches color={color} logoColors={logoColors} style={style} onColor={onColor} />;
  if (mode === "inline") {
    return (
      <div className="flex flex-wrap items-center gap-[16px]">
        <Tile initials={initials} color={color} style={style} onInitials={onInitials} onReset={onResetInitials} />
        <div className="flex flex-col gap-[6px]">
          <span className="text-[13px] leading-[18px] text-pg-text">Background</span>
          {swatches}
        </div>
      </div>
    );
  }
  if (mode === "pencil") {
    /*
     * Edit icon (default): the letters are typed on the avatar; the icon opens
     * the colour picker itself — no popover in between — and the avatar
     * updates as the colour changes (Dec 3, 2026).
     */
    return (
      // w-fit + self-start: in a column it would stretch, and the pencil would drift off the avatar.
      <span className="relative inline-flex w-fit self-start">
        <Tile initials={initials} color={color} style={style} onInitials={onInitials} onReset={onResetInitials} />
        <label
          title="Background color"
          className="motion-tap absolute -top-[8px] -right-[8px] flex size-[24px] cursor-pointer items-center justify-center rounded-full bg-pg-surface text-pg-muted shadow-[0_1px_2px_rgba(16,24,40,0.08),inset_0_0_0_1px_var(--pg-border)] hover:bg-pg hover:text-pg-heading"
        >
          <Pencil size={12} aria-hidden="true" />
          <input
            type="color"
            aria-label="Change background"
            value={color}
            onChange={(e) => onColor(e.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </span>
    );
  }
  // preview: both on the avatar.
  const t = avatarTile(color, style);
  return (
    <Pop
      anchor={(toggle, open) => (
        <span className="relative inline-flex">
          <Tile initials={initials} color={color} style={style} onInitials={onInitials} onReset={onResetInitials} />
          <button
            type="button"
            onClick={toggle}
            aria-label="Change background"
            aria-expanded={open}
            title="Background"
            className="motion-tap absolute -right-[6px] -bottom-[6px] size-[20px] rounded-full shadow-[0_0_0_2px_var(--pg-surface),0_1px_3px_rgba(16,24,40,0.3)]"
            style={{ background: t.from === t.to ? color : `linear-gradient(135deg, ${t.from}, ${t.to})` }}
          />
        </span>
      )}
    >
      <span className="text-[13px] leading-[18px] text-pg-text">Background</span>
      <AvatarSwatches color={color} logoColors={logoColors} style={style} onColor={onColor} />
    </Pop>
  );
}

/** The avatar square. With onInitials, its letters are an input. */
function Tile({
  initials,
  color,
  style,
  onInitials,
  onReset,
}: {
  initials: string;
  color: string;
  style: AvatarStyle;
  onInitials?: (v: string) => void;
  onReset?: () => void;
}) {
  const t = avatarTile(color, style);
  const bg = t.from === t.to ? color : `linear-gradient(135deg, ${t.from}, ${t.to})`;
  const base = "flex items-center justify-center rounded-[12px] text-[18px] font-semibold tracking-[0.04em] text-white";
  if (!onInitials) {
    return (
      <span aria-label={`Avatar ${initials}`} className={base} style={{ width: SIZE, height: SIZE, background: bg }}>
        {initials}
      </span>
    );
  }
  /*
   * Editable (Dec 3, 2026): the letters sit on an underline, so they read as
   * a field; a click puts the caret where it lands (no select-all), and a
   * click elsewhere on the avatar puts it at the end.
   */
  const ref = React.useRef<HTMLInputElement>(null);
  return (
    <div
      onMouseDown={(e) => {
        if (e.target === ref.current) return;
        e.preventDefault();
        const el = ref.current;
        if (!el) return;
        el.focus();
        const end = el.value.length;
        el.setSelectionRange(end, end);
      }}
      title="Click to edit initials"
      className={cn(
        base,
        "cursor-text",
        "hover:shadow-[0_0_0_2px_var(--pg-surface),0_0_0_3px_var(--pg-border-strong)] focus-within:shadow-[0_0_0_2px_var(--pg-surface),0_0_0_4px_var(--hr-primary-600)]",
      )}
      style={{ width: SIZE, height: SIZE, background: bg }}
    >
      <input
        ref={ref}
        value={initials}
        aria-label="Avatar initials"
        onChange={(e) => {
          // Two letters max, typed over: a new letter replaces the one after the caret
          // (or the last one at the end), so typing always does something.
          const el = e.target;
          let v = el.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
          let caret = el.selectionStart ?? v.length;
          if (v.length > 2) {
            const drop = caret < v.length ? caret : caret - 2;
            v = (v.slice(0, drop) + v.slice(drop + 1)).slice(0, 2);
            caret = Math.min(caret, 2);
          }
          onInitials(v);
          requestAnimationFrame(() => el.setSelectionRange(caret, caret));
        }}
        onBlur={(e) => {
          if (!e.target.value) onReset?.();
        }}
        className="w-[30px] rounded-none border-b-[1.5px] border-transparent bg-transparent p-0 text-center text-[18px] leading-[22px] font-semibold tracking-[0.04em] text-white uppercase caret-white outline-none focus:border-white"
      />
    </div>
  );
}

/** A small popover under its anchor: fixed, so a card's overflow-hidden doesn't clip it, and in place so it keeps the page's colour tokens. */
function Pop({
  anchor,
  children,
  side = false,
}: {
  /** Beside the anchor (right) instead of under it. */
  side?: boolean;
  anchor: (toggle: () => void, open: boolean) => React.ReactNode;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const pop = React.useRef<HTMLDivElement>(null);
  const { effective } = useTheme();
  const [at, setAt] = React.useState<{ x: number; y: number } | null>(null);
  const place = React.useCallback(() => {
    const r = ref.current?.getBoundingClientRect();
    return r ? (side ? { x: r.right + 16, y: r.top - 4 } : { x: r.left, y: r.bottom + 10 }) : null;
  }, [side]);
  const toggle = () => setAt((cur) => (cur ? null : place()));
  React.useEffect(() => {
    if (!at) return;
    const away = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!pop.current?.contains(n) && !ref.current?.contains(n)) setAt(null);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAt(null);
    // Follows the avatar on scroll instead of closing (a smooth scroll closed it at once).
    const shut = () => setAt(place());
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    window.addEventListener("scroll", shut, true);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
      window.removeEventListener("scroll", shut, true);
    };
  }, [at, place]);
  return (
    <>
      <span ref={ref} className="inline-flex">
        {anchor(toggle, Boolean(at))}
      </span>
      {at
        ? createPortal(
            // Portalled (a transformed ancestor shifts position: fixed), with the page theme so its tokens resolve.
            <div data-page-theme={effective.appTheme} className="contents font-sans">
            <div
              ref={pop}
              role="dialog"
              aria-label="Edit avatar"
              className="motion-tap fixed z-[140] flex flex-col gap-[10px] rounded-[8px] bg-pg-surface p-[12px] shadow-[0_12px_16px_-4px_rgba(16,24,40,0.08),0_4px_6px_-2px_rgba(16,24,40,0.03),inset_0_0_0_1px_var(--pg-border)]"
              style={{ left: at.x, top: at.y }}
            >
              {children}
            </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
