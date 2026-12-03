"use client";

/**
 * Logo quality flag (Dec 2, 2026): a small amber triangle on the top-right
 * corner of the agency's full logo in the sidebar header, when that logo is
 * square or tall (it shows small). Agency users only: on the agency sidebar
 * and on every sub-account they open. Sub-account users never see it.
 *
 * Hover (or focus) shows a tooltip with "Upload new logo", which opens the
 * agency's White label › Brand. The tooltip is portalled to the body so its
 * button never nests inside the header's own button; clicks stop there so
 * the header trigger underneath doesn't fire.
 *
 * Dot or triangle (proto logoFlagMark, Dec 2, 2026; dot by default). The
 * tooltip has Dismiss: the mark goes away, and hovering the logo itself
 * still shows the tooltip, so the warning is one hover away, not pinned.
 * Dismissal lasts for the session (prototype).
 */

import * as React from "react";
import { createPortal } from "react-dom";
import { useBrandingOptional } from "@/components/branding/branding-provider";
import { useNavLayout } from "@/components/nav/nav-layout-provider";
import { useBrandOptional } from "@/components/accounts/brand-store";
import { logoTraits } from "@/lib/logo-traits";
import { cn } from "@/lib/utils";

const dismissed = new Set<string>();
const listeners = new Set<() => void>();
function dismiss(src: string) {
  dismissed.add(src);
  listeners.forEach((l) => l());
}
function useDismissed(src: string): boolean {
  return React.useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => dismissed.has(src),
    () => false,
  );
}

function useWeakLogo(src: string): boolean {
  const [found, setFound] = React.useState<{ src: string; weak: boolean } | null>(null);
  React.useEffect(() => {
    let live = true;
    void logoTraits(src).then((t) => {
      if (live && t && t.height > 0) setFound({ src, weak: t.width / t.height < 1.4 });
    });
    return () => {
      live = false;
    };
  }, [src]);
  return found?.src === src && found.weak;
}

/**
 * The same warning beside the agency sidebar's Settings label (Dec 3, 2026):
 * a dot (default) or a warning icon (proto settingsFlagMark). It can't be
 * dismissed, and dismissing the header's flag leaves it alone — it sits out
 * of the way, so it stays until the logo is fixed.
 */
export function SettingsLogoFlag() {
  const src = useBrandOptional()?.uploads.agency?.wordmarkSrc;
  return src ? <LogoFlag src={src} variant="settings" /> : null;
}

export function LogoFlag({ src, variant = "header" }: { src: string; variant?: "header" | "settings" }) {
  const settings = variant === "settings";
  const branding = useBrandingOptional();
  const { state } = useNavLayout();
  const weak = useWeakLogo(src);
  const ref = React.useRef<HTMLSpanElement>(null);
  const [inHeader, setInHeader] = React.useState(false);
  const [tip, setTip] = React.useState<{ x: number; y: number; up?: boolean } | null>(null);
  const hide = React.useRef<number | null>(null);
  const dismissed = useDismissed(src);
  const gone = !settings && dismissed;
  const mark = settings
    ? branding?.proto.settingsFlagMark === "icon"
      ? "triangle"
      : "dot"
    : branding?.proto.logoFlagMark ?? "dot";

  React.useLayoutEffect(() => {
    setInHeader(Boolean(ref.current?.closest("[data-nav-header-row]")));
  }, []);

  const agencyUser = state.role === "agency";
  const live = Boolean(branding && agencyUser && weak && (settings || inHeader));

  const tipRef = React.useRef<HTMLDivElement>(null);
  const exit = React.useRef<{ x: number; y: number } | null>(null);
  // The header button's native title ("Account logo") would stack on ours; parked while ours shows.
  const parked = React.useRef<{ el: Element; title: string } | null>(null);

  const open = React.useCallback(() => {
    if (hide.current) window.clearTimeout(hide.current);
    exit.current = null;
    // Under the logo itself (Dec 3, 2026), so the pointer moves straight down into it.
    // Settings sits at the sidebar's foot: above the mark instead.
    const host = settings ? ref.current : ref.current?.parentElement;
    const r = (host ?? ref.current)?.getBoundingClientRect();
    if (r) setTip(settings ? { x: r.left - 8, y: r.top - 6, up: true } : { x: r.left - 4, y: r.bottom + 6 });
    const titled = host?.closest("[title]");
    if (titled && !parked.current) {
      parked.current = { el: titled, title: titled.getAttribute("title") ?? "" };
      titled.removeAttribute("title");
    }
  }, [settings]);
  const shut = React.useCallback(() => {
    if (hide.current) window.clearTimeout(hide.current);
    exit.current = null;
    setTip(null);
    if (parked.current) {
      parked.current.el.setAttribute("title", parked.current.title);
      parked.current = null;
    }
  }, []);
  const close = React.useCallback(
    (e?: PointerEvent | React.PointerEvent | React.FocusEvent) => {
      if (hide.current) window.clearTimeout(hide.current);
      if (e && "clientX" in e) exit.current = { x: e.clientX, y: e.clientY };
      // Grace period; the safe triangle below keeps extending it while the pointer heads for the tooltip.
      hide.current = window.setTimeout(shut, 300);
    },
    [shut],
  );

  /*
   * Hover the logo itself, dot or no dot (Dec 3, 2026): the logo (the flag's
   * wrapper) opens the tooltip. Leaving it, a safe triangle — from where the
   * pointer left to the tooltip's top corners — keeps it open while the
   * pointer travels toward it, so "Upload new logo" is reachable.
   */
  React.useEffect(() => {
    const host = settings ? ref.current : ref.current?.parentElement;
    if (!live || !host) return;
    const enter = () => open();
    const leave = (e: PointerEvent) => close(e);
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
    };
  }, [live, open, close, settings]);

  React.useEffect(() => {
    if (!tip) return;
    const move = (e: PointerEvent) => {
      const a = exit.current;
      const t = tipRef.current?.getBoundingClientRect();
      if (!a || !t) return;
      const p = { x: e.clientX, y: e.clientY };
      // The tooltip's near edge: its top when below, its bottom when above.
      const edge = tip.up ? t.bottom : t.top;
      const b = { x: t.left - 8, y: edge };
      const c = { x: t.right + 8, y: edge };
      const side = (p1: typeof p, p2: typeof p, p3: typeof p) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
      const d1 = side(p, a, b), d2 = side(p, b, c), d3 = side(p, c, a);
      const inside = !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
      if (inside) close();
    };
    document.addEventListener("pointermove", move);
    return () => document.removeEventListener("pointermove", move);
  }, [tip, close]);

  React.useEffect(() => () => {
    if (hide.current) window.clearTimeout(hide.current);
    if (parked.current) parked.current.el.setAttribute("title", parked.current.title);
  }, []);

  if (!branding || !live) return <span ref={ref} hidden />;
  const stop = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <>
      <span
        ref={ref}
        role="img"
        aria-label="Logo looks small"
        aria-hidden={gone || undefined}
        tabIndex={gone ? -1 : 0}
        onFocus={open}
        onBlur={() => close()}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          open();
        }}
        onPointerDown={stop}
        className={cn(
          "z-[2] flex items-center justify-center rounded-full text-[var(--hr-warning-500,#f79009)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--hr-primary-600)]",
          settings
            ? // Inline, right after the label.
              cn("relative shrink-0", mark === "dot" ? "size-[12px]" : "size-[16px] rounded-[4px]")
            : cn("absolute", mark === "dot" ? "-top-[5px] -right-[7px] size-[12px]" : "-top-[7px] -right-[9px] size-[16px] rounded-[4px]"),
          gone && "pointer-events-none opacity-0",
        )}
      >
        {mark === "dot" ? (
          <span aria-hidden="true" className={cn("size-[8px] rounded-full bg-current", !settings && "shadow-[0_0_0_2px_#fff]")} />
        ) : (
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 1.2 15.2 14.4H.8z" fill="currentColor" stroke="#fff" strokeWidth=".9" strokeLinejoin="round" />
            <path d="M8 6v3.6M8 11.8v.2" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        )}
      </span>
      {tip
        ? createPortal(
            <div
              ref={tipRef}
              role="tooltip"
              onPointerEnter={open}
              onPointerLeave={(e) => close(e)}
              onClick={stop}
              onPointerDown={stop}
              // Same pill as the rail tooltips: gray 900, 6px radius, 12px text (Dec 2, 2026).
              className="motion-tap fixed z-[140] flex max-w-[232px] flex-col items-start gap-[6px] rounded-[6px] px-[10px] py-[8px] font-sans text-[12px] leading-[16px] shadow-[0_4px_12px_0_rgba(15,23,42,0.24)]"
              style={{ left: tip.x, top: tip.y, ...(tip.up ? { transform: "translateY(-100%)" } : {}), backgroundColor: "var(--hr-gray-900, #101828)", color: "#e2e8f0" }}
            >
              {/* Heading and a touch more room (Dec 3, 2026). */}
              <span className="flex flex-col gap-[2px]">
                <span className="font-semibold text-white">Logo looks small</span>
                <span>Square logos shrink to fit the header.</span>
              </span>
              <span className="flex items-center gap-[12px]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    shut();
                    branding.openCompany("White label", "wl-brand", true);
                  }}
                  className="font-semibold text-white underline underline-offset-2 hover:text-[#cbd5e1]"
                >
                  Upload new logo
                </button>
                {gone || settings ? null : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      shut();
                      dismiss(src);
                    }}
                    className="text-[#cbd5e1] hover:text-white"
                  >
                    Dismiss
                  </button>
                )}
              </span>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
