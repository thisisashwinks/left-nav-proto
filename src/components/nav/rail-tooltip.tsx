"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/** Gap between the icon's right edge and the tooltip. */
const OFFSET = 8;

/**
 * Label tooltip to the right of a collapsed-rail icon.
 *
 * Only for rows that have no flyout. A row with a flyout already names itself
 * the moment you hover it, so a tooltip there would be a second label competing
 * with the panel.
 *
 * Portalled to the body rather than rendered in place: the rail is 64px wide with
 * `overflow-hidden` (it has to be, so content clips during the collapse
 * animation), and anything positioned to the right of an icon inside it would be
 * cut off at the rail's edge.
 *
 * The wrapper is `display: contents` so it adds no box to the rail's flex
 * column; the trigger's own rect is what gets measured.
 */
export function RailTooltip({
  label,
  placement = "right",
  wrap,
  show = true,
  shortcut,
  children,
}: {
  label: string;
  /** A key hint after the label, e.g. "⌘K" on collapsed Search. Ashwin, Dec 8. */
  shortcut?: string;
  /**
   * Which side the pill sits on.
   *
   * `right` is the rail's, and anchors to the icon's own right edge — see
   * the note at the call below. `below` is for the pinned capsule when it is a horizontal row: a
   * tooltip to the right of a chip would land on the chip beside it, which is
   * the one place it must not be. `above` is for a row of glyphs at the nav's
   * FOOT — below is off the bottom of the window, and right is off the side of
   * the nav entirely, which is where the edit card's tooltips were landing.
   */
  placement?: "right" | "below" | "above";
  /**
   * Let the pill wrap, to this width in px.
   *
   * The default is a single nowrap line, which is right for what this was
   * built for — a glyph's name, two or three words. A sentence explaining why
   * a control is refusing is not that: unwrapped it becomes a 500px ribbon
   * anchored to a button inside a 280px nav, so it runs off one side of the
   * window or the other depending where the button sits. Given a width it
   * wraps and stays on screen.
   */
  wrap?: number;
  /**
   * Off, the wrapper stays in the tree but never opens.
   *
   * For callers whose condition depends on MEASURING the children — a label
   * that only earns a tooltip once it has been cut. Mounting the wrapper as
   * the condition flips re-parents those children, which unmounts them, which
   * detaches the ref doing the measuring: the tooltip appears for one frame
   * and then the measurement that summoned it is gone. Keeping the wrapper
   * constant and gating the BEHAVIOUR is the only version that settles.
   * Ashwin, Oct 6 — "no tooltips".
   */
  show?: boolean;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [pos, setPos] = React.useState<{
    top: number;
    left: number;
    /** Which branded chrome surface the trigger sits on. See brandSurfaceOf. */
    surface?: BrandSurface;
  } | null>(null);

  const open = () => {
    if (!show) return;
    // display:contents gives the wrapper no box, so measure the trigger itself.
    const trigger = ref.current?.firstElementChild;
    if (!trigger) return;
    const surface = brandSurfaceOf(trigger);
    const place = (p: { top: number; left: number }) => setPos({ ...p, surface });
    const box = trigger.getBoundingClientRect();
    // Offset from the rail's edge, not the icon's. The icon is inset from the
    // rail, so anchoring to it left the tooltip starting a few px inside the
    // nav — visually attached to the wrong thing.
    if (placement === "below") {
      place({ top: box.bottom + OFFSET, left: box.left + box.width / 2 });
      return;
    }
    if (placement === "above") {
      // Anchored on the trigger's own centre, not on any container's edge:
      // these glyphs sit in a row, so the pill has to say WHICH one.
      //
      // Clamped when it has a width, because a centred pill wider than the
      // space to the trigger's left hangs off the window — and this
      // placement's whole job is the nav's foot, which is as far left as the
      // window goes.
      const half = (wrap ?? 0) / 2;
      place({
        top: box.top - OFFSET,
        left: Math.max(half + 8, box.left + box.width / 2),
      });
      return;
    }
    /*
     * Beside the ICON, not beside the rail.
     *
     * This used to clear `nav`'s right edge, on the reasoning that a pill
     * starting a few pixels inside the rail looked attached to the wrong
     * thing. Seen on screen it is the opposite: a 28px mark centred in a 64px
     * column is 18px from that edge, so clearing it put the pill 26px from
     * the glyph it names, floating over the canvas with nothing between them.
     * Which icon it belonged to became a question of counting rows.
     *
     * Anchored to the trigger, the pill touches the thing it labels and the
     * few pixels it overlaps the rail's own ground are what make it read as
     * attached. Ashwin, Oct 5.
     */
    place({
      top: box.top + box.height / 2,
      left: box.right + OFFSET,
    });
  };

  const hide = () => setPos(null);

  // Escape dismisses the pill without moving the pointer or focus. Left to
  // propagate: whatever else Escape closes still closes.
  const shown = pos !== null;
  React.useEffect(() => {
    if (!shown) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPos(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [shown]);

  return (
    <span
      ref={ref}
      // Events from the trigger bubble through, so the wrapper needs no box.
      onPointerEnter={open}
      onPointerLeave={hide}
      // Mouse as well as pointer, so a script's synthetic `mouseover` opens
      // the pill the same as a real hover does. Opening twice is idempotent.
      onMouseEnter={open}
      onMouseLeave={hide}
      onFocus={open}
      onBlur={hide}
      // Found by the dark values panel's "Show tooltip" (Dec 22, 2026).
      data-rail-tip=""
      className="contents"
    >
      {children}
      {pos
        ? createPortal(
            <div
              role="tooltip"
              // Agency branding recolours the pill per surface; see
              // design/branding.css. Absent off the chrome.
              data-brand-tip={pos.surface}
              // Literal overlay colours, not --pg-overlay-*: those tokens are
              // scoped under [data-page-theme], and this portal lands on
              // <body>, outside every scope — the pill rendered unstyled.
              style={{
                top: pos.top,
                left: pos.left,
                backgroundColor: "var(--hr-gray-900)",
                color: "#e2e8f0",
                ...(wrap ? { maxWidth: wrap } : {}),
              }}
              className={cn(
                "motion-tap pointer-events-none fixed z-[60] rounded-[6px] px-[8px] py-[4px] text-[12px] shadow-[0_4px_12px_0_rgba(15,23,42,0.24)]",
                // A wrapped pill needs its lines apart; a one-line one reads
                // better tight, which is what it has always been.
                wrap ? "leading-[16px]" : "leading-none whitespace-nowrap",
                // Centred on the icon whichever side it takes: vertically
                // beside it, horizontally above or under it.
                placement === "below"
                  ? "-translate-x-1/2"
                  : placement === "above"
                    ? "-translate-x-1/2 -translate-y-full"
                    : "-translate-y-1/2",
              )}
            >
              {label}
              {shortcut ? (
                <span className="ml-[6px] text-[11px] text-[#94a3b8]">
                  {shortcut}
                </span>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </span>
  );
}

type BrandSurface = "rail" | "sidebar" | "topbar";

/**
 * The chrome surface a trigger sits on, for agency branding's tooltip colours.
 * The pill is portalled to <body>, so it cannot inherit this from the trigger.
 */
function brandSurfaceOf(el: Element): BrandSurface | undefined {
  if (el.closest('[data-account-rail], [data-nav-column] [role="dialog"][aria-label="Accounts"]')) {
    return "rail";
  }
  if (el.closest("[data-header-theme]")) return "topbar";
  // Not inside a full-screen modal or Ask AI — branding skips both.
  const navScope = "[data-nav-theme]:not(.fixed.inset-0):not([data-brand-skip])";
  if (el.closest(`[data-nav-column], ${navScope}`)) return "sidebar";
  return undefined;
}
