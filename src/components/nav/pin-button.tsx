"use client";

import * as React from "react";
import { Pin } from "lucide-react";
import { useTheme } from "@/components/theme/theme-provider";
import { cn } from "@/lib/utils";
import { anyAgencyPlace } from "./agency-config";
import { useAgencyLayout } from "./agency-layout";
import { PIN_LIMIT, useNavLayout } from "./nav-layout-provider";
import { usePinFeedback } from "./pin-feedback";
import { RailTooltip } from "./rail-tooltip";

/**
 * What a refused pin says, in the fewest words that still say what to do.
 *
 * Exported because the merged block draws its own pin — one sentence, one
 * place, or the two surfaces end up explaining the same rule differently.
 */
export const PIN_CAP_HINT = `Max ${PIN_LIMIT} - unpin one first`;
/** The hint at the live cap — the proto `pinLimit` axis. Ashwin, Dec 4. */
export const pinCapHint = (limit: number) => `Max ${limit} - unpin one first`;
export function usePinCapHint(): string {
  return pinCapHint(useNavLayout().pinLimit);
}

/**
 * The ink a set pin is drawn in.
 *
 * gray-400 rather than the brand, by default: a set pin is a state, not an
 * action — it is describing the row rather than asking to be pressed — and a
 * column of accent-coloured pins was the loudest thing in the list. The axis is
 * platform-wide so the mark cannot mean one thing in the dock and another in a
 * panel; see PIN_MARK_COLOURS.
 */
export function usePinnedInk(): string {
  const { pinMarkColour } = useTheme().effective;
  // `pin-ink` / `pin-ink-brand`: hooks for a themed sidebar (branding.css, Dec 17, 2026),
  // so the pin takes the theme's ink instead of staying gray on every color.
  return pinMarkColour === "brand"
    ? "text-brand pin-ink-brand"
    : "text-[var(--hr-gray-400)] pin-ink";
}

/**
 * The favourite affordance that appears on hover wherever a product already is
 * — a flyout row, a search result, a recents entry.
 *
 * A pin that fills, not a star (Aug 13): the rail directory, the dock row and
 * this button all say "pin" now — one glyph and one verb for one gesture,
 * everywhere it appears.
 *
 * Adding never goes through a settings screen, and there is no confirm step:
 * the same pin is the undo. Always rendered rather than conditionally mounted
 * so it stays reachable by keyboard; only its opacity depends on hover.
 *
 * The containing row must carry `group/row` — the hover variant is a static
 * class so Tailwind can see it, which a templated group name would defeat.
 */
/**
 * One size for every pin in the nav. Ashwin, Oct 21.
 *
 * It was three: 14 here (chosen for "the roomy rows this was drawn for"), 12
 * passed by hand from the flyout and the tree, and 14 again in the launcher's
 * own copy of the button. The surfaces sit next to each other — the Recents
 * panel opens over the sidebar it mirrors — so the same pin on the same row
 * appeared at two sizes a column apart, which is what Ashwin caught.
 *
 * 12 is the one that was already right: it sits beside a 16px leading glyph,
 * and a trailing mark the size of the icon it trails reads as a second icon
 * rather than as an affordance on the row. The 22px target around it does not
 * change, so no column moves.
 */
export const PIN_GLYPH = 12;

/**
 * Which pin store an id belongs to, and what pinning it would do.
 *
 * The agency keeps its own pins (agency-layout.tsx) over its own tree, and its
 * ids are never catalogue ids — so the id alone says which store answers. One
 * hook so every pin control in the nav reads the same rule, rather than each
 * surface deciding for itself and the agency's flyouts being the ones that
 * forgot (Dec 22, 2026: no pin on any agency row).
 *
 * The cap is the platform's live `pinLimit` at both scopes. The agency store
 * has none of its own, and a pin list that could grow without bound at one
 * scope and refused at five at the other would be two rules for one gesture.
 */
export function usePinTarget(productId: string): {
  pinned: boolean;
  blocked: boolean;
  limit: number;
  label: string;
  toggle: () => void;
} {
  const layout = useNavLayout();
  const agency = useAgencyLayout();
  const place = anyAgencyPlace(productId);
  if (place) {
    const pinned = agency.isPinned(productId);
    return {
      pinned,
      blocked: !pinned && agency.pinned.length >= layout.pinLimit,
      limit: layout.pinLimit,
      label: agency.labelFor(productId, place.label),
      toggle: () => agency.togglePin(productId),
    };
  }
  const pinned = layout.isPinned(productId);
  return {
    pinned,
    // Full, and this row is not one of the five: the pin is shown refusing
    // rather than shown working and doing nothing.
    blocked: !pinned && layout.pinsFull,
    limit: layout.pinLimit,
    label: layout.productLabelFor(productId),
    toggle: () => layout.togglePin(productId),
  };
}

/**
 * The pin's tooltip: "Pin", "Unpin", or why it will not.
 *
 * A styled pill rather than the native `title` it used to be (Dec 22, 2026) —
 * the browser's tooltip arrives a second late, in the OS's type, and was the
 * one label in the nav that did not look like the rest. To the right of the
 * pin, which puts it beside the row rather than over the row underneath.
 *
 * `data-pin-tip` on the wrapper's trigger is how a script finds "a pin's
 * tooltip" without knowing which surface drew the pin; the RailTooltip span
 * around it carries `data-rail-tip` as every rail tooltip does.
 */
export function PinTip({
  pinned,
  blocked,
  limit,
  children,
}: {
  pinned: boolean;
  blocked: boolean;
  limit: number;
  children: React.ReactNode;
}) {
  return (
    <RailTooltip
      label={pinned ? "Unpin" : blocked ? pinCapHint(limit) : "Pin"}
      placement="right"
    >
      {children}
    </RailTooltip>
  );
}

export function PinButton({
  productId,
  label,
  className,
  size = PIN_GLYPH,
}: {
  productId: string;
  /** The row's name, for "Pin …". Defaults to the product's own. */
  label?: string;
  className?: string;
  /**
   * The glyph, not the button — the 22px target is fixed so the trailing
   * column lines up whatever the mark inside it measures.
   *
   * Defaults to PIN_GLYPH, and the callers that used to pass 12 by hand are
   * now passing the default. See that constant.
   */
  size?: number;
}) {
  const target = usePinTarget(productId);
  const { announce } = usePinFeedback();
  const { pinned, blocked } = target;
  const pinnedInk = usePinnedInk();

  return (
    <PinTip pinned={pinned} blocked={blocked} limit={target.limit}>
    <button
      type="button"
      data-pin-tip=""
      /*
       * `aria-disabled`, not `disabled`.
       *
       * A disabled button takes no pointer events, which means no hover — and
       * the hover is where the explanation lives. So the button stays live,
       * announces itself as unavailable, and refuses in its own handler.
       */
      aria-disabled={blocked}
      // One name in both states; `aria-pressed` says which one it is in.
      aria-label={`Pin ${label ?? target.label}`}
      aria-pressed={pinned}
      onClick={(e) => {
        // The row itself navigates; pinning must not also trigger that.
        e.stopPropagation();
        if (blocked) return;
        // Before the toggle, so the source is measured while this button is
        // still where it was — pinning can reorder the list under it, and
        // unpinning takes the row out from under it entirely.
        announce(productId, e.currentTarget, pinned ? "unpin" : "pin");
        target.toggle();
      }}
      className={cn(
        "motion-tap flex size-[22px] shrink-0 items-center justify-center rounded-[6px]",
        "hover:bg-nav-hover active:scale-90 motion-press",
        // Pinned stays visible so the row reads as pinned at a glance; the rest
        // only appear on hover or focus.
        pinned
          ? cn(pinnedInk, "opacity-100")
          : "text-nav-fg-subtle opacity-0 group-hover/row:opacity-100 hover:text-nav-fg focus-visible:opacity-100",
        blocked &&
          "cursor-not-allowed opacity-0 group-hover/row:opacity-30 hover:bg-transparent hover:text-nav-fg-subtle active:scale-100",
        className,
      )}
    >
      <Pin
        size={size}
        fill={pinned ? "currentColor" : "none"}
        aria-hidden="true"
      />
    </button>
    </PinTip>
  );
}
