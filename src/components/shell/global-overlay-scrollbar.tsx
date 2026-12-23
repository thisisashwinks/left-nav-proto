"use client";

import * as React from "react";

/**
 * Inline scroll bars everywhere (Dec 15, 2026, proto scrollbars "overlay").
 *
 * A native scroll bar with a width sits in its own strip, and on a Mac set to
 * "always show" Chrome draws its track with a line either side, which reads as
 * two borders. So native bars are hidden app-wide (CSS, keyed on
 * html[data-scrollbars="overlay"]) and this draws one thumb over the content of
 * whichever box is being scrolled or hovered, 2px in from its right edge.
 * Scrollers that already draw their own (data-overlay-scroll) are left alone.
 *
 * Indicative, not draggable, like OverlayScrollbar: the wheel, trackpad, and
 * keyboard still scroll.
 */
const RIGHT = 2;
const INSET = 4;
const WIDTH = 6;
const MIN_THUMB = 28;

/**
 * Clears the thumb now and keeps it asleep for `detail` ms (Dec 23, 2026).
 * The account rail sends it as it closes: the thumb is placed at the open
 * rail's edge and would otherwise hang there after the rail has gone.
 */
export const OVERLAY_SCROLLBAR_MUTE = "overlay-scrollbar-mute";

function scrollableY(el: Element): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false;
  if (el.scrollHeight <= el.clientHeight + 1) return false;
  const oy = getComputedStyle(el).overflowY;
  return oy === "auto" || oy === "scroll" || el === document.scrollingElement;
}

function scrollerFrom(node: EventTarget | null): HTMLElement | null {
  let el = node instanceof Element ? node : null;
  while (el) {
    if (el.hasAttribute("data-overlay-scroll")) return null;
    if (scrollableY(el)) return el;
    el = el.parentElement;
  }
  return null;
}

export function GlobalOverlayScrollbar({ enabled }: { enabled: boolean }) {
  const [thumb, setThumb] = React.useState<{ left: number; top: number; height: number; color: string } | null>(null);
  const target = React.useRef<HTMLElement | null>(null);
  const hide = React.useRef<number | undefined>(undefined);
  const frame = React.useRef<number | undefined>(undefined);
  const mutedUntil = React.useRef(0);

  React.useEffect(() => {
    const root = document.documentElement;
    if (!enabled) {
      delete root.dataset.scrollbars;
      return;
    }
    root.dataset.scrollbars = "overlay";

    const draw = () => {
      frame.current = undefined;
      const el = target.current;
      if (!el || !el.isConnected || el.scrollHeight <= el.clientHeight + 1) {
        setThumb(null);
        return;
      }
      const page = el === document.scrollingElement;
      const r = page ? { top: 0, right: window.innerWidth, height: window.innerHeight } : el.getBoundingClientRect();
      const track = el.clientHeight - INSET * 2;
      const h = Math.max(MIN_THUMB, (el.clientHeight / el.scrollHeight) * track);
      const travel = track - h;
      const max = el.scrollHeight - el.clientHeight;
      const top = r.top + INSET + (max > 0 ? (el.scrollTop / max) * travel : 0);
      // The nav's own thumb color where there is one (it follows the theme), else a neutral gray.
      const color = getComputedStyle(el).getPropertyValue("--nav-scrollbar").trim() || "rgb(16 24 40 / 0.22)";
      setThumb({ left: r.right - RIGHT - WIDTH, top, height: h, color });
    };
    const wake = (el: HTMLElement | null) => {
      if (!el || performance.now() < mutedUntil.current) return;
      target.current = el;
      if (frame.current === undefined) frame.current = requestAnimationFrame(draw);
      window.clearTimeout(hide.current);
      hide.current = window.setTimeout(() => setThumb(null), 1200);
    };
    const onScroll = (e: Event) => {
      const t = e.target === document ? document.scrollingElement : e.target;
      if (t instanceof HTMLElement && !t.hasAttribute("data-overlay-scroll") && scrollableY(t)) wake(t);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      wake(scrollerFrom(e.target));
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    document.addEventListener("pointermove", onMove, { passive: true });
    const onMute = (e: Event) => {
      mutedUntil.current = performance.now() + (Number((e as CustomEvent).detail) || 1000);
      window.clearTimeout(hide.current);
      setThumb(null);
    };
    window.addEventListener(OVERLAY_SCROLLBAR_MUTE, onMute);
    return () => {
      window.removeEventListener(OVERLAY_SCROLLBAR_MUTE, onMute);
      document.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("pointermove", onMove);
      window.clearTimeout(hide.current);
      if (frame.current !== undefined) cancelAnimationFrame(frame.current);
      delete root.dataset.scrollbars;
    };
  }, [enabled]);

  if (!enabled || !thumb) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-[9999] rounded-full"
      style={{ left: thumb.left, top: thumb.top, width: WIDTH, height: thumb.height, background: thumb.color }}
    />
  );
}
