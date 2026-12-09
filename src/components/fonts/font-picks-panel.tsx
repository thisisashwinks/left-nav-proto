"use client";

/**
 * Font picks (/fonts, Dec 8, 2026): a floating panel over the full prototype.
 * Click a font and the real navigation (rail, sidebar, top bar, L2 flyouts)
 * switches to it, so the team can judge each one in use and pick the
 * fonts the theme dropdown should offer. Today's 8 come first; more families
 * (geometric, humanist, serif, rounded) open under a button.
 *
 * Writes `data-font-preview` and `--fp-font` on <html>; branding.css does the
 * rest ("Font picks"). Removed again when the panel unmounts.
 */

import * as React from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Minus, Type } from "lucide-react";
import { BRAND_FONTS, type BrandFont } from "@/design/branding";
import { cn } from "@/lib/utils";

export const NOTES: Record<string, string> = {
  inter: "Platform default. Designed for screens.",
  system: "Each person's device font, so it looks different on Mac and Windows.",
  roboto: "Android and Google. Neutral and compact.",
  "open-sans": "Humanist, open shapes. Very readable.",
  lato: "Warm, slightly rounded. 2 weights only.",
  poppins: "Geometric and wide. Long labels cut off sooner.",
  montserrat: "Geometric and wide, strong brand feel.",
  merriweather: "The only serif today. Large and heavy for a nav.",
  outfit: "Compact geometric. Modern SaaS feel.",
  urbanist: "Light and airy. Can feel thin at 13px.",
  "plus-jakarta-sans": "Geometric with a friendly touch.",
  "source-sans-3": "Narrow and readable. Fits long labels.",
  "ibm-plex-sans": "Technical and precise.",
  "work-sans": "Plain and sturdy, slightly wide.",
  lora: "Soft, readable serif.",
  "source-serif-4": "Calm serif, pairs with Source Sans.",
  "libre-baskerville": "Classic and wide. Formal brands only.",
  nunito: "Rounded ends, friendly.",
  quicksand: "Very soft and light.",
  "varela-round": "Rounded, 1 weight only.",
};

export const MORE: { label: string; hint: string; ids: string[] }[] = [
  { label: "Geometric", hint: "Circles and straight lines. Modern, a little wider.", ids: ["outfit", "urbanist", "plus-jakarta-sans"] },
  { label: "Humanist", hint: "Shaped like handwriting. Warm and readable.", ids: ["source-sans-3", "ibm-plex-sans", "work-sans"] },
  { label: "Serif", hint: "Editorial or formal. Rare in navigation.", ids: ["lora", "source-serif-4", "libre-baskerville"] },
  { label: "Rounded", hint: "Soft ends. Friendly and casual.", ids: ["nunito", "quicksand", "varela-round"] },
];

export const byId = (id: string) => BRAND_FONTS.find((f) => f.id === id);
// The list as it was when the team reviewed it (Dec 8, 2026); pinned so the board doesn't shift.
const REVIEWED_IDS = ["inter", "system", "roboto", "open-sans", "lato", "poppins", "montserrat", "merriweather"];
export const TODAY = REVIEWED_IDS.map(byId).filter(Boolean) as BrandFont[];
const ALL = [...TODAY, ...(MORE.flatMap((g) => g.ids.map(byId)).filter(Boolean) as BrandFont[])];

/** One stylesheet for every candidate, so switching is instant. */
export function useGoogleFonts() {
  React.useEffect(() => {
    const families = ALL.map((f) => f.google).filter(Boolean) as string[];
    if (!families.length || document.querySelector("link[data-font-picks-css]")) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join("&")}&display=swap`;
    link.setAttribute("data-font-picks-css", "");
    document.head.appendChild(link);
  }, []);
}

export function FontPicksPanel() {
  useGoogleFonts();
  const [active, setActive] = React.useState("inter");
  const [scope, setScope] = React.useState<"nav" | "app">("nav");
  const [more, setMore] = React.useState(false);
  const [min, setMin] = React.useState(false);

  // Apply to <html>.
  React.useEffect(() => {
    const root = document.documentElement;
    const f = byId(active);
    if (!f) return;
    root.dataset.fontPreview = scope;
    root.style.setProperty("--fp-font", f.stack);
    return () => {
      delete root.dataset.fontPreview;
      root.style.removeProperty("--fp-font");
    };
  }, [active, scope]);

  // The list in view, for Previous / Next.
  const order = more ? ALL : TODAY;
  const step = (d: 1 | -1) => {
    const i = order.findIndex((f) => f.id === active);
    setActive(order[(i + d + order.length) % order.length]!.id);
  };
  const activeFont = byId(active);

  const row = (f: BrandFont) => {
    const on = f.id === active;
    return (
      <div key={f.id} className={cn("flex items-center rounded-[8px]", on ? "bg-[#eff4ff]" : "hover:bg-[#f2f4f7]")}>
        <button
          type="button"
          role="radio"
          aria-checked={on}
          data-font-id={f.id}
          onClick={() => setActive(f.id)}
          className="flex min-w-0 flex-1 flex-col items-start rounded-[8px] px-[10px] py-[6px] text-left outline-none focus-visible:ring-2 focus-visible:ring-[#155eef]"
        >
          <span data-font-sample="" className={cn("truncate text-[15px] leading-[20px]", on ? "font-semibold text-[#155eef]" : "text-[#101828]")} style={{ fontFamily: f.stack }}>
            {f.label}
            {f.id === "inter" ? <span className="font-normal text-[#667085]"> - Default</span> : null}
          </span>
          <span className="text-[12px] leading-[16px] text-[#667085]">{NOTES[f.id]}</span>
        </button>
      </div>
    );
  };

  if (min) {
    return (
      <button
        type="button"
        data-font-picks=""
        onClick={() => setMin(false)}
        className="fixed bottom-[20px] left-1/2 z-[9500] flex h-[40px] -translate-x-1/2 items-center gap-[8px] rounded-full bg-[#101828] px-[16px] text-[14px] font-medium text-white shadow-[0_12px_16px_-4px_rgba(16,24,40,0.2)]"
      >
        <Type size={16} aria-hidden="true" />
        Font: {activeFont?.label}
        <ChevronDown size={16} aria-hidden="true" className="rotate-180" />
      </button>
    );
  }

  return (
    <section
      data-font-picks=""
      aria-label="Font picks"
      className="fixed bottom-[20px] left-1/2 z-[9500] flex max-h-[min(640px,calc(100dvh-120px))] w-[340px] -translate-x-1/2 flex-col overflow-hidden rounded-[12px] bg-white text-[#101828] shadow-[0_20px_24px_-4px_rgba(16,24,40,0.12),0_8px_8px_-4px_rgba(16,24,40,0.04),0_0_0_1px_#e4e7ec] sm:left-auto sm:right-[72px] sm:translate-x-0"
    >
      <header className="flex items-center gap-[6px] border-b border-[#e4e7ec] px-[14px] pt-[12px] pb-[10px]">
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] leading-[22px] font-semibold">Font picks</h2>
          <p className="text-[12px] leading-[16px] text-[#667085]">Click a font, then use the nav.</p>
        </div>
        <a href="/fonts/canvas" className="flex h-[30px] items-center rounded-[6px] px-[8px] text-[12px] font-medium text-[#155eef] hover:bg-[#eff4ff]">
          Canvas view
        </a>
        <button type="button" aria-label="Previous font" onClick={() => step(-1)} className="flex size-[30px] items-center justify-center rounded-[6px] text-[#475467] hover:bg-[#f2f4f7]">
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next font" onClick={() => step(1)} className="flex size-[30px] items-center justify-center rounded-[6px] text-[#475467] hover:bg-[#f2f4f7]">
          <ChevronRight size={16} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Minimize" onClick={() => setMin(true)} className="flex size-[30px] items-center justify-center rounded-[6px] text-[#475467] hover:bg-[#f2f4f7]">
          <Minus size={16} aria-hidden="true" />
        </button>
      </header>

      <div className="flex items-center gap-[8px] px-[14px] py-[8px]">
        <span className="text-[12px] text-[#667085]">Apply to</span>
        <div role="radiogroup" aria-label="Apply to" className="flex rounded-[8px] bg-[#f2f4f7] p-[2px]">
          {(["nav", "app"] as const).map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={scope === s}
              onClick={() => setScope(s)}
              className={cn("h-[24px] rounded-[6px] px-[10px] text-[12px] font-medium", scope === s ? "bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.08)]" : "text-[#667085]")}
            >
              {s === "nav" ? "Navigation" : "Whole app"}
            </button>
          ))}
        </div>
      </div>

      <div role="radiogroup" aria-label="Fonts" className="min-h-0 flex-1 overflow-y-auto px-[8px] pb-[8px]">
        <p className="px-[6px] pt-[4px] pb-[4px] text-[11px] leading-[16px] font-semibold tracking-[0.04em] text-[#667085]">IN THE DROPDOWN TODAY</p>
        {TODAY.map(row)}
        <button
          type="button"
          aria-expanded={more}
          onClick={() => setMore((m) => !m)}
          className="mx-[6px] mt-[8px] flex h-[32px] items-center gap-[4px] text-[13px] font-medium text-[#155eef] hover:underline"
        >
          {more ? "Hide more font families" : "Show more font families"}
          <ChevronDown size={16} aria-hidden="true" className={cn("transition-transform", more && "rotate-180")} />
        </button>
        {more
          ? MORE.map((g) => (
              <div key={g.label} className="mt-[6px]">
                <p className="px-[6px] pt-[6px] text-[11px] leading-[16px] font-semibold tracking-[0.04em] text-[#667085]">{g.label.toUpperCase()}</p>
                <p className="px-[6px] pb-[2px] text-[12px] leading-[16px] text-[#98a2b3]">{g.hint}</p>
                {(g.ids.map(byId).filter(Boolean) as BrandFont[]).map(row)}
              </div>
            ))
          : null}
      </div>

    </section>
  );
}
