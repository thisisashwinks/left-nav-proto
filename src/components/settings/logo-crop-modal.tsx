"use client";

/**
 * Crop on upload (proto `logoCrop`, Nov 26, 2026).
 *
 * Upload opens this instead of a file picker: drop or browse a file, then
 * fit it to a frame the exact shape of the sidebar slot it is for. The frame
 * names the size the sidebar draws it at and the file size that stays sharp,
 * and a strip underneath shows the result at real size on the surface it
 * will sit on. Zoom with the slider or the wheel, drag to move. Zooming out
 * past "fit" adds transparent space, which is how a too-tight logo gets air.
 *
 * Apply renders the frame to a PNG at 3× (the icon at 256 px), transparency
 * kept, and hands it back as a data URL.
 */

import * as React from "react";
import { createPortal } from "react-dom";
import { ImageUp, Info, Minus, Plus, Trash2, X } from "lucide-react";
import { useTheme } from "@/components/theme/theme-provider";
import { useBrandingOptional } from "@/components/branding/branding-provider";
import { LOGO_MAX_HEIGHT } from "@/design/branding";
import { cn } from "@/lib/utils";
import { Checklist, checkItems, hasTransparentCorners, isTrimmed, looksSame, type LogoCropAssist } from "./logo-crop-assist";

export type { LogoCropAssist };

const ICON_SHOWN = 32;
const ICON_FILE = 560; // Square logo: at least 560 × 560 px (Dec 2, 2026).
const PAD = 28;
const checker =
  "bg-[conic-gradient(#eaecf0_25%,#fff_0_50%,#eaecf0_0_75%,#fff_0)] [background-size:12px_12px]";

export function LogoCropModal({
  kind,
  round = false,
  surface,
  title,
  onDone,
  onClose,
  initialFile,
  assist,
  note,
  skip,
}: {
  /** One-field flow (Dec 2, 2026): a line over the body saying what this step is for. */
  note?: React.ReactNode;
  /** One-field flow: a secondary footer action, left, that ends the flow without this logo. */
  skip?: { label: string; onClick: () => void };
  /**
   * "Crop decides" mode (Dec 2, 2026): guidelines, a checklist, the
   * square-in-wide choice, and the same-logo note all live in the modal.
   * Undefined = the plain crop modal.
   */
  assist?: LogoCropAssist;
  /** Dropped on the tile: open straight to cropping this file (Nov 26, 2026). */
  initialFile?: File;
  kind: "wide" | "square";
  /** Circle mask for a round sidebar icon. */
  round?: boolean;
  /** The sidebar or rail colour the result is previewed on. */
  surface: string;
  title: string;
  onDone: (dataUrl: string, fileName: string) => void;
  onClose: () => void;
}) {
  const { effective } = useTheme();
  const proto = useBrandingOptional()?.proto;
  const protoWidth = proto?.logoWidth && proto.logoWidth !== "auto" ? Number(proto.logoWidth) : 168;
  const width = protoWidth;

  // What the sidebar draws, in CSS px.
  const shownW = kind === "wide" ? width : ICON_SHOWN;
  const shownH = kind === "wide" ? LOGO_MAX_HEIGHT : ICON_SHOWN;
  const fileW = kind === "wide" ? shownW * 3 : ICON_FILE;
  const fileH = kind === "wide" ? shownH * 3 : ICON_FILE;
  // The frame on screen.
  const frameW = kind === "wide" ? 440 : 220;
  const frameH = Math.round((frameW * shownH) / shownW);

  const [file, setFile] = React.useState<{ src: string; name: string; w: number; h: number; svg: boolean } | null>(null);
  const [zoom, setZoom] = React.useState(1);
  const [off, setOff] = React.useState({ x: 0, y: 0 });
  const [over, setOver] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const drag = React.useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  // Assist mode state.
  // Async check results, keyed by the file they were run on.
  const [transparentFor, setTransparentFor] = React.useState<{ src: string; ok: boolean } | null>(null);
  const [sameFor, setSameFor] = React.useState<{ src: string; other: string; ok: boolean } | null>(null);
  const [trimFor, setTrimFor] = React.useState<{ src: string; ok: boolean } | null>(null);
  const [popOpen, setPopOpen] = React.useState(false);
  const popOpenRef = React.useRef(false);
  React.useEffect(() => {
    popOpenRef.current = popOpen;
  }, [popOpen]);
  const popRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      // The guidelines popover closes before the modal does.
      if (popOpenRef.current) {
        setPopOpen(false);
        return;
      }
      onClose();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const read = (f: File | undefined) => {
    if (!f || !f.type.startsWith("image/")) return;
    const r = new FileReader();
    r.onload = () => {
      const src = String(r.result);
      const img = new Image();
      img.onload = () => {
        const svg = f.type === "image/svg+xml" || /\.svg$/i.test(f.name);
        setFile({ src, name: f.name, w: img.naturalWidth || 300, h: img.naturalHeight || 100, svg });
        setZoom(1);
        setOff({ x: 0, y: 0 });
      };
      img.src = src;
    };
    r.readAsDataURL(f);
  };

  // A file dropped on the tile skips the drop zone.
  const first = React.useRef(initialFile);
  React.useEffect(() => {
    const f = first.current;
    first.current = undefined;
    if (f) read(f);
  }, []);

  // "Fit": the whole file inside the frame.
  const base = file ? Math.min(frameW / file.w, frameH / file.h) : 1;
  const dispW = file ? file.w * base * zoom : 0;
  const dispH = file ? file.h * base * zoom : 0;
  const tooSmall = file ? (kind === "wide" ? file.w < fileW / 2 || file.h < fileH / 2 : file.w < fileW || file.h < fileH) : false;

  // Assist: transparency and same-logo checks run per chosen file.
  React.useEffect(() => {
    if (!assist || !file) return;
    let live = true;
    const src = file.src;
    hasTransparentCorners(src, file.svg).then(
      (ok) => live && setTransparentFor({ src, ok }),
      () => live && setTransparentFor({ src, ok: false }),
    );
    isTrimmed(src, kind === "square" ? 0.6 : 0.85).then(
      (ok) => live && setTrimFor({ src, ok }),
      () => live && setTrimFor({ src, ok: true }),
    );
    const other = assist.otherSrc;
    if (other) {
      looksSame(src, other).then(
        (ok) => live && setSameFor({ src, other, ok }),
        () => undefined,
      );
    }
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assist?.otherSrc, file]);

  // Assist: the popover closes on an outside click.
  React.useEffect(() => {
    if (!popOpen) return;
    const onDown = (e: PointerEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) setPopOpen(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [popOpen]);

  const transparent = file && transparentFor?.src === file.src ? transparentFor.ok : null;
  const same = !!(file && assist?.otherSrc && sameFor?.src === file.src && sameFor.other === assist.otherSrc && sameFor.ok);
  const aspect = file ? file.w / file.h : 0;
  const trimmed = file && trimFor?.src === file.src ? trimFor.ok : null;
  // Logo check, phrased as the guidelines (Dec 2, 2026). Empty boxes before a file.
  const checks = checkItems(
    kind,
    fileW,
    fileH,
    file
      ? {
          // 3:1 to 6:1 fits the 168 × 28 sidebar slot (Dec 2, 2026).
          // Rectangle: 3:1 up to the slot's own ratio passes (540 × 84 is 6.4:1); any other
          // rectangular file is a warning, not a failure; square or tall fails (Dec 3, 2026).
          shape:
            kind === "wide"
              ? aspect >= 3 && aspect <= Math.max(6, fileW / fileH + 0.05)
                ? true
                : aspect >= 1.4
                  ? "tip"
                  : false
              : aspect >= 0.8 && aspect <= 1.25,
          format: file.svg ? true : transparent,
          // Square: under 560 × 560 px is fine — a neutral bullet, not a cross.
          size: file.svg || !tooSmall ? true : kind === "square" ? "tip" : false,
          trim: trimmed,
        }
      : null,
  );
  // Any failed check: a red dashed border round the crop stage too (Dec 2, 2026).
  const failed = !!(assist && file && checks.some((c) => c.ok === false));
  // Yellow unless proto failTone is red: a missed check never blocks Save (Dec 14, 2026).
  const failInk =
    (proto?.failTone ?? "yellowWarn") === "red"
      ? "var(--hr-error-500,#f04438)"
      : "var(--hr-warning-500,#f79009)";
  const canDelete = !!(assist && proto?.cropDelete);
  // Simplified (proto squareCallout "simple", Dec 4, 2026, default): no Keep / Use choice — Save logo saves it as the rectangle logo.
  const squareInWide = !!(assist?.onUseAsIcon && kind === "wide" && file && aspect < 1.4) && proto?.squareCallout !== "simple";
  /*
   * Square-in-rectangle layout (proto squareCallout, Dec 3, 2026):
   *  none    no callout; both buttons on the footer's right (default)
   *  inline  the callout holds "Use as square logo"; "Keep as rectangle logo" on the footer's right
   *  footer  the callout, "Keep" quiet on the footer's left, "Use" on its right
   */
  const calloutMode = proto?.squareCallout ?? "none";
  const useAsSquare = () => {
    if (!file) return;
    assist?.onUseAsIcon?.(file.src, file.name);
    onClose();
  };
  const primaryBtn = "motion-tap h-[36px] shrink-0 rounded-[8px] bg-[var(--hr-primary-600)] px-[14px] text-[14px] font-medium text-white hover:bg-[var(--hr-primary-700)]";
  const secondaryBtn = "motion-tap h-[36px] shrink-0 rounded-[8px] bg-pg-surface px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg";
  const guides = assist?.guides;

  const apply = () => {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = fileW;
      c.height = fileH;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const f = fileW / frameW;
      if (round) {
        ctx.beginPath();
        ctx.arc(fileW / 2, fileH / 2, fileW / 2, 0, Math.PI * 2);
        ctx.clip();
      }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        img,
        fileW / 2 + (off.x - dispW / 2) * f,
        fileH / 2 + (off.y - dispH / 2) * f,
        dispW * f,
        dispH * f,
      );
      onDone(c.toDataURL("image/png"), file.name);
    };
    img.src = file.src;
  };

  const placed = (scale: number): React.CSSProperties => ({
    position: "absolute",
    left: "50%",
    top: "50%",
    width: dispW * scale,
    height: dispH * scale,
    transform: `translate(calc(-50% + ${off.x * scale}px), calc(-50% + ${off.y * scale}px))`,
    maxWidth: "none",
    userSelect: "none",
    pointerEvents: "none",
  });

  return createPortal(
    <div data-page-theme={effective.appTheme} className="fixed inset-0 z-[130] flex items-center justify-center p-[16px] font-sans">
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="absolute inset-0 cursor-default bg-[#101828b3]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "motion-panel-in relative flex max-h-full max-w-full flex-col rounded-[8px] bg-pg-surface shadow-[0_20px_24px_-4px_rgba(16,24,40,0.08),0_8px_8px_-4px_rgba(16,24,40,0.03)]",
          // The popover hangs below the header, so it can't be clipped.
          guides === "popover" ? "overflow-visible" : "overflow-hidden",
          guides === "side" ? "w-[820px]" : "w-[560px]",
        )}
      >
        <header className="flex items-center gap-[10px] px-[16px] pt-[12px] pb-[4px]">
          {guides === "popover" ? (
            <div className="flex min-w-0 flex-1 items-center gap-[4px]">
              <h2 className="min-w-0 truncate text-[16px] leading-[22px] font-semibold text-pg-heading">{title}</h2>
              <div ref={popRef} className="relative">
                <button
                  type="button"
                  aria-label="Logo check"
                  aria-expanded={popOpen}
                  onClick={() => setPopOpen((o) => !o)}
                  className={cn(
                    "motion-tap flex size-[24px] items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg-row-border hover:text-pg-heading",
                    popOpen && "bg-pg-row-border text-pg-heading",
                  )}
                >
                  <Info size={16} aria-hidden="true" />
                </button>
                {popOpen ? (
                  <div
                    role="dialog"
                    aria-label="Logo check"
                    className="absolute top-[calc(100%+6px)] left-0 z-10 flex w-[260px] flex-col gap-[8px] rounded-[8px] bg-white p-[12px] shadow-[0_20px_24px_-4px_rgba(16,24,40,0.08),0_8px_8px_-4px_rgba(16,24,40,0.03),0_0_0_1px_var(--pg-border)]"
                  >
                    <span className="text-[14px] leading-[20px] font-semibold text-pg-heading">Logo check</span>
                    <Checklist items={checks} />
                  </div>
                ) : null}
              </div>
            </div>
          ) : (
            <h2 className="min-w-0 flex-1 text-[16px] leading-[22px] font-semibold text-pg-heading">{title}</h2>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="motion-tap flex size-[24px] items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg-row-border hover:text-pg-heading"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        {note ? (
          <div className="px-[16px] pt-[8px]">
            <p className="rounded-[8px] bg-[var(--hr-primary-50)] px-[12px] py-[8px] text-[13px] leading-[18px] text-pg-text">{note}</p>
          </div>
        ) : null}
        <div className={cn("flex min-h-0 flex-col overflow-y-auto", guides === "side" && "md:flex-row")}>
        <div className={cn("flex flex-col gap-[12px] px-[16px] pt-[8px] pb-[16px]", guides === "side" ? "min-w-0 flex-1" : "min-h-0")}>
          {/* Target size lives on the frame's corner label (Nov 26, 2026). */}
          {!file ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(false);
                read(e.dataTransfer.files[0]);
              }}
              className={cn(
                "flex h-[200px] flex-col items-center justify-center gap-[8px] rounded-[8px] border border-dashed border-pg-border-strong bg-pg text-center",
                over && "border-solid border-[var(--hr-primary-600)] bg-[var(--hr-primary-50)]",
              )}
            >
              <ImageUp size={24} aria-hidden="true" className="text-pg-faint" />
              <p className="text-[14px] leading-[20px] text-pg-text">
                Drag and drop your {kind === "wide" ? "logo" : "icon"}, or{" "}
                <button type="button" onClick={() => inputRef.current?.click()} className="font-semibold text-[var(--hr-primary-600)] hover:underline">
                  browse
                </button>
              </p>
              <p className="text-[13px] leading-[18px] text-pg-muted">SVG or transparent PNG · Max 2.5 MB</p>
            </div>
          ) : (
            <>
              {/* Stage: the frame, with the rest of the file dimmed around it. */}
              <div
                className={cn(
                  "group/stage relative mx-auto touch-none overflow-hidden rounded-[8px] select-none",
                  checker,
                  "cursor-grab active:cursor-grabbing",
                  // Inside the stage edge (default) or outside it (proto failBorder, Dec 2, 2026).
                  // Outside: round the whole stage (proto failBorder "outside").
                  failed && proto?.failBorder === "outside" && "outline-2 outline-offset-[3px] outline-dashed outline-[var(--fail-ink)]",
                )}
                style={{ width: frameW + PAD * 2, height: frameH + PAD * 2, maxWidth: "100%", "--fail-ink": failInk } as React.CSSProperties}
                onPointerDown={(e) => {
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  drag.current = { x: e.clientX, y: e.clientY, ox: off.x, oy: off.y };
                }}
                onPointerMove={(e) => {
                  const d = drag.current;
                  if (!d) return;
                  setOff({ x: d.ox + e.clientX - d.x, y: d.oy + e.clientY - d.y });
                }}
                onPointerUp={() => (drag.current = null)}
                onWheel={(e) => setZoom((z) => Math.min(5, Math.max(0.4, z * (e.deltaY > 0 ? 0.92 : 1.08))))}
                aria-label="Drag to move. Scroll or use the slider to zoom."
              >
                <img src={file.src} alt="" draggable={false} style={placed(1)} />
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute border-2 border-dashed",
                    // Inside (default, Dec 3, 2026): the crop frame itself turns red when a check fails.
                    failed && proto?.failBorder !== "outside" ? "border-[var(--fail-ink)]" : "border-white",
                    round && "rounded-full",
                  )}
                  style={{
                    left: PAD,
                    top: PAD,
                    width: frameW,
                    height: frameH,
                    boxShadow: "0 0 0 9999px rgba(16,24,40,0.55)",
                    outline: "1px solid rgba(16,24,40,0.35)",
                  }}
                />
                {/* Replace on hover; no second modal, the file just swaps (Dec 2, 2026). */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover/stage:opacity-100 group-focus-within/stage:opacity-100">
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => inputRef.current?.click()}
                    className="motion-tap pointer-events-auto h-[32px] rounded-[8px] bg-white px-[12px] text-[13px] font-medium text-[#101828] shadow-[0_4px_6px_-2px_rgba(16,24,40,0.12),0_0_0_1px_rgba(16,24,40,0.08)] hover:bg-[#f9fafb]"
                  >
                    Replace
                  </button>
                </div>
                {canDelete ? (
                  <button
                    type="button"
                    aria-label="Delete logo"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => setFile(null)}
                    className="motion-tap absolute top-[8px] right-[8px] flex size-[28px] items-center justify-center rounded-[6px] bg-white text-[#475467] opacity-0 shadow-[0_0_0_1px_rgba(16,24,40,0.08)] transition-opacity group-hover/stage:opacity-100 focus-visible:opacity-100 hover:text-[#d92d20]"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                ) : null}
                <span className="pointer-events-none absolute right-[8px] bottom-[6px] rounded-[4px] bg-[#101828cc] px-[6px] py-[1px] text-[11px] leading-[16px] font-medium text-white tabular-nums">
                  {fileW} × {fileH}
                </span>
              </div>

              <div className="flex items-center gap-[10px]">
                <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.4, z / 1.15))} className="motion-tap flex size-[28px] items-center justify-center rounded-[6px] text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg">
                  <Minus size={14} aria-hidden="true" />
                </button>
                <input
                  type="range"
                  min={0.4}
                  max={5}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  aria-label="Zoom"
                  className="min-w-0 flex-1 accent-[var(--hr-primary-600)]"
                />
                <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(5, z * 1.15))} className="motion-tap flex size-[28px] items-center justify-center rounded-[6px] text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg">
                  <Plus size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setOff({ x: 0, y: 0 });
                  }}
                  className="motion-tap h-[28px] rounded-[6px] px-[10px] text-[13px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg"
                >
                  Fit
                </button>
              </div>

              {/* The result at real size, on the surface it will sit on. Not in the Upload modal version (Dec 2, 2026). */}
              {assist ? null : (
              <div className="flex flex-wrap items-center gap-[12px]">
                <span className="text-[13px] leading-[18px] text-pg-muted">In the {kind === "wide" ? "sidebar" : "rail"}</span>
                <div className="flex items-center rounded-[8px] px-[12px] py-[10px] shadow-[inset_0_0_0_1px_var(--pg-border)]" style={{ background: surface }}>
                  <div className={cn("relative overflow-hidden", round && "rounded-full")} style={{ width: shownW, height: shownH }}>
                    <img src={file.src} alt="" draggable={false} style={placed(shownW / frameW)} />
                  </div>
                </div>
              </div>
              )}
              {assist ? null : tooSmall ? (
                <p className="text-[13px] leading-[18px] text-[var(--hr-warning-700,#b54708)]">
                  This file is {file.w} × {file.h} px. It may look soft; {fileW} × {fileH} px or larger is best.
                </p>
              ) : null}
              {/* Same-logo note removed (Dec 3, 2026): not needed. */}
            </>
          )}
          {guides === "accordion" ? (
            <div className="flex flex-col gap-[8px]">
              <span className="text-[14px] leading-[20px] font-semibold text-pg-heading">Logo check</span>
              <Checklist items={checks} />
            </div>
          ) : null}
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => read(e.target.files?.[0])} />
        </div>
        {guides === "side" ? (
          <aside className="flex shrink-0 flex-col gap-[8px] bg-pg p-[16px] shadow-[inset_0_1px_0_0_var(--pg-border)] md:w-[280px] md:shadow-[inset_1px_0_0_0_var(--pg-border)]">
            <span className="text-[14px] leading-[20px] font-semibold text-pg-heading">Logo check</span>
            <Checklist items={checks} />
          </aside>
        ) : null}
        </div>

        {/* Square logo in the full logo slot: full width under both columns; the choice lives in the footer (Dec 2, 2026). */}
        {/*
          Square logo in the rectangle slot (Dec 3, 2026): one recommendation,
          and a picture of what it does — the mark next to the agency name, as
          the sidebar header draws it — instead of an either/or to decode.
        */}
        {squareInWide && file && calloutMode !== "none" ? (
          <div className="px-[16px] pb-[16px]">
            <div className="flex flex-wrap items-center gap-x-[24px] gap-y-[12px] rounded-[8px] bg-[var(--hr-primary-50)] p-[12px]">
              <div className="flex min-w-[240px] flex-1 flex-col gap-[2px]">
                <span className="text-[14px] leading-[20px] font-semibold text-pg-heading">Use this as your square logo</span>
                <span className="text-[13px] leading-[18px] text-pg-text">
                  You uploaded a square logo, and doesn't fit right in the sidebar.
                </span>
              </div>
              {/* <div className="flex items-center gap-[8px] rounded-[8px] bg-white px-[12px] py-[8px] shadow-[inset_0_0_0_1px_var(--pg-border)]">
                <img src={file.src} alt="" className="size-[28px] rounded-[6px] object-contain" />
                <span className="max-w-[180px] truncate text-[14px] leading-[20px] font-semibold text-[#101828]">
                  {assist?.brandName?.trim() || "Your agency"}
                </span>
              </div> */}
              {calloutMode === "inline" ? (
                <button type="button" onClick={useAsSquare} className={primaryBtn}>
                  Use as square logo
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        <footer className="flex justify-end gap-[12px] px-[16px] py-[12px] shadow-[inset_0_1px_0_0_var(--pg-border)]">
          {skip ? (
            <button
              type="button"
              onClick={skip.onClick}
              className="motion-tap mr-auto h-[36px] rounded-[8px] px-[4px] text-[14px] font-medium text-pg-muted hover:text-pg-heading"
            >
              {skip.label}
            </button>
          ) : null}
          {/* Upload modal: no Cancel; closing the modal cancels (Dec 2, 2026). */}
          {assist ? null : (
            <button
              type="button"
              onClick={onClose}
              className="motion-tap h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg"
            >
              Cancel
            </button>
          )}
          {squareInWide && file ? (
            calloutMode === "footer" ? (
              <>
                {/* The way out stays, but quiet: left, text only. */}
                <button
                  type="button"
                  onClick={apply}
                  className="motion-tap mr-auto h-[36px] rounded-[8px] px-[4px] text-[14px] font-medium text-pg-muted hover:text-pg-heading"
                >
                  Keep as rectangle logo
                </button>
                <button type="button" onClick={useAsSquare} className={primaryBtn}>
                  Use as square logo
                </button>
              </>
            ) : calloutMode === "inline" ? (
              <button type="button" onClick={apply} className={secondaryBtn}>
                Keep as rectangle logo
              </button>
            ) : (
              <>
                <button type="button" onClick={apply} className={secondaryBtn}>
                  Keep as rectangle logo
                </button>
                <button type="button" onClick={useAsSquare} className={primaryBtn}>
                  Use as square logo
                </button>
              </>
            )
          ) : null}
          {squareInWide ? null : (
            <button
              type="button"
              disabled={!file}
              onClick={apply}
              className="motion-tap h-[36px] rounded-[8px] bg-[var(--hr-primary-600)] px-[14px] text-[14px] font-medium text-white hover:bg-[var(--hr-primary-700)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {assist ? "Save logo" : "Apply"}
            </button>
          )}
        </footer>
      </div>
    </div>,
    document.body,
  );
}
