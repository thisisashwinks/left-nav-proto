"use client";

import * as React from "react";
import {
  AccountRail,
  ACCOUNT_RAIL_WIDTH,
} from "@/components/accounts/account-rail";
import { AccountSwitcher } from "@/components/accounts/account-switcher";
import { RailDirectory } from "@/components/accounts/rail-switcher";
import { useAccounts } from "@/components/accounts/use-accounts";
import {
  AI_DOCKED_WIDTH,
  AiWindow,
  type AiPanelMode,
} from "@/components/ai/ai-window";
import { useAiSession } from "@/components/ai/use-ai-session";
import { FEATURED_PAGES } from "@/components/nav/featured-pages";
import { AskAiOrb, useAskAiShortcut } from "@/components/ai/ask-ai-home";
import { flyouts } from "@/components/flyout/flyout-config";
import type { FlyoutConfig } from "@/components/flyout/types";
import {
  GET_APP_FLYOUT_ID,
  GET_APP_ROW_IDS,
  GET_APP_ROW_LABELS,
  getAppFlyout,
} from "@/components/flyout/get-app-flyout";
import { FlyoutPanel } from "@/components/flyout/flyout-panel";
import {
  AppHeader,
  type Crumb,
  type CrumbOption,
} from "@/components/header/app-header";
import {
  RecordCrumbContext,
  type RecordCrumb,
} from "@/components/page/record-crumb";
import {
  PageCrumbContext,
  withPageCrumb,
  type PageCrumb,
} from "@/components/page/page-crumb";
import { LeafCrumbContext } from "@/components/page/leaf-crumb";
import {
  PageHeadingContext,
  type PageHeading,
} from "@/components/page/page-heading";
import {
  GetAppModal,
  type AppKind,
} from "@/components/header/get-app-modal";
import { LegacyNav } from "@/components/nav/legacy-nav";
import {
  ENTRY_CLUSTER_HEIGHT,
  AiEntryProvider,
  EntryPill,
} from "@/components/nav/entry-cluster";
import { PinnedMorph } from "@/components/nav/pinned-morph";
import {
  ImpersonationBanner,
  ImpersonationProvider,
  type ImpersonationUser,
} from "@/components/shell/impersonation";
import {
  densityVars,
  recentsBudgetFor,
  useNavDensity,
  useNavMeasured,
} from "@/components/nav/use-nav-density";
import { CollapseToggle } from "@/components/nav/collapse-toggle";
import { LeftNav } from "@/components/nav/left-nav";
import {
  agencyConfigFor,
  agencyL3Id,
  agencySettingsBucket,
  panelFor,
} from "@/components/nav/agency-config";
import { useProposed } from "@/components/proposed/proposed-changes";
import { useAgencyLayout } from "@/components/nav/agency-layout";
import { AskAiPage } from "@/components/ai/ask-ai-page";
import { AgencyCompanyPage } from "@/components/settings/agency-company-page";
import { BrandingPage, BRANDING_PLACE_ID } from "@/components/branding/branding-page";
import { useBranding, useBrandingOptional } from "@/components/branding/branding-provider";
import { GlobalOverlayScrollbar } from "./global-overlay-scrollbar";
import { CustomizeThemeHost } from "@/components/branding/customize-panel";
import { requestCompanyTab } from "@/components/branding/branding-entry";
import { SwitchToAgencyPrompt } from "@/components/branding/switch-to-agency-prompt";
import { SwitchyardOnboardingHost } from "@/components/branding/switchyard-onboarding";
import { guardNavigation } from "./navigation-guard";
import { AgencyDashboardPage } from "@/components/settings/agency-dashboard-page";
import { LabsPage } from "@/components/settings/labs-page";
import {
  LabsProvider,
  useIsPreviewTab,
  useLabs,
} from "@/components/settings/labs-state";
import { CustomCodeProvider, LegacyCodeCopier } from "@/components/settings/custom-code-store";
import { CustomCodeInjector } from "@/components/settings/custom-code-injector";
import { CurrentAccountProvider } from "@/components/accounts/accounts-context";
import { SaasConfiguratorPage } from "@/components/settings/saas-configurator-page";
import { BusinessProfilePage } from "@/components/settings/business-profile-page";
import {
  LEGACY_BUSINESS_PROFILE_ID,
  PROPOSED_ASK_AI_ID,
  PROPOSED_BUSINESS_PROFILE_ID,
  PROPOSED_CONTACTS_ID,
  PROPOSED_CONTACTS_LIST_ID,
} from "@/components/nav/proposed-ia";
import { AgencyPlacePage } from "@/components/settings/agency-place-page";
import { GetAppPage } from "@/components/settings/get-app-page";
import { WhiteLabelDesktopPage } from "@/components/settings/white-label-desktop-page";
import { WhiteLabelMobilePage } from "@/components/settings/white-label-mobile-page";
import { ArrowLeft, Eye, X } from "lucide-react";
import {
  NO_TRAIL,
  ShellChromeCtx,
  type ShellChromeContext,
  type ShellChromeRequest,
} from "@/components/shell/full-bleed";
import {
  CanvasSkeleton,
  NavRowsSkeleton,
  SwitchProgress,
} from "@/components/shell/switching";
import {
  accountSettingsFlyout,
  agencySettingsFlyout,
  SETTINGS_FLYOUT_ID,
} from "@/components/nav/settings-config";
import { childById, productById } from "@/components/nav/catalogue";
import { isChromePlace } from "@/components/nav/chrome-places";
import type { CatalogueChild } from "@/components/nav/catalogue";
import {
  PROPOSED_HOME_ID,
  PROPOSED_SETTINGS_ID,
} from "@/components/nav/proposed-ia";
import { glyphFor, isBlockHidden, UNGROUPED_ID,
  placeOf,
} from "@/components/nav/grouping";
import {
  contactsAreaLabel,
  ContactsAreaProvider,
  CONTACTS_AREA_DEFAULT,
  CONTACTS_AREA_PAGES,
} from "@/components/contacts/contacts-area";
import { ProductPage } from "@/components/product/product-page";
import { HolidayPromosPage } from "@/components/featured/holiday-promos-page";
import {
  flyoutForGroup,
  flyoutForLifted,
} from "@/components/nav/group-flyout";
import { useNavLayout } from "@/components/nav/nav-layout-provider";
import { PinnedLauncher } from "@/components/nav/pinned-launcher";
import { HereProvider } from "@/components/nav/here";
import { PinShortcutsProvider } from "@/components/nav/pin-shortcuts";
import { NewFlagProvider, flyoutCarriesNew } from "@/components/nav/new-flag";
import { UndoToast } from "@/components/nav/undo-toast";
import { UpgradeToast } from "@/components/nav/upgrade-toast";
import { BulkToast } from "@/components/bulk/bulk-toast";
import { PINNED_VISIBLE } from "@/components/nav/pinned-morph";
import {
  CreateDialogs,
  SubAccountsArea,
  type CreateDialog,
  type CreateFlow,
  type FlowStart,
} from "@/components/create-account/subaccounts-area";
import { PreparingScreen } from "@/components/create-account/preparing-screen";
import { LaunchpadPage } from "@/components/launchpad/launchpad-page";
import { RESTAURANT_LAUNCHPAD_SECTIONS } from "@/components/restaurant/restaurant-launchpad-data";
import {
  RESTAURANT_LAUNCHPAD_ID,
  restaurantFlyouts,
  restaurantPlaces,
} from "@/components/restaurant/restaurant-nav";
import { headerConfig } from "@/components/header/header-config";
import { CommandPalette } from "@/components/search/command-palette";
import { SearchFlyout } from "@/components/search/search-flyout";
import {
  ACCOUNT_BANNERS,
  AGENCY_BANNERS,
  HOLIDAY_PROMOS_BANNER,
  TopBanner,
} from "@/components/shell/top-banner";
import {
  AUTO_COLLAPSE_WIDTH,
  CANVAS_PAD_PX,
  CANVAS_TINTS,
  DEFAULT_CANVAS_TINT,
  navWidthsFor,
  PLANE_GROUND_HEX,
  trimTrail,
} from "@/design/theme";
import { useTheme } from "@/components/theme/theme-provider";
import {
  PageCanvas,
  PAGE_CANVAS_HOST,
  isInboxPlace,
  usePageCanvasExempt,
  usePublishCanvasTint,
} from "@/components/shell/page-canvas";
import { useTuning } from "@/components/tuning/tuning-provider";
import { announce } from "@/lib/a11y";
import { cn } from "@/lib/utils";
import { useExitTransition } from "@/lib/use-exit-transition";
import { useSwapPhase } from "@/lib/use-swap-phase";
import { NAV_SWAP_OUT_MS } from "@/design/motion-timing";
import { useFlyoutIntent } from "@/lib/use-flyout-intent";
import { iconForChildLabel } from "@/components/nav/l3-icons";
import {
  NavTours,
  NAV_TOUR_REPLAY_EVENT,
  startNavTour,
  type RestartableFlowId,
  type TourFlowId,
} from "@/components/nav/nav-tour";
import { useNavProfiles } from "@/components/nav/nav-profiles";
import { LEARN_FLYOUT_ID, LEARN_ROW_PREFIX, learnFlyout } from "@/components/flyout/learn-flyout";
import {
  FeaturedProvider,
  featuredPageById,
  NAV_FEATURED_OPEN_PAGE_EVENT,
  NAV_FEATURED_OPEN_AI_EVENT,
} from "@/components/nav/featured";
import { FeaturedPanel } from "@/components/nav/featured-panel";
import { useMediaQuery } from "@/lib/use-media-query";
import { LegacyLogoCopier } from "@/components/settings/legacy-brand-store";

/*
 * The expanded column's width is no longer a constant here — it comes from the
 * width axis, through NAV_WIDTHS. Only the collapsed rail is fixed, because
 * nothing in it scales: it is one column of 28px marks.
 */
/**
 * The plane showing around the floating nav. Mirrors --shell-canvas-gap,
 * which the canvas already uses, so the nav and the canvas are inset by the
 * same amount and the plane reads as one continuous surface behind both.
 * Duplicated as a number because the flyout's dock position is computed in JS.
 */
const NAV_FLOAT_GAP = 4;
const COLLAPSED_WIDTH = 64;


/**
 * The panel's whole exit: contents out, then the ground.
 *
 * Two beats of --dur-fast rather than one — see `.motion-panel-out` in
 * motion.css. Unmounting at 140 would cut the second beat off entirely and
 * the panel would vanish the instant its rows had gone.
 */
const FLYOUT_EXIT_MS = 280;

/** Same, for the Ask AI window's exit. */
const AI_EXIT_MS = 140;

/** Same again, for the account switcher's exit. */
const SWITCHER_EXIT_MS = 140;

/**
 * Where the account switcher hangs from, per nav face: 6px below its trigger and
 * flush with the trigger's left edge, so the panel reads as growing out of it.
 * Expanded, the trigger is the 30px chip at y14 inside the nav's 12px padding,
 * whose hover surface starts 6px in; collapsed, it is the 30px mark at y12
 * inside the rail's 8px padding.
 */
/**
 * The launcher's id in the flyout intent. Deliberately not a key in `flyouts`:
 * it has its own component, so the generic panel must not claim it.
 */
const LAUNCHER_ID = "launcher";

/**
 * All products: the same panel component, a different half of it.
 *
 * Its own id rather than a flag, because the panel is opened through the same
 * hover intent every flyout uses — one panel at a time, with the same grace
 * period — and "which one is open" is exactly what that intent tracks. Two ids
 * also mean the two doors cannot be confused for one: View all opens Pinned and
 * Recent, this opens the catalogue.
 */
const DIRECTORY_ID = "product-directory";

/*
 * The menu expands FROM the trigger rather than dropping below it: its first
 * row is the current account, laid over where the trigger sat, so the click
 * reads as the trigger's own box growing. Per Khoi's note — a pulldown was
 * expected, so the panel now behaves like one.
 */
// Tops track the identity rows they grow from: the expanded header row now
// starts at pt 9 (was 14) and the collapsed mark at pt 9 (was 12), so both
// anchors ride up by the same amounts to keep the morph seamless.
const SWITCHER_ANCHOR = {
  expanded: { left: 4, top: 1 },
  collapsed: { left: 8, top: 5 },
} as const;

/**
 * How long the panel survives the pointer leaving. Long enough to cross the
 * seam between a trigger and the panel, or between two triggers, without the
 * panel closing and reopening.
 */
const FLYOUT_HOVER_GRACE_MS = 180;

/** A segment's word, however the trail happened to file it. */
const crumbLabel = (s: string | Crumb) => (typeof s === "string" ? s : s.label);

/**
 * A breadcrumb never says the same thing twice in a row.
 *
 * Lifted out of `productCrumbs` on Sep 23, unchanged, because the compound
 * option below has to run the same rule a second time — see the note there.
 * Its argument against a flag on the two offending rows still stands and is
 * worth restating: this compares LABELS, so the third product whose main
 * screen is also filed as its first child is handled by nobody remembering
 * anything.
 *
 * The DEEPER crumb survives. It is the level you are standing on and its menu
 * is the one with somewhere to go; the shallower one's menu is sibling
 * products, which the bucket crumb to its left already offers. The icon comes
 * down with it, since it belongs to the product and the child never had one.
 *
 * Copies before it walks, unlike the version inside the memo: a module
 * function that rewrote its caller's array would be a fine private detail and
 * a trap for the second caller, which now exists.
 */
function collapseRepeats(
  segments: readonly (string | Crumb)[],
  /**
   * Leave the LAST pair alone even when it repeats.
   *
   * For `crumbLeaf: "title"`: the leaf leaves the bar for the page title, so
   * "CRM ▸ Opportunities ▸ Opportunities" is not said twice on screen — the
   * bar reads CRM ▸ Opportunities (the product) and the title reads
   * Opportunities ▾ (the page, with its siblings). Collapsing first would
   * have handed the title the only "Opportunities" and left the bar at CRM.
   */
  keepTail = false,
): (string | Crumb)[] {
  const work = [...segments];
  return work.reduce<(string | Crumb)[]>((kept, segment, i) => {
    const next = work[i + 1];
    const tailPair = keepTail && i === work.length - 2;
    if (!next || tailPair || crumbLabel(segment) !== crumbLabel(next)) {
      kept.push(segment);
      return kept;
    }
    if (typeof segment !== "string" && typeof next !== "string") {
      /*
       * The survivor inherits the rung as well as the glyph.
       *
       * This dropped the EARLIER crumb and kept the later one, so on
       * "CRM ▸ Opportunities (product) ▸ Opportunities (page)" the segment
       * left standing was the page — and `crumbLeaf: "none"` then removed it
       * as a page, leaving the trail saying "CRM", a bucket, which is not a
       * place. One crumb now stands for both levels, so it has to answer as
       * the higher of the two. Ashwin, Sep 30.
       */
      const level = segment.level ?? next.level;
      work[i + 1] = {
        ...next,
        icon: next.icon ?? segment.icon,
        ...(level ? { level } : {}),
      };
    }
    return kept;
  }, []);
}

/**
 * The words that mean nothing without the thing they belong to.
 *
 * An explicit list, and deliberately not a rule. The tempting rule was "one
 * word, and the same word appears under three or more products" — which is
 * computable from the catalogue and would quietly change what the trail says
 * the day somebody adds a third Templates page. A list is a decision somebody
 * made about English; a derived rule is a decision the data makes on our
 * behalf, differently each week, and the reviewer looking at a folded crumb
 * could not tell you why THAT one folded.
 *
 * The entries share one property: alone in a trail, they name a KIND of page
 * rather than a place, so the crumb to their left is the only thing carrying
 * the meaning. Anything with a subject of its own stays out — Services,
 * Pipelines and Appointments are not on this list, because "Services" already
 * says what it is about and "Calendar services" would be a worse name, not a
 * clearer one.
 *
 * Matched case-insensitively on the whole label, never on a substring: "List"
 * folds, "List import" does not, and the difference has to survive an edit by
 * someone who has not read this comment.
 */
const GENERIC_CHILD_LABELS: ReadonlySet<string> = new Set([
  "settings",
  "analytics",
  "overview",
  "dashboard",
  "list",
  "reports",
  "templates",
  "activity",
  "history",
]);

/**
 * "Calendars ▸ Settings" as one crumb, in the house's own sentence case.
 *
 * Two smaller decisions live in here. The parent is singularised, because
 * "Calendars settings" is not English and the compound is supposed to read as
 * a NAME — the same name the page's own heading would use. The child is
 * lowered by its first letter only rather than lowercased whole, so a generic
 * label that ever arrives carrying an acronym ("API settings") keeps it; the
 * copy rule is sentence case, which is a rule about the first letter.
 *
 * The singular is the crude English one and stays crude on purpose: -ies → -y,
 * -ses/-xes/-ches/-shes → drop the -es, a trailing -s otherwise, and hands off
 * anything ending in -ss or -us. It is wrong for irregular plurals, and every
 * product name this shell can put in the parent slot is regular. A correct
 * inflector would be a dependency and a week of edge cases for a trail that
 * has nine words on the other side of it.
 */
function singularise(word: string): string {
  const lower = word.toLowerCase();
  if (lower.endsWith("ss") || lower.endsWith("us")) return word;
  if (lower.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (/(?:s|x|ch|sh)es$/.test(lower)) return word.slice(0, -2);
  if (lower.endsWith("s")) return word.slice(0, -1);
  return word;
}

/**
 * Fold every generic child into the crumb above it.
 *
 * The folded crumb IS the child — its menu, its `onSelect`, its `aria-current`
 * if it is last — wearing a longer name. That is the half of this that matters
 * and the half that is easy to get backwards: keeping the parent and renaming
 * it would produce a crumb that reads "Calendar settings" and navigates to
 * Calendars, which is a link that lies. The parent's icon comes down where the
 * child has none, exactly as `collapseRepeats` carries it down, so folding
 * never costs the row a glyph.
 *
 * Walked left to right and one pair at a time, with the compound taking the
 * folded pair's place — so a three-level path folds its deepest generic and
 * keeps walking, and the compound label itself is not in the generic list, so
 * nothing can fold twice into "Calendar settings analytics".
 *
 * A string parent folds too, and the result is a plain string: the agency
 * trail is built from words (["Acme", "Overview"]), and a rule that only
 * applied to the switcher-bearing trails would fire on some pages and not
 * others for a reason nobody can see from the row.
 */
function foldGenericChildren(
  segments: readonly (string | Crumb)[],
): (string | Crumb)[] {
  const kept: (string | Crumb)[] = [];
  for (const segment of segments) {
    const parent = kept[kept.length - 1];
    const label = crumbLabel(segment);
    if (parent === undefined || !GENERIC_CHILD_LABELS.has(label.toLowerCase())) {
      kept.push(segment);
      continue;
    }
    const compound = `${singularise(crumbLabel(parent))} ${label[0].toLowerCase()}${label.slice(1)}`;
    kept[kept.length - 1] =
      typeof segment === "string"
        ? compound
        : {
            ...segment,
            label: compound,
            icon:
              segment.icon ??
              (typeof parent === "string" ? undefined : parent.icon),
            // Same inheritance as `collapseRepeats`: the compound crumb
            // stands for the parent too, so it answers at the parent's rung.
            ...(typeof parent !== "string" && (segment.level ?? parent.level)
              ? { level: (segment.level ?? parent.level)! }
              : {}),
          };
  }
  return kept;
}

/**
 * Screen A's frame: the nav on the left and, to its right, the app bar stacked
 * above the page canvas. The app bar deliberately starts at the nav's right
 * edge rather than spanning the window, which is how left-nav.pen composes it.
 *
 * Collapsing animates the rail's width and cross-fades between the two nav
 * faces. Both faces stay mounted so neither has to be rebuilt mid-transition;
 * the hidden one is `inert` so it takes no focus and is skipped by the
 * accessibility tree.
 */
/**
 * The shell, with the rollout state above it.
 *
 * `LabsProvider` has to sit OUTSIDE the component that reads it, and the
 * Labs page is rendered inside this tree — so the provider wraps the whole
 * shell rather than living beside the page that edits it. See `labs-state`.
 */
/** Where an account lands: the proposed tree's Dashboard. See homeProductId. */
const PROPOSED_LANDING_ID = "ia-reporting-dashboard";

/** Copies legacy CSS and JS into the new navigation's fields when its Labs flag turns on (Dec 8, 2026). */
function CodeCopier() {
  // Only with proto copyLegacyCode (off by default, Dec 8, 2026).
  const copy = useBrandingOptional()?.proto.copyLegacyCode ?? false;
  return <LegacyCodeCopier on={useLabs().brandingOn && copy} />;
}

export function AppShell({ children }: { children?: React.ReactNode }) {
  return (
    <LabsProvider>
      {/*
        Custom code sits beside the rollout for the same reason the rollout
        sits here: the sidebar reads both. It used to be mounted by the White
        Label page, which meant the agency's own stylesheet only existed
        while someone was looking at the screen that edits it.
      */}
      {/* Inside Labs: the legacy logo moves over once the new navigation is on (Dec 4, 2026). */}
      <LegacyLogoCopier />
      <CustomCodeProvider>
        <CodeCopier />
        {/* The featured-product slot's session state. See FeaturedProvider. */}
        <FeaturedProvider>
          <AppShellInner>{children}</AppShellInner>
        </FeaturedProvider>
      </CustomCodeProvider>
    </LabsProvider>
  );
}

/**
 * The trial band: you are looking at the new navigation, and here is the way out.
 *
 * Modelled on test mode rather than on this app's own promo banner, and
 * the difference is the point. A promo banner is dismissible and says
 * something about the product; this says something about the STATE YOU ARE
 * IN, so it cannot be dismissed — the only control on it is the one that
 * ends the state it is announcing. Stripe and Razorpay both land here for
 * the same reason, which is why it looks like them.
 *
 * Orange, not the accent. Every blue surface in this shell means "this is
 * the product"; a band in the accent would read as chrome rather than as a
 * condition. The one colour nothing else here uses is the one that reads
 * as temporary.
 */
/**
 * Drop this tab out of preview, in place.
 *
 * `window.close()` is the obvious reading of "exit" for a tab that IS the
 * preview, and browsers refuse it: a tab opened by a `target="_blank"` link
 * was not opened by a script, so closing it is blocked and all the user gets
 * is a console warning. Stripping the flag and reloading is the thing that
 * actually works — the band goes, the navigation stays, and the tab becomes
 * an ordinary window on the prototype.
 *
 * Only `preview` is removed. `scope` says which sidebar this window is
 * building, which is a different fact and not one the reader asked to
 * change: dropping it too would answer "I have seen enough of the banner"
 * by throwing away the thing they came to look at.
 *
 * A reload rather than a `history` push, because `useIsPreviewTab` and
 * `useAccounts` both read the URL once at startup with nothing subscribed to
 * it — see the note on `useSyncExternalStore` in labs-state. Quietly
 * rewriting the address would leave both of them reporting the old answer.
 */
function exitPreview(): void {
  const url = new URL(window.location.href);
  url.searchParams.delete("preview");
  window.location.replace(url.toString());
}

/**
 * The band that says this window is not the real thing.
 *
 * Two bands in one component, because they are the same statement at two
 * volumes and splitting them is how the copy drifts:
 *
 *  trial    The new nav switched on over a REAL workspace. Full bleed, a
 *           colour nothing else in this shell wears, and the way out on the
 *           band. It has to be impossible to forget about.
 *  preview  A tab that is itself the preview, on demo data. Nothing here can
 *           touch anything, so the band says so once and then gets out of
 *           the way — lavender rather than orange, because an alarm colour
 *           over a window where nothing is at stake trains people to ignore
 *           the alarm colour.
 */
function TrialBand({ onEnd }: { onEnd?: () => void }) {
  const trial = onEnd !== undefined;
  return (
    <div
      role="status"
      className={cn(
        "flex h-[36px] shrink-0 items-center gap-[8px] px-[14px]",
        trial
          ? "bg-[var(--hr-orange-600)] text-white"
          : "bg-[var(--hr-purple-100)] text-[var(--hr-purple-800)]",
      )}
    >
      {/*
        An eye on the preview, nothing on the trial.

        The glyph is the word "look" — right for a window you are looking
        at, wrong for one you are working in, which is what a trial is.
      */}
      {trial ? null : (
        <Eye size={15} aria-hidden="true" className="shrink-0" />
      )}
      <span className="shrink-0 text-[12.5px] leading-[17px] font-semibold">
        {trial ? "Preview mode" : "You're previewing the new navigation"}
      </span>
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-[12.5px] leading-[17px]",
          trial
            ? "text-center text-white/90"
            : "text-[var(--hr-purple-700)]",
        )}
      >
        {trial
          ? "You are trying the new navigation. Nothing is saved, and your workspace is unchanged."
          : "· Only in this tab. Nothing changes for anyone else."}
      </span>
      <button
        type="button"
        onClick={onEnd ?? exitPreview}
        className={cn(
          "motion-tap flex h-[26px] shrink-0 items-center rounded-full px-[12px] text-[12.5px] leading-none font-semibold",
          trial
            ? "bg-white/15 text-white hover:bg-white/25"
            : "text-[var(--hr-purple-800)] shadow-[inset_0_0_0_1px_var(--hr-purple-300)] hover:bg-[var(--hr-purple-50)]",
        )}
      >
        {trial ? "Leave preview" : "Exit preview"}
      </button>
    </div>
  );
}

/**
 * True on a mouse/trackpad — `(hover: hover) and (pointer: fine)`. Starts
 * true (the SSR guess for this desktop prototype) and follows the media query.
 * Used only by proposed change 10's hover timings.
 */
function useFinePointer(): boolean {
  const [fine, setFine] = React.useState(true);
  React.useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setFine(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return fine;
}

function AppShellInner({ children }: { children?: React.ReactNode }) {
  const {
    effective,
    setActiveThemeAccount,
    scopeModel,
    navGeneration,
    setNavGeneration,
    legacyNavTheme,
  } = useTheme();
  // Proposed changes A–C: the agency tree with Varun's switches applied. All
  // off (the main URL) is the shipped tree, the same objects as before.
  const proposed = useProposed();
  const agencyCfg = agencyConfigFor({
    customApps: proposed.agencyCustomApps,
    subAccountsFlyout: proposed.agencySubAccountsFlyout,
    defaultsMove: proposed.agencyDefaultsMove,
  });
  const agencyFlyouts = agencyCfg.flyouts;
  const agencyPlaces = agencyCfg.places;
  const agencyBuckets = agencyCfg.buckets;
  /*
    `appsRowName` lived here until Oct 22. It named the parent crumb above
    the mobile/desktop pair, and that crumb is gone: the app page prints one
    crumb now, its own. The label still exists for the NAV row — see
    APPS_ROW_LABELS — which is where it was always the reader's own word.
  */
  const { setActiveAccount: setActiveTuningAccount } = useTuning();
  const {
    navTheme,
    headerTheme,
    // The page's own ground. --pg-* is scoped under [data-page-theme], so the
    // plane has to declare that scope to reach the token at all.
    appTheme,
    dockLabel,
    dockPosition,
    entryLayout,
    entryPair,
    aiDockTop,
    aiFullChrome,
    aiFloating,
    previewBanner,
    navOnPlane: navOnPlaneSetting,
    planeSeam,
    planeHead,
    canvasBleed,
  canvasPad,
    navRowRing,
    navRowShadow,
    navSelectedFill,
    navInk,
    navWidthL1,
    navWidthL2,
    editWidthFull,
    planeGround,
    flyoutShape,
    flyoutCardBorder,
    pinnedShortcuts,
    pinnedShortcutEdit,
    recentsMode,
    recentsReach,
    mergedPinScope,
    autoCollapse,
    // Per-account like the rest of the look — a tenant can ship spotlight
    // search while its neighbour keeps the nav panel.
    searchMode,
    searchTheme,
    flyoutTrigger,
    pageShell,
    subAccountSwitcher,
    userMultiAccount,
    headerAgencyMark,
    agencyRoute,
    collapseSpot,
    navLeftInset,
    agencySearch,
    editTreatment,
    getAppPlacement,
    // The two record-crumb knobs. Read here rather than inside
    // `useRecordCrumb` so the pages stay ignorant of the tuning panel: a
    // record page's job is to say WHAT it opened, not to know whether this
    // account's trail is currently drawing it.
    recordCrumbLabel,
    recordCrumbShown,
    /*
     * Where the trail starts. Read HERE, beside the record-crumb knobs, for
     * the same reason they are: the bar and the builders are both handed a
     * finished array, so the one place that can answer "is the bucket in this
     * trail" is the place the array is assembled. Doing it in the renderer
     * would mean two renderers each re-deriving it, and the first divergence
     * between them would look like a difference between chrome variants.
     */
    crumbStart,
    /*
     * And what the trail SAYS, for the same reason `crumbStart` is here: a
     * folded crumb is a different array, not a different drawing of one, so
     * the fold belongs where the array is assembled. The renderers are handed
     * the finished words and cannot disagree about them — which is the whole
     * arrangement that lets the bar and a builder's trail be reviewed as one
     * thing.
     */
    crumbCompoundChild,
    crumbLeaf,
    crumbDepth,
    directoryPlacement,
    railFillRest,
    railHover,
    collapsedRail,
    crumbShown,
    crumbSwitchers,
  } = effective;

  /*
   * How hard the surround steps back while editing.
   *
   * The `dim` treatment is the whole signal — there is no stroke to fall back
   * on — so it goes further and drains the colour with it. `ring` keeps the
   * light veil the mode always had: enough to settle the page down, not enough
   * to stop you reading it while you arrange the nav it belongs to.
   */
  const CANVAS_VEIL = editTreatment === "dim" ? "#1018284d" : "#10182826";
  const RAIL_VEIL = "#1018281a";
  const editScrim =
    editTreatment === "dim"
      ? "bg-[#1018284d] backdrop-saturate-[0.35]"
      : "bg-[#10182826]";

  /*
   * The rail steps back LESS than the page.
   *
   * Both are outside the mode, but they are outside it differently. The page is
   * what you are ignoring while you arrange; the rail is how you leave — the
   * account you are in, and the ten you could switch to. Dimming it as hard as
   * the canvas pushed a piece of live chrome into the background and made the
   * whole left edge read as disabled. A lighter veil says "not this, but still
   * here", which is the true state.
   *
   * A flat 10% and no desaturation, whichever treatment is on. The earlier
   * version stacked a 15% veil on a 0.65 saturate filter, and the two together
   * drained the tenant marks to mud — the rail is a column of brand colours,
   * and it is the colours you pick an account out by. 10% is enough to say
   * "behind the mode" and little enough to leave the marks themselves alone.
   */
  const editRailScrim = "bg-[#1018281a]";

  /*
   * The nav's own margins, ramped between its two neighbours.
   *
   * The strip above and below the nav is the ONE band that spans from the
   * rail's veil to the canvas's, and they are different strengths — 10% and
   * 30%. A flat fill there has to pick one, which puts a visible step at
   * whichever edge it does not match, twice, on a 4px band. A left-to-right
   * ramp between the two makes the whole top edge of the shell read as one
   * surface receding, rather than three bands that happen to be adjacent.
   */
  const editNavMarginScrim = `linear-gradient(to right, ${RAIL_VEIL}, ${CANVAS_VEIL})`;
  /*
   * Whether the app bar and the page are one card.
   *
   * Both joined arrangements fold the bar into the canvas: the right column
   * itself becomes the inset surface, the bar fills its top band, and the page
   * scrolls under it. They differ only in what the page below the hairline sits
   * on — its own ground, or the same fill as the bar. `plane` keeps the shipped
   * arrangement, a transparent bar with the canvas floating below it.
   */
  /*
   * Collapsed follows the viewport until the user says otherwise.
   *
   * `null` means "no opinion yet", so a narrow viewport gets the rail without
   * anyone asking. The moment the user touches the toggle their choice sticks for
   * good — resizing never overrides a decision they made on purpose, which is the
   * behaviour the earlier review asked for when the drawer toggle was added.
   *
   * Derived rather than synced in an effect: an effect that calls setState here
   * would render the wrong face first and then correct itself, and Next 16 rejects
   * that pattern outright. That is not a style note — the Sep 22 builder wants the
   * retained nav to ARRIVE collapsed, the obvious way to do that is to write the
   * state when the builder mounts, and the lint refuses it. So the arrival is
   * derived too, and the only thing stored is the user's own choice.
   *
   * `under` is what makes both halves true at once. It records which builder
   * arrival the choice was made during — the chrome request object itself, or
   * null for a choice made with no builder open — and a choice only counts while
   * that is still the arrival in force. So: a builder collapses the nav even if
   * the user had expanded it an hour ago (their old choice was made under a
   * different `under`), the expand toggle still works inside the builder (that
   * choice is made under THIS arrival), and leaving the builder restores what
   * they had before it rather than what the builder imposed.
   */
  const [collapseChoice, setCollapseChoice] = React.useState<{
    value: boolean;
    under: ShellChromeRequest | null;
  } | null>(null);
  const [selectedId, setSelectedIdNow] = React.useState<string | null>(null);
  /*
   * Every selection goes through the leave-guard (Nov 18). A page holding
   * unsaved work — Settings › Branding — registers one; with none registered
   * this is `setSelectedIdNow` and nothing else. The target goes along so the
   * page can let a re-select of itself through. See navigation-guard.ts.
   */
  const setSelectedId = React.useCallback(
    (next: React.SetStateAction<string | null>) =>
      guardNavigation(
        () => setSelectedIdNow(next),
        typeof next === "function" ? undefined : next,
      ),
    [],
  );
  /**
   * Which product's demo page fills the canvas, and which of its L2 places is
   * showing. Null = the Contacts page (the shipped default). Every flyout row
   * and nested-dropdown child routes here, so the title-menu interaction the
   * Contacts page established is demoable for every product.
   */
  const [rawProductPage, setRawProductPage] = React.useState<{
    /** Which account this page was opened under. See the derivation below. */
    owner: string;
    productId: string;
    childId: string | null;
    /** A tab the nav asked for. In-page state, never part of the trail. */
    tabId?: string | null;
  } | null>(null);
  /** Which account's settings page is open. Null = still on the picker. */
  const [manageAccountId, setManageAccountId] = React.useState<string | null>(null);
  const [searchOpen, setSearchOpen] = React.useState(false);
  /** Ask AI: floating over the page, docked into the layout, or full screen. */
  /*
   * Docked on open, always. See AI_FLOATING_DEFAULT.
   *
   * It opened floating, which was the right default while floating was the
   * only mode that cost the page nothing — but the panel is a conversation
   * about the page, and opening it on top of the page is the one
   * arrangement where you cannot read both.
   */
  const [aiMode, setAiMode] = React.useState<AiPanelMode>("docked");
  /*
   * Bumped whenever the nav expands, so the account rail can tell an
   * arriving ELEMENT from an arriving pointer. See `settleHover` there.
   */
  const [settleHover, setSettleHover] = React.useState(0);
  const [switcherOpen, setSwitcherOpen] = React.useState(false);
  /** The rail's "All accounts" directory — a separate surface from the menu. */
  const [directoryOpen, setDirectoryOpen] = React.useState(false);
  const [railExpanded, setRailExpanded] = React.useState(false);
  /*
   * Held open by the sub-accounts tour while it points inside the rail: the
   * reader's pointer leaves the rail to press Next, and a rail that shut
   * behind it would take the step's target with it. See NavTours.
   */
  const [tourHoldsRail, setTourHoldsRail] = React.useState(false);
  /*
   * The first-run card, owned here because both nav faces answer to it: the
   * expanded control holds itself open while the card points at it, and the
   * rail's — hidden until hover — has to do the same.
   */
  const [introDismissed, setIntroDismissed] = React.useState(false);
  /*
   * "Replay the tour", from the prototype controls. A window event rather than
   * a prop: the panel is mounted outside this shell and has no other reason to
   * reach into it. See NavTour.
   */
  React.useEffect(() => {
    const replay = () => setIntroDismissed(false);
    window.addEventListener(NAV_TOUR_REPLAY_EVENT, replay);
    return () => window.removeEventListener(NAV_TOUR_REPLAY_EVENT, replay);
  }, []);
  /*
   * Switching to the original card shows it again. Get started finishing marks
   * the intro seen, and without this a reviewer comparing the two styles would
   * pick the card and get nothing. Ashwin, Oct 29.
   */
  const navTourStyle = effective.navTourStyle;
  const [introStyle, setIntroStyle] = React.useState(navTourStyle);
  if (introStyle !== navTourStyle) {
    setIntroStyle(navTourStyle);
    if (navTourStyle === "card") setIntroDismissed(false);
  }
  const {
    state: layout,
    groups,
    productLabelFor,
    productIconFor,
    setActiveAccount: setActiveNavAccount,
    // The resolved child list, for "which page does this product open on".
    childrenOf: navChildrenOf,
  } = useNavLayout();
  /*
   * Floating nav, flat page (proto navWidget, Dec 14, 2026; off by default):
   * the inversion Khoi proposed. The nav and its rail become the one card,
   * laid on the window like a widget, and the page loses its canvas and lies
   * on the ground. It rides on the off-plane nav card that already exists.
   */
  const navWidget = useBrandingOptional()?.proto.navWidget ?? false;
  const navWidgetEdge = useBrandingOptional()?.proto.navWidgetEdge ?? "line";
  const navOnPlane = navOnPlaneSetting && !navWidget;
  // The floating card's gap from the window (proto navWidgetGap): 8px, like the canvas's gap at the top.
  const navWidgetGap = useBrandingOptional()?.proto.navWidgetGap ?? "all";
  const NAV_WIDGET_GAP = 8;
  // The agency's own store, for the capsule's pin list at agency scope.
  const agencyLayout = useAgencyLayout();
  /*
   * The Get the app modal, owned here rather than by the bar.
   *
   * Three surfaces can now open it — the app bar, the avatar menu and the
   * sidebar — and the axis that decides which is read in two of them. State
   * kept in any one of those would be state the other two cannot reach.
   */
  const [appModal, setAppModal] = React.useState<AppKind | null>(null);

  /*
   * The panel behind each group row. Built here rather than looked up in the
   * authored registry because four of the five grouping modes have no authored
   * panels — an area group, a job group or a group the user just made needs one
   * generated from the catalogue. Memoised because useExitTransition compares by identity, and a
   * fresh object every render would read as a new flyout on every render.
   */
  const groupFlyouts = React.useMemo(
    () =>
      new Map(groups.map((group) => [group.id, flyoutForGroup(layout, group)])),
    [layout, groups],
  );

  /*
   * Which nav rows have something New behind them. See new-flag.
   *
   * Computed here because this is the only place holding every panel at once —
   * the generated group panels above, the authored registry, the agency's own,
   * and the companion-app panel that belongs to neither tree. A row cannot
   * answer the question itself: what it needs to know is what is INSIDE the
   * door it opens, which is exactly the thing it has not opened.
   *
   * Every panel, not just the open one. The dot's whole job is to be visible
   * before anyone has been in there.
   */
  const newFlagIds = React.useMemo(() => {
    const ids = new Set<string>();
    const consider = (id: string, config: FlyoutConfig | undefined) => {
      if (config && flyoutCarriesNew(config, effective.tabsInNav)) ids.add(id);
    };
    for (const [id, config] of groupFlyouts) consider(id, config);
    for (const [id, config] of Object.entries(flyouts)) consider(id, config);
    for (const [id, config] of Object.entries(agencyFlyouts)) consider(id, config);
    consider(GET_APP_FLYOUT_ID, getAppFlyout);
    return ids;
  }, [groupFlyouts, effective.tabsInNav, agencyFlyouts]);

  /*
   * Which sub-account the session is in, plus its recents and favourites. Owned
   * here because the nav header shows the current account and both nav faces
   * have to agree on it — the switcher panel only reads and writes it.
   */
  /*
   * Scoped to the signed-in person when they are a member rather than the
   * agency. Read straight off `layout.role` rather than the `plainUser` and
   * `memberOfMany` flags derived far below, because this decides what the
   * session CONTAINS and therefore has to be settled before anything reads it.
   *
   * Not gated on `userMultiAccount`: that axis says whether a switcher is
   * offered at all, and a member with one account should still be a member with
   * one account rather than one holding the agency's whole book.
   */
  const accounts = useAccounts({ scopeToMember: layout.role === "user" });
  /*
   * Sub-accounts ⌘K can switch to (Dec 23, 2026). At sub-account scope the
   * one you are in is left out; at agency scope every one shows.
   */
  const searchAccounts = React.useMemo(
    () => ({
      accounts: accounts.accounts.filter(
        (a) => accounts.scope === "agency" || a.id !== accounts.current.id,
      ),
      onSwitch: accounts.switchTo,
    }),
    [accounts.accounts, accounts.scope, accounts.current.id, accounts.switchTo],
  );
  /** Which step of Create sub-account the Accounts page is on, if any. */
  const [createFlow, setCreateFlow] = React.useState<CreateFlow | null>(null);
  /** Which create dialog is open, over whatever page is showing. */
  const [createDialog, setCreateDialog] = React.useState<CreateDialog | null>(null);

  const agencyScope = accounts.scope === "agency";
  const { onboardingOpen } = useBranding();
  // What the nav header shows: the agency identity at agency scope, the
  // current sub-account otherwise. One derivation for both nav faces.
  /*
   * The identity the chrome wears.
   *
   * While a switch is in flight this is the account being switched TO, not the
   * one still loaded. The nav header, the rail's active tile and the accent all
   * change on the click rather than three seconds later — the destination is
   * the one thing we know immediately, and showing it is most of what makes the
   * wait read as progress instead of a stall.
   */
  const pending = accounts.pending;
  const headerAccount = pending
    ? pending.account
    : agencyScope
      ? accounts.agency
      : accounts.current;
  /*
   * Whether the workspace on screen is an industry one with its own tree.
   *
   * Read off the header account, so it flips on the click into the account
   * along with the rest of the chrome rather than when the switch lands.
   */
  const restaurantWorkspace = headerAccount.workspace === "restaurant";
  const manageAccount =
    accounts.accounts.find((a) => a.id === manageAccountId) ?? null;
  const recentAccounts = accounts.recentIds
    .map((id) => accounts.accounts.find((a) => a.id === id))
    .filter((a): a is (typeof accounts.accounts)[number] => a !== undefined);

  /*
   * Seeds the accent from whoever owns the workspace right now: the current
   * sub-account's brand, or the agency's at agency scope — switching to the
   * agency rebrands the whole surface, exactly as entering a client does. Only
   * the one property is written — tokens.css derives the rest of the brand ramp
   * from it, and the tint layer derives the neutrals from that, so a scope
   * change can move the workspace's temperature rather than just its buttons.
   *
   * Reads `brandColor`, NOT the tile's gradient. Those were the same field
   * until Aug 25, which meant the avatar's fallback colour repainted every
   * button in the app — and once tile colours became derived rather than
   * authored, an account would have been accented by a hash of its id. An
   * account with no uploaded logo has no brand to wear, so it falls back to
   * HighRise primary and the workspace stays neutral until there is one.
   *
   * Set on <html> because that is where [data-accent] is scoped, and React does
   * not own that element here.
   */
  /*
   * Which agency destination the canvas is showing.
   *
   * Accounts keeps its own branch below — it has a real table and a nested
   * settings page, which is more than a place. Everything else in the agency
   * tree resolves through one index so a row, its page and its breadcrumb can
   * never disagree about what it is called.
   *
   * The table hangs off the L2 `agency-accounts`, not the L1 bucket above it.
   * Sub-accounts is a bucket with seven children — snapshots, the template
   * library, media usage — and having the bucket itself load one of them made
   * the other six read as siblings of a page that had already opened. The row
   * opens the panel; Accounts opens the table. Same rule as every other bucket
   * in the tree.
   */
  const agencyPlace =
    agencyScope && selectedId && selectedId !== "agency-accounts"
      ? agencyPlaces[selectedId]
      : undefined;

  /*
   * What `[data-accent="account"]` follows, when that accent is the one on.
   *
   * Only then. The default accent is `highrise` now (Sep 30), so the platform
   * is HighLevel blue at both scopes and this value is read by nobody until
   * someone picks "Account colour" in the panel — which is the one setting
   * that asks the workspace to wear the tenant's own brand.
   *
   * Under that setting the agency still reads grey with nothing uploaded, and
   * that is the setting's own argument rather than the product's: the agency's
   * mark is grey because it is the platform, not a tenant, and a brand colour
   * under a grey mark would be claiming HighRise's colour is the agency's. A
   * sub-account with no brand falls back to HighRise primary instead, because
   * a client workspace with no colour at all reads unfinished.
   */
  const showingAgency = pending ? pending.scope === "agency" : agencyScope;
  const accountBrand =
    headerAccount.brandColor ??
    (showingAgency ? "var(--hr-gray-600)" : "var(--hr-primary-600)");
  React.useEffect(() => {
    document.documentElement.style.setProperty("--account-brand", accountBrand);
  }, [accountBrand]);

  // Whose saved look / density / nav layout / stylesheet the workspace wears.
  // The agency's own profiles live under "agency"; every sub-account carries
  // its own set. All four stores share one owner key so a switch never
  // leaves one surface on the previous account. Layout effect so the first
  // paint after a switch already wears the arriving account.
  const themeOwnerId = agencyScope ? "agency" : accounts.current.id;
  /*
   * Switching owner sends the canvas home.
   *
   * Accounts do not share a product set — the proposed tree's products exist in
   * no other account — so a page left open from the account you just left is one
   * the arriving account cannot reach from its own nav. Derived rather than
   * reset: the page carries the owner it was opened under, and a mismatch simply
   * reads as "no page". No effect and no ref to keep in step.
   */
  const productPage =
    rawProductPage && rawProductPage.owner === themeOwnerId
      ? rawProductPage
      : null;
  /*
   * Where "home" is for this tenant.
   *
   * The first product of the first group, which for the proposed tree is CRM ▸
   * Contacts and for another account is whatever their own tree puts first.
   * Nothing may assume a product named "contacts" exists — the proposed tree's
   * is `ia-crm-contacts`, and a tenant could have neither.
   */
  /*
   * Home is the launchpad when the tenant has one, and otherwise the first
   * product of the first bucket. It is deliberately not "the first row in the
   * nav": the proposed tree's first row is AI, whose own first product is called
   * Getting Started, and landing there made Home look like an AI page.
   */
  /*
   * Dashboard, not Launchpad, at Ashwin's ask (Nov 25): the account opens on
   * its Dashboard and Launchpad stays a row you go to. Falls back to
   * Launchpad, then the first product, for a tree without one.
   */
  const homeProductId =
    layout.grouping === "proposed" && productById(PROPOSED_LANDING_ID)
      ? PROPOSED_LANDING_ID
      : layout.grouping === "proposed" && productById(PROPOSED_HOME_ID)
        ? PROPOSED_HOME_ID
        : groups.find((g) => g.productIds.length > 0)?.productIds[0];
  /*
   * The page a product opens on, or null for the product's own page.
   *
   * Null when the product is a tabs-parent: its children are tabs living ON that
   * page, so naming one as the open child would put a tab in the breadcrumb.
   */
  /*
   * "First" means first AS DRAWN, not first as authored.
   *
   * Clicking an L2 lands you on its first child, and that promise is about
   * the list in front of you: reorder Inbox to the bottom of Conversations
   * and pressing Conversations has to open whatever is now at the top. Read
   * from the catalogue it opened Inbox regardless, so the nav said one thing
   * and the canvas did another. Ashwin, Oct 9.
   *
   * `childrenOf` is the resolved list — the account's order, its re-homed
   * children in, its lifted ones out — which is exactly the list the panel
   * draws. A product whose children have all been moved away falls back to
   * its own page rather than opening someone else's.
   */
  const firstPageOf = React.useCallback(
    (id: string) => {
      const product = productById(id);
      if (!product || product.tabs) return null;
      return navChildrenOf(id)[0]?.id ?? null;
    },
    [navChildrenOf],
  );
  /*
   * What fills the canvas, falling back to home rather than to Contacts.
   *
   * The shipped accounts still open on the hand-built ContactsPage passed in as
   * `children` — it is the one page with real furniture. A tenant on the proposed
   * tree has no Contacts to open, so it lands on its own first product instead,
   * which is also what keeps "Contacts ▸ Smart lists" out of its breadcrumb.
   */
  const canvasPage = React.useMemo(
    () =>
      productPage ??
      (layout.grouping === "proposed" && homeProductId
        ? {
            owner: themeOwnerId,
            productId: homeProductId,
            childId: firstPageOf(homeProductId),
          }
        : null),
    [productPage, layout.grouping, homeProductId, themeOwnerId, firstPageOf],
  );
  /*
   * Whether the canvas is showing Business Profile.
   *
   * Two ids, because the row arrives by two different routes and neither one
   * covers both accounts. On the proposed tree the row IS a catalogue product
   * (`ia-settings-business`), so clicking it sets a product page like any other
   * row; on every other grouping it comes from the hand-written account settings
   * menu, where it names no product and only ever sets `selectedId`.
   *
   * Checking one id was the bug: the page was wired to the settings-menu id
   * alone, so on the proposed tree — which is what the demo accounts are on — the
   * click fell through to the generic demo-stage table and the real page was
   * unreachable.
   */
  const businessProfileShowing =
    !agencyScope &&
    (selectedId === LEGACY_BUSINESS_PROFILE_ID ||
      canvasPage?.productId === PROPOSED_BUSINESS_PROFILE_ID);

  /*
   * The restaurant tree's page, when one is showing.
   *
   * A restaurant row wins over a stale product page; with no row picked the
   * workspace's home is its Launchpad, not the catalogue's default product.
   */
  const restaurantPlace =
    restaurantWorkspace && !agencyScope && selectedId
      ? restaurantPlaces[selectedId]
      : undefined;
  const restaurantCanvas =
    restaurantWorkspace &&
    !agencyScope &&
    !businessProfileShowing &&
    (restaurantPlace !== undefined || (selectedId === null && !productPage));
  // With nothing picked the restaurant canvas IS its Launchpad, so that row lights.
  const navSelectedId =
    restaurantCanvas && restaurantPlace === undefined ? RESTAURANT_LAUNCHPAD_ID : selectedId;

  /*
   * Recents from what the reader opened.
   *
   * The product on the canvas, whichever way it was reached — a nav row, a
   * flyout, search, the trail. Read off the opened page rather than the
   * selected row, because a flyout pick selects its BUCKET. Contacts on the
   * shipped tree is the hand-built page with no product page behind it, so
   * there the selected row stands in. Launchpad is the card, not a row, so it
   * is never history. On a seeded account the store ignores all of this. See
   * NAV_RECENTS_STARTS. Ashwin, Oct 28.
   */
  const { recordVisit } = useNavLayout();
  const visitedId = agencyScope
    ? null
    : (productPage?.productId ??
      (selectedId && productById(selectedId) ? selectedId : null));
  React.useEffect(() => {
    if (!visitedId || visitedId === PROPOSED_HOME_ID || featuredPageById(visitedId)) return;
    recordVisit(visitedId);
  }, [visitedId, recordVisit]);

  /** Opens a page under the current owner, so the derivation above can trust it. */
  const setProductPage = React.useCallback(
    (
      next:
        | { productId: string; childId: string | null; tabId?: string | null }
        | null,
    ) =>
      // Opening a page is leaving the one you are on, so it asks the
      // leave-guard; clearing one never navigates on its own.
      next
        ? guardNavigation(() => setRawProductPage({ owner: themeOwnerId, ...next }))
        : setRawProductPage(null),
    [themeOwnerId],
  );

  /*
   * A featured product's "Try", or its card with no L2: open its placeholder
   * page the way a nav row opens a product. See featuredPageById.
   */
  React.useEffect(() => {
    const open = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setManageAccountId(null);
      setSelectedId(null);
      setProductPage({ productId: id, childId: null });
    };
    window.addEventListener(NAV_FEATURED_OPEN_PAGE_EVENT, open);
    return () => window.removeEventListener(NAV_FEATURED_OPEN_PAGE_EVENT, open);
  }, [setProductPage, setManageAccountId]);

  /*
   * Split an id into the place you land on and the tab that gets selected there.
   *
   * A nav row can name a tab — that is the whole point of the "nested in nav"
   * axis — but a tab is not a destination. So the trail stops at the last real
   * place and the tab becomes in-page state, which is why flipping the axis
   * never changes the breadcrumb.
   */
  const resolveTarget = React.useCallback((id: string) => {
    const hit = childById(id);
    if (!hit) {
      const product = productById(id);
      if (!product) return null;
      return { productId: id, childId: null, tabId: null };
    }
    const chain = [...hit.path, hit.child];
    const places: CatalogueChild[] = [];
    let owner: { tabs?: boolean } = hit.product;
    for (const node of chain) {
      if (owner.tabs) break;
      places.push(node);
      owner = node;
    }
    const place = places[places.length - 1];
    return {
      productId: hit.product.id,
      childId: place?.id ?? null,
      tabId: places.length < chain.length ? id : null,
    };
  }, []);
  React.useLayoutEffect(() => {
    setActiveThemeAccount(themeOwnerId);
    setActiveTuningAccount(themeOwnerId);
    setActiveNavAccount(themeOwnerId);
  }, [
    themeOwnerId,
    setActiveThemeAccount,
    setActiveTuningAccount,
    setActiveNavAccount,
  ]);

  // Cmd/Ctrl-K opens search from anywhere, which is the whole point of the
  // spotlight treatment. Bound on the window so it works with focus in the page.
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        // Search and the switcher both own the keyboard, so opening one has to
        // dismiss the other rather than stacking two focus traps.
        setSwitcherOpen(false);
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  /*
   * A page that has asked for some of the shell's chrome to stand down.
   * See full-bleed, and the derivations further down that act on it.
   *
   * The state itself lives up here, ahead of the nav's collapse, because the
   * collapse is one of the things it decides: a builder that keeps the sidebar
   * asks for the rail rather than the tree, and `collapsed` below has to be
   * able to see the ask.
   */
  const [chromeRequest, setChromeRequest] =
    React.useState<ShellChromeRequest | null>(null);
  /*
   * Editing the nav outranks a page's request for the window.
   *
   * The mode's entire subject is the sidebar, so honouring a page that wants
   * the sidebar gone would leave the user arranging a tree they cannot see —
   * or arranging it in a 64px rail, which is the same objection. The page is
   * not consulted: it gets told, through the hook's return value, that the
   * chrome is back, and its exit goes away with it.
   */
  const chromeHonoured = chromeRequest !== null && !layout.editing;
  /*
   * The promo strip stands down in a builder, unless it is asked to stay.
   *
   * A builder is the one screen where the platform has nothing to sell that is
   * worth the pixels: someone drawing a workflow is mid-task, and 32px of
   * "Summer of AI · $100K in cash prizes" over a canvas that just gave up its
   * sidebar and its app bar for room is the platform taking back part of what
   * it handed over. Default off (Sep 23), on through `builderKeepBanner`.
   *
   * "In a builder" is `chromeHonoured` — the page's own ask, through
   * useShellChrome (full-bleed.tsx) — and deliberately not a second notion of
   * it. No ordinary page asks the shell to stand down, so the ask IS the
   * signal; anything else (a route table, a list of page ids, a
   * `data-builder` attribute) would be a second definition to keep in step
   * with the first, and the first is the one every other piece of builder
   * chrome in this file already branches on.
   *
   * It reads the ASK rather than what the ask cost, which is what makes it
   * work in all four combinations of the two retain switches. `navDropped`
   * and `barDropped` below are each false in two of them — a builder that
   * keeps both would have kept its banner under either test, and a banner
   * that comes and goes as a reviewer flips an unrelated switch is a finding
   * about nothing. `chromeHonoured` is true for all four, and false in nav
   * edit mode, where the shell has already put every other piece of chrome
   * back and the banner should come back with it.
   */
  const bannerHidden = chromeHonoured && !effective.builderKeepBanner;
  /*
   * The arrival that wants a rail, as an identity rather than a flag.
   *
   * It is the request object, so a NEW ask — opening a builder, or flipping
   * the retain switch off and on again — is a new arrival, and the nav
   * collapses again for it. Comparing against `collapseChoice.under` below is
   * what distinguishes "the user expanded this builder's nav" from "the user
   * expanded the nav at some point in the last hour".
   */
  const railArrival =
    chromeHonoured &&
    chromeRequest.sidebar === "keep" &&
    chromeRequest.collapseSidebar === true
      ? chromeRequest
      : null;

  const narrow = useMediaQuery(`(max-width: ${AUTO_COLLAPSE_WIDTH - 1}px)`);
  // A choice survives only as long as the arrival it was made under. See the
  // `collapseChoice` comment above for why that is the whole mechanism.
  const chosenCollapsed =
    collapseChoice && collapseChoice.under === railArrival
      ? collapseChoice.value
      : null;
  /*
   * Never collapsed while editing. Ashwin, Oct 19.
   *
   * Edit mode works on the nav's labels, grips and kebabs, and none of them
   * exist in the 64px bar — so every way in is closed for the length of the
   * session: the toggles and the disc refuse (see COLLAPSE_LOCKED_HINT), and
   * this holds the nav open against the two that are not a click, a narrow
   * window and a builder asking for the rail. The choice underneath is kept,
   * so leaving edit mode puts back whatever was asked for.
   */
  const collapsed =
    !layout.editing &&
    (chosenCollapsed ?? (railArrival ? true : autoCollapse && narrow));
  const chooseCollapsed = React.useCallback(
    (value: boolean) => setCollapseChoice({ value, under: railArrival }),
    [railArrival],
  );
  const toggleCollapsed = React.useCallback(
    () => chooseCollapsed(!collapsed),
    [chooseCollapsed, collapsed],
  );

  /*
   * Editing holds the open panel open.
   *
   * The gesture the review asked for — drag a row out of one category's panel and
   * into another — needs the panel to survive the pointer leaving it. Read here
   * because the intent hook is the shell's, and gating each of its close call
   * sites separately would leave the hover clear as the one that still fired.
   */
  /*
   * Proposed change 10, Varun's hover timings: open 120ms, close 280ms after
   * the pointer leaves row and panel; a click pins (togglePin already does).
   * Only with "Flyouts open: On hover" and a fine, hovering pointer — touch
   * keeps click. Off (the main URL) passes today's numbers unchanged.
   */
  const finePointer = useFinePointer();
  const pxHoverTiming =
    proposed.hoverTiming && flyoutTrigger === "hover" && finePointer;
  const intent = useFlyoutIntent(
    pxHoverTiming ? 280 : FLYOUT_HOVER_GRACE_MS,
    layout.editing,
    pxHoverTiming ? 120 : 0,
  );


  /*
   * How much room the nav has, measured once here on the wrapper both faces share.
   *
   * Measured rather than derived from the viewport: the nav's height is not the
   * window's, and the wrapper is the box that actually has to hold the faces. Doing
   * it here rather than inside each face means the two faces and the floating
   * capsule cannot disagree about the tier — which matters, because the capsule is
   * positioned in this wrapper's coordinate space.
   */
  const navWrapRef = React.useRef<HTMLDivElement>(null);
  const density = useNavDensity(navWrapRef);
  // Whether the density above is a measurement or still the first guess. The
  // nav holds its rows back until it is one — see useNavMeasured.
  const densityMeasured = useNavMeasured(navWrapRef);
  const atFloor = density === "floor";

  /*
   * How many inline recent rows to show.
   *
   * Two inputs, and density always wins. The mode is a product question — the review
   * argued pinned and recents overlap — while density is a safety mechanism: at the
   * floor tier the answer has to be zero whatever the mode says, or the rows we just
   * made reachable get crowded out again.
   */
  const recentsBudget = Math.min(
    recentsBudgetFor(density),
    // Merged mode draws its own list and the nav strips the authored one, so
    // the inline budget has nothing left to ration.
    // Or when recently-visited has been pulled out of the column altogether —
    // see RECENTS_REACHES. Zero rather than a strip, so `elsewhere` keeps the
    // door: trimRecents renames the More row to "Recent" and the history stays
    // one click away. `none` strips the block in left-nav.
    recentsReach !== "nav" ||
    recentsMode === "merged" ||
    recentsMode === "flyout-only"
      ? 0
      : recentsMode === "fixed-three"
        ? 3
        : // Adaptive: a user with pins has already said what they reach for.
          layout.pinned.length === 0
          ? 3
          : layout.pinned.length <= 3
            ? 2
            : 1,
  );

  /*
   * The Ask AI conversation lives here rather than in the dock that opens it:
   * both nav faces clip their overflow, so the window has to be rendered out
   * here, and it has to survive the nav collapsing underneath it.
   */
  const aiSession = useAiSession();
  // ⌘J toggles Ask AI under every home. See ask-ai-home.tsx.
  useAskAiShortcut(aiSession);
  // Ask AI's featured card: "Try" opens the real thing. Ashwin, Nov 17.
  const launchAi = React.useEffectEvent(() => aiSession.launch());
  React.useEffect(() => {
    const open = () => launchAi();
    window.addEventListener(NAV_FEATURED_OPEN_AI_EVENT, open);
    return () => window.removeEventListener(NAV_FEATURED_OPEN_AI_EVENT, open);
  }, []);

  /**
   * The chip row is a window onto the ordered pin list, so it takes the head.
   * Labels and icons come from the store's resolvers, not the raw catalogue, so a
   * renamed product's dock caption matches its nav row.
   */
  const pinnedItems = agencyScope
    ? /*
       * The agency's pins, resolved the same way the sub-account's are.
       *
       * This was a hardcoded list of five chips for as long as agency pinning
       * was decorative. Now that the agency has a pin store — so a row in its
       * nav can be pinned and unpinned like any other — the capsule has to be a
       * window onto that store, or pinning would appear to do nothing up here.
       */
      agencyLayout.pinned.flatMap((id) => {
        const place = agencyPlaces[id];
        if (!place) return [];
        return [
          {
            id,
            label: agencyLayout.labelFor(id, place.label),
            icon: place.icon,
          },
        ];
      })
    : layout.pinned
        /*
         * A pin can name an L3 row as well as a product.
         *
         * This asked `productById` alone, so pinning Conversations › Settings
         * put it in the launcher's Pinned list and in the nav, and then dropped
         * it silently from the dock — the one surface the pin exists for. The
         * guard is the same one the launcher uses: does the id resolve to
         * anything the nav can draw.
         */
        .filter(
          (id) =>
            productById(id) !== undefined ||
            childById(id) !== undefined ||
            // The nav's own rows can be pinned too — see chrome-places.
            isChromePlace(id),
        )
        .map((id) => {
          /*
           * A lifted row wears its parent's mark with its own on the corner.
           *
           * The dock is the surface that needed this: pin two Settings rows and
           * it drew two identical gears, with no label anywhere to tell them
           * apart. `glyphFor` decides which rows qualify — the same condition
           * that decides which labels get a "Opportunities › " in front of them,
           * so the icon and the name can never disagree.
           */
          const glyph = glyphFor(layout, id);
          return {
            id,
            label: productLabelFor(id),
            icon: glyph.icon,
            ...(glyph.badge ? { badge: glyph.badge } : {}),
          };
        });
  const overflowCount = Math.max(0, layout.pinned.length - PINNED_VISIBLE);

  /*
   * A plain sub-account user has no agency structure at all: no account rail,
   * no way to switch accounts, no agency scope. Scope and permission are
   * separate axes — this is the permission axis deciding whether the scope
   * machinery is even visible.
   */
  const plainUser = layout.role === "user";
  /*
   * Who this agency user is acting as, if anyone — see impersonation.tsx.
   * Session state, like the rest of the prototype: a reload is you again.
   * Offered to agency users only; a plain sub-account user has nobody to log
   * in as.
   */
  const [actingAs, setActingAs] = React.useState<ImpersonationUser | null>(
    null,
  );
  const impersonation = React.useMemo(
    () => ({
      as: actingAs,
      canLogInAs: !plainUser,
      logInAs: (user: ImpersonationUser) => setActingAs(user),
      switchBack: () => setActingAs(null),
    }),
    [actingAs, plainUser],
  );
  /*
   * A sub-account person who belongs to more than one account.
   *
   * The gap this closes: the rail was gated on NOT being a plain user, so
   * somebody who owns two businesses on the platform had no switcher of any
   * kind — the one audience whose accounts are all they have, and the one with
   * no way to move between them. `admin` is a sub-account role too, so it
   * counts here; only `agency` sits above the accounts.
   */
  const memberOfMany = layout.role !== "agency" && userMultiAccount;
  /*
   * Switching is now either the agency's or a member's, and they are not the
   * same thing — a member never reaches agency scope, only its siblings.
   */
  const canSwitch = !plainUser || memberOfMany;
  const navProfiles = useNavProfiles();
  /*
   * Which coachmark flows this viewer gets (Nov 23). Sub-account users: Get
   * started, plus Sub-accounts when the rail is theirs (several accounts).
   * Agency users in a sub-account: Get started and Sub-accounts on $97;
   * everything on $297 and $497.
   */
  const tourFlows = React.useMemo<readonly TourFlowId[]>(
    () =>
      layout.role === "agency"
        ? navProfiles.agencyPlan === "starter"
          ? ["getStarted", "subAccounts"]
          : ["getStarted", "subAccounts", "customize", "editing"]
        : memberOfMany
          ? ["getStarted", "subAccounts"]
          : ["getStarted"],
    [layout.role, navProfiles.agencyPlan, memberOfMany],
  );
  /*
   * Production's nav, in place of the proposal's.
   *
   * A platform-wide axis, so it is read off the base theme rather than
   * `effective` — an account override would let one tenant sit on the old nav
   * while its neighbour sits on the new one, which is a comparison nobody asked
   * for.
   */
  /*
   * Which sidebar this scope gets — the rollout, then the override.
   *
   * Labs is the model: the agency switches Switchyard on for its own
   * sidebar, and decides per sub-account for the rest. That is how the
   * feature actually reaches people, and it is the thing worth being able
   * to demonstrate — a partial rollout looks different from a flag.
   *
   * `navGeneration` survives as the panel's override, and it only ever
   * forces the OLD nav. One switch to see the legacy sidebar without
   * walking through Labs for it; it cannot force the new one on, because
   * then two controls would disagree about an account Labs had excluded
   * and the page would be lying about the rollout it is drawing.
   */
  const labs = useLabs();
  /*
   * No Branding in Settings (Dec 11, 2026, Ashwin: "Not required"): theming
   * and logos live in Company setup › White label. Built once: the flyout is
   * compared by identity (see below).
   */
  const agencySettingsPanel =
    agencyCfg.settingsBucket === agencySettingsBucket
      ? agencySettingsFlyout
      : panelFor(agencyCfg.settingsBucket, agencySettingsFlyout.id);
  const settingsFlyout = React.useMemo(
    () => ({ ...agencySettingsPanel, entries: agencySettingsPanel.entries.filter((e) => !(e.kind === "item" && e.item.id === "agency-branding")) }),
    // Keyed on the bucket, not the panel: panelFor builds a fresh object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [agencyCfg.settingsBucket],
  );
  const previewTab = useIsPreviewTab();
  const labsOn = agencyScope ? labs.agencyOn : labs.accountOn(accounts.current.id);
  const legacyNav = navGeneration === "legacy" || !labsOn;
  /*
   * The rail goes with it. The legacy nav carries its own switcher inside the
   * column — "Click here to switch" — and that IS the model the rail replaces,
   * so keeping both would put two ways to change account on screen and make the
   * comparison unreadable.
   */
  /*
   * The agency's rail: the working set, capped by the agency itself.
   */
  /*
   * The switcher treatment is read in EVERY role, not just the member's.
   *
   * It used to be `plainUser`-only, which made the control dead from the view
   * the prototype opens on: an agency admin picked "Header dropdown", nothing
   * moved, and the only way to get the same arrangement was `scopeModel`'s
   * "Header only" — a different control, under a different heading, saying the
   * same thing. Two axes for one question, and the one named after the
   * question did nothing.
   *
   * So the question is asked once. "Vertical rail" vs "Header dropdown" now
   * means what it says wherever it is set, and `scopeModel` keeps its own job:
   * which comparison model is on screen, not where the switcher lives. Ashwin,
   * Oct 14.
   */
  const switcherIsRail = subAccountSwitcher === "rail";
  const agencyRail =
    scopeModel === "rail" && switcherIsRail && !plainUser && !legacyNav;
  /*
   * A member's rail, when that is the treatment they are given.
   *
   * Independent of `scopeModel`, which is the agency-vs-sub-account comparison
   * axis and has nothing to say about how a member moves between the accounts
   * they belong to. Suppressed under the legacy nav for the same reason the
   * agency's is: that nav carries its own switcher inside the column.
   */
  const memberRail = memberOfMany && switcherIsRail && !legacyNav && plainUser;
  /*
   * And it can stand down when the nav collapses — see COLLAPSED_RAILS.
   *
   * Folded into `railActive` rather than handled at the rail itself, because
   * this is the flag the whole shell reads: the flow footprint, the panel
   * docking offsets and the nav header's own mark all key off it, and a rail
   * that hid itself while `railActive` still said true would leave a 56px
   * hole down the left of every one of them.
   */
  const railActive =
    (agencyRail || memberRail) && !(collapsed && collapsedRail === "hide");
  /*
   * Whether there is an agency worth naming in the nav header at all.
   *
   * `railActive` is the real condition — the rail's first tile IS the agency,
   * so drawing it again in the header would state one identity twice, the
   * repetition `agencyNavMark` exists to remove one level down. At agency
   * scope the header already IS the agency, and a plain sub-account user has
   * nothing above them to reach. Shared by both placements so the two cannot
   * disagree about when the agency exists. See HEADER_AGENCY_MARKS.
   */
  /*
   * Whether the rail stands beside the OPEN nav — the only face the header's
   * agency plate, its mark and the switcher ever draw on.
   *
   * Not `railActive`. That one flips the moment the nav collapses (with the
   * collapsed rail hidden), which is right for panel offsets and wrong for
   * the expanded face: it is still on screen, fading out, for the whole
   * collapse. Read off `railActive`, its header grew an "Acme Agency" row and
   * a switcher chevron mid-gesture and pushed every row below them down
   * 36px — then the face finished leaving. Ashwin caught it frame-stepping
   * the collapse, Oct 16. Open, the rail is always present when the account
   * has one, so this is `railActive` as that face will ever see it.
   */
  const railBesideOpenNav = agencyRail || memberRail;
  const agencyShowable =
    !railBesideOpenNav && !plainUser && accounts.scope !== "agency";

  /*
   * With the rail hidden, the header's agency mark is not optional.
   *
   * `headerAgencyMark` is an axis about EMPHASIS — whether the agency gets a
   * row of its own, rides in the trigger's logo slot, or stays out of the
   * header entirely. All three are reasonable while the dropdown still
   * carries a "Switch to agency" row, because the route exists either way.
   *
   * Hiding the rail takes that row away (see `showAgency` below), on Ashwin's
   * reading that the logo IS the way to agency scope. That makes "off" not an
   * emphasis choice but a dead end: no tile, no row, no route. So the mark is
   * forced on here and the axis only decides WHERE it sits — a control may
   * change how something is said, never whether it can be reached at all.
   * Ashwin, Oct 15.
   */
  const agencyByLogo = !railBesideOpenNav && agencyRoute === "logo";
  const headerAgencyPlacement =
    agencyByLogo && headerAgencyMark === "off" ? "above" : headerAgencyMark;
  /*
   * The rail's two states, kept apart so it can LEAVE rather than vanish.
   *
   * `railActive` is the settled answer — it drives railWidth, and through that
   * every panel offset, so it has to flip the moment the nav collapses or the
   * panels would land against a rail that is on its way out.
   *
   * Rendering is a different question. Beat 3 of the collapse is the rail
   * sliding out to the left under its own power, and a thing that is unmounted
   * cannot slide. So it stays mounted whenever the account has one at all, and
   * `railLeaving` is what tells it to go. Ashwin, Oct 7.
   */
  const railPresent = agencyRail || memberRail;
  const railLeaving = railPresent && !railActive;
  /*
   * The alternative treatment — a control in the nav header — needs no flag of
   * its own any more. It is simply what a member gets when the rail is off:
   * `canSwitch` puts the workspace trigger there, and the panel behind it is
   * bounded by the scoped session rather than by an allow-list this file used
   * to have to remember to pass.
   */
  /*
   * Expanded shows full account names beside the tiles — the answer to
   * low-quality tenant logos. Panel offsets follow the live width.
   */
  // The legacy nav has no collapsed face — production's own collapse is a
  // different mechanism and out of scope — so it holds the expanded width.
  /*
   * The pair in force. One lookup, read by the arithmetic and by the CSS.
   *
   * Edit mode may borrow the wider one — see EDIT_WIDTH_FULL_DEFAULT — which is
   * why this goes through the resolver rather than indexing the table. The
   * portalled drawer asks the same function, so the two cannot disagree about
   * how wide the nav is while a row is being dragged between them.
   */
  const widths = navWidthsFor(
    navWidthL1,
    navWidthL2,
    layout.editing,
    editWidthFull,
  );
  const navWidth = collapsed && !legacyNav ? COLLAPSED_WIDTH : widths.l1;
  /*
   * Where panels dock. With the account rail live, everything that hangs off
   * the nav's right edge — flyouts, the AI window, the launcher — starts one
   * rail further right, and the switcher panels anchor past it too.
   */
  // Constant: the rail expands as an overlay — the directory included, which
  // now morphs the rail itself wider — so panels never chase it.
  /*
   * The rail's strip, or — when there is no rail — the inset that stands in
   * for it. See NAV_LEFT_INSET_DEFAULT.
   *
   * Folded into `railWidth` rather than added beside it because this number
   * answers exactly the question railWidth already answers for the rest of
   * the shell: how far from the window's left edge does the nav begin. Every
   * surface that docks against the nav — flyouts, the launcher, the edit
   * scrim, the collapsed strip — reads it, and giving the inset its own term
   * would mean finding all of them and adding it in each place, which is how
   * one of them gets missed and sits 4px off.
   *
   * Expanded only. Collapsed, the nav IS a narrow strip against the window
   * edge — that is the shape, not an accident of the rail being gone — and
   * insetting it opens a sliver of plane down the left that reads as the
   * strip having come loose. The inset exists to make a wide column's edge
   * look deliberate; a rail-width column already looks deliberate. Ashwin,
   * Oct 14.
   */
  const railWidth = railActive
    ? ACCOUNT_RAIL_WIDTH
    : legacyNav || collapsed
      ? 0
      : navLeftInset;
  // The nav's right edge in viewport space: the rail, the nav's own left
  // gutter, then the nav. Flyouts dock here.
  //
  // No gutter on the plane — the card that had one is gone, so everything
  // docking against the nav's right edge (flyouts, the launcher, the edit
  // scrim) would otherwise sit 4px past it.
  /**
   * The L2 panel is drawn as its own card.
   *
   * Read here as well as in the panel because the NAV has to answer for it:
   * a bounded panel beside an unbounded sidebar is one object floating next
   * to nothing, so the shape is a property of the pair rather than of the
   * panel alone.
   */
  const cardFlyout = flyoutShape === "card";
  /** The nav draws its own outline: on the plane, only once L2 is a card. */
  const navAsCard = navOnPlane && cardFlyout;
  /*
   * A bounded nav has a gutter again, even on the plane, so everything that
   * docks against its right edge still lands on it.
   */
  const navGutter = navWidget ? (navWidgetGap === "top" || navWidgetGap === "none" ? 0 : NAV_WIDGET_GAP) : navOnPlane && !navAsCard ? 0 : NAV_FLOAT_GAP;
  const leftOffset = railWidth + navGutter + navWidth;
  /*
   * Where a docked panel's top edge sits, which is not the same question as
   * the gutter beside it.
   *
   * The L2 flyout and the recents panel are absolutely positioned against
   * the shell, so neither the nav column's padding nor its margin reaches
   * them — they take a number. Off the plane, and on it with a bounded nav,
   * that number is the card's own margin. On the bare plane it follows the
   * alignment axis, so the panel's title row lands on the same midline as
   * the nav header, the breadcrumb and the bar's glyphs rather than 4px
   * above them. See PLANE_HEADS.
   */
  const panelTop = navWidget ? (navWidgetGap === "none" ? 0 : NAV_WIDGET_GAP) :
    navOnPlane && !navAsCard
      ? planeHead === "bar"
        ? NAV_FLOAT_GAP
        : 0
      : NAV_FLOAT_GAP;
  // Group panels win over the authored registry: a renamed Engage has to open a
  // panel titled with its new name, and the registry still holds the old one.
  // At agency scope the agency's own panels take their place.
  // The Settings row opens a flyout like any group row; which menu it holds
  // follows the scope, not the registry.
  /*
   * A lifted row's own panel, before the authored registry.
   *
   * Its id is a product's or an L2's, not a group's, so `groupFlyouts` never
   * holds it — and the authored registry is keyed by category, so it never
   * held it either. Without this the chevron on a promoted row opened nothing.
   *
   * Memoised for the same reason `groupFlyouts` is, and it is not optional:
   * `useExitTransition` compares by identity, so a config built fresh during
   * render reads as a NEW flyout on every render, which schedules a state
   * update, which renders again. Called inline it took the app down with "too
   * many re-renders" the moment one of these rows was clicked — the one place
   * a generated config had ever been produced outside a memo.
   */
  const liftedFlyout = React.useMemo(
    () =>
      intent.activeId === null ? null : flyoutForLifted(layout, intent.activeId),
    [layout, intent.activeId],
  );

  const requested = intent.activeId
    ? /*
        The companion-app panel, ahead of every other lookup.

        It belongs to no tree — not the account's, not the agency's — so
        neither registry can produce it, and it exists at both scopes: an
        agency hands these apps to its clients, a sub-account installs them.
        One line before the scope split is the whole of that.
      */
      intent.activeId === GET_APP_FLYOUT_ID
      ? getAppFlyout
      : // "Learn about new Sidebar" as an L2: chrome, like the apps panel.
        intent.activeId === LEARN_FLYOUT_ID
      ? learnFlyout
      : intent.activeId === SETTINGS_FLYOUT_ID
      ? agencyScope
        ? settingsFlyout
        : // groupFlyouts only holds the Settings bucket when this account is on
          // the proposed tree, so the fallback is every other account's today.
          (groupFlyouts.get(PROPOSED_SETTINGS_ID) ?? accountSettingsFlyout)
      : agencyScope
        ? // Only the deep buckets have one — the shallow ones disclose in place
          // and never ask for a panel.
          (agencyFlyouts[intent.activeId] ?? null)
        : restaurantWorkspace && restaurantFlyouts[intent.activeId]
          ? restaurantFlyouts[intent.activeId]!
          : (groupFlyouts.get(intent.activeId) ??
          liftedFlyout ??
          flyouts[intent.activeId] ??
          null)
    : null;
  const flyout = useExitTransition(requested, FLYOUT_EXIT_MS);
  // A bare `true` rather than the session object: useExitTransition compares
  // by identity, and the session is rebuilt on every render.
  const ai = useExitTransition(aiSession.open || null, AI_EXIT_MS);

  /*
   * The two-pane dock: full height on the right, and the bar and the page
   * joined into one card on the left. See AI_DOCK_TOPS.
   */
  const aiDockPane =
    ai.isMounted && aiMode === "docked" && aiDockTop === "pane";

  /*
   * Whether the app bar and the page are one card.
   *
   * Normally the shell axis decides it. The two-pane dock asks for it too,
   * and asks for it temporarily — which is why this is derived here rather
   * than folded into `pageShell`: that axis is a standing choice about the
   * shell, and a panel opening should not look like someone changed it.
   * Declared after the panel's state because it now depends on it; nothing
   * above this line reads it.
   */
  /*
   * Top bar kept plain, and moved into the canvas (proto topbarInCanvas, Dec 11,
   * 2026): a plain bar beside a colored sidebar read as broken, so the bar joins
   * the page in one card, the way the two-pane dock does it.
   */
  const brandingCtx = useBrandingOptional();
  // Every theme, Default included (Dec 11, 2026): the option is about layout, not color.
  const topbarJoin =
    (brandingCtx?.proto.topbarFixed ?? true) && (brandingCtx?.proto.topbarInCanvas ?? true)
      ? (brandingCtx?.proto.topbarCanvasGround ?? "nav")
      : null;
  const topbarTop = topbarJoin ? (brandingCtx?.proto.topbarCanvasTop ?? "flush") : null;
  const topbarCorners = topbarJoin ? (brandingCtx?.proto.topbarCanvasCorners ?? "bleed") : null;
  const topbarAlign = topbarTop === "flush" && (brandingCtx?.proto.topbarAlignNav ?? true);
  const barInCanvas = pageShell !== "plane" || aiDockPane || topbarJoin !== null;
  // How Ask AI docks beside a canvas that holds the top bar (proto aiDockStyle, Dec 15, 2026).
  const aiDockStyle = topbarJoin && aiDockPane ? (brandingCtx?.proto.aiDockStyle ?? "joined") : null;

  /*
   * What the open panel asks of the entry that opened it.
   *
   * Memoised because it is a context value and this component re-renders on
   * every pointer move into the nav; a fresh object each time would redraw
   * all three entries for nothing.
   */
  const askAiOpenRule = brandingCtx?.proto.askAiOpen ?? "toggle";
  const aiEntryState = React.useMemo(
    () => ({
      // The two-pane dock removes the button outright: the assistant is a
      // pane, and an entry offering to open it is pointing at the thing
      // beside it. Every other arrangement keeps it.
      // Dec 14, 2026 (proto askAiOpen): "hide" takes the button away whenever
      // the chat is open; "toggle" (default) keeps it, even beside the pane.
      hideAsk: askAiOpenRule === "hide" ? ai.isMounted : askAiOpenRule === "toggle" ? false : aiDockPane,
      /*
       * On the Ask AI PAGE the button stays and stops working.
       *
       * Reached from AI ▸ Ask AI, the canvas already is the assistant, so
       * pressing this opened a docked second copy over the top of it — two
       * Ask AIs on one screen, one of them floating above the other, and no
       * way to tell which one a question would go to. Ashwin, Oct 21.
       *
       * Disabled rather than hidden: the app bar is chrome, and chrome that
       * loses a control on one destination makes the bar flicker as you
       * navigate and leaves the reader hunting for what moved. See
       * `askDisabled`.
       */
      askDisabled:
        canvasPage?.productId === PROPOSED_ASK_AI_ID ||
        // Toggle (Dec 14, 2026): also off on Home, where the page is the
        // assistant's composer, and while the chat is full screen.
        (askAiOpenRule === "toggle" && (canvasPage?.productId === PROPOSED_HOME_ID || (ai.isMounted && aiMode === "full"))),
      // And everywhere the panel is open but is NOT its own pane, the
      // button carries a close — the same `close` the panel's own × calls,
      // so the two cannot put it away differently.
      ...(ai.isMounted && (askAiOpenRule === "toggle" || !aiDockPane) ? { onClose: aiSession.close } : {}),
      askToggle: askAiOpenRule === "toggle",
    }),
    [aiDockPane, ai.isMounted, aiSession.close, canvasPage?.productId, askAiOpenRule, aiMode],
  );

  /*
   * Floating switched off under an open floating panel.
   *
   * It lands docked rather than closing: the axis is about which modes
   * exist, and taking someone's conversation off the screen to say so would
   * be the control answering a different question. During render, not in an
   * effect — there is no frame where the panel should be drawn in a mode
   * that is no longer available.
   */
  if (!aiFloating && aiMode === "floating") setAiMode("docked");

  /*
   * Which mode a fresh open lands in.
   *
   * Floating where the axis allows it, docked where it does not — see
   * AI_FLOATING_DEFAULT. Floating is the lighter arrival: it costs the page
   * no width and goes away as easily as it came, which is what you want
   * from the first press. Docking is then a decision you make about a
   * conversation that turned out to be worth the room.
   *
   * On the OPEN edge only, through a ref of the last value. An effect keyed
   * on the axis alone would reseat an open panel the moment someone flipped
   * the switch in the tuning panel, which is a different thing from opening
   * one; and an effect keyed on `open` alone would fight the mode controls
   * in the panel's own header on every unrelated re-render.
   */
  const aiWasOpen = React.useRef(aiSession.open);
  React.useEffect(() => {
    if (aiSession.open && !aiWasOpen.current) {
      setAiMode(aiFloating ? "floating" : "docked");
    }
    aiWasOpen.current = aiSession.open;
  }, [aiSession.open, aiFloating]);

  /*
   * The docked panel standing BESIDE the canvas rather than beside the plane.
   *
   * Docked only — floating slides in over the page at full plane height and
   * always has, and nothing about an overlay wants to clear the bar. And only
   * where there is a bar above the canvas to clear: joined, the bar is inside
   * the canvas card so the card's top already IS the canvas's; in a builder
   * with the chrome stood down there is no bar at all.
   *
   * It carries two consequences that have to agree with each other, which is
   * why it is one constant rather than two conditions written twice: the app
   * bar keeps the full width (the panel is below it, so the layout hole in
   * the plane row goes), and the CANVAS gives up the width instead.
   */
  const aiBesideCanvas =
    ai.isMounted &&
    aiMode === "docked" &&
    aiDockTop === "canvas" &&
    !barInCanvas &&
    !chromeHonoured;
  const switcher = useExitTransition(switcherOpen || null, SWITCHER_EXIT_MS);
  const directory = useExitTransition(directoryOpen || null, SWITCHER_EXIT_MS);
  /*
   * The directory as the sidebar itself, rather than as a panel over it.
   *
   * See DIRECTORY_PLACEMENTS. The rail keeps its morph under `rail`; under
   * `sidebar` the morph is suppressed and this overlay takes the whole
   * footprint instead — rail plus gutter plus the EXPANDED nav width, whatever
   * the nav is currently doing. A collapsed sidebar therefore appears to widen
   * while the directory is up, which is the trade the axis note states: 120px
   * is not enough for a name with an address under it.
   *
   * Also the only answer when there is no rail at all — `collapsedRail: hide`
   * takes the strip away, and a panel that opens by widening a column that is
   * not there opens nowhere. So the overlay is forced on, whatever the
   * placement axis says: a door with nothing behind it is worse than a door
   * that opens somewhere other than where you set it to.
   */
  const directoryFillsSidebar =
    (directoryPlacement === "sidebar" || !railActive) && directory.isMounted;
  /*
   * The strip itself is the directory. See DIRECTORY_PLACEMENTS.
   *
   * Nothing is rendered for it here — the rail draws its own filled state —
   * so all this flag does is keep the strip open while it is up and keep the
   * sidebar-filling panel out of the way.
   */
  const directoryFillsRail =
    directoryPlacement === "names" && railActive && directory.isMounted;
  /*
   * The launcher rides the same hover intent as the product rows rather than its
   * own open flag, which is what makes the chip row's chevron behave like every
   * other trigger in the nav: preview on hover, pin on click, one panel at a
   * time, and the same grace period when the pointer crosses the seam into it.
   */
  /*
   * Which half of the panel is up, kept through the exit animation.
   *
   * A string rather than a boolean, so the closing panel keeps rendering the
   * sections it opened with: `useExitTransition` hands back the last non-null
   * value, and a panel that switched to the other half mid-fade would reshuffle
   * on its way out.
   */
  const launcher = useExitTransition<"merged" | "directory">(
    intent.activeId === LAUNCHER_ID
      ? "merged"
      : intent.activeId === DIRECTORY_ID
        ? "directory"
        : null,
    FLYOUT_EXIT_MS,
  );
  /**
   * A panel is standing against the nav's right edge.
   *
   * Either one: the L2 flyout and the Recents launcher dock in the same
   * place, so anything that reacts to "something is open there" has to name
   * both or it will be right half the time.
   */
  const panelDocked = flyout.isMounted || launcher.isMounted;

  // Opening the switcher clears whatever else is showing over the canvas: it is
  // a modal choice, and a flyout left open behind it would keep reacting to
  // hover through the scrim.
  const toggleSwitcher = React.useCallback(() => {
    if (switcherOpen) {
      setSwitcherOpen(false);
      return;
    }
    // Read state rather than an updater: these are side effects, and an updater
    // is called twice under StrictMode. `intent.close()` covers the launcher
    // too, now that it shares the flyout intent.
    intent.close();
    setSearchOpen(false);
    setDirectoryOpen(false);
    setSwitcherOpen(true);
  }, [intent, switcherOpen]);

  // The rail's "All accounts" directory — same modal discipline as the menu.
  const toggleDirectory = React.useCallback(() => {
    if (directoryOpen) {
      setDirectoryOpen(false);
      return;
    }
    intent.close();
    setSearchOpen(false);
    setSwitcherOpen(false);
    setDirectoryOpen(true);
  }, [intent, directoryOpen]);

  /*
   * The interactive trail (Aug 13 ask): group ▸ product ▸ page, and every
   * segment is a switcher for its SIBLINGS — the groups beside this group,
   * the products beside this product, the product's other L2 pages. The
   * grouping level renders only when the active mode has real groups.
   */
  const openProduct = React.useCallback(
    (id: string) => {
      if (id === "contacts") {
        setProductPage(null);
        return;
      }
      // A product with pages opens on its FIRST listed page rather than a bare
      // overview: the overview of a product that is only a container for its
      // pages is an empty room, and the user never asked to stand in it.
      setProductPage({
        productId: id,
        childId: firstPageOf(id),
      });
    },
    [setProductPage, firstPageOf],
  );
  /*
   * The Contacts canvas's own page, held here rather than inside the page, so
   * the trail's last crumb and the page title are one control in two places
   * (Aug 18 ask): the tail of the breadcrumb IS the page header, so it clicks
   * and drops down exactly as the header does.
   */
  const [contactsPageId, setContactsPageId] = React.useState(
    CONTACTS_AREA_DEFAULT,
  );
  /*
   * Selecting a nav row, and opening it when the row is a destination.
   *
   * The proposed tree's Launchpad and Mobile own no products, so the row IS the
   * page — there is no flyout to route through. The grouping decides for an L1
   * ROW, because in flat and custom a top-level product row has always been an
   * inert highlight whose panel does the travelling, and those accounts must
   * keep behaving exactly as they do today.
   *
   * `open` is how a surface overrides that, and it exists because the rule was
   * being applied to rows the argument was never about (Sep 28). Recents and
   * the pinned dock are SHORTCUTS: the row is not a door with a panel behind
   * it, it is the place itself, and under flat or custom grouping clicking one
   * lit the row and left the canvas exactly where it was. Ashwin hit it on
   * Recents. The caller knows which kind of row it drew, so the caller says.
   */
  /*
   * The avatar menu SENDS you to the app page, it does not open a sheet.
   *
   * The modal was the only way in when these two were pure chrome with no
   * page behind them. They have had one since the flyout placement landed —
   * the same canvas, with a breadcrumb and a back button — and the menu was
   * the last surface still showing a copy of it in a dialog. Two renderings
   * of one destination is the thing this nav keeps having to un-do.
   *
   * `setProductPage(null)` and `setManageAccountId(null)` are what the nav's
   * own row clears on the way (see `selectNavRow`): without them the page
   * underneath stays mounted and the app canvas opens over a stale one.
   * Ashwin, Oct 22.
   */
  const openAppPage = React.useCallback((kind: AppKind) => {
    setManageAccountId(null);
    setProductPage(null);
    setSelectedId(
      kind === "mobile" ? GET_APP_ROW_IDS.mobile : GET_APP_ROW_IDS.desktop,
    );
  }, [setManageAccountId, setProductPage, setSelectedId]);

  const selectNavRow = React.useCallback(
    (id: string, opts?: { open?: boolean }) => {
      /*
       * Picking a row dismisses whatever panel is open over the nav.
       *
       * The bug this fixes: with an L2 flyout up, clicking a Recents row loaded
       * the page behind it and left the panel standing — so the nav claimed you
       * were still inside the group you had just left. It reads as the click
       * having missed.
       *
       * Here rather than on the Recents block, because the rule is not about
       * Recents: any row that navigates ends the hover that opened the panel.
       * A panel that survives its own trigger is the general version of the
       * same bug, and one call covers every surface that selects a row.
       */
      intent.close();
      setCreateFlow(null);
      /*
       * A pinned companion-app row goes where the nav row it was pinned from
       * goes: the canvas page under the flyout placement, the sheet under the
       * other two. A pin is a shortcut to a destination, so it cannot have a
       * destination of its own.
       */
      // A tour picked from "Learn about new Sidebar": it runs from step 1.
      if (id.startsWith(LEARN_ROW_PREFIX)) {
        startNavTour(id.slice(LEARN_ROW_PREFIX.length) as RestartableFlowId);
        return;
      }
      // A pinned featured product opens as its Try does: its page, or Ask AI.
      if (id === FEATURED_PAGES.askai?.id) {
        window.dispatchEvent(new Event(NAV_FEATURED_OPEN_AI_EVENT));
        return;
      }
      if (featuredPageById(id)) {
        window.dispatchEvent(new CustomEvent(NAV_FEATURED_OPEN_PAGE_EVENT, { detail: id }));
        return;
      }
      if (id === GET_APP_ROW_IDS.mobile || id === GET_APP_ROW_IDS.desktop) {
        const kind = id === GET_APP_ROW_IDS.mobile ? "mobile" : "desktop";
        if (getAppPlacement === "flyout") {
          setManageAccountId(null);
          setProductPage(null);
          setSelectedId(id);
        } else {
          setAppModal(kind);
        }
        return;
      }
      /*
       * A page id opens that page, not just its product.
       *
       * The walk existed only inside the flyout's own `onNavigate`, so every
       * OTHER nav surface that can name an L3 — a pinned page in the dock, a
       * page in the merged Recents list, and now a page in the product tree —
       * selected the row and went nowhere. Resolving here rather than in each
       * surface is what makes them agree: `pickCrumb` already does exactly this
       * for the trail, and a page reached from the nav should land where the
       * same page reached from the breadcrumb lands.
       */
      const page = resolveTarget(id);
      if (page && childById(id)) {
        setSelectedId(id);
        setProductPage(page);
        return;
      }
      setSelectedId(id);
      if (
        productById(id) &&
        (opts?.open === true || layout.grouping === "proposed")
      ) {
        openProduct(id);
      }
    },
    [
      layout.grouping,
      openProduct,
      getAppPlacement,
      setProductPage,
      resolveTarget,
      intent,
    ],
  );
  /*
   * One handler for every level of a crumb menu.
   *
   * The menus cascade, so a click can land on a bucket, a product or a page and
   * the segment that opened the menu no longer tells you which. Resolve by id
   * instead: groups jump to their first product, products open on their first
   * page, and a page id opens that page on its own product.
   */
  const pickCrumb = React.useCallback(
    (id: string) => {
      const group = groups.find((g) => g.id === id);
      const product = group ? group.productIds[0] : id;
      // `openProduct` owns the Contacts special case and the first-page rule;
      // `crumbTarget` states the same rules for the question above. Routing
      // the product cases through it keeps that one behaviour in one place.
      if (group || (productById(id) && !childById(id))) {
        if (product) openProduct(product);
        return;
      }
      const target = resolveTarget(id);
      if (target) setProductPage(target);
    },
    [groups, openProduct, setProductPage, resolveTarget],
  );

  /**
   * Where a crumb would LAND, without going there.
   *
   * `pickCrumb` folds resolution and navigation into one call, which is right
   * for a click and useless for the question the trail now has to answer
   * before drawing itself: does this segment lead anywhere I am not already?
   * So the same three rules are stated once here and applied in two places —
   * a group means its first product's first page, a product means its first
   * page, a page id means that page on its own product.
   *
   * Deliberately NOT a second copy of those rules: `pickCrumb` calls this and
   * then acts on it, so the two cannot drift.
   */
  const crumbTarget = React.useCallback(
    (
      id: string,
    ): { productId: string; childId: string | null; tabId?: string | null } | null => {
      const group = groups.find((g) => g.id === id);
      if (group) {
        const first = group.productIds[0];
        if (!first) return null;
        return first === "contacts"
          ? null
          : { productId: first, childId: firstPageOf(first), tabId: null };
      }
      if (productById(id) && !childById(id)) {
        return id === "contacts"
          ? null
          : { productId: id, childId: firstPageOf(id), tabId: null };
      }
      return resolveTarget(id);
    },
    [groups, firstPageOf, resolveTarget],
  );

  /**
   * Whether clicking that crumb would actually move.
   *
   * The bar asks this before it decides whether a segment is a link at all,
   * because a control that looks pressable and does nothing is worse than a
   * word: it is a promise the trail cannot keep, and on the page a crumb
   * names it is the most likely one to be pressed. Ashwin, Sep 24 — standing
   * on Conversations ▸ Inbox, "CRM" goes somewhere and "Conversations" does
   * not, so only one of them should light up.
   *
   * `null` from `crumbTarget` means the hand-built Contacts canvas, which is
   * `productPage === null` — so it leads somewhere exactly when a product
   * page is currently open.
   */
  const crumbGoesSomewhere = React.useCallback(
    (id: string) => {
      const target = crumbTarget(id);
      if (target === null) return productPage !== null;
      if (canvasPage === null) return true;
      return (
        target.productId !== canvasPage.productId ||
        (target.childId ?? null) !== (canvasPage.childId ?? null) ||
        (target.tabId ?? null) !== (canvasPage.tabId ?? null)
      );
    },
    [crumbTarget, canvasPage, productPage],
  );

  /** A product row for a crumb menu, with its own pages hanging off it. */
  const productOption = React.useCallback(
    (id: string, selectedId?: string | null): CrumbOption => {
      const product = productById(id);
      const pages = product?.tabs ? [] : (product?.children ?? []);
      return {
        id,
        label: productLabelFor(id),
        icon: productIconFor(id),
        selected: id === selectedId,
        ...(pages.length > 0
          ? {
              children: pages.map((page) => ({
                id: page.id,
                label: page.label,
                // A page with pages of its own cascades one level further.
                ...(page.tabs || !page.children?.length
                  ? {}
                  : {
                      children: page.children.map((leaf) => ({
                        id: leaf.id,
                        label: leaf.label,
                      })),
                    }),
              })),
            }
          : {}),
      };
    },
    [productLabelFor, productIconFor],
  );

  /*
   * Everything that sits at the top of the nav, as one switchable list.
   *
   * Launchpad is a top-level row like the buckets, so from its trail you must be
   * able to reach AI or CRM, and from theirs you must be able to get back to it.
   * It has no bucket of its own, which is exactly why it has to be spliced in
   * here rather than derived from `groups`.
   */
  const topLevelOptions = React.useCallback(
    (selectedGroupId: string | null, selectedProductId: string | null) => {
      const home =
        layout.grouping === "proposed" && productById(PROPOSED_HOME_ID)
          ? [
              {
                id: PROPOSED_HOME_ID,
                label: productLabelFor(PROPOSED_HOME_ID),
                icon: productIconFor(PROPOSED_HOME_ID),
                selected: selectedProductId === PROPOSED_HOME_ID,
              },
            ]
          : [];
      const buckets = groups
        .filter((g) => g.id !== UNGROUPED_ID && g.productIds.length > 0)
        .map((g) => ({
          id: g.id,
          label: g.label,
          icon: g.icon,
          selected: g.id === selectedGroupId,
          children: g.productIds.map((pid) =>
            productOption(pid, g.id === selectedGroupId ? selectedProductId : null),
          ),
        }));
      const loose = (
        groups.find((g) => g.id === UNGROUPED_ID)?.productIds ?? []
      ).map((id) => productOption(id, selectedProductId));
      return [...home, ...buckets, ...loose] as CrumbOption[];
    },
    [groups, layout.grouping, productLabelFor, productIconFor, productOption],
  );

  /**
   * The agency trail, as switchers rather than words.
   *
   * The agency branch built plain strings, so every crumb on every agency page
   * wore no caret and did nothing — including the two app pages, which is what
   * surfaced it. The shape is the product trail's, because the question is the
   * same one: at each level, what else could I have picked here?
   *
   *   bucket  every other bucket in the tree
   *   parent  the rows beside it inside that bucket
   *   row     its own siblings — the L2s of the bucket, or the L3s of the L2
   *
   * A bucket that IS the destination gets one crumb, not two identical ones.
   */
  const agencyCrumbs = React.useMemo((): (string | Crumb)[] => {
    if (!agencyPlace) return [];
    const pick = (id: string) => {
      if (!agencyPlaces[id]) return;
      // Same reset the nav's own rows do: a fresh destination closes whatever
      // sub-account was open behind the Accounts table.
      setManageAccountId(null);
      setSelectedId(id);
    };
    const option = (
      id: string,
      label: string,
      icon: CrumbOption["icon"],
      selectedId: string,
    ): CrumbOption => ({
      id,
      label,
      ...(icon ? { icon } : {}),
      selected: id === selectedId,
    });

    const { bucket, parent, label } = agencyPlace;
    const buckets = agencyBuckets.map((b) =>
      option(b.id, b.label, b.icon, bucket.id),
    );
    const out: (string | Crumb)[] = [];

    if (bucket.label === label) {
      // The row IS the bucket — one crumb, offering the other buckets.
      out.push({
        label,
        icon: bucket.icon,
        // The whole trail. Nothing below it to drop, so it is never the page
        // that "no last crumb" removes. See `Crumb.level`.
        level: "group",
        options: buckets,
        onSelect: pick,
      });
      return out;
    }

    out.push({
      label: bucket.label,
      icon: bucket.icon,
      level: "group",
      options: buckets,
      onSelect: pick,
    });

    const rows = bucket.children.map((c) =>
      option(c.id, c.label, c.icon, parent?.id ?? selectedId ?? ""),
    );

    if (parent) {
      out.push({
        label: parent.label,
        ...(parent.icon ? { icon: parent.icon } : {}),
        // The agency's L2, which is the same rung a product is at account
        // scope: the last thing the trail may not drop.
        level: "product",
        options: rows,
        onSelect: pick,
      });
      // L3s are keyed by a slug of their parent and label — the same one
      // `agencyPlaces` was built with, so `pick` can resolve them.
      const l3 = (parent.l3 ?? []).map((x) =>
        option(
          agencyL3Id(parent.id, x.label),
          x.label,
          x.icon,
          selectedId ?? "",
        ),
      );
      out.push({
        label,
        options: l3,
        onSelect: pick,
      });
      return out;
    }

    out.push({
      label,
      ...(agencyPlace.icon ? { icon: agencyPlace.icon } : {}),
      // No L3 under it, so this row IS the destination — the product rung.
      level: "product",
      options: rows,
      onSelect: pick,
    });
    return out;
  }, [agencyPlace, selectedId, agencyBuckets]);

  /*
   * A record the open page has drilled into.
   *
   * Detail views are in-page state, so the shell has no way to know one is
   * open; the page publishes it and the trail grows a crumb. That crumb is
   * the way back out, which is why those pages draw no back button of their
   * own — two exits for one move is one too many, and they can disagree.
   */
  const [recordCrumb, setRecordCrumb] = React.useState<RecordCrumb | null>(null);
  const recordCrumbValue = React.useMemo(
    () => [recordCrumb, setRecordCrumb] as const,
    [recordCrumb],
  );

  /*
   * What the chrome request above means for the two pieces of chrome.
   *
   * The Sep 22 builder axis is the only caller: the workflow builder can want
   * the nav card gone, the app bar gone, or both, and the two are independent.
   * All of it is the SHELL's chrome, so the shell is what withdraws it — the
   * page states an intent and never reaches into the nav, which stays settled
   * and untouched.
   *
   * These two are also what BUILD the exit control further down. That is
   * deliberate and it is the whole design: the control is constructed inside
   * the branch that dropped the nav card, so "an exit and a retained sidebar
   * are alternatives, never both" is not a rule anyone has to remember — there
   * is no expression in this file, or in a page, that yields an exit while the
   * nav is standing.
   */
  const navDropped = chromeHonoured && chromeRequest.sidebar === "drop";
  const barDropped = chromeHonoured && chromeRequest.topBar === "drop";
  /*
   * The centre canvas (page-canvas.tsx), for every page but two kinds.
   *
   * Builders are the pages that asked the shell to stand down — the raw ask,
   * not `chromeHonoured`, so a builder stays edge-to-edge in nav edit mode
   * too. The inbox is recognised by its place, since it asks for nothing.
   */
  // Column-layout pages (a contact record, Ask AI) say so themselves; the
  // inbox is recognised by its place, since it asks for nothing.
  const canvasExempt = usePageCanvasExempt();
  /*
   * The column pages are in the canvas unless the knob takes them out.
   *
   * They used to be exempt outright, which meant the argument for exempting
   * them — a card around a row of cards is a card holding cards — could only
   * be read in this file. It is a claim about a layout, so it belongs on
   * screen where it can be looked at: `pageCanvasColumns` is on by default, so
   * the canvas is the page shell everywhere, and switching it off restores the
   * edge-to-edge reading exactly.
   *
   * Builders are NOT on this knob and never will be: a builder asked the shell
   * to stand down, which is a request about chrome rather than an opinion
   * about cards, and `chromeRequest === null` answers it one line up.
   */
  const columnPage = isInboxPlace(canvasPage) || canvasExempt;
  /*
   * The canvas tint: the open product's own colour (CANVAS_TINTS), or the
   * default while previewing on every page. Undefined means white.
   */
  // The page's own entry wins, so a product filed as a page still finds it.
  const ownTint =
    CANVAS_TINTS[canvasPage?.childId ?? ""] ??
    CANVAS_TINTS[canvasPage?.productId ?? ""];
  usePublishCanvasTint(!!ownTint);
  const canvasTint =
    ownTint ?? (effective.canvasTintAllPages ? DEFAULT_CANVAS_TINT : undefined);
  /*
   * The staging inbox copy brings staging's own container, whatever the
   * canvas settings say — the comparison is meant to include it.
   */
  const stagingInbox =
    isInboxPlace(canvasPage) && effective.inboxBuild !== "prototype";
  /*
   * The dashboard runs its card off the window's right and bottom edges.
   *
   * It is the one page whose content is a scrolling FIELD rather than a
   * sheet — widgets keep going past the fold — so the 12px strip of shell
   * under the last one reads as the page stopping short, and the same strip
   * on the right holds the scrollbar in from the edge it belongs on. See
   * `bleed` on PageCanvas. Ashwin, Oct 19.
   *
   * Keyed off the product id rather than a theme axis: this is a fact about
   * THIS page's content, not a preference about cards. Every other page
   * keeps the float.
   */
  const bleedCanvas = canvasPage?.productId === "ia-reporting-dashboard";
  const pageCanvasOn =
    stagingInbox ||
    (effective.pageCanvas &&
      chromeRequest === null &&
      (!columnPage || effective.pageCanvasColumns));

  /*
   * The canvas's own top and bottom edges, for the panel to match.
   *
   * Measured rather than assumed, because the two surfaces sit at different
   * insets. With the centre canvas on, the card has no top margin of its own
   * — the bar above it is the separation — and 12px at the foot, the same
   * 12 it takes on its sides. Without it, the page surface is inset by the
   * shell gap all round. One of the two was going to be wrong under any
   * single offset, which is why this is a pair of lengths and not a flag.
   *
   * `--shell-top-shift` rides along in both: a full-width banner takes the
   * plane's top inset away, and the canvas and the panel have to lose it
   * together or they are level only while no banner is showing.
   */
  const canvasEdges = pageCanvasOn
    ? {
        top: "calc(var(--shell-bar-h) + var(--shell-canvas-gap) + var(--shell-top-shift, 0px))",
        bottom: "12px",
      }
    : {
        top: "calc(var(--shell-bar-h) + 2 * var(--shell-canvas-gap) + var(--shell-top-shift, 0px))",
        bottom: "var(--shell-canvas-gap)",
      };

  /*
   * Full screen with the chrome left standing: the panel fills the canvas.
   *
   * Not in a builder — `chromeHonoured` means the page asked for the bar and
   * the nav to stand down, so there is no chrome to preserve and the panel
   * takes the plane as it always did.
   */
  const aiOverCanvas =
    ai.isMounted &&
    aiMode === "full" &&
    aiFullChrome === "show" &&
    !chromeHonoured;

  /*
   * The canvas's left edge, which the two arrangements reach differently.
   *
   * Without the centre canvas the page surface is inset by the shell gap
   * whichever way the seam axis is set — flush moves the inset from the
   * surface to the column and the sum is the same. With it, the card takes
   * its own 12px unless the flush seam has already zeroed that margin and
   * put the gap on the column instead.
   */
  const canvasLeft =
    pageCanvasOn && !(navOnPlane && planeSeam === "flush")
      ? `calc(${leftOffset}px + 12px)`
      : `calc(${leftOffset}px + var(--shell-canvas-gap))`;

  const aiCanvasBox = aiBesideCanvas
    ? canvasEdges
    : aiOverCanvas
      ? { ...canvasEdges, left: canvasLeft }
      : undefined;

  /*
   * A scope control the open page has handed up to the bar.
   *
   * Same shape of problem as the record crumb, one level higher: the Sep 22
   * list and board variants move the smart list / pipeline picker into the
   * trail, and only the page knows what its siblings are. Recorded here so
   * every page gets the move rather than contacts getting a special case.
   */
  const [pageCrumb, setPageCrumb] = React.useState<PageCrumb | null>(null);
  const pageCrumbValue = React.useMemo(
    () => [pageCrumb, setPageCrumb] as const,
    [pageCrumb],
  );

  /*
   * The page's own heading, for the bar to draw when there is no trail.
   *
   * Beside pageCrumb rather than folded into it: a crumb is a place you can
   * switch from and a heading is a name you read, and the one state that wants
   * the heading up here (crumbShown: false) is precisely the state where there
   * are no crumbs to hang it off. See page-heading.tsx.
   */
  const [pageHeading, setPageHeading] = React.useState<PageHeading | null>(
    null,
  );
  const pageHeadingValue = React.useMemo(
    () => [pageHeading, setPageHeading] as const,
    [pageHeading],
  );

  const withRecordCrumb = React.useCallback(
    (trail: readonly (string | Crumb)[]): (string | Crumb)[] => {
      if (!recordCrumb) return [...trail];
      // Any crumb above the record closes it first, so picking "List" lands on
      // the list rather than on the record with a trail that disagrees.
      const wrapped = trail.map((segment) =>
        typeof segment === "string" || !segment.onSelect
          ? segment
          : {
              ...segment,
              onSelect: (id: string) => {
                recordCrumb.onExit?.();
                segment.onSelect?.(id);
              },
            },
      );
      /*
       * `recordCrumbShown` off stops the TRAIL at the list — and stops
       * nothing else.
       *
       * The wrapping above still happened, so every crumb still closes the
       * record on the way out, and the page's own exits (a builder's back
       * arrow, a detail view's `onBack`) are untouched because they never
       * came through here. This is the arrangement to hold the option
       * against: a record that is a MODE of the list rather than a place
       * under it, the way a spreadsheet opens a row.
       */
      if (!recordCrumbShown) return wrapped;
      /*
       * Which of the two readings the page published.
       *
       * `generic` prints the kind of thing — Contacts ▸ Smart lists ▸ Contact
       * details — which keeps the trail a statement about STRUCTURE, the same
       * as every crumb above it, at the cost of the one crumb that told you
       * which of 4,000 contacts you are in. `name` is the default because the
       * record's identity is the thing a trail can say that the page header
       * two rows below it is already saying in bigger type.
       */
      const label =
        recordCrumbLabel === "generic" ? recordCrumb.kind : recordCrumb.label;
      /*
       * The record's siblings come with it, when the page published any.
       *
       * Without them this crumb was a bare `{ label }` — and a crumb with no
       * options never reaches the switcher branch, so three of `crumbLeaf`'s
       * five values drew plain text on every detail page in the product. The
       * axis has to answer the same way at the end of a record's trail as it
       * does at the end of a list's, or half the screens it exists to
       * compare are not in the comparison.
       *
       * `onExit` is deliberately NOT chained here, unlike the ancestors
       * above. Those close the record because they lead out of it; these
       * lead to a sibling OF it, so the page swaps which record is open and
       * stays. Closing first would shut the detail view and reopen it, which
       * is a flash and a lost scroll position for a move that never left.
       */
      return [
        ...wrapped,
        {
          label,
          ...(recordCrumb.options && recordCrumb.options.length > 0
            ? { options: recordCrumb.options, onSelect: recordCrumb.onSelect }
            : {}),
        },
      ];
    },
    [recordCrumb, recordCrumbLabel, recordCrumbShown],
  );

  /*
   * The trail's leaf moves onto the page title (see `leafCrumb` below).
   *
   * Only where the LEAF has a menu. "All but the last" gives every other
   * segment one and withholds it here, so there would be nothing to hand
   * over — the title would grow a caret onto an empty list.
   */
  const leafHasMenu = crumbSwitchers === "all" || crumbSwitchers === "leaf";
  const leafToTitle = crumbLeaf === "title" && crumbShown && leafHasMenu;
  const productCrumbs = React.useMemo((): (string | Crumb)[] => {
    const productId = canvasPage?.productId ?? "contacts";
    const childId = canvasPage?.childId ?? null;
    // A featured product's placeholder page, filed under the category it
    // will live in once its run ends. See featuredPageById.
    const featuredPage = featuredPageById(productId);
    if (featuredPage) {
      const home = groups.find((g) => g.label === featuredPage.home);
      return [
        home ? { label: home.label, icon: home.icon, level: "group" } : featuredPage.home,
        { label: featuredPage.label, icon: featuredPage.icon, level: "product" },
      ];
    }
    const product = productById(productId);
    if (!product) return ["Contacts", "Smart lists"];
    // The ungrouped pseudo-group is a bucket in the data, not a place: its rows
    // are top level. Claiming it as a parent put the literal id in the trail.
    const group = groups.find(
      (g) => g.id !== UNGROUPED_ID && g.productIds.includes(productId),
    );
    const segments: (string | Crumb)[] = [];
    /*
     * `crumbStart: "product"` drops the bucket, and drops it UNCONDITIONALLY.
     *
     * The tempting version was to drop it only where the trail is long enough
     * to miss it — keep CRM ▸ Opportunities, lose it once a page hangs below.
     * That is a rule nobody can predict: the first crumb would appear and
     * disappear as you moved around at the same apparent level, and a trail
     * whose SHAPE changes underneath you is worse than one segment too long.
     * So the bucket is either in every trail or in none of them.
     *
     * Home is not affected either way: it is the House button in the bar, not
     * a segment of this array, and it is the one crumb that is a destination
     * rather than a grouping — which is exactly the property the bucket lacks
     * and the reason this option exists.
     */
    const bucketShown = group !== undefined && crumbStart === "group";
    if (bucketShown) {
      segments.push({
        label: group.label,
        icon: group.icon,
        level: "group",
        options: topLevelOptions(group.id, productId),
        onSelect: pickCrumb,
      });
    }
    segments.push({
      label: productLabelFor(productId),
      icon: productIconFor(productId),
      // The product rung, so "no last crumb" leaves it standing where the
      // product has no page below it. See `Crumb.level`.
      level: "product",
      /*
       * Dropping the bucket CRUMB must not drop what it could reach.
       *
       * With the bucket standing, this menu is the products beside this one
       * inside it, because the bucket to its left already offers the other
       * buckets. With it gone there is no crumb to its left at all, so this
       * one inherits the whole top-level cascade — the same list the ungrouped
       * branch below has always used, with the current bucket marked. The
       * option is then about the ROW's length, which is what it claims to be,
       * and not a quiet removal of a way to move sideways.
       */
      options: bucketShown
        ? group.productIds.map((id) => productOption(id, productId))
        : topLevelOptions(group?.id ?? null, productId),
      onSelect: pickCrumb,
    });
    /*
     * The last crumb mirrors the page title, dropdown and all. On the default
     * Contacts canvas that is the area's page menu; inside a product it is the
     * L2 page menu, including the landing view the title menu offers, so the
     * tail can walk back out to it without a trip through the nav.
     */
    if (!canvasPage) {
      segments.push({
        label: contactsAreaLabel(contactsPageId),
        options: CONTACTS_AREA_PAGES.map((page) => ({
          id: page.id,
          label: page.label,
          selected: page.id === contactsPageId,
        })),
        onSelect: setContactsPageId,
      });
    } else if (childId) {
      /*
       * One segment per level, walked from the index's ancestor chain rather
       * than assumed to be one deep — the proposed tree nests L4 under an L3
       * (Calendars ▸ Settings ▸ Services). At L3-only depth this produces
       * exactly what the single-segment version produced.
       */
      const hit = childById(childId);
      const raw = hit ? [...hit.path, hit.child] : [];
      // Truncate at the first tabs-owner: a tab never earns a segment, whatever
      // the nav is currently doing with the tab rows.
      const chain: CatalogueChild[] = [];
      let owner: { tabs?: boolean } = product;
      for (const node of raw) {
        if (owner.tabs) break;
        chain.push(node);
        owner = node;
      }
      let siblings: readonly CatalogueChild[] = product.children ?? [];
      chain.forEach((node) => {
        segments.push({
          label: node.label,
          /*
           * L3 carries a glyph like every level above it.
           *
           * It did not, which made "icons on every level" a promise the trail
           * only kept for two of three. The authored icon wins where a tree
           * supplies one (the shipped catalogue does); the proposed tree files
           * its children as label-only, so it falls back to the same
           * `iconForChildLabel` the NAV's own L3 rows use — which is why the
           * nav had glyphs here and the trail did not.
           */
          icon: node.icon ?? iconForChildLabel(node.label),
          /*
           * This level's siblings, and nothing else.
           *
           * The menu used to lead with the level above — "Contacts" sitting
           * over Contacts ▸ List's own siblings. That row was never a sibling
           * and never switched anything at this level; it duplicated the
           * crumb immediately to its left, which is already the way up. A
           * crumb menu offers the places you could be INSTEAD of where you
           * are, so the parent does not belong in it.
           */
          options: siblings.map((c) => ({
            id: c.id,
            label: c.label,
            selected: c.id === node.id,
          })),
          onSelect: (cid) => setProductPage({ productId, childId: cid }),
        });
        siblings = node.children ?? [];
      });
    }
    /*
     * One screen, one word — even when two levels of the tree are named after
     * it.
     *
     * Fixed on Sep 22 with the trail/title mismatch. Two rows in the proposed
     * IA are a product whose main screen is also filed as its first child:
     * Workflows ▸ List and Opportunities ▸ List. The page under both is headed
     * "Workflows" / "Opportunities", so the trail's tail and the heading two
     * rows below it named the same screen differently — the one thing the
     * breadcrumb study cannot afford, since its whole claim is that the last
     * crumb IS the page header by another name. Naming those children after
     * the screen (screen-names.ts) fixes the words and creates this: the same
     * label twice in a row.
     *
     * The DEEPER crumb survives, not the shallower one. It is the level you
     * are actually standing on, and its menu is the one with somewhere to go —
     * List / Analytics / Settings. The product crumb's menu is sibling
     * PRODUCTS, which the bucket crumb to its left already offers as a
     * cascading list, so nothing becomes unreachable. The icon is carried down
     * because it belongs to the product and the child never had one; dropping
     * it would have made a single repeated word cost the trail its glyph.
     *
     * Deliberately a comparison of LABELS rather than a flag on the two rows.
     * A flag would have to be remembered by whoever adds the third such row,
     * and the rule it encodes is not "these two rows are special" — it is that
     * a breadcrumb never says the same thing twice in a row.
     *
     * The rule itself now lives at module scope (`collapseRepeats`), because
     * the compound-child option has to apply it again after folding. Same
     * code, same argument; only the address changed.
     */
    return collapseRepeats(segments, leafToTitle);
  }, [
    leafToTitle,
    canvasPage,
    groups,
    productLabelFor,
    productIconFor,
    productOption,
    topLevelOptions,
    pickCrumb,
    setProductPage,
    contactsPageId,
    crumbStart,
  ]);

  // Demoting the session to a plain user while parked at agency scope drops
  // it back into the one account that user is allowed to see.
  const { scope, switchTo, current } = accounts;
  React.useEffect(() => {
    if (plainUser && scope === "agency") switchTo(current.id);
  }, [plainUser, scope, switchTo, current.id]);

  /*
   * Aug 11 review, tightened same day: with the account rail live, the nav's
   * identity is a NAME, not a control — clicking the logo does nothing, and
   * the leftmost strip is the only place accounts change. The header model
   * keeps the in-place menu; it has no rail to lean on.
   */
  // See `railBesideOpenNav`: the switcher lives on the open face.
  const identityCanSwitch = canSwitch && !railBesideOpenNav;

  /*
   * Three triggers, and the middle one is the default. See FLYOUT_TRIGGERS.
   *
   *   click   Rollover previews nothing; a row opens its panel only when
   *           pinned by a click. Khoi's alternative.
   *   hover   Every rollover previews, with the direction-aware dwell.
   *   sticky  Nothing opens until you click — and once a panel IS open, moving
   *           along the nav moves the panel with you.
   *
   * Sticky RE-PINS rather than previewing. Preview falls back to whatever was
   * clicked the moment the pointer leaves, so hovering along four categories
   * and then reaching for the page would have snapped the panel back to the
   * first one — the nav undoing the last four things you did. Re-pinning makes
   * the hovered panel the real selection, which is what an open menubar does.
   */
  const noHover = React.useCallback(() => {}, []);
  const stickyHover = React.useCallback(
    (id: string) => {
      // Nothing is open yet, so there is nothing to move along: the first
      // opening is still a click, which is the whole point of the mode.
      if (intent.pinnedId === null || id === intent.pinnedId) return;
      /*
       * `movePin`, not `togglePin` — the difference is a dwell.
       *
       * Re-pinning on `pointerenter` swapped the panel the instant the pointer
       * touched a sibling, which is fine when you meant to browse and wrong
       * every other time: reaching an open panel means crossing the rows
       * between you and it, and each one rewrote the thing you were reaching
       * for. `movePin` holds the row for a beat first, and reaching the panel
       * cancels the hold.
       */
      intent.movePin(id);
    },
    [intent],
  );
  const hoverFlyout =
    flyoutTrigger === "hover"
      ? // Touch under Varun's timings: no preview, the click opens it.
        proposed.hoverTiming && !finePointer
        ? noHover
        : intent.hover
      : flyoutTrigger === "sticky"
        ? stickyHover
        : noHover;
  // Only the previewing mode needs the leave-and-fall-back timer. Sticky has no
  // preview to drop, and clearing on leave would close the panel it just moved.
  const hoverPlain = flyoutTrigger === "hover" ? intent.scheduleClear : noHover;

  /*
   * An open L2 panel leaves as soon as the switch BEGINS.
   *
   * Closing it was previously the scope effect's job, which got both halves
   * wrong: `scope` only distinguishes agency from sub-account, so moving between
   * two sub-accounts left the panel up, and `scope` only changes when the switch
   * COMMITS, so even when it did fire the panel hung there for the whole 2–4
   * second load and then blinked out at the end. Watching `pending` catches every
   * switch at its start, and closing through `intent` means the panel plays its
   * normal exit rather than disappearing.
   */
  const switching = accounts.pending !== null;
  React.useEffect(() => {
    if (switching) intent.close();
  }, [switching, intent]);

  /*
   * Switching Recents off closes the panel Recents opened.
   *
   * Edit mode is the only place the block can be switched off while its panel
   * is standing — the toggle is in the edit card, and the card is open beside
   * the nav — so this is that case. It is deliberately NOT gated on the mode:
   * the rule is "a panel outlives its trigger", and tying it to the one way
   * that happens today would leave the next way to find it again.
   *
   * Left alone, the panel hangs there listing pins and history for a block
   * the nav has just stopped drawing, with no row left to close it from. It
   * also reads as the toggle having missed, which is the same failure the
   * row-select close above was written for.
   *
   * Only the merged half. The `directory` panel is the catalogue, and hiding
   * Recents is precisely when the catalogue has to stay reachable — closing
   * it here would shut the surface the standing All products row exists to
   * open. Closing through `intent` rather than a hard unmount so the panel
   * plays its usual exit.
   */
  const recentsGone = isBlockHidden(layout, "recent");
  const recentsPanelUp = intent.activeId === LAUNCHER_ID;
  React.useEffect(() => {
    if (recentsGone && recentsPanelUp) intent.close();
  }, [recentsGone, recentsPanelUp, intent]);

  // The capsule lives out here rather than in a nav face, so the shell has to
  // resolve the phase for it. Both faces derive the same one from `loading`.
  const navSwap = useSwapPhase(switching, NAV_SWAP_OUT_MS);

  /*
   * A place asked for from the other scope, held until the scope arrives.
   *
   * The legacy nav's Settings reaches Labs and Company, which are agency
   * places — so from a sub-account it has to change scope AND select. It
   * cannot do both at once: `switchToAgency` runs a latency and flips the
   * scope in a callback, and the effect below then clears the selection,
   * so an id set up front is wiped a beat later by the arrival it was
   * waiting for. A ref rather than state because nothing renders from it.
   *
   */
  const pendingPlace = React.useRef<string | null>(null);

  /*
   * Settings › Branding, openable from anywhere (Nov 18): the Customize panel
   * and the edit-mode palette call `openSettings`, and this is the navigator
   * behind it. Same two roads as the legacy nav's settings rows — select at
   * agency scope, otherwise park the id and go up a level.
   */
  const { registerOpenSettings } = useBranding();
  /** The held agency move while "Switch to agency?" is up. */
  const [agencySwitchAsk, setAgencySwitchAsk] = React.useState<(() => void) | null>(null);
  const openBrandingRef = React.useRef<() => void>(() => {});
  React.useEffect(() => {
    openBrandingRef.current = () => {
      if (accounts.scope === "agency") {
        setManageAccountId(null);
        setSelectedId(BRANDING_PLACE_ID);
        return;
      }
      // From a sub-account, ask before switching scope (Ashwin, Nov 20).
      setAgencySwitchAsk(() => () => {
        pendingPlace.current = BRANDING_PLACE_ID;
        accounts.switchToAgency();
      });
    };
  });
  React.useEffect(() => {
    registerOpenSettings(() => openBrandingRef.current());
    return () => registerOpenSettings(null);
  }, [registerOpenSettings]);

  /*
   * Agency › Settings › Company on a named tab (Nov 19): the theme modal's
   * "Logo, CSS, and more", and "Customize theme" when it is set to land on the
   * White label section or the Branding tab. Same two roads as above.
   */
  const { registerOpenCompany } = useBranding();
  const openCompanyRef = React.useRef<(tab: string, anchorId?: string, direct?: boolean) => void>(() => {});
  React.useEffect(() => {
    openCompanyRef.current = (tab, anchorId, direct) => {
      if (accounts.scope === "agency") {
        requestCompanyTab(tab, anchorId);
        setManageAccountId(null);
        setSelectedId("agency-company");
        return;
      }
      // The logo flag's "Review logo" goes straight there (Dec 2, 2026).
      if (direct) {
        requestCompanyTab(tab, anchorId);
        pendingPlace.current = "agency-company";
        accounts.switchToAgency();
        return;
      }
      // From a sub-account, ask before switching scope (Ashwin, Nov 20).
      setAgencySwitchAsk(() => () => {
        requestCompanyTab(tab, anchorId);
        pendingPlace.current = "agency-company";
        accounts.switchToAgency();
      });
    };
  });
  React.useEffect(() => {
    registerOpenCompany((tab, anchorId, direct) => openCompanyRef.current(tab, anchorId, direct));
    return () => registerOpenCompany(null);
  }, [registerOpenCompany]);

  // Leaving one scope for the other drops the row selection, which named a row
  // the other scope does not have. The panel is handled above, on every switch.
  const scopeRef = React.useRef(accounts.scope);
  React.useEffect(() => {
    if (scopeRef.current === accounts.scope) return;
    scopeRef.current = accounts.scope;
    /*
     * The requested place, or the scope's own landing page.
     *
     * Agency scope opens on the dashboard. It used to clear to nothing,
     * which left the canvas on whatever the sub-account had been showing
     * — so switching to the agency changed the nav and not the page, and
     * the first thing an agency saw was one of its clients' screens. The
     * dashboard is also the only agency screen that is about the business
     * rather than about configuring something, which is the right thing to
     * arrive on: the scope is somewhere you mostly go to look.
     *
     * Account scope still clears, because there the canvas has its own
     * answer — the product tree's home — and naming one here would be a
     * second opinion about it.
     */
    setSelectedId(
      pendingPlace.current ??
        (accounts.scope === "agency" ? "agency-dash-summary" : null),
    );
    pendingPlace.current = null;
    setManageAccountId(null);
  }, [accounts.scope]);

  /*
   * A create dialog's Continue: the flow's steps are an agency page, so a
   * start chosen from inside a sub-account goes up to the agency first and
   * lands on Accounts when the scope arrives — `pendingPlace` again.
   */
  const startCreateFlow = (start: FlowStart) => {
    setCreateDialog(null);
    setManageAccountId(null);
    setCreateFlow({ step: "lookup", start });
    intent.close();
    if (accounts.scope === "agency" && !accounts.pending) {
      setSelectedId("agency-accounts");
      return;
    }
    pendingPlace.current = "agency-accounts";
    accounts.switchToAgency();
  };

  /*
   * Where the workspace is, handed to the nav as context.
   *
   * `canvasPage` is already the answer — it is what fills the canvas and what
   * the breadcrumb is built from — and it was simply never offered to the nav,
   * which is why no row could say whether it was the page you were on. At
   * agency scope the equivalent is `selectedId`, since that tree's rows are its
   * own destinations rather than catalogue products.
   */
  const here = React.useMemo(
    () =>
      agencyScope
        ? /*
           * The agency's position, resolved to the same two slots the account
           * scope fills (Sep 30).
           *
           * It used to publish `{ productId: selectedId }` and nothing else,
           * which left two of the three levels unable to answer for
           * themselves: `childId` was always null, so an L3 row in a panel
           * could never be the page; and a bucket could not tell that the row
           * selected inside it was its own, so an L1 never lit either. What
           * marked at all was the L2, by the accident of being the one level
           * whose id happened to land in the slot it compares against.
           *
           * `agencyPlaces` already knows the shape — `parent` is the L2 above
           * an L3 — so the mapping is the one the index was built for: an L3
           * puts its parent in `productId` and itself in `childId`, everything
           * else is a place in its own right.
           */
          (() => {
            const place = selectedId ? agencyPlaces[selectedId] : undefined;
            return place?.parent
              ? { productId: place.parent.id, childId: selectedId }
              : { productId: selectedId, childId: null };
          })()
        : /*
           * The account's position, including the case where there is no page
           * object to read one out of (Sep 30).
           *
           * `productPage` is null on three account-scope canvases, and null
           * was being published as "nowhere" — so the nav marked nothing at
           * all. The one that gets hit constantly is Contacts: it is a
           * catalogue product with NO children, so `openProduct` short-
           * circuits to `setProductPage(null)` and hands the hand-built page
           * to the shell as `children`. Click Contacts in Recents and the row
           * you just pressed stayed unlit — the exact case an L2 with nothing
           * under it should light, because on it there is no L3 to carry the
           * mark instead.
           *
           * Not fixed by giving `canvasPage` a value: that null is the signal
           * telling the shell to render the hand-built page rather than a
           * registry entry. So the position is named here instead, by the same
           * three questions the canvas itself asks, in the same order.
           */
          (() => {
            if (canvasPage) {
              /*
               * Through `placeOf`, because a MOVED child's parent is not the
               * catalogue's any more. Lifting Inbox to the sidebar and
               * clicking it used to light CRM as well, since the position
               * still named the product Inbox came from. See `placeOf`.
               */
              return placeOf(
                layout,
                canvasPage.productId,
                canvasPage.childId ?? null,
              );
            }
            // The two canvases the shell keys off the selected row rather
            // than off a page: they ARE that row, so it is the position.
            if (
              businessProfileShowing ||
              selectedId === GET_APP_ROW_IDS.mobile ||
              selectedId === GET_APP_ROW_IDS.desktop
            ) {
              return { productId: selectedId, childId: null };
            }
            /*
             * Otherwise the canvas is showing Contacts, which is what the
             * shipped accounts open on and what `openProduct` sends you back
             * to. The proposed tree has no `contacts` product — it files the
             * same page under its own id and always has a page object for it
             * — so it gets null rather than an id no row answers to.
             */
            return {
              productId: layout.grouping === "proposed" ? null : "contacts",
              childId: null,
            };
          })(),
    [
      agencyScope,
      selectedId,
      canvasPage,
      businessProfileShowing,
      layout.grouping,
      agencyPlaces,
    ],
  );

  /*
   * The trail, built once out here rather than inline in the bar's props.
   *
   * Hoisted on Sep 22 because the bar is no longer the only thing that can
   * draw it: a builder that has asked for the app bar to stand down still has
   * to say where it is, and it gets THIS array handed down the chrome context
   * rather than assembling a second trail of its own. One source, so a scope
   * picker or a record crumb cannot be in the bar's trail and missing from the
   * builder's.
   *
   * Page crumb first, record crumb outside it: a record opened from a scoped
   * list belongs UNDER that scope, and closing it from the trail still has to
   * run the page's exit. Wrapping the other way round would put the scope
   * picker after the record's own name.
   */
  const builtCrumbs = withRecordCrumb(
    withPageCrumb(
            selectedId === "agency-accounts"
              ? // Bucket, then the row, then whichever account was opened from
                // it — the same three-part shape the generic branch builds, so
                // the table's trail does not read as a special case.
                manageAccount
                ? [
                    "Sub-accounts",
                    { label: "Accounts", level: "product" as const },
                    manageAccount.name,
                  ]
                : createFlow
                  ? [
                      "Sub-accounts",
                      { label: "Accounts", level: "product" as const },
                      createFlow.step === "lookup" && createFlow.start.kind === "industry"
                        ? "New industry"
                        : "New sub-account",
                    ]
                  : ["Sub-accounts", { label: "Accounts", level: "product" as const }]
              : selectedId === GET_APP_ROW_IDS.mobile ||
                  selectedId === GET_APP_ROW_IDS.desktop
                ? /*
                    One crumb, and no switcher — Ashwin, Oct 22.

                    It printed the chrome row's name and then a caret
                    offering the other app, which made sense while the pair
                    was a destination you landed in and browsed between. It
                    is now a page you are SENT to: the avatar menu names the
                    app you asked for and takes you there, so a caret beside
                    it offers to undo the choice you just made, one click
                    after making it.

                    The parent word goes with it. "Desktop & mobile apps ▸
                    Mobile apps" spends two crumbs saying one thing, and the
                    first of them was never a place you could go.
                  */
                  [
                    {
                      label:
                        selectedId === GET_APP_ROW_IDS.mobile
                          ? GET_APP_ROW_LABELS.mobile
                          : GET_APP_ROW_LABELS.desktop,
                      level: "product" as const,
                    },
                  ]
              : restaurantCanvas
                ? restaurantPlace?.parent
                  ? [
                      restaurantPlace.parent.label,
                      { label: restaurantPlace.label, level: "product" as const },
                    ]
                  : [{ label: restaurantPlace?.label ?? "Launchpad", level: "product" as const }]
              : agencyPlace
                ? agencyCrumbs
                : agencyScope
                  ? [
                      accounts.agency.name,
                      { label: "Overview", level: "product" as const },
                    ]
                  : productCrumbs,
      pageCrumb,
    ),
  );

  /*
   * The fold runs LAST, over the finished trail, and the dedupe runs again
   * after it.
   *
   * Last, because the generic child is not always the product tree's: the
   * agency branch hands up ["Acme", "Overview"] as two words, and a page crumb
   * or a record crumb can land beside one. Folding inside `productCrumbs`
   * would have caught the case the ask named and missed its own siblings,
   * which is how an option ends up looking like a bug on three screens.
   *
   * Dedupe again, because folding can only ever make two crumbs MORE alike:
   * "Calendars ▸ Settings ▸ Settings" is not a path this catalogue builds
   * today, and the day it does, the rule that a trail never says the same
   * thing twice should not depend on which options are switched on. Running
   * `collapseRepeats` twice is cheap — the trail is four segments — and it is
   * idempotent, so the default arrangement reaches the bar through the same
   * array it always did.
   *
   * The order matters the other way too: the fold reads a trail that has
   * already had "Workflows ▸ Workflows" collapsed, so it sees the path the
   * reader sees rather than an intermediate one with a repetition in it.
   */
  const folded = crumbCompoundChild
    ? collapseRepeats(foldGenericChildren(builtCrumbs), leafToTitle)
    : builtCrumbs;

  /*
   * And the depth trim, last of all.
   *
   * After the fold and the dedupe on purpose: "drop the last two" has to mean
   * two of the segments the READER can count, and folding can turn three into
   * two. Trimming first would have made the option remove a different number
   * of words depending on whether `crumbCompoundChild` happened to be on,
   * which is an option silently changing what another option does.
   *
   * Applied here rather than in the bar because two surfaces draw this array,
   * the bar and a builder's own row — see `trimTrail`.
   */
  const trimmed = trimTrail(folded, crumbDepth);
  /*
   * Inside a builder there is no path, only the thing being built.
   *
   * Sep 30: a builder names its subject — the workflow, the voice agent, the
   * funnel page — and nothing above it. The bar (when a builder keeps it)
   * prints that one crumb, and the builder's own rows get no trail at all,
   * because every builder already prints its subject's name in its own row.
   * The exit is still how you leave; a trail was a second way out that only
   * ever said where you had come from.
   */
  /*
   * And the trail names the assistant while it has the canvas.
   *
   * One crumb, not the page's path with "Ask AI" on the end: the panel has
   * REPLACED the page rather than opened on top of it, so a trail still
   * reading CRM ▸ Contacts would be naming a screen nobody can see. This
   * is also the answer to the one real cost of leaving the chrome up — the
   * bar says where you are, which is the job the nav's own rows cannot do
   * for a surface that is not one of them. Marked as the product rung so
   * "no last crumb" leaves it standing; see `Crumb.level`.
   */
  const crumbs: (string | Crumb)[] = aiOverCanvas
    ? [{ label: "Ask AI", level: "product" }]
    : chromeHonoured
      ? trimmed.slice(-1)
      : trimmed;

  /**
   * The leaf, handed down to the page title under `crumbLeaf: "title"`.
   *
   * Taken off the FINISHED array rather than rebuilt, so the segment the page
   * draws is byte-for-byte the one the bar would have drawn — including the
   * record crumb's wrapping and whatever `crumbCompoundChild` folded. A
   * second derivation would be a second answer, and the two would part at
   * exactly the seams those two features exist to handle.
   *
   * Null unless there is something real to hand over: no trail, no switchers,
   * a leaf with no siblings or no handler, and the title has nothing to open.
   * Publishing an empty menu would give the title a caret that opens a blank
   * panel, which is the failure the empty-category work spent Sep 24 on.
   */
  const leafCrumb = React.useMemo(() => {
    // "off" means no menus anywhere, and the title's caret is a menu — under
    // it this variant has nothing to hand over and degrades to no last crumb.
    if (crumbLeaf !== "title" || !crumbShown || !leafHasMenu) {
      return null;
    }
    const last = crumbs[crumbs.length - 1];
    if (!last || typeof last === "string") return null;
    if (!last.options || last.options.length === 0 || !last.onSelect) {
      return null;
    }
    return last;
  }, [crumbLeaf, crumbShown, leafHasMenu, crumbs]);

  /*
   * The canvas changes without a route change, so the tab title and screen
   * readers are told here. The name is the trail's leaf ("Launchpad"), the
   * same word the breadcrumb shows; the view's h1 is only the fallback, since
   * some views title themselves with a whole sentence.
   * Announced only on a change, never on first load, and focus stays put.
   */
  const canvasKey = `${agencyScope}|${selectedId}|${canvasPage?.productId}:${canvasPage?.childId ?? ""}:${canvasPage?.tabId ?? ""}|${contactsPageId}`;
  const announcedKey = React.useRef<string | null>(null);
  const tabTitle = React.useRef<string | null>(null);
  const fallbackTitle = crumbs.length ? crumbLabel(crumbs[crumbs.length - 1]) : "";
  React.useEffect(() => {
    if (pending) return;
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => {
        const heading = document.querySelector<HTMLElement>(
          'h1, [role="heading"][aria-level="1"]',
        );
        const title = fallbackTitle || heading?.textContent?.trim() || "";
        tabTitle.current = title ? `${title} – Switchyard` : "Switchyard";
        document.title = tabTitle.current;
        const first = announcedKey.current === null;
        const changed = announcedKey.current !== canvasKey;
        announcedKey.current = canvasKey;
        if (!first && changed && title) announce(`${title} page`);
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [canvasKey, pending, fallbackTitle]);
  // Next writes the metadata title into <head> once after load, which can
  // land after the effect above; put ours back whenever <head> changes it.
  React.useEffect(() => {
    const observer = new MutationObserver(() => {
      const want = tabTitle.current;
      if (want && document.title !== want) document.title = want;
    });
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, []);

  /*
   * The exit — built here, or nowhere.
   *
   * `exitRequest` is the single gate, and everything downstream hangs off it:
   * the arrow the bar's row draws a few hundred lines below, and the node
   * handed to the page for the arrangements where the bar cannot hold one. It
   * is non-null only where the nav card is not, which is what makes "an exit
   * OR a sidebar, never both" a property of the code rather than a convention.
   * A page cannot draw an exit it was not given, and it is given one only from
   * inside this branch.
   *
   * Who places it splits two ways, and both are about the SIDE the research
   * rule cares about:
   *
   *   - A back arrow with a bar on screen is the bar's, at its leading edge:
   *     that is as far onto the navigation side of the row as the left goes.
   *   - Anything else is the page's. With no bar there is no leading edge to
   *     hang it from, and a ✕ never belonged there anyway — it reads as
   *     "discard", which is the commitment side, beside the builder's own
   *     Publish. The page picks the side; it does not get to pick whether
   *     there is a control at all.
   */
  const exitRequest = navDropped ? chromeRequest : null;
  const barDrawsExit =
    exitRequest !== null && exitRequest.exit !== "close" && !barDropped;
  const closeExit = exitRequest?.exit === "close";
  const pageExit =
    exitRequest && !barDrawsExit ? (
      <button
        type="button"
        title={
          closeExit ? "Close" : (exitRequest.backLabel ?? "Back")
        }
        aria-label={
          closeExit ? "Close" : (exitRequest.backLabel ?? "Back")
        }
        onClick={exitRequest.onExit}
        className={cn(
          "motion-tap flex size-[30px] shrink-0 items-center justify-center rounded-[8px] active:scale-95",
          /*
            Drawn in the PAGE's palette, not the bar's. The bar's twin below
            resolves --hdr-*, which is scoped under [data-header-theme] and
            comes out as nothing this far down the tree — the first cut of this
            control was invisible for exactly that reason.
          */
          closeExit
            ? "text-pg-muted hover:bg-pg-bg hover:text-pg-text"
            : "bg-pg-surface text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border-strong)] hover:text-pg-text",
        )}
      >
        {closeExit ? (
          <X size={16} aria-hidden="true" />
        ) : (
          <ArrowLeft size={15} aria-hidden="true" />
        )}
      </button>
    ) : null;

  /*
   * What the page is handed back is the EFFECTIVE answer, not its own ask.
   *
   * Publishing the raw request would let a page believe the sidebar is gone
   * while nav edit mode has just put it back — and a page that believes that
   * draws an exit beside a sidebar, the one arrangement the rule forbids. So
   * what goes down the context is what is actually on screen.
   *
   * Not memoised, deliberately: `crumbs` is rebuilt every render anyway, so a
   * memo here would be a dependency list that never holds. What matters for
   * safety is that `request` is the raw setState — identity-stable — because
   * that is the one field useShellChrome lists as an effect dependency, and a
   * fresh function there would re-publish the request on every render forever.
   */
  const chromeValue: ShellChromeContext = {
    active: chromeHonoured ? chromeRequest : null,
    request: setChromeRequest,
    exit: pageExit,
    // Builders get no trail — see `crumbs` above.
    trail: NO_TRAIL,
  };

  return (
    /*
      Shortcuts wrap the whole shell, not the nav.

      The listener is on the window and the binding is a promise about the
      APPLICATION — ⌘⇧2 has to reach Opportunities from inside the invoice
      builder, where the nav is not even mounted. Scoping it to the sidebar
      would have made the feature work only where you least need it.
    */
    <PinShortcutsProvider
      order={agencyScope ? agencyLayout.pinned : layout.pinned}
      enabled={pinnedShortcuts}
      editable={pinnedShortcutEdit}
      onFire={selectNavRow}
    >
      <GlobalOverlayScrollbar enabled={(brandingCtx?.proto.scrollbars ?? "overlay") === "overlay"} />
    <CurrentAccountProvider id={accounts.current.id}>
    <ImpersonationProvider value={impersonation}>
    <AiEntryProvider value={aiEntryState}>
    <HereProvider value={here}>
    <NewFlagProvider ids={newFlagIds}>
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/*
        Agency-level banners span the whole window — over the account rail, the
        nav and the canvas — because platform-to-agency comms are about the
        whole relationship, not any one account. The width is the level.

        Never two banners at once (Aug 11 consensus): an account's own banner
        outranks agency promos, so while the current account has one, the
        agency strip yields entirely — a promo has no business competing with
        "this account is missing a payment method". Still the slim cut, so it
        reads as ambient rather than shouting. A plain sub-account user never
        sees agency comms at all.
      */}
      {/*
        Both strips go together in a builder, and that is the decision rather
        than an oversight.

        The obvious refinement is to drop the agency promo and keep an
        account's own wallet or payment warning, on the grounds that one is an
        advertisement and the other is a service failing. It is the wrong
        call here: the strip is not actionable from inside a builder — its
        verb ("Add credits") leads out of the canvas you are mid-draw on — so
        keeping it buys a warning nobody can act on at the price of the pixels
        the builder just asked for. The warning is on every other screen in
        the product, including the list this builder was opened from, and it
        is there again the moment you leave. `builderKeepBanner` is how the
        other reading gets looked at.
      */}
      {/*
        "Logged in as", first and always — above every other strip, not
        instead of one, and through builders too. See ImpersonationBanner.
      */}
      <ImpersonationBanner />
      {/* Switchyard onboarding (Nov 20): opens when Labs turns Switchyard on. */}
      <SwitchyardOnboardingHost />
      {/* Customize theme panel (B) + edit-mode palette (C); both portal out. */}
      <CustomizeThemeHost
        accountId={accounts.scope === "agency" ? null : accounts.current.id}
        accountName={accounts.current.name}
      />
      {bannerHidden ? null : accounts.scope === "account" &&
        (ACCOUNT_BANNERS[accounts.current.id]?.length ?? 0) > 0 ? (
        /*
          The account's own strip now takes the SAME topmost, full-bleed slot
          as agency comms (Aug 13 ask — banners live at the very top of the
          screen, above the rails). Scope still reads from the copy, which
          names its account, and the key remounts the strip — with its
          dismissals — per account.
        */
        <TopBanner
          key={accounts.current.id}
          banners={ACCOUNT_BANNERS[accounts.current.id] ?? []}
        />
      ) : plainUser ? null : (
        <TopBanner
          banners={
            effective.navPromoPlacement === "off" ? AGENCY_BANNERS : [HOLIDAY_PROMOS_BANNER, ...AGENCY_BANNERS]
          }
        />
      )}

      {/*
        Test mode, in the sense Stripe and Razorpay use the phrase.

        A trial is the new nav switched on over a real workspace, so the
        one thing it must never be is quiet: full bleed, a colour nothing
        else in this shell wears, and the way out on the band rather than
        back in Labs. Above the plane and above the promo banner, because
        it is a statement about the whole window and not about the account
        inside it. See TRIALS in labs-state.
      */}
      {labs.trial ? (
        <TrialBand onEnd={labs.endTrial} />
      ) : previewTab && previewBanner ? (
        /*
          The same band, for a window that IS the preview rather than one
          running a trial inside itself.

          It used to carry no way out, on the reasoning that the way out of
          a preview tab is to close the tab. True, and not an answer: a
          reader who has decided is left looking for a control that is not
          there, and "close the tab" is a thing the window cannot say. The
          button drops the flag and reloads in place — see `exitPreview`.
          Ashwin, Oct 13. See PREVIEW_BANNER_DEFAULT.
        */
        <TrialBand />
      ) : null}

      {/*
        The shell plane. Everything chrome — both switchers, the nav, the header —
        is transparent on top of it, so this is the colour you actually see behind
        them. Themed off the NAV rather than the app, because the nav is the
        dominant piece of chrome: a dark nav takes the whole plane dark with it
        and the light canvas floats on that.
      */}
      <div
        // Same reasoning as the nav card: the plane is themed off the nav, and
        // while the legacy nav is up that is the nav it must follow.
        data-shell-plane=""
        {...(navWidget ? { "data-shell-invert": navWidgetEdge, "data-shell-invert-gap": navWidgetGap } : {})}
        {...(topbarJoin ? { "data-topbar-join": topbarJoin, "data-topbar-top": topbarTop, "data-topbar-corners": topbarCorners, ...(topbarAlign ? { "data-topbar-align": "nav" } : {}) } : {})}
        data-shell-theme={legacyNav ? legacyNavTheme : navTheme}
        /*
          Re-grounds hover and selected for a sidebar with no card. On the
          PLANE wrapper rather than on the nav, so the L2 panel and the
          launcher — both siblings of the nav card, both drawn in nav tokens
          — inherit it too. See the [data-nav-plane] block in tokens.css.
        */
        {...(navOnPlane ? { "data-nav-plane": "" } : {})}
        /*
          Where the plane shows on the nav's side. Plane only, like the rings
          and the row shadow above, and for the same reason: off the plane
          the gap is two CARDS sitting apart, which is not this question.
          See PLANE_SEAMS.
        */
        {...(navOnPlane ? { "data-plane-seam": planeSeam } : {})}
        /* The two-pane dock's own geometry lives in globals.css. */
        {...(aiDockPane ? { "data-ai-pane": "" } : {})}
        {...(aiDockStyle && aiDockStyle !== "gap" ? { "data-ai-dock": aiDockStyle } : {})}
        /*
          And which edges the canvas keeps clear of. Absent on `inset`,
          which is the geometry every surface already declares, so that
          value reaches the browser as no rule at all. See CANVAS_BLEEDS.
        */
        {...(canvasBleed === "corner" ? { "data-canvas-bleed": "corner" } : {})}
        /*
          And what the nav's top edge meets. See PLANE_HEADS.

          Only on the BARE plane. With `flyoutShape: "card"` the nav is a card
          again and carries its own `my-[gap]`, so the inset is already there
          and adding it twice would drop the sidebar 8px.
        */
        {...(navOnPlane && !navAsCard ? { "data-plane-head": planeHead } : {})}
        /*
          And the row edges, which are an axis of their own and only reach the
          rows while the plane is on. ANDed here rather than in CSS so there is
          one place that knows the pairing. See NAV_ROW_RING_DEFAULT.
        */
        {...(navOnPlane && navRowRing ? { "data-nav-rings": "" } : {})}
        {...(navOnPlane && navRowShadow ? { "data-nav-shadow": "" } : {})}
        /*
          The selected row's colour, which is NOT gated on the plane: it is a
          proposal about how a light nav marks a row, and the floating card is
          a light nav. See NAV_SELECTED_FILLS.
        */
        {...(navSelectedFill === "default"
          ? {}
          : { "data-nav-sel": navSelectedFill })}
        /*
          And how dark the rows that are NOT selected are. Absent at 900,
          which is the declared value, so the default arrangement resolves
          through exactly the tokens it always did. See NAV_INKS.
        */
        {...(navInk === "900" ? {} : { "data-nav-ink": navInk })}
        // --pg-bg is the page — the same ground the settings pages already sit on,
        // so the product has one page colour instead of a shell grey out here and
        // a page grey inside the canvas. The token lives under [data-page-theme],
        // which is why that scope is declared here and follows the PAGE theme even
        // though the plane's chrome tokens still follow the nav.
        data-page-theme={appTheme}
        /*
          The plane's grey, when one of the HighRise steps has been picked.

          Inline rather than a CSS rule, which is the one place in this file
          where that is the RIGHT answer rather than the lazy one: --pg-bg is
          declared on this very element twice over — once by
          [data-page-theme="light"] and again by the brand tint's derivation of
          it — so any rule naming an attribute on this element would be a
          specificity race against the tint. A style property is simply the
          last word, and the axis is a literal hex anyway. See PLANE_GROUNDS.

          Light only. Every one of the fourteen is a near-white, and forcing one
          onto a dark page theme would not be a variant, it would be a bug.
        */
        /*
          The plane carries the two column widths as well as its own ground.

          Here because every surface that needs them is inside it — the nav,
          the L2 panel and the View all launcher — and because the shell's own
          arithmetic reads the same two numbers from NAV_WIDTHS. One axis, one
          lookup, two readers.
        */
        style={
          {
            "--nav-w": `${widths.l1}px`,
            "--fly-w": `${widths.l2}px`,
            /*
              How much room the canvas keeps around its content. A length
              rather than a flag, because two surfaces pay it — the scrolling
              body and the framed sheet inside it — and they must not drift
              apart. See CANVAS_PADS.
            */
            "--canvas-pad": CANVAS_PAD_PX[canvasPad],
            ...(appTheme === "light" && PLANE_GROUND_HEX[planeGround]
              ? { "--pg-bg": PLANE_GROUND_HEX[planeGround] }
              : null),
          } as React.CSSProperties
        }
        className="relative flex min-h-0 flex-1 overflow-hidden bg-pg"
      >
      {/*
        One card for every piece of chrome on the left: the account rail and the
        nav share a single floating surface, so switching accounts reads as part
        of the nav instead of a separate strip bolted to the window edge.

        The card owns the fill, the radius, the ring and the inset — the faces
        inside it are transparent. `data-nav-theme` has to be declared here too,
        because --nav-bg is scoped under it and the card is the thing painting it.

        Deliberately NOT overflow-hidden: the rail widens to 340px for the
        accounts directory, which is wider than this card, and clipping it would
        cut the directory off mid-panel.
      */}
      {navDropped ? null : (
      <div
        /*
         * The card paints its own --nav-bg, and the legacy nav does not cover
         * its rounded corners — so with the two on different themes the card's
         * corners showed the workspace's light behind a dark sidebar. The card
         * wears whatever the nav inside it wears.
         */
        {...(legacyNav ? { "data-legacy-nav": "" } : {})}
        // The hook the plane's top-alignment rule reaches. See PLANE_HEADS.
        data-nav-column=""
        /*
          The inset that stands in for the missing rail.

          `railWidth` already carries this number for everything that DOCKS
          against the nav, but the column itself is laid out by flex rather
          than positioned — the rail is a sibling inside it, so its absence
          simply removes 56px and nothing takes that space back. The margin
          is what actually moves the box; railWidth is what keeps the flyouts
          landing on its edge. See NAV_LEFT_INSET_DEFAULT.
        */
        {...(railActive || legacyNav || collapsed
          ? {}
          : { style: { marginLeft: navLeftInset } })}
        data-nav-theme={legacyNav ? legacyNavTheme : navTheme}
        className={cn(
          "relative flex min-h-0 self-stretch",
          /*
            The card, or no card at all.

            On the plane the nav declares no ground, no ring, no shadow and no
            gap: it inherits `bg-pg` from the wrapper, so the left side and the
            space around the page are one colour and the canvas is the only
            thing floating. See NAV_ON_PLANE_DEFAULT for why that pairs with
            `pageShell: "canvas"` — and for the consequence, which is that a
            dark nav theme over a light page reads light, because the ground it
            sits on is the page's.
          */
          navOnPlane
            ? cn(
                /*
                  A card lifts off the window's top and bottom, and that is
                  the whole of the variant — the margin, nothing else. The
                  ground stays the page's, so no fill and no shadow with it.
                */
                navAsCard && "my-[var(--shell-canvas-gap)] ml-[var(--shell-canvas-gap)]",
                /*
                  The outline, and only while something is open beside it.

                  It is a border around the PAIR: this side closes the left,
                  the top and the bottom, the panel closes the right, and
                  neither draws on the seam between them. With nothing open
                  there is no pair — so a nav wearing three quarters of a
                  border, opening onto the page on its right, would be a box
                  that had grown an edge for no reason anyone watching could
                  name. Ashwin, Sep 30.
                */
                navAsCard &&
                  flyoutCardBorder &&
                  panelDocked &&
                  "shadow-[inset_1px_0_0_0_var(--nav-border),inset_0_1px_0_0_var(--nav-border),inset_0_-1px_0_0_var(--nav-border)]",
              )
            : "my-[var(--shell-canvas-gap)] ml-[var(--shell-canvas-gap)] bg-nav shadow-[var(--shell-canvas-shadow),inset_0_0_0_1px_var(--nav-border)]",
          /*
            The card's own level, and why the RAIL's cannot be set on the rail.
            
            `relative` plus a z-index makes this a stacking context, so every
            z-index inside it is resolved against its siblings here and then the
            whole card competes as one box. The account rail lives in here; the
            L2 flyout is a sibling of this card at z-30. So a rail set to z-45
            still lost — not by a pixel of ordering, but because 45 was being
            compared against the nav column beside it and never against the
            panel outside. Raising the rail was answering the wrong question.
            
            The card is the thing that has to move, and only while the rail is
            actually standing over something: widened it covers the flyout and
            the launcher, so the card goes above both. At rest it drops back to
            20, under the panels it docks against — which is what keeps the
            flyout's squared left edge reading as one surface with the nav
            rather than as a card laid on top of it.
          */
          railActive && (railExpanded || directory.isMounted)
            ? "z-[45]"
            : "z-20",
          /*
            The right corners square off while a panel is docked against them, so
            the nav and the flyout read as one surface rather than two cards that
            happen to touch. The flyout squares its left corners to match, and
            omits its own left border, leaving this card's right edge as the single
            hairline between them instead of two rings stacking into a 2px seam.

            EITHER panel, not just the L2 one. The Recents launcher docks in the
            same place and was left out of this test, so the card kept its 12px
            curve behind it and the two surfaces met around a notch at the top
            and the bottom of the seam — the corner belonging to a card that, for
            as long as the panel is open, has no corner there.
          */
          // Nothing to round without a card. A radius on a transparent box
          // only clips what is inside it, which here is the nav's own rows.
          /*
            Square the edge a panel is standing against, round the rest.

            One rule for every shape now. Docked, it is the old argument: the
            two are one surface and a curve notches the seam. As a card it is
            the same argument about a border rather than a fill — the outline
            runs around the pair, so a radius where the two halves meet cuts a
            notch out of a line that is meant to be straight there.
          */
          navOnPlane
            ? navAsCard &&
              (panelDocked
                ? "rounded-l-[var(--shell-canvas-radius)]"
                : "rounded-[var(--shell-canvas-radius)]")
            : panelDocked
              ? "rounded-l-[var(--shell-canvas-radius)]"
              : "rounded-[var(--shell-canvas-radius)]",
        )}
        // Beat 3's switch. On this element because it is the one that holds
        // both the rail and the 56px slot it travels out of.
        {...(railLeaving ? { "data-rail-leaving": "" } : {})}
      >
        {/*
          The agency's stylesheet, live. `legacyNav` is the shell's own answer
          about which sidebar it drew, which is the question the injector
          needs — not whether the agency opted in, which it reads itself.
        */}
        <CustomCodeInjector onNewNav={!legacyNav} />
      {railPresent ? (
        <>
          {/*
            The rail's flow footprint. The rail itself is an overlay, so widening
            it never moves the nav or the page.

            It also carries the hairline between the switcher column and the nav.
            On this element rather than on the rail, because the rail slides out
            to 216px on hover and 340px for the directory — a line drawn on it
            would travel with it, where the seam it marks does not move. Inset
            shadow, not a border: a real border would take a pixel off the 56px
            slot and shift every tile in the column.
          */}
          <div
            aria-hidden="true"
            className="nav-rail-foot shrink-0 shadow-[inset_-1px_0_0_0_var(--nav-divider)]"
          />
          <AccountRail
            session={accounts}
            onCreateAccount={() => setCreateDialog("start")}
            theme={navTheme}
            settleHover={settleHover}
            // A member's rail loses the agency plate and the directory door —
            // see membersOnly. The agency's keeps both.
            membersOnly={memberRail}
            // And held shut outright, not merely stopped from re-opening:
            // the pointer can already be on the rail when the panel appears.
            /*
              Asserted open while the strip is filled, whatever the pointer
              has done. The rail cannot raise this itself — the shell owns it,
              and panel offsets follow the live width — so the one state that
              is not about hover is stated here with the rest.
            */
            expanded={
              (railExpanded || directoryFillsRail || tourHoldsRail) &&
              !directoryFillsSidebar
            }
            // Frozen while the directory is up: the panel docks against the
            // rail's edge, so the rail widening or narrowing underneath it
            // left the two surfaces overlapping.
            /*
              Frozen shut while the filled panel is up.
              
              It was already frozen for the morph; this adds the case the morph
              does not cover. Under `sidebar` the rail never morphs, so it was
              still a live hover target UNDERNEATH the panel — crossing it slid
              the 216px named face out past the panel's edge, which is the
              "hover on the left rail is on top" Ashwin reported on Oct 5. The
              z-order was right; the rail simply should not have been reacting
              at all.
            */
            onExpandedChange={(v) => {
              /*
                `static` refuses the hover outright — see RAIL_HOVERS. Refused
                HERE rather than inside the rail because the rail reports a
                pointer fact and the shell decides what it means: the same
                callback is what the directory's own morph and the freeze below
                are already arbitrating, and a rail that silently stopped
                reporting would leave those two reading a pointer state that no
                longer arrives.
              */
              if (railHover === "static") return;
              if (!directoryOpen && !directoryFillsSidebar) setRailExpanded(v);
            }}
            locked={layout.editing}
            /*
              Under `sidebar` the rail does not morph — the overlay below is
              the directory now, and a rail widening underneath it would be a
              second copy of the same panel sliding out from behind the first.
            */
            switcherOpen={directoryOpen && !directoryFillsSidebar}
            switcherMounted={directory.isMounted && !directoryFillsSidebar}
            switcherPhase={directory.phase}
            onToggleSwitcher={toggleDirectory}
            // Closing also settles the rail shut — the pointer is on the
            // morphed panel, not the tiles, so leaving the names expanded
            // underneath would strand them.
            onCloseSwitcher={() => {
              setDirectoryOpen(false);
              /*
                The strip may keep its names. See RAIL_FILL_RESTS.

                Only under the `names` placement, where the directory WAS the
                strip: closing it is being done choosing, not being done with
                the rail, so it falls back to the hovered state the fill
                started from and settles shut when the pointer leaves. The
                panel placements have no such state to return to — the rail
                under them is wherever the pointer put it.
              */
              if (directoryPlacement !== "names" || railFillRest === "collapse") {
                setRailExpanded(false);
              }
            }}
          />
        </>
      ) : null}

      {/*
        The directory filling the sidebar's own footprint.

        Absolute inside the chrome card rather than fixed to the window, which
        is what keeps the canvas untouched: it covers the rail and the nav and
        stops at their right edge, so the page beside it carries on as normal
        and the sidebar reads as having BECOME the directory. Ashwin, Oct 5.

        z-40 clears the nav column (z-10) and the rail (z-30) — the panel is
        standing in for both, so it has to paint over both.
      */}
      {directoryFillsSidebar ? (
        <div
          role="dialog"
          aria-label="Accounts"
          // Silences the edit coach-mark while this is up. See NavIntroCard.
          data-nav-overlay=""
          style={{ width: railWidth + navGutter + widths.l1 }}
          className={cn(
            /*
              No seam on the right. The panel IS the sidebar in this mode, and
              the sidebar's own edge against the canvas is already drawn by the
              chrome card it sits in — a second hairline 1px inside the first
              is a double rule. Oct 5, Ashwin.
            */
            "absolute inset-y-0 left-0 z-40 flex min-h-0 flex-col overflow-hidden bg-nav-rail",
            /*
              In from the left edge, not out of a corner.

              `menu-in` scales a panel up from the point it is anchored to,
              which is right for the switcher hanging off a tile and wrong for
              this: nothing anchors it. It IS the sidebar for as long as it is
              up, arriving over the rail and the nav from off-screen, and the
              travel is the whole of what says where it came from — and
              therefore where Back will put you. Ashwin, Oct 5.
            */
            directory.phase === "entering"
              ? "motion-drawer-in"
              : "motion-drawer-out",
          )}
        >
          <RailDirectory
            session={accounts}
            membersOnly={memberRail}
            onClose={() => {
              setDirectoryOpen(false);
              setRailExpanded(false);
            }}
          />
        </div>
      ) : null}

      <div
        ref={navWrapRef}
        style={{ width: navWidth, ...densityVars(density) }}
        onPointerLeave={intent.scheduleClear}
        onPointerEnter={intent.cancelClear}
        data-chrome-plane=""
        // Sits inside the chrome card, which owns the inset and the surface, so
        // this is back to a plain full-height column. Every absolutely-positioned
        // child — PinnedMorph above all — is measured in these coordinates.
        //
        // The z-index is load-bearing, not decoration. PinnedMorph is z-30, the
        // same as the account rail, and the capsule is later in the DOM — so
        // without a stacking context here the two tie and the dock paints over the
        // switcher panel. A z-index on this element traps the capsule inside it and
        // puts the whole column under the rail, where it belongs.
        /*
          Beat 2 of the collapse. `nav-surface-resize` carries its own delay so
          the width waits for the outgoing face to clear — see motion.css. It
          replaces `motion-move`, which transitioned ten properties at one
          duration starting at t=0 and was the reason everything happened at
          once.
        */
        // What a nav stylesheet is allowed to reach. See CustomCodeInjector.
        data-nav-root=""
        className="relative z-10 h-full min-h-0 shrink-0 nav-surface-resize"
      >
        {/*
          Rendered before the faces so it sits near its visual position in the
          tab order. It paints above them via its own z-index.
        */}
        {/*
          Production's nav takes the whole column, in place of everything below.

          Not a third face beside the two: the capsule, the flyout plumbing, the
          density tiers and the collapsed rail are all machinery this nav does not
          have, and rendering them inert behind it would leave the comparison
          arguing against a version of the old nav that does not exist. One
          branch, one nav.
        */}
        {legacyNav ? (
          <LegacyNav
            scope={accounts.scope}
            account={accounts.current}
            agency={accounts.agency}
            onSwitchScope={() =>
              accounts.scope === "agency"
                ? accounts.switchTo(accounts.current.id)
                : accounts.switchToAgency()
            }
            /*
              Labs and Company are agency places, so reaching them from a
              sub-account's Settings changes scope as well as selecting —
              which is what the real product does: these pages belong to the
              agency, and a sub-account opening them is going up a level
              rather than finding them locally.

              Already at agency scope, select outright. From a sub-account,
              park the id and let the scope-change effect apply it on
              arrival — see `pendingPlace`, and the clear that would
              otherwise eat it.
            */
            onOpenSettings={(id) => {
              if (accounts.scope === "agency") {
                setSelectedId(id);
                return;
              }
              pendingPlace.current = id;
              accounts.switchToAgency();
            }}
          />
        ) : (
        <>
        {/*
          Withdrawn at the floor tier, where each face shows a plain Favorites row
          inside its scroll region instead. The capsule is positioned absolutely in
          this wrapper, so it cannot join a scroll region — leaving it up would mean
          a floating dock hanging over rows trying to scroll underneath it.
        */}
        {/*
          Merged mode is the third thing that withdraws the capsule, and the
          only one that does it because the pins are somewhere else on screen
          rather than because nobody wants them. `both` keeps it, so the two
          arrangements can be compared without switching modes.

          At BOTH scopes, now. The agency was exempted while it had no merged
          list of its own — so it kept a horizontal dock of pinned areas above a
          block that was about to list the same pins again, which is the exact
          duplication merging exists to remove. It has had its own merged block
          for a while; the exemption was left behind.
        */}
        {atFloor ||
        restaurantWorkspace ||
        isBlockHidden(layout, "pinned") ||
        (recentsMode === "merged" && mergedPinScope !== "both") ? null : (
        /*
          Collapsed, the capsule fades out and keeps its place: the bar is the
          open face with its labels gone, and the dock is one of the extras
          that does not follow it down to 64px (Oct 16). It used to morph into
          the strip's own column of pins; with no strip there is nowhere for
          that geometry to land.
        */
        <div
          inert={collapsed}
          aria-hidden={collapsed}
          className={cn(
            "pointer-events-none absolute inset-0 z-30 transition-opacity ease-[var(--ease-out)]",
            collapsed
              ? "opacity-0 duration-[var(--t-nav-collapse-fade)]"
              : "opacity-100 delay-[calc(var(--t-nav-collapse-size)_-_var(--t-nav-collapse-settle))] duration-[var(--t-nav-collapse-settle)]",
          )}
        >
        <PinnedMorph
          theme={navTheme}
          items={pinnedItems}
          // Same phase the nav faces compute from the same flag, so the capsule
          // and the rows leave on one beat instead of two.
          swap={navSwap}
          /*
           * The dock's icons navigate, which until Sep 28 they did not.
           *
           * `PinnedMorph` has always called an optional `onSelect`, and nothing
           * ever passed one — so every pinned shortcut in the capsule was a
           * button that lit on hover, named itself, and did nothing. A pin is a
           * shortcut to a destination, so it opens like one.
           */
          onSelect={(id) => selectNavRow(id, { open: true })}
          onOpenLauncher={() => intent.togglePin(LAUNCHER_ID)}
          launcherActive={intent.activeId === LAUNCHER_ID}
          overflowCount={overflowCount}
          dockLabel={dockLabel}
          dockPosition={dockPosition}
          // The capsule's geometry is absolute, so anything inserted above OR
          // removed from above it in either face is handed over as an offset.
          // Collapsed, the base position assumed the rail's old 38px search
          // button; the pair moved to the bottom edge (-38 lands the capsule
          // 8px under the mark) and the 28px expand button + 4px gap moved IN
          // under the mark (+32). Irrelevant at the bottom, where it is
          // measured from the nav's last edge instead.
          topOffset={
            dockPosition === "top" && entryLayout === "top"
              ? ENTRY_CLUSTER_HEIGHT
              : 0
          }
        />
        </div>
        )}

        <div
          className={cn(
            /*
              Clipped to the column, and `right-0` is what does it.

              The face used to be `left-0` with no right edge, so it sized to
              its CONTENT — a full 272px — whatever the column around it was
              doing. That cost nothing while the face only faded in after the
              width had landed. The moment it started fading in WITH the width
              (Oct 16, so the opening column is not empty), it became 272px of
              nav painted straight over the canvas from the first frame, which
              is what Ashwin saw: at 28ms the whole row list was sitting on top
              of the Setup guide at low opacity.

              `right-0` ties it to the column, `overflow-hidden` makes the
              column's travelling edge do the revealing. Nothing inside is lost
              to the clip: the one thing that overflows the nav is the intro
              coach-mark, and that is a portal with `position: fixed`.
            */
            /*
              One face at both widths (Oct 16): it is never faded or made
              inert here. The column narrowing past it is the reveal, and the
              face turns itself into the collapsed bar — see nav-collapse.tsx.
            */
            "absolute inset-y-0 left-0 right-0 overflow-hidden",
          )}
        >
          {/*
            The nav keeps its own width inside the clip.

            Without this the face would now be 64px wide mid-expand and the
            rows would re-wrap every frame — trading a face that overflows for
            one that reflows, which is the worse of the two. Fixed at the
            width set's own L1 figure, so the labels are revealed by the edge
            moving past them rather than re-laid-out behind it.
          */}
          <div className="h-full" style={{ width: widths.l1 }}>
          <LeftNav
            theme={navTheme}
            onOpenApp={setAppModal}
            selectedId={navSelectedId}
            onSelect={selectNavRow}
            openFlyoutId={intent.activeId}
            pinnedFlyoutId={intent.pinnedId}
            /*
              The sidebar's full footprint, for `scoped`'s L1 drawer.

              It slides in from x=0 and covers the account rail as well as
              the nav, so it has to know how wide both are — and only the
              shell knows, since the rail is its child and the nav's width
              is its own state.
            */
            sidebarWidth={leftOffset}
            onHoverFlyout={hoverFlyout}
            onHoverPlain={hoverPlain}
            onPinFlyout={intent.togglePin}
            onCloseFlyout={intent.close}
            collapsed={collapsed}
            onToggleCollapsed={toggleCollapsed}
            /*
              Expanding from the bar brings the account rail out from under a
              pointer sitting on the bar's own toggle — see `settleHover` in
              account-rail. The bump tells it to ignore a still pointer until
              the next real movement. The strip's `onExpand`, kept.
            */
            onExpand={() => {
              setSettleHover((n) => n + 1);
              chooseCollapsed(false);
            }}
            // Whether the bar draws the account's mark: not while the rail
            // beside it already does.
            railAbove={railActive}
            onSearch={() => setSearchOpen(true)}
            loading={switching}
            measured={densityMeasured}
            introDismissed={introDismissed}
            onDismissIntro={() => setIntroDismissed(true)}
            scope={accounts.scope}
            account={headerAccount}
            /*
             * Only when there is no rail already saying it, and only to
             * someone who has an agency to go to.
             *
             * `railActive` is the real condition — the rail's first tile IS
             * this plate, so drawing both would put the agency on screen
             * twice, the same repetition `agencyNavMark` exists to remove one
             * level down. At agency scope the header is already the agency,
             * and a plain sub-account user has nothing above them to reach.
             */
            agencyPlate={
              headerAgencyPlacement === "above" && agencyShowable
                ? accounts.agency
                : null
            }
            // The same agency, in the trigger's own logo slot instead. See
            // HEADER_AGENCY_MARKS.
            agencyMark={
              headerAgencyPlacement === "beside" && agencyShowable
                ? accounts.agency
                : null
            }
            onSwitchToAgency={accounts.switchToAgency}
            // The collapsed bar's head under an agency logo. Ashwin, Dec 14.
            barAgency={accounts.agency}
            recentAccounts={recentAccounts}
            onSwitchAccount={accounts.switchTo}
            switcherOpen={switcherOpen}
            onToggleSwitcher={toggleSwitcher}
            canSwitch={identityCanSwitch}
            aiSession={aiSession}
            density={density}
            onOpenLauncher={() => intent.togglePin(LAUNCHER_ID)}
            onOpenDirectory={() => intent.togglePin(DIRECTORY_ID)}
            recentsBudget={recentsBudget}
            workspace={restaurantWorkspace ? "restaurant" : null}
          />
          </div>
        </div>

        </>
        )}
      </div>
      </div>
      )}

      {/*
        Inset from the top by the same gap as the nav card, so the app bar's row
        and the nav's identity row sit on one line. The nav centres its mark on
        y=24 of its own box to match the bar's midline, which only holds while the
        two boxes start at the same y — which is why the joined arrangement takes
        its inset as a full margin rather than moving the bar down.
      */}
      <div
        // Marks the joined arrangements for tokens.css, which re-points
        // --page-inset here: inside a bordered card the page needs a wider
        // gutter, and the bar reads the same token so the two move together.
        data-shell-joined={barInCanvas ? "" : undefined}
        {...(barInCanvas ? { "data-canvas-surface": "" } : {})}
        // The whole right-hand column: bar, banner slot and page. The flush
        // seam insets THIS, so the bar's left edge and the canvas's are one
        // edge. See PLANE_SEAMS.
        data-page-column=""
        className={cn(
          /*
            `isolate`, so nothing inside the canvas can outrank the edit scrim.

            The scrim sits at z-5 and this column carries no z-index, which
            creates no stacking context — so a positioned descendant with a
            z-index of its own competed in the SHELL's context and painted over
            the dim. The contacts table's hairline is one (`z-10`, an overlay so
            the sticky header cannot cover it), and it is the white rectangle
            that survived the dim in the middle of the screen. It will not be
            the last: "overlay raised above my own children" is the standard fix
            for a card whose children paint to its edge, and every one of them
            escapes the same way.

            Isolating here answers all of them at once. Only while EDITING,
            though: a stacking context also traps the things inside the canvas
            that are supposed to escape it — the contacts page's menu hangs its
            click-away off a `fixed inset-0`, which has to cover the nav and the
            rail to catch a click there. Confining that permanently would leave
            the menu open when you clicked away onto the nav. In edit mode there
            is no such menu open and the canvas is meant to be one receded
            surface, so the context costs nothing exactly when it is needed.
          */
          layout.editing && "isolate",
          "flex min-w-0 flex-1 flex-col",
          barInCanvas
            ? /*
                One card for the bar and the page. It carries the canvas's radius,
                ring and float, and clips — the bar's band has no corners of its
                own, so the card's are what round the top of the surface.
              */
              cn(
                // Ringed with --shell-canvas-border, not the floating canvas's own
                // ring: as a card beside the nav card it needs the same visible
                // hairline the nav has. The plane's ring is transparent in light,
                // which left this card's edge to the shadow alone.
                //
                // The ring itself is drawn as an overlay below, not here — see
                // the note on it. `relative` is what that overlay hangs from.
                // `data-canvas-surface` is the hook the flush seam styles
                // through — see the [data-plane-seam] block in globals.css.
                "relative m-[var(--shell-canvas-gap)] min-h-0 overflow-hidden rounded-[var(--shell-canvas-radius)] shadow-[var(--shell-canvas-shadow)]",
                // The page's ground, or the bar's own fill carried all the way
                // down. --pg-surface rather than --hdr-bg: below the hairline it
                // is the page's surface, and the two are the same white anyway
                // unless the header is themed against the page.
                pageShell === "surface" ? "bg-pg-surface" : "bg-pg",
              )
            : "mt-[var(--shell-canvas-gap)]",
        )}
      >
        {barInCanvas && !layout.editing ? (
          /*
            Gone while the nav is being edited.

            The overlay sits at z-30 so the app bar's band cannot cover it, and
            the card is `relative` with no z-index — which creates no stacking
            context, so that 30 competes in the SHELL's context and paints above
            the z-5 edit scrim. The canvas dimmed correctly and then a
            full-strength white rectangle was drawn back around it: the one
            bright edge on a screen whose whole job is to have receded.

            Dropped rather than re-stacked. Under the scrim it would be covered
            by the app bar's band again — the exact bug this overlay exists to
            fix — and there is nothing for it to do here anyway: while the
            surround is dimmed, the dim IS the canvas's edge.
          */
          /*
            The card's hairline, drawn over its contents rather than under them.

            It was an inset box-shadow on the card, which paints above the card's
            own background and BELOW its children — and the app bar's band is a
            child that fills the full width. So the ring was covered for the
            bar's 48px and visible for the page underneath it: a card whose edge
            stopped and started again a third of the way down.

            An overlay is the only version that holds whatever a child paints to
            the edge. Inert, and inside the card's `overflow-hidden`, so it
            follows the same radius the corners already use.
          */
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 rounded-[var(--shell-canvas-radius)] shadow-[inset_0_0_0_1px_var(--shell-canvas-border)]"
          />
        ) : null}

        {barDropped ? null : (
        /*
          The bar's row, and the only place an exit arrow may be drawn.

          Always a row, even with no arrow in it, so the bar's box is the same
          one in every arrangement — a wrapper that appeared only for the
          no-sidebar builder would be a second layout to keep in step with the
          joined card, for nothing.

          The arrow sits at the row's LEADING edge rather than between Home and
          the first crumb. AppHeader is settled and offers no slot inside its
          trail, and prising one open is not worth a variant: what the research
          rule is about is the SIDE — navigation on the left, commitment on the
          right — and the leading edge is as far left as the left side goes.

          Gated on `barDrawsExit`, which is derived from the same branch that
          dropped the nav card above. That is the invariant: there is no
          expression here that can put an arrow on screen while the sidebar is
          still standing — and none that draws one here AND hands a second to
          the page, since the two are the same either/or.
        */
        <div
          /*
            The row declares the bar's palette, not just the bar inside it.
            --hdr-* is scoped under [data-header-theme], which AppHeader sets on
            its own <header> — so an arrow drawn out here resolved every one of
            those tokens to nothing and came out unboxed and unfilled. The
            arrow is part of the bar's row; it has to stand in the bar's scope.
          */
          data-header-theme={headerTheme}
          className="flex shrink-0 items-center"
        >
          {barDrawsExit && exitRequest ? (
            <button
              type="button"
              title={exitRequest.backLabel ?? "Back"}
              aria-label={exitRequest.backLabel ?? "Back"}
              onClick={exitRequest.onExit}
              className={cn(
                "motion-tap flex size-[28px] shrink-0 items-center justify-center rounded-[7px] bg-hdr-chip text-hdr-fg-muted shadow-[inset_0_0_0_1px_var(--hdr-border)] hover:text-hdr-fg active:scale-95",
                /*
                  Boxed, unlike Home and the utilities, and that is the point:
                  it is the one control on this bar that leaves the page, so it
                  reads as a thing rather than as a glyph. The ring alone was
                  not enough — --hdr-border is a gray-200 hairline and on the
                  plane arrangement the bar has no fill behind it, so at a
                  glance the arrow looked like a third naked glyph beside Home.
                  The resting chip fill is what makes it a button.
                */
                barInCanvas
                  ? "ml-[var(--page-inset)]"
                  : "ml-[calc(var(--shell-canvas-gap)+var(--page-inset))]",
              )}
            >
              <ArrowLeft size={15} aria-hidden="true" />
            </button>
          ) : null}
          <div className="min-w-0 flex-1">
        <AppHeader
          qrBusinessName={agencyScope ? null : accounts.current.name}
          /*
            The drawer toggle, when it has been placed out of the nav. The
            nav draws it itself for the other two spots — see COLLAPSE_SPOTS.
          */
          collapseToggle={
            (collapseSpot === "breadcrumb" ||
              (collapseSpot === "split" && collapsed)) &&
            !legacyNav ? (
              <CollapseToggle
                collapsed={collapsed}
                onToggle={toggleCollapsed}
                // No collapsing mid-edit, from the app bar either.
                disabled={layout.editing}
              />
            ) : null
          }
          pageHeading={pageHeading}
          crumbGoesSomewhere={crumbGoesSomewhere}
          theme={headerTheme}
          onOpenApp={openAppPage}
          /*
            The field wants its 230px; the Ask AI button does not, and the
            pair states its own width (see ENTRY_PAIRS) so the slot hugs it
            rather than reserving a box the two controls would rattle in.
          */
          entryFills={(!agencyScope || agencySearch) && entryPair !== "separate"}
          /*
            The entry, when the axis puts it up here.

            Built at the shell rather than inside the bar: the session and the
            search opener are the shell's, and the bar has no business knowing
            what either of them is — it is being handed a control to stand, not
            asked to assemble one.
          */
          /*
            Under `separate`, Ask AI stands in the bar whatever the placement
            axis says. Ashwin, Oct 27: it "would still stay in the top navbar
            only."
            
            The axis moves SEARCH. Ask AI is not a second thing the axis
            places — it has one home, and it is this one, because it is the
            only spot that survives the sidebar collapsing and does not move
            as you navigate. So the bar takes the pill with `searchEnabled`
            off (the assistant half alone) whenever the field has gone into
            the nav, and the whole pill when the field is up here too.
            
            Merged is unchanged: there the two ARE one control and the axis
            moves it as one, so the bar shows it only in the `header`
            placement.
          */
          {...(entryLayout === "header" || entryPair === "separate"
            ? {
                entry: (
                  <EntryPill
                    onSearch={() => setSearchOpen(true)}
                    session={aiSession}
                    tone="header"
                    // The agency has thirteen buckets and a client list with a
                    // search of its own — no corpus the pill could add to.
                    searchEnabled={
                      entryLayout === "header" &&
                      (!agencyScope || agencySearch)
                    }
                  />
                ),
              }
            : {})}
          // On the plane it paints nothing: glyphs and a breadcrumb, no surface of
          // its own. It used to take a fill whenever it was themed against the nav,
          // to keep light ink off a light plane — but with the nav floating as its
          // own card a filled bar reads as a third competing surface, so the fill
          // goes and the mismatched-theme case is a contrast problem to solve in
          // the ink. Joined, the fill comes back for the opposite reason: there the
          // band IS the canvas's top edge, not a bar laid over the plane.
          surface={barInCanvas ? "joined" : "plane"}
          onHome={() => {
            if (homeProductId) openProduct(homeProductId);
            else setProductPage(null);
            setSelectedId(null);
          }}
          /*
           * Page crumb first, record crumb outside it: a record opened from a
           * scoped list belongs UNDER that scope, and closing it from the trail
           * still has to run the page's exit. Wrapping the other way round
           * would put the scope picker after the record's own name.
           */
          crumbs={crumbs}
          /*
           * The open record's exit, handed up for the trail placement.
           *
           * The shell already holds it — it is the `onExit` the page published
           * through `useRecordCrumb`, which is that hook's second argument and
           * the very same `onBack` the detail view would have wired to a button
           * of its own. So the third placement costs no new plumbing and, more
           * to the point, no new source of truth: all three back controls run
           * the one function the page named, which is why they can be switched
           * between without any of them drifting out of step with the others.
           *
           * Handed over unconditionally whenever a record is open. The bar
           * spends `recordBackButton` and `recordBackPlace` itself — the same
           * split `recordCrumbShown` already runs on, where the page states a
           * fact and the chrome decides what to draw from it. Gating here would
           * mean the shell reading two more axes that no other line in it
           * needs, purely to pre-decide something the bar is better placed to.
           */
          onRecordBack={recordCrumb?.onExit}
        />
          </div>
        </div>
        )}
        {/*
          The sub-account settings page lives behind the Sub-accounts table, as
          production puts it: the nav row opens the table, and picking an
          account opens its settings. A canvas destination, not a route, so the
          live nav stays beside it and scope/rail state survives entering and
          leaving — which is what makes the Navigation tab's preview the
          product itself.
        */}
          {pending ? (
            <SwitchProgress
              label={pending.account.name}
              duration={pending.duration}
            />
          ) : null}
          <ShellChromeCtx.Provider value={chromeValue}>
          <RecordCrumbContext.Provider value={recordCrumbValue}>
          <PageCrumbContext.Provider value={pageCrumbValue}>
          <PageHeadingContext.Provider value={pageHeadingValue}>
          <LeafCrumbContext.Provider value={leafCrumb}>
          <ContactsAreaProvider value={[contactsPageId, setContactsPageId]}>
            {/*
              The only real surface in the window now. Inset on every edge so the
              plane runs behind and around it, with the radius and shadow/lg the
              HighRise canvas spec asks for — that, plus sitting a step lighter
              than the plane, is what reads as floating.
            */}
            <main
              /* The page's landmark and the skip link's target. Focused only
                 programmatically, so it draws no ring. */
              id="main-content"
              tabIndex={-1}
              {...(pageCanvasOn || barInCanvas ? {} : { "data-canvas-surface": "" })}
              /* The page's own box, when no centre canvas is drawing one
                 inside it. The two-pane dock pads this instead. */
              {...(pageCanvasOn ? {} : { "data-canvas-slot": "" })}
              /*
                The hole for a canvas-aligned dock, taken out of the CANVAS
                rather than out of the plane row — so the app bar above keeps
                the window's full width and the panel sits under it.

                Two values because two boxes. With the centre canvas on, this
                div is only a scroll host and the card inside it brings its
                own 12px side margin, which becomes the gutter; without it,
                this div IS the card, so it has to leave the gutter itself.
              */
              /*
                Stated in both states, for the same reason the spacer above
                is always mounted: a margin that only exists while the panel
                is open has nothing to animate FROM. Zero closed, the panel's
                width open, on the panel's curve.
              */
              style={{
                marginRight: aiBesideCanvas
                  ? pageCanvasOn
                    ? `calc(${AI_DOCKED_WIDTH}px + var(--shell-canvas-gap))`
                    : `calc(${AI_DOCKED_WIDTH}px + 2 * var(--shell-canvas-gap))`
                  : 0,
                transitionProperty: "margin-right",
                transitionDuration: "var(--dur-base)",
                transitionTimingFunction: "var(--ease-out)",
              }}
              className={cn(pageCanvasOn ? PAGE_CANVAS_HOST : cn(
                "min-h-0 flex-1 overflow-auto",
                barInCanvas
                  ? // Inside the joined card the surface is already there, so all
                    // this needs is the breathing room the canvas's own margin used
                    // to give the page. The same token the page insets itself by
                    // horizontally, so all four sides come out equal.
                    "py-[var(--page-inset)]"
                  : "m-[var(--shell-canvas-gap)] rounded-[var(--shell-canvas-radius)] shadow-[inset_0_0_0_1px_var(--shell-canvas-ring)]",
              ), "outline-none")}
            >
              <PageCanvas
                enabled={pageCanvasOn}
                edge={effective.pageCanvasEdge}
                bg={effective.canvasBg}
                tint={canvasTint}
                framePadding={effective.canvasFramePadding}
                staging={stagingInbox}
                bleed={bleedCanvas}
                flush={
                  effective.navPromoFit === "canvas" &&
                  !!canvasPage &&
                  canvasPage.productId === FEATURED_PAGES.promos?.id
                }
              >
              {pending ? (
                <CanvasSkeleton />
              ) : canvasPage?.productId === PROPOSED_ASK_AI_ID ||
                (agencyScope && selectedId === "agency-ask-ai") ? (
                /*
                 * The assistant as a destination.
                 *
                 * One row, one id, one page. Ask AI briefly existed twice — a
                 * hand-declared row in the shipped tree's AI Agents panel as
                 * well as the catalogue product the proposed tree already had —
                 * and two rows for one page is two things to keep in step for
                 * no gain. The catalogue entry wins: it is the one the IA
                 * authored, and it carries its own label, icon and blurb.
                 *
                 * Ahead of the product-page branch below, which would otherwise
                 * open the demo-stage table under a heading promising "the
                 * assistant, its history and its templates".
                 */
                <AskAiPage />
              ) : businessProfileShowing ? (
                // The sub-account's own settings page, and the one drawn in
                // full: it is where a sub-account uploads its logos, so it is
                // the counterpart to the agency's White label tab.
                <BusinessProfilePage account={accounts.current} />
              ) : restaurantCanvas ? (
                /*
                 * The restaurant workspace's own pages. Launchpad is the real
                 * one — the setup guide this account was built around — and
                 * every other row in the tree is a titled stub, the same as
                 * the agency tree's.
                 */
                restaurantPlace && selectedId !== RESTAURANT_LAUNCHPAD_ID ? (
                  <AgencyPlacePage
                    key={selectedId ?? ""}
                    title={restaurantPlace.label}
                    description={restaurantPlace.description}
                  />
                ) : (
                  <LaunchpadPage
                    key={`rst-launchpad-${accounts.current.id}`}
                    sections={RESTAURANT_LAUNCHPAD_SECTIONS}
                    greeting={`Hey ${headerConfig.userName.split(" ")[0]}, here’s your personalised setup list with everything you need to get started.`}
                    intro="Work through these essentials to get your restaurant ready for service."
                    progressNote="Complete these essential steps to get ready for service."
                  />
                )
              ) : selectedId === "agency-accounts" ? (
                <SubAccountsArea
                  session={accounts}
                  manageAccount={manageAccount}
                  onManage={setManageAccountId}
                  flow={createFlow}
                  onFlow={setCreateFlow}
                  onOpenDialog={setCreateDialog}
                  onSwitch={accounts.switchTo}
                />
              ) : selectedId === "agency-app-mobile" ? (
                /*
                 * The agency's own app pages, ahead of the generic
                 * `agencyPlacePage` stub that every other bucket row falls
                 * through to. Two of the tree's rows have a real screen behind
                 * them now, and these are they.
                 */
                <WhiteLabelMobilePage agency={accounts.agency} />
              ) : selectedId === "agency-app-desktop" ? (
                <WhiteLabelDesktopPage />
              ) : selectedId === GET_APP_ROW_IDS.mobile ? (
                // The sub-account's side of the same panel: the offer as a
                // page, because a nav row is a destination. See GetAppPage.
                <GetAppPage kind="mobile" />
              ) : selectedId === GET_APP_ROW_IDS.desktop ? (
                <GetAppPage kind="desktop" />
              ) : agencyPlace && selectedId === "agency-saas-configurator" ? (
                /*
                 * Where a plan says which navigation it hands out. Journey 4
                 * belongs on the plans screen, not in the nav's own ⋯ menu:
                 * everything there is about the nav in front of you, and this
                 * is about accounts you are not looking at.
                 */
                <SaasConfiguratorPage />
              ) : agencyScope &&
                (selectedId === "agency-dashboard" ||
                  selectedId?.startsWith("agency-dash-")) ? (
                /*
                 * The whole Agency Dashboard, not one of its three children.
                 *
                 * The page owns its own tab strip — the screenshot puts
                 * Summary, SaaS and Reselling beside the title — so every id
                 * under this row lands on the same component and the tabs do
                 * the rest. Matching only `agency-dash-summary` would have
                 * meant the other two rows opening the generic place page
                 * beside a page that already has tabs for them.
                 */
                <AgencyDashboardPage />
              ) : agencyPlace && selectedId === "agency-labs" ? (
                // The beta programme, and the one page in agency settings
                // where Switchyard is the subject rather than the frame.
                <LabsPage />
              ) : agencyPlace && selectedId === BRANDING_PLACE_ID ? (
                // The home for agency branding (Nov 18). Edits a draft the
                // chrome around it paints live; leaving with edits asks.
                <BrandingPage agency={accounts.agency} accounts={accounts.accounts} />
              ) : agencyPlace && selectedId === "agency-company" ? (
                // The one agency settings page drawn in full: White label is
                // where the logo pair lives.
                <AgencyCompanyPage agency={accounts.agency} />
              ) : agencyPlace ? (
                <AgencyPlacePage
                  key={selectedId ?? ""}
                  title={agencyPlace.label}
                  {...(agencyPlace.description
                    ? { description: agencyPlace.description }
                    : {})}
                  {...(agencyPlace.tabs.length > 0
                    ? { tabs: agencyPlace.tabs }
                    : {})}
                />
              ) : canvasPage?.productId === PROPOSED_CONTACTS_ID &&
                (canvasPage.childId === null ||
                  canvasPage.childId === PROPOSED_CONTACTS_LIST_ID) ? (
                /*
                 * CRM ▸ Contacts ▸ List is Smart lists.
                 *
                 * The same hand-built page the shipped tree opens on, at the
                 * place the proposed tree files it. Without this an account on
                 * this IA got the demo-stage grid on the one screen in the
                 * prototype that has real furniture — and the two trees
                 * disagreed about whether Contacts was a real page.
                 *
                 * `childId === null` is in the test because Contacts has no
                 * tabs of its own, so the nav resolves the row to its first
                 * child; a caller that opens the product bare must land in the
                 * same place rather than on a blank product page.
                 */
                children
              ) : canvasPage && canvasPage.productId === FEATURED_PAGES.promos?.id ? (
                // Holiday Promos: a sale, with its own landing page. Ashwin, Nov 17.
                <HolidayPromosPage />
              ) : canvasPage && featuredPageById(canvasPage.productId) ? (
                // A featured product that has not shipped: the same stage
                // every unbuilt product lands on. See featuredPageById.
                <ProductPage
                  key={canvasPage.productId}
                  product={featuredPageById(canvasPage.productId)!}
                  childId={null}
                />
              ) : canvasPage && productById(canvasPage.productId) ? (
                <ProductPage
                  /*
                   * The child is in the key as well as the tab.
                   *
                   * A real page seeds its own view from what the nav asked
                   * for and then owns it, so moving between two L3s of one
                   * product — Calendars ▸ Appointments to Calendars ▸
                   * Settings — has to be a fresh mount or the second click
                   * changes the trail and nothing else.
                   */
                  key={`${canvasPage.productId}:${canvasPage.childId ?? ""}:${canvasPage.tabId ?? ""}`}
                  initialTab={canvasPage.tabId ?? null}
                  product={productById(canvasPage.productId)!}
                  childId={canvasPage.childId}
                />
              ) : (
                children
              )}
              </PageCanvas>
            </main>
          </ContactsAreaProvider>
          </LeafCrumbContext.Provider>
          </PageHeadingContext.Provider>
          </PageCrumbContext.Provider>
          </RecordCrumbContext.Provider>
          </ShellChromeCtx.Provider>
      </div>

      {/* The layout hole the docked Ask AI panel sits in — the canvas
          shrinks beside the conversation instead of running under it.

          The panel's width PLUS the shell's gap, now that the panel floats:
          it sits one gap in from the right, so a hole of its bare width would
          put its left edge exactly on the canvas's, and the two cards would
          touch. The extra gap is the gutter between them. */}
      {/*
        Always mounted, and its WIDTH is what moves.

        This is the hole the canvas gives up to the docked panel, and it used
        to appear and vanish with the panel — so the page jumped left in a
        single frame while the panel beside it slid in over 220ms. Measured on
        the slow capture the canvas was simply in its new place by frame two,
        which is the "moves instantly" Ashwin caught on Oct 9.

        A conditional element cannot animate: it has no previous width to
        leave. So the spacer is always in the row at zero and opens to the
        panel's width, on the panel's own curve — the page now travels with
        the thing that displaced it, which is the only reading in which one
        caused the other.

        `phase` rather than `isMounted` for the open test: isMounted stays
        true through the exit so the panel can play out, and a hole that waits
        for the unmount would snap shut 140ms after the panel had gone.
      */}
      {aiBesideCanvas ? null : (
        <div
          aria-hidden="true"
          className="shrink-0 transition-[width] duration-[var(--dur-base)] ease-[var(--ease-out)]"
          style={{
            width:
              ai.isMounted && aiMode === "docked" && ai.phase !== "exiting" && aiDockStyle !== "inside"
                ? `calc(${AI_DOCKED_WIDTH}px + var(--shell-canvas-gap))`
                : 0,
          }}
        />
      )}

      {/*
        The page steps back while the nav is being edited (design review,
        Aug 21): a full-strength canvas kept pulling the eye off the thing being
        rearranged. Under the flyouts (z-10+), which must stay full-strength:
        they are part of what is being edited.

        And it BLOCKS, as of Oct 23 — Ashwin.

        It used to let pointers through, on the reasoning that a dimmed page
        should still be reachable so nobody gets trapped behind a scrim. That
        reasoning was wrong about what the dim is saying. A surface drawn at
        half strength that still hovers, highlights and navigates is not a
        mode, it is a tint: the page says "not now" and then answers anyway,
        and a click meant for a nav row that lands slightly right of it
        silently takes you to another screen mid-edit, losing the thing you
        were arranging.

        Nobody is trapped, because nothing that ends the mode is behind this.
        The nav, its flyouts and the Editing card all sit left of `leftOffset`
        or above z-5, and the prototype's own panel is fixed at z-50 in
        another stacking context entirely.
      */}
      {layout.editing ? (
        <div
          aria-hidden="true"
          style={{ left: leftOffset }}
          /*
            Swallowed rather than routed anywhere. "Click the page to leave
            edit mode" is a door nothing announces, and one stray click
            outside the nav would then discard or commit a layout depending
            on which it chose — the two endings this mode is careful to keep
            apart. Discard and Done are the way out.
          */
          onPointerDown={(e) => e.preventDefault()}
          className={cn(
            "motion-fade-in absolute top-0 right-0 bottom-0 z-[5] cursor-default",
            editScrim,
          )}
        />
      ) : null}

      {/*
        The account rail steps back too.

        It is the agency's switcher, not part of the tree being arranged — you
        cannot drag a row into it or rename a tile — so leaving it at full
        strength put the one column you definitely are not editing at the same
        weight as the one you are. Now everything outside the nav recedes
        together and the mode has a single, unbroken edge.

        Above the rail's own z-30 rather than beside it: the rail is an overlay
        that widens on hover and morphs into the directory, so a dim underneath
        it would be covered the moment it mattered. Pointer-events still pass,
        so switching account mid-edit stays reachable — the dim marks what the
        mode does not touch, it does not fence it off.
      */}
      {layout.editing && railActive ? (
        <div
          aria-hidden="true"
          style={{ width: railWidth + navGutter }}
          className={cn(
            "motion-fade-in pointer-events-none absolute top-0 left-0 bottom-0 z-[31]",
            editRailScrim,
          )}
        />
      ) : null}

      {/*
        The two strips above and below the nav, dimmed to match.
        
        The dim starts at the nav's RIGHT edge, so the 4px of plane showing above
        and below the nav card stayed at full strength while the identical 4px
        above and below the flyout — which is right of that edge — went grey.
        With a panel open the two are meant to read as one surface, and the eye
        catches the mismatch precisely because the strips are the same size and
        touch at the seam.
        
        Whenever the mode is on, panel or no panel. It was gated on the panel at
        first, on the grounds that alone the nav has no neighbour to be
        inconsistent with — which was wrong twice over. The rail is a neighbour,
        and it is always there; and the band is 4px of untouched white running
        the width of the nav across the top and bottom of a dimmed screen, which
        reads as a seam rather than as nothing.
        
        Left of the nav, not the whole card: the rail's own margins are covered
        by its full-height veil already.
        
        TALLER than the margin they fill, by the card's corner radius.
        
        The veils leave a rectangular hole for the nav, and the nav card is a
        rounded rectangle — so at its top-right and bottom-right corners, where
        the card's arc pulls away from the square edge of the canvas veil, a
        12px wedge of undimmed plane showed through. A bright notch on an
        otherwise dimmed screen, in the two places the eye is already drawn to
        because that is where the two surfaces meet.
        
        These strips sit UNDER the card (z-5 against z-20), so extending them
        down past the radius costs nothing: the card paints over everything but
        the wedge, and the wedge fills with the gradient's value at that x —
        which is the canvas veil, exactly what it is continuing round the curve.
        The left corners need no such patch; the rail's veil sits ABOVE the card
        and already covers them.
      */}
      {/*
        Neither strip exists on the plane.

        They fill the nav CARD's top and bottom margins and patch the wedge
        its corner radius leaves — and on the plane there is no margin, no
        radius and no card. Worse than merely redundant: the card is what was
        painting over them at z-20, so with it transparent the two gradients
        would show straight through the nav, dimming the first and last rows
        of the very thing the mode is about. Full height, no margin, nothing
        laid over either end.
      */}
      {layout.editing && !navOnPlane ? (
        <>
          <div
            aria-hidden="true"
            style={{
              left: railWidth + navGutter,
              width: navWidth,
              backgroundImage: editNavMarginScrim,
            }}
            className="motion-fade-in pointer-events-none absolute top-0 z-[5] h-[calc(var(--shell-canvas-gap)+var(--shell-canvas-radius))]"
          />
          <div
            aria-hidden="true"
            style={{
              left: railWidth + navGutter,
              width: navWidth,
              backgroundImage: editNavMarginScrim,
            }}
            className="motion-fade-in pointer-events-none absolute bottom-0 z-[5] h-[calc(var(--shell-canvas-gap)+var(--shell-canvas-radius))]"
          />
        </>
      ) : null}

      {flyout.isMounted && flyout.value ? (
        <>
          {/*
            Click-away target. Covers the page canvas only — it starts at the
            nav's right edge so the nav stays clickable while a flyout is open,
            which is what lets one row hand off directly to another.
          */}
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={intent.close}
            style={{ left: leftOffset }}
            className={cn(
              "absolute top-0 right-0 bottom-0 z-10 cursor-default motion-move",
              flyout.phase === "entering" ? "opacity-100" : "opacity-0",
            )}
          />
          {/*
            Deliberately unkeyed. Keying by id remounted the panel when moving
            from one trigger to the next, which replayed the entrance from
            opacity 0 and let the page flash through underneath. Unkeyed, the
            panel persists and only its rows re-enter.
          */}
          <FlyoutPanel
            config={flyout.value}
            offsetLeft={leftOffset}
            offsetTop={panelTop}
            theme={navTheme}
            phase={flyout.phase}
            onPointerEnter={intent.cancelClear}
            onPointerLeave={intent.scheduleClear}
            onClose={intent.close}
            onNavigate={(id, keepOpen) => {
              /*
               * Selecting dismisses the panel — unless the selection was a
               * side effect of opening a list.
               *
               * `onNavigate` used to fire only for a LEAF, because a row with
               * children was a disclosure and nothing else. It now fires for a
               * parent too, carrying that parent's first child: opening the
               * dropdown also opens the page behind it, so the two-click
               * "expand, then pick" became one click that lands you somewhere.
               *
               * Ahead of the early returns below: a row that names nothing
               * navigable is still a leaf the pointer has finished with, and a
               * panel left standing after it reads as a missed click. There is
               * a second close at the foot of this handler for the path that
               * gets that far, and both are gated the same way.
               *
               * `keepOpen` is the exception, and it is not a leaf click at all —
               * it is a parent opening its first child behind the panel. The
               * list it just disclosed is the thing you are about to choose
               * from, so closing it here would undo the click that opened it.
               * What dismisses the panel then is the scrim: clicking anywhere
               * in the canvas, which is the gesture that means "done here".
               */
              if (!keepOpen) intent.close();
              // "Learn about new Sidebar": the tour picked runs from step 1.
              if (id.startsWith(LEARN_ROW_PREFIX)) {
                startNavTour(id.slice(LEARN_ROW_PREFIX.length) as RestartableFlowId);
                return;
              }
              /*
                The two rows in the companion-app panel open the sheet, not a
                page. Checked before the catalogue lookups below, which would
                find nothing for them and return silently — the same dead end
                Business Profile used to hit.
              */
              if (id === GET_APP_ROW_IDS.mobile || id === GET_APP_ROW_IDS.desktop) {
                /*
                 * A page, not the sheet.
                 *
                 * These ids only reach this handler from the nav's own panel,
                 * which is a destination — so it lands you somewhere and the
                 * nav's selection points at what you are looking at. The app
                 * bar and the avatar menu still open the modal: those are
                 * asides, and a page would lose whatever you were doing.
                 */
                setManageAccountId(null);
                setProductPage(null);
                setSelectedId(id);
                return;
              }
              // Rows that name a catalogue product (or one of its L2 children)
              // open that product's page; anything else keeps its old inert
              // highlight. Contacts stays the purpose-built page.
              // Agency rows name no catalogue product — the tree is its own.
              if (agencyScope) {
                if (agencyPlaces[id]) {
                  // Any agency row is a fresh destination, so the account whose
                  // settings were open behind the table stops being open. Left
                  // set, clicking Accounts landed on the last sub-account's
                  // settings page instead of on the table the row names.
                  // A half-finished Create sub-account goes the same way.
                  setManageAccountId(null);
                  setCreateFlow(null);
                  setSelectedId(id);
                }
                return;
              }
              // The restaurant tree is its own, like the agency's.
              if (restaurantWorkspace && restaurantPlaces[id]) {
                setProductPage(null);
                setSelectedId(id);
                if (!keepOpen) intent.close();
                return;
              }
              const child = childById(id);
              const target = child
                ? { productId: child.product.id, childId: id }
                : productById(id)
                  ? { productId: id, childId: null }
                  : undefined;
              if (target === undefined) {
                /*
                 * Rows that name no catalogue product used to stop here, which
                 * meant the account settings menu could not select anything —
                 * including Business Profile, the one row in it with a real page
                 * behind it. Selecting it is what the canvas branch above reads.
                 */
                if (id === LEGACY_BUSINESS_PROFILE_ID) setSelectedId(id);
                return;
              }
              if (target.productId === "contacts") {
                setProductPage(null);
              } else {
                const resolved = resolveTarget(id);
                setProductPage(
                  resolved && (resolved.childId || resolved.tabId)
                    ? resolved
                    : {
                        productId: target.productId,
                        childId: firstPageOf(target.productId),
                      },
                );
              }
              setSelectedId(null);
              /*
               * The second close, and the one that was actually firing.
               *
               * The handler closes the panel up top and again down here — the
               * early one covers the paths that return before reaching this
               * line, this one covers the product path. Making only the first
               * conditional left a parent click landing on its page and then
               * dismissing the very list it had just opened, three statements
               * later. Both have to honour `keepOpen` or neither does.
               */
              if (!keepOpen) intent.close();
            }}
          />
        </>
      ) : null}

      {/*
        Above the flyouts, below search. A full-height panel on the right
        edge — floating over the page, or docked into the layout via the
        spacer beside the content column.
      */}
      {ai.isMounted ? (
        <AiWindow
          theme={navTheme}
          session={aiSession}
          phase={ai.phase}
          mode={aiMode}
          onModeChange={setAiMode}
          canFloat={aiFloating}
          /* Docked and beside the canvas — see `aiBesideCanvas`. */
          {...(aiCanvasBox ? { dockBox: aiCanvasBox } : {})}
          /* Steps back with the page while the nav is edited. */
          {...(layout.editing ? { veil: editScrim } : {})}
        />
      ) : null}

      {/*
        The first-login tours. Sub-account scope only, like the card they
        replaced: the agency's nav is platform IA, with no layouts to reuse.
        Mounted at both scopes so what has been seen survives the trip.
      */}
      <NavTours
        // Held while onboarding is up: setup first, then the coachmarks.
        enabled={!agencyScope && !onboardingOpen}
        flows={tourFlows}
        onFirstRunDone={() => setIntroDismissed(true)}
        onHoldRail={setTourHoldsRail}
        navWidth={leftOffset}
      />

      {/* The featured slot's L2, its toast and its click-away. See FeaturedPanel. */}
      <FeaturedPanel
        offsetLeft={leftOffset}
        offsetTop={panelTop}
        theme={navTheme}
        categoryOpen={intent.activeId !== null}
        onOpened={intent.close}
      />

      {/*
        Get the app, opened from whichever surface the placement axis put the
        offer on. Portalled from inside itself, so where it sits in this tree
        buys nothing but a place to keep its state.
      */}
      {agencySwitchAsk ? (
        <SwitchToAgencyPrompt
          onCancel={() => setAgencySwitchAsk(null)}
          onConfirm={() => {
            const go = agencySwitchAsk;
            setAgencySwitchAsk(null);
            go();
          }}
        />
      ) : null}
      {appModal ? (
        <GetAppModal kind={appModal} onClose={() => setAppModal(null)} />
      ) : null}

      {launcher.isMounted ? (
        <PinnedLauncher
          offsetLeft={leftOffset}
          offsetTop={panelTop}
          theme={navTheme}
          phase={launcher.phase}
          variant={launcher.value ?? "merged"}
          agencyScope={agencyScope}
          onPointerEnter={intent.cancelClear}
          onPointerLeave={intent.scheduleClear}
          /*
            The same resolver the crumb menus use.

            `pickCrumb` already knows that a group means its first product, a
            product means its first page and a page id means that page on its
            own product — which is exactly the set of ids the directory's three
            levels hand back. Giving the panel its own copy would have been a
            second place for those rules to drift from the trail.
          */
          onNavigate={pickCrumb}
          onClose={intent.close}
        />
      ) : null}

      {/*
        Two triggers, two jobs — Khoi's "duplicativeness" note. The workspace
        trigger expands in place into the quick menu (AccountSwitcher, anchored
        over the trigger it grew from) in BOTH models; the rail's "All
        accounts" waffle morphs the rail itself into the curate-and-jump
        directory (rendered inside AccountRail).
      */}
      {switcher.isMounted ? (
        <AccountSwitcher
          session={accounts}
          /*
            Never for a member. `canSwitch` is now true for them too, so the old
            test would have offered an agency row to somebody with no agency
            scope to reach — the panel's own guard has to name the role, not
            just the ability to switch.
          */
          /*
            Only when the axis asks for it — see AGENCY_ROUTES.

            It used to be shown precisely BECAUSE the rail was gone: no tile
            on screen, so the list carried the route. That is now one of two
            answers rather than the only one, and the default is the other:
            the header's agency mark carries it, and two routes to one scope
            in one surface is the repetition the arrangement exists to
            remove. Ashwin, Oct 15.
          */
          showAgency={
            !railBesideOpenNav && canSwitch && !plainUser && agencyRoute === "dropdown"
          }
          /*
            No allow-list any more: the session itself is already scoped to the
            member's accounts, so this panel lists exactly what they can reach.
            It used to be handed `only={accounts.railIds}` — which bounded the
            list to the ten tiles on the strip, so the four accounts the member
            belongs to but never pinned could not be reached from here at all.
          */
          anchor={{
            left:
              railWidth +
              (collapsed ? SWITCHER_ANCHOR.collapsed : SWITCHER_ANCHOR.expanded)
                .left,
            top: (collapsed ? SWITCHER_ANCHOR.collapsed : SWITCHER_ANCHOR.expanded)
              .top,
          }}
          theme={navTheme}
          phase={switcher.phase}
          onClose={() => setSwitcherOpen(false)}
        />
      ) : null}

      {/*
        Anchored to the nav column, above the Ask AI pill (design review,
        Aug 21: the confirmation belongs inline in the nav, where the move
        happened, and must not sit ON the pill). `leftOffset` is the nav's
        right edge, so the toast hugs the column whatever the rail and
        collapse state are doing.
      */}
      <UndoToast navWidth={leftOffset} />

      {/* The floating Ask AI entrance, when the home axis asks. */}
      <AskAiOrb session={aiSession} hidden={ai.isMounted} />

      {/*
        The upgrade confirmation, over the canvas rather than the nav.

        Same `leftOffset` the undo toast uses, meaning the opposite thing: there
        it is the column the toast hugs, here it is the edge the canvas starts
        at and therefore where "centred" begins.
      */}
      <UpgradeToast canvasLeft={leftOffset} />
      {/* The bulk run's receipt, on the same canvas band. See BulkToast. */}
      <BulkToast canvasLeft={leftOffset} />

      {/*
        Create sub-account, from wherever it was asked for — the rail's
        create control or the Accounts page. Choosing a start takes the flow
        to Sub-accounts ▸ Accounts, at agency scope, where its steps live.
      */}
      <CreateDialogs
        open={createDialog}
        onOpen={setCreateDialog}
        onClose={() => setCreateDialog(null)}
        onStart={startCreateFlow}
      />

      {/* A new account's first open. See `firstOpen` in use-accounts. */}
      {accounts.firstOpen ? (
        <PreparingScreen
          key={accounts.firstOpen.id}
          name={accounts.firstOpen.name}
          restaurant={accounts.firstOpen.workspace === "restaurant"}
          {...(accounts.firstOpen.profile?.source.kind === "snapshot"
            ? { snapshot: accounts.firstOpen.profile.source.label }
            : {})}
          onDone={accounts.finishFirstOpen}
        />
      ) : null}

      {/* Search sits above the flyouts; both treatments share the same model. */}
      {searchOpen ? (
        searchMode === "spotlight" ? (
          <CommandPalette
            accountSwitch={searchAccounts}
            theme={searchTheme}
            onClose={() => setSearchOpen(false)}
            onNavigate={(id) => selectNavRow(id, { open: true })}
            // The typed query rides along, so a dead-end search becomes a
            // question instead of a shrug.
            onAskAi={(query) => {
              setSearchOpen(false);
              aiSession.launch(query.trim() === "" ? undefined : query);
            }}
          />
        ) : (
          <SearchFlyout
            accountSwitch={searchAccounts}
            offsetLeft={leftOffset}
            theme={searchTheme}
            onClose={() => setSearchOpen(false)}
            onNavigate={(id) => selectNavRow(id, { open: true })}
          />
        )
      ) : null}
      </div>
    </div>
    </NewFlagProvider>
    </HereProvider>
    </AiEntryProvider>
    </ImpersonationProvider>
    </CurrentAccountProvider>
    </PinShortcutsProvider>
  );
}
