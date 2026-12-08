"use client";

/**
 * Font canvas (/fonts/canvas, Dec 8, 2026): every candidate font as two real
 * screenshots of the navigation (at rest, and with the CRM flyout open) laid
 * out on a Figma-like board. Drag to pan, scroll to move, Ctrl/⌘ + scroll or
 * the toolbar to zoom, double-click a font to zoom to it. Today's 8 fonts
 * first; more families open under "Show more font families" (closed by
 * default).
 */

import * as React from "react";
import { Maximize, Minus, Plus } from "lucide-react";
import type { BrandFont } from "@/design/branding";
import { cn } from "@/lib/utils";
import { MORE, NOTES, TODAY, byId, useGoogleFonts } from "./font-picks-panel";

const FW = 600; // frame width, world px (screenshots are 2x)
const FH = 868;
const PAIR_GAP = 40;
const GW = FW * 2 + PAIR_GAP; // one font's group
const LABEL_H = 110; // font name + note above the frames
const GH = LABEL_H + FH;
const COL_GAP = 160;
const ROW_GAP = 160;
const SECTION_H = 150; // section title band
const COLS = 4;

interface Group {
  font: BrandFont;
  x: number;
  y: number;
}
interface Section {
  title: string;
  hint: string;
  y: number;
}

function layout(more: boolean) {
  const groups: Group[] = [];
  const sections: Section[] = [];
  let y = 0;
  const place = (title: string, hint: string, fonts: BrandFont[], cols: number) => {
    sections.push({ title, hint, y });
    y += SECTION_H;
    fonts.forEach((font, i) => {
      groups.push({ font, x: (i % cols) * (GW + COL_GAP), y: y + Math.floor(i / cols) * (GH + ROW_GAP) });
    });
    y += Math.ceil(fonts.length / cols) * (GH + ROW_GAP) + 80;
  };
  place("In the dropdown today", "8 fonts. Inter is the platform default.", TODAY, COLS);
  const moreAt = y;
  if (more) {
    for (const g of MORE) place(g.label, g.hint, g.ids.map(byId).filter(Boolean) as BrandFont[], COLS);
  }
  const width = COLS * GW + (COLS - 1) * COL_GAP;
  return { groups, sections, moreAt, width, height: more ? y : moreAt + 200 };
}

export function FontCanvas() {
  useGoogleFonts();
  const [more, setMore] = React.useState(false);
  const [view, setView] = React.useState({ x: 40, y: 80, z: 0.2 });
  const ref = React.useRef<HTMLDivElement>(null);
  const L = React.useMemo(() => layout(more), [more]);


  /** Fit a world rectangle into the viewport (below the toolbar). */
  const fitTo = React.useCallback((r: { x: number; y: number; w: number; h: number }, pad = 60) => {
    const el = ref.current;
    if (!el) return;
    const vw = el.clientWidth, vh = el.clientHeight - 64;
    const z = Math.min((vw - pad * 2) / r.w, (vh - pad * 2) / r.h, 2);
    setView({ z, x: (vw - r.w * z) / 2 - r.x * z, y: 64 + (vh - r.h * z) / 2 - r.y * z });
  }, []);
  /** Fit the width; when the board is taller than the screen, start at its top. */
  const fitAll = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const pad = 60, vw = el.clientWidth, vh = el.clientHeight - 64;
    const z = Math.min((vw - pad * 2) / L.width, 1);
    const h = L.height * z;
    setView({ z, x: (vw - L.width * z) / 2, y: 64 + (h + pad * 2 <= vh ? (vh - h) / 2 : pad) });
  }, [L.width, L.height]);
  React.useEffect(() => {
    fitAll();
    // Fit once on load and when the content grows.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [more]);

  const zoomAt = (factor: number, cx?: number, cy?: number) =>
    setView((v) => {
      const el = ref.current;
      const px = cx ?? (el ? el.clientWidth / 2 : 0);
      const py = cy ?? (el ? el.clientHeight / 2 : 0);
      const z = Math.min(4, Math.max(0.04, v.z * factor));
      const k = z / v.z;
      return { z, x: px - (px - v.x) * k, y: py - (py - v.y) * k };
    });

  // Wheel: pan, or zoom with Ctrl/⌘ (also what a trackpad pinch sends).
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
      else setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Keys: + / - zoom, Shift+1 or 0 fit.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      if (e.key === "+" || e.key === "=") zoomAt(1.25);
      else if (e.key === "-") zoomAt(0.8);
      else if (e.key === "0" || e.key === "!") fitAll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fitAll]);

  // Drag to pan.
  const drag = React.useRef<{ x: number; y: number; vx: number; vy: number; on: boolean } | null>(null);
  const [grabbing, setGrabbing] = React.useState(false);

  return (
    <div
      ref={ref}
      className={cn("fixed inset-0 z-[50] overflow-hidden bg-[#e9ebef] font-sans select-none", grabbing ? "cursor-grabbing" : "cursor-grab")}
      style={{
        backgroundImage: "radial-gradient(circle, rgba(16,24,40,0.14) 1px, transparent 1.2px)",
        backgroundSize: `${24 * view.z * 4}px ${24 * view.z * 4}px`,
        backgroundPosition: `${view.x}px ${view.y}px`,
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button, a")) return;
        drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, on: false };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        // Only a real move starts a drag, so clicks and double-clicks still reach the board.
        if (!d.on) {
          if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
          d.on = true;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          setGrabbing(true);
        }
        setView((v) => ({ ...v, x: d.vx + e.clientX - d.x, y: d.vy + e.clientY - d.y }));
      }}
      onPointerUp={() => {
        drag.current = null;
        setGrabbing(false);
      }}
    >
      {/* The board. */}
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})`, width: L.width, height: L.height }}
      >
        {L.sections.map((s) => (
          <div key={s.title} className="absolute left-0" style={{ top: s.y, width: L.width }}>
            <h2 className="leading-[1.1] font-semibold tracking-[-0.01em] text-[#101828]" style={{ fontSize: Math.max(72, 20 / view.z) }}>{s.title}</h2>
            {view.z >= 0.2 ? <p className="mt-[4px] text-[32px] leading-[40px] text-[#667085]">{s.hint}</p> : null}
          </div>
        ))}
        {L.groups.map((g) => {
          return (
            <div
              key={g.font.id}
              className="absolute"
              style={{ left: g.x, top: g.y, width: GW, height: GH }}
              onDoubleClick={() => fitTo({ x: g.x, y: g.y, w: GW, h: GH }, 32)}
            >
              <div className="flex items-end gap-[20px]" style={{ height: LABEL_H, paddingBottom: 28 }}>
                <div className="min-w-0 flex-1">
                  {/* At least 15px on screen, growing up into the gap above when zoomed far out. */}
                  <p className="leading-[1.15] font-semibold whitespace-nowrap text-[#101828]" style={{ fontFamily: g.font.stack, fontSize: Math.max(44, 15 / view.z) }}>
                    {g.font.label}
                    {g.font.id === "inter" ? <span className="font-normal text-[#667085]"> - Default</span> : null}
                  </p>
                  {view.z >= 0.3 ? <p className="text-[24px] leading-[32px] text-[#667085]">{NOTES[g.font.id]}</p> : null}
                </div>
              </div>
              <div className="flex" style={{ gap: PAIR_GAP }}>
                {(["nav", "flyout"] as const).map((k) => (
                  <figure key={k} className="relative m-0" style={{ width: FW, height: FH }}>
                    {/* Figma-style frame name, kept the same size on screen at any zoom. */}
                    <figcaption
                      hidden={view.z < 0.35}
                      className="absolute left-0 whitespace-nowrap text-[#667085]"
                      style={{ bottom: "100%", fontSize: 12 / view.z, lineHeight: 1.4, marginBottom: 4 / view.z }}
                    >
                      {g.font.label} / {k === "nav" ? "Sidebar" : "CRM flyout"}
                    </figcaption>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/font-canvas/${g.font.id}-${k}.png`}
                      alt={`The navigation in ${g.font.label}${k === "flyout" ? " with the CRM flyout open" : ""}`}
                      width={FW}
                      height={FH}
                      draggable={false}
                      className="block size-full rounded-[8px] bg-white shadow-[0_12px_16px_-4px_rgba(16,24,40,0.08),0_4px_6px_-2px_rgba(16,24,40,0.03),0_0_0_1px_rgba(16,24,40,0.08)]"
                    />
                  </figure>
                ))}
              </div>
            </div>
          );
        })}
        {!more ? (
          <div className="absolute left-0 flex justify-center" style={{ top: L.moreAt, width: L.width }}>
            <button
              type="button"
              onClick={() => setMore(true)}
              className="h-[96px] rounded-[20px] bg-white px-[48px] text-[36px] font-medium text-[#155eef] shadow-[0_12px_16px_-4px_rgba(16,24,40,0.08),0_0_0_2px_#d0d5dd] hover:bg-[#eff4ff]"
            >
              Show more font families
            </button>
          </div>
        ) : null}
      </div>

      {/* Toolbar. */}
      <div className="absolute inset-x-0 top-0 flex h-[56px] items-center gap-[12px] border-b border-[#e4e7ec] bg-white px-[16px] shadow-[0_1px_2px_rgba(16,24,40,0.05)]" onPointerDown={(e) => e.stopPropagation()}>
        <span className="text-[16px] font-semibold text-[#101828]">Font picks</span>
        <div className="flex rounded-[8px] bg-[#f2f4f7] p-[2px] text-[13px] font-medium">
          <a href="/fonts" className="flex h-[28px] items-center rounded-[6px] px-[12px] text-[#667085] hover:text-[#101828]">
            Interactive
          </a>
          <span aria-current="page" className="flex h-[28px] items-center rounded-[6px] bg-white px-[12px] text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.08)]">
            Canvas
          </span>
        </div>
        <span className="hidden text-[13px] text-[#667085] md:inline">Drag to move · Ctrl or ⌘ + scroll to zoom · Double-click a font to zoom in</span>
        <span className="flex-1" />
        <button
          type="button"
          aria-expanded={more}
          onClick={() => setMore((m) => !m)}
          className="h-[32px] rounded-[8px] px-[12px] text-[13px] font-medium text-[#155eef] hover:bg-[#eff4ff]"
        >
          {more ? "Hide more font families" : "Show more font families"}
        </button>
        <div className="flex items-center rounded-[8px] shadow-[inset_0_0_0_1px_#d0d5dd]">
          <button type="button" aria-label="Zoom out" onClick={() => zoomAt(0.8)} className="flex size-[32px] items-center justify-center text-[#344054] hover:bg-[#f9fafb]">
            <Minus size={15} aria-hidden="true" />
          </button>
          <span className="w-[48px] text-center text-[13px] text-[#344054] tabular-nums">{Math.round(view.z * 100)}%</span>
          <button type="button" aria-label="Zoom in" onClick={() => zoomAt(1.25)} className="flex size-[32px] items-center justify-center text-[#344054] hover:bg-[#f9fafb]">
            <Plus size={15} aria-hidden="true" />
          </button>
        </div>
        <button type="button" onClick={fitAll} className="flex h-[32px] items-center gap-[6px] rounded-[8px] px-[10px] text-[13px] font-medium text-[#344054] shadow-[inset_0_0_0_1px_#d0d5dd] hover:bg-[#f9fafb]">
          <Maximize size={14} aria-hidden="true" />
          Fit
        </button>
      </div>
    </div>
  );
}
