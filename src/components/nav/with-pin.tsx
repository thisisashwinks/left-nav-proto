"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";
import { anyAgencyPlace } from "./agency-config";
import { childById, productById } from "./catalogue";
import { isChromePlace } from "./chrome-places";
import { PinButton } from "./pin-button";
import { fadeProps, useNavCollapse } from "./nav-collapse";

/**
 * Hangs a favourite star over a row that is itself a `<button>`.
 *
 * Every surface that lists products wants the star on the row — the flyouts,
 * both search treatments — and every one of them draws the row as a single
 * button. Putting the star inside that button nests one control in another, which
 * is invalid HTML, reported as a hydration error, and resolved differently by
 * different browsers.
 *
 * So the star becomes a sibling, positioned over the row's trailing edge, and this
 * wrapper carries `group/row` because PinButton reveals itself on a hovered
 * ancestor with that name.
 *
 * The caller keeps one responsibility: the row needs right padding equal to the
 * star plus the gap it used to sit behind, or its text will run underneath.
 */
/** Whether this id names something the dock can hold. */
export function isPinnable(productId: string): boolean {
  return (
    productById(productId) !== undefined ||
    childById(productId) !== undefined ||
    // The nav's own rows are destinations too, and a destination can be kept.
    isChromePlace(productId) ||
    // The agency's rows, which go to the agency's own pin store — see
    // usePinTarget. They were missing here, so no agency flyout row ever drew
    // a pin (Dec 22, 2026).
    anyAgencyPlace(productId) !== undefined
  );
}

export function WithPin({
  productId,
  pinClass,
  pinSize,
  pinInset = 8,
  children,
}: {
  /**
   * Ignored when it names nothing pinnable, so callers need no guard.
   *
   * An L3 row counts: it is a destination, and the dock resolves child ids the
   * same way it resolves products.
   */
  productId: string;
  /** Vertical placement — centred on single-line rows, top-aligned on stacked. */
  pinClass?: string;
  /** The glyph's size, when this surface's rows want a different one. */
  pinSize?: number;
  /**
   * How far in from the row's trailing edge the pin sits, in px.
   *
   * 8 by default, which puts it flush at the edge. A surface whose rows also
   * carry a disclosure chevron passes the chevron's column instead, so the
   * chevron stays the last thing on the row and the pins still land on one
   * line whether a row discloses or not.
   *
   * A style rather than a class: two `right-*` utilities on one element resolve
   * by source order in the generated sheet, which is not something a caller can
   * reason about.
   */
  /**
   * A string as well as a number, so a caller can hand over a `calc()`.
   *
   * The inset has to match the trailing run's gap, and that gap is a CSS
   * variable now — a tuning slider, not a constant. A number could only ever
   * carry the design-time value, which is why the pin stayed put while the
   * chevron beside it moved. See `PIN_INSET` in flyout-row.
   */
  pinInset?: number | string;
  children: React.ReactNode;
}) {
  // Collapsed, the pin leaves with the labels — see nav-collapse.tsx. Read
  // before the early return so the hook order never depends on the product.
  const { collapsed } = useNavCollapse();
  if (!isPinnable(productId)) return children;

  return (
    /*
      `data-pin-row` is what the flying chip reads its label from — the row's
      own text, whatever surface drew it. See PIN_FEEDBACKS.
    */
    <div data-pin-row="" className="group/row relative w-full shrink-0">
      {children}
      <span
        {...fadeProps(collapsed)}
        style={{ right: pinInset }}
        className={cn("absolute z-10", pinClass ?? "top-1/2 -translate-y-1/2")}
      >
        <PinButton
          productId={productId}
          {...(pinSize !== undefined ? { size: pinSize } : {})}
        />
      </span>
    </div>
  );
}
