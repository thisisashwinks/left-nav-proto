"use client";

/**
 * Logo quality flag (Dec 2, 2026): a small amber triangle on the top-right
 * corner of the agency's full logo in the sidebar header, when that logo is
 * square or tall (it shows small). Agency users only: on the agency sidebar
 * and on every sub-account they open. Sub-account users never see it.
 *
 * Hover (or focus) shows a tooltip with "Review logo", which opens the
 * agency's White label › Brand. The tooltip is portalled to the body so its
 * button never nests inside the header's own button; clicks stop there so
 * the header trigger underneath doesn't fire.
 */

import * as React from "react";
import { createPortal } from "react-dom";
import { useBrandingOptional } from "@/components/branding/branding-provider";
import { useNavLayout } from "@/components/nav/nav-layout-provider";
import { logoTraits } from "@/lib/logo-traits";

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

export function LogoFlag({ src }: { src: string }) {
  const branding = useBrandingOptional();
  const { state } = useNavLayout();
  const weak = useWeakLogo(src);
  const ref = React.useRef<HTMLSpanElement>(null);
  const [inHeader, setInHeader] = React.useState(false);
  const [tip, setTip] = React.useState<{ x: number; y: number } | null>(null);
  const hide = React.useRef<number | null>(null);

  React.useLayoutEffect(() => {
    setInHeader(Boolean(ref.current?.closest("[data-nav-header-row]")));
  }, []);

  const agencyUser = state.role === "agency";
  if (!branding || !agencyUser || !weak) return <span ref={ref} hidden />;
  if (!inHeader) return <span ref={ref} hidden />;

  const open = () => {
    if (hide.current) window.clearTimeout(hide.current);
    const r = ref.current?.getBoundingClientRect();
    if (r) setTip({ x: r.left - 8, y: r.bottom + 6 });
  };
  const close = () => {
    if (hide.current) window.clearTimeout(hide.current);
    hide.current = window.setTimeout(() => setTip(null), 150);
  };
  const stop = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <>
      <span
        ref={ref}
        role="img"
        aria-label="Logo may look small"
        tabIndex={0}
        onPointerEnter={open}
        onPointerLeave={close}
        onFocus={open}
        onBlur={close}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          open();
        }}
        onPointerDown={stop}
        className="absolute -top-[7px] -right-[9px] z-[2] flex size-[16px] items-center justify-center rounded-[4px] text-[var(--hr-warning-500,#f79009)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--hr-primary-600)]"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 1.2 15.2 14.4H.8z" fill="currentColor" stroke="#fff" strokeWidth=".9" strokeLinejoin="round" />
          <path d="M8 6v3.6M8 11.8v.2" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </span>
      {tip
        ? createPortal(
            <div
              role="tooltip"
              onPointerEnter={open}
              onPointerLeave={close}
              onClick={stop}
              onPointerDown={stop}
              // Same pill as the rail tooltips: gray 900, 6px radius, 12px text (Dec 2, 2026).
              className="motion-tap fixed z-[140] flex max-w-[220px] flex-col items-start gap-[6px] rounded-[6px] px-[8px] py-[6px] font-sans text-[12px] leading-[16px] shadow-[0_4px_12px_0_rgba(15,23,42,0.24)]"
              style={{ left: tip.x, top: tip.y, backgroundColor: "var(--hr-gray-900, #101828)", color: "#e2e8f0" }}
            >
              Your logo is square, so it looks small here.
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTip(null);
                  branding.openCompany("White label", "wl-brand", true);
                }}
                className="font-semibold text-white underline underline-offset-2 hover:text-[#cbd5e1]"
              >
                Upload new logo
              </button>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
