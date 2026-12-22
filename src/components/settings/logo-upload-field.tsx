"use client";

import * as React from "react";
import { useBranding } from "@/components/branding/branding-provider";
import { Eye, ImageUp, Loader2, Trash2, UploadCloud, Wand2 } from "lucide-react";
import { useLogoFixNote, useLogoFixes, useSurfaceLuminance } from "@/components/nav/brand-mark";
import { LOGO_MAX_HEIGHT, type FixNoteStyle } from "@/design/branding";
import { AccountLogo } from "@/components/accounts/account-logo";
import type { AccountLogoSpec } from "@/components/accounts/account-logo";
import { cn } from "@/lib/utils";
import { LogoChecklist } from "@/components/settings/logo-checks";
import { LogoCropModal } from "@/components/settings/logo-crop-modal";
import { useBrandOptional } from "@/components/accounts/brand-store";
import { makeDarkLogo } from "@/lib/dark-logo";
import { accounts as seedAccounts, agency as seedAgency } from "@/components/accounts/accounts-data";
import {
  GuideAccordion,
  LogoGuidelines,
  LogoGuidelinesButton,
  LogoGuidelinesModal,
} from "@/components/branding/logo-guidelines";

/**
 * One logo upload.
 *
 * Two of these sit together — the wide logo and the square mark — because the
 * nav needs both and production already asks for both, in two different places
 * and with two different sets of copy. Putting them side by side is most of the
 * fix: the pair is one decision about how the brand appears, not two unrelated
 * fields on two unrelated pages.
 *
 * Production's version of this is a bare dropzone with the constraints written
 * as a sentence underneath and no indication of where the asset ends up. This
 * one previews the result at the size the nav will actually draw it, which is
 * the only question an agency has when uploading: what will this look like?
 */
export function LogoUploadField({
  label,
  hint,
  aspect,
  src,
  fallback,
  onPick,
  onRemove,
}: {
  label: string;
  hint: string;
  /** Shape of the drop target, so wide and square read as different things. */
  aspect: "wide" | "square";
  src?: string;
  /** Drawn when nothing is uploaded — the square field shows the real fallback. */
  fallback?: AccountLogoSpec;
  onPick: (dataUrl: string) => void;
  onRemove: () => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [over, setOver] = React.useState(false);

  const read = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    // A data URL, not an object URL: this is a prototype with no server, and an
    // object URL dies with the page while the value has to survive a re-render.
    reader.onload = () => onPick(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-[4px]">
      <span className="text-[13px] leading-[18px] font-medium text-pg-text">
        {label}
      </span>

      <div className="flex items-start gap-[12px]">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            read(e.dataTransfer.files[0]);
          }}
          className={cn(
            "flex shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-pg-bg",
            "shadow-[inset_0_0_0_1px_var(--pg-border)]",
            aspect === "wide" ? "h-[72px] w-[168px]" : "size-[72px]",
            over && "shadow-[inset_0_0_0_2px_var(--brand)]",
          )}
        >
          {src ? (
            <img
              src={src}
              alt=""
              className="max-h-full max-w-full object-contain p-[8px]"
            />
          ) : aspect === "square" && fallback ? (
            // The square field shows what the nav draws today, so "no logo" is
            // visibly a state with a result rather than an empty box.
            <AccountLogo logo={fallback} size={44} radius={999} />
          ) : (
            <ImageUp size={20} aria-hidden="true" className="text-pg-faint" />
          )}
        </div>

        <div className="flex min-w-0 flex-col items-start gap-[6px]">
          <p className="text-[12.5px] leading-[17px] text-pg-muted">{hint}</p>
          <div className="flex items-center gap-[8px]">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="motion-tap flex h-[32px] items-center rounded-[8px] bg-pg-surface px-[12px] text-[13px] leading-none font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg-bg"
            >
              {src ? "Replace" : "Upload"}
            </button>
            {src ? (
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove ${label}`}
                className="motion-tap flex size-[32px] items-center justify-center rounded-[8px] text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border)] hover:text-[color:var(--hr-error-600)]"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => read(e.target.files?.[0])}
      />
    </div>
  );
}

/**
 * One brand asset, as a settings ROW rather than a stacked field.
 *
 * The shape Ashwin drew on Nov 6, and the reason it is worth having over
 * `LogoUploadField`: the wide logo and the square mark are the same kind of
 * decision, and the two were being drawn as two different controls — one with
 * a 190×120 preview, a sentence of sizing and a worded Remove; the other with
 * a 72px preview, a hint and a trash glyph. An agency looking at both saw two
 * fields and had to work out they were a pair.
 *
 * Here they are one row repeated: preview on the left, name and what it is
 * for in the middle, the two buttons hard right. Scanning down, the only
 * things that differ between the two rows are the words and the shape of the
 * preview — which is exactly what does differ about them.
 *
 * `spec` is split out of `hint` on purpose. "Shown in the expanded navigation
 * and emails" answers WHERE it goes; "350 × 180 px · up to 2.5 MB" answers
 * what to supply. They are read at different moments — the first when
 * deciding whether to bother, the second with a file picker already open —
 * and running them together as one paragraph buries the second.
 */
export function BrandAssetRow({
  label,
  hint,
  spec,
  aspect,
  src: shownSrc,
  fallback,
  onPick,
  onRemove,
  error,
  compact = false,
  guide = false,
  owner = "agency",
  darkFor,
  footer,
  otherSrc,
  onUseAsIcon,
  place,
  choice,
  swap,
  aside,
  pickRef,
  brandName,
}: {
  /** Shown next to a square logo in the modal's header preview. */
  brandName?: string;
  /** Beside the upload tile, same row: e.g. "or" and the initials avatar (Dec 2, 2026). */
  aside?: React.ReactNode;
  /** Lets the page open this row's file picker from its own control. */
  pickRef?: React.MutableRefObject<(() => void) | null>;
  /** Under the copy, above the tiles: e.g. Square logo's "Upload or initials" choice (Dec 2, 2026). */
  choice?: React.ReactNode;
  /** In place of the upload tiles: e.g. the initials avatar when initials are chosen. */
  swap?: React.ReactNode;
  /**
   * Where the upload tile sits next to the copy (Dec 2, 2026): under it or
   * beside it, whatever the width. Unset: beside from 620px, under below.
   */
  place?: "below" | "beside";
  /**
   * Upload modal version (Dec 2, 2026): the other slot's current image, shown
   * in the crop modal — the sidebar icon on the full logo row, the full logo
   * on the icon row.
   */
  otherSrc?: string;
  /**
   * Upload modal version, full logo row only: the crop modal can route a
   * square or tall upload to the sidebar icon instead.
   */
  onUseAsIcon?: (src: string, name: string) => void;
  /** A strip under the tiles, inside the card (e.g. the sidebar avatar). */
  footer?: React.ReactNode;
  /**
   * Light and dark versions (proto darkLogosAgency / darkLogosSub, Nov 26,
   * 2026): which account and asset the dark slot writes to. The dark version
   * goes straight to the brand store.
   */
  darkFor?: { accountId: string; kind: "wordmark" | "logo" };
  /** Whose sidebar icon this is — picks the agency or sub-account shape. */
  owner?: "agency" | "sub";
  /**
   * Full logo rows: a "Logo guidelines" button under the spec (Nov 24, 2026)
   * — a modal, or an accordion under the row (proto `logoGuide`). Compact
   * rows always use the modal.
   */
  guide?: boolean;
  /**
   * One line, never wrapped (Nov 24): smaller preview and 36px buttons, for
   * a modal column. Both rows keep Replace / Remove beside the copy.
   */
  compact?: boolean;
  label: string;
  /** Shown under the spec when an upload is refused (Nov 23). */
  error?: string;
  /** Where the asset is used. */
  hint: string;
  /** What to supply: ratio, size, weight. */
  spec: string;
  aspect: "wide" | "square";
  src?: string;
  fallback?: AccountLogoSpec;
  onPick: (dataUrl: string, fileName?: string) => void;
  onRemove: () => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const { proto } = useBranding();
  const brand = useBrandOptional();
  // Dark slot: on for this owner and wired to an account.
  // With Color mode in Themes on, the agency's rectangle and square each have their own control (Dec 10, 2026).
  const kindOn =
    owner === "sub" || !(proto.themeMode ?? true) || (darkFor?.kind === "wordmark" ? (proto.darkWordmark ?? true) : (proto.darkIcon ?? true));
  const darkOn = Boolean(darkFor && brand) && kindOn && (owner === "sub" ? proto.darkLogosSub : proto.darkLogosAgency);
  const darkKey = darkFor?.kind === "wordmark" ? "wordmarkDarkSrc" : "logoDarkSrc";
  const darkSrc = darkOn && darkFor ? brand?.uploads[darkFor.accountId]?.[darkKey] : undefined;
  /*
   * The light logo, never the dark one (Dec 21, 2026). In dark mode the
   * accounts hook swaps each dark version in for the surfaces (modeUploads),
   * so a page that passes `agency.wordmarkSrc` hands this row the DARK logo as
   * `src`. Read as a new light logo, it remade the dark version from itself,
   * which changed its hash, which remade it again: the dark tile spun forever.
   * Undo the swap here, once, for every caller: the light upload from the
   * store, else the account's own seeded logo (what light mode shows with
   * nothing uploaded). None at all means the light logo was removed.
   */
  const rawUp = darkFor ? brand?.uploads[darkFor.accountId] : undefined;
  const rawDark = darkFor ? rawUp?.[darkKey] : undefined;
  const lightKey = darkFor?.kind === "wordmark" ? "wordmarkSrc" : "logoSrc";
  const swapped = Boolean(shownSrc && rawDark && shownSrc === rawDark);
  const seed = darkFor ? [seedAgency, ...seedAccounts].find((a) => a.id === darkFor.accountId) : undefined;
  const src = swapped ? (rawUp?.[lightKey] ?? seed?.[lightKey]) : shownSrc;
  /*
   * Dark logo made for you (proto darkLogoAuto "auto", default, Dec 11, 2026):
   * only the light tile until a light logo exists (uploaded, or carried over
   * from the legacy navigation); then the dark tile appears with a version made
   * from it. Uploading a dark one replaces it; a new light logo remakes it,
   * unless the dark one was uploaded by hand.
   */
  const autoDark = (proto.darkLogoAuto ?? "auto") === "auto";
  const genKey = darkFor ? `darkLogoGen:${darkFor.accountId}:${darkFor.kind}` : null;
  const madeFrom = genKey && typeof window !== "undefined" ? window.localStorage.getItem(genKey) : null;
  const lightHash = src ? hashSrc(src) : null;
  const generated = Boolean(darkSrc && madeFrom);
  // A light logo the stand-in model couldn't read: stop spinning, keep the slot uploadable.
  const [failedFor, setFailedFor] = React.useState<string | null>(null);
  const needDark =
    autoDark && darkOn && Boolean(src) && failedFor !== lightHash && (!darkSrc || (generated && madeFrom !== lightHash));
  const making = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!darkFor || !brand || !genKey) return;
    if (autoDark && !src && darkSrc && madeFrom) {
      // The light logo went: so does the dark one made from it.
      brand.clear(darkFor.accountId, darkKey);
      window.localStorage.removeItem(genKey);
      return;
    }
    if (!needDark || !src || making.current === lightHash) return;
    making.current = lightHash;
    makeDarkLogo(src)
      .then((url) => {
        if (making.current !== lightHash) return;
        window.localStorage.setItem(genKey, lightHash!);
        brand.set(darkFor.accountId, darkKey, url);
      })
      .catch(() => {
        if (making.current === lightHash) setFailedFor(lightHash);
      })
      .finally(() => {
        if (making.current === lightHash) making.current = null;
      });
  });
  const revealDark = darkOn && (!autoDark || Boolean(src));
  // Which slot the next file is for, and the crop modal while it is open.
  const target = React.useRef<"light" | "dark">("light");
  const [cropFor, setCropFor] = React.useState<{ to: "light" | "dark"; file?: File } | null>(null);
  const crop = proto.logoCrop;

  const take = (src: string, name: string | undefined, to: "light" | "dark") => {
    if (to === "dark" && darkFor) {
      // Uploaded by hand: no longer the made one, so a new light logo leaves it alone.
      if (genKey) window.localStorage.removeItem(genKey);
      brand?.set(darkFor.accountId, darkKey, src);
    }
    else onPick(src, name);
  };
  const read = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const to = target.current;
    const reader = new FileReader();
    reader.onload = () => take(String(reader.result), file.name, to);
    reader.readAsDataURL(file);
  };
  /**
   * A file dropped on a tile. Crop on (the default, Nov 26, 2026): the crop
   * modal opens with the dropped file already in it — drag and drop stays,
   * cropping still happens.
   */
  const dropTo = (to: "light" | "dark", f: File | undefined) => {
    if (crop) {
      if (f && f.type.startsWith("image/")) setCropFor({ to, file: f });
      return;
    }
    target.current = to;
    read(f);
  };
  /**
   * Upload: the file picker, always. With crop on, the chosen file then opens
   * in the crop modal — pick first, crop second, the way GitHub, Square,
   * Zoho, Uxcel, and Contra do it (Nov 26, 2026 research).
   */
  React.useEffect(() => {
    if (!pickRef) return;
    pickRef.current = () => pick("light");
    return () => {
      pickRef.current = null;
    };
  });
  const pick = (to: "light" | "dark") => {
    target.current = to;
    inputRef.current?.click();
  };

  // The square asset previews as a circle by default (Nov 24, 2026) — it is
  // the account's avatar. See IconShape.
  /*
   * Sidebar icon shape (Nov 25, 2026): agency square (its rail mark is
   * square), sub-account circle (rail avatars are circles). Separate proto
   * controls. Either way a dashed drop target with the icon cropped inside.
   */
  const shape = aspect === "square" ? (owner === "sub" ? proto.subIconShape : proto.agencyIconShape) : null;
  const round = shape === "circle";
  /*
   * Smart upload checks (proto logoChecks, Nov 26, 2026): once a full logo
   * is uploaded, a checklist drawn with that file replaces the sample
   * guidelines.
   */
  const checks = proto.logoChecks && aspect === "wide" && Boolean(src);
  // Logo guidelines can be switched off (proto logoGuides, Nov 25, 2026).
  // Guidelines stay after upload, next to the checks (Nov 26, 2026).
  guide = guide && proto.logoGuides;
  const asAccordion = guide && !compact && proto.logoGuide === "accordion";
  // What the header did to an awkward full logo (proto logoAutoFix).
  const fixNote = useLogoFixNote(aspect === "wide" ? src : undefined);
  // The preview shows the same backdrop the header uses.
  const fixes = useLogoFixes(aspect === "wide" ? src : undefined);
  const previewPlate = fixes.resolve(useSurfaceLuminance(null, fixes.enabled)).plate;
  const [guideOpen, setGuideOpen] = React.useState(false);

  /*
   * Upload tiles (Nov 26, 2026, Ashwin): one tile per version, each with its
   * own upload, replace, and remove — no shared Upload / Remove buttons that
   * have to guess which version you meant. The shape every common upload
   * component settles on: click or drop on the tile, then act on the file
   * from the tile itself.
   */

  /*
   * One card per asset (Nov 26, 2026, layout C), with the light and dark
   * tiles in labelled columns (layout A). Before upload the card's footer
   * holds the guidelines; after upload, the checks — the guidelines move
   * behind an info icon on the check's heading.
   */
  const showChecks = checks && Boolean(src);
  // Ideal size inside the empty upload tile (proto specPlace, Dec 2, 2026). Gone once uploaded.
  // "desc" (default, Dec 3, 2026): shaped tiles, ideal size under the description.
  const specInTile = proto.specPlace !== "text" && proto.specPlace !== "desc";
  const framed = proto.assetFrame === "cards";
  const showGuide = guide && !showChecks && aspect === "wide";
  return (
    <section
      aria-label={label}
      className={cn(
        "@container flex w-full flex-col",
        // Cards: a bordered card. Dividers (default): open rows; the page
        // draws a rule between assets (proto assetFrame).
        framed
          ? "overflow-hidden rounded-[10px] bg-pg-surface shadow-[inset_0_0_0_1px_var(--pg-border)]"
          : "gap-[12px]",
      )}
    >
      {/*
        One row, layout A (Nov 26, 2026): what the asset is on the left, then
        a column per sidebar — header over tile. Stacks when the card is too
        narrow for the row (container query, so the onboarding modal stacks
        while the settings page does not).
      */}
      <div
        className={cn(
          // Copy up to 400px, tiles right after it — not pushed to the edge.
          // The copy gives way first; the tiles keep their slot size.
          place === "below"
            ? "flex flex-col gap-y-[12px]"
            : place === "beside"
              ? "flex flex-row flex-wrap items-start gap-x-[16px] gap-y-[12px]"
              : "flex flex-col gap-y-[12px] @[620px]:flex-row @[620px]:items-start @[620px]:gap-x-[32px]",
          !framed ? "" : compact ? "px-[12px] py-[12px]" : "px-[16px] py-[14px]",
        )}
      >
        <div className={cn("flex min-w-0 flex-col gap-[2px]", place === "beside" ? "min-w-[160px] flex-1" : place ? "" : "@[620px]:max-w-[400px] @[620px]:flex-1")}>
          <span className="text-[14px] leading-[20px] font-semibold text-pg-heading">{label}</span>
          <p className="text-[13px] leading-[18px] text-pg-muted">{hint}</p>
          {specInTile ? null : <p className="text-[13px] leading-[18px] text-pg-muted">{spec}</p>}
          {fixNote && proto.fixNotePlacement === "text" ? (
            <FixNote note={fixNote} style={proto.fixNoteStyle} className="mt-[4px]" />
          ) : null}
          {error ? (
            <p role="alert" className="text-[13px] leading-[18px] text-[var(--hr-error-600,#d92d20)]">
              {error}
            </p>
          ) : null}
        </div>
        {choice}
        {/* The tiles sit together, 16px apart (Nov 26, 2026). */}
        {swap ?? (
        <div className="flex flex-wrap items-start gap-[16px] @[620px]:shrink-0 @[620px]:flex-nowrap">
        {(revealDark ? (["light", "dark"] as const) : (["light"] as const)).map((slot) => {
          const light = slot === "light";
          return (
            <div key={slot} className="flex min-w-0 flex-col gap-[6px]">
              {/* Same style as a form field's label (Nov 26, 2026). Light only: no label (Dec 2, 2026). */}
              {revealDark ? (
                <span className="text-[13px] leading-[18px] text-pg-text">
                  {aspect === "wide" ? (light ? "Light logo" : "Dark logo") : light ? "Light icon" : "Dark icon"}
                </span>
              ) : null}
              <UploadTile
                slot={slot}
                showSlot={revealDark}
                {...(!light && autoDark && needDark ? { busy: true } : {})}
                {...(!light && autoDark ? { noRemove: true } : {})}
                assetLabel={label}
                src={light ? src : darkSrc}
                wide={aspect === "wide"}
                round={round}
                compact={compact}
                {...(light && fallback && aspect === "square" ? { fallback } : {})}
                {...(light && previewPlate ? { plate: previewPlate } : {})}
                badge={light && fixNote && (proto.fixBadge || proto.fixTooltip) ? <FixBadge note={fixNote} tooltip={proto.fixTooltip} round={false} /> : null}
                {...(specInTile && light ? { spec, boxed: proto.specPlace === "box", below: proto.specPlace === "below" } : {})}
                {...(proto.specPlace === "desc" ? { below: true } : {})}
                onPick={() => pick(slot)}
                onDrop={(f) => dropTo(slot, f)}
                onRemove={() => (light ? onRemove() : darkFor && brand?.clear(darkFor.accountId, darkKey))}
              />
              {!light && autoDark && generated && !needDark ? (
                <span className="flex items-center gap-[4px] text-[12px] leading-[16px] text-pg-muted">
                  <Wand2 size={12} aria-hidden="true" className="shrink-0" />
                  Made from your logo
                </span>
              ) : null}
            </div>
          );
        })}
        {aside}
        </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (crop && f && f.type.startsWith("image/")) setCropFor({ to: target.current, file: f });
          else read(f);
          e.target.value = "";
        }}
      />

      {guide && !asAccordion && guideOpen ? <LogoGuidelinesModal onClose={() => setGuideOpen(false)} /> : null}
      {cropFor ? (
        <LogoCropModal
          kind={aspect}
          round={round}
          surface={cropFor.to === "dark" ? DARK_TILE : navSurface()}
          title={`${cropFor.to === "dark" ? (owner === "sub" ? "Dark version · " : "Dark sidebar version · ") : ""}${label}`}
          {...(cropFor.file ? { initialFile: cropFor.file } : {})}
          {...(proto.brandingPhase === "modal"
            ? {
                // Upload modal (Dec 2, 2026): guidelines and checks live in the modal.
                assist: {
                  guides: proto.modalGuides,
                  ...(otherSrc ? { otherSrc } : {}),
                  ...(brandName ? { brandName } : {}),
                  ...(aspect === "wide" && onUseAsIcon
                    ? {
                        onUseAsIcon: (dataUrl: string, fileName: string) => {
                          onUseAsIcon(dataUrl, fileName);
                          setCropFor(null);
                        },
                      }
                    : {}),
                },
              }
            : {})}
          onClose={() => setCropFor(null)}
          onDone={(src, name) => {
            take(src, name, cropFor.to);
            setCropFor(null);
          }}
        />
      ) : null}

      {footer ? (
        <div className={cn(framed && "border-t border-pg-border", !framed ? "pt-[4px]" : compact ? "px-[12px] py-[12px]" : "px-[16px] py-[14px]")}>{footer}</div>
      ) : null}

      {(fixNote && proto.fixNotePlacement === "row") || showChecks || showGuide ? (
        <div
          className={cn(
            "flex flex-col gap-[12px]",
            framed && "border-t border-pg-border bg-[color-mix(in_oklab,var(--pg-bg)_60%,transparent)]",
            !framed ? "" : compact ? "px-[12px] py-[12px]" : "px-[16px] py-[14px]",
          )}
        >
          {/* "We adjusted your logo" (proto fixNotePlacement). */}
          {fixNote && proto.fixNotePlacement === "row" ? <FixNote note={fixNote} style={proto.fixNoteStyle} /> : null}

          {showChecks && src ? (
            <LogoChecklist
              src={src}
              compact={compact}
              bare={framed}
              {...(darkSrc ? { darkSrc } : {})}
              {...(darkOn && darkFor && !darkSrc
                ? {
                    onUseAsDark: () => {
                      brand?.set(darkFor.accountId, darkKey, src);
                      onRemove();
                    },
                  }
                : {})}
            />
          ) : null}

          {showGuide ? (
            asAccordion || compact ? (
              <GuideAccordion
                bare={framed}
                title="Show logo guidelines"
                openTitle="Hide logo guidelines"
                icon={<Eye size={16} aria-hidden="true" className="shrink-0 text-pg-muted" />}
              >
                <LogoGuidelines compact={compact} />
              </GuideAccordion>
            ) : (
              <LogoGuidelinesButton onClick={() => setGuideOpen((o) => !o)} />
            )
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

const DARK_TILE = "#1d2939";
/** The empty tile's "Upload" ink: primary-600 in light; a lighter step on a dark plane, where 600 misses 4.5:1. */
const UPLOAD_INK = "text-[var(--hr-primary-600)] [[data-page-theme=dark]_&]:text-[var(--hr-primary-400)]";

/** A short fingerprint of a logo's data URL: which light logo a made dark version came from. */
function hashSrc(src: string): string {
  let h = 5381;
  for (let i = 0; i < src.length; i += 7) h = ((h << 5) + h + src.charCodeAt(i)) | 0;
  return `${src.length}:${h >>> 0}`;
}
/** Content width of an empty boxed tile: fits the longest ideal-size line on one line. */
const BOXED_W = 268;

/** The live sidebar colour, for the crop preview. */
function navSurface(): string {
  const el = document.querySelector("[data-nav-column]");
  const bg = el ? getComputedStyle(el).getPropertyValue("--nav-bg").trim() : "";
  return bg || "#ffffff";
}

/**
 * One version of an asset as an upload tile (Nov 26, 2026): the preview on
 * the surface it is for (white for light sidebars, gray 800 for dark), a
 * dashed drop zone while empty, and the file's own actions in the footer.
 * Crop on: no drag and drop; the tile opens the crop modal.
 */
function UploadTile({
  slot,
  showSlot,
  assetLabel,
  src,
  wide,
  round,
  fallback,
  plate,
  badge,
  onPick,
  onDrop,
  onRemove,
  spec,
  boxed = false,
  below = false,
  busy = false,
  noRemove = false,
}: {
  /** The dark version is being made (proto darkLogoAuto): a spinner in place of the preview. */
  busy?: boolean;
  /** No remove button: the made dark version is replaced by uploading, not removed. */
  noRemove?: boolean;
  /**
   * Shaped tiles, caption below (proto specPlace "below", Dec 2, 2026,
   * default): a rectangle tile for the rectangle logo and a square one for
   * the square logo, so the shape says what goes in; the ideal size sits
   * under the tile and stays after upload.
   */
  below?: boolean;
  /**
   * Equal-width empty tiles (proto specPlace "box", Dec 2, 2026): roomier
   * padding, "Click to upload" and the ideal size on one line each, for the
   * full logo and the icon alike. Back to the slot size once uploaded.
   */
  boxed?: boolean;
  /** Ideal size, shown while the tile is empty: inside a wide tile, under a square one. */
  spec?: string;
  slot: "light" | "dark";
  /** Name the slot (Light / Dark) — only when there are two. */
  showSlot: boolean;
  assetLabel: string;
  src?: string;
  wide: boolean;
  round: boolean;
  compact: boolean;
  fallback?: AccountLogoSpec;
  plate?: string;
  badge?: React.ReactNode;
  onPick: () => void;
  onDrop: (f: File | undefined) => void;
  onRemove: () => void;
}) {
  const [over, setOver] = React.useState(false);
  const dark = slot === "dark";
  const what = `${showSlot ? (dark ? "dark " : "light ") : ""}${assetLabel.toLowerCase()}`;
  const surface = dark ? DARK_TILE : "#ffffff";
  /*
   * An EMPTY light-slot tile is a drop zone, not a logo preview, so it wears
   * the page's own surface: white in light (unchanged), the dark surface on a
   * dark plane, with a dark hover. A filled light tile stays #fff — it shows
   * the logo on the ground it is drawn for. Dec 22.
   */
  const idle = !src && !dark && !over;
  /*
   * Sized to what the sidebar draws (Nov 26, 2026): the full logo's box
   * (Logo width × 28) or the 32px icon, plus 16px padding all round — so
   * the tile is the slot, not a full-width banner.
   */
  const logoWidth = useBranding().proto.logoWidth;
  const boxW = wide ? (logoWidth === "auto" ? 168 : Number(logoWidth)) : below ? 48 : 32;
  const boxH = wide ? LOGO_MAX_HEIGHT : below ? 48 : 32;
  return (
    /*
     * No footer: an empty tile says "Click to upload", a filled one shows
     * Replace on hover, and Remove is a small secondary icon button on the
     * preview's top-right corner.
     */
    <div className="relative flex max-w-full flex-col items-start gap-[6px]">
      <div className="relative">
        <button
          type="button"
          onClick={onPick}
          aria-label={src ? `Replace ${what}` : `Upload ${what}`}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            onDrop(e.dataTransfer.files[0]);
          }}
          className={cn(
            "group/tile motion-tap relative box-content flex items-center justify-center gap-[6px] overflow-hidden rounded-[8px] p-[16px] text-center",
            wide && spec && !src && !boxed && !below && "flex-wrap content-center gap-y-[4px]",
            below && !wide && !src && "flex-col gap-[2px]",
            boxed && !src && "flex-wrap content-center gap-y-[4px] px-[24px] py-[20px]",
            !src
              ? dark
                ? "border border-dashed border-white/25"
                : "border border-dashed border-pg-border-strong"
              : "shadow-[inset_0_0_0_1px_rgba(16,24,40,0.08)]",
            over && "outline-2 outline-offset-0 outline-[var(--hr-primary-600)]",
            idle && "bg-pg-surface [[data-page-theme=dark]_&]:hover:bg-pg-row-border",
          )}
          style={{ ...(boxed && !src ? { width: BOXED_W } : { width: boxW, ...(wide && spec && !src && !below ? { minHeight: boxH } : { height: boxH }) }), ...(idle ? null : { background: over ? (dark ? "#26324a" : "var(--hr-primary-25,#f5f8ff)") : surface }) }}
        >
          {busy ? (
            <span role="status" className="flex items-center gap-[6px] text-[12px] leading-[16px] font-medium text-white/80">
              <Loader2 size={14} aria-hidden="true" className="shrink-0 animate-spin" />
              {wide ? "Creating dark version…" : <span className="sr-only">Creating dark version</span>}
            </span>
          ) : src ? (
            wide ? (
              <span
                className={cn("inline-flex max-w-full items-center", plate && "rounded-[6px] px-[8px] py-[4px]")}
                style={plate ? { background: plate } : undefined}
              >
                <img src={src} alt="" style={{ maxHeight: boxH, maxWidth: boxW }} className="object-contain" />
              </span>
            ) : (
              <img
                src={src}
                alt=""
                className={cn(below ? "size-[48px]" : "size-[32px]", "object-cover", round ? "rounded-full" : below ? "rounded-[10px]" : "rounded-[8px]")}
                // The icon-edge hairline is a light-surface aid; on the dark tile it reads as a white ring.
                style={dark ? undefined : { outline: "1px solid var(--icon-edge, transparent)", outlineOffset: -1 }}
              />
            )
          ) : (
            <>
              <UploadCloud size={16} aria-hidden="true" className={cn("shrink-0", dark ? "text-white/80" : UPLOAD_INK)} />
              {wide || boxed ? (
                <span className={cn("text-[13px] leading-[18px] font-semibold whitespace-nowrap", dark ? "text-white" : UPLOAD_INK)}>
                  Click to upload
                </span>
              ) : below ? (
                <span className={cn("text-[12px] leading-[16px] font-semibold", dark ? "text-white" : UPLOAD_INK)}>Upload</span>
              ) : null}
              {(wide || boxed) && spec && !below ? (
                <span className={cn("basis-full text-[12px] leading-[16px] font-normal", boxed && "whitespace-nowrap", dark ? "text-white/70" : "text-pg-muted")}>{spec}</span>
              ) : null}
            </>
          )}
          {/* Hover hint on a filled tile: the whole tile replaces. */}
          {src ? (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#101828]/55 text-[12px] font-semibold text-white opacity-0 transition-opacity group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100">
              {src ? "Replace" : "Upload"}
            </span>
          ) : null}
        </button>
        {src && !noRemove && !busy ? (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${what}`}
            title="Remove"
            className="motion-tap absolute -top-[8px] -right-[8px] flex size-[24px] items-center justify-center rounded-[6px] bg-pg-surface text-pg-muted shadow-[0_1px_2px_rgba(16,24,40,0.05),inset_0_0_0_1px_var(--pg-border)] hover:bg-pg hover:text-[var(--hr-error-600)]"
          >
            <Trash2 size={12} aria-hidden="true" />
          </button>
        ) : null}
        {badge}
      </div>
      {/* No caption under the tile: sizes clashed with the description, and the initials show in Sidebar avatar (Dec 2, 2026). */}
      {/* A square tile is too small to hold the ideal size, so it sits right under it while empty. */}
      {below && spec ? (
        // Square: the caption doesn't widen the tile's column, so whatever sits beside the tile stays on its row.
        <span className={cn("text-[13px] leading-[18px] text-pg-muted", !wide && "w-0 min-w-full whitespace-nowrap")} style={wide ? { maxWidth: 360 } : undefined}>
          {spec}
        </span>
      ) : null}
      {!wide && !boxed && !below && spec && !src ? <span className="max-w-[200px] text-[13px] leading-[18px] text-pg-muted">{spec}</span> : null}
    </div>
  );
}

/**
 * "We adjusted your logo" (Nov 25, 2026), in one of five treatments —
 * proto `fixNoteStyle`:
 *  text     plain primary text with the wand
 *  tag      a pill
 *  callout  an info box, primary tint
 *  success  a green alert with a title
 *  neutral  a grey note
 */
function FixNote({ note, style, className }: { note: string; style: FixNoteStyle; className?: string }) {
  const body = note.replace(/^We adjusted your logo: /, "").replace(/\.$/, "");
  const sentence = body.charAt(0).toUpperCase() + body.slice(1);
  if (style === "text") {
    return (
      <p className={cn("flex items-start gap-[6px] text-[13px] leading-[18px] text-[var(--hr-primary-600)]", className)}>
        <Wand2 size={14} aria-hidden="true" className="mt-[2px] shrink-0" />
        {note}
      </p>
    );
  }
  if (style === "tag") {
    return (
      <span
        title={note}
        className={cn(
          "inline-flex max-w-full items-center gap-[6px] self-start rounded-full bg-[var(--hr-primary-50)] px-[10px] py-[3px] text-[12px] leading-[16px] font-medium text-[var(--hr-primary-700)] shadow-[inset_0_0_0_1px_var(--hr-primary-200)]",
          className,
        )}
      >
        <Wand2 size={12} aria-hidden="true" className="shrink-0" />
        <span className="truncate">Adjusted for readability · {sentence}</span>
      </span>
    );
  }
  const tone = {
    callout: {
      box: "bg-[var(--hr-primary-50)] shadow-[inset_0_0_0_1px_var(--hr-primary-200)]",
      icon: "text-[var(--hr-primary-600)]",
      title: "text-[var(--hr-primary-700)]",
      body: "text-[var(--hr-primary-700)]",
    },
    success: {
      box: "bg-[var(--hr-success-50)] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--hr-success-600)_30%,transparent)]",
      icon: "text-[var(--hr-success-600)]",
      title: "text-[color:color-mix(in_oklab,var(--hr-success-600)_70%,black)]",
      body: "text-[color:color-mix(in_oklab,var(--hr-success-600)_60%,black)]",
    },
    neutral: {
      box: "bg-pg shadow-[inset_0_0_0_1px_var(--pg-border)]",
      icon: "text-pg-muted",
      title: "text-pg-heading",
      body: "text-pg-muted",
    },
  }[style];
  return (
    <div role="status" className={cn("flex items-start gap-[10px] rounded-[8px] px-[12px] py-[10px]", tone.box, className)}>
      <Wand2 size={16} aria-hidden="true" className={cn("mt-[2px] shrink-0", tone.icon)} />
      <div className="flex min-w-0 flex-col gap-[2px]">
        <span className={cn("text-[14px] leading-[20px] font-medium", tone.title)}>We adjusted your logo</span>
        <span className={cn("text-[13px] leading-[18px]", tone.body)}>{sentence}.</span>
      </div>
    </div>
  );
}

/**
 * The corner badge on an adjusted logo's preview (proto `fixBadge`), with
 * the note as a hover tooltip when `fixTooltip` is on (Nov 25, 2026).
 */
function FixBadge({ note, tooltip, round }: { note: string; tooltip: boolean; round: boolean }) {
  return (
    <span
      tabIndex={tooltip ? 0 : -1}
      aria-label={note}
      className={cn(
        "group/fix absolute flex size-[22px] items-center justify-center rounded-full bg-[var(--hr-primary-600)] text-white shadow-[0_0_0_2px_var(--pg-surface),0_2px_4px_rgba(16,24,40,0.16)] outline-none",
        round ? "top-[0px] left-[0px]" : "-top-[8px] -left-[8px]",
        tooltip && "cursor-help",
      )}
    >
      <Wand2 size={12} aria-hidden="true" />
      {tooltip ? (
        <span
          role="tooltip"
          className="pointer-events-none absolute top-1/2 left-[calc(100%+8px)] z-20 w-[240px] -translate-y-1/2 rounded-[8px] bg-[#101828] px-[10px] py-[8px] text-[12px] leading-[17px] font-normal text-white opacity-0 shadow-[0_12px_16px_-4px_rgba(16,24,40,0.08)] transition-opacity group-hover/fix:opacity-100 group-focus-visible/fix:opacity-100"
        >
          {note}
        </span>
      ) : null}
    </span>
  );
}
