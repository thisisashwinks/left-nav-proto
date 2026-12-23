"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";
import {
  Check,
  Eye,
  Moon,
  MoreHorizontal,
  PanelsTopLeft,
  Palette,
  Search,
  Sparkles,
  Sun,
  Lock,
  SquarePen,
  X,
} from "lucide-react";
import { AiMark } from "@/components/ai/ai-mark";
import { askAiInBar } from "@/components/ai/ask-ai-home";
import { NavIntroCard } from "./nav-intro-card";
import { AGENCY_PLAN_PRICES } from "@/design/plans";
import type { EditBlock } from "./nav-profiles";
import type { AiSession } from "@/components/ai/use-ai-session";
import { Kbd } from "@/components/search/kbd";
import { cn } from "@/lib/utils";
import { SEARCH_BORDER_VARS } from "@/design/theme";
import { announce, restoreFocus } from "@/lib/a11y";
import { RailTooltip } from "./rail-tooltip";
import { useNavProfiles } from "./nav-profiles";
import { GamepadDirectional } from "lucide-react";
import { fadeProps, onlyProps, useNavCollapse } from "./nav-collapse";
import { EditMoreMenu } from "./edit-more-menu";
import { useNavTemplates } from "./nav-templates";
import { useTruncationTitle } from "@/lib/use-truncation-title";
import { NavGenerationModal } from "./nav-generation-modal";
import { useTheme } from "@/components/theme/theme-provider";
import { useBrandingEditTool, useBrandingEditToolHidden, useOpenThemeDoor } from "@/components/branding/branding-entry";
import { useBranding } from "@/components/branding/branding-provider";
import { EditSpeedDial, useEditSpeedDial } from "@/components/branding/edit-speed-dial";
import { EDIT_LABEL_TEXT } from "@/design/branding";

/**
 * Search and Ask AI together, directly under the logo.
 *
 * The review's open question: should Ask AI be the very first thing a user meets
 * on entry, above Favorites, rather than holding the nav's bottom edge? And
 * separately — should search come down out of the logo row and sit next to it?
 * This answers both at once, because the two only make sense together: search in
 * the header and AI at the bottom are the *same* job at opposite ends of the nav,
 * which is exactly the overlap the review flagged.
 *
 * They stay two controls rather than one merged input. Merging is the long-term
 * direction, but a single field that is sometimes a filter and sometimes a
 * conversation is a bigger question than placement, and answering both at once
 * would make the placement test unreadable.
 */

/** 36px row plus 12px below it. The nav's absolute geometry needs this exact. */
export const ENTRY_CLUSTER_HEIGHT = 48;

export function EntryCluster({
  onSearch,
  session,
  edit,
  onQuickActions,
  searchEnabled = true,
}: {
  onSearch: () => void;
  session: AiSession;
  edit?: EditNavProps;
  /**
   * Opens the Quick actions panel from a `+` beside the field.
   *
   * Passed only where the axis puts it here AND there is something for it to
   * create — left-nav owns both questions, so this component gets a callback
   * or nothing rather than a flag plus the conditions behind it. See
   * QUICK_ACTION_SPOTS.
   */
  onQuickActions?: () => void;
  /**
   * Whether the pill is a search field as well as an AI entrance.
   *
   * False at agency scope by default — see AGENCY_SEARCH_DEFAULT. The orb and
   * the label stay; the magnifier and the keycap go, and the whole pill becomes
   * the one target it still has. A field that opens nothing is worse than no
   * field.
   */
  searchEnabled?: boolean;
}) {
  /*
   * The gap under the pill is a property of WHERE it stands, not of the pill.
   *
   * 22 was settled for the bottom edge (Aug 13): hugging the nav's foot read
   * as an afterthought, and the lift gives a primary control the margin it
   * deserves. That argument is about a floor. Under the logo there is no
   * floor — there is a Launchpad card 22px below, and the space meant to
   * stop the entry looking dropped just pushes the card down the column.
   * 12 there. Ashwin, Nov 17.
   */
  const { entryLayout, entryRadius, searchBorder } = useTheme().effective;
  const { collapsed } = useNavCollapse();
  const top = entryLayout === "top";
  return (
    <div
      // Collapsed spacing hook — see motion.css [data-nav-entry]. Ashwin, Dec 8.
      {...(top ? { "data-nav-entry": "" } : {})}
      className={cn(
        "flex w-full shrink-0 items-center gap-[8px]",
        top && "relative",
        // Under the logo, on the same inset as the Launchpad card and rows
        // below it, so the field's edges line up with theirs. Ashwin, Nov 24.
        entryLayout === "top" ? "px-[var(--t-nav-pad,10px)] pb-[12px]" : "px-[12px] pb-[22px]",
      )}
      /*
       * The edge the field and the button beside it wear — see SEARCH_BORDERS.
       *
       * Only under the logo. At the nav's foot or in the app bar the control
       * is not in this column's stack of gray-200 edges, so the question the
       * axis answers does not arise and the surrounding chrome's own line
       * (`--nav-divider`, through the fallback) is the right one.
       *
       * Inline rather than a class per step: it is one custom property with
       * four values, and four arbitrary-value classes would be four strings
       * Tailwind has to be taught about for no gain.
       */
      {...(entryLayout === "top"
        ? { style: { ["--entry-line" as string]: SEARCH_BORDER_VARS[searchBorder] } }
        : {})}
    >
      <EntryPill
        onSearch={onSearch}
        session={session}
        searchEnabled={searchEnabled}
        {...(edit ? { edit } : {})}
      />
      {/*
        Collapsed, under the logo (Nov 26, 2026): the field fades out with the
        labels, and a search tile fades in at the same y — the bar keeps a way
        into ⌘K instead of a blank gap where the row was.
      */}
      {top && searchEnabled ? (
        <RailTooltip label="Search" shortcut="⌘K" show={collapsed}>
          <button
            {...onlyProps(collapsed)}
            type="button"
            aria-label="Search"
            onClick={onSearch}
            className="motion-tap absolute top-0 left-[12px] flex h-[32px] w-[var(--bar-tile,40px)] items-center justify-center rounded-[var(--t-nav-radius,7px)] text-nav-fg-muted hover:bg-nav-hover hover:text-nav-fg active:scale-95"
          >
            <Search size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </RailTooltip>
      ) : null}
      {/*
        Create, beside find. See QUICK_ACTION_SPOTS.

        Square rather than a labelled button: the row has one field in it that
        wants every pixel it can get, and a `+` beside a search box is the one
        glyph that needs no word next to it. 32px matches the field's height
        exactly, so the two sit on one baseline rather than one looking dropped.

        It borrows the field's corners instead of stating its own. The two are
        a pair on one row; a pill beside an 8px box, or the reverse, is the
        near-miss that reads as an oversight — and the radius is already an
        axis, so following it is one decision rather than two that can drift.
      */}
      {onQuickActions ? (
        /*
          Named on hover, in the nav's own pill rather than the browser's.
          `below`, because the control sits at the top of the column: a
          tooltip above it would land on the header row it is tucked under.
        */
        <RailTooltip label="Quick actions" placement="below">
          <button
            {...fadeProps(collapsed)}
            type="button"
            aria-label="Quick actions"
            onClick={onQuickActions}
            className={cn(
              "motion-tap flex size-[32px] shrink-0 items-center justify-center text-nav-fg-subtle shadow-[inset_0_0_0_1px_var(--entry-line,var(--nav-divider))] hover:bg-nav-hover hover:text-nav-fg active:scale-95",
              entryRadius === "sm" ? "rounded-[8px]" : "rounded-full",
            )}
          >
            {/*
              Quick Actions' OWN glyph, not a `+`. Ashwin, Nov 17.

              A plus says "make a new thing", which is most of what is behind
              this panel but not the promise the row made anywhere else — and
              the row this replaces carried this icon in the Launchpad card's
              footer and in the collapsed strip. Moving a control should not
              rename it. Grey like every other piece of nav chrome: it is a
              door, and the thing it opens is where the colour belongs.
            */}
            <GamepadDirectional size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </RailTooltip>
      ) : null}
    </div>
  );
}

/** What the nav's edit control offers. Absent for roles that may not restructure. */
export interface EditNavProps {
  editing: boolean;
  /** Opens the session. */
  onStart: () => void;
  /** Closes it, keeping everything. */
  onSave: () => void;
  /** Closes it, putting the nav back — via a confirmation when it would lose work. */
  onDiscard: () => void;
  /** Whether anything has changed, which is what makes Save worth pressing. */
  dirty: boolean;
  /** Opens the colour controls, anchored on the button that asked. */
  onOpenAppearance: (trigger: HTMLElement) => void;
  /** Opens saved groupings — save this one, or apply another. */
  onOpenTemplates?: (trigger: HTMLElement) => void;
  /** First run: the card announcing the mode has not been dismissed yet. */
  showIntro?: boolean;
  onDismissIntro?: () => void;
  /**
   * How many categories are still empty.
   *
   * An empty category is a heading over nothing: it opens a panel with no rows
   * in it, and it tells the account it owns something it does not. So it is a
   * legal state to be IN while building — you make the shelf, then you fill it —
   * and an illegal state to leave behind, which is why the count blocks saving
   * rather than blocking the edit that created it.
   */
  blocked: number;
  /**
   * Rows emptied of their children, counted separately from categories.
   *
   * Same illegal state one level down — a row that opens a flyout with
   * nothing in it — and held for the same reason. Two numbers rather than
   * one total because the sentence has to name which it is: "2 categories
   * are empty" sent an admin looking at their L1 list for a fault that was
   * inside a panel. See `lostAllChildren`. Ashwin, Oct 21.
   */
  emptyRows: number;
  /**
   * The same faults by name — "Automation", "Automation › Workflows".
   *
   * The counts above decide WHETHER the save is held; these decide what the
   * hint says. Naming the row is the difference between a rule the reader
   * has to go and apply and an instruction they can follow. Ashwin, Oct 21.
   */
  emptyNames: readonly string[];
  /**
   * Opens the show/hide menu for the nav's non-tree blocks.
   *
   * On the mode's own control rather than on a row, because Recent, Quick Actions
   * and the favourites dock are not rows in the tree — they are conveniences over
   * it, and switching one off is a different kind of decision from moving a
   * product.
   */
  /*
   * Absent when there is nothing left to switch — see `presentBlocks`. Every
   * block this menu lists can be taken out of the build or out of the
   * arrangement (Quick actions by its axis, Launchpad by the plan, the dock by
   * the merge, Recent by fiat), and a control that opens an empty list reads
   * as broken rather than as empty. Then the eye is not drawn at all.
   */
  onOpenBlocks?: (trigger: HTMLElement) => void;
  /* ---- What the overflow menu needs. See EditMoreMenu. ---- */
  /**
   * Locked by the agency plan, and why.
   *
   * The control STAYS — greyed, badged with the tier that would unlock it, and
   * opening the wall instead of the editor. Hiding it would make the two tiers
   * look like two products rather than one product at two prices, and an
   * agency on $97 would never learn the feature exists.
   */
  planLock?: EditBlock;
  /** Seeds the template name. */
  accountName: string;
  /** Whose template link the menu reads, to tell Save from Create. */
  accountId: string;
  /** Whether the shipped default is what is on screen. */
  viewingDefault: boolean;
  /** Goes through the warning first; the shell owns that dialog. */
  onShowDefault: () => void;
  onRestoreOwn: () => void;
  onApplyTemplate: (templateId: string) => void;
  /** Lands a template on a set of accounts — see EditMoreMenu. */
  onApplyTemplateTo: (accountIds: readonly string[], templateId: string) => void;
  onCreateTemplate: (name: string) => void;
  onUpdateTemplate: (templateId: string) => void;
  /** Copies a template onto a new one nobody is on. See EditMoreMenu. */
  onDuplicateTemplate: (templateId: string) => void;
  /** Whether the account has changed since it took its template. */
  templateDirty: boolean;
}

/**
 * The way into editing the nav, hung above the pill.
 *
 * Absolutely positioned rather than a row of its own, which is what lets it
 * appear on hover without the nav's geometry moving: the entry cluster's height
 * is load-bearing — the floating favourites capsule is placed against it — and a
 * control that reflowed the nav every time the pointer entered it would shift
 * the capsule and every row under it.
 *
 * Hidden until the nav is hovered, and then only for admins. Editing is rare and
 * consequential, and a pencil sitting permanently over the search field would
 * make the nav read as a thing you maintain rather than a thing you use. Once
 * editing it stays put and becomes the way out, because a mode you can only
 * leave by finding the control that started it is a trap.
 */
function EditNavButton({
  planLock,
  revealed = false,
  atFoot = false,
  editing,
  onStart,
  onSave,
  onDiscard,
  dirty,
  blocked,
  emptyRows,
  emptyNames,
  onOpenBlocks,
  onOpenAppearance,
  onOpenTemplates,
  accountName,
  accountId,
  viewingDefault,
  onShowDefault,
  onRestoreOwn,
  onApplyTemplate,
  onApplyTemplateTo,
  onCreateTemplate,
  onUpdateTemplate,
  onDuplicateTemplate,
  templateDirty,
  showIntro = false,
  onDismissIntro,
}: EditNavProps & {
  revealed?: boolean;
  /**
   * There is no pill under this one — the entry has moved to the app bar.
   *
   * The control hangs ABOVE the pill normally, which is a measurement taken
   * from something that is no longer there. At the foot it grows up from the
   * nav's bottom edge instead, overlaying the rows above it exactly as it
   * always did.
   */
  atFoot?: boolean;
}) {
  /** Whether a sub-account may hold a layout of its own. See LAYOUT_MODELS. */
  const { strict, linkedFor } = useNavTemplates();
  const {
    editCardTemplateName,
    navOnPlane,
    entryRadius,
    editRadius,
    editAlways,
  } = useTheme().effective;
  /**
   * The template this account is on, by name.
   *
   * Read from the store rather than passed down: the card already takes
   * fourteen props and this is the same fact `EditMoreMenu` two lines below
   * looks up for itself. Falls back to the account's own name in `local-edits`,
   * where an account genuinely can be on nothing and "no layout" is the
   * honest answer rather than a gap.
   */
  const onTemplate = linkedFor(accountId);
  const editingName = onTemplate?.name ?? "No layout";
  /*
   * Both the name line and the shorter pill label belong to `one-template`.
   *
   * Under `local-edits` an account can be on nothing, has a nav of its own, and
   * "Edit nav" is the accurate verb — naming a template there would be claiming
   * a relationship half the fleet does not have. The other model is kept to be
   * compared against, so it has to stay as it was.
   */
  const showTemplateName = strict && editCardTemplateName && editing;
  /*
   * The tooltip only once the name has actually been cut — see
   * `useTruncationTitle`. Template names are agency-written and routinely
   * longer than the card, and an ellipsis with nothing behind it is the card
   * telling you something exists and refusing to say what.
   */
  const { ref: nameRef } = useTruncationTitle<HTMLSpanElement>(editingName);
  /*
   * The trigger for the Navigation menu, held as the element rather than a rect.
   *
   * Declared here, above the early returns, because it is a hook — and kept in
   * this component rather than lifted to the shell like the other three panels
   * because nothing outside the card needs to know the menu is open. The other
   * three are lifted only because they outlive the card's own layout.
   */
  const [moreAnchor, setMoreAnchor] = React.useState<HTMLElement | null>(null);
  const [navModalOpen, setNavModalOpen] = React.useState(false);

  /*
   * Keyboard focus and a spoken line across the mode change.
   *
   * Entering edit mode unmounts "Edit navigation", and Done / Discard unmount
   * the card — both drop focus to <body>. So focus lands on the card's mode
   * line on the way in and back on "Edit navigation" on the way out (only if
   * it was lost), and the change is said aloud. `exitIntent` is which of the
   * card's two exits was pressed, read when the mode actually ends — Discard
   * may confirm first, and Save may ask which template.
   */
  const modeRef = React.useRef<HTMLSpanElement>(null);
  const editButtonRef = React.useRef<HTMLButtonElement>(null);
  /*
   * Branding (Nov 19): the pill's label is a prototype control, and with the
   * speed dial on, pressing it offers Edit layout / Customize theme instead
   * of going straight into edit mode.
   */
  const brandingProto = useBranding().proto;
  const speedDial = useEditSpeedDial();
  /*
   * Below $497 the theme is not the admin's to set, so "Customize" (which
   * promises both) reads "Edit layout": the button goes straight there.
   */
  const { agencyPlan } = useNavProfiles();
  const pillLabel =
    brandingProto.editLabel === "customize" && agencyPlan !== "elite"
      ? "Edit layout"
      : EDIT_LABEL_TEXT[brandingProto.editLabel];
  const [dialAnchor, setDialAnchor] = React.useState<HTMLElement | null>(null);
  const dialOpen = dialAnchor !== null;
  const closeDial = React.useCallback(() => setDialAnchor(null), []);
  const exitIntent = React.useRef<"save" | "done" | "discard" | null>(null);
  const wasEditing = React.useRef(editing);
  React.useEffect(() => {
    if (wasEditing.current === editing) return;
    wasEditing.current = editing;
    if (editing) {
      exitIntent.current = null;
      announce("Editing navigation");
      restoreFocus(() => modeRef.current);
      return;
    }
    const intent = exitIntent.current;
    exitIntent.current = null;
    if (intent === "discard") announce("Changes discarded");
    else if (intent === "save") announce("Changes saved");
    else if (intent === "done") announce("Done editing");
    // The card and the button it hands back to can be different mounts of
    // this component, so fall back to whichever "Edit navigation" is live.
    restoreFocus(
      () =>
        editButtonRef.current ??
        Array.from(
          document.querySelectorAll<HTMLElement>(
            'button[aria-label="Edit navigation"]',
          ),
        ).find((el) => !el.closest("[inert]") && el.getClientRects().length > 0),
    );
  }, [editing]);

  /*
   * Read here rather than threaded through EditNavProps.
   *
   * The light/dark tool writes the same per-account override the colours panel
   * writes, so it needs the store either way — and adding three more props to an
   * interface that already carries fourteen would be worse than one hook call.
   */
  const themeCtx = useTheme();
  const { setAccountTheme } = themeCtx;
  const colourControl = themeCtx.effective.navColourControl;
  // Agency branding (Nov 18): when on, the theme tool takes the colour slot.
  const brandingTool = useBrandingEditTool();
  const themeToolHidden = useBrandingEditToolHidden();
  const { navSwitchButton, darkMode } = themeCtx.effective;
  // The nav's width state — collapsed, the control is the bar's Edit tile.
  const { collapsed: barCollapsed } = useNavCollapse();
  /*
   * The label shows at all times, not only on hover or while a coachmark
   * holds the pill open (Ashwin, Nov 19) — "Customize" as a bare pencil
   * glyph after the tour said nothing. Not on the collapsed bar, which has no
   * room for it and names the button in a tooltip instead.
   */
  const labelAlways = !barCollapsed;
  const navTheme =
    themeCtx.accountThemeFor(accountId).navTheme ?? themeCtx.effective.navTheme;

  /*
   * While the first-login tour runs, Edit stays drawn: its steps point at it,
   * and a control that only fades in under the pointer is nothing to point
   * at. The tours are the shell's — see NavTours. The original card comes
   * back only under its own tour style, as the baseline. Ashwin, Oct 28.
   */
  if (!editing && showIntro && onDismissIntro) {
    return (
      <>
        {themeCtx.effective.navTourStyle === "card" ? (
          <NavIntroCard
            onDismiss={onDismissIntro}
            onStartEditing={() => {
              onDismissIntro();
              onStart();
            }}
          />
        ) : null}
        <EditNavButton
          {...(planLock ? { planLock } : {})}
          editing={editing}
          dirty={dirty}
          blocked={blocked}
          emptyRows={emptyRows}
          emptyNames={emptyNames}
          onStart={onStart}
          onSave={onSave}
          onDiscard={onDiscard}
          onOpenBlocks={onOpenBlocks}
          onOpenAppearance={onOpenAppearance}
          accountName={accountName}
          accountId={accountId}
          viewingDefault={viewingDefault}
          onShowDefault={onShowDefault}
          onRestoreOwn={onRestoreOwn}
          onApplyTemplate={onApplyTemplate}
          onApplyTemplateTo={onApplyTemplateTo}
          onCreateTemplate={onCreateTemplate}
          onUpdateTemplate={onUpdateTemplate}
          onDuplicateTemplate={onDuplicateTemplate}
          templateDirty={templateDirty}
          {...(onOpenTemplates ? { onOpenTemplates } : {})}
          atFoot={atFoot}
          revealed
        />
      </>
    );
  }

  if (editing) {
    /*
     * What is empty, named, and the one thing to do about it.
     *
     * This has been through two shapes. It counted the faults and stated the
     * rule — "1 row has had all its items moved out", then a sentence about
     * every panel needing an item — which is true, general, and leaves the
     * reader to find the row themselves. In a nav of eleven categories with
     * panels under half of them, finding it IS the work. So the hint names
     * the offender instead: a category by its own name, a row as "Category ›
     * Row", because a bare "Workflows" does not say which panel to open.
     *
     * Short, because it is a tooltip on a disabled button and the button is
     * three words away from the fix. Ashwin, Oct 21.
     *
     * Three names at most. A longer list is a different problem — somebody
     * has emptied half the nav — and the tail of it would not be read.
     */
    const held = blocked + emptyRows;
    const shown = emptyNames.slice(0, 3);
    const rest = emptyNames.length - shown.length;
    const list =
      rest > 0 ? `${shown.join(", ")} and ${rest} more` : shown.join(", ");
    const blockedNote =
      emptyNames.length === 1
        ? `${list} is empty. Add a product to save.`
        : `${list} are empty. Add a product to each to save.`;
    /*
     * Two controls while editing, because the session has two endings.
     *
     * A single "Done" is fine when every edit is its own undoable step, but
     * restructuring is a rename, three drags and a deletion — and the toast only
     * ever holds the last of them. Discard is the way out of the whole session,
     * so it has to be as visible as the way to keep it.
     */
    return (
      /*
       * Two rows, not one.
       *
       * Four things — the mode, what the nav shows, and the two ways out — do not
       * fit across 272px, and the one that gave way was the label saying which
       * mode you are in. So the card states the mode and what is showing on the
       * top line, and keeps the bottom line for the two decisions that end the
       * session. A card rather than a pill, because a pill two rows tall is just a
       * card with the wrong corners.
       *
       * Absolutely positioned, so none of it can move a row.
       */
      <>
      {moreAnchor ? (
        <EditMoreMenu
          anchor={moreAnchor}
          accountName={accountName}
          accountId={accountId}
          viewingDefault={viewingDefault}
          onShowDefault={onShowDefault}
          onRestoreOwn={onRestoreOwn}
          onApplyTemplate={onApplyTemplate}
          onApplyTemplateTo={onApplyTemplateTo}
          onCreateTemplate={onCreateTemplate}
          onUpdateTemplate={onUpdateTemplate}
          onDuplicateTemplate={onDuplicateTemplate}
          templateDirty={templateDirty}
          onClose={() => setMoreAnchor(null)}
          onOpenNavModal={() => setNavModalOpen(true)}
        />
      ) : null}
      {/*
        Outlives the menu on purpose — the menu closes as the modal opens, and a
        dropdown left hanging behind a modal reads as two surfaces fighting.
      */}
      {navModalOpen ? (
        <NavGenerationModal onClose={() => setNavModalOpen(false)} />
      ) : null}
      <div
        // What the tour's save step points at. See NavTour.
        data-nav-edit-card=""
        className={cn(
          "absolute right-0 left-0 z-20 flex flex-col gap-[6px] rounded-[10px] bg-nav p-[8px] shadow-[0_4px_12px_0_var(--fly-shadow),inset_0_0_0_1px_var(--nav-border,var(--nav-divider))]",
          /*
            Measured from the card's own bottom, not from a guessed top.

            `-top-[74px]` was the card's height plus the gap, written as one
            number — so the space under it was 74 minus however tall the
            card happened to be that render. Add a row to the card, or stand
            it over an entry variant that is a different height, and the gap
            moves: the search-field-plus-Ask-AI layout is taller than the
            pill, and the card drifted visibly clear of it. Ashwin, Oct 5.

            `bottom: 100% + 6px` says the thing that was actually meant — sit
            6px above whatever you are standing on — and keeps saying it when
            either box changes size.
          */
          atFoot ? "bottom-0" : "bottom-[calc(100%+6px)]",
        )}
      >
        {/*
          The tools get the top line to themselves.
          
          They used to share it with the mode label, which worked at two and
          broke at three: Templates ran off the card's right edge, clipped
          mid-word. Three named controls need the full 256px, so the label moved
          down beside the two exits — where it still says which mode you are in,
          next to the buttons that end it.
        */}
        {/*
          Tools in their own group, spaced tighter than the row.

          At five icons the row's 6px gaps pushed the total past 232px and
          "Editing nav" clipped mid-word — the same failure its own note records
          at three labelled controls. 4px between icons buys back the 8px the
          fifth one costs, and the icons read as one cluster rather than five
          separate controls, which is what they are.
        */}
        <div className="flex items-center gap-[6px]">
          <span
            // Where keyboard focus lands on entering the mode — see `modeRef`.
            // Not a live region: it mounts already filled, so the change is
            // announced instead.
            ref={modeRef}
            tabIndex={-1}
            // Neutral ink, not brand (Aug 21 review): the mode label is chrome,
            // and brand here competed with semantic states and the AI's own hue.
            className="flex min-w-0 flex-1 items-center gap-[5px] text-[11.5px] leading-[15px] font-semibold text-nav-fg"
          >
            <SquarePen
              size={11}
              aria-hidden="true"
              // Top-aligned once there are two lines, so the glyph sits on the
              // mode rather than floating between mode and name.
              className={cn("shrink-0", showTemplateName && "mt-[1px] self-start")}
            />
            <span className="flex min-w-0 flex-1 flex-col">
              {/*
                What you are editing, said honestly.

                Under `one-template` a sub-account has no nav of its own to
                edit: every arrangement is the HighLevel default or a named
                template, so "Editing nav" was naming a thing that does not
                exist and quietly promising the changes would stay here. They
                cannot — Save asks which template they belong to. The label says
                so from the first keystroke rather than at the moment of saving.
              */}
              <span className="truncate whitespace-nowrap">
                {strict ? "Editing" : "Editing nav"}
                {strict && !showTemplateName ? (
                  <span className="sr-only"> navigation</span>
                ) : null}
              </span>
              {/*
                And WHICH one, on a line of its own.

                Not appended to the mode: "Editing · Fieldstone Group
                nav2" is one string in a 256px box that has already lost this
                argument twice — the card's own notes record "Editing nav"
                clipping mid-word at three labelled controls. A second line
                costs 15px and gives the name the whole width, which is the only
                way the fact is readable at the length names actually reach.

                Quieter than the mode above it because it is the answer, not the
                question: the eye that needs it goes looking, and the eye that
                does not should not have two bold lines competing in the corner
                of a nav it is trying to arrange.
              */}
              {showTemplateName ? (
                <span
                  ref={nameRef}
                  className="truncate text-[11px] leading-[15px] font-normal whitespace-nowrap text-nav-fg-subtle"
                >
                  {editingName}
                </span>
              ) : null}
            </span>
          </span>
          {/*
            A named control, not a bare eye.

            What it opens is a list of the four blocks the nav can show —
            Launchpad, Recent, Quick Actions, Favourites — and an unlabelled glyph
            beside "Discard" read as a third exit rather than as a menu about
            contents. "Show / hide" rather than "What shows": the label has to name
            the ACTION, since the thing being shown or hidden is whatever you pick
            in the menu, and a control named after its subject reads as a status.
          */}
          <span className="flex shrink-0 items-center gap-[4px]">
          {onOpenBlocks ? (
            <EditTool
              label="Show or hide parts of the nav"
              short="Show / hide"
              icon={Eye}
              onOpen={onOpenBlocks}
            />
          ) : null}
          {/*
            Beside Show / hide, because they are the same kind of decision:
            what the nav contains, and what it looks like. Both are the
            account's own, and both are only reachable while editing it.
          */}
          {/*
            One control, two shapes — see NAV_COLOUR_CONTROLS.
            
            Light-or-dark is the only colour decision most admins make, and the
            only one they make repeatedly; the accents and the custom picker are
            a once-ever choice. So the default spends the card's one colour slot
            on the repeated decision and does it in a single click, with the rest
            reachable from the prototype controls. `panel` puts the whole surface
            back on this icon for comparison.
          */}
          {themeToolHidden ? null : brandingTool ? (
            /*
              Branding supersedes the per-account accent here: the agency's
              theme already paints this sidebar, so a second colour control
              on the same surface would fight it. The old control comes back
              the moment branding's edit-mode door is switched off.
            */
            <EditTool
              label={brandingTool.label}
              short={brandingTool.short}
              icon={Palette}
              onOpen={brandingTool.onOpen}
            />
          ) : colourControl === "panel" ? (
            <EditTool
              label="Change the navigation's colours"
              short="Colours"
              icon={Palette}
              onOpen={onOpenAppearance}
            />
          ) : !darkMode ? (
            /*
              Nothing to offer.

              On this setting the tool IS the light/dark switch — it has no
              second job to fall back to — so with dark mode off it would be a
              control that toggles between one state. The card shows one fewer
              icon rather than a dead one. The `panel` setting above keeps its
              button, because that panel still does accent and contrast.
            */
            null
          ) : (
            <EditTool
              label={
                navTheme === "dark"
                  ? "Switch the navigation to light"
                  : "Switch the navigation to dark"
              }
              // The icon shows the destination, not the current state: a sun on
              // a dark nav reads as "go light", where a moon there reads as a
              // label for where you already are.
              short={navTheme === "dark" ? "Light" : "Dark"}
              icon={navTheme === "dark" ? Sun : Moon}
              onOpen={() =>
                setAccountTheme(accountId, {
                  navTheme: navTheme === "dark" ? "light" : "dark",
                })
              }
            />
          )}
          {/*
            Everything reached once a session, behind one control.

            Templates, which layout and which navigation were three more icons on
            a row that had already run out of width — and they are a different
            kind of thing from the two that stayed. Show / hide and Colours change
            what you are looking at while you arrange it, so they are worth a
            click each; these are decisions you make once and leave.

            The `navSwitchInEditCard` axis still gates the navigation entry, but
            it now hides one row inside a menu rather than an icon on the card, so
            switching it off no longer changes the card's shape.
          */}
          {/*
            Live even when the library holds only the default.

            It was disabled there, on the reasoning that a one-row list is a box
            confirming what the card already says. That reasoning was about the
            CONTENTS and the control is about the door: a tool that is present
            on every other account and dead on a new one reads as broken rather
            than as empty, and the reader has no way to tell which it is without
            being able to open it. A list of one is also a legitimate answer to
            "what have I got" — it is how every agency starts.
          */}
          <EditTool
            /*
              The label names what the menu is FOR, not what it contains.

              It used to enumerate — "templates, layout, navigation" — which
              the rename turned into "layouts, layout", two different senses
              of the word a pixel apart. The menu's own heading is "Saved
              layouts" and that is what people come here for; the other two
              rows are switches they meet once. Ashwin, Oct 16.
            */
            label="Navigation layouts and more editing options"
            short="Navigation layouts"
            icon={MoreHorizontal}
            hasPopup="dialog"
            expanded={moreAnchor !== null}
            onOpen={(trigger) => setMoreAnchor(trigger)}
          />
          </span>
        </div>

        <div className="flex items-center justify-end gap-[6px]">
          <span className="flex shrink-0 items-center gap-[6px]">
          <button
            type="button"
            onClick={() => {
              exitIntent.current = "discard";
              onDiscard();
            }}
            className="motion-tap flex h-[26px] shrink-0 items-center rounded-[7px] px-[10px] text-[12px] leading-none font-medium text-nav-fg-muted shadow-[inset_0_0_0_1px_var(--nav-divider)] hover:bg-nav-hover hover:text-nav-fg active:scale-95"
          >
            Discard
          </button>
          {/*
            The refusal is explained by a REAL tooltip, not by `title`.

            The native one had been on this button since it was written and
            never appeared once. Two reasons, and the first is the fatal one:
            the button was `disabled`, and a disabled element fires no pointer
            events, so there was no hover for the browser to answer. The
            second is why the native one is not the fix even now — it waits
            about a second, it renders where the OS decides, and at the nav's
            foot it lands off the side of the window, which is the exact
            failure `RailTooltip`'s `above` placement was added for. Its own
            note says so.

            Wrapped, because this is a sentence rather than a glyph's name.
          */}
          <MaybeBlockedHint blocked={held > 0} note={blockedNote}>
            <button
              type="button"
              /*
                `aria-disabled`, not `disabled` — the same correction
                PinButton carries. A disabled button cannot be hovered, and
                the hover is the whole of the explanation; the refusal moves
                into the handler instead, and the state is still announced.
              */
              aria-disabled={held > 0}
              onClick={
                held > 0
                  ? undefined
                  : () => {
                      exitIntent.current = dirty ? "save" : "done";
                      onSave();
                    }
              }
              className={cn(
                "motion-tap flex h-[26px] shrink-0 items-center gap-[5px] rounded-[7px] px-[10px] text-[12px] leading-none font-medium",
                held > 0
                  ? /*
                      An ordinary disabled button, and nothing louder.
                      
                      It wore an amber ring and an amber triangle, which made
                      one blocked save the loudest thing on a card that also
                      holds the mode, the template's name and two tools. Amber
                      is the ROW's job — the categories that are actually
                      empty carry it, and they are what has to be found and
                      fixed. The button only has to say it cannot go yet, and
                      grey says that everywhere else in the product. Ashwin,
                      Sep 24.
                    */
                    "cursor-not-allowed bg-nav-hover text-nav-fg-subtle"
                  : /*
                      The admin ink, on the shared axis. See ADMIN_ACCENTS.

                      Ink on Aug 21, the accent on Sep 30 — the argument then
                      being that with the platform on one blue at every scope,
                      the nav's primary is the same object as a page's primary
                      and a second colour made the nav look like a different
                      product. Oct 8 splits that: this button does not save a
                      page, it saves a TEMPLATE, which is the agency's
                      arrangement pushed at its accounts. It belongs to the
                      same layer as bulk actions and attach, and it now wears
                      the same token as them — blue included, when the axis
                      says so.
                    */
                    "bg-[var(--admin-action)] text-[var(--admin-action-fg)] hover:bg-[var(--admin-action-hover)] active:scale-95",
              )}
            >
              {held > 0 ? null : <Check size={13} aria-hidden="true" />}
              {/* With two rows there is room to say it properly again. An admin
                  who opened the mode to look around is not told they are
                  saving. */}
              {/*
                The button keeps naming its ACTION while it is refusing.

                It relabelled itself "Empty category", which is the one thing a
                button must not do: a control is named for what it does, and one
                named for what is wrong with the document has stopped being a
                control and become a status line you can press. It also cost the
                card its only landmark — scan for "Save layout", it is not
                there, and the refusal reads as the button having gone missing
                rather than the save being held.
              */}
              {dirty
                ? // Not "Save changes": under `one-template` the press opens
                  // the question of WHICH template this is, and a button that
                  // says "save" over a dialog is a button that lied about
                  // being the end of the errand.
                  strict
                  ? "Save layout"
                  : "Save changes"
                : "Done"}
            </button>
          </MaybeBlockedHint>
          </span>
        </div>
      </div>
      </>
    );
  }

  /*
   * A circle until hovered, then a pill that says what it does.
   *
   * A pencil on its own is not self-explanatory — it could mean "rename this
   * account" as easily as "restructure the nav" — but a permanent label sitting
   * over the search field would make the nav look like something you administer.
   * Growing on hover is the compromise: it costs nothing until you look at it,
   * and because the control is absolutely positioned the growth cannot move the
   * rows below it.
   *
   * It grows to a FIXED width rather than to `auto`, because auto does not
   * animate — the label would snap out at full width and the whole gesture would
   * read as a glitch rather than as the control opening. The label's own fade is
   * held back a beat so the box leads and the text follows it out, which is what
   * makes 300ms feel deliberate instead of slow.
   */
  return (
    /*
      Two controls, side by side, both hidden until the nav is hovered.

      Switching navigation is not an editing tool and it was living inside one —
      three levels into the edit card's overflow, behind a mode that the Starter
      plan cannot open at all. Out here it is a peer of Edit nav rather than a
      leaf of it: same size, same reveal, same grow-on-hover, and reachable
      whatever the plan says about restructuring.

      A flex row rather than two absolute boxes: they have to sit beside each
      other without either of them knowing how wide the other's label is when it
      opens.
    */
    <div
      /*
        The one control the entry keeps when the nav collapses: it slides to
        the bar's centre while the pill around it fades (see
        `data-nav-fade-kids` on the pill), and Edit expands the nav before it
        edits — there is nothing to rename at 64px. See nav-collapse.tsx.
      */
      data-nav-slide="edit"
      data-nav-keep=""
      className={cn(
        "absolute right-0 z-20 flex items-center gap-[6px]",
        atFoot ? "bottom-0" : "-top-[34px]",
      )}
    >
      {/*
        Scaffolding, and off unless someone asks for it.

        The button exists so a reviewer can cross between the two navs, which
        the prototype panel already does from outside the surface under review.
        A real account has one nav and no reason for a door to the other, so
        leaving it standing made the proposal slightly not the thing it is
        proposing. See NAV_SWITCH_BUTTON_DEFAULT.
      */}
      {navSwitchButton ? (
        <SwitchNavButton
          revealed={revealed}
          onOpen={() => setNavModalOpen(true)}
        />
      ) : null}
      {/*
        Rendered here as well as in the editing branch above, because that is
        where it was and this is where the button is.

        `navModalOpen` is one piece of state on a component with three returns —
        the intro card, the editing card, and this — and the modal was only
        mounted by the second of them. So the button set a flag nothing was
        listening to and clicking it did nothing at all, silently, which is the
        worst shape this bug could take.
      */}
      {navModalOpen ? (
        <NavGenerationModal onClose={() => setNavModalOpen(false)} />
      ) : null}
    {dialAnchor ? (
      <EditSpeedDial anchor={dialAnchor} onEditLayout={onStart} onClose={closeDial} />
    ) : null}
    <RailTooltip label={brandingProto.editLabel === "auto" ? "Edit nav" : pillLabel} show={barCollapsed && !dialOpen}>
    <button
      type="button"
      ref={editButtonRef}
      aria-label="Edit navigation"
      aria-haspopup={speedDial ? "menu" : undefined}
      aria-expanded={speedDial ? dialOpen : undefined}
      onClick={speedDial ? (e) => {
        const el = e.currentTarget;
        setDialAnchor((a) => (a ? null : el));
      } : onStart}
      data-revealed={revealed ? "" : undefined}
      className={cn(
        /*
          The capsule follows the entry to 8px where both axes ask for it —
          see EDIT_RADII. Only where the entry has already gone square: a
          lone 8px capsule floating over a fully rounded pill is the
          mismatch this option exists to remove, inverted.
        */
        "group/edit relative flex h-[26px] shrink-0 items-center overflow-hidden",
        entryRadius === "sm" && editRadius === "sm"
          ? "rounded-[8px]"
          : "rounded-full",
        /*
         * Hug what is in it, at every point of the animation.
         *
         * The open width used to be a stated number — 86px, or 104 with the
         * padlock — measured against the label of the day. It survived exactly
         * as long as the label did: "Edit nav" became "Edit" and the pill kept
         * its old width, leaving ~19px of nothing after the text, which is the
         * same off-centre look the number was introduced to fix.
         *
         * So nothing states a width any more. The label sits in a grid column
         * that animates 0fr → 1fr, and the button is `w-auto` around it — at
         * rest the column is zero and `min-w` holds the 26px circle; open, the
         * width is padding + glyph + gap + whatever the words actually measure.
         * A second glyph, a longer label or another model's wording all just
         * work, and none of them is a number anyone has to keep in step.
         */
        "w-auto min-w-[26px] justify-center gap-0 px-0",
        /*
         * Held open while the first-run card is pointing at it.
         *
         * The card explains a control that is a 26px circle at rest and only
         * names itself on hover — so pointing at it while it is still an
         * anonymous dot asks the reader to take the introduction on trust. Held
         * open, the thing being described is legible at the moment it is
         * described, and it closes to its resting state when the card goes.
         */
        /*
         * The `data-revealed:` variant, not plain classes.
         *
         * `opacity-0` and `opacity-100` are both single classes, so which one
         * won came down to stylesheet order rather than intent — the button
         * duly expanded to 92px and stayed completely invisible. An attribute
         * selector outranks a class, so the held-open state actually holds.
         */
        /*
          Symmetric padding.

          It opened with padding on the LEFT only, so the label finished short
          of the right edge and the pill read as off-centre. The same 8px on
          both sides is the only way the gap before the glyph and the gap after
          the label can agree.
        */
        "data-revealed:justify-start data-revealed:gap-[6px]",
        "data-revealed:bg-nav-hover data-revealed:px-[8px] data-revealed:opacity-100",
        // A hairline the same colour as the row dividers was invisible against the
        // nav's own surface. The stronger ring and the row-level ink are what make
        // a white circle on a white nav read as a control.
        "bg-nav text-nav-fg",
        /*
          A border on the plane, a lift off the card.

          The drop shadow is how a white circle reads as a control floating
          over a white nav CARD — it is the same trick the card itself uses,
          one level down. On the plane there is nothing for it to lift off:
          the shadow lands on a ground that is already the page, so it reads
          as a smudge rather than as height. A gray-300 stroke says "button"
          in one line and needs no depth to do it (Ashwin, Sep 30).

          On the shape as a whole, so both states get it — the 26px circle
          and the pill it grows into are one element, and a treatment that
          applied to only one of them would change under the pointer.
        */
        navOnPlane
          ? "shadow-[inset_0_0_0_1px_var(--fly-seam)]"
          : "shadow-[0_2px_8px_0_var(--fly-shadow),inset_0_0_0_1px_var(--nav-border,var(--nav-divider))]",
        "transition-[gap,padding,opacity,color,transform] duration-[var(--dur-slow)] ease-[var(--ease-out)]",
        "hover:justify-start hover:gap-[6px] hover:px-[8px] hover:bg-nav-hover",
        "focus-visible:justify-start focus-visible:gap-[6px] focus-visible:px-[8px]",
        "active:scale-95",
        // Focus-visible as well as hover, so the control is reachable from the
        // keyboard by something other than luck.
        /*
          Standing, or waiting for the pointer. See EDIT_ALWAYS_DEFAULT.

          Only the BUTTON's presence changes; the label still grows out of
          it on hover either way, so the control reads the same once you
          have found it. What the axis decides is whether finding it
          requires sweeping the nav — which is not a gesture a touch screen
          has.
        */
        !editAlways &&
          !labelAlways &&
          "opacity-0 group-hover/nav:opacity-100 focus-visible:opacity-100",
        labelAlways && "justify-start gap-[6px] px-[8px]",
      )}
    >
      <SquarePen size={13} aria-hidden="true" className="shrink-0" />
      {/*
        Zero-width until hovered, or the icon is pushed out of the circle.

        The label is `whitespace-nowrap`, so as a flex item it claims its natural
        width — inside a 26px box with `justify-center` that overflows equally on
        both sides, pushing the glyph past the left edge and clipping it. Which is
        why the button looked empty: the pencil was outside it. Collapsing the
        span is what keeps the icon centred.

        A grid column rather than a width, because `width: auto` cannot be
        transitioned and a stated pixel width is a measurement of one particular
        label — see the button. `0fr → 1fr` animates, and what it animates TO is
        whatever the words inside need, so the pill is hugging its contents the
        whole way open. The text still fades in a beat later, so it arrives
        inside a box that is already there.
      */}
      <span
        aria-hidden="true"
        className={cn(
          "grid grid-cols-[0fr] overflow-hidden transition-[grid-layout-columns] duration-[var(--dur-slow)] ease-[var(--ease-out)] group-hover/edit:grid-cols-[1fr] group-focus-visible/edit:grid-cols-[1fr] group-data-revealed/edit:grid-cols-[1fr]",
          labelAlways && "grid-cols-[1fr]",
        )}
      >
      <span
        className={cn(
          "overflow-hidden text-[12px] leading-none font-medium whitespace-nowrap opacity-0 transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out)] group-hover/edit:opacity-100 group-hover/edit:delay-[90ms] group-focus-visible/edit:opacity-100 group-data-revealed/edit:opacity-100",
          labelAlways && "opacity-100",
        )}
      >
        {/*
          The verb, at every tier.
          
          It briefly read as the PRICE when locked, which turned the control
          into an advert and stopped it saying what it is. The label names the
          feature; the padlock beside it says you cannot have it yet; the
          tooltip says what to do about it. Three jobs, three elements — rather
          than one word doing all three and none of them well.
        */}
        {brandingProto.editLabel === "auto"
          ? strict
            ? "Edit"
            : "Edit nav"
          : pillLabel}
      </span>
      </span>
      {planLock ? (
        /*
          The padlock carries its own tooltip, naming the tier.
          
          The label says what the control is and the padlock says you cannot
          have it — but neither says what it would take, and a lock with no
          price is a dead end. It sits on the GLYPH rather than on the button
          because the button's hover is already spoken for: that gesture opens
          the pill, and a tooltip riding on it would fire every time anyone
          brushed the control.
          
          Reachable only once the pill is open, which is the right sequence:
          the padlock has no width at rest, so there is nothing to point at
          until the control has named itself.
        */
        <RailTooltip
          label={`Upgrade to ${AGENCY_PLAN_PRICES[planLock.kind === "plan" ? planLock.needs : "elite"]} to edit`}
        >
          <Lock
            size={12}
            aria-hidden="true"
            // Trailing, and fading in with the label: at rest the pill is a
            // 26px circle with the pencil dead centre, and a padlock crammed in
            // beside it would make the resting state unreadable to say
            // something the hover state says better.
            className="w-0 shrink-0 overflow-hidden opacity-0 transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out)] group-hover/edit:w-auto group-hover/edit:opacity-100 group-hover/edit:delay-[90ms] group-focus-visible/edit:w-auto group-focus-visible/edit:opacity-100 group-data-revealed/edit:w-auto group-data-revealed/edit:opacity-100"
          />
        </RailTooltip>
      ) : null}
    </button>
    </RailTooltip>
    </div>
  );
}

/**
 * The way out of this navigation, beside the way into editing it.
 *
 * The same pill Edit nav is — a 26px circle that grows into a named control on
 * hover — because they are peers and the pair has to read as one cluster rather
 * than as a control and an afterthought.
 *
 * `PanelsTopLeft`, not `Replace`: the two-arrows glyph says "swap" without
 * saying what for, and at 13px it read as a pair of tally marks beside a
 * pencil. This one draws a window with a left panel and a top bar, which is
 * both what is being chosen and what the modal's own sketches show. The legacy
 * nav uses the same mark for the same trip in the other direction.
 *
 * Deliberately not plan-gated. Editing a nav is a $297 capability; choosing
 * which nav you have is not, and putting this behind the same lock left Starter
 * agencies with no route back at all.
 */
function SwitchNavButton({
  revealed,
  onOpen,
}: {
  revealed: boolean;
  onOpen: () => void;
}) {
  const { entryRadius, editRadius, editAlways } = useTheme().effective;
  return (
    <button
      type="button"
      aria-label="Switch navigation"
      onClick={onOpen}
      data-revealed={revealed ? "" : undefined}
      className={cn(
        // The same corners its twin takes — see EDIT_RADII.
        "group/edit relative flex h-[26px] shrink-0 items-center overflow-hidden",
        entryRadius === "sm" && editRadius === "sm"
          ? "rounded-[8px]"
          : "rounded-full",
        "w-[26px] justify-center gap-0 px-0",
        "data-revealed:w-[104px] data-revealed:justify-start data-revealed:gap-[6px]",
        "data-revealed:bg-nav-hover data-revealed:px-[8px] data-revealed:opacity-100",
        "bg-nav text-nav-fg shadow-[0_2px_8px_0_var(--fly-shadow),inset_0_0_0_1px_var(--nav-border,var(--nav-divider))]",
        "transition-[width,gap,padding,opacity,color,transform] duration-[var(--dur-slow)] ease-[var(--ease-out)]",
        "hover:w-[104px] hover:justify-start hover:gap-[6px] hover:px-[8px] hover:bg-nav-hover",
        "focus-visible:w-[104px] focus-visible:justify-start focus-visible:gap-[6px] focus-visible:px-[8px]",
        "active:scale-95",
        /*
          Standing, or waiting for the pointer. See EDIT_ALWAYS_DEFAULT.

          Only the BUTTON's presence changes; the label still grows out of
          it on hover either way, so the control reads the same once you
          have found it. What the axis decides is whether finding it
          requires sweeping the nav — which is not a gesture a touch screen
          has.
        */
        !editAlways &&
          "opacity-0 group-hover/nav:opacity-100 focus-visible:opacity-100",
      )}
    >
      <PanelsTopLeft size={13} aria-hidden="true" className="shrink-0" />
      {/* Zero-width at rest, for the reason spelled out on Edit nav's label. */}
      <span
        aria-hidden="true"
        className="w-0 overflow-hidden text-[12px] leading-none font-medium whitespace-nowrap opacity-0 transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out)] group-hover/edit:w-auto group-hover/edit:opacity-100 group-hover/edit:delay-[90ms] group-focus-visible/edit:w-auto group-focus-visible/edit:opacity-100 group-data-revealed/edit:w-auto group-data-revealed/edit:opacity-100"
      >
        Switch nav
      </span>
    </button>
  );
}

/**
 * The pill itself, placement-free.
 *
 * Both arrangements now show the same merged control — the review landed on the
 * pill being the answer regardless of edge, so top vs bottom is purely a
 * placement question and the two variants must not drift apart visually. The
 * caller owns padding: the top cluster wraps it, the nav footer lays it beside
 * the drawer toggle.
 */
/**
 * One tool in the editing card's top row.
 *
 * The glyph carries it, with the name in a tooltip and on the accessible name.
 * That reverses the Aug 21 "a named control, not a bare eye" call, and the
 * reason it can: that argument was about a lone eye sitting BESIDE Discard,
 * where an unlabelled glyph read as a third way out. Three same-sized glyphs on
 * a row of their own read as a toolbar instead.
 *
 * The forcing function was width. Three labelled controls measured 248px inside
 * a 232px row, so "Layouts" clipped mid-word — and that is in English, which
 * is the shortest this copy will ever be. A label that only fits in one
 * language is not a label.
 */
function EditTool({
  label,
  short,
  icon: Icon,
  onOpen,
  disabled = false,
  hasPopup,
  expanded,
}: {
  label: string;
  /** The tooltip. Shorter than the accessible name, which says the action. */
  short: string;
  icon: LucideIcon;
  onOpen: (trigger: HTMLElement) => void;
  /**
   * Really disabled, not just faded.
   *
   * Reset has nothing to do on a nav already at its default, and a live control
   * that silently does nothing teaches less than one that says why. A faded
   * button would still be tab-reachable and Enter-activatable.
   */
  disabled?: boolean;
  /** For a tool that opens a panel rather than acting. */
  hasPopup?: "menu" | "dialog";
  expanded?: boolean;
}) {
  const button = (
    <button
      type="button"
      aria-label={label}
      aria-haspopup={hasPopup}
      aria-expanded={expanded}
      disabled={disabled}
      onClick={(e) => onOpen(e.currentTarget)}
      className="motion-tap flex size-[26px] shrink-0 items-center justify-center rounded-[7px] text-nav-fg-subtle hover:bg-nav-hover hover:text-nav-fg active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
    >
      <Icon size={14} aria-hidden="true" />
    </button>
  );
  /*
   * A real tooltip, not the native `title`.
   *
   * Every control on this row is a bare glyph — that was the deliberate call
   * once there were five of them and labels would not fit — which makes the
   * name the only thing saying what each one does. A browser tooltip arrives a
   * second late, in the OS's own styling, on a toolbar you are sweeping across;
   * by the time it appears the pointer has usually moved on.
   *
   * Above, not right and not below.
   *
   * Below is off the bottom of the window — the card sits at the nav's foot.
   * Right was worse and is what this fixes: `right` anchors to the NAV's edge
   * rather than to the glyph, which is correct for a 56px rail and wrong here,
   * so the pill flew out past the nav and hung in the canvas beside a control
   * it was supposed to be naming. Above puts it over the glyph it belongs to,
   * where there is always room: the card is 34px up from the nav's foot and the
   * nav is the full height of the window.
   */
  return (
    <RailTooltip label={short} placement="above">
      {button}
    </RailTooltip>
  );
}

/**
 * The edit control with no pill under it.
 *
 * What the nav's foot holds when the entry has moved to the app bar: a
 * zero-height line for the control to hang off, so the nav keeps its way into
 * edit mode without keeping a 36px hole where the pill used to be.
 */
/**
 * Customize theme at agency scope (Dec 1, 2026, Ashwin).
 *
 * A sub-account's foot has Customize (Edit layout / Customize theme). The
 * agency's nav has no layout editing by default, so it got nothing — this
 * puts a direct Customize theme in the same bottom-right spot, opening the
 * theme door (White label › Theme by default) from any product.
 */
export function AgencyThemeAnchor() {
  const openTheme = useOpenThemeDoor();
  const { collapsed } = useNavCollapse();
  // Only $497 can set the theme (Dec 1, 2026).
  const { agencyPlan } = useNavProfiles();
  if (agencyPlan !== "elite") return null;
  return (
    <div className={cn("relative w-full", collapsed ? "mt-[8px] h-[26px]" : "mt-[6px] h-[26px]")}>
      <div data-nav-slide="edit" data-nav-keep="" className="absolute right-0 bottom-0 z-20 flex items-center">
        <RailTooltip label="Customize theme" show={collapsed}>
          <button
            type="button"
            aria-label="Customize theme"
            onClick={(e) => openTheme(e.currentTarget)}
            className={cn(
              "motion-tap flex h-[26px] shrink-0 items-center gap-[6px] rounded-full bg-nav text-nav-fg",
              "shadow-[inset_0_0_0_1px_var(--nav-border,var(--nav-divider))] hover:bg-nav-hover active:scale-95",
              "focus-visible:ring-[1.5px] focus-visible:ring-brand focus-visible:outline-none",
              collapsed ? "w-[26px] justify-center" : "px-[8px]",
            )}
          >
            <Palette size={13} aria-hidden="true" className="shrink-0" />
            {collapsed ? null : (
              <span className="text-[12px] leading-none font-medium whitespace-nowrap">Customize theme</span>
            )}
          </button>
        </RailTooltip>
      </div>
    </div>
  );
}

export function EditNavAnchor({ edit }: { edit: EditNavProps }) {
  /*
   * Collapsed, the line gets a lane of its own (Nov 26, 2026): in the 64px
   * bar Edit slides to the centre, and floating up from a zero-height line
   * it landed on the tile above it (What's new, Settings).
   */
  const { collapsed } = useNavCollapse();
  return (
    <div className={cn("relative w-full", collapsed ? "mt-[8px] h-[26px]" : "h-0")}>
      <EditNavButton {...edit} atFoot />
    </div>
  );
}

/**
 * What the open Ask AI panel asks of the entry that opened it.
 *
 * A context rather than props because the entry is drawn in three places —
 * the nav's foot, the nav's head and the app bar — and the panel's MODE is
 * the shell's state, two or three components above each of them. Threading
 * it would mean three prop chains carrying the same pair, and the first one
 * anybody forgot would be a pill that disagreed with the panel beside it.
 *
 * Empty by default, so every surface that renders an entry outside the shell
 * (and there are a few) behaves exactly as it did before this existed.
 */
export interface AiEntryState {
  /** Drop the Ask AI half entirely — the panel is its own pane. */
  hideAsk?: boolean;
  /**
   * Keep the Ask AI button, inert — the assistant IS the page.
   *
   * Distinct from `hideAsk` on purpose. That one is for the two-pane dock,
   * where the assistant is a pane beside the page and a button offering to
   * open it points at the thing next to it; removing it gives the field the
   * width back and nothing is lost, because the pane is permanent furniture.
   *
   * This is for Ask AI reached as a PAGE, from AI ▸ Ask AI. The button is in
   * the app bar, which is chrome that does not change shape as you navigate —
   * taking a control out of it for one destination makes the bar flicker as
   * you move around, and leaves a reader wondering where Ask AI went. So it
   * stays where it is and stops doing anything, which is the honest state: it
   * would open a docked copy of the page you are already reading.
   */
  askDisabled?: boolean;
  /** Close the panel from the entry, where that is offered. */
  onClose?: () => void;
  /** The Ask AI button toggles the chat: pressing it while open closes it (proto askAiOpen "toggle", Dec 14, 2026). */
  askToggle?: boolean;
}

const AiEntryContext = React.createContext<AiEntryState>({});

export function AiEntryProvider({
  value,
  children,
}: {
  value: AiEntryState;
  children: React.ReactNode;
}) {
  return <AiEntryContext value={value}>{children}</AiEntryContext>;
}

export function EntryPill({
  onSearch,
  session,
  edit,
  tone = "nav",
  searchEnabled = true,
}: {
  onSearch: () => void;
  session: AiSession;
  edit?: EditNavProps;
  /**
   * Whether the pill is a search field as well as an AI entrance.
   *
   * False at agency scope by default — see AGENCY_SEARCH_DEFAULT. The orb and
   * the label stay; the magnifier and the keycap go, and the whole pill becomes
   * the one target it still has. A field that opens nothing is worse than no
   * field.
   */
  searchEnabled?: boolean;

  /**
   * Which surface's tokens to wear.
   *
   * The pill is the same control in the nav and in the app bar, but the bar has
   * its own theme axis — it can be dark over a light nav — so the ring and the
   * placeholder have to read against whichever surface it is standing on.
   */
  tone?: "nav" | "header";
}) {
  const header = tone === "header";
  // The hook runs unconditionally; only the ANSWER is conditional. Reading it
  // inside the `&&` made it a conditional hook call.
  const { aiButtonStyle, entryRadius, askRadius, entryPair, navAskAiHome } =
    useTheme().effective;
  const {
    hideAsk,
    askDisabled,
    onClose: onCloseAi,
    askToggle,
  } = React.useContext(AiEntryContext);
  /*
    The bar's Ask AI button answers to the home axis — see ask-ai-home.tsx.
    Only the BUTTON: the merged pill's orb is the field's left edge, and the
    nav's own pill is not the bar's to give up.
  */
  const askButtonInBar = header && !searchEnabled;
  if (askButtonInBar && !askAiInBar(navAskAiHome)) return null;
  // Emphasized: the orb's gradient, filled, with white ink. Outline loses.
  const strong = askButtonInBar && navAskAiHome === "barStrong";
  /*
    Only the Ask half can be disabled; the search field never is.
    `searchEnabled` is what tells the two apart — see the pair above, which
    renders this same component twice with the flag off for the Ask button.
  */
  const askOff = Boolean(askDisabled) && !searchEnabled;
  // Toggle (Dec 14, 2026): with the chat open, the button closes it.
  const toggleOpen = Boolean(askToggle) && !searchEnabled && session.open && !!onCloseAi;
  const askPress = () => (toggleOpen ? onCloseAi!() : session.launch());
  // Only consulted where the pill is a button — see AI_BUTTON_STYLES.
  const outlined = !searchEnabled && !strong && aiButtonStyle === "outline";

  /*
   * Two controls, where the axis asks for them. See ENTRY_PAIRS.
   *
   * The Ask AI half is this same component with `searchEnabled` off — which
   * is already exactly the button this variant wants, gradient or outline
   * and hugging its label — rather than a second rendering of the orb and
   * the word that would have to be kept in step with it. The field beside
   * it is the only new shape, and it borrows the pill's ring, height and
   * radius so the pair still reads as one family at one scale.
   */
  if (searchEnabled && entryPair === "separate") {
    return (
      // Collapsed, everything here but Edit leaves. See `data-nav-fade-kids`.
      <div data-nav-fade-kids="" className="relative flex w-full items-center gap-[6px]">
        {edit ? <EditNavButton {...edit} /> : null}
        <button
          type="button"
          // Faded while the rail's dash shows search (Dec 23, 2026). See motion.css.
          data-nav-search-field=""
          title="Search"
          onClick={onSearch}
          className={cn(
            "ai-entry motion-tap flex h-[32px] items-center gap-[8px] pr-[10px] pl-[12px] focus-visible:shadow-[inset_0_0_0_1px_var(--brand)]",
            entryRadius === "sm" ? "rounded-[8px]" : "rounded-full",
            header
              ? "shadow-[inset_0_0_0_1px_var(--hdr-entry-border)] hover:bg-hdr-chip"
              : "shadow-[inset_0_0_0_1px_var(--entry-line,var(--nav-divider))] hover:bg-nav-hover",
            /*
              In the nav the pair has a column to fill, so the field takes
              what the button leaves. In the bar the slot hugs its contents
              — see `entryFills` there — so the field has to state a width
              or it would collapse to the word "Search".
            */
            header ? "w-[196px]" : "min-w-0 flex-1",
          )}
        >
          <Search
            size={16}
            aria-hidden="true"
            data-nav-search-fade=""
            className={cn(
              "shrink-0",
              header ? "text-hdr-fg-muted" : "text-nav-fg-subtle",
            )}
          />
          <span
            data-nav-search-fade=""
            className={cn(
              "min-w-0 flex-1 truncate text-left text-[13px] leading-[normal]",
              header ? "text-hdr-fg-muted" : "text-nav-fg-subtle",
            )}
          >
            Search
          </span>
          <Kbd>⌘K</Kbd>
        </button>
        {/*
          Gone where the panel is a pane of its own. See AI_DOCK_TOPS: in
          that arrangement the assistant is half the screen, and a button
          offering to open what is already open beside it is an invitation
          to nothing. The field takes the width back.
          
          ...and gone from the NAV entirely once the two are separate.
          Ashwin, Oct 27: "Ask AI button would still stay in the top navbar
          only."
          
          Separate is the admission that these are two controls, not one —
          and once they are two they can live where each belongs. Search is
          the nav's: it finds rows, and the placement axis exists to ask
          where in the nav it should sit. Ask AI is the app bar's, where it
          is reachable from every screen and does not move when the sidebar
          collapses. Drawing it in both places put the same button on screen
          twice, a few hundred pixels apart.
          
          Merged is untouched: there the orb IS the field's left edge, and
          removing it would leave a search box with a hole in it.
        */}
        {hideAsk || !header ? null : (
          <EntryPill
            onSearch={onSearch}
            session={session}
            tone={tone}
            searchEnabled={false}
          />
        )}
      </div>
    );
  }

  return (
    // Relative, so the edit control has something to hang off. `w-full` keeps it
    // the same flex child the pill used to be in both arrangements.
    // Collapsed, everything here but Edit leaves. See `data-nav-fade-kids`.
    <div
      data-nav-fade-kids=""
      className={cn("relative", searchEnabled ? "w-full" : "w-auto")}
    >
      {edit ? <EditNavButton {...edit} /> : null}
      {/*
        One control, two targets.

        A field and a separate orb beside it read as two features that happen to
        be adjacent, which is the overlap the review wanted closed. Sharing one
        border makes them one thing you can either type into or ask — the "smart
        unified input" direction, without yet merging the *behaviours*, which is a
        much bigger question than placement.

        A div, not a button: it holds two controls, and nesting buttons is invalid
        markup that browsers resolve inconsistently.
      */}
      <div
        className={cn(
          "ai-entry group/entry motion-tap flex items-center gap-[6px] focus-within:shadow-[inset_0_0_0_1px_var(--brand)]",
          // Inert and looking it. See `askDisabled`.
          askOff && "pointer-events-none opacity-45",
          /*
            The shape is an axis, not a constant (Sep 30). See ENTRY_RADII:
            fully rounded says "ask me something", 8px says "this is a field
            like every other field", and which of those the entry should be
            saying is the question the control exists to put on screen.

            WHICH axis depends on what this instance IS. With the pair split
            this component renders twice, and the second one — `searchEnabled`
            off — is the Ask button standing alone, so it answers to ASK_RADII.
            Merged, the control is the search field with an orb riding in it,
            and the field's axis owns the shape. One expression rather than
            two call sites, because the two are the same decision asked about
            different objects.
          */
          (searchEnabled ? entryRadius : askRadius) === "sm"
            ? "rounded-[8px]"
            : "rounded-full",
          /*
            A field fills its column; a button is the size of what it says.
            
            `w-full` and 36px are what an input wants — room to type into, and
            the platform's control height so it lines up with the other fields
            on the screen. Neither is true of a button whose whole content is an
            orb and two words: stretched to the column it went on reading as a
            search bar however it was painted, which was the objection. So it
            hugs, and it drops to 32 — a touch under the input height, which is
            what stops it competing with the 26px utility glyphs beside it in
            the bar.
          */
          /*
            32px, field and button alike (Oct 5).

            The field was 36 — the platform's control height, so it lined up
            with the inputs on the page — and the button 32, a touch under,
            to stop it competing with the 26px utility glyphs beside it in
            the bar. Standing them side by side made both arguments worse
            than the one they were trading against: a 36px field is the
            tallest thing in a 48px bar, and a pair at two heights is a pair
            that looks misaligned whatever either one is for. One height,
            and it is the one the bar can carry.
          */
          "h-[32px]",
          searchEnabled
            ? "w-full pr-[10px] pl-[4px]"
            : "w-auto pr-[12px] pl-[4px]",
          /*
            With search, a field. Without it, a button.
            
            The hairline ring is what says "type here" — an empty box with a
            faint edge is the shape of an input, whatever is inside it. Once the
            magnifier and the keycap are gone that shape is a promise the pill
            cannot keep, so the treatment changes with the job: the same tinted
            surface the Ask AI dock and the composer wear, which is this app's
            standing answer to "this is the AI, and it is a thing you press".
            
            Same height and same radius either way, so switching the axis moves
            no geometry — only the fill.
          */
          strong && "ask-ai-strong active:scale-[0.98] motion-press",
          !searchEnabled &&
            !outlined &&
            !strong &&
            /*
              Fill only, no ring.

              Root-scoped tokens, not the nav's --ai-soft trio: in the app bar
              those resolve to nothing at all. See --ai-btn-* in tokens.css.

              The hairline was carried over from the field, where an edge is the
              whole affordance — a box with nothing in it has to be drawn. A
              filled shape already has an edge, and outlining it was the same
              boundary stated twice.
            */
            "bg-[linear-gradient(135deg,var(--ai-btn-from),var(--ai-btn-to))] hover:brightness-[0.97] active:scale-[0.98] motion-press",
          outlined &&
            /*
              The other way round: the field's edge, and no fill.

              Deliberately the SAME hairline the search field wears rather than
              a quieter one of its own — the point of the option is that the
              assistant's entrance can be as plain as any other control on the
              surface, and inventing a third border weight would be answering a
              question nobody asked. Hover fills faintly, so the target still
              acknowledges the pointer without the resting state shouting.
            */
            cn(
              "bg-transparent active:scale-[0.98] motion-press",
              header
                ? "shadow-[inset_0_0_0_1px_var(--hdr-entry-border)] hover:bg-hdr-chip"
                : "shadow-[inset_0_0_0_1px_var(--entry-line,var(--nav-divider))] hover:bg-nav-hover",
            ),
          searchEnabled &&
            (header
              ? // Its own token, not the bar's hairline: see --hdr-entry-border.
                "shadow-[inset_0_0_0_1px_var(--hdr-entry-border)]"
              : "shadow-[inset_0_0_0_1px_var(--entry-line,var(--nav-divider))]"),
          // Both stay live while editing (Aug 25).
          //
          // They were locked out on the grounds that they are not part of the
          // tree, which is true and beside the point: arranging a nav is
          // exactly when you need to find a product you half-remember, or ask
          // where something lives. Refusing the two ways to look things up
          // during the one task that is about what the nav contains made the
          // mode feel like a trap rather than a mode.
        )}
      >
        {/*
          Reads as one field you can talk to.

          The orb and the placeholder are the AI target and they fill the pill, so
          the thing that looks like an input says what it does — which was the
          review's objection to the orb on its own, since there is no established
          icon for an AI assistant to trade on. No separator: a rule down the middle
          made it two controls sharing a border rather than one control.

          Fully rounded, because a pill reads as somewhere to type where a 10px
          radius read as a button.
        */}
        {/*
          The orb ALONE opens the assistant panel (Aug 11 ask) — everywhere
          else on the pill, label included, is search. One control, but the
          AI entrance is exactly the AI-shaped part of it.
        */}
        {/*
          Disabled with the label, and separately from it.

          The pill is ONE control with two buttons in it — this orb and the
          label beside it — so disabling the label alone left the orb live.
          The wrapper's `pointer-events-none` hid that from a mouse, which is
          the worst way for it to be wrong: the click did nothing, so it
          looked fixed, while the button still took focus and still answered
          the keyboard. A control that is off has to say so to everyone who
          can reach it. See `askDisabled`.
        */}
        <button
          type="button"
          disabled={askOff}
          aria-disabled={askOff || undefined}
          title={askOff ? "You're already in Ask AI" : "Ask AI"}
          aria-label="Ask AI"
          onClick={askOff ? undefined : askPress}
          className={cn(
            "motion-tap relative flex shrink-0 items-center justify-center rounded-full",
            askOff ? "cursor-not-allowed" : "hover:scale-105 active:scale-95",
            searchEnabled ? "size-[28px]" : "size-[24px]",
          )}
        >
          {/*
            No ring while the panel is open.

            It was an "it is running" signal, and the panel being on screen
            is that signal already — a 1.6s pulse on a 26px orb beside an
            open conversation is motion reporting something the reader can
            see. Ashwin, Oct 5.
          */}
          {strong ? (
            <Sparkles size={16} aria-hidden="true" className="text-white" />
          ) : (
            <AiMark size={searchEnabled ? 26 : 22} />
          )}
        </button>

        {/*
          The rest of the pill: search where there is something to search, and
          the AI entrance where there is not. Either way it stays one target the
          width of the control — a pill with a dead half reads as broken, and a
          pill that is all orb reads as a button pretending to be a field.
        */}
        <button
          type="button"
          disabled={askOff}
          aria-disabled={askOff || undefined}
          title={
            askOff
              ? "You're already in Ask AI"
              : searchEnabled
                ? "Search"
                : "Ask AI"
          }
          onClick={
            askOff ? undefined : searchEnabled ? onSearch : askPress
          }
          className={cn(
            "motion-tap flex h-full min-w-0 items-center gap-[8px] text-left",
            searchEnabled ? "flex-1" : "shrink-0",
            askOff && "cursor-not-allowed",
          )}
        >
          <span
            className={cn(
              "min-w-0 truncate text-[13px] leading-[normal]",
              // Only a field's placeholder has a column to fill.
              searchEnabled ? "flex-1" : "shrink-0",
              /*
                A placeholder is muted because it is a prompt for text that is
                not there yet. A button's label is the button, so as a button it
                takes the AI ink and a medium weight — the same step of weight
                that separates a control from a caption anywhere else in here.
              */
              searchEnabled
                ? header
                  ? "text-hdr-fg-muted"
                  : "text-nav-fg-subtle"
                : strong
                  ? "font-medium text-white"
                  : "font-medium text-[var(--ai-btn-fg)]",
            )}
          >
            Ask AI
          </span>
          {searchEnabled ? (
            <Search
              size={16}
              aria-hidden="true"
              className={cn(
                "shrink-0",
                header ? "text-hdr-fg-muted" : "text-nav-fg-subtle",
              )}
            />
          ) : null}
        </button>

        {/* The keycap is the shortcut's label, so it goes with the shortcut. */}
        {searchEnabled ? <Kbd>⌘K</Kbd> : null}

        {/*
          A way out, on the button that is the way in.

          Only while the panel is OPEN, only on hover, and only where the
          panel is an overlay or a column rather than a pane of its own —
          see `hideAsk`, which removes the whole button in that case. The
          argument is that a floating panel has one close control, in its
          own top-right corner, and the pointer is usually nowhere near it:
          you opened the thing from here, and here is where you look to
          undo that.

          Its own button, not a mode on the label's: the label still opens
          the assistant, and a control that opened or closed depending on
          state would be one target with two meanings.
        */}
        {!searchEnabled && onCloseAi && session.open && !askToggle ? (
          <button
            type="button"
            title="Close Ask AI"
            aria-label="Close Ask AI"
            onClick={(e) => {
              e.stopPropagation();
              onCloseAi();
            }}
            className={cn(
              "motion-tap -mr-[4px] flex size-[18px] shrink-0 items-center justify-center rounded-full",
              "opacity-0 group-hover/entry:opacity-100 focus-visible:opacity-100",
              header
                ? "text-hdr-fg-muted hover:bg-hdr-chip hover:text-hdr-fg"
                : "text-nav-fg-subtle hover:bg-nav-hover hover:text-nav-fg",
            )}
          >
            <X size={12} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

/**
 * The hint, only while there is something to explain.
 *
 * A wrapper rather than a `label` the tooltip could decide to swallow,
 * because a tooltip that renders an empty pill on a working button is worse
 * than none — and the same shape `MaybeCapHint` uses over in the merged
 * block, which is the other control in this nav that refuses and has to say
 * why.
 */
function MaybeBlockedHint({
  blocked,
  note,
  children,
}: {
  blocked: boolean;
  note: string;
  children: React.ReactNode;
}) {
  if (!blocked) return <>{children}</>;
  /*
    Above, because this card is pinned to the nav's foot: `below` is off the
    bottom of the window and `right` is off the side of the nav. See the
    placement's own note.
  */
  return (
    <RailTooltip label={note} placement="above" wrap={230}>
      {children}
    </RailTooltip>
  );
}
