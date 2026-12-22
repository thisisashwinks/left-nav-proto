import { DEFAULT_THEME, type ThemeState } from "@/design/theme";

/**
 * Variants that own a URL of their own.
 *
 * The tuning panel holds the prototype's axes in React state and nothing else
 * — no storage, no query string — so a reload always lands back on
 * `DEFAULT_THEME`. That is right for exploring, and wrong for research: a
 * moderator cannot hand a participant a link to "the arrangement we are
 * testing today" and trust a refresh, or a second tab, to still be showing it.
 *
 * So a route may name one arrangement. The path is read once, when the
 * provider first mounts, and seeds the initial state; the panel stays live
 * afterwards, so a researcher can still switch away mid-session. The URL is a
 * starting point, not a lock.
 *
 * `/` was deliberately absent until Nov 17; it now opens with the tours and
 * the featured cards on. See its entry in ROUTE_THEMES.
 */
/**
 * Whether the variant routes exist in this build.
 *
 * Read at build time, from an environment variable set on the research Vercel
 * project alone. The main prototype builds the same commit without it, so
 * `/tree-nav` is simply not a page there — the research link stays the only
 * door to these, and the main URL is unchanged by any of this.
 *
 * Not `NEXT_PUBLIC_`: only the server component that defines the route reads
 * it, and leaving it off the client bundle keeps the flag out of the browser.
 */
export const RESEARCH_ROUTES_ENABLED = process.env.RESEARCH_ROUTES === "1";

/**
 * What each route changes, as a patch over the defaults.
 *
 * It was `Record<string, NavArrangement>` — one route, one axis — which was
 * enough while every variant was a different nav ARRANGEMENT. The header
 * dropdown is not: it is eight axes that only make sense together, and
 * naming one of them would open the link on a half-built version of the
 * thing it is supposed to be showing. A patch says exactly what the route
 * asserts and leaves everything else at its default.
 */
/**
 * The header-dropdown proposal, as one named set.
 *
 * Lifted out of `ROUTE_THEMES` because two things now assert it: the
 * `/header-nav` link a participant is handed, and the rail's own "Hide
 * account rail" row, which puts the nav into the same arrangement from
 * inside the product. Two spellings of eight axes is two things to keep in
 * step, and the one that drifts is the one nobody is looking at.
 *
 * Applied as a PATCH in both cases, not forced: it seeds the axes and leaves
 * them live, so the panel can still take any of them somewhere else
 * afterwards. The URL and the button are starting points, not locks.
 * Ashwin, Oct 15.
 */
export const HEADER_NAV_THEME: Partial<ThemeState> = {
  subAccountSwitcher: "dropdown",
  subAccountNavMark: true,
  headerAgencyMark: "above",
  agencyWordmark: "myna",
  agencyPlateAlign: "left",
  collapseSpot: "breadcrumb",
  navIdentityAlign: "between",
  directoryPlacement: "names",
};

/**
 * The same eight axes, at the values they ship with.
 *
 * What "undo the header arrangement" means. Derived from `DEFAULT_THEME` by
 * the keys of the patch rather than written out, so a ninth axis joining the
 * proposal is reverted by the same code that applied it — a second hand-kept
 * list is how the way back comes to restore seven of eight.
 */
export const HEADER_NAV_DEFAULTS: Partial<ThemeState> = Object.fromEntries(
  Object.keys(HEADER_NAV_THEME).map((k) => [
    k,
    DEFAULT_THEME[k as keyof ThemeState],
  ]),
) as Partial<ThemeState>;

/**
 * The featured card at the bottom, with the settings Ashwin settled on for
 * it: indicator bottom left carrying "More products ›", Settings with the
 * list, Edit on its own row above the cards, no pin nudge, and Holiday
 * Promos as a card plus a row at the top. Applied whole by
 * /featured-products and whenever the prototype controls switch the slot to
 * "Card at bottom" — a patch, so every axis stays live after. Ashwin, Nov 17.
 */
export const FEATURED_CARD_THEME: Partial<ThemeState> = {
  navFeaturedSlot: "card",
  navFeaturedCycle: "belowLeft",
  navFeaturedViewAll: true,
  navFeaturedViewAllLabel: "moreProducts",
  navSettingsSpot: "list",
  navEditSpot: "above",
  navFeaturedPin: "off",
  navPromoPlacement: "locked",
  navFeaturedMedia: "icon",
};

export const ROUTE_THEMES: Record<string, Partial<ThemeState>> = {
  "/tree-nav": { navArrangement: "tree" },
  "/drill-nav": { navArrangement: "drill" },
  "/scoped-nav": { navArrangement: "scoped" },
  /*
   * The header-dropdown proposal, whole.
   *
   * Every axis here is one Ashwin settled on while building it, and the set
   * is the argument: the rail is gone, so the nav header carries both
   * identities — the agency's lockup centred above, the account's switcher
   * below it — and the controls that lived on the rail have been rehoused
   * (collapse to the breadcrumb, All accounts to a column that fills from
   * the left). Opening this link on anything less than all eight shows a
   * nav mid-renovation rather than the proposal. Oct 14.
   */
  "/header-nav": HEADER_NAV_THEME,
  /*
   * Shareable demos of two features that otherwise hide in the tuning panel.
   * /coachmarks (and its /tour alias) opens with the progressive tours on,
   * so Get started runs on load; /featured-products opens with the featured
   * card at the bottom of the sidebar. Each turns on only its own feature.
   * Ashwin, Nov 17.
   */
  /*
   * The main URL opens with both: the tours on (Get started plays on load)
   * and the featured cards at the bottom, with their settled settings. The
   * per-feature links below stay for sharing one at a time. Ashwin, Nov 17.
   */
  // Featured products off for now (Dec 1, 2026); coachmarks off again (Dec 8, 2026).
  "/": { ...FEATURED_CARD_THEME, navFeaturedSlot: "off", navTourStyle: "off" },
  // Font picks (Dec 8, 2026): the main URL's look, with a font panel on top.
  "/fonts": { ...FEATURED_CARD_THEME, navFeaturedSlot: "off", navTourStyle: "off" },
  /*
   * Varun's nav proposal (Dec 9, 2026). The main URL's look, plus the four
   * proposal changes that are existing axes. Everything else it turns on lives
   * in ProposedChangesProvider. Ashwin, Dec 18.
   */
  "/proposed-changes": {
    ...FEATURED_CARD_THEME,
    navFeaturedSlot: "off",
    navTourStyle: "off",
    flyoutTrigger: "hover",
    navWidthL1: 232,
    navWidthL2: 288,
    l3Disclosure: "sections",
  },
  // Dark mode (Dec 21, 2026): no coachmarks, no Personalize card. Ashwin.
  "/dark-mode": { navTourStyle: "off" },
  // Rail trigger (Dec 21, 2026): the main URL's look; only the rail's open options in the panel.
  // Dec 22: Khoi's picks as the defaults here: 500 ms, and a darker cue on hover.
  "/rail-trigger": {
    ...FEATURED_CARD_THEME,
    navFeaturedSlot: "off",
    navTourStyle: "off",
    railHoverDelayMs: 500,
    railHoverCue: "darker",
  },
  "/dark-mode/nav-lab": { navTourStyle: "off" },
  "/dark-mode/tune": { navTourStyle: "off" },
  "/dark-mode/values": { navTourStyle: "off" },
  "/coachmarks": { navTourStyle: "flows" },
  "/tour": { navTourStyle: "flows" },
  // With the tours on but already closed, so Learn about new Sidebar shows.
  "/featured-products": { ...FEATURED_CARD_THEME, navTourStyle: "flows" },
};

/**
 * Routes that open with every tour already closed: the tours are on, but the
 * demo is about something else, so the Learn row is the way into them.
 */
export const ROUTES_TOURS_CLOSED = new Set(["/featured-products"]);

/** A path as the route maps spell it: no trailing slash. */
export function normaliseRoute(pathname: string): string {
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

/**
 * The theme a path should open in.
 *
 * Unknown paths — every page but the ones above — get `base` untouched, so
 * adding a route here is the only way to change what a URL opens in.
 */
export function themeForRoute(
  pathname: string | null,
  base: ThemeState = DEFAULT_THEME,
): ThemeState {
  if (!pathname) return base;
  // Trailing slashes are the one spelling a participant is likely to paste.
  const patch = ROUTE_THEMES[normaliseRoute(pathname)];
  if (!patch) return base;
  return { ...base, ...patch };
}
