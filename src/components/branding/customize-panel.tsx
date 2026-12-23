"use client";

/**
 * Customize theme — every door that edits the theme in place (Nov 18–19):
 *
 *   B  side panel           (proto.customizeTarget "panel")
 *   D  Brand & theme modal  (proto.customizeTarget "modal", the default)
 *   E  White label section / Branding tab (`BrandingThemeSection`)
 *   C  edit-mode palette    (inside nav edit mode)
 *
 * All of them write the theme LIVE, so the real chrome is the preview, and all
 * share one save model (`useThemeDoor`):
 *
 *   Agency-wide  (proto.saveTarget "agency", default, Nov 19) — the theme is
 *                the agency's and every sub-account gets it: a write sets the
 *                agency theme and clears any sub-account's own.
 *   With layouts (proto.saveTarget "layout", Nov 18) — at a sub-account the
 *                theme is that account's own, and "Save to <layout>" carries it
 *                to everyone on the layout (see nav-templates).
 *
 * B, D and E bring their own verbs (Reset to default / Cancel / Save); Cancel,
 * Esc and close put back what was there when the door opened. C has none: the
 * edit session's own Save and Discard decide (edit-session-theme.ts).
 */

import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Building2, ChevronDown, Eye, LayoutTemplate, Lock, SlidersHorizontal, X } from "lucide-react";
import { useNavProfiles } from "@/components/nav/nav-profiles";
import { PlanWall } from "@/components/nav/plan-wall";
import { AGENCY_PLAN_NAMES } from "@/design/plans";
import { useBranding } from "@/components/branding/branding-provider";
import { useSystemDark, useUserMode } from "@/components/branding/branding-applier";
import {
  ContrastWarnings,
  FontField,
  ThemeEditor,
  ThemeModeRow,
  AppearanceRadios,
  ThemePicker,
  ExtendedThemeFields,
  AdvancedThemeFields,
  AdvancedOpenProvider,
  AdvancedAccordion,
  themeTier,
  WindowGradientToggle,
} from "@/components/branding/branding-controls";
import { HeaderSave, Section as PageSection } from "@/components/settings/white-label-parts";
import { Modal } from "@/components/page/modal";
import { accounts as ALL_ACCOUNTS } from "@/components/accounts/accounts-data";
import {
  setEditPaletteAnchor,
  useBrandingAccess,
  useEditPaletteAnchor,
  useEditPaletteSession,
} from "@/components/branding/branding-entry";
import {
  noteThemeEdit,
  registerThemeRestore,
} from "@/components/branding/edit-session-theme";
import { useNavLayout } from "@/components/nav/nav-layout-provider";
import { DEFAULT_TEMPLATE_ID, useNavTemplates } from "@/components/nav/nav-templates";
import { useTheme } from "@/components/theme/theme-provider";
import {
  BRANDING_PRESETS,
  DEFAULT_THEME,
  MORE_OPTIONS_LABELS,
  applyPreset,
  isDefaultTheme,
  resolveTheme,
  withAgencyTheme,
  APPEARANCE_LABELS,
  resolveAppearance,
  type Appearance,
  type BrandingState,
  type BrandingTheme,
} from "@/design/branding";
import { useAnchored } from "@/lib/use-anchored";
import { askThemeScope, keepThemeFor, useThemeScopeAsk, type ThemeScope } from "@/components/branding/theme-scope";
import { cn } from "@/lib/utils";
import { registerNavigationGuard, resolvePendingNavigation } from "@/components/shell/navigation-guard";

const PANEL_WIDTH = 320;
/** Wide enough for 3 theme columns, so it stays short (Nov 19). */
const PALETTE_WIDTH = 600;
/** Wide and short (Ashwin, Nov 19): 4 theme columns, height capped. */
export const MODAL_WIDTH = 760;
export const MODAL_MAX_H = 720;

/**
 * The coachmark card's edge and elevation (nav-tour.tsx), so the modal reads
 * off the canvas the way the tour does without a scrim (Ashwin, Nov 19).
 * Follows the same prototype controls (navTourBorder / navTourShadow).
 */
export function useCoachmarkFrame(dark: boolean): { edge: string; shadow: string } {
  const { navTourBorder, navTourShadow } = useTheme();
  const edge =
    navTourBorder === "stronger"
      ? dark ? "var(--hr-gray-500)" : "var(--hr-gray-400)"
      : navTourBorder === "strong"
        ? dark ? "var(--hr-gray-600)" : "var(--hr-gray-300)"
        : dark ? "var(--hr-gray-700)" : "var(--hr-gray-200)";
  const shadow =
    navTourShadow === "strong"
      ? "0 2px 4px rgba(16,24,40,0.10), 0 20px 24px -4px rgba(16,24,40,0.16), 0 8px 8px -4px rgba(16,24,40,0.08)"
      : "0 12px 16px rgba(16,24,40,0.08)";
  return { edge, shadow };
}

/** Id of the White label section, for "scroll to it" on arrival. */
export const BRANDING_SECTION_ID = "branding-theme-section";

export interface BrandingScope {
  /** Null at agency scope. */
  accountId: string | null;
  accountName?: string;
}

/* ---------------------------------------------------------------------- */
/* Snapshot: what Cancel / Discard puts back                               */
/* ---------------------------------------------------------------------- */

interface ThemeSnapshot {
  agency: BrandingTheme;
  /** Each sub-account's own theme; undefined = it had none. */
  own: Record<string, BrandingTheme | undefined>;
}

function snapshotOf(s: BrandingState): ThemeSnapshot {
  const own: ThemeSnapshot["own"] = {};
  for (const [id, o] of Object.entries(s.overrides)) own[id] = o.theme;
  return { agency: s.agency.theme, own };
}

function restoreSnapshot(s: BrandingState, snap: ThemeSnapshot): BrandingState {
  const overrides = { ...s.overrides };
  for (const id of new Set([...Object.keys(overrides), ...Object.keys(snap.own)])) {
    const cur = { ...overrides[id] };
    const theme = snap.own[id];
    if (theme) cur.theme = theme;
    else delete cur.theme;
    overrides[id] = cur;
  }
  return { ...s, agency: { ...s.agency, theme: snap.agency }, overrides };
}

/* ---------------------------------------------------------------------- */
/* The shared save model                                                   */
/* ---------------------------------------------------------------------- */

export function useThemeDoor(scope: BrandingScope) {
  const b = useBranding();
  const templates = useNavTemplates();
  const agencyWide = b.proto.saveTarget === "agency";
  const accountId = agencyWide ? null : scope.accountId;

  const value = accountId ? resolveTheme(b.live, accountId) : b.live.agency.theme;
  const [snap] = React.useState(() => snapshotOf(b.live));
  const [touched, setTouched] = React.useState(false);

  const { writeState, setOverride, setAgencyTheme, setLayoutTheme } = b;
  const write = React.useCallback(
    (theme: BrandingTheme) => {
      setTouched(true);
      if (agencyWide) writeState((s) => withAgencyTheme(s, theme));
      else if (accountId) setOverride(accountId, { theme });
      else setAgencyTheme(theme);
    },
    [agencyWide, accountId, writeState, setOverride, setAgencyTheme],
  );

  // Color mode saved on its own (themeModeLayout "separate", Dec 23, 2026): undoing the theme keeps the mode.
  const keepMode = (b.proto.themeMode ?? true) && (b.proto.themeModeLayout ?? "separate") === "separate";
  const revert = React.useCallback(() => {
    writeState((s) => {
      const r = restoreSnapshot(s, snap);
      return keepMode ? { ...r, agency: { ...r.agency, theme: { ...r.agency.theme, appearance: s.agency.theme.appearance } } } : r;
    });
    setTouched(false);
  }, [writeState, snap, keepMode]);

  const linked = accountId ? templates.linkedFor(accountId) : null;
  const layout = linked && linked.id !== DEFAULT_TEMPLATE_ID && !linked.immutable ? linked : null;

  /** Keep what is on screen. */
  const save = (message?: string) => {
    setTouched(false);
    templates.notify(
      message ?? (agencyWide ? "Theme saved for your agency and all sub-accounts." : "Theme saved."),
    );
  };

  /**
   * Agency-wide save for all sub-accounts, or only the picked ones (Nov 24):
   * the rest keep the theme they had when this edit began.
   */
  const saveScoped = (scope: ThemeScope, message?: string) => {
    if (scope !== "all") {
      writeState((s) => keepThemeFor(s, scope, snap));
      const n = scope.length;
      return save(message ?? `Theme applied to your agency and ${n.toLocaleString("en-US")} sub-account${n === 1 ? "" : "s"}.`);
    }
    save(message);
  };

  /** Layout mode, sub-account on a layout: everyone on it takes the theme. */
  const saveToLayout = () => {
    if (!layout || !accountId) return;
    setLayoutTheme(layout.id, value);
    const others = templates.accountsOnIds(layout.id).filter((id) => id !== accountId);
    for (const id of others) setOverride(id, { theme: value });
    const n = others.length + 1;
    setTouched(false);
    templates.notify(`${layout.name} theme saved to ${n.toLocaleString("en-US")} sub-account${n === 1 ? "" : "s"}.`);
  };

  return {
    value,
    write,
    revert,
    save,
    saveScoped,
    saveToLayout,
    changed: touched,
    agencyWide,
    accountId,
    layout,
    snap,
  };
}

/* ---------------------------------------------------------------------- */
/* Small pieces                                                            */
/* ---------------------------------------------------------------------- */

export function usePageTheme(): "light" | "dark" {
  return useTheme().effective.appTheme === "dark" ? "dark" : "light";
}

export function Btn({
  tone = "secondary",
  children,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "secondary" | "ghost" }) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        "motion-tap flex h-[36px] min-w-0 items-center justify-center gap-[6px] rounded-[8px] px-[14px] text-[14px] leading-[20px] font-medium whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50",
        tone === "primary" &&
          "bg-[var(--hr-primary-600)] text-white hover:bg-[var(--hr-primary-700)] disabled:hover:bg-[var(--hr-primary-600)]",
        tone === "secondary" &&
          "bg-pg-surface text-pg-heading shadow-[inset_0_0_0_1px_var(--pg-border-strong)] hover:bg-pg-bg",
        tone === "ghost" && "px-[8px] text-pg-text hover:bg-pg-bg hover:text-pg-heading",
        className,
      )}
    >
      {children}
    </button>
  );
}

function ViewOnlyNote() {
  return (
    <p className="flex items-start gap-[8px] rounded-[8px] bg-pg-bg px-[12px] py-[10px] text-[13px] leading-[18px] text-pg-text">
      <Eye size={14} aria-hidden="true" className="mt-[2px] shrink-0 text-pg-muted" />
      You have view-only access. Ask an agency admin to change the theme.
    </p>
  );
}

/**
 * Who a save reaches (Nov 19): agency-wide by default, the layout line when
 * themes ride on layouts.
 */
export function ThemeScopeNote({
  scope,
  compact,
  callout,
}: {
  scope: BrandingScope;
  compact?: boolean;
  /**
   * A callout box at the top of a body (Nov 19, the modal): who a save
   * reaches is the thing to know before picking anything, so it is not left
   * as a quiet line in the header.
   */
  callout?: boolean;
}) {
  const { proto } = useBranding();
  const templates = useNavTemplates();
  const line = callout
    ? "flex items-start gap-[8px] rounded-[8px] bg-[var(--hr-primary-50)] px-[12px] py-[10px] text-[14px] leading-[20px] text-[var(--hr-primary-800,#004eeb)] shadow-[inset_0_0_0_1px_var(--hr-primary-200)] [&>svg]:mt-[2px] [&>svg]:size-[16px] [&>svg]:text-[var(--hr-primary-600)]"
    : "flex items-start gap-[6px] text-[13px] leading-[18px] text-pg-muted";
  if (proto.saveTarget === "agency") {
    return (
      <p className={line}>
        <Building2 size={14} aria-hidden="true" className="mt-[2px] shrink-0" />
        <span>
          {compact
            ? "Applies to your agency and all its sub-accounts."
            : "For your agency. All sub-accounts under it get this theme."}
        </span>
      </p>
    );
  }
  if (!scope.accountId) {
    return (
      <p className={line}>
        <LayoutTemplate size={14} aria-hidden="true" className="mt-[2px] shrink-0" />
        <span>Default for every sub-account whose layout has no theme.</span>
      </p>
    );
  }
  const tpl = templates.linkedFor(scope.accountId);
  const real = tpl && tpl.id !== DEFAULT_TEMPLATE_ID && !tpl.immutable ? tpl : null;
  const n = real ? templates.accountsOn(real.id) : 0;
  return (
    <p className={line}>
      <LayoutTemplate size={14} aria-hidden="true" className="mt-[2px] shrink-0" />
      {real ? (
        <span className="min-w-0">
          Saved with the <span className="font-medium text-pg-text">{real.name}</span> layout
          {` · ${n.toLocaleString("en-US")} sub-account${n === 1 ? "" : "s"}`}
        </span>
      ) : (
        <span>This sub-account has no layout, so the theme is saved for it only.</span>
      )}
    </p>
  );
}

/** Reset to default · Cancel · Save — or the layout variants. */
function DoorFooter({
  door,
  canEdit,
  onCancel,
  onSaved,
  stacked,
  extra,
}: {
  /** Sits after Reset to default (the modal's White label link). */
  extra?: React.ReactNode;
  door: ReturnType<typeof useThemeDoor>;
  canEdit: boolean;
  onCancel: () => void;
  onSaved: () => void;
  /** Narrow (320px panel): buttons stack. */
  stacked?: boolean;
}) {
  if (!canEdit) {
    return (
      <div className="flex justify-end">
        <Btn onClick={onCancel}>Close</Btn>
      </div>
    );
  }
  // No reset (Nov 26, 2026): Default is the first theme in the picker.
  if (door.layout) {
    return (
      <div className="flex flex-col gap-[8px]">
        <Btn
          tone="primary"
          disabled={!door.changed}
          onClick={() => {
            door.saveToLayout();
            onSaved();
          }}
          title={`Save to ${door.layout.name}`}
        >
          <span className="truncate">Save to {door.layout.name}</span>
        </Btn>
        <div className="flex gap-[12px]">
          <Btn onClick={onCancel} className="flex-none">
            Cancel
          </Btn>
          <Btn
            disabled={!door.changed}
            onClick={() => {
              door.save();
              onSaved();
            }}
            className="flex-1"
          >
            <span className="truncate">This sub-account only</span>
          </Btn>
        </div>
      </div>
    );
  }
  return (
    <div className={cn("flex items-center gap-[12px]", stacked && "flex-wrap")}>
      {extra}
      <span className="flex-1" />
      <Btn onClick={onCancel}>Cancel</Btn>
      <Btn
        tone="primary"
        disabled={!door.changed}
        onClick={() => {
          door.save();
          onSaved();
        }}
      >
        Save
      </Btn>
    </div>
  );
}

/** "Logo, CSS, and more" → Agency settings › Company › White label. */
/** A secondary gray button (Ashwin, Nov 19), not a link. */
function MoreOptionsLink({ onBefore, inline }: { onBefore: () => void; inline?: boolean }) {
  const { proto, openCompany } = useBranding();
  return (
    <Btn
      onClick={() => {
        onBefore();
        openCompany("White label");
      }}
      className={inline ? undefined : "self-start"}
    >
      {MORE_OPTIONS_LABELS[proto.moreOptions]}
      <ArrowRight size={14} aria-hidden="true" />
    </Btn>
  );
}

/** Esc = Cancel, for the doors that float over the app. */
export function useEscape(fn: () => void) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) fn();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [fn]);
}

/* ---------------------------------------------------------------------- */
/* B — side panel                                                          */
/* ---------------------------------------------------------------------- */

export function CustomizePanel({ scope, onClose }: { scope: BrandingScope; onClose: () => void }) {
  const { canEdit } = useBrandingAccess();
  const pageTheme = usePageTheme();
  const door = useThemeDoor(scope);
  const { revert, changed } = door;

  const cancel = React.useCallback(() => {
    if (changed) revert();
    onClose();
  }, [changed, revert, onClose]);
  useEscape(cancel);

  return createPortal(
    <aside
      role="dialog"
      aria-label="Customize theme"
      data-page-theme={pageTheme}
      style={{ width: PANEL_WIDTH }}
      className="customize-panel-in fixed top-[8px] right-[8px] bottom-[8px] z-[85] flex max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-[12px] bg-pg-surface font-sans shadow-[0_20px_24px_-4px_rgba(16,24,40,0.08),0_8px_8px_-4px_rgba(16,24,40,0.03),0_0_0_1px_var(--pg-border)]"
    >
      <style>{`
        @keyframes customize-panel-in {
          from { opacity: 0; transform: translate3d(24px, 0, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .customize-panel-in { animation: customize-panel-in var(--dur-base) var(--ease-out) both; }
      `}</style>

      <header className="flex shrink-0 flex-col gap-[4px] px-[16px] pt-[12px] pb-[12px] shadow-[inset_0_-1px_0_0_var(--pg-border)]">
        <div className="flex h-[32px] items-center gap-[8px]">
          <h2 className="min-w-0 flex-1 truncate text-[16px] leading-[24px] font-semibold text-pg-heading">
            Brand &amp; theme
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={cancel}
            className="motion-tap -mr-[4px] flex size-[28px] shrink-0 items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg-bg hover:text-pg-heading"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <ThemeScopeNote scope={scope} compact />
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-[16px]">
        <div className="flex flex-col gap-[20px]">
          {canEdit ? null : <ViewOnlyNote />}
          <ThemeEditor value={door.value} onChange={door.write} disabled={!canEdit} compact />
          {/* Edits so far stay: they are on screen and White label picks up from here. */}
          <MoreOptionsLink onBefore={onClose} />
        </div>
      </div>

      <footer className="shrink-0 px-[16px] py-[12px] shadow-[inset_0_1px_0_0_var(--pg-border)]">
        <DoorFooter door={door} canEdit={canEdit} onCancel={cancel} onSaved={onClose} stacked />
      </footer>
    </aside>,
    document.body,
  );
}

/* ---------------------------------------------------------------------- */
/* D — Brand & theme modal (Nov 19)                                        */
/* ---------------------------------------------------------------------- */

/**
 * Centred, with NO scrim or blur (Ashwin, Nov 19): the point of the modal is
 * the chrome behind it changing, so the page stays at full strength. The
 * backdrop is transparent but still catches clicks, so the page underneath
 * cannot be used mid-edit — and a stray click does not throw edits away.
 */
export function BrandThemeModal({ scope, onClose }: { scope: BrandingScope; onClose: () => void }) {
  const { canEdit } = useBrandingAccess();
  const pageTheme = usePageTheme();
  const door = useThemeDoor(scope);
  const { revert, changed } = door;
  const frame = useCoachmarkFrame(pageTheme === "dark");

  const cancel = React.useCallback(() => {
    if (changed) revert();
    onClose();
  }, [changed, revert, onClose]);
  useEscape(cancel);

  return createPortal(
    <div data-page-theme={pageTheme} className="fixed inset-0 z-[95] flex items-center justify-center p-[16px] font-sans">
      <div aria-hidden="true" className="absolute inset-0" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Brand & theme"
        style={{
          width: MODAL_WIDTH,
          maxHeight: `min(${MODAL_MAX_H}px, calc(100dvh - 32px))`,
          borderColor: frame.edge,
          boxShadow: frame.shadow,
        }}
        // Without a scrim the edge has to come from the box itself: the
        // coachmark's border and shadow, so it lifts off the canvas.
        className="motion-panel-in relative flex max-w-full flex-col overflow-hidden rounded-[8px] border border-solid bg-pg-surface"
      >
        <header className="flex shrink-0 items-start gap-[12px] px-[16px] pt-[12px] pb-[12px] shadow-[inset_0_-1px_0_0_var(--pg-border)]">
          <div className="flex min-w-0 flex-1 flex-col gap-[4px] pt-[4px]">
            <h2 className="text-[16px] leading-[22px] font-semibold text-pg-heading">Brand &amp; theme</h2>
            <p className="text-[13px] leading-[18px] text-pg-muted">
              Changes preview on the sidebar, rail, and top bar behind this window.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={cancel}
            className="motion-tap flex size-[28px] shrink-0 items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg-bg hover:text-pg-heading"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-[16px]">
          <div className="flex flex-col gap-[20px]">
            <ThemeScopeNote scope={scope} callout />
            {canEdit ? null : <ViewOnlyNote />}
            <ThemeEditor value={door.value} onChange={door.write} disabled={!canEdit} columns={4} />
          </div>
        </div>
        <footer className="shrink-0 px-[16px] py-[12px] shadow-[inset_0_1px_0_0_var(--pg-border)]">
          <DoorFooter
            door={door}
            canEdit={canEdit}
            onCancel={cancel}
            onSaved={onClose}
            extra={<MoreOptionsLink onBefore={onClose} inline />}
          />
        </footer>
      </div>
    </div>,
    document.body,
  );
}

/* ---------------------------------------------------------------------- */
/* E — White label section / Branding tab (Nov 19)                         */
/* ---------------------------------------------------------------------- */

/**
 * The theme on the Company page: a section under White label, or the whole
 * of the Branding tab.
 *
 * Drawn the way the page draws everything else (Ashwin, Nov 20): a 16px
 * heading like "White label", then ONE row — label and description on the
 * left, one card on the right — whose parts sit apart on hairlines, like the
 * Brand card's, and whose footer carries the actions: Reset to default on the
 * left, Cancel and "Save and apply" on the right.
 *
 * "Save and apply" asks first (proto `applyConfirm`, on by default): the
 * theme reaches every sub-account, so that is said once more before it does,
 * and a toast confirms it landed.
 *
 * Leaving the page with unsaved edits puts back what was there.
 */
/*
 * Leaving the Branding and theme section with an unapplied theme (Nov 24,
 * 2026): the page's tabs call `requestLeave(go)`; while the section holds
 * unapplied edits it asks first, and `go` runs after Apply to all or Discard.
 */
let leaveGuard: ((go: () => void) => boolean) | null = null;
/*
 * Other sections with unsaved work (White label logos, Dec 1, 2026) add
 * their own guard; the first that holds the leave asks, and its `go` runs
 * the rest of the chain so a second section can still ask after it.
 */
const extraGuards = new Set<(go: () => void) => boolean>();
export function addLeaveGuard(guard: (go: () => void) => boolean): () => void {
  extraGuards.add(guard);
  return () => {
    extraGuards.delete(guard);
  };
}
export function requestLeave(go: () => void) {
  const guards = [...(leaveGuard ? [leaveGuard] : []), ...extraGuards];
  const run = (i: number) => {
    for (let j = i; j < guards.length; j++) {
      if (guards[j]!(() => run(j + 1))) return;
    }
    go();
  };
  run(0);
}

export function BrandingThemeSection({
  asTab = false,
  embedded = false,
  frame,
  advancedInTheme = false,
}: {
  /**
   * White label compact layout (Dec 4, 2026): Advanced sits inside Theme,
   * under the presets, behind an "Advanced controls" button; Apply follows it down.
   */
  advancedInTheme?: boolean;
  asTab?: boolean;
  /** Inside White label, under the logos: no page heading of its own. */
  embedded?: boolean;
  /**
   * White label section menu / accordions (Nov 26, 2026): wraps the Theme
   * and Advanced sections. `node(true)` draws one without its own title.
   */
  frame?: (
    part: "theme" | "advanced" | "mode",
    node: (bare: boolean, hideFooter?: boolean) => React.ReactNode,
    save?: React.ReactNode,
  ) => React.ReactNode;
}) {
  const { canEdit } = useBrandingAccess();
  const { proto } = useBranding();
  const scope = React.useMemo<BrandingScope>(() => ({ accountId: null }), []);
  const door = useThemeDoor(scope);
  const disabled = !canEdit;
  // Advanced theme set (Nov 25, 2026): Minimal until "Advanced options".
  const [advOpen, setAdvOpen] = React.useState(false);
  const advanced = proto.themeSet === "advanced";
  const advInline = proto.advancedOpens === "inline";
  const inTheme = advancedInTheme && advanced;
  const shownOpen = (advInline || inTheme) && advOpen;
  const { minimal, extended } = themeTier(proto.themeSet, shownOpen);
  const agencyWide = proto.saveTarget === "agency";
  const [confirming, setConfirming] = React.useState(false);
  const scopeAsk = useThemeScopeAsk() && agencyWide;
  /*
   * The "Customized sidebar" toggle is gone (Nov 26, 2026): Default is the
   * first theme in the picker. The stash stays for Cancel.
   */
  const [showDefault, setShowDefault] = React.useState(false);
  const stash = React.useRef<BrandingTheme | null>(null);
  const editField = (t: BrandingTheme) => {
    if (showDefault) {
      stash.current = null;
      setShowDefault(false);
    }
    door.write(t);
  };
  /*
   * Leaving with an unsaved theme (Dec 22, 2026): one prompt for every way out —
   * a Company setup tab (requestLeave) or anything the shell guards (a nav row,
   * a page, an account switch). `go` carries on; `stay` drops the move.
   */
  const [leaving, setLeaving] = React.useState<{ go: () => void; stay: () => void } | null>(null);
  /** The move held while Save changes runs the normal Apply flow. */
  const afterApply = React.useRef<{ go: () => void; stay: () => void } | null>(null);
  const finishLeave = (saved: boolean) => {
    const held = afterApply.current;
    afterApply.current = null;
    if (!held) return;
    // After the save renders, so the unmount sees nothing unsaved and does not
    // put the old theme back.
    if (saved) setTimeout(held.go, 0);
    else held.stay();
  };

  const latest = React.useRef(door);
  React.useEffect(() => {
    latest.current = door;
  });
  const field = { value: door.value, onChange: editField, disabled };
  /*
   * Color mode, or Appearance, as its own accordion (Dec 23, 2026; proto
   * themeModeLayout "separate", agency only). It is the signed-in user's own
   * mode, the same one the top bar switch sets, so the two stay in sync and
   * another admin keeps theirs. With a footer (proto modeSave "footer", the
   * default) a pick only previews until Save; Cancel or Discard drops it, and
   * nothing else on the page (picking or undoing a theme) flips it back. With
   * no footer ("auto") a pick saves at once and leaving never asks.
   */
  const modeOn = (proto.themeMode ?? true) && (proto.themeModeLayout ?? "separate") === "separate";
  const modeAuto = (proto.modeSave ?? "footer") === "auto";
  const modeLabel = (proto.modeLabel ?? "color-mode") === "appearance" ? "Appearance" : "Color mode";
  const user = useUserMode();
  const systemDark = useSystemDark();
  const { setPreviewMode } = useBranding();
  const modeTemplates = useNavTemplates();
  const [modeDraft, setModeDraft] = React.useState<Appearance | null>(null);
  const modeValue: Appearance = modeDraft ?? user.choice ?? user.agency;
  const modeDirty = modeOn && !modeAuto && modeDraft !== null && modeDraft !== (user.choice ?? user.agency);
  const pickMode = (a: Appearance) => {
    if (modeAuto) {
      user.set(a);
      return;
    }
    setModeDraft(a);
    setPreviewMode(resolveAppearance(a, systemDark));
  };
  const saveMode = (quiet = false) => {
    if (modeDraft === null) return;
    user.set(modeDraft);
    setModeDraft(null);
    setPreviewMode(null);
    if (!quiet) modeTemplates.notify(`${modeLabel} saved.`);
  };
  const cancelMode = () => {
    setModeDraft(null);
    setPreviewMode(null);
  };
  const modeLatest = React.useRef(modeDirty);
  React.useEffect(() => {
    modeLatest.current = modeDirty;
  });
  // Leaving the page with an unsaved pick drops the preview.
  React.useEffect(() => () => setPreviewMode(null), [setPreviewMode]);
  /*
   * Reset colors (Dec 11, 2026): bottom left of Advanced's footer, always
   * there, active once any Advanced color is set. It goes back to the theme
   * that was picked before (Default if none), keeping font and size.
   */
  const [lastPreset, setLastPreset] = React.useState<string>("highrise");
  if (door.value.presetId && door.value.presetId !== lastPreset) setLastPreset(door.value.presetId);
  const colorsChanged = !door.value.presetId && !isDefaultTheme(door.value);
  const resetColors = () => {
    const p = BRANDING_PRESETS.find((q) => q.id === lastPreset) ?? BRANDING_PRESETS[0]!;
    const next = applyPreset(door.value, p);
    const ex = { ...(next.extras ?? {}) } as Record<string, unknown>;
    for (const k of ["textColor", "iconColor", "hoverBg", "hoverText", "hoverIcon", "selectedBg", "selectedText", "selectedIcon", "railText", "railIcon", "topbarText", "topbarIcon"]) delete ex[k];
    editField({ ...next, extras: ex });
  };
  React.useEffect(() => {
    leaveGuard = (go) => {
      if (!latest.current.changed && !modeLatest.current) return false;
      setLeaving({ go, stay: () => {} });
      return true;
    };
    const unguard = registerNavigationGuard({
      // Re-selecting Company setup itself is not leaving.
      isBlocking: (target) => (latest.current.changed || modeLatest.current) && target !== "agency-company",
      onBlocked: () =>
        setLeaving({ go: () => resolvePendingNavigation(true), stay: () => resolvePendingNavigation(false) }),
    });
    return () => {
      leaveGuard = null;
      unguard();
    };
  }, []);
  React.useEffect(
    () => () => {
      if (latest.current.changed) latest.current.revert();
    },
    [],
  );

  const reach = (what: "mode" | "font") =>
    (what === "mode" ? proto.modeScope : proto.fontScope) === "app"
      ? "Across the whole app."
      : "For the sidebar, sub-account rail, and top bar.";

  const apply = () => {
    setConfirming(false);
    setShowDefault(false);
    stash.current = null;
    door.save("Theme applied successfully.");
    finishLeave(true);
  };

  const cancelTheme = () => {
    setShowDefault(false);
    stash.current = null;
    door.revert();
  };
  /*
   * $97 and $297 agencies (Dec 11, 2026): Themes and Advanced stay open to
   * preview, but Apply carries a lock and opens the same upgrade wall as nav
   * editing. Proto applyLockLabel: "Upgrade to apply" (default) or "Apply".
   */
  const { agencyPlan } = useNavProfiles();
  const planLocked = agencyPlan !== "elite";
  const [wallOpen, setWallOpen] = React.useState(false);
  const applyLabel: React.ReactNode = planLocked ? (
    <span className="inline-flex items-center gap-[6px]">
      <Lock size={14} aria-hidden="true" className="shrink-0" />
      {(proto.applyLockLabel ?? "upgrade") === "upgrade" ? "Upgrade to apply" : "Apply"}
    </span>
  ) : (
    "Apply"
  );
  const applyTheme = canEdit && planLocked
    ? () => setWallOpen(true)
    : canEdit
    ? () => {
        // "All or selected" is itself the confirmation (Nov 24).
        if (scopeAsk) {
          void askThemeScope().then((r) => {
            if (!r) return finishLeave(false);
            setShowDefault(false);
            stash.current = null;
            door.saveScoped(r, r === "all" ? "Theme applied successfully." : undefined);
            finishLeave(true);
          });
        } else if (proto.applyConfirm) setConfirming(true);
        else apply();
      }
    : undefined;
  // For a section header that carries Save and Cancel (proto wlSavePlace).
  const themeSave = <HeaderSave dirty={door.changed} onCancel={cancelTheme} onSave={applyTheme} label={applyLabel} />;
  const themeNode = (bare: boolean, hideFooter = false) => (
      <PageSection
        bare={bare}
        hideFooter={hideFooter}
        title="Theme"
        sub={
          agencyWide
            ? `${minimal ? "Sidebar colors" : "Sidebar colors and font"} for your agency. All sub-accounts under it get this theme.`
            : "Your agency's default theme. Sub-accounts on a layout with its own theme keep that one."
        }
        dirty={door.changed}
        onCancel={cancelTheme}
        onSave={applyTheme}
        saveLabel={applyLabel}
        {...((proto.themeCustom ?? "tile") !== "off" && proto.gradientPlace === "footer" ? { footerStart: <WindowGradientToggle {...field} /> } : {})}
      >
        <AdvancedOpenProvider value={shownOpen}>
        <div className="flex flex-col [&>*+*]:mt-[16px] [&>*+*]:border-t [&>*+*]:border-pg-border [&>*+*]:pt-[16px]">
          {/* No color mode or window gradient in any theme set (Nov 25, 2026). */}
          {/* No inner "Theme" label: the section or accordion header names it (Dec 2, 2026). */}
          <div className="flex flex-col gap-[16px]">
            <ThemeModeRow {...field} />
            {/* "Themes" over the grid once Color mode sits above it (Dec 10, 2026). */}
            {/* Not when the picker heads its own grid (Custom tile + themeHeadings): it read "Themes" twice (Dec 21, 2026). */}
            {(proto.themeMode ?? true) && (proto.themeModeLayout ?? "separate") === "shared" && !((proto.themeCustom ?? "tile") === "tile" && (proto.themeHeadings ?? true)) ? (
              <div className="flex flex-col gap-[4px]">
                <span className="text-[14px] leading-[20px] font-medium text-pg-text">Themes</span>
                <ThemePicker {...field} columns={4} />
              </div>
            ) : (
              <ThemePicker {...field} columns={4} />
            )}
            {/* Contrast warnings live in Advanced when it's its own section (Dec 7, 2026). */}
            {!inTheme || isDefaultTheme(door.value) ? null : <ContrastWarnings theme={door.value} showPass={false} />}
          </div>
          {/* Advanced is its own section below Theme now (Nov 26, 2026). */}
          {inTheme ? (
            <div className="flex flex-col gap-[16px]">
              <button
                type="button"
                aria-expanded={advOpen}
                onClick={() => setAdvOpen((o) => !o)}
                className="motion-tap flex h-[36px] w-fit items-center gap-[6px] rounded-[8px] px-[12px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg"
              >
                <SlidersHorizontal size={16} aria-hidden="true" className="text-pg-muted" />
                Advanced controls
                <ChevronDown size={16} aria-hidden="true" className={cn("text-pg-muted transition-transform", advOpen && "rotate-180")} />
              </button>
              {advOpen ? <AdvancedThemeFields {...field} fontHint={reach("font")} /> : null}
            </div>
          ) : null}
          {minimal || (advanced && (advInline || inTheme)) ? null : (<>
          <ThemePart label="Font" hint={reach("font")}>
            <FontField {...field} bare />
          </ThemePart>
          </>)}
          {extended && !(advanced && (advInline || inTheme)) ? (
            <ThemePart label="Extended" hint="Fine-tune the sidebar's text, icons, and corners.">
              <ExtendedThemeFields {...field} />
            </ThemePart>
          ) : null}
        </div>
        </AdvancedOpenProvider>
      </PageSection>
  );
  const advancedNode = (bare: boolean, hideFooter = false) => (
        <PageSection bare={bare} title="Advanced" sub={(proto.themeCustom ?? "tile") !== "off" ? "Font and font size for the sidebar." : "Font, gradient, text size, corners, and item colors for the sidebar."}>
          <AdvancedOpenProvider value={bare || advOpen}>
            <AdvancedWrap bare={bare} open={advOpen} onToggle={() => setAdvOpen((o) => !o)}>
              {/* Basic and Item colors (Dec 3, 2026). */}
              <AdvancedThemeFields {...field} fontHint={reach("font")} />
              {/* Merged colors show it right under the color grid (Dec 8, 2026). */}
              {(proto.colorMerge ?? "grid") !== "tabs" || isDefaultTheme(door.value) ? null : <ContrastWarnings theme={door.value} showPass={false} />}
              {/* Always there (Dec 11, 2026): Apply is disabled until something changes, in either tab. */}
              {canEdit && !hideFooter ? (
                <div className="flex justify-end gap-[12px] border-t border-pg-border pt-[12px]">
                  {/* No Reset colors once colors live in Themes (proto themeCustom, Dec 14, 2026). */}
                  {(proto.themeCustom ?? "tile") !== "off" ? <span className="mr-auto" /> : <button
                    type="button"
                    onClick={resetColors}
                    disabled={!colorsChanged}
                    className="motion-tap mr-auto h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
                  >
                    Reset colors
                  </button>}
                  <button
                    type="button"
                    onClick={cancelTheme}
                    className="motion-tap h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg active:scale-[0.98]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTheme?.()}
                    disabled={!door.changed}
                    className={cn(
                      "motion-tap h-[36px] rounded-[8px] bg-brand px-[14px] text-[14px] font-medium text-white active:scale-[0.98]",
                      door.changed ? "hover:brightness-95" : "cursor-not-allowed opacity-50",
                    )}
                  >
                    {applyLabel}
                  </button>
                </div>
              ) : null}
            </AdvancedWrap>
          </AdvancedOpenProvider>
        </PageSection>
  );
  const modeSave = modeAuto ? undefined : (
    <HeaderSave dirty={modeDirty} onCancel={cancelMode} onSave={disabled ? undefined : () => saveMode()} label="Save changes" />
  );
  const modeNode = (bare: boolean, hideFooter = false) => (
    <PageSection
      bare={bare}
      hideFooter={hideFooter || modeAuto}
      title={modeLabel}
      sub="Light, dark, or system. Just for you; other admins keep their own."
      dirty={modeDirty}
      onCancel={cancelMode}
      onSave={disabled || modeAuto ? undefined : () => saveMode()}
    >
      <div className="max-w-[360px]">
        <AppearanceRadios value={modeValue} onChange={pickMode} disabled={disabled} />
      </div>
    </PageSection>
  );
  // What the leave prompt offers to save: the theme, the mode, or both.
  const leaveTheme = door.changed;
  const leaveMode = modeDirty;
  const leaveTitle = leaveTheme && leaveMode ? "Save your changes?" : leaveMode ? `Save ${modeLabel.toLowerCase()}?` : "Save theme changes?";
  const leaveCta = leaveTheme && leaveMode ? "Save changes" : leaveMode ? `Save ${APPEARANCE_LABELS[modeValue].toLowerCase()} mode` : "Save theme";
  const leaveBody =
    leaveTheme && leaveMode
      ? "You picked a new theme and a new mode but haven't saved them. If you discard, both go back to what you have now."
      : leaveMode
      ? `You picked ${APPEARANCE_LABELS[modeValue].toLowerCase()} mode but haven't saved it. If you discard, it goes back to the mode you have now.`
      : "You picked a new theme but haven't saved it. If you discard, your preview goes back to the theme you have now.";
  return (
    <div
      id={BRANDING_SECTION_ID}
      className={cn("flex scroll-mt-[16px] flex-col gap-[20px]", !asTab && !embedded && "pt-[8px]")}
    >
      {embedded ? null : (
        <h2 className="text-[16px] leading-[22px] font-semibold text-pg-heading">Branding and theme</h2>
      )}
      {canEdit ? null : <ViewOnlyNote />}

      {modeOn ? (frame ? frame("mode", modeNode, modeSave) : modeNode(false)) : null}
      {frame ? frame("theme", themeNode, themeSave) : themeNode(false)}
      {/*
       * Advanced, as its own section under Theme, folded by default
       * (Nov 26, 2026): font, text size, corners, and nav text and icon
       * colors. Same draft as Theme, so either Apply saves both.
       */}
      {advanced && !inTheme ? (frame ? frame("advanced", advancedNode, themeSave) : advancedNode(false)) : null}

      {wallOpen ? (
        <PlanWall
          block={{ kind: "plan", needs: "elite" }}
          accountName={AGENCY_PLAN_NAMES[agencyPlan]}
          feature={{
            title: "Theming your navigation",
            line: `Applying a theme isn’t on ${AGENCY_PLAN_NAMES[agencyPlan]}. You can preview every theme and color; applying them needs an upgrade.`,
          }}
          onClose={() => setWallOpen(false)}
        />
      ) : null}
      {confirming ? (
        <Modal
          title="Apply to all sub-accounts?"
          width={440}
          onClose={() => {
            setConfirming(false);
            finishLeave(false);
          }}
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  setConfirming(false);
                  finishLeave(false);
                }}
                className="motion-tap h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                type="button"
                autoFocus
                onClick={apply}
                className="motion-tap h-[36px] rounded-[8px] bg-brand px-[14px] text-[14px] font-medium text-white hover:brightness-95 active:scale-[0.98]"
              >
                Apply
              </button>
            </>
          }
        >
          <p className="text-[14px] leading-[20px] text-pg-text">
            {agencyWide
              ? `This theme will apply to your agency and all ${SUB_ACCOUNT_COUNT.toLocaleString("en-US")} sub-accounts under it.`
              : "This theme will apply to your agency and every sub-account that isn't on a layout with its own theme."}
          </p>
        </Modal>
      ) : null}

      {leaving ? (
        <Modal
          title={leaveTitle}
          width={440}
          onClose={() => {
            const held = leaving;
            setLeaving(null);
            held.stay();
          }}
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  const held = leaving;
                  setLeaving(null);
                  setShowDefault(false);
                  stash.current = null;
                  if (door.changed) door.revert();
                  cancelMode();
                  held.go();
                }}
                className="motion-tap h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg active:scale-[0.98]"
              >
                Discard
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  const held = leaving;
                  setLeaving(null);
                  // The mode saves at once; the theme goes on below.
                  if (modeDirty) saveMode(true);
                  if (!door.changed) return held.go();
                  // The same road as Apply: the plan wall, the scope ask, or
                  // "Apply to all sub-accounts?". Leaving waits for its answer.
                  if (!applyTheme) return held.stay();
                  afterApply.current = held;
                  applyTheme();
                  if (planLocked) finishLeave(false);
                }}
                className="motion-tap h-[36px] rounded-[8px] bg-brand px-[14px] text-[14px] font-medium text-white hover:brightness-95 active:scale-[0.98]"
              >
                {leaveCta}
              </button>
            </>
          }
        >
          <p className="text-[14px] leading-[20px] text-pg-text">{leaveBody}</p>
        </Modal>
      ) : null}
    </div>
  );
}

const SUB_ACCOUNT_COUNT = ALL_ACCOUNTS.length;

/** One part of the theme card: a 13px label and hint over its control. */
function ThemePart({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-[8px]">
      <div>
        <p className="text-[14px] leading-[20px] font-medium text-pg-heading">{label}</p>
        <p className="text-[13px] leading-[18px] text-pg-muted">{hint}</p>
      </div>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* C — edit-mode palette                                                   */
/* ---------------------------------------------------------------------- */

export function EditPalette({
  scope,
  anchor,
  session,
  onClose,
}: {
  scope: BrandingScope;
  anchor: HTMLElement;
  /**
   * True: opened from the nav edit card, saved/discarded with the session.
   * False: the "Popover beside button" door, with its own Save/Cancel.
   */
  session: boolean;
  onClose: () => void;
}) {
  const { live, proto, openCompany } = useBranding();
  const { canEdit } = useBrandingAccess();
  const pageTheme = usePageTheme();
  const door = useThemeDoor(scope);
  const { ref, top, left } = useAnchored(anchor, PALETTE_WIDTH, 6);
  const agencyWide = proto.saveTarget === "agency";
  const scopeAsk = useThemeScopeAsk();

  // Every write is part of the open edit session: the first one records what
  // Discard goes back to.
  const change = (theme: BrandingTheme) => {
    if (!session) return door.write(theme);
    if (agencyWide) noteThemeEdit("all", snapshotOf(live));
    else noteThemeEdit(scope.accountId ?? "agency", scope.accountId ? live.overrides[scope.accountId]?.theme : live.agency.theme);
    door.write(theme);
  };

  // Outside the session, closing is Cancel: only Save keeps edits.
  const { revert, changed } = door;
  const dismiss = React.useCallback(() => {
    if (!session && changed) revert();
    onClose();
  }, [session, changed, revert, onClose]);

  React.useEffect(() => {
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || anchor.contains(t)) return;
      // The font list is portalled out of the palette but belongs to it.
      if ((t as Element).closest?.("[data-branding-portal]")) return;
      dismiss();
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) dismiss();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [anchor, dismiss, ref]);

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-label="Theme"
      data-page-theme={pageTheme}
      style={{ top, left, width: PALETTE_WIDTH }}
      className="motion-panel-in fixed z-[72] flex max-h-[calc(100vh-16px)] max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-[8px] bg-pg-surface font-sans shadow-[0_20px_24px_-4px_rgba(16,24,40,0.08),0_8px_8px_-4px_rgba(16,24,40,0.03),0_0_0_1px_var(--pg-border)]"
    >
      <div className="min-h-0 flex-1 overflow-y-auto p-[16px]">
        <div className="flex flex-col gap-[16px]">
          <div className="flex flex-col gap-[4px]">
            <h3 className="text-[16px] leading-[24px] font-semibold text-pg-heading">Brand &amp; theme</h3>
            {session ? (
              <p className="text-[13px] leading-[18px] text-pg-muted">
                {agencyWide
                  ? scopeAsk
                    ? "Saved with your navigation changes. You'll choose which sub-accounts get it when you save."
                    : "Saved with your navigation changes. Applies to your agency and all its sub-accounts."
                  : "Saved with your navigation changes, into the layout you save."}
              </p>
            ) : (
              <ThemeScopeNote scope={scope} />
            )}
          </div>
          <ThemeEditor value={door.value} onChange={change} disabled={!canEdit} />
        </div>
      </div>
      {session ? null : (
        <div className="shrink-0 px-[16px] py-[12px] shadow-[inset_0_1px_0_0_var(--pg-border)]">
          <DoorFooter door={door} canEdit={canEdit} onCancel={dismiss} onSaved={onClose} />
        </div>
      )}
      <div className="flex shrink-0 items-center px-[16px] py-[10px] shadow-[inset_0_1px_0_0_var(--pg-border)]">
        <Btn
          onClick={() => {
            onClose();
            openCompany("White label");
          }}
        >
          {MORE_OPTIONS_LABELS[proto.moreOptions]}
          <ArrowRight size={14} aria-hidden="true" />
        </Btn>
      </div>
    </div>,
    document.body,
  );
}

/* ---------------------------------------------------------------------- */
/* Host — mounted once, in the app shell                                    */
/* ---------------------------------------------------------------------- */

/**
 * Mounts the panel, the modal and the palette, and registers how the edit
 * session puts a theme back on Discard. Rendered by AppShell, which knows the
 * scope.
 */
export function CustomizeThemeHost({ accountId, accountName }: BrandingScope) {
  const { panelOpen, setPanelOpen, themeModalOpen, setThemeModalOpen, setAgencyTheme, setOverride, writeState } =
    useBranding();
  const { visible } = useBrandingAccess();
  const anchor = useEditPaletteAnchor();
  const session = useEditPaletteSession();
  const editing = useNavLayout().state.editing;
  const scope = React.useMemo(() => ({ accountId, accountName }), [accountId, accountName]);

  const writers = React.useRef({ setAgencyTheme, setOverride, writeState });
  React.useEffect(() => {
    writers.current = { setAgencyTheme, setOverride, writeState };
  }, [setAgencyTheme, setOverride, writeState]);
  React.useEffect(() => {
    registerThemeRestore((key, original) => {
      const w = writers.current;
      if (key === "all") w.writeState((s) => restoreSnapshot(s, original as ThemeSnapshot));
      else if (key === "agency") w.setAgencyTheme((original as BrandingTheme | undefined) ?? DEFAULT_THEME);
      else w.setOverride(key, { theme: original as BrandingTheme | undefined });
    });
    return () => registerThemeRestore(null);
  }, []);

  // The session palette belongs to edit mode: leaving it (Save or Discard) closes it.
  React.useEffect(() => {
    if (!editing && anchor && session) setEditPaletteAnchor(null);
  }, [editing, anchor, session]);

  const closePanel = React.useCallback(() => setPanelOpen(false), [setPanelOpen]);
  const closeModal = React.useCallback(() => setThemeModalOpen(false), [setThemeModalOpen]);
  const closePalette = React.useCallback(() => setEditPaletteAnchor(null), []);

  return (
    <>
      {panelOpen && visible ? (
        // Keyed by scope: switching account mid-panel starts a fresh Cancel point.
        <CustomizePanel key={accountId ?? "agency"} scope={scope} onClose={closePanel} />
      ) : null}
      {themeModalOpen && visible ? (
        <BrandThemeModal key={accountId ?? "agency"} scope={scope} onClose={closeModal} />
      ) : null}
      {anchor && (session ? editing : visible) ? (
        <EditPalette
          key={session ? "session" : "door"}
          scope={scope}
          anchor={anchor}
          session={session}
          onClose={closePalette}
        />
      ) : null}
    </>
  );
}

/** The Advanced fields behind their own accordion, or bare inside a section accordion. */
function AdvancedWrap({ bare, open, onToggle, children }: { bare: boolean; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  if (bare) return <div className="flex flex-col gap-[20px]">{children}</div>;
  return (
    <AdvancedAccordion open={open} onToggle={onToggle}>
      {children}
    </AdvancedAccordion>
  );
}
