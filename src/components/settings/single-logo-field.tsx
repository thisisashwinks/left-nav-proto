"use client";

/**
 * One logo field (proto logoFields "one", Dec 2, 2026, Ashwin): a single
 * upload, and the modal decides where the file goes.
 *
 *  Square file      → cropped as the square logo, then the modal asks for a
 *                     rectangle logo (skip: the header shows the agency name).
 *  Rectangular file → cropped as the rectangle logo, then the modal asks for
 *                     a square logo (skip: the rail shows your initials).
 *
 * Under the tile, both logos are listed so either can be replaced or removed
 * on its own.
 */

import * as React from "react";
import { Trash2, UploadCloud } from "lucide-react";
import { LogoCropModal } from "./logo-crop-modal";
import { useBranding } from "@/components/branding/branding-provider";
import { LOGO_MAX_HEIGHT } from "@/design/branding";
import { cn } from "@/lib/utils";

type Kind = "wide" | "square";
type Step = { kind: Kind; file?: File; note?: string; skip?: string; then?: boolean };

function navSurface(): string {
  const el = document.querySelector("[data-nav-column]");
  const bg = el ? getComputedStyle(el).getPropertyValue("--nav-bg").trim() : "";
  return bg || "#ffffff";
}

function aspectOf(f: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      resolve(img.naturalHeight ? img.naturalWidth / img.naturalHeight : 3);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => resolve(3);
    img.src = url;
  });
}

export function SingleLogoField({
  wordmark,
  icon,
  initials,
  onWordmark,
  onIcon,
  onRemoveWordmark,
  onRemoveIcon,
}: {
  wordmark?: string;
  icon?: string;
  /** What the square slot shows without a square logo: the initials avatar and its editor. */
  initials: React.ReactNode;
  onWordmark: (src: string, name: string) => void;
  onIcon: (src: string) => void;
  onRemoveWordmark: () => void;
  onRemoveIcon: () => void;
}) {
  const proto = useBranding().proto;
  const input = React.useRef<HTMLInputElement>(null);
  const [step, setStep] = React.useState<Step | null>(null);
  const logoWidth = proto.logoWidth === "auto" ? 168 : Number(proto.logoWidth);

  const route = async (f: File) => {
    const a = await aspectOf(f);
    setStep(
      a < 1.4
        ? { kind: "square", file: f, note: "This logo is square, so it’s your square logo. Next, add a rectangle logo.", then: true }
        : { kind: "wide", file: f, then: true },
    );
  };

  const done = (src: string, name: string) => {
    const s = step;
    if (!s) return;
    if (s.kind === "wide") onWordmark(src, name);
    else onIcon(src);
    // Ask for the other logo when it's missing.
    if (s.then && s.kind === "square" && !wordmark) {
      setStep({
        kind: "wide",
        note: "Square logo saved. Add a rectangle logo for the sidebar header, or skip to show your agency name.",
        skip: "Skip for now",
      });
    } else if (s.then && s.kind === "wide" && !icon) {
      setStep({
        kind: "square",
        note: "Rectangle logo saved. Add a square logo for the rail and browser tab, or skip to use your initials.",
        skip: "Use initials",
      });
    } else setStep(null);
  };

  const shown = wordmark ?? icon;
  return (
    <section aria-label="Logo" className="flex flex-col gap-[12px]">
      <div className="flex flex-col gap-[2px]">
        <span className="text-[14px] leading-[20px] font-semibold text-pg-heading">Logo</span>
        <p className="text-[13px] leading-[18px] text-pg-muted">Upload your logo, rectangular or square. We put it in the right place.</p>
        <p className="text-[13px] leading-[18px] text-pg-muted">Rectangular 3:1 to 6:1, or square 1:1 · Max 2.5 MB</p>
      </div>
      <div className="flex flex-col items-start gap-[6px]">
        <button
          type="button"
          onClick={() => input.current?.click()}
          aria-label={shown ? "Upload another logo" : "Upload logo"}
          className={cn(
            "group/tile motion-tap relative box-content flex items-center justify-center gap-[6px] overflow-hidden rounded-[8px] bg-white p-[16px]",
            shown ? "shadow-[inset_0_0_0_1px_rgba(16,24,40,0.08)]" : "border border-dashed border-pg-border-strong",
          )}
          style={{ width: logoWidth, height: LOGO_MAX_HEIGHT }}
        >
          {shown ? (
            <img src={shown} alt="" className="object-contain" style={{ maxWidth: logoWidth, maxHeight: LOGO_MAX_HEIGHT }} />
          ) : (
            <>
              <UploadCloud size={16} aria-hidden="true" className="shrink-0 text-[var(--hr-primary-600)]" />
              <span className="text-[13px] leading-[18px] font-semibold whitespace-nowrap text-[var(--hr-primary-600)]">Click to upload</span>
            </>
          )}
          {shown ? (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#101828]/55 text-[12px] font-semibold text-white opacity-0 transition-opacity group-hover/tile:opacity-100">
              Upload
            </span>
          ) : null}
        </button>
      </div>

      {/* Both logos, each managed on its own. */}
      <div className="flex flex-col gap-[8px] rounded-[8px] bg-pg px-[12px] py-[10px]">
        <Slot
          label="Rectangle logo"
          empty="Agency name shows in the header"
          {...(wordmark ? { src: wordmark } : {})}
          wide
          onAdd={() => setStep({ kind: "wide" })}
          onRemove={onRemoveWordmark}
        />
        <Slot
          label="Square logo"
          empty="Initials show in the rail"
          {...(icon ? { src: icon } : {})}
          onAdd={() => setStep({ kind: "square" })}
          onRemove={onRemoveIcon}
        />
        {icon ? null : <div className="pt-[4px]">{initials}</div>}
      </div>

      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && f.type.startsWith("image/")) void route(f);
          e.target.value = "";
        }}
      />
      {step ? (
        <LogoCropModal
          key={`${step.kind}-${step.note ?? ""}`}
          kind={step.kind}
          surface={navSurface()}
          title={step.kind === "wide" ? "Rectangle logo" : "Square logo"}
          {...(step.file ? { initialFile: step.file } : {})}
          {...(step.note ? { note: step.note } : {})}
          {...(step.skip ? { skip: { label: step.skip, onClick: () => setStep(null) } } : {})}
          assist={{ guides: proto.modalGuides, ...((step.kind === "wide" ? icon : wordmark) ? { otherSrc: (step.kind === "wide" ? icon : wordmark)! } : {}) }}
          onClose={() => setStep(null)}
          onDone={done}
        />
      ) : null}
    </section>
  );
}

function Slot({
  label,
  empty,
  src,
  wide = false,
  onAdd,
  onRemove,
}: {
  label: string;
  empty: string;
  src?: string;
  wide?: boolean;
  onAdd: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-[10px]">
      <span
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-white shadow-[inset_0_0_0_1px_var(--pg-border)]",
          wide ? "h-[32px] w-[96px] px-[6px]" : "size-[32px]",
          !src && "border border-dashed border-pg-border-strong shadow-none",
        )}
      >
        {src ? <img src={src} alt="" className={cn("object-contain", wide ? "max-h-[20px] max-w-full" : "size-full")} /> : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[13px] leading-[18px] font-medium text-pg-heading">{label}</span>
        <span className="truncate text-[12px] leading-[16px] text-pg-muted">{src ? "In use" : empty}</span>
      </span>
      <button type="button" onClick={onAdd} className="motion-tap text-[13px] leading-[18px] font-semibold text-[var(--hr-primary-600)] hover:underline">
        {src ? "Replace" : "Add"}
      </button>
      {src ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label.toLowerCase()}`}
          className="motion-tap flex size-[24px] items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg-surface hover:text-[var(--hr-error-600)]"
        >
          <Trash2 size={12} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
