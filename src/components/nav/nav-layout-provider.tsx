"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { INITIAL_ACCOUNT_ID } from "@/components/accounts/accounts-data";
import { useTheme } from "@/components/theme/theme-provider";
import { endThemeSession } from "@/components/branding/edit-session-theme";
import { useProposed } from "@/components/proposed/proposed-changes";
import { withVarunMenus } from "@/components/proposed/varun-menus";
import { DEFAULT_THEME, type NavRecentsStart } from "@/design/theme";
import { freshStart, navProfileFor, starterStart } from "./account-nav-profiles";
import {
  AGENCY_SCOPE_ID,
  useNavProfiles,
  type EditAccess,
  type EditBlock,
} from "./nav-profiles";
import { childById, productById } from "./catalogue";
import { isChromePlace } from "./chrome-places";
import type { CatalogueChild } from "./catalogue-types";
import { CHROME_TAIL_IDS, l1IdsFor, tailRowsFor } from "./nav-entries";
import {
  isRowHiddenDeep,
  withChildInGroup,
  DETACHED,
  groupNameTaken,
  uniqueGroupLabel,
  withRowDetached,
  withChildFiled,
  childrenFor,
  defaultLabelForGroup,
  iconForGroup,
  iconForProduct,
  isGroupRenamed,
  isIconOverridden,
  isProductRenamed,
  labelForGroup,
  baseLabelForProduct,
  labelForProduct,
  permissionsFor,
  customTreeFor,
  groupIdForProduct,
  resolveGroups,
  UNGROUPED_ID,
  seedCustomGroups,
  withGroupDeleted,
  withNewGroup,
  isBlockHidden,
  isRowHidden,
  looseProductIds,
  NAV_BLOCK_LABELS,
  withProduct,
  withRowHidden,
  withProductFiled,
  type GroupingMode,
  type LabelScope,
  type NavBlock,
  type NavLayoutState,
  type NavPermissions,
  type NavRole,
  type NavVolume,
  type ResolvedGroup,
  withFeaturedFiled,
} from "./grouping";

export type { LabelScope, NavLayoutState };

/**
 * How long a label may be.
 *
 * 24 was the spec board's figure — one line, no emoji — and it was a cap on
 * what FITS rather than on what you may type. Those are different limits and
 * conflating them made the field stop accepting characters at 24 with no
 * explanation: Ashwin reported it as not being able to see what he was
 * typing, and the measurement showed the field simply refusing the keystroke
 * (39 typed, 24 in the value, scrollLeft still 0 because the content never
 * exceeded the box).
 *
 * 60 is a cap on the pathological case rather than on a long name. What
 * FITS is still about 24 at 14px in a 240px column, and that is handled
 * where it belongs — the row truncates and the tooltip carries the whole
 * name. A name that is too long to show is a legible outcome; a keyboard
 * that goes dead mid-word is not. Ashwin, Oct 16.
 */
export const LABEL_MAX = 60;

/**
 * How many things may be pinned at once.
 *
 * Five, which is what the dock shows and what a fresh account starts with. The
 * list was uncapped on the reasoning that the chip row is a window onto it
 * rather than a capacity — true, but it made "pinned" mean two different things
 * depending on where you were standing: five in the dock, however many in the
 * launcher, with no surface saying which of them was the real list. A cap says
 * it once, and the refusal is shown on the row rather than discovered by
 * clicking.
 */
export const PIN_LIMIT = 5;

/** What an undo offer describes. One per editing action. */
interface UndoOffer {
  id: number;
  message: string;
  restore: NavLayoutState;
}

interface NavLayoutContextValue {
  state: NavLayoutState;
  /** What the current role is allowed to do. */
  can: NavPermissions;
  /** Every group the active mode shows, after overrides. */
  groups: ResolvedGroup[];

  // Favourites — the personalization layer every role gets.
  isPinned: (productId: string) => boolean;
  /**
   * Whether another pin would be refused.
   *
   * Asked by every surface that draws a pin button, so the cap is visible on
   * the row BEFORE it is hit rather than as a click that silently does nothing.
   */
  pinsFull: boolean;
  /** The live pin cap — the proto `pinLimit` axis (5 or 10). Ashwin, Dec 4. */
  pinLimit: number;
  /** Appends, per the decision: never reorders what was already there. */
  pin: (productId: string) => void;
  unpin: (productId: string) => void;
  togglePin: (productId: string) => void;
  movePin: (fromIndex: number, toIndex: number) => void;

  // Labels. Which scope a rename lands in is the caller's decision, because it
  // is a policy question rather than a UI one.
  labelFor: (groupId: string) => string;
  defaultLabelFor: (groupId: string) => string;
  setLabel: (groupId: string, label: string, scope?: LabelScope) => void;
  resetLabel: (groupId: string) => void;
  isRenamed: (groupId: string) => boolean;

  productLabelFor: (productId: string) => string;
  /**
   * The row's own name, without the "Opportunities › " a collision adds.
   *
   * What a rename field starts from: the qualifier is something the nav says
   * about a row, not part of the row's name, and prefilling it would turn the
   * first commit into a rename to a string nobody typed.
   */
  productBaseLabelFor: (productId: string) => string;
  setProductLabel: (
    productId: string,
    label: string,
    scope?: LabelScope,
  ) => void;
  resetProductLabel: (productId: string) => void;
  isProductRenamed: (productId: string) => boolean;

  // Icons. One override map for groups and products alike — they are both just
  // a 16px glyph in a row, and keeping one map means one reset path.
  iconFor: (groupId: string) => LucideIcon;
  productIconFor: (productId: string) => LucideIcon;
  setIcon: (targetId: string, iconName: string) => void;
  resetIcon: (targetId: string) => void;
  hasIconOverride: (targetId: string) => boolean;

  // Structure.
  setGrouping: (mode: GroupingMode) => void;
  moveGroup: (fromIndex: number, toIndex: number) => void;
  /**
   * Adds a group. `id` lets the caller name it before it exists, which is what
   * the nav needs to mount the new row straight into its rename field.
   */
  /**
   * Why a category may not be called this, or null if it may.
   *
   * Returned as a SENTENCE rather than a boolean because the field shows it,
   * and a caller that has to invent the wording is a caller whose wording
   * will drift from the next one's.
   */
  nameTaken: (label: string, exceptId?: string) => string | null;
  createGroup: (label: string, id?: string) => void;
  /**
   * Adds a group at a position rather than at the end.
   *
   * One commit, so the new category and its place in the list are one undo. Done
   * as create-then-move it would be two, and the toast only holds the last —
   * undoing would leave an empty category behind in the middle of the nav.
   */
  createGroupAt: (label: string, id: string, index: number) => void;
  deleteGroup: (groupId: string) => void;
  /**
   * Removes a group after rehoming everything on it.
   *
   * One method rather than a loop of `moveProductToGroup` calls followed by a
   * delete, because the whole thing has to be one undo: a category holding
   * fourteen rows would otherwise take fifteen presses to put back, and the
   * toast only ever offers the last one.
   */
  deleteGroupInto: (groupId: string, destinationId: string | null) => void;
  /**
   * Takes a row out of the nav entirely.
   *
   * De-provisioning rather than unfiling: "remove" on a row inside a category
   * has to mean gone, because unfiling it would move it to top level and leave
   * the admin looking at the row they just removed.
   */
  removeProductFromNav: (productId: string) => void;
  /**
   * Puts a row into a category at a position, provisioning it if the account
   * had it switched off.
   *
   * One commit, because "add this" and "add it here" are one decision — and
   * because the two halves done separately would each offer their own undo, the
   * second of which would leave the row in the nav at the wrong index.
   */
  /**
   * Puts a row in the nav's tail — the rows that belong to no category — at a
   * position.
   *
   * One verb for two arrivals: a product dragged out of a category, and a tail
   * row moved past its neighbours. Both end as "this row, no category, here",
   * and splitting them would mean a drag out of a flyout landing at the end of
   * the tail rather than where it was dropped.
   */
  placeInTail: (rowId: string, index: number) => void;
  /**
   * Put a row at `index` of the one ordered L1 list.
   *
   * Categories and loose rows share that list now, so this is the verb for
   * every L1 seam — "between these two categories" included, which
   * `placeInTail` could not express. See its implementation.
   */
  placeAtL1: (rowId: string, index: number) => void;
  /**
   * Files a child under a product, taking it out of wherever it was.
   *
   * The verb the catalogue could not provide: a child belongs to the product
   * that authored it, and this is the account saying otherwise. See
   * `withChildFiled`, and `childrenFor` for how the two are reconciled.
   */
  moveChildToProduct: (childId: string, parentId: string) => void;
  /**
   * Files a child into a category as a row of its own. See `withChildInGroup`.
   */
  moveChildToGroup: (childId: string, groupId: string, index?: number) => void;
  /** A product's children as this account has arranged them. */
  childrenOf: (productId: string) => readonly CatalogueChild[];
  /**
   * The rows of one of the nav's own panels, in this account's order.
   *
   * `defaults` is the authored order; anything a saved order does not mention
   * keeps its authored place at the end. See NavLayoutState.panelOrder.
   */
  panelRowsFor: (panelId: string, defaults: readonly string[]) => string[];
  /** Puts one panel row at `index` within its own panel. */
  movePanelRow: (
    panelId: string,
    defaults: readonly string[],
    rowId: string,
    index: number,
  ) => void;
  addProductToGroup: (
    productId: string,
    groupId: string,
    index: number,
  ) => void;
  /**
   * Files a product into a custom group, removing it from wherever it was.
   * Without an index it lands at the end, which is where a "move to…" belongs;
   * with one it lands there, which is what nudging across a boundary needs.
   */
  moveProductToGroup: (
    productId: string,
    groupId: string,
    index?: number,
  ) => void;
  moveProductWithinGroup: (
    groupId: string,
    fromIndex: number,
    toIndex: number,
  ) => void;

  // Prototype switches.
  setNavVolume: (volume: NavVolume) => void;
  setRole: (role: NavRole) => void;
  setLabelScope: (scope: LabelScope) => void;
  /** Switches one of the nav's non-tree blocks off, or back on. */
  toggleBlock: (block: NavBlock) => void;
  /** Whether this category or row is switched off. */
  isRowHidden: (id: string) => boolean;
  /**
   * Whether a row READS as hidden, counting its ancestors.
   *
   * What the SCREEN should ask. `isRowHidden` is the store's question — is
   * this row's own flag set — and drawing from it left a hidden category full
   * of full-strength products. See `isRowHiddenDeep`.
   */
  isRowHiddenDeep: (id: string) => boolean;
  /** Switches one category or row off, or back on. */
  toggleRowHidden: (id: string) => void;
  /**
   * Files featured products into their home categories (and unfiles ones no
   * longer wanted), silently: no toast, no undo, not an edit. See
   * withFeaturedFiled.
   */
  syncFeatured: (want: ReadonlyMap<string, string>) => void;
  /** Moves Holiday Promos' row to follow `afterId`, or to the top with null. */
  setPromoAfter: (afterId: string | null) => void;
  /**
   * Place the Launchpad row, or (with `undefined`) hand it back to the theme's
   * own position. See NavLayoutState.launchpadAfter.
   */
  setLaunchpadAfter: (afterId: string | null | undefined) => void;
  /**
   * Folds every step since `from` into ONE undo offer, under one sentence.
   *
   * For a batch whose steps each have a true but useless name. The picker
   * places six rows through six verbs, and the single undo slot ended up
   * holding whichever ran last — so an errand the reader would describe as
   * "I added six products" announced itself as "Moved Triggers out of
   * Automation", and Undo took back one sixth of it.
   *
   * The steps still commit one at a time, because that is where the store's
   * rules live. This rewrites the offer they leave behind. Pass the layout
   * as it stood BEFORE the first step — `state` at the top of the handler.
   */
  collapseUndo: (message: string, from: NavLayoutState) => void;
  /**
   * Hides or shows every row in a category at once.
   *
   * One commit, so "hide all" is one undo — twelve eyes clicked one at a time
   * would leave eleven of them past the toast's five-second window.
   */
  setGroupRowsHidden: (groupId: string, hidden: boolean) => void;
  setEditing: (editing: boolean) => void;
  /**
   * Opens an edit session, taking a baseline the whole session can be thrown
   * away against.
   */
  beginEditing: () => void;
  /** Closes the session, keeping every change. */
  saveEditing: () => void;
  /** Closes the session, putting the nav back to where it opened. */
  discardEditing: () => void;
  /** Whether the open session has changed anything worth warning about. */
  editDirty: boolean;
  /**
   * Put the shipped default on screen, holding this account's own aside.
   *
   * Replaced `resetLayout`, which overwrote the account's arrangement and left
   * a five-second toast as the only way back. The default is something you LOOK
   * at — the layout the changelog and the help docs describe — so an agency on a
   * support call can get to the nav in the screenshot and back again without
   * betting their setup on catching a toast.
   */
  /**
   * Makes what is on screen the session's new baseline. See the action.
   *
   * No-ops outside an edit session, so a caller does not have to ask whether
   * one is open before doing the right thing.
   */
  rebaseline: () => void;
  showDefaultLayout: () => void;
  /** Back to the account's own arrangement, dropping anything done to the default. */
  restoreOwnLayout: () => void;
  /** Keep the edited default as the account's own. See the save flow. */
  adoptDefaultLayout: () => void;
  /** Whether the shipped default is what is on screen. */
  viewingDefault: boolean;
  /** The arrangement held aside, for offering as a template before it is dropped. */
  stashedOwnLayout: NavLayoutState | null;
  /** Whether the default on screen has been edited away from the shipped one. */
  defaultEdited: boolean;
  /**
   * Drop a saved arrangement onto this account, as one undoable step.
   *
   * One commit rather than a series, because applying a template is one
   * decision — an undo that peeled it back a group at a time would be worse
   * than no undo.
   */
  /**
   * Land a template's arrangement, and offer to take it back.
   *
   * `silent` skips the undo offer, for the one caller where there is nothing to
   * take back: creating a template captures THIS account's arrangement and then
   * links the account to it, so the "change" is the account landing on a copy
   * of what it already had. An undo toast for that says "Applied X" about a nav
   * that did not move, next to the toast that says what actually happened.
   */
  applyArrangement: (
    label: string,
    patch: Partial<NavLayoutState>,
    opts?: { silent?: boolean },
  ) => void;
  isDefaultLayout: boolean;

  undoOffer: UndoOffer | null;
  undo: () => void;
  dismissUndo: () => void;

  /**
   * Per-account layouts: every sub-account carries its own grouping, pins,
   * labels and icons. The shell activates the current account's profile.
   *
   * `profileFor` reads an account without activating it — the Sub-accounts
   * table counts each account's enabled products that way. There is no
   * cross-account WRITE any more: the customizer that did that is gone, and
   * in-place editing only ever touches the account you are in.
   */
  setActiveAccount: (accountId: string) => void;
  /**
   * Notes a place the reader opened, for Recents.
   *
   * A no-op on a seeded account, whose Recents is a stand-in rather than a
   * history. See NAV_RECENTS_STARTS.
   */
  recordVisit: (id: string) => void;
  profileFor: (accountId: string) => NavLayoutState;
  /**
   * The one cross-account WRITE, and it exists for exactly one caller: the
   * Sub-accounts table's bulk actions.
   *
   * The customizer that used to edit another account's nav is gone, and it
   * should stay gone — editing one account from inside another is how you
   * change the wrong client's nav. A bulk run is a different act: the admin
   * ticked the rows themselves, the same change lands on every one of them, and
   * the modal states the blast radius before it commits. So this takes a LIST,
   * never a single id, and refuses to pretend it is editing.
   *
   * Silent on the active account: the undo toast can only put back the one
   * account it is holding, and an undo that quietly repairs one of forty is
   * worse than no undo at all. Bulk runs are reversed by another bulk run.
   */
  applyToAccounts: (
    accountIds: readonly string[],
    message: string,
    patch: (layout: NavLayoutState) => NavLayoutState,
  ) => void;

  /** Puts accounts back on their shipped navigation. See TEMPLATE_DELETE_MODES. */
  revertAccounts: (accountIds: readonly string[], message: string) => void;

  /**
   * Why the active account cannot be edited, or `null` when it can.
   *
   * The plan's half of `can`, kept separately as well because `can` can only
   * say NO — and a refusal that cannot say which tier, or which sub-account
   * spent the allowance, is a dead end rather than a decision.
   */
  editBlock: EditBlock | null;

  /**
   * Whether the Edit nav control appears at all, and how.
   *
   * `editBlock` says why the PLAN refuses; this says what the person in front
   * of it should therefore see, which is not the same question — a client and
   * an agency admin meeting the identical block get different answers. See
   * EditAccess.
   */
  editAccess: EditAccess;
}

const NavLayoutContext = React.createContext<NavLayoutContextValue | null>(
  null,
);

export function useNavLayout(): NavLayoutContextValue {
  const ctx = React.useContext(NavLayoutContext);
  if (!ctx)
    throw new Error("useNavLayout must be used inside <NavLayoutProvider>");
  return ctx;
}

/**
 * Layout and undo offer live in one store because they change together: every
 * mutation needs the pre-change state, and the offer's identity has to advance
 * with it.
 *
 * They started as two useStates with `commit` calling setUndoOffer from inside
 * the setState updater. Updaters have to be pure — StrictMode invokes them twice,
 * which double-advanced the offer id and dropped the offer. A reducer computes
 * both from one pure step instead.
 */
interface Store {
  layout: NavLayoutState;
  undoOffer: UndoOffer | null;
  nextOfferId: number;
  /** Counter for generated group ids, so they are stable without Math.random. */
  nextGroupId: number;
  /**
   * The nav as it stood when edit mode opened, kept so the whole session can be
   * thrown away.
   *
   * Restructuring is not one edit. It is a rename, three drags and a deletion,
   * and the undo toast only ever holds the last of them — so an admin who
   * decides halfway through that the old arrangement was better has no way back.
   * The baseline is that way back. Null when nobody is editing.
   */
  editBaseline: NavLayoutState | null;
  /** Whether anything has actually changed since the baseline was taken. */
  editDirty: boolean;
  /**
   * The account's OWN arrangement, held aside while the shipped default is on
   * screen. Null whenever the account is looking at its own nav.
   *
   * This is the whole mechanism behind "HighLevel default layout / My layout", and it is
   * a stash rather than a history: exactly one arrangement is kept, because the
   * question being answered is "what does the nav in the help doc look like",
   * not "what did this nav look like in March". Undo remains the tool for single
   * steps; this is the tool for the one comparison support calls actually need.
   *
   * Doubles as the flag — non-null means the default is showing — so the two can
   * never disagree about which layout is on screen.
   */
  ownLayout: NavLayoutState | null;
}

type Action =
  | {
      type: "commit";
      message: string;
      next: (s: NavLayoutState, groupId: string) => NavLayoutState;
      /** Set when the step consumes a generated group id. */
      claimsId?: boolean;
      /** Switches that are not user-visible edits, so they offer no undo. */
      silent?: boolean;
    }
  /**
   * Folds the steps since `from` into ONE offer, under one sentence.
   *
   * A commit per step is right for a drag and wrong for a batch. The picker
   * places six rows and each one replaced the offer in the single undo slot,
   * so the toast ended up narrating whichever step happened to be last —
   * "Moved Triggers out of Automation" after an errand the reader would
   * describe as "I added six products". Undo then took back one sixth of it.
   *
   * The steps still commit individually, because that is where the store's
   * rules live; this rewrites the OFFER they left behind. Ashwin, Oct 23.
   */
  | { type: "collapse"; message: string; from: NavLayoutState }
  | { type: "undo" }
  | { type: "dismiss" }
  /** Opens edit mode and takes the baseline. */
  | { type: "beginEdit" }
  /** Closes edit mode, keeping everything. */
  | { type: "saveEdit" }
  /** Closes edit mode, putting the baseline back. */
  | { type: "discardEdit" }
  /**
   * Keeps the session open and makes what is on screen the thing to discard TO.
   *
   * For an act that is complete in itself and happens to have been taken from
   * inside edit mode — applying a template. The arrangement that landed is not
   * an unsaved change: it is already recorded, the account is already linked to
   * it, and Discard rolling it back would leave the nav wearing one template
   * while the store says it is on another.
   */
  | { type: "rebaseline" }
  /** Account switch: swap in another account's saved layout, drop the offer. */
  | { type: "load"; layout: NavLayoutState }
  /**
   * A place was opened. History, not an edit: no offer, no dirty session.
   */
  | { type: "visit"; id: string }
  /** Put the shipped default on screen, holding the account's own aside. */
  | { type: "showDefault"; base: NavLayoutState }
  /** Put the account's own arrangement back, dropping anything done to the default. */
  | { type: "restoreOwn" }
  /** Keep what is on screen as the account's own, discarding the stash. */
  | { type: "adoptDefault" };

function reducer(store: Store, action: Action): Store {
  switch (action.type) {
    case "commit": {
      const generatedId = `group-${store.nextGroupId}`;
      const layout = action.next(store.layout, generatedId);
      // A no-op edit shouldn't offer an undo that does nothing.
      if (layout === store.layout) return store;
      const nextGroupId = action.claimsId
        ? store.nextGroupId + 1
        : store.nextGroupId;
      // Silent steps are switches, not edits, so they leave the session clean —
      // flipping the volume knob mid-edit must not make Discard look meaningful.
      const editDirty =
        store.editBaseline !== null && !action.silent ? true : store.editDirty;
      if (action.silent) return { ...store, layout, nextGroupId, editDirty };
      return {
        ...store,
        layout,
        nextGroupId,
        editDirty,
        undoOffer: {
          id: store.nextOfferId,
          message: action.message,
          restore: store.layout,
        },
        nextOfferId: store.nextOfferId + 1,
      };
    }
    case "beginEdit":
      return store.layout.editing
        ? store
        : {
            ...store,
            layout: { ...store.layout, editing: true },
            // Taken before the flag goes on, so discarding cannot restore a
            // state that thinks it is still being edited.
            editBaseline: store.layout,
            editDirty: false,
          };
    case "rebaseline":
      return store.editBaseline === null
        ? store
        : { ...store, editBaseline: store.layout, editDirty: false };
    case "saveEdit":
      return {
        ...store,
        layout: { ...store.layout, editing: false },
        editBaseline: null,
        editDirty: false,
        // The session's last undo offer would restore a step from inside an
        // edit the admin has now committed to. Closing the session closes it.
        undoOffer: null,
      };
    case "discardEdit":
      return {
        ...store,
        layout: keepHistory(
          store.editBaseline ?? { ...store.layout, editing: false },
          store.layout,
        ),
        editBaseline: null,
        editDirty: false,
        undoOffer: null,
      };
    case "collapse": {
      // Nothing moved — no offer to make, and no toast for an errand that
      // turned out to be empty.
      if (action.from === store.layout) return store;
      return {
        ...store,
        undoOffer: {
          id: store.nextOfferId,
          message: action.message,
          restore: action.from,
        },
        nextOfferId: store.nextOfferId + 1,
      };
    }
    case "undo":
      return store.undoOffer
        ? {
            ...store,
            layout: keepHistory(store.undoOffer.restore, store.layout),
            undoOffer: null,
          }
        : store;
    case "dismiss":
      return store.undoOffer ? { ...store, undoOffer: null } : store;
    case "showDefault": {
      // Already showing it: the stash must not be overwritten with the default
      // itself, which would silently destroy the arrangement it exists to hold.
      if (store.ownLayout !== null) return store;
      return {
        ...store,
        ownLayout: store.layout,
        /*
         * The prototype switches ride along, exactly as resetLayout kept them:
         * looking at the stock nav must not also change who you are pretending
         * to be, or empty out a nav deliberately filled to demo overflow.
         */
        layout: {
          ...action.base,
          role: store.layout.role,
          labelScope: store.layout.labelScope,
          editing: store.layout.editing,
          navVolume: store.layout.navVolume,
        },
        // The offer names a step in the layout being put away; leaving it up
        // would offer to undo something no longer on screen.
        undoOffer: null,
      };
    }

    case "restoreOwn": {
      if (store.ownLayout === null) return store;
      return {
        ...store,
        layout: {
          ...store.ownLayout,
          // Same carry-over in reverse, so a switch flipped while the default
          // was up is not reverted by coming back.
          role: store.layout.role,
          labelScope: store.layout.labelScope,
          editing: store.layout.editing,
          navVolume: store.layout.navVolume,
        },
        ownLayout: null,
        undoOffer: null,
      };
    }

    case "adoptDefault":
      // What is on screen becomes theirs. The stash is dropped by the caller
      // only after it has been offered as a template — see the save flow.
      return { ...store, ownLayout: null };

    case "load":
      // An undo offer must not survive into another account's layout, and
      // neither can an edit session: its baseline belongs to the account being
      // left, so restoring it here would paste one account's nav onto another.
      return {
        ...store,
        layout: action.layout,
        undoOffer: null,
        editBaseline: null,
        editDirty: false,
        // The stash holds the account being LEFT. Carrying it across would let
        // "Back to my layout" paste one tenant's nav onto another's.
        ownLayout: null,
      };

    case "visit": {
      const recents = store.layout.recents;
      // Seeded accounts have no history to add to, and a repeat visit to the
      // row already on top changes nothing.
      if (!recents || recents[0] === action.id) return store;
      return {
        ...store,
        layout: {
          ...store.layout,
          recents: [
            action.id,
            ...recents.filter((id) => id !== action.id),
          ].slice(0, RECENTS_KEPT),
        },
      };
    }
  }
}

/**
 * The layout an account wakes up in, under both seed axes.
 *
 * `plain` picks the arrangement (see `navProfileFor`); `start` decides what it
 * holds on a first login — nothing pinned, three starter pins, or the demo
 * seed (see NAV_RECENTS_STARTS). The agency's own key is left alone under all
 * three: its pins are agency-layout's, not this.
 */
function seedFor(
  accountId: string,
  plain: boolean,
  start: NavRecentsStart,
): NavLayoutState {
  const seed = navProfileFor(accountId, plain ? "default" : "own");
  if (start === "seeded" || accountId === AGENCY_SCOPE_ID) return seed;
  return start === "starter" ? starterStart(seed) : freshStart(seed);
}

/** How much history an account keeps. More than any surface draws. */
const RECENTS_KEPT = 20;

/**
 * A restored layout, with the history it is restored into.
 *
 * Undo and Discard put an ARRANGEMENT back. Places opened since are not part
 * of it, and taking them back would make undoing a pin also forget where the
 * reader had been. Ashwin, Oct 28.
 */
function keepHistory(
  restored: NavLayoutState,
  current: NavLayoutState,
): NavLayoutState {
  return restored.recents === current.recents
    ? restored
    : { ...restored, recents: current.recents };
}

/** Reorders a list, returning the same reference when nothing moves. */
function reorder<T>(list: T[], from: number, to: number): T[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= list.length ||
    to >= list.length
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return list;
  next.splice(to, 0, moved);
  return next;
}

/*
 * Toast copy that names what moved and where.
 *
 * Built from the state BEFORE the edit, because that is when the row is still in
 * the place the sentence describes. Kept here rather than inline so the three
 * reorder verbs phrase the same fact the same way — "to the top", "after X" —
 * instead of each inventing its own wording.
 */

/**
 * Which way the row travelled, as the one word the toast needs.
 *
 * This used to name the landing instead — "to the top", "after Automation" —
 * which is more information and worse copy. The reader just performed the
 * move and is looking at the result; what they need confirmed is that the
 * right ROW moved, not a landmark they can see for themselves. "Moved Content
 * after Automation" also forces a second name into a sentence that is already
 * racing a three-second toast. Ashwin, Oct 16.
 *
 * `toIndex` is an insertion index measured against the list BEFORE the
 * removal, so anything below the row's own slot is downward travel.
 */
function movedPhrase(fromIndex: number, toIndex: number): string {
  return toIndex < fromIndex ? "moved up" : "moved down";
}

function moveGroupMessage(
  state: NavLayoutState,
  fromIndex: number,
  toIndex: number,
  chromeL1: readonly string[],
): string {
  /*
   * Read against the list the move itself reorders — categories AND the rows
   * lifted beside them, Dashboard included. Indexing the categories alone named
   * the row one place off once a lifted row sat above them: moving CRM down
   * said "Automation moved down".
   */
  const groups = resolveGroups(state);
  const id = l1IdsFor(state, groups, chromeL1)[fromIndex];
  if (!id) return "Reordered the nav";
  const moved = groups.some((g) => g.id === id)
    ? labelForGroup(state, id)
    : labelForProduct(state, id);
  return `${moved} ${movedPhrase(fromIndex, toIndex)}`;
}

function withinGroupMessage(
  state: NavLayoutState,
  groupId: string,
  fromIndex: number,
  toIndex: number,
): string {
  const group = state.customGroups.find((g) => g.id === groupId);
  const ids = group?.productIds ?? [];
  const movedId = ids[fromIndex];
  if (!movedId) return "Reordered the group";
  return `${labelForProduct(state, movedId)} ${movedPhrase(fromIndex, toIndex)}`;
}

/**
 * A saved panel order laid over the authored one.
 *
 * Ids the save does not name keep their authored place at the end, and ids it
 * names that no longer exist fall out — the same rule the group order and the
 * agency's child order both use, so a release that adds a row anywhere adds it
 * everywhere rather than being swallowed by a stale list.
 */
function applyPanelOrder(
  saved: readonly string[] | undefined,
  defaults: readonly string[],
): string[] {
  if (!saved) return [...defaults];
  const known = saved.filter((id) => defaults.includes(id));
  return [...known, ...defaults.filter((id) => !known.includes(id))];
}

function placeInTailMessage(state: NavLayoutState, rowId: string): string {
  /*
   * A CHILD lifted to the top level is the case this used to miss entirely.
   *
   * The old guard bailed to "Reordered the nav" for anything `productById`
   * did not know, which is every L3 — and lifting an L3 is exactly the move
   * that empties a flyout somewhere you are not looking. The one toast that
   * should have named a vanished row named nothing at all. `homeOf` answers
   * for all three rungs. Ashwin, Oct 12.
   */
  if (!productById(rowId) && !childById(rowId)) return "Reordered the nav";
  const name = labelForProduct(state, rowId);
  const from = homeOf(state, rowId);
  // Out of a category or a product is the part worth naming — a reorder
  // within the tail is just a reorder, but leaving somewhere changes where
  // the row lives, and does it off screen.
  return from && from !== "the top level navigation"
    ? `Moved ${name} out of ${from}`
    : `Moved ${name}`;
}

function deleteGroupMessage(
  state: NavLayoutState,
  groupId: string,
  destinationId: string | null,
): string {
  const name = labelForGroup(state, groupId);
  const count =
    resolveGroups(state).find((g) => g.id === groupId)?.productIds.length ?? 0;
  if (count === 0) return `Removed ${name}`;
  const rows = count === 1 ? "1 item" : `${count} items`;
  // Where they went is the half of this the admin cannot see afterwards — the
  // category is gone, so the toast is the only record of where its rows landed.
  const where = destinationId
    ? labelForGroup(state, destinationId)
    : "top level navigation";
  return `Removed ${name} — ${rows} moved to ${where}`;
}

/**
 * Where a row lives right now, named for a toast — or null if nowhere.
 *
 * Every placement verb is a MOVE: the row is cut from wherever it was before
 * it is placed. That cut is invisible by definition, because it happens in a
 * part of the nav the person is not looking at — add Smart lists to the top
 * level and it quietly leaves the Contacts flyout three columns away.
 *
 * So the toast says it. The undo offer is already attached to every commit;
 * all this does is make its sentence name the place that changed behind your
 * back, which is the difference between an undo you can evaluate and one you
 * have to take on trust. Ashwin, Oct 12.
 *
 * Three homes, in the order they take precedence: a category, a parent
 * product, the top level. A row genuinely new to the nav has none, and the
 * caller says "Added" rather than "Moved".
 */
function homeOf(state: NavLayoutState, rowId: string): string | null {
  const group = groupIdForProduct(state, rowId);
  if (group) return labelForGroup(state, group);

  const child = childById(rowId);
  if (child) {
    if (state.tailOrder.includes(rowId)) return "the top level navigation";
    const parent = state.childOf[rowId] ?? child.product.id;
    // DETACHED means it has been cut already and has no home to name.
    if (parent !== DETACHED) return labelForProduct(state, parent);
    return null;
  }

  if (state.tailOrder.includes(rowId)) return "the top level navigation";
  return null;
}

/** "Moved X from A to B", or "Moved X to B" when it had no home worth naming. */
function moveMessage(state: NavLayoutState, rowId: string, to: string): string {
  const from = homeOf(state, rowId);
  const name = labelForProduct(state, rowId);
  return from && from !== to
    ? `Moved ${name} from ${from} to ${to}`
    : `Moved ${name} to ${to}`;
}

/**
 * Whether two override maps carry the same entries.
 *
 * "No overrides at all" stopped being the test for an untouched nav the moment
 * accounts arrived with their own vocabulary — a dental practice is unedited
 * *with* four renames in it.
 */
function sameMap(
  a: Record<string, string>,
  b: Record<string, string>,
): boolean {
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length && keys.every((k) => a[k] === b[k])
  );
}

/**
 * Everything about a layout that belongs to the ACCOUNT rather than the demo.
 *
 * The four excluded keys are prototype switches — which role you are pretending
 * to be, which scope a rename writes to, whether edit mode is open, how full the
 * nav is. Flipping one of those is not an edit to the account's nav, and
 * counting it as one would make "you have unsaved changes" fire on a demo knob.
 */
const LAYOUT_KEYS = [
  "enabledProducts",
  "customLinks",
  "tailOrder",
  "hiddenBlocks",
  "hiddenRows",
  "pinned",
  "grouping",
  "agencyLabels",
  "accountLabels",
  "agencyProductLabels",
  "accountProductLabels",
  "icons",
  "groupOrder",
  "customGroups",
] as const satisfies readonly (keyof NavLayoutState)[];

/**
 * Key order is not content.
 *
 * These records are rebuilt by spreading, so two layouts with identical renames
 * can serialise differently purely because the keys were inserted in a different
 * order. Sorting before comparing is what stops a no-op reading as an edit.
 */
function stableShape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableShape);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .map((k) => [k, stableShape((value as Record<string, unknown>)[k])]),
    );
  }
  return value;
}

/**
 * Whether two layouts are the same nav.
 *
 * Replaces a hand-written comparison of eight fields, which was fine while it
 * only greyed out a button and dangerous the moment it started guarding a step
 * that can destroy an arrangement: hiding a block, hiding a row, reordering a
 * group, reordering the tail and adding a custom link all counted as "no change",
 * so the confirmation never appeared and the edit was silently dropped.
 *
 * Comparing the whole shape also means it cannot rot. A field added to
 * NavLayoutState is compared the moment it is added to LAYOUT_KEYS, and the
 * `satisfies` above is what makes forgetting that a type error rather than a
 * quiet hole.
 *
 * Deliberately biased: array ORDER counts even where the field is arguably a
 * set, so a spurious reorder reads as an edit. A false positive costs one
 * unnecessary prompt; a false negative costs somebody their nav.
 */
function sameLayout(a: NavLayoutState, b: NavLayoutState): boolean {
  return LAYOUT_KEYS.every(
    (key) =>
      JSON.stringify(stableShape(a[key])) ===
      JSON.stringify(stableShape(b[key])),
  );
}

/** Drops a key from a record, returning the same reference when it was absent. */
function without(
  map: Record<string, string>,
  key: string,
): Record<string, string> {
  if (map[key] === undefined) return map;
  const next = { ...map };
  delete next[key];
  return next;
}

/**
 * The user's own nav layout: grouping mode, group tree, what is pinned and in
 * what order, and every label and icon override.
 *
 * Every mutation records the previous state as a single undo offer, which is how
 * the design gets away with having no confirmation dialogs anywhere — the edit
 * itself is the undo, and the toast is the safety net.
 */
export function NavLayoutProvider({ children }: { children: React.ReactNode }) {
  /**
   * Whether a sub-account may hold a layout of its own. See LAYOUT_MODELS.
   *
   * Read from the theme rather than the templates store, which sits BELOW this
   * provider and cannot be reached from here. The model is a platform axis, not
   * a fact about templates, so the theme is where it belongs anyway.
   */
  const {
    layoutModel,
    templateAccountSpread,
    getAppPlacement,
    navRecentsStart,
    pinLimit,
  } = useTheme().effective;
  /** What accounts wake up holding on a first login. See NAV_RECENTS_STARTS. */
  const start = navRecentsStart;
  /*
   * Which chrome rows count as L1 rows right now.
   *
   * Download apps is a row of the sidebar under one placement and a pair of
   * entries under the avatar — or two glyphs in the app bar — under the
   * others, where the sidebar has no such row at all. `l1IdsFor` defaults to
   * assuming it is always there, which is what put it back on screen the
   * first time anything was dragged to L1: the drop recomputes the L1 order,
   * the default chrome id came with it, and the id was then written into
   * `tailOrder` as a row the nav went on to draw.
   *
   * So the question is asked once, here, and handed to every call. See
   * GET_APP_PLACEMENTS. Ashwin, Oct 21.
   */
  const chromeL1: readonly string[] =
    getAppPlacement === "flyout" ? [...CHROME_TAIL_IDS] : [];
  const strict = layoutModel === "one-template";
  /**
   * Whether a sub-account wakes up on the shipped arrangement rather than its
   * own. See `navProfileFor` and `templateAccountSpread`.
   */
  const plain = strict && !templateAccountSpread;
  /**
   * The baseline arrangement for an account, per the model.
   *
   * Depends on `plain` rather than reading a ref, because it is called during
   * render — `isDefaultLayout` asks it what the floor is. The callbacks built
   * on it are rebuilt when the axis moves, which happens when somebody flips a
   * switch in the panel and not otherwise; what those callbacks must survive is
   * a BURST in one tick, and that is unaffected.
   */
  const profileOf = React.useCallback(
    (accountId: string) => seedFor(accountId, plain, start),
    [plain, start],
  );
  /** What `start` was last time, so the reset fires on the change alone. */
  const startRef = React.useRef(start);
  /** What `plain` was last time, so the re-seed fires on the change alone. */
  const plainRef = React.useRef(plain);
  const [store, dispatch] = React.useReducer(reducer, {
    // Seeded with the account the session opens in rather than the shipped
    // default: an account's layout is a property of the account, so the very
    // first paint has to be its own — not the whole catalogue, corrected a
    // frame later.
    layout: seedFor(
      INITIAL_ACCOUNT_ID,
      // The shipped axes are `one-template` with no spread, so the very first
      // paint is the arrangement those two produce. Anything else would be a
      // frame of a layout the model does not allow, corrected on mount.
      DEFAULT_THEME.layoutModel === "one-template" &&
        !DEFAULT_THEME.templateAccountSpread,
      DEFAULT_THEME.navRecentsStart,
    ),
    undoOffer: null,
    nextOfferId: 1,
    nextGroupId: 1,
    editBaseline: null,
    editDirty: false,
    ownLayout: null,
  });
  /** Saved layouts for every account that is not the active one. */
  const [profiles, setProfiles] = React.useState<
    Record<string, NavLayoutState>
  >({});
  const [activeId, setActiveId] = React.useState<string | null>(
    INITIAL_ACCOUNT_ID,
  );

  const state = store.layout;
  const undoOffer = store.undoOffer;
  const plans = useNavProfiles();

  // Refs so account switches can park/load without putting dispatch inside a
  // setState updater (updaters must stay pure under Strict Mode). Synced in
  // an effect, not during render: switches only ever fire from events and
  // effects, both of which run after this has caught up.
  const stateRef = React.useRef(state);
  const profilesRef = React.useRef(profiles);
  const activeIdRef = React.useRef(activeId);
  /** The held-aside arrangement, for the switch handler below. */
  const ownLayoutRef = React.useRef(store.ownLayout);
  React.useEffect(() => {
    stateRef.current = state;
    profilesRef.current = profiles;
    activeIdRef.current = activeId;
    ownLayoutRef.current = store.ownLayout;
  });

  // Swap-on-switch: park the leaving account's layout, wake the arriving
  // one's. The reducer keeps holding only the active account's state, so
  // every existing mutation and the undo offer stay exactly as they were.
  const setActiveAccount = React.useCallback(
    (accountId: string) => {
      const leaving = activeIdRef.current;
      if (accountId === leaving) return;
      const nextProfiles = { ...profilesRef.current };
      /*
       * Save the account's OWN arrangement, not whatever is on screen.
       *
       * While the shipped default is being previewed, `state` IS the default —
       * so writing it here handed the account the stock nav as its saved layout
       * and dropped the real one, permanently and silently, because `load` clears
       * the stash on the way out. Previewing the default and glancing at another
       * account was enough to destroy the thing this feature exists to protect.
       *
       * The preview is abandoned by leaving, which is right: it was never the
       * account's nav, and nobody expects a preview to follow them.
       */
      if (leaving !== null) {
        /*
         * Stored closed, never mid-session.
         *
         * `editing` lives in the layout, so a profile written while the card was
         * open carried the open mode with it and returning to the account dropped
         * you straight back into editing — against a baseline that had been
         * discarded on the way out, which made Discard a button that undid nothing.
         * LeftNav commits the session when the switch begins; this makes the
         * stored shape correct even if some future caller does not.
         */
        const keeping = ownLayoutRef.current ?? stateRef.current;
        nextProfiles[leaving] = keeping.editing
          ? { ...keeping, editing: false }
          : keeping;
      }
      // First visit wakes the account's own seeded layout — its products, its
      // vocabulary, its grouping. After that, whatever the user left behind.
      const incoming = nextProfiles[accountId] ?? profileOf(accountId);
      setProfiles(nextProfiles);
      dispatch({ type: "load", layout: incoming });
      setActiveId(accountId);
    },
    [profileOf],
  );

  /*
   * Flipping the axis re-seeds the fleet.
   *
   * The profiles map is a cache of arrangements built under the OLD answer, and
   * the active account's live state is one more. Left alone, switching the
   * spread on would give every account a template of its own holding an
   * arrangement it was no longer wearing, and switching it off would leave
   * seventeen accounts still tuned while the list insisted they were all on the
   * HighLevel default — the exact claim the axis exists to make honest.
   *
   * So the cache is dropped and the account on screen is reloaded. It costs
   * in-session edits made to OTHER accounts, which is the right trade for a
   * control whose whole subject is what the fleet looks like: this is a
   * scenario switch, not an edit.
   */
  React.useEffect(() => {
    if (plainRef.current === plain) return;
    plainRef.current = plain;
    setProfiles({});
    dispatch({
      type: "load",
      layout: seedFor(activeIdRef.current ?? INITIAL_ACCOUNT_ID, plain, start),
    });
    // `start` is read, not watched: its own reset is the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plain]);

  /*
   * Flipping the start resets history and pins, and nothing else.
   *
   * The same scenario switch as the one above — every account goes back to
   * the start just chosen, the one on screen at once and the rest when next
   * opened — but narrower: renames, trees and links are arrangement, and a
   * question about someone's first day should not cost the session's edits
   * to them. Ashwin, Oct 28.
   */
  React.useEffect(() => {
    if (startRef.current === start) return;
    startRef.current = start;
    const restart = (accountId: string, layout: NavLayoutState) => {
      const seeded = seedFor(accountId, plain, start);
      return { ...layout, pinned: seeded.pinned, recents: seeded.recents };
    };
    setProfiles((prev) =>
      Object.fromEntries(
        Object.entries(prev).map(([id, layout]) => [id, restart(id, layout)]),
      ),
    );
    const active = activeIdRef.current ?? INITIAL_ACCOUNT_ID;
    dispatch({
      type: "commit",
      message: "Reset recents and pins",
      next: (s) => restart(active, s),
      silent: true,
    });
    // `plain` is read, not watched: its own re-seed is the effect above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);

  const recordVisit = React.useCallback(
    (id: string) => dispatch({ type: "visit", id }),
    [],
  );

  const profileFor = React.useCallback(
    (accountId: string): NavLayoutState =>
      accountId === activeId
        ? state
        : (profiles[accountId] ?? profileOf(accountId)),
    [activeId, state, profiles, profileOf],
  );

  const applyToAccounts = React.useCallback(
    (
      accountIds: readonly string[],
      message: string,
      patch: (layout: NavLayoutState) => NavLayoutState,
    ) => {
      const active = activeIdRef.current;
      /*
       * A functional update, not a spread of the ref.
       *
       * `profilesRef` only catches up in an effect, so two calls in the same
       * tick — which is exactly what a per-account run is — both read the
       * pre-run map and the second overwrote the first. Four changes went in
       * and one came out. Reading `prev` inside the updater is the only version
       * that survives a burst of calls; the patch is pure, so Strict Mode's
       * double invocation is harmless.
       */
      setProfiles((prev) => {
        let touched = false;
        const nextProfiles = { ...prev };
        for (const id of accountIds) {
          if (id === active) continue;
          // Unvisited accounts have no stored profile yet, so the seed is the
          // base — same rule `profileFor` reads by, so a bulk run lands on the
          // account's real arrangement whether or not anyone has opened it.
          const base = nextProfiles[id] ?? profileOf(id);
          const next = patch(base);
          if (next === base) continue;
          nextProfiles[id] = next;
          touched = true;
        }
        return touched ? nextProfiles : prev;
      });
      if (active !== null && accountIds.includes(active)) {
        dispatch({ type: "commit", message, next: patch, silent: true });
      }
    },
    [profileOf],
  );

  /*
   * Put these accounts back on the navigation they shipped with.
   *
   * Here rather than expressed as an `applyToAccounts` patch because the target
   * is per-account — every tenant has its own seed — and that function's patch
   * is handed a layout without being told whose it is. `navProfileFor` is
   * already in scope here; threading it out to the caller so the caller could
   * hand it back is the longer way round to the same loop.
   */
  const revertAccounts = React.useCallback(
    (accountIds: readonly string[], message: string) => {
      const active = activeIdRef.current;
      setProfiles((prev) => {
        const nextProfiles = { ...prev };
        for (const id of accountIds) {
          if (id === active) continue;
          nextProfiles[id] = profileOf(id);
        }
        return nextProfiles;
      });
      if (active !== null && accountIds.includes(active)) {
        dispatch({
          type: "commit",
          message,
          next: () => profileOf(active),
          silent: true,
        });
      }
    },
    [profileOf],
  );

  const commit = React.useCallback(
    (
      message: string,
      next: (s: NavLayoutState, groupId: string) => NavLayoutState,
      opts?: { claimsId?: boolean; silent?: boolean },
    ) => dispatch({ type: "commit", message, next, ...opts }),
    [],
  );

  const value = React.useMemo<NavLayoutContextValue>(() => {
    /*
     * Role AND plan, intersected once.
     *
     * Both answer "may I", and the ~25 surfaces that gate on `can` should not
     * each have to remember to ask twice. Folding the plan in here is what
     * makes the tier ladder real everywhere at once: a locked $97 nav is a
     * `can.customise` of false, which every rename field, drag handle and row
     * menu already respects.
     */
    const role = permissionsFor(state.role);
    const scopeId = activeId ?? AGENCY_SCOPE_ID;
    const blocked = plans.editBlockFor(scopeId) !== null;
    const can: NavPermissions = blocked
      ? {
          ...role,
          // Personalisation survives every tier — pins and a user's own labels
          // are not what the ladder prices.
          renameForEveryone: false,
          regroup: false,
          customise: false,
          writeAgencyScope: false,
        }
      : role;

    /**
     * What "unchanged" means for THIS account.
     *
     * Not the shipped default: resetting a dental practice to the shipped
     * layout would hand it the whole catalogue and take its patients back to
     * contacts. The account's provisioning and vocabulary are the floor a reset
     * returns to — undoing the user's edits, not the agency's setup.
     */
    const base = profileOf(activeId ?? INITIAL_ACCOUNT_ID);

    /*
     * Whether the nav on screen matches what this account ships with.
     *
     * Hoisted to a local because two things read it: the control that offers the
     * default, and `defaultEdited` — which asks the same question while the
     * default is showing, and must never be able to answer it differently.
     */
    const isDefaultLayout = sameLayout(state, base);
    /**
     * Where a rename lands. The scope switch is only honoured for roles that may
     * write it — otherwise an agency-scoped edit made while playing "user" would
     * silently change what every other account sees.
     */
    const effectiveScope = (scope?: LabelScope): LabelScope => {
      /*
       * Under `one-template` every rename is the agency's.
       *
       * The scope switch exists because a name can belong to two different
       * people: the agency, which is standardising vocabulary across a fleet,
       * or the tenant, which is naming its own copy. The second of those is
       * local state, and there is none here — so an account-scoped rename would
       * be a name that lives on one sub-account, survives every template apply,
       * and is invisible in the template the agency thinks it just saved. Which
       * is exactly the bug: rename a row, save the template, apply it
       * elsewhere, and the name does not travel.
       */
      if (strict && can.writeAgencyScope) return "agency";
      return (scope ?? state.labelScope) === "agency" && can.writeAgencyScope
        ? "agency"
        : "account";
    };

    const setLabelIn =
      (
        key:
          | "agencyLabels"
          | "accountLabels"
          | "agencyProductLabels"
          | "accountProductLabels",
        id: string,
        label: string,
      ) =>
      (s: NavLayoutState): NavLayoutState => ({
        ...s,
        [key]: { ...s[key], [id]: label },
      });

    return {
      state,
      can,
      groups: resolveGroups(state),

      isPinned: (productId) => state.pinned.includes(productId),
      pinsFull: state.pinned.length >= pinLimit,
      pinLimit,

      pin: (productId) =>
        // Silently no-op past the cap rather than growing the list: the button
        // that would call this is already disabled, so reaching here means a
        // caller that did not ask — and a limit enforced in one place is a
        // limit with a hole in it.
        state.pinned.length >= pinLimit && !state.pinned.includes(productId)
          ? undefined
          : commit(`Pinned ${labelForProduct(state, productId)}`, (s) =>
              s.pinned.includes(productId)
                ? s
                : { ...s, pinned: [...s.pinned, productId] },
            ),

      unpin: (productId) =>
        commit(`Unpinned ${labelForProduct(state, productId)}`, (s) => ({
          ...s,
          pinned: s.pinned.filter((id) => id !== productId),
        })),

      togglePin: (productId) => {
        const pinning = !state.pinned.includes(productId);
        // Unpinning is always allowed — the cap is on how many you may keep,
        // not on touching the ones you have.
        if (pinning && state.pinned.length >= pinLimit) return;
        commit(
          pinning
            ? `Pinned ${labelForProduct(state, productId)}`
            : `Unpinned ${labelForProduct(state, productId)}`,
          (s) => ({
            ...s,
            pinned: s.pinned.includes(productId)
              ? s.pinned.filter((id) => id !== productId)
              : [...s.pinned, productId],
          }),
        );
      },

      movePin: (fromIndex, toIndex) =>
        commit("Reordered your pinned items", (s) => {
          const pinned = reorder(s.pinned, fromIndex, toIndex);
          return pinned === s.pinned ? s : { ...s, pinned };
        }),

      /** Why this name cannot be used, or null. Drives the inline field. */
      nameTaken: (label, exceptId) =>
        groupNameTaken(state, label, exceptId)
          ? "A category already has this name"
          : null,

      labelFor: (groupId) => labelForGroup(state, groupId),
      defaultLabelFor: (groupId) => defaultLabelForGroup(state, groupId),
      isRenamed: (groupId) => isGroupRenamed(state, groupId),

      setLabel: (groupId, label, scope) => {
        const trimmed = label.trim().slice(0, LABEL_MAX);
        if (!trimmed) return;
        /*
         * Refused here as well as in the field.
         *
         * The inline check is what the person sees and is the one doing the
         * real work; this is the one that is true. A validator that lives
         * only in the input is a validator that every other caller walks
         * past — a template applied, a recipe, a second field added later —
         * and the state it is guarding is shared by all of them. Ashwin,
         * Oct 12.
         */
        if (groupNameTaken(state, trimmed, groupId)) return;
        const custom = state.customGroups.some((g) => g.id === groupId);
        /*
          Just the new name.

          This used to carry both — "Renamed Integrations 2 to dd" — on the
          reasoning that the row now shows only the new one, so the toast had
          to say which of twelve categories it was offering to undo. In
          practice the rename is the gesture you JUST made, on the row your
          pointer is still on, and the old name was the longer half of a
          sentence nobody finishes reading in three seconds. Undo is right
          there if it was the wrong row. Ashwin, Oct 16.
        */
        commit(`Renamed to ${trimmed}`, (s) => {
          // A custom group has no shipped name to override, so its rename is a
          // write to the group itself — which is also why it survives a reset of
          // the override maps.
          if (custom) {
            return {
              ...s,
              customGroups: s.customGroups.map((g) =>
                g.id === groupId ? { ...g, label: trimmed } : g,
              ),
            };
          }
          const key =
            effectiveScope(scope) === "agency"
              ? "agencyLabels"
              : "accountLabels";
          return setLabelIn(key, groupId, trimmed)(s);
        });
      },

      resetLabel: (groupId) =>
        commit(
          `Reset ${labelForGroup(state, groupId)} to its shipped name`,
          (s) => {
            const accountLabels = without(s.accountLabels, groupId);
            const agencyLabels = can.writeAgencyScope
              ? without(s.agencyLabels, groupId)
              : s.agencyLabels;
            if (
              accountLabels === s.accountLabels &&
              agencyLabels === s.agencyLabels
            ) {
              return s;
            }
            return { ...s, accountLabels, agencyLabels };
          },
        ),

      productLabelFor: (productId) => labelForProduct(state, productId),
      productBaseLabelFor: (productId) => baseLabelForProduct(state, productId),
      isProductRenamed: (productId) => isProductRenamed(state, productId),

      setProductLabel: (productId, label, scope) => {
        const trimmed = label.trim().slice(0, LABEL_MAX);
        if (!trimmed) return;
        const key =
          effectiveScope(scope) === "agency"
            ? "agencyProductLabels"
            : "accountProductLabels";
        commit(
          // Just the new name — see the group rename above.
          `Renamed to ${trimmed}`,
          setLabelIn(key, productId, trimmed),
        );
      },

      resetProductLabel: (productId) =>
        commit(
          `Reset ${labelForProduct(state, productId)} to its shipped name`,
          (s) => {
            const accountProductLabels = without(
              s.accountProductLabels,
              productId,
            );
            const agencyProductLabels = can.writeAgencyScope
              ? without(s.agencyProductLabels, productId)
              : s.agencyProductLabels;
            if (
              accountProductLabels === s.accountProductLabels &&
              agencyProductLabels === s.agencyProductLabels
            ) {
              return s;
            }
            return { ...s, accountProductLabels, agencyProductLabels };
          },
        ),

      iconFor: (groupId) => iconForGroup(state, groupId),
      productIconFor: (productId) => iconForProduct(state, productId),
      hasIconOverride: (targetId) => isIconOverridden(state, targetId),

      setIcon: (targetId, iconName) =>
        commit("Changed icon", (s) =>
          s.icons[targetId] === iconName
            ? s
            : { ...s, icons: { ...s.icons, [targetId]: iconName } },
        ),

      resetIcon: (targetId) =>
        commit("Reset to the shipped icon", (s) => {
          const icons = without(s.icons, targetId);
          return icons === s.icons ? s : { ...s, icons };
        }),

      setGrouping: (mode) =>
        commit("Changed how the nav is grouped", (s) =>
          s.grouping === mode
            ? s
            : {
                ...s,
                grouping: mode,
                // Seeded on the way in rather than lazily, so the first custom
                // render already has a tree to draw.
                customGroups:
                  mode === "custom" ? seedCustomGroups(s) : s.customGroups,
              },
        ),

      moveGroup: (fromIndex, toIndex) =>
        /*
         * The message names the row and where it went.
         *
         * "Reordered the nav" was true of every reorder and therefore said
         * nothing — an admin who dragged three rows and looked away had no way
         * to tell which one the toast was offering to put back.
         */
        commit(moveGroupMessage(state, fromIndex, toIndex, chromeL1), (s) => {
          /*
           * The same list the nav draws, chrome rows included.
           *
           * It used to be `resolveGroups(s)` alone, which is the categories and
           * nothing else — so Desktop & mobile apps could be dragged but never
           * landed, and a category dropped past it was placed against a list
           * one row shorter than the one on screen. See `l1IdsFor`.
           */
          const current = l1IdsFor(s, resolveGroups(s), chromeL1);
          const next = reorder(current, fromIndex, toIndex);
          if (next === current) return s;
          return { ...s, groupOrder: { ...s.groupOrder, [s.grouping]: next } };
        }),

      /*
       * The three structural verbs below all delegate to the recipes in
       * grouping.ts.
       *
       * They used to be second implementations of the same edits, and the two
       * families had drifted: this delete kept the group's stale name and icon
       * around to reattach themselves to whatever took its id next, and this
       * move forced grouping to "custom", which on a proposed account traded the
       * whole arrangement for one reordered row. Going through the recipes means
       * one behaviour per verb — and, because these still go through commit(),
       * the recipes finally get the undo the customizer never had.
       */
      createGroup: (label, id) => {
        const trimmed = uniqueGroupLabel(
          state,
          label.trim().slice(0, LABEL_MAX),
        );
        if (!trimmed) return;
        commit(
          `Added ${trimmed}`,
          (s, generatedId) => withNewGroup(s, trimmed, id ?? generatedId),
          // The store's counter only advances when the store's id was used.
          // Consuming it for a caller-supplied id would leave a gap and make
          // the next prediction wrong.
          id ? undefined : { claimsId: true },
        );
      },

      createGroupAt: (label, id, index) => {
        /*
         * Numbered rather than refused.
         *
         * A new category is born "New category" before anyone has typed, so
         * adding two in a row produced the duplicate state without a single
         * keystroke — and refusing the second would be a baffling way to
         * report a name the person never chose. It becomes "New category 2"
         * and the rename field opens on it as usual.
         */
        const trimmed = uniqueGroupLabel(
          state,
          label.trim().slice(0, LABEL_MAX),
        );
        if (!trimmed) return;
        commit(`Added ${trimmed}`, (s) => {
          const added = withNewGroup(s, trimmed, id);
          if (added === s) return s;
          /*
            The whole L1 list, not the categories in it.

            `index` is a position in the column the seam was clicked in, and
            that column holds loose rows as well now — so measuring against a
            categories-only list placed a category several rows above where
            the line had been drawn. The same class of bug `moveGroup` records
            having fixed once already. See `l1IdsFor`.
          */
          const order = l1IdsFor(added, resolveGroups(added), chromeL1).filter(
            (gid) => gid !== UNGROUPED_ID,
          );
          const from = order.indexOf(id);
          if (from < 0) return added;
          const next = [...order];
          next.splice(from, 1);
          next.splice(Math.max(0, Math.min(index, next.length)), 0, id);
          return {
            ...added,
            groupOrder: { ...added.groupOrder, [added.grouping]: next },
          };
        });
      },

      deleteGroup: (groupId) =>
        commit(`Deleted ${labelForGroup(state, groupId)}`, (s) =>
          withGroupDeleted(s, groupId),
        ),

      deleteGroupInto: (groupId, destinationId) =>
        commit(deleteGroupMessage(state, groupId, destinationId), (state) => {
          const s = customTreeFor(state);
          const doomed = s.customGroups.find((g) => g.id === groupId);
          if (!doomed) return state;
          // Refile first, delete second. The other order would drop the rows to
          // top level in between, and withProductFiled asks where a product is
          // before it moves it.
          const filed = destinationId
            ? doomed.productIds.reduce(
                (acc, id) => withProductFiled(acc, id, destinationId),
                s,
              )
            : s;
          return withGroupDeleted(filed, groupId);
        }),

      removeProductFromNav: (productId) =>
        commit(
          `Removed ${labelForProduct(state, productId)} from the navigation`,
          (s) => withProduct(s, productId, false),
        ),

      /*
        A row lifted to L1 leaves the panel it came from.

        `panelRowsFor` ordered the authored defaults and nothing else, so a
        chrome row dragged out to L1 was drawn twice: once where it had been
        dropped and once still sitting in its own flyout. That reads as a
        copy, and the panel was the one place in the nav that could not say
        a row had moved — every other list resolves membership from state,
        and this one resolved it from a static config.

        `withRowDetached` already records the move; this is the read side
        catching up with it. Ashwin, Oct 16.
      */
      panelRowsFor: (panelId, defaults) => {
        const lifted = new Set(l1IdsFor(state, resolveGroups(state), chromeL1));
        return applyPanelOrder(state.panelOrder[panelId], defaults).filter(
          (id) => !lifted.has(id),
        );
      },

      movePanelRow: (panelId, defaults, rowId, index) =>
        commit(`Reordered ${labelForProduct(state, rowId)}`, (s) => {
          const current = applyPanelOrder(s.panelOrder[panelId], defaults);
          const from = current.indexOf(rowId);
          if (from < 0) return s;
          const to = Math.max(0, Math.min(index, current.length - 1));
          if (to === from) return s;
          const next = [...current];
          const [moved] = next.splice(from, 1);
          next.splice(to, 0, moved!);
          return { ...s, panelOrder: { ...s.panelOrder, [panelId]: next } };
        }),

      /*
       * Put a row at `index` of the ONE L1 list — categories and loose rows
       * alike. See `l1IdsFor`.
       *
       * The verb the interleaved column needed: `placeInTail` can only express
       * positions within the tail, so "between these two categories" had no
       * call to make. This one writes `groupOrder[mode]`, which is where the
       * whole L1 order lives now, and unfiles the row first for exactly the
       * reason `placeInTail` does — a row still claimed by a category would be
       * drawn by its shelf as well as by its new position.
       *
       * `tailOrder` is written too, and not as a leftover: the flat tree has no
       * L1 run at all and still orders by it, and templates carry it. Keeping
       * both in step here is cheaper than a migration, and the two cannot
       * disagree because this is the only place that writes either.
       */
      moveChildToGroup: (childId, groupId, index) =>
        commit(
          moveMessage(
            state,
            childId,
            resolveGroups(state).find((g) => g.id === groupId)?.label ??
              "the navigation",
          ),
          (s) => withChildInGroup(s, childId, groupId, index),
        ),
      moveChildToProduct: (childId, parentId) =>
        commit(
          `Moved ${labelForProduct(state, childId)} to ${labelForProduct(
            state,
            parentId,
          )}`,
          (s) => withChildFiled(s, childId, parentId),
        ),
      childrenOf: (productId) => childrenFor(state, productId),

      placeAtL1: (rowId, index) =>
        commit(placeInTailMessage(state, rowId), (s) => {
          /*
            Provisioned first, then unfiled.

            A row removed from the nav is de-provisioned, and `l1IdsFor`
            resolves through `enabledProducts` — so placing it back at the
            top level wrote an id into `groupOrder` that every read then
            dropped, and the row simply never appeared. The same five-list
            failure as always. `withProduct` is a no-op for an id that is
            not a product, so chrome places and children are unaffected.
          */
          // Out of its category, its old parent and the top level alike —
          // one helper, so no record is left claiming it. See withRowDetached.
          const unfiled = withRowDetached(withProduct(s, rowId, true), rowId);
          const current = l1IdsFor(unfiled, resolveGroups(unfiled), chromeL1);
          const without = current.filter((id) => id !== rowId);
          const at = Math.max(0, Math.min(index, without.length));
          const next = [...without];
          next.splice(at, 0, rowId);
          const tail = tailRowsFor(
            unfiled,
            looseProductIds(unfiled, resolveGroups(unfiled)),
          ).map((r) => r.id);
          return {
            ...unfiled,
            groupOrder: { ...unfiled.groupOrder, [unfiled.grouping]: next },
            /*
              The tail, in the order the new L1 list implies — plus the child
              that is arriving, which by definition is not in it yet.

              `tailRowsFor` resolves a lifted child BY READING `tailOrder`:
              that list is the record of which children have been pulled out
              of their product. So filtering against the tail computed from
              the OLD state dropped the very row being added — the id went
              into `groupOrder`, `applyOrder` found it in no defaults, and the
              row rendered nowhere. Adding a page from the nav's own menu did
              nothing at all. Ashwin, Oct 12.

              A child is therefore kept unconditionally: being here IS what
              makes it resolvable, and `withRowDetached` has already taken it
              out of wherever it was.
            */
            /*
              ...and a CHROME place is kept for exactly the same reason.
              Ashwin, Oct 16.
              
              `tailRowsFor` resolves products and lifted children. The nav's
              own rows — Download apps' two installers, and the rest of
              `CHROME_PLACES` — are neither, so they failed this filter and
              were dropped from `tailOrder` the moment they were added. The
              id went into `groupOrder`, nothing resolved it, and the row
              rendered nowhere: the toast said the move had worked because
              the commit HAD worked, and the only thing missing was the row.
              
              Same bug as the lifted child above, found three days later in
              the other kind of non-product row, which is the argument for
              asking "what can live at L1" rather than listing what can.
            */
            tailOrder: next.filter(
              (id) =>
                tail.includes(id) ||
                childById(id) !== undefined ||
                isChromePlace(id),
            ),
          };
        }),

      placeInTail: (rowId, index) =>
        commit(placeInTailMessage(state, rowId), (s) => {
          // Unfiled first, so the tail it is being ordered into already contains
          // it — otherwise the splice would place it and looseProductIds would
          // then append a second copy. `withRowDetached` also clears a
          // re-homed child's parent, which this used to leave standing.
          const unfiled = withRowDetached(s, rowId);
          /*
            No chrome rows here any more — they are L1 rows, ordered by
            `groupOrder` alongside the categories. Counting them in the tail as
            well would put every row after them one place too high, which is the
            mirror image of the bug this comment used to describe.
          */
          const tail = tailRowsFor(
            unfiled,
            looseProductIds(unfiled, resolveGroups(unfiled)),
          ).map((r) => r.id);
          const without = tail.filter((id) => id !== rowId);
          const at = Math.max(0, Math.min(index, without.length));
          const tailOrder = [...without];
          tailOrder.splice(at, 0, rowId);
          return { ...unfiled, tailOrder };
        }),

      addProductToGroup: (productId, groupId, index) => {
        /*
         * A move, not a copy — duplication is out for MVP (design review,
         * Aug 21): one row in two categories made breadcrumbs ambiguous and the
         * IA unpredictable, so "add" for a product that already lives somewhere
         * RELOCATES it, and the toast says so by naming where it came from.
         * Products the account has but files nowhere are genuinely added.
         *
         * Provision first: no recipe will place a product the account does not
         * have.
         */
        /*
         * `homeOf`, not `groupIdForProduct`.
         *
         * The old test only saw categories, so relocating a row from the top
         * level or out of a product's flyout was announced as "Added" — true
         * of the destination and silent about the place that had just lost
         * it, which is the half you cannot see.
         */
        const here = labelForGroup(state, groupId);
        const from = homeOf(state, productId);
        const message =
          from && from !== here
            ? `Moved ${labelForProduct(state, productId)} from ${from} to ${here}`
            : `Added ${labelForProduct(state, productId)} to ${here}`;
        /*
         * Cut, then place — `withRowDetached` before the file.
         *
         * `withProductFiled` only rewrites `customGroups`, so a product
         * standing at the top level kept its `tailOrder` entry and was drawn
         * BOTH in its new category and where it had been. The same hole the
         * lifted-child flyout had, one rung up: every other placement verb
         * already cuts first, and these two were the ones that did not.
         * Ashwin, Oct 12.
         */
        commit(message, (s) =>
          withProductFiled(
            withRowDetached(withProduct(s, productId, true), productId),
            productId,
            groupId,
            index,
          ),
        );
      },

      moveProductToGroup: (productId, groupId, index) =>
        commit(
          moveMessage(state, productId, labelForGroup(state, groupId)),
          // Cut first, as above: a product dragged in from the top level has
          // a `tailOrder` entry that `withProductFiled` does not clear.
          (s) =>
            withProductFiled(
              withRowDetached(s, productId),
              productId,
              groupId,
              index,
            ),
        ),

      moveProductWithinGroup: (groupId, fromIndex, toIndex) =>
        commit(
          withinGroupMessage(state, groupId, fromIndex, toIndex),
          (state) => {
            // Through customTreeFor, so reordering inside an authored bucket works
            // on the first try. Reading s.customGroups directly meant an account
            // that had never been edited had nothing to reorder, and the drag just
            // sprang back with no explanation.
            const s = customTreeFor(state);
            const group = s.customGroups.find((g) => g.id === groupId);
            if (!group) return state;
            const productIds = reorder(group.productIds, fromIndex, toIndex);
            if (productIds === group.productIds) return state;
            return {
              ...s,
              customGroups: s.customGroups.map((g) =>
                g.id === groupId ? { ...g, productIds } : g,
              ),
            };
          },
        ),

      setNavVolume: (navVolume) =>
        commit(
          "Changed nav volume",
          (s) => (s.navVolume === navVolume ? s : { ...s, navVolume }),
          // A stress control, not an edit the user made — offering to undo it
          // would put scaffolding in the same toast as real changes.
          { silent: true },
        ),

      setRole: (role) =>
        commit(
          "Changed role",
          (s) =>
            s.role === role
              ? s
              : {
                  ...s,
                  role,
                  // A user cannot edit structure, so staying in edit mode would
                  // leave affordances on rows that reject every interaction.
                  editing: role === "user" ? false : s.editing,
                  labelScope: role === "agency" ? s.labelScope : "account",
                },
          { silent: true },
        ),

      setLabelScope: (scope) =>
        commit(
          "Changed label scope",
          (s) => (s.labelScope === scope ? s : { ...s, labelScope: scope }),
          { silent: true },
        ),

      // Kept for the prototype panel's switch, and routed through the same two
      // steps as the nav's own control so the two cannot disagree about whether
      // a baseline exists.
      isRowHidden: (id) => isRowHidden(state, id),
      isRowHiddenDeep: (id) => isRowHiddenDeep(state, resolveGroups(state), id),

      collapseUndo: (message, from) =>
        dispatch({ type: "collapse", message, from }),

      syncFeatured: (want) => {
        if (withFeaturedFiled(state, want) === state) return;
        dispatch({
          type: "commit",
          message: "Featured products filed",
          next: (s) => withFeaturedFiled(s, want),
          silent: true,
        });
      },

      setPromoAfter: (afterId) =>
        commit("Moved Holiday Promos", (s) => ({ ...s, promoAfter: afterId })),

      setLaunchpadAfter: (afterId) =>
        commit("Moved Launchpad", (s) => ({ ...s, launchpadAfter: afterId })),

      toggleRowHidden: (id) => {
        const hiding = !isRowHidden(state, id);
        // The name, because a hidden row is dimmed rather than gone and the toast
        // is what tells you which of two dimmed rows just changed.
        const name = resolveGroups(state).some((g) => g.id === id)
          ? labelForGroup(state, id)
          : labelForProduct(state, id);
        /*
          "Marketing hidden", not "Hid Marketing".
 
          The subject is the row, and the row's name is the thing the reader
          is looking for in a toast that appears for three seconds next to an
          Undo. Leading with the verb puts a past-tense irregular first and
          the name second — and "Hid" in particular reads as a typo for a
          beat. Ashwin, Oct 16.
        */
        commit(`${name} ${hiding ? "hidden" : "shown"}`, (s) =>
          withRowHidden(s, id, hiding),
        );
      },

      setGroupRowsHidden: (groupId, hidden) => {
        const name = labelForGroup(state, groupId);
        commit(`Everything in ${name} ${hidden ? "hidden" : "shown"}`, (s) => {
          const ids =
            resolveGroups(s).find((g) => g.id === groupId)?.productIds ?? [];
          return ids.reduce((acc, id) => withRowHidden(acc, id, hidden), s);
        });
      },

      toggleBlock: (block) =>
        commit(
          isBlockHidden(state, block)
            ? `${NAV_BLOCK_LABELS[block]} shown`
            : `${NAV_BLOCK_LABELS[block]} hidden`,
          (s) => ({
            ...s,
            hiddenBlocks: s.hiddenBlocks.includes(block)
              ? s.hiddenBlocks.filter((b) => b !== block)
              : [...s.hiddenBlocks, block],
          }),
        ),

      setEditing: (editing) => {
        // The palette's theme rides the session (branding, Nov 18).
        if (!editing) endThemeSession("save");
        dispatch(editing ? { type: "beginEdit" } : { type: "saveEdit" });
      },

      beginEditing: () => {
        // Claimed on entry rather than on the first change: the seat is the
        // right to have a customised nav, and an agency that opened the editor
        // on a second client has already made the choice the limit is about.
        plans.claimSeat(activeId ?? AGENCY_SCOPE_ID);
        dispatch({ type: "beginEdit" });
      },
      saveEditing: () => {
        endThemeSession("save");
        dispatch({ type: "saveEdit" });
      },
      discardEditing: () => {
        /*
         * Discard hands the seat back — but only if nothing was kept.
         *
         * "Locked once claimed" is about the decision, not about opening a
         * panel: an agency that entered the editor on the wrong client and
         * pressed Discard has customised nothing, and burning their one
         * allowance for it would be a trap rather than a limit. A session that
         * changed something and was then discarded still gives it back, for the
         * same reason — what is left behind is the account's original nav.
         */
        plans.releaseSeat(activeId ?? AGENCY_SCOPE_ID);
        endThemeSession("discard");
        dispatch({ type: "discardEdit" });
      },
      editDirty: store.editDirty,

      applyArrangement: (label, patch, opts) =>
        commit(`Applied ${label}`, (s) => ({ ...s, ...patch }), {
          ...(opts?.silent ? { silent: true } : {}),
        }),
      rebaseline: () => dispatch({ type: "rebaseline" }),
      showDefaultLayout: () => dispatch({ type: "showDefault", base }),
      restoreOwnLayout: () => dispatch({ type: "restoreOwn" }),
      adoptDefaultLayout: () => dispatch({ type: "adoptDefault" }),
      viewingDefault: store.ownLayout !== null,
      stashedOwnLayout: store.ownLayout,
      /*
       * Whether the stock layout on screen has been changed.
       *
       * Reuses isDefaultLayout's own comparison rather than a second one: while
       * the default is showing, "still the default" and "not yet edited" are the
       * same question, and two comparisons that must agree eventually will not.
       */
      defaultEdited: store.ownLayout !== null && !isDefaultLayout,

      isDefaultLayout,

      undoOffer,
      undo: () => dispatch({ type: "undo" }),
      dismissUndo: () => dispatch({ type: "dismiss" }),

      setActiveAccount,
      recordVisit,
      profileFor,
      applyToAccounts,
      revertAccounts,
      editBlock: plans.editBlockFor(scopeId),
      editAccess: plans.editAccessFor(scopeId, state.role === "agency"),
    };
  }, [
    state,
    activeId,
    undoOffer,
    // The edit session's dirty flag is read straight off the store, so the
    // context has to be rebuilt when it moves or Discard would stay greyed out
    // through a whole session of changes.
    store.editDirty,
    strict,
    // The baseline a reset and `isDefaultLayout` measure against moves with the
    // model, so the context that exposes both has to be rebuilt with it.
    profileOf,
    commit,
    setActiveAccount,
    recordVisit,
    profileFor,
    applyToAccounts,
    plans,
    activeId,
    pinLimit,
  ]);

  /*
   * Varun's menu set (proposal 12–15). The ONE switch point: everything that
   * reads the sub-account tree reads it from here, so swapping `state` and
   * `groups` in the value swaps the nav, the flyouts and the shell together.
   * Off, the value passes through untouched. See varun-menus.ts.
   */
  const { varunMenus, varunRenames, varunSections, varunShortcuts } = useProposed();
  const shown = React.useMemo(
    () =>
      varunMenus
        ? withVarunMenus(value, {
            renames: varunRenames,
            sections: varunSections,
            shortcuts: varunShortcuts,
          })
        : value,
    [value, varunMenus, varunRenames, varunSections, varunShortcuts],
  );

  return <NavLayoutContext value={shown}>{children}</NavLayoutContext>;
}
