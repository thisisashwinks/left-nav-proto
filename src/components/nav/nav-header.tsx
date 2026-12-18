"use client";

import type * as React from "react";
import type { Account } from "@/components/accounts/accounts-data";
import { AccountLogo } from "@/components/accounts/account-logo";
import { initialsFor, useRailAgency } from "@/components/accounts/account-rail";
import { fadeProps, onlyProps, useNavCollapse } from "./nav-collapse";
import { COLLAPSE_LOCKED_HINT } from "./collapse-toggle";
import { AGENCY_WORDMARK_SRC } from "@/design/theme";
import { useTheme } from "@/components/theme/theme-provider";
import { useBrandingOptional } from "@/components/branding/branding-provider";
import { cn } from "@/lib/utils";
import { BrandMark, Wordmark, WordmarkWithName, useAgencyLogoFallback, useSubHeaderShows } from "./brand-mark";
import { WorkspaceTrigger } from "./workspace-trigger";

interface NavHeaderProps {
  account: Account;
  logoSrc?: string;
  logoAlt: string;
  switcherOpen: boolean;
  onToggleSwitcher: () => void;
  /** Agency scope — the trigger takes the marked treatment. */
  agency?: boolean;
  /**
   * False for a plain sub-account user: there is nothing to switch TO, so the
   * identity renders as a static mark-and-name rather than a trigger.
   */
  canSwitch?: boolean;
  /**
   * What sits at the row's right edge.
   *
   * A slot rather than a fixed search button: what belongs here depends on where
   * search lives. With search in this row it is the search icon; with search moved
   * down into its own control it is the drawer toggle, which otherwise had a whole
   * empty footer to itself.
   */
  trailing?: React.ReactNode;
  /**
   * The product search, taking this row instead of one of its own.
   *
   * Set only under SEARCH_ROWS `header`. When it is here the identity and the
   * trailing controls both stand down: the field plus its dismiss is a
   * two-control row already, and squeezing a 36px field between a name and a
   * collapse glyph leaves a box too narrow to read a query in.
   *
   * A node rather than a flag, because the field belongs to the nav — it owns
   * the query, the dismiss and the reveal animation, and this row has no
   * reason to learn any of them. Same contract as `collapseSlot`.
   */
  inlineSearch?: React.ReactNode;
  /** Collapses the nav in place — the logo mark's second job. */
  onToggleCollapsed?: () => void;
  /**
   * Whether this row draws the logo at all.
   *
   * False only at agency scope, and only when the account rail beside it is
   * already showing the same mark. The name always stays — it is the half of
   * the identity the rail cannot state. See AGENCY_NAV_MARK_DEFAULT.
   */
  mark?: boolean;
  /**
   * The agency to name above the account trigger, or null for none.
   *
   * Only ever set while the rail is down — see HEADER_AGENCY_PLATE_DEFAULT.
   * The rail states agency and account together; the dropdown states only the
   * account, so this is the row that puts the other half back, stacked above
   * rather than beside so the two read in the rail's own order.
   */
  agencyPlate?: Account | null;
  /**
   * The agency in the trigger's logo slot instead of on a row of its own.
   * Only one of this and `agencyPlate` is ever set. See HEADER_AGENCY_MARKS.
   */
  agencyMark?: Account | null;
  /** Makes the plate a way INTO the agency, not just a label. */
  onSwitchToAgency?: () => void;
  /**
   * The drawer toggle, when the agency row is the one carrying it.
   *
   * Passed as a node rather than a flag because the caller already owns the
   * collapsed state and the handler, and this row has no reason to learn
   * either. See COLLAPSE_SPOTS.
   */
  collapseSlot?: React.ReactNode;
  /**
   * Whether the collapsed bar shows the account's mark — on this row's
   * midline, where it only ever slides left. The drawer toggle drops below it
   * into the Launchpad card's space, or sits on it as its hover state when
   * there is no card. See useNavSlides.
   */
  barMark?: boolean;
  /** Edit mode: the disc refuses to collapse. See COLLAPSE_LOCKED_HINT. */
  collapseDisabled?: boolean;
  /**
   * The agency, for the collapsed bar when an agency logo stands above the
   * account's name: its square logo (or avatar) heads the bar, and the
   * account moves under it. Null at agency scope. Ashwin, Dec 14.
   */
  barAgency?: Account | null;
}

/**
 * Logo row. From left-nav.pen: header padded 14px 12px 10px, with the account
 * trigger at the left and one action at the right.
 *
 * The design's fixed 222px mark box is gone — it existed to hold a 116px logo
 * slot plus a chevron pinned to its far end, and the switcher trigger now hugs
 * the name instead. The trailing slot keeps the right edge either way.
 */
export function NavHeader({
  account,
  logoSrc,
  logoAlt,
  switcherOpen,
  onToggleSwitcher,
  agency = false,
  canSwitch = true,
  trailing,
  inlineSearch = null,
  onToggleCollapsed,
  mark = true,
  agencyPlate = null,
  agencyMark = null,
  onSwitchToAgency,
  collapseSlot = null,
  barMark = false,
  collapseDisabled = false,
  barAgency = null,
}: NavHeaderProps) {
  const { collapsed } = useNavCollapse();
  // Read here rather than threaded through LeftNav: these are properties of
  // the PLATE, and nothing between the shell and this row has another reason
  // to know which sample brand is on or how it is aligned.
  const {
    agencyWordmark,
    agencyPlateAlign,
    agencyPlateSize,
    agencyPlateName,
    navIdentityAlign: themeIdentityAlign,
    railAvatars,
    barSubMark,
  } = useTheme().effective;
  const agencyWordmarkSrc = AGENCY_WORDMARK_SRC[agencyWordmark];
  // A config `logoSrc` pins the header to one asset for a demo, so it outranks
  // the account's own pair — the wide logo included.
  const subShows = useSubHeaderShows(account);
  // "Name only" for a sub-account's full logo (proto subHeaderShows).
  // A sub-account without its own full logo can show the agency's (proto
  // subAgencyLogo) — always with its own name under it.
  const agencyFallback = useAgencyLogoFallback(account, logoSrc);
  const wordmark = agencyFallback ?? (logoSrc || subShows === "name" ? undefined : account.wordmarkSrc);
  /*
   * Agency logo alignment (proto agencyLogoAlign, Dec 1, 2026): with a full
   * logo in the row, keep it left (default) or centre it, in the agency and
   * every sub-account.
   */
  const bProto = useBrandingOptional()?.proto;
  const logoAlign = bProto?.agencyLogoAlign ?? "left";
  // Auto: a name is centred under an agency logo, left on its own.
  const nameSetting = bProto?.headerNameAlign ?? "left";
  const nameAlign = nameSetting === "auto" ? (wordmark ? "center" : "left") : nameSetting;
  // Logo over name (a sub-account): the stack aligns each line itself.
  const stacked =
    (Boolean(agencyFallback) || (Boolean(wordmark) && account.id !== "agency" && subShows === "both")) &&
    bProto?.subHeaderLayout !== "side";
  // Stacked rows take the centred layout (toggle out of the flow, true
  // midline) and drop the row's reserve: each line keeps its own.
  const navIdentityAlign = stacked
    ? "center"
    : wordmark
      ? logoAlign === "center"
        ? "center"
        : themeIdentityAlign
      : nameAlign === "center"
        ? "center"
        : themeIdentityAlign;
  /*
   * Whether this row already draws the disc the bar can keep.
   *
   * Every split header does — the disc is its own collapse button there — and
   * the static header does when there is no wide logo standing in for it. A
   * header without one (a wordmark, the mark inside the chip, or no mark at
   * all) has nothing to slide, so the bar's mark is drawn fresh and fades in.
   */
  const disc = mark && onToggleCollapsed !== undefined && (canSwitch || !wordmark);
  const freshMark = barMark && !disc;
  /*
   * An agency logo over the name (the sub-account's fallback, or the plate):
   * the rectangle cannot shrink to 20px, and fading it left a 60px hole in
   * the bar. So the agency's square logo, or its avatar, heads the bar, and
   * the account sits in the hole under it. Ashwin, Dec 14.
   */
  // The rail's own agency tile, so the two never disagree.
  const railAgency = useRailAgency(barAgency ?? account);
  const barUnderAgency =
    freshMark && barAgency !== null && (Boolean(agencyFallback) || agencyPlate !== null);
  /*
   * The bar's mark, as the strip drew it: the account's avatar under the
   * rail's avatar axis — initials where the axis lettering tiles — and the
   * agency's own mark, never lettered, at agency scope. See RAIL_AVATARS.
   */
  const barAvatar =
    agency || railAvatars === "marks"
      ? {}
      : { initials: initialsFor(account.name), tint: railAvatars === "tinted" };
  // 9 + 30 + 9 = 48: the identity row centres on the app header's own
  // midline (48px tall, content at 24), so mark, name, collapse, breadcrumb
  // and header icons all sit on ONE line across the top of the screen.
  return (
    <div /*
        The header shares the column's gutter — see `navPadX`.

        +2 on each side, which is the offset it has always carried: the rows
        below sit in a 10px gutter and then pad themselves another 8 inside
        their own hover fill, where the header's contents have no fill to pad
        them. Holding the difference as a calc keeps the two moving together
        when the slider moves, rather than the header staying put while the
        list slides out from under it.
      */
      // Read by useNavSlides: whether the bar's head starts with a mark.
      {...(barMark ? { "data-bar-mark": "" } : {})}
      // Raised over the list when collapsed — see motion.css.
      data-nav-header=""
      className="relative flex w-full shrink-0 flex-col items-start gap-[10px] pt-[9px] pb-[9px] px-[calc(var(--t-nav-pad,10px)+2px)]">
      {/*
        The bar's own mark, where the open header has no disc to give it.
        Already standing where it lands — centred on the bar, above the
        toggle — so it only fades in. Inert: a picture of the account, with
        its name on hover, as the strip's mark was.
      */}
      {freshMark ? (
        <span
          {...onlyProps(collapsed)}
          data-bar-avatar=""
          title={barUnderAgency && barAgency ? barAgency.name : account.name}
          // On the header midline, always: the avatar only ever moves left.
          className="absolute top-[14px] left-[22px] flex size-[20px] items-center justify-center"
        >
          {barUnderAgency && barAgency ? (
            /*
              The agency exactly as the rail's tile draws it — its initials
              and colour, or its square logo. Ashwin, Dec 14.
            */
            <AccountLogo
              logo={railAgency.logo}
              {...(railAgency.logoSrc ? { src: railAgency.logoSrc } : {})}
              size={20}
              radius={5}
            />
          ) : (
            <AccountLogo
              logo={account.logo}
              src={logoSrc ?? account.logoSrc}
              {...barAvatar}
              size={20}
              radius={999}
            />
          )}
        </span>
      ) : null}
      {/*
        The account, in the hole the agency logo leaves. Initials by default:
        a second disc under the agency's reads as another account (proto
        barSubMark).
      */}
      {barUnderAgency ? (
        <span
          {...onlyProps(collapsed)}
          title={account.name}
          className="absolute top-[48px] left-[22px] flex size-[20px] items-center justify-center"
        >
          {barSubMark === "avatar" ? (
            <AccountLogo
              logo={account.logo}
              src={logoSrc ?? account.logoSrc}
              {...barAvatar}
              size={20}
              radius={999}
            />
          ) : (
            <span className="text-[12px] leading-[16px] font-semibold text-nav-fg-muted">
              {initialsFor(account.name)}
            </span>
          )}
        </span>
      ) : null}
      {/*
        The agency, above the account — the rail's own order, kept.

        A button rather than a label because an identity you cannot act on is
        the thing that started this: a control that looks live and does
        nothing reads as broken. It goes where the rail's agency plate went,
        so the gesture is the same one — press the agency, land at agency
        scope — and the row below stays the account switcher it already was.

        `-mb-[4px]` against the column's 10px gap: the plate and the trigger
        are one identity block, not two rows of the header, and at a full 10
        they read as unrelated.

        No rule under it. A divider here drew a line across the nav four
        pixels below a 26px row, which cut the identity block in half to
        separate two things that belong together — the agency and the account
        you are in under it. The size and ink difference already says which is
        which. Ashwin, Oct 14.
      */}
      {agencyPlate ? (
        <div className="relative -mb-[4px] flex w-full items-center gap-[6px]">
          <div
            {...fadeProps(collapsed)}
            className={cn(
              "flex min-w-0 flex-1",
              /*
                The artwork either joins the column everything below starts
                on, or owns the full width as a masthead. See
                AGENCY_PLATE_ALIGNS.

                Centred means centred on the COLUMN, not on whatever is left
                over after the collapse toggle has taken its 28px. The first
                attempt let the toggle eat flex space, which put the logo
                34px left of true centre whenever it was in this row —
                measurably off, and Ashwin read it as off before anyone
                measured it. A control parked on one edge must not move what
                is centred between both.

                So the toggle leaves the flow (absolute, below) and this
                container reserves the SAME room on each side instead. The
                reserve is symmetric, so the midpoint it centres on is the
                row's own, and the logo still cannot run under the toggle.
              */
              agencyPlateAlign === "center"
                ? cn("justify-center", collapseSlot ? "px-[34px]" : null)
                : "justify-start",
            )}
          >
          <button
            type="button"
            onClick={onSwitchToAgency}
            aria-label={`${agencyPlate.name} — agency, all accounts`}
            className={cn(
              "motion-tap flex min-w-0 items-center rounded-[7px] hover:bg-nav-hover active:scale-[0.98]",
              /*
                Left-aligned means aligned with the ROWS, not with the header's
                own edge.

                The rows below sit in a box 10px from the nav's left, and
                this button's box now starts there too — `-ml-[2px]` against
                the header's 12px gutter — so the two share an edge.

                No padding inside it, which is the part that took two passes.
                Matching the rows' inner 8px as well put the mark at 18, level
                with the product glyphs, and that is right for a DISC: a 20px
                circle with its own even margins. It is wrong for a wordmark,
                because an uploaded lockup carries its own whitespace inside
                the artwork — so 8px of ours on top read as the logo sitting
                further in than everything under it, which is what Ashwin saw.
                The artwork's own left edge is the thing to align, so the box
                hugs it. Oct 14.

                Centred keeps the symmetric inset it had: there is nothing to
                line up with, and uneven margins would shift the midpoint the
                alignment is measured against.
              */
              agencyPlateAlign === "center"
                ? "-mx-[4px] max-w-[calc(100%+8px)] px-[4px]"
                : "-ml-[2px] -mr-[4px] max-w-[calc(100%+6px)] pr-[4px]",
            )}
          >
            {/*
              The agency's artwork, and nothing else.

              No name beside it: these lockups already contain the agency's
              name — that is what a wordmark IS — so setting it again in text
              is the same mistake BrandMark's own wide-logo rung exists to
              avoid, one level up. Ashwin, Oct 14.

              Height-bound with the width free, exactly as the account
              wordmark below it — the height is the slider's, see
              AGENCY_PLATE_SIZE_DEFAULT: these assets are drawn at wildly different
              aspect ratios and constraining the height is what keeps a tall
              illustrative mark and a flat typographic one at the same visual
              weight in the column.
            */}
            {agencyWordmarkSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={agencyWordmarkSrc}
                alt={agencyPlate.name}
                style={{ height: agencyPlateSize }}
                className="w-auto max-w-[200px] object-contain object-left"
              />
            ) : (
              /*
                No uploaded lockup: the agency's own mark and name, the way
                the rail's plate states it. This is the state every agency is
                in before it brands anything, so it is the one the row has to
                look right in first.
              */
              <span
                style={{ height: agencyPlateSize }}
                className="flex min-w-0 items-center gap-[7px]"
              >
                {/*
                  The mark follows the slider, the NAME does not. Scaling type
                  with artwork is how a 56px lockup ends up with a 30px agency
                  name shouting over the account below it — the row is the
                  agency's logo at whatever size suits it, plus a label.
                */}
                <AccountLogo
                  logo={agencyPlate.logo}
                  size={Math.round(agencyPlateSize * 0.62)}
                  radius={999}
                />
                {agencyPlateName ? (
                  <span data-nav-name="" className="min-w-0 truncate text-[15px] leading-[20px] font-semibold text-nav-fg">
                    {agencyPlate.name}
                  </span>
                ) : null}
              </span>
            )}
            </button>
          </div>
          {collapseSlot ? (
            <div
              className={
                agencyPlateAlign === "center"
                  ? "absolute top-1/2 right-0 -translate-y-1/2"
                  : "contents"
              }
            >
              {collapseSlot}
            </div>
          ) : null}
        </div>
      ) : null}
      <div
        data-nav-header-row=""
        className={cn(
          "relative flex items-center gap-[6px]",
          /*
            The search answers to the COLUMN's edge, not the header's.
            Ashwin, Nov 16: "there's a margin left to the search box icon".
            
            This row is inset by `--t-nav-pad + 2`, two more than the body it
            sits above, so the identity's disc lands on the rows' glyph
            column — see the note below. The field is not an identity: it is
            the full-width control the column rows are measured against, and
            with the extra 2 it stood 8px right of where the same field
            stands under `column`, with its own results visibly left of it.
            
            So the two are given back: `-mx-2px` cancels the header's extra
            inset on both sides, and the width grows by the 4 the margins
            took, or the right edge would come in 2px short and only the
            left would have been fixed. The pl below is skipped for the same
            reason — it is the identity's alignment, and there is no
            identity on this row while the field is up.
          */
          inlineSearch ? "-mx-[2px] w-[calc(100%+4px)]" : "w-full",
          /*
            On the rows' text line. Ashwin, Oct 19.

            The header is inset by the gutter + 2 (12); a row's label starts at
            the gutter plus the row's own padding (18), so the account's name
            stood 6px left of RECENTS and every label under it. The difference
            goes in here, stated as the two knobs so it holds when either
            moves — and it puts a logo disc, when there is one, on the rows'
            glyph column too. Not when centred: an inset on one side would
            pull the centre off by half of it.
          */
          /*
            Header inset (proto headerInset, Dec 3, 2026): 0 (default) puts the
            logo and name flush with the search field's left edge — the field
            itself sits 2px out, so the row does too. 6 is the earlier inset
            onto the rows' text line.
          */
          !inlineSearch &&
            navIdentityAlign !== "center" &&
            (bProto?.headerInset === 6 ? "pl-[calc(var(--t-nav-px,8px)-2px)]" : "-ml-[2px] w-[calc(100%+2px)]"),
        )}
      >
        <div
          className={cn(
            "flex min-w-0 flex-1 items-center",
            /*
              Centred on the column by the same reserve the plate uses — see
              NAV_IDENTITY_ALIGNS. `trailing` is the collapse toggle when it
              is in this row, and it leaves the flow below so it cannot drag
              the midpoint with it.
            */
            /*
              The field wants the whole row, at every alignment. Centring a
              search box on a column it is about to fill is a no-op at best,
              and under `center` the 34px reserve for a trailing control
              would narrow a field that has no trailing control beside it.
            */
            inlineSearch
              ? null
              : navIdentityAlign === "center"
                ? cn(
                    "justify-center",
                    trailing && !stacked ? ((bProto?.centerOn ?? "row") === "row" ? "pr-[34px]" : "px-[34px]") : null,
                  )
                : // Spread needs the full width to divide; the trigger does
                  // its own distributing inside it. See NAV_IDENTITY_ALIGNS.
                  null,
          )}
        >
          {inlineSearch ? (
            inlineSearch
          ) : canSwitch ? (
            <WorkspaceTrigger
              account={account}
              logoSrc={logoSrc}
              logoAlt={logoAlt}
              open={switcherOpen}
              onToggle={onToggleSwitcher}
              agency={agency}
              mark={mark}
              markAccount={agencyMark}
              spread={navIdentityAlign === "between"}
              barMark={barMark ? "slide" : "fade"}
              collapseDisabled={collapseDisabled}
              {...(onToggleCollapsed ? { onToggleCollapsed } : {})}
            />
          ) : (
            <span className="flex min-h-[30px] min-w-0 items-center gap-[7px] has-[.wm-stack]:flex-1">
              {onToggleCollapsed && mark ? (
                wordmark ? (
                  /*
                    A wide logo takes the whole header row.
                    
                    The split header makes the square mark its own collapse
                    button and sets the name beside it — but a wide logo already
                    contains the name, and the uploads are two crops of one
                    brand, so showing both put the same glyph on screen twice.
                    The wordmark becomes the button instead. It is a larger
                    target than the 20px disc it replaces, not a smaller one.
                  */
                  <button
                    type="button"
                    {...fadeProps(collapsed)}
                    aria-label="Collapse navigation"
                    aria-disabled={collapseDisabled || undefined}
                    title={collapseDisabled ? COLLAPSE_LOCKED_HINT : logoAlt}
                    onClick={collapseDisabled ? undefined : onToggleCollapsed}
                    className="motion-tap -mx-[4px] flex min-w-0 items-center rounded-[7px] px-[4px] py-[2px] hover:bg-nav-hover active:scale-[0.98] has-[.wm-stack]:flex-1"
                  >
                    {/*
                      Height-bound, width free, capped at 168px.
                      
                      Production proposes 350×180 for this asset, which is a
                      1.94:1 box — bound to a 22px row that comes out ~43px
                      wide, far too small to read. Real agency wordmarks are
                      nearer 4:1 or 5:1 and land around 100px, which is the case
                      this is tuned for. Worth raising: the 350×180 guidance
                      suits a login screen, not a nav row, and an agency that
                      follows it literally will not like the result.
                    */}
                    {subShows === "both" || agencyFallback ? (
                      <WordmarkWithName src={wordmark} name={account.name} />
                    ) : (
                      <Wordmark src={wordmark} alt={account.name} />
                    )}
                  </button>
                ) : (
                <>
                  <button
                    type="button"
                    {...(barMark
                      ? {
                          "data-nav-slide": "mark",
                          "data-bar-avatar": "",
                          ...(collapsed ? { inert: true } : {}),
                        }
                      : fadeProps(collapsed))}
                    aria-label="Collapse navigation"
                    aria-disabled={collapseDisabled || undefined}
                    title={collapseDisabled ? COLLAPSE_LOCKED_HINT : "Collapse navigation"}
                    onClick={collapseDisabled ? undefined : onToggleCollapsed}
                    className={cn(
                      "motion-tap -m-[3px] flex shrink-0 items-center justify-center rounded-full p-[3px]",
                      collapseDisabled
                        ? "cursor-not-allowed"
                        : "hover:bg-nav-hover active:scale-95",
                    )}
                  >
                    <AccountLogo
                      logo={account.logo}
                      src={logoSrc ?? account.logoSrc}
                      size={20}
                      radius={999}
                    />
                  </button>
                  <span {...fadeProps(collapsed)} className="flex min-w-0 has-[.wm-stack]:flex-1">
                    <BrandMark
                      account={account}
                      logoSrc={logoSrc}
                      alt={logoAlt}
                      withMark={false}
                    />
                  </span>
                </>
                )
              ) : (
                <span {...fadeProps(collapsed)} className="flex min-w-0 has-[.wm-stack]:flex-1">
                  <BrandMark
                    account={account}
                    logoSrc={logoSrc}
                    alt={logoAlt}
                    withMark={mark}
                  />
                </span>
              )}
            </span>
          )}
        </div>

        {trailing && !inlineSearch ? (
          <div
            data-hdr-trailing=""
            className={
              navIdentityAlign === "center"
                ? stacked
                  ? // Logo over name: level with the logo row, not the middle of both.
                    "absolute top-[var(--hdr-first-mid,50%)] right-0 -translate-y-1/2 flex items-center gap-[6px]"
                  : "absolute top-1/2 right-0 -translate-y-1/2 flex items-center gap-[6px]"
                : "contents"
            }
          >
            {trailing}
          </div>
        ) : null}
      </div>
    </div>
  );
}
