"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import { normaliseRoute } from "@/design/route-variants";

/**
 * Varun's nav proposal (Slack #project-switchyard, Dec 9 2026), one switch per
 * change.
 *
 * Every switch is OFF on the main URL, so the prototype looks exactly as it did.
 * `/proposed-changes` opens with them ON — except Varun's menu set (12–15),
 * which Ashwin asked to stay off until he has read it. Held in React state only:
 * a refresh lands back on the route's answer, and the main URL never inherits
 * anything changed here.
 *
 * Four of Varun's changes are existing ThemeState axes (flyout trigger, L1 and
 * L2 widths, how L3 rows appear) and live there, not here. The route seeds them
 * through ROUTE_THEMES; the "Proposed changes" section shows a second copy of
 * each control bound to the same setter.
 *
 * Promoting any of these to a main-URL default: re-check the coachmarks that
 * point at the nav it changes, and update the shared coachmark doc too.
 */
export const PROPOSED_ROUTE = "/proposed-changes";

export const TYPE_PRESETS = ["current", "readable", "modern"] as const;
export type TypePreset = (typeof TYPE_PRESETS)[number];
export const TYPE_PRESET_LABELS: Record<TypePreset, string> = {
  current: "Current",
  readable: "Readable",
  modern: "Modern",
};

export const AGENCY_DEFAULTS_MOVES = ["off", "launchpad", "all"] as const;
export type AgencyDefaultsMove = (typeof AGENCY_DEFAULTS_MOVES)[number];
export const AGENCY_DEFAULTS_MOVE_LABELS: Record<AgencyDefaultsMove, string> = {
  off: "Off",
  launchpad: "Launchpad settings only",
  all: "All 3",
};

export interface ProposedState {
  /** 1. Labels at weight 500, darker, slightly tighter tracking. */
  labelWeight: boolean;
  /** 2. Lighter gray icons on a 1.5px stroke, so the label leads. */
  quietIcons: boolean;
  /** 3. Type preset: Readable (Inter, 36px rows) or Modern (Geist, 13.5px, 32px rows, zinc grays). */
  typePreset: TypePreset;
  /** 4. Active item = gray fill, semibold label, dark icon; groups with an active child the same. */
  activeState: boolean;
  /** 5. Automations row matches the other rows' height and type. */
  automationsRow: boolean;
  /** 7. Search box: white, visible outline, soft shadow, darker label; one look in every state. */
  searchBox: boolean;
  /** 8. Header: agency name darker + semibold, "Pinned" sentence case, "All products" darker. */
  sidebarHeader: boolean;
  /** 9. Rail avatars: full colour, 24px rounded squares, 36px buttons, darker strip, white active tile. */
  railAvatars: boolean;
  /** 9. Hide the rail's "Manage sub-accounts" button. */
  hideManageButton: boolean;
  /** 9 (Ashwin). A "Manage sub-accounts" row in edit mode's More menu, opening the pick-accounts modal. */
  manageInLayouts: boolean;
  /** 10. Varun's hover timings: open 120ms, close 280ms after leaving, click pins. Needs "Flyouts open: On hover". */
  hoverTiming: boolean;
  /** 11. Flyout polish: white panel with a soft edge, muted icons. */
  flyoutPolish: boolean;
  /** 12. Varun's menu set: his sidebar order and his flyout contents (sub-account). */
  varunMenus: boolean;
  /** 13. His renames: Client Apps → Creators, Connections → Calendar connections, Reports → Standard reports. */
  varunRenames: boolean;
  /** 14. Section headings inside his flyouts (CRM: Contacts, Conversations, … Setup). */
  varunSections: boolean;
  /** 15. 13 shortcut rows (arrow icon) linking to pages in another menu. */
  varunShortcuts: boolean;
  /** A. Agency custom/niche app links grouped under one "Custom apps" flyout. */
  agencyCustomApps: boolean;
  /** B. Sub-accounts flyout: Workflow settings as an open section, Domain purchase's full label. */
  agencySubAccountsFlyout: boolean;
  /** C. Move sub-account defaults into agency Settings ▸ Sub-account defaults. */
  agencyDefaultsMove: AgencyDefaultsMove;
}

/** The main URL: nothing proposed is on. */
export const PROPOSED_OFF: ProposedState = {
  labelWeight: false,
  quietIcons: false,
  typePreset: "current",
  activeState: false,
  automationsRow: false,
  searchBox: false,
  sidebarHeader: false,
  railAvatars: false,
  hideManageButton: false,
  manageInLayouts: false,
  hoverTiming: false,
  flyoutPolish: false,
  varunMenus: false,
  varunRenames: false,
  varunSections: false,
  varunShortcuts: false,
  agencyCustomApps: false,
  agencySubAccountsFlyout: false,
  agencyDefaultsMove: "off",
};

/** `/proposed-changes`: everything on, except Varun's menu set (12–15). */
export const PROPOSED_ON: ProposedState = {
  labelWeight: true,
  quietIcons: true,
  typePreset: "modern",
  activeState: true,
  automationsRow: true,
  searchBox: true,
  sidebarHeader: true,
  railAvatars: true,
  hideManageButton: true,
  manageInLayouts: true,
  hoverTiming: true,
  flyoutPolish: true,
  varunMenus: false,
  varunRenames: false,
  varunSections: false,
  varunShortcuts: false,
  agencyCustomApps: true,
  agencySubAccountsFlyout: true,
  agencyDefaultsMove: "all",
};

export function isProposedRoute(pathname: string | null): boolean {
  return !!pathname && normaliseRoute(pathname) === PROPOSED_ROUTE;
}

interface ProposedContextValue extends ProposedState {
  /** True on /proposed-changes. The tuning search uses it to pick which copy of a shared control to show. */
  onProposedRoute: boolean;
  set: <K extends keyof ProposedState>(key: K, value: ProposedState[K]) => void;
  reset: () => void;
  /** What "reset" returns to on this URL. */
  base: ProposedState;
}

const ProposedContext = React.createContext<ProposedContextValue | null>(null);

export function useProposed(): ProposedContextValue {
  const ctx = React.useContext(ProposedContext);
  if (!ctx) throw new Error("useProposed must be used inside <ProposedChangesProvider>");
  return ctx;
}

/** Data attributes on <html>, so CSS can switch the visual changes without re-rendering the nav. */
function htmlFlags(s: ProposedState): Record<string, string | null> {
  return {
    pxLabelWeight: s.labelWeight ? "" : null,
    pxQuietIcons: s.quietIcons ? "" : null,
    pxType: s.typePreset === "current" ? null : s.typePreset,
    pxActive: s.activeState ? "" : null,
    pxAutomationsRow: s.automationsRow ? "" : null,
    pxSearchBox: s.searchBox ? "" : null,
    pxHeader: s.sidebarHeader ? "" : null,
    pxRail: s.railAvatars ? "" : null,
    pxFlyoutPolish: s.flyoutPolish ? "" : null,
    pxAgencySubFlyout: s.agencySubAccountsFlyout ? "" : null,
  };
}

export function ProposedChangesProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const onProposedRoute = isProposedRoute(pathname);
  const base = onProposedRoute ? PROPOSED_ON : PROPOSED_OFF;
  // Seeded once from the path, like ThemeProvider: the panel owns it afterwards.
  const [state, setState] = React.useState<ProposedState>(base);

  React.useEffect(() => {
    const root = document.documentElement;
    for (const [k, v] of Object.entries(htmlFlags(state))) {
      if (v == null) delete root.dataset[k];
      else root.dataset[k] = v;
    }
  }, [state]);

  const value = React.useMemo<ProposedContextValue>(
    () => ({
      ...state,
      onProposedRoute,
      base,
      set: (key, v) => setState((s) => ({ ...s, [key]: v })),
      reset: () => setState(base),
    }),
    [state, onProposedRoute, base],
  );

  return <ProposedContext value={value}>{children}</ProposedContext>;
}
