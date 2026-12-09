"use client";

/**
 * Font picks (/fonts, Dec 8, 2026): a floating panel over the full prototype.
 * Click a font and the real navigation (rail, sidebar, top bar, L2 flyouts)
 * switches to it, so the team can judge each one in use and pick the
 * fonts the theme dropdown should offer. Today's 8 come first; more families
 * (geometric, humanist, serif, rounded) open under a button.
 *
 * Dec 9, 2026: one reorderable list (Khoi's ask). Drag a font by its grabber,
 * or focus the grabber and press Up / Down. Fonts above the divider are the
 * picks; below it, every other candidate. Up / Down on a font switches to the
 * next one, so neighbours compare quickly. The order is saved in the browser and
 * travels in the "Copy list" link (?order=a,b,~,c where ~ is the divider).
 *
 * Writes `data-font-preview` and `--fp-font` on <html>; branding.css does the
 * rest ("Font picks"). Removed again when the panel unmounts.
 */

import * as React from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Copy, GripVertical, Minus, RotateCcw, Type } from "lucide-react";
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
  "nunito-sans": "Nunito's plain sibling. Soft but businesslike.",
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

/** The divider between the picks and the rest. */
const CUT = "~";
/** Khoi's starting picks (Dec 9, 2026), then every other candidate. */
const DEFAULT_ORDER = [
  "inter", "open-sans", "outfit", "merriweather", "plus-jakarta-sans", "work-sans", "lora",
  CUT,
  "system", "roboto", "lato", "poppins", "montserrat", "nunito-sans", "source-sans-3",
  "urbanist", "ibm-plex-sans", "source-serif-4", "libre-baskerville", "nunito", "quicksand", "varela-round",
];
const KNOWN = DEFAULT_ORDER.filter((id) => id === CUT || byId(id));
const ALL = KNOWN.filter((id) => id !== CUT).map((id) => byId(id)!) as BrandFont[];
const STORE = "font-picks-order-v1";

/** A saved or shared order, cleaned: known ids once each, the divider once, anything missing at the end. */
function cleanOrder(ids: string[]): string[] {
  const seen = new Set<string>();
  const out = ids.filter((id) => KNOWN.includes(id) && !seen.has(id) && seen.add(id));
  if (!out.includes(CUT)) out.push(CUT);
  for (const id of KNOWN) if (!out.includes(id)) out.push(id);
  return out;
}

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
  const [order, setOrder] = React.useState<string[]>(KNOWN);
  const [active, setActive] = React.useState("inter");
  const [scope, setScope] = React.useState<"nav" | "app">("nav");
  const [min, setMin] = React.useState(false);
  const [drag, setDrag] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [said, setSaid] = React.useState("");
  const listRef = React.useRef<HTMLDivElement>(null);
  const loaded = React.useRef(false);

  // A shared link wins over the saved order; both after mount, so the server render matches.
  React.useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("order");
    const saved = window.localStorage.getItem(STORE);
    const from = q ?? saved;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read after mount so the server render matches
    if (from) setOrder(cleanOrder(from.split(",")));
    loaded.current = true;
  }, []);
  React.useEffect(() => {
    if (loaded.current) window.localStorage.setItem(STORE, order.join(","));
  }, [order]);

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

  const cut = order.indexOf(CUT);
  const picks = order.slice(0, cut);
  const fonts = order.filter((id) => id !== CUT);
  // Previous / Next walk the picks while you're in them, else the whole list.
  const step = (d: 1 | -1) => {
    const seq = picks.includes(active) && picks.length > 1 ? picks : fonts;
    const i = seq.indexOf(active);
    select(seq[(i + d + seq.length) % seq.length]!, true);
  };
  const select = (id: string, focus = false) => {
    setActive(id);
    if (focus) requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-font-id="${id}"]`)?.focus());
  };
  const activeFont = byId(active);

  /** Move `id` to sit at `to` in the list without it. */
  const moveTo = (id: string, to: number) =>
    setOrder((prev) => {
      const rest = prev.filter((x) => x !== id);
      const at = Math.max(0, Math.min(rest.length, to));
      if (prev.indexOf(id) === at) return prev;
      rest.splice(at, 0, id);
      return rest;
    });
  const moveBy = (id: string, d: 1 | -1) => {
    const i = order.indexOf(id);
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j]!, next[i]!];
    setOrder(next);
    const c = next.indexOf(CUT);
    const pos = next.indexOf(id);
    setSaid(`${byId(id)?.label}: ${pos < c ? `pick ${pos + 1} of ${c}` : "not in the list"}`);
  };

  const onGripDown = (id: string) => (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(id);
  };
  const onGripMove = (id: string) => (e: React.PointerEvent<HTMLButtonElement>) => {
    if (drag !== id || !listRef.current) return;
    const list = listRef.current;
    const box = list.getBoundingClientRect();
    if (e.clientY < box.top + 32) list.scrollTop -= 10;
    else if (e.clientY > box.bottom - 32) list.scrollTop += 10;
    const rows = [...list.querySelectorAll<HTMLElement>("[data-row]")].filter((r) => r.dataset.row !== id);
    const to = rows.filter((r) => {
      const b = r.getBoundingClientRect();
      return b.top + b.height / 2 < e.clientY;
    }).length;
    moveTo(id, to);
  };
  const onGripUp = (id: string) => () => {
    if (drag !== id) return;
    setDrag(null);
    const pos = order.indexOf(id);
    setSaid(`${byId(id)?.label}: ${pos < cut ? `pick ${pos + 1} of ${cut}` : "not in the list"}`);
  };

  const copy = async () => {
    const url = `${window.location.origin}/fonts?order=${order.join(",")}`;
    const text = `Font picks, in order:\n${picks.map((id, i) => `${i + 1}. ${byId(id)?.label}`).join("\n")}\n\n${url}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy the list", text);
    }
  };

  const row = (f: BrandFont, n: number | null) => {
    const on = f.id === active;
    const dragging = drag === f.id;
    return (
      <div
        key={f.id}
        data-row={f.id}
        className={cn(
          "flex items-center rounded-[8px]",
          on ? "bg-[#eff4ff]" : "hover:bg-[#f2f4f7]",
          dragging && "relative z-[1] bg-white shadow-[0_8px_16px_-4px_rgba(16,24,40,0.18),0_0_0_1px_#d0d5dd]",
        )}
      >
        <button
          type="button"
          aria-label={`Reorder ${f.label}. Use up and down arrows.`}
          onPointerDown={onGripDown(f.id)}
          onPointerMove={onGripMove(f.id)}
          onPointerUp={onGripUp(f.id)}
          onPointerCancel={onGripUp(f.id)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              moveBy(f.id, e.key === "ArrowUp" ? -1 : 1);
            }
          }}
          className={cn(
            "flex h-[40px] w-[24px] shrink-0 touch-none items-center justify-center rounded-[6px] text-[#98a2b3] outline-none hover:text-[#475467] focus-visible:ring-2 focus-visible:ring-[#155eef]",
            dragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          <GripVertical size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={on}
          data-font-id={f.id}
          tabIndex={on ? 0 : -1}
          onClick={() => select(f.id)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              const i = fonts.indexOf(f.id);
              const j = i + (e.key === "ArrowUp" ? -1 : 1);
              if (j >= 0 && j < fonts.length) select(fonts[j]!, true);
            }
          }}
          className="flex min-w-0 flex-1 items-start gap-[8px] rounded-[8px] py-[6px] pr-[10px] pl-[2px] text-left outline-none focus-visible:ring-2 focus-visible:ring-[#155eef]"
        >
          <span className={cn("w-[16px] shrink-0 pt-[2px] text-right text-[12px] leading-[16px] tabular-nums", n ? "text-[#667085]" : "text-transparent")}>{n ?? "·"}</span>
          <span className="flex min-w-0 flex-col">
            <span data-font-sample="" className={cn("truncate text-[15px] leading-[20px]", on ? "font-semibold text-[#155eef]" : "text-[#101828]")} style={{ fontFamily: f.stack }}>
              {f.label}
              {f.id === "inter" ? <span className="font-normal text-[#667085]"> - Default</span> : null}
            </span>
            <span className="text-[12px] leading-[16px] text-[#667085]">{NOTES[f.id]}</span>
          </span>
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
      className="fixed bottom-[20px] left-1/2 z-[9500] flex max-h-[min(720px,calc(100dvh-120px))] w-[360px] -translate-x-1/2 flex-col overflow-hidden rounded-[12px] bg-white text-[#101828] shadow-[0_20px_24px_-4px_rgba(16,24,40,0.12),0_8px_8px_-4px_rgba(16,24,40,0.04),0_0_0_1px_#e4e7ec] sm:left-auto sm:right-[72px] sm:translate-x-0"
    >
      <header className="flex items-center gap-[6px] border-b border-[#e4e7ec] px-[14px] pt-[12px] pb-[10px]">
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] leading-[22px] font-semibold">Font picks</h2>
          <p className="text-[12px] leading-[16px] text-[#667085]">Drag to reorder. Arrow keys switch fonts.</p>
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

      <div ref={listRef} role="radiogroup" aria-label="Fonts" className={cn("min-h-0 flex-1 overflow-y-auto px-[6px] pb-[8px]", drag && "select-none")}>
        <p className="px-[8px] pt-[4px] pb-[4px] text-[11px] leading-[16px] font-semibold tracking-[0.04em] text-[#667085]">
          PICKS · {picks.length}
        </p>
        {order.map((id, i) =>
          id === CUT ? (
            <div key={CUT} data-row={CUT} className="mt-[8px] mb-[4px] border-t border-dashed border-[#d0d5dd] px-[8px] pt-[8px]">
              <p className="text-[11px] leading-[16px] font-semibold tracking-[0.04em] text-[#667085]">NOT IN THE LIST</p>
              <p className="text-[12px] leading-[16px] text-[#98a2b3]">Drag a font above this line to add it.</p>
            </div>
          ) : (
            row(byId(id)!, i < cut ? i + 1 : null)
          ),
        )}
      </div>

      <footer className="flex items-center gap-[8px] border-t border-[#e4e7ec] px-[14px] py-[10px]">
        <button
          type="button"
          onClick={copy}
          className="flex h-[32px] items-center gap-[6px] rounded-[8px] bg-[#155eef] px-[12px] text-[13px] font-medium text-white hover:bg-[#004eeb]"
        >
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {copied ? "Copied" : "Copy list"}
        </button>
        <span className="min-w-0 flex-1 truncate text-[12px] text-[#667085]">Picks and a link to this order.</span>
        <button
          type="button"
          aria-label="Reset order"
          title="Reset order"
          onClick={() => {
            setOrder(KNOWN);
            setSaid("Order reset");
          }}
          className="flex size-[30px] items-center justify-center rounded-[6px] text-[#475467] hover:bg-[#f2f4f7]"
        >
          <RotateCcw size={15} aria-hidden="true" />
        </button>
      </footer>
      <p aria-live="polite" className="sr-only">{said}</p>
    </section>
  );
}
