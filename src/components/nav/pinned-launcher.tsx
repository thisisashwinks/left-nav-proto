"use client";

import * as React from "react";
import {
  ArrowDown,
  ChevronDown,
  ChevronRight,
  Smartphone,
  ArrowUp,
  EllipsisVertical,
  GripVertical,
  Keyboard,
  Pin,
  Shapes,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import { MERGED_HEADING_LABELS, type SurfaceTheme } from "@/design/theme";
import { PANEL_RECENT_HEADING_LABELS } from "@/design/theme";
import { useTheme } from "@/components/theme/theme-provider";
import { cn } from "@/lib/utils";
import { useTruncationTitle } from "@/lib/use-truncation-title";
import type { TransitionPhase } from "@/lib/use-exit-transition";
import { useScrollEdges } from "@/lib/use-scroll-edges";
import type { CatalogueChild } from "./catalogue-types";
import { childById, productById } from "./catalogue";
import { isChromePlace } from "./chrome-places";
import { iconForChildLabel } from "./l3-icons";
import { FlyoutCascade } from "@/components/flyout/flyout-cascade";
import { cascadeIdFor } from "@/components/flyout/types";
import { announce, restoreFocus } from "@/lib/a11y";
import {
  GET_APP_FLYOUT_ID,
  useGetAppNavLabel,
  GET_APP_ROW_IDS,
} from "@/components/flyout/get-app-flyout";
import { useHoverDwell } from "@/lib/use-hover-dwell";
import {
  glyphFor,
  iconForGroup,
  isBlockHidden,
  labelForGroup,
  stockTreeFor,
  UNGROUPED_ID,
  type ResolvedGroup,
} from "./grouping";
import {
  PROPOSED_SETTINGS_ID,
  PROPOSED_UNLISTED_IDS,
} from "./proposed-ia";
import { ComposedIcon } from "./composed-icon";
import { agencyL3Id, agencyPlaces } from "./agency-config";
import { useAgencyLayout } from "./agency-layout";
import { useNavLayout } from "./nav-layout-provider";
import { useProgressiveTours } from "./nav-tour";
import {
  agencyRecentPlaceIds,
  recentIdsFor,
  type PinRowEdit,
} from "./merged-recents";
import { EditAffordance } from "./inline-rename";
import { IconPicker, useIconPicker } from "./icon-picker";
import { RowMenu, useRowMenu, type RowMenuAction } from "./row-menu";
import { RowSeam } from "./row-seam";
import { PIN_MIME } from "./nav-drag";
import { useDragTypes } from "@/lib/use-drag-active";
import { usePinShortcuts } from "./pin-shortcuts";
import { ShortcutChip } from "./shortcut-chip";
import { ShortcutModal } from "./shortcut-modal";
import { PIN_GLYPH, PinButton, usePinnedInk } from "./pin-button";
import { FLY_GLYPH, ResolvedIcon } from "./resolved-icon";
import { matchesQuery } from "./tree-search";

/**
 * How many recent rows the merged panel lists.
 *
 * A cap rather than the whole history, because the history here is a stand-in —
 * the account's products minus its pins — and uncapped it would repeat almost
 * everything the "All products" section shows a few rows below. Real history is
 * bounded by time, and this is where that bound would go.
 */
/**
 * How much of the combined list the stacked layout shows before "View all".
 *
 * Eight, which is the most that still leaves the All products heading and
 * its field on screen without a scroll on a laptop — the one thing stacking the
 * catalogue underneath must not cost.
 */
const STACKED_KEPT_ROWS = 8;

const PANEL_RECENT_ROWS = 10;

/**
 * The grid launcher — Option C from the spec board, grown into the full manage
 * surface.
 *
 * "Pinned first, then everything the account owns, each row pinning in place."
 * There is still no modal anywhere in this flow: it reuses the 360px flyout shell
 * the nav already has, so there is no new surface to learn, and every edit
 * happens on the row it affects.
 *
 * Why the heavy editing lives here rather than in the nav: these are full-width
 * rows with room for a grip, two nudge buttons and a star, where the nav's rows
 * are 40px chips. The nav gets renaming and icons — the edits that are about one
 * row — and the launcher gets structure.
 */
export function PinnedLauncher({
  offsetLeft,
  offsetTop,
  theme,
  phase,
  agencyScope,
  variant = "merged",
  onPointerEnter,
  onPointerLeave,
  onNavigate,
  onClose,
}: {
  offsetLeft: number;
  /**
   * Distance from the shell's top edge — the canvas gap, so this panel's top
   * lines up with the nav card's and with the L2 flyout it opens over.
   */
  offsetTop: number;
  theme: SurfaceTheme;
  /** Drives the enter/exit animation, as for the product flyouts. */
  phase: TransitionPhase;
  /**
   * Whether the panel is open at agency scope. The note under Pinned names the
   * agency view, which is a lie in a sub-account — the same panel serves both.
   */
  agencyScope: boolean;
  /**
   * Which half of the panel this is.
   *
   * `merged` is the block's own surface, opened by "View all": what you keep
   * and where you have been. `directory` is the catalogue, opened by the
   * standing All products row: everything the account has, arranged as the
   * nav arranges it.
   *
   * One component because they share the shell, the search field and the row —
   * and because with the directory axis off there is only one panel, holding
   * both halves, which is the arrangement this is being compared against.
   */
  variant?: "merged" | "directory";
  /** Keeps the panel alive while the pointer is inside it. */
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  /**
   * Opens a place: a group, a product or one of its pages.
   *
   * The panel had no way to navigate at all — every row in it was a pin
   * target and nothing else, so the directory could tell you where a product
   * lived and then refuse to take you there. Handed down rather than resolved
   * here because the shell already owns the resolution (`pickCrumb`): a
   * group opens its first product, a product opens its first page, a page id
   * opens that page on its own product, and a second copy of those three
   * rules is a second thing to keep in step with the trail.
   */
  onNavigate?: (id: string) => void;
  onClose: () => void;
}) {
  const layout = useNavLayout();
  const { state, groups } = layout;
  const {
    recentsMode,
    mergedHeading,
    mergedPanelSearch,
    panelRecentHeading,
    productDirectoryRow,
    recentsPanelLayout,
    recentsReach,
    getAppPlacement,
    navArrangement,
    treeRecentsAllProducts,
    agencyRecentTab: agencyTabs,
    panelPinnedTab,
    panelPinnedSection,
  } = useTheme().effective;
  /* What the companion-apps row is called right now. See APPS_ROW_LABELS. */
  const appsRowName = useGetAppNavLabel();
  const agency = useAgencyLayout();
  // Read for one thing only: whether the shortcut verbs are on offer here.
  const shortcuts = usePinShortcuts();
  /*
   * This panel's own picker and menu, not the nav column's.
   *
   * Which row has a popover open is transient UI: sharing it with the nav
   * would mean pressing the glyph here also opened a picker over the tree's
   * copy of the same row. Same argument `useNavRowEdit` makes about rename
   * state, which is why that hook keeps it local too.
   */
  const pinPicker = useIconPicker();
  const pinMenu = useRowMenu();
  const { pinnedRowEdit, navOnPlane } = useTheme().effective;
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false);
  const [pinDragId, setPinDragId] = React.useState<string | null>(null);
  const [pinIconTrigger, setPinIconTrigger] =
    React.useState<HTMLElement | null>(null);
  const dragTypes = useDragTypes();

  /*
   * The drop line between pinned rows, in edit mode.
   *
   * This panel has always had grips and nudges, and no signpost: the gesture
   * worked and nothing said where the row would land. Same `RowSeam` the L1
   * rows use, drop-only — a plus here would mean "add a pin", which is done
   * by pinning something, not by a control in this list.
   */
  const pinSeam = (index: number) =>
    pinnedRowEdit && state.editing ? (
      <RowSeam
        key={`pin-seam-${index}`}
        dragTypes={dragTypes}
        accepts={[PIN_MIME]}
        // 10, not the 8 the nav uses: this panel's rows are taller and its
        // gap is wider, so the same reach lands as a narrower strip.
        reach={10}
        onDrop={(payload) => {
          const from = Number(payload);
          if (!Number.isNaN(from)) layout.movePin(from, index);
        }}
      />
    ) : null;

  const pinMenuActionsFor = (id: string): RowMenuAction[] => {
    const at = state.pinned.indexOf(id);
    const last = state.pinned.length - 1;
    return [
      { id: "pin-up", label: "Move up", icon: ArrowUp,
        ...(at > 0 ? { onSelect: () => layout.movePin(at, at - 1) } : {}) },
      { id: "pin-down", label: "Move down", icon: ArrowDown,
        ...(at < last ? { onSelect: () => layout.movePin(at, at + 1) } : {}) },
      { id: "pin-icon", label: "Change icon", icon: Shapes,
        // Anchored on the kebab, since the glyph is under the menu by now.
        ...(pinIconTrigger
          ? { onSelect: () => { pinMenu.close(); pinPicker.open(id, pinIconTrigger); } }
          : {}) },
      // Only where rebinding is offered. Off, the keys still work and the
      // chip still says what they are; what goes is the promise that this
      // menu can change them. See PINNED_SHORTCUT_EDIT_DEFAULT.
      ...(shortcuts.editable
        ? [
            {
              id: "pin-shortcut",
              label: "Configure shortcut key",
              icon: Keyboard,
              onSelect: () => setShortcutsOpen(true),
            } satisfies RowMenuAction,
          ]
        : []),
    ];
  };

  /*
   * The same three affordances the inline block gives a pin — grip, glyph,
   * kebab — so a pin offers the same verbs whichever surface you meet it on.
   *
   * The panel's own grips and nudges stay put and stay ungated: they predate
   * the mode, and a tall panel devoted to the pin list is exactly where
   * dragging works. In edit mode this adds to them rather than replacing
   * them.
   */
  const pinEditFor = React.useCallback(
    (id: string): PinRowEdit | undefined => {
      if (!pinnedRowEdit || !state.editing) return undefined;
      const at = state.pinned.indexOf(id);
      if (at < 0) return undefined;
      return {
        ...(layout.can.regroup
          ? { onPickIcon: (trigger: HTMLElement) => pinPicker.open(id, trigger) }
          : {}),
        drag: {
          dragging: pinDragId === id,
          onDragStart: (e) => {
            // The kind in flight has to BE the type — see PIN_MIME.
            e.dataTransfer.setData(PIN_MIME, String(at));
            e.dataTransfer.setData("text/plain", `pin:${at}`);
            e.dataTransfer.effectAllowed = "move";
            setPinDragId(id);
          },
          onDragEnd: () => setPinDragId(null),
          onDragOver: (e) => e.preventDefault(),
          onDrop: (e) => {
            e.preventDefault();
            const from = e.dataTransfer.getData("text/plain");
            setPinDragId(null);
            const fromIndex = Number(from.split(":")[1]);
            if (from.startsWith("pin:") && !Number.isNaN(fromIndex)) {
              layout.movePin(fromIndex, at);
            }
          },
        },
        onOpenMenu: (trigger: HTMLElement) => {
          setPinIconTrigger(trigger);
          pinMenu.open(id, trigger);
        },
      };
    },
    [pinnedRowEdit, state.editing, state.pinned, layout, pinPicker, pinMenu, pinDragId],
  );

  /*
   * The same bundle again, for a pin met inside a MIXED run.
   *
   * Recently visited and the stacked list draw pins and history as one
   * seamless list — a pinned row says it is pinned by carrying the mark, so
   * there is no heading between them. That reads well and it quietly cost
   * the pins their verbs: the Pinned SECTION had the grip, the nudges and the
   * kebab, and the identical row three pixels lower, in a run, had none of
   * them. Which affordances a row offers cannot depend on which list it
   * happens to be drawn in.
   *
   * Pins only, and the history keeps nothing: a row that will be gone by
   * Thursday has no order to hold and no icon worth choosing. The indices are
   * the PIN list's, not the run's, so a nudge moves the pin among pins and
   * steps over whatever recents sit between them.
   */
  /*
   * The seams around one pin inside a run that may also hold history.
   *
   * The Pinned section got its drop lines when the mode arrived; the runs
   * that draw pins and recents together never did, so in exactly the lists
   * where the drop target is ambiguous — is this landing among the pins, or
   * somewhere in the history? — there was nothing saying where it would go.
   * The seams stop at the end of the pin run, because that is where the
   * gesture stops: a pin dropped into the history has nowhere to be.
   */
  const pinRunSeams = (ids: readonly string[], i: number) => {
    const at = state.pinned.indexOf(ids[i]!);
    if (at < 0) return { before: null, after: null };
    const next = i + 1 < ids.length ? state.pinned.indexOf(ids[i + 1]!) : -1;
    return {
      before: pinSeam(at),
      // Closes the run, so a pin can be dropped last.
      after: next < 0 ? pinSeam(state.pinned.length) : null,
    };
  };

  const pinRunExtras = React.useCallback(
    (id: string) => {
      const pinEdit = pinEditFor(id);
      if (!pinEdit) return {};
      const index = state.pinned.indexOf(id);
      return {
        pinEdit,
        gripReplacesIcon: true,
        drag: {
          key: `pin:${index}`,
          onDrop: (from: string) => {
            const fromIndex = Number(from.split(":")[1]);
            if (from.startsWith("pin:") && !Number.isNaN(fromIndex)) {
              layout.movePin(fromIndex, index);
            }
          },
        },
      };
    },
    [pinEditFor, state.pinned, layout],
  );
  /*
   * In merged mode this panel is the one surface behind the nav's single list.
   *
   * The block up there shows the head of the pin list and the head of the
   * history; "View all" has to land somewhere that holds both in full, plus the
   * grips for reordering pins that the capsule's overflow used to lead to. That
   * is this panel with a Recent section added, rather than a second panel — the
   * whole argument for merging is that one list beats two, and it would not
   * survive the list having two doors to two different places.
   */
  const mergedPanel = recentsMode === "merged";
  /*
   * What this panel shows, once the two doors are two panels.
   *
   * With the directory axis ON the halves are split: View all keeps Pinned and
   * Recent, the directory keeps the catalogue, and neither carries the other's
   * sections. With it OFF there is one panel and it holds everything, which is
   * the arrangement being compared against — so the flags fall back to what
   * they were.
   */
  const split = productDirectoryRow;
  /*
   * Nothing kept, when the block that keeps it is hidden.
   *
   * Hiding Pinned/Recent from show-and-hide is a statement about the whole
   * feature, not about the sidebar alone: the panel's Pinned and Recent
   * sections ARE that block, seen larger. Leaving them standing in here would
   * mean the one place the block is fully visible is the panel you reach by a
   * row that only exists BECAUSE the block is hidden — which reads as the
   * setting having failed. So the panel becomes what the row promises: the
   * catalogue and nothing else (Sep 24, Ashwin's call).
   */
  const keptHidden = isBlockHidden(state, "recent");
  /*
   * No Pinned section above the catalogue by default (proto
   * panelPinnedSection, Ashwin, Dec 4): the sidebar's Pinned block already
   * holds every pin, scrolling past five, so the panel is All products alone.
   * The Pinned tab variant keeps its tab; the history reaches are untouched.
   */
  const dropPins =
    !panelPinnedSection &&
    !panelPinnedTab &&
    recentsReach === "none" &&
    !agencyScope;
  const showKept =
    variant === "merged" && mergedPanel && !keptHidden && !dropPins;
  /*
   * With the tree on, Recents opens ONLY recents.
   *
   * The catalogue half of this panel exists because the nav shows L1 and
   * nothing else, so something has to hold the other two levels. The tree holds
   * them, in the column this panel is floating over — so a second copy in here
   * is not a fallback, it is the same list twice on one screen, which is the
   * duplication the arrangement is an argument against. Taking it out also
   * takes the tab strip with it (`bothHalves` goes false below): with one
   * corpus there is nothing to switch between.
   *
   * The `directory` variant is left alone on purpose. Nothing opens it in this
   * mode — the standing All products row is gone from the nav — and gutting a
   * panel that is explicitly the catalogue door would leave it an empty surface
   * if anything ever did.
   */
  /*
   * ...unless the tree is told to hand it back. See
   * `ThemeState.treeRecentsAllProducts` (Sep 23).
   *
   * The duplication argument above is real and it is also not the only one.
   * The tree IS the catalogue, but it is the catalogue you have to open group
   * by group, and the tree's own field filters the column you are reading — so
   * there is no surface left where you can look a product up WITHOUT the nav
   * rearranging itself underneath you while you type. Putting the catalogue
   * back behind View all gives that surface somewhere to be, at the cost of
   * the same list existing twice on one screen. Which cost is worse is the
   * thing the axis exists to let someone look at rather than argue about.
   *
   * Nothing else changes: with the flag true this is the ordinary two-corpus
   * panel — `bothHalves` goes back on below, the tab strip returns, and the
   * All products tab carries the field it has always carried (`showSearch`,
   * via `tabbed`). Reusing that arrangement rather than bolting a second
   * catalogue onto the recents panel is the point; a copy would be a second
   * search, a second walk and a second set of rows to keep in step with a
   * surface the directory row already opens.
   */
  const showCatalogue =
    variant === "directory" ||
    // With the kept half gone there is nothing else for this panel to be, so
    // the catalogue shows whatever `split` says — otherwise the one row left
    // in the nav would open an empty surface.
    keptHidden ||
    dropPins ||
    (!split && (navArrangement !== "tree" || treeRecentsAllProducts));
  /*
   * One panel, two corpora, a switcher between them.
   *
   * With the directory row gone from the sidebar, this panel is once again the
   * only way to the catalogue — and stacking the catalogue UNDER the history,
   * as the combined panel used to, meant the tree started a scroll and a half
   * down a list whose top ten rows were a different question entirely. Tabs put
   * the two at the same altitude: the panel is "where do I go", and you pick
   * whether you are going back somewhere or looking something up.
   *
   * Pinned stays out of it, above the switcher. It is what you keep, it is
   * capped at five rows, and it is the reason most people open this panel at
   * all — tabbing it away behind a choice would hide the shortest list here
   * behind the two longest.
   */
  /*
   * Two corpora in one panel, arranged one of three ways. See
   * RECENTS_PANEL_LAYOUTS — this is the only place the axis is read, and these
   * three booleans are what the rest of the file asks instead of asking it.
   */
  /*
   * Whether this panel has a history to show at all. See RECENTS_REACHES.
   *
   * `none` takes recently-visited out of the product, and this panel is the
   * one place it is shown full size — so the tab goes with it. Pinned stays:
   * the panel is still where pins are arranged, and the half this axis
   * removes is the history, not the shortcuts.
   */
  const showHistory = recentsReach !== "none";
  /*
   * `showHistory` folded in here rather than guarded at each tab, because
   * "both halves" is exactly the question the switcher answers: with no
   * history there is one half, the body falls back to its single-column
   * arrangement — Pinned, then All products, then the tree — and nothing
   * downstream has to know why.
   */
  /*
   * Pinned | All products, opening on All products (proto panelPinnedTab,
   * Ashwin, Dec 4). Only where there is no history: the kept half is then
   * the pins alone, so the left tab is honestly called Pinned.
   */
  const pinnedTab =
    panelPinnedTab && !showHistory && showKept && showCatalogue && !agencyScope;
  const bothHalves =
    showKept && showCatalogue && !agencyScope && (showHistory || pinnedTab);
  const stacked =
    bothHalves && !pinnedTab && recentsPanelLayout === "stacked";
  const tabbed = bothHalves && !stacked;
  /*
   * Whether the pins are held out of the switcher, or fold into the list.
   *
   * The whole difference between the first two layouts. Held out, Pinned is a
   * block of its own above the tabs and "Recently visited" means only the
   * history; folded in, the tab holds one seamless run — pins first, wearing
   * the pin mark that already distinguishes them — and the divider between the
   * two has nothing left to separate.
   */
  const pinnedAboveTabs =
    tabbed && !pinnedTab && recentsPanelLayout === "pinned-first";
  const {
    panelTabPlace,
    panelTabStyle,
    panelOpenTab,
    /* The same dial the sidebar search reads — see the field below. */
    productSearchDismiss,
  } = useTheme().effective;
  /*
   * The switcher, built once and placed twice.
   *
   * `header` drops it into the title's slot and `row` leaves it where it was,
   * and those are the same two buttons in two boxes — see PANEL_TAB_PLACES.
   * Writing it out in both branches is how the two drift, which this file has
   * already been bitten by elsewhere.
   *
   * The track only exists for the segmented style: a line strip inside a
   * ringed, padded box is a control wearing two different costumes at once.
   */
  const tabStrip = (margin?: string) => (
    <div
      role="tablist"
      aria-label="What to browse"
      // Keyboard only: arrows move between the two tabs and select as they go.
      onKeyDown={(e) => {
        const next =
          e.key === "Home"
            ? "recent"
            : e.key === "End"
              ? "directory"
              : e.key === "ArrowLeft" || e.key === "ArrowRight"
                ? tab === "recent"
                  ? "directory"
                  : "recent"
                : null;
        if (!next) return;
        e.preventDefault();
        switchTab(next);
        document.getElementById(tabIdFor(next))?.focus();
      }}
      className={cn(
        "flex items-center",
        panelTabStyle === "line"
          ? "w-full gap-[14px]"
          : "w-full gap-[2px] rounded-[9px] p-[2px] shadow-[inset_0_0_0_1px_var(--nav-divider)]",
        margin,
      )}
    >
      <PanelTab
        id={tabIdFor("recent")}
        controls={tabPanelId}
        label={recentLabel}
        selected={tab === "recent"}
        onSelect={() => switchTab("recent")}
        variant={panelTabStyle}
      />
      <PanelTab
        id={tabIdFor("directory")}
        controls={tabPanelId}
        label="All products"
        selected={tab === "directory"}
        onSelect={() => switchTab("directory")}
        variant={panelTabStyle}
      />
    </div>
  );
  /** Whether the header is showing the switcher in place of the title. */
  const tabsInHeader = tabbed && panelTabPlace === "header";
  /*
   * Which half the panel opens on — see PANEL_OPEN_TABS.
   *
   * An initial value rather than an effect: the tab is this component's own
   * state from the first render, and syncing it afterwards would show one
   * frame of the wrong half every time the panel opened. Changing the axis
   * while the panel is up therefore does nothing until it is reopened, which
   * is correct — it is a question about opening.
   */
  /*
   * With the progressive flows on, View all opens on All products whatever
   * the axis says: Get started's "Find any product" step teaches View all as
   * the way to the product search, so the door has to land on it.
   * Ashwin, Nov 16.
   */
  const toursOn = useProgressiveTours();
  const openTab = toursOn || pinnedTab ? "directory" : panelOpenTab;
  const [tab, setTab] = React.useState<"recent" | "directory">(openTab);
  // The tab pattern's wiring: each tab names the body it controls, and the
  // body names the tab that is showing it.
  const tabsId = React.useId();
  const tabIdFor = (which: "recent" | "directory") => `${tabsId}-${which}`;
  const tabPanelId = `${tabsId}-panel`;
  /*
   * And reset to it on every OPEN, not just the first mount.
   *
   * The panel stays mounted between openings — `useExitTransition` holds it
   * alive through the exit animation and the shell keeps it in the tree — so
   * an initial `useState` runs once in the session and never again. Which
   * made the axis look like it worked (the first open obeyed it) and then
   * silently stop (every later open kept whichever half you left on). The
   * entering phase is the only honest signal of "this is a fresh open".
   *
   * Adjusted during render rather than in an effect, which is the pattern the
   * rest of this codebase uses for derived state — see flyout-panel's
   * `cascadeOwner`. An effect would paint one frame of the previous tab.
   */
  const [openedAs, setOpenedAs] = React.useState(phase);
  if (openedAs !== phase) {
    setOpenedAs(phase);
    if (phase === "entering" && tab !== openTab) setTab(openTab);
  }
  /**
   * Whether the stacked layout's combined list is showing all of itself.
   *
   * Capped until asked, because the whole risk of putting the catalogue
   * underneath the history is that the history pushes it off the bottom — and
   * the directory's search is the part that must not need a scroll to reach.
   */
  const [keptExpanded, setKeptExpanded] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;

  /*
   * Keyboard focus in and out.
   *
   * Opened from the keyboard, focus lands in the search field (else on the
   * selected tab). Closed, it goes back to whatever opened the panel — only
   * when the panel was being driven from the keyboard, and only if focus was
   * lost on the way. A pointer opening changes nothing.
   */
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const focusMemory = React.useRef({
    opener: null as HTMLElement | null,
    keyboard: false,
  });
  React.useEffect(() => {
    if (phase !== "entering") return;
    const from = document.activeElement as HTMLElement | null;
    if (!from || dialogRef.current?.contains(from)) return;
    focusMemory.current.opener = from;
    focusMemory.current.keyboard = from.matches(":focus-visible");
    if (!focusMemory.current.keyboard) return;
    (
      inputRef.current ??
      dialogRef.current?.querySelector<HTMLElement>(
        '[role="tab"][aria-selected="true"]',
      )
    )?.focus({ preventScroll: true });
  }, [phase]);
  React.useEffect(() => {
    const memory = focusMemory.current;
    return () => {
      if (memory.keyboard) restoreFocus(memory.opener);
    };
  }, []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      const inside =
        !!target &&
        (!!dialogRef.current?.contains(target) ||
          !!target.closest?.("[data-fly-cascade]"));
      // A text field elsewhere on the page owns its own Escape.
      if (
        !inside &&
        target?.closest?.('input, textarea, select, [contenteditable="true"]')
      )
        return;
      // A directory cascade is up: it shuts first, one level per press.
      if (document.querySelector("[data-fly-cascade]")) return;
      if (inside) focusMemory.current.keyboard = true;
      // Escape empties the field before it closes the panel. A typed query is
      // work, and taking the whole surface away with it is the wrong first
      // answer — the second Escape still closes.
      if (searching) {
        setQuery("");
        inputRef.current?.focus();
        return;
      }
      onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, searching]);

  /*
    Searching replaces the panel rather than filtering it.

    Filtering left both headings standing over one or two survivors each, so the
    structure you were reading through kept rearranging itself under the query.
    A search is a different question — "where is this" rather than "what is
    there" — and it gets its own flat answer, sub-items included. The sections
    come back intact the moment the field is empty.
  */
  const pinnedIds = state.pinned.filter(
    (id) =>
      // A pin can name an L3 row as well as a product now, so the guard asks
      // whether the id resolves to anything the nav can draw rather than
      // whether it is a product. It stayed a product check for one revision
      // after L3 became pinnable, which silently dropped those pins.
      productById(id) !== undefined ||
      childById(id) !== undefined ||
      isChromePlace(id),
  );

  // Resolved up front so the "All products" heading knows whether anything
  // is under it before it commits to rendering.
  /**
   * White-label apps, as an L1 of the directory.
   *
   * It is a row of the sidebar, so it is a place the directory has to be able
   * to explain — a catalogue that omits a row the reader can SEE in the nav is
   * a catalogue they stop trusting. Its two platforms are its L2s, exactly as
   * the panel behind the row lists them.
   *
   * Only while the apps ARE in the sidebar. Under the app-bar or avatar-menu
   * placements they are chrome hanging off the header, reachable from a glyph
   * that has nothing to do with the product tree — and a directory row for them
   * would send someone to a part of the nav that has no such row.
   */
  const appsInSidebar = getAppPlacement === "flyout" && !agencyScope;
  const appsEntry: DirectoryBranch | null = appsInSidebar
    ? {
        group: {
          id: GET_APP_FLYOUT_ID,
          label: appsRowName,
          defaultLabel: appsRowName,
          icon: Smartphone,
          productIds: [],
          custom: false,
        },
        productIds: [],
        /*
          Resolved through the store, not stated.

          These two are renameable, re-iconable, reorderable and hideable now —
          so a directory listing them from a constant would show the shipped
          pair to an account that had changed all four. The chrome registry is
          what makes `productLabelFor` answer for them at all; the panel that
          owns them is where the order and the hidden flags are set.
        */
        rows: layout
          .panelRowsFor(GET_APP_FLYOUT_ID, [
            GET_APP_ROW_IDS.mobile,
            GET_APP_ROW_IDS.desktop,
          ])
          .filter((id) => !layout.isRowHidden(id))
          .map((id) => ({
            id,
            label: layout.productLabelFor(id),
            icon: layout.productIconFor(id),
            pages: [],
          })),
      }
    : null;

  /*
   * Rows that belong to no group, drawn loose at the top (Sep 24).
   *
   * `resolveGroups` collects them into a synthetic "ungrouped" bucket, and it
   * is right to: the nav and search both need something to iterate, and a
   * heading is how the SIDEBAR says "these are top level". In a directory it
   * says the opposite. Hide Launchpad from the nav and it arrives here inside
   * a folder called "ungrouped" — which reads as a place it has been filed,
   * when the fact being reported is that it has been filed nowhere. A folder
   * named after the absence of a folder is the one label that cannot be true.
   *
   * So the bucket is unpacked here rather than upstream. The shared resolver
   * keeps its shape; this surface draws what the shape means.
   *
   * At the TOP, not the bottom, because these rows have no heading to sit
   * under: at the bottom they would read as belonging to whatever group
   * happened to be last, and at the top there is nothing above them to be
   * mistaken for a parent.
   */
  /*
   * And the rows show-and-hide took out of the nav, which land here too.
   *
   * `resolveGroups` filters `hiddenRows` out of every surface at once, which
   * is right for the nav, the rail and the flyouts — hidden means gone from
   * the places you navigate. It is wrong for this one: All products is the
   * catalogue, and a catalogue that omits what you have hidden leaves no way
   * to find it again, let alone switch it back on. Hide Launchpad and it
   * simply ceased to exist.
   *
   * So they are added back HERE rather than by loosening the shared filter,
   * which would put them back in the nav as well. They arrive loose because
   * that is what they now are: hiding a row does not move it into a group,
   * and the group it used to sit in has already dropped it.
   *
   * Not while editing, where `resolveGroups` filters nothing — the rows are
   * back in their own groups so the mode can switch them on, and adding them
   * again would list each one twice.
   */
  const hiddenIds = state.editing
    ? []
    : state.hiddenRows.filter(
        (id) => productById(id) !== undefined || isChromePlace(id),
      );

  /*
   * The unlisted pages, which are loose here always rather than only when
   * hidden (Sep 24, Ashwin).
   *
   * Launchpad is the whole of this set today. It is deliberately never a nav
   * row — the card above Recent is its entry point, which is why
   * `looseProductIds` filters it out by name — and that argument is about the
   * NAV. It does not carry to the catalogue: a directory whose job is "where
   * does this live" cannot omit a place that has a page, a breadcrumb and a
   * card pointing at it, or the one product someone is most likely to look up
   * early is the one product it cannot answer for.
   *
   * It was already appearing here once hidden, which made it worse rather
   * than better: the catalogue listed Launchpad only in the state where you
   * had just taken it away, so the only way to see it in the directory was to
   * remove it from the nav first.
   *
   * Ids that this account's tree does not resolve fall out on their own —
   * the shipped catalogue has no Launchpad product, so on that tree this
   * contributes nothing rather than a broken row.
   */
  const alwaysLooseIds = PROPOSED_UNLISTED_IDS.filter(
    (id) => productById(id) !== undefined,
  );

  /*
   * One list, no repeats.
   *
   * The three sources genuinely can overlap — an unlisted page can also be
   * hidden, and edit mode hands the groups back unfiltered — and a duplicate
   * here is not a cosmetic problem: both copies would carry the same pin and
   * the same disclosure key, so toggling one would appear to toggle the other
   * at random.
   */
  const filedIds = new Set(groups.flatMap((g) => g.productIds));
  const looseIds = [
    ...new Set([
      ...alwaysLooseIds.filter((id) => !filedIds.has(id)),
      ...hiddenIds,
      ...(groups.find((g) => g.id === UNGROUPED_ID)?.productIds ?? []),
    ]),
  ];

  /*
   * Settings last, with the apps immediately above it (Sep 24, Ashwin).
   *
   * Both are drawn out of the alphabetical-ish run of product areas because
   * neither is one. Settings is where you go to configure what the other
   * groups do, and the white-label apps are a delivery channel — they sit
   * with Settings rather than between Reporting and Commerce. It also matches
   * the sidebar, where Settings is bottom-anchored: a directory that claims
   * to explain the nav should not reorder the one row whose POSITION is part
   * of what it means.
   */
  const areaBranches = groups
    .filter((g) => g.id !== UNGROUPED_ID && g.id !== PROPOSED_SETTINGS_ID)
    .map((group) => ({ group, productIds: group.productIds }))
    .filter(({ productIds }) => productIds.length > 0);

  const settingsBranch = groups
    .filter((g) => g.id === PROPOSED_SETTINGS_ID && g.productIds.length > 0)
    .map((group) => ({ group, productIds: group.productIds }));

  const visibleGroups: DirectoryBranch[] = [
    ...areaBranches,
    ...(appsEntry ? [appsEntry] : []),
    ...settingsBranch,
  ];

  /*
   * All products shows the DEFAULT arrangement, not this account's.
   *
   * It was drawn from `groups` — the nav as edited — so a row lifted out of
   * its product appeared at the top level here too: move Workflows to L1,
   * save, open All products, and Workflows is an L1 row with Automation
   * sitting empty-handed beside it. Ashwin, Oct 21.
   *
   * That is the one thing this surface must not do. The sidebar is where
   * the account's arrangement lives and it is three inches to the left; the
   * directory's job is the opposite one — to say where a product BELONGS,
   * so somebody who cannot find Workflows in a nav that has been rearranged
   * around them can still look it up. A directory that has been rearranged
   * the same way answers the question with the question.
   *
   * `stockTreeFor` is that arrangement: the account's own products, filed
   * under their catalogue home, independent of every edit. Entitlement still
   * applies — this is the default layout OF THIS ACCOUNT, not of the
   * catalogue — so a product nobody bought is still absent.
   *
   * Labels stay the account's. The structure is what the complaint was
   * about, and a directory that renamed "Clients" back to "CRM" would be
   * unrecognisable to the person reading it.
   */
  const stock = stockTreeFor(state);
  const stockBranch = (c: (typeof stock.categories)[number]): DirectoryBranch => ({
    group: {
      id: c.id,
      label: labelForGroup(state, c.id),
      defaultLabel: c.label,
      icon: iconForGroup(state, c.id) ?? c.icon,
      productIds: c.productIds,
      custom: false,
    },
    productIds: c.productIds,
  });
  const stockGroups: DirectoryBranch[] = [
    ...stock.categories
      .filter((c) => c.id !== PROPOSED_SETTINGS_ID && c.productIds.length > 0)
      .map(stockBranch),
    ...(appsEntry ? [appsEntry] : []),
    ...stock.categories
      .filter((c) => c.id === PROPOSED_SETTINGS_ID && c.productIds.length > 0)
      .map(stockBranch),
  ];
  /*
   * Loose by the catalogue's reckoning, plus anything hidden.
   *
   * Hidden rows stay listed for the reason the directory exists at all: it
   * is how you find a product the nav is not currently showing you.
   */
  /**
   * The catalogue pruned to a query, as branches the directory can draw.
   * Ashwin, Nov 17.
   *
   * Replaces a flat list of hits, each captioned with the trail that reached
   * it. The list was not wrong — it named where a product had moved to, which
   * is the question — but it drew that answer in a shape nothing else in the
   * nav uses, so the same search looked like a different feature depending on
   * which of its three doors you came through. The tree says the same thing
   * by SHOWING the branch instead of naming it, and it is what the sidebar's
   * own search now draws. See searchTreeBranch, whose rules these mirror.
   *
   * Three cases per product, same order as there:
   *   a page matched  → keep the product, keep only the pages that matched
   *   its own label matched → keep it with every page, because the match is a
   *                     place you have arrived at and the pages are what is
   *                     there
   *   neither         → drop it
   *
   * A category survives if anything under it did, or if its own name matched —
   * in which case it keeps everything, by the same argument.
   */
  const searchedGroups = ((): {
    groups: DirectoryBranch[];
    open: Set<string>;
  } => {
    if (!searching) return { groups: [], open: new Set<string>() };
    const open = new Set<string>();
    const out: DirectoryBranch[] = [];
    for (const branch of stockGroups) {
      const entries: DirectoryEntry[] =
        branch.rows ??
        branch.productIds.map((id) => ({
          id,
          label: layout.productLabelFor(id),
          icon: layout.productIconFor(id),
          pages: childrenOfProduct(id),
        }));
      const groupHit = matchesQuery(branch.group.label, q);
      const kept: DirectoryEntry[] = [];
      for (const entry of entries) {
        if (groupHit || matchesQuery(entry.label, q)) {
          kept.push(entry);
          if (entry.pages.length > 0) open.add(entry.id);
          continue;
        }
        const pages = entry.pages.filter((page) => matchesQuery(page.label, q));
        if (pages.length === 0) continue;
        kept.push({ ...entry, pages });
        open.add(entry.id);
      }
      if (kept.length === 0) continue;
      open.add(branch.group.id);
      out.push({ ...branch, rows: kept, productIds: kept.map((e) => e.id) });
    }
    return { groups: out, open };
    /*
      Computed rather than memoised, like `hits` above it and for the same
      reason: `stockGroups` is rebuilt every render, so a memo keyed on it
      would recompute every render anyway while claiming not to.
    */
  })();

  const stockFiled = new Set(stock.categories.flatMap((c) => c.productIds));
  const stockLoose = [
    ...new Set([...stock.loose, ...hiddenIds].filter((id) => !stockFiled.has(id))),
  ];

  /*
   * Going somewhere closes the panel.
   *
   * Every other way into a product in this nav does — the flyout, the crumb
   * menus, the merged block — and a launcher that stayed open behind the page
   * it just launched would be the one surface that treats a destination as a
   * preview.
   *
   * Live in edit mode too, now that the catalogue is read-only in here: with
   * nothing in the tree to rename or drag, a click on a row can only mean
   * "take me there", and there is no second gesture left for it to fire on
   * the way to.
   */
  const openPlace = !onNavigate
    ? undefined
    : (id: string) => {
        onNavigate(id);
        onClose();
      };

  const scrollRef = React.useRef<HTMLDivElement>(null);
  useScrollEdges(scrollRef);


  /*
   * The panel takes the name of the block that opened it.
   *
   * Arriving at a panel headed "All products" from a row that said "View all"
   * under "Quick access" reads as having landed somewhere else — and the pin
   * list you came for is the second section down. The All products heading is
   * still inside, naming the part of the panel it is actually about.
   */
  /*
   * The agency panel's Recently visited tab is opt-in (proto agencyRecentTab,
   * Dec 2, 2026). Off, the panel is All products alone: no tab strip, and
   * the body is always the directory half.
   */
  const panelTitle =
    (agencyScope && mergedPanel && !agencyTabs) || pinnedTab || dropPins
      ? "All products"
      : variant === "directory"
      ? // Named for the row that opens it, as the merged half is.
        "All products"
      : mergedPanel
        ? MERGED_HEADING_LABELS[mergedHeading]
        : "All products";

  /*
   * The history the merged block is a window onto.
   *
   * Capped rather than complete: with stand-in recents this is the account's
   * product list minus its pins, so an uncapped section would repeat almost
   * everything under "All products" a few rows below. Real history would be
   * bounded by time instead, and the cap is where that bound would go.
   */
  /*
   * The agency panel is the same three sections over a different tree.
   *
   * Pinned, Recent, then everything — but resolved out of `agencyPlaces` and
   * the agency's own pin store, because the catalogue knows nothing about
   * buckets. `external` on ProductRow is what lets both use one row.
   */
  const agencyPinnedIds = agency.pinned.filter((id) => agencyPlaces[id]);
  const agencyRecentIds = mergedPanel
    ? agencyRecentPlaceIds(agency.state.order, agency.pinned).slice(
        0,
        PANEL_RECENT_ROWS,
      )
    : [];
  const agencyAllIds = agency.state.order.filter((id) => agencyPlaces[id]);
  /*
   * The agency's catalogue as a TREE, not a flat run.
   *
   * All products listed every bucket at one level, which made it a longer
   * copy of the recents tab rather than a catalogue: the agency nav has
   * L2s under most of its buckets and L3s under some of those, and none of
   * that was reachable from the panel that claims to show everything.
   *
   * Built through `rows` rather than `productIds` because the agency's
   * children are not catalogue products — they are stated in
   * `agency-config`, which is the same reason Desktop & mobile apps already
   * uses that escape hatch. A bucket with no children stays loose, drawn
   * bare above the branches, since a folder holding one destination is a
   * folder invented for the shape of the list. Ashwin, Oct 16.
   */
  const agencyBranches: DirectoryBranch[] = agencyAllIds
    .filter((id) => {
      const place = agencyPlaces[id];
      // A bucket row, and one that actually holds something.
      return place?.bucket.id === id && place.bucket.children.length > 0;
    })
    .map((id) => {
      const bucket = agencyPlaces[id]!.bucket;
      return {
        group: {
          id,
          label: agency.labelFor(id, bucket.label),
          defaultLabel: bucket.label,
          icon: bucket.icon,
          productIds: [],
          custom: false,
        },
        productIds: [],
        rows: bucket.children.map((c) => ({
          id: c.id,
          label: c.label,
          icon: c.icon ?? bucket.icon,
          pages: (c.l3 ?? []).map((g) => ({
            id: agencyL3Id(c.id, g.label),
            label: g.label,
            icon: g.icon,
          })),
        })),
      };
    });

  const agencyLooseIds = agencyAllIds.filter((id) => {
    const place = agencyPlaces[id];
    return place?.bucket.id === id && place.bucket.children.length === 0;
  });

  const agencyRow = (id: string) => {
    const place = agencyPlaces[id]!;
    return {
      label: agency.labelFor(id, place.label),
      icon: place.icon,
      pinned: agency.isPinned(id),
      onTogglePin: () => agency.togglePin(id),
    };
  };
  /** Agency search is a label match over the places, not the catalogue index. */
  const agencyHits = searching
    ? Object.keys(agencyPlaces).filter((id) =>
        agency.labelFor(id, agencyPlaces[id]!.label).toLowerCase().includes(q),
      )
    : [];

  const recentIds =
    mergedPanel && showHistory
      ? recentIdsFor(state).slice(0, PANEL_RECENT_ROWS)
      : [];

  /*
   * Search only reaches what this panel holds.
   *
   * With the directory split off, "Search products" in the kept half was
   * searching a catalogue that is no longer in the panel — so typing turned a
   * list of five pins and ten recents into a list of ninety products, most of
   * them reachable only by leaving. A field searches its own surface, or the
   * result set is an answer to a question the reader did not ask.
   *
   * The directory keeps the whole index, which is what it is for.
   */
  const keptIds = showKept ? [...pinnedIds, ...recentIds] : [];
  /**
   * The rows the visited tab lists.
   *
   * The history alone when Pinned is a block of its own above the switcher;
   * the whole combined run when it is not — which is what makes the two
   * layouts differ in the body as well as in the head.
   */
  const visitedIds = pinnedAboveTabs ? recentIds : keptIds;
  /*
   * In tabbed mode the field belongs to the TAB, not to the panel.
   *
   * A single field over a switcher would have to search both halves at once,
   * and then a hit could be in the half you are not looking at — which is the
   * one thing tabs are supposed to make impossible. So Recents searches the
   * history and the directory searches the catalogue, and switching tabs
   * empties the field rather than carrying a query across to a corpus it was
   * never asked about.
   */
  const hits = !searching
    ? []
    : tabbed
      ? tab === "recent"
        ? /*
             Filtered from the recents list itself, not walked out of the
             catalogue and filtered down to it.
 
             The walk is what gives a directory hit its "in Contacts" trail, and
             it visits every product and every page to do it — so scoping it to
             the history meant the corpus was right but the reach was the whole
             tree, and a page you have never opened could still surface because
             its PARENT was recent. Recents is a flat list of rows you can see;
             searching it is that list, minus what does not match.
           */
          visitedIds
            .filter((id) => layout.productLabelFor(id).toLowerCase().includes(q))
            .map((id) => ({ id, context: "", rank: 0 }))
        : searchHits(layout, groups, q)
      : showKept && !showCatalogue
        ? searchHits(layout, groups, q, new Set(keptIds))
        : searchHits(layout, groups, q);

  // The result count, said once typing settles.
  const resultCount = !searching
    ? null
    : mergedPanel && agencyScope
      ? agencyHits.length
      : hits.length;
  React.useEffect(() => {
    if (resultCount === null) return;
    const t = window.setTimeout(
      () =>
        announce(
          resultCount === 0
            ? "No products match"
            : `${resultCount} ${resultCount === 1 ? "product" : "products"}`,
        ),
      400,
    );
    return () => window.clearTimeout(t);
  }, [q, resultCount]);

  /*
   * The field follows the errand, not just the contents.
   *
   * Reached from "View all" this panel is the merged block's own surface: a pin
   * list and a bounded history, short enough to read, where a field promises a
   * corpus that is one section further down. Reached from All products it
   * IS that corpus — every product the account owns — and a list that long
   * without a query is just a scroll.
   *
   * So the directory always carries it, whatever the merged-panel axis says:
   * that axis is a question about the recents surface, and it was silently
   * answering for the catalogue too.
   */
  /*
   * Recently visited carries no field; All products does.
   *
   * The two halves are not the same size. The history is a bounded list you
   * read — the pins above it and a capped run of rows, all of it on screen —
   * and a search box over something you can already see is a control with
   * nothing to do. The catalogue is ninety rows and a query is the only
   * sensible way in. So the field belongs to one tab and not the other, which
   * also stops it reading as the PANEL's search and promising both corpora.
   */
  const searchableTab = !tabbed || tab === "directory";
  const showSearch =
    !stacked &&
    searchableTab &&
    (tabbed || variant === "directory" || !mergedPanel || mergedPanelSearch);

  /**
   * What the field promises, which has to be what it delivers.
   *
   * "Search products" over a panel holding pins and history is a promise about
   * a corpus that is one panel away — see `hits`.
   */
  const recentLabel = pinnedTab
    ? "Pinned"
    : PANEL_RECENT_HEADING_LABELS[panelRecentHeading];
  const searchScopeLabel =
    // Tabbed, the only tab with a field is All products — see `searchableTab`.
    tabbed || stacked
      ? "Search products"
      : showKept && !showCatalogue
        ? "Search pinned and recent"
        : "Search products";

  const switchTab = (next: "recent" | "directory") => {
    setTab(next);
    setQuery("");
  };

  /*
   * Pinned, as a value rather than inline JSX: it is drawn in two places now —
   * in the scrolling list when the panel is one stack, and above the switcher
   * when it is tabbed — and two copies would be two things to keep in step.
   */
  const pinnedSection = !showKept ? null : pinnedIds.length > 0 ? (
    <>
      <SectionHeading count={state.pinned.length}>Pinned</SectionHeading>
      {agencyScope ? <PinnedScopeNote /> : null}
      {pinnedIds.map((id, drawn) => {
        const index = state.pinned.indexOf(id);
        return (
          <React.Fragment key={`pin-slot-${id}`}>
          {pinSeam(drawn)}
          <ProductRow
            key={`pin-${id}`}
            productId={id}
            gripReplacesIcon
            {...(() => {
              const pinEdit = pinEditFor(id);
              return pinEdit ? { pinEdit } : {};
            })()}
            drag={{
              key: `pin:${index}`,
              onDrop: (from) => {
                const fromIndex = Number(from.split(":")[1]);
                if (!Number.isNaN(fromIndex)) layout.movePin(fromIndex, index);
              },
            }}
          />
          </React.Fragment>
        );
      })}
      {/* Closes the run, so a pin can be dropped last. */}
      {pinSeam(pinnedIds.length)}
    </>
  ) : state.pinned.length === 0 ? (
    // Only when there are genuinely none — a filter that hides them all
    // is not an empty pin list, so it drops the section instead.
    <>
      <SectionHeading>Pinned</SectionHeading>
      {agencyScope ? <PinnedScopeNote /> : null}
      <p className="w-full px-[2px] pb-[4px] text-[12.5px] leading-[17px] text-nav-fg-subtle">
        No pinned items yet. Pin anything below and it appears at the top of the
        nav.
      </p>
    </>
  ) : null;

  return (
    <>
      <button
        type="button"
        aria-label="Close all products"
        tabIndex={-1}
        onClick={onClose}
        style={{ left: offsetLeft }}
        className="absolute top-0 right-0 bottom-0 z-30 cursor-default"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-label={panelTitle}
        onKeyDown={() => {
          focusMemory.current.keyboard = true;
        }}
        data-nav-theme={theme}
        data-cursor="menu"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        style={{
          left: offsetLeft,
          // The shift is 0 except under a full-width banner, which
          // butts against the content below it — see --shell-top-shift
          // in globals.css. A var rather than a number because whether
          // a banner is showing is the banner's own state.
          top: `calc(${offsetTop}px + var(--shell-top-shift, 0px))`,
        }}
        className={cn(
          // Header and filter pinned, list scrolling, "New group" pinned at the
          // bottom — same reasoning as the flyout panel: on a short screen the
          // whole thing scrolled and the create affordance went with it.
          "absolute z-40 flex w-[var(--fly-w)] flex-col items-start overflow-hidden pt-[14px] pb-[16px]",
          // Square against the plane — see the L2 panel's note.
          navOnPlane ? null : "rounded-r-[var(--shell-canvas-radius)]",
          // Same rule as the L2 panel's — see the note there.
          navOnPlane ? "bottom-0 bg-pg" : "bottom-[var(--shell-canvas-gap)] bg-nav",
          /*
            The same box the L2 panels are, and for the same reasons.
            
            This one ran the full page height with no radius and an 8px drop
            shadow spilling LEFT over the nav — so beside a flyout it read as a
            different KIND of surface: taller, squarer, and tinted by its own
            shadow even though both are `bg-nav`. That was the "background looks
            off" — not the fill, the shadow lying on top of it.
            
            Inset top and bottom to the canvas gap, right corners rounded, and
            three hairlines instead of the shadow. Nothing on the left: the
            pointer travels from a nav row into this panel, and a border there
            would stack against the nav card's own into a 2px seam.
          */
          // On the plane: a left edge, because the nav no longer has a right
          // one for the seam to borrow. See the L2 panel's note.
          navOnPlane
            ? "shadow-[inset_1px_0_0_0_var(--fly-border),inset_-1px_0_0_0_var(--fly-border)]"
            : "shadow-[inset_0_1px_0_0_var(--fly-border),inset_-1px_0_0_0_var(--fly-border),inset_0_-1px_0_0_var(--fly-border)]",
          phase === "entering" ? "motion-panel-in" : "motion-panel-out",
        )}
      >
        <div className="flex w-full shrink-0 items-center justify-between px-[16px] pb-[4px]">
          {/*
            The switcher stands in for the title, or the title stands alone.

            Not both: at 272px a title, two tabs and a close is three things
            fighting for one row, and the tabs already name the panel better
            than the title does — "Recently visited" says what you are looking
            at, where "Recents" says it again one line up. See
            PANEL_TAB_PLACES. Ashwin, Oct 5.
          */}
          {tabsInHeader ? (
            <div className="flex min-w-0 flex-1 items-center">{tabStrip()}</div>
          ) : (
            <h2 className="text-[15px] leading-[normal] font-semibold whitespace-nowrap text-nav-fg">
              {panelTitle}
            </h2>
          )}
          <div className="flex items-center gap-[6px]">
            {/*
              The grouping chip is gone (Sep 9).

              It named the active grouping mode — "Proposed", "Areas", "Custom"
              — which is a fact about the prototype's axes rather than about
              anything on screen. A reviewer read it as a label on the panel's
              CONTENTS and asked what a proposed pin was. The panel lists the
              same groups the nav does; if they change, the nav changed with
              them, and that is where the answer belongs.
            */}
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="motion-tap flex size-[22px] shrink-0 items-center justify-center rounded-[6px] text-nav-fg-subtle hover:rotate-90 hover:bg-nav-hover hover:text-nav-fg-muted"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/*
          Same index the spotlight uses, so typing here and there agree.

          Switchable in merged mode only, where this panel is the block's own
          surface rather than the product launcher: whether a nav panel should
          also be a place you query is the open question there, and it is not
          one anywhere else.
        */}
        {/*
          The field's own 2px on top of the header's 4px, plus the 2px the
          header row's centring leaves under the title — 8px to the title.
          
          On the field rather than the header because the header's padding is
          shared with the no-search case, where it is part of the 20px that puts
          the first section heading clear of the title. Widening it there would
          have moved both at once; this keeps the two independently tunable.
        */}
        {/*
          Pinned and the switcher sit ABOVE the scroll, not in it.

          The field belongs to the tab it searches, so it has to be below the
          switcher; and a switcher that scrolls away leaves a filtered list with
          nothing on screen saying which half you are filtering. Pinned comes up
          here with them because it is capped at five rows — a bounded block can
          hold the head of the panel, where an unbounded one could not.
        */}
        {tabbed ? (
          <div className="flex w-full shrink-0 flex-col px-[14px]">
            {pinnedAboveTabs ? (
              <>
            <div className="flex w-full flex-col gap-[var(--t-nav-space,2px)]">
              {pinnedSection}
            </div>
            {/*
              A rule, because the switcher is not a third thing in the pin list.

              Butted straight against the last pinned row it read as another
              row — same width, same inset, 12px of air doing all the work of
              saying "this governs what comes BELOW, not what is above". The
              rule is the same one SectionHeading draws between sections, which
              is what this boundary actually is.
            */}
            <div
              aria-hidden="true"
              className="mt-[14px] h-px w-full bg-[var(--nav-divider)]"
            />
              </>
            ) : null}
            {/*
              Nothing here once the header has the switcher — but the block
              itself stays, because the pinned rows above are its other job
              and they do not move. The rule stays with them: it still says
              "this governs what comes below", which is now the field and the
              list rather than the tabs. Ashwin settled the order on Oct 5.
            */}
            {tabsInHeader
              ? null
              : tabStrip(pinnedAboveTabs ? "mt-[14px]" : "mt-[2px]")}
          </div>
        ) : null}

        {showSearch ? (
        <div
          className={cn(
            /*
              The All accounts field's treatment, at this panel's own height.

              It was `--nav-divider` with no focus state at all: the ring you
              get when you click into it is what tells you the keystrokes are
              going HERE rather than into the list behind it, and this field
              had nothing. The accounts directory has carried the brand ring
              since it shipped, and these are the same control in two panels —
              a search over a list, docked under a switcher. Ashwin, Oct 6.

              32px, with the sidebar's field and every dismiss beside it.
              Ashwin, Nov 16 — the search is one control wherever you reach
              it, so it carries one height, and the surface it is docked in
              does not get a vote.

              What this replaces was an optical argument: 36 against the
              directory's 34, on the grounds that a 14px gutter makes a field
              read shorter than the same field in an 8px one. That effect is
              real but small, and it was buying local rightness at the cost
              of three numbers for one control.
            */
            "motion-tap mx-[14px] flex h-[32px] w-[calc(100%-28px)] shrink-0 items-center gap-[8px] rounded-[9px] px-[9px] shadow-[inset_0_0_0_1px_var(--fly-border)] focus-within:shadow-[inset_0_0_0_1.5px_var(--brand)]",
            /*
              2px under a HEADER, 10px under the switcher.

              The tight figure is for a field following the panel title, where
              the two are one block. Under the switcher they are two controls —
              a choice, then a query about what was chosen — and at 2px the
              pair fused into one stacked widget with no reading of which
              governs which.
            */
            tabbed ? "mt-[10px]" : "mt-[2px]",
          )}
        >
          <Search size={15} aria-hidden="true" className="shrink-0 text-nav-fg-subtle" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchScopeLabel}
            aria-label={searchScopeLabel}
            className="min-w-0 flex-1 bg-transparent text-[13px] leading-[normal] text-nav-fg placeholder:text-nav-fg-subtle focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {/*
            The way back out. Escape does the same thing, but the panel opens
            under the pointer and stays there — a keyboard-only exit from a
            state this visible is not an exit most people will find.
          */}
          {searching ? (
            <button
              type="button"
              aria-label="Clear search"
              title="Clear search"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="motion-tap flex size-[20px] shrink-0 items-center justify-center rounded-[6px] text-nav-fg-subtle hover:bg-nav-hover hover:text-nav-fg"
            >
              <X size={14} aria-hidden="true" />
            </button>
          ) : null}
        </div>
        ) : null}

        <div
          data-scroll-shell=""
          className="relative flex min-h-0 w-full flex-1 flex-col"
        >
          <div aria-hidden="true" data-scroll-fade="top" />
          <div
            ref={scrollRef}
            id={tabPanelId}
            {...(tabbed
              ? { role: "tabpanel", "aria-labelledby": tabIdFor(tab) }
              : {})}
            data-scroll-region=""
            /*
              The nav's own row spacing, not a list spacing of its own.

              10px between every child made a column of 38px rows read as a
              settings page: the rows are the same rows the nav draws, at the
              same height, and putting four times the nav's gap between them
              broke the one thing that made the panel feel like a continuation
              of the list rather than a different surface. The headings pay for
              their own air instead — see SectionHeading — which is also how
              the nav does it.
            */
            className={cn(
              /*
                14 on the left, 4 on the right — and that IS symmetric.

                `scrollbar-gutter: stable` reserves `--nav-scroll-gutter`
                (10px) inside this element and outside its content box, so the
                list growing never reflows the rows. That strip already reads
                as right padding, and `px-[14px]` paid 14px of real padding on
                top of it: 24 on the right against 14 on the left, while the
                inspector reports "14" for both. Ashwin measured it on Oct 5.
                4 + the 10px strip is the 14 the left has.

                The nav's own region solves this by taking `pl` alone (see
                left-nav), which works there only because its inset happens to
                equal the gutter. 14 does not, so it is made up rather than
                dropped.
              */
              "flex w-full flex-1 flex-col items-start overflow-y-auto pl-[14px] pr-[4px]",
              "gap-[var(--t-nav-space,2px)]",
              /*
                The top padding belongs to whatever is directly above the list.
                
                10px separates the first row from the search field. With no
                field and no switcher the same 10px stacks under the header's
                own 4px and the first heading's 6px, leaving 20px of nothing
                between "Recents" and "Pinned" — air paying for something that
                is not there, so that case takes 2px and lets the heading pay
                for its own space, as it does in the nav.

                The switcher wants the field's figure, not the heading's
                (Sep 16). On the Recently visited tab there is no field, so the
                list was butted against the tab strip at 2px and the rows read
                as the tabs' own contents — a menu hanging off the control
                rather than the tab's PAGE. Same 10px the field gets under the
                same switcher: the gap belongs to the boundary, not to which
                control happens to be sitting on it.
              */
              showSearch || tabbed ? "pt-[10px]" : "pt-[2px]",
            )}
          >
        {mergedPanel && agencyScope ? (
          <AgencyPanelBody
            searching={searching}
            query={query}
            hitIds={agencyHits}
            pinnedIds={agencyPinnedIds}
            recentIds={agencyRecentIds}
            rowFor={agencyRow}
            onMovePin={agency.movePin}
            /*
              The same two halves the sub-account panel offers, and the same
              switcher between them.

              The agency panel used to be one scroll: Pinned, then Recently
              visited, then All areas, stacked. That is the arrangement the
              tabs replaced everywhere else — reading past ten history rows
              to reach a catalogue is the thing tabs were introduced to
              stop, and the agency's list is no shorter than a
              sub-account's. Ashwin, Oct 16.

              The strip is built by the parent and handed down rather than
              rebuilt here: one switcher, drawn in two bodies, so the two
              cannot drift in style or in which tab is live.
            */
            tab={agencyTabs ? tab : "directory"}
            tabStrip={agencyTabs ? tabStrip("mt-[2px]") : null}
            branches={agencyBranches}
            looseIds={agencyLooseIds}
            theme={theme}
          />
        ) : tabbed ? (
          /*
            Only the tab's own body scrolls — pinned, the switcher and the
            field are the panel's head. Each half answers its own query, and
            neither carries a heading: the selected tab is the heading.
          */
              searching ? (
                /*
                  The catalogue answers as a TREE; the history answers as a
                  list. Ashwin, Nov 17.

                  Not an inconsistency — the two tabs are different corpora.
                  Recently visited IS a flat list of rows you can see, so
                  filtering it leaves a flat list. All products is a tree, and
                  a reader who cannot find a product because it was reshuffled
                  needs to be shown the branch it moved into, not told its
                  name. See `searchedGroups`.
                */
                tab !== "recent" ? (
                  searchedGroups.groups.length > 0 ? (
                    <DirectoryTree
                      groups={searchedGroups.groups}
                      theme={theme}
                      disclosure="inline"
                      forceOpen={searchedGroups.open}
                      {...(openPlace ? { onOpen: openPlace } : {})}
                    />
                  ) : (
                    <p className="w-full px-[2px] pt-[6px] pb-[10px] text-[13px] leading-[18px] text-nav-fg-subtle">
                      No products match “{query}”
                    </p>
                  )
                ) : hits.length > 0 ? (
                  hits.map((hit) => (
                    <SearchRow
                      key={hit.id}
                      productId={hit.id}
                      context={hit.context}
                      {...(openPlace
                        ? { onOpen: () => openPlace(hit.id) }
                        : {})}
                    />
                  ))
                ) : (
                  <p className="w-full px-[2px] pt-[6px] pb-[10px] text-[13px] leading-[18px] text-nav-fg-subtle">
                    {tab === "recent"
                      ? `Nothing in ${recentLabel.toLowerCase()} matches “${query}”`
                      : `No products match “${query}”`}
                  </p>
                )
              ) : tab === "recent" ? (
                visitedIds.length > 0 ? (
                  /*
                One seamless run, pins first.

                No heading between the two and no divider: a pinned row already
                says it is pinned — it carries the mark — so a heading would be
                labelling what the rows label themselves, and the reader would
                be reading a structure instead of a list.
              */
                  visitedIds.map((id, i) => {
                    const seams = pinRunSeams(visitedIds, i);
                    return (
                      <React.Fragment key={`visited-slot-${id}`}>
                        {seams.before}
                        <ProductRow
                          productId={id}
                          {...pinRunExtras(id)}
                          {...(openPlace
                            ? { onOpen: () => openPlace(id) }
                            : {})}
                        />
                        {seams.after}
                      </React.Fragment>
                    );
                  })
                ) : (
                  <p className="w-full px-[2px] pt-[6px] pb-[10px] text-[13px] leading-[18px] text-nav-fg-subtle">
                    {pinnedTab
                      ? "Nothing pinned yet. Pin a product to keep it here."
                      : "Nothing here yet. Products you open show up in this list."}
                  </p>
                )
              ) : (
                /*
              Inline, always, in this arrangement.

              The cascade hangs a panel off a panel that is itself hanging off
              the nav — three surfaces deep, with the third covering the second
              — and the directory's whole job is to SHOW the nesting. Reached
              from its own standing row that trade was arguable; reached from a
              tab inside the recents panel it is not.

              And in edit mode too, now. This tab used to swap in the flat
              manage list, which was the most visible place the mode changed
              the map: the tabs stay, the heading stays, the search stays, and
              the one thing underneath them turns into something else.
            */
                <DirectoryTree
                  groups={stockGroups}
                  theme={theme}
                  disclosure="inline"
                  {...(openPlace ? { onOpen: openPlace } : {})}
                  loose={stockLoose}
                />
              )
            ) : stacked ? (
              /*
            One scroll, two sections, and the query belongs to the second.

            The combined list is short and unsearched — it is what you have
            been to, and you are reading it rather than looking something up.
            The directory is ninety rows and carries its own field, placed with
            the section it searches rather than at the head of a panel where it
            would have promised to search both.
          */
              <>
                {(keptExpanded
                  ? keptIds
                  : keptIds.slice(0, STACKED_KEPT_ROWS)
                ).map((id, i, shown) => {
                  const seams = pinRunSeams(shown, i);
                  return (
                    <React.Fragment key={`kept-slot-${id}`}>
                      {seams.before}
                      <ProductRow
                        productId={id}
                        {...pinRunExtras(id)}
                        {...(openPlace ? { onOpen: () => openPlace(id) } : {})}
                      />
                      {seams.after}
                    </React.Fragment>
                  );
                })}
                {keptIds.length > STACKED_KEPT_ROWS ? (
                  <button
                    type="button"
                    onClick={() => setKeptExpanded((open) => !open)}
                    className="motion-tap flex h-[30px] w-full shrink-0 items-center rounded-[7px] px-[8px] text-left text-[13px] leading-none font-medium text-nav-fg-muted hover:bg-nav-hover hover:text-nav-fg"
                  >
                    {keptExpanded ? "Show less" : `View all ${keptIds.length}`}
                  </button>
                ) : null}

                <SectionHeading divider>All products</SectionHeading>
                {/*
                  The panel's own field, now carrying the same two controls
                  the sidebar's does. Ashwin, Nov 16.
                  
                  It had neither: no X to empty the query and no way back to
                  the tree except deleting what you typed a character at a
                  time. The sidebar search grew both, and leaving this one
                  behind would have made the SAME search over the SAME
                  catalogue behave differently depending on which surface you
                  reached it from. `productSearchDismiss` drives both, so the
                  dial moves them together.
                */}
                <div className="mt-[2px] mb-[6px] flex w-full shrink-0 items-center gap-[8px]">
                  <div className="motion-tap flex h-[32px] min-w-0 flex-1 items-center gap-[8px] rounded-[9px] px-[9px] shadow-[inset_0_0_0_1px_var(--nav-field-border)] focus-within:shadow-[inset_0_0_0_1.5px_var(--brand)]">
                    <Search
                      size={15}
                      aria-hidden="true"
                      className="shrink-0 text-nav-fg-subtle"
                    />
                    <input
                      ref={inputRef}
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      /*
                        One press clears; a second is left to the panel,
                        which closes on Escape like every other overlay.
                        Same two stages the sidebar's field has — see the
                        note there — reached by letting the second press
                        through rather than by handling it here.
                      */
                      onKeyDown={(e) => {
                        if (e.key !== "Escape" || !query) return;
                        e.preventDefault();
                        e.stopPropagation();
                        setQuery("");
                      }}
                      placeholder="Search products"
                      aria-label="Search products"
                      className="min-w-0 flex-1 bg-transparent text-[13px] leading-[normal] text-nav-fg placeholder:text-nav-fg-subtle focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                    />
                    {query.length > 0 ? (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => setQuery("")}
                        className="motion-tap flex size-[18px] shrink-0 items-center justify-center rounded-full text-nav-fg-subtle hover:bg-nav-hover hover:text-nav-fg active:scale-95"
                      >
                        <X size={13} aria-hidden="true" />
                      </button>
                    ) : null}
                    {productSearchDismiss === "esc" && query.length > 0 ? (
                      <span
                        aria-hidden="true"
                        className="shrink-0 rounded-[4px] px-[5px] py-[2px] text-[10.5px] leading-none font-medium text-nav-fg-subtle shadow-[inset_0_0_0_1px_var(--fly-border)]"
                      >
                        esc
                      </span>
                    ) : null}
                  </div>
                  {/*
                    Beside the field, and only once there is a search to end.
                    Standing there over an empty field it would be a control
                    that undoes nothing — the panel has its own close.
                  */}
                  {query.length > 0 && productSearchDismiss !== "esc" ? (
                    productSearchDismiss === "cancel" ? (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        className="motion-tap h-[32px] shrink-0 rounded-[9px] px-[12px] text-[13px] leading-none font-medium text-nav-fg-subtle shadow-[inset_0_0_0_1px_var(--nav-field-border)] hover:bg-nav-hover hover:text-nav-fg active:scale-[0.98]"
                      >
                        Cancel
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label="Close search"
                        title="Close search"
                        onClick={() => setQuery("")}
                        className="motion-tap flex size-[32px] shrink-0 items-center justify-center rounded-[9px] text-nav-fg-subtle shadow-[inset_0_0_0_1px_var(--nav-field-border)] hover:bg-nav-hover hover:text-nav-fg active:scale-[0.98]"
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    )
                  ) : null}
                </div>
                {searching ? (
                  hits.length > 0 ? (
                    /* The same tree the tabbed half draws. */
                    <DirectoryTree
                      groups={searchedGroups.groups}
                      theme={theme}
                      disclosure="inline"
                      forceOpen={searchedGroups.open}
                      {...(openPlace ? { onOpen: openPlace } : {})}
                    />
                  ) : (
                    <p className="w-full px-[2px] pt-[6px] pb-[10px] text-[13px] leading-[18px] text-nav-fg-subtle">
                      No products match “{query}”
                    </p>
                  )
                ) : (
                  <DirectoryTree
                    groups={stockGroups}
                    theme={theme}
                    {...(openPlace ? { onOpen: openPlace } : {})}
                    loose={stockLoose}
                  />
                )}
              </>
            ) : searching ? (
              searchedGroups.groups.length > 0 ? (
                /* The same tree again — one shape for one search. */
                <DirectoryTree
                  groups={searchedGroups.groups}
                  theme={theme}
                  disclosure="inline"
                  forceOpen={searchedGroups.open}
                  {...(openPlace ? { onOpen: openPlace } : {})}
                />
              ) : (
                <p className="w-full px-[2px] pt-[6px] pb-[10px] text-[13px] leading-[18px] text-nav-fg-subtle">
                  No products match “{query}”
                </p>
              )
            ) : (
              <>
                {showKept && pinnedIds.length > 0 ? (
                  <>
                    <SectionHeading count={state.pinned.length}>
                      Pinned
                    </SectionHeading>
                    {agencyScope ? <PinnedScopeNote /> : null}
                    {pinnedIds.map((id, i) => {
                      const index = state.pinned.indexOf(id);
                      // The kebab, in edit mode — this section had the grip
                      // and the nudges since before the mode existed, and was
                      // the one Pinned list that never grew the verbs behind
                      // it. See pinRunExtras.
                      const pinEdit = pinEditFor(id);
                      const seams = pinRunSeams(pinnedIds, i);
                      return (
                        <React.Fragment key={`pin-slot-${id}`}>
                        {seams.before}
                        <ProductRow
                          productId={id}
                          {...(pinEdit ? { pinEdit } : {})}
                          {...(openPlace
                            ? { onOpen: () => openPlace(id) }
                            : {})}
                          gripReplacesIcon
                          drag={{
                            key: `pin:${index}`,
                            onDrop: (from) => {
                              const fromIndex = Number(from.split(":")[1]);
                              if (!Number.isNaN(fromIndex))
                                layout.movePin(fromIndex, index);
                            },
                          }}
                        />
                        {seams.after}
                        </React.Fragment>
                      );
                    })}
                  </>
                ) : showKept && state.pinned.length === 0 ? (
                  // Only when there are genuinely none — a filter that hides them all
                  // is not an empty pin list, so it drops the section instead.
                  <>
                    <SectionHeading>Pinned</SectionHeading>
                    {agencyScope ? <PinnedScopeNote /> : null}
                    <p className="w-full px-[2px] pb-[4px] text-[12.5px] leading-[17px] text-nav-fg-subtle">
                      No pinned items yet. Pin anything below and it appears at
                      the top of the nav.
                    </p>
                  </>
                ) : null}

          {/*
            Recent, in the same order and from the same derivation as the nav
            block — see recentIdsFor. Read-only rows: there is no arranging a
            history, which is the one real difference between this section and
            the pin list above it, and the reason the grips stay up there.
          */}
                {showKept && recentIds.length > 0 ? (
                  <>
                    <SectionHeading divider count={recentIds.length}>
                      {PANEL_RECENT_HEADING_LABELS[panelRecentHeading]}
                    </SectionHeading>
                    {recentIds.map((id) => (
                      <ProductRow
                        key={`recent-${id}`}
                        productId={id}
                        {...(openPlace ? { onOpen: () => openPlace(id) } : {})}
                      />
                    ))}
                  </>
                ) : null}

          {/*
            All products, and only where it is naming something.

            The heading names a SECTION, so it goes when there is only one.
            It earns its place while Pinned and Recent are above it: three
            runs of rows need three names, and "All products" is what says the
            third one is the catalogue rather than more history. With the kept
            half gone — the standing All products row, or Recents switched
            off — the panel holds exactly one thing, the title bar already
            says what it is, and the heading repeats that word a few pixels
            below itself with a rule between them. Ashwin, Sep 24.
          */}
          {showKept &&
          showCatalogue &&
          (visibleGroups.length > 0 || looseIds.length > 0) ? (
            <SectionHeading divider>All products</SectionHeading>
          ) : null}

          {/*
            A tree to walk, unless the nav is being edited.

            Browsing and arranging are different jobs and they wanted different
            rows: the tree answers "where does this live", which is what a
            directory is for and what a flat list of ninety rows could not do.
            The flat list is the manage surface — grips, nudges, renames, icons
            — so it comes back while the mode that uses those is open, rather
            than the mode losing the only place it could do that work.
          */}
                {showCatalogue ? (
                  <DirectoryTree
                    groups={stockGroups}
                    theme={theme}
                    {...(openPlace ? { onOpen: openPlace } : {})}
                    loose={stockLoose}
                  />
                ) : null}
              </>
            )}
          </div>
          <div aria-hidden="true" data-scroll-fade="bottom" />
        </div>

        {/*
          No "New group" here any more (Sep 24).

          The footer was the last editing affordance left in this panel, and
          it outlived its neighbours: with the rows read-only there is no
          dragging, so a group created here would be a shelf with no way to
          put anything on it. Group structure is arranged in the nav itself,
          where the rows can actually be moved.
        */}
      </div>

      {/*
        The picker and the table, portalled out of the panel.

        Both have to escape it: the panel scrolls its contents, so a popover
        positioned inside it is clipped by the first row that goes past the
        fold — the same reason the icon picker is portalled in the nav.
      */}
      {pinPicker.targetId && pinPicker.anchor ? (
        <IconPicker
          anchor={pinPicker.anchor}
          selected={state.icons[pinPicker.targetId]}
          onPick={(name) => layout.setIcon(pinPicker.targetId!, name)}
          {...(layout.hasIconOverride(pinPicker.targetId)
            ? { onReset: () => layout.resetIcon(pinPicker.targetId!) }
            : {})}
          onClose={pinPicker.close}
        />
      ) : null}
      {pinMenu.openId && pinMenu.anchor ? (
        <RowMenu
          anchor={pinMenu.anchor}
          title={layout.productLabelFor(pinMenu.openId)}
          actions={pinMenuActionsFor(pinMenu.openId)}
          onClose={pinMenu.close}
        />
      ) : null}
      {shortcutsOpen && shortcuts.editable ? (
        <ShortcutModal
          rows={(agencyScope ? agencyPinnedIds : state.pinned).map((id) => {
            const place = agencyScope ? agencyPlaces[id] : undefined;
            return {
              id,
              label: place ? agency.labelFor(id, place.label) : layout.productLabelFor(id),
              ...(place ? { icon: place.icon } : { icon: glyphFor(state, id).icon }),
            };
          })}
          onClose={() => setShortcutsOpen(false)}
        />
      ) : null}
    </>
  );
}

interface SearchHit {
  id: string;
  /** Where it lives: the group for a product, the product for a sub-item. */
  context: string;
  /** 0 when the label opens with the query, 1 when it merely contains it. */
  rank: number;
}

/**
 * Everything the query names, flat — products and the sub-places inside them.
 *
 * Sub-items are in because the panel is the only place that lists them all, and
 * a search that can find Contacts but not Smart Lists sends you hunting through
 * a product you already named. They pin like anything else, so a result row
 * needs no special case beyond the line saying where it came from.
 *
 * Order: prefix matches first, and the catalogue's own order within each rank.
 * `sort` is stable, so results settle rather than reshuffling as you type.
 */
function searchHits(
  layout: ReturnType<typeof useNavLayout>,
  groups: ResolvedGroup[],
  q: string,
  /**
   * The ids this search may return, when the panel holds a subset.
   *
   * The walk still covers the whole tree — that is what gives every hit its
   * "in Contacts" trail — and this filters what comes back out of it. Absent,
   * everything is fair game, which is the directory's case.
   */
  only?: ReadonlySet<string>,
): SearchHit[] {
  const hits: SearchHit[] = [];
  // A product can sit in one group and a child under one parent, but the
  // proposed IA files some ids twice — one row each, not two.
  const seen = new Set<string>();

  const add = (id: string, context: string) => {
    if (seen.has(id)) return;
    if (only && !only.has(id)) return;
    const at = layout.productLabelFor(id).toLowerCase().indexOf(q);
    if (at === -1) return;
    seen.add(id);
    hits.push({ id, context, rank: at === 0 ? 0 : 1 });
  };

  const walk = (kids: readonly CatalogueChild[], trail: string[]) => {
    for (const child of kids) {
      add(child.id, trail.join(" · "));
      // `tabs` means this row's children are views on its page rather than
      // places of their own. They never appear in a flyout, so they never
      // appear here either — the rule the whole nav is built on.
      if (child.children?.length && !child.tabs) {
        walk(child.children, [...trail, layout.productLabelFor(child.id)]);
      }
    }
  };

  for (const group of groups) {
    for (const id of group.productIds) {
      add(id, group.label);
      const product = productById(id);
      if (product?.children?.length && !product.tabs) {
        walk(product.children, [layout.productLabelFor(id)]);
      }
    }
  }

  return hits.sort((a, b) => a.rank - b.rank);
}

/**
 * One search result: what it is, where it lives, and whether it is pinned.
 *
 * Deliberately not `ProductRow`. A result has no position to nudge — the list
 * is the query's order, not the nav's — and renaming a product you have only
 * just found, from a list that disappears when you clear the field, is an edit
 * made somewhere you cannot see its effect. Pinning is the one thing that still
 * makes sense here, and it is the reason most people search this panel at all.
 */
function SearchRow({
  productId,
  context,
  onOpen,
}: {
  productId: string;
  context: string;
  /** Goes to the result. Absent while editing — see `openPlace`. */
  onOpen?: () => void;
}) {
  const layout = useNavLayout();
  const icon = layout.productIconFor(productId);
  // The base name, not the qualified one: this row already carries a line
  // saying where it lives, and "Opportunities › Settings" over "Opportunities"
  // is the same fact printed twice.
  const label = layout.productBaseLabelFor(productId);
  const { ref: labelRef, hostRef } =
    useTruncationTitle<HTMLSpanElement>(label);

  const stack = (
    <>
      <span
        ref={labelRef}
        className="truncate text-[14px] leading-[18px] text-nav-fg"
      >
        {label}
      </span>
      {context ? (
        <span className="truncate text-[12px] leading-[16px] text-nav-fg-subtle">
          {context}
        </span>
      ) : null}
    </>
  );

  return (
    <div
      ref={hostRef}
      className={cn(
        // Same geometry as ProductRow, pin column included, so a result and a
        // list row are recognisably the same object.
        "group/row motion-tap relative flex w-full shrink-0 items-center gap-[10px] rounded-[9px] py-[6px] pl-[8px]",
        // The comment above is a promise, so the height comes too.
        "min-h-[calc(var(--t-nav-py,9px)*2+20px)]",
        "pr-[calc(8px+22px+10px)] hover:bg-nav-hover hover:shadow-[inset_0_0_0_1px_var(--nav-hover-ring)]",
      )}
    >
      <ResolvedIcon
        icon={icon}
        size={18}
        style={FLY_GLYPH}
        className="text-nav-fg-muted"
      />
      {/*
        The whole two-line stack is the target when it can be, because unlike
        a manage row this one holds nothing else: a result is a destination
        with a pin beside it, and the line saying WHERE it lives is part of
        what you are aiming at.
      */}
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className="flex min-w-0 flex-1 flex-col text-left"
        >
          {stack}
        </button>
      ) : (
        <span className="flex min-w-0 flex-1 flex-col">{stack}</span>
      )}
      <span className="absolute top-1/2 right-[8px] z-10 -translate-y-1/2">
        <PinButton productId={productId} />
      </span>
    </div>
  );
}

interface DragControls {
  /** `groupId:index`, so a drop knows where the row came from. */
  key: string;
  onDrop: (fromKey: string) => void;
}

/**
 * One product, in Favorites or under a group.
 *
 * The same row either way, so a product looks like itself wherever it appears —
 * only the reorder controls differ, because reordering means different things in
 * the two places (your dock order vs. the nav's structure).
 */
function ProductRow({
  productId,
  gripReplacesIcon = false,
  drag,
  onOpen,
  external,
  pinEdit,
}: {
  productId: string;
  /**
   * The grip takes the icon's place on hover instead of standing in a column of
   * its own. See the icon slot below for why only Pinned asks for this.
   */
  gripReplacesIcon?: boolean;
  drag?: DragControls;
  /**
   * Goes to the place this row names.
   *
   * On the LABEL rather than the row, unlike the tree's own rows: this row is
   * a div full of controls — a grip that starts a drag, an icon picker, a
   * nudge pair, a pin — and making the whole thing a destination would fire a
   * navigation every time one of them was missed by a pixel. The words are
   * the one part of it that is unambiguously the place.
   *
   */
  onOpen?: () => void;
  /**
   * A row the catalogue cannot resolve, handed over already named.
   *
   * The agency tree is not a product catalogue, so `productLabelFor` and the
   * pin store behind `PinButton` know nothing about it. Rather than a second
   * row component that would drift from this one pixel by pixel, the caller
   * supplies what it knows and the row draws itself the same way — minus the
   * rename and the icon picker, which belong to the catalogue's edit mode.
   */
  external?: {
    label: string;
    icon: LucideIcon;
    pinned: boolean;
    onTogglePin: () => void;
  };
  /**
   * Renaming, re-iconing and the shortcut key, in edit mode.
   *
   * The same bundle the inline block's rows take, so a pin offers the same
   * three verbs whichever surface you meet it on. Reordering is NOT in it
   * here — this panel has had grips and nudges since before the mode existed,
   * and they are not gated on it: a tall panel devoted to the pin list is
   * exactly where dragging works, and taking that away outside edit mode
   * would be a regression dressed as consistency.
   */
  pinEdit?: PinRowEdit;
}) {
  const layout = useNavLayout();
  const [dragging, setDragging] = React.useState(false);
  /*
   * The parent's mark with the row's own badged onto it, for a lifted row whose
   * name had to be qualified. `external` rows are the agency's, which the
   * catalogue cannot resolve and which have no lifted rows to disambiguate.
   */
  const glyph = external
    ? { icon: external.icon, badge: undefined }
    : glyphFor(layout.state, productId);
  const icon = glyph.icon;
  const label = external?.label ?? layout.productLabelFor(productId);
  const shortcuts = usePinShortcuts();
  const shortcutCombo = shortcuts.comboFor(productId);
  const { ref: labelRef, hostRef } =
    useTruncationTitle<HTMLSpanElement>(label);

  return (
    <div
      ref={hostRef}
      {...(drag
        ? {
            draggable: true,
            onDragStart: (e: React.DragEvent) => {
              e.dataTransfer.setData("text/plain", drag.key);
              /*
               * A pin in flight says so, in the type.
               *
               * This is what the drop lines were waiting for and never got:
               * `RowSeam` accepts PIN_MIME and decides whether to show
               * itself from the types on the drag, and this row only ever
               * set text/plain — so the seams were mounted, correct, and
               * invisible for every drag in this panel. The row's own
               * key is the index, which is exactly the payload a seam
               * wants. See PIN_MIME: the kind in flight has to BE the type.
               */
              const at = drag.key.startsWith("pin:")
                ? drag.key.slice("pin:".length)
                : null;
              if (at !== null) e.dataTransfer.setData(PIN_MIME, at);
              e.dataTransfer.effectAllowed = "move";
              setDragging(true);
            },
            onDragEnd: () => setDragging(false),
            onDragOver: (e: React.DragEvent) => e.preventDefault(),
            onDrop: (e: React.DragEvent) => {
              e.preventDefault();
              const from = e.dataTransfer.getData("text/plain");
              setDragging(false);
              if (from && from !== drag.key) drag.onDrop(from);
            },
          }
        : {})}
      className={cn(
        /*
         * `relative`, and the pin's column reserved — the same treatment
         * `WithPin` gives a flyout row.
         *
         * The pin used to be a flex child here, which made it the one surface
         * where it participated in layout: it shifted with the row's other
         * controls instead of holding a fixed column, so the same button sat in
         * a different place depending on which surface you were looking at. Now
         * it is an overlay at the row's trailing edge in both, and the text
         * gives up exactly the width it occupies.
         */
        /*
          The nav's row height, not this panel's own.
          
          Padding alone does not settle a height: a 14px label's line box is
          17px, so 8 + 18 + 8 came to 34 against the nav's 38. Every list of
          places in this product is now one rhythm — L1, the flyout's three
          place variants, the L3 cascade and this — expressed as the same
          calculation rather than five literals that agree until one is
          retuned.
        */
        "group/row motion-tap relative flex w-full shrink-0 items-center gap-[10px] rounded-[9px] py-[8px] pl-[8px]",
        "min-h-[calc(var(--t-nav-py,9px)*2+20px)]",
        "pr-[calc(8px+22px+10px)]",
        dragging ? "opacity-40" : "hover:bg-nav-hover hover:shadow-[inset_0_0_0_1px_var(--nav-hover-ring)]",
      )}
    >
      {drag && !gripReplacesIcon ? (
        <GripVertical
          size={14}
          aria-hidden="true"
          className="shrink-0 cursor-grab text-nav-fg-subtle opacity-0 group-hover/row:opacity-100 active:cursor-grabbing"
        />
      ) : null}

      {drag && gripReplacesIcon ? (
        /*
          The grip stands in the icon's place rather than beside it.

          A leading grip column only exists while the pointer is on the row, but
          it holds its width always — so Pinned's icons sat one column right of
          every icon under All products, and the panel read as two lists rather
          than one. Swapping in place keeps a single icon column down the whole
          panel, and costs nothing: the row itself has always been the drag
          target, so the grip was only ever saying so.

          Only Pinned asks for this. A row under All products can carry the icon
          picker on the same glyph while custom grouping is on, and a picker you
          cannot hover without it turning into something else is not a picker.
        */
        <span
          className="relative flex shrink-0 cursor-grab items-center justify-center active:cursor-grabbing"
          style={FLY_GLYPH}
        >
          <ComposedIcon
            icon={icon}
            {...(glyph.badge ? { badge: glyph.badge } : {})}
            size={18}
            sizeVar="--t-fly-icon"
            className="text-nav-fg-muted transition-opacity duration-100 group-hover/row:opacity-0"
          />
          <GripVertical
            size={15}
            aria-hidden="true"
            className="absolute inset-0 m-auto text-nav-fg-subtle opacity-0 transition-opacity duration-100 group-hover/row:opacity-100"
          />
        </span>
      ) : (
        /*
         * The Recents panel's own rows — "Recently visited" and Pinned.
         *
         * An 18px glyph with no variable beside it, which is why this one
         * list stayed at 18 while the preset moved the rest of the nav. It
         * is the panel's row, so it follows the FLYOUT's size rather than
         * the column's. Ashwin, Oct 13.
         */
        <ComposedIcon
          icon={icon}
          {...(glyph.badge ? { badge: glyph.badge } : {})}
          size={18}
          sizeVar="--t-fly-icon"
          className="text-nav-fg-muted"
        />
      )}

      {onOpen ? (
        // The ref stays on a span inside the button: the hook measures the
        // text's own box, and a button's box is padded by the flex row.
        <button
          type="button"
          onClick={onOpen}
          className="motion-tap min-w-0 flex-1 text-left"
        >
          <span
            ref={labelRef}
            className="block truncate text-[14px] leading-[normal] text-nav-fg"
          >
            {label}
          </span>
        </button>
      ) : (
        <span
          ref={labelRef}
          className="min-w-0 flex-1 truncate text-[14px] leading-[normal] text-nav-fg"
        >
          {label}
        </span>
      )}

      {/*
        The keycap. Hover-only, and absent in edit mode — the same rule the
        inline block follows, and for the same reason its note gives: edit
        mode is already spending this row on a grip, a glyph and a kebab, and
        a cap is one more thing squeezing the label. See
        PINNED_SHORTCUTS_DEFAULT.
      */}
      {shortcutCombo && !pinEdit ? (
        <span className="flex shrink-0 items-center opacity-0 group-hover/row:opacity-100 focus-within:opacity-100">
          <ShortcutChip combo={shortcutCombo} />
        </span>
      ) : null}

      {/*
        One kebab, where an L1 row has one kebab — move, shortcut, remove.
        No rename: a pin names an L2 or an L3, and neither has a label
        override behind it. See PinRowEdit.

        LAST, against the pin. It sat before a nudge pair that was usually an
        empty 10px box, so the kebab floated in the middle of the row's tail
        with a gap between it and the pin — two trailing controls that did
        not read as one cluster. Nothing else goes after it now.
      */}
      {pinEdit ? (
        <EditAffordance label={`Edit ${label}`} onClick={pinEdit.onOpenMenu} pinned>
          <EllipsisVertical size={13} aria-hidden="true" />
        </EditAffordance>
      ) : null}

      {/*
        Absolutely positioned and vertically centred, matching a flyout row's
        single-line variants. The row's own `pr` above is the space it stands in.
      */}
      <span className="absolute top-1/2 right-[8px] z-10 -translate-y-1/2">
        {external ? (
          <ExternalPinButton
            label={label}
            pinned={external.pinned}
            onToggle={external.onTogglePin}
          />
        ) : (
          <PinButton productId={productId} label={label} />
        )}
      </span>

    </div>
  );
}

/**
 * `PinButton` for a row the catalogue does not own.
 *
 * Same geometry and same states — it has to, or the agency's pin list would
 * read as a different control from the sub-account's. Only where the truth
 * lives differs: passed in here, read from the store there.
 */
function ExternalPinButton({
  label,
  pinned,
  onToggle,
}: {
  label: string;
  pinned: boolean;
  onToggle: () => void;
}) {
  // The agency's own pins, drawn in whatever ink the platform's are — the mark
  // means the same thing at both scopes, so it cannot be two colours.
  const pinnedInk = usePinnedInk();
  return (
    <button
      type="button"
      title={pinned ? "Unpin" : "Pin"}
      // One name in both states; `aria-pressed` says which one it is in.
      aria-label={`Pin ${label}`}
      aria-pressed={pinned}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={cn(
        "motion-tap flex size-[22px] shrink-0 items-center justify-center rounded-[6px]",
        "hover:bg-nav-hover active:scale-90 motion-press",
        pinned
          ? cn(pinnedInk, "opacity-100")
          : "text-nav-fg-subtle opacity-0 group-hover/row:opacity-100 hover:text-nav-fg focus-visible:opacity-100",
      )}
    >
      {/* PIN_GLYPH, not a number of its own — this button is a copy of
          PinButton for a row that owns its own toggle, and the two sitting
          one panel apart at different sizes is the bug this constant ends. */}
      <Pin
        size={PIN_GLYPH}
        fill={pinned ? "currentColor" : "none"}
        aria-hidden="true"
      />
    </button>
  );
}

/**
 * The panel's contents at agency scope, in merged mode.
 *
 * The same three sections in the same order as the sub-account's — Pinned with
 * its grips, Recent, then everything — over the agency's buckets instead of the
 * catalogue. A separate body rather than five conditionals threaded through the
 * other one: the two trees share a row and a layout, and nothing else, so the
 * place to fork is here and not inside every section.
 */
function AgencyPanelBody({
  searching,
  query,
  hitIds,
  pinnedIds,
  recentIds,
  rowFor,
  onMovePin,
  tab,
  tabStrip,
  branches,
  looseIds,
  theme,
}: {
  searching: boolean;
  query: string;
  hitIds: string[];
  pinnedIds: string[];
  recentIds: string[];
  rowFor: (id: string) => {
    label: string;
    icon: LucideIcon;
    pinned: boolean;
    onTogglePin: () => void;
  };
  onMovePin: (from: number, to: number) => void;
  /** Which half is live. See the switcher the parent hands down. */
  tab: "recent" | "directory";
  /** The switcher itself, built once by the parent. */
  tabStrip: React.ReactNode;
  /** The catalogue half, as a tree. See `agencyBranches`. */
  branches: DirectoryBranch[];
  /** Buckets that hold nothing, drawn bare above the branches. */
  looseIds: string[];
  theme: SurfaceTheme;
}) {
  if (searching) {
    if (hitIds.length === 0) {
      return (
        <p className="w-full px-[2px] pt-[6px] pb-[10px] text-[13px] leading-[18px] text-nav-fg-subtle">
          Nothing matches “{query}”
        </p>
      );
    }
    return (
      <>
        {hitIds.map((id) => (
          <ProductRow key={`hit-${id}`} productId={id} external={rowFor(id)} />
        ))}
      </>
    );
  }

  /*
   * Pins are the head of the recents tab, not a section above it.
   *
   * They sat in a block of their own with a heading and a count, above the
   * switcher — which made the panel three lists deep and put the shortest
   * one in the most expensive slot. Folded in, the tab holds one
   * uninterrupted run: the things you keep, then the things you were just
   * in. No heading between them and no rule, because a pinned row already
   * says it is pinned — it carries the mark — so a heading would be
   * labelling what the rows label themselves, and the reader would be
   * reading a structure instead of a list.
   *
   * The same arrangement the sub-account panel calls "folded in". Ashwin,
   * Oct 16.
   */
  const visited = [...pinnedIds, ...recentIds.filter((id) => !pinnedIds.includes(id))];

  return (
    <>
      {/* The switcher is the panel's first control now. One half at a time. */}
      {tabStrip}

      {/*
        No heading on either half — the selected tab IS the heading.

        The stacked arrangement needed "Recently visited" and "All areas"
        written out because both were on screen at once. With a switcher
        above them, a heading repeating the live tab's own word is the same
        label twice in two rows.
      */}
      {tab === "recent" ? (
        visited.length > 0 ? (
          visited.map((id, index) => (
            <ProductRow
              key={`agency-visited-${id}`}
              productId={id}
              external={rowFor(id)}
              {...(index < pinnedIds.length
                ? {
                    /*
                      Only the pinned run drags. A recent row has no order
                      of its own to defend — it is sorted by when you were
                      last there — so a grip on it would offer a
                      rearrangement the list undoes on the next visit.
                    */
                    gripReplacesIcon: true,
                    drag: {
                      key: `agency-pin:${index}`,
                      onDrop: (from: string) => {
                        const fromIndex = Number(from.split(":")[1]);
                        if (!Number.isNaN(fromIndex)) onMovePin(fromIndex, index);
                      },
                    },
                  }
                : {})}
            />
          ))
        ) : (
          <p className="w-full px-[2px] pt-[6px] pb-[10px] text-[13px] leading-[18px] text-nav-fg-subtle">
            Nothing visited yet.
          </p>
        )
      ) : (
        /*
          The same tree the sub-account catalogue draws, over the agency's
          own buckets. `disclosure="inline"` for the reason that caller
          gives: this is already a panel off a panel, so a cascade would be
          a third surface.
        */
        <>
          {/*
            The childless buckets, drawn as the agency's own rows.

            NOT through DirectoryTree's `loose`, which resolves ids against
            the sub-account catalogue — handed an agency id it has nothing
            to look up, so the rows came out as raw keys under folder
            glyphs ("agency-promo", "agency-labs"). `rowFor` is the same
            resolver the recents half uses, and it knows these.
          */}
          {looseIds.map((id) => (
            <ProductRow
              key={`agency-loose-${id}`}
              productId={id}
              external={rowFor(id)}
            />
          ))}
          <DirectoryTree groups={branches} theme={theme} disclosure="inline" />
        </>
      )}
    </>
  );
}

/**
 * One half of the panel's switcher.
 *
 * A segmented control rather than underlined tabs: the two halves are peers
 * you toggle between, not sections of a document you page through, and the
 * track makes the pair read as one control sitting over the field it governs.
 */
function PanelTab({
  id,
  controls,
  label,
  selected,
  onSelect,
  variant = "segmented",
}: {
  id: string;
  controls: string;
  label: string;
  selected: boolean;
  onSelect: () => void;
  /** See PANEL_TAB_STYLES. */
  variant?: "segmented" | "line";
}) {
  if (variant === "line") {
    return (
      <button
        type="button"
        role="tab"
        id={id}
        aria-controls={controls}
        aria-selected={selected}
        tabIndex={selected ? 0 : -1}
        onClick={onSelect}
        className={cn(
          /*
            Hugging the label, with the rule under the words.

            `w-fit`, not `flex-1`: a line tab's underline is a mark under the
            TEXT, and stretching each tab to half the panel leaves the rule
            running out past its label into empty space — which reads as a
            divider that stops halfway rather than as a selected tab. It is
            also what leaves room for the close button when the strip is
            sharing the header row.

            The rule is a box-shadow rather than a border so it cannot add a
            pixel to the row's height and shift the strip when the selection
            moves.
          */
          "motion-tap flex h-[28px] w-fit shrink-0 items-center justify-center px-[2px] text-[13px] leading-[normal] whitespace-nowrap",
          selected
            ? "font-medium text-nav-fg shadow-[inset_0_-1.5px_0_0_var(--nav-fg)]"
            : "text-nav-fg-muted hover:text-nav-fg",
        )}
      >
        {label}
      </button>
    );
  }
  return (
    <button
      type="button"
      role="tab"
      id={id}
      aria-controls={controls}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      className={cn(
        "motion-tap flex h-[28px] min-w-0 flex-1 items-center justify-center rounded-[7px] px-[8px] text-[13px] leading-[normal] whitespace-nowrap",
        /*
          The selected half wears the SELECTED fill, not the hover one.

          They were the same colour while the nav was a white card, so
          borrowing hover cost nothing. On the plane they part company —
          hover is a step darker than the ground and selected is white — and
          the borrowed token put the chosen tab one shade darker than the
          track it sits in, which is the opposite of what a segmented control
          says.

          The other half moves from subtle to muted for the same reason: at
          gray-400 on a grey ground the label you have not chosen was most of
          the way to invisible. Muted is gray-600 here. Ashwin, Oct 1.
        */
        selected
          ? "bg-nav-selected font-medium text-nav-fg [--nav-fg:var(--nav-sel-fg)] [--nav-fg-muted:var(--nav-sel-fg-muted)] [--nav-fg-subtle:var(--nav-sel-fg-subtle)]"
          : "text-nav-fg-muted hover:text-nav-fg",
      )}
    >
      <span className="truncate">{label}</span>
    </button>
  );
}

/**
 * Says who a pin belongs to, under the Pinned heading at agency scope.
 *
 * Pins read as global from inside this panel: nothing on the surface says the
 * arrangement is the agency's own, so an admin curating it here can reasonably
 * expect every sub-account to inherit it. They do not — each account and user
 * carries its own pin list — and the correction is cheaper as a line of copy
 * here than as a surprise later.
 */
function PinnedScopeNote() {
  return (
    // Sits 4px under the heading. The column now spaces its children by the
    // nav's 2px and the heading carries 6px of its own bottom padding, so
    // reaching 4px means pulling 4px back — it was 8 against the old 10px gap,
    // and left alone it would have hauled this note up into the heading.
    <p className="mt-[-4px] w-full px-[2px] pb-[2px] text-[12.5px] leading-[17px] text-nav-fg-subtle">
      Pins here apply to this agency view only. Sub-accounts and users keep
      their own pinned items.
    </p>
  );
}

/**
 * A top-level section of the panel — Favorites, then All products.
 *
 * Heavier than a group heading on purpose: the group labels inside All products
 * are subordinate to it, and two headings at the same weight would read as a flat
 * list of peers rather than two sections.
 */
/**
 * All products as a tree you walk, not a list you scroll.
 *
 * The directory's whole job is "where does this live" — someone who has read a
 * help doc naming Payments ▸ Invoices ▸ Estimates, or who half-remembers a
 * feature and needs to find its neighbourhood. A flat run of ninety rows
 * answers "is it here" and nothing else: it destroys the one piece of
 * information the reader came for, which is the shape.
 *
 * So the panel's own three levels are the nav's three levels — L1 category, L2
 * product, L3 page — disclosed in place rather than in flyouts. In place
 * because a flyout hanging off a panel that is itself a flyout is a third
 * surface to keep track of, and because the point is to SEE the nesting: a
 * dropdown that covers its own parent hides the thing being explained.
 *
 * Accordion, not multi-open: one L1 at a time, one L2 within it. Ninety rows
 * fully expanded is the flat list again, with indents.
 */
function DirectoryTree({
  groups,
  theme,
  disclosure,
  onOpen,
  forceOpen,
  loose = [],
}: {
  groups: DirectoryBranch[];
  theme: SurfaceTheme;
  /** Opens a place this row names. */
  onOpen?: (id: string) => void;
  /**
   * Product ids that belong to no group, drawn bare above the groups.
   *
   * Ids rather than a branch, because the whole point is that there is no
   * branch: handing this a `DirectoryBranch` with an empty group would have
   * meant inventing the folder again one layer down. See `looseIds`.
   */
  loose?: string[];
  /**
   * Overrides the nav's own L3 axis for this tree.
   *
   * The default is still `l3Disclosure` — a directory that cascaded while the
   * rest of the nav disclosed in place would be two answers to one question.
   * The override exists for the one caller that cannot cascade whatever the
   * axis says: the tree inside the recents panel, which is already a panel off
   * a panel. See the tabbed body.
   */
  disclosure?: "inline" | "cascade";
  /**
   * Ids drawn OPEN whatever the reader last clicked, for the search results.
   * Ashwin, Nov 17 — see the pruned branches at the call site.
   *
   * The tree's own state is one open group and one open product, which is
   * right for browsing: opening a second category closes the first, so the
   * panel never becomes a wall. A result list is the opposite case — every
   * branch in it is there because it holds a match, and a match behind a
   * closed chevron is a match the reader has to go hunting for, which is the
   * failure the field exists to remove.
   *
   * An override rather than a mode: the accordion state underneath is
   * untouched, so clearing the field puts the panel back exactly as it was.
   */
  forceOpen?: ReadonlySet<string>;
}) {
  const layout = useNavLayout();
  /*
   * The nav's own axes, not the directory's.
   *
   * This used to read a `directoryDisclosure` of its own, which meant the
   * catalogue could be cascading on click while every other panel in the nav
   * was inline — two answers to one question, and a reviewer switching the nav
   * to inline found one surface that had not heard about it. The directory is
   * an L2 panel whose rows disclose an L3; that is the same question
   * `l3Disclosure` and `flyoutTrigger` already answer everywhere else, so it
   * answers to them.
   */
  const { l3Disclosure, flyoutTrigger } = useTheme().effective;
  const inline = (disclosure ?? l3Disclosure) !== "panel"; // "sections" (proposed) reads as inline here
  const [openGroup, setOpenGroup] = React.useState<string | null>(null);
  /*
   * The same dwell every other panel-to-the-right in this nav uses.
   *
   * The directory has the identical geometry and therefore the identical
   * problem: the panels open to the right, the rows are a column, and nobody
   * reaches a panel travelling perfectly horizontally. Cutting the corner
   * crosses two or three siblings, and without the hold each one rewrote the
   * thing being reached for. Shared rather than re-timed here — see
   * use-hover-dwell.
   */
  const { defer: deferSwitch, cancel: cancelSwitch } = useHoverDwell();

  /*
   * The cascade stack, held here for the same reason the L2 panel holds its
   * own: a level REPLACES everything below it, so opening one L1's products has
   * to close the last one's — and a row owning its own flag cannot see its
   * siblings. The list is the smallest thing that can.
   */
  const [levels, setLevels] = React.useState<
    { id: string; anchor: { top: number; right: number }; rows: DirectoryEntry[] }[]
  >([]);

  /** Closes on the way out, with a beat's grace to cross the gap. */
  const leave = React.useRef<number | null>(null);
  const hold = () => {
    if (leave.current !== null) window.clearTimeout(leave.current);
    leave.current = null;
    // Arriving cancels a pending switch: the rows crossed on the way were en
    // route, not destinations.
    cancelSwitch();
  };
  const scheduleClose = () => {
    hold();
    leave.current = window.setTimeout(() => setLevels([]), 220);
  };
  /*
    Only the timer needs clearing on unmount, and `hold` does more than that —
    listing it as a dependency would rebind this on every render for a cleanup
    that has one job. The ref is stable, so the cleanup reads it directly.
  */
  React.useEffect(
    () => () => {
      if (leave.current !== null) window.clearTimeout(leave.current);
    },
    [],
  );

  /*
   * Escape shuts the deepest level, one per press, before the panel's own
   * Escape gets a turn — see the launcher's handler, which stands down while a
   * level is up. Focus inside the level goes back to the row it hangs off.
   */
  React.useEffect(() => {
    if (levels.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest?.('input, textarea, select, [contenteditable="true"]') &&
        !target.closest('[role="dialog"], [data-fly-cascade]')
      )
        return;
      e.preventDefault();
      const all = document.querySelectorAll<HTMLElement>("[data-fly-cascade]");
      const deepest = all[all.length - 1];
      if (deepest?.contains(document.activeElement)) {
        document
          .querySelector<HTMLElement>(`[aria-controls="${deepest.id}"]`)
          ?.focus({ preventScroll: true });
      }
      setLevels((current) => current.slice(0, -1));
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [levels.length]);

  const anchorOf = (el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    return { top: box.top, right: box.right };
  };

  /** Opens a level, dropping everything that was open below it. */
  const openAt = (
    depth: number,
    id: string,
    el: HTMLElement,
    rows: DirectoryEntry[],
  ) => {
    hold();
    setLevels((current) => {
      // Same row again closes it, which is what makes the chevron a toggle.
      if (current[depth]?.id === id) return current.slice(0, depth);
      return [...current.slice(0, depth), { id, anchor: anchorOf(el), rows }];
    });
  };

  /**
   * Whether a rollover may move the cascade, given the trigger axis.
   *
   * `click` never: the panel opens and stays where it was put. `sticky` only
   * once something is already open — the menubar rule the nav's own dropdowns
   * follow, where the first open is deliberate and the rest are a walk.
   * `hover` always.
   */
  const hoverMayOpen = (depth: number) =>
    flyoutTrigger === "hover" ||
    (flyoutTrigger === "sticky" && levels.length > depth);

  if (inline) {
    return (
      <>
        {/*
          The loose rows, at the top and at the SAME indent as a group.

          Indented like a group's child would be, they would read as children
          of nothing; level with the group rows they read as what they are —
          places that sit at the top of the nav rather than inside one of its
          sections. They keep their own L3 disclosure and their own pin, so a
          product loses its folder here and nothing else.
        */}
        {loose.map((id) => (
          <LooseDirectoryProduct
            key={`loose-${id}`}
            productId={id}
            open={openGroup === `loose:${id}`}
            onToggle={() =>
              setOpenGroup((current) =>
                current === `loose:${id}` ? null : `loose:${id}`,
              )
            }
            {...(onOpen ? { onOpen } : {})}
          />
        ))}
        {groups.map(({ group, productIds, rows }) => (
          <DirectoryGroup
            key={group.id}
            group={group}
            productIds={productIds}
            {...(rows ? { rows } : {})}
            {...(onOpen ? { onOpen } : {})}
            {...(forceOpen ? { forceOpen } : {})}
            open={forceOpen ? forceOpen.has(group.id) : openGroup === group.id}
            onToggle={() =>
              setOpenGroup((current) =>
                current === group.id ? null : group.id,
              )
            }
          />
        ))}
      </>
    );
  }

  return (
    <div
      className="flex w-full flex-col gap-[2px]"
      onPointerLeave={scheduleClose}
      onPointerEnter={hold}
    >
      {groups.map(({ group, productIds, rows: given }) => {
        const Icon = group.icon;
        const rows: DirectoryEntry[] =
          given ??
          productIds.map((id) => ({
            id,
            label: layout.productLabelFor(id),
            icon: layout.productIconFor(id),
            pages: childrenOfProduct(id),
          }));
        return (
          <DirectoryRow
            key={group.id}
            label={group.label}
            open={levels[0]?.id === group.id}
            icon={<Icon size={16} aria-hidden="true" style={FLY_GLYPH} />}
            cascades
            cascadeId={cascadeIdFor(group.id)}
            onToggle={(el) => openAt(0, group.id, el, rows)}
            /*
              Hover moves a cascade that is already open; it never opens one.
              The same rule the nav's own dropdowns follow — a rollover that
              opened panels would fire on every row the pointer crossed on its
              way to the one it wanted.
            */
            onHover={(el) => {
              if (!hoverMayOpen(0)) return;
              deferSwitch(group.id, () => openAt(0, group.id, el, rows));
            }}
          />
        );
      })}

      {levels.length > 0 ? (
        <FlyoutCascade
          theme={theme}
          onPointerEnter={hold}
          onPointerLeave={scheduleClose}
          onCloseLevel={(depth) =>
            setLevels((current) => current.slice(0, depth))
          }
          levels={levels.map((level, depth) => ({
            id: level.id,
            anchor: level.anchor,
            body: (
              <div className="flex w-full flex-col gap-[2px]">
                {level.rows.map((row) => (
                  <DirectoryRow
                    key={row.id}
                    label={row.label}
                    icon={<ResolvedIcon icon={row.icon} size={16} style={FLY_GLYPH} />}
                    pinFor={row.id}
                    {...(row.pages.length > 0
                      ? {
                          cascades: true,
                          cascadeId: cascadeIdFor(row.id),
                          count: row.pages.length,
                          open: levels[depth + 1]?.id === row.id,
                          onToggle: (el: HTMLElement) =>
                            openAt(
                              depth + 1,
                              row.id,
                              el,
                              row.pages.map((page) => ({
                                id: page.id,
                                label: page.label,
                                icon: iconForChildLabel(page.label),
                                pages: [],
                              })),
                            ),
                          onHover: (el: HTMLElement) => {
                            if (!hoverMayOpen(depth + 1)) return;
                            deferSwitch(row.id, () =>
                              openAt(
                                depth + 1,
                                row.id,
                                el,
                                row.pages.map((page) => ({
                                  id: page.id,
                                  label: page.label,
                                  icon: iconForChildLabel(page.label),
                                  pages: [],
                                })),
                              ),
                            );
                          },
                        }
                      : {})}
                  />
                ))}
              </div>
            ),
          }))}
        />
      ) : null}
    </div>
  );
}

/**
 * One L1 of the directory: a group, and what to list under it.
 *
 * `rows` is the escape hatch for a branch whose children are not catalogue
 * products — White-label apps is the only one today, and stating its two rows
 * beats teaching the resolver about a product that does not exist.
 */
/**
 * A directory row is the same size as a nav flyout row.
 *
 * It was `py-[7px]`, which around a 14px label came out at 31px against the
 * 38px every L2 row in the flyouts uses — close enough to look like the same
 * control and far enough to look wrong beside one. Both numbers now come from
 * `--t-nav-py`, the token the flyout rows are built from, so the two cannot
 * drift apart again the next time that is tuned: 9 + 20 + 9.
 *
 * `small` keeps its tighter box. Those are the L3 pages in the inline tree,
 * sitting under a 13px label — the same step down the nav's own nested rows
 * take.
 */
const ROW_HEIGHT = (small: boolean) =>
  small
    ? "py-[7px]"
    : "py-[var(--t-nav-py,9px)] min-h-[calc(var(--t-nav-py,9px)*2+20px)]";

interface DirectoryBranch {
  group: ResolvedGroup;
  productIds: string[];
  rows?: DirectoryEntry[];
}

/** One row of a cascade level: a place, and whatever hangs off it. */
interface DirectoryEntry {
  id: string;
  label: string;
  icon: LucideIcon;
  pages: readonly CatalogueChild[];
}

/** One L1: the category row, and its products when it is open. */
function DirectoryGroup({
  group,
  productIds,
  rows,
  open,
  onToggle,
  onOpen,
  forceOpen,
}: {
  group: ResolvedGroup;
  onOpen?: (id: string) => void;
  productIds: string[];
  /**
   * Stated children, for a branch the catalogue does not own.
   *
   * Desktop & mobile apps is the only one: its two rows are nav chrome, so
   * there are no product ids to resolve. Without this the inline tree drew the
   * branch and then nothing under it — the cascade had the escape hatch and
   * this half did not.
   */
  rows?: DirectoryEntry[];
  open: boolean;
  onToggle: () => void;
  /** Products drawn open regardless of the accordion. See DirectoryTree. */
  forceOpen?: ReadonlySet<string>;
}) {
  const layout = useNavLayout();
  const Icon = group.icon;
  const [openProduct, setOpenProduct] = React.useState<string | null>(null);
  const entries: DirectoryEntry[] =
    rows ??
    productIds.map((id) => ({
      id,
      label: layout.productLabelFor(id),
      icon: layout.productIconFor(id),
      pages: childrenOfProduct(id),
    }));

  return (
    <div className="flex w-full shrink-0 flex-col">
      <DirectoryRow
        label={group.label}
        open={open}
        onToggle={onToggle}
        icon={<Icon size={16} aria-hidden="true" style={FLY_GLYPH} />}
      />

      {open ? (
        /*
          Indented to the parent's TEXT column, so the children read as its
          contents rather than as more categories. The same indent the nav's own
          nested rows take, for the same reason.
        */
        <div className="motion-menu-in mt-[2px] flex flex-col gap-[2px] pl-[26px]">
          {entries.map((entry) => (
            <DirectoryProduct
              key={entry.id}
              productId={entry.id}
              label={entry.label}
              icon={entry.icon}
              pages={entry.pages}
              open={
                forceOpen ? forceOpen.has(entry.id) : openProduct === entry.id
              }
              onToggle={() =>
                setOpenProduct((current) =>
                  current === entry.id ? null : entry.id,
                )
              }
              {...(onOpen ? { onOpen } : {})}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * A product that belongs to no group, drawn at the tree's top level.
 *
 * `DirectoryProduct` with its label and glyph resolved here, because a loose
 * row has no group to have resolved them for it. Nothing else differs: the
 * catalogue is read-only, so a row that is filed nowhere and a row inside a
 * group offer exactly the same thing — the place, its pages, and a pin.
 */
function LooseDirectoryProduct({
  productId,
  open,
  onToggle,
  onOpen,
}: {
  productId: string;
  open: boolean;
  onToggle: () => void;
  onOpen?: (id: string) => void;
}) {
  const layout = useNavLayout();
  return (
    <DirectoryProduct
      productId={productId}
      label={layout.productLabelFor(productId)}
      icon={layout.productIconFor(productId)}
      pages={childrenOfProduct(productId)}
      open={open}
      onToggle={onToggle}
      {...(onOpen ? { onOpen } : {})}
    />
  );
}

/** One L2: the product, its pin, and its pages when it is open. */
function DirectoryProduct({
  productId,
  label,
  icon,
  pages,
  open,
  onToggle,
  onOpen,
}: {
  productId: string;
  label: string;
  icon: LucideIcon;
  /** Its L3s. Named `pages`, not `children`: this is data, not JSX. */
  pages: readonly CatalogueChild[];
  open: boolean;
  onToggle: () => void;
  onOpen?: (id: string) => void;
}) {
  return (
    <div className="flex w-full shrink-0 flex-col">
      <DirectoryRow
        label={label}
        open={open}
        {...(pages.length > 0 ? { onToggle, count: pages.length } : {})}
        icon={<ResolvedIcon icon={icon} size={16} style={FLY_GLYPH} />}
        pinFor={productId}
        {...(onOpen ? { onOpen: () => onOpen(productId) } : {})}
      />

      {open && pages.length > 0 ? (
        <div className="motion-menu-in mt-[2px] flex flex-col gap-[2px] pl-[26px]">
          {pages.map((child) => (
            <DirectoryRow
              key={child.id}
              label={child.label}
              icon={
                <ResolvedIcon
                  icon={iconForChildLabel(child.label)}
                  size={15}
                  style={FLY_GLYPH}
                />
              }
              pinFor={child.id}
              small
              {...(onOpen ? { onOpen: () => onOpen(child.id) } : {})}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * One row of the tree, at any level.
 *
 * A div rather than a button when it can be pinned: the pin is a control and
 * the row would be one, which is the same nesting problem `WithPin` exists to
 * solve everywhere else in here. The disclosure is the row's own click; hover
 * lights it, so a walk down the tree feels like the nav's own rows.
 */
function DirectoryRow({
  label,
  icon,
  open = false,
  onToggle,
  onHover,
  cascades = false,
  cascadeId,
  pinFor,
  small = false,
  onOpen,
}: {
  label: string;
  icon: React.ReactNode;
  /**
   * Goes to the place this row names.
   *
   * When it is set the row itself is the destination and the chevron becomes
   * a button of its own, because one click cannot both open a page and open
   * a level. The split is the one the nav's flyouts already use: the words
   * take you there, the arrow shows you what is underneath.
   */
  onOpen?: () => void;
  /*
    No count. It was the number of rows behind the chevron, and the chevron
    already says there are some — the figure only matters once you are
    choosing BETWEEN two of them, which is not what this list is for. Twelve
    tallies down the right edge also read as a second column of data beside
    twelve names, which is what Ashwin caught on Oct 8. See the section
    headings, which keep theirs: those count a set you can act on.
  */
  open?: boolean;
  /**
   * Absent on a leaf, which is what makes it a leaf.
   *
   * Handed the row's own element: a cascade hangs off where the row IS, and
   * only the row knows that.
   */
  onToggle?: (el: HTMLElement) => void;
  /** Moves an already-open cascade. Never opens one — see the caller. */
  onHover?: (el: HTMLElement) => void;
  /** Points right rather than down: the level opens beside, not below. */
  cascades?: boolean;
  /** The level it opens, for `aria-controls`. */
  cascadeId?: string;
  /** The id to pin, when this row names something pinnable. */
  pinFor?: string;
  small?: boolean;
}) {
  const { ref: labelRef, hostRef } =
    useTruncationTitle<HTMLSpanElement>(label);
  const pinnable =
    pinFor !== undefined &&
    (productById(pinFor) !== undefined ||
      childById(pinFor) !== undefined ||
      // The companion-app rows: nav chrome the catalogue has never heard of,
      // and pinnable everywhere else in the nav. Without this the directory
      // was the one surface that listed them and refused to pin them.
      isChromePlace(pinFor));

  /*
   * Whether the chevron has to stand on its own.
   *
   * `onOpen` claims the row's click for the destination, and one click
   * cannot both open a page and open a level — so the disclosure needs a
   * target of its own. A row that only discloses keeps the whole row as its
   * toggle, which is the larger target and the older behaviour.
   */
  const splitChevron = onOpen !== undefined;

  const labelClass = cn(
    "min-w-0 flex-1 truncate text-left text-nav-fg",
    small ? "text-[13px] leading-[18px]" : "text-[14px] leading-[normal]",
  );

  const inner = (
    <>
      {/*
        The box follows the glyph, rather than holding it at 16.

        A fixed slot was invisible while every icon in here was 16px and became
        the reason the directory ignored the icon-size preset: the glyph came
        down and the box it sat in did not, so the row's text stayed where a
        16px icon had put it and the column read as two sizes at once.
      */}
      <span
        className="flex shrink-0 items-center justify-center text-nav-fg-muted"
        style={FLY_GLYPH}
      >
        {icon}
      </span>
      <span ref={labelRef} className={labelClass}>
        {label}
      </span>
      {/*
        An overlay at the row's edge, not the last thing in flow.

        In flow it would be pushed inboard by the space the text gives up for
        the PIN, which is how the two ended up the wrong way round: whichever
        mark the reserve was for, the other one drifted. Positioned against the
        wrapper below, both marks hold a column of their own — chevron at the
        edge, pin one slot in — and the text's reserve only has to be wide
        enough to clear them.

        Still a child of the row's button, so the arrow is part of the target
        that opens the level rather than a dead pixel over it.
      */}
      {onToggle && !splitChevron ? (
        <span className="absolute top-1/2 right-[8px] -translate-y-1/2">
          {cascades ? (
            // Right, because that is where the level appears — a down-chevron
            // beside a panel that opens sideways promises the wrong motion.
            <ChevronRight
              size={13}
              aria-hidden="true"
              className={cn(
                "shrink-0 motion-move",
                open ? "text-nav-fg-muted" : "text-nav-fg-subtle",
              )}
            />
          ) : (
            <ChevronDown
              size={13}
              aria-hidden="true"
              className={cn(
                "shrink-0 text-nav-fg-subtle motion-move",
                open && "rotate-180",
              )}
            />
          )}
        </span>
      ) : null}
    </>
  );

  /*
   * The chevron owns the edge; the pin sits inboard of it.
   *
   * Both marks are at the row's trailing end and only one of them can be last —
   * and it has to be the chevron, because the chevron is what says there is
   * another level and where it will appear. A pin outboard of it put the row's
   * least consequential control at the edge the eye reads first for structure,
   * and made a nested row look like a leaf with a stray arrow.
   *
   * The chevron's slot is reserved on EVERY row, disclosing or not.
   *
   * A leaf used to drop the slot and send its pin to the edge, on the argument
   * that a lone trailing mark belongs there. In a list it does not: the tree
   * mixes rows that disclose with rows that do not, at four levels of indent,
   * and letting each row decide where its pin goes put the pins on two
   * different verticals a chevron's width apart. A column of controls is read
   * as a column — the eye finds the ragged one before it finds the label — so
   * the empty slot is worth more than the 23px it costs.
   *
   * Two columns, then, always in the same place: the chevron at the edge, the
   * pin one gap inboard, and a blank where either is absent.
   */
  const trailingReserve = pinnable
    ? // chevron, its gap, the pin, and the pin's own gap
      "pr-[calc(8px+13px+10px+22px+10px)]"
    : "pr-[calc(8px+13px+10px)]";

  /** One gap inboard of the chevron column, whether or not there is a chevron. */
  const pinInset = "right-[calc(8px+13px+10px)]";

  const rowClass = cn(
    "group/row motion-tap flex w-full shrink-0 items-center gap-[10px] rounded-[9px] pl-[8px] text-left hover:bg-nav-hover hover:shadow-[inset_0_0_0_1px_var(--nav-hover-ring)]",
    ROW_HEIGHT(small),
    trailingReserve,
  );

  const row =
    onToggle && !splitChevron ? (
      <button
        ref={hostRef}
        type="button"
        data-fly-row=""
        aria-expanded={open}
        aria-controls={cascadeId}
        onClick={(e) => onToggle(e.currentTarget)}
        onPointerEnter={(e) => onHover?.(e.currentTarget)}
        className={cn(rowClass, open && "bg-nav-hover")}
      >
        {inner}
      </button>
    ) : onOpen ? (
      <button
        ref={hostRef}
        type="button"
        data-fly-row=""
        onClick={onOpen}
        onPointerEnter={(e) => onHover?.(e.currentTarget)}
        className={cn(rowClass, open && "bg-nav-hover")}
      >
        {inner}
      </button>
    ) : (
      <div ref={hostRef} className={rowClass}>
        {inner}
      </div>
    );

  /*
    Always wrapped, pinnable or not: the chevron is positioned against this,
    and a row without a pin would otherwise hang its arrow off whatever
    happened to be positioned further up the tree.
  */
  return (
    <span className="group/row relative block w-full">
      {row}
      {pinnable ? (
        <span className={cn("absolute top-1/2 z-10 -translate-y-1/2", pinInset)}>
          <PinButton productId={pinFor} size={12} />
        </span>
      ) : null}
      {/*
        The disclosure, when the row's own click went to something else.

        An overlay on the wrapper rather than a child of the row, because the
        row is a <button> in the `onOpen` case and this is a button too. It
        lands in the chevron column the reserve already holds open, so a
        split row and a whole one have their arrows on the same vertical.
      */}
      {onToggle && splitChevron ? (
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? `Collapse ${label}` : `Expand ${label}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggle(e.currentTarget);
          }}
          className="motion-tap absolute top-1/2 right-[4px] z-10 flex size-[22px] -translate-y-1/2 items-center justify-center rounded-[6px] text-nav-fg-subtle hover:bg-nav-hover hover:text-nav-fg"
        >
          <ChevronDown
            size={13}
            aria-hidden="true"
            className={cn("shrink-0 motion-move", open && "rotate-180")}
          />
        </button>
      ) : null}
    </span>
  );
}

/** An L2's pages, minus the ones that are tabs rather than places. */
function childrenOfProduct(productId: string): readonly CatalogueChild[] {
  const product = productById(productId);
  if (!product || product.tabs) return [];
  return product.children ?? [];
}

function SectionHeading({
  children,
  count,
  divider,
}: {
  children: React.ReactNode;
  count?: number;
  /** Rules off the section above. Not on the first one, which needs no rule. */
  divider?: boolean;
}) {
  return (
    <div
      className={cn(
        /*
          14 above, 6 below — `NavSectionLabel`'s own numbers.

          The column used to hand every child 10px, so the heading only had to
          add a little; with the column down to the nav's 2px the heading
          carries the whole separation, and the figures to carry it by are the
          ones the nav's own RECENT label uses. Same rhythm, both surfaces.
        */
        "flex w-full shrink-0 items-baseline gap-[6px] px-[2px] pt-[14px] pb-[6px]",
        /*
          Except the first, which has no section above it to be separated from.
          
          The 14px buys distance from the run of rows overhead. At the top of the
          panel there is no run — just the panel's own header, which already
          carries its 4px — so the same 14px was 14px of nothing between
          "Recents" and "Pinned". The `first:` variant keeps this self-
          maintaining: whichever section happens to lead the list is the one
          that pays the reduced rate.
          
          12, not 0: the heading still needs to sit clear of the panel's title
          rather than tuck under it. With the header's own 4px and the column's
          2px that lands 20px between the two, which is the figure this was
          tuned to by eye — 10px read as the two lines belonging to each other.
        */
        "first:pt-[12px]",
        divider &&
          "mt-[6px] pt-[16px] shadow-[inset_0_1px_0_0_var(--nav-divider)]",
      )}
    >
      <h3 className="text-[13px] leading-[normal] font-semibold whitespace-nowrap text-nav-fg">
        {children}
      </h3>
      {count !== undefined ? (
        <span className="text-[12px] leading-none text-nav-fg-subtle tabular-nums">
          {count}
        </span>
      ) : null}
    </div>
  );
}
