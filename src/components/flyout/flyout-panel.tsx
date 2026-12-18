"use client";

import * as React from "react";
import { AI_BOTTOM_SLOT } from "@/components/flyout/flyout-config";
import { PANEL_TITLE } from "@/components/flyout/types";
import { CirclePlus, Image, Plus, RotateCcw, X } from "lucide-react";

import { AGENCY_L2_MIME, L2_MIME, L3_MIME } from "@/components/nav/nav-drag";
import {
  AddPicker,
  pickerToast,
  type AddPickerResult,
} from "@/components/nav/add-picker";
import { agencyBuckets } from "@/components/nav/agency-config";
import { useAgencyLayout } from "@/components/nav/agency-layout";
import { childById, productById } from "@/components/nav/catalogue";
import {
  childrenFor,
  labelForProduct,
  lostAllChildren,
  UNGROUPED_ID,
} from "@/components/nav/grouping";
import { PROPOSED_SETTINGS_ID } from "@/components/nav/proposed-ia";
import {
  productMenuActions,
} from "@/components/nav/product-options";
import { useNavLayout } from "@/components/nav/nav-layout-provider";
import {
  RowMenu,
  useRowMenu,
  type RowMenuAction,
} from "@/components/nav/row-menu";
import { RowSeam } from "@/components/nav/row-seam";
import {
  GET_APP_FLYOUT_ID,
  getAppFlyout,
  useGetAppNavLabel,
} from "./get-app-flyout";
import type { SurfaceTheme } from "@/design/theme";
import { useTheme } from "@/components/theme/theme-provider";
import { usePromosHeld } from "@/components/nav/nav-tour";
import { cn } from "@/lib/utils";
import { useDragTypes } from "@/lib/use-drag-active";
import type { TransitionPhase } from "@/lib/use-exit-transition";
import { useScrollEdges } from "@/lib/use-scroll-edges";
import { BottomSlot } from "./bottom-slot";
import { FeaturedPromoCard } from "@/components/nav/featured-panel";
import { FlyoutActionRow } from "./flyout-action-row";
import { IconPicker, useIconPicker } from "@/components/nav/icon-picker";
import { nameForIcon } from "@/components/nav/icon-catalogue";
import {
  FlyoutRow,
  PANEL_HEADER_PL,
  PANEL_HEADER_PR,
  type FlyoutChildEdit,
  type FlyoutRowEdit,
  FlyoutChildRows,
} from "./flyout-row";
import { FlyoutCascade } from "./flyout-cascade";
import { useHoverDwell } from "@/lib/use-hover-dwell";
import { focusFirstItem, restoreFocus } from "@/lib/a11y";
import type { FlyoutChildItem, FlyoutConfig } from "./types";
import { FLY_ROW_SELECTOR, FLYOUT_PANEL_ID } from "./types";


interface FlyoutPanelProps {
  config: FlyoutConfig;
  /** Distance from the viewport's left edge — 272 when open, 64 when collapsed. */
  offsetLeft: number;
  /**
   * Distance from the row's top edge — the canvas gap, so the panel's top lines
   * up with the nav card's.
   *
   * It briefly cleared the app bar as well in the joined arrangement, so the
   * breadcrumb stayed uncovered. That was wrong: it left the panel 48px shorter
   * than the nav it docks against, and the two are meant to read as one
   * surface. Matching the nav wins; the bar is a transient thing to cover.
   */
  offsetTop: number;
  theme: SurfaceTheme;
  phase: TransitionPhase;
  /** Keeps the panel alive while the pointer is inside it. */
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  onClose: () => void;
  /** Fired for row and L2-child clicks — the shell routes them to pages. */
  /**
   * Fired for a row's page. `keepOpen` is set when the click opened a
   * disclosure and landed on its first child — the panel has to survive that,
   * because picking from the list it just opened is the next thing you do.
   */
  onNavigate?: (id: string, keepOpen?: boolean) => void;
}

/**
 * Rows past this point animate with the same delay as the last one. Without a
 * cap, Everything-sized lists would still be cascading seconds after the panel
 * has settled.
 */
const MAX_STAGGERED_ROWS = 12;

/**
 * A chrome row's name with the platforms dropped, for the editing mode.
 *
 * A rename wins outright — someone who has called it "Apps" gets "Apps",
 * brackets or no brackets, because the qualifier is ours and the name is
 * theirs. Only the shipped label is shortened, and only by taking the bracket
 * off the end.
 */
function shortChromeLabel(
  layout: ReturnType<typeof useNavLayout>,
  id: string,
): string {
  const label = layout.productLabelFor(id);
  const at = label.indexOf(" (");
  return at > 0 ? label.slice(0, at) : label;
}

/**
 * The panel is being driven from the keyboard, so closing it should hand focus
 * back to the row that has it open now — which may not be the one that first
 * opened it.
 */
function noteKeyboard(memory: { opener: HTMLElement | null; keyboard: boolean }) {
  memory.keyboard = true;
  memory.opener =
    document.querySelector<HTMLElement>(
      `[aria-controls="${FLYOUT_PANEL_ID}"][aria-expanded="true"]`,
    ) ?? memory.opener;
}

/** The seam menu's one view, opened directly rather than via a menu entry. */

/**
 * The 360px flyout from left-nav.pen: absolutely positioned against the nav's
 * right edge, padded 14px with 16px at the bottom, 10px between blocks, and a
 * flex spacer that pins the bottom slot to the base of the panel.
 */
export function FlyoutPanel({
  config,
  offsetLeft,
  offsetTop,
  theme,
  phase,
  onPointerEnter,
  onPointerLeave,
  onClose,
  onNavigate,
}: FlyoutPanelProps) {
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);

  /*
   * Whether this panel's rows are editable, worked out here rather than passed
   * in.
   *
   * Everything the answer needs is already to hand: the store says the nav is
   * being edited and who may, and `config.id` says which category this panel
   * belongs to. Threading it down from the shell would add a prop to every
   * caller for a fact this component can read for itself — and would have to be
   * remembered by the panels that are NOT categories (Recent, Favorites, the
   * agency's own), which get no editing precisely because there is no tree
   * behind them.
   */
  const layout = useNavLayout();
  const category = layout.groups.find(
    (g) =>
      g.id === config.id &&
      g.id !== UNGROUPED_ID &&
      /*
       * Settings is not an editable category.
       *
       * It is a bucket in the tree, which is why it resolves as a group at all —
       * but in the nav it is the bottom-anchored row, and what is in it is the
       * platform's own surface rather than the account's arrangement of its
       * products. An admin reordering Billing above My Profile is not customising
       * their nav, they are editing a settings page from the wrong place.
       */
      g.id !== PROPOSED_SETTINGS_ID,
  );
  /**
   * The nav is in edit mode, whether or not THIS panel's rows can be edited.
   *
   * The ring follows the mode: Recent and Quick Actions are not categories and
   * their rows stay read-only, but they still dock into the nav's right edge, so a
   * panel wearing its ordinary border while the nav wears the mode's ring would
   * break the outline in the middle.
   */
  const navEditing = layout.state.editing && layout.can.customise;
  const {
    editTreatment,
    l3Arrange,
    l3Disclosure,
    flyoutTrigger,
    navOnPlane,
    flyoutShadow,
    flyoutShape,
    flyoutCardBorder,
    addProductStyle,
    addProductSpot,
    addPickerCommit,
    navFeaturedAiCarousel,
  } = useTheme().effective;
  const promosHeld = usePromosHeld();
  /* See the title below. */
  const appsRowName = useGetAppNavLabel();
  /*
   * As a card the panel stops being an extension of the nav, so the two
   * rules that make it one stop applying: it keeps a gap at both ends
   * whatever the plane says, and it rounds all four corners rather than
   * squaring the edge it docks against.
   */
  const asCard = flyoutShape === "card";
  // The same axis the rows read for themselves; the cascade renders them from
  // out here, so it has to answer the question too.
  const { tabsInNav } = useTheme();

  /*
   * The cascade stack: one entry per open dropdown, outermost first.
   *
   * Held here rather than in the rows because a level REPLACES everything below
   * it — opening a sibling's dropdown has to close the one that was up, and a
   * row that owned its own open flag could not know about its siblings. The
   * panel is the smallest thing that can see them all.
   */
  const [cascade, setCascade] = React.useState<
    { id: string; label: string; nodes: readonly FlyoutChildItem[]; anchor: { top: number; right: number } }[]
  >([]);

  /*
   * Cleared whenever the panel itself changes.
   *
   * The dropdowns are portalled to <body>, so nothing about unmounting this
   * panel takes them with it — switch category with one open and its rows would
   * hang in space over a panel they no longer belong to.
   *
   * Adjusted during render rather than in an effect, which is the pattern the
   * rest of this codebase uses for derived state: an effect would paint one
   * frame of the old cascade over the new panel, and lint rightly refuses
   * setState in one.
   */
  const [cascadeOwner, setCascadeOwner] = React.useState(config.id);
  if (cascadeOwner !== config.id) {
    setCascadeOwner(config.id);
    if (cascade.length > 0) setCascade([]);
  }

  /*
   * The same dwell the L1 rows use, one level in — see use-hover-dwell.ts.
   *
   * The cascade sits to the right of this panel exactly as this panel sits to
   * the right of the nav, so reaching it means cutting the corner across two or
   * three sibling L2 rows. Swapping on contact rewrote the dropdown the pointer
   * was travelling towards, which is the same bug at a smaller scale and reads
   * worse here: the L3 list is what you were already looking at.
   */
  const { defer: deferCascade, cancel: cancelCascade } = useHoverDwell();

  /*
   * Hover only moves a cascade that is already open.
   *
   * Nothing opens on a rollover — that is the whole difference between sticky
   * and hover mode. A row with no children closes the stack at its level,
   * because leaving the last dropdown up while the pointer sits on a leaf would
   * attach it to a row it does not belong to.
   */
  const hoverCascade = React.useCallback(
    (
      id: string,
      label: string,
      nodes: readonly FlyoutChildItem[],
      el: HTMLElement,
      level: number,
    ) => {
      /*
       * The box is measured NOW, not when the timer fires.
       *
       * By then the pointer has moved on and the element may have scrolled;
       * reading it late would anchor the dropdown to wherever the row had got
       * to rather than to the row that was hovered.
       */
      const box = el.getBoundingClientRect();
      const anchor = { top: box.top, right: box.right };
      /*
       * Closing is immediate; opening waits.
       *
       * A leaf row says "close the stack at my level", and that is not a switch
       * anyone has to be protected from — holding it would leave a dropdown
       * hanging off a row with no children while the pointer sat on it.
       */
      if (nodes.length === 0) {
        cancelCascade();
        setCascade((c) => (c.length <= level ? c : c.slice(0, level)));
        return;
      }
      deferCascade(`${level}:${id}`, () => {
        setCascade((c) => {
          if (c.length <= level) return c;
          if (c[level]?.id === id) return c;
          return [...c.slice(0, level), { id, label, nodes, anchor }];
        });
      });
    },
    [deferCascade, cancelCascade],
  );

  const openCascade = React.useCallback(
    (
      id: string,
      label: string,
      nodes: readonly FlyoutChildItem[],
      el: HTMLElement,
      level: number,
    ) => {
      // An empty node list is how a row says "close mine" — see the rows'
      // onClick. Truncating at `level` drops it and everything under it.
      /*
       * A click beats its own pending hover.
       *
       * Clicking a row means having crossed it, so a deferred switch for that
       * very row — or for a sibling passed on the way — may still be armed. Let
       * it fire and it lands a few hundred milliseconds after the click and
       * silently replaces what the click opened.
       */
      cancelCascade();
      if (nodes.length === 0) {
        setCascade((c) => c.slice(0, level));
        return;
      }
      const box = el.getBoundingClientRect();
      setCascade((c) => [
        ...c.slice(0, level),
        { id, label, nodes, anchor: { top: box.top, right: box.right } },
      ]);
    },
    [cancelCascade],
  );
  const editing = navEditing && category !== undefined;
  /*
   * No rename state in this panel any more.
   *
   * Every row it draws is a catalogue product or one of the two companion-app
   * downloads, and none of their names are the account's to change — so there
   * is no row the field could open on. Ashwin, Sep 28.
   */
  const [lifted, setLifted] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const dragTypes = useDragTypes();
  /*
   * Nothing is lifted once the drag is over, whoever ended it.
   *
   * `lifted` is this panel's own state and is cleared by `onDragEnd` — which
   * only fires if the drag ends on the element that started it. Drag a row out
   * of CRM's panel and drop it on Marketing in the nav column and that never
   * happens: the row leaves, this component keeps the same instance and is
   * handed a different config, and the id it was told was in flight is still
   * set. The moved row then arrives in its new panel wearing the lifted
   * treatment — a dashed outline with everything but the grip invisible —
   * which reads as a row that has lost its name. Ashwin, Oct 9.
   *
   * Derived rather than cleared in an effect: `useDragTypes` already knows
   * whether ANY drag is in flight, so "lifted" is simply "lifted, and still
   * dragging". A state that cannot outlive the gesture it describes needs no
   * cleanup to go wrong.
   */
  const dragging = dragTypes.length > 0;
  const liftedNow = dragging ? lifted : null;
  const overNow = dragging ? over : null;
  const menu = useRowMenu();
  /**
   * The kebab the open menu came out of.
   *
   * `useRowMenu` keeps a rect, which is all a menu needs — but the icon picker
   * anchors to an element, and "Change icon" opens one from inside the menu. So
   * the element is held here as well, as the nav's own rows already do.
   */
  const [menuTrigger, setMenuTrigger] = React.useState<HTMLElement | null>(
    null,
  );
  /** Which seam's add-picker is open, anchored to the plus that opened it. */
  const [adding, setAdding] = React.useState<{
    index: number;
    anchor: DOMRect;
    /**
     * Fill a ROW rather than the panel, when the picker was opened from one.
     *
     * Absent for the panel's own plus, which adds an L2. Present for a
     * product's "Add a product", which is the only way back into a row whose
     * children have all been moved out — see `lostAllChildren`. Same
     * popover, same options, different destination.
     */
    parentId?: string;
    /**
     * The panel the picker belongs to, measured when it opened.
     *
     * Taken from the trigger's own dialog ancestor rather than a ref: both
     * entry points — the plus at the foot of the list and a row's kebab —
     * are inside it, so `closest` answers for either without this component
     * having to hold a ref it otherwise has no use for.
     */
    host?: DOMRect | null;
  } | null>(null);

  /** Where every other category is, for this panel's Move-to lists. */
  const destinations = layout.groups.filter(
    (g) => g.id !== UNGROUPED_ID && g.id !== PROPOSED_SETTINGS_ID,
  );

  const picker = useIconPicker();

  /*
   * A category holding one product has nothing to reorder.
   *
   * The menu already knows — `onMoveUp` and `onMoveDown` are both omitted at
   * a list of one, so both entries render greyed. The grip did not, and it
   * was the louder of the two: a handle that appears on hover, lifts the row
   * and then has nowhere to put it down. Both seams in a one-row panel are
   * the same position, so the drag was always a no-op dressed as a gesture.
   * Ashwin, Sep 24.
   *
   * It costs nothing real. Dragging out of a panel was never how a product
   * changes category — only one panel is open at a time, so the only drop
   * targets a lifted row has are this panel's own seams. "Move to" on the
   * row's menu is the way across, and it is unaffected.
   */
  const lonely = (category?.productIds.length ?? 0) < 2;

  const editFor = (productId: string): FlyoutRowEdit | undefined => {
    if (!editing || !category) return undefined;
    return {
      /*
       * Every row this builds is a catalogue product, so none of them may be
       * renamed — the name is the platform's, not the account's. Sep 28,
       * Ashwin. The row keeps its kebab, its eye and its drag: hiding or
       * refiling a product is still the account's business.
       */
      renameBlocked: "Product names can't be renamed",
      renaming: false,
      onStartRename: () => undefined,
      onCommitRename: () => undefined,
      onCancelRename: () => undefined,
      onOpenMenu: (trigger) => {
        setMenuTrigger(trigger);
        menu.open(productId, trigger);
      },
      // Icons are governance, so they follow `regroup` — the same gate the
      // nav's own rows use, rather than a second rule for the same action.
      ...(layout.can.regroup
        ? { onPickIcon: (trigger: HTMLElement) => picker.open(productId, trigger) }
        : {}),
      hidden: layout.isRowHiddenDeep(productId),
      onToggleHidden: () => layout.toggleRowHidden(productId),
      /*
        No grip on a lone row — see `lonely`. `FlyoutRowEdit` draws the handle
        from the presence of `onDragStart`, so withholding it is how the row
        stops advertising a move it cannot make.
      */
      ...(lonely
        ? {}
        : {
            onDragStart: (e: React.DragEvent) => {
              e.dataTransfer.setData(L2_MIME, productId);
              e.dataTransfer.setData(
                "text/plain",
                layout.productLabelFor(productId),
              );
              e.dataTransfer.effectAllowed = "move";
              setLifted(productId);
            },
          }),
      /*
       * A row here is not a drop target.
       *
       * Reordering asks "between which two?", and the answer is a line in the
       * seam it would land in — the same gesture the nav's categories use. A
       * highlighted row would say "inside this one", and a row inside a row is
       * not something the nav has. Refusing is simply never calling
       * preventDefault, which is how the browser says no.
       */
      /*
        ...except for a CHILD, which is the one payload that means something.

        The rule above is about L2-on-L2: a product dropped on a product
        promised nesting the nav does not have. L3-on-L2 is the opposite case
        — "inside this one" is exactly what the gesture means, and since Oct 9
        exactly what the store can do. So the refusal is now per payload
        rather than blanket, which is what having distinct MIME types was for.
      */
      /*
        ...and since Oct 22, a CHILDLESS L2 as well — Ashwin.

        The rule above said L2-on-L2 promised nesting the nav does not have.
        It has it now, for the one case that cannot deepen the tree: a
        product with no pages of its own becomes a page of the row it is
        dropped on. A product that OWNS pages still refuses, because
        accepting it would arrive carrying a fourth rung nothing below can
        draw — see `withChildFiled`, which enforces the same condition in
        the store so the drag and the write cannot disagree about it.

        Read off the DRAGGED row rather than the dragged type: both payloads
        are `L2_MIME`, and what separates them is a fact about the row, not
        about the gesture.
      */
      onDragOver: (e: React.DragEvent) => {
        const takesChild = e.dataTransfer.types.includes(L3_MIME);
        const dragged = e.dataTransfer.types.includes(L2_MIME)
          ? liftedNow
          : null;
        const hit = dragged === null ? undefined : productById(dragged);
        const demotable =
          hit !== undefined &&
          dragged !== productId &&
          (hit.children?.length ?? 0) === 0;
        if (!takesChild && !demotable) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        setOver(productId);
      },
      onDragLeave: () => setOver((o) => (o === productId ? null : o)),
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        setOver(null);
        setLifted(null);
        const childId = e.dataTransfer.getData(L3_MIME);
        if (childId) {
          layout.moveChildToProduct(childId, productId);
          return;
        }
        // A childless product, demoted into this row. The store refuses
        // anything else, so this can hand the id over without re-checking.
        const rowId = e.dataTransfer.getData(L2_MIME);
        if (rowId && rowId !== productId)
          layout.moveChildToProduct(rowId, productId);
      },
      onDragEnd: () => {
        setLifted(null);
        setOver(null);
      },
      over: overNow === productId,
      lifted: liftedNow === productId,
    };
  };

  /**
   * Editing for the rows inside a row.
   *
   * Icons only, and behind `regroup` like every other icon in the nav: an L3's
   * glyph is often inferred from its label rather than authored, so it is the
   * one property of a sub-page an account has a real reason to correct.
   */
  const childEdit: FlyoutChildEdit | undefined =
    editing && layout.can.regroup
      ? {
          onPickIcon: (childId, trigger) => picker.open(childId, trigger),
          /*
            Hiding, from the row rather than from the menu.

            The kebab's Remove already calls this; what the row was missing is
            the way BACK. A hidden child is drawn faded in edit mode with the
            eye on it — out of the mode it is simply gone — so the eye is the
            only control that can undo the decision, and it has to live on the
            row it undoes. See `childrenFor`, which does the filtering.
          */
          // The DEEP question — a page under a hidden product reads
          // hidden too. See isRowHiddenDeep.
          hidden: (childId: string) => layout.isRowHiddenDeep(childId),
          onToggleHidden: (childId: string) => layout.toggleRowHidden(childId),
          onOpenMenu: (childId, trigger) => {
            setMenuTrigger(trigger);
            menu.open(childId, trigger);
          },
          /*
            Refill an emptied row from inside it.

            The same picker the row's kebab opens, with the same parent —
            one surface, reached from the two places a reader looks when a
            row is marked: the menu, and the row itself.
          */
          onAdd: (trigger: HTMLElement, parentId: string) =>
            setAdding({
              index: 0,
              anchor: trigger.getBoundingClientRect(),
              parentId,
              host:
                trigger.closest('[role="dialog"]')?.getBoundingClientRect() ??
                null,
            }),
          /*
            The drag half, only while L3 rows are arrangeable.
            See L3_ARRANGE_DEFAULT.
          */
          ...(l3Arrange
            ? {
                onDragStart: (childId: string, e: React.DragEvent) => {
                  e.dataTransfer.setData(L3_MIME, childId);
                  e.dataTransfer.setData(
                    "text/plain",
                    layout.productLabelFor(childId),
                  );
                  e.dataTransfer.effectAllowed = "move";
                  setLifted(childId);
                },
                onDragEnd: () => setLifted(null),
                liftedId: liftedNow,
                seam: (parentId: string, index: number) => (
                  <RowSeam
                    key={`child-seam-${parentId}-${index}`}
                    dragTypes={dragTypes}
                    accepts={[L3_MIME]}
                    onDrop={(id) => dropChildAt(id, parentId, index)}
                    /*
                      A plus between the L3s too — Ashwin, Oct 23.

                      The seams here could already RECEIVE a drop and could
                      not start one, so the only way to put a row at a
                      particular place in a child list was to add it
                      somewhere and drag it. The L2 seams have carried a plus
                      since they shipped; this is the same control one rung
                      down, with the parent row as the destination.
                    */
                    onAdd={(trigger) =>
                      setAdding({
                        index,
                        anchor: trigger.getBoundingClientRect(),
                        parentId,
                        host:
                          trigger
                            .closest('[role="dialog"]')
                            ?.getBoundingClientRect() ?? null,
                      })
                    }
                    addLabel="Add a product here"
                    // 1px, not the seam's own 2: the child list sets its rows
                    // a pixel apart, and a seam that pulls two would close a
                    // gap that is not there.
                    pull="1px"
                    reach={10}
                  />
                ),
              }
            : {}),
        }
      : undefined;

  /*
   * Where a child dropped into seam `index` of `parentId` lands.
   *
   * The same arithmetic the L2 rows use — travelling down means the row has
   * already left a hole above the target, so the index comes back one — over
   * `panelRowsFor`/`movePanelRow`, which were built for the nav's own panel
   * and turn out to be exactly the right shape: a stored order that is a diff
   * against an authored list, keyed by an arbitrary panel id. A product's id
   * is as good a key as a panel's.
   *
   * Only within one parent. Moving a child UNDER A DIFFERENT product is not a
   * move the store can make: the catalogue is a frozen literal, `panelOrder`
   * records order rather than membership, and there is nothing anywhere that
   * says a child belongs somewhere other than where it was authored. That
   * needs new state, and inventing it inside a drop handler is how a nav ends
   * up with rows nothing can resolve.
   */
  const dropChildAt = (childId: string, parentId: string, index: number) => {
    /*
      The RESOLVED list, not the catalogue's.

      Both ends of a reorder have to count in the same list or the arithmetic
      is against a different column from the one on screen — and the resolved
      list is the one that is drawn: it has the account's re-homed children in
      it and its lifted ones out. See `childrenFor`.
    */
    const defaults = layout.childrenOf(parentId).map((c) => c.id);
    if (!defaults.includes(childId)) return;
    const order = layout.panelRowsFor(parentId, defaults);
    const from = order.indexOf(childId);
    if (from < 0) return;
    const to = from < index ? index - 1 : index;
    if (to !== from) layout.movePanelRow(parentId, defaults, childId, to);
  };


  /*
   * The agency tree's panels, which are a second thing this component draws.
   *
   * Nothing above knows the difference — the shell hands over a FlyoutConfig
   * either way — so the panel asks the agency store directly, exactly as it
   * already asks the catalogue store whether `config.id` is one of its
   * categories. What comes back is narrower: these rows reorder and do nothing
   * else, because a bucket's contents are platform IA rather than an
   * arrangement of products the agency owns.
   */
  const agency = useAgencyLayout();
  const agencyBucket = agencyBuckets.find(
    (b) => b.id === config.id && b.children.length > 0,
  );
  const agencyEditing = navEditing && agencyBucket !== undefined;

  /*
   * The nav's own panel: authored rows, but an account's to arrange.
   *
   * Neither a category nor an agency bucket, so neither branch above claims it
   * — and yet its two rows are destinations like any other: you can keep one,
   * call it something else, give it a glyph, put them in the order you use them
   * in, or switch one off. All four are per-row facts the store already holds,
   * keyed by id; the only thing missing was a panel willing to offer them.
   */
  const chromePanel = config.id === GET_APP_FLYOUT_ID;
  const chromeEditing = navEditing && chromePanel;

  /** The authored order, which a saved one is a diff against. */
  const chromeDefaults = React.useMemo(
    () =>
      chromePanel
        ? getAppFlyout.entries.flatMap((e) =>
            e.kind === "item" ? [e.item.id] : [],
          )
        : [],
    [chromePanel],
  );
  const panelRowsFor = layout.panelRowsFor;
  const chromeOrder = React.useMemo(
    () => (chromePanel ? panelRowsFor(GET_APP_FLYOUT_ID, chromeDefaults) : []),
    [chromePanel, chromeDefaults, panelRowsFor],
  );

  /** The authored panel order, as ids — what a saved order is a diff against. */
  const agencyDefaults = React.useMemo(
    () => (agencyBucket ? agencyBucket.children.map((c) => c.id) : []),
    [agencyBucket],
  );
  /*
   * Memoised, not merely computed: it is a fresh array every call, and the
   * entry list below keys off it — an unmemoised order would rebuild the rows
   * on every render and restart their entrance animation mid-panel.
   */
  const agencyBucketId = agencyBucket?.id;
  const childOrderFor = agency.childOrderFor;
  const agencyOrder = React.useMemo(
    () =>
      agencyBucketId ? childOrderFor(agencyBucketId, agencyDefaults) : [],
    [agencyBucketId, agencyDefaults, childOrderFor],
  );

  /*
   * The rows this panel actually draws, in this agency's order.
   *
   * Applied here rather than in `agencyFlyouts` because that map is a module
   * constant built once at import — a projection of the authored config, with
   * no store to read. Rebuilding it per render in the shell would push the
   * agency's edits through three components that have no other reason to know
   * about them.
   */
  const entries = React.useMemo(() => {
    if (chromePanel) {
      const byId = new Map(
        config.entries.flatMap((e) => (e.kind === "item" ? [[e.item.id, e]] : [])),
      );
      return chromeOrder.flatMap((id) => {
        const entry = byId.get(id);
        if (!entry || entry.kind !== "item") return [];
        // Switched-off rows stay on screen while editing, faded, because the
        // eye that brings one back is on the row itself.
        if (layout.isRowHidden(id) && !chromeEditing) return [];
        return [
          {
            ...entry,
            item: {
              ...entry.item,
              /*
                Through the store: a renamed or re-iconed row has to look
                renamed everywhere, and the dock is already reading these.

                And short while editing. The mode adds a grip, an eye and a
                kebab to a row whose name already carries four platform names
                in brackets — the label won, the controls were pushed off the
                panel's edge, and reaching the kebab meant scrolling sideways
                in a 360px panel. The brackets answer "which platforms", which
                is a browsing question; arranging is a different job and does
                not need them.
              */
              label: chromeEditing
                ? shortChromeLabel(layout, id)
                : layout.productLabelFor(id),
              icon: layout.productIconFor(id),
            },
          },
        ];
      });
    }
    /*
      A category's rows, with their name and glyph read back from the STORE.

      `config.entries` is built when the panel's config is, and a row that
      arrives later — moved in from another category — carries whatever that
      build gave it. Rows have turned up in edit mode with no label and no
      glyph at all (Ashwin, Oct 9, moving Contacts into Automation), which is
      what an entry whose metadata never got filled in looks like.

      Resolving here makes the panel independent of when its config was built:
      the label and the icon come from the same resolvers the nav column and
      the dock use, so a row cannot be drawn one way here and another way
      three pixels to the left. The chrome panel has done this since it
      shipped, for the same reason — this extends it to the rest.
    */
    if (category) {
      return config.entries.map((entry) =>
        entry.kind === "item"
          ? {
              ...entry,
              item: {
                ...entry.item,
                label: layout.productLabelFor(entry.item.id),
                icon: layout.productIconFor(entry.item.id),
              },
            }
          : entry,
      );
    }
    if (!agencyBucket) return config.entries;
    const byId = new Map(
      config.entries.flatMap((e) => (e.kind === "item" ? [[e.item.id, e]] : [])),
    );
    // An agency panel is item rows and nothing else. If that ever stops being
    // true, the authored order stands rather than the headings being sorted
    // into the middle of the list.
    if (byId.size !== config.entries.length) return config.entries;
    return agencyOrder.flatMap((id) => {
      const entry = byId.get(id);
      return entry ? [entry] : [];
    });
  }, [
    agencyBucket,
    agencyOrder,
    category,
    config.entries,
    chromePanel,
    chromeOrder,
    chromeEditing,
    layout,
  ]);

  /** Where a row dropped into seam `index` lands, in the panel's own order. */
  const dropAgencyRowAt = (rowId: string, index: number) => {
    if (!agencyBucket) return;
    const from = agencyOrder.indexOf(rowId);
    if (from < 0) return;
    // The seams are positions BETWEEN rows, so seam 2 means "third". A row
    // travelling down leaves everything below it one place higher, which is
    // why the target index comes down by one in that direction.
    const to = from < index ? index - 1 : index;
    agency.moveChildTo(agencyBucket.id, agencyDefaults, rowId, to);
  };

  /** Where a row dropped into seam `index` lands, in this panel's own order. */
  const dropChromeRowAt = (rowId: string, index: number) => {
    const from = chromeOrder.indexOf(rowId);
    if (from < 0) return;
    // Same arithmetic as everywhere else: a row travelling down leaves
    // everything below it one place higher.
    const to = from < index ? index - 1 : index;
    layout.movePanelRow(GET_APP_FLYOUT_ID, chromeDefaults, rowId, to);
  };

  /**
   * The full set, for the nav's own rows: rename, icon, hide, reorder.
   *
   * Everything a category's row gets except moving to another category and
   * being removed from the nav — there is no category to move to, and what
   * puts these rows on screen is an axis rather than a list they could be
   * taken out of. Hiding is the reversible version of removal and is the one
   * these rows can honour.
   */
  const chromeEditFor = (rowId: string): FlyoutRowEdit | undefined => {
    if (!chromeEditing) return undefined;
    return {
      /*
       * Not renameable, for the same reason the catalogue's products are not.
       *
       * "Mobile app" and "Desktop app" are the platform's words for two
       * downloads, not the account's word for a shelf — and this panel is the
       * one place they can be reached, so a rename here was the only rename
       * in the nav that could still put an account's private name on a
       * platform destination. The L1 above them stays renameable: THAT row is
       * the account's, which is exactly the line CHROME_TAIL_IDS draws.
       * Ashwin, Sep 28.
       */
      renameBlocked: "Product names can't be renamed",
      renaming: false,
      onStartRename: () => undefined,
      onCommitRename: () => undefined,
      onCancelRename: () => undefined,
      ...(layout.can.regroup
        ? {
            onPickIcon: (trigger: HTMLElement) => picker.open(rowId, trigger),
          }
        : {}),
      hidden: layout.isRowHiddenDeep(rowId),
      onToggleHidden: () => layout.toggleRowHidden(rowId),
      // The same verbs the drag and the glyph offer, reachable by keyboard —
      // which is the kebab's whole job on the rows one level up.
      onOpenMenu: (trigger) => {
        setMenuTrigger(trigger);
        menu.open(rowId, trigger);
      },
      onDragStart: (e) => {
        e.dataTransfer.setData(L2_MIME, rowId);
        e.dataTransfer.effectAllowed = "move";
        setLifted(rowId);
      },
      // A row is not a drop target; the seam between two rows is. Same rule as
      // every other list in here.
      onDragOver: () => {},
      onDragLeave: () => {},
      onDrop: () => {},
      onDragEnd: () => {
        setLifted(null);
        setOver(null);
      },
      over: false,
      lifted: liftedNow === rowId,
    };
  };

  /** A seam between the nav's own rows. Drop-only: the pair is authored. */
  const chromeSeam = (index: number) => (
    <RowSeam
      key={`chrome-seam-${index}`}
      dragTypes={dragTypes}
      accepts={[L2_MIME]}
      onDrop={(id) => dropChromeRowAt(id, index)}
      reach={12}
    />
  );

  const agencyEditFor = (rowId: string): FlyoutRowEdit | undefined => {
    if (!agencyEditing || !agencyBucket) return undefined;
    return {
      onDragStart: (e) => {
        e.dataTransfer.setData(AGENCY_L2_MIME, rowId);
        e.dataTransfer.effectAllowed = "move";
        setLifted(rowId);
      },
      /*
       * A row here is not a drop target, at either scope.
       *
       * Reordering asks "between which two?", and the seam is where that is
       * answered. A highlighted row would promise nesting, and an agency panel
       * has no nesting to offer.
       */
      onDragOver: () => {},
      onDragLeave: () => {},
      onDrop: () => {},
      onDragEnd: () => {
        setLifted(null);
        setOver(null);
      },
      over: false,
      lifted: liftedNow === rowId,
    };
  };

  /**
   * A seam between two agency rows. Drop-only: there is nothing to add.
   *
   * The sub-account seam doubles as "+ add here" because a category is filled
   * from a catalogue. A bucket is not — its contents ship with the platform —
   * so the plus would open a picker with nothing to pick.
   */
  const agencySeam = (index: number) => (
    <RowSeam
      key={`agency-seam-${index}`}
      dragTypes={dragTypes}
      accepts={[AGENCY_L2_MIME]}
      onDrop={(id) => dropAgencyRowAt(id, index)}
      reach={12}
    />
  );

  /** Where a row dropped into seam `index` lands, in the group's own order. */
  const dropRowAt = (productId: string, index: number) => {
    if (!category) return;
    const from = category.productIds.indexOf(productId);
    if (from < 0) {
      // From another category: it arrives here rather than moves within.
      layout.moveProductToGroup(productId, category.id, index);
      return;
    }
    const to = from < index ? index - 1 : index;
    if (to !== from) layout.moveProductWithinGroup(category.id, from, to);
  };

  /**
   * Everything that could go in this category, as the nav's own tree.
   *
   * Categories to walk into, products to pick — the same shape as the nav, so
   * finding one is the same act as knowing where it lives. Rows already in this
   * category are left out, since the list is for adding and they are already here.
   */
  /*
   * What the picker offers, now three levels deep.
   *
   * `productTreeOptionsDeep` carries each product's children as a third rung,
   * so "add an L3" is reachable from the same menu rather than from a second
   * one — and the exclusion runs at every level, so a row already in this
   * list is not offered to be added to it again.
   *
   * Picking is a MOVE, and it always was: every add verb routes through
   * `withProductFiled`, which filters the id out of every other group. A row
   * lives in one place, which is Ashwin's rule and was already the reducer's.
   * The one thing the deep picker adds is that a CHILD can now be the thing
   * moved — see `moveChildToProduct`.
   */

  /*
    The "add one more" control, built once.

    Two styles and two placements, and every combination is the same
    button — see ADD_PRODUCT_STYLES and ADD_PRODUCT_SPOTS.
  */
  const addProductButton = category ? (
    <button
      type="button"
      onClick={(e) =>
        setAdding({
          index: category.productIds.length,
          anchor: e.currentTarget.getBoundingClientRect(),
          host:
            e.currentTarget.closest('[role="dialog"]')?.getBoundingClientRect() ??
            null,
        })
      }
      className={cn(
        "motion-tap flex h-[36px] w-full items-center gap-[10px] rounded-[7px] px-[8px] text-[13.5px] leading-[normal] font-medium outline-none active:scale-[0.99]",
        /*
          Centred in the dashed outline, left-aligned in the bare row.

          The outline is a BOX — an empty slot waiting to be filled — and
          its contents centre the way a button's do. The bare row is a row:
          it sits in a column of rows whose glyphs and labels all start at
          the same x, and centring it would break the one alignment that
          makes a list scannable. Ashwin, Oct 16.
        */
        addProductStyle === "dashed"
          ? "justify-center text-center"
          : "text-left",
        addProductStyle === "dashed"
          ? /*
              The nav's own dashed add row, matched exactly — the row
              indent, subtle ink, a dashed outline in the divider colour.
              It is the outline of a row that does not exist yet, which is
              why it is not filled.
            */
            "text-nav-fg-subtle outline-1 outline-dashed outline-[var(--hr-gray-300)] hover:bg-nav-hover hover:text-nav-fg"
          : /*
              The rail's "Create sub-account" row: a glyph, a label, and
              nothing else. No outline, no fill.
            */
            "text-nav-fg-muted hover:bg-nav-hover hover:text-nav-fg",
      )}
    >
      {/*
        The ringed plus is the rail's own "Create sub-account" glyph, which
        is what this row is copying. The dashed variant keeps the bare plus:
        inside an outline, a second ring is a circle in a box.
      */}
      {addProductStyle === "dashed" ? (
        <Plus size={16} aria-hidden="true" className="shrink-0" />
      ) : (
        <CirclePlus size={18} aria-hidden="true" className="shrink-0" />
      )}
      Add a product
    </button>
  ) : null;

  /*
    `addActions` lived here until Oct 21 — the single-pick cascading menu the
    category's plus opened. `AddPicker` replaced it, and the old builder sat
    unused for a few hours afterwards: a second, drifting account of what
    adding means is exactly how the two ways to add a row come to disagree.
  */

  /*
    `childrenOnly` and `addChildActions` lived here until Oct 21 — the
    pruned tree and the cascading menu that "Add a product" used to open.
    `AddPicker` carries both now, behind its own `childrenOnly` flag, so the
    two adds in this panel cannot drift into disagreeing about what adding
    looks like.
  */

  /** This row's place in the category's own order, which is what a drop uses. */
  const rowIndexOf = (productId: string) =>
    Math.max(0, category?.productIds.indexOf(productId) ?? 0);

  /** The last row the panel draws, so the closing seam knows where to go. */
  const lastRowId = (() => {
    for (let i = entries.length - 1; i >= 0; i -= 1) {
      const e = entries[i];
      if (e?.kind === "item") return e.item.id;
    }
    return null;
  })();

  const seam = (index: number) => (
    <RowSeam
      key={`seam-${index}`}
      dragTypes={dragTypes}
      /*
        An L3 can land here too — Ashwin, Oct 21.

        Dropping a child ONTO an L2 row already refiled it under that row
        (see the row's own handler), but the seams between rows took
        `L2_MIME` alone, so a child dragged to the gap between two L2s was
        refused with no track and no cursor — the drag looked broken rather
        than disallowed. There was nothing to disallow: a child promoted to
        this list is just a product in this category, which the store has
        always been able to express.

        Both types on one seam rather than a second seam stacked behind it,
        for the reason `accepts` already names: two seams in one place means
        the buried one never sees a pointer.
      */
      accepts={[L2_MIME, L3_MIME]}
      onDrop={(id, mime) => {
        /*
          The mime says which level the row is coming FROM, which is the
          only thing the two cases disagree about. A child has to leave its
          parent on the way in — `moveChildToGroup` does that — where an L2
          is only changing its position or its category.
        */
        if (mime === L3_MIME) {
          if (category) layout.moveChildToGroup(id, category.id, index);
          return;
        }
        dropRowAt(id, index);
      }}
      /*
        Over the panel the seam is in, not the sidebar.

        `host` is what the picker centres on — without it the popover
        measured the nav and opened a column to the left of the list it was
        adding to, which reads as a surface that has lost its parent. Every
        other way into this picker already passes it. Ashwin, Oct 23.
      */
      onAdd={(trigger) =>
        setAdding({
          index,
          anchor: trigger.getBoundingClientRect(),
          host:
            trigger.closest('[role="dialog"]')?.getBoundingClientRect() ?? null,
        })
      }
      addLabel="Add a product here"
      // The rows sit on the nav's own 2px now, so the seam cancels that
      // instead — its default. Reach stays wider than the nav's: the panel is
      // 360px and a seam you have to hit within 8px of is a seam you miss.
      reach={12}
    />
  );

  const menuActions = (productId: string): RowMenuAction[] => {
    /*
     * The nav's own rows: everything a product row offers except the two verbs
     * that need a tree behind them — see `chromeEditFor`.
     */
    if (chromePanel && chromeDefaults.includes(productId)) {
      const at = chromeOrder.indexOf(productId);
      return productMenuActions({
        productId,
        // In no category until someone files it — which they can now: a
        // category holds products and the nav's own rows alike, and both draw
        // from the same resolvers. See `withProductFiled`.
        currentGroupId: null,
        categories: destinations,
        onMoveToGroup: (groupId) => layout.moveProductToGroup(productId, groupId),
        onMoveToTopLevel: () => layout.placeInTail(productId, 0),
        // No Rename: see `chromeEditFor`. A verb the pencil no longer offers
        // must not survive in the menu behind it — that is how the two drift.
        ...(layout.can.regroup
          ? {
              onPickIcon: () => {
                if (menuTrigger) picker.open(productId, menuTrigger);
              },
            }
          : {}),
        ...(at > 0
          ? {
              onMoveUp: () =>
                layout.movePanelRow(
                  GET_APP_FLYOUT_ID,
                  chromeDefaults,
                  productId,
                  at - 1,
                ),
            }
          : {}),
        ...(at >= 0 && at < chromeOrder.length - 1
          ? {
              onMoveDown: () =>
                layout.movePanelRow(
                  GET_APP_FLYOUT_ID,
                  chromeDefaults,
                  productId,
                  at + 1,
                ),
            }
          : {}),
        /*
          Remove, and what it can honestly mean here.

          A product row's Remove takes it out of the nav — it is the account's
          list and the row was in it. These two are put here by an axis, so a
          removal that deleted them would be undone by the next render. Hiding
          is the same outcome from the reader's side and the only one that
          survives: the row goes, and edit mode still shows it faded with the
          eye that brings it back. The menu says "Remove from the nav" because
          that is what it does to the nav you are looking at.
        */
        onRemove: () => layout.toggleRowHidden(productId),
      });
    }

    /*
     * An L3's menu is not a product's menu.
     *
     * Rename, move-to, remove — none of them mean anything for a page that
     * belongs to a product rather than to the account's tree, and offering
     * them would be four entries where one applies. So the child's menu
     * carries exactly what the child's glyph does, plus the way back to the
     * shipped one.
     */
    const childHit = childById(productId);
    if (childHit && l3Arrange) {
      /*
        An L3's menu, with everything a product's has but the name.

        The parent's panel is the list it reorders in — `movePanelRow` keyed
        by the product id, which is the same store the nav's own panel uses —
        and the two moves that leave that list are the same two a product has:
        file it into a category, or stand it at the top level. Both are
        implemented by the resolvers already, because neither of them asks
        what KIND of row is being moved; they take an id.

        Rename stays absent, for the reason it is absent one rung up: the name
        is the platform's. See L3_ARRANGE_DEFAULT.
      */
      // The list as drawn, for the same reason `dropChildAt` uses it: a nudge
      // and a drag must move a row through the same positions.
      const parentOfChild = childHit.product.id;
      const siblingIds = layout.childrenOf(parentOfChild).map((c) => c.id);
      const order = layout.panelRowsFor(parentOfChild, siblingIds);
      const at = order.indexOf(productId);
      return productMenuActions({
        productId,
        currentGroupId: null,
        categories: destinations,
        ...(layout.can.regroup
          ? {
              onPickIcon: () => {
                if (menuTrigger) picker.open(productId, menuTrigger);
              },
            }
          : {}),
        ...(at > 0
          ? {
              onMoveUp: () =>
                layout.movePanelRow(
                  parentOfChild,
                  siblingIds,
                  productId,
                  at - 1,
                ),
            }
          : {}),
        ...(at >= 0 && at < order.length - 1
          ? {
              onMoveDown: () =>
                layout.movePanelRow(
                  parentOfChild,
                  siblingIds,
                  productId,
                  at + 1,
                ),
            }
          : {}),
        /*
          The CHILD verb, not the product one.

          `moveProductToGroup` runs through `withProductFiled`, whose gate
          asks whether the id is an enabled product — so it returned the state
          unchanged for a child and the menu entry quietly did nothing, while
          the drag onto the same category worked. Two ways to make one move
          have to make it the same way. See `withChildInGroup`.
        */
        onMoveToGroup: (groupId) => layout.moveChildToGroup(productId, groupId),
        // Its own L1 row, per Ashwin — not a rung up into its parent's panel.
        // A child promoted halfway would be a product that is not in the
        // catalogue, which nothing downstream knows how to resolve.
        onMoveToTopLevel: () => layout.placeInTail(productId, 0),
        onRemove: () => layout.toggleRowHidden(productId),
      });
    }

    if (childHit) {
      return [
        {
          id: "icon",
          label: "Change icon",
          icon: Image,
          onSelect: () => {
            if (menuTrigger) picker.open(productId, menuTrigger);
          },
        },
        ...(layout.hasIconOverride(productId)
          ? [
              {
                id: "reset-icon",
                label: "Reset icon",
                icon: RotateCcw,
                onSelect: () => layout.resetIcon(productId),
              },
            ]
          : []),
      ];
    }

    // Where this row sits in its category, so the menu can offer a nudge and
    // know when not to. Absent for a panel with no category behind it.
    const order = category?.productIds ?? [];
    const at = order.indexOf(productId);
    const canMove = category !== undefined && at !== -1;

    /*
      Add a product — the way back into a row you emptied.

      Prepended to the shared builder's output rather than added inside it,
      because it only means something where there is a panel to open the
      picker over: the same menu is drawn for a row sitting at the nav's top
      level, and anchoring a popover there would put it over the sidebar.

      It sits directly ABOVE "Remove from the nav", which is Ashwin's
      placement and the better one. The first draft put it at the top, on
      the grounds that a row with no children left is marked with a warning
      and holds the save (see `lostAllChildren`), so the entry that fills it
      should be the first thing read. That argument was about PROMINENCE and
      this menu is not short of it — five entries, all visible at once.

      Ordered by what the entries DO instead: change the row, move the row,
      then the two that change what is in the nav — add, then remove. The
      additive one next to the destructive one is also where a reader who
      has just hit the warning will look, since "Remove from the nav" is the
      entry they are trying not to press. Ashwin, Oct 21.
    */
    const addItem: RowMenuAction[] =
      menuTrigger && !childHit
        ? [
            {
              id: "add-child",
              label: "Add a product",
              icon: Plus,
              onSelect: () =>
                setAdding({
                  index: 0,
                  anchor: menuTrigger.getBoundingClientRect(),
                  parentId: productId,
                  host:
                    menuTrigger
                      .closest('[role="dialog"]')
                      ?.getBoundingClientRect() ?? null,
                }),
            },
          ]
        : [];

    // The shared builder, so a product's menu is the same object wherever the
    // row is — in this panel or sitting at the nav's top level.
    /*
      Spliced against the "remove" entry rather than counted from the end.

      `productMenuActions` builds a different number of entries depending on
      what this row can do — the icon picker, the two nudges and Move to all
      come and go — so a fixed index would land somewhere different on every
      row. Finding the entry it has to sit above is the only description of
      the position that stays true. Falling back to the end covers the row
      whose menu has no Remove at all.
    */
    const base = productMenuActions({
      productId,
      currentGroupId: category?.id ?? null,
      categories: destinations,
      // No Rename: every row this menu belongs to is a catalogue product, and
      // a product's name is the platform's. See `editFor` above — the pencil
      // is gone from the row, and leaving the verb in the menu would just be
      // the same refusal one click further in.
      // The same gate the row's own glyph is behind, so the two ways in agree.
      ...(layout.can.regroup
        ? {
            onPickIcon: () => {
              if (menuTrigger) picker.open(productId, menuTrigger);
            },
          }
        : {}),
      onMoveToGroup: (groupId) => layout.moveProductToGroup(productId, groupId),
      onMoveToTopLevel: () => layout.placeInTail(productId, 0),
      onRemove: () => layout.removeProductFromNav(productId),
      ...(canMove && at > 0
        ? {
            onMoveUp: () =>
              layout.moveProductWithinGroup(category.id, at, at - 1),
          }
        : {}),
      ...(canMove && at < order.length - 1
        ? {
            onMoveDown: () =>
              layout.moveProductWithinGroup(category.id, at, at + 1),
          }
        : {}),
    });
    if (addItem.length === 0) return base;
    const removeAt = base.findIndex((a) => a.id === "remove");
    const at2 = removeAt === -1 ? base.length : removeAt;
    return [...base.slice(0, at2), ...addItem, ...base.slice(at2)];
  };

  /*
   * A panel whose only row is expandable opens it.
   *
   * Automation is the case: one product, Workflows, with everything real one
   * level down. Collapsed, the panel is a single row whose only job is to reveal
   * the panel's actual contents — a click that carries no decision. Expanded, the
   * panel says what is in it.
   */
  const itemRows = entries.filter((e) => e.kind === "item");
  const soleExpandable =
    itemRows.length === 1 &&
    (itemRows[0]?.kind === "item"
      ? (itemRows[0].item.children?.length ?? 0) > 0
      : false);

  /*
   * Keyboard focus in and out.
   *
   * Opened from the keyboard — the row that opened it is focused and showing
   * its ring — focus lands on the panel's current row, else its first. Closed
   * again, it goes back to that row, but only if it was lost on the way (see
   * restoreFocus). A pointer opening changes nothing: the panel takes focus on
   * mount below, as it always has.
   *
   * Declared before the Escape effect so it reads the opener before that one
   * moves focus onto the panel.
   */
  const scrollRef = React.useRef<HTMLDivElement>(null);
  useScrollEdges(scrollRef);
  const focusMemory = React.useRef({
    opener: null as HTMLElement | null,
    keyboard: false,
  });
  React.useEffect(() => {
    const panel = panelRef.current;
    const from = document.activeElement as HTMLElement | null;
    if (!panel || !from || panel.contains(from)) return;
    if (from.getAttribute("aria-controls") !== FLYOUT_PANEL_ID) return;
    focusMemory.current.opener = from;
    focusMemory.current.keyboard = from.matches(":focus-visible");
    if (!focusMemory.current.keyboard) return;
    const scroller = scrollRef.current;
    focusFirstItem(
      scroller,
      scroller?.querySelector(`${FLY_ROW_SELECTOR}[aria-current]`)
        ? `${FLY_ROW_SELECTOR}[aria-current]`
        : FLY_ROW_SELECTOR,
    );
  }, [config.id]);
  React.useEffect(() => {
    const memory = focusMemory.current;
    return () => {
      if (memory.keyboard) restoreFocus(memory.opener);
    };
  }, []);

  // Escape closes, and focus moves into the panel so keyboard users land here
  // rather than back at the top of the document.
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      const inside =
        !!target &&
        (!!panelRef.current?.contains(target) ||
          !!target.closest?.("[data-fly-cascade]"));
      // A text field elsewhere on the page owns its own Escape.
      if (
        !inside &&
        target?.closest?.('input, textarea, select, [contenteditable="true"]')
      )
        return;
      if (inside) noteKeyboard(focusMemory.current);
      // One level per press: the deepest cascade first, then the panel.
      const levels = document.querySelectorAll<HTMLElement>("[data-fly-cascade]");
      const deepest = levels[levels.length - 1];
      if (deepest) {
        if (deepest.contains(document.activeElement)) {
          document
            .querySelector<HTMLElement>(`[aria-controls="${deepest.id}"]`)
            ?.focus({ preventScroll: true });
        }
        setCascade((c) => c.slice(0, levels.length - 1));
        return;
      }
      onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    panelRef.current?.focus();
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      ref={panelRef}
      id={FLYOUT_PANEL_ID}
      data-nav-theme={theme}
      role="dialog"
      aria-label={config.title}
      onKeyDown={() => noteKeyboard(focusMemory.current)}
      data-cursor="menu"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      tabIndex={-1}
      style={{
          left: offsetLeft,
          // The shift is 0 except under a full-width banner, which
          // butts against the content below it — see --shell-top-shift
          // in globals.css. A var rather than a number because whether
          // a banner is showing is the banner's own state.
          top: `calc(${offsetTop}px + var(--shell-top-shift, 0px))`,
        }}
      className={cn(
        // The panel itself no longer scrolls — its middle does.
        //
        // As one scrolling box with a `flex-1` spacer pushing the bottom slot down,
        // a short screen collapsed the spacer to 0 and scrolled the featured block
        // and contextual help clean out of sight. Whatever is in that slot is the
        // reason the panel is 360px wide; it should be the last thing to go, not the
        // first. So the title and the slot are pinned and only the list moves.
        // Inset to match the nav card it docks against — a panel that ran the full
        // page height overhung the card by the gap at both ends. Left stays flush
        // rather than gapped: the pointer travels from a nav row into this panel,
        // and a dead strip between them would close it on the way.
        //
        // Rounded on the right only, and no border on the left. Both are the same
        // idea: this is the nav continuing, not a second card. A left radius would
        // cut a notch out of the seam, and a left border would sit against the
        // card's right border and read as one 2px line.
        "absolute z-30 flex w-[var(--fly-w)] flex-col items-start overflow-hidden pt-[14px] pb-[16px] outline-none",
        /*
          The right corners round against a card and square against the plane.

          A radius is how one card ends beside another. On the plane there is
          no card and nothing for the curve to belong to — it just carved a
          12px notch out of the top of a panel that is supposed to run the
          full height, which reads as a margin the panel does not have.
        */
        /*
          Right corners only, in every shape.

          A card rounds the three edges that face the window and squares the
          one it meets the nav on — because the pair is one box with a seam
          down it, not two boxes that happen to touch. Rounding here notched
          that seam at the top and the bottom, which is what made the two
          read as separate objects badly aligned rather than as one surface.
        */
        navOnPlane && !asCard
          ? null
          : "rounded-r-[var(--shell-canvas-radius)]",
        /*
          On the plane the panel stops being a card too.

          It takes the page's ground rather than the nav's and drops the
          bottom inset, because the inset exists to line the panel up with a
          nav CARD — and there is no card. Left as it was, the panel floated
          a gap short of the bottom of a sidebar that runs the full height,
          which read as the panel having failed to load the rest of itself.

          The same colour as the nav beside it, deliberately: this is the nav
          continuing, and the whole argument for the plane is one ground
          under everything that is not the page.
        */
        asCard
          ? cn(
              /*
                Inset at both ends — but only the bottom is stated here.

                The top comes from the shell: with a card shape the nav takes
                its own margin, so `navGutter` is the canvas gap again and
                the `top` this panel is handed already clears the window. A
                `margin-top` on top of that was the gap paid twice, which is
                the mismatch Ashwin caught — the panel sat 8px down against
                the nav's 4.
              */
              "bottom-[var(--shell-canvas-gap)]",
              /*
                The ground does not change with the shape.

                On the plane the panel is the page's grey because the whole
                left side is, and being a card does not make it a different
                KIND of surface — it makes it a separately bounded one. Going
                white here would say the card belongs to the nav's palette
                rather than to the plane it sits on, which is the one thing
                the plane variant argues against.
              */
              navOnPlane ? "bg-pg" : "bg-nav",
            )
          : navOnPlane
            ? "bottom-0 bg-pg"
            : "bottom-[var(--shell-canvas-gap)] bg-nav",
        // Editing, the panel completes the nav's ring rather than wearing its
        // own border — top, right and bottom in brand, nothing on the left, so
        // the two boxes read as one surface with one stroke around it.
        /*
         * The panel completes the nav's outline, so it follows whichever
         * treatment the nav is wearing. Only `ring` puts a stroke here; under
         * `dim` the panel keeps its ordinary hairline, because the mode is
         * being carried by the surround and a heavy edge on the panel alone
         * would read as the panel being selected.
         */
        /*
          As a card, one outline all the way round — in edit mode too.

          The three-sided versions below exist because the fourth side is
          the nav's, shared. A card shares nothing: an outline with a gap in
          it where a neighbour used to be is the shape of the old idea, not
          a new one.
        */
        asCard
          ? navEditing && editTreatment === "ring"
            ? /*
                Three sides, and not the left.

                The nav closes that one. An outline on both sides of the
                seam is a 2px rule down the gap the pointer crosses to reach
                this panel — see the docked case below, which makes the same
                argument about a hairline.
              */
              "shadow-[inset_-1.5px_0_0_0_var(--nav-edit-ring),inset_0_1.5px_0_0_var(--nav-edit-ring),inset_0_-1.5px_0_0_var(--nav-edit-ring)]"
            : cn(
                /*
                  The seam is always drawn; the outline is the axis.

                  Without it a card is just the margin — which is the whole
                  of that variant, and legible on its own. With it, this
                  panel closes the right, top and bottom of a border the nav
                  opened on the left.
                */
                flyoutCardBorder
                  ? "shadow-[inset_1px_0_0_0_var(--fly-border),inset_-1px_0_0_0_var(--fly-border),inset_0_1px_0_0_var(--fly-border),inset_0_-1px_0_0_var(--fly-border)]"
                  : "shadow-[inset_1px_0_0_0_var(--fly-border)]",
                flyoutShadow === "right" &&
                  (flyoutCardBorder
                    ? "shadow-[inset_1px_0_0_0_var(--fly-border),inset_-1px_0_0_0_var(--fly-border),inset_0_1px_0_0_var(--fly-border),inset_0_-1px_0_0_var(--fly-border),10px_0_26px_-16px_rgba(16,24,40,0.14)]"
                    : "shadow-[inset_1px_0_0_0_var(--fly-border),10px_0_26px_-16px_rgba(16,24,40,0.14)]"),
                flyoutShadow === "both" &&
                  (flyoutCardBorder
                    ? "shadow-[inset_1px_0_0_0_var(--fly-border),inset_-1px_0_0_0_var(--fly-border),inset_0_1px_0_0_var(--fly-border),inset_0_-1px_0_0_var(--fly-border),10px_0_26px_-16px_rgba(16,24,40,0.14),0_12px_24px_-18px_rgba(16,24,40,0.12)]"
                    : "shadow-[inset_1px_0_0_0_var(--fly-border),10px_0_26px_-16px_rgba(16,24,40,0.14),0_12px_24px_-18px_rgba(16,24,40,0.12)]"),
              )
          : navEditing && editTreatment === "ring"
          /*
           * Hairlines only — no drop shadow. The canvas-sized shadow this panel
           * used to wear spilled left over the nav and read as a dark seam
           * BETWEEN L1 and L2, when the panel is supposed to be the nav
           * continuing (Khoi, Aug 24). The card behind both already carries the
           * float; the panel needs only its edges.
           */
          ? navOnPlane
            ? "shadow-[inset_1.5px_0_0_0_var(--nav-edit-ring),inset_-1.5px_0_0_0_var(--nav-edit-ring)]"
            : "shadow-[inset_0_1.5px_0_0_var(--nav-edit-ring),inset_-1.5px_0_0_0_var(--nav-edit-ring),inset_0_-1.5px_0_0_var(--nav-edit-ring)]"
          : navOnPlane
            /*
              LEFT and right, and nothing top or bottom.

              The left edge is the one thing that changed with the plane. Off
              it, the nav card's own right border is the single hairline
              between the two surfaces and a second one here would stack into
              a 2px seam — so the panel drew none. On the plane the nav has no
              border at all and the panel is the same colour as it, so with no
              left edge there was nothing on screen saying where L1 stopped
              and L2 began. This is that line, at the nav's own
              divider weight. A step darker was tried on Sep 30 and read as
              a rule dividing two things rather than a fold in one, which is
              the opposite of what the docked shape claims.

              Top and bottom go with the radius: the panel runs the full
              height now, and a hairline capping a full-height column reads
              as the column being inset from an edge it is actually touching.
            */
            ? cn(
                "shadow-[inset_1px_0_0_0_var(--fly-border),inset_-1px_0_0_0_var(--fly-border)]",
                /*
                  Thrown RIGHT, and down under "both" — never left.

                  A shadow spilling back over the nav is the thing the
                  hairlines replaced: it reads as a dark seam between L1 and
                  L2 rather than as depth. Cast away from the column, it says
                  the panel is in front of the page, which is the only claim
                  worth making here. The bottom cast is softer and tighter
                  than the side — it usually falls on the window edge rather
                  than on the page, so matching the side's weight would have
                  put the heavier shadow where there is least to cast onto.

                  Softened on Oct 1: 0.28 and 0.26 alpha read as a hard edge
                  rather than as lift. Half the alpha and a deeper negative
                  spread move the darkest part of the cast back under the
                  panel, so what reaches the page is the tail of the gradient
                  and not its shoulder.

                  Each value re-states the insets: these are one `shadow-*`
                  utility, and tailwind-merge keeps only the last one, so a
                  class carrying the cast alone would silently drop the
                  hairlines. See FLYOUT_SHADOWS — and note no branch here
                  touches the panel's fill.
                */
                flyoutShadow === "right" &&
                  "shadow-[inset_1px_0_0_0_var(--fly-border),inset_-1px_0_0_0_var(--fly-border),10px_0_26px_-16px_rgba(16,24,40,0.14)]",
                flyoutShadow === "both" &&
                  "shadow-[inset_1px_0_0_0_var(--fly-border),inset_-1px_0_0_0_var(--fly-border),10px_0_26px_-16px_rgba(16,24,40,0.14),0_12px_24px_-18px_rgba(16,24,40,0.12)]",
              )
            : cn(
                "shadow-[inset_0_1px_0_0_var(--fly-border),inset_-1px_0_0_0_var(--fly-border),inset_0_-1px_0_0_var(--fly-border)]",
                flyoutShadow === "right" &&
                  "shadow-[inset_0_1px_0_0_var(--fly-border),inset_-1px_0_0_0_var(--fly-border),inset_0_-1px_0_0_var(--fly-border),10px_0_26px_-16px_rgba(16,24,40,0.14)]",
                flyoutShadow === "both" &&
                  "shadow-[inset_0_1px_0_0_var(--fly-border),inset_-1px_0_0_0_var(--fly-border),inset_0_-1px_0_0_var(--fly-border),10px_0_26px_-16px_rgba(16,24,40,0.14),0_12px_24px_-18px_rgba(16,24,40,0.12)]",
              ),
        // `left` animates too, so the panel follows the nav edge when the rail
        // collapses underneath an open panel instead of jumping.
        "motion-move",
        phase === "entering" ? "motion-panel-in" : "motion-panel-out",
      )}
    >
      {/*
        The header pads to the ROWS, not to the panel.

        16px a side put the title 6px left of the icon column under it and the
        close button 6px right of the chevrons — close enough to look like a
        mistake and not close enough to look deliberate. Both edges now come
        from the row's own numbers; see PANEL_HEADER_PL.
      */}
      <div
        className={cn(
          "flex w-full shrink-0 items-center gap-[8px] pt-0 pb-[4px]",
          PANEL_HEADER_PL,
          PANEL_HEADER_PR,
        )}
      >
        <div className="flex h-fit flex-1 items-center justify-between">
          <h2 data-px-fly-title="" className={cn(PANEL_TITLE, "whitespace-nowrap")}>
            {/*
              The panel's title is the ROW's name, and for one row that name
              is an axis — see APPS_ROW_LABELS. The config's own title is
              built at module scope and cannot read it, so the override is
              here, where the header is actually drawn. Every other panel
              takes its config's title unchanged.
            */}
            {config.id === GET_APP_FLYOUT_ID ? appsRowName : config.title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            /*
              `justify-end`, not centre: the target keeps its 22px so it stays
              easy to hit, and grows LEFTWARD, which puts the glyph's own right
              edge on the same line the rows' chevrons end on. Centring it
              would leave the two marks 4px apart with nothing visible
              explaining why.

              The glyph therefore has to sit off the button's centre — and two
              things follow from that, both handled here rather than by moving
              the glyph back.

              The spin is on the GLYPH, not the button: a rotation turns about
              the box's own centre, so rotating the button swung the X down and
              left through an arc instead of turning it in place. The app's other
              close buttons rotate their button and look right only because they
              are `justify-center`, where the two centres coincide.

              And the hover plate is re-centred by moving the BOX, not its
              contents: `justify-center` puts the glyph on the box's centre, and
              -3.5px of right margin — (22 - 15) / 2, the slack the glyph used to
              absorb on one side — slides the box back out so the glyph lands
              exactly where `justify-end` had it. The plate ends up concentric
              with the X and overhanging the header's right padding by those same
              3.5px, which is a fill bleeding into 22px of whitespace and costs
              nothing. Centring the glyph in a stationary box would have been the
              -4px correction this file already rejected, in the other direction.
            */
            className="group/close -mr-[3.5px] flex size-[22px] shrink-0 items-center justify-center rounded-[6px] text-nav-fg-subtle motion-tap hover:bg-nav-hover hover:text-nav-fg-muted active:scale-90"
          >
            <X
              size={15}
              aria-hidden="true"
              className="motion-tap group-hover/close:rotate-90"
            />
          </button>
        </div>
      </div>

      <div
        data-scroll-shell=""
        className="relative flex min-h-0 w-full flex-1 flex-col"
      >
        <div aria-hidden="true" data-scroll-fade="top" />
        <div
          ref={scrollRef}
          data-scroll-region=""
          /*
            The nav's row spacing, not the flyout's block gap.

            10px between rows made an L2 list read as a set of cards where the
            nav's own list reads as a list — the rows are the same height and
            the same treatment now, so the space between them was the last
            thing making the two levels look like different kinds of thing. The
            block gap stays what it is: it still spaces the panel's TOP inset
            and whatever sits below the rows.
          */
          /*
            14 on the left, 4 on the right — and that IS symmetric.

            `scrollbar-gutter: stable` reserves `--nav-scroll-gutter` (10px)
            inside this element and outside its content box, permanently, so
            the list growing never reflows the rows. That reserved strip
            already reads as right padding. `px-[14px]` paid 14px of real
            padding on top of it, which put the gap at 24 on the right against
            14 on the left — the inspector says "padding 14" either side and
            the panel plainly is not, which is what Ashwin measured on Oct 5.

            4 + the 10px strip = the 14 the left has. The nav's own region
            solves this by taking `pl` alone (see left-nav), which works there
            because its inset happens to equal the gutter; 14 does not, so it
            has to be made up rather than dropped.
          */
          className="flex w-full flex-1 flex-col items-start gap-[var(--t-nav-space,2px)] overflow-y-auto pt-[var(--t-fly-block-gap,10px)] pl-[var(--t-fly-pad,14px)] pr-[max(0px,calc(var(--t-fly-pad,14px)-var(--nav-scroll-gutter)))]"
        >
      {/*
        An empty category's panel still offers a seam.
        
        The seams are drawn around rows, so a category with none had nowhere to
        add one — and an empty category is exactly the case that needs it, since
        it is the one state the nav refuses to save.
      */}
      {editing && category && lastRowId === null ? seam(0) : null}

      {/*
        A panel with nothing in it says so — Ashwin, Oct 22.

        Under EMPTY_NAV_RULES `allow` an empty category opens rather than
        refusing to, so this is the screen that makes that safe: without it
        the reader gets a panel-shaped hole and no account of why. Named for
        the STATE rather than the remedy — "No products in this category" is
        what is true; how to fix it depends on whether you are editing, and
        the kebab beside the row already carries that.

        Not drawn while editing: the dashed add row and the seams are
        already there saying the list is fillable, and a second message above
        them would be two things explaining one blank.
      */}
      {itemRows.length === 0 && !editing ? (
        <p className="w-full shrink-0 px-[10px] py-[14px] text-[13px] leading-[18px] text-nav-fg-subtle">
          {category ? "No products in this category yet." : "Nothing here yet."}
        </p>
      ) : null}


      {entries.map((entry, i) =>
        entry.kind === "label" ? (
          <div
            key={entry.id}
            style={{ "--row-index": Math.min(i, MAX_STAGGERED_ROWS) } as React.CSSProperties}
            className={cn(
              "motion-row-in flex w-full shrink-0 items-start pt-[6px] pr-[2px] pl-[2px]",
              config.spaciousLabels ? "pb-[4px]" : "pb-[2px]",
            )}
          >
            {/*
              Explicit 13px line-height, not `normal`. As a flex item the span
              is blockified and takes its 14px font box rather than the 13px
              line box Pencil lays out, which would make the row 1px too tall.
            */}
            <span className="text-[11px] leading-[13px] font-semibold tracking-[0.5px] whitespace-nowrap text-nav-fg-subtle uppercase">
              {entry.text}
            </span>
          </div>
        ) : (
          <React.Fragment key={entry.item.id}>
            {/* A seam above every row and one below the last, so a row can be
                dropped at either end of the list as well as between two. */}
            {editing && category
              ? seam(rowIndexOf(entry.item.id))
              : agencyEditing
                ? agencySeam(i)
                : chromeEditing
                  ? chromeSeam(i)
                  : null}
          <FlyoutRow
            key={entry.item.id}
            item={entry.item}
            variant={config.variant}
            /*
              A row that had items and has none left. See `lostAllChildren`.

              The same fault the nav marks on an empty category, one level
              down — and the same consequence: the layout cannot be saved
              while it is true. Marking it here is what makes the blocked
              save explicable, since the Save button can only say how MANY
              rows are wrong and this says which.
            */
            /*
              NOT gated on EMPTY_NAV_RULES — and that gate is what broke this
              three times. Ashwin, Oct 22.

              The rule decides whether an emptied row blocks the SAVE. It has
              nothing to say about whether the row keeps its dropdown, and
              wrapping these props in `emptyNavRule === "block"` meant that
              under the default — `allow` — the row got no `emptiedParent`
              and no warning at all: no chevron, no empty state, and a click
              that fell through to navigation because `hasChildren` was
              false. The data was right the whole time; it was never reaching
              the row.
            */
            {...(lostAllChildren(layout.state, entry.item.id)
              ? {
                  /*
                    The row keeps its disclosure either way, so an emptied
                    row opens onto its own empty state instead of becoming a
                    dead end that navigates. See `emptiedParent`.
                  */
                  emptiedParent: true,
                  /*
                    The warning is an EDITING signal — Ashwin, Oct 22.

                    Out of the mode it was a triangle on a finished nav
                    complaining about a state the nav had agreed to save,
                    with no control in reach to clear it. Saved, the row is
                    just a dropdown with nothing in it yet, which the list
                    says in words when you open it. While editing the mark
                    earns its place: there IS something to do, and the add
                    button inside the row is it.
                  */
                  ...(editing
                    ? {
                        warn: "Every item has been moved out of this row. Put one back, or remove the row.",
                      }
                    : {}),
                }
              : {})}
            /*
              The same rule one level in — see the note on the nav's own rows.

              A row with a dropdown is lit while that dropdown is up and not
              otherwise, so moving the cascade along the list moves the fill
              with it instead of leaving one behind on whichever row was
              clicked first. Only when the cascade is a PANEL: disclosed
              inline, the open state is the row's own and the list below it is
              already saying which row it belongs to.
            */
            active={
              l3Disclosure === "panel" &&
              (entry.item.children?.length ?? 0) > 0 &&
              (tabsInNav || !entry.item.tabs)
                ? cascade[0]?.id === entry.item.id
                : entry.item.id === activeId
            }
            // Not the same question as `active`: that asks whether THIS row is
            // the page, this asks which row under it is — the dropdown needs the
            // id to mark one of its own.
            activeId={activeId}
            defaultOpen={soleExpandable}
            sections={l3Disclosure === "sections"}
            rowIndex={Math.min(i, MAX_STAGGERED_ROWS)}
            {...(l3Disclosure === "panel"
              ? {
                  cascade: {
                    open: openCascade,
                    /*
                      Sticky, one level down.
                      
                      With a dropdown already up, crossing a sibling row swaps
                      it — the same rule the nav follows at L1. Absent unless
                      the mode is on, so a row has nothing to call rather than a
                      handler that decides to do nothing.
                    */
                    ...(flyoutTrigger === "sticky"
                      ? { hover: hoverCascade }
                      : {}),
                    openIds: cascade.map((c) => c.id),
                    level: 0,
                  },
                }
              : {})}
            onSelect={(id, keepOpen) => {
              setActiveId(id);
              onNavigate?.(id, keepOpen);
            }}
            {...(() => {
              const edit =
                editFor(entry.item.id) ??
                agencyEditFor(entry.item.id) ??
                chromeEditFor(entry.item.id);
              return edit ? { edit } : {};
            })()}
            {...(childEdit ? { childEdit } : {})}
          />
            {entry.item.id === lastRowId
              ? editing && category
                ? seam(category.productIds.length)
                : agencyEditing
                  ? agencySeam(entries.length)
                  : chromeEditing
                    ? chromeSeam(entries.length)
                    : null
              : null}
          </React.Fragment>
        ),
      )}


      {config.cta ? (
        <div
          style={
            {
              "--row-index": Math.min(entries.length, MAX_STAGGERED_ROWS),
            } as React.CSSProperties
          }
          className="motion-row-in w-full shrink-0"
        >
          <FlyoutActionRow row={config.cta} />
        </div>
      ) : null}

      {/*
        In the list, it is the next thing after the last product — which is
        where someone adding one is already looking. Inside the scroller, so
        it takes the rows' own inset instead of running edge to edge, and
        scrolls away with a long category. See ADD_PRODUCT_SPOTS.
      */}
      {editing && category && addProductSpot === "list" ? (
        <div className="mt-[2px] w-full shrink-0">{addProductButton}</div>
      ) : null}
        </div>
        <div aria-hidden="true" data-scroll-fade="bottom" />
      </div>

      {/*
        Pinned below the scroll region, so it survives a short screen. Lands last,
        after the list has settled.
      */}
      <FeaturedPromoCard config={config} />
      {/*
        The panel's own bottom slot: a product card, or the "what's new"
        slide. Both are advertising, and the Get started flow OPENS these
        panels on its way through the nav — so without this clause a coach
        mark saying "here are your sub-products" lands on a panel whose foot
        is selling something else. See PROMO_GATES.

        Stated at the call site because these slots come from the panel's
        own config rather than from the featured list, so an empty provider
        does not reach them.

        The AI panel's carousel keeps its own axis on top of this.
      */}
      {!promosHeld &&
      config.bottom &&
      (config.bottom !== AI_BOTTOM_SLOT || navFeaturedAiCarousel) ? (
        <div
          style={
            {
              "--row-index": Math.min(entries.length + 2, MAX_STAGGERED_ROWS + 2),
            } as React.CSSProperties
          }
          className="motion-row-in w-full shrink-0 px-[var(--t-fly-pad,14px)] pt-[var(--t-fly-block-gap,10px)]"
        >
          <BottomSlot slot={config.bottom} />
        </div>
      ) : null}

      {picker.targetId && picker.anchor ? (
        <IconPicker
          anchor={picker.anchor}
          // The effective icon, so the shipped glyph reads as selected before
          // anything has been overridden.
          selected={nameForIcon(layout.productIconFor(picker.targetId))}
          onPick={(name) => layout.setIcon(picker.targetId!, name)}
          {...(layout.hasIconOverride(picker.targetId)
            ? { onReset: () => layout.resetIcon(picker.targetId!) }
            : {})}
          onClose={picker.close}
        />
      ) : null}
      {menu.openId && menu.anchor ? (
        <RowMenu
          anchor={menu.anchor}
          title={layout.productLabelFor(menu.openId)}
          actions={menuActions(menu.openId)}
          onClose={menu.close}
        />
      ) : null}
      {/*
        The way to add one more, at the foot of the list.

        The seams between rows already add — but a seam is a 12px strip you
        have to find, and an empty-ish category is exactly where a reader does
        not yet know they exist. This states it. It reuses the seam's own
        menu (`addActions`) at the end index, so the two routes cannot drift
        into offering different things.

        Two styles, because what this button IS is genuinely unsettled — part
        of the list, or the panel's primary action. See ADD_PRODUCT_STYLES.
        Ashwin, Oct 16.
      */}
      {/*
        One button, drawn in whichever slot the axis names.

        Built as a value so the two placements cannot drift: the list spot
        and the footer spot are the same control in two parents, and two
        copies would be two things to keep in step. See ADD_PRODUCT_SPOTS.
      */}
      {editing && category && addProductSpot === "footer" ? (
        /*
          A real footer: the panel's own horizontal padding, a rule over it,
          and outside the scroller so it survives a long category. It used
          to sit here with neither, which is why it ran edge to edge and
          read as having fallen off the end of the list.
        */
        <div className="flex w-full shrink-0 flex-col px-[var(--t-fly-pad,14px)] pt-[8px] pb-[10px] shadow-[inset_0_1px_0_0_var(--nav-divider)]">
          {addProductButton}
        </div>
      ) : null}

      {/*
        The panel's own add is the multi-select picker — Ashwin, Oct 21.

        The cascading menu it replaces could add one row per opening and
        decided its LEVEL by which submenu you had walked into. This one ticks
        at both depths in one pass and lets the ticks say the structure: see
        `AddPicker`.

        The row-level "Add a product" keeps the cascading menu for now. Its
        destination is a single parent, so there is no level to choose and
        nothing for the checkboxes to disambiguate.
      */}
      {adding && category && !adding.parentId ? (
        <AddPicker
          anchor={adding.anchor}
          title={category.label}
          state={layout.state}
          commit={addPickerCommit}
          centreOn={adding.host ?? null}
          // Already a row of this category — shown greyed and ticked
          // rather than missing. See `PickRow.disabled`.
          added={(id: string) => category.productIds.includes(id)}
          onCommit={(picked: AddPickerResult) => {
            /*
              A ticked parent arrives as a row of this category, keeping the
              children that stayed ticked; the unticked ones are hidden
              rather than deleted, which is the only "leave it out" this nav
              has that survives a reload. A child ticked on its own becomes a
              row of the category too — the same promotion dragging it here
              performs.
            */
            const before = layout.state;
            let at = adding.index;
            /*
              The three things a commit can do to a row, each by the verb
              that rung already owns.

              `show` lifts a hide, because a row taken out by the eye has to
              come back when it is ticked again.

              `strike` is the one that had to change — Ashwin, Oct 23. It
              hid, and hiding is not removing: the row stayed in edit mode,
              faded, with an eye beside it, which is the opposite of what
              clearing a checkbox says. A PRODUCT now leaves the nav the way
              its own menu's "Remove from the nav" takes it out, by
              de-provisioning. A CHILD has no such switch — `enabledProducts`
              is a list of products — so it goes the only way an L3 can, and
              the only way its own Remove goes.

              `hide` is for a child of an arriving parent that was left
              unticked: never in the nav, so there is nothing to remove, and
              re-hiding something already hidden would un-hide it.
            */
            const show = (id: string) => {
              if (layout.isRowHidden(id)) layout.toggleRowHidden(id);
            };
            const hide = (id: string) => {
              if (!layout.isRowHidden(id)) layout.toggleRowHidden(id);
            };
            const strike = (id: string) => {
              if (productById(id)) layout.removeProductFromNav(id);
              else hide(id);
            };
            for (const parent of picked.parents) {
              show(parent.id);
              if (childById(parent.id))
                layout.moveChildToGroup(parent.id, category.id, at);
              else layout.addProductToGroup(parent.id, category.id, at);
              at += 1;
            }
            for (const id of picked.loose) {
              show(id);
              layout.moveChildToGroup(id, category.id, at);
              at += 1;
            }
            for (const f of picked.fill) {
              show(f.id);
              layout.moveChildToProduct(f.id, f.parentId);
            }
            for (const id of picked.remove) strike(id);
            /*
              One sentence for the errand, replacing the six the steps left.
              `before` is the layout as it stood when this handler started,
              so the Undo behind that sentence takes back the whole batch.
              See `collapseUndo`.
            */
            layout.collapseUndo(
              pickerToast(picked, category.label),
              before,
            );
          }}
          onClose={() => setAdding(null)}
        />
      ) : null}

      {/*
        "Add a product" opens the SAME picker — Ashwin, Oct 21.

        It used the cascading menu, which meant the two adds in this panel
        disagreed about what adding looks like depending on which one you
        pressed. `childrenOnly` is the only difference, and it is the store's
        rule rather than a design one: a product cannot be filed under a
        product, so the products here are the path rather than the targets.
      */}
      {adding && adding.parentId ? (
        <AddPicker
          anchor={adding.anchor}
          title={labelForProduct(layout.state, adding.parentId)}
          state={layout.state}
          commit={addPickerCommit}
          centreOn={adding.host ?? null}
          childrenOnly
          self={adding.parentId}
          // Already an item of this row — the "Smart lists is already in
          // Contacts" case, greyed in place rather than silently absent.
          added={(id: string) => {
            const parentId = adding.parentId!;
            if (id === parentId) return true;
            return childrenFor(layout.state, parentId).some((c) => c.id === id);
          }}
          onCommit={(picked: AddPickerResult) => {
            const before = layout.state;
            const show = (id: string) => {
              if (layout.isRowHidden(id)) layout.toggleRowHidden(id);
            };
            for (const id of picked.loose) {
              show(id);
              layout.moveChildToProduct(id, adding.parentId!);
            }
            for (const f of picked.fill) {
              show(f.id);
              layout.moveChildToProduct(f.id, f.parentId);
            }
            /*
              Unticking an item that IS in this row takes it back out, by
              the same verb its own menu uses — a demoted product leaves the
              nav, an L3 is hidden, because that is the strongest "remove"
              each of the two has. See the category picker above.
            */
            for (const id of picked.remove) {
              if (productById(id)) layout.removeProductFromNav(id);
              else if (!layout.isRowHidden(id)) layout.toggleRowHidden(id);
            }
            /*
              One sentence for the errand, replacing the six the steps left.
              `before` is the layout as it stood when this handler started,
              so the Undo behind that sentence takes back the whole batch.
              See `collapseUndo`.
            */
            layout.collapseUndo(
              pickerToast(
                picked,
                labelForProduct(layout.state, adding.parentId!),
              ),
              before,
            );
          }}
          onClose={() => setAdding(null)}
        />
      ) : null}


      {/*
        The cascade, rendered from the panel rather than from the rows.
        
        Each level's rows are the SAME component the inline mode uses, so a row
        in a dropdown drags, renames, pins and menus exactly as it does in the
        list — there is one L3 row in this codebase, seen in two places.
      */}
      {cascade.length > 0 ? (
        <FlyoutCascade
          theme={theme}
          onPointerEnter={() => {
            // Reaching the dropdown cancels any pending switch — the rows the
            // pointer crossed on the way were en route, not destinations.
            cancelCascade();
            onPointerEnter?.();
          }}
          onPointerLeave={onPointerLeave}
          onCloseLevel={(depth) => setCascade((c) => c.slice(0, depth))}
          levels={cascade.map((level, i) => ({
            id: level.id,
            label: level.label,
            anchor: level.anchor,
            body: (
              <FlyoutChildRows
                nodes={level.nodes}
                depth={i}
                activeId={activeId}
                onSelect={(id: string, keepOpen?: boolean) => {
                  setActiveId(id);
                  onNavigate?.(id, keepOpen);
                }}
                tabsInNav={tabsInNav}
                cascade={{
                  open: openCascade,
                  ...(flyoutTrigger === "sticky"
                    ? { hover: hoverCascade }
                    : {}),
                  openIds: cascade.map((c) => c.id),
                  level: i,
                }}
                {...(childEdit ? { edit: childEdit } : {})}
              />
            ),
          }))}
        />
      ) : null}
    </div>
  );
}
