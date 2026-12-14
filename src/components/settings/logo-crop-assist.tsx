"use client";

/**
 * "Crop decides" helpers for LogoCropModal's `assist` mode (Dec 2, 2026).
 *
 * Everything about a logo upload happens inside the crop modal: the
 * guidelines, a plain checklist of what the chosen file gets right, and the
 * "same as your other logo" note. These are the pieces; the modal places them.
 */

import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBrandingOptional } from "@/components/branding/branding-provider";

export type LogoCropAssist = {
  /** Where logo guidelines sit inside the modal. */
  guides: "accordion" | "side" | "popover";
  /** The other slot's current image: the sidebar icon when kind="wide", the full logo when kind="square". Used for the same-logo note. */
  otherSrc?: string;
  /** kind="wide" only: route a square or tall upload to the sidebar icon instead. */
  onUseAsIcon?: (dataUrl: string, fileName: string) => void;
  /** The brand name, for the square-logo preview (header shows the mark next to it). */
  brandName?: string;
};

const n = (v: number) => v.toLocaleString("en-US");

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Corners of the file nearly see-through. SVG always passes. */
export async function hasTransparentCorners(src: string, svg: boolean): Promise<boolean> {
  if (svg) return true;
  const img = await loadImage(src);
  const S = 32;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return false;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, S, S);
  const corners: [number, number][] = [
    [0, 0],
    [S - 1, 0],
    [0, S - 1],
    [S - 1, S - 1],
  ];
  return corners.every(([x, y]) => ctx.getImageData(x, y, 1, 1).data[3] < 10);
}

/**
 * Little empty space around the artwork: the non-transparent bounding box
 * spans at least 85% of the file's width or height.
 */
/**
 * Fill share the visible mark must reach: 85% for a rectangle logo; 60% for a
 * square one, since icons keep a safe margin round the mark (Dec 3, 2026).
 */
export async function isTrimmed(src: string, min = 0.85): Promise<boolean> {
  const img = await loadImage(src);
  const w0 = img.naturalWidth || 300;
  const h0 = img.naturalHeight || 100;
  const k = Math.min(1, 160 / Math.max(w0, h0));
  const W = Math.max(1, Math.round(w0 * k));
  const H = Math.max(1, Math.round(h0 * k));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return true;
  ctx.drawImage(img, 0, 0, W, H);
  const d = ctx.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (d[(y * W + x) * 4 + 3] > 16) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return false;
  return (x1 - x0 + 1) / W >= min || (y1 - y0 + 1) / H >= min;
}

function thumb(img: HTMLImageElement, S: number): Uint8ClampedArray | null {
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const w = img.naturalWidth || S;
  const h = img.naturalHeight || S;
  const k = Math.min(S / w, S / h);
  const dw = w * k;
  const dh = h * k;
  ctx.drawImage(img, (S - dw) / 2, (S - dh) / 2, dw, dh);
  return ctx.getImageData(0, 0, S, S).data;
}

/** Two images look the same at 16 × 16 (contain, centered, transparent). */
export async function looksSame(a: string, b: string): Promise<boolean> {
  const [ia, ib] = await Promise.all([loadImage(a), loadImage(b)]);
  const da = thumb(ia, 16);
  const db = thumb(ib, 16);
  if (!da || !db) return false;
  let sum = 0;
  for (let i = 0; i < da.length; i++) sum += Math.abs(da[i] - db[i]);
  return sum / da.length < 12;
}

/**
 * Logo check, phrased as the guidelines (Dec 2, 2026): before a file is
 * chosen every box is empty and the list reads as guidelines; after, each
 * box ticks when the file meets it.
 */
export function checkItems(
  kind: "wide" | "square",
  fileW: number,
  fileH: number,
  r: { shape: boolean | "tip"; format: boolean | null; size: boolean | "tip"; trim: boolean | null } | null,
): { label: string; ok: CheckState }[] {
  // No file yet: neutral bullets, so the list reads as guidelines, not failures.
  const v = <T,>(x: T) => (r ? x : null);
  return [
    { label: kind === "wide" ? "Rectangular, 3:1 to 6:1" : "Square, 1:1", ok: v<CheckState>(r ? r.shape : false) },
    { label: "SVG or transparent PNG", ok: v(r?.format ?? null) },
    // Square: 560 × 560 px is a recommendation, never a failure (Dec 2, 2026).
    { label: kind === "wide" ? `At least ${n(fileW)} × ${n(fileH)} px` : `${n(fileW)} × ${n(fileH)} px or larger is best`, ok: v<CheckState>(r ? r.size : false) },
    { label: kind === "wide" ? "No extra space around the logo" : "No extra space around the logo", ok: v(r?.trim ?? null) },
  ];
}

export function guidelineItems(kind: "wide" | "square", fileW: number, fileH: number): string[] {
  return kind === "wide"
    ? ["Use a wide logo, about 4:1.", "Use SVG or a transparent PNG.", `At least ${n(fileW)} × ${n(fileH)} px.`, "Trim extra space around the logo."]
    : ["Use a square icon, 1:1.", "Use SVG or a transparent PNG.", `At least ${n(fileW)} × ${n(fileH)} px.`, "Use your symbol, not the full name."];
}

export function GuidelinesList({ kind, fileW, fileH }: { kind: "wide" | "square"; fileW: number; fileH: number }) {
  return (
    <ul className="flex list-disc flex-col gap-[6px] pl-[18px] text-[13px] leading-[18px] text-pg-text marker:text-pg-faint">
      {guidelineItems(kind, fileW, fileH).map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

/** Passed, failed, pending (no file), or "tip": a recommendation this file misses, which is fine. */
export type CheckState = boolean | null | "tip";

export function Checklist({ items }: { items: { label: string; ok: CheckState }[] }) {
  // A missed check, by proto failTone (Dec 14, 2026): yellow cross,
  // yellow warning mark (default), or the original red cross.
  const tone = useBrandingOptional()?.proto.failTone ?? "yellowWarn";
  return (
    <ul aria-label="Logo checks" className="flex flex-col gap-[8px]">
      {items.map(({ label, ok }) => (
        <li key={label} className="flex items-center gap-[8px] text-[13px] leading-[18px] text-pg-text">
          {ok === "tip" ? (
            // A recommendation the file misses, which is fine (Dec 3, 2026): an amber warning mark.
            <span aria-hidden="true" className="flex size-[16px] shrink-0 items-center justify-center rounded-full bg-[var(--hr-warning-500,#f79009)] text-[11px] leading-none font-bold text-white">
              !
            </span>
          ) : ok ? (
            <span aria-hidden="true" className="flex size-[16px] shrink-0 items-center justify-center rounded-full bg-[var(--hr-success-600)] text-white">
              <Check size={11} strokeWidth={3} />
            </span>
          ) : ok === false ? (
            tone === "yellowWarn" ? (
              <span aria-hidden="true" className="flex size-[16px] shrink-0 items-center justify-center rounded-full bg-[var(--hr-warning-500,#f79009)] text-[11px] leading-none font-bold text-white">
                !
              </span>
            ) : (
              // A cross, not an empty box: an empty box reads as a checkbox to click (Dec 2, 2026).
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-[16px] shrink-0 items-center justify-center rounded-full text-white",
                  tone === "red" ? "bg-[var(--hr-error-600,#d92d20)]" : "bg-[var(--hr-warning-500,#f79009)]",
                )}
              >
                <X size={11} strokeWidth={3} />
              </span>
            )
          ) : (
            <span aria-hidden="true" className="flex size-[16px] shrink-0 items-center justify-center">
              <span className="size-[6px] rounded-full bg-pg-faint" />
            </span>
          )}
          <span>
            <span className="sr-only">{ok === "tip" ? "Warning: " : ok ? "Passed: " : ok === null ? "Checking: " : tone === "red" ? "Not yet: " : "Warning: "}</span>
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}
