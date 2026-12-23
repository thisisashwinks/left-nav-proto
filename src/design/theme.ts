/**
 * Theme axes for the prototype.
 *
 * Each axis maps to a data attribute that `src/design/tokens.css` keys off:
 *   accent      -> [data-accent]        on <html>
 *   appTheme    -> [data-app-theme]     on <html>
 *   navTheme    -> [data-nav-theme]     on the nav element
 *   headerTheme -> [data-header-theme]  on the header element
 *
 * `navTheme` is deliberately independent of `appTheme` so the nav can be dark
 * while the rest of the app stays light.
 */

import { ALL_STAGING_FIXES } from "./staging-fixes";
import type {
  ListHeaderVariant,
  RecordHeaderVariant,
  BuilderCanvas,
  BuilderControls,
  BuilderExit,
  PanelHeaderVariant,
  DeepHeaderVariant,
} from "@/components/page/header-variants";

/**
 * How a list page draws its views, search, filters, sort and columns.
 *
 * `page` is whatever each page built for itself — the default, and the thing
 * the others are compared against. Every other value hands the whole band to
 * the shared ListToolbar, which draws the same controls one way everywhere,
 * so a variant is judged on every list page at once rather than on the one
 * page someone happened to mock it on.
 */
export const LIST_TOOLBARS = [
  "page",
  "one-row",
  "view-dropdown",
  "pills",
  "side-views",
  "filter-bar",
  "view-menu",
] as const;
export type ListToolbarVariant = (typeof LIST_TOOLBARS)[number];
export const LIST_TOOLBAR_LABELS: Record<ListToolbarVariant, string> = {
  page: "Page default",
  "one-row": "Tabs and filters in one row",
  "view-dropdown": "Views in a dropdown",
  pills: "Views as pills",
  "side-views": "Views in a side list",
  "filter-bar": "One filter bar",
  "view-menu": "Tabs and a View menu",
};

/** Icons on every crumb, or only the Home glyph. */
export type CrumbIcons = "all" | "home";
export const CRUMB_ICONS: readonly CrumbIcons[] = ["all", "home"];
export const CRUMB_ICON_LABELS: Record<CrumbIcons, string> = {
  all: "Every level",
  home: "Home only",
};

/** What a record's crumb calls itself. */
export type RecordCrumbLabel = "name" | "generic";
export const RECORD_CRUMB_LABELS: readonly RecordCrumbLabel[] = [
  "name",
  "generic",
];
export const RECORD_CRUMB_LABEL_LABELS: Record<RecordCrumbLabel, string> = {
  name: "The record's name",
  generic: "What kind of thing it is",
};

/**
 * Where a record's back control sits.
 *
 * Three places, not a boolean, because each one is a different claim about
 * what the exit IS. `recordBackButton` still decides whether there is one at
 * all; this decides where, and the two together are the whole question.
 */
export type RecordBackPlace = "crumb" | "header" | "inline";
export const RECORD_BACK_PLACES: readonly RecordBackPlace[] = [
  "crumb",
  "header",
  "inline",
];
export const RECORD_BACK_PLACE_LABELS: Record<RecordBackPlace, string> = {
  crumb: "In the breadcrumb",
  header: "In the page header",
  inline: "In the canvas",
};

/**
 * Where the product search sits.
 *
 * The problem it answers, Nov 16: people cannot find where a product moved to
 * in the new navigation. ⌘K exists and does not help — it is in the top bar,
 * far right, away from the thing being searched, and nothing about it says it
 * knows the sidebar. So the question is not whether to have a search but
 * where to put one people will actually see.
 *
 *  launchpad  Above the Launchpad card.
 *  recents    Above the Recents block.
 *  products   Above the product list — nearest the rows it filters.
 *  logo       Under the logo, at the head of the column. Standing, and the
 *             first thing in the sidebar, which is where a reader who has
 *             lost something looks first.
 *  toggle     A glyph beside the collapse control. Click it and the field
 *             drops in and the column becomes the search: rows out, recent
 *             searches in. Costs no standing space, at the price of being
 *             a thing you have to find once.
 *  off        No search in the column. The All products tab keeps its own
 *             either way — that one is the panel's, not the sidebar's.
 *
 * The first three are positions among the tree's own blocks and only mean
 * something in that arrangement. `logo` and `toggle` are positions in the
 * COLUMN, so they stand in any arrangement — which is the point, since the
 * people losing products are not all on the tree.
 */
export type TreeSearchPlace =
  | "launchpad"
  | "recents"
  | "products"
  | "logo"
  | "toggle"
  | "off";
export const TREE_SEARCH_PLACES: readonly TreeSearchPlace[] = [
  "off",
  "logo",
  "toggle",
  "launchpad",
  "recents",
  "products",
];
export const TREE_SEARCH_PLACE_LABELS: Record<TreeSearchPlace, string> = {
  off: "All products tab only",
  logo: "Under the logo",
  toggle: "Icon beside collapse",
  launchpad: "Above Launchpad",
  recents: "Above Recents",
  products: "Above all products",
};

/**
 * What the summoned field's dismiss control is.
 *
 *  icon    A glyph beside the query's X. Costs no width and says nothing —
 *          two glyphs a few pixels apart, and the reader has to learn which
 *          is which.
 *  cancel  The word, outside the field. Unambiguous against the X, at the
 *          price of a control that is always taking up room.
 *  esc     Nothing drawn but a keycap hint. Honest about the shortcut that
 *          works anyway, and invisible to anyone who does not read hints.
 *
 * Escape closes the field under all three — the axis decides what is DRAWN,
 * never what works.
 */
export const PRODUCT_SEARCH_DISMISSES = ["icon", "cancel", "esc"] as const;
export type ProductSearchDismiss = (typeof PRODUCT_SEARCH_DISMISSES)[number];
export const PRODUCT_SEARCH_DISMISS_LABELS: Record<
  ProductSearchDismiss,
  string
> = {
  icon: "Close icon",
  cancel: "Cancel button",
  esc: "Esc hint",
};

/**
 * How the summoned search arrives — field and list, as one composed move.
 *
 * Reworked Nov 16. The first cut animated the FIELD and left the recent
 * searches to appear under it with no treatment at all, which read as two
 * unrelated events: a control that arrived, and a list that was suddenly
 * there. They are one gesture — the column became a search — so the options
 * here name what BOTH halves do, the way QR_TRANSITIONS names what the menu
 * and the code do.
 *
 *  none      Both at once, no animation.
 *  together  Both fade, on the same clock. The quietest honest version.
 *  grow      The field opens from the glyph's width; the list fades in
 *            behind it, once the field has somewhere to be.
 *  cascade   The field grows and the rows arrive one after another, which
 *            is the only option that says the list has ORDER — the most
 *            recent search first.
 *  slide     Both drop from above, the list a beat later. Reads as a panel
 *            arriving rather than as a control transforming.
 *  blend     Grow, then cascade, then settle. The composed one, and the
 *            default: it is the only arrangement where the icon visibly
 *            becomes the field AND the list reads as a list.
 *
 * Each option is a PAIR — see SEARCH_REVEAL_PARTS. Keeping the pairing here
 * rather than in the component is what stops the two halves being tuned
 * independently into something that no longer looks like one event.
 */
export const SEARCH_REVEALS = [
  "blend",
  "cascade",
  "grow",
  "slide",
  "together",
  "none",
] as const;
export type SearchReveal = (typeof SEARCH_REVEALS)[number];
export const SEARCH_REVEAL_LABELS: Record<SearchReveal, string> = {
  blend: "Grow, cascade, and settle",
  cascade: "Grow, then cascade",
  grow: "Grow from the icon",
  slide: "Slide down",
  together: "Fade in together",
  none: "None",
};

/**
 * How long the dismissal takes, in ms — the lead the field waits plus its own
 * duration, as `motion.css` sets them.
 *
 * Stated here because a timeout in React and an animation in CSS have to
 * agree on one number, and two copies of it drift the first time either is
 * tuned. If the out animation is retimed there, this moves with it.
 */
export const SEARCH_OUT_MS = 250;

/** What each option asks of the field and of the list beneath it. */
export const SEARCH_REVEAL_PARTS: Record<
  SearchReveal,
  { field: "grow" | "slide" | "fade" | "none"; list: "cascade" | "fade" | "slide" | "none" }
> = {
  blend: { field: "grow", list: "cascade" },
  cascade: { field: "grow", list: "cascade" },
  grow: { field: "grow", list: "fade" },
  slide: { field: "slide", list: "slide" },
  together: { field: "fade", list: "fade" },
  none: { field: "none", list: "none" },
};

/**
 * What the nav header's own controls do while the search is up.
 *
 *  clear   Both go. The glyph has become the field below it, and collapse
 *          stands down with it.
 *  toggle  The glyph stays, lit, and presses again to close — a second way
 *          out, beside the field's own.
 *
 * Collapse is disabled under BOTH, and that is not a property of either
 * option: collapsing onto a search has no way back, because the glyph that
 * would reopen the field is not drawn at 64px. The axis decides what the
 * header SHOWS, never what it permits. Ashwin, Nov 16 — the first cut tied
 * the lock to `clear` alone, which left "keep the toggle lit" offering a
 * collapse that would strand you.
 *
 * `clear` by default. The field carries its own dismiss (see
 * PRODUCT_SEARCH_DISMISSES), so nothing is lost by taking the glyph away —
 * there is still exactly one way out, and it is next to the thing it closes.
 */
export const SEARCH_HEADER_ICONS = ["clear", "toggle"] as const;
export type SearchHeaderIcons = (typeof SEARCH_HEADER_ICONS)[number];
export const SEARCH_HEADER_ICON_LABELS: Record<SearchHeaderIcons, string> = {
  /*
   * Named for the SEARCH GLYPH, which is the only thing the axis moves —
   * "Hide both" and "Keep the toggle lit" both described the collapse
   * control too, and it behaves identically either way.
   */
  clear: "Search icon hides",
  toggle: "Search icon stays, lit",
};

/**
 * WHICH ROW the summoned field lands on. Ashwin, Nov 16.
 *
 *  column  Its own row, under the header. The identity stays put and the
 *          field takes the space the first nav rows were using.
 *  header  The header row itself. The account name and its chevron give way
 *          to the field, and the dismiss takes the right edge where the
 *          collapse control was.
 *
 * Only meaningful under `toggle`, because it is the only placement whose
 * field ARRIVES — the standing ones are part of the column's resting layout
 * and have no second row to choose between.
 *
 * The case for `header`: the glyph that summons the field is already in that
 * row, so the field opening in place is the gesture completing where it
 * started rather than something appearing underneath it. It also costs the
 * column no height at all, which is the whole argument for `toggle` over
 * `logo` — under `column` the field still pushes the rows down, just later.
 *
 * The case against, and why `column` stays the default: the header row is
 * the one row that says WHERE YOU ARE, and a search that overwrites it
 * leaves the account unnamed for as long as you are looking. That is a
 * genuine loss on a screen whose whole subject is which account you are in.
 *
 * `header` suppresses the trailing controls entirely while it is up — the
 * field needs the width, and the dismiss beside it is already the way out.
 * See SEARCH_HEADER_ICONS, which consequently has nothing to decide here.
 */
export const SEARCH_ROWS = ["column", "header"] as const;
export type SearchRow = (typeof SEARCH_ROWS)[number];
export const SEARCH_ROW_LABELS: Record<SearchRow, string> = {
  column: "Its own row, below",
  header: "In the header row",
};

/**
 * Searches the field offers before anything is typed.
 *
 * Query STRINGS, not products — the same thing the sub-account search lists,
 * and for the same reason: what you reach for from an empty field is the
 * words you typed last time, which are rarely a product's exact name
 * ("roofing", not "Pinnacle Roofing"). A list of product rows here would be
 * a second All products list, which is what the field exists to replace.
 *
 * Seeded, because a prototype opened fresh has no history and an empty
 * empty-state demonstrates nothing. These are swapped out by real ones as
 * soon as anyone searches.
 */
export const PRODUCT_SEARCH_SEED: readonly string[] = [
  "calendar",
  "invoices",
  "smart lists",
  "workflows",
  "reviews",
];

/**
 * How many past searches the resting field offers.
 *
 * Six: enough that the list is worth reading, short enough that it does not
 * become the column. Mirrors RAIL_SEARCH_RECENT_LIMIT, which answers the
 * same question one surface over.
 */
export const PRODUCT_SEARCH_RECENT_LIMIT = 6;

/** Where the trail begins. */
export type CrumbStart = "group" | "product";
export const CRUMB_STARTS: readonly CrumbStart[] = ["group", "product"];
export const CRUMB_START_LABELS: Record<CrumbStart, string> = {
  group: "The bucket (CRM)",
  product: "The product (Contacts)",
};

/** How a long trail folds. */
export type CrumbCollapse = "off" | "middle" | "deep";
export const CRUMB_COLLAPSES: readonly CrumbCollapse[] = [
  "off",
  "middle",
  "deep",
];
export const CRUMB_COLLAPSE_LABELS: Record<CrumbCollapse, string> = {
  off: "Never",
  middle: "Past four",
  deep: "Home + parent",
};

/** Two views of one collection: a tab strip, or one segmented control. */
export type CalendarViewSwitch = "tabs" | "switcher";
export const CALENDAR_VIEW_SWITCHES: readonly CalendarViewSwitch[] = [
  "tabs",
  "switcher",
];
export const CALENDAR_VIEW_SWITCH_LABELS: Record<CalendarViewSwitch, string> = {
  tabs: "Tabs",
  switcher: "Content switcher",
};

/** Rows of chrome, or islands floating on the canvas. */
export type BuilderChromeStyle = "rows" | "floating";
export const BUILDER_CHROME_STYLES: readonly BuilderChromeStyle[] = [
  "rows",
  "floating",
];
export const BUILDER_CHROME_STYLE_LABELS: Record<BuilderChromeStyle, string> = {
  rows: "Rows",
  floating: "Floating on the canvas",
};

/**
 * What the product tree draws down its left edge.
 *
 * `l2-only` is the fifth and the most opinionated (Ashwin, Sep 30): the
 * PRODUCT is the only level that gets a picture. The group above it is a word
 * — it names a shelf, and shelves have no icons in any filing system — and the
 * pages below it get a hairline guide instead, because what a page needs said
 * about it is which product it belongs to, which is a line's job and not a
 * glyph's. It is `hide-l3` and `rails` and the group's own de-emphasis
 * combined into the one arrangement that uses each of them where it is right,
 * rather than applying one rule uniformly to three levels that are not alike.
 */
export type TreeIcons = "all" | "hide-l3" | "l2-only" | "none" | "rails";
export const TREE_ICONS: readonly TreeIcons[] = [
  "all",
  "hide-l3",
  "l2-only",
  "none",
  "rails",
];
export const TREE_ICON_LABELS: Record<TreeIcons, string> = {
  all: "Every level",
  "hide-l3": "Not on L3",
  "l2-only": "Products only",
  none: "No icons",
  rails: "Guide lines",
};

/**
 * How much the trail's text is worth.
 *
 * 13px is the bar's own reading size, chosen when the trail was chrome sitting
 * beside the utilities. The argument for 15px is the one the emphasis axis
 * makes one step further: a page that has dropped its title has nothing else
 * saying what it is, and 13px is a caption being asked to do a heading's work.
 */
export type CrumbScale = "default" | "large";
export const CRUMB_SCALES: readonly CrumbScale[] = ["default", "large"];
export const CRUMB_SCALE_LABELS: Record<CrumbScale, string> = {
  default: "13px",
  large: "15px",
};
/** Base size in px, which the leaf's own emphasis then builds on. */
export const CRUMB_SCALE_PX: Record<CrumbScale, number> = {
  default: 13,
  large: 15,
};

/**
 * What marks the last crumb out, on top of the semibold it always carries.
 *
 * Two independent means, so all four combinations are reachable: a ground to
 * sit on, and type that outweighs the crumbs behind it. They answer different
 * objections — the chip says "this segment is not like the others", the type
 * says "this is the page's name" — and which one a page needs depends on
 * whether it kept its title.
 */
export type CrumbEmphasis = "off" | "chip" | "type" | "both";
export const CRUMB_EMPHASES: readonly CrumbEmphasis[] = [
  "off",
  "chip",
  "type",
  "both",
];
export const CRUMB_EMPHASIS_LABELS: Record<CrumbEmphasis, string> = {
  off: "Off",
  chip: "Chip",
  type: "Type",
  both: "Both",
};
/** What the leaf adds to `CRUMB_SCALE_PX` under each answer. */
export const CRUMB_EMPHASIS_BUMP_PX = 2;

/**
 * What the trail's LAST segment is.
 *
 * Every value keeps the ancestors and their separators untouched — this axis
 * is only ever about the end of the line, which is the one crumb that names
 * the page you are already on. That is what makes it worth an axis: the leaf
 * is the segment with the weakest claim to being there (you know where you
 * are; you are looking at it) and the strongest claim to being useful (its
 * menu is the fastest way to the sibling you actually want).
 *
 *  full   The word and its caret — "Smart lists ▾". What ships. The leaf
 *         states the page and offers its siblings, and pays a full segment's
 *         width to do it.
 *  caret  The caret alone — "CRM › Contacts › ▾". The switching survives and
 *         the naming goes, on the argument that the page header a few pixels
 *         below says the same word. Worth seeing because it is the cheapest
 *         possible way to keep the move, and because it asks whether a
 *         control with no label is still discoverable.
 *  dots   "⋯", the overflow idiom, doing the same job. Says "there is more
 *         here" without claiming to be a place, which is the honest reading
 *         of a control whose menu holds siblings rather than children — and
 *         it is a mark people already know how to press.
 *  none   No leaf at all. The trail stops at the parent and the page names
 *         itself. The strictest reading of "do not say it twice", and the
 *         only value that gives the move up entirely.
 *  title  No leaf in the trail; the PAGE TITLE grows the caret and the menu
 *         instead. One name on screen and the switching attached to it — the
 *         arrangement the Aug 18 Contacts work argued for, generalised. It
 *         needs a title to attach to, so it falls back to the full word when
 *         the page header has none to give.
 *  none   Nothing at the end of the line, on every page and at every depth.
 *         The trail stops at the parent, the page names itself, and the
 *         sideways move goes with the segment.
 *
 * WHY `none` IS BACK (Sep 30), having left for `crumbDepth` the day before.
 * The two are not the same option and the split was the mistake. `crumbDepth`
 * trims the ARRAY and refuses to cut below two segments — a sound floor for a
 * control about path length, since one word is a label rather than a path.
 * But that floor is exactly what made "no last crumb" unreachable on the
 * pages that most wanted it: a listing page's trail IS two segments, so
 * "Drop the last" silently did nothing there and the option looked broken.
 * This one is about the LEAF, so it has no floor to respect: it drops the end
 * of the line wherever the line ends, which is what was asked for. Keep both
 * — depth shortens a long path, this removes a redundant name.
 */
export type CrumbLeaf = "full" | "caret" | "dots" | "title" | "none";
export const CRUMB_LEAVES: readonly CrumbLeaf[] = [
  "full",
  "caret",
  "dots",
  "title",
  "none",
];
export const CRUMB_LEAF_LABELS: Record<CrumbLeaf, string> = {
  full: "Word and caret",
  caret: "Caret only",
  dots: "Three dots",
  title: "On the page title",
  none: "No last crumb",
};

/**
 * How much of the trail's tail is printed at all.
 *
 * Split out of `crumbLeaf` on Sep 29, which had been answering two questions
 * with one control: how many trailing segments to SHOW, and how to DRAW the
 * one that ends up last. That was fine while the only answer to the first was
 * "all of them or one fewer" — `crumbLeaf: "none"` carried it. Folders broke
 * it: a two-level path makes Automation ▸ Workflows ▸ Sales ▸ Quotes, and
 * Ashwin wanted to stop at Workflows, which is not a way of drawing a leaf.
 *
 *  full      Every segment. The trail states the whole path.
 *  last      Drop the leaf. The page names itself in its own header, and the
 *            trail is the way back rather than a second title.
 *  last-two  Drop the leaf and its parent. On a foldered list that means the
 *            trail stops at the collection — Automation ▸ Workflows — and
 *            everything below it is the canvas's business.
 *
 * Never trims below two segments: see `trimTrail`. A trail cut to one word is
 * not a shorter path, it is a label, and the option that produced it would be
 * indistinguishable from the one that turns the trail off.
 *
 * The bar only. The table's own trail (see `tableCrumb`) always states the
 * whole path, because that one is the file browser's and a browser that hid
 * where you were standing would be useless. Ashwin, Sep 29.
 */
export type CrumbDepth = "full" | "last" | "last-two";
export const CRUMB_DEPTHS: readonly CrumbDepth[] = ["full", "last", "last-two"];
export const CRUMB_DEPTH_LABELS: Record<CrumbDepth, string> = {
  full: "Every crumb",
  last: "Drop the last",
  "last-two": "Drop the last two",
};

/**
 * Trims a finished trail to the chosen depth.
 *
 * Here rather than in the bar because two surfaces draw this array — the app
 * bar and a builder's own row — and a rule applied in one of them is the kind
 * of difference nobody notices until a screenshot of the builder disagrees
 * with the screenshot of the list it was opened from.
 */
export function trimTrail<T>(trail: readonly T[], depth: CrumbDepth): T[] {
  const drop = depth === "last" ? 1 : depth === "last-two" ? 2 : 0;
  // Two is the floor. Below that there is no path left to state.
  const keep = Math.max(2, trail.length - drop);
  return trail.slice(0, Math.min(trail.length, keep));
}

/**
 * Which crumbs carry a dropdown onto their siblings.
 *
 * It was a boolean, and the boolean hid the interesting answer. The argument
 * against switchers is about the ANCESTORS: a rank of carets down a row makes
 * the trail read as a toolbar, and the levels above you are ones the nav can
 * already reach. The argument for them is almost entirely about the LEAF —
 * "which other smart list", "which other page of this product" — a sideways
 * move with no other home, asked at the level you are standing on.
 *
 * Off and on could not separate those, so the option was a trade between two
 * things that do not have to be traded. `leaf` is the arrangement that falls
 * out once you notice: the trail reads as a path, and the one segment whose
 * menu earns its caret keeps it.
 *
 *  all   Every segment switches. The Aug 13 arrangement.
 *  leaf  Only the last. Ancestors are words — still clickable, still walking
 *        you back up (see `crumbTargetFor`), just without menus.
 *  off   None. The trail states where you are and nothing more.
 */
/**
 * What a folder's crumb does to the view crumb already in the trail.
 *
 * Workflows is the first collection with a level BETWEEN the list and the
 * record — Automation ▸ Workflows ▸ Intake ▸ New enquiry — and it arrives on a
 * trail that in L-E is already ending in a scope control. Two answers, both
 * asked for on Sep 28, because both are real arrangements rather than one
 * being a mistake.
 *
 *  replace  The folder IS the scope change, so it takes the slot the view was
 *           holding and the cuts go back to a tab strip inside the folder. One
 *           scope control at a time, and the trail stays the length it was.
 *  beside   Folder then view: Intake ▸ Drafts. The trail grows a level, each
 *           segment switching its own axis. Says more, and is the arrangement
 *           that gets long fastest — which is the thing to look at.
 */
/**
 * Where the table's own path is drawn, if anywhere.
 *
 * A boolean until Sep 29, when the placement turned out to be the interesting
 * part rather than the presence. Inside the card the trail reads as the
 * table's own header — which is what the real screen does, and what makes it
 * feel like a file browser. Above it, the trail belongs to the page and the
 * card stays a plain table; that is the arrangement that survives a card with
 * its own toolbar band, and the one that looks least like a second header.
 *
 *  off     No second trail. The bar is saying the path already.
 *  inside  First band of the card, above the column heads.
 *  above   Its own line between the filter row and the card.
 */
export type TableCrumb = "off" | "inside" | "above";
export const TABLE_CRUMBS: readonly TableCrumb[] = ["off", "inside", "above"];
export const TABLE_CRUMB_LABELS: Record<TableCrumb, string> = {
  off: "Off",
  inside: "Inside the table",
  above: "Above the table",
};

export type FolderCrumb = "replace" | "beside";
export const FOLDER_CRUMBS: readonly FolderCrumb[] = ["replace", "beside"];
export const FOLDER_CRUMB_LABELS: Record<FolderCrumb, string> = {
  replace: "Takes the view's place",
  beside: "Sits before the view",
};

/**
 * Which crumbs carry a dropdown.
 *
 *  all        Every segment, the leaf included. A rank of carets down the
 *             row, which is what makes it read as a toolbar rather than a
 *             path.
 *  ancestors  Every crumb EXCEPT the last. The mirror of `leaf`, and the
 *             reading that follows from the crumb being two controls now
 *             (see `CrumbMenu`): an ancestor is a level you are passing
 *             through, so its siblings are a real sideways move, while the
 *             leaf is the page under your feet and its menu is the one
 *             offering to take you somewhere you did not ask to go. It also
 *             leaves the end of the trail as a plain name, which is what the
 *             page header is already saying.
 *  leaf       Only the last. The ancestors are levels the nav can already
 *             reach, so they go back to being words you click; the leaf's
 *             menu is the sideways move with no other home.
 *  off        Plain text. The trail states where you are and nothing more.
 */
export type CrumbSwitchers = "all" | "ancestors" | "leaf" | "off";
export const CRUMB_SWITCHER_MODES: readonly CrumbSwitchers[] = [
  "all",
  "ancestors",
  "leaf",
  "off",
];
export const CRUMB_SWITCHER_LABELS: Record<CrumbSwitchers, string> = {
  all: "Every crumb",
  ancestors: "All but the last",
  leaf: "Last only",
  off: "None",
};

/**
 * What a crumb does when you press it.
 *
 *  split  The word navigates and the caret opens the siblings — two controls
 *         inside one box, each with its own hover chip. Pressing "Contacts"
 *         lands on Contacts's first page; pressing the arrow beside it lists
 *         the other products. This is the default because it is the one
 *         reading under which a breadcrumb does the job breadcrumbs exist
 *         for: walking back up a path. Under the other, that gesture does
 *         not exist anywhere in the trail.
 *  whole  The whole crumb is the dropdown, word and caret together — what
 *         this shipped with. Nothing in the trail navigates; every press
 *         opens a menu, and you move by choosing from it. The argument for
 *         it is that one crumb is one target, so there is no aiming and no
 *         explaining which half does what; the argument against is that the
 *         trail is then a rank of menus wearing a path's clothes.
 *
 * Kept as an axis rather than settled because the two are genuinely worth
 * demonstrating side by side — Ashwin, Oct 1. The gap between the word and
 * the caret is the same under both, so the only difference a reviewer sees
 * is the behaviour.
 */
export type CrumbTrigger = "split" | "whole";
export const CRUMB_TRIGGERS: readonly CrumbTrigger[] = ["split", "whole"];
export const CRUMB_TRIGGER_LABELS: Record<CrumbTrigger, string> = {
  split: "Word goes, caret opens",
  whole: "Whole crumb opens it",
};

/** What sits between crumbs. */
export type CrumbSeparator = "chevron" | "slash";
export const CRUMB_SEPARATORS: readonly CrumbSeparator[] = ["chevron", "slash"];
/*
 * The mark is in the label, not just the word for it.
 *
 * "Chevron" and "Slash" name the options correctly and are the wrong thing to
 * read in a picker: Ashwin went hunting for the "/" option on Sep 23 and could
 * not see it, because nothing on screen was a "/". Showing the glyph beside
 * its name costs two characters and makes the control answer the question
 * someone actually arrives with.
 */
export const CRUMB_SEPARATOR_LABELS: Record<CrumbSeparator, string> = {
  chevron: "Chevron ›",
  slash: "Slash /",
};

/*
 * The accent, and what the product is by default (Sep 30, Ashwin).
 *
 * `highrise` — HighLevel primary/600, #155eef — is the default now, at every
 * scope. The platform has one colour and wears it everywhere: agency and
 * sub-account, nav, modals, toggles and primary buttons alike. The axis stays
 * because a tenant's own brand is a real thing this prototype has to be able
 * to show; what it no longer decides is what the product looks like when
 * nobody has said otherwise.
 *
 * It was `account`, which followed the current sub-account's logo colour and
 * left the agency deliberately grey — a defensible reading, and the wrong
 * default to review a platform in: half the screens in a walkthrough came out
 * a different colour from the other half for reasons that were about the
 * fixtures rather than about the design.
 */
export const ACCENTS = [
  // Near-black: the round-2 decision — the product's own accent is quiet, and
  // colour is something a brand brings, not something we impose.
  "black",
  // Follows the current sub-account's logo colour; see [data-accent="account"]
  // in tokens.css.
  "account",
  // An arbitrary swatch — theme-provider writes --custom-accent on <html>.
  "custom",
  "highrise",
  "pencil-blue",
  "blue",
  "blue-light",
  "success",
  "warning",
  "error",
] as const;

export type Accent = (typeof ACCENTS)[number];

export const SURFACE_THEMES = ["light", "dark"] as const;

export type SurfaceTheme = (typeof SURFACE_THEMES)[number];

/**
 * The two search treatments explored in the review: a ⌘K takeover, and a panel
 * docked in the nav. Both are built so they can be compared live.
 */
export const SEARCH_MODES = ["spotlight", "flyout"] as const;

export type SearchMode = (typeof SEARCH_MODES)[number];

export const SEARCH_MODE_LABELS: Record<SearchMode, string> = {
  spotlight: "Spotlight (⌘K)",
  flyout: "Nav panel",
};

/**
 * How far the accent reaches into the neutrals — surfaces, borders and text.
 *
 * `off` keeps the design's own neutral ramps verbatim, so the accent only
 * repaints the things that are already accent-coloured. The other two rebuild
 * every neutral at its measured lightness but on the accent's hue, which is
 * what turns a recolour into a whole-workspace theme rather than a button swap.
 */
export const TINTS = ["off", "subtle", "full"] as const;

export type Tint = (typeof TINTS)[number];

export const TINT_LABELS: Record<Tint, string> = {
  off: "Off",
  subtle: "Subtle",
  full: "Full",
};

/**
 * Where the favourites dock puts an icon's name.
 *
 * `under` is what the dock shipped with — the caption tracks the hovered icon,
 * macOS-style. The review flagged two problems with it: the caption moves, and it
 * reads as content appearing under the row. So two alternatives:
 *
 *  center  One caption, fixed inside the band along its bottom edge, whose *text*
 *          changes with the hovered icon. Nothing moves, so nothing can be nudged.
 *  none    No caption at all — the current default. The native tooltip carries
 *          the name instead.
 */
export const DOCK_LABELS = ["under", "center", "none"] as const;

export type DockLabel = (typeof DOCK_LABELS)[number];

export const DOCK_LABEL_LABELS: Record<DockLabel, string> = {
  under: "Under the icon",
  center: "Centred, fixed",
  none: "None",
};

/**
 * Which dark the dark nav is.
 *
 * The shipped one is a true neutral — #0f0f12, black with the colour taken
 * out — which is honest and, on a 272px column standing next to a white
 * canvas all day, reads as a hole rather than as a surface. Most products that
 * ship a dark chrome do not use black for exactly this reason: a trace of blue
 * gives the eye something to focus on and keeps the edge between chrome and
 * page from looking like a cut.
 *
 *  navy  #0F1828 and a ramp derived from it. Enough hue to read as a colour
 *        and little enough not to read as branded — the accent is the tenant's
 *        and the chrome must not compete with it.
 *  ink   The neutral as it ships, unchanged to the byte, so the two can be
 *        compared rather than remembered.
 *
 * Only the nav's own surfaces move. The AI palette, the accent ramps and the
 * page keep their own definitions: this is the colour of one piece of chrome,
 * not a second theme.
 */
export const NAV_DARK_TONES = ["navy", "ink"] as const;

export type NavDarkTone = (typeof NAV_DARK_TONES)[number];

export const NAV_DARK_TONE_LABELS: Record<NavDarkTone, string> = {
  navy: "Navy",
  ink: "Neutral",
};

/**
 * Below this viewport width the nav starts collapsed.
 *
 * Measured, not guessed: on a tablet in portrait the viewport is 834px wide, where
 * the 272px nav is 33% of the screen and leaves a 562px canvas. The review flagged
 * tablets without saying what should happen; giving the canvas back is the obvious
 * answer, and 900px sits above the tablet and below any laptop.
 */
export const AUTO_COLLAPSE_WIDTH = 900;

/**
 * How many inline recent rows the nav carries.
 *
 * The 04 Aug review's objection: pinned and recents overlap, and both eat the
 * default menu's real estate. Pinned should show everything pinned; recents need
 * two or three to be worth having; and the two together crowd the product list.
 *
 * `adaptive` is the middle ground the group landed on — recents give way as pins
 * accumulate, because a user who has curated pins has already told you what they
 * reach for. The other two are the endpoints, for comparison.
 *
 * `fixed-three` is the default, and deliberately: the account ships with five pins,
 * so adaptive would open on a single recent row and the designed block — three
 * destinations and a More row — would never be what anyone saw first.
 */
export const RECENTS_MODES = [
  "adaptive",
  "flyout-only",
  "fixed-three",
  "merged",
] as const;

export type RecentsMode = (typeof RECENTS_MODES)[number];

export const RECENTS_MODE_LABELS: Record<RecentsMode, string> = {
  adaptive: "Adaptive",
  "flyout-only": "Flyout only",
  "fixed-three": "Always three",
  merged: "Merged with pinned",
};

/**
 * How far "recently visited" reaches, from the whole product down to nothing.
 *
 * The question behind it (Ashwin, Nov 24): is a history list worth the rows at
 * all, when pinning exists? Recents answer "take me back to where I was" and
 * pins answer "keep this where I can reach it", and the second is the only one
 * the reader controls — so a nav that offers both is asking everyone to learn
 * two mechanisms for one job, and giving the louder half of the column to the
 * one nobody asked for.
 *
 *  nav        What ships today: the nav block carries pins AND history, the
 *             panel opens on Recently visited, and the flyouts keep their
 *             recent rows. The baseline to compare against.
 *  elsewhere  The nav block becomes Pinned, and nothing else moves. History
 *             is still there for the reader who wants it — one click away in
 *             the panel — it just stops occupying the column by default. The
 *             conservative version of the change, and the one worth shipping
 *             if the answer turns out to be "mostly yes".
 *  none       "Recents removed entirely", read literally. No history block, no
 *             Recently visited tab, no recent rows anywhere: pins are the only
 *             shortcut the product has. The honest end of the axis — if the
 *             reader never misses it here, the feature was carrying no weight.
 *
 * `none` is the default (Nov 24), with `navRecentsStart: "starter"` beside it:
 * the prototype opens on the arrangement being proposed, and `nav` is one
 * click away for anyone who wants to see what it replaced.
 */
export const RECENTS_REACHES = ["nav", "elsewhere", "none"] as const;

export type RecentsReach = (typeof RECENTS_REACHES)[number];

export const RECENTS_REACH_LABELS: Record<RecentsReach, string> = {
  nav: "Nav, panel, and flyouts",
  elsewhere: "Panel and flyouts only",
  none: "Removed everywhere",
};

/*
 * ---------------------------------------------------------------------------
 * Merged recents — the Cloudflare arrangement
 * ---------------------------------------------------------------------------
 *
 * The 04 Aug objection, answered a fourth way: instead of rationing the space
 * between two blocks, there is only one block. Pins sit at the top of Recents
 * and recently visited places follow them — so pinning becomes "keep this at the
 * top of the list I already read" rather than "put this in a second list
 * somewhere else". Cloudflare ships exactly this, and it is the reason a pinned
 * bar and a recents block stop competing for the same 200 vertical pixels.
 *
 * Everything below is an axis of that arrangement rather than a setting we would
 * ship. The merge raises about six questions with no obvious answer, and the
 * only honest way to choose is to look at all of them on screen.
 */

/**
 * How completely the pinned capsule goes away in merged mode.
 *
 *  capsule-off  No floating capsule in the expanded nav, but the collapsed rail
 *               keeps its pinned icons — an icon rail has no room for a titled
 *               list, and pins are the only rows worth an unlabelled glyph.
 *  everywhere   The rail loses them too, and gets a single Recent glyph. The
 *               purest reading of "one list", at the cost of pinning being
 *               invisible whenever the nav is collapsed.
 *  both         Capsule AND merged block, so the two can be compared side by
 *               side. Deliberately the duplication the review objected to — it
 *               is here to be looked at, not to be shipped.
 */
export const MERGED_PIN_SCOPES = ["capsule-off", "everywhere", "both"] as const;

export type MergedPinScope = (typeof MERGED_PIN_SCOPES)[number];

export const MERGED_PIN_SCOPE_LABELS: Record<MergedPinScope, string> = {
  "capsule-off": "Capsule off, rail keeps pins",
  everywhere: "Gone everywhere",
  both: "Keep both",
};

/**
 * How a pinned row is told apart from a recently visited one.
 *
 *  glyph     A filled pin trails the row, and a hairline closes the pinned run.
 *            One list, with the ordering rule made legible.
 *  sublabel  Small-caps PINNED and RECENT headings. Unambiguous, and arguably
 *            re-creates the two blocks the merge was supposed to remove.
 *  none      Nothing. Truly one list — and no way to explain why the order is
 *            stable for some rows and not others.
 */
export const MERGED_PIN_MARKS = ["glyph", "sublabel", "none"] as const;

export type MergedPinMark = (typeof MERGED_PIN_MARKS)[number];

export const MERGED_PIN_MARK_LABELS: Record<MergedPinMark, string> = {
  glyph: "Pin glyph + rule",
  sublabel: "Pinned / Recent headings",
  none: "Nothing",
};

/**
 * What happens past the visible row budget.
 *
 *  expand   "Show N more" opens the rest in place, with the full history still
 *           one click further on. Cheap for a short list, and the list does not
 *           vanish when the pointer leaves.
 *  flyout   A More row opens the existing Recent panel, grouped by day.
 *  cap      Nothing. The block is exactly its budget and the tail falls off,
 *           which makes over-pinning a visible cost.
 */
export const MERGED_OVERFLOWS = ["expand", "flyout", "cap"] as const;

export type MergedOverflow = (typeof MERGED_OVERFLOWS)[number];

export const MERGED_OVERFLOW_LABELS: Record<MergedOverflow, string> = {
  expand: "Expand in place",
  flyout: "More opens the panel",
  cap: "Hard cap",
};

/**
 * Whether a row names its place in the tree underneath itself.
 *
 * The screenshot's distinguishing feature: "Argo Smart Routing" over
 * "content-mobbin.xyz / Traffic". It is what makes a merged list survive pinned
 * L3s, whose names collide constantly — three products have a Settings. It also
 * roughly doubles row height, so it trades legibility for count, which is the
 * whole reason it is a switch and not a decision.
 */
export const MERGED_ROW_DETAILS = ["name", "breadcrumb"] as const;

export type MergedRowDetail = (typeof MERGED_ROW_DETAILS)[number];

export const MERGED_ROW_DETAIL_LABELS: Record<MergedRowDetail, string> = {
  name: "Name only",
  breadcrumb: "Name + breadcrumb",
};

/**
 * What the merged block is called.
 *
 * The merge's sharpest edge case, and the one a name can dissolve: you can pin
 * a page you have never opened, and it lands in a block headed RECENT. The
 * heading is then simply false, and no amount of ordering or marking fixes a
 * false heading.
 *
 * `recents` is Cloudflare's own answer — they get away with it because their
 * pins are shallow and usually recent anyway. `quick-access` is Drive's, and it
 * is the honest one: curated things and recent things are both quick access, so
 * the block can hold either without the label lying and without needing to
 * explain the ordering rule. `shortcuts` says the same thing in a shorter word
 * and gives up the "recent" idea entirely.
 */
export const MERGED_HEADINGS = [
  "recents",
  "quick-access",
  "shortcuts",
] as const;

export type MergedHeading = (typeof MERGED_HEADINGS)[number];

export const MERGED_HEADING_LABELS: Record<MergedHeading, string> = {
  recents: "Recents",
  "quick-access": "Quick access",
  shortcuts: "Shortcuts",
};

/**
 * What "recent" means in the agency nav.
 *
 * The one place the merge does not simply port across. A sub-account's Recent
 * names places; the agency's names ACCOUNTS — the clients you last had open —
 * and the agency's pins name places again (Prospecting, Snapshots, rollup
 * reporting). So merging pins into the agency's Recent asks a question the
 * sub-account never had to answer: which of the two units is the list made of.
 *
 *  places    Pins and recently visited agency areas, and nothing else: the
 *            clients are the account rail's, which is a whole column devoted to
 *            them. A Recent accounts block under this list used to hold them
 *            too — the same handful of names twice on one screen, in two
 *            treatments, one of which was the thing designed for the job.
 *  accounts  Pins and recently visited accounts in one list. Closest to what
 *            the agency nav shows today, and the version where a pinned page
 *            and a client sit a row apart.
 *  both      Pins, then places, then accounts. Everything reachable in one
 *            list, and three runs deep — worth seeing before ruling out.
 */
export const MERGED_AGENCY_RECENTS = ["places", "accounts", "both"] as const;

export type MergedAgencyRecents = (typeof MERGED_AGENCY_RECENTS)[number];

export const MERGED_AGENCY_RECENTS_LABELS: Record<MergedAgencyRecents, string> =
  {
    places: "Agency areas",
    accounts: "Accounts",
    both: "Areas + accounts",
  };

/**
 * Which end of the pinned run a new pin lands on.
 *
 *  newest    Prepended, so the row you just pinned is the first thing under the
 *            heading. The merge loses the capsule's "it flew over there"
 *            feedback, and this is the cheapest way to give it back.
 *  arranged  Pin order as stored, which is what the launcher lets you drag. One
 *            order everywhere, at the cost of a new pin appearing several rows
 *            down — sometimes below the fold, where View all reaches it.
 *
 * `arranged` is the default (Aug 28). `newest` gave the pin useful feedback but
 * paid for it by reordering the block around the row you just acted on: with a
 * hard cap, pinning the fourth row moved it to the first and pushed the last
 * one out of sight. Two rows you did not touch moved, which reads as the nav
 * rearranging itself rather than as a pin landing.
 */
export const MERGED_PIN_ORDERS = ["newest", "arranged"] as const;

export type MergedPinOrder = (typeof MERGED_PIN_ORDERS)[number];

export const MERGED_PIN_ORDER_LABELS: Record<MergedPinOrder, string> = {
  newest: "Newest pin first",
  arranged: "As arranged",
};

/**
 * What a sub-account's Recents and pins hold before anyone has used it.
 *
 *  fresh   The first login. Nothing pinned, and Recents is one row: the
 *          account's home, Dashboard. Both grow from there as the reader
 *          visits and pins, which is the only honest way to see whether the
 *          list earns its place.
 *  seeded  The demo state this prototype was built on: each account's seeded
 *          pins and a Recents that lists every product it has. Good for
 *          looking at a full list, and nothing like a real first day.
 *
 *  starter The account ships with three pins and no history: Contacts,
 *          Calendars, and Conversations — the three places a new sub-account
 *          actually opens in its first week. Pairs with
 *          `recentsReach: "elsewhere"` or `"none"`, where `fresh` would open
 *          on an empty column and show nothing of the Pinned block at all.
 *          Still no recents beyond the home row: the pins are a starting
 *          point, not a claimed history.
 *
 * `starter` is the default (Nov 24), because the shipped reach is `none`: on
 * `fresh` there are no pins and no history, so the Pinned block — the whole
 * point of that arrangement — would not be on screen at all until somebody
 * pinned something.
 *
 * `fresh` was the default from Oct 28 until then, and its reasoning still
 * holds for the comparison. A seeded list answered "what does the list
 * look like when it is full" on every account at once, including ones nobody
 * had ever opened — so the nav claimed a history the user did not have. There
 * are no pre-pins and no recents beyond the home row. Ashwin, Oct 28.
 */
export const NAV_RECENTS_STARTS = ["fresh", "starter", "seeded"] as const;

export type NavRecentsStart = (typeof NAV_RECENTS_STARTS)[number];

export const NAV_RECENTS_START_LABELS: Record<NavRecentsStart, string> = {
  fresh: "First login: 1 recent, no pins",
  starter: "Starter pins: Contacts, Calendars, Conversations",
  seeded: "Seeded recents and pins",
};

/**
 * Where the favourites dock sits in the nav.
 *
 * `top` is the design: directly under the logo, the first thing you see. `bottom`
 * pins it to the nav's last edge instead — a thumb-rail, always in the same place
 * regardless of how far the product list has scrolled, and out of the way of the
 * cluster of standing entry points at the top.
 *
 * Worth testing because the two answer different questions. At the top the dock is
 * a statement of what matters; at the bottom it is a tool you reach for.
 */
export const DOCK_POSITIONS = ["top", "bottom"] as const;

export type DockPosition = (typeof DOCK_POSITIONS)[number];

export const DOCK_POSITION_LABELS: Record<DockPosition, string> = {
  top: "Under the logo",
  bottom: "Nav bottom edge",
};

/**
 * Where the companion apps are handed to you.
 *
 * One modal whichever way in you take — the komoot-style Get the app sheet —
 * and four places to reach it from. They are not the same offer:
 *
 *  flyout  One L1 row, "Download apps", opening a panel with the two
 *          platforms in it. The default: it spends one row rather than two on
 *          something done once, says what the thing IS before asking which
 *          flavour you want, and puts the choice where a row is free.
 *  header  Two glyphs in the app bar, left of the phone. Standing and visible,
 *          which is the point: an app nobody installs is an app nobody knew
 *          about, and the bar is the one strip of chrome every screen shows.
 *          The cost is two more glyphs in a row that is already six wide.
 *  menu    Two rows in the avatar menu, where production put them. Discreet and
 *          conventional — and behind a menu most users open once, to sign out.
 *  nav     Two rows in the sidebar, beside Settings. Reads as part of the
 *          product rather than as an ad for it, at the price of two nav rows
 *          and of one offer looking like two products.
 *
 * Exclusive, all four. The offer duplicated across two surfaces is the
 * duplication the review keeps objecting to everywhere else.
 */
/**
 * Whether an L3 row is arrangeable the way an L2 row is.
 *
 * Off, a child's menu holds one verb: change its icon. The reasoning was that
 * an L3 belongs to a PRODUCT rather than to the account's tree — Inbox is part
 * of Conversations the way a tab is part of a page — so filing it, reordering
 * it or taking it out were moves the nav did not have.
 *
 * On, the tree is the account's all the way down. A child reorders inside its
 * parent, files into a category, leaves for the top level and can be taken out
 * of the nav, which is every verb a product row has. Rename is the one that
 * stays absent, and for the same reason it is absent on L2: the name is the
 * platform's, and the row is a pointer at a page rather than a thing the
 * account owns.
 *
 * On by default, Oct 9: if the promise is that an agency arranges its own nav,
 * stopping at the second rung is an arbitrary place to stop — and the rung
 * below is where most of the rows are.
 */
export const L3_ARRANGE_DEFAULT = true;

/**
 * How the nav's add menu offers the third level.
 *
 * WHAT THE THIRD LEVEL IS CALLED. The catalogue calls them children, the
 * resolvers call them places, and neither is a word to put in front of an
 * admin. They are PAGES: a screen inside a product that you navigate to and
 * land on — Inbox, Smart lists, Tags. "Feature" describes what the platform
 * sold, which is a billing fact rather than a destination, and "sub-product"
 * names a thing by what it is under rather than by what it is. A nav is a
 * list of places, and the smallest place it can hold is a page.
 *
 *  deep      One entry, three levels. "Add a product" opens the catalogue and
 *            each product carries its pages, so a page is found where you
 *            would look for it — inside the product it belongs to. No new
 *            vocabulary at all, which is the argument for it: the menu never
 *            has to teach the word "page" because nobody has to choose a
 *            level before they start looking.
 *  separate  A third entry, "Add a page", beside New category and Add a
 *            product. Says plainly that the nav holds three kinds of thing,
 *            and gets a reader who knows they want Inbox there in two clicks
 *            rather than three. The cost is a menu that asks you to classify
 *            what you want before you look for it — and the whole difficulty
 *            here is that an admin does not always know whether the thing in
 *            their head is a product or a page.
 *  flat      One list of everything, each row carrying its trail: "CRM ›
 *            Conversations › Inbox". No levels to choose and no tree to walk,
 *            which makes it the fastest to SEARCH and the worst to browse —
 *            two hundred rows where the tree showed twelve.
 *
 * An axis because the right answer depends on whether an admin arrives
 * knowing what they want, and the prototype is how to find that out.
 */
export const ADD_MENU_SHAPES = ["deep", "separate", "flat"] as const;

export type AddMenuShape = (typeof ADD_MENU_SHAPES)[number];

export const ADD_MENU_SHAPE_LABELS: Record<AddMenuShape, string> = {
  deep: "Inside the product",
  separate: "Its own entry",
  flat: "One flat list",
};

export const GET_APP_PLACEMENTS = ["flyout", "header", "menu", "nav"] as const;

export type GetAppPlacement = (typeof GET_APP_PLACEMENTS)[number];

export const GET_APP_PLACEMENT_LABELS: Record<GetAppPlacement, string> = {
  flyout: "Sidebar flyout",
  header: "App bar",
  menu: "Avatar menu",
  nav: "Sidebar rows",
};

/**
 * Whether the agency's entry point offers search as well as Ask AI.
 *
 * The merged pill was built for a sub-account, where search has a corpus worth
 * searching — ninety products, their pages, the account's own links. The agency
 * nav is thirteen buckets and a client list, and the client list already has a
 * search field of its own in the directory. So the pill up there was offering a
 * second, worse way into a set small enough to read.
 *
 * Off, the pill keeps the orb and the label and drops the magnifier and the
 * keycap — one control that does one thing. On, the agency gets the same merged
 * pill a sub-account has, which is where this goes if the agency surface ever
 * grows a corpus.
 *
 * The sub-account is untouched either way; this axis only ever reads at agency
 * scope.
 */
/*
 * On, at Ashwin's ask (Nov 26, 2026): the agency gets ⌘K search under the
 * logo too, in the same place as a sub-account, and follows the same
 * search controls ("Search sits", corners, quick actions beside it).
 */
export const AGENCY_SEARCH_DEFAULT = true;

/**
 * Whether the agency nav header draws the agency logo, when the account rail
 * beside it is already drawing the same logo.
 *
 * At agency scope the mark appears twice within 60px: once on the account
 * rail's plate, where it is the cap of the client column, and again in the nav
 * header beside the agency's name. Both are correct on their own terms — the
 * rail is saying "this is whose accounts these are" and the header is saying
 * "this is the workspace you are in" — but they are the same glyph at almost
 * the same size, and the second one teaches nothing the first did not.
 *
 * Off, the header keeps the NAME and drops the disc. The name is the half that
 * was carrying the information: the rail's mark is unlabelled, so the pair
 * together read as one identity stated once, in two halves, rather than twice.
 *
 * Only ever read at agency scope. A sub-account has no rail above it repeating
 * anything, so its header mark is the only one there is and the axis leaves it
 * alone. Collapsed, the same rule applies to the rail-width mark, which has an
 * Expand button directly beneath it doing the job it would lose.
 *
 * Off by default since Sep 30: one identity stated once.
 */
export const AGENCY_NAV_MARK_DEFAULT = false;

/**
 * The same question one scope down, and it only became a question on Sep 30.
 *
 * `AGENCY_NAV_MARK_DEFAULT` above says a sub-account is left alone because
 * "nothing above them repeats anything". That was true while the rail was the
 * agency's. It is not true for a member of several accounts: `memberRail`
 * gives that person the same 56px column, their own account's tile is on it,
 * and the nav header beside it draws the same logo again — the identical
 * within-60px repetition the agency axis exists to remove.
 *
 * Read ONLY while that rail is up. A member of one account has no rail, so
 * their header mark is the only identity on screen and hiding it would leave
 * the nav anonymous — which is the whole reason this is a separate axis rather
 * than `agencyNavMark` widened to both scopes.
 *
 * Off by default, matching the agency: one identity stated once.
 */
export const SUB_ACCOUNT_NAV_MARK_DEFAULT = false;

/**
 * The agency's own plate above the account dropdown, in the dropdown model.
 *
 * Only has anything to say while the rail is down. The rail states two things
 * at once — which agency you are under, and which account you are in — and the
 * header dropdown only states the second. So turning the rail off does not
 * just move the switcher, it drops the agency from the screen entirely, and a
 * white-labelled nav that never names the agency is a different proposition
 * from one that names it in a 56px column.
 *
 * This is the row that puts it back: the agency mark and name, above the
 * account trigger rather than beside it, so the two identities stay in the
 * order the rail had them — agency over account — instead of competing for
 * the same line.
 *
 * Off by default. The dropdown model's whole argument is that one nav column
 * is enough, and an agency plate is the first thing that argument has to
 * survive without; a reviewer who wants it back can say so.
 */
export const HEADER_AGENCY_PLATE_DEFAULT = false;

/**
 * WHERE the agency shows up once the rail is down, if at all.
 *
 * Three answers to one question, and they are different bets rather than
 * styling variants:
 *
 *   `off`     the nav names the account and nothing else. The dropdown
 *             model's own argument — one column is enough — and the first
 *             thing that argument has to survive without.
 *   `above`   a row of its own over the account trigger: agency mark AND
 *             name, divided from it. The rail's order kept, and the only
 *             option that actually states who the agency IS.
 *   `beside`  the mark alone, in the trigger's own logo slot. Cheapest in
 *             height — it costs no row at all — but it is a logo with no
 *             name beside it, so it reads as branding rather than as a
 *             place you can go. It also takes the slot the sub-account's
 *             own logo would use, which is the trade: one mark in that
 *             position, and this says which.
 *
 * Off by default; see HEADER_AGENCY_PLATE_DEFAULT for that argument.
 */
export const HEADER_AGENCY_MARKS = ["off", "above", "beside"] as const;

export type HeaderAgencyMark = (typeof HEADER_AGENCY_MARKS)[number];

export const HEADER_AGENCY_MARK_LABELS: Record<HeaderAgencyMark, string> = {
  off: "Off",
  above: "Above the name",
  beside: "Beside the name",
};

/**
 * Which agency brand the plate wears, under `above`.
 *
 * Four sample agencies rather than one, because the plate's whole job is to
 * carry a tenant's artwork and a single specimen cannot show what that does
 * to the row. These differ in the ways that actually bite: a dark lockup
 * against a light nav, a tall illustrative mark against a flat typographic
 * one, a wide name against a short one. If the row survives all four it will
 * survive an upload.
 *
 * The assets live in /public as `agency-wordmark-*.svg` and are stand-ins —
 * swap the files, keep the names, and nothing here needs to change.
 */
export const AGENCY_WORDMARKS = [
  "default",
  "myna",
  "scale",
  "yourlogo",
  "reimer",
] as const;

export type AgencyWordmark = (typeof AGENCY_WORDMARKS)[number];

export const AGENCY_WORDMARK_LABELS: Record<AgencyWordmark, string> = {
  default: "Default",
  myna: "Myna Marketing",
  scale: "Scale Systems",
  yourlogo: "Your Logo",
  reimer: "Michael Reimer",
};

/**
 * `default` has no file: it draws the agency's OWN mark and name, the way the
 * rail's plate does, rather than an uploaded lockup. It is the first option
 * and the default one because it is the state every agency is in before it
 * uploads anything — the other four are what happens AFTER a tenant brands
 * the nav, and a prototype that opens on someone else's logo is showing the
 * exception as the rule.
 */
export const AGENCY_WORDMARK_SRC: Record<AgencyWordmark, string | null> = {
  default: null,
  myna: "/agency-wordmark-myna.svg",
  scale: "/agency-wordmark-scale.svg",
  yourlogo: "/agency-wordmark-yourlogo.svg",
  reimer: "/agency-wordmark-reimer.svg",
};

/**
 * Where the agency's artwork sits across the nav's width.
 *
 * `left` lines it up with everything below it — the account trigger, the
 * rows, the section labels all start on one edge, and a logo that joins that
 * column reads as part of the nav.
 *
 * `center` treats the plate as a masthead instead: the artwork owns the full
 * width and the list begins under it. That is how most white-labelled
 * products place a tenant's logo, and with a wide lockup it is the only
 * placement that does not leave a ragged gap on the right. The cost is that
 * nothing else in the column is centred, so it reads as a band rather than a
 * row — which is either the point or the objection, depending on the brand.
 *
 * `left` by default: it is the one that agrees with the rest of the nav.
 */
/**
 * How tall the agency's artwork is drawn in the plate.
 *
 * 32 rather than the 22 this started at. 22 was borrowed from the account
 * wordmark one row below, which is the wrong reference: that row has a name
 * in text beside it doing half the work, where the plate is artwork alone and
 * has to carry the agency on its own. At 22 an uploaded lockup read as a
 * caption over the nav rather than as the brand on it.
 *
 * A range rather than a fixed value because the right answer is a property of
 * the ARTWORK, not of the layout — a flat typographic lockup reads fine small
 * and an illustrative one needs the height — and these assets are uploads, so
 * the prototype cannot know in advance which it has.
 *
 * Height-bound with the width free throughout, so this is the one dimension
 * worth exposing.
 */
/**
 * Whether the DEFAULT agency brand sets its name beside the mark.
 *
 * Only meaningful for `default`: the four uploaded lockups already contain
 * the agency's name as artwork, so a text label beside one would set it
 * twice — the mistake BrandMark's wide-logo rung exists to avoid. The
 * default brand is a bare disc, which says nothing on its own, so there the
 * question is real.
 *
 * On by default. A 32px disc at the top of a nav column, with no word
 * attached, is an ornament — the reader has to already know whose mark it is
 * for it to mean anything, and the whole job of this row is to tell them.
 * Off is for the case where the mark IS the brand and everyone knows it.
 */
/**
 * The nav's own left inset, once no rail is holding it off the window edge.
 *
 * With the account rail up, the nav never touches the window: the 56px strip
 * is its left margin, and nothing had to say so. Take the rail away and the
 * nav column sits flush against the screen edge, which reads as the browser
 * clipping it rather than as a deliberate edge — the card has a radius and a
 * shadow on three sides and nothing on the fourth.
 *
 * 4 is enough to show the edge is intentional without opening a gap that
 * looks like a missing rail. A range, because that judgement depends on the
 * plane colour behind it, which is itself an axis.
 *
 * Only applied in the dropdown model; with a rail up it would push the nav
 * off its own strip.
 */
export const NAV_LEFT_INSET_DEFAULT = 4;
export const NAV_LEFT_INSET_MIN = 0;
export const NAV_LEFT_INSET_MAX = 24;

export const AGENCY_PLATE_NAME_DEFAULT = true;

export const AGENCY_PLATE_SIZE_DEFAULT = 32;
export const AGENCY_PLATE_SIZE_MIN = 16;
export const AGENCY_PLATE_SIZE_MAX = 56;

/**
 * Where the sub-account trigger sits across the column.
 *
 * The same question the agency plate answers, asked of the row below it —
 * and worth asking separately, because the two rows are not the same kind of
 * thing. The plate is artwork and centres like a masthead; this row is a
 * CONTROL, with a name and a chevron that say "press me", and a control
 * floating in the middle of a column is harder to aim at than one on the
 * edge every other row starts on.
 *
 * `left` by default for that reason. Centre is for the arrangement where the
 * agency plate above it is centred too and a left-aligned trigger under a
 * centred logo looks like a mistake.
 *
 * `between` keeps the identity where it has always been — mark and name
 * together on the left, lined up with every row below — and sends only the
 * chevrons to the far edge.
 *
 * That split is doing something the other two cannot: it makes the row claim
 * the column's full width without moving the thing people actually read. The
 * name still starts where the list starts, so nothing about scanning the nav
 * changes, and the chevrons sitting at the right edge say "this whole row is
 * the control" rather than "this chip is".
 *
 * It began as an even three-way spread, which pushed the name into the middle
 * of the column and left the mark stranded at the left edge looking like a
 * separate control. The identity reads as one thing; only the affordance
 * moves. Ashwin, Oct 14.
 */
export const NAV_IDENTITY_ALIGNS = ["left", "center", "between"] as const;

export type NavIdentityAlign = (typeof NAV_IDENTITY_ALIGNS)[number];

export const NAV_IDENTITY_ALIGN_LABELS: Record<NavIdentityAlign, string> = {
  left: "Left",
  center: "Centred",
  between: "Chevrons right",
};

export const AGENCY_PLATE_ALIGNS = ["left", "center"] as const;

export type AgencyPlateAlign = (typeof AGENCY_PLATE_ALIGNS)[number];

export const AGENCY_PLATE_ALIGN_LABELS: Record<AgencyPlateAlign, string> = {
  left: "Left",
  center: "Centred",
};

/**
 * Where the drawer toggle sits, once the nav header is the switcher.
 *
 * With the rail up this was never a question: the toggle rode the identity
 * row's right edge and the row had nothing else in it. The dropdown model
 * fills that row — an account name, a chevron, and now Select — so the
 * toggle's place stops being obvious and becomes a thing to argue about.
 *
 *   `header`     the sub-account row's right edge, as it shipped. The control
 *                is inside the thing it collapses, which is the honest place
 *                for it, at the cost of crowding the busiest row in the nav.
 *   `agency`     the agency plate's right edge instead, which is otherwise
 *                dead space — a row with one piece of artwork in it and the
 *                whole width spare. Only available when that plate is drawn;
 *                see the fallback below, because a toggle that vanishes with
 *                a logo would be a trap.
 *   `breadcrumb` out of the nav entirely, to the left of the trail in the app
 *                header. This is where most shells put it, and it is the only
 *                option that survives the nav being collapsed without moving
 *                — the other two live in a column that is not there. The
 *                argument against is that it puts nav chrome in the page's
 *                header, next to controls about the page.
 */
/*
 *   `split`      (default, Ashwin, Dec 8) the sub-account row while the nav is
 *                expanded, beside the breadcrumb once it is collapsed — the
 *                icon stays put in the open nav and moves to the app header
 *                when the column folds.
 */
export const COLLAPSE_SPOTS = ["split", "header", "agency", "breadcrumb"] as const;

export type CollapseSpot = (typeof COLLAPSE_SPOTS)[number];

/**
 * How the way INTO the agency appears in the account dropdown.
 *
 * Both are list items — the same row every sub-account below them uses — and
 * that is the point of the pair. The question is only how much the row says.
 *
 *   `plate` the agency's mark and name, with the action spelled out on the
 *           right: "Switch to agency", or "Switch to sub-account" when you
 *           are already up there. It names the place you are going AND what
 *           going there is, which is the most a row can do in one line.
 *   `row`   neither mark nor name — just the action, sitting in the list like
 *           any other entry. The argument for it is that an agency logo at
 *           the top of a list of accounts reads as the first ACCOUNT, and a
 *           reader scanning for a name has to learn that one row is a
 *           different kind of thing. Stripping it to the verb removes the
 *           ambiguity by removing the resemblance.
 *
 * The other two move it OUT of the list, which is a different argument
 * rather than a different style. Both `plate` and `row` put a scope jump
 * among the sub-accounts it is not one of: it scrolls with them, it sits
 * under the search field as though it were a result, and a reader running
 * down the column meets it as the first name in the list.
 *
 *   `above` the same plate, lifted above the search field. It stops being
 *           something you find in the list and becomes something the panel
 *           offers before the list starts — and it stays put while the list
 *           scrolls under it.
 *   `card`  above the search too, and drawn as nothing like a row: its own
 *           bordered surface, the agency's mark at full size, the action
 *           spelled out under its name, and an arrow instead of a hover.
 *           For the reading where leaving for the agency is a different KIND
 *           of move from picking an account, and should not be one press
 *           away from looking like one.
 *
 * `card` is the default, which is the strongest form of that last argument:
 * the list is forty sub-accounts and the agency is not one of them, so the
 * one entry that is a different kind of thing should not have to be told
 * apart from the rest by reading it. The three in-list readings stay on the
 * axis because the cost is a surface and a row of height, and whether that
 * is worth paying is the question. Ashwin, Oct 14.
 *
 * None of the four appears while rows are being ticked: a bulk run acts on
 * sub-accounts, and a scope jump sitting inside a selection is an offer to
 * leave in the middle of choosing. See the panel.
 */
/**
 * The glyph on the workspace trigger.
 *
 * `chevrons` is the combobox mark: it says this row opens a list and the list
 * replaces what is in the row. True, and the convention everywhere.
 *
 * `grid` is the nine-dot waffle the rail uses on its All accounts door. The
 * argument for it is continuity — a reader who learned that glyph on the rail
 * meets the same one here, and it points at the same place. The argument
 * against is that a waffle usually means "a grid of apps", so on an account
 * switcher it can read as a launcher rather than as a list of accounts.
 *
 * `chevrons` by default: the convention wins until the continuity argument is
 * tested.
 */
export const WORKSPACE_GLYPHS = ["chevrons", "grid"] as const;

export type WorkspaceGlyph = (typeof WORKSPACE_GLYPHS)[number];

export const WORKSPACE_GLYPH_LABELS: Record<WorkspaceGlyph, string> = {
  chevrons: "Up and down arrows",
  grid: "All accounts grid",
};

/**
 * Where the selection controls live in the account panel.
 *
 * `header` puts Select and the select-all box on the panel's title row, which
 * is where the directory has always had them: the controls that change what
 * the panel IS sit on the panel's own row.
 *
 * `below` moves both under the search field, onto a strip of their own. The
 * case for it is that the title row is already carrying a count, a close and
 * sometimes Actions, and that selection is about the LIST — so the controls
 * belong next to the list rather than above the search that filters it. The
 * case against is that it costs a row of height whenever bulk is available.
 */
export const SELECT_SPOTS = ["header", "below"] as const;

export type SelectSpot = (typeof SELECT_SPOTS)[number];

export const SELECT_SPOT_LABELS: Record<SelectSpot, string> = {
  header: "In the header",
  below: "Below the search",
};

/**
 * What the button that starts selection is called.
 *
 * `select` names the gesture — you are about to select things — and is what
 * the iOS pattern this borrows from uses.
 *
 * `edit` names the ERRAND, and is the default. Nobody opens this panel
 * wanting to select; they open it wanting to change something about some
 * accounts, and selecting is the first step of that. Bare, it also sidesteps
 * the trouble the longer forms have: a singular noun after the verb reads as
 * a promise to open ONE account's settings, which is the opposite of what
 * pressing it does.
 *
 * `editSub` spells the object out anyway, for the reading where "Edit" alone
 * is too bare to say what it will act on — it is the only one of the three
 * that names the thing at all.
 */
/**
 * What the below-search select strip puts on its left.
 *
 * Only read when the controls are on that strip — see SELECT_SPOTS. The
 * strip is a row with one button on it, and a lone button floating against
 * the right edge of an otherwise empty band reads as something that lost its
 * label rather than as a deliberate control.
 *
 *   `count`  the total, resting on the left, so the row has two ends. It
 *            also says how big the list is before you have scrolled it,
 *            which is the one fact a forty-account panel owes the reader.
 *   `left`   no label; the button moves to the left edge instead. Nothing to
 *            balance, because nothing is floating. Cheapest in height and in
 *            words, at the cost of putting the panel's action where a reader
 *            scanning a list expects content.
 *   `bare`   the button alone on the right, as this shipped. Kept because it
 *            is the quietest at rest, and the imbalance only shows on an
 *            empty strip.
 *
 * In every one of them, turning the mode on puts a checkbox and a Select all
 * BUTTON on the left — pressable, ticking everything the query reaches — and
 * once anything is ticked that pair becomes the count. The box stays, so
 * select-all is still one press away after you have ticked a row by hand.
 */
export const SELECT_STRIPS = ["count", "left", "bare"] as const;

export type SelectStrip = (typeof SELECT_STRIPS)[number];

export const SELECT_STRIP_LABELS: Record<SelectStrip, string> = {
  count: "Count on the left",
  left: "Button on the left",
  bare: "Button only",
};

/**
 * What the agency's directory is called, wherever it is named.
 *
 * One axis for every surface that says it — the rail's door and its tooltip,
 * the expanded row, the filled rail's title, and both panels' headers — so
 * the word cannot be "All accounts" in one place and something else two
 * columns away.
 *
 *   `all`  "All accounts". Says the set is complete, which is the fact a
 *          reader scanning a rail of eleven tiles most needs: there are more
 *          than these, and this is where they all are.
 *   `subs` "Your sub-accounts". Says whose they are and what they are, which
 *          is the product's own word for them — and avoids the moment where
 *          "All accounts" sits above a list that has been filtered to three.
 *
 * A member's directory is exempt: it stays "My accounts" under either value,
 * because the accounts a member belongs to are not sub-accounts they own,
 * and "your" would be claiming something about them that is not true.
 */

/**
 * How the flyout's "Add product" button is drawn.
 *
 * The panel lists a category's products and, in edit mode, needs a way to add
 * another. Two readings, and they disagree about what the button IS:
 *
 *   `dashed` the outline of a row that does not exist yet — the same dashed
 *            36px row the nav's own "Add a category or product" uses. It sits
 *            in the list's rhythm and reads as the next item waiting to be
 *            filled, which is what it is.
 *   `plain`  a bare row — glyph, label, nothing else — exactly as the
 *            vertical rail draws "Create sub-account". No outline and no
 *            fill: the quietest of the three, and the one that trusts the
 *            reader to find it because it sits where the list ends.
 *
 * A filled brand button was tried and dropped (Oct 16): it read as the
 * panel's primary action rather than as part of the list, which is more
 * than adding a row deserves.
 *
 * `dashed` by default: the panel is a list, and the outline is what says
 * "a row could go here".
 */
/**
 * Where the flyout's "Add product" sits.
 *
 *  list    At the end of the rows, inside the scroll region — the next
 *          thing after the last product, which is where someone adding one
 *          is already looking. It scrolls away with a long category.
 *  footer  Pinned under the scroller, above the panel's own foot, with a
 *          rule over it. Always reachable, and it spends a row of a 360px
 *          panel on a control used once per category.
 *
 * It was neither: drawn after the scroller with no padding and no rule, so
 * it ran edge to edge and read as something that had fallen out of the
 * list. Ashwin, Oct 16.
 */
export const ADD_PRODUCT_SPOTS = ["list", "footer"] as const;

export type AddProductSpot = (typeof ADD_PRODUCT_SPOTS)[number];

export const ADD_PRODUCT_SPOT_LABELS: Record<AddProductSpot, string> = {
  list: "After the last row",
  footer: "Pinned to the footer",
};

export const ADD_PRODUCT_STYLES = ["dashed", "plain"] as const;

export type AddProductStyle = (typeof ADD_PRODUCT_STYLES)[number];

export const ADD_PRODUCT_STYLE_LABELS: Record<AddProductStyle, string> = {
  dashed: "Dashed row",
  plain: "Bare row",
};

export const DIRECTORY_NAMES = ["all", "subs", "search"] as const;

export type DirectoryName = (typeof DIRECTORY_NAMES)[number];

export const DIRECTORY_NAME_LABELS: Record<DirectoryName, string> = {
  /*
    "Manage accounts", not "All accounts" — Ashwin, Oct 15.

    The old label named the CONTENTS of the surface, which the surface is
    already showing you; the new one names the errand you came to do. It also
    squares with the button beside it, which no longer says "all" of anything
    either.
  */
  all: "Manage accounts",
  subs: "Your sub-accounts",
  search: "Search sub-accounts",
};

/**
 * The glyph each name is told by, because the name is a promise.
 *
 * `all` and `subs` both say "here is the set" and wear the nine-dot grid that
 * means a directory. `search` says something narrower — that the way in is by
 * typing — and a door labelled Search sub-accounts under a grid glyph is the
 * icon and the word describing two different affordances.
 *
 * Kept here rather than decided at each door, because there are TWO: the
 * rail's and the collapsed rail's. Re-deriving the choice in both is how they
 * come to disagree, and at 56px the glyph is the whole label. Ashwin, Oct 15.
 *
 * The behaviour behind it is unchanged in every case — same panel, same
 * click. Only what the door calls itself moves.
 */
export const DIRECTORY_NAME_ICONS: Record<DirectoryName, "grid" | "search"> = {
  all: "grid",
  subs: "grid",
  search: "search",
};

/**
 * How the filled rail's tools stack.
 *
 * `inline` is what the bar has always been: the field takes the row and the
 * Manage button sits at the end of it. One row, which is the cheapest thing
 * a 300px rail can spend — and the reason the bar has to THROW THE FIELD
 * AWAY the moment you enter manage mode, because select-all, a count, Actions
 * and Cancel cannot share 300px with a search box.
 *
 * `stacked` gives it two rows: the directory's own name and the button above,
 * the field full-width below. It costs a row of height at rest and buys two
 * things with it — the bar says what list this is rather than only offering
 * to search it, and the field SURVIVES manage mode, so you can narrow forty
 * accounts to four and then tick them, which the inline bar makes you do in
 * the other order or not at all. Ashwin, Oct 15.
 */
export const RAIL_TOOLS_LAYOUTS = ["inline", "stacked"] as const;
export type RailToolsLayout = (typeof RAIL_TOOLS_LAYOUTS)[number];

export const RAIL_TOOLS_LAYOUT_LABELS: Record<RailToolsLayout, string> = {
  inline: "Beside the search",
  stacked: "Above the search",
};

export const SELECT_LABELS = ["manage", "select", "edit", "editSub"] as const;

export type SelectLabel = (typeof SELECT_LABELS)[number];

/**
 * One map, serving the control and the button alike.
 *
 * The option IS the word here — picking "Edit" is picking the button that
 * says Edit — so a second table of CTA strings beside this one would be two
 * places to change one thing, and the kind of pair that drifts the moment
 * somebody renames only the control.
 */
export const SELECT_LABEL_LABELS: Record<SelectLabel, string> = {
  /*
    The default. "Select" names the MECHANIC — it says checkboxes are about
    to appear and says nothing about what for — and the button is the only
    door to renaming, reordering and unpinning as well as to bulk actions.
    "Manage" names the errand instead, which is what somebody arriving at a
    list of forty accounts is actually looking for a word for.
    Ashwin, Oct 15.
  */
  manage: "Manage",
  select: "Select",
  edit: "Edit",
  editSub: "Edit sub-account",
};

/**
 * How you reach agency scope once the rail is gone.
 *
 * With the rail up this is settled — the agency is a tile on the strip and
 * nothing else needs to offer it. Hide the rail and the route has to come
 * from somewhere, and there are two honest answers:
 *
 *  logo      The agency's mark in the nav header IS the route: press it and
 *            you are there. One object doing one job, and it is on screen at
 *            all times rather than behind a dropdown. The cost is that a
 *            logo is not obviously a button, so the affordance rests on the
 *            hover state alone.
 *  dropdown  A "Switch to agency" row inside the All accounts dropdown,
 *            where AGENCY_ENTRIES decides whether it sits above the field,
 *            in the list, or on a card. Unmistakably pressable, and two
 *            clicks deep behind a control most people open to change
 *            sub-account.
 *
 * `logo` is the default, and the mark is forced on under it — see
 * `headerAgencyPlacement` in app-shell. An axis may change how a thing is
 * said; it must never be able to make a scope unreachable. Ashwin, Oct 15.
 */
export const AGENCY_ROUTES = ["logo", "dropdown"] as const;
export type AgencyRoute = (typeof AGENCY_ROUTES)[number];

export const AGENCY_ROUTE_LABELS: Record<AgencyRoute, string> = {
  logo: "The header logo",
  dropdown: "A row in the dropdown",
};

export const AGENCY_ENTRIES = ["plate", "row", "above", "card"] as const;

export type AgencyEntry = (typeof AGENCY_ENTRIES)[number];

export const AGENCY_ENTRY_LABELS: Record<AgencyEntry, string> = {
  plate: "Logo and name",
  row: "Action only",
  above: "Above the search",
  card: "Its own card",
};

export const COLLAPSE_SPOT_LABELS: Record<CollapseSpot, string> = {
  split: "Row, breadcrumb when collapsed",
  header: "Sub-account row",
  agency: "Agency row",
  breadcrumb: "Beside the breadcrumb",
};

/**
 * Whether the workspace trigger's chevrons stand, or wait for the pointer.
 *
 * `hover` is how this shipped: the glyph faded in on hover so the resting
 * header was the account's name and nothing else. That reads well when the
 * rail is up and switching accounts is the rail's job — the header is a label
 * and the chevrons are a detail you find.
 *
 * It stops reading well the moment the header IS the switcher. With the rail
 * down, this row is the only way between accounts, and a control that looks
 * like a title until you happen to point at it is a control most people never
 * learn is there. Discoverability beats restraint on the one affordance a
 * model depends on.
 *
 * `always` by default, therefore — the arrangement the axis exists to serve
 * is the one that needs it, and the hover treatment stays a click away for
 * anyone comparing the two.
 */
export const WORKSPACE_CHEVRONS = ["always", "hover"] as const;

export type WorkspaceChevron = (typeof WORKSPACE_CHEVRONS)[number];

export const WORKSPACE_CHEVRON_LABELS: Record<WorkspaceChevron, string> = {
  always: "Always visible",
  hover: "On hover only",
};

/**
 * Whether the sidebar gives up its own card and sits on the page's plane.
 *
 * Off, the nav is a floating card: its own ground, a hairline ring, the
 * canvas shadow, a 12px radius and a gap on three sides. Three surfaces on
 * screen — nav card, plane, canvas card — and the nav reads as an object laid
 * on the window.
 *
 * On, the card goes and the nav inherits the plane behind the canvas, so the
 * whole left side and the space around the page are one colour and the canvas
 * is the only thing floating. That is the point of the pairing Ashwin drew on
 * Sep 30: with `pageShell: "canvas"` the page is a card on a ground, and a nav
 * that is also a card makes two objects competing to be the figure. One
 * ground, one figure.
 *
 * It inherits rather than declaring a colour of its own, which is the whole
 * mechanism — so a dark nav theme over a light page will read as a light nav,
 * because the ground it is sitting on is the page's. The two themes are
 * meant to match while this is on, and the panel says so.
 */
/*
 * On, as of Oct 1.
 *
 * It was off because it was the proposal and the floating card was what
 * shipped. Enough now hangs off it — the seam, the panel shapes, the
 * directory's edges, the edit button's stroke, the L1 drawer — that a review
 * opening with it off opens on the arrangement none of those were designed
 * for, and every one of them has to be switched on by hand before it can be
 * looked at. The card is one click away.
 */
export const NAV_ON_PLANE_DEFAULT = true;

/**
 * A hairline on the hovered and selected rows, while the nav is on the plane.
 *
 * Off the plane this would be noise and the token resolves to `transparent`:
 * a white nav gives gray-100 and gray-200 fills two unmistakable steps of
 * contrast, and an edge on top of them is a second signal for a state that
 * already has one. On the plane there is no such room — the ground IS grey, so
 * the fills have gone white-on-near-white and the difference between "my
 * pointer is here" and "this is the page I am on" is a few points of
 * lightness. The ring is what carries it, two steps apart to match the two
 * fills: gray-200 selected, gray-100 hovered.
 *
 * An axis rather than a fact because it is the smaller half of a decision
 * still open — the other half is the plane's grey itself, and an edge is one
 * answer to a dim row where a darker ground is the other. Being able to put
 * them side by side is the point.
 *
 * ON by default, Oct 1 — it was briefly off while the plane's grey was the
 * open question, and the pair settled it: an edge and the lift below read as
 * one treatment, and the row is legible on gray-50 without having to darken
 * the whole plane to get there. Switch either off to see the ground do the
 * work alone.
 *
 * Plane-only by construction: the attribute that turns the tokens on is set
 * only when `navOnPlane` is also on, so this cannot paint rings onto the
 * floating card by being left switched on.
 */
export const NAV_ROW_RING_DEFAULT = true;

/**
 * A drop shadow under the selected row, while the nav is on the plane.
 *
 * The sibling of NAV_ROW_RING_DEFAULT and the third answer to the same
 * question: on a grey plane the selected row's white fill is only a few points
 * from its ground, and it needs help. The ring draws the row's EDGE; this
 * raises the row off the ground instead. They are independent switches because
 * the two can be judged against each other and because both at once is a real
 * arrangement — an outlined card is a thing — even if it is probably one
 * signal too many.
 *
 * Selected only, never hover. A shadow says "this is lifted", which is a claim
 * about what a thing IS; hover is a claim about where your pointer is, and a
 * row that rises and falls as the pointer crosses it is a nav that twitches.
 *
 * The Launchpad card's lift by reference — see --nav-raise-shadow — which is
 * shadow/xs and no larger. Plane-only by construction, like the ring, and dark
 * navs opt out in CSS because a shadow on the darkest surface on screen reads
 * as grime rather than as height.
 *
 * OFF by default as of Oct 6, with the ring left on. The pair was on together
 * for five days and the edge turned out to be doing the work: once a row has a
 * hairline it is already a distinct object, and the lift underneath it is a
 * second answer to a question the first one closed. It also now has further to
 * reach — the account directory's current row wears this same treatment, so
 * what was one lifted row in a column is a lifted row on every surface that
 * marks one.
 */
export const NAV_ROW_SHADOW_DEFAULT = false;

/**
 * What colour the selected row is filled with.
 *
 * Everything up to here has treated "selected" as a LIGHTER step — gray-200 on
 * a white nav, white on the plane — and given it an edge and a lift once the
 * steps ran out of contrast. This axis asks the opposite question: make the
 * selected row the DARKEST thing in the column rather than the brightest, and
 * the contrast problem stops being a problem rather than being compensated
 * for. Both are defensible and they look nothing alike, which is why they are
 * worth seeing side by side.
 *
 *  default    As declared. White on the plane, gray-200 off it, with whatever
 *             edge and lift the two switches above are set to.
 *  gray-400   A mid grey, and the last step that keeps DARK ink — white on
 *             gray-400 is 2.2:1 and fails outright. The quietest way to make
 *             the row darker than its neighbours.
 *  gray-500   The first step that is properly a dark surface: white ink,
 *             still unmistakably grey, still carrying no hue of its own.
 *  dark       gray-800. The row becomes a near-black plate — the treatment
 *             macOS and VS Code use for the same job.
 *  blue-grey  gray-blue 700. The dark plate with enough hue to belong to a
 *             blue product. The middle of the two arguments.
 *  blue       The accent itself, the loudest of the six, and the one that
 *             makes "where I am" the same colour as every primary button on
 *             the page — which is either the clearest signal in the nav or
 *             one brand surface too many.
 *
 * Gray 200 and Gray 300 (Oct 5) are the other half of the question. The five
 * above ask whether the mark should be a dark OBJECT; these ask whether it
 * should be a recess — on the plane the selected row is white, lifted off a
 * grey ground, and a light grey fill is the same row pressed into it instead.
 * Both read as "here"; one comes forward and one recedes.
 *
 * Light navs only, by construction. On a dark nav the selected row is already
 * a lighter step of its ground and a dark fill would vanish into it.
 *
 * The dark five carry their own ink; the two light steps keep the nav's. All
 * of them drop the hairline: see the [data-nav-sel] blocks in tokens.css,
 * where the reasoning per colour lives next to the values.
 */
/**
 * How wide the two nav columns are.
 *
 * The pair moves together on purpose. The L1 and the L2 are read as one
 * object — the panel docks on the column's edge and the two share a seam —
 * so narrowing one alone changes the proportion between them rather than the
 * size of the thing, and the proportion is not what is being asked about.
 *
 *  default  272 / 360. What left-nav.pen drew and what every spacing decision
 *           in this prototype was made inside.
 *  narrow   240 / 300. 32px and 60px back to the canvas, which is the whole
 *           argument: at 1440 the chrome is giving up a tenth of the window
 *           before the page has drawn anything. 240 is the width most product
 *           navs land on, and 300 still holds a two-line L2 row.
 *  even     264 / 264. The one set where the two columns are the SAME width,
 *           which is a different proposition rather than a third point on the
 *           same line: the panel stops reading as a wider thing the column
 *           opened and starts reading as a second column of equal standing.
 *           Costs the L2 96px against the default — the rows truncate sooner,
 *           and that is the thing to look at. Ashwin, Oct 6.
 *
 * Both numbers are published as CSS custom properties as well as JS, because
 * the two columns are measured in both places: the shell positions the panel
 * against the column arithmetically, and the panel sets its own width in CSS.
 * One source, two readers — see --nav-w and --fly-w.
 */
export const NAV_WIDTH_SETS = ["default", "narrow", "even"] as const;

export type NavWidthSet = (typeof NAV_WIDTH_SETS)[number];

export const NAV_WIDTH_SET_LABELS: Record<NavWidthSet, string> = {
  default: "272 / 360",
  narrow: "240 / 300",
  even: "264 / 264",
};

/**
 * Whether edit mode borrows the wider pair.
 *
 * Only the narrow set has anything to gain. Edit mode is the one state that
 * ADDS to a row rather than rearranging it — a six-dot grip on the left, a
 * kebab on the right, a pin and a shortcut cap between them — and those four
 * come out of the label's width, not out of the margins. At 272 the row
 * absorbs them; at 240 the names start truncating at the exact moment the
 * task is reading names to reorder them.
 *
 * So the column widens for the duration and goes back. The alternative is
 * either a narrow nav that is bad to edit or a wide nav that is wide all day
 * for the sake of a mode most people enter twice, and the width is already
 * animated — collapse does the same thing in the other direction, so the
 * motion is the one the nav already has rather than a new one invented for
 * this.
 *
 * Both columns move together, as everywhere else: the L2 is where the
 * reordering happens, so widening the L1 alone would leave the crowded half
 * crowded.
 *
 * On by default. The option exists to see the narrow nav edited at its own
 * width — which is the honest test of whether 240 is wide enough — not
 * because widening is in doubt.
 */
export const EDIT_WIDTH_FULL_DEFAULT = true;

/**
 * Whether the collapsed rail keeps a door into All accounts.
 *
 * The waffle sits under the expand toggle whenever the account rail itself has
 * stood down, so the way into the directory does not move depending on which
 * arrangement is up. That is the argument for having it. The argument against
 * is what it costs in a 64px strip: the collapsed face is a list of PLACES in
 * this account, and one glyph in it changes which account you are in at all.
 * It is the only control there that leaves, and at 16px with no label it is
 * indistinguishable in weight from the twelve products under it.
 *
 * OFF by default, Oct 5. Switching accounts is a deliberate act and the
 * collapsed rail is a glanceable one; expanding first is a fair price, and it
 * is one keystroke. The strip keeps the expand toggle, which is the door to
 * the door.
 *
 * Only ever asked when the account rail is absent — with the rail up it is
 * already the accounts door, and this would be the second of two.
 */
export const RAIL_ACCOUNTS_DOOR_DEFAULT = false;

/**
 * Whether an account row carries its address under the name.
 *
 * The directory is a list you SCAN — seventeen rows, and the question being
 * asked of it is "which one is Fieldstone". The address answers a different
 * question, and it answers it on every row at once: it doubles each row's
 * height, so half as much of the directory is on screen, and it puts a second
 * line of grey text under every name the eye is trying to run down.
 *
 * It earns its place in the one case the name does not settle — two accounts
 * with the same or nearly the same name, where the street is the only thing
 * telling them apart. That is a real case and it is why this is an axis rather
 * than a deletion.
 *
 * OFF by default, Oct 5. A list optimised for the common scan, with the
 * disambiguator available for the demo where it matters.
 *
 * Both panels, deliberately: the hover directory and the click-through one are
 * two arrangements of one list, and a row that is two lines tall in one and
 * one line tall in the other is two designs of the same row.
 */
export const ACCOUNT_ROW_META_DEFAULT = false;

/**
 * How the accounts directory offers its way out.
 *
 * close  A ✕ at the far right. What the panel shipped with, and what every
 *        other dismissable surface in this shell wears — it says "this closes
 *        and you are where you were".
 * back   A ◀ at the far left, ahead of the title. It says something
 *        different: that the directory is a PLACE you stepped into and the
 *        arrow is the step back out. Which is truer depends on how the panel
 *        is reached — summoned over the nav it is an overlay, but filling the
 *        sidebar it is the whole left column and ✕ on a full column reads as
 *        closing the nav itself.
 *
 * The pair are exclusive on purpose. Two exits on one 340px header is the
 * thing that made the select state truncate, and a panel with a back arrow
 * AND a close asks the reader which kind of leaving they meant.
 */
export const DIRECTORY_EXITS = ["close", "back"] as const;

export type DirectoryExit = (typeof DIRECTORY_EXITS)[number];

export const DIRECTORY_EXIT_LABELS: Record<DirectoryExit, string> = {
  close: "Close, right",
  back: "Back, left",
};

/** L1 column and L2 panel, in px. See NAV_WIDTH_SETS. */
export const NAV_WIDTHS: Record<NavWidthSet, { l1: number; l2: number }> = {
  default: { l1: 272, l2: 360 },
  narrow: { l1: 240, l2: 300 },
  even: { l1: 264, l2: 264 },
};

/**
 * The ends of the two sliders, and where they start.
 *
 * The presets above are three points inside this range, not the range itself:
 * Ashwin asked on Oct 21 to try widths between and outside them before
 * settling on a number, which a three-way switch cannot do. 200 is where an
 * L1 row stops holding "Creators Hub" beside a glyph and a chevron; 480 is
 * past any nav in the category and far enough that the canvas visibly pays
 * for it, which is the thing worth seeing at the top of the range.
 *
 * The defaults are the `even` pair, which is what the prototype has been
 * showing since Oct 6 — so the sliders open where the nav already was.
 */
export const NAV_WIDTH_MIN = 200;
export const NAV_WIDTH_MAX = 480;
export const NAV_WIDTH_L1_DEFAULT = 264;
export const NAV_WIDTH_L2_DEFAULT = 264;

/**
 * The pair in force right now, which is not always the one the axis names.
 *
 * Two surfaces resolve this independently — the shell, which positions the
 * panel against the column, and the portalled L1 drawer, which inherits
 * nothing and has to publish the properties itself — so the rule lives here
 * rather than being written out twice and drifting the first time one of them
 * is edited.
 */
export function navWidthsFor(
  /** What the sliders say — see NAV_WIDTH_MIN. The presets write these too. */
  l1: number,
  l2: number,
  editing: boolean,
  editWidthFull: boolean,
): { l1: number; l2: number } {
  /*
   * Only the narrow pair ever borrows the wider one.
   *
   * The switch exists because edit mode ADDS to a row — grip, kebab, pin,
   * shortcut cap — and at 240 those four come out of the label just as you
   * start reading labels to reorder them. At 264 the row still absorbs them,
   * and Ashwin asked on Oct 6 for `even` to hold its width in edit mode: the
   * point of a column the same width as its panel is lost if entering the one
   * mode that rearranges it springs the column 8px wider and the panel 96.
   *
   * Matched against the preset's own numbers rather than against a named set,
   * now that the widths are two free sliders: the rule is about 240 being too
   * tight for an edit row, which is a fact about the NUMBER, not about which
   * button was last pressed. Drag away from 240 and the borrowing stops,
   * which is the honest reading of it. Ashwin, Oct 21.
   */
  const onNarrow =
    l1 === NAV_WIDTHS.narrow.l1 && l2 === NAV_WIDTHS.narrow.l2;
  if (editing && editWidthFull && onNarrow) return NAV_WIDTHS.default;
  return { l1, l2 };
}

export const NAV_SELECTED_FILLS = [
  "default",
  "gray-200",
  "gray-300",
  "gray-400",
  "gray-500",
  "dark",
  "blue-gray",
  "blue",
] as const;

export type NavSelectedFill = (typeof NAV_SELECTED_FILLS)[number];

export const NAV_SELECTED_FILL_LABELS: Record<NavSelectedFill, string> = {
  default: "Default",
  "gray-200": "Gray 200",
  "gray-300": "Gray 300",
  "gray-400": "Gray 400",
  "gray-500": "Gray 500",
  dark: "Dark",
  "blue-gray": "Blue grey",
  blue: "Accent",
};

/**
 * The grey the plane is painted in.
 *
 * The other half of the row-state question — see NAV_ROW_RING_DEFAULT. Once the
 * nav sits on the plane with no card of its own, every state in it is read
 * against this one colour: white rows on gray-50 are a few points apart, and
 * the fix is either an edge on the row or a ground that stands further back.
 * This axis is the second of those, so the two can be tried against each other
 * rather than argued about.
 *
 * All fourteen are HighRise ramp steps (highrise.gohighlevel.com/components/colors),
 * which is the whole point: the answer has to be a colour the design system
 * already has, or it is a swatch this prototype invented and nobody can ship.
 * They fall into three families worth naming, because the choice between them
 * is a choice about what the chrome is made of:
 *
 *  Primary 25/50   The brand hue at its faintest. The nav reads as part of the
 *                  product rather than as a neutral frame around it, and white
 *                  rows lift off it further than off any grey at the same
 *                  lightness — blue behind white is a hue difference as well as
 *                  a lightness one.
 *  Gray blue /     Cool neutrals. Blue, cool and modern each carry a little
 *  cool / modern   blue; they hold the brand's temperature without claiming to
 *                  be the brand, which is what most product chrome wants.
 *  Gray neutral /  Flat and warm. Neutral is the true grey; warm leans brown and
 *  warm            is the only family here that puts the chrome at a different
 *                  temperature from the blue in it.
 *
 * The 100s and 200s are offered beside the 50s deliberately. A 200 is a long
 * way down from white — it stops being a tint and becomes a surface — and the
 * question of whether chrome should be a surface is exactly what the plane
 * arrangement opened.
 *
 * `default` means the token as declared, which is `--hr-gray-50` and, with a
 * brand tint on, the tinted derivation of it. Picking anything else sets the
 * colour literally and takes it out of the tint's hands.
 */
export const PLANE_GROUNDS = [
  "default",
  "primary-25",
  "primary-50",
  "gray-blue-50",
  "gray-blue-100",
  "gray-blue-200",
  "gray-cool-50",
  "gray-cool-100",
  "gray-cool-200",
  "gray-modern-100",
  "gray-modern-200",
  "gray-neutral-100",
  "gray-neutral-200",
  "gray-warm-100",
  "gray-warm-200",
] as const;

export type PlaneGround = (typeof PLANE_GROUNDS)[number];

export const PLANE_GROUND_LABELS: Record<PlaneGround, string> = {
  default: "Default",
  "primary-25": "Primary 25",
  "primary-50": "Primary 50",
  "gray-blue-50": "Blue 50",
  "gray-blue-100": "Blue 100",
  "gray-blue-200": "Blue 200",
  "gray-cool-50": "Cool 50",
  "gray-cool-100": "Cool 100",
  "gray-cool-200": "Cool 200",
  "gray-modern-100": "Modern 100",
  "gray-modern-200": "Modern 200",
  "gray-neutral-100": "Neutral 100",
  "gray-neutral-200": "Neutral 200",
  "gray-warm-100": "Warm 100",
  "gray-warm-200": "Warm 200",
};

/**
 * The hex behind each, straight from the HighRise ramps.
 *
 * Literals rather than tokens because most of these ramps are not in this
 * prototype's token file — it carries one grey ramp, and these are six. Copying
 * the published values in is the honest version of "try the design system's
 * greys"; deriving near-misses in oklch would be trying something else.
 *
 * `default` is absent on purpose: it means "do not set the property", which is
 * what lets the declared token and the brand tint keep doing their work.
 */
export const PLANE_GROUND_HEX: Partial<Record<PlaneGround, string>> = {
  "primary-25": "#F5F8FF",
  "primary-50": "#EFF4FF",
  "gray-blue-50": "#F8F9FC",
  "gray-blue-100": "#EAECF5",
  "gray-blue-200": "#D5D9EB",
  "gray-cool-50": "#F9F9FB",
  "gray-cool-100": "#F0F1F5",
  "gray-cool-200": "#DCDFEA",
  "gray-modern-100": "#EEF2F6",
  "gray-modern-200": "#E3E8EF",
  "gray-neutral-100": "#F3F4F6",
  "gray-neutral-200": "#E5E7EB",
  "gray-warm-100": "#F5F5F4",
  "gray-warm-200": "#E7E5E4",
};

/**
 * Whether a pinned row can be arranged, renamed and re-iconed in edit mode.
 *
 * A pin is the one row in the nav a person put there on purpose, so it is the
 * one row it is worth letting them make their own — the argument the dock's
 * own ordering already makes, extended from "which order" to "what it is
 * called and what it looks like". Recents get none of it: a row that will be
 * gone by Thursday is not worth naming, and an affordance on every history row
 * turns a list you read into a list you maintain.
 *
 * Edit mode only, like every other structural affordance in this nav — see
 * `useNavRowEdit`, which is already gated that way and which this reuses
 * rather than reimplements. The rename and the icon land on the PRODUCT, so a
 * pin renamed here is renamed in the tree, the flyout, the dock and the
 * breadcrumb too. A pin-local alias was the other reading and it loses the one
 * property a nav has to keep: the same place called the same thing everywhere
 * you meet it.
 *
 * ON by default (Sep 30). Off, entering edit mode left the pinned block
 * looking like the only part of the nav you are not allowed to touch — every
 * row below it grew a grip and a kebab while the pins sat inert, which reads
 * as an omission rather than as a decision. Pins are the rows people
 * rearrange most, so edit mode reaching them is the unsurprising answer; the
 * axis stays because "should a pin be renameable at all" is still a fair
 * question to put in front of a reviewer.
 */
export const PINNED_ROW_EDIT_DEFAULT = true;

/**
 * Whether pinned rows answer to a keyboard shortcut.
 *
 * ⌃⌥1 for the first pin, ⌃⌥2 for the second, up to ⌃⌥5 — the pin cap, so that
 * is every default there can be. The key belongs to the POSITION and not to
 * the row, so moving a pin to the top makes it the one ⌃⌥1 opens, and an
 * account has working shortcuts without anyone opening a settings screen. See `pin-shortcuts.tsx` for the
 * resolution rule, why ⌃⌥ and not ⌘⇧, and why bindings live outside the
 * layout store.
 *
 * The cap shows on hover and nowhere else. A pinned run wearing five
 * permanent keycaps is a nav advertising its own settings; the shortcut is for
 * someone who knows it already, and the chip is for the moment they have
 * forgotten. Same reasoning, and the same treatment, as the ⌘K cap in search.
 *
 * ON by default (Sep 30). Off, the first thing anyone reviewing the pinned run
 * saw was a block with no keys in it — which is a fair picture of a nav
 * nobody has configured and a poor one of the feature, since the whole claim
 * here is that the defaults arrive already working. There is nothing to opt
 * into: five pins, five keys, counted off the order.
 */
export const PINNED_SHORTCUTS_DEFAULT = true;

/**
 * What the nav's top edge lines up with, on the plane. Plane variant only.
 *
 * The identity row is already built to centre on the app bar's midline —
 * 9 + 30 + 9 = 48, the bar's own height, so mark, name, collapse glyph,
 * breadcrumb and header icons sit on one line across the top of the screen.
 * That arithmetic assumed both columns started at the same y, which is true
 * off the plane: the nav card and the page column each take the 4px canvas
 * gap at the top. On the plane the nav card goes away and takes its margin
 * with it, while the page column keeps its own — so the whole sidebar rode
 * 4px high and the row it was built to align with sat 4px low.
 *
 *  bar  The nav takes the same top inset the page column does, so the two
 *       midlines meet again. The default from Oct 5, and really a bug fix
 *       wearing an axis: nothing about the plane variant wanted the sidebar
 *       misaligned, it just inherited the gap from a card that no longer
 *       exists. Everything docked against the nav moves with it: the account
 *       rail, the L2 flyout and the recents panel. None of them is a column
 *       — the rail is an overlay and the two panels are positioned against
 *       the shell — so each takes the inset through a rule or a number of
 *       its own rather than inheriting the column's padding.
 *
 * Bare plane only. With `flyoutShape: "card"` the nav is a card again and
 * brings back its own margin, so the inset is already there.
 *  top  The nav starts at the window's top edge, 4px above the canvas. What
 *       the plane variant has been doing.
 */
export type PlaneHead = "bar" | "top";
export const PLANE_HEADS: readonly PlaneHead[] = ["bar", "top"];
export const PLANE_HEAD_LABELS: Record<PlaneHead, string> = {
  bar: "Level with the breadcrumb",
  top: "Flush to the window",
};

/**
 * Which edges of the canvas the plane shows on.
 *
 *  corner  Flush to the window's right and bottom, with the radius kept on
 *          the top-left corner alone. The default from Oct 7. The plane on
 *          those two edges is a 4px frame around a surface that is already
 *          framed — the nav holds the left and the bar holds the top, so
 *          the other two sides are bordering nothing. Giving them back is
 *          the only change on this list that makes the PAGE bigger rather
 *          than rearranging what is already there, and at 1440 it is most
 *          of a table column.
 *  inset   The canvas floats clear on all four sides, radius all round.
 *          What this shipped with, and the honest reading if the canvas is
 *          a card laid on a plane rather than the window's own content
 *          area.
 *
 * The one corner that keeps its radius is the one that meets other chrome:
 * a square corner there would collide with the nav's edge and the bar's,
 * and three surfaces meeting at a point is the junction this curve exists
 * to soften. The other three meet the window, which has corners of its own.
 *
 * Stands down under the two-pane dock — there the assistant occupies the
 * right, and a canvas bleeding into it would run underneath the panel.
 */
export const CANVAS_BLEEDS = ["corner", "inset"] as const;
export type CanvasBleed = (typeof CANVAS_BLEEDS)[number];
export const CANVAS_BLEED_LABELS: Record<CanvasBleed, string> = {
  corner: "Flush right and bottom",
  inset: "Inset on every side",
};

/**
 * How much room the canvas keeps around its content.
 *
 *  roomy  24px. The default from Oct 8. The canvas is the page's own frame,
 *         and 16px was the house figure for a surface INSIDE a page — a
 *         modal body, a card — not for the sheet everything else sits on.
 *         At 1440 the extra 8px costs nothing the page needed and gives the
 *         content an edge you can see, which is the whole job of a canvas.
 *  tight  16px. What this shipped with, and still the right answer anywhere
 *         the canvas is standing in for a card rather than for the page.
 *
 * Reaches the canvas as `--canvas-pad`, so every surface that pads its own
 * content — the scrolling body and the framed sheet inside it — takes one
 * answer and the two cannot drift apart.
 */
export const CANVAS_PADS = ["roomy", "tight"] as const;
export type CanvasPad = (typeof CANVAS_PADS)[number];
export const CANVAS_PAD_LABELS: Record<CanvasPad, string> = {
  roomy: "24px",
  tight: "16px",
};
export const CANVAS_PAD_PX: Record<CanvasPad, string> = {
  roomy: "24px",
  tight: "16px",
};

/**
 * Where the plane shows between the nav and the canvas. Plane variant only.
 *
 *  flush  One edge. The whole right-hand column — app bar, banner slot and
 *         page — takes a single canvas gap from the nav, and the canvas
 *         gives up its own left margin so the breadcrumb row and the page
 *         surface start at the same x. The radius is untouched: the card
 *         keeps its shape and only moves. The default from Oct 5, and the
 *         reading the plane arrangement was always arguing for — with no
 *         nav card, the bar sat hard against the sidebar while the canvas
 *         stood 4px off it, so the two surfaces on the right disagreed
 *         about where the right-hand side began.
 *  gap    The canvas keeps its own inset on all four sides and the column
 *         takes none, so the plane runs behind and around the page while the
 *         bar still reaches the sidebar. What this did before the axis
 *         existed, kept as the comparison.
 *
 * Nothing changes on the other three sides under either value: the canvas is
 * still inset from the window top, right and bottom. This is only the seam
 * the sidebar is on.
 *
 * The joined arrangement (`barInCanvas`) is already this: one card holding
 * bar and page, inset on all four sides. It is left alone.
 */
export type PlaneSeam = "flush" | "gap";
export const PLANE_SEAMS: readonly PlaneSeam[] = ["flush", "gap"];
export const PLANE_SEAM_LABELS: Record<PlaneSeam, string> = {
  flush: "Canvas meets the nav",
  gap: "Plane shows between",
};

/**
 * How the promo banner meets the window.
 *
 *  flush  Edge to edge and square — no side margins, no radius, no gap above.
 *         The default from Oct 5. A banner is the platform talking over the
 *         top of the app, and the thing that says so is that it owns the
 *         full width: it is not part of the workspace, it is sitting on it.
 *         It is also the only treatment that costs the page nothing but the
 *         strip's own height.
 *  card   Inset to the shell gap and rounded to the shell radius, so the
 *         strip reads as a card on the plane beside the nav and the flyout.
 *         What this shipped with, and the better answer if you think the
 *         banner should look like it belongs to the same surface family as
 *         everything else rather than like an interruption.
 */
export type BannerEdge = "flush" | "card";
export const BANNER_EDGES: readonly BannerEdge[] = ["flush", "card"];
export const BANNER_EDGE_LABELS: Record<BannerEdge, string> = {
  flush: "Full width",
  card: "Inset card",
};

/**
 * Which way the L2 panel casts a shadow.
 *
 * It had none for a long time, and `flyout-panel.tsx` says why: the
 * canvas-sized shadow it shipped with spilled LEFT over the nav and read as a
 * dark seam BETWEEN L1 and L2, when the panel is supposed to be the nav
 * continuing. Hairlines replaced it.
 *
 * That argument is about a shadow thrown in every direction, and it does not
 * reach one thrown away from the column. Nothing is ever cast left.
 *
 *  right  Out over the page and nowhere else. The default from Oct 1: it
 *         says the panel is in front of the workspace — the one claim worth
 *         making here — and it says it along the only edge where the panel
 *         actually meets the page. The bottom edge usually meets the window.
 *  both   Right and bottom. Reads as a card floating clear of everything,
 *         which is truer when the panel is short and stops mid-screen, and
 *         overstated when it runs the full height.
 *  off    Hairlines alone, which is what this shipped with.
 *
 * None of them paints a ground. The panel's fill is its own and does not
 * change with this axis — a soft shadow against a white page lifts the
 * perceived value of everything inside its falloff, which is a shadow doing
 * its job rather than a background appearing. Ashwin asked on Oct 1; checked,
 * and there is no `bg-` anywhere in these branches.
 */
export type FlyoutShadow = "right" | "both" | "off";
export const FLYOUT_SHADOWS: readonly FlyoutShadow[] = ["right", "both", "off"];
export const FLYOUT_SHADOW_LABELS: Record<FlyoutShadow, string> = {
  right: "Right only",
  both: "Right and bottom",
  off: "None",
};
export const FLYOUT_SHADOW_DEFAULT: FlyoutShadow = "right";

/**
 * What shape the L2 panel is.
 *
 *  docked  What shipped. Squared left edge, no left border, right corners
 *          rounded — the panel is the nav continuing past its own edge, and
 *          the seam between them is one hairline rather than two cards
 *          meeting.
 *  card    A full outline and a radius on all four corners: an object
 *          floating beside the nav rather than an extension of it. It costs
 *          the seam — two strokes now run down the gap — and buys a panel
 *          that is unmistakably a separate surface, which is the right
 *          answer if the nav is a plane rather than a card.
 *
 * A comparison axis, and the comparison is the point: "is L2 part of the nav
 * or in front of it" is the question the arrangement turns on, and it is far
 * easier to answer with both on screen than in the abstract.
 */
export const FLYOUT_SHAPES = ["docked", "card"] as const;

export type FlyoutShape = (typeof FLYOUT_SHAPES)[number];

export const FLYOUT_SHAPE_LABELS: Record<FlyoutShape, string> = {
  docked: "Docked to the nav",
  card: "Its own card",
};

/**
 * Whether the card shape draws an outline around the PAIR.
 *
 * The card's own change is the margin: the panel lifts off the window's top
 * and bottom edges so it lines up with the nav beside it. That is the whole
 * variant, and it is legible with no strokes at all.
 *
 * Outlined is the other half. One border, around both — the nav closes its
 * left, top and bottom, the panel closes its right, top and bottom, and
 * neither rounds the corners where they meet. Two separate outlines would
 * put a 2px rule down a seam the pointer crosses constantly, and four
 * rounded corners in the middle of it would notch that rule at each end.
 *
 * It appears only while a panel is actually open, which is the rule the
 * shape cannot break: an outline is around the pair, and with nothing beside
 * the nav there is no pair to draw one around — just a box that has grown a
 * border for no reason anyone watching could name.
 */
export const FLYOUT_CARD_BORDER_DEFAULT = false;

/**
 * Whether the All accounts flyout runs to the top of the window.
 *
 * Flush by default, and on the plane that is the only coherent answer: the
 * sidebar has no card and no margin there, so a directory inset from the top
 * would be the one surface on the left still behaving as though it were
 * floating on something. Flush, it needs no radius either — a corner is how
 * a card ends, and this one does not end, it meets the edge.
 *
 * Inset is the other half of the comparison, and it brings the radius and
 * the shadow back with it, because those are what an inset surface needs in
 * order to read as deliberate rather than as short.
 */
export const DIRECTORY_FLUSH_DEFAULT = true;

/**
 * Whether anyone can REBIND those keys.
 *
 * Off, and deliberately: ⌃⌥1–5 counted off the pinned order is the whole
 * feature, and it is a better one for being fixed. A shortcut people can
 * rebind is a shortcut nobody can write down — support cannot say "press
 * ⌃⌥2", documentation cannot show it, and the second pin on one machine
 * answers to a different key than the second pin on the next. Reordering is
 * already the way to change which page a key opens, and it is the honest way:
 * you move the row you want first, and the first key opens it.
 *
 * On, the chip in edit mode becomes a control, the kebab grows "Configure
 * shortcut key", and the modal that lists every binding at once is reachable.
 * All of that machinery stays built — see `pin-shortcuts.tsx`, which keeps
 * explicit bindings out of the positional pass so no combo is ever bound
 * twice — because "can people rebind these" is exactly the sort of question
 * this prototype exists to put in front of someone.
 */
export const PINNED_SHORTCUT_EDIT_DEFAULT = false;

/**
 * How the Ask AI button is drawn once it is a button rather than a field.
 *
 *  gradient  The tinted purple fill the AI dock and the composer wear — this
 *            app's standing answer to "this is the assistant, and it is a thing
 *            you press". It is also the loudest control in the nav's foot.
 *  outline   No fill at all, and the hairline the search field wears. The pill
 *            keeps its geometry, its orb and its label; what it gives up is the
 *            claim to be the most important thing on the surface. Worth looking
 *            at precisely because the agency nav has no corpus to search, so
 *            this control is alone down there and does not have to compete.
 *
 * Only read where the pill IS a button — agency scope with search off. With
 * search on, the field's own treatment is not a choice: an input has to look
 * like somewhere you can type.
 */
/**
 * How the old nav's own two controls are reached.
 *
 *  off    Nothing at the foot at all — the default. Both controls behind it
 *         are prototype scaffolding: an agency on the old nav cannot switch to
 *         a nav that does not exist yet, and the theme switch is a reviewer's
 *         tool. Driving the comparison from the panel keeps the transcription
 *         honest, which is the whole value of having a control group.
 *  menu   One always-visible ⋯ button, opening a small card: the theme choice
 *         with a Save, and the way back to the new nav. The default. Two pills
 *         that appear on hover are two things a reviewer has to discover by
 *         sweeping the nav's foot, and the theme switch is the control they
 *         most often came for — an always-visible affordance is the difference
 *         between a comparison someone can run and one they have to be shown.
 *  pills  The pair of grow-on-hover pills this shipped with, kept as the
 *         control group: it is the arrangement the new nav's foot uses, so it
 *         is the one that makes the two navs comparable on their chrome.
 *
 * Old nav only. The new nav's foot is the thing being reviewed and is not
 * touched by this.
 */
/**
 * How All products opens a level.
 *
 *  flyout  Cascading panels off the directory's edge — L1's products in one,
 *          an L2's pages in the next. The default, and the same three-level
 *          pattern the nav's own flyouts use, so the directory teaches nothing
 *          new: what you learn walking the nav is what walking the catalogue
 *          costs.
 *  inline  Accordion in place: the level opens under its parent, indented. The
 *          whole path stays visible at once, which is the argument for it — and
 *          it pushes everything below the open row down the panel, which is the
 *          argument against.
 */
/*
 * All products used to carry its own disclosure axis here.
 *
 * Removed (Sep 10): it asked the same question `l3Disclosure` asks — does a
 * level open beside its parent or under it — and having both meant the
 * catalogue could contradict every other panel in the nav. The directory now
 * reads `l3Disclosure` and `flyoutTrigger` like everything else.
 */

/**
 * How the Recents panel arranges its two corpora.
 *
 * The panel holds two different things — what you have been to, and everything
 * that exists — and they are not two views of one subject, which is why an
 * ordinary tab strip reads oddly here. These are the three answers.
 *
 *  pinned-first  Pinned as its own block above the switcher, then tabs, then
 *                the tab's own search. What shipped. Pinned is the reason most
 *                people open the panel, so it is held out of the choice — at
 *                the cost of a panel with unswitched content above a switcher,
 *                which is three levels of hierarchy in a 320px column.
 *  tabs-top      The switcher goes to the top, directly under the title, and
 *                the pins fold into the visited list as one seamless run —
 *                pinned rows first, wearing their pin mark, no headings and no
 *                divider between them. Each tab keeps its own search. The
 *                panel becomes a title, a choice, a query and a list, in that
 *                order.
 *  stacked       No switcher at all. The combined list runs first, capped, with
 *                the directory under it carrying its own search. Truest to the
 *                menu the panel actually is — at the cost of putting the
 *                catalogue below a list it has nothing to do with, which is the
 *                arrangement the tabs were introduced to get away from. The cap
 *                is what keeps that honest.
 */
export const RECENTS_PANEL_LAYOUTS = [
  "pinned-first",
  "tabs-top",
  "stacked",
] as const;

export type RecentsPanelLayout = (typeof RECENTS_PANEL_LAYOUTS)[number];

export const RECENTS_PANEL_LAYOUT_LABELS: Record<RecentsPanelLayout, string> = {
  "pinned-first": "Pinned above tabs",
  "tabs-top": "Tabs on top",
  stacked: "All products below",
};

/**
 * Where the template feature's messages appear.
 *
 * Four messages had four coordinate systems — the undo toast hung off the nav's
 * foot, the save-template card as a popover off the edit card, the "saved as
 * v2" receipt fixed to the top of the viewport, and the client notice inline in
 * the nav column. Each was placed where its own author was looking. Together
 * they read as four unrelated features.
 *
 *  by-kind   What a message ASKS decides where it goes. A decision you must
 *            answer before anything happens takes the centre of the screen,
 *            because it is blocking and should look it. A confirmation of
 *            something that already happened hangs off the nav, where the work
 *            was. The default: the two kinds are genuinely different errands
 *            and a single home flattens that.
 *  centred   Everything in the middle. One rule, no exceptions to learn — at
 *            the cost of an Undo you were free to ignore demanding the whole
 *            screen.
 *  nav       Everything hung off the nav column. Keeps the feature beside the
 *            thing it changes — at the cost of a decision that must be answered
 *            sitting in the corner of the eye.
 */
export const TEMPLATE_MESSAGE_PLACEMENTS = [
  "by-kind",
  "centred",
  "nav",
] as const;

export type TemplateMessagePlacement =
  (typeof TEMPLATE_MESSAGE_PLACEMENTS)[number];

export const TEMPLATE_MESSAGE_PLACEMENT_LABELS: Record<
  TemplateMessagePlacement,
  string
> = {
  "by-kind": "By kind",
  centred: "All centred",
  nav: "All on the nav",
};

/**
 * What happens to the sub-accounts on a template when it is deleted.
 *
 *  unlink  They keep the navigation they have and simply stop receiving
 *          updates. Nothing on their screen changes. The default, because
 *          deleting a template is a tidying action in the agency's own list and
 *          should not reach into seven other people's workspaces.
 *  revert  They go back to the shipped navigation. Honest that the link is
 *          gone — at the price of changing seven navs as a side effect of a
 *          cleanup nobody else asked for.
 */
export const TEMPLATE_DELETE_MODES = ["unlink", "revert"] as const;

export type TemplateDeleteMode = (typeof TEMPLATE_DELETE_MODES)[number];

export const TEMPLATE_DELETE_MODE_LABELS: Record<TemplateDeleteMode, string> = {
  unlink: "Unlink, keep their nav",
  revert: "Revert them to default",
};

/**
 * How the templates menu is ordered.
 *
 *  verbs-first  What shipped: "Save to X", "Create new template", "Apply a
 *               template" as three rows, each opening a list or a form. The
 *               menu is a list of things you can DO, and the templates
 *               themselves are one level down inside one of them — so the
 *               question people actually arrive with, "which arrangements do I
 *               have", is the one thing the menu does not answer.
 *  list-first   The templates ARE the menu, and each row carries its own verbs
 *               — the Google Docs paragraph-styles model. Applying is the row;
 *               updating, renaming, duplicating and deleting are its ⋯. One
 *               row at the foot saves what you have as a new one. The default:
 *               it makes the set visible without a drill, and it puts every
 *               operation on the thing it operates on rather than asking you to
 *               pick the verb and then the noun.
 */
export const TEMPLATE_MENU_SHAPES = ["verbs-first", "list-first"] as const;

export type TemplateMenuShape = (typeof TEMPLATE_MENU_SHAPES)[number];

export const TEMPLATE_MENU_SHAPE_LABELS: Record<TemplateMenuShape, string> = {
  "verbs-first": "Verbs first",
  "list-first": "Templates first",
};

/**
 * What happens when a pushed template and a local change touch the same thing.
 *
 * The merge already keeps local edits: a push rebases onto whatever the account
 * did for itself, so a renamed row stays renamed. The question is what to do
 * when both sides moved the SAME property, where "keep local" is a decision
 * being taken silently on somebody's behalf.
 *
 *  silent    Local wins and nothing is said. What shipped.
 *  flag      Local still wins, and the account is marked as diverged from the
 *            template so it can be seen and counted. Says what happened without
 *            asking anyone to act.
 *  resolve   Local wins for now, and the account is offered the three ways out
 *            the note describes — take the template's version, keep mine, or
 *            split off into a template of my own. The default.
 */
export const TEMPLATE_CONFLICTS = ["silent", "flag", "resolve"] as const;

export type TemplateConflict = (typeof TEMPLATE_CONFLICTS)[number];

export const TEMPLATE_CONFLICT_LABELS: Record<TemplateConflict, string> = {
  silent: "Local wins, quietly",
  flag: "Flag the divergence",
  resolve: "Offer a way out",
};

/**
 * What an agency finds in the template list before it has made anything.
 *
 *  default-only  The HighLevel default and nothing else. The agency builds its
 *                own set, which is what actually happens — a dental preset
 *                written by us is a guess at somebody else's business, and an
 *                agency that has five of them has five arrangements it did not
 *                choose sitting above the ones it did. The default: an empty
 *                list is also the honest zero state, and it makes "Save as new
 *                template" the obvious next move rather than one row among six.
 *  presets       The five worked examples as well. Useful for showing the list
 *                full, and for arguing that a starting point beats a blank
 *                page — at the cost of a menu whose first impression is five
 *                things nobody here made.
 */
export const TEMPLATE_SEEDS = ["default-only", "presets"] as const;

export type TemplateSeed = (typeof TEMPLATE_SEEDS)[number];

export const TEMPLATE_SEED_LABELS: Record<TemplateSeed, string> = {
  "default-only": "Default only",
  presets: "Default and presets",
};

/**
 * Where saving an arrangement lives.
 *
 *  split    Two places: "Update to match" on the template's own ⋯, and "Save as
 *           new template" as a row at the foot. Which one you want depends on
 *           whether you are already on a template — a fact the menu knows and
 *           makes you work out anyway.
 *  unified  One row, "Save template", opening a dialog that asks which: update
 *           the one you are on, or keep this as a new one. The default. The two
 *           are the same gesture at different scopes, and the dialog is where
 *           the difference that matters — how many other accounts move — can
 *           actually be stated beside each option.
 */
export const TEMPLATE_SAVE_SHAPES = ["split", "unified"] as const;

export type TemplateSaveShape = (typeof TEMPLATE_SAVE_SHAPES)[number];

export const TEMPLATE_SAVE_SHAPE_LABELS: Record<TemplateSaveShape, string> = {
  split: "Two rows",
  unified: "One row",
};

/**
 * Where renaming, duplicating and deleting a template live.
 *
 * The ⋯ was doing two unrelated jobs. Applying is about the nav in front of
 * you; renaming and deleting are about the template as an object in a library,
 * which is a different errand on a different schedule.
 *
 *  on-row  Every row carries a ⋯ with all of it. Everything is one click away,
 *          and the picker is also a file manager.
 *  manage  The list is a pure picker — click a row, get that arrangement — and
 *          library work sits behind one "Manage templates" row: the menu
 *          people open twenty times a day stops carrying the controls they
 *          need twice a month.
 *
 * `on-row` is the shipped answer (Sep 16) — see the note at the default. This
 * block called `manage` "the default" until Sep 29, which it had not been for
 * a fortnight: the two sat four hundred lines apart and only one of them got
 * updated. Stated here as an argument and settled there, which is the way
 * round that survives the next change.
 */
export const TEMPLATE_ACTION_HOMES = ["on-row", "manage"] as const;

export type TemplateActionHome = (typeof TEMPLATE_ACTION_HOMES)[number];

export const TEMPLATE_ACTION_HOME_LABELS: Record<TemplateActionHome, string> = {
  "on-row": "On each row",
  manage: "Behind Manage",
};

/**
 * What a sub-account's layout IS — the model every other template axis sits on.
 *
 * The one axis in this file that is not a styling question or a placement
 * question. It decides whether a layout is a thing an account can hold for
 * itself, and the two answers produce different products.
 *
 * `one-template`  A sub-account is always on exactly one thing: the HighLevel
 *                 default, or one named template. There is no third state, no
 *                 per-account tweak sitting on top of a template, and no
 *                 private divergence for anyone to reconcile. Editing a nav is
 *                 therefore always editing a TEMPLATE, and the editor asks
 *                 which one the change belongs to — update the one this
 *                 account is on, which moves everybody on it, or split off
 *                 into a new one, which moves only this account. The default,
 *                 and the model the flow diagram describes.
 *
 *                 The case for it is not simplicity for its own sake: local
 *                 state means a version history per sub-account and a
 *                 reconciliation every time a template moves, which is the
 *                 machinery `templateConflict` exists to stage-manage. Ruling
 *                 it out deletes that whole class of question — at the price
 *                 of template proliferation, since the only way to make one
 *                 account differ is to name a template for it.
 *
 * `local-edits`   What was built first. An account takes a template as a
 *                 starting point and may then drift from it; a later push
 *                 rebases onto whatever it did for itself, and where both
 *                 sides moved the same row there is a collision to resolve.
 *                 Kept, not deleted: it is the model to argue the default
 *                 against, and several axes below only mean anything here.
 *
 * Switching to `one-template` settles four other axes, so they are clamped in
 * `theme-provider`'s `effective` rather than left to disagree: propagation is
 * `managed` (an update that reached nobody would make "update this template"
 * a lie), conflicts are moot, the delete mode becomes a question the delete
 * dialog asks out loud instead of a preference, and the "My layout / HighLevel
 * default" switch in the edit card is the third state by another name.
 */
export const LAYOUT_MODELS = ["one-template", "local-edits"] as const;

export type LayoutModel = (typeof LAYOUT_MODELS)[number];

export const LAYOUT_MODEL_LABELS: Record<LayoutModel, string> = {
  "one-template": "One template each",
  "local-edits": "Local edits",
};

/**
 * What happens on screen when a row is pinned.
 *
 * Pinning is the one action in the nav whose result lands somewhere other than
 * where you clicked — from a flyout, from the Recents panel, from search, the
 * row joins a list in the sidebar that you may not even have been looking at.
 * The state changes correctly and silently, and people press it twice because
 * nothing told them where it went.
 *
 *  off      What shipped. The pin fills, the list is different next time you
 *           look at it.
 *  mark     No travel: the row lands and its new home flashes once. Cheapest,
 *           and enough when the destination is already in view.
 *  flight   A ghost of the row arcs from the pin you pressed to the top of the
 *           list and fades into it. The only option that answers "where did it
 *           go" for somebody whose eye is on a panel three surfaces away.
 *  settle   No ghost: the row itself slides into its new slot and the list
 *           reflows around it — and slides back OUT of that slot when the pin
 *           is removed. Quieter than flight, and it only reads when the
 *           destination is on screen.
 *  hilite   The row's ground washes yellow and fades, arriving and leaving
 *           alike. No travel and no reflow to read: it marks WHICH row the
 *           press was about, which is the half of the question the other
 *           treatments answer by implication. The one option that treats
 *           pinning and unpinning as the same event seen twice.
 *
 * Unpinning is silent under `off`, `mark` and `flight`. Under `mark` it has
 * nothing to flash — the slot it would mark is the one being vacated — and a
 * chip flying back to a pin button nobody is looking at is an animation about
 * the wrong end of the action.
 */
/**
 * How a sub-account travels when it is pinned to the rail.
 *
 * The nav's own pin has had an answer to this since PIN_FEEDBACKS; the
 * account rail had none, because its rows only animated while the directory
 * was filled — so pinning from the strip re-sorted the column between frames
 * and the row you pressed was simply somewhere else.
 *
 *  recents  Exactly what a row joining the RECENT run already does when you
 *           switch accounts: it travels from where it was to where it now
 *           belongs, and the rows it displaces cascade after it 26ms apart.
 *           Not a lookalike — the same FLIP, the same stagger, the same
 *           curve, because the ask was "the recents animation" and the
 *           recents animation already exists. The first pass invented a
 *           rise-from-below instead, which the recents run has never used
 *           and which Ashwin spotted immediately. Oct 28.
 *  settle   The nav's own pinned-row arrival, borrowed whole: the row fades
 *           up into its destination slot (`pin-landed-settle`, 10px and a
 *           hair of scale) rather than travelling across the column. The
 *           FLIP leaves that row alone while it plays, or the two would
 *           fight over `transform`.
 *
 * Unpinning plays the same move read backwards under either, because a row
 * that animates in and then vanishes out is a list telling you half of what
 * it did.
 */
export const RAIL_PIN_MOTIONS = ["recents", "settle"] as const;

export type RailPinMotion = (typeof RAIL_PIN_MOTIONS)[number];

export const RAIL_PIN_MOTION_LABELS: Record<RailPinMotion, string> = {
  recents: "Travel, like Recents",
  settle: "Settle into the slot",
};

export const PIN_FEEDBACKS = [
  "off",
  "mark",
  "flight",
  "settle",
  "hilite",
] as const;

export type PinFeedback = (typeof PIN_FEEDBACKS)[number];

export const PIN_FEEDBACK_LABELS: Record<PinFeedback, string> = {
  off: "Nothing",
  mark: "Flash the slot",
  flight: "Fly to the list",
  settle: "Slide into place",
  hilite: "Yellow highlight",
};

/**
 * How the save dialog's two answers are drawn.
 *
 * `accordion` each option owns what belongs to it: choosing "Update" opens the
 *            table of sub-accounts inside that option, choosing "Create a new
 *            template" opens the name field inside that one. The consequence of
 *            an answer sits under the answer, so the dialog only ever shows the
 *            detail for the branch you are actually on.
 *
 *            Only the update option carries a chevron. Its body is a disclosure
 *            — information you may or may not want — and the chevron says there
 *            is more behind it. The name field is not optional detail; it is the
 *            rest of the sentence, and a chevron over a required input invites
 *            you to close the thing you have to fill in.
 *
 * `list`     the options as two plain radios with their detail stacked below
 *            the pair. What was built first, and the comparison: it puts both
 *            bodies in one column, so the thing that opened is a row away from
 *            the thing that opened it.
 */
export const TEMPLATE_SAVE_LAYOUTS = ["accordion", "list"] as const;

export type TemplateSaveLayout = (typeof TEMPLATE_SAVE_LAYOUTS)[number];

export const TEMPLATE_SAVE_LAYOUT_LABELS: Record<TemplateSaveLayout, string> = {
  accordion: "Accordion",
  list: "Plain radios",
};

export const LEGACY_FOOT_CONTROLS = ["off", "menu", "pills"] as const;

export type LegacyFootControl = (typeof LEGACY_FOOT_CONTROLS)[number];

export const LEGACY_FOOT_CONTROL_LABELS: Record<LegacyFootControl, string> = {
  off: "Hidden",
  menu: "More menu",
  pills: "Hover pills",
};

/**
 * Whether the new nav carries a standing "Switch nav" button at its foot.
 *
 * Off by default (Sep 10). It is scaffolding: a real account has one nav, and
 * the button exists so a reviewer can cross between the two — which the
 * prototype panel already does, from outside the surface being reviewed. A
 * control that only exists because this is a prototype makes the prototype
 * slightly not the thing it is a prototype of.
 *
 * On, it is back beside Edit nav, which is where the comparison wants it when
 * someone is being walked through both navs live.
 */
export const NAV_SWITCH_BUTTON_DEFAULT = false;

/**
 * Whether the agency nav offers the edit experience.
 *
 * Off by default (Sep 10). The agency tree is thirteen fixed buckets of
 * platform IA: renaming one, hiding one and reordering them is a real and
 * smaller set of verbs than the sub-account's, and the card built for the
 * sub-account brings a mode, a Save, a Discard and an overflow menu of tools
 * that mostly do not apply. Reviewing the proposal is easier without a control
 * arguing for a story nobody has asked for yet.
 *
 * On, the agency gets the same card the sub-account does, backed by its own
 * store — which is how the question gets looked at if it comes back.
 */
export const AGENCY_EDIT_NAV_DEFAULT = false;

/**
 * Which mark every AI surface wears.
 *
 * One glyph, four mountings. The sparkle is the product's own `auto_awesome`,
 * handed over Oct 5; what the axis compares is how much of an OBJECT the mark
 * should be, and how loud its ground is.
 *
 *  disc      Sparkles on a purple gradient disc. The default since Oct 5,
 *            when the squircle it replaced was cut — a rounded square was the
 *            right argument (every other round thing here is a person or a
 *            place) and the wrong shape in the pill, where it read as a
 *            button inside a button.
 *  discSoft  The same disc on a lighter ramp: a pale purple into the brand
 *            purple rather than violet into near-black indigo. Carries far
 *            less weight at the foot of the nav, which is either the relief
 *            or the point of losing it.
 *  glyph     No ground at all: the sparkle in purple, nothing behind it. The
 *            lightest answer, and the only one that reads as an icon in a row
 *            of icons rather than as a badge. Also the only one with no
 *            contrast floor of its own — it sits on whatever is behind it.
 *  pinwheel  The Aug 13 mark: a conic gradient donut with a star in the hole.
 *            Kept because a replacement nobody can see the before of is a
 *            replacement nobody can judge — though the motion came off every
 *            mark, so this is the pinwheel standing still.
 */
/**
 * Where the accounts directory opens.
 *
 *  rail     The Aug 13 arrangement: the 56px rail WIDENS into a 340px panel —
 *           one surface growing rather than two meeting at an edge. It ends up
 *           standing over the nav beside it, which is the complaint: the panel
 *           is 340 and the sidebar is 328, so it overhangs by 12px and casts
 *           onto the canvas, and nothing on screen says whether the nav is
 *           still there underneath.
 *  sidebar  The panel takes the sidebar's own footprint exactly — rail plus
 *           nav, full height — and the canvas is untouched beside it. The
 *           sidebar has BECOME the directory rather than been covered by it,
 *           which is the reading Ashwin asked for on Oct 5.
 *
 * A collapsed sidebar widens to the expanded width while this is up and
 * shrinks back on close: the alternative is a 120px directory, and account
 * names with addresses under them do not survive 120px. The sidebar moving is
 * the lesser cost.
 *
 * `sidebar` is the default as of Oct 5. `rail` shipped first only because it
 * was the arrangement that already existed — and the 12px overhang it leaves
 * is not a tuning problem but the shape of the idea: a panel that grows out of
 * one column and lands across two has no edge it can honestly stop at.
 */
/**
 * Whether the account rail survives the nav collapsing.
 *
 *  keep  Both columns stay. Collapsing the nav narrows one of two strips and
 *        leaves 120px of chrome down the left — which is the state Ashwin
 *        called out on Oct 5: you collapse to look at the work, and the work
 *        got 208px back out of a possible 328.
 *  hide  The rail goes with it, and the collapsed nav grows an All accounts
 *        door in its place. One strip, 64px, and switching account is still
 *        one click — it just costs a panel instead of a column.
 *
 * `hide` is the default, as of Oct 5. It shipped as `keep` on the argument
 * that the rail is the thing being evaluated here and one that disappears
 * under a common state is one nobody sees — which was a worry about the
 * PROTOTYPE rather than about the product, and the wrong thing to settle a
 * default on. Collapsing is a request for room; answering it by returning
 * 208px of a possible 328 is answering most of a question. The rail is still
 * one click away, and `keep` is one click away in here.
 */
export const COLLAPSED_RAILS = ["keep", "hide"] as const;

export type CollapsedRail = (typeof COLLAPSED_RAILS)[number];

export const COLLAPSED_RAIL_LABELS: Record<CollapsedRail, string> = {
  keep: "Stays",
  hide: "Hides, with a door in the nav",
};

/**
 * Where the Recents panel's tab switcher sits.
 *
 *  row     A control of its own under the panel's title — today's layout.
 *          Title names the panel, switcher chooses the half.
 *  header  The switcher REPLACES the title, so the header row is tabs and a
 *          close and nothing else. The tabs name the panel better than the
 *          title did — "Recently visited" says what you are looking at, where
 *          "Recents" says it again one line up — and it buys back a whole row
 *          in a panel that is mostly list. Ashwin, Oct 5.
 *
 * `row` stays the default: the header version is the thing being evaluated.
 */
export const PANEL_TAB_PLACES = ["row", "header"] as const;

export type PanelTabPlace = (typeof PANEL_TAB_PLACES)[number];

export const PANEL_TAB_PLACE_LABELS: Record<PanelTabPlace, string> = {
  row: "A row of its own",
  header: "In the header, instead of the title",
};

/**
 * How that switcher is drawn.
 *
 *  segmented  Two halves in a track, the chosen one filled. Reads as a
 *             CONTROL — a thing you operate — which is right for a choice
 *             between two views of one panel.
 *  line       Tabs hugging their labels with a rule under the chosen one.
 *             Reads as NAVIGATION — places you move between — and takes less
 *             ink, which matters once the switcher is sharing the header row
 *             with a close button.
 *
 * Left-aligned and hugging rather than split evenly: a line tab's underline is
 * a mark under the WORDS, and stretching each half to 50% leaves the rule
 * running out past the label into empty space. That is also what keeps room
 * for the close button in the header placement.
 */
/**
 * Which half the Recents panel opens on.
 *
 *  recent     Recently visited, which is what the row you clicked is called.
 *  directory  All products, treating "View all" as a request for the
 *             catalogue rather than for more of the history.
 *
 * The question is what "View all" means on a block headed Recents: all of the
 * RECENTS, or all of the products. The row's own words say the first and the
 * second is what a reader short of a destination usually wants, which is why
 * this is an axis rather than a fix. Ashwin, Oct 5.
 *
 * Read only when the panel is actually showing both halves — with one, there
 * is no choice to make and the axis is silent rather than wrong.
 */
export const PANEL_OPEN_TABS = ["recent", "directory"] as const;

export type PanelOpenTab = (typeof PANEL_OPEN_TABS)[number];

export const PANEL_OPEN_TAB_LABELS: Record<PanelOpenTab, string> = {
  recent: "Recently visited",
  directory: "All products",
};

export const PANEL_TAB_STYLES = ["segmented", "line"] as const;

export type PanelTabStyle = (typeof PANEL_TAB_STYLES)[number];

export const PANEL_TAB_STYLE_LABELS: Record<PanelTabStyle, string> = {
  segmented: "Button group",
  line: "Line tabs",
};

/**
 * What resting on the account rail does.
 *
 *  expand  The strip slides out to 216px and the account names ride along —
 *          the shipped behaviour. Reads the whole list at a glance, at the
 *          cost of a column that moves whenever the pointer crosses it on the
 *          way somewhere else.
 *  static  It stays 56px and the names arrive as tooltips instead. Every
 *          interaction is unchanged: a tile switches account, the waffle opens
 *          All accounts, the agency plate goes to agency scope. Only the
 *          reading changes — one name on demand rather than all of them at
 *          once.
 *
 * Nothing is lost but the pin MARK, which the collapsed strip has never drawn:
 * a 32px tile with a logo in it has nowhere to put a second glyph, and the two
 * runs still sit pinned-first so position carries the distinction. It was
 * never a control — see RailRow's note — so there is nothing here you can only
 * do by hovering.
 *
 * The directory's own morph is NOT governed by this. Under
 * `directoryPlacement: "rail"` the strip widens to 340px to become the panel,
 * and that is a click, not a hover — suppressing it would leave that placement
 * with no way to open. Ashwin, Oct 5.
 *
 * `static` is the default, same day. The peek shipped first because reading
 * eleven logos is genuinely hard and the names fix it — but it fixes it by
 * moving a column that sits along the edge every pointer crosses on its way to
 * the nav, so the cost is paid constantly and the benefit only when you are
 * actually looking for an account. A tooltip pays it the other way round.
 */
/**
 * Where the sub-account tiles sit in the strip's height.
 *
 *  centre  The run is centred vertically, with the agency plate alone holding
 *          the top — the shipped arrangement. It puts the accounts on the
 *          screen's own midline, which is where a pointer travelling up the
 *          edge meets them soonest.
 *  top     They start directly under the agency block. The strip reads as one
 *          list from the top down, the way every other column in this shell
 *          does, and the tiles stop moving as the set changes length — a
 *          centred run of eleven and a centred run of four put the same
 *          account in two different places.
 *
 * Only ever a question when the list FITS. Outgrow the strip and both answers
 * are the same: the run starts at the top and scrolls, because there is
 * nothing left to centre. Ashwin asked for the choice on Oct 5.
 */
/**
 * What the sub-account rail draws on its tiles.
 *
 *  marks     Whatever each account has — an uploaded logo, a drawn glyph on
 *            its own gradient, or initials where it has neither. What ships,
 *            and the argument is scanning: you recognise a shape and a
 *            colour before you read a name, which is the only thing that
 *            makes a strip of fourteen tenants usable at 24px.
 *  initials  Two letters on grey, for every account alike. The honest
 *            picture of a fleet that has not branded itself: most real
 *            sub-accounts never upload anything, so a rail of twelve
 *            distinct colourful marks is a prototype flattering its own
 *            fixtures. It is also the only way to see what the strip's
 *            RHYTHM is doing without colour carrying it.
 *  tinted    Two letters, on the account's own gradient. The middle answer,
 *            and the one a real fleet probably wants: letters are what a
 *            tenant that uploaded nothing actually has, and the hue is what
 *            makes eleven of them scannable anyway. Nobody reads a monogram
 *            at 26px — they recognise a colour and confirm it with a
 *            letter, which is why the grey version degrades at length and
 *            this one does not.
 *
 *            The gradient is not invented per account: `accountColorFor`
 *            hashes the id into a fixed palette of twelve HighRise hues,
 *            each run 600 → 400. That is the part to hand to engineering —
 *            a thousand tenants need a rule, not a thousand swatches. See
 *            `lib/account-color.ts`, which states the rule in three lines
 *            and says which hues are held back and why.
 *
 * The agency's own mark is exempt under both. It is the product's mark
 * rather than a tenant's, it is the one tile that is always the same tile,
 * and reducing it to letters would be the rail forgetting whose it is.
 */
export const RAIL_AVATARS = ["marks", "initials", "tinted"] as const;
export type RailAvatar = (typeof RAIL_AVATARS)[number];
export const RAIL_AVATAR_LABELS: Record<RailAvatar, string> = {
  marks: "Logos and glyphs",
  initials: "Initials on grey",
  tinted: "Initials on colour",
};

export const RAIL_TILE_ALIGNS = ["centre", "top"] as const;

export type RailTileAlign = (typeof RAIL_TILE_ALIGNS)[number];

export const RAIL_TILE_ALIGN_LABELS: Record<RailTileAlign, string> = {
  centre: "Centred",
  top: "Under the agency",
};

/**
 * What a rest has to land ON for the names to open.
 *
 *  tiles   An account. The strip opens because you paused on a mark whose
 *          name you wanted, which is a real reading of the gesture — and it
 *          is the version the rail shipped with.
 *  column  Anywhere inside the strip, its empty foot included. The honest
 *          one: a 56px column of ten marks is mostly EMPTY below them, and
 *          a surface that answers the pointer in its top third and ignores
 *          it in the rest reads as broken rather than as precise. The target
 *          is also the thing you are aiming at — the rail — rather than a
 *          32px circle inside it, which is a tenth of the area and the
 *          difference between a gesture that works first time and one you
 *          learn to aim.
 *
 * Only meaningful while `railHover` is `expand`; under `static` nothing
 * opens, so there is no zone to pick. Ashwin, Oct 15.
 */
/**
 * Whether the agency keeps its row while a selection is running.
 *
 * `agencySorted` and `agencyHeadsPinned` put the agency in the run, and
 * manage mode is for acting on sub-accounts in bulk — so the agency is the
 * one row in the list that no bulk action can reach. It already refuses the
 * checkbox and the click (see `pickable`), which leaves a row that is
 * visibly inert among forty that are not: present, untickable, and silent
 * about why.
 *
 * Hidden, the list while picking is exactly the set you can act on, which is
 * the honest reading of "select accounts". The cost is that the strip
 * reshuffles as you enter the mode — one row leaves and the rest move up —
 * and that the route to agency scope disappears mid-errand. Both are real
 * and neither outweighs a permanently dead row at the head of a list of
 * checkboxes. Hidden by default, Ashwin, Oct 15.
 */
export const MANAGE_AGENCY_ROWS = ["hidden", "shown"] as const;

export type ManageAgencyRow = (typeof MANAGE_AGENCY_ROWS)[number];

export const MANAGE_AGENCY_ROW_LABELS: Record<ManageAgencyRow, string> = {
  hidden: "Leaves the list",
  shown: "Stays, untickable",
};

export const RAIL_HOVER_ZONES = ["column", "tiles"] as const;

export type RailHoverZone = (typeof RAIL_HOVER_ZONES)[number];

export const RAIL_HOVER_ZONE_LABELS: Record<RailHoverZone, string> = {
  column: "Anywhere in the rail",
  tiles: "The account marks only",
};

export const RAIL_HOVERS = ["expand", "static"] as const;

export type RailHover = (typeof RAIL_HOVERS)[number];

export const RAIL_HOVER_LABELS: Record<RailHover, string> = {
  expand: "Opens the names",
  static: "Stays collapsed",
};

/**
 * What opens the rail's names (Dec 21, 2026, /rail-trigger). Sean flagged
 * the rail opening too easily on hover. Click only: hover does nothing, a
 * click on the rail's empty space opens it, and it stays open until a click
 * outside, Esc, or a pick. Ashwin, Dec 21.
 */
export const RAIL_OPEN_ONS = ["hover", "click"] as const;
export type RailOpenOn = (typeof RAIL_OPEN_ONS)[number];
export const RAIL_OPEN_ON_LABELS: Record<RailOpenOn, string> = {
  hover: "Hover",
  click: "Click only",
};

/**
 * A cue on the shut rail while the pointer is on it (Dec 22, 2026, Khoi's
 * /rail-trigger feedback): before the names open, the strip shows it is a
 * surface you can also click. Off on the main URL; Darker on /rail-trigger.
 */
/**
 * What fades in the sidebar's Search while the rail's dash shows its search
 * icon (Dec 23, 2026), so 2 search icons never compete. Faded, not hidden.
 *  contents  The magnifier and the "Search" text only; the box and ⌘K stay.
 *  field     The whole Search field.
 */
/**
 * What the pointer has to be on for the dash to turn into search (Dec 23,
 * 2026): anywhere on the shut rail (default), or the dash itself.
 */
export const RAIL_DASH_TRIGGERS = ["rail", "dash"] as const;
export type RailDashTrigger = (typeof RAIL_DASH_TRIGGERS)[number];
export const RAIL_DASH_TRIGGER_LABELS: Record<RailDashTrigger, string> = {
  rail: "Anywhere on the rail",
  dash: "On the dash",
};

// "none" (Dec 23, later): the sidebar Search stays exactly as it is.
export const RAIL_DASH_FADES = ["contents", "field", "none"] as const;
export type RailDashFade = (typeof RAIL_DASH_FADES)[number];
export const RAIL_DASH_FADE_LABELS: Record<RailDashFade, string> = {
  contents: "Icon and text",
  field: "Whole field",
  none: "No change",
};

export const RAIL_HOVER_CUES = ["none", "darker", "stroke", "dashed"] as const;
export type RailHoverCue = (typeof RAIL_HOVER_CUES)[number];
export const RAIL_HOVER_CUE_LABELS: Record<RailHoverCue, string> = {
  none: "None",
  darker: "Darker",
  stroke: "Stroke",
  dashed: "Dashed",
};

/**
 * How long a rest on the account rail waits before the names open, in ms.
 *
 * 800 by default (Ashwin, Oct 22), up from the 500 the rail shipped with:
 * long enough that a pass across the strip on the way to the page never opens
 * it. The rest are here to feel where a deliberate rest stops being
 * distinguishable from a wait. Closing keeps its own 250.
 */
export const RAIL_HOVER_DELAYS = [
  "500",
  "700",
  "800",
  "900",
  "1000",
  "1500",
  "2000",
] as const;

export type RailHoverDelay = (typeof RAIL_HOVER_DELAYS)[number];

export const RAIL_HOVER_DELAY_LABELS: Record<RailHoverDelay, string> = {
  500: "500 ms",
  700: "700 ms",
  800: "800 ms",
  900: "900 ms",
  1000: "1 s",
  1500: "1.5 s",
  2000: "2 s",
};

/**
 * Where the accounts directory opens.
 *
 *  rail      A panel over the nav, docked to the rail's edge.
 *  sidebar   The whole left column becomes the directory.
 *  names     The rail itself fills. See RAIL_FILL_MORPHS for the animation.
 *
 * `names` is the Oct 6 proposal and a different idea from the other two: there
 * is no panel at all. The rail is already showing names — under this placement
 * its open width is the sidebar's less a hair, so hovering gives you the
 * named strip before you have clicked anything — and pressing All accounts
 * simply fills the column you are already looking at with every account there
 * is, pinned first. Nothing arrives from off-screen and nothing covers
 * anything: the surface you are pointing at becomes the surface you asked for.
 *
 * It locks open while it is filled, which the hover-expanded rail does not.
 * Browsing forty accounts is not a gesture you hold a pointer through, and a
 * column that collapsed when you crossed it would make the list unusable. It
 * leaves by the ✕ on its own header, by choosing an account, or by Esc.
 */
export const DIRECTORY_PLACEMENTS = ["rail", "sidebar", "names"] as const;

export type DirectoryPlacement = (typeof DIRECTORY_PLACEMENTS)[number];

export const DIRECTORY_PLACEMENT_LABELS: Record<DirectoryPlacement, string> = {
  rail: "Over the nav",
  sidebar: "Fills the sidebar",
  names: "Fills the rail",
};

/**
 * How the rail's head changes when the strip fills. See DIRECTORY_PLACEMENTS.
 *
 * Three readings of one moment, kept as an axis because the right answer is
 * the one that looks right rather than the one that argues best — Ashwin asked
 * to see all three.
 *
 *  header   The All accounts row changes job. It stays exactly where it is,
 *           the waffle gives way, a ✕ arrives at its right and the search
 *           field opens underneath, pushing the list down. One element,
 *           becoming the thing it opened.
 *  descend  The row holds still and a header block comes down over it from
 *           behind the agency plate. Two elements, one arriving — the
 *           reading where the directory is a thing that was always there.
 *  unfold   Nothing changes but the height: the row keeps its waffle, gains
 *           its ✕, and the search unfolds below. The most restrained of the
 *           three, and the one that treats filling as a disclosure rather
 *           than as a change of surface.
 */
/**
 * Whether the filled rail keeps the agency plate above the list.
 *
 * On, the plate is the fixed point the directory hangs from — you are still
 * inside this agency, and the list is its accounts. Off, the list is the whole
 * surface and the head starts at the window's top.
 *
 * The plate does not vanish when it goes: it travels up and out, and the list
 * closes the gap behind it. Which is the honest animation — the thing left,
 * it was not swapped for a different arrangement — and the only one that
 * keeps the rows' own morph legible, since they are moving at the same time.
 *
 * OFF by default, Oct 6. Seen filled, the plate is a row you cannot choose
 * sitting on top of forty you can — and the head already names the agency's
 * directory, so the scope is stated either way. The list gets the height
 * instead, which at forty rows is what the surface is short of.
 */
export const RAIL_FILL_AGENCY_DEFAULT = false;

/**
 * Whether an opened rail keeps the collapsed strip's own column.
 *
 * Collapsed, the marks are centred in a 56px strip — 12 a side of a 32px
 * tile, so x=28 — and that midline is where the eye has learned to find
 * them. (It was 30 until Oct 19, when the shut gutters went symmetric and
 * the tile moved onto the rail's own centre line.)
 * Opening drops the inset to 6, because a 216px row has no midline to hold
 * and the names want the width; the cost is that every mark jumps 8px left at
 * the moment the column opens, which reads as the logos sliding rather than
 * the names arriving. Ashwin caught it on Oct 6 across all three placements.
 *
 * On, the open column is padded so the marks stay on the collapsed midline:
 * the row's own box is centred on x=30 whatever the open state is, so the
 * logos do not move at all and only the labels change. It costs the names
 * about 8px of width, which at this column's size they can afford.
 *
 * OFF by default, Oct 6. The open column pads by 10 now rather than the 6 it
 * did when this axis was written, which takes most of the jump out on its own
 * — and the remaining few pixels cost less than the inset does in a list of
 * forty names. On is still the arrangement where the logos do not move at all.
 */
export const RAIL_HOLD_INSET_DEFAULT = false;

/**
 * What the filled rail falls back to when it closes.
 *
 *  names     The strip stays open at its names width, exactly as a hovered
 *            rail does, and settles shut when the pointer leaves it.
 *  collapse  Straight back to the 56px strip.
 *
 * `names` by default. Closing the directory is a smaller act than leaving the
 * rail — you are done choosing, not done with the strip — and collapsing to
 * marks answers a question nobody asked. It also keeps the exit continuous
 * with the entrance: the fill began from the named column, so unfilling should
 * land back on it rather than two states further out.
 *
 * Only the `names` placement has anything to fall back TO; the other two are
 * panels, and a panel closing leaves the rail wherever the pointer has it.
 */
/**
 * What colour the ADMIN actions wear.
 *
 * There are two kinds of primary button in this product and they have been
 * wearing one colour. A tenant-facing primary — Save this funnel, Send this
 * campaign — is the account's accent, and it should be: the accent is the
 * tenant's own brand and those buttons are part of their product. The
 * Switchyard surfaces are not. Bulk actions across forty sub-accounts,
 * attaching a nav template, discarding an edit session: that is the agency
 * operating ON the accounts rather than working inside one, and painting it
 * in the client's brand says the client did it.
 *
 * Neutral by default as of Oct 8. Grey also survives the thing blue cannot —
 * the accent is per account, so an admin moving between tenants watched the
 * same destructive button change hue, which is the one place a colour has to
 * hold still.
 *
 * DELETE is exempt and stays red wherever it is, because that is not an
 * accent decision: red is what the control means.
 */
export const ADMIN_ACCENTS = ["grey", "blue"] as const;

export type AdminAccent = (typeof ADMIN_ACCENTS)[number];

export const ADMIN_ACCENT_LABELS: Record<AdminAccent, string> = {
  grey: "Neutral",
  blue: "The accent",
};

export const RAIL_FILL_RESTS = ["names", "collapse"] as const;

export type RailFillRest = (typeof RAIL_FILL_RESTS)[number];

export const RAIL_FILL_REST_LABELS: Record<RailFillRest, string> = {
  names: "Keeps the names",
  collapse: "Back to the strip",
};

export const RAIL_FILL_MORPHS = ["header", "descend", "unfold"] as const;

export type RailFillMorph = (typeof RAIL_FILL_MORPHS)[number];

export const RAIL_FILL_MORPH_LABELS: Record<RailFillMorph, string> = {
  header: "Row becomes header",
  descend: "Header descends",
  unfold: "Search unfolds",
};

/**
 * Whether the directory's checkboxes are standing or summoned.
 *
 *  always  Every row wears a checkbox the whole time the bulk switch is on.
 *  button  A "Select" in the header, iOS-style; the boxes arrive when it is
 *          pressed and leave on Cancel. In select mode a row TICKS rather
 *          than switching account — two meanings on one row is the thing the
 *          mode exists to avoid.
 *
 * `button` is the default. The panel's first job is switching account, and a
 * column of checkboxes down the left of it announces a second job before
 * anyone has asked for one — which is the hesitation the bulk switch's own
 * note already worries about. Ashwin, Oct 5.
 */
export const DIRECTORY_SELECTS = ["button", "always"] as const;

export type DirectorySelect = (typeof DIRECTORY_SELECTS)[number];

export const DIRECTORY_SELECT_LABELS: Record<DirectorySelect, string> = {
  button: "Behind \u201cSelect\u201d",
  always: "Always visible",
};

export const AI_MARKS = ["disc", "discSoft", "glyph", "pinwheel"] as const;

export type AiMarkStyle = (typeof AI_MARKS)[number];

export const AI_MARK_LABELS: Record<AiMarkStyle, string> = {
  disc: "Sparkle disc",
  discSoft: "Sparkle disc, light",
  glyph: "Sparkle only",
  pinwheel: "Gradient pinwheel",
};

export const AI_BUTTON_STYLES = ["gradient", "outline"] as const;

export type AiButtonStyle = (typeof AI_BUTTON_STYLES)[number];

export const AI_BUTTON_STYLE_LABELS: Record<AiButtonStyle, string> = {
  gradient: "Purple fill",
  outline: "Outline",
};

/**
 * Where the docked Ask AI panel's top edge sits.
 *
 *  canvas  Level with the canvas, below the app bar, taking the same top,
 *          bottom and right margins. The default: docked means the page has
 *          made room for the panel in the LAYOUT, and a column that starts
 *          at the canvas and a column that starts above the breadcrumb are
 *          not two columns side by side — the taller one reads as an
 *          overlay that happens to have pushed the page aside.
 *  shell   Full plane height, from under the banner to the window's foot,
 *          so the panel clears the app bar too. What this shipped with, and
 *          the right answer if you read the assistant as a second workspace
 *          rather than as something standing beside this one.
 *  pane    The same full height, and the app bar and the page JOIN into one
 *          card beside it — the joined-shell arrangement, switched on by the
 *          dock rather than by the shell axis. Two panes, equal margins top
 *          and bottom, nothing above either of them. It is the only value
 *          where the two surfaces are peers: under `shell` the panel stands
 *          beside a bar that has narrowed to make room, which reads as the
 *          page having been pushed, and under `canvas` the panel is plainly
 *          the junior of the two. Here neither is inside the other's frame.
 *
 * Floating and expanded are unaffected: neither is claiming a column, so
 * neither has a neighbour to line up with. The slide-in keeps the full plane
 * height it always had — an overlay has no reason to clear the bar.
 *
 * Under `canvas` the app bar keeps the window's full width and the panel
 * sits beneath it, because the width now comes out of the CANVAS rather
 * than out of the plane row. The bar narrowing was an artefact of the layout
 * hole sitting beside the whole page column; with the panel below the bar
 * there is nothing up there for it to make room for.
 */
export const AI_DOCK_TOPS = ["canvas", "shell", "pane"] as const;
export type AiDockTop = (typeof AI_DOCK_TOPS)[number];
export const AI_DOCK_TOP_LABELS: Record<AiDockTop, string> = {
  canvas: "Level with the canvas",
  shell: "Full plane height",
  pane: "Two panes",
};

/**
 * When the L1 row's flyout chevron is drawn.
 *
 *  always  On every row that has a panel behind it, at rest. What this
 *          ships: the glyph is a promise about the ROW — "there is more
 *          here, and it arrives from the side" — and a promise you can only
 *          see by pointing at the row is one you have to already know about.
 *          It is also what makes a column of leaves and a column of
 *          categories tell themselves apart at a glance.
 *  hover   Only under the pointer, and not on the selected row either. The
 *          case is that ten chevrons down a column is ten glyphs saying the
 *          same thing, and the one that matters is the one you are about to
 *          press. The case against is that the nav then looks flat until you
 *          touch it, and a reader deciding where to go has not touched it
 *          yet.
 *
 * The L2 disclosure caret is a different glyph and a different promise — it
 * reports whether a row is OPEN, which is state rather than affordance, and
 * state that disappears on mouse-out is not state. This axis leaves it alone.
 */
export const NAV_CHEVRONS = ["always", "hover"] as const;
export type NavChevron = (typeof NAV_CHEVRONS)[number];
export const NAV_CHEVRON_LABELS: Record<NavChevron, string> = {
  always: "Always",
  hover: "On hover only",
};

/**
 * Whether a preview tab says it is one.
 *
 * ON by default. A preview opens a real, working shell on demo data — it
 * navigates, it edits, it looks exactly like the product — and the one
 * thing it must not do is let someone forget which window they are in. A
 * band across the top is what Stripe and Razorpay use for the same risk,
 * and the same reasoning applies: the more faithful the environment, the
 * more it needs to say so.
 *
 * Off is worth having for one reason: a screenshot. The band is the right
 * thing in use and the wrong thing in a deck, and a reviewer capturing the
 * new nav should not have to crop it out.
 */
export const PREVIEW_BANNER_DEFAULT = true;

/**
 * The ground of the "Logged in as" banner. See ImpersonationBanner.
 *
 * Eight to compare, ink by default (Ashwin, Oct 22 — red first, then ink the
 * same day): acting as another user records everything as theirs, so the
 * strip has to be unmissable, and near-black over the light chrome is that
 * without reading as an error. The washes are there to see whether the state
 * can be unmissable without shouting; the solids, whether it should shout.
 */
export const IMPERSONATION_BANNER_COLORS = [
  "red",
  "redSoft",
  "amber",
  "ink",
  "primary",
  "blueSoft",
  "purple",
  "green",
] as const;
export type ImpersonationBannerColor =
  (typeof IMPERSONATION_BANNER_COLORS)[number];

export const IMPERSONATION_BANNER_COLOR_LABELS: Record<
  ImpersonationBannerColor,
  string
> = {
  red: "Red",
  redSoft: "Red wash",
  amber: "Amber",
  ink: "Ink",
  primary: "Brand blue",
  blueSoft: "Blue wash",
  purple: "Purple",
  green: "Green",
};

/**
 * The first-login tour of the nav: expand/collapse, pinning, editing,
 * navigation layouts and search, as a run of HighRise coach marks. It replaces
 * the single Edit card — the beta research found all five went undiscovered,
 * not only editing. Ashwin, Oct 28.
 *
 * How the layouts step is shown, since layouts live inside edit mode:
 *
 *  point  It points at Edit and says that is where layouts are. Nothing
 *         changes under the reader mid-tour.
 *  enter  The tour opens edit mode for that step, points at the layouts menu
 *         itself, and leaves edit mode again on Back, Next or close.
 *  merge  No step of its own: the Edit step names layouts too, and the tour
 *         is four steps long.
 */
export const NAV_TOUR_LAYOUTS = ["point", "enter", "merge"] as const;
export type NavTourLayouts = (typeof NAV_TOUR_LAYOUTS)[number];

export const NAV_TOUR_LAYOUTS_LABELS: Record<NavTourLayouts, string> = {
  point: "Point at Edit",
  enter: "Open edit mode",
  merge: "Part of the Edit step",
};

/**
 * Whether the tour dims the page around what each step points at.
 *
 *  off  The coach mark alone, as the HighRise component is drawn.
 *  on   A scrim over everything with a cut-out around the target. More
 *       guided, and heavier for a tour most people will skim.
 */
export const NAV_TOUR_SPOTLIGHTS = ["off", "on"] as const;
export type NavTourSpotlight = (typeof NAV_TOUR_SPOTLIGHTS)[number];

export const NAV_TOUR_SPOTLIGHT_LABELS: Record<NavTourSpotlight, string> = {
  off: "Coach mark only",
  on: "Dim and spotlight",
};

/**
 * What the first login teaches, and when.
 *
 *  flows   Three short tours, each arriving at the moment it is about: Get
 *          started on first load, Pinning on the first lingering hover over a
 *          recent, Editing the first time edit mode opens. Nobody sits through
 *          pinning before they have anything to pin. Ashwin, Oct 28.
 *  single  The same ground as one tour, start to finish, on first load.
 *  card    The original "Personalize this layout" card beside Edit, and no
 *          coach marks at all — the baseline the tours are measured against.
 */
/**
 * What the sidebar shows with nothing pinned (Ashwin, Dec 10). With recents
 * gone the block is the only way into All products, so hiding it hides that
 * too — hence the two alternatives.
 */
/**
 * The collapsed bar under an agency logo (Ashwin, Dec 14): the agency's square
 * logo or avatar heads the bar, and the sub-account sits under it — as its
 * initials (default; a second avatar reads as another account) or its avatar.
 */
/**
 * Collapsed, with the toggle on the sub-account row: what reveals the expand
 * icon in the logo's place — hovering anywhere on the bar (default, Dec 14),
 * or only the logo itself, as before.
 */
export const BAR_SWAP_HOVERS = ["nav", "mark"] as const;
export type BarSwapHover = (typeof BAR_SWAP_HOVERS)[number];
export const BAR_SWAP_HOVER_LABELS: Record<BarSwapHover, string> = {
  nav: "Anywhere on the sidebar",
  mark: "On the logo",
};

export const BAR_SUB_MARKS = ["initials", "avatar"] as const;
export type BarSubMark = (typeof BAR_SUB_MARKS)[number];
export const BAR_SUB_MARK_LABELS: Record<BarSubMark, string> = {
  initials: "Initials",
  avatar: "Avatar",
};

export const EMPTY_PINS = [
  "pinIcon",
  "bare",
  "leftLabel",
  "empty",
  "navItem",
  "hide",
] as const;
export type EmptyPins = (typeof EMPTY_PINS)[number];
export const EMPTY_PINS_LABELS: Record<EmptyPins, string> = {
  // The heading stays, so All products never moves (Dec 11).
  pinIcon: "Pin icon",
  bare: "No label",
  leftLabel: "All products row",
  empty: "Empty state",
  navItem: "All products at bottom",
  hide: "Hide all",
};

export const NAV_TOUR_STYLES = ["flows", "single", "card", "off"] as const;
export type NavTourStyle = (typeof NAV_TOUR_STYLES)[number];

export const NAV_TOUR_STYLE_LABELS: Record<NavTourStyle, string> = {
  flows: "Progressive flows",
  single: "Single tour",
  card: "Personalize card (original)",
  // No coachmarks at all (Dec 1, 2026: hidden for now, code kept).
  off: "Off",
};

/**
 * The coach mark's surface, chosen outright rather than read off the app's
 * dark mode — a light card on a dark app stays light.
 */
export const NAV_TOUR_THEMES = ["light", "dark"] as const;
export type NavTourTheme = (typeof NAV_TOUR_THEMES)[number];

export const NAV_TOUR_THEME_LABELS: Record<NavTourTheme, string> = {
  light: "Light",
  dark: "Dark",
};

/**
 * How much a step asks of the reader, when it has something to try.
 *
 *  show      Next only moves on. The tour describes; it never waits.
 *  doOrNext  The step says what to click. Doing it moves the tour on by
 *            itself; pressing Next does it for them, then moves on.
 *  mustDo    Next stays unavailable until they have tried it. Close still
 *            works, so nobody is held hostage by a tour.
 *
 * Steps with nothing to try read the same in every mode.
 */
export const NAV_TOUR_HANDS_ONS = ["show", "doOrNext", "mustDo"] as const;
export type NavTourHandsOn = (typeof NAV_TOUR_HANDS_ONS)[number];

export const NAV_TOUR_HANDS_ON_LABELS: Record<NavTourHandsOn, string> = {
  show: "Show only",
  doOrNext: "Do it or press Next",
  mustDo: "Must do it",
};

/**
 * Whether each step carries a short looping preview of the gesture, from
 * public/tour/<step id>.mp4. A step whose clip is missing shows text only.
 */
export const NAV_TOUR_MEDIAS = ["off", "on", "pick"] as const;
export type NavTourMedia = (typeof NAV_TOUR_MEDIAS)[number];

/*
 * Clips have to earn their place on a step, so `pick` turns them on one
 * step at a time (navTourClipSteps). Ashwin, Nov 19.
 */
export const NAV_TOUR_MEDIA_LABELS: Record<NavTourMedia, string> = {
  off: "Text only",
  on: "Every step",
  pick: "Choose steps",
};

/**
 * Where the preview sits in the coach mark. `top` leads with the clip and
 * floats the close button on its top-right corner, so the clip is the first
 * thing read; `middle` keeps the text first and puts the clip between the
 * body and the footer, as a picture of what was just described.
 */
export const NAV_TOUR_MEDIA_POSITIONS = ["top", "middle"] as const;
export type NavTourMediaPosition = (typeof NAV_TOUR_MEDIA_POSITIONS)[number];

export const NAV_TOUR_MEDIA_POSITION_LABELS: Record<NavTourMediaPosition, string> = {
  top: "Video at top",
  middle: "Video above footer",
};

/**
 * Where a tour closed by mistake can be started again. A tour shows once a
 * session, so an X pressed too early used to mean waiting for a reload.
 * Each entry opens the same choice of flows — Get started, Sub-accounts,
 * Editing — and the chosen one runs from its first step. Ashwin, Oct 28.
 *
 *  off           No way back, as today.
 *  helpRow       A "Take the navigation tour" row heads the Help & support
 *                panel's list, with the flows as links under it.
 *  helpCard      A "New navigation" card in the Help & support panel, under
 *                Support access, with a button per flow.
 *  helpDropdown  The app bar's Help button opens a small menu instead of the
 *                panel: Help & support, then the flows.
 *  toast         Closing a flow with X or Esc leaves a "Tour closed." toast
 *                with Resume, for a few seconds. Done and finishing leave
 *                nothing.
 *  footer        A "Take the tour" row at the foot of the sidebar, by Edit.
 *  account       A "Take the navigation tour" row in the account menu.
 */
export const NAV_TOUR_RESTARTS = [
  "off",
  "helpRow",
  "helpCard",
  "helpDropdown",
  "toast",
  "footer",
  "account",
] as const;
export type NavTourRestart = (typeof NAV_TOUR_RESTARTS)[number];

export const NAV_TOUR_RESTART_LABELS: Record<NavTourRestart, string> = {
  off: "Off",
  helpRow: "Help panel: tour row",
  helpCard: "Help panel: top card",
  helpDropdown: "Help: dropdown",
  toast: "Toast on close",
  footer: "Sidebar footer",
  account: "Account menu",
};

/**
 * A "Watch the tour" link on the first coach mark, opening the launch video
 * in a modal. For the reader who would rather sit back for a minute than
 * click through steps — and for whom the video is a better pitch than step 1.
 * "Take the guided tour" at its foot carries on to step 2; closing it leaves
 * the coach mark where it was. Ashwin, Oct 28.
 */
/**
 * Whether featured cards and promos wait for onboarding to be over.
 * Ashwin, Nov 18.
 *
 *  afterOnboarding  Off until the first coach-mark flow is closed or
 *                   finished — the same moment "Learn about Switchyard"
 *                   arrives in the sidebar.
 *  always           On from first paint, as they shipped.
 *
 * The problem is two voices at once. On a first load the Get started flow is
 * walking the reader through the nav while a featured card sits in that same
 * nav advertising a product they have not reached yet — and the card is the
 * louder of the two, because it is coloured and the coach mark is not.
 * Whichever one wins, the other was noise.
 *
 * `afterOnboarding` by default. The cost is that a first-load screenshot has
 * no card in it, which is a real loss for anyone demoing the cards and the
 * reason `always` exists.
 *
 * Deliberately one axis for every promo surface rather than a clause on each
 * one. The rule is about the session, not about any particular card, and a
 * per-surface switch is how one of them ends up still showing. See
 * usePromosHeld, which is the single place it is answered.
 *
 * One exception, and it is about what the thing IS rather than about where:
 * the Holiday Promos NAV ROW stays. Everything the gate takes away wears its
 * own shape and competes with the coach mark for a glance; a row in the
 * category list, at the same height and in the same ink as the rows around
 * it, reads as somewhere to go rather than as something being sold — and
 * hiding a category for the length of a tour OF THE CATEGORIES would teach a
 * sidebar nobody is going to have. Its card is still held. Ashwin, Nov 18.
 */
export const PROMO_GATES = ["afterOnboarding", "always"] as const;
export type PromoGate = (typeof PROMO_GATES)[number];
export const PROMO_GATE_LABELS: Record<PromoGate, string> = {
  afterOnboarding: "After onboarding closes",
  always: "Always",
};

export const NAV_TOUR_WATCHES = ["off", "on"] as const;
export type NavTourWatch = (typeof NAV_TOUR_WATCHES)[number];

export const NAV_TOUR_WATCH_LABELS: Record<NavTourWatch, string> = {
  off: "Off",
  on: "Watch the tour button",
};

/**
 * WHERE the watch button sits on the first coach mark. Ashwin, Nov 17.
 *
 *  footer  Beside Next, on its left. The two things you can do from this
 *          card, in one row, with the primary one last.
 *  body    Under the body copy, where it shipped. An aside to the step
 *          rather than an alternative to it.
 *
 * `footer` by default, and the argument is that the two ARE alternatives:
 * "click through the steps" and "watch it instead" are the same decision
 * asked twice, so they belong in the same row. Under the body the video
 * read as a footnote to step 1 — which is roughly how often it was taken.
 *
 * The cost is width, and this card pays it. That row already carries the
 * step count and Next, and a third control does not fit in 280 — so the
 * FIRST card alone is 308 (see WIDTH_WATCH), and every other step stays at
 * 280 because none of them has a third control.
 *
 * The two rejected answers, for the record: wrapping the count onto its own
 * line, which spends 23px of height to save 28 of width and makes one card
 * taller instead of wider; and dropping the count, which is not available —
 * a tour that will not say how long it is is a tour nobody starts.
 */
export const NAV_TOUR_WATCH_SPOTS = ["footer", "body"] as const;
export type NavTourWatchSpot = (typeof NAV_TOUR_WATCH_SPOTS)[number];

export const NAV_TOUR_WATCH_SPOT_LABELS: Record<NavTourWatchSpot, string> = {
  footer: "Beside Next",
  body: "Under the body",
};

/**
 * How the watch button is DRAWN.
 *
 *  gray   A secondary button: gray hairline, white fill, dark label.
 *  blue   The same button in the brand's colour — blue hairline and label
 *         on white.
 *  link   Underlined text, no box. How it shipped.
 *
 * `gray` by default. Ashwin, Nov 17: "it looks like a link button now. Make
 * it a proper bordered button."
 *
 * He is right about more than the look. A link says "here is something to
 * read about this"; this control STARTS something, two minutes long, in a
 * modal over the tour you are already in — and it was sitting directly under
 * a real link ("Learn more") wearing the same underline and the same colour.
 * Two different kinds of promise in one treatment.
 *
 * All three share Next's geometry — 32px tall, 4px radius, 13px semibold —
 * so in the footer they read as one pair of controls rather than as a button
 * and whatever else. `blue` is the louder pick: two brand-coloured controls
 * side by side, which competes with Next for the eye. Worth having to look
 * at, which is why it is an option rather than an argument.
 */
export const NAV_TOUR_WATCH_STYLES = ["gray", "blue", "link"] as const;
export type NavTourWatchStyle = (typeof NAV_TOUR_WATCH_STYLES)[number];

export const NAV_TOUR_WATCH_STYLE_LABELS: Record<NavTourWatchStyle, string> = {
  gray: "Gray secondary",
  blue: "Blue secondary",
  link: "Link",
};

/**
 * Which cut of the launch video the modal plays, from public/tour.
 *
 *  highlights  launch-highlights.mp4: categories, pinning, collapse, search,
 *              then editing and layouts.
 *  full        launch-full.mp4: all 3 flows — Get started, Sub-accounts and
 *              Editing — a scene per step.
 */
export const NAV_TOUR_WATCH_CUTS = ["highlights", "full"] as const;
export type NavTourWatchCut = (typeof NAV_TOUR_WATCH_CUTS)[number];

export const NAV_TOUR_WATCH_CUT_LABELS: Record<NavTourWatchCut, string> = {
  highlights: "Highlights (30–45 s)",
  full: "Full tour (60–90 s)",
};

/**
 * How the coach mark moves between steps.
 *
 *  glide  The card stays one object: its text fades, the frame glides and
 *         resizes to the next target, and the new text fades in.
 *  fade   It fades out where it is and fades in at the next target. No travel.
 *  off    It disappears on Next and appears at the next target.
 *
 * Ashwin, Nov 16: with the card hidden on Next, the jump read as a glitch.
 */
export const NAV_TOUR_MOTIONS = ["glide", "fade", "off"] as const;
export type NavTourMotion = (typeof NAV_TOUR_MOTIONS)[number];

export const NAV_TOUR_MOTION_LABELS: Record<NavTourMotion, string> = {
  glide: "Glide",
  fade: "Fade",
  off: "Off",
};

/**
 * A ring on the control a coach mark is about, for icon-sized targets — a pin,
 * a drag handle, a hide toggle — where the arrow alone is easy to miss and the
 * eye stays on the card. Ashwin, Nov 16.
 *
 *  gray   A 2px gray outline.
 *  pulse  A brand-blue outline with a ring that pulses outward.
 *  fill   A light gray wash over it, like a hover that stays on.
 *  brand  A solid 2px brand-blue outline, still.
 */
export const NAV_TOUR_HIGHLIGHTS = ["off", "gray", "pulse", "fill", "brand"] as const;
export type NavTourHighlight = (typeof NAV_TOUR_HIGHLIGHTS)[number];

export const NAV_TOUR_HIGHLIGHT_LABELS: Record<NavTourHighlight, string> = {
  off: "Off",
  gray: "Gray border",
  pulse: "Pulse",
  fill: "Light gray background",
  brand: "Brand border",
};

/**
 * Which coach mark targets get the highlight. `icons` keeps it to icon-sized
 * controls, where the arrow is easiest to miss; `all` puts it on whatever
 * every step points at — a category row in the L1, a button, an open panel —
 * in every flow. Ashwin, Nov 16.
 */
export const NAV_TOUR_HIGHLIGHT_SCOPES = ["icons", "all"] as const;
export type NavTourHighlightScope = (typeof NAV_TOUR_HIGHLIGHT_SCOPES)[number];

export const NAV_TOUR_HIGHLIGHT_SCOPE_LABELS: Record<NavTourHighlightScope, string> = {
  icons: "Icons only",
  all: "Every target",
};

/**
 * How Editing ends: applying the layout to many sub-accounts.
 *
 *  one   One show-only step with a clip of it being done. Nothing opens.
 *  rail  Two live steps in the sub-account rail: Manage sub-accounts, then
 *        Apply layout with a couple ticked.
 *
 * Ashwin, Nov 16.
 */
export const NAV_TOUR_APPLY_STEPS = ["one", "rail"] as const;
export type NavTourApplySteps = (typeof NAV_TOUR_APPLY_STEPS)[number];

export const NAV_TOUR_APPLY_STEPS_LABELS: Record<NavTourApplySteps, string> = {
  one: "One step, with a video",
  rail: "Two steps in the rail",
};

/**
 * Which progressive flow runs first, for testing one without walking through
 * the others to reach it. Get started is what a real first login sees; the
 * other two start straight away instead of waiting for their moment
 * (a rail hover, edit mode opening). Ashwin, Nov 16.
 */
export const NAV_TOUR_START_FLOWS = ["getStarted", "subAccounts", "editing"] as const;
export type NavTourStartFlow = (typeof NAV_TOUR_START_FLOWS)[number];

export const NAV_TOUR_START_FLOW_LABELS: Record<NavTourStartFlow, string> = {
  getStarted: "Get started",
  subAccounts: "Sub-accounts",
  editing: "Editing",
};

/** "Learn about new Sidebar"'s glyph. Ashwin, Nov 16. */
export const NAV_TOUR_LEARN_ICONS = ["compass", "sparkles", "cap", "bulb"] as const;
export type NavTourLearnIcon = (typeof NAV_TOUR_LEARN_ICONS)[number];

export const NAV_TOUR_LEARN_ICON_LABELS: Record<NavTourLearnIcon, string> = {
  compass: "Compass",
  sparkles: "Sparkles",
  cap: "Graduation cap",
  bulb: "Lightbulb",
};

/**
 * What clicking "Learn about new Sidebar" does.
 *
 *  replay  Plays the tours again, Get started first, the others at their
 *          moments.
 *  l2      Opens an L2 with one row per tour; the one picked runs from step 1.
 *
 * Ashwin, Nov 16.
 */
export const NAV_TOUR_LEARN_OPENS = ["replay", "l2"] as const;
export type NavTourLearnOpens = (typeof NAV_TOUR_LEARN_OPENS)[number];

export const NAV_TOUR_LEARN_OPENS_LABELS: Record<NavTourLearnOpens, string> = {
  replay: "Replays the tours",
  l2: "L2 with the flows",
};

/**
 * The coach marks' elevation, on all three: the nav tour, the sub-account
 * ready tour, and Find and replace.
 *
 *  original  What each shipped with.
 *  strong    A 2-layer xl shadow plus a tight drop shadow, from Ashwin's spec
 *            (Nov 16).
 */
export const NAV_TOUR_SHADOWS = ["original", "strong"] as const;
export type NavTourShadow = (typeof NAV_TOUR_SHADOWS)[number];

export const NAV_TOUR_SHADOW_LABELS: Record<NavTourShadow, string> = {
  original: "Original",
  strong: "Stronger",
};

/**
 * The coach mark's outline, so it reads as its own layer over the page: the
 * gray 200 hairline it shipped with, or one or two steps darker (gray 300,
 * gray 400; gray 600 and 500 in dark mode). Sidebar tours and Find and
 * replace; the Sub-account ready card is dark on a scrim and has none.
 * Ashwin, Nov 17.
 */
/**
 * How long the progressive flows run. Short (Nov 18): at most 4 steps a flow,
 * the old steps folded together, each with a fresh clip. Full: the flows as
 * they were (Get started 11, Editing 10), kept to compare. Ashwin, Nov 18.
 */
export const NAV_TOUR_LENGTHS = ["short", "full"] as const;
export type NavTourLength = (typeof NAV_TOUR_LENGTHS)[number];

export const NAV_TOUR_LENGTH_LABELS: Record<NavTourLength, string> = {
  short: "Short",
  full: "Full",
};

export const NAV_TOUR_BORDERS = ["original", "strong", "stronger"] as const;
export type NavTourBorder = (typeof NAV_TOUR_BORDERS)[number];

export const NAV_TOUR_BORDER_LABELS: Record<NavTourBorder, string> = {
  original: "Original",
  strong: "Gray 300",
  stronger: "Gray 400",
};

/**
 * Where the arrow's tip lands against what it points at. Touching is how it
 * shipped: the tip ends 3px off the target, on the edge of the highlight
 * ring, a tangent that reads as a near miss. Overlap pushes the tip 3px into
 * the target; Gap leaves 9px clear (6px past the ring). Sidebar tours only.
 * Ashwin, Nov 17.
 */
export const NAV_TOUR_ARROW_GAPS = ["touch", "overlap", "gap"] as const;
export type NavTourArrowGap = (typeof NAV_TOUR_ARROW_GAPS)[number];

export const NAV_TOUR_ARROW_GAP_LABELS: Record<NavTourArrowGap, string> = {
  touch: "Touching",
  overlap: "Clear overlap",
  gap: "Clear gap",
};

/** Where the rotating featured-product slot sits in the L1. See the featured-slot mock, Ashwin, Oct 29. */
export const NAV_FEATURED_SLOTS = ["below", "top", "card", "list", "float", "off"] as const;
export type NavFeaturedSlot = (typeof NAV_FEATURED_SLOTS)[number];

export const NAV_FEATURED_SLOT_LABELS: Record<NavFeaturedSlot, string> = {
  below: "Row below categories",
  top: "Row at the top",
  card: "Card at bottom",
  list: "Rows after categories",
  float: "Floating card",
  off: "Off",
};

/**
 * With the slot at "Rows after categories": every featured product as its
 * own row with a New tag, or one "Discover new products" row that opens the
 * L2 listing all 6. Ashwin, Nov 17.
 */
export const NAV_FEATURED_LIST_ROWS = ["each", "discover"] as const;
export type NavFeaturedListRows = (typeof NAV_FEATURED_LIST_ROWS)[number];

export const NAV_FEATURED_LIST_ROWS_LABELS: Record<NavFeaturedListRows, string> = {
  each: "Each product",
  discover: "Discover new products",
};

/**
 * Holiday Promos: a time-bound sale (Black Friday–Cyber Monday) that is not a
 * product, from Rajat's ask on Nov 17. As one of the featured cards; as a
 * card plus a row at the top of the categories that edit mode can hide; or
 * as a row above Dashboard that edit mode cannot touch. Always shown in the
 * prototype, whatever the date. Ashwin, Nov 17.
 */
export const NAV_PROMO_PLACEMENTS = ["off", "card", "cardRow", "locked"] as const;
export type NavPromoPlacement = (typeof NAV_PROMO_PLACEMENTS)[number];

export const NAV_PROMO_PLACEMENT_LABELS: Record<NavPromoPlacement, string> = {
  off: "Off",
  card: "Card",
  cardRow: "Card + row at the top",
  locked: "Locked row above Dashboard",
};

/**
 * Which week's campaign the Holiday Promos landing page shows. Live, these
 * would change each week; the prototype lets you pick one to demo. Each is a
 * single designed image in public/promos, scaled to the canvas. The sidebar
 * card stays the same whichever is picked. Ashwin, Nov 19.
 */
/**
 * Holiday Promos' L1 row: its glyph, the glyph's touch of colour, and the tag
 * beside the label. From the review note: no religious symbols, a neutral
 * icon with a subtle red or green touch or a coloured badge, and a tag of
 * Sale, Deal, or Offer. The glyph may change with each week's campaign, so
 * there are seasonal ones too. Only the L1 row changes. Ashwin, Nov 19.
 */
export const NAV_PROMO_ICONS = [
  "badgePercent", "percent", "tag", "tags", "gift", "shoppingBag", "shoppingCart", "ticket",
  "sparkles", "partyPopper", "snowflake", "egg", "star", "flame", "emojiTada", "emojiConfetti",
] as const;
export type NavPromoIcon = (typeof NAV_PROMO_ICONS)[number];

export const NAV_PROMO_ICON_LABELS: Record<NavPromoIcon, string> = {
  badgePercent: "Percent badge",
  percent: "Percent",
  tag: "Price tag",
  tags: "Price tags",
  gift: "Gift",
  shoppingBag: "Shopping bag",
  shoppingCart: "Shopping cart",
  ticket: "Ticket",
  sparkles: "Sparkles",
  partyPopper: "Party popper",
  snowflake: "Snowflake",
  egg: "Easter egg",
  star: "Star",
  flame: "Hot deal",
  emojiTada: "Emoji: 🎉 party popper",
  emojiConfetti: "Emoji: 🎊 confetti ball",
};

export const NAV_PROMO_ICON_TINTS = ["none", "red", "green", "redDot", "greenDot"] as const;
export type NavPromoIconTint = (typeof NAV_PROMO_ICON_TINTS)[number];

export const NAV_PROMO_ICON_TINT_LABELS: Record<NavPromoIconTint, string> = {
  none: "None",
  red: "Red icon",
  green: "Green icon",
  redDot: "Red dot",
  greenDot: "Green dot",
};

export const NAV_PROMO_TAG_LABELS = ["sale", "deal", "offer", "new"] as const;
export type NavPromoTagLabel = (typeof NAV_PROMO_TAG_LABELS)[number];

export const NAV_PROMO_TAG_LABEL_LABELS: Record<NavPromoTagLabel, string> = {
  sale: "Sale",
  deal: "Deal",
  offer: "Offer",
  new: "New",
};

export const NAV_PROMO_TAG_COLORS = [
  "default", "redSoft", "greenSoft", "yellowSoft", "red", "green",
  "holly", "evergreen", "sunset", "gold", "primary",
] as const;
export type NavPromoTagColor = (typeof NAV_PROMO_TAG_COLORS)[number];

export const NAV_PROMO_TAG_COLOR_LABELS: Record<NavPromoTagColor, string> = {
  default: "Same as New",
  redSoft: "Red, soft",
  greenSoft: "Green, soft",
  yellowSoft: "Yellow, soft",
  red: "Red",
  green: "Green",
  holly: "Gradient: holly red",
  evergreen: "Gradient: evergreen",
  sunset: "Gradient: orange to rose",
  gold: "Gradient: gold",
  primary: "Gradient: blue to violet",
};

/**
 * How the campaign image sits in the canvas. `full` stretches it to the
 * canvas width at its own aspect ratio, the way the built HTML page would
 * fill it; `natural` keeps it at most its own width, centred on its edge
 * colour. Ashwin, Nov 19.
 */
export const NAV_PROMO_FITS = ["canvas", "full", "natural"] as const;
export type NavPromoFit = (typeof NAV_PROMO_FITS)[number];

export const NAV_PROMO_FIT_LABELS: Record<NavPromoFit, string> = {
  canvas: "Whole canvas, no padding",
  full: "Full width",
  natural: "Its own width, centred",
};

export const NAV_PROMO_CAMPAIGNS = ["blackFriday", "cyberWeek", "holiday", "endOfYear", "newYear"] as const;
export type NavPromoCampaign = (typeof NAV_PROMO_CAMPAIGNS)[number];

export const NAV_PROMO_CAMPAIGN_LABELS: Record<NavPromoCampaign, string> = {
  blackFriday: "Black Friday week",
  cyberWeek: "Cyber Week",
  holiday: "Holiday savings",
  endOfYear: "End of year savings",
  newYear: "New Year savings",
};

/**
 * Where the floating featured card (slot "Floating card") sits: the canvas's
 * bottom-right corner, or its bottom-left, clear of the nav. Ashwin, Nov 17.
 */
/*
 * Where the floating card sits. The two "over" placements draw on top of the
 * column rather than beside it: from the window's left edge across the
 * account rail and the sidebar, or from the sidebar's own left edge. Same
 * width in all four. Ashwin, Nov 17.
 */
export const NAV_FEATURED_FLOAT_SIDES = ["right", "leftRail", "leftNav", "left"] as const;
export type NavFeaturedFloatSide = (typeof NAV_FEATURED_FLOAT_SIDES)[number];

export const NAV_FEATURED_FLOAT_SIDE_LABELS: Record<NavFeaturedFloatSide, string> = {
  right: "Bottom right",
  leftRail: "Bottom left, over rail and sidebar",
  leftNav: "Bottom left, over sidebar",
  left: "Bottom left, in the page",
};

/**
 * How the floating card steps through all 6 products: a dots-and-arrows row
 * under its button, arrow chips over the hero with dots on its bottom edge,
 * or clickable dots on the hero alone. Ashwin, Nov 17.
 */
export const NAV_FEATURED_FLOAT_CYCLES = ["under", "heroArrows", "heroDots"] as const;
export type NavFeaturedFloatCycle = (typeof NAV_FEATURED_FLOAT_CYCLES)[number];

export const NAV_FEATURED_FLOAT_CYCLE_LABELS: Record<NavFeaturedFloatCycle, string> = {
  under: "Dots and arrows under the button",
  heroArrows: "Arrows on the hero",
  heroDots: "Dots only, in the hero",
};

/**
 * What the featured media is, on every surface — the sidebar cards, the
 * featured rows, the L2 and modal explainer, and the floating card's hero.
 * Both show a real still of the product's screen (public/featured/<key>.png,
 * cropped from the prototype itself) in place of the gradient art. "Video"
 * adds a round play button and opens the launch video in a modal; "Image" is
 * the still alone, and clicks do what each surface did before. Ashwin, Nov 17.
 */
export const NAV_FEATURED_MEDIA_KINDS = ["video", "image"] as const;
export type NavFeaturedMediaKind = (typeof NAV_FEATURED_MEDIA_KINDS)[number];

export const NAV_FEATURED_MEDIA_KIND_LABELS: Record<NavFeaturedMediaKind, string> = {
  video: "Video",
  image: "Image",
};

/** What the featured slot says. See the featured-slot mock, Ashwin, Oct 29. */
export const NAV_FEATURED_LABEL_OPTIONS = ["name", "nameNew"] as const;
export type NavFeaturedLabel = (typeof NAV_FEATURED_LABEL_OPTIONS)[number];

export const NAV_FEATURED_LABEL_LABELS: Record<NavFeaturedLabel, string> = {
  name: "Product name",
  nameNew: "Product name + New tag",
};

/** How many products are featured at once. See the featured-slot mock, Ashwin, Oct 29. */
export const NAV_FEATURED_COUNTS = ["1", "2", "3"] as const;
export type NavFeaturedCount = (typeof NAV_FEATURED_COUNTS)[number];

export const NAV_FEATURED_COUNT_LABELS: Record<NavFeaturedCount, string> = {
  1: "1",
  2: "2",
  3: "3",
};

/** How several featured products share the slot. See the featured-slot mock, Ashwin, Oct 29. */
export const NAV_FEATURED_MULTIS = ["stacked", "deck", "grouped", "carousel"] as const;
export type NavFeaturedMulti = (typeof NAV_FEATURED_MULTIS)[number];

export const NAV_FEATURED_MULTI_LABELS: Record<NavFeaturedMulti, string> = {
  stacked: "Stacked rows or cards",
  deck: "Card deck",
  grouped: "Grouped: “What’s new”",
  carousel: "Carousel",
};

/** Which featured product comes first. See the featured-slot mock, Ashwin, Oct 29. */
export const NAV_FEATURED_LEADS = ["creator", "meetings", "askai"] as const;
export type NavFeaturedLead = (typeof NAV_FEATURED_LEADS)[number];

export const NAV_FEATURED_LEAD_LABELS: Record<NavFeaturedLead, string> = {
  creator: "Creator Studio",
  meetings: "Meeting Rooms",
  askai: "Ask AI launch",
};

/** What the featured product's L2 shows. See the featured-slot mock, Ashwin, Oct 29. */
export const NAV_FEATURED_EXPLAINERS = ["full", "compact"] as const;
export type NavFeaturedExplainer = (typeof NAV_FEATURED_EXPLAINERS)[number];

export const NAV_FEATURED_EXPLAINER_LABELS: Record<NavFeaturedExplainer, string> = {
  full: "Explainer",
  compact: "Compact",
};

/** How the explainer encourages pinning. See the featured-slot mock, Ashwin, Oct 29. */
/**
 * Where the explainer's Pin to sidebar sits: in the header beside close, or
 * with Try in the body. In the L2 and the modal alike. Ashwin, Nov 17.
 */
export const NAV_FEATURED_PIN_SPOTS = ["header", "body"] as const;
export type NavFeaturedPinSpot = (typeof NAV_FEATURED_PIN_SPOTS)[number];

export const NAV_FEATURED_PIN_SPOT_LABELS: Record<NavFeaturedPinSpot, string> = {
  header: "In the header, beside close",
  body: "With Try, in the body",
};

/** The header pin: a bordered "Pin" button, or the glyph alone. */
export const NAV_FEATURED_PIN_HEADER_STYLES = ["button", "icon"] as const;
export type NavFeaturedPinHeaderStyle = (typeof NAV_FEATURED_PIN_HEADER_STYLES)[number];

export const NAV_FEATURED_PIN_HEADER_STYLE_LABELS: Record<NavFeaturedPinHeaderStyle, string> = {
  button: "Bordered button",
  icon: "Icon only",
};

export const NAV_FEATURED_PINS = ["pulse", "tip", "off"] as const;
export type NavFeaturedPin = (typeof NAV_FEATURED_PINS)[number];

export const NAV_FEATURED_PIN_LABELS: Record<NavFeaturedPin, string> = {
  pulse: "Pulse once",
  tip: "Tip",
  off: "Off",
};

/** The featured product's promo inside its home category's L2. See the featured-slot mock, Ashwin, Oct 29. */
export const NAV_FEATURED_PROMOS = ["card", "row", "off"] as const;
export type NavFeaturedPromo = (typeof NAV_FEATURED_PROMOS)[number];

export const NAV_FEATURED_PROMO_LABELS: Record<NavFeaturedPromo, string> = {
  card: "Card at bottom",
  row: "Row at bottom of list",
  off: "Off",
};

/** Whether a white-label agency keeps, replaces, or removes the slot. See the featured-slot mock, Ashwin, Oct 29. */
export const NAV_FEATURED_AGENCIES = ["hl", "custom", "off"] as const;
export type NavFeaturedAgency = (typeof NAV_FEATURED_AGENCIES)[number];

export const NAV_FEATURED_AGENCY_LABELS: Record<NavFeaturedAgency, string> = {
  hl: "HighLevel’s pick",
  custom: "Agency’s own",
  off: "Agency turned off",
};

/** Where Ask AI lives. See the featured-slot mock, Ashwin, Oct 29. */
/** Where Settings sits: right under the list, or pinned to the nav's foot. Ashwin, Oct 29. */
export const NAV_SETTINGS_SPOTS = ["footer", "list", "above"] as const;
export type NavSettingsSpot = (typeof NAV_SETTINGS_SPOTS)[number];

export const NAV_SETTINGS_SPOT_LABELS: Record<NavSettingsSpot, string> = {
  footer: "Settings at the footer",
  list: "Settings with the list",
  // Sticky like the footer, with Settings (and Edit beside it) over the
  // cards rather than under them. Ashwin, Nov 17.
  above: "Settings above the cards",
};

/**
 * Where the deck's and the carousel's indicator (prev, dots, next) sits:
 * under the cards or over them, centred or flush left. The left-aligned
 * rows leave the right end free for a View all button. Replaced the
 * up/down rail placements. Ashwin, Nov 17.
 */
export const NAV_FEATURED_CYCLES = ["below", "belowLeft", "top", "topLeft"] as const;
export type NavFeaturedCycle = (typeof NAV_FEATURED_CYCLES)[number];

export const NAV_FEATURED_CYCLE_LABELS: Record<NavFeaturedCycle, string> = {
  below: "Below, centred",
  belowLeft: "Bottom left",
  top: "Top, centred",
  topLeft: "Top left",
};

/** Whether the cycle position puts the indicator flush left (and so has room for View all). */
export const navFeaturedCycleIsLeft = (cycle: NavFeaturedCycle) => cycle === "belowLeft" || cycle === "topLeft";

/**
 * What the View all button on the indicator row says. Always ends in a right
 * chevron; "Icon only" is the chevron alone, with the words in its tooltip and
 * aria-label. Ashwin, Nov 17.
 */
export const NAV_FEATURED_VIEW_ALL_LABEL_OPTIONS = ["allProducts", "moreProducts", "icon"] as const;
export type NavFeaturedViewAllLabel = (typeof NAV_FEATURED_VIEW_ALL_LABEL_OPTIONS)[number];

export const NAV_FEATURED_VIEW_ALL_LABEL_LABELS: Record<NavFeaturedViewAllLabel, string> = {
  allProducts: "All products",
  moreProducts: "More products",
  icon: "Icon only",
};

/**
 * Where a product picked from the View all list opens: the same L2 swapping
 * to its explainer (with Back to the list), or a centred modal over the list.
 * Ashwin, Nov 17.
 */
export const NAV_FEATURED_DETAILS = ["l2", "modal"] as const;
export type NavFeaturedDetail = (typeof NAV_FEATURED_DETAILS)[number];

export const NAV_FEATURED_DETAIL_LABELS: Record<NavFeaturedDetail, string> = {
  l2: "L2 with back",
  modal: "Modal",
};

/** Whether each featured card carries a close X that drops it from the slot. */
export const NAV_FEATURED_CLOSES = ["off", "on"] as const;
export type NavFeaturedClose = (typeof NAV_FEATURED_CLOSES)[number];

export const NAV_FEATURED_CLOSE_LABELS: Record<NavFeaturedClose, string> = {
  off: "No close",
  on: "Close icon on cards",
};

/**
 * What a featured card does when clicked: open its L2 explainer, or go
 * straight to the product with no flyout in between. Ashwin, Oct 29.
 */
export const NAV_FEATURED_OPENS = ["flyout", "direct"] as const;
export type NavFeaturedOpens = (typeof NAV_FEATURED_OPENS)[number];

export const NAV_FEATURED_OPENS_LABELS: Record<NavFeaturedOpens, string> = {
  flyout: "Opens an L2 explainer",
  direct: "No L2: opens the product",
};

/** Whether Settings and the featured card hold the nav's foot while the list scrolls. */
export const NAV_FOOT_STICKIES = ["sticky", "scroll"] as const;
export type NavFootSticky = (typeof NAV_FOOT_STICKIES)[number];

export const NAV_FOOT_STICKY_LABELS: Record<NavFootSticky, string> = {
  sticky: "Sticky",
  scroll: "Scrolls with the list",
};

/**
 * The sticky foot's top shadow. `auto` is what it shipped with: shown while
 * rows sit below the fold, or while the foot is hovered. Ashwin, Nov 6.
 */
export const NAV_FOOT_SHADOWS = ["auto", "always", "off"] as const;
export type NavFootShadow = (typeof NAV_FOOT_SHADOWS)[number];

export const NAV_FOOT_SHADOW_LABELS: Record<NavFootShadow, string> = {
  auto: "When rows are below",
  always: "Always",
  off: "Off",
};

/**
 * A shade behind the featured cards at the bottom, so the promo reads as its
 * own section rather than more of the list. Ashwin, Nov 17.
 */
export const NAV_FEATURED_PROMO_BGS = ["off", "gray100", "gray200", "white"] as const;
export type NavFeaturedPromoBg = (typeof NAV_FEATURED_PROMO_BGS)[number];

export const NAV_FEATURED_PROMO_BG_LABELS: Record<NavFeaturedPromoBg, string> = {
  off: "Off",
  gray100: "Gray 100",
  gray200: "Gray 200",
  white: "White",
};

/*
 * Where Edit sits, on its own axis rather than read off where Settings is.
 * Replaces "Featured: card row", whose two answers are Below and Beside here.
 * Beside needs the card to close the nav (Settings with the list); anywhere
 * else it falls back to Below, as do Above and Beside with no card showing.
 * Ashwin, Nov 17.
 */
export const NAV_EDIT_SPOTS = ["below", "beside", "above", "settings"] as const;
export type NavEditSpot = (typeof NAV_EDIT_SPOTS)[number];

export const NAV_EDIT_SPOT_LABELS: Record<NavEditSpot, string> = {
  below: "Below the cards",
  beside: "Beside the cards",
  above: "Above the cards",
  settings: "On the Settings row",
};

/**
 * An image on the featured cards, like the coach mark's preview: above the
 * card's text, below it, or none. Placeholder art for now. Ashwin, Oct 29.
 */
/*
 * What leads a featured card: its image (above or below the text), just the
 * product icon, or nothing but the text. `icon` is what "No image" used to
 * be; `text` drops the icon too. Ashwin, Nov 6.
 */
export const NAV_FEATURED_MEDIAS = ["top", "bottom", "icon", "text"] as const;
export type NavFeaturedMedia = (typeof NAV_FEATURED_MEDIAS)[number];

export const NAV_FEATURED_MEDIA_LABELS: Record<NavFeaturedMedia, string> = {
  top: "Image at top",
  bottom: "Image at bottom",
  icon: "Product icon",
  text: "Text only",
};

export const NAV_ASK_AI_HOMES = ["bar", "barStrong", "orb", "navRow", "both"] as const;
export type NavAskAiHome = (typeof NAV_ASK_AI_HOMES)[number];

export const NAV_ASK_AI_HOME_LABELS: Record<NavAskAiHome, string> = {
  bar: "Top bar",
  barStrong: "Top bar, emphasized",
  orb: "Floating, bottom right",
  navRow: "Sidebar row",
  both: "Top bar + floating",
};

/**
 * Which glyph the collapsed rail's "View all" row wears.
 *
 * Four candidates, because at 64px the row has no label to explain itself
 * and the glyph is the whole of the affordance — which makes this a
 * question you answer by looking rather than by arguing.
 *
 *  dots     `MoreHorizontal`. This product's standing "there is more here"
 *           mark, already used by the breadcrumb's overflow. Says nothing
 *           about WHAT more, which is either its honesty or its weakness.
 *  list     `LayoutList`. Names the thing on the other side — a list —
 *           rather than the fact that it continues. The most literal, and
 *           the closest to a second Recents mark.
 *  history  `History`. Names the CONTENT of that list, and the default
 *           (Oct 9): the row sits directly above the recents it opens, so
 *           the thing it could be confused with is the thing it leads to —
 *           which is a confusion that costs nothing. The ellipsis was the
 *           first default and it is the more generic mark; generic is
 *           exactly what a 64px strip cannot afford when the glyph is the
 *           whole of the label.
 *  arrow    `ChevronsRight`. The only one that says a direction, and the
 *           panel does arrive from the right. Also the only one that could
 *           be mistaken for a disclosure on the row above it.
 *
 * A chevron alone is deliberately absent: in the expanded nav it points at
 * a panel sliding in from the right, and in a 64px strip the same mark
 * points at the page and promises a direction nothing arrives from.
 */
// Pin, Grid, Apps, Blocks and Boxes added (Ashwin, Dec 8); Grid is the default,
// matching the All products row glyph. Recents are gone, so Clock was stale.
export const RAIL_VIEW_ALLS = [
  "pin",
  "history",
  "grid",
  "apps",
  "blocks",
  "boxes",
  "dots",
  "list",
  "arrow",
] as const;
export type RailViewAll = (typeof RAIL_VIEW_ALLS)[number];
export const RAIL_VIEW_ALL_LABELS: Record<RailViewAll, string> = {
  pin: "Pin",
  grid: "Grid",
  apps: "Apps (3×3 dots)",
  blocks: "Blocks",
  boxes: "Boxes",
  dots: "Ellipsis",
  list: "List",
  history: "Clock",
  arrow: "Double chevron",
};

/**
 * How Labs offers a look at the new navigation before you commit to it.
 *
 *  preview  A link that opens a DEMO account in a new tab. Your own
 *           workspace is untouched and nothing can go wrong, which is also
 *           its weakness: you are judging the nav against somebody else's
 *           data, and half of what makes a nav good or bad is whether YOUR
 *           twelve products are where you expect them.
 *  trial    Switch it on in your own account, with a coloured band across
 *           the top saying so and one control to leave — the pattern
 *           Stripe and Razorpay use for test mode. You judge it against
 *           your own workspace, and the band is what stops "I was only
 *           looking" becoming "why is my nav different". The cost is that
 *           it is a real change to a real account, so the way out has to
 *           be permanently on screen rather than back where you came from.
 *  both     Both offers on the card. They answer different questions —
 *           "what is this?" and "what would this be like for me?" — and
 *           the second only makes sense once you have asked the first.
 *           Two links in one sentence lets someone take them in that
 *           order, at the cost of one sentence carrying two decisions.
 *
 * `preview` is the default (Oct 9): it is the offer with no consequences.
 * A demo account in a new tab cannot change anything, where the trial is a
 * real change to a real workspace that merely happens to be reversible. A
 * beta card's first offer should be the one nobody has to think about.
 *
 * WHOSE sidebar a preview opens is not this axis's business — the page
 * passes it. The agency's Labs previews the AGENCY nav from both of its
 * tabs, because what it is deciding about is the navigation rather than
 * any one account's copy of it; only a sub-account's own Labs previews
 * that account's sidebar. See `previewHref` in labs-page.
 */
export const SWITCHYARD_TRIES = ["preview", "trial", "both"] as const;
export type SwitchyardTry = (typeof SWITCHYARD_TRIES)[number];
export const SWITCHYARD_TRY_LABELS: Record<SwitchyardTry, string> = {
  both: "Preview and try",
  preview: "Preview in a demo account",
  trial: "Try it in this account",
};

/**
 * Whether Ask AI can float over the page at all.
 *
 * OFF by default (Oct 5), which leaves the panel two modes: docked beside
 * the canvas, and full screen. Clicking Ask AI docks.
 *
 * Floating is the mode the panel shipped with and the one with the weakest
 * case. An overlay is right for something you glance at and dismiss — a
 * notification, a menu — and wrong for a conversation you are having ABOUT
 * the page underneath it, which is the whole premise here: it covers the
 * thing it is discussing, and the reader's first move is to drag it out of
 * the way or dock it. Docked asks the page to make room instead, which is
 * the honest arrangement for two surfaces that are both in use.
 *
 * Kept as an axis because "does this need to float" is a fair question to
 * put in front of someone, and because the floating card is the only mode
 * that costs the page no width. With it off, the float/dock control goes
 * from the panel's own header too — an affordance for a mode that cannot
 * be reached is worse than no affordance.
 */
export const AI_FLOATING_DEFAULT = false;

/**
 * What full screen does with the app's own chrome.
 *
 *  show  The panel fills the CANVAS only — below the app bar, right of the
 *        nav — and the trail names it "Ask AI". The default. Full screen is
 *        then the assistant as a place in the product rather than a takeover
 *        of it: the way back is the nav you were already using, and the bar
 *        says where you are, which is what the bar is for.
 *  hide  The panel takes the whole plane, nav and bar included. The default
 *        from Oct 5, and the stronger reading of the mode — the only exits
 *        are the panel's own two glyphs, top right, which is a thin thread
 *        for a surface that has taken the entire window, but it is the only
 *        value that makes expanding mean something the dock cannot already
 *        do.
 *
 * The objection to `show` is that it makes expanded a wider dock, and the
 * two-pane dock settled it: once docking gives the assistant a pane of its
 * own, "the same thing with the page still around it" is what docking
 * already is. Ashwin, Oct 5.
 */
export const AI_FULL_CHROMES = ["show", "hide"] as const;
export type AiFullChrome = (typeof AI_FULL_CHROMES)[number];
export const AI_FULL_CHROME_LABELS: Record<AiFullChrome, string> = {
  show: "Nav and bar stay",
  hide: "Takes the window",
};

/**
 * Whether search and Ask AI are one control or two.
 *
 *  merged    One pill: the orb at its left end, the placeholder, the
 *            magnifier and ⌘K. The orb alone opens the assistant and the
 *            rest is search — "one field you can talk to", which is the
 *            direction the review asked for.
 *  separate  A plain search field and an Ask AI button beside it. The
 *            honest version of what the two things currently are: the pill
 *            merges their SHAPE while their behaviours stay apart, and a
 *            control whose left 28px does something categorically
 *            different from the other 200 is a control people have to be
 *            told about. The default from Oct 5, and worth standing the
 *            merged pill next to it precisely because the merge is the
 *            interesting claim — you cannot judge it against nothing.
 *
 * Only where the entry carries search at all. Without it the pill is already
 * just the Ask AI button, which is this axis's second value with the field
 * removed.
 */
export const ENTRY_PAIRS = ["merged", "separate"] as const;
export type EntryPair = (typeof ENTRY_PAIRS)[number];
export const ENTRY_PAIR_LABELS: Record<EntryPair, string> = {
  merged: "One pill",
  separate: "Field and button",
};

/**
 * Where search and Ask AI live.
 *
 * `split` is today's arrangement: the merged pill holds the nav's bottom edge.
 * `top` is the review's open question — the same pill as the second thing in the
 * nav, directly under the logo and above Favorites, so it is the first thing a
 * user meets on entry. `header` takes it out of the nav altogether and puts it
 * in the app bar, left of the utility icons: the one placement that survives the
 * nav collapsing, since the bar never does.
 *
 * Exclusive, all three. The pill is a standing entry point and two of them on
 * one screen is the duplication the review flagged in the first place.
 */
export const ENTRY_LAYOUTS = ["split", "top", "header"] as const;

export type EntryLayout = (typeof ENTRY_LAYOUTS)[number];

export const ENTRY_LAYOUT_LABELS: Record<EntryLayout, string> = {
  split: "Bottom edge",
  top: "Under the logo",
  header: "Top bar",
};

/**
 * How round the merged Search + Ask AI control is.
 *
 * `pill` is what shipped, and it is an argument: a fully rounded field reads as
 * a place to ASK rather than as one more form control, which is the whole
 * point of merging search with the assistant. It is also the one shape on the
 * screen that nothing else wears.
 *
 * `sm` is the platform's own 8px, the radius every other input, button and
 * select in HighRise uses. The case for it is consistency — a search field
 * shaped like every other field is one nobody has to learn — and the case
 * against is that it stops announcing itself, and that at 8px a 32px field
 * sitting against a 32px button reads as two halves of a segmented control
 * rather than as two controls. See ENTRY_PAIRS.
 *
 * Only the horizontal control answers to it. The 44px rail stack is a column
 * of round glyphs and an 8px box around them would be a box around circles.
 */
export const ENTRY_RADII = ["pill", "sm"] as const;

/**
 * Whether the nav's edit affordance follows the entry down to 8px.
 *
 * A sub-question of ENTRY_RADII, and only askable once that one has been
 * answered `sm`: while the entry is a pill, a pill beside it is not a
 * decision anybody made.
 *
 * It is a real question rather than a tidy-up. The edit control is a
 * capsule that grows sideways into its label on hover, and the full radius
 * is doing work there — a shape that changes width reads as one object
 * moving when its ends are round and as a box being stretched when they are
 * not. Against that: it floats directly over the entry, and two controls
 * one above the other at two radii is the kind of near-miss that looks like
 * an oversight rather than a choice.
 *
 * Both capsules follow it, the edit button and the nav switcher beside it.
 * They are the same object at two jobs and nothing is served by them
 * disagreeing about their own corners. Ashwin, Oct 5.
 */
/**
 * How dark the nav's resting rows are.
 *
 * The label and the icon together — they take one ink, and a list where
 * the word and the glyph disagree about their weight reads as two columns
 * rather than one row. The hover chevron follows, since it is the same
 * "this row, under the pointer" state the icon is in.
 *
 *  900  Near-black, which is what the nav shipped with. Every row is as
 *       emphatic as every other, the list competes with the page for first
 *       read, and the marked row has nothing to be darker than.
 *  700  A step back, and the default from Oct 6. The nav stops being the
 *       darkest thing on screen while each row is still plainly a
 *       destination rather than a caption — and the selected row's pinned
 *       900 becomes a mark rather than a coincidence.
 *  600  Two steps. Chrome that recedes until it is wanted — and the point
 *       at which "quiet" starts to shade into "secondary", which is the
 *       thing worth looking at rather than arguing about.
 *
 * The MARKED row is pinned at 900 under all three. The axis is about rows
 * you are not on: lightening those is what makes the one you are on carry,
 * and lightening it with them would spend the contrast the option exists to
 * create. Light navs only — a dark nav's ink runs the other way.
 */
export const NAV_INKS = ["900", "700", "600"] as const;
export type NavInk = (typeof NAV_INKS)[number];
export const NAV_INK_LABELS: Record<NavInk, string> = {
  "900": "Gray 900",
  "700": "Gray 700",
  "600": "Gray 600",
};

/**
 * How much heavier the row you are on is set.
 *
 *  medium    One step up from the body weight. The default from Oct 6: at
 *            14px a semibold label beside regular ones is a noticeable jump
 *            in colour as well as weight, and on a row that also carries a
 *            fill it tips into reading as a heading. Medium separates the
 *            row without changing what KIND of text it is.
 *  semibold  The account rail's own treatment, and the louder answer. Worth
 *            having beside medium precisely because "enough" is the whole
 *            question here — the lighter the rest of the list gets (see
 *            NAV_INKS), the more work this has to do.
 *
 * There is no "unweighted" value any more. The nav shipped without one and
 * `here.tsx` argued for it — the ground already says which row this is —
 * but that argument was about weight added to a FULL-strength list, and the
 * ink axis has moved the ground under it. Say the word if the comparison is
 * wanted back.
 *
 * Every marked row takes it, the trail as well as the leaf — see the note
 * in `useHereStyle` for why "leaf only" meant "not the L1" in the one
 * arrangement most people look at.
 */
export const NAV_SELECTED_WEIGHTS = ["medium", "semibold"] as const;
export type NavSelectedWeight = (typeof NAV_SELECTED_WEIGHTS)[number];
export const NAV_SELECTED_WEIGHT_LABELS: Record<NavSelectedWeight, string> = {
  medium: "Medium",
  semibold: "Semibold",
};
export const NAV_SELECTED_WEIGHT_CLASS: Record<NavSelectedWeight, string> = {
  medium: "font-medium",
  semibold: "font-semibold",
};

/**
 * Whether the row you are on draws a larger glyph.
 *
 * ON by default (Oct 6). On, the leading icon goes 16 → 18 wherever a row is
 * marked at all — L1, L2 and L3, the trail as well as the leaf, through the
 * same `useHereStyle` every other part of the mark comes from, so a level
 * cannot be left out by someone forgetting it. The trail is included
 * because in the default flyout arrangement the L1 IS the trail: the page
 * is behind a shut panel, so nothing in the column is ever `here`.
 *
 * The case for it is that weight and size are the same signal in two
 * channels: if the label gets heavier, a glyph that stays put reads as
 * having been left behind. The case against is that it is the one part of
 * the mark that moves LAYOUT — 2px of glyph in a fixed column — and a row
 * whose contents shift when it becomes current is a row that twitches as
 * you navigate. Which of those wins is exactly what the axis is for.
 */
export const NAV_SELECTED_ICON_DEFAULT = true;

/**
 * Whether the nav's edit control is on screen at rest.
 *
 * ON by default (Oct 6). The circle is simply there — still anonymous until
 * hovered, since the label grows out of it on the same timing, so the only
 * thing the axis decides is whether you have to find the control by
 * sweeping the nav with a pointer.
 *
 * What the nav shipped with is the other value: a 26px circle that fades in
 * on nav hover. The argument for it is that editing the nav is a rare,
 * deliberate act and a standing button advertises something most people do
 * once. That is true of the FREQUENCY and does not follow to the gate:
 * "rare" and "undiscoverable" are not the same claim, and hover is not a
 * discovery mechanism a touch screen has at all.
 */
export const EDIT_ALWAYS_DEFAULT = true;

export const EDIT_RADII = ["pill", "sm"] as const;
export type EditRadius = (typeof EDIT_RADII)[number];
export const EDIT_RADIUS_LABELS: Record<EditRadius, string> = {
  pill: "Fully rounded",
  sm: "8px",
};

export type EntryRadius = (typeof ENTRY_RADII)[number];

export const ENTRY_RADIUS_LABELS: Record<EntryRadius, string> = {
  pill: "Fully rounded",
  sm: "8px",
};

/**
 * The Ask AI entry's corners, apart from the search field's.
 *
 * One axis governed both until Nov 17, which was right while they were one
 * control and wrong the moment ENTRY_PAIRS could split them: two separate
 * controls whose shapes cannot differ is not a pair, it is one control drawn
 * twice. Ashwin asked for them independently so the mixed cases can actually
 * be looked at — a rounded Ask beside a square field says "this one is not a
 * form control", and whether that reads as a hierarchy or as a mistake is
 * exactly the kind of thing you have to see rather than argue about.
 *
 * Same two values, so the pair can still be matched by setting both.
 * `entryRadius` keeps the search field and, where the two are MERGED, the
 * single pill — because there the shape is the field's, and the orb is a
 * passenger in it.
 */
export const ASK_RADII = ENTRY_RADII;
export type AskRadius = EntryRadius;
export const ASK_RADIUS_LABELS = ENTRY_RADIUS_LABELS;

/**
 * Which end of the app bar the entry stands at, once `entryLayout` has put it
 * there.
 *
 * `right` is where it went first: beside the utilities, on the edge the bar
 * has always ended on, so nothing else in the row moves.
 *
 * `left` is the arrangement Ashwin paired with the tree on Sep 30, and it only
 * makes sense next to `crumbShown: false`. Turn the trail off and the whole
 * left of a 48px bar is empty — the tree in the column is already saying where
 * you are, which is the argument for dropping the trail in the first place —
 * and the search field is the obvious thing to spend that space on. It also
 * puts search at the top-left corner, which is where every other tool in this
 * category keeps it.
 *
 * Nothing stops it being set with the trail on; the two then share the row and
 * the trail loses 230px. That is worth being able to look at rather than being
 * forbidden, since "does the trail still fit" is the question the pairing is
 * actually asking.
 */
/*
 * Two more placements, both about the trail rather than the bar's ends
 * (Ashwin, Sep 30).
 *
 * `trail` puts the entry immediately after the last crumb, travelling with it:
 * on a shallow page it sits near the left, on a deep one it is pushed right.
 * The claim is that search belongs beside where you ARE rather than at a fixed
 * corner — and the cost is a control whose position moves as you navigate,
 * which is the thing to look at.
 *
 * `centre` pins it to the middle of the bar, the browser-omnibox arrangement:
 * one fixed, findable target with the trail to its left and the utilities to
 * its right. It is centred on the WINDOW rather than on the space between
 * them, so it does not move when the trail grows — and on a deep trail the two
 * can meet, which is the trade this one is here to show.
 */
export const HEADER_ENTRY_SIDES = ["right", "left", "trail", "centre"] as const;

export type HeaderEntrySide = (typeof HEADER_ENTRY_SIDES)[number];

export const HEADER_ENTRY_SIDE_LABELS: Record<HeaderEntrySide, string> = {
  right: "Beside the utilities",
  left: "Where the trail was",
  trail: "After the last crumb",
  centre: "Centred in the bar",
};

/**
 * How loudly the Launchpad card announces itself.
 *
 * The card shipped at full strength — brand fill, a 1px brand ring all the way
 * round, brand text — which made the first thing in the nav the loudest thing
 * on the screen. That is defensible for a surface an account is meant to
 * finish and leave, and indefensible as the permanent neighbour of a product
 * list it is not part of. Every variant below is quieter than it; the argument
 * is how much quieter, and what is lost on the way down.
 *
 *  solid    What shipped. Brand fill and a full brand ring. The baseline.
 *  tinted   The same fill, no ring, and the words in the nav's own ink. Reads
 *           as a card without reading as an alert.
 *  outline  No fill at all — a neutral hairline. The card becomes a container
 *           rather than a highlight, and brand survives only in the meter.
 *  white    The same hairline over a white fill. The variant for the plane,
 *           where `outline` has no ground of its own and so shows the grey
 *           behind it — the card reads as a dent rather than as a card. Lifted
 *           off a grey plane it is the one arrangement where the brightest
 *           thing in the nav is the thing you are meant to finish.
 *  quiet    A neutral grey fill, the same one a hovered row wears. Present, and
 *           carrying no colour of its own.
 *  plain    No card. Two rows on the nav's ground with a meter under the first,
 *           indented to the nav's own column — the version that asks whether
 *           this needed to be a card at all.
 *
 * The meter keeps the brand in every variant, deliberately. It is the one part
 * that is genuinely status rather than decoration, and it is the card's exit
 * visa: at 7 of 7 the whole thing leaves the nav.
 */
/**
 * Where Quick actions is reached from. Ashwin, Nov 17 — option C.
 *
 *  card    Where it has always been: the Launchpad card's footer row where
 *          that card exists, and a standing nav row where it does not.
 *  search  A `+` beside the search field, under the logo.
 *
 * The problem this answers is the top of the column, not Quick actions.
 * Search moved under the logo to be findable; directly beneath it the
 * Launchpad card is bordered, titled and carries the only saturated colour
 * in the nav, so the louder object is not the one people came for. Quick
 * actions riding in that card's footer makes the card carry two jobs and
 * makes neither of them cheap to move.
 *
 * Beside the field it costs 40px of width and NO height, and it puts find
 * and create in the same row — which is how people actually arrive at a nav:
 * either looking for something that exists or making something that does
 * not. It also frees the card to be demoted (see LAUNCHPAD_CARDS `plain`)
 * without taking Quick actions down with it.
 *
 * The cost is the field's width. At 240px of column the field gives up 40
 * and keeps about 150 of typing room, which "Search" survives; a longer
 * scope label might not, and that is the thing to look at rather than argue
 * about.
 *
 * Only under `top` — see ENTRY_LAYOUTS. At the bottom edge or in the app bar
 * the field is nowhere near the column this is trying to unclutter, so the
 * axis falls back to `card` rather than putting a create button somewhere it
 * means nothing.
 */
export const QUICK_ACTION_SPOTS = ["search", "card"] as const;
export type QuickActionSpot = (typeof QUICK_ACTION_SPOTS)[number];

export const QUICK_ACTION_SPOT_LABELS: Record<QuickActionSpot, string> = {
  search: "Beside search",
  card: "Launchpad card",
};

/**
 * Whether Quick actions is in the product at all. Ashwin, Nov 24 — off.
 *
 * Not a visibility switch: the two are different questions, and the nav
 * already had the visibility one. `isBlockHidden(state, "quickActions")` is
 * the ACCOUNT's answer — an agency deciding its clients do not want the
 * shortcut sheet — and it lives on the edit mode's show/hide menu next to
 * Launchpad and the dock. This axis is the PRODUCT's answer, and when it is
 * off there is nothing for the account to decide: the footer row, the `+`
 * beside the field, the standing nav row, the collapsed bar's tile and the
 * entry in that show/hide menu all go, so edit mode cannot put back a thing
 * the build does not ship.
 *
 * Off by default because the sheet is the weakest of the standing shortcuts:
 * everything in it is two clicks away through the row it would have created
 * from, and it is the one object at the top of the column that is neither a
 * place nor a way of finding one. The card's footer and the field's `+` both
 * cost real estate in the first 200px of the nav, which is the most expensive
 * space on the screen.
 *
 * The switch stays so the comparison stays. Turning it on restores every
 * placement QUICK_ACTION_SPOTS describes, including the account-level switch
 * — which is the arrangement that shipped before this date.
 */
export const QUICK_ACTIONS_OFFERED_DEFAULT = false;

/**
 * How heavy the sidebar search field's edge is. Ashwin, Nov 24 — gray-200.
 *
 * The field under the logo is the one control in the column that has to look
 * like a field before it is read as one, and its whole claim to that is a
 * 1px edge. Too light and it is a word floating on the nav's ground; too dark
 * and it is the heaviest object at the top of a column whose job is to make
 * the categories findable.
 *
 * Named by the gray ramp rather than by a judgement ("subtle", "strong")
 * because that is what the comparison is actually about: these are the four
 * steps either side of the divider, and the question is which one a field
 * should be when everything around it is gray-200.
 *
 * Literal gray on a light nav and derived from the nav's own divider on a
 * dark one — see --nav-entry-line-1..4. gray-200 on a #0f0f12 ground is not a
 * hairline, it is a stripe, and a tinted nav has to be able to follow.
 *
 * Replaces the derived "one step past the divider", which was step 3: the
 * field was reading a shade heavier than everything it sits above.
 */
export const SEARCH_BORDERS = ["gray100", "gray200", "gray300", "gray400"] as const;
export type SearchBorder = (typeof SEARCH_BORDERS)[number];

export const SEARCH_BORDER_LABELS: Record<SearchBorder, string> = {
  gray100: "Gray 100",
  gray200: "Gray 200",
  gray300: "Gray 300",
  gray400: "Gray 400",
};

/** The token each step names. See --nav-entry-line-1..4 in tokens.css. */
export const SEARCH_BORDER_VARS: Record<SearchBorder, string> = {
  gray100: "var(--nav-entry-line-1)",
  gray200: "var(--nav-entry-line-2)",
  gray300: "var(--nav-entry-line-3)",
  gray400: "var(--nav-entry-line-4)",
};

/**
 * Whether the Launchpad card is in the sidebar at all. Ashwin, Nov 24 — on.
 *
 * The same product-level question as QUICK_ACTIONS_OFFERED_DEFAULT, with the
 * opposite answer. The card earns its place: it is the zero state's only
 * instruction, and an account that has not finished setting up has nothing
 * else telling it what is left. So this ships on, and the switch is here to
 * see the nav without it rather than to decide whether to keep it.
 *
 * Sits ON TOP of the per-account `launchpad` flag, which is a different
 * question again — "has THIS account finished onboarding" — and stays where
 * it is. Off here means no card for anyone, activated or not.
 */
export const LAUNCHPAD_OFFERED_DEFAULT = true;

/**
 * Whether edit mode may hide the Launchpad card. Ashwin, Nov 25 — yes.
 *
 * Splitting the card's two questions, because they were one control answering
 * both: whether the product HAS the card (above, on) and whether an admin
 * restructuring the nav can take it off their accounts (here, on).
 *
 * It shipped off on Nov 24, on the argument that the card is a zero state and
 * the account looking at it is by definition the one that has not finished —
 * so letting it dismiss the only thing saying what is left is the mistake
 * Recent's switch was. Ashwin turned it back on a day later, and the reason
 * the first argument did not hold is `presentBlocks`: with Quick actions now
 * absent from the build entirely and Recent never offered, Launchpad was the
 * LAST block the show/hide menu had to govern. Off, edit mode drew no eye at
 * all — the affordance disappeared rather than the one option inside it, and
 * an edit mode with no show/hide is a different proposal from one whose list
 * happens to be short.
 *
 * So the eye is back and Launchpad is what it holds. Quick actions is the
 * only block that stays out, and it stays out for a reason that is not about
 * editing: see QUICK_ACTIONS_OFFERED_DEFAULT — the build does not ship it, so
 * there is nothing for the menu to restore.
 */
export const LAUNCHPAD_EDIT_SWITCH_DEFAULT = true;

/**
 * WHAT the Launchpad is drawn as. Ashwin, Nov 25.
 *
 *  card      The progress card: a title, a meter and a door.
 *  row       An ordinary nav row.
 *  featured  One of the featured cards at the nav's foot, drawn exactly as
 *            Holiday Promos is — a still, a name, a line and a door. See
 *            NAV_PROMO_PLACEMENTS, which is the same move for a thing that is
 *            also not a product.
 *
 * Split from WHERE it sits on Nov 25. They were one axis naming five whole
 * arrangements, on the argument that a card's size and its position are not
 * independent — true of the two arrangements that existed when it was written,
 * and false the moment the card could also live at the foot. Named whole
 * arrangements is a list that grows by multiplication: two more row positions
 * and it is nine options in a panel, most of them the same two pictures.
 *
 * `featured` takes no position. It is not the card somewhere else, it is a
 * different drawing of a different thing, and there is exactly one place the
 * featured deck is.
 */
export const LAUNCHPAD_TREATMENTS = ["card", "row", "featured"] as const;
export type LaunchpadTreatment = (typeof LAUNCHPAD_TREATMENTS)[number];

export const LAUNCHPAD_TREATMENT_LABELS: Record<LaunchpadTreatment, string> = {
  card: "Setup card",
  row: "Nav row",
  featured: "Featured card",
};

/**
 * WHERE it sits. Ashwin, Nov 25.
 *
 *  top            First in the list. For the card that is under search and
 *                 above the tree; for the row it is the first L1 row.
 *  promos         In the list, directly under the Holiday Promos row. Rows
 *                 only, and the row's default — see `launchpadDefaultPosition`.
 *  aboveSettings  Anchored above Settings with the other chrome.
 *  belowSettings  Under Settings and the Learn row: the last thing in the
 *                 column.
 *  foot           The nav's foot, below the Customize button and on top of the
 *                 featured cards. Cards only.
 *
 * Not every position fits every treatment — `launchpadPositionsFor` is the one
 * place that answers it. The panel narrows its options to that list, and
 * `launchpadResolvePosition` catches a pair that has gone stale, so a saved
 * theme naming `foot` for a row lands somewhere real rather than nowhere.
 *
 * What the positions argue about is whether setup is the first thing or a
 * thing you go and find. At the top it is the most expensive row the nav has.
 * Under the promos, or filed with Settings, it reads as what it becomes once
 * an account is running: account business, found when looked for.
 */
export const LAUNCHPAD_POSITIONS = [
  "top",
  "promos",
  "aboveSettings",
  "belowSettings",
  "foot",
] as const;
export type LaunchpadPosition = (typeof LAUNCHPAD_POSITIONS)[number];

export const LAUNCHPAD_POSITION_LABELS: Record<LaunchpadPosition, string> = {
  top: "Top of the list",
  promos: "Below Holiday Promos",
  aboveSettings: "Above Settings",
  belowSettings: "Below Settings",
  foot: "Foot, above featured",
};

/**
 * Which positions a treatment can actually take.
 *
 * The card has two: the head of the column and the foot of it. It cannot sit
 * among the rows, because a card between two 36px rows is not a position, it
 * is a different list.
 *
 * The row has four, and the first two are IN the list — see `launchpadIsListRow`,
 * which is what earns the row its grip, its kebab and its own eye. The other
 * two are chrome beside Settings, where nothing is dragged.
 *
 * `featured` has none; the deck is where the deck is.
 */
export function launchpadPositionsFor(
  treatment: LaunchpadTreatment,
): readonly LaunchpadPosition[] {
  if (treatment === "card") return ["top", "foot"];
  if (treatment === "row")
    return ["top", "promos", "aboveSettings", "belowSettings"];
  return [];
}

/**
 * Where a treatment lands when the position it was handed does not fit it.
 *
 * Not simply the first allowed position: the row's default is `promos`, and
 * the list is in column order so `top` comes first. Ashwin, Nov 25 — a row
 * among the categories reads as account business, and the top of the list is
 * the one place that contradicts it.
 */
export function launchpadDefaultPosition(
  treatment: LaunchpadTreatment,
): LaunchpadPosition {
  return treatment === "row" ? "promos" : "top";
}

/** That pair, with a stale position snapped back to a real one. */
export function launchpadResolvePosition(
  treatment: LaunchpadTreatment,
  position: LaunchpadPosition,
): LaunchpadPosition {
  const allowed = launchpadPositionsFor(treatment);
  if (allowed.length === 0) return position;
  return allowed.includes(position)
    ? position
    : launchpadDefaultPosition(treatment);
}

/**
 * Whether this pair puts Launchpad IN the account's own list of rows.
 *
 * The two in-list positions are what make it a row among rows, and that is
 * what earns it the full edit bundle: a grip, an icon to change, and an eye of
 * its own. The chrome positions beside Settings get the kebab's Move and Hide
 * and no grip — there is nothing on that side of the rule to drag it past.
 */
export function launchpadIsListRow(
  treatment: LaunchpadTreatment,
  position: LaunchpadPosition,
): boolean {
  return treatment === "row" && (position === "top" || position === "promos");
}

/**
 * The chrome row positions in column order, for the kebab's Move up / down.
 *
 * In-list rows do not use this: they move by `launchpadAfter`, one row at a
 * time through whatever the account's list actually holds.
 */
export const LAUNCHPAD_CHROME_ORDER = [
  "aboveSettings",
  "belowSettings",
] as const;

/**
 * Whether the Launchpad row may be dragged. Ashwin, Nov 25 — yes.
 *
 * On, the row is a member of the list like any other: a grip, Move up and Move
 * down through the real rows, and an account-level placement that outlives the
 * panel's preset. Off it is locked where `launchpadPosition` puts it, exactly
 * as Holiday Promos is under NAV_PROMO_PLACEMENTS `locked` — the row is still
 * there, still hideable, still re-iconable, it just does not move.
 *
 * The question the toggle asks is whether placing the setup guide is the
 * account's decision or the product's. Locked, every account's Launchpad is in
 * the same place and a tour can point at it; loose, an admin can file it where
 * their people will look, and no two accounts agree.
 */
export const LAUNCHPAD_ROW_DRAG_DEFAULT = true;

/**
 * Whether the Launchpad row's glyph can be changed. Ashwin, Nov 25 — yes.
 *
 * Separate from the drag switch because they are separate claims. Moving the
 * row is about the account's own list; changing the Rocket is about the
 * product's identity, and a build can reasonably want the setup guide to look
 * the same everywhere while still letting admins file it where they like.
 *
 * Off, the kebab simply does not offer Change icon. The row keeps whatever
 * glyph the theme gives it — see LAUNCHPAD_ROW_TONES for its colour, which is
 * a different axis and stays live either way.
 */
export const LAUNCHPAD_ROW_ICON_DEFAULT = true;

/**
 * How the Launchpad ROW carries its progress. Ashwin, Nov 24.
 *
 *  off        A row like any other. The glyph's colour is the only mark.
 *  count      The tally ("4 of 7" today) at the row's edge, in the count's
 *             own type.
 *  bar        A 36px meter at the row's edge.
 *  barCount   The meter with the tally after it.
 *  ring       A 16px progress ring at the row's edge.
 *  ringCount  The ring with the tally after it.
 *
 * The paired options are the ones to look at hardest: glanceable AND exact
 * sounds free and is not, because the two say the same thing and the row then
 * carries three objects after a one-word label. Whether that reads as
 * thorough or as cluttered is what the switch is for.
 *
 * Either meter answers the pointer with a tooltip — "4 of 7 steps done" — so
 * the shapes are not asking the reader to infer a number from a length. The
 * count options need no tooltip: they have already said it.
 *
 * All four sit IN the row, which is the whole constraint: a second line
 * under a nav row is a card with extra steps, and the point of the row spots
 * is that a row costs what every other destination in this nav costs. So the
 * progress has to fit in the trailing run beside the chevron's column — about
 * 40px — and each option is a different answer to "what can you say in 40px".
 *
 * The count says the most and is the only one that is exact; `bar` and `ring`
 * are read at a glance and say roughly; `off` is the comparison baseline and
 * the argument that a row which merely EXISTS is enough of a reminder.
 *
 * Only on the row spots. The card and the featured card have a line of their
 * own and their own axis — see LAUNCHPAD_CARD_PROGRESS.
 */
export const LAUNCHPAD_ROW_PROGRESS = [
  "off",
  "count",
  "bar",
  "barCount",
  "ring",
  "ringCount",
] as const;
export type LaunchpadRowProgress = (typeof LAUNCHPAD_ROW_PROGRESS)[number];

/*
 * "Step count", not "4 of 7". The tally is LAUNCHPAD_DONE's to state and it
 * moves with the page's own steps — a control labelled with today's number is
 * the same mistake the card made when it said 4 of 7 beside a page counting
 * something else.
 */
export const LAUNCHPAD_ROW_PROGRESS_LABELS: Record<LaunchpadRowProgress, string> = {
  off: "Nothing",
  count: "Step count",
  bar: "Bar",
  barCount: "Bar and count",
  ring: "Ring",
  ringCount: "Ring and count",
};

/** Whether this row mark draws a meter the pointer can ask about. */
export function launchpadRowHasMeter(p: LaunchpadRowProgress): boolean {
  return p !== "off" && p !== "count";
}

/** Whether this row mark states the tally in words. */
export function launchpadRowHasCount(p: LaunchpadRowProgress): boolean {
  return p === "count" || p === "barCount" || p === "ringCount";
}

/**
 * What colour the Launchpad row's glyph and meter are. Ashwin, Nov 24.
 *
 *  gray    The row's own ink, like every other glyph in the column. The
 *          comparison baseline: nothing marks the row but its progress.
 *  brand   The agency's colour — primary blue unless they have rebranded,
 *          which is the point of taking it through the token.
 *  blue    Primary blue literally, whatever the agency's brand is. Worth
 *          having beside `brand` precisely because a white-labelled nav is
 *          where the two part company.
 *  green   Progress ink. Says "on the way" rather than "look here".
 *  amber   Attention ink. Says there is something outstanding, which is the
 *          most honest reading of an unfinished setup and also the loudest.
 *  purple  A hue nothing else in this nav uses, for the version that wants
 *          the row marked without borrowing a status colour's meaning.
 *
 * The glyph and the meter together, not the glyph alone: a green rocket over
 * a blue bar in one 36px row reads as two unrelated decisions. The LABEL
 * stays the row's own ink in every option — a tinted row is a selected row in
 * this nav's vocabulary, and a coloured label among plain ones reads as a
 * link. The glyph is the only part of a row that can carry a hue without
 * claiming a state.
 *
 * Each colour steps to its 300 on a dark nav, as the featured cards' ink
 * does: a 600 on the nav's dark ground is a hue you have to hunt for.
 */
export const LAUNCHPAD_ROW_TONES = [
  "gray",
  "brand",
  "blue",
  "green",
  "amber",
  "purple",
] as const;
export type LaunchpadRowTone = (typeof LAUNCHPAD_ROW_TONES)[number];

export const LAUNCHPAD_ROW_TONE_LABELS: Record<LaunchpadRowTone, string> = {
  gray: "Gray",
  brand: "Brand",
  blue: "Blue",
  green: "Green",
  amber: "Amber",
  purple: "Purple",
};

/**
 * What the Launchpad featured card says about progress. Ashwin, Nov 24 — bar.
 *
 *  off       The tagline alone, as the other featured cards are.
 *  bar       A meter on its own line under the tagline. The default: the card
 *            HAS a line to spend, unlike the row, so the cheap glanceable
 *            answer costs nothing the card was using.
 *  barCount  The meter with the tally at its end — exact and glanceable, at
 *            the price of two things to read where the other cards have one.
 *  count     The tally and no meter, for the version that argues the number
 *            was always the informative half.
 *
 * The card's tagline carries no numbers of its own because of this axis: two
 * surfaces for one fact is how the card ends up stale (the same argument as
 * LAUNCHPAD_DONE's, which is why both read the page's tally).
 */
export const LAUNCHPAD_CARD_PROGRESS = ["off", "bar", "barCount", "count"] as const;
export type LaunchpadCardProgress = (typeof LAUNCHPAD_CARD_PROGRESS)[number];

export const LAUNCHPAD_CARD_PROGRESS_LABELS: Record<LaunchpadCardProgress, string> = {
  off: "Nothing",
  bar: "Bar on its own line",
  barCount: "Bar and step count",
  count: "Step count",
};

export const LAUNCHPAD_CARDS = [
  "tinted",
  "outline",
  "white",
  "quiet",
  "plain",
  "solid",
] as const;

export type LaunchpadCard = (typeof LAUNCHPAD_CARDS)[number];

export const LAUNCHPAD_CARD_LABELS: Record<LaunchpadCard, string> = {
  tinted: "Tinted",
  outline: "Outline",
  white: "White",
  quiet: "Neutral",
  plain: "No card",
  solid: "Full brand",
};

/**
 * Whether a magnified rail tile stays inside its own row.
 *
 * The Dock analogy was taken literally: the mark carries the scale transform and
 * the row does not, so a hovered tile grows OVER its neighbours. That is right
 * for a Dock, where an icon floats on a translucent shelf and has no container
 * of its own. It is wrong here, because these tiles do have one — a pill with a
 * fill, a hairline and a name in it — and at 1.35x a 28px active mark reaches
 * 38px inside a 32px row. The disc breaks the pill's edge on every hover, and
 * the row you are pointing at is the one that looks broken.
 *
 *  overflow  What shipped: the mark scales, the pill holds still.
 *  contain   The whole row scales — fill, hairline, name and mark together — so
 *            the mark can never leave a box that is growing with it. The tile
 *            still swells under the pointer; it swells as one object.
 *
 * `contain` also resets the active tile's clearance. Its 28px mark sat in a
 * 32px row with 2px a side, against the 4px every other tile gets, so it read
 * as bursting out even at rest. The mark keeps its 28px — that size is how the
 * rail marks the active account — and the row grows to 36 to hold it properly.
 */
export const RAIL_ZOOM_FITS = ["contain", "overflow"] as const;

export type RailZoomFit = (typeof RAIL_ZOOM_FITS)[number];

export const RAIL_ZOOM_FIT_LABELS: Record<RailZoomFit, string> = {
  contain: "Inside the row",
  overflow: "Over the row",
};

/**
 * Where "All accounts" sits on the rail, and what travels with it.
 *
 * The waffle is the way into the directory — the only place you can search every
 * tenant — and it rides at the tail of the tile column, which puts it at the
 * bottom of a group that floats in the strip's vertical centre. So the one
 * control whose position you would want to learn is the one control that moves
 * every time the open set changes length.
 *
 *  tail        What shipped: last in the tile column, below the accounts it is
 *              the directory for.
 *  top         Directly under the agency plate, where the plate anchors it. A
 *              fixed target: same place in every account, at every rail length.
 *  top-active  The same, plus the account you are IN hoisted up beside it. The
 *              rest stay centred, so the top of the strip becomes "who you are,
 *              where you are, and how to leave" and the middle stays the set
 *              you arranged.
 *
 * `top-active` costs the active tile its place in the ordered set — it leaves a
 * hole where it was, and the tile you are looking at is no longer where you
 * last clicked it. Whether that is orientation or disorientation is the thing
 * to look at.
 */
export const RAIL_DIRECTORY_SPOTS = ["tail", "top", "top-active"] as const;

export type RailDirectorySpot = (typeof RAIL_DIRECTORY_SPOTS)[number];

export const RAIL_DIRECTORY_SPOT_LABELS: Record<RailDirectorySpot, string> = {
  tail: "Below the accounts",
  top: "Under the agency",
  "top-active": "Under the agency, with active",
};

/**
 * Whether the account rail shows recently visited accounts as well as its own.
 *
 * The rail is a CURATED working set — eight tenants an agency arranged, not a
 * history — which is the right shape until you visit a ninth. Switch to Coastal
 * from the directory and the rail it is not on carries no trace of it: getting
 * back means opening the directory and finding it again, for an account you were
 * in ten seconds ago. The tenth-account problem, and the rail has no answer.
 *
 *  pinned   Today. The rail is exactly what was arranged and nothing else.
 *  recent   A run of recents under the curated set, closed off by a hairline —
 *           the same bargain the sub-account nav's merged block strikes.
 *  auto     No second run at all: visiting an account puts it ON the rail, and
 *           the oldest tile nobody pinned falls off. The rail becomes an MRU
 *           with a pinned head. Fewer parts, and the trade is that a set you
 *           arranged keeps rearranging itself.
 *
 * `recent` and `auto` answer the same complaint from opposite directions, which
 * is why both are here: one adds a place for history, the other admits the rail
 * was always partly history and stops pretending otherwise.
 */
export const RAIL_RECENTS = ["pinned", "recent", "auto"] as const;

export type RailRecents = (typeof RAIL_RECENTS)[number];

export const RAIL_RECENTS_LABELS: Record<RailRecents, string> = {
  pinned: "Pinned only",
  recent: "Pinned + recent",
  auto: "Recents join the rail",
};

/**
 * How many recent accounts the rail carries, on the `recent` setting.
 *
 * Small on purpose. The rail's whole claim is that it is a glance, and a
 * history long enough to scroll is the directory with extra steps.
 */
export const RAIL_RECENT_LIMIT = 3;

/**
 * How many rows the SHUT strip carries below the pinned run.
 *
 * It briefly meant "how many recents lead the open list". It does not any
 * more: the open rail sorts its whole remainder by recency, so there is no
 * leading group there to size — the recents simply ARE the order. What is
 * left is the 56px strip, which cannot carry forty marks and has to stop
 * somewhere.
 *
 * Five, and five COUNTING THE GUEST. The account you are in is the most
 * recent thing there is, so when it is unpinned and sitting in the strip it
 * is occupying one of these five rather than arriving on top of them — which
 * is why the strip used to show six. Ashwin, Oct 19.
 *
 * Separate from RAIL_RECENT_LIMIT, which sizes the standalone run under a
 * hairline: that is a glance and three is as much as a glance holds. Same
 * number in both places would be a coincidence rather than a rule.
 */
export const RAIL_SHUT_RECENT_LIMIT = 5;

/**
 * What clicking a row that has children does.
 *
 * The two-click problem, and whether it is a problem. A parent in a flyout has
 * always been a pure disclosure: click it, a list appears, click again in that
 * list to actually go somewhere. Which means the first click puts you nowhere,
 * and the row that names the thing you want is the one row that cannot take you
 * to it.
 *
 *  open-first  Clicking a parent expands it AND opens its first child behind the
 *              panel. Click away and you are already on that page; pick a
 *              different child and you go there instead, which is the click you
 *              were going to make anyway. One click now lands somewhere.
 *  disclose    The original: expanding and navigating stay separate verbs. The
 *              conservative reading, and not obviously wrong — it never takes
 *              you somewhere you did not ask for, and "show me what is in here"
 *              is a real thing to want without committing to a page.
 *
 * The cost of `open-first` is a page load you may not have wanted: browsing the
 * tree now navigates as a side effect. In this prototype that is free. In
 * production it is a fetch per parent row you open, which is the argument the
 * axis exists to have.
 */
export const L2_CLICK_ACTIONS = ["open-first", "disclose"] as const;

export type L2ClickAction = (typeof L2_CLICK_ACTIONS)[number];

export const L2_CLICK_ACTION_LABELS: Record<L2ClickAction, string> = {
  "open-first": "Opens first page",
  disclose: "Expands only",
};

/**
 * How the nav gets you from a category to a page — four whole arrangements.
 *
 * This was the boolean `navProductTree` (Sep 30). A second and a third
 * arrangement arrived that are neither "flyouts" nor "the tree", and a boolean
 * cannot hold four answers — so the axis names the shape instead of toggling
 * one of them.
 *
 *  flyout  What ships. The column lists L1 and a second surface opens beside
 *          it for what is inside. The nav stays short enough not to scroll,
 *          and never says where you are below L1.
 *  tree    The catalogue IS the nav: every group discloses in place to its
 *          products and their pages. Always says where you are, at the cost of
 *          a column long enough to scroll.
 *  drill   Vercel's answer. No floating surface at all: picking a category
 *          REPLACES the column with that category's rows, headed by a back
 *          button. One list at a time, full width, at the cost of the other
 *          categories being off screen while you read one.
 *  scoped  GCP's answer. The column is one category's rows — the category you
 *          are in — and the other categories live behind a switcher that opens
 *          the L1 list, with each of them cascading its own products. The nav
 *          re-scopes itself as you travel, so the sidebar is always about
 *          where you are rather than about everything.
 */
export const NAV_ARRANGEMENTS = ["flyout", "tree", "drill", "scoped"] as const;

export type NavArrangement = (typeof NAV_ARRANGEMENTS)[number];

export const NAV_ARRANGEMENT_LABELS: Record<NavArrangement, string> = {
  flyout: "Flyouts",
  // "Tree nav" rather than "All products": the catalogue ALSO has a standing
  // row and a panel tab of its own called All products, and one name over two
  // different controls read as the same switch. The arrangement is named for
  // its shape; the row keeps the catalogue's name.
  tree: "Tree nav",
  drill: "Drill in",
  scoped: "Scoped to a category",
};

/**
 * Where `scoped`'s way back to the other categories lives.
 *
 *  header     A row at the top of the column naming the category you are in,
 *             which opens the L1 list when pressed. The switch and the "where
 *             am I" are one control, and the column below it is nothing but
 *             the category's own rows.
 *  hamburger  The switch moves up into the nav's identity row, beside the
 *             workspace mark — GCP's literal arrangement. The column is rows
 *             all the way up, and the category is named by the trail instead.
 */
export const SCOPED_SWITCHES = ["header", "hamburger"] as const;

export type ScopedSwitch = (typeof SCOPED_SWITCHES)[number];

export const SCOPED_SWITCH_LABELS: Record<ScopedSwitch, string> = {
  header: "Category header",
  hamburger: "Hamburger in the header",
};

/**
 * Whether the nav says which page you are on, and how far up it says it.
 *
 * It currently says nothing. On a flat sidebar that is survivable — the row is
 * on screen and it is either filled or it is not — but this nav hides its
 * second and third levels behind panels that are shut most of the time. Open
 * Inbox and the row naming it is inside a flyout nobody is looking at, so the
 * nav answers "where can I go" and never "where am I". The breadcrumb answers
 * it, which is a different surface, above the canvas, that people read once.
 *
 * The awkward part is that the obvious marker is taken. A filled row already
 * means "this row's panel is open" — see the note on the nav's own rows — and
 * the two are not the same thing: the panel moves under the pointer while the
 * page stays put. Give selection the same fill and the nav shows two filled
 * rows disagreeing about what filled means.
 *
 * So selection gets its own channel: a bar on the row's leading edge and the
 * label in full ink, neither of which the hover or panel states use. The axis
 * is how far that travels:
 *
 *  off    Today. Nothing marked anywhere.
 *  leaf   Only the exact row. Honest and minimal — and invisible whenever the
 *         page lives behind a shut panel, which is most of the time.
 *  trail  The exact row, plus every ancestor that leads to it: the L1 category
 *         and, in a cascade, the L2 it came out of. The nav can then answer
 *         "where am I" while closed, which is the entire point — at the cost of
 *         marking rows you are not actually on.
 *  ends   The default (Sep 30). `trail`, with the L2 left unpainted: the
 *         category and the page are filled and the product between them is
 *         not. Three filled rows in a vertical run read as one block — the
 *         path and its destination lose each other — and the middle row is the
 *         one carrying the least, because it is named again by the page under
 *         it and it is the level you are least likely to have MEANT. Marking
 *         the two ends states the same path and leaves a gap the eye can
 *         land in.
 *
 *         Only ever a TRAIL rule. A product you are actually standing on —
 *         because it has no pages, or because its own page is what is open —
 *         is the exact row and is filled like any other.
 */
export const SELECTED_STATES = ["off", "leaf", "trail", "ends"] as const;

export type SelectedState = (typeof SELECTED_STATES)[number];

export const SELECTED_STATE_LABELS: Record<SelectedState, string> = {
  off: "Off",
  leaf: "The row only",
  trail: "Row and its trail",
  ends: "Trail, not on L2",
};

/**
 * What the mark actually looks like, once SELECTED_STATES has said where it goes.
 *
 * Split from that axis because they are two questions and mixing them gives
 * twelve values of one control. This one is pure appearance, and there is no
 * obviously right answer: the constraint is only that it must not be the fill
 * a hovered or panel-open row already wears, or the nav shows two rows in the
 * same state meaning different things.
 *
 *  bar      A 3px rule on the leading edge. Costs no width and cannot collide
 *           with any fill — and reads as chrome belonging to the nav rather
 *           than as a property of the row, which is the complaint against it.
 *  fill     A step darker than hover. Unmistakably the row, at the price of
 *           being the same KIND of signal as hover: on a row that is both, the
 *           difference is one shade.
 *  tint     The accent, softly. The loudest and the easiest to find; also the
 *           one that spends brand on a state that is true all day.
 *  fillBar  Both: the fill, with the accent rule on the leading edge. The two
 *           were written as alternatives because each is a complete answer,
 *           and the pairing is the arrangement most product navs actually
 *           ship — the fill says WHICH row and the bar says it is the page
 *           rather than a rollover, which is exactly the collision `fill`
 *           has on its own. It is also the only mark that still works when
 *           the fill is a light grey: a gray-200 row beside a gray-100
 *           hover is one shade apart, and the bar is what makes that
 *           difference legible. Ashwin, Oct 5.
 * `outline` — a hairline ring — is gone (Sep 10). A 1px line on a 272px row
 * was the quietest thing on a surface that also draws dividers, panel borders
 * and an edit ring, and in a review nobody could find it without being told
 * where to look. An option that has to be pointed out is not an option.
 *
 * The trail, where it is drawn at all, is the same treatment at lower strength
 * rather than a second treatment — so the eye reads it as less of the same
 * thing rather than as another kind of thing.
 */
export const SELECTED_MARKS = ["fill", "bar", "fillBar", "tint"] as const;

export type SelectedMark = (typeof SELECTED_MARKS)[number];

export const SELECTED_MARK_LABELS: Record<SelectedMark, string> = {
  fill: "Darker fill",
  bar: "Edge bar",
  fillBar: "Fill and bar",
  tint: "Accent tint",
};

/**
 * How a group row's flyout opens. `click` — Khoi's Aug 10 suggestion, and the
 * default — opens nothing until the row is actually clicked, trading
 * discoverability for calm; `hover` previews on rollover with the
 * direction-aware dwell. Default listed first, as everywhere else.
 */
/**
 * How an L2 row reveals its L3 rows.
 *
 *  inline  Today: the L3 rows drop open underneath their parent, indented, and
 *          the L2 panel grows. One surface, and the parent stays visible above
 *          the children — but a deep tree pushes everything below it far down a
 *          panel you then have to scroll.
 *  panel   A small dropdown beside the L2 panel, sized to its contents, which
 *          cascades again for L4. The panel behind it never moves, so the L2
 *          list stays where your eye left it — and the levels read as levels
 *          rather than as one list with indents.
 *
 * The dropdown is the default: the L2 panel is already a full-height surface,
 * and growing a second list inside it was the thing that made three levels feel
 * like one long page.
 */
export const L3_DISCLOSURES = ["panel", "inline", "sections"] as const;

export type L3Disclosure = (typeof L3_DISCLOSURES)[number];

export const L3_DISCLOSURE_LABELS: Record<L3Disclosure, string> = {
  panel: "Dropdown beside it",
  inline: "Inline, indented",
  // Varun's proposal (Dec 9, 2026): every parent is a small uppercase heading,
  // its children always listed under it un-indented, no toggle.
  sections: "Always-open sections",
};

export const FLYOUT_TRIGGERS = ["click", "hover", "sticky"] as const;

export type FlyoutTrigger = (typeof FLYOUT_TRIGGERS)[number];

export const FLYOUT_TRIGGER_LABELS: Record<FlyoutTrigger, string> = {
  hover: "On hover",
  click: "On click",
  sticky: "Click, then hover",
};

/**
 * `sticky`, and why it is the default.
 *
 * The other two are the two halves of one argument that neither wins. Pure
 * hover opens panels at people who were only crossing the nav on their way
 * somewhere else; pure click makes comparing two categories a four-click job —
 * open, close, open, close — when the whole reason to look at a second one is
 * that the first was not it.
 *
 * Sticky is the menubar rule, and everyone already knows it without being
 * taught: nothing opens until you ask, and once something IS open the nav
 * behaves like an open menu — moving along it moves the panel with you. The
 * cost of a wrong first click is one more hover, not another click.
 *
 * Applies at both levels, the same way: the first L2 row you click opens its
 * L3, and after that hovering a sibling swaps it.
 */

/**
 * How the workspace switch is presented — the round-2 models from the
 * exploration board.
 *
 *  rail    Model C: a 56px account rail on the far left. The agency is the
 *          first tile, the clients you have open sit under it, and switching
 *          is one click that costs nothing. The rail is a capped working set,
 *          curated from its own panel — not the full account list.
 *  header  Model A: one nav whose identity row names the scope. The agency is
 *          the marked case — squircle mark plus an AGENCY eyebrow — and a
 *          sub-account is a plain circle with no eyebrow. Mark the exception,
 *          not the rule.
 */
/**
 * How the nav's bands are named, and which of them fold.
 *
 *  plain   What we shipped: one continuous list, bands separated by rules, only
 *          Recent named, nothing folds.
 *  recent  Same, but Recent's heading folds it — the smallest useful version of
 *          the idea, since Recent is the band that goes stale fastest. Its
 *          chevron lines up with the rows' own, so the fold reads as belonging
 *          to the list rather than sitting outside it.
 *  all     Every band named and foldable: Recent, Shortcuts, Products, More.
 *
 * A review axis, so the three can be seen side by side rather than argued about.
 */
export const NAV_SECTIONS = ["plain", "recent", "all"] as const;

export type NavSections = (typeof NAV_SECTIONS)[number];

export const NAV_SECTION_LABELS: Record<NavSections, string> = {
  plain: "Rules only",
  recent: "Recent folds",
  all: "All headings",
};

/**
 * The shape of a tile in the account rail.
 *
 *  pill      Fully rounded: the row, the agency's plate above it and the
 *            agency's own mark. One shape down the whole strip, which is what
 *            makes the rail read as a column of tokens rather than a stack of
 *            small cards.
 *  squircle  The 9px tile the rail shipped with, and the rounded square on the
 *            agency mark that set it apart from the tenant discs below.
 *
 * A review axis: it changes nothing but shape, and the argument for either is
 * one you have to see rather than read.
 */
/**
 * How the nav says it is in edit mode.
 *
 * The mode changes what a click does — a label renames, a row drags — and the
 * affordances alone do not say so until you hover one. Something has to mark
 * the region the mode applies to.
 *
 *  ring  A neutral stroke around the nav, and the surround a step back behind
 *        it. Quiet, and the thing the review kept calling unclear: a 1.5px
 *        outline is also what a focus ring looks like.
 *  dim   No stroke at all. Everything outside the nav drops further and
 *        desaturates, so the mode is shown by what is WITHDRAWN rather than by
 *        what is added — which cannot be mistaken for a selection, and needs no
 *        colour of its own.
 *
 * Two hatched-edge and header-band variants were built and cut (Aug 28): both
 * read as louder versions of the same idea the ring already has, and neither
 * survived being seen next to `dim`.
 */
/**
 * How edit mode says a label is — or is not — renameable.
 *
 * Both answers were asked for within an hour of each other on Sep 28, which is
 * why this is an axis rather than a decision: the first ask was "provide a
 * signifier and affordance — an edit icon and a hover tooltip", and the second,
 * having seen it, was "I want another option where the edit icon won't be
 * there". Both are defensible and the prototype's job is to show them side by
 * side.
 *
 *  tooltip  No pencil anywhere. The label is the control, as it was before the
 *           icon existed, and hovering it says what it will do — "Click to
 *           rename", or the reason it will not. Edit mode stays a nav with its
 *           labels live rather than a row of tools. The cost is honest: until
 *           you hover, nothing on screen says the text is a field.
 *  icon     A pencil on every row that may be renamed, greyed with its reason
 *           on the top-level rows that may not. Says it without being asked,
 *           and costs a fourth control on a 272px row.
 *
 * `tooltip` is the default on Ashwin's call.
 *
 * Neither answer reaches the flyout's rows. Down there every row is a product
 * and none of them can be renamed, so there is no odd one out to mark and
 * nothing for a tooltip on every label to distinguish — see
 * NavRowEdit.renameBlockedUniform.
 */
export const RENAME_AFFORDANCES = ["tooltip", "icon"] as const;

export type RenameAffordance = (typeof RENAME_AFFORDANCES)[number];

export const RENAME_AFFORDANCE_LABELS: Record<RenameAffordance, string> = {
  tooltip: "Tooltip on the label",
  icon: "Edit icon on the row",
};

export const EDIT_TREATMENTS = ["ring", "dim"] as const;

export type EditTreatment = (typeof EDIT_TREATMENTS)[number];

export const EDIT_TREATMENT_LABELS: Record<EditTreatment, string> = {
  ring: "Border",
  dim: "Dimmed surround",
};

/**
 * How the account rail marks the account you are in.
 *
 * The rail draws every tenant at one size and says which is live with a filled
 * tile and a bar at the strip's edge. Both are marks you have to READ: same
 * shape as everything around them, differing only in fill.
 *
 *  uniform  One size down the strip. Active carried by the fill alone.
 *  active   The live tile goes to 28 and the rest to 16, so size is the
 *           signal. One big disc in a column of small ones is seen rather than
 *           read — and it is the only treatment that also answers "none of
 *           them", which is what agency scope looks like.
 *
 * A 12px spread, which is wide on purpose: at 4px the difference was there and
 * nobody saw it. The cost is that a 16px tenant mark is a colour rather than a
 * logo — which the rail can afford, because reading it is what hover
 * magnification and the names-on-hover width are both already for.
 */
export const RAIL_SIZINGS = ["uniform", "active"] as const;

export type RailSizing = (typeof RAIL_SIZINGS)[number];

export const RAIL_SIZING_LABELS: Record<RailSizing, string> = {
  uniform: "One size",
  active: "Active is larger",
};

/**
 * Rail mark diameters, in px: the one size, then the pair.
 *
 * `RAIL_TILE_BOX` is the constant the three are padded INTO. Every tile stays a
 * 32px circle whatever mark it holds, so the column's rhythm never changes and
 * the tap targets are all the size they always were — only the artwork inside
 * grows and shrinks.
 */
export const RAIL_TILE_SIZE = 24;
/*
  24, not 28 — Ashwin, Oct 16.

  The active mark was the largest thing in the strip by 4px over the uniform
  size and 8 over a resting one, which made "where you are" the loudest
  reading in a column whose job is to list forty places you are not. At 24
  it still clears the 16px resting tiles by half again, and the fill, the
  ring and the row's own weight are carrying that signal too.

  The row does not move: padding is derived from whichever is taller, the
  mark or the 17px name, so 24 lands in the same 36px row 28 did.
*/
export const RAIL_TILE_SIZE_ACTIVE = 24;
export const RAIL_TILE_SIZE_REST = 16;
export const RAIL_TILE_BOX = 32;

/**
 * The gap after a row's last child, once the names are open.
 *
 * Fixed rather than derived from the mark, because what sits there is the pin —
 * and a mark that means "kept" has to land on the same column down the whole
 * list or it reads as noise rather than as a column.
 */
export const RAIL_ROW_END_PAD = 10;

export const RAIL_TILE_SHAPES = ["pill", "squircle"] as const;

export type RailTileShape = (typeof RAIL_TILE_SHAPES)[number];

export const RAIL_TILE_SHAPE_LABELS: Record<RailTileShape, string> = {
  pill: "Round",
  squircle: "8px corners",
};

/**
 * What shape the rail's rows take once the names are open.
 *
 * Collapsed, a rail row is a mark in a 32px box and its shape is the mark's —
 * a disc, or a squircle under the axis above. That is not in question here and
 * could not be: a 7px corner on a 32px square is a rounded square, not a tile,
 * and the strip would stop reading as a column of logos.
 *
 * Open is a different object. The row is 204px wide with a name in it, sitting
 * directly below a sidebar whose own rows are 204px wide with names in them —
 * and the two wear different corners, so the hover fill changes shape halfway
 * down the chrome for no reason the eye can find.
 *
 *  tile  The mark's shape carried out to the open row: a pill, or a squircle.
 *        It says the open rail is the collapsed rail widened, which is what
 *        the animation says too.
 *  half  Rounded on the left, nearly square on the right — see
 *        RAIL_HALF_SQUARE. The open rail is a panel
 *        that widens INTO the nav beside it, and this is the only shape that
 *        says so: the outboard edge is a tile's and the inboard one runs out
 *        toward the column it is covering, so the rows read as reaching
 *        across rather than as eleven lozenges floating in a strip.
 *  nav   The nav's own row radius, `--t-nav-radius`, on hover and on the
 *        selected fill. One corner for every row in the chrome, and it tracks
 *        the Row radius slider rather than restating its value — so the rail
 *        cannot drift from the nav the next time that slider moves.
 *
 * The agency's plate follows, 4px larger, because it is a box with a row
 * inside it: concentric or it reads as a mistake. Same reason it is already
 * 10px against the tiles' 9.
 */
export const RAIL_EXPANDED_SHAPES = ["tile", "nav", "half"] as const;

export type RailExpandedShape = (typeof RAIL_EXPANDED_SHAPES)[number];

/*
 * Named for the geometry, not for what they are copying.
 *
 * "Keep the tile's" and "Match the nav row" each described where the number
 * came from, which is a fact about the code — and left the reader to work
 * out what they would actually see. Three parallel names saying which
 * corners are round answer the question the control is asking.
 */
export const RAIL_EXPANDED_SHAPE_LABELS: Record<RailExpandedShape, string> = {
  tile: "All rounded",
  nav: "All squared (match the nav)",
  half: "Left rounded",
};

/**
 * The inboard corner under `half`.
 *
 * 8px, not 0. A hard right angle made the row read as CUT rather than as
 * reaching across — a shape that has run into something, which is the
 * opposite of the thing the option is for. 8 is small enough that the
 * asymmetry still reads at a glance and large enough that the edge looks
 * drawn. Ashwin, Oct 13.
 *
 * Flat, and the agency's plate takes the same 8 rather than padding out to
 * concentric the way its outboard corner does. Concentricity is a rule
 * about a curve wrapping a curve, and at this radius there is no curve to
 * wrap — a 12px plate corner against the row's 8 would be the only arc left
 * on that edge.
 */
export const RAIL_HALF_SQUARE = 8;

/**
 * How the app bar and the page canvas are arranged.
 *
 *  plane    What we shipped: the bar paints nothing. Breadcrumb and utilities sit
 *           directly on the shell plane beside the nav card, and the canvas floats
 *           below them as its own inset surface.
 *  canvas   The bar is the canvas's own top edge — one card holding the bar and
 *           the page, the band filled (white, or near-black when the header is
 *           themed dark) with a hairline under it, and the page keeping its own
 *           ground below that line.
 *  surface  The same one card, filled all the way down: bar and page on a single
 *           white surface, with the hairline the only thing dividing them. The
 *           page's ground disappears, so its cards read by their rings alone.
 *
 * A review axis — the question is whether orientation belongs to the window or to
 * the page it names — so all three are built to be switched between live.
 */
/**
 * How the centre canvas (`pageCanvas`) marks its edge against the plane.
 *
 *  - `shadow` — shadow/lg alone, the HighRise spec and what shipped first.
 *  - `border` — the card hairline alone: flat, the edge drawn instead of cast.
 *  - `both`   — the hairline and shadow/lg together.
 *
 * Only the edge changes; margin, radius, padding and scrolling are the same in
 * all three. Dark keeps its hairline whichever is picked, because shadow/lg
 * vanishes on a near-black plane.
 */
export const PAGE_CANVAS_EDGES = ["shadow", "border", "both"] as const;

export type PageCanvasEdge = (typeof PAGE_CANVAS_EDGES)[number];

export const PAGE_CANVAS_EDGE_LABELS: Record<PageCanvasEdge, string> = {
  shadow: "Shadow",
  border: "Border",
  both: "Border + shadow",
};

/**
 * What the centre canvas card is filled with.
 *
 *  - `white`  — the card is the page surface, as shipped.
 *  - `tinted` — the whole card takes the product's tint; the page's own cards
 *               stay white on it.
 *  - `frame`  — the card's 16px padding band takes the tint and the content
 *               area inside it is white.
 *
 * Only products listed in CANVAS_TINTS have a tint, so the setting only does
 * anything (and only shows in the panel) on those pages — unless
 * `canvasTintAllPages` asks to preview it everywhere.
 */
export const CANVAS_BGS = ["white", "tinted", "frame"] as const;
export type CanvasBg = (typeof CANVAS_BGS)[number];
export const CANVAS_BG_LABELS: Record<CanvasBg, string> = {
  white: "White",
  tinted: "Tinted",
  frame: "Tinted frame",
};

/**
 * Each product's canvas tint, keyed by product id — or by page id where a
 * tree files the product as a page (the shipped nav has Conversation AI as an
 * L3 of AI Agents). Both nav trees are listed.
 */
export const CANVAS_TINTS: Record<string, string> = {
  // AI ▸ Content AI
  "ia-ai-content": "#F2F7FA",
  // AI ▸ Conversation AI
  "ia-ai-conversation": "#FCFDFD",
  "ai-conversation": "#FCFDFD",
  // Payments ▸ Orders ▸ Order list (the list page only, not Abandoned checkout)
  "ia-commerce-orders-list": "#F2F7FA",
  "payments-orders": "#F2F7FA",
  // Marketing ▸ Social Planner
  "ia-marketing-social": "#F9FAFB",
  "social-planner": "#F9FAFB",
  // AI ▸ Agent templates
  "ia-ai-templates": "#F2F7FA",
  // Creator Hub ▸ Communities ▸ Groups
  "ia-creators-communities-groups": "#F2F7FA",
  "memberships-communities": "#F2F7FA",
  // Commerce ▸ Invoices — the list page only, not Layouts
  "ia-commerce-invoices-all": "#F2F7FA",
  "invoices-all": "#F2F7FA",
};

/** The tint pages without their own use when previewing on every page. */
export const DEFAULT_CANVAS_TINT = "#F2F7FA";

export const PAGE_SHELLS = ["plane", "canvas", "surface"] as const;

export type PageShell = (typeof PAGE_SHELLS)[number];

export const PAGE_SHELL_LABELS: Record<PageShell, string> = {
  plane: "Bar on the plane",
  canvas: "Bar in the canvas",
  surface: "One surface",
};

/**
 * Whether the rail offers its own way out.
 *
 * `scopeModel` already decides whether the rail or the header carries the
 * account switcher — but only from the prototype panel, which is a reviewer's
 * control rather than a person's. This puts the same decision in the product:
 * a row at the foot of the rail that hides it, and an item at the foot of the
 * header's dropdown that brings it back.
 *
 * It writes `scopeModel` rather than a state of its own, so the panel and the
 * product can never disagree about whether the rail exists. Every rail axis
 * — arrangement, active spot, inline directory, tools, the two labels — is
 * untouched by the trip out and back: they are separate fields, so the rail
 * returns arranged exactly as it left. Ashwin, Oct 15.
 *
 * Off by default: it adds a row to a column whose argument is cheapness, and
 * the reviewer who wants it can switch it on.
 */
export const SCOPE_MODELS = ["rail", "header"] as const;

export type ScopeModel = (typeof SCOPE_MODELS)[number];

export const SCOPE_MODEL_LABELS: Record<ScopeModel, string> = {
  rail: "Account rail",
  header: "Header only",
};

/**
 * Which navigation the workspace draws: this proposal, or the one shipping today.
 *
 * The whole prototype is an argument about the nav, and an argument needs the
 * thing it is arguing with on screen. Reviewers had been comparing against a
 * memory of production, or against screenshots in another window — so `legacy`
 * draws production's own sidebar, transcribed, and the two become one click
 * apart.
 *
 * A review axis rather than a tenant setting, for the same reason `tabsInNav`
 * is: the point is to compare the two answers, not to ship both.
 */
/**
 * What the edit card's colour control is.
 *
 * `toggle` — one icon that flips the nav between light and dark, and nothing
 *   else. The default, because light-or-dark is the only colour decision most
 *   admins make and it is the only one they make more than once. An icon that
 *   does it in a click beats a panel that does it in three.
 * `panel` — the full surface: light/dark, ten accents, and a custom picker with
 *   the contrast reading underneath.
 *
 * Both answers keep every capability. Under `toggle` the accents and the custom
 * picker move into the prototype controls rather than disappearing, so the axis
 * is about where the rarely-used half of the panel lives, not whether it exists.
 */
/**
 * What happens when edits made on the HighLevel default are about to replace
 * my layout.
 *
 *  simple    A message and two buttons. Save changes adopts the edited default
 *            as my layout; the one it replaces is simply gone. Nothing to name,
 *            nothing to file — the case for it is that most people editing the
 *            shipped nav are building the layout they actually want, and asking
 *            them to name and archive the arrangement they are deliberately
 *            leaving behind is a step about a thing they have stopped caring
 *            about.
 *  keep-old  The full version: the arrangement being replaced is offered as a
 *            named template first, so it can be put back later. Three answers,
 *            weighted, with a name field.
 *
 * A review axis rather than a setting: the question is how much ceremony this
 * one destructive moment deserves, and it is answered by watching people meet
 * it, not by arguing about it.
 */
/**
 * Which palette the Conversations inbox paints itself in.
 *
 *  tokens   The prototype's own page tokens, like every other surface here: it
 *           follows light and dark, and the accent, so the inbox changes with
 *           whatever is being reviewed.
 *  product  The colours the shipped inbox actually uses — the greys, the blue
 *           and the WhatsApp green off the real screen. Pixel-close to what a
 *           customer sees today, and deliberately fixed: it does not follow the
 *           app theme, because the page it is imitating does not either.
 *
 * Scoped to the inbox on purpose. It is the one page in the prototype drawn
 * from a screenshot rather than from the design system, so it is the one page
 * where "does our system change how this reads" is a question worth being able
 * to answer by flipping between the two.
 */
/**
 * What the history section inside the merged panel is called.
 *
 * The panel is titled "Recents" and its second section was headed "Recent",
 * which reads as the same word twice and leaves the reader working out whether
 * the section is a subset of the panel or the panel itself repeated. Each of
 * these names the section by what is in it rather than by the panel it sits in.
 *
 *  history      Plainest, and the one word nobody has to interpret.
 *  visited      Says what put a row there: you went somewhere, not you kept it.
 *  recent       The original, kept as the control group.
 */
/**
 * What colour a set pin is drawn in, everywhere it appears.
 *
 *  grey   Ink at gray-400. A pin is a state, not an action — once set it is
 *         describing the row rather than asking to be pressed — and a column of
 *         brand-coloured pins down a list was the loudest thing in the nav.
 *  brand  The accent, as it shipped. The pin is the gesture these surfaces
 *         exist for, and colour is how it says so.
 *
 * One axis for every surface rather than a per-surface exception: a pin that is
 * blue in the dock and grey in the list reads as two different marks.
 */
export const PIN_MARK_COLOURS = ["grey", "brand"] as const;

export type PinMarkColour = (typeof PIN_MARK_COLOURS)[number];

export const PIN_MARK_COLOUR_LABELS: Record<PinMarkColour, string> = {
  grey: "Grey",
  brand: "Brand",
};

/**
 * Where the pin sits on a row that has no chevron.
 *
 * Every L2 and L3 row holds the same trailing column: the pin inboard, the
 * disclosure chevron flush against the row's edge. A row that discloses
 * nothing still pays for the chevron's 14px, so its pin stops short of the
 * edge and the strip to its right is empty — which is what Ashwin
 * photographed on Companies, Oct 13, sitting a chevron's width in from a wall
 * with nothing between it and the wall.
 *
 *  aligned  The pin stays on the chevron's inboard line whether the row
 *           discloses or not, so the pins make one column you can aim down
 *           without reading the rows. The cost is the empty strip: on a list
 *           like CRM, where three rows disclose and twelve do not, the
 *           reserved column is unused on most of them.
 *  edge     A leaf row's pin moves out to the row's edge, where the chevron
 *           would have been. Nothing is held for a control that row can never
 *           have, and the pin lands on the same line as the chevrons above it
 *           — which is arguably the better column, since it is the one the
 *           panel's right margin is already set by. The cost is that pins no
 *           longer line up with each OTHER: a list that mixes the two kinds of
 *           row gets a pin column that steps in and out by 14px plus the gap.
 *
 * Both levels together. They share one trailing column by construction — an
 * L3's mark sits where an L2's does, deliberately — so splitting the rule
 * between them would break the alignment that is the whole reason the column
 * is shared.
 *
 * The dropdown arrangement is not affected and could not be: it already puts
 * the chevron FIRST and the pin at the edge, because it has no L2 list beside
 * it to line up with. `edge` is that arrangement's rule applied to the panel.
 */
export const PIN_COLUMNS = ["aligned", "edge"] as const;

export type PinColumn = (typeof PIN_COLUMNS)[number];

export const PIN_COLUMN_LABELS: Record<PinColumn, string> = {
  aligned: "Chevron's line",
  edge: "Row edge",
};

export const PANEL_RECENT_HEADINGS = ["history", "visited", "recent"] as const;

export type PanelRecentHeading = (typeof PANEL_RECENT_HEADINGS)[number];

export const PANEL_RECENT_HEADING_LABELS: Record<PanelRecentHeading, string> = {
  history: "History",
  visited: "Recently visited",
  recent: "Recent",
};

/**
 * Which build of Conversations ▸ Inbox is on screen.
 *
 * The prototype's own inbox, or a measured copy of the staging build the devs
 * shipped from it (components/product/conversations-staging) — "before" as
 * staging draws it, "after" with fixes applied. The two staging options carry
 * staging's own canvas too, so the comparison includes the container.
 */
export const INBOX_BUILDS = ["prototype", "before", "after"] as const;

export type InboxBuild = (typeof INBOX_BUILDS)[number];

export const INBOX_BUILD_LABELS: Record<InboxBuild, string> = {
  prototype: "Prototype",
  before: "Staging",
  after: "Staging fixed",
};

export const INBOX_PALETTES = ["product", "tokens"] as const;

export type InboxPalette = (typeof INBOX_PALETTES)[number];

export const INBOX_PALETTE_LABELS: Record<InboxPalette, string> = {
  product: "Product",
  tokens: "Prototype",
};

/**
 * At what scale the bar draws a heading that moved up into it.
 *
 * `compact` is the bar's own idiom: 13px semibold, the count in a pill and the
 * description trailing on the same line, all inside the 48px the bar already
 * spends. It keeps the bar a bar.
 *
 * `page` keeps the heading at PAGE scale — 20px semibold title, 13px
 * description on its own line underneath — which is the arrangement slot 05
 * draws, moved bodily upward. Ashwin asked for it on Sep 23 so the two can be
 * argued side by side, and the trade it puts on screen is height: the bar stops
 * being 48px and grows to fit, so what is saved is the gap and the page's own
 * top inset rather than the heading's band. Whether that is still a saving is
 * the question the option exists to answer.
 */
export const BAR_HEADING_SCALES = ["compact", "page"] as const;

export type BarHeadingScale = (typeof BAR_HEADING_SCALES)[number];

export const BAR_HEADING_SCALE_LABELS: Record<BarHeadingScale, string> = {
  compact: "Bar scale",
  page: "Page scale",
};

export const LAYOUT_REPLACE_DIALOGS = ["simple", "keep-old"] as const;

export type LayoutReplaceDialog = (typeof LAYOUT_REPLACE_DIALOGS)[number];

export const LAYOUT_REPLACE_DIALOG_LABELS: Record<LayoutReplaceDialog, string> =
  {
    simple: "Simple",
    "keep-old": "Save old layout",
  };

/**
 * How a sub-account person with access to several accounts switches between them.
 *
 * The rail was built for the agency: a working set of clients, curated out of
 * hundreds, with the agency itself as the first tile. But a sub-account owner
 * can belong to more than one account — two businesses, a franchise pair — and
 * today they get no switcher at all, because the rail is gated on not being a
 * plain user.
 *
 * `rail`     the same vertical rail, minus the parts that only make sense
 *            above the accounts. The default: it is one mechanism serving two
 *            audiences rather than a second thing to learn.
 * `dropdown` a control in the nav header that lists the accounts they can
 *            reach. Cheaper in horizontal space, and closer to what most
 *            products do — at the cost of hiding the set until opened.
 */
/**
 * What updating a template does to the accounts already on it.
 *
 * The one genuinely load-bearing decision in the templates feature, and it is
 * a decision because both answers are defensible for different agencies.
 *
 * `managed` a template is a live standard. Saving it re-arranges every account
 *           on it, right then. This is what an agency running forty dentists
 *           off one nav means by "template" — fix it once, fixed everywhere —
 *           and it is the default because the alternative makes the feature
 *           useless at exactly the scale it exists for: forty accounts to
 *           re-apply by hand is forty chances to miss one.
 * `copy`    a template is a starting point. Applying stamps a copy and the
 *           link is only provenance; later saves reach nobody. Safer, and
 *           right for an agency whose accounts diverge on purpose — but it
 *           means the fix you just made lives on one account.
 *
 * Either way, entitlement is untouched: a push re-filters against what each
 * account owns, so it can rearrange rows and never grant a product.
 */
export const TEMPLATE_PROPAGATIONS = ["managed", "copy"] as const;

export type TemplatePropagation = (typeof TEMPLATE_PROPAGATIONS)[number];

export const TEMPLATE_PROPAGATION_LABELS: Record<TemplatePropagation, string> =
  {
    managed: "Push to every account on it",
    copy: "Leave them as they are",
  };

export const SUB_ACCOUNT_SWITCHERS = ["rail", "dropdown"] as const;

export type SubAccountSwitcher = (typeof SUB_ACCOUNT_SWITCHERS)[number];

export const SUB_ACCOUNT_SWITCHER_LABELS: Record<SubAccountSwitcher, string> = {
  rail: "Vertical rail",
  dropdown: "Header dropdown",
};

/**
 * Where the New dot sits, or whether it sits anywhere.
 *
 * Three answers to one question — how loudly should a closed door say there is
 * something new behind it — and they are genuinely different bets rather than
 * styling variants:
 *
 *   `label`   beside the words, on the text baseline. Reads as part of the row.
 *   `icon`    on the glyph's top-right, the shape every app uses for an unread
 *             count. Louder, and scannable down the icon column alone; the risk
 *             is that people read it as a notification and expect clearing it
 *             to mean something.
 *   `hidden`  no dot at all, and the default. The pill still sits on the
 *             product that launched, so nothing is lost for anyone who opens
 *             the panel — what goes is the nav's ability to tell you to open
 *             it. That turned out to be the right trade for a sidebar that is
 *             read a hundred times a day: a dot on a closed door is a standing
 *             interruption, and it is standing for as long as the product is
 *             "new", which is months. Both placements are one click away for
 *             looking at what announcing a launch would cost.
 *
 * Not per account. Whether the platform announces its launches in the sidebar
 * is a HighLevel decision, not a tenant's.
 */
export const NEW_DOT_PLACEMENTS = ["hidden", "label", "icon"] as const;

export type NewDotPlacement = (typeof NEW_DOT_PLACEMENTS)[number];

export const NEW_DOT_PLACEMENT_LABELS: Record<NewDotPlacement, string> = {
  label: "Beside the text",
  icon: "On the icon",
  hidden: "Hidden",
};

export const NAV_COLOUR_CONTROLS = ["toggle", "panel"] as const;

export type NavColourControl = (typeof NAV_COLOUR_CONTROLS)[number];

export const NAV_COLOUR_CONTROL_LABELS: Record<NavColourControl, string> = {
  toggle: "Light / dark icon",
  panel: "Full colours panel",
};

/**
 * Which sidebar the panel forces, over whatever Labs has decided.
 *
 * NOT the rollout. Labs owns who is on the new navigation — the agency for
 * its own sidebar, then account by account for the rest; see
 * `settings/labs-state.tsx`, which is where the real model lives as of
 * Oct 8.
 *
 * This axis survives as the OVERRIDE, and it only ever forces the old nav:
 * one switch to see the legacy sidebar without walking through Labs for
 * it. `new` does not force anything — it hands the question back to Labs.
 * The asymmetry is the point: if this could force the new nav on, two
 * controls would disagree about an account Labs had excluded, and the
 * shell would be drawing a rollout that is not the one Labs describes.
 */
/**
 * What enabling custom code on the new navigation actually does.
 *
 * This is the axis, and the two answers are two different products.
 *
 *  inherit   The toggle alone. Whatever CSS and JS the agency already wrote
 *            is applied to the new nav as-is. It breaks, because it was
 *            written against the old DOM — and that is the point: the agency
 *            turns it on, sees the damage, and turns it back off. Default,
 *            because it is what shipping the toggle on its own would really
 *            do, and the prototype's job is to show that before it ships.
 *  separate  The new nav gets its OWN CSS and JS fields. The old code stays
 *            on the old nav and is never applied here, so nothing breaks;
 *            the agency writes fresh code against the new DOM. Light and dark
 *            go away while this is on — a theme the agency is now overriding
 *            by hand is not a theme the product can still promise.
 */
export const CUSTOM_CODE_MODES = ["inherit", "separate"] as const;
export type CustomCodeMode = (typeof CUSTOM_CODE_MODES)[number];

export const CUSTOM_CODE_MODE_LABELS: Record<CustomCodeMode, string> = {
  inherit: "Reuses the old code",
  separate: "Its own CSS and JS",
};

/**
 * How "where your code runs" is drawn.
 *
 *  rows    A row per navigation. The old one carries "Always on", the new one
 *          carries the checkbox. Symmetrical, and that is the flaw: it gives
 *          equal billing to a fact and to a decision, so the eye has to work
 *          out which of the two it is being asked about.
 *  header  The fact becomes a header on the card — the code runs on the old
 *          navigation, in this many sub-accounts, and nothing can change that
 *          — leaving one row below it that is purely the choice. Matches the
 *          Theme card, which states its scope the same way. Ashwin, Oct 9.
 */
export const CODE_SCOPE_VIEWS = ["header", "rows"] as const;
export type CodeScopeView = (typeof CODE_SCOPE_VIEWS)[number];

export const CODE_SCOPE_VIEW_LABELS: Record<CodeScopeView, string> = {
  header: "Scope in the header",
  rows: "A row per navigation",
};

/**
 * How White Label answers the custom-code question.
 *
 * Five approaches to one problem, kept side by side because the problem is
 * not settled. Custom code has exactly ONE scope — the agency — while the
 * navigation now has TWO states that differ per sub-account, and every option
 * below is a different place to put that mismatch.
 *
 *  classic Production’s page as it stands — Custom JS, Custom CSS and Theme
 *          as three sections with three Save buttons — with one sentence
 *          added to each description and the opt-in in a section of its own.
 *          The default as of Oct 9: it is the smallest change that can be
 *          made to a page every agency already uses, so it is the one the
 *          rest have to beat rather than the other way round.
 *  safe    Legacy code stops applying the moment Switchyard is on, and
 *          reusing it is a named opt-in. The approach the team agreed in
 *          principle, and the one that reads best — at the cost of
 *          rearranging a page nobody asked to have rearranged.
 *  split   White Label holds the code and nothing else; who is on which
 *          navigation moves wholly to Labs. An organising principle rather
 *          than a mechanism: `safe` can sit inside it.
 *
 * The last two are the END state rather than the beta: they assume the new
 * navigation supports custom code, which it does not yet. Neither can ship
 * now; both are here to say what the other three are approximations OF.
 *
 *  ideal     One group per navigation, each with its own CSS and JS, and the
 *            theme inside the old group because it belongs to the old
 *            sidebar. No toggle, because the question the toggle asked stops
 *            existing. Only the code half changes; the rest of the page is
 *            production’s.
 *  idealAll  The same groups, in a tab rebuilt around them: one Save for the
 *            page with a count of what is pending, headings above their
 *            fields instead of beside them, and no warnings anywhere.
 *            Ashwin, Oct 9.
 *
 * Two others were built and cut on Oct 9 — scoping each block of code to a
 * navigation, and reporting on the agency's code before they enable anything.
 * Both answered the question better than either survivor and neither could
 * ship in the beta window; the wireframes for them are kept outside the repo.
 */
export const WHITE_LABEL_APPROACHES = [
  "classic",
  "safe",
  "split",
  "ideal",
  "idealAll",
] as const;
export type WhiteLabelApproach = (typeof WHITE_LABEL_APPROACHES)[number];

export const WHITE_LABEL_APPROACH_LABELS: Record<WhiteLabelApproach, string> = {
  classic: "Production, plus a checkbox",
  safe: "Off by default",
  split: "Code here, flag in Labs",
  ideal: "Ideal — code per nav",
  idealAll: "Ideal — whole tab",
};

/**
 * How the whole-tab White label lays itself out.
 *
 *  cards  Production's look: the "multiple brands" notice on top, each
 *         section's title on the left and its fields in a card on the right,
 *         with that card's own Cancel and Save. The content is the ideal
 *         tab's. The default. Ashwin, Nov 9.
 *  flat   Headings above their fields, no cards, one sticky Save bar for
 *         the form — the redesign this tab was first drawn as.
 */
/**
 * Where the avatar menu's QR code opens. `dropdown` replaces the menu in
 * place, top right; `modal` centres it over a scrim, with only a close X.
 * Ashwin, Nov 9.
 */
export const QR_PLACEMENTS = ["dropdown", "modal"] as const;
export type QrPlacement = (typeof QR_PLACEMENTS)[number];
export const QR_PLACEMENT_LABELS: Record<QrPlacement, string> = {
  dropdown: "Dropdown, top right",
  modal: "Modal, centered",
};

/**
 * How the avatar menu turns into the QR dropdown. See motion.css.
 * Ashwin, Nov 9.
 */
export const QR_TRANSITIONS = ["none", "fade", "grow", "slide", "cascade", "build", "morph", "blend", "blendSlide"] as const;
export type QrTransition = (typeof QR_TRANSITIONS)[number];
export const QR_TRANSITION_LABELS: Record<QrTransition, string> = {
  none: "None",
  fade: "Fade out, fade in",
  grow: "Grow from the icon",
  slide: "Slide",
  cascade: "Cascade",
  build: "Build the code",
  morph: "Morph from the icon",
  // Combinations, Nov 9: grow + cascade + build (no scan), and that plus slide.
  blend: "Grow, cascade, and build",
  blendSlide: "Slide, grow, cascade, and build",
};

/**
 * Where the QR's Preview, Analytics, Download, and Copy link sit: in a row
 * under a divider, or stacked in a column right of the code (no divider).
 * Ashwin, Nov 9.
 */
export const QR_ACTIONS_SIDES = ["below", "right"] as const;
export type QrActionsSide = (typeof QR_ACTIONS_SIDES)[number];
export const QR_ACTIONS_SIDE_LABELS: Record<QrActionsSide, string> = {
  below: "Row below",
  right: "Column on the right",
};

export const WHITE_LABEL_LAYOUTS = ["cards", "flat"] as const;
export type WhiteLabelLayout = (typeof WHITE_LABEL_LAYOUTS)[number];
export const WHITE_LABEL_LAYOUT_LABELS: Record<WhiteLabelLayout, string> = {
  cards: "Production cards",
  flat: "One form, one Save",
};

/**
 * How dark the sub-account rail's own surface is.
 *
 * The rail is the one column that is not the nav and not the page: it carries
 * the agency's other accounts, and it reads as a shelf the nav sits on rather
 * than a part of either. At gray 50 that reading depends entirely on the
 * hairline — a shade off white, against a nav that is also a shade off white,
 * separated by one pixel of border.
 *
 * `darker` takes it one step down the ramp, to gray 100. Enough that the two
 * columns are told apart by their fills rather than by the line between them,
 * and still short of a surface that looks switched off. Ashwin, Oct 13.
 */
/**
 * Whether the agency's mark sits on a plate of its own.
 *
 * The plate is the rail's one piece of structure: a neutral disc under the
 * agency, saying that the row above the line is a different KIND of thing
 * from the accounts below it. It is also a grey circle behind a grey circle,
 * and at 40px with a tinted avatar inside it the two reads compete — the
 * plate's edge is the strongest line in the strip and it is drawn around the
 * one row that needs no help being found.
 *
 * `bare` drops it and lets the mark sit on the rail like every other tile,
 * leaving the separation to the divider under it. Ashwin, Oct 14.
 */
/**
 * Whether the rail's tiles carry their colour at rest.
 *
 * Separate from RAIL_AVATARS, which asks what a tile SHOWS — a mark, letters
 * on grey, letters on a hue. This asks what the strip does with whatever that
 * is, and the two compose: greyscale a logo and you still have the logo, at a
 * weight that stops fourteen unrelated brands shouting at once.
 *
 *  always       Every tile in colour, as drawn. A column of saturated marks,
 *               where the one you are in is told apart by its fill and size.
 *  active-only  Only the account you are in keeps its colour; the rest go
 *               greyscale and come back under the pointer. The strip stops
 *               competing with the page and becomes a place you look things
 *               up in — and colour returns exactly when you are hunting.
 *               Ashwin, Oct 14.
 *  outline      As active-only, but the rest drop their fill instead of their
 *               hue: no ground, a gray-300 hairline and gray-600 letters, with
 *               the gradient back under the pointer. Uploaded logos have no
 *               fill to drop, so they stay greyscale. Ashwin, Oct 22.
 */
export const RAIL_TILE_COLOURS = ["always", "active-only", "outline"] as const;
export type RailTileColour = (typeof RAIL_TILE_COLOURS)[number];

export const RAIL_TILE_COLOUR_LABELS: Record<RailTileColour, string> = {
  always: "Always",
  "active-only": "Active only, colour on hover",
  outline: "Active only, outline at rest",
};

/**
 * What order the rail puts its three parts in: the agency, the run of
 * accounts, and the way through to all the others.
 *
 * The top slot of a vertical strip is the one position anybody can hit
 * without reading, and this axis is the argument about who gets it. The
 * agency holds it today by inheritance — it was drawn first and nothing has
 * made a case since — and the accounts below it are what people are actually
 * reaching for. Every option here is a different answer to "most used, or
 * most senior?", and the honest thing to say is that the two answers disagree.
 *
 *  default            The rail as it stands. Kept on the dial so the rest are
 *                     measured against the thing people have already lived
 *                     with, not against a description of it.
 *  allTop             Agency, then the All accounts button directly under it,
 *                     then the sub-accounts. Puts the two ways OUT of where
 *                     you are standing together at the top and leaves the
 *                     remainder as one uninterrupted column. It also parks the
 *                     button in the path your eye takes on the way down to the
 *                     account you actually wanted, on every single trip.
 *  labelled           Agency at the top, the runs beneath it carrying their
 *                     names, All accounts button last. The only option that
 *                     says out loud what the runs ARE, which the order alone
 *                     has never managed; the cost is two rows of chrome in a
 *                     strip whose whole argument is that it is cheap, and a
 *                     button at the bottom edge, furthest from the agency row
 *                     that is conceptually its sibling.
 *  agencyBottom       Sub-accounts first, button under them, agency pinned to
 *                     the bottom edge. Orders the strip by how often each part
 *                     is touched, and borrows a convention people already know
 *                     from the account/settings corner of every other tool.
 *                     The agency is also the one row that should never be
 *                     mistaken for a client, and the bottom edge is where a
 *                     long enough list will shove everything else.
 *  agencySorted       The agency sorts in among the pinned sub-accounts as an
 *                     ordinary row — its own treatment, and no pin control,
 *                     since it is not a thing you can unpin. The cheapest
 *                     option in pixels and the most honest about what the
 *                     agency is while you are working: one more place to be.
 *                     It is also the only option where the agency can only be
 *                     found by reading, which is a real loss for the row that
 *                     is never not relevant.
 *  agencyHeadsPinned  The agency is always the first of the pinned run, with
 *                     its own treatment, and the button sits below. Keeps the
 *                     top slot and the single uninterrupted column at the same
 *                     time: the agency reads as the pin you cannot remove
 *                     rather than as separate furniture. The seam between the
 *                     agency and the first real pin then has to be carried
 *                     entirely by that treatment — get it too quiet and the
 *                     agency becomes just another client.
 *
 * Default `default`, deliberately. A prototype that opens on the proposal has
 * already answered the question it was built to ask. Ashwin, Oct 15.
 */
/**
 * How the agency is told apart once it sits INSIDE the account list.
 *
 * `agencySorted` and `agencyHeadsPinned` drop the agency into the run as an
 * ordinary row, which is the point of them — and the cost is that the one
 * row that is not an account looks exactly like forty that are. Position
 * cannot carry it (`agencySorted` gives position away deliberately), so the
 * treatment has to.
 *
 * Three marks, each switchable on its own so the combination can be judged
 * rather than assumed. None of them changes the row's height or layout: they
 * take the trailing slot the agency cannot use anyway, since it is the one
 * row that can never be pinned.
 *
 *  ring     A hairline around the mark. Quietest, survives at 16px, and the
 *           only one that still reads in the collapsed strip.
 *  word     "AGENCY" in small caps where the pin would be. Unmistakable, and
 *           the only one that needs no learning — at the price of a word in
 *           a column that is otherwise all names.
 *  diamond  A small diamond in the same slot. A mark rather than a label:
 *           cheaper than the word and, like the ring, something you have to
 *           be told once.
 *  square   The agency's MARK is squared while every tenant's stays round.
 *           The only one of the four that costs nothing in the trailing
 *           slot and nothing in the row's width — it is a property of the
 *           tile itself, so it survives the collapsed strip, where the word
 *           and the diamond are not drawn at all and the ring is the only
 *           other thing left. Shape is also the one channel the ACTIVE row
 *           does not use, which is the constraint every option here has to
 *           clear. Ashwin, Oct 15.
 *
 * TWO REJECTED, and worth recording so they are not tried again: a heavier
 * name and a tinted row. Both collide with the ACTIVE row, which is already
 * marked by weight and fill — and Ashwin's constraint was that the agency
 * and the account you are in must never be confusable. A differentiator that
 * borrows the active row's own signals makes two rows look current.
 * Ashwin, Oct 15.
 */
/**
 * How big the agency's mark is drawn when it sits IN the run.
 *
 * Its own number, not the "Agency logo height" stepper. That one sets the
 * header lockup — a wordmark whose height is a property of the artwork —
 * and this one sets a square tile sitting among round ones. Sharing a value
 * would have meant moving the header's logo every time the rail's mark was
 * tuned, which is two surfaces answering to one control that only names
 * one of them. Ashwin, Oct 16.
 *
 * 24 is the default because it clears the 16px resting tiles by half again
 * without reaching the 24px active one — the agency reads as larger than a
 * quiet account and not as the account you are in.
 */
/**
 * What marks the account you are in while the strip is SHUT.
 *
 *  paint  A white fill and a hairline behind the mark — the nav's own
 *         selected row, drawn at 32px. Unmissable, and the only signal
 *         that survives whatever the avatar axis is set to.
 *  bare   Nothing: the mark alone. The active tile is already larger than
 *         its neighbours and, under the colour axis, the only one in
 *         colour — so the ring can read as a badge stuck to the avatar
 *         rather than as "you are here", which is the same complaint the
 *         AGENCY row already had answered for it (see `paintSelected`).
 *         Collapsed only; open, the row is a named row in a list and the
 *         fill is what tells it from the thirty-nine under it.
 *
 * Ashwin, Oct 16.
 */
export const RAIL_ACTIVE_CHROMES = ["paint", "bare"] as const;
export type RailActiveChrome = (typeof RAIL_ACTIVE_CHROMES)[number];

export const RAIL_ACTIVE_CHROME_LABELS: Record<RailActiveChrome, string> = {
  paint: "Fill and hairline",
  bare: "The mark alone",
};

export const AGENCY_ROW_MARK_SIZE_DEFAULT = 24;
export const AGENCY_ROW_MARK_SIZE_MIN = 16;
export const AGENCY_ROW_MARK_SIZE_MAX = 36;

export const AGENCY_ROW_MARKS = ["ring", "word", "diamond", "square"] as const;
export type AgencyRowMark = (typeof AGENCY_ROW_MARKS)[number];

export const AGENCY_ROW_MARK_LABELS: Record<AgencyRowMark, string> = {
  ring: "Ring on the mark",
  word: "“Agency” text",
  diamond: "Diamond",
  square: "Squared avatar",
};

export const RAIL_ARRANGEMENTS = [
  "default",
  "allTop",
  "labelled",
  "agencyBottom",
  "agencySorted",
  "agencyHeadsPinned",
] as const;
export type RailArrangement = (typeof RAIL_ARRANGEMENTS)[number];

export const RAIL_ARRANGEMENT_LABELS: Record<RailArrangement, string> = {
  default: "As drawn",
  allTop: "All accounts up top",
  labelled: "Labelled runs, button last",
  agencyBottom: "Agency at the bottom",
  agencySorted: "Agency sorts in",
  agencyHeadsPinned: "Agency heads the pinned",
};

/**
 * Where the account you are in sits while you are in it.
 *
 * Composes with RAIL_ARRANGEMENTS rather than competing with it: the
 * arrangement decides the resting order, this decides whether the active row
 * is allowed to break it.
 *
 *  inPlace  It stays wherever the arrangement put it, told apart by size and
 *           fill alone. The strip never moves under you — the account you came
 *           from is still where you left it, which is the whole reason a
 *           second switch is cheap.
 *  top      The active account is lifted to the first slot. Trivially findable
 *           and a free confirmation of where you are, paid for by every other
 *           tile shifting a row the moment you switch. The position you
 *           learned one switch ago is wrong on the next one, and a strip that
 *           reshuffles on arrival is a strip nobody can learn.
 *
 * Default `inPlace` for that last reason. Ashwin, Oct 15.
 */
/**
 * What the agency does when you are IN it, under a bottom arrangement.
 *
 * `agencyBottom` parks the agency on the far edge, which reads correctly
 * while you are in a sub-account: the scope you are not in sits out of the
 * way. Click into it and the reading inverts — the row you are now inside is
 * the one furthest from everything, at the end of a column you have to track
 * to the bottom to find out where you are.
 *
 *  stay  It holds its edge. The strip never moves, so the position you
 *        learned stays true — and the active marking is left to carry the
 *        whole message on its own, at the bottom of the rail.
 *  rise  It climbs above the pinned run for as long as it is active, then
 *        returns. Where you are is always the top of the strip, which is the
 *        same promise "Always first" makes for sub-accounts — at the price
 *        of the one row that was meant to be fixed moving. Ashwin, Oct 15.
 */
export const ACTIVE_AGENCY_SPOTS = ["stay", "rise"] as const;
export type ActiveAgencySpot = (typeof ACTIVE_AGENCY_SPOTS)[number];

export const ACTIVE_AGENCY_SPOT_LABELS: Record<ActiveAgencySpot, string> = {
  stay: "Stays at the bottom",
  rise: "Rises above the pinned",
};

export const RAIL_ACTIVE_SPOTS = ["inPlace", "top"] as const;
export type RailActiveSpot = (typeof RAIL_ACTIVE_SPOTS)[number];

export const RAIL_ACTIVE_SPOT_LABELS: Record<RailActiveSpot, string> = {
  inPlace: "Where it falls",
  top: "Always first",
};

/**
 * Where an account you are IN sits when it is not pinned.
 *
 * A hole in "Where it falls" rather than a new question — Ashwin, Oct 19.
 *
 * The shut strip draws the agency and the pinned run, and the active ring is
 * how it says which one you are in. Walk into an account that is not pinned —
 * from the directory, from search, from a link someone sent you — and there
 * is no row for the ring to sit on, so the strip shows ten accounts and
 * marks none of them. "Where it falls" quietly meant "nowhere" for exactly
 * the accounts that most need saying out loud, because an unpinned account
 * is the one you have no learned position for.
 *
 * `RAIL_ACTIVE_SPOTS: "top"` already fixes this by adding the account when it
 * is missing. It fixes it by reordering the whole strip on every switch,
 * which is the cost that axis defaults away from. This one buys the same
 * confirmation without that bill.
 *
 *  hidden  The strip stays the pinned run and nothing else, and where you are
 *          is told by the nav's own header instead. The tidiest the rail
 *          looks, and the only arrangement in which a tile's position is
 *          *always* a fact about pinning. It is also the one where the rail
 *          can be actively lying about where you are.
 *  head    The guest leads the run, directly under the agency, where the two
 *          "which scope am I in" marks sit together and the eye starts.
 *          Findable at a glance, and it pushes every pinned tile down a row
 *          for as long as you are somewhere unpinned — the exact objection
 *          logged against "Always first", at a tenth of the frequency.
 *  tail    The guest follows the run. Every pinned tile keeps both its order
 *          AND its position, so nothing you learned moves; what you learn
 *          instead is that the slot after the pins is where you are when you
 *          are somewhere else. The eleventh slot is as fixed as the ten
 *          above it.
 *
 * Default `tail`. The pinned run is a thing people arrange and then navigate
 * by muscle memory, and a visitor should not be allowed to move it — the
 * guest is the transient one, so the guest is what goes in the new slot at
 * the end rather than the thing that displaces ten others. Ashwin, Oct 19.
 *
 * Only ever consulted under `railActiveSpot: "inPlace"`. Under "Always
 * first" the account is already raised and added, and a second rule about
 * where to put it would be two answers to one question.
 */
export const RAIL_GUEST_SPOTS = ["hidden", "head", "tail"] as const;
export type RailGuestSpot = (typeof RAIL_GUEST_SPOTS)[number];

export const RAIL_GUEST_SPOT_LABELS: Record<RailGuestSpot, string> = {
  hidden: "Not in the strip",
  head: "Above the pinned",
  tail: "After the pinned",
};

/**
 * Whether the SHUT strip carries the recents too, under the pinned run.
 *
 * Open, the rail lists everything in visit order. Shut, it has only ever
 * drawn the pinned run — see RAIL_SHUT_RECENT_LIMIT for what `on` adds,
 * on the argument that 56px of marks with no names is a thing you read by
 * POSITION, and a position only means something if it holds still. Pins
 * hold still because you put them there. Recents reorder themselves every
 * time you switch, so a strip that carries them is a strip whose third mark
 * is a different account each time you look.
 *
 *  off  The shut strip is the pinned run and whatever the guest adds.
 *       Every mark in it is either one you chose or the one you are in.
 *  on   The recents follow the pins. The tenth-account problem goes away
 *       without opening anything — the account you were in two switches ago
 *       is a click from the shut rail — and it is paid for in exactly the
 *       coin above: the lower half of the strip rearranges itself behind
 *       your back, and at 56px there are no names to tell you it did.
 *
 * Default `on` (Ashwin, Oct 19, reversing the same day's `off`). The reach
 * won: the accounts you were just in are the ones you go back to, and making
 * them a click from the shut rail is worth a lower half that reorders. `off`
 * stays on the dial for the glanceable-by-position argument above.
 */
/**
 * How a multi-select add says "now put these in".
 *
 * The picker lets you tick several rows at both depths (see `AddPicker`), so
 * something has to carry the commit. Two shapes, and they disagree about
 * where the selection LIVES while you are building it.
 *
 *  footer  A bar under the list: "4 items selected" and an Add button. The
 *          count sits next to the thing that acts on it, the list keeps the
 *          full width, and the popover looks like every other confirm in the
 *          product. What it does not do is show you WHICH four — you have to
 *          scroll back through the list to check, and at forty rows that is
 *          a real cost.
 *  tags    The add button becomes a field, and each tick drops a removable
 *          tag into it. The selection is legible without scrolling and each
 *          item can be taken back out where it is shown rather than where it
 *          was found. It costs vertical space that grows with the selection,
 *          and a trigger that changes shape mid-gesture is a trigger that
 *          moves the list under the pointer.
 *
 * Default `footer`. It is the quieter of the two and the one that behaves
 * identically whether you tick one row or twelve; `tags` is the better answer
 * only if people actually lose track of what they picked, which is a thing to
 * find out rather than assume. Ashwin, Oct 21.
 */
/**
 * What the nav does about a category or a row with nothing in it.
 *
 * Two readings of the same state, and they disagree about whose problem it
 * is.
 *
 *  allow  Empty is a legal shape. The save goes through, and the surface
 *         that opens says so: a category with no products opens its flyout
 *         onto an empty state, a row with no items opens its list onto one.
 *         Nothing is marked and nothing is held, because nothing is wrong —
 *         an admin building a nav over several sittings can leave a shelf
 *         standing and come back to it, and an agency that genuinely wants
 *         a heading with nothing under it yet is allowed to have one.
 *  block  Empty is a mistake to fix before leaving. The row is marked and
 *         the save is refused until every category and every row that opens
 *         a panel has something in it. The strict reading, and the one that
 *         guarantees nobody ever meets a blank panel.
 *
 * Default `allow` — Ashwin, Oct 22. The strict rule was written when an
 * empty panel was an accident with no explanation in it; now that the empty
 * state exists and says what is going on, refusing the save is holding
 * somebody's work hostage to a screen that is already handled. `block` stays
 * on the dial, because "you cannot ship a nav with a dead shelf in it" is a
 * real position and the one an agency rolling out to four hundred accounts
 * might want.
 */
export const EMPTY_NAV_RULES = ["allow", "block"] as const;
export type EmptyNavRule = (typeof EMPTY_NAV_RULES)[number];

export const EMPTY_NAV_RULE_LABELS: Record<EmptyNavRule, string> = {
  allow: "Save, and show an empty state",
  block: "Hold the save until it is filled",
};

export const ADD_PICKER_COMMITS = ["footer", "tags"] as const;
export type AddPickerCommit = (typeof ADD_PICKER_COMMITS)[number];

export const ADD_PICKER_COMMIT_LABELS: Record<AddPickerCommit, string> = {
  footer: "A footer with Add",
  tags: "Tags in the button",
};

export const RAIL_SHUT_RECENTS = ["off", "on"] as const;
export type RailShutRecents = (typeof RAIL_SHUT_RECENTS)[number];

/*
  "Pinned only" is taken — RAIL_RECENTS_LABELS already uses it for a
  different question (whether the rail has a recents run AT ALL, at either
  width). Two chips reading the same words in one panel is how a reviewer
  flips the wrong axis and reports the wrong bug; it caught me out within a
  minute of adding this one. These say "pins", and they say "shut strip" in
  the control's own label. Ashwin, Oct 19.
*/
export const RAIL_SHUT_RECENTS_LABELS: Record<RailShutRecents, string> = {
  off: "Just the pins",
  on: "Pins, then recents",
};

/**
 * What the rail's search offers while it is focused and empty.
 *
 *  accounts  The accounts last picked from a search, as account rows.
 *  text      The words last typed, as search-history rows; a row puts its
 *            text back in the field.
 *  arrow     The same, with a fill arrow at the row's end, as Google and
 *            YouTube draw it. The default. Ashwin, Nov 6.
 */
export const RAIL_RECENT_SEARCHES = ["accounts", "text", "arrow"] as const;
export type RailRecentSearch = (typeof RAIL_RECENT_SEARCHES)[number];
export const RAIL_RECENT_SEARCH_LABELS: Record<RailRecentSearch, string> = {
  accounts: "Recent accounts",
  text: "Recent search text",
  arrow: "Search text + fill arrow",
};

/**
 * Whether the accounts that are neither pinned nor recent live behind a door
 * or in the rail itself.
 *
 *  button  One All accounts control that opens the directory. The strip is the
 *          same length whether the agency has four accounts or four hundred,
 *          and everything outside the two runs is exactly one click away —
 *          but it IS a click, and a surface to come back out of.
 *  inline  The whole list in the rail, scrolled. Nothing to open and nothing
 *          to learn, and it quietly dissolves the two runs: pinned and recent
 *          stop meaning anything once the same accounts are sitting six rows
 *          further down. Comfortable at a dozen accounts and unusable at the
 *          counts real agencies carry, which is most of them.
 *
 * Default `button`, because the counts that break `inline` are the common
 * case, not the edge. Ashwin, Oct 15.
 */
export const RAIL_DIRECTORY_MODES = ["button", "inline"] as const;
export type RailDirectoryMode = (typeof RAIL_DIRECTORY_MODES)[number];

export const RAIL_DIRECTORY_MODE_LABELS: Record<RailDirectoryMode, string> = {
  button: "All accounts button",
  inline: "Everything in the rail",
};

/**
 * Which end of the rail the tools sit at — the controls that are not an
 * account and never change when you switch.
 *
 *  bottom  The far end, away from the accounts. Borrowed from every OS dock
 *          and sidebar people already use: the bottom edge is where the things
 *          you reach for occasionally go, and keeping it clear of the list
 *          means a growing list never has to argue with them. Also the end
 *          nobody looks at, which is the point and the cost in one.
 *  top     Above the accounts, in the first thing read. Findable on the first
 *          visit instead of the tenth, and it spends the strip's best slot on
 *          controls and pushes the entire run of accounts down a row to do it.
 *
 * Default `bottom`: the accounts are what the rail is for. Ashwin, Oct 15.
 */
/**
 * How the inline rail's tools row separates itself from the list.
 *
 *  shadow  A soft lift upward, so the bar reads as laid OVER the column and
 *          the rows pass behind it. The default: the bar is sticky, the list
 *          genuinely does scroll under it, and a shadow is the only one of
 *          the two that says so.
 *  border  A hairline, which is cheaper and flatter — correct if the bar is
 *          meant to read as the last row of the strip rather than as chrome
 *          on top of it.
 *
 * Collapsed, neither applies: at 56px the bar is a glyph in a column, there
 * is nothing beside it to be divided from, and the line the rail needs there
 * is the one down its RIGHT edge, continuing the strip. Ashwin, Oct 15.
 */
export const RAIL_TOOLS_EDGES = ["shadow", "border"] as const;
export type RailToolsEdge = (typeof RAIL_TOOLS_EDGES)[number];

export const RAIL_TOOLS_EDGE_LABELS: Record<RailToolsEdge, string> = {
  shadow: "Shadow",
  border: "Border",
};

/**
 * Which end of the filled rail the search and Edit live at.
 *
 *  bottom     The far end, away from the accounts. Borrowed from every dock
 *             people already use, and it keeps a growing list from arguing
 *             with the controls.
 *  top        Above the accounts, in the first thing read.
 *  agencyBar  Neither — the tools have no standing row at all. The agency
 *             row carries a search glyph, and pressing it puts the tools in
 *             that row's place. Ashwin, Oct 15.
 *  underAgency  A standing row directly beneath the agency and above the
 *             pinned run, sticky so it holds that place while forty
 *             accounts scroll past. The field is always there — no glyph to
 *             find — and the agency stays visible above it, which is the
 *             one thing `agencyBar` gives up. It costs the row that
 *             `agencyBar` was invented to save, and it needs an agency at
 *             the TOP to sit under, so it is greyed where the agency is at
 *             the bottom. Ashwin, Oct 15.
 *
 * `agencyBar` is the only one that spends NOTHING at rest: the other two
 * give a permanent row of a 300px column to controls that are idle most of
 * the time. It buys that by hiding the search behind a glyph — the thing
 * every other arrangement here refuses to do — and by needing an agency row
 * to live in, which is why it is gated to the arrangements that have one.
 */
export const RAIL_TOOL_SPOTS = [
  "bottom",
  "top",
  "agencyBar",
  "underAgency",
] as const;
export type RailToolSpot = (typeof RAIL_TOOL_SPOTS)[number];

export const RAIL_TOOL_SPOT_LABELS: Record<RailToolSpot, string> = {
  bottom: "Bottom",
  top: "Top",
  agencyBar: "In the agency bar",
  /*
    "Below the agency", not "Under the agency" — the tile-alignment axis
    already owns that exact string, and two controls in one section
    offering the same words for different things is a panel you cannot
    read. Ashwin, Oct 15.
  */
  underAgency: "Below the agency",
};

/**
 * How the agency bar's tools hand the row back.
 *
 *  cancel  A worded button beside Edit. Unmissable, and it says what it
 *          does without the reader having to know the glyph.
 *  icon    An × in the same slot. Quieter, and leaves the row's weight on
 *          Edit, which is the control you came for.
 *  back    The heading itself becomes the way out: it reads "‹ Acme Agency"
 *          rather than "Manage accounts", so the thing you displaced is
 *          what you press to get it back. The only one that costs no slot
 *          at all, and the only one that names where you are going.
 *
 * All three are HIDDEN while a selection is running. That cancel and this
 * one are different errands — one abandons a selection, the other closes a
 * search — and two buttons reading "Cancel" an inch apart, undoing
 * different things, is the ambiguity worth spending a rule on. Manage's own
 * Cancel comes first; this one returns once the selection is done.
 * Ashwin, Oct 15.
 */
/**
 * Whether the tools button carries its word.
 *
 * Read by both spots that put the button BESIDE the field — the agency bar
 * and the under-agency row. `word` is "Edit", the same button the standing
 * bars draw; `icon` drops to a glyph, which buys the field most of a 300px
 * row back at the price of a control nobody can read until they press it.
 *
 * These are the two spots where the field and the button genuinely compete
 * for width, which is why they share an axis and the standing bars do not.
 * Ashwin, Oct 15; extended to the agency bar Oct 16.
 */
/**
 * Which glyph stands in for the search row while the rail is shut.
 *
 * Deliberately NOT the plain magnifier the field itself carries. At 56px
 * this row is one icon in a column of account marks, and the same glass
 * that sits inside the open field would read as the field having shrunk to
 * a button rather than as the row holding its place. A variant says "this
 * is the search ROW" instead of "this is a search box". Ashwin, Oct 16.
 *
 *  text    Lines with a glass over them — a search across a LIST, which is
 *          what this one is.
 *  scan    A glass inside crop marks. Reads as "look through" rather than
 *          "type here", and is the furthest from the field's own glyph.
 *  filter  No glass at all: three lines narrowing. Names the OUTCOME
 *          rather than the gesture, and matches the sliders the Edit
 *          button wears beside it.
 *  funnel  The classic filter funnel. The most universally read of the
 *          glyphs and the least like a search, which cuts both ways: it is
 *          unmistakable, and it promises narrowing rather than finding.
 *  divider A hairline, and no glyph at all. The honest reading of what the
 *          row is doing at 56px: holding a place, not offering a control.
 *          It is also the mark the run HEADINGS already collapse to, so
 *          the shut strip ends up with one vocabulary instead of two —
 *          rules where words were, marks where accounts are. The cost is
 *          that the search becomes genuinely invisible until the rail
 *          opens; a rule promises nothing. Ashwin, Oct 16.
 */
/**
 * Where the rail offers to make a new sub-account.
 *
 *  row     A row at the END of the list, named. The only version that says
 *          what it does without being hovered, and the only one that costs
 *          a row — at forty accounts you scroll to reach it, which is
 *          arguably right: creating an account is not an errand you should
 *          trip over on the way to switching into one.
 *  header  A `+` beside the tools instead. Costs nothing in the list and
 *          is always in reach, at the price of a glyph nobody can read
 *          until they rest on it. Where the tools have a heading row it
 *          goes there; below the agency, where they do not, it takes the
 *          AGENCY row's trailing slot — Ashwin's call, since that row is
 *          what sits above the search there.
 *  off     Neither.
 *
 * Ashwin, Oct 16.
 */
/**
 * Which glyph the icon-only tools button wears.
 *
 * Only meaningful while that button IS a glyph — see RAIL_TOOLS_CTAS. The
 * four say different things about what pressing it starts, and the mode it
 * opens does several of them at once (rename, reorder, unpin, bulk act),
 * which is exactly why no single glyph is obviously right:
 *
 *  sliders  "Adjust this list." The prototype panel's own glyph for the
 *           same idea, and the most neutral of the four.
 *  gear     "Settings for this list." Universally read, and universally
 *           read as CONFIGURATION — which this is not, quite.
 *  pencil   "Edit." Names the button's own word, so it is the only one
 *           that still makes sense next to the worded variant.
 *  checks   A list with ticks. Names what the mode actually puts on screen
 *           — checkboxes down the column — rather than an abstraction of
 *           it, at the cost of saying nothing about renaming or reordering.
 *
 * Ashwin, Oct 16.
 */
export const RAIL_MANAGE_GLYPHS = [
  "sliders",
  "gear",
  "pencil",
  "checks",
] as const;
export type RailManageGlyph = (typeof RAIL_MANAGE_GLYPHS)[number];

export const RAIL_MANAGE_GLYPH_LABELS: Record<RailManageGlyph, string> = {
  sliders: "Sliders",
  gear: "Gear",
  pencil: "Pencil",
  checks: "List with ticks",
};

/**
 * Where the rail offers to make an account.
 *
 *  row     The last row of the list, scrolling with it. Says what it does
 *          without being hovered, and costs a row — at forty accounts you
 *          scroll to reach it.
 *  sticky  The same row, held against the bottom edge of the list on a
 *          ground of its own, with the accounts passing behind it. Always in
 *          reach AND still named, which is the pair the other two each give
 *          up half of. It stands down while a query is running: the list
 *          under a search is short, the row the search wants is "Create
 *          <what you typed>" at the end of the matches, and a pinned bar
 *          over three results is chrome covering the answer. Ashwin, Oct 16.
 *  header  A + beside the tools. Costs the list nothing, and nobody can read
 *          it until they rest on it.
 *  off     Not offered here at all.
 */
export const CREATE_ACCOUNT_SPOTS = [
  "row",
  "sticky",
  "header",
  "off",
] as const;
export type CreateAccountSpot = (typeof CREATE_ACCOUNT_SPOTS)[number];

export const CREATE_ACCOUNT_SPOT_LABELS: Record<CreateAccountSpot, string> = {
  row: "A row at the end",
  sticky: "A sticky row at the end",
  header: "A + beside the tools",
  off: "Off",
};

/** One string, so the row, the tooltip and the dropdown cannot drift. */
export const CREATE_ACCOUNT_LABEL = "Create sub-account";

/**
 * What the manage mode is called when it has to be named in full.
 *
 * The BUTTON says "Edit" — a verb, short enough for a 300px row. Its
 * tooltip and the header the mode opens say this instead, because a pill
 * that repeats the word already under the pointer tells you nothing, and
 * "Edit" alone does not say edit WHAT. Sentence case, like every other
 * string in the product. Ashwin, Oct 16.
 */
export const MANAGE_ACCOUNTS_LABEL = "Manage sub-accounts";

/**
 * What the bulk button says, on every surface that draws one.
 *
 * "Actions" named a MENU — correct while the flow opened on a chooser with
 * two items in it. With the chooser off by default the button has exactly
 * one destination, so it says where it goes. See `pathChooser`: turn the
 * chooser back on and this label is the one thing that becomes a slight
 * understatement, which is the cheaper of the two errors.
 * Ashwin, Oct 16.
 *
 * "Apply layout" — Ashwin, Oct 21.
 *
 * It said "Update nav", on the argument that the button UPDATES the accounts
 * you ticked while the modal APPLIES a layout to them: one run described
 * from the two ends it is seen from. That reading held up in prose and not
 * on screen. "Update nav" names the OBJECT and leaves the action vague —
 * update it to what? — and the thing it names is the one thing the reader
 * can already see, since they are looking at the nav. The modal, the toast
 * and the saved-layout screens all say "layout", so the button was the only
 * surface in the flow still calling it something else.
 *
 * Still the short form: it sits in a 320px strip beside a count and a
 * Cancel, where "Apply navigation layout" crowds both. "Apply layout" is a
 * nickname for the full phrase rather than a different name for the thing.
 */
export const BULK_BUTTON_LABEL = "Apply layout";

/**
 * How the rail's account search is DRAWN. Ashwin, Nov 17.
 *
 *  box        A bordered input: hairline on all four sides, 9px corners.
 *             What it ships as, and what every other field in the nav is.
 *  underline  A rule under it and nothing else. The glyph, the placeholder
 *             and a line — no box.
 *
 * The case for `underline`: the rail is a narrow strip of account tiles with
 * no containers in it, and a boxed field is the only outlined object on the
 * surface. It reads as a form control that wandered into a list. A rule says
 * "type here" with one line instead of four, and the strip keeps looking
 * like a strip.
 *
 * The case against: an underline is a weaker affordance, and this field is
 * also the way you CREATE an account — "Find or create" is a promise a bare
 * line makes quietly. Four sides is what people have learned to click.
 *
 * Default: `box` (Ashwin, Nov 25, 2026; `underline` from Nov 24).
 *
 * Geometry is identical either way — same 32px height, same glyph, same
 * clear button — so the two can be swapped without the rows below moving.
 */
export const RAIL_SEARCH_FIELDS = ["box", "underline"] as const;
export type RailSearchField = (typeof RAIL_SEARCH_FIELDS)[number];
export const RAIL_SEARCH_FIELD_LABELS: Record<RailSearchField, string> = {
  box: "Input box",
  underline: "Inline, underlined",
};

export const RAIL_SEARCH_GLYPHS = [
  "text",
  "scan",
  "filter",
  "funnel",
  "divider",
] as const;
export type RailSearchGlyph = (typeof RAIL_SEARCH_GLYPHS)[number];

export const RAIL_SEARCH_GLYPH_LABELS: Record<RailSearchGlyph, string> = {
  text: "Lines and a glass",
  scan: "Glass in crop marks",
  filter: "Filter lines",
  funnel: "Funnel",
  divider: "A divider",
};

/**
 * Whether the nav's first edges line up with the canvas's top edge.
 *
 * Off is what shipped: the rail's divider centred in its 32px slot and the
 * Launchpad card 4px into the scroll region, so the rule, the card and the
 * canvas start on three different lines. Each is aligned on its own: the card
 * to the canvas's top edge (`topAlignCard`), the divider to one of the lines
 * in RAIL_RULE_ALIGNS. Each nudge pushes its edge back down from there, in
 * px, for tuning by eye. Only where they paint moves, never a slot's height,
 * so the rail and nav transitions are untouched. Ashwin, Oct 16.
 */
export const RAIL_RULE_ALIGNS = ["slot", "canvasTop", "cardMiddle"] as const;
export type RailRuleAlign = (typeof RAIL_RULE_ALIGNS)[number];

export const RAIL_RULE_ALIGN_LABELS: Record<RailRuleAlign, string> = {
  slot: "Where it sits now",
  canvasTop: "Canvas top",
  cardMiddle: "Card middle",
};

export const TOP_ALIGN_NUDGE_MIN = 0;
export const TOP_ALIGN_NUDGE_MAX = 12;

/**
 * How much air the Launchpad card gets underneath it when nothing follows it.
 *
 * The card's own `pb` is 2px, and deliberately: whatever comes next is a
 * section heading, and headings carry 14px of lead-in — so paying for the gap
 * twice stacked 28px of nothing under the setup guide.
 *
 * With recently-visited pulled out of the column and nothing pinned yet
 * (RECENTS_REACHES other than `nav`, on the `fresh` start), there is no
 * heading: the card butts straight onto the first L1 row, which reads as the
 * card being the list's first item rather than its own band. This is the gap
 * that buys the heading's lead-in back — applied to the CARD, so hiding the
 * card takes the gap with it, and spent only while the block beneath is empty.
 * Ashwin, Nov 24.
 */
export const CARD_GAP_MIN = 0;
export const CARD_GAP_MAX = 24;

export const RAIL_TOOLS_CTAS = ["word", "icon"] as const;
export type RailToolsCta = (typeof RAIL_TOOLS_CTAS)[number];

export const RAIL_TOOLS_CTA_LABELS: Record<RailToolsCta, string> = {
  word: "The word",
  icon: "Icon only",
};

export const AGENCY_BAR_DISMISSALS = ["cancel", "icon", "back"] as const;
export type AgencyBarDismissal = (typeof AGENCY_BAR_DISMISSALS)[number];

export const AGENCY_BAR_DISMISSAL_LABELS: Record<AgencyBarDismissal, string> = {
  cancel: "A Cancel button",
  icon: "An × button",
  back: "‹ Agency, as the heading",
};

export const AGENCY_PLATES = ["tinted", "bare", "full"] as const;
export type AgencyPlate = (typeof AGENCY_PLATES)[number];

export const AGENCY_PLATE_LABELS: Record<AgencyPlate, string> = {
  tinted: "Grey plate",
  bare: "No plate",
  full: "No plate, mark fills it",
};

/** The fill each option paints. Empty where the rail shows through. */
export const AGENCY_PLATE_CLASS: Record<AgencyPlate, string> = {
  tinted: "bg-nav-rail-disc",
  bare: "",
  full: "",
};

/**
 * How big the agency's mark is drawn, per plate option.
 *
 * `bare` drops the plate and leaves the mark at the size it was drawn for the
 * middle of one — which is the honest version of "no plate" and also a 20px
 * glyph floating in a 40px gap, smaller than the sub-account under it. `full`
 * spends that gap on the mark instead, at RAIL_TILE_SIZE_ACTIVE: the agency
 * sits level with the account you are in.
 *
 * It went 32, then 36, then here. 32 and 36 were both derived from the PLATE
 * — its inner box, then its slot less a breath — and both read as far too
 * large in place, because the thing the eye actually compares the agency to
 * is not the slot around it but the tiles beneath it, which rest at 16. Level
 * with the selected tile is the first figure that answers the right question.
 * Ashwin, Oct 14.
 *
 * It READS `RAIL_TILE_SIZE_ACTIVE` rather than restating a number, which is
 * the point: Ashwin asked for the agency's mark to match the selected
 * sub-account's, so the two have to move together or the match is a
 * coincidence waiting to be broken. It followed that constant from 28 down
 * to 24 on Oct 16 without this file being touched, which is the behaviour
 * wanted.
 *
 * (An earlier note here argued the opposite — that matching the selected
 * tenant gives the agency equal billing with one of its own clients. That
 * was offered and declined; the note outlived the decision and is recorded
 * here only so it is not re-litigated by accident.)
 */
/**
 * The breath left around the mark inside its 40px slot.
 *
 * The 4px exists to hold a 20px glyph off a visible disc. At 36px there is no
 * disc to be held off and 4px each side does not fit — the slot grew 12px
 * taller to take it, pushing every tile below it down, which is the one thing
 * this axis must not do. 2px keeps the slot at exactly 40 and the column's
 * rhythm unchanged.
 */
export const AGENCY_PLATE_PAD: Record<AgencyPlate, string> = {
  tinted: "p-[4px]",
  bare: "p-[4px]",
  full: "p-[2px]",
};

export const AGENCY_MARK_SIZE: Record<AgencyPlate, number> = {
  tinted: 20,
  bare: 20,
  full: RAIL_TILE_SIZE_ACTIVE,
};

/**
 * Background of the sub-account rail (Nov 24, 2026, Ashwin: "full white,
 * current color & a couple of bit dark shades").
 *
 *  white     The nav's own ground — white in the default theme. On dark or
 *            tinted navs it follows that nav rather than forcing a white
 *            slab into it.
 *  default   Gray 50, as drawn. The current color.
 *  darker    Gray 100.
 *  darkest   Gray 200 — gray 100 pushed 7% toward the nav's ink, so it stays
 *            one step further from the nav under every theme and tint.
 */
export const RAIL_SHADES = ["white", "default", "darker", "darkest"] as const;
export type RailShade = (typeof RAIL_SHADES)[number];

export const RAIL_SHADE_LABELS: Record<RailShade, string> = {
  white: "White",
  default: "Gray 50",
  darker: "Gray 100",
  darkest: "Gray 200",
};

/**
 * The utility each shade paints with.
 *
 * Token names rather than hexes, and `nav-rail-hi` rather than a literal gray
 * 100 — that token IS the next step down the ramp, and it is already defined
 * for every ground the nav has. Writing the hex would have been correct in the
 * default theme and wrong under tint, where both surfaces are oklch mixes of
 * the brand: the rail would have dropped its tint the moment someone chose
 * the darker option.
 *
 * It also cannot be an override of `--nav-rail-bg` from the shell, which is
 * where this started. `:root:not([data-tint="off"]) [data-nav-theme="light"]`
 * redeclares that token on a DESCENDANT of the shell, and a declaration lower
 * in the tree wins however it got there.
 */
export const RAIL_SHADE_CLASS: Record<RailShade, string> = {
  white: "[--rail-fill:var(--nav-bg)] bg-[var(--rail-fill)]",
  default: "[--rail-fill:var(--nav-rail-bg)] bg-[var(--rail-fill)]",
  darker: "[--rail-fill:var(--nav-rail-hi)] bg-[var(--rail-fill)]",
  darkest:
    "[--rail-fill:color-mix(in_oklab,var(--nav-rail-hi),var(--nav-fg)_7%)] bg-[var(--rail-fill)]",
};
/*
 * Each shade also sets --rail-fill on the strip, so the sticky plates inside
 * it (agency row, search bar, section heads) paint the same ground instead of
 * staying on gray 50. They read `var(--rail-fill, var(--nav-rail-bg))`, so at
 * rest — when the strip is unpainted — they keep the rail's own token.
 */

export const NAV_GENERATIONS = ["new", "legacy"] as const;

/**
 * How the choice between the two navigations is presented.
 *
 *  modal  Two cards, each showing the arrangement it names, one marked as
 *         current. The choice is between two products rather than between two
 *         settings, and the thing a person needs in order to make it is a look
 *         at both — which a menu row cannot give them.
 *  menu   The drill-down in the edit card's ⋯: a label and a sentence each.
 *         Cheaper, and three levels deep inside a mode you entered to rename a
 *         row.
 *
 * A presentation axis, not a placement one — both are opened from the same row.
 * Where that row should ALSO live is a separate and more serious question; see
 * the note on the row itself in edit-more-menu.tsx.
 */
export const NAV_SWITCH_SURFACES = ["modal", "menu"] as const;

export type NavSwitchSurface = (typeof NAV_SWITCH_SURFACES)[number];

export const NAV_SWITCH_SURFACE_LABELS: Record<NavSwitchSurface, string> = {
  modal: "Modal with previews",
  menu: "Dropdown",
};

export type NavGeneration = (typeof NAV_GENERATIONS)[number];

export const NAV_GENERATION_LABELS: Record<NavGeneration, string> = {
  new: "New nav",
  legacy: "Old nav",
};

export interface ThemeState {
  accent: Accent;
  /** Whether the accent also tints the whites, greys and text. */
  tint: Tint;
  /**
   * Whether the new nav offers a dark mode at all.
   *
   * Off (Sep 10): the proposal ships light-only, so the product shows no
   * light/dark control anywhere and `appTheme`, `navTheme` and `headerTheme`
   * are pinned to light however they are set. The whole dark palette stays
   * built — every token, every `[data-nav-theme="dark"]` rule — so turning this
   * back on restores it without rework, which is the point of it being an axis
   * rather than a deletion.
   *
   * Deliberately does NOT reach `searchTheme` or `legacyNavTheme`. Those are
   * dark on purpose and for reasons that have nothing to do with this: search
   * is dark so it never reads as part of the nav, and the legacy nav is dark
   * because production's nav is. Forcing them light would misrepresent the
   * thing the prototype is being compared against.
   */
  darkMode: boolean;
  appTheme: SurfaceTheme;
  navTheme: SurfaceTheme;
  /** Which dark the dark nav is. See NAV_DARK_TONES. */
  navDarkTone: NavDarkTone;
  headerTheme: SurfaceTheme;
  searchMode: SearchMode;
  /** Search defaults to dark so it never reads as part of the nav. */
  searchTheme: SurfaceTheme;
  dockLabel: DockLabel;
  dockPosition: DockPosition;
  entryLayout: EntryLayout;
  /** Whether search and Ask AI are one control or two. See ENTRY_PAIRS. */
  entryPair: EntryPair;
  /** Where the docked Ask AI panel's top edge sits. See AI_DOCK_TOPS. */
  aiDockTop: AiDockTop;
  /** What full screen does with the app's own chrome. See AI_FULL_CHROMES. */
  aiFullChrome: AiFullChrome;
  /** Whether Ask AI can float over the page. See AI_FLOATING_DEFAULT. */
  aiFloating: boolean;
  /** How Labs offers a look at the new nav. See SWITCHYARD_TRIES. */
  switchyardTry: SwitchyardTry;
  /** The collapsed rail's "View all" glyph. See RAIL_VIEW_ALLS. */
  railViewAll: RailViewAll;
  /**
   * Whether that glyph also leads the RECENTS heading in the open nav.
   *
   * Off, it exists only collapsed — the open heading's door is the "View all"
   * link. On, it is the same element at both widths: it stands in the rows'
   * icon column ahead of the heading (whose text moves onto the rows' label
   * column), and slides to the bar's centre on collapse like every row glyph.
   * A prototype question — does the heading read better with a mark of its
   * own? Ashwin, Oct 19.
   */
  recentsHeadingGlyph: boolean;
  /** Whether a preview tab says it is one. See PREVIEW_BANNER_DEFAULT. */
  previewBanner: boolean;
  /** The "Logged in as" banner's ground. See IMPERSONATION_BANNER_COLORS. */
  impersonationBannerColor: ImpersonationBannerColor;
  /** How the first-login tour shows layouts. See NAV_TOUR_LAYOUTS. */
  navTourLayouts: NavTourLayouts;
  /** Whether the tour dims around its target. See NAV_TOUR_SPOTLIGHTS. */
  navTourSpotlight: NavTourSpotlight;
  /** Flows, one tour, or the original card. See NAV_TOUR_STYLES. */
  navTourStyle: NavTourStyle;
  /** The coach mark's surface. See NAV_TOUR_THEMES. */
  navTourTheme: NavTourTheme;
  /** Whether steps wait for the reader to try them. See NAV_TOUR_HANDS_ONS. */
  navTourHandsOn: NavTourHandsOn;
  /** Looping previews in the coach mark. See NAV_TOUR_MEDIAS. */
  navTourMedia: NavTourMedia;
  /** Where the preview sits. See NAV_TOUR_MEDIA_POSITIONS. */
  navTourMediaPosition: NavTourMediaPosition;
  /** Step ids that show their clip when navTourMedia is `pick`. */
  navTourClipSteps: readonly string[];
  /** Where a closed tour can be started again. See NAV_TOUR_RESTARTS. */
  navTourRestart: NavTourRestart;
  /** The launch video on the first coach mark. See NAV_TOUR_WATCHES. */
  /** Whether promos wait for onboarding. See PROMO_GATES. */
  promoGate: PromoGate;
  navTourWatch: NavTourWatch;
  /** Where the watch button sits. See NAV_TOUR_WATCH_SPOTS. */
  navTourWatchSpot: NavTourWatchSpot;
  /** How the watch button is drawn. See NAV_TOUR_WATCH_STYLES. */
  navTourWatchStyle: NavTourWatchStyle;
  /** Which cut of it plays. See NAV_TOUR_WATCH_CUTS. */
  navTourWatchCut: NavTourWatchCut;
  /**
   * Get started's "Search, open" step: Next on Search everything opens ⌘K and
   * the next card points inside it, rather than flashing it shut. Ashwin, Nov 16.
   */
  navTourSearchOpen: boolean;
  /** The same for Recents › View all: an "All products, open" step. */
  navTourProductsOpen: boolean;
  /** The same for Ask AI: its panel stays open for an "Ask AI, open" step. */
  navTourAskAiOpen: boolean;
  /** How the card moves between steps. See NAV_TOUR_MOTIONS. */
  navTourMotion: NavTourMotion;
  /** The ring on icon-sized targets. See NAV_TOUR_HIGHLIGHTS. */
  navTourHighlight: NavTourHighlight;
  /** Which targets get it. See NAV_TOUR_HIGHLIGHT_SCOPES. */
  navTourHighlightScope: NavTourHighlightScope;
  /** How Editing shows applying a layout to many. See NAV_TOUR_APPLY_STEPS. */
  navTourApplySteps: NavTourApplySteps;
  /** See NAV_TOUR_LENGTHS. */
  navTourLength: NavTourLength;
  /** Which progressive flow runs first. See NAV_TOUR_START_FLOWS. */
  navTourStartFlow: NavTourStartFlow;
  /** The Learn row's glyph. See NAV_TOUR_LEARN_ICONS. */
  navTourLearnIcon: NavTourLearnIcon;
  /** What the Learn row does. See NAV_TOUR_LEARN_OPENS. */
  navTourLearnOpens: NavTourLearnOpens;
  /** The coach marks' shadow. See NAV_TOUR_SHADOWS. */
  navTourShadow: NavTourShadow;
  /** See NAV_TOUR_BORDERS. */
  navTourBorder: NavTourBorder;
  /** See NAV_TOUR_ARROW_GAPS. */
  navTourArrowGap: NavTourArrowGap;
  /**
   * "Learn about Switchyard", a standing row under Settings that replays the
   * tours. It appears once any tour has been closed and stays — planned to
   * ship for about six months. Ashwin, Nov 16.
   */
  navTourLearnRow: boolean;
  /**
   * Whether a tour already up (Get started) stays up when edit mode opens.
   * Off (default): it closes, and the Editing tour takes over. Ashwin, Nov 17.
   */
  navTourInEdit: boolean;
  navFeaturedSlot: NavFeaturedSlot;
  /** See NAV_FEATURED_LIST_ROWS. */
  navFeaturedListRows: NavFeaturedListRows;
  /** See NAV_PROMO_PLACEMENTS. */
  navPromoPlacement: NavPromoPlacement;
  /** See NAV_PROMO_CAMPAIGNS. */
  navPromoCampaign: NavPromoCampaign;
  /** See NAV_PROMO_FITS. */
  navPromoFit: NavPromoFit;
  /** Holiday Promos' L1 row. See NAV_PROMO_ICONS. */
  navPromoIcon: NavPromoIcon;
  navPromoIconTint: NavPromoIconTint;
  navPromoTagLabel: NavPromoTagLabel;
  navPromoTagColor: NavPromoTagColor;
  /** The floating card's corner. See NAV_FEATURED_FLOAT_SIDES. */
  navFeaturedFloatSide: NavFeaturedFloatSide;
  /** The floating card's carousel controls. See NAV_FEATURED_FLOAT_CYCLES. */
  navFeaturedFloatCycle: NavFeaturedFloatCycle;
  /** Featured media: a still with a play button, or the still alone. See NAV_FEATURED_MEDIA_KINDS. */
  navFeaturedMediaKind: NavFeaturedMediaKind;
  navFeaturedLabel: NavFeaturedLabel;
  navFeaturedCount: NavFeaturedCount;
  navFeaturedMulti: NavFeaturedMulti;
  navFeaturedLead: NavFeaturedLead;
  navFeaturedExplainer: NavFeaturedExplainer;
  navFeaturedPin: NavFeaturedPin;
  /** Where Pin to sidebar sits. See NAV_FEATURED_PIN_SPOTS. */
  navFeaturedPinSpot: NavFeaturedPinSpot;
  /** The header pin's style. See NAV_FEATURED_PIN_HEADER_STYLES. */
  navFeaturedPinHeaderStyle: NavFeaturedPinHeaderStyle;
  navFeaturedPromo: NavFeaturedPromo;
  navFeaturedAgency: NavFeaturedAgency;
  navAskAiHome: NavAskAiHome;
  navSettingsSpot: NavSettingsSpot;
  navFeaturedCycle: NavFeaturedCycle;
  /** A View all button at the right end of a left-aligned indicator row. */
  navFeaturedViewAll: boolean;
  /**
   * The AI category L2's bottom carousel ("Meet AI Employee" and "Help with
   * AI"), unchanged, as an option to show. Off by default. Ashwin, Nov 17.
   */
  navFeaturedAiCarousel: boolean;
  navFeaturedViewAllLabel: NavFeaturedViewAllLabel;
  /** Where a product picked from the View all list opens. See NAV_FEATURED_DETAILS. */
  navFeaturedDetail: NavFeaturedDetail;
  navFeaturedClose: NavFeaturedClose;
  navFeaturedOpens: NavFeaturedOpens;
  navFootSticky: NavFootSticky;
  navFootShadow: NavFootShadow;
  /** Where Edit sits. See NAV_EDIT_SPOTS. */
  navEditSpot: NavEditSpot;
  /** The shade behind the featured cards. See NAV_FEATURED_PROMO_BGS. */
  navFeaturedPromoBg: NavFeaturedPromoBg;
  navFeaturedMedia: NavFeaturedMedia;
  /** When the L1 flyout chevron is drawn. See NAV_CHEVRONS. */
  navChevron: NavChevron;
  /** How dark the nav's resting rows are. See NAV_INKS. */
  navInk: NavInk;
  /** How much heavier the marked row's label is. See NAV_SELECTED_WEIGHTS. */
  navSelectedWeight: NavSelectedWeight;
  /** Larger glyph on the row you are on. See NAV_SELECTED_ICON_DEFAULT. */
  navSelectedIcon: boolean;
  /**
   * Whether the attach-template modal keeps its "In use" column.
   *
   * How many sub-accounts a template already governs is the one fact that
   * makes attaching feel consequential rather than administrative — and it is
   * also a second column on a list whose rows are one word each, which is the
   * argument for dropping it. On by default; the switch is here so the two can
   * be looked at rather than argued about.
   */
  attachTemplateInUse: boolean;
  /** How round the merged entry is drawn. See ENTRY_RADII. */
  entryRadius: EntryRadius;
  /** Where Quick actions is reached from. See QUICK_ACTION_SPOTS. */
  quickActionSpot: QuickActionSpot;
  /**
   * Whether Quick actions exists at all, in any placement, at any scope.
   * See QUICK_ACTIONS_OFFERED_DEFAULT.
   */
  quickActionsOffered: boolean;
  /** How heavy the sidebar search field's edge is. See SEARCH_BORDERS. */
  searchBorder: SearchBorder;
  /** The Ask AI entry's corners, where it is its own control. See ASK_RADII. */
  askRadius: AskRadius;
  /** Whether the edit capsules follow the entry to 8px. See EDIT_RADII. */
  editRadius: EditRadius;
  /** Whether the edit control is on screen at rest. See EDIT_ALWAYS_DEFAULT. */
  editAlways: boolean;
  /** Which end of the bar the header entry stands at. See HEADER_ENTRY_SIDES. */
  headerEntrySide: HeaderEntrySide;
  /** Where the Get the app offer is reached from. See GET_APP_PLACEMENTS. */
  getAppPlacement: GetAppPlacement;
  /** Whether L3 rows arrange like L2 rows. See L3_ARRANGE_DEFAULT. */
  l3Arrange: boolean;
  /** How the add menu offers pages. See ADD_MENU_SHAPES. */
  addMenuShape: AddMenuShape;
  /** Whether the agency's entry pill carries search. See AGENCY_SEARCH_DEFAULT. */
  agencySearch: boolean;
  /**
   * Agency All products panel: offer the Recently visited tab (Ashwin, Dec 2).
   * Off by default: the panel is All products alone, with no tab strip.
   */
  agencyRecentTab: boolean;
  /**
   * How many products a sub-account may pin (Ashwin, Dec 4). 10 by default:
   * the sidebar's Pinned block still shows 5 rows and scrolls past that, with
   * the bar appearing only on hover. 5 is the previous hard cap, no scroll.
   */
  pinLimit: 5 | 10;
  /**
   * All products panel: a Pinned tab next to All products (Ashwin, Dec 4).
   * Opens on All products. Off: pins sit above the catalogue, no tabs.
   */
  panelPinnedTab: boolean;
  /**
   * Past five pins, show half of the sixth row so the scroll is discoverable
   * (Ashwin, Dec 4). Off: exactly five rows.
   */
  pinPeek: boolean;
  /**
   * All products panel: a Pinned section above the catalogue (Ashwin, Dec 4).
   * Off by default — the sidebar block already holds every pin.
   */
  panelPinnedSection: boolean;
  /** Sidebar with nothing pinned. See EMPTY_PINS. */
  emptyPins: EmptyPins;
  /** Collapsed bar, under an agency logo. See BAR_SUB_MARKS. */
  barSubMark: BarSubMark;
  /** Collapsed: what hover shows the expand icon. See BAR_SWAP_HOVERS. */
  barSwapHover: BarSwapHover;
  /**
   * emptyPins "pinIcon" only: the pin glyph stands in for "Pinned" with pins
   * too, not just when there are none. Off by default (Ashwin, Dec 11).
   */
  pinHeadingIconAlways: boolean;
  /**
   * Whether the agency nav header repeats the rail's logo. Agency scope only.
   * See AGENCY_NAV_MARK_DEFAULT.
   */
  agencyNavMark: boolean;
  /**
   * The sub-account logo in the nav header, while a member's rail is up.
   * See SUB_ACCOUNT_NAV_MARK_DEFAULT.
   */
  subAccountNavMark: boolean;
  /**
   * Where the agency shows once the rail is down. See HEADER_AGENCY_MARKS.
   */
  headerAgencyMark: HeaderAgencyMark;
  /** Which sample agency brand the plate wears. See AGENCY_WORDMARKS. */
  agencyWordmark: AgencyWordmark;
  /** Where that artwork sits across the column. See AGENCY_PLATE_ALIGNS. */
  agencyPlateAlign: AgencyPlateAlign;
  /** Where the sub-account trigger sits. See NAV_IDENTITY_ALIGNS. */
  navIdentityAlign: NavIdentityAlign;
  /** Height of the agency artwork, in px. See AGENCY_PLATE_SIZE_DEFAULT. */
  agencyPlateSize: number;
  /** Whether the default brand sets its name. See AGENCY_PLATE_NAME_DEFAULT. */
  agencyPlateName: boolean;
  /** The nav's left inset when no rail is up. See NAV_LEFT_INSET_DEFAULT. */
  navLeftInset: number;
  /** Where the drawer toggle sits. See COLLAPSE_SPOTS. */
  collapseSpot: CollapseSpot;
  /** How the agency entry reads in the account dropdown. See AGENCY_ENTRIES. */
  agencyEntry: AgencyEntry;
  /** The workspace trigger's glyph. See WORKSPACE_GLYPHS. */
  workspaceGlyph: WorkspaceGlyph;
  /** Where the selection controls sit. See SELECT_SPOTS. */
  selectSpot: SelectSpot;
  /** What the selection button is called. See SELECT_LABELS. */
  selectLabel: SelectLabel;
  /** How the flyout's add-product button is drawn. See ADD_PRODUCT_STYLES. */
  addProductStyle: AddProductStyle;
  /** Where that button sits. See ADD_PRODUCT_SPOTS. */
  addProductSpot: AddProductSpot;
  /** What the agency's directory is called. See DIRECTORY_NAMES. */
  directoryName: DirectoryName;
  /** What the below-search select strip puts on its left. See SELECT_STRIPS. */
  selectStrip: SelectStrip;
  /** Whether the workspace trigger's chevrons stand. See WORKSPACE_CHEVRONS. */
  workspaceChevron: WorkspaceChevron;
  /** Whether the nav drops its card and sits on the plane. See NAV_ON_PLANE_DEFAULT. */
  navOnPlane: boolean;
  /** Hairlines on the hovered and selected rows, on the plane. See NAV_ROW_RING_DEFAULT. */
  navRowRing: boolean;
  /** A lift under the selected row, on the plane. See NAV_ROW_SHADOW_DEFAULT. */
  navRowShadow: boolean;
  /** What colour the selected row is filled with. See NAV_SELECTED_FILLS. */
  navSelectedFill: NavSelectedFill;
  /**
   * Which preset was last pressed. See NAV_WIDTH_SETS.
   *
   * No longer what the layout reads — the two sliders below are. It stays so
   * the preset control can show which of the three you are on, and pressing
   * one writes both sliders.
   */
  navWidthSet: NavWidthSet;
  /** The L1 column's width, in px. See NAV_WIDTH_MIN. */
  navWidthL1: number;
  /** The L2 panel's width, in px. See NAV_WIDTH_MIN. */
  navWidthL2: number;
  /** Whether edit mode borrows the wider pair. See EDIT_WIDTH_FULL_DEFAULT. */
  editWidthFull: boolean;
  /** An All accounts door in the collapsed rail. See RAIL_ACCOUNTS_DOOR_DEFAULT. */
  railAccountsDoor: boolean;
  /** The address under an account's name. See ACCOUNT_ROW_META_DEFAULT. */
  accountRowMeta: boolean;
  /** How the accounts directory offers its way out. See DIRECTORY_EXITS. */
  directoryExit: DirectoryExit;
  /** The grey the plane is painted in. See PLANE_GROUNDS. */
  planeGround: PlaneGround;
  /** Arranging, renaming and re-iconing pins in edit mode. See PINNED_ROW_EDIT_DEFAULT. */
  pinnedRowEdit: boolean;
  /** Keyboard shortcuts on pinned rows. See PINNED_SHORTCUTS_DEFAULT. */
  pinnedShortcuts: boolean;
  /** Which way the L2 panel casts a shadow. See FLYOUT_SHADOWS. */
  flyoutShadow: FlyoutShadow;
  /** Whether the L2 panel is docked or a card. See FLYOUT_SHAPES. */
  flyoutShape: FlyoutShape;
  /** An outline around the nav+panel pair. See FLYOUT_CARD_BORDER_DEFAULT. */
  flyoutCardBorder: boolean;
  /** Whether All accounts runs to the top. See DIRECTORY_FLUSH_DEFAULT. */
  directoryFlush: boolean;
  /** Whether those shortcuts can be rebound. See PINNED_SHORTCUT_EDIT_DEFAULT. */
  pinnedShortcutEdit: boolean;
  /** How an L2 row reveals its L3 rows. See L3_DISCLOSURES. */
  l3Disclosure: L3Disclosure;
  flyoutTrigger: FlyoutTrigger;
  /** Whether the nav marks the page you are on. See SELECTED_STATES. */
  selectedState: SelectedState;
  /** What that mark looks like. See SELECTED_MARKS. */
  selectedMark: SelectedMark;
  /** What clicking a parent row does. See L2_CLICK_ACTIONS. */
  l2ClickAction: L2ClickAction;
  recentsMode: RecentsMode;
  /** How far recently-visited reaches, if at all. See RECENTS_REACHES. */
  recentsReach: RecentsReach;
  /*
   * The merged arrangement's own axes. Read only when `recentsMode` is
   * "merged"; kept on the theme rather than behind it so switching modes back
   * and forth never loses how you had the merge tuned.
   */
  mergedPinScope: MergedPinScope;
  mergedPinMark: MergedPinMark;
  mergedOverflow: MergedOverflow;
  mergedRowDetail: MergedRowDetail;
  mergedPinOrder: MergedPinOrder;
  mergedHeading: MergedHeading;
  /** What Recents and pins hold on an account's first load. See NAV_RECENTS_STARTS. */
  navRecentsStart: NavRecentsStart;
  /**
   * Whether the merged panel carries a search field.
   *
   * The panel behind "View all" is the merge's manage surface — full history,
   * the pin list with its grips, and everything the account owns. Search makes
   * it a place you can also *find* things in, which is either the reason the
   * panel earns its width or the reason it stops being a nav panel and starts
   * being a second command palette. On, and one click from off.
   */
  mergedPanelSearch: boolean;
  /** What the agency nav's merged list is made of. See MERGED_AGENCY_RECENTS. */
  mergedAgencyRecents: MergedAgencyRecents;
  /** Rows the block shows before overflowing — pinned and recent together. */
  mergedVisibleRows: number;
  /** Most pinned rows the unexpanded block will spend its budget on. */
  mergedPinCap: number;
  /** Recent rows the pinned run may never squeeze out. */
  mergedRecentFloor: number;
  /** Rows the expanded block grows to, before the panel takes over. */
  mergedExpandedRows: number;
  /** Start collapsed on narrow viewports. Off makes the tablet case demoable. */
  autoCollapse: boolean;
  /**
   * The zero-state setup guide (Mapping row 61): Launchpad is an onboarding
   * surface, not a permanent L1 — it shows while an account is still being
   * set up and hides after activation. Per-account, so one demo account can
   * be "new" while the rest are activated.
   */
  launchpad: boolean;
  /**
   * Whether the Launchpad card is in the build at all, for any account.
   * See LAUNCHPAD_OFFERED_DEFAULT.
   */
  launchpadOffered: boolean;
  /**
   * Whether edit mode offers the Launchpad show/hide switch.
   * See LAUNCHPAD_EDIT_SWITCH_DEFAULT.
   */
  launchpadEditSwitch: boolean;
  /** What the Launchpad is drawn as. See LAUNCHPAD_TREATMENTS. */
  launchpadTreatment: LaunchpadTreatment;
  /** Where it sits. See LAUNCHPAD_POSITIONS. */
  launchpadPosition: LaunchpadPosition;
  /** Whether the row may be dragged. See LAUNCHPAD_ROW_DRAG_DEFAULT. */
  launchpadRowDrag: boolean;
  /** Whether the row's glyph may be changed. See LAUNCHPAD_ROW_ICON_DEFAULT. */
  launchpadRowIcon: boolean;
  /** What the Launchpad row says about progress. See LAUNCHPAD_ROW_PROGRESS. */
  launchpadRowProgress: LaunchpadRowProgress;
  /** What colour the Launchpad row's glyph and meter are. See LAUNCHPAD_ROW_TONES. */
  launchpadRowTone: LaunchpadRowTone;
  /** What the Launchpad featured card says. See LAUNCHPAD_CARD_PROGRESS. */
  launchpadCardProgress: LaunchpadCardProgress;
  /** How much contrast the Launchpad card carries. See LAUNCHPAD_CARDS. */
  launchpadCard: LaunchpadCard;
  /** Which line the rail's divider sits on. See RAIL_RULE_ALIGNS. */
  railRuleAlign: RailRuleAlign;
  /** Whether the Launchpad card sits on the canvas's top. See TOP_ALIGN_NUDGE_MIN. */
  topAlignCard: boolean;
  /** px the rail's divider sits below its aligned line. */
  topAlignRailNudge: number;
  /** px the Launchpad card sits below the canvas edge when aligned. */
  topAlignCardNudge: number;
  /** px under the Launchpad card when no block follows it. See CARD_GAP_MIN. */
  launchpadCardGap: number;
  /** Which workspace-switch model is live. See SCOPE_MODELS. */
  scopeModel: ScopeModel;
  /** Whether the rail offers a "Hide account rail" row. See SCOPE_MODELS. */
  railHideButton: boolean;
  /** How agency scope is reached with the rail hidden. See AGENCY_ROUTES. */
  agencyRoute: AgencyRoute;
  /** Proposal or production. See NAV_GENERATIONS. */
  navGeneration: NavGeneration;
  /** How the two navigations are offered. See NAV_SWITCH_SURFACES. */
  navSwitchSurface: NavSwitchSurface;
  /** What saving a template does to the accounts on it. See TEMPLATE_PROPAGATIONS. */
  templatePropagation: TemplatePropagation;
  /**
   * Whether the Editing nav card offers the generation switch.
   *
   * Its own axis because putting the control there is itself a proposal, and a
   * contested one: it lets an admin swap their whole navigation from inside a
   * mode they opened to rename a row, which is either a useful comparison or a
   * cliff edge depending on who you ask. Off, the card keeps its three tools and
   * the switch lives only in the prototype controls — which is what the shipped
   * product would most likely do.
   */
  navSwitchInEditCard: boolean;
  /** What colour a set pin wears. See PIN_MARK_COLOURS. */
  pinMarkColour: PinMarkColour;
  /** Where a chevron-less L2/L3 row's pin sits. See PIN_COLUMNS. */
  pinColumn: PinColumn;
  /** What pinning does on screen. See PIN_FEEDBACKS. */
  pinFeedback: PinFeedback;
  /** How the Ask AI button is drawn when it is not a field. See AI_BUTTON_STYLES. */
  aiButtonStyle: AiButtonStyle;
  /** Which mark every AI surface wears. See AI_MARKS. */
  aiMark: AiMarkStyle;
  /** Where the accounts directory opens. See DIRECTORY_PLACEMENTS. */
  directoryPlacement: DirectoryPlacement;
  /** How the rail's head changes as it fills. See RAIL_FILL_MORPHS. */
  railFillMorph: RailFillMorph;
  /** The agency plate above the filled rail. See RAIL_FILL_AGENCY_DEFAULT. */
  railFillAgency: boolean;
  /** An opened rail keeps the collapsed column. See RAIL_HOLD_INSET_DEFAULT. */
  railHoldInset: boolean;
  /** What the filled rail falls back to on close. See RAIL_FILL_RESTS. */
  railFillRest: RailFillRest;
  /** What colour the admin actions wear. See ADMIN_ACCENTS. */
  adminAccent: AdminAccent;
  /** What resting on the account rail does. See RAIL_HOVERS. */
  railHover: RailHover;
  /** Where the sub-account tiles sit in the strip. See RAIL_TILE_ALIGNS. */
  railTileAlign: RailTileAlign;
  /** What the sub-account rail draws on its tiles. See RAIL_AVATARS. */
  railAvatars: RailAvatar;
  /** Where the Recents panel's switcher sits. See PANEL_TAB_PLACES. */
  panelTabPlace: PanelTabPlace;
  /** How that switcher is drawn. See PANEL_TAB_STYLES. */
  panelTabStyle: PanelTabStyle;
  /** Which half the panel opens on. See PANEL_OPEN_TABS. */
  panelOpenTab: PanelOpenTab;
  /** Whether the account rail survives a collapsed nav. See COLLAPSED_RAILS. */
  collapsedRail: CollapsedRail;
  /** Whether its checkboxes are standing or summoned. See DIRECTORY_SELECTS. */
  directorySelect: DirectorySelect;
  /** How the old nav's own controls are reached. See LEGACY_FOOT_CONTROLS. */
  legacyFootControl: LegacyFootControl;
  /** The standing Switch nav button at the new nav's foot. */
  navSwitchButton: boolean;
  /** Whether the agency nav can be edited. See AGENCY_EDIT_NAV_DEFAULT. */
  agencyEditNav: boolean;
  /** What the merged panel's history section is headed. See PANEL_RECENT_HEADINGS. */
  panelRecentHeading: PanelRecentHeading;
  /** Which palette the Conversations inbox uses. See INBOX_PALETTES. */
  inboxPalette: InboxPalette;
  /** Which build of the Conversations inbox is drawn. See INBOX_BUILDS. */
  inboxBuild: InboxBuild;
  /** The checkpoint fixes "Staging fixed" is drawn with. See design/staging-fixes.ts. */
  stagingFixes: string[];
  /**
   * Whether the page header shows its title.
   *
   * The trail already names the page, one line above and in the same
   * column — so the title is the second copy. Hidden, the header keeps the
   * count, the status and the actions, and collapses to a single action
   * row; shown, it is the full two-line block. Worth a knob because the two
   * are a real trade: the duplicate costs ~44px on every page, and the
   * heading is what makes a page feel like a place.
   */
  pageTitle: boolean;
  /**
   * Whether the header's one-line description survives.
   *
   * Dependent on the title: a description with no heading over it is a
   * sentence floating where a page name should be, and it explains a title
   * that is no longer there.
   */
  pageDescription: boolean;
  /**
   * Whether the header carries the collection's size.
   *
   * Also dependent on the title — it is a count OF something, and without
   * the heading there is nothing in the row for it to be counting.
   */
  pageCount: boolean;
  /**
   * Whether slot 05 is drawn at all.
   *
   * The strongest version of the question: no title, no count, no actions —
   * the trail names the page and the control bar carries the work. Worth
   * seeing, because it is what "the platform draws the page" looks like if
   * taken all the way.
   */
  pageHeader: boolean;
  /**
   * Whether a dashboard's own bar sticks while the widgets scroll.
   *
   * On, the title, the dashboard switcher and the date range stay put, so a
   * number three screens down still has a range attached to it. Off, only
   * the app bar is fixed and the whole page scrolls under it — which is what
   * ships today, and the thing this page exists to let you feel the
   * difference of.
   */
  stickyDashboardBar: boolean;
  /**
   * Whether the whole catalogue becomes the nav, as a tree.
   *
   * The arrangement the flyouts exist to avoid, built so it can be argued
   * against with a real screen rather than from memory: every group expands in
   * place to its products and their pages, so L1, L2 and L3 are all reachable
   * without a second surface opening. What it buys is that the nav always says
   * where you are; what it costs is a nav long enough to scroll, which is the
   * thing the flyout model was chosen to prevent.
   *
   * Pinned rows stay above it — the tree is for everything else — and the
   * catalogue's own entry goes, since the tree IS the catalogue. The trail is
   * deliberately left alone: one variable at a time, and whether a tree lets
   * the breadcrumb shorten is its own question.
   */
  navArrangement: NavArrangement;
  /** Where `scoped`'s category switcher sits. See SCOPED_SWITCHES. */
  scopedSwitch: ScopedSwitch;
  /**
   * Whether the tree's group rows carry a product count.
   *
   * Off by default. The count answers "how much is behind this" before you
   * open it, which is worth something on a flyout you are deciding whether to
   * pay for — but the tree opens in place, so the answer is one click away and
   * the number is competing with the label for the row. Kept as a switch
   * because the empty-bucket case is the one place it still earns its keep: a
   * bakery's Integrations shelf reading 0 is the same fact told before the
   * click instead of after it.
   */
  navTreeCounts: boolean;
  /**
   * What the tree draws beside its rows.
   *
   * A glyph per level is how the flyout's rows read, and the tree inherited it
   * — but the flyout shows one level at a time where the tree shows three, so
   * the same decision produces a column of pictures rather than a list of
   * names. `rails` replaces them with the hairline guides a file tree uses,
   * which say depth without competing with the label for the eye.
   */
  treeIcons: TreeIcons;
  /**
   * Whether the Recents panel's "View all" offers the whole catalogue.
   *
   * Only meaningful with the tree on: the tree already IS all products, so a
   * second copy behind View all is either a duplicate or the one place a
   * search can live without the tree filtering itself.
   */
  treeRecentsAllProducts: boolean;
  /**
   * Where the tree's search field sits, and whether it exists.
   *
   * The tree took the catalogue's place, and the catalogue panel had a search.
   * Without one the only way to the tail of a twelve-group tree is to open
   * groups until you find it — which is the scrolling problem the flyout model
   * was built to avoid, reintroduced by the arrangement meant to answer it.
   *
   * Above Launchpad by default. The earlier argument was that the search
   * belongs over the thing it filters — true while the rest of the column
   * stays put, and moot now that a query hides Launchpad, Recents and the
   * quick actions outright. With everything but the results gone, the field IS
   * the nav for as long as you are typing, and a control that becomes the
   * whole surface should not sit a third of the way down it.
   *
   * The other placements stay, because what they lose is an argument about the
   * SEARCHING state and what they keep is one about the RESTING state: over
   * the tree, the field reads as belonging to the catalogue rather than to the
   * account blocks above it. Which of those two states should win is the thing
   * the axis exists to let someone look at.
   */
  treeSearchPlace: TreeSearchPlace;
  /** What dismisses the summoned product search. See PRODUCT_SEARCH_DISMISSES. */
  productSearchDismiss: ProductSearchDismiss;
  /** The header's controls while searching. See SEARCH_HEADER_ICONS. */
  searchHeaderIcons: SearchHeaderIcons;
  /** Which row the summoned field lands on. See SEARCH_ROWS. */
  searchRow: SearchRow;
  /** How the summoned field arrives. See SEARCH_REVEALS. */
  searchReveal: SearchReveal;

  /* ── the trail's own axes (Sep 22 round two) ──────────────────────────── */

  /**
   * How the last crumb is marked out — painted, outsized, both, or neither.
   *
   * The point is not decoration: if the trail's leaf is emphatic enough to read
   * as the page's name, the page does not need to print that name again. This
   * is the knob that makes "delete the title" defensible rather than merely
   * cheaper — so it belongs beside the title switches, not in a style menu.
   *
   * Was a boolean, and painting was all it could do (Sep 23 round three). The
   * chip alone turned out to be the weaker half of the argument: a ground says
   * the segment is special, but it is still 13px, and a 13px word is not a
   * title however it is backed. Splitting the means in two lets the type carry
   * the weight and leaves the chip optional rather than mandatory.
   */
  crumbEmphasis: CrumbEmphasis;
  /**
   * The size every crumb reads at, which `crumbEmphasis: "type"` then builds
   * on: 15px with an emphatic leaf puts the leaf at 17px, and the step between
   * the path and the page stays the same two pixels at either scale.
   */
  crumbScale: CrumbScale;
  /**
   * Icons on every crumb, or only on Home.
   *
   * Home only, by default (Sep 23). Home is the one crumb that is a
   * destination rather than a label — the rest are words, and a glyph beside
   * each of them competes with the word it is supposedly helping. At depth the
   * row becomes a line of small pictures the eye has to skip to read the path.
   *
   * Every level stays available because the trade flips on a shallow trail:
   * two or three crumbs with glyphs scan faster than they read, which is
   * exactly the case the option exists to show.
   */
  crumbIcons: CrumbIcons;
  /**
   * How a long trail folds, if at all.
   *
   *  off     Every level stays on the row.
   *  middle  Four items plus a `…`, folding from the middle — Home and the
   *          leaf always survive, because the two ends are the only segments
   *          whose absence you would notice.
   *  deep    Home ▸ … ▸ parent ▸ current, whatever the depth. The most compact
   *          that still answers both questions a trail is asked: where am I,
   *          and what am I inside. Dropping the parent too (Home ▸ … ▸ current)
   *          was the tempting version and it answers only the first.
   *
   * Off by default: today's trails top out at four segments, so any folding
   * would hide levels nobody needed hidden — see the note in the panel.
   */
  crumbCollapse: CrumbCollapse;
  /**
   * Whether the trail opens on the bucket or on the product.
   *
   * The bucket (CRM, Content, Automate) is a nav grouping, not a destination
   * you can stand on — so the first crumb is the one segment of the trail that
   * cannot be "where you came from". Starting at the product drops it
   * everywhere, including on pages with nothing below them, which is the point:
   * a rule that only applies at depth is a rule nobody can predict.
   */
  crumbStart: CrumbStart;
  /** Whether the trail is drawn at all. */
  crumbShown: boolean;
  /**
   * Whether the trail opens with the Home glyph.
   *
   * Off by default (Sep 30). Home is a destination rather than a label, which
   * is the argument FOR it — but the nav is already two clicks of Home away at
   * every moment, and a glyph that leads where the sidebar leads is a segment
   * of the trail spent on something the trail is not for. The separator rule
   * follows it: with no Home to point back at, the row opens on its first
   * crumb rather than on a mark aimed at the bar's left padding.
   */
  crumbHome: boolean;
  /**
   * Whether crumb segments open their siblings.
   *
   * The menus are what make the trail a navigator rather than a read-out. Off,
   * it states where you are and nothing more — which is the honest version if
   * the nav is already doing the switching.
   */
  /** Which crumbs carry a dropdown. See CRUMB_SWITCHER_MODES. */
  crumbSwitchers: CrumbSwitchers;
  /** Whether the word navigates or the whole crumb opens the menu. See CRUMB_TRIGGERS. */
  crumbTrigger: CrumbTrigger;
  crumbSeparator: CrumbSeparator;
  /**
   * What the trail's last segment is. See CRUMB_LEAVES.
   *
   * `title` by default (Sep 30): the leaf leaves the bar and the page title
   * grows the caret, so the page is named once on screen and the switching is
   * attached to the name rather than standing beside it. It needs a title to
   * attach to and degrades to `none` when there is none — a page with its
   * header switched off, or a leaf with no siblings to offer.
   */
  crumbLeaf: CrumbLeaf;
  /** What a folder's crumb does to the view crumb. See FOLDER_CRUMBS. */
  folderCrumb: FolderCrumb;
  /** How much of the trail's tail the bar prints. See CRUMB_DEPTHS. */
  crumbDepth: CrumbDepth;
  /**
   * A second trail INSIDE the table, above its header row.
   *
   * What the real product does on a screen with folders in it: Home ▸ Intake,
   * drawn in the card rather than in the chrome. Inside by default as of Sep
   * 30, and whenever it is on the folders leave the app bar's trail — the bar
   * stops at Workflows and the path is said once, by the thing being browsed.
   *
   * The argument for it is that a file browser's path belongs to the thing
   * being browsed: the bar names where the PAGE is, and inside a deep folder
   * those stop being the same sentence. The argument against is that it is a
   * second breadcrumb, and a screen with two of them has to explain which one
   * moves you. Ashwin, Sep 28.
   */
  tableCrumb: TableCrumb;
  /**
   * Whether a record opened from inside a folder keeps the folder in its
   * trail.
   *
   * On, the trail records the path you actually took, and every crumb above
   * the record lands you back where you were. Off, it flattens to the list —
   * shorter, and it means the same workflow has the same trail however you
   * reached it, at the cost of a Back that has to pick one of the two places
   * you might have come from. Ashwin asked for both on Sep 28.
   */
  recordKeepsFolder: boolean;
  /**
   * Whether a generic child folds its parent's name into its own.
   *
   * "Calendars ▸ Settings" tells you less than "Calendar settings" does in one
   * crumb: Settings alone is a word a dozen products own, and the trail spends
   * two segments saying what one could. Applies wherever a child's label is
   * generic enough to be ambiguous on its own.
   */
  crumbCompoundChild: boolean;
  /** Whether the record's own crumb says its name or the kind of thing it is. */
  recordCrumbLabel: RecordCrumbLabel;
  /** Whether a record publishes a crumb at all, or the trail stops at the list. */
  recordCrumbShown: boolean;
  /**
   * Whether L4/L5/L6 render as a second, inline trail under the page header.
   *
   * The alternative to stacking a tab bar per level: one path row that says
   * where you are inside the page, kept separate from the app bar's trail so
   * the two are never read as one chain.
   */
  deepInlineCrumb: boolean;
  /**
   * Whether a record page draws its own back control.
   *
   * `record-crumb.tsx` argues the trail IS the way out, and that a page with a
   * crumb above it does not need to draw a second one. That holds right up
   * until someone is reading a record rather than navigating to it: the trail
   * is 48px away at the top of the window, and the hand is down in the record.
   * A knob rather than a decision, because the duplication it re-introduces is
   * exactly what the crumb was meant to retire — so the two readings have to be
   * switchable side by side before either wins.
   *
   * Placed by the variant, not by this: D-B puts it in the panel's own header
   * row, D-D at the head of the meta strip, D-A in the page header's lead slot.
   * All three sit left of everything else, which is the side navigation lives
   * on.
   */
  recordBackButton: boolean;
  /**
   * WHERE that back control sits, once it is on.
   *
   * Three placements because the three are not the same argument. In the
   * trail it is navigation chrome, shared with every other page and always in
   * the same spot — the strongest case for consistency and the weakest for
   * reachability. In the page header it is the record's own row, beside the
   * record's own actions. Inline it is in the canvas, at the head of the first
   * column, which is where the reading hand already is and where HubSpot,
   * Attio and Close all put it.
   *
   * Added Sep 23 on Ashwin's ask. Until then "on" meant one placement chosen
   * by the variant, which made the knob a claim about the variant rather than
   * about the exit — and made it impossible to argue for the trail placement
   * at all, since no variant offered it.
   */
  recordBackPlace: RecordBackPlace;
  /**
   * Which header shape each page archetype draws. See header-variants.ts.
   *
   * One axis per archetype because the answer genuinely differs by page kind:
   * a table gives its title to the trail and loses nothing, a builder cannot
   * give up its publish row. Picking one writes the four knobs above, so the
   * variant and the knobs can never disagree.
   */
  listHeaderVariant: ListHeaderVariant;
  /** Whether a collection shows its saved-view tabs. */
  listShowViews: boolean;
  /** Whether a collection shows its filter controls. */
  listShowFilters: boolean;
  /** Which list toolbar every list page draws. See LIST_TOOLBARS. */
  listToolbar: ListToolbarVariant;
  /**
   * The HighRise centre canvas: everything below the breadcrumb row — page
   * header included — inside one white card with shadow/lg, scrolling inside
   * it. Off by default; builders keep their own layout.
   */
  pageCanvas: boolean;
  /** How the canvas marks its edge. See PAGE_CANVAS_EDGES. */
  pageCanvasEdge: PageCanvasEdge;
  /** What the canvas is filled with on tinted products. See CANVAS_BGS. */
  canvasBg: CanvasBg;
  /** Preview the canvas tint on every page, not only tinted products. */
  canvasTintAllPages: boolean;
  /** Under the tinted frame, whether the white sheet pads its content 16px. */
  canvasFramePadding: boolean;
  /**
   * Whether the canvas also holds the pages built from columns.
   *
   * The inbox, a contact record, Ask AI: surfaces that are already a row of
   * panes, each with its own edge. They were exempt outright — `useNoPageCanvas`
   * and `isInboxPlace` took them out of the canvas whatever the knob said — on
   * the argument that a card around a row of cards is a card holding cards.
   *
   * That is an argument, not a fact, and it was being made by the code rather
   * than being put on screen (Sep 30). On by default now, so the canvas is the
   * page shell everywhere and the exemption is the thing you switch on to see:
   * off, those pages run edge to edge exactly as they did, and every other page
   * is untouched either way.
   *
   * Only read while `pageCanvas` is on. There is no canvas to withhold from
   * them otherwise, which is why the panel disables this control rather than
   * offering a switch whose two settings look identical.
   */
  pageCanvasColumns: boolean;
  recordHeaderVariant: RecordHeaderVariant;
  /**
   * How a page with two views of one collection lets you change which.
   *
   * Calendars is the case: the week grid and the appointment table are the
   * same bookings drawn twice. `tabs` puts them in the page's tab strip,
   * where they read as two views of the page; `switcher` collapses them into
   * one segmented control in the control bar, where they read as a property
   * of the list — the way Opportunities switches board and table.
   *
   * Two answers to one question, and the difference is not cosmetic: a tab
   * strip claims the page has two halves, a switcher claims it has one
   * subject drawn two ways. Worth seeing side by side.
   */
  calendarViewSwitch: CalendarViewSwitch;
  /**
   * The builder's chrome, as two retain switches and a placement.
   *
   * Two axes rather than named shapes: whether the nav survives into the
   * builder, and whether the app bar does. `builderControls` only has anything
   * to say once the bar is gone — it is where the trail and the publish row go
   * when there is no bar to hold them — and `builderExit` only matters once the
   * sidebar is gone too, since a retained sidebar IS the way out.
   */
  builderKeepSidebar: boolean;
  builderKeepTopBar: boolean;
  builderControls: BuilderControls;
  builderExit: BuilderExit;
  /** What the workflow canvas draws inside whatever chrome is on. */
  builderCanvas: BuilderCanvas;
  /** Whether the promo banner survives into a builder. */
  builderKeepBanner: boolean;
  /** How the promo banner meets the window. See BANNER_EDGES. */
  bannerEdge: BannerEdge;
  /** Whether the plane shows between the nav and the canvas. See PLANE_SEAMS. */
  planeSeam: PlaneSeam;
  /** Which edges of the canvas the plane shows on. See CANVAS_BLEEDS. */
  canvasBleed: CanvasBleed;
  /** What custom code on the new nav does. See CUSTOM_CODE_MODES. */
  customCodeMode: CustomCodeMode;
  /** How "where your code runs" is drawn. See CODE_SCOPE_VIEWS. */
  codeScopeView: CodeScopeView;
  /** How dark the sub-account rail's surface is. See RAIL_SHADES. */
  railShade: RailShade;
  /** Whether the agency's mark sits on a plate. See AGENCY_PLATES. */
  agencyPlate: AgencyPlate;
  /** What order the rail puts its parts in. See RAIL_ARRANGEMENTS. */
  railArrangement: RailArrangement;
  /** Which marks tell the agency apart inside the run. See AGENCY_ROW_MARKS. */
  agencyRowRing: boolean;
  agencyRowWord: boolean;
  agencyRowDiamond: boolean;
  agencyRowSquare: boolean;
  /** How big the agency's own mark is drawn in the run. */
  agencyRowMarkSize: number;
  /** What marks the active tile when shut. See RAIL_ACTIVE_CHROMES. */
  railActiveChrome: RailActiveChrome;
  /** Where the account you are in sits. See RAIL_ACTIVE_SPOTS. */
  railActiveSpot: RailActiveSpot;
  /** Where an unpinned account you are in sits. See RAIL_GUEST_SPOTS. */
  railGuestSpot: RailGuestSpot;
  /** Whether the shut strip carries recents. See RAIL_SHUT_RECENTS. */
  railShutRecents: RailShutRecents;
  railRecentSearch: RailRecentSearch;
  /** How a multi-select add commits. See ADD_PICKER_COMMITS. */
  addPickerCommit: AddPickerCommit;
  /** What an empty category or row costs. See EMPTY_NAV_RULES. */
  emptyNavRule: EmptyNavRule;
  /** Whether the other accounts are behind a door. See RAIL_DIRECTORY_MODES. */
  railDirectoryMode: RailDirectoryMode;
  /** Which end of the rail the tools sit at. See RAIL_TOOL_SPOTS. */
  railToolSpot: RailToolSpot;
  /** How the agency bar hands its row back. See AGENCY_BAR_DISMISSALS. */
  agencyBarDismissal: AgencyBarDismissal;
  /** Whether the tools button keeps its word. See RAIL_TOOLS_CTAS. */
  railToolsCta: RailToolsCta;
  /** Which glyph the shut search row wears. See RAIL_SEARCH_GLYPHS. */
  railSearchGlyph: RailSearchGlyph;
  /** How the rail's search is drawn. See RAIL_SEARCH_FIELDS. */
  railSearchField: RailSearchField;
  /** How a pinned sub-account moves into the rail. See RAIL_PIN_MOTIONS. */
  railPinMotion: RailPinMotion;
  /** Where the rail offers account creation. See CREATE_ACCOUNT_SPOTS. */
  createAccountSpot: CreateAccountSpot;
  /**
   * Whether the create control survives the collapse.
   *
   * The row has always been open-only: at 56px it is a ⊕ at the foot of a
   * column of account marks, which reads as a forty-first account rather
   * than as an action. The sticky bar weakens that — it has a ground of its
   * own and sits on the rail's floor, so it is plainly furniture rather than
   * an entry — and an agency that works with the rail shut never sees the
   * control at all. See CREATE_ACCOUNT_SPOTS.
   */
  createAccountShut: boolean;
  /** Which glyph the icon-only tools button wears. See RAIL_MANAGE_GLYPHS. */
  railManageGlyph: RailManageGlyph;
  /** Whether the agency keeps its row in manage mode. See MANAGE_AGENCY_ROWS. */
  manageAgencyRow: ManageAgencyRow;
  /** What a rest has to land on for the names to open. See RAIL_HOVER_ZONES. */
  railHoverZone: RailHoverZone;
  /** How long that rest waits before the names open. See RAIL_HOVER_DELAYS. */
  railHoverDelay: RailHoverDelay;
  /** Hover or click to open the names. See RAIL_OPEN_ONS. */
  railOpenOn: RailOpenOn;
  /** Exact hover delay from the /rail-trigger slider; null uses `railHoverDelay`. */
  railHoverDelayMs: number | null;
  /** The delay only counts while the pointer is still (Dec 21, 2026). */
  railHoverRest: boolean;
  /** The shut rail's hover cue. See RAIL_HOVER_CUES. */
  railHoverCue: RailHoverCue;
  /** Clicking the active account's tile opens the rail (Dec 23, 2026). */
  railActiveClickOpens: boolean;
  /** The shut rail's dash turns into a search icon on hover (Dec 23, 2026). */
  railDashSearch: boolean;
  /** What of the sidebar Search fades meanwhile. See RAIL_DASH_FADES. */
  railDashFade: RailDashFade;
  /** Where hovering turns the dash into search. See RAIL_DASH_TRIGGERS. */
  railDashTrigger: RailDashTrigger;
  /** ⌘K lists matching sub-accounts to switch to (Dec 23, 2026). */
  cmdkSubAccounts: boolean;
  /** Whether the filled rail keeps its search glyph at 56px. */
  railCollapsedSearch: boolean;
  /** Whether the Manage button shares the field's row. See RAIL_TOOLS_LAYOUTS. */
  railToolsLayout: RailToolsLayout;
  /** How the tools row separates from the list. See RAIL_TOOLS_EDGES. */
  railToolsEdge: RailToolsEdge;
  /**
   * Whether each run of accounts is named in the rail.
   *
   * Two switches where there used to be one choice between a hairline and a
   * matched pair of headings (RAIL_GROUP_MARKS, retired Oct 15). The pair was
   * never really one question. PINNED earns its word: pinning is something a
   * person did on purpose, and a label is the confirmation that it took.
   * RECENT labels a list that already explains itself — the accounts you were
   * just in, in the order you were in them — and spends a row of chrome
   * telling people something they watched happen. Splitting the axis lets the
   * rail name the run that needs naming and keep quiet about the one that
   * does not, which the old pair could not express at all.
   *
   * Both default on, so the rail still opens on exactly what the retired
   * axis's own default drew and nobody's reading of the strip changes
   * underneath them. Ashwin, Oct 15.
   */
  railPinnedLabel: boolean;
  railRecentLabel: boolean;
  /** Whether rail tiles carry colour at rest. See RAIL_TILE_COLOURS. */
  railTileColour: RailTileColour;
  /** Where the agency goes while active, at the bottom. See ACTIVE_AGENCY_SPOTS. */
  activeAgencySpot: ActiveAgencySpot;
  /** How White Label answers the custom-code question. See WHITE_LABEL_APPROACHES. */
  whiteLabelApproach: WhiteLabelApproach;
  /** The whole-tab White label's layout. See WHITE_LABEL_LAYOUTS. */
  whiteLabelLayout: WhiteLabelLayout;
  /** Where the avatar menu's QR code opens. See QR_PLACEMENTS. */
  qrPlacement: QrPlacement;
  /** The QR dropdown's back arrow. */
  qrBackButton: boolean;
  /** The QR dropdown's close X. */
  qrCloseButton: boolean;
  /** Labels under the QR actions; off, icons only with a tooltip. */
  qrActionLabels: boolean;
  /** How the menu turns into the QR dropdown. See QR_TRANSITIONS. */
  qrTransition: QrTransition;
  /** Where the QR's actions sit. See QR_ACTIONS_SIDES. */
  qrActionsSide: QrActionsSide;
  /** How much room the canvas keeps around its content. See CANVAS_PADS. */
  canvasPad: CanvasPad;
  /** What the nav's top edge lines up with, on the plane. See PLANE_HEADS. */
  planeHead: PlaneHead;
  /**
   * Whether the builder's own chrome is rows, or islands over the canvas.
   *
   * `rows` is a band at the top and, where a builder has one, another at the
   * bottom: honest, predictable, and it costs the canvas its full width twice.
   * `floating` lifts the same controls into rounded islands ON the canvas —
   * the artifact's name top-left, the collaboration cluster top-right, the
   * tools bottom-centre, zoom bottom-left. Nothing is removed; the canvas
   * simply runs underneath, which is what makes a whiteboard feel like a
   * surface rather than a pane between two bars.
   *
   * The cost is that an island can sit on top of the work. That is the trade
   * worth looking at, and why this is an axis and not a decision.
   */
  builderChromeStyle: BuilderChromeStyle;
  /**
   * Whether a floating builder shows a tool palette at all.
   *
   * Off by default (Sep 23). The first cut copied ClickUp's whiteboard footer
   * onto a workflow canvas — cursor, hand, pen, colour, "Font" — on a surface
   * where nothing is drawn freehand, which is how an example becomes a claim.
   * The palette is worth having where a builder genuinely has drawing or
   * element tools; everywhere else it is furniture.
   */
  builderToolPalette: boolean;
  panelHeaderVariant: PanelHeaderVariant;
  deepHeaderVariant: DeepHeaderVariant;
  /*
   * `recordPageHeader` was here, and is now record variant D-A (Sep 23).
   *
   * "Does a record page need slot 05 at all" is still the question; it is just
   * asked by the picker that asks the other two answers, instead of by a lone
   * boolean underneath it that only meant anything under one of them.
   */
  /**
   * With no trail, whether the page's heading moves up into the 48px bar.
   *
   * Only reachable while `crumbShown` is false, and that dependency is the
   * whole idea rather than a guard bolted on: hiding the breadcrumb empties
   * the left half of the bar and leaves the page to name itself a band lower,
   * so the app pays 48px for a row of utilities and then pays again for a
   * title. Ashwin asked for this on Sep 23 — if the trail is gone, the bar has
   * room, and the title is the one thing that has to be somewhere.
   *
   * Off by default. Moving the heading up is a real trade, not a free win: the
   * bar is fixed and the page scrolls, so a title in the bar stops being the
   * top of the content and becomes chrome — which is right for a name and
   * wrong for a description, and that argument is exactly what this is here to
   * put on screen.
   */
  barPageHeading: boolean;
  /** At what scale the bar draws that heading. See BAR_HEADING_SCALES. */
  barHeadingScale: BarHeadingScale;
  /** How replacing my layout is confirmed. See LAYOUT_REPLACE_DIALOGS. */
  layoutReplaceDialog: LayoutReplaceDialog;
  /** How a multi-account sub-account person switches. See SUB_ACCOUNT_SWITCHERS. */
  subAccountSwitcher: SubAccountSwitcher;
  /** Where the New dot lands on a row that has one. See NEW_DOT_PLACEMENTS. */
  newDotPlacement: NewDotPlacement;
  /**
   * Whether the signed-in sub-account person belongs to more than one account.
   *
   * The switcher's precondition, and its own axis so the single-account case
   * stays demoable: with one account there is nothing to switch to, and BOTH
   * treatments have to disappear rather than offer a list of one.
   */
  userMultiAccount: boolean;
  /** Which colour control the edit card carries. See NAV_COLOUR_CONTROLS. */
  navColourControl: NavColourControl;
  /**
   * All products as a place of its own, reached from a standing row.
   *
   * This started as a second door to one panel, and two doors to one place was
   * the cost it was weighed against. On (Sep 9) it is no longer one place: the
   * panel splits along the seam that was already there. "View all" keeps what
   * you kept and where you have been; the directory keeps the catalogue,
   * walkable as L1 ▸ L2 ▸ L3 rather than listed flat, which is what makes it
   * answer "where does this live" instead of only "is it here".
   *
   * Off, the two halves live in one panel and the catalogue sits under Recent —
   * the arrangement this is being compared against.
   */
  productDirectoryRow: boolean;
  /** How the Recents panel arranges its two halves. See RECENTS_PANEL_LAYOUTS. */
  recentsPanelLayout: RecentsPanelLayout;
  /** Where the template feature's messages sit. See TEMPLATE_MESSAGE_PLACEMENTS. */
  templateMessagePlacement: TemplateMessagePlacement;
  /** What deleting a template does to the accounts on it. See TEMPLATE_DELETE_MODES. */
  templateDeleteMode: TemplateDeleteMode;
  /**
   * Whether a sub-account is told when its agency pushes a template update.
   *
   * Off. The person who sees that card did not make the change, cannot undo it,
   * and "Added 86 products" is the agency's authoring language rather than
   * anything they asked about. The agency manages the navigation; the client
   * uses it. On, the notice returns and follows the placement rule above.
   */
  templatePushNotice: boolean;
  /** How the templates menu is ordered. See TEMPLATE_MENU_SHAPES. */
  templateMenuShape: TemplateMenuShape;
  /** What the template list starts with. See TEMPLATE_SEEDS. */
  templateSeed: TemplateSeed;
  /** Where saving an arrangement lives. See TEMPLATE_SAVE_SHAPES. */
  templateSaveShape: TemplateSaveShape;
  /** Where library management lives. See TEMPLATE_ACTION_HOMES. */
  templateActionHome: TemplateActionHome;
  /** What a push does about a collision. See TEMPLATE_CONFLICTS. */
  templateConflict: TemplateConflict;
  /** Whether a layout can be held locally at all. See LAYOUT_MODELS. */
  layoutModel: LayoutModel;
  /**
   * Whether a SaaS plan can carry a template.
   *
   * Journey 4, and the only one of the five that reaches accounts nobody
   * selected: attach a template to a plan and every sub-account on it — and
   * every one added to it later — is on that template. On by default because a
   * plan is how agencies in SaaS mode actually provision, and because the
   * interesting half is what happens when an account LEAVES: nothing. A layout
   * arriving through a plan is indistinguishable afterwards from one applied by
   * hand, which is what keeps "exactly one thing" true.
   *
   * Off hides the plan column and the attach control, for reviewing the rest of
   * the model without the layer SaaS agencies alone care about.
   */
  templateSaasPlans: boolean;
  /**
   * Whether a template says which rows arrived after it was saved.
   *
   * A product added to the catalogue lands in every template at the position it
   * holds in the default, because the alternative is a template that silently
   * never shows a new product. That is the right behaviour and the wrong
   * silence: the agency chose this arrangement and something has been inserted
   * into it. On, the template's row carries a count and the nav marks the
   * arrivals, so the agency can look once and decide. Off, they simply appear.
   */
  templateNewProductMark: boolean;
  /**
   * Whether a template change can be taken back from the receipt.
   *
   * Off by default, and deliberately: every destructive move in this model is
   * already behind a dialog that names a count, and an undo standing behind the
   * dialog invites the dialog to be skimmed. On, applying and updating both
   * leave an undo on the receipt — worth seeing, because the argument for it is
   * that a count read too fast is exactly the case undo exists for.
   */
  templateUndo: boolean;
  /**
   * Whether the fleet starts out spread across a template each.
   *
   * Off, every sub-account starts on the HighLevel default and the list is one
   * row long — the honest zero state, and the one that makes "save as new
   * template" the obvious first move.
   *
   * On, each sub-account that ships with an arrangement of its own becomes a
   * named template holding exactly it, with that one account on it. This is the
   * proliferation the model implies, made visible: an agency that has tuned
   * thirty navs individually has thirty templates, and the question of what the
   * list looks like at that size is one you can only answer by looking at it.
   */
  templateAccountSpread: boolean;
  /**
   * Whether the edit card names the template being edited.
   *
   * On by default. "Editing template" says what KIND of thing is in front of
   * you and not which one — and under `one-template` that is the only question
   * worth answering before a keystroke lands, because the same gesture on the
   * default and on a shared template have very different consequences. A
   * reorder on Dental practice is about to move six navs; the card is the last
   * place that fact is free to state.
   *
   * Off for looking at the card without it: it costs a second line in a 256px
   * box that has run out of room twice already, and the argument for spending
   * that line is one you can only judge by seeing the card both ways.
   */
  editCardTemplateName: boolean;
  /** How the save dialog draws its two answers. See TEMPLATE_SAVE_LAYOUTS. */
  templateSaveLayout: TemplateSaveLayout;
  /**
   * Whether the Editing nav card offers the layout switch.
   *
   * The same question as `navSwitchInEditCard` and just as contested: showing an
   * admin the shipped sidebar is a support tool, and putting it inside a
   * restructuring mode is a claim that it belongs to editing. Off, the menu keeps
   * only its template rows and the default layout is unreachable from the nav —
   * which is worth being able to see, because it is what the product would look
   * like if this idea were cut.
   */
  layoutSwitchInEditCard: boolean;
  /**
   * Light or dark for the legacy nav, kept apart from `navTheme`.
   *
   * Its own setting rather than the shared one because the two navs are being
   * compared, not swapped: forcing `navTheme` dark on the way into the old nav
   * would leave the new nav dark on the way out, silently changing the thing
   * under review as a side effect of looking at the alternative.
   *
   * Dark by default, which is how production ships it.
   */
  legacyNavTheme: SurfaceTheme;
  /**
   * Whether a page's tabs ALSO appear as nested rows in the nav.
   *
   * The proposed IA marks a lot of nodes as tabs — saved lists, statuses,
   * settings sections — on the argument that a view is not a place. That is a
   * claim worth testing rather than asserting, so this flips it: on, every tab
   * is a nav row and a page with its own breadcrumb, which is roughly what the
   * app does today; off, tabs live only on the page they belong to.
   *
   * A review axis, so it is platform-wide and deliberately out of AccountTheme —
   * the point is to compare the two answers, not to ship one per tenant.
   */
  tabsInNav: boolean;
  /** How the nav's bands are named and whether they fold. See NAV_SECTIONS. */
  navSections: NavSections;
  /** The account rail's tile shape, agency plate and mark included. */
  railTileShape: RailTileShape;
  /** The open rail's row corners. See RAIL_EXPANDED_SHAPES. */
  railExpandedShape: RailExpandedShape;
  /** Whether the rail carries recents beside its curated set. See RAIL_RECENTS. */
  railRecents: RailRecents;
  /** Where the rail's directory button sits. See RAIL_DIRECTORY_SPOTS. */
  railDirectorySpot: RailDirectorySpot;
  /** How edit mode marks the nav. See EDIT_TREATMENTS. */
  editTreatment: EditTreatment;
  /** How a row says its label is renameable. See RENAME_AFFORDANCES. */
  renameAffordance: RenameAffordance;
  /** Whether size marks the active account. See RAIL_SIZINGS. */
  railSizing: RailSizing;
  /**
   * The bar at the strip's outer edge beside the active tile.
   *
   * Off by default (Aug 28). With the active tile now larger AND filled, the
   * bar was a third answer to a question already answered twice — and it is the
   * only one of the three that lives outside the tile, so it read as a piece of
   * chrome belonging to the rail rather than as a property of the account.
   */
  railActiveBar: boolean;
  /**
   * macOS-Dock magnification on the account rail.
   *
   * Kept separate from `railSizing` because they answer different questions —
   * one is how the rail marks state at rest, the other is what it does under
   * the pointer — and either is defensible without the other. Together they
   * are the whole proposal: shrink the tiles, then hand the size back to
   * whoever points at one.
   */
  railMagnify: boolean;
  /** Whether a magnified tile stays inside its row. See RAIL_ZOOM_FITS. */
  railZoomFit: RailZoomFit;
  /** Whether the app bar sits on the plane or inside the canvas. See PAGE_SHELLS. */
  pageShell: PageShell;
}

/**
 * Rendered by the server and used as the client provider's initial state, so
 * the two agree on first paint and hydration stays clean.
 */
/**
 * Which axes are no longer at the design's measured values.
 *
 * Computed over DEFAULT_THEME's own keys rather than from a list the panel
 * keeps by hand, and that is the whole point of it. The panel used to decide
 * "is anything retuned" by adding up three hand-written sums — theme, search
 * and the edit card — and Nav structure was not one of them. So none of the
 * sixty-odd axes in that section could mark the panel retuned, which meant
 * the badge read "Matching the design" over a visibly different nav AND the
 * global Reset stayed disabled: hide the account rail and the one control
 * that puts it back was greyed out, because the panel did not believe
 * anything had changed. Ashwin, Oct 15.
 *
 * Every value in DEFAULT_THEME is a primitive, so `Object.is` is the whole
 * comparison. Keyed off the defaults rather than the state so a key the
 * state happens to carry and the design does not is ignored rather than
 * counted forever.
 */
export function changedThemeKeys(state: ThemeState): (keyof ThemeState)[] {
  return (Object.keys(DEFAULT_THEME) as (keyof ThemeState)[]).filter(
    (k) => !Object.is(state[k], DEFAULT_THEME[k]),
  );
}

/**
 * The axes the Nav structure section owns, for its own changed badge.
 *
 * Listed rather than derived: "every key starting with rail" would be a rule
 * that silently adopts the next axis someone names `railSomething` and
 * silently drops one they do not. This is the section's own destructuring,
 * which is the only honest definition of what it renders.
 */
export const NAV_STRUCTURE_KEYS = [
  "l2ClickAction",
  "tabsInNav",
  "navSections",
  "layoutModel",
  "railTileShape",
  "railExpandedShape",
  "railRecents",
  "railDirectorySpot",
  "railAvatars",
  "railShade",
  "agencyPlate",
  "railArrangement",
  "agencyRowRing",
  "agencyRowWord",
  "agencyRowDiamond",
  "agencyRowSquare",
  "agencyRowMarkSize",
  "manageAgencyRow",
  "railHoverZone",
  "railHoverDelay",
  "railToolsLayout",
  "railCollapsedSearch",
  "createAccountShut",
  "railHideButton",
  "agencyRoute",
  "railActiveSpot",
  "railGuestSpot",
  "railShutRecents",
  "railRecentSearch",
  "addPickerCommit",
  "emptyNavRule",
  "railDirectoryMode",
  "railToolSpot",
  "agencyBarDismissal",
  "railToolsCta",
  "railSearchGlyph",
  "createAccountSpot",
  "railManageGlyph",
  "railToolsEdge",
  "railPinnedLabel",
  "railRecentLabel",
  "railTileColour",
  "activeAgencySpot",
  "railTileAlign",
  "railHover",
  "directoryPlacement",
  "railFillMorph",
  "railFillRest",
  "railFillAgency",
  "railHoldInset",
  "collapsedRail",
  "railZoomFit",
  "editTreatment",
  "renameAffordance",
  "railSizing",
  "railActiveBar",
  "railMagnify",
  "userMultiAccount",
  "subAccountSwitcher",
  "headerAgencyMark",
  "agencyWordmark",
  "agencyPlateAlign",
  "collapseSpot",
  "agencyEntry",
  "workspaceGlyph",
  "selectSpot",
  "selectLabel",
  "selectStrip",
  "directoryName",
  "navIdentityAlign",
  "agencyPlateSize",
  "agencyPlateName",
  "navLeftInset",
  "workspaceChevron",
  "subAccountNavMark",
  "scopeModel",
] as const satisfies readonly (keyof ThemeState)[];

export const DEFAULT_THEME: ThemeState = {
  // Account logo colour by default: every sub-account already carries a brand
  // swatch (`logo.from`), and black stays one click away if they want quiet.
  accent: "highrise",
  tint: "off",
  darkMode: false,
  appTheme: "light",
  navTheme: "light",
  // Navy. The neutral is one click away for the comparison.
  navDarkTone: "navy",
  headerTheme: "light",
  searchMode: "spotlight",
  searchTheme: "light",
  // No caption by default. The dock is five icons the user chose and put there,
  // so it is the one row where recognition is already solved; the tooltip covers
  // the rest. `center` and `under` stay one click away for the comparison.
  dockLabel: "none",
  dockPosition: "top",
  /*
   * The app bar.
   *
   * Khoi's Aug 10 review put it on the nav's bottom edge, to clear the cluster
   * of icons that the header, the pill and the favourites capsule made of the
   * nav's top. The bar answers that objection better: the pill is out of the
   * nav altogether, so there is no cluster to break up — and it is the one
   * placement that survives the nav collapsing, since the bar never does.
   *
   * Both nav placements stay one click away for the comparison.
   *
   * Dec 15, 2026: search stays in the sidebar, under the logo. Only the Ask AI
   * button lives in the top bar (proto askAiOpen decides how it behaves while
   * the chat is open).
   */
  entryLayout: "top",
  /*
   * Two controls, not one (Oct 5). The merged pill is the more interesting
   * claim and it is still one click away; what settled it is that the claim
   * is not yet true of the BEHAVIOUR — the orb opens the assistant and the
   * rest of the pill searches — so shipping the merged shape as the default
   * would have the prototype asserting something the prototype does not do.
   * See ENTRY_PAIRS.
   */
  entryPair: "separate",
  /*
   * Two panes (Oct 5). The pairing is the arrangement that reads as two
   * surfaces of equal standing rather than one making room for the other,
   * which is what docking an assistant is supposed to look like. The other
   * two stay for the comparison. See AI_DOCK_TOPS.
   */
  aiDockTop: "pane",
  /*
   * The whole window (Oct 5). `show` was the default for one turn and the
   * two-pane dock is what unseated it: that arrangement already gives the
   * assistant a pane of its own beside the product, so a full screen that
   * also keeps the nav and the bar is the same idea at a different width,
   * and the mode stops being worth a control. Expanding is now the move
   * that leaves the product behind — the one thing the dock cannot do.
   */
  aiFullChrome: "hide",
  aiFloating: AI_FLOATING_DEFAULT,
  switchyardTry: "preview",
  railViewAll: "grid",
  recentsHeadingGlyph: false,
  previewBanner: PREVIEW_BANNER_DEFAULT,
  impersonationBannerColor: "ink",
  navTourLayouts: "enter",
  navTourSpotlight: "off",
  navTourStyle: "card",
  navTourTheme: "light",
  navTourHandsOn: "show",
  navTourMedia: "pick",
  navTourMediaPosition: "top",
  /*
   * Clips only where the gesture is easier shown than described: the search,
   * and applying a layout to many. Ashwin, Nov 19.
   *
   * Was "gs-all-products" until Nov 24, when that step went with Recents —
   * leaving the Get started flow with a clip on none of its steps. The
   * search step is what took its place in the flow, and public/tour/gs-find
   * .mp4 is the clip of that gesture; "ask-ai" has one too, for anyone who
   * wants the panel shown rather than described.
   *
   * Nov 25: "gs-find" is off too, at Ashwin's ask — the search step reads
   * fine as text. Get started is text only; its clips stay on offer per step.
   */
  navTourClipSteps: ["ed-layouts", "accounts-layouts"],
  navTourRestart: "off",
  promoGate: "afterOnboarding",
  navTourWatch: "on",
  navTourWatchSpot: "footer",
  navTourWatchStyle: "gray",
  navTourWatchCut: "highlights",
  navTourSearchOpen: true,
  navTourProductsOpen: true,
  navTourAskAiOpen: true,
  navTourMotion: "fade",
  navTourHighlight: "gray",
  navTourHighlightScope: "icons",
  navTourApplySteps: "one",
  navTourLength: "short",
  navTourStartFlow: "getStarted",
  navTourLearnIcon: "compass",
  navTourLearnOpens: "replay",
  // Stronger by default, so the card reads as its own layer. Ashwin, Nov 17.
  navTourShadow: "strong",
  navTourBorder: "original",
  // The tip reaches into the target rather than grazing it. Ashwin, Nov 17.
  navTourArrowGap: "overlap",
  navTourLearnRow: true,
  navTourInEdit: false,
  navFeaturedSlot: "off",
  navFeaturedListRows: "each",
  navPromoPlacement: "locked",
  navPromoCampaign: "blackFriday",
  navPromoFit: "canvas",
  // Variant 1 of the 2 for review. Ashwin, Nov 19.
  navPromoIcon: "emojiTada",
  navPromoIconTint: "none",
  navPromoTagLabel: "offer",
  navPromoTagColor: "yellowSoft",
  navFeaturedFloatSide: "right",
  navFeaturedFloatCycle: "under",
  navFeaturedMediaKind: "video",
  navFeaturedLabel: "nameNew",
  navFeaturedCount: "3",
  // Carousel, not the deck (Ashwin, Nov 25). The deck's stack says "there are
  // more of these" with the cards themselves; the carousel says it with the
  // dots and spends the whole width on ONE product. See NAV_FEATURED_MULTIS.
  navFeaturedMulti: "carousel",
  navFeaturedLead: "creator",
  navFeaturedExplainer: "full",
  navFeaturedPin: "pulse",
  navFeaturedPinSpot: "header",
  navFeaturedPinHeaderStyle: "button",
  // An ordinary L2 item with a New badge, not a card. Ashwin, Nov 17.
  navFeaturedPromo: "row",
  navFeaturedAgency: "hl",
  navAskAiHome: "bar",
  navSettingsSpot: "list",
  navFeaturedCycle: "below",
  navFeaturedViewAll: false,
  navFeaturedAiCarousel: false,
  navFeaturedViewAllLabel: "allProducts",
  navFeaturedDetail: "l2",
  navFeaturedClose: "off",
  navFeaturedOpens: "flyout",
  navFootSticky: "sticky",
  navFootShadow: "off",
  navEditSpot: "below",
  navFeaturedPromoBg: "off",
  navFeaturedMedia: "icon",
  /*
   * On hover, as of Oct 6.
   *
   * The argument against was that the nav looks flat until you touch it, and
   * the row states are what answered it: with an edge and a lift on the
   * selected row, the column no longer needs a glyph on every line to have
   * shape. What is left is ten chevrons saying the same thing, and the one
   * that matters is the one under the pointer.
   */
  navChevron: "hover",
  /*
   * Gray 700 (Oct 6). 900 made the nav the darkest thing on screen — every
   * row as emphatic as every other, competing with the page for first read
   * — and it left the marked row nothing to be darker THAN. A step back is
   * what lets the selected row's pinned 900 do the marking, which is the
   * same move the account rail already makes. See NAV_INKS.
   */
  navInk: "700",
  navSelectedWeight: "medium",
  navSelectedIcon: NAV_SELECTED_ICON_DEFAULT,
  attachTemplateInUse: true,
  /*
   * Back to the pill, same day.
   *
   * The 8px argument was that a split entry's search half is just a field,
   * so it should be shaped like one. True as far as it goes, and it loses
   * to what the pair actually looks like: both halves are 32px and sit
   * against each other, and at 8px they read as two slabs of a segmented
   * control rather than as a field and a button. The full radius is what
   * keeps them separate objects. See ENTRY_RADII and ENTRY_PAIRS.
   */
  entryRadius: "sm",
  quickActionSpot: "search",
  quickActionsOffered: QUICK_ACTIONS_OFFERED_DEFAULT,
  searchBorder: "gray200",
  askRadius: "pill",
  editRadius: "pill",
  editAlways: EDIT_ALWAYS_DEFAULT,
  headerEntrySide: "right",
  /*
   * The avatar menu, which is where production puts it.
   *
   * The bar is the louder answer and it is one click away, but with search now
   * standing up there too the utility run is carrying the pill, five glyphs and
   * the avatar — and two more for the companion apps turns a row of things this
   * account DOES into a row that also advertises. The menu is the conventional
   * home for it; whether that is too quiet is exactly what the axis is for.
   */
  // One row that opens the pair, per the Sep 8 direction. See
  // GET_APP_PLACEMENTS for what the other three cost.
  /*
    The avatar menu, which is where production puts it — Ashwin, Oct 21.

    The sidebar flyout was the default while the question was "what does this
    offer cost the nav", and the answer it gave was one L1 row. The menu
    answers it with none: the apps are an errand you run once, and the avatar
    menu is the drawer every product keeps its once-a-year errands in. The
    rows carry the panel's own names and tags there — see GET_APP_ROW_BADGES
    — so moving the offer does not rename it.
  */
  getAppPlacement: "menu",
  l3Arrange: L3_ARRANGE_DEFAULT,
  // Nested, so nobody has to classify what they want before looking for it.
  addMenuShape: "deep",
  agencySearch: AGENCY_SEARCH_DEFAULT,
  agencyRecentTab: false,
  pinLimit: 10,
  panelPinnedTab: false,
  pinPeek: false,
  panelPinnedSection: false,
  // All products row by default (Dec 14).
  emptyPins: "leftLabel",
  barSubMark: "initials",
  barSwapHover: "nav",
  pinHeadingIconAlways: false,
  agencyNavMark: AGENCY_NAV_MARK_DEFAULT,
  subAccountNavMark: SUB_ACCOUNT_NAV_MARK_DEFAULT,
  headerAgencyMark: HEADER_AGENCY_PLATE_DEFAULT ? "above" : "off",
  agencyWordmark: "default",
  agencyPlateAlign: "left",
  navIdentityAlign: "left",
  agencyPlateSize: AGENCY_PLATE_SIZE_DEFAULT,
  agencyPlateName: AGENCY_PLATE_NAME_DEFAULT,
  navLeftInset: NAV_LEFT_INSET_DEFAULT,
  // Beside the breadcrumb, expanded and collapsed (Dec 15).
  collapseSpot: "breadcrumb",
  agencyEntry: "card",
  workspaceGlyph: "chevrons",
  selectSpot: "header",
  /*
    "Edit" — Ashwin, Oct 15.

    `manage` is still on the dial; the word just moved to the heading above
    the button, where it names the surface, and the button went back to
    naming the mode it enters. Two controls an inch apart both saying
    "manage" was the thing to avoid.
  */
  selectLabel: "edit",
  directoryName: "all",
  addProductStyle: "dashed",
  addProductSpot: "list",
  selectStrip: "count",
  workspaceChevron: "always",
  navOnPlane: NAV_ON_PLANE_DEFAULT,
  navRowRing: NAV_ROW_RING_DEFAULT,
  navRowShadow: NAV_ROW_SHADOW_DEFAULT,
  /*
   * The light treatment, until one of the dark five wins the argument. It is
   * the one every other decision on this nav was made against.
   */
  navSelectedFill: "default",
  // 272 / 360, which every spacing decision in this prototype was made inside.
  /*
   * 264 / 264 since Oct 6 — the even pair, where the panel is the column's
   * width rather than half again as wide. Chosen after looking at all three:
   * see NAV_WIDTH_SETS. The L2 gives up 96px against the shipped pair, which
   * is the cost to keep watching.
   */
  navWidthSet: "even",
  navWidthL1: NAV_WIDTH_L1_DEFAULT,
  navWidthL2: NAV_WIDTH_L2_DEFAULT,
  editWidthFull: EDIT_WIDTH_FULL_DEFAULT,
  railAccountsDoor: RAIL_ACCOUNTS_DOOR_DEFAULT,
  accountRowMeta: ACCOUNT_ROW_META_DEFAULT,
  /*
   * Back on Oct 5, and ✕ again on Oct 6 — because the default placement moved
   * underneath it.
   *
   * The arrow was right while the directory filled the SIDEBAR: a ✕ on a full
   * left column reads as closing the nav rather than leaving a list. The
   * default is now the filled rail, which is a narrower claim — the strip
   * stays a strip, the directory is what is in it for a moment, and it goes
   * back to showing names when you are done. ✕ is the word for dismissing
   * something that was put there; ◀ promises a place you came from, and under
   * this arrangement there is barely one. One click either way.
   */
  directoryExit: "close",
  /*
   * The declared token, until one of the fourteen wins the argument. A
   * prototype that opens on a hand-picked grey is a prototype that has already
   * answered the question it was built to ask.
   */
  planeGround: "default",
  pinnedRowEdit: PINNED_ROW_EDIT_DEFAULT,
  pinnedShortcuts: PINNED_SHORTCUTS_DEFAULT,
  flyoutShadow: FLYOUT_SHADOW_DEFAULT,
  bannerEdge: "flush",
  planeSeam: "flush",
  canvasBleed: "corner",
  customCodeMode: "inherit",
  codeScopeView: "header",
  railShade: "white",
  agencyPlate: "full",
  /*
    The agency is the first of the pinned run, not furniture above it.

    Ashwin, Oct 15. It keeps the top slot and the single uninterrupted column
    at once: the agency reads as the pin you cannot remove rather than as a
    plate with its own rules, and the strip below it is one list all the way
    down. The seam between it and the first real pin is then carried entirely
    by the row marks — which is why the text and the diamond are on by
    default. See AGENCY_ROW_MARKS.
  */
  railArrangement: "agencyHeadsPinned",
  manageAgencyRow: "hidden",
  railHoverZone: "column",
  // 500 ms by default (Dec 23, 2026), Khoi's pick from /rail-trigger.
  railHoverDelay: "500",
  railOpenOn: "hover",
  railHoverDelayMs: null,
  railHoverRest: false,
  railHoverCue: "none",
  // Sub-account rail discoverability call (Dec 23, 2026): all 3 on. Ashwin.
  railActiveClickOpens: true,
  railDashSearch: true,
  railDashFade: "contents",
  railDashTrigger: "rail",
  cmdkSubAccounts: true,
  /*
    Off: shut, the filled rail is a column of account marks and nothing
    else. The glyph read as a twelfth account rather than as a tool — a
    32px thing in the one column the eye has learned holds accounts — and
    opening the rail already produces the field. Ashwin, Oct 15.
  */
  railCollapsedSearch: false,
  /*
    Off: shut, the strip is a column of accounts and only accounts, which is
    what makes a mark in it scannable. The control is one hover away.
  */
  createAccountShut: false,
  /*
    Two rows. The bar says which list this is, and the field survives manage
    mode — so narrowing forty accounts to four and then ticking them is one
    errand rather than two. Ashwin, Oct 15.
  */
  railToolsLayout: "stacked",
  /*
    Diamond and squared mark, no word. Ashwin, Oct 15.

    Two marks rather than a label, and they divide the work between the
    rail's two widths: the square is a property of the TILE, so it is the
    one that survives the 56px strip where neither of the others is drawn,
    and the diamond lands in the pin column once the names are out. Between
    them the agency is placeable at either width without the strip ever
    spending a word on it — which matters more under `agencyHeadsPinned`,
    now the default, where the row heads a column of names and "AGENCY" set
    in caps beside one of them was the loudest thing in the rail.

    The word and the ring stay on the dial. The word is still the only one
    of the four that needs no teaching, and is the right answer if two
    marks turn out to be too quiet to find.
  */
  agencyRowRing: false,
  agencyRowWord: false,
  /*
    The square alone — Ashwin, Oct 16.

    The diamond came off once the square proved it could carry the row by
    itself: shape is the one channel the ACTIVE row does not use, so a
    squared mark among round ones is unambiguous without a second mark
    in the trailing slot saying the same thing again. All three stay on
    the dial.
  */
  agencyRowDiamond: false,
  agencyRowSquare: true,
  agencyRowMarkSize: AGENCY_ROW_MARK_SIZE_DEFAULT,
  railActiveChrome: "paint",
  railActiveSpot: "inPlace",
  railGuestSpot: "tail",
  /*
    The shut strip is the pinned run and nothing else — Ashwin, Oct 21.

    It shipped `on` for a day, which put the five recents under the ten pins
    at 56px: fifteen marks, ten of which you chose and five of which the
    session chose for you, told apart by nothing a glance can read. A strip
    of initials only works if position means something, and the lower third
    was re-sorting itself every time you switched.

    `off` leaves exactly two kinds of mark in the column: an account you
    pinned, and the account you are in. The second only appears when it is
    not already one of the first — see RAIL_GUEST_SPOTS — so the strip is
    ten tiles, or eleven when you are somewhere you have not kept.

    The axis stays on the dial; the reach it buys is real and one click away.
  */
  railShutRecents: "off",
  railRecentSearch: "arrow",
  addPickerCommit: "footer",
  emptyNavRule: "allow",
  /*
    The directory IS the rail, rather than a door to one.

    Ashwin, Oct 15. Resting on the strip flows every remaining account in
    underneath, so the gesture that widens the rail is also the one that
    fills it — no panel, no second surface over the nav. The cost is real and
    is what the tools row answers: at forty accounts the open rail is a
    scrolling column, so the search and Manage are sticky rather than first.
    See RAIL_DIRECTORY_MODES.
  */
  railDirectoryMode: "inline",
  /*
    Below the agency — Ashwin, Oct 16.

    The field sits where the list begins rather than at an edge of it: one
    sticky row under the agency, holding its place while forty accounts
    scroll past, with the shut strip showing a rule in the same slot so
    nothing moves when the rail opens. The bottom bar is still the cheapest
    in pixels and stays on the dial; this one puts the search where the
    eye already is.
  */
  railToolSpot: "underAgency",
  agencyBarDismissal: "cancel",
  /*
    The glyph, not the word — Ashwin, Oct 16.

    This is the one row where the field and the button genuinely compete:
    they share a line that is also under an agency row and above forty
    accounts. Sliders gives the field most of the 300px back. "The word"
    stays on the dial, since a control nobody can name until they press it
    is a real cost and worth being able to see.
  */
  railToolsCta: "icon",
  /*
    A divider — Ashwin, Oct 16.

    Back to the rule, and this is where the axis settles. The four glyphs
    all try to say "you can search here" inside 56px, and at that width a
    mark the reader cannot act on is a mark that has to be decoded — a
    second small symbol in a strip whose whole job is to carry account
    avatars and nothing else.

    The rule says less and costs nothing to read. It separates the agency
    from the accounts, which is the only distinction the shut strip
    actually needs to draw, and it leaves the search where it is already
    discoverable: in the open rail, where the field is a field.

    The glyphs stay on the dial. "Lines and a glass" is the strongest of
    them if the shut rail ever has to teach its own search.
  */
  railSearchGlyph: "divider",
  railSearchField: "box",
  /*
    The arrival, not the slide. See RAIL_PIN_MOTIONS — Ashwin asked for this
    one on Oct 27, on the grounds that pinning is a change of KIND and the
    row should land in its new run rather than crawl up to it.
  */
  railPinMotion: "recents",
  createAccountSpot: "sticky",
  /*
    The list with ticks — Ashwin, Oct 16.

    It names what the mode actually puts on screen rather than an
    abstraction of it: press this and checkboxes appear down the column,
    which is exactly what the glyph shows. The three alternatives all
    describe the mode from one remove — sliders and a gear say "adjust",
    which could mean anything, and a pencil says "edit", which is the half
    of the mode that is NOT the ticking.
  */
  railManageGlyph: "checks",
  railToolsEdge: "shadow",
  railPinnedLabel: true,
  railRecentLabel: true,
  railTileColour: "active-only",
  activeAgencySpot: "stay",
  /*
   * The whole tab, Oct 28. It is the proposal rather than the record of
   * production: two navigations with their own code, each editor committing
   * on its own, and the tab laid out like every other settings tab. The
   * other four stay on the dial as the comparison.
   */
  whiteLabelApproach: "idealAll",
  whiteLabelLayout: "cards",
  qrPlacement: "dropdown",
  qrBackButton: true,
  qrCloseButton: false,
  qrActionLabels: false,
  qrTransition: "blendSlide",
  qrActionsSide: "below",
  canvasPad: "roomy",
  planeHead: "bar",
  flyoutShape: "docked",
  flyoutCardBorder: FLYOUT_CARD_BORDER_DEFAULT,
  directoryFlush: DIRECTORY_FLUSH_DEFAULT,
  pinnedShortcutEdit: PINNED_SHORTCUT_EDIT_DEFAULT,
  // Both back to the plain answer (Sep 10). The indented list and the
  // click-every-time trigger are what the nav shipped with, so they are what a
  // review should open on; the dropdown and the sticky swap are the proposals,
  // and a proposal that is already the default is not being compared to
  // anything. Click also stands on Khoi's Aug 11 note — "maybe the L2 doesn't
  // get exposed until the user actually clicks" — with the hover variants, and
  // their dwell, one toggle away.
  l3Disclosure: "inline",
  flyoutTrigger: "click",
  /*
   * On, and the whole trail (Sep 10).
   *
   * "Where am I" is a question the nav is asked all day and the breadcrumb was
   * answering alone. The trail rather than the leaf because the leaf is
   * invisible whenever its row lives behind a shut panel, which is most of the
   * time — a mark you cannot see is the same as no mark for the case it was
   * added for. Off and leaf are both one click away in the panel.
   */
  selectedState: "ends",
  // The fill: the one treatment that survives a row also being hovered, now
  // that the selected grey is a real step off the hover grey.
  selectedMark: "fill",
  // Opening the page too. A first click that lands nowhere is the thing this
  // answers; "Expands only" is the original, one click away for the comparison.
  l2ClickAction: "open-first",
  // Merged, per the Aug 28 walkthrough: one list with pins at its top and no
  // separate pinned bar. The other three arrangements stay one click away.
  recentsMode: "merged",
  /*
   * Recents gone, pins in its place (Ashwin, Nov 24). The prototype now opens
   * on the arrangement being proposed rather than on the one it replaces —
   * `nav` is one click away for the comparison, which is the right way round
   * once a direction has been chosen. See RECENTS_REACHES.
   */
  recentsReach: "none",
  /*
   * The merge's defaults are the recommendation, not a neutral position: the
   * capsule goes, the block never folds, pins wear a glyph and a rule, rows
   * carry their breadcrumb, and a new pin stays where the row already was.
   * Every one of them is one click from its alternatives.
   */
  mergedPinScope: "capsule-off",
  mergedPinMark: "glyph",
  // Hard cap and "Recents" settled on Aug 28: the block holds a fixed number of
  // rows rather than growing, and it is named after what is actually in it.
  mergedOverflow: "cap",
  /*
   * The name alone (Aug 28). The breadcrumb under every row roughly doubled the
   * block's height to answer a question the labels mostly answer themselves —
   * and it is the pinned L3s with colliding names that need it, which the
   * qualified label ("Opportunities › Settings") now handles on its own. The
   * second line is one click away for the cases it does not.
   */
  mergedRowDetail: "name",
  // Stored order: a new pin stays where the row already was instead of jumping
  // to the top. See MERGED_PIN_ORDERS.
  mergedPinOrder: "arranged",
  mergedHeading: "recents",
  /*
   * Starter pins (Contacts, Calendars, Conversations), back at Ashwin's ask
   * (Nov 25). It pairs with `recentsReach: "none"`: the column opens with a
   * Pinned block instead of empty. See NAV_RECENTS_STARTS.
   */
  navRecentsStart: "starter",
  /*
   * Off in the merged panel.
   *
   * The panel is a pin list plus a bounded history — a set you already know,
   * short enough to read. A field over it promises a corpus it does not hold:
   * the thing you would type a product name into is the catalogue, which is a
   * different panel one section down. Better to have no field than one whose
   * scope you have to learn.
   *
   * The axis stays, so "on" is one click away in the prototype controls.
   */
  mergedPanelSearch: false,
  // Places, so Recent accounts keeps the block it has earned.
  mergedAgencyRecents: "places",
  /*
   * Five, three, two. Five is what the screenshot shows and about what a nav can
   * spend on history before the product list starts below the fold; three pins
   * is the point past which a pinned run stops reading as "a few favourites";
   * two recents is the floor below which the block stops being Recents at all
   * and quietly becomes a pinned bar with a history glyph on it.
   */
  mergedVisibleRows: 5,
  /*
   * Five and zero (Aug 28), which is the pin limit and no reserved recents.
   *
   * The pair used to be 3 and 2, holding two history rows back from a pinned
   * run that could grow forever. With pinning capped at five — see PIN_LIMIT —
   * the run cannot crowd anything out that the cap does not already allow: pin
   * all five and the block is your five, pin fewer and the rest is history.
   * Reserving a floor on top of that would mean hiding a pin you set to make
   * room for a page you happened to open.
   */
  mergedPinCap: 5,
  mergedRecentFloor: 0,
  mergedExpandedRows: 12,
  autoCollapse: true,
  // Activated accounts don't see the setup guide; Brightpath (the trial
  // account) carries it as a per-account override.
  launchpad: false,
  launchpadOffered: LAUNCHPAD_OFFERED_DEFAULT,
  launchpadEditSwitch: LAUNCHPAD_EDIT_SWITCH_DEFAULT,
  /*
   * The row, under the promos, with a ring and a tally. Ashwin, Nov 25.
   *
   * The card was the default for as long as the argument was "a new account
   * needs the meter". The row is the answer to the other half of that: a row
   * is what every other destination in this nav costs, and the setup guide
   * earning more than a row has to be argued for rather than assumed.
   *
   * `promos` rather than `top`, which is launchpadDefaultPosition's call — at
   * the top it is still the most expensive row the nav has, and under the
   * promos it reads as the account's own business.
   *
   * `ringCount` because the row gives up the card's bar and this is the
   * nearest thing to it: the ring is the glance and the tally is the fact. It
   * is also the pair that has to earn its place — three objects after a
   * one-word label — which is exactly why it should be the one on screen by
   * default rather than the one you have to go and find.
   */
  launchpadTreatment: "row",
  launchpadPosition: "promos",
  launchpadRowDrag: LAUNCHPAD_ROW_DRAG_DEFAULT,
  launchpadRowIcon: LAUNCHPAD_ROW_ICON_DEFAULT,
  launchpadRowProgress: "ringCount",
  launchpadRowTone: "brand",
  launchpadCardProgress: "bar",
  /*
   * Outline, not the brand-filled original.
   *
   * The card sits above a product list it is not part of, and at full strength
   * it was the loudest thing on screen for as long as onboarding took. A
   * neutral hairline makes it a container rather than a highlight, and leaves
   * the only brand in it to the meter — which is the part that is actually
   * status. "Full brand" is one click away, at the end of the list.
   *
   * It went to "white" on Oct 1 and came back on Oct 5. The argument for white
   * was that an unfilled card on the plane shows the grey behind it; the
   * argument against is what the row states now do. With an edge and a lift on
   * the selected row, a white card is a second raised surface in the same
   * column, and the one thing in the nav that is a surface should be the row
   * you are on, not the onboarding notice above it. "White" is one click away
   * for the comparison.
   */
  launchpadCard: "outline",
  // The card sits on the canvas's top edge by default; the rail's divider
  // stays centred in its slot, with the other alignments one click away.
  railRuleAlign: "slot",
  topAlignCard: true,
  topAlignRailNudge: 0,
  topAlignCardNudge: 0,
  /*
   * 12px — a heading's 14px lead-in, near enough, for the case that has no
   * heading. See CARD_GAP_MIN.
   */
  launchpadCardGap: 12,
  // The rail is the recommendation, so the prototype opens on it. Model A is
  // one click away for the comparison.
  scopeModel: "rail",
  railHideButton: false,
  agencyRoute: "logo",
  // The proposal, obviously. `legacy` is the control group, not the default.
  navGeneration: "new",
  // The modal. Picking a navigation is a decision about the whole workspace,
  // and the menu could describe the two without ever showing them.
  navSwitchSurface: "modal",
  templatePropagation: "managed",
  /*
   * Off, now that the switch has a control of its own.
   *
   * The row was in this menu because there was nowhere else for it to be, and
   * it was always the odd one out: everything else in here adjusts the nav you
   * have, and that one replaces it. With Switch nav standing beside Edit nav —
   * outside the mode, and outside the plan gate that made the row unreachable
   * on Starter — keeping it here as well would be the same journey offered
   * twice, one of them three levels deep.
   *
   * The axis stays so the buried version can still be looked at.
   */
  navSwitchInEditCard: false,
  // The icon, not the panel: one click for the decision people actually repeat.
  // The two-button version is the proposal: one destructive moment, one
  // sentence, two answers. The template-saving version is one click away.
  // The real thing by default: the page is a transcription of a screenshot, so
  // it opens looking like the screenshot. The tokened version is one click away.
  // "Recently visited": names the section by what put a row in it — you went
  // there — rather than repeating the panel's own title one line above.
  pinMarkColour: "grey",
  /*
   * The column as it has always been, so the axis opens on the behaviour it
   * is proposing to change rather than on the proposal.
   */
  pinColumn: "aligned",
  // Slide into place (Sep 17): the quieter of the two that actually move
  // something. It only reads when the destination is on screen — the flight is
  // the answer for pinning from a panel that covers the nav.
  pinFeedback: "settle",
  // The fill, which is what ships. Outline is one click away.
  /*
   * Outline (Oct 5). The purple fill was right while the Ask AI button was
   * the whole entry and had to carry the assistant on its own. Beside a
   * search field it is one of two controls in a row, and the loudest fill on
   * the surface sitting next to a hairline field read as a promo rather than
   * as the other half of a pair. The orb still carries the purple; the box
   * around it no longer has to. See AI_BUTTON_STYLES and ENTRY_PAIRS.
   */
  aiButtonStyle: "outline",
  /*
   * The bare sparkle (Oct 5), in purple, on nothing.
   *
   * The disc was carrying the assistant on its own while the entry was one
   * filled pill. It is not any more: the entry splits by default, the Ask AI
   * button is outlined, and a saturated purple disc inside a hairline button
   * was the one filled shape left on the surface — a badge pinned to a
   * control rather than the control's own glyph. Bare, the sparkle is an
   * icon in a row of icons, which is what it is.
   *
   * It lands on the BUTTON and nowhere else, because the button is the only
   * place the mark still appears under the default arrangement: the split
   * entry's search half wears a magnifier. See AI_MARKS and ENTRY_PAIRS.
   */
  aiMark: "glyph",
  /*
   * The filled rail, as of Oct 6.
   *
   * It is the only one of the three where nothing arrives and nothing is
   * covered: the strip you are already pointing at is the strip that fills,
   * at a width it already had. The other two are a panel appearing — over the
   * nav, or in place of it — which is one more surface than the question
   * "which account" needs.
   */
  directoryPlacement: "names",
  railFillMorph: "header",
  railFillAgency: RAIL_FILL_AGENCY_DEFAULT,
  railHoldInset: RAIL_HOLD_INSET_DEFAULT,
  railFillRest: "names",
  adminAccent: "grey",
  /*
   * Expand, as of Oct 6.
   *
   * `static` was the safer answer to "a column that moves whenever the
   * pointer crosses it", and the arrangement around it has since changed the
   * sums: the directory no longer opens as a hovered overlay, so crossing the
   * rail on the way elsewhere costs a widening and nothing else. Against that,
   * a strip of eleven unlabelled discs is a memory test until you point at
   * each one in turn, and the names are the whole answer. Tooltips are one
   * click away.
   */
  railHover: "expand",
  railTileAlign: "top",
  /*
   * Letters on the account's own hue (Oct 8).
   *
   * "Logos and glyphs" flattered the fixtures: twelve hand-drawn marks in
   * twelve colours is a rail no real fleet has, because almost nobody
   * uploads anything. Letters on a hashed gradient is what production
   * actually looks like, and it is still scannable — which is the claim
   * worth defaulting to. See RAIL_AVATARS.
   */
  railAvatars: "tinted",
  panelTabPlace: "row",
  panelTabStyle: "segmented",
  // The link is "All products" now, so the panel opens on that tab. Ashwin, Nov 17.
  panelOpenTab: "directory",
  collapsedRail: "hide",
  directorySelect: "button",
  // Nothing (Sep 10): production's sidebar has no such control, and putting one
  // there makes the control group a slightly different product.
  legacyFootControl: "off",
  navSwitchButton: NAV_SWITCH_BUTTON_DEFAULT,
  agencyEditNav: AGENCY_EDIT_NAV_DEFAULT,
  // Cascading panels: the pattern the nav already taught.
  panelRecentHeading: "visited",
  inboxPalette: "product",
  inboxBuild: "prototype",
  stagingFixes: ALL_STAGING_FIXES,
  pageTitle: true,
  pageDescription: true,
  pageCount: true,
  pageHeader: true,
  stickyDashboardBar: true,
  navArrangement: "flyout",
  /*
   * The hamburger, per Ashwin's Sep 30 correction.
   *
   * The named row with a caret was the default and it made two wrong
   * promises at once: a caret says the list drops open underneath, and the
   * row read as a heading for the products below it rather than as a way
   * out of them. GCP's control is a hamburger, and a hamburger is the one
   * glyph that means "everything" without implying where it will appear.
   */
  scopedSwitch: "hamburger",
  navTreeCounts: false,
  treeIcons: "all",
  treeRecentsAllProducts: false,
  /*
   * "All products tab only" — where the search is today, so the dial opens
   * on the current state rather than on a proposal. Ashwin, Nov 16.
   *
   * It was `launchpad`, which is a TREE position: in every other
   * arrangement the control filtered it out of its own options and the
   * segmented showed nothing selected at all.
   */
  treeSearchPlace: "off",
  /*
   * The X, not the word. Ashwin, Nov 16.
   *
   * Both end the search; the glyph does it in 36px instead of ~80, and in a
   * 272px column that width is the difference between a field you can read
   * your query in and one you cannot. The worded version stays on the dial
   * for the case where the gesture needs spelling out.
   */
  productSearchDismiss: "icon",
  searchHeaderIcons: "clear",
  searchRow: "column",
  searchReveal: "blend",
  crumbEmphasis: "off",
  crumbScale: "default",
  crumbIcons: "home",
  crumbCollapse: "off",
  crumbStart: "group",
  crumbShown: true,
  crumbHome: false,
  crumbSwitchers: "all",
  // "none" from Sep 30 (Ashwin). The page header states the page a row
  // below, so the leaf was the trail saying it twice; "title" was the
  // previous answer and it only held where a page HAD a title to hand the
  // caret to. This one needs nothing from the page. See CrumbLeaf.
  crumbTrigger: "split",
  crumbLeaf: "none",
  // Replace, so the default trail does not grow a level the moment anyone
  // opens a folder. Beside is one click away for the comparison.
  folderCrumb: "replace",
  // Inside the table by default (Sep 30): the folder path lives with the
  // thing being browsed, and the app bar's trail stops at Workflows.
  tableCrumb: "inside",
  crumbDepth: "full",
  recordKeepsFolder: true,
  crumbSeparator: "chevron",
  crumbCompoundChild: false,
  recordCrumbLabel: "name",
  recordCrumbShown: true,
  deepInlineCrumb: false,
  recordBackButton: true,
  recordBackPlace: "inline",
  listHeaderVariant: "L-D",
  listShowViews: true,
  listShowFilters: true,
  listToolbar: "page",
  /*
   * The canvas, on, with both edges — Ashwin, Oct 1.
   *
   * Off was the shipped state and the honest baseline while the canvas was a
   * proposal. It is the arrangement every other axis is now being judged
   * against — the plane variant exists to put a page card on a ground, and
   * with no card there is nothing for the ground to be the ground OF — so a
   * review that has to switch it on first is a review that opens on a state
   * nobody is arguing for.
   *
   * `both` rather than `shadow` for the same reason the sidebar's own seam
   * got a stroke: a shadow alone says "lifted", and on a light plane that is
   * a few pixels of grey doing all the work of saying where the page starts.
   * The hairline states it and the shadow gives it height.
   */
  pageCanvas: true,
  pageCanvasEdge: "both",
  canvasBg: "white",
  canvasTintAllPages: false,
  canvasFramePadding: true,
  pageCanvasColumns: true,
  recordHeaderVariant: "D-B",
  calendarViewSwitch: "tabs",
  /*
   * Neither retained (Sep 23). The research argued for keeping the nav — a
   * builder session is minutes long inside a much longer CRM session — and the
   * canvas argued back: every pixel of chrome is drawing area, and the tools
   * that matter are the builder's own, not the platform's. Both readings are
   * still one switch away; this is which one the prototype opens on.
   */
  builderKeepSidebar: false,
  builderKeepTopBar: false,
  builderControls: "crumb-row",
  builderExit: "back",
  builderCanvas: "standard",
  builderKeepBanner: false,
  builderChromeStyle: "rows",
  builderToolPalette: false,
  panelHeaderVariant: "P-B",
  deepHeaderVariant: "X-2",
  barPageHeading: false,
  barHeadingScale: "compact",
  layoutReplaceDialog: "simple",
  // The rail: one mechanism for both audiences beats a second one to learn.
  subAccountSwitcher: "rail",
  // Hidden (Sep 16). The pill on the product still says what launched; the
  // nav does not also tap you on the shoulder about it every time you look at
  // it. Both placements stay one click away in the panel.
  newDotPlacement: "hidden",
  // On, so the case this exists for is what you see first.
  userMultiAccount: true,
  navColourControl: "toggle",
  /*
   * Off (Sep 10): the sidebar row is gone and the catalogue comes back into the
   * View all panel — not stacked under the history as it was before the split,
   * but behind a switcher beside it, each half with its own search. The row was
   * a standing seat in the nav spent on a destination almost nobody goes to
   * twice; the tree it opened was worth keeping, the row was not.
   *
   * On restores the split: a standing row above Settings, and a View all that
   * holds only Pinned and Recent.
   */
  productDirectoryRow: false,
  /*
   * Tabs on top (Sep 16).
   *
   * Pinned-above-tabs held the pin list out of the choice, on the argument
   * that it is the shortest list and the reason most people open the panel.
   * The cost was three levels of hierarchy in a 320px column — unswitched
   * content, then a switcher, then the content it switches — and the pins
   * read as a section the tabs were about to replace. With the switcher at
   * the top the panel is a title, a choice, a query and a list, and the pins
   * lead the visited run as pinned rows rather than as a block of their own.
   */
  recentsPanelLayout: "tabs-top",
  // Everything in the middle (Sep 16): one rule, no exceptions to learn.
  templateMessagePlacement: "centred",
  templateDeleteMode: "unlink",
  templatePushNotice: false,
  templateMenuShape: "list-first",
  templateSeed: "default-only",
  templateSaveShape: "unified",
  // On each row (Sep 16). The picker carrying its own library controls is the
  // shorter path; "Manage" is the alternative, one switch away.
  templateActionHome: "on-row",
  templateConflict: "resolve",
  /*
   * One template each (Sep 17), and the axis the whole templates feature now
   * hangs off. A sub-account is on the default or on one named template, and
   * nothing else — see LAYOUT_MODELS for why the alternative was rejected
   * rather than merely not chosen. `local-edits` is what was built before it
   * and is kept as the thing to compare against.
   */
  layoutModel: "one-template",
  templateSaasPlans: true,
  templateNewProductMark: true,
  // Off: the dialogs carry the count, and an undo behind a dialog is a reason
  // to skim the dialog. See ThemeState.
  templateUndo: false,
  // Off: the list starts at one row, which is where a real agency starts.
  templateAccountSpread: false,
  // On: which template you are about to change is the fact that decides
  // whether the next keystroke is safe.
  editCardTemplateName: true,
  // Each answer carries its own consequence, rather than both consequences
  // stacking under the pair.
  templateSaveLayout: "accordion",
  // On, for the same reason: the comparison should be one menu away.
  // Off (Sep 15). "My layout vs HighLevel default" was a second, parallel way
  // to say what a template says — and the shipped arrangement is now a row in
  // the template list, where it can be compared with the rest instead of
  // living in a drill of its own. See DEFAULT_TEMPLATE_ID.
  layoutSwitchInEditCard: false,
  // Production's own default, and the state both source screenshots were in.
  legacyNavTheme: "dark",
  // Off: the proposal's own answer. The toggle is how you argue with it.
  tabsInNav: false,
  navSections: "plain",
  // Fully rounded, which is the proposal. The squircle the rail shipped with is
  // one click away for the comparison.
  railTileShape: "pill",
  /*
   * The tile's own shape, carried out — which is what the rail has always
   * done, and what Ashwin settled on after seeing the three side by side.
   * The axis opens on the behaviour the other two propose to change.
   */
  railExpandedShape: "tile",
  // Today's behaviour, so the rail opens as the thing being argued with rather
  // than as the proposal. Both answers are one click away.
  // Pinned + recent (Aug 29): the rail keeps its arrangement AND answers the
  // tenth-account problem, which is the complaint the axis exists for.
  railRecents: "recent",
  /*
   * Under the agency plate.
   *
   * The tail is where it shipped, and it is the one placement that cannot be
   * learned: the tile column floats in the strip's vertical centre, so the way
   * into search moves whenever the open set changes length. The plate is the
   * strip's only fixed point. "Below the accounts" is one click away.
   */
  railDirectorySpot: "tail",
  /*
   * The rail's three answers to "which account am I in", all on (Aug 28).
   *
   * Size marks the active tile, the edge bar is retired to a switch, and
   * magnification hands the size back to whichever tile you point at — which is
   * what keeps a 24px tenant logo readable now that the active one is bigger.
   */
  // The dim, per the Aug 28 review: the surround carries the mode and the nav
  // needs no outline of its own. Border is one click away for the comparison.
  editTreatment: "dim",
  // The tooltip, per Ashwin on Sep 28 — having seen the pencil, he wanted the
  // quieter one as the default and the icon kept for comparison.
  renameAffordance: "tooltip",
  railSizing: "active",
  railActiveBar: false,
  railMagnify: true,
  // Contained. A tile that breaks its own pill on hover is a bug wearing an
  // animation; "Over the row" keeps the shipped behaviour for the comparison.
  railZoomFit: "contain",
  // Back to the bar on the plane (Aug 28). The joined card is one click away;
  // this is the arrangement the review opens on.
  pageShell: "plane",
};

/** Human-readable labels, for the controls UI added later. */
export const ACCENT_LABELS: Record<Accent, string> = {
  black: "Black",
  custom: "Brand colour",
  account: "Sub-account logo",
  highrise: "HighRise primary",
  "pencil-blue": "Pencil blue",
  blue: "Blue",
  "blue-light": "Blue light",
  success: "Success",
  warning: "Warning",
  error: "Error",
};
