import {
  Antenna,
  AudioLines,
  BadgeDollarSign,
  Bell,
  BookOpen,
  Boxes,
  Brush,
  Building2,
  Camera,
  ChartPie,
  CircleUser,
  ClipboardList,
  CreditCard,
  Download,
  FlaskConical,
  Gift,
  GraduationCap,
  Grid2x2,
  Handshake,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  Lightbulb,
  Link2,
  type LucideIcon,
  Mail,
  Megaphone,
  Monitor,
  Palette,
  Phone,
  Plug,
  Puzzle,
  Receipt,
  Rocket,
  Scale,
  ScrollText,
  Settings,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  Store,
  Users,
  UserSearch,
  Wallet,
  Workflow,
} from "lucide-react";
import {
  BETA_BADGE,
  NEW_BADGE,
  type FlyoutBadge,
  type FlyoutConfig,
  type FlyoutEntry,
} from "@/components/flyout/types";
import type { NavEntry, NavItem } from "./types";

/**
 * The nav's contents at agency scope — the Aug 25 mapping.
 *
 * Source of truth is the "Agency - New Mapping" tab of the nav architecture
 * sheet: column A is L1, column B is L2, C–F are L3. It replaces the five
 * job-first buckets this file used to carry, which were an invented IA; these
 * thirteen are the real inventory, regrouped.
 *
 * Two things the mapping does at once, worth keeping distinct when reading it:
 *
 *  1. It NESTS. Production's agency nav is twenty-four flat rows with no
 *     children at all — "Mobile App", "GHL Swag", "Ideas" and "University" are
 *     each a top-level destination. Here they are two levels under Resources.
 *  2. It PROMOTES. Workflow Settings, Phone Integration, Email Services, Domain
 *     Purchase, Private Integrations, API Keys, Custom Menu Links, Labs, Audit
 *     Logs, Media Storage Usage and Launchpad currently live inside the agency
 *     Settings nav-swap, not the nav tree. Pulling them up is a permissions
 *     change as much as a layout one — each carries its own v1/v2 scopes in
 *     `nav-architecture/01_full_menu_tree.csv`.
 *
 * Every L1 with children opens a FLYOUT, and L3 discloses inside that panel on
 * the row that owns it. Nothing expands inside the nav itself: a sub-account's
 * product groups open panels, and the agency nav should not be a second
 * interaction to learn. An L1 with no children is a plain destination.
 */

export interface AgencyChild extends NavItem {
  /** One line of what it is, as the panel rows show. */
  description: string;
  /**
   * "New" or "Beta" beside the label.
   *
   * Only on a row that is a DESTINATION — an L2 with no L3 under it, or an L3.
   * A row that discloses a list cannot wear one honestly: the badge would be
   * claiming something about a whole branch when the thing that is new is one
   * page inside it.
   */
  badge?: FlyoutBadge;
  /**
   * The sheet's columns C–F. Disclosed by the panel row, never by the nav.
   *
   * Each carries an icon: an L3 row is a destination, a destination can be
   * pinned, and a pinned row with no glyph is an empty tile in the dock.
   */
  l3?: AgencyL3[];
}

export interface AgencyBucket {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Shown under the title on the bucket's own page, when it has one. */
  description?: string;
  /** Empty for the four buckets that are destinations rather than panels. */
  children: AgencyChild[];
  /**
   * Headings inside the panel (proposed changes only). Each names children by
   * id; those rows draw under the heading, after the unsectioned rows. The
   * rows stay in `children`, so the places index and breadcrumb are unchanged.
   */
  sections?: { id: string; label: string; childIds: readonly string[] }[];
  /**
   * L2 rows whose L3 draws as an always-open section (proposed changes only):
   * the L2's label becomes a heading and its L3 pages are listed under it.
   */
  openL3?: readonly string[];
}

export interface AgencyL3 {
  label: string;
  icon: LucideIcon;
  badge?: FlyoutBadge;
}

const l3 = (label: string, icon: LucideIcon): AgencyL3 => ({ label, icon });

const child = (
  id: string,
  label: string,
  icon: LucideIcon,
  description: string,
  sub?: AgencyL3[],
): AgencyChild => ({
  id,
  label,
  icon,
  description,
  ...(sub ? { l3: sub } : {}),
});

export const agencyBuckets: AgencyBucket[] = [
  {
    // Dynamic slot. "Get Free AI" is what production shows today; the sheet
    // notes this becomes Black Friday and the like later, so the row is named
    // by its occupant rather than by the slot.
    id: "agency-promo",
    label: "Get Free AI",
    icon: Gift,
    children: [],
  },
  {
    id: "agency-launchpad",
    label: "Launchpad",
    icon: Rocket,
    children: [],
    // The agency has its own account to finish, so its Launchpad reads like a
    // sub-account's rather than being a different kind of page.
    description: "Finish setting the agency up.",
  },
  {
    id: "agency-ai-suite",
    // "AI", not "AI Suite", with Ask AI as its first row (Ashwin, Dec 2).
    label: "AI",
    icon: Sparkles,
    children: [
      child("agency-ask-ai", "Ask AI", Sparkles, "Ask a question or hand off a task."),
      child("agency-ai-overviews", "Overviews", ChartPie, "What the AI is doing across your accounts."),
    ],
  },
  {
    id: "agency-dashboard",
    label: "Agency Dashboard",
    icon: LayoutDashboard,
    children: [
      child("agency-dash-summary", "Summary", ChartPie, "The whole book of business, one view."),
      child("agency-dash-saas", "SaaS", Scale, "Plan take-up and recurring revenue."),
      child("agency-dash-reselling", "Reselling", BadgeDollarSign, "Margin on phone, email and premium."),
    ],
  },
  {
    id: "agency-saas",
    label: "SaaS",
    icon: Scale,
    children: [
      child("agency-saas-configurator", "SaaS configurator", Settings, "Plans, pricing and re-billing."),
      child("agency-saas-reselling", "Reselling", BadgeDollarSign, "What you re-sell, and at what markup."),
      child("agency-saas-addons", "Add-ons", Puzzle, "Extras you can attach to any plan."),
      child("agency-saas-education", "SaaS education", GraduationCap, "How to sell and run the SaaS model."),
    ],
  },
  {
    id: "agency-sub-accounts",
    label: "Sub-accounts",
    icon: Users,
    children: [
      child("agency-accounts", "Accounts", Users, "Every client you run, and their status."),
      child("agency-account-snapshot", "Account snapshot", Camera, "Capture an account's setup to reuse."),
      child("agency-template-library", "Template library", Grid2x2, "Funnels, emails and sites to start from."),
      child("agency-media-storage", "Media storage usage", Boxes, "What every account is holding, and the cap."),
      child("agency-workflow-settings", "Workflow settings", Workflow, "Builder defaults and the AI models workflows may call.", [
        l3("Builder settings", Settings),
        l3("Workflow premium features", Sparkles),
        l3("Workflow external AI models", Boxes),
      ]),
      child("agency-domain-purchase", "Domain purchase", Antenna, "Buy and assign domains to accounts."),
      child("agency-launchpad-settings", "Launchpad settings", Rocket, "What a new account is asked to finish."),
    ],
  },
  { id: "agency-prospecting", label: "Prospecting", icon: UserSearch, children: [] },
  {
    id: "agency-communications",
    label: "Communications",
    icon: AudioLines,
    children: [
      child("agency-phone-integration", "Phone integration", Phone, "Numbers, carriers and call routing."),
      child("agency-email-services", "Email services", Mail, "Sending domains and providers."),
    ],
  },
  { id: "agency-labs", label: "Labs", icon: FlaskConical, children: [] },
  {
    id: "agency-affiliate",
    label: "Affiliate portal",
    icon: Handshake,
    children: [
      child("agency-affiliate-program", "Affiliate program", Handshake, "Your referral engine and its terms."),
      child("agency-affiliates", "Affiliates", Users, "Who refers you, and what they are owed."),
    ],
  },
  {
    /*
     * The apps the agency SHIPS, not the ones it installs.
     *
     * Resources ▸ Download apps is the other half of the pair and is
     * deliberately left alone: that one hands the agency's own staff a client
     * to install, this one is where the agency brands the client its customers
     * will download. Production keeps them apart for the same reason — one is
     * a link, the other is a build pipeline with a queue and two store
     * listings behind it.
     */
    id: "agency-white-label-apps",
    /*
     * Named for what is behind the row, not for the feature.
     *
     * "White label apps" is the agency's word for what these ARE — its brand on
     * someone else's platform — and it is the right word in a pricing page. In
     * the nav it names a capability rather than a destination, and the row's
     * job is to say where the two apps live.
     */
    label: "Desktop & mobile apps",
    icon: Smartphone,
    description: "Your own mobile and desktop apps, under your own brand.",
    children: [
      // The platforms in brackets: the row is chosen from a list of two, and
      // "which one has my phone in it" is the question being asked at that
      // moment.
      {
        ...child(
          "agency-app-mobile",
          "Android & iOS app",
          Smartphone,
          "Android & iOS builds, and where they are in the queue.",
        ),
        badge: BETA_BADGE,
      },
      {
        ...child(
          "agency-app-desktop",
          "Windows & macOS app",
          Monitor,
          "Windows & macOS builds, and where they are in the queue.",
        ),
        badge: NEW_BADGE,
      },
    ],
  },
  {
    id: "agency-marketplace",
    label: "App marketplace",
    icon: Store,
    children: [
      child("agency-marketplace-browse", "Marketplace", Store, "Apps your accounts can install."),
      child("agency-private-integration", "Private integration", Plug, "Your own apps, kept off the marketplace."),
      child("agency-api-keys", "API keys", KeyRound, "Credentials for everything you build."),
    ],
  },
  {
    id: "agency-resources",
    label: "Resources",
    icon: BookOpen,
    children: [
      child("agency-university", "University", GraduationCap, "Sales and fulfilment training."),
      child("agency-partner", "Partner", Handshake, "The partner programme and its perks."),
      child("agency-ideas", "Ideas", Lightbulb, "Request features and vote on them."),
      child("agency-status", "Status", Antenna, "Live platform health and incidents."),
      child("agency-download-apps", "Download apps", Download, "The mobile and desktop clients.", [
        { ...l3("Mobile app", Smartphone), badge: BETA_BADGE },
        { ...l3("Desktop app", Monitor), badge: NEW_BADGE },
      ]),
      child("agency-swag", "GHL swag", Shirt, "Branded merchandise."),
    ],
  },
];

/**
 * Settings, the sheet's thirteenth bucket.
 *
 * Kept out of `agencyBuckets` because the nav anchors Settings as its last row
 * with a rule above it, the same as at sub-account scope — that is chrome, not
 * tree. Its panel lives in `settings-config.ts` beside the sub-account one.
 */
export const agencySettings: NavItem = {
  id: "agency-settings",
  label: "Settings",
  icon: Settings,
  hasFlyout: true,
  // The shared SETTINGS_FLYOUT_ID, so the shell's settings special-case keeps
  // routing it — the panel behind it differs by scope, the id does not.
  flyoutId: "settings-menu",
};

/**
 * Settings' contents, as a bucket like any other.
 *
 * Declared here rather than in `settings-config.ts` so that `agencyPlaces`
 * below can index it: a Settings row needs a page and a breadcrumb exactly as
 * an AI Suite row does, and two lists would have drifted. `settings-config.ts`
 * projects the panel from this.
 */
export const agencySettingsBucket: AgencyBucket = {
  id: "agency-settings",
  label: "Settings",
  icon: Settings,
  children: [
    child("agency-my-profile", "My profile", CircleUser, "Your own account and sign-in."),
    child("agency-company", "Company setup", Building2, "Who the agency is, and how it is branded.", [
      l3("Basic details", ClipboardList),
      l3("White label", Brush),
      l3("Advanced settings", Settings),
      l3("Single sign-on (SSO)", KeyRound),
      l3("Compliance", ShieldCheck),
    ]),
    // The home for agency branding (Nov 18): logo, browser tab, brand colours
    // and the chrome they paint. See components/branding/branding-page.tsx.
    child("agency-branding", "Branding", Palette, "Logo, colors, and browser tab."),
    child("agency-users", "Users", Users, "Who can get in, and what they can reach."),
    child("agency-billing", "Billing", Receipt, "What you pay, and what you collect.", [
      l3("Subscription", Receipt),
      l3("Payments", CreditCard),
      l3("Wallet & transactions", Wallet),
      l3("Notifications", Bell),
      l3("Stripe integration", Plug),
    ]),
    child("agency-settings-email", "Email services", Mail, "The sending domains and providers."),
    child("agency-system-messages", "System messages", Megaphone, "What the platform sends on your behalf.", [
      l3("System emails", Mail),
      l3("Announcements", Megaphone),
    ]),
    child("agency-menu-links", "Custom menu links", Link2, "Your own tools, in the nav."),
    child("agency-audit-logs", "Audit logs", ScrollText, "Who changed what, and when."),
  ],
};

/**
 * An L3's id: its parent plus a slug of its label.
 *
 * Exported because the breadcrumb has to offer the L3s beside the one you are
 * on, and an option's id has to be the key `agencyPlaces` was built with — so
 * the trail derives it with the same function the index did rather than with a
 * second copy of the rule.
 */
export const agencyL3Id = (parentId: string, label: string) =>
  `${parentId}-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

/**
 * The panels, derived rather than authored.
 *
 * They were hand-written beside `agencyBuckets` for one revision, which meant
 * Sub-accounts and Resources existed twice and could drift apart by a rename.
 * One list owns the mapping now; a panel is a projection of it.
 */
export function panelFor(bucket: AgencyBucket, id = bucket.id): FlyoutConfig {
  const entries = bucket.children.map((c): FlyoutEntry => ({
          kind: "item",
          item: {
            id: c.id,
            label: c.label,
            ...(c.icon ? { icon: c.icon } : {}),
            description: c.description,
            ...(c.badge ? { badge: c.badge } : {}),
            ...(c.l3
              ? {
                  /*
                   * `tabs` makes this row a destination rather than a
                   * disclosure — `flyout-row.tsx` reads it and lets the row
                   * navigate like a leaf, because its children live on its page
                   * instead of in a nested list. That is what gives Workflow
                   * settings, Company, Billing, System messages and Download
                   * apps a page of their own, with the sheet's L3 as its tabs.
                   *
                   * The children stay declared: the `tabsInNav` axis flips the
                   * same rows back to disclosing, so both readings survive.
                   */
                  tabs: true,
                  children: c.l3.map((x) => ({
                    id: agencyL3Id(c.id, x.label),
                    label: x.label,
                    icon: x.icon,
                    ...(x.badge ? { badge: x.badge } : {}),
                  })),
                }
              : {}),
      },
    }));
  if (!bucket.sections?.length && !bucket.openL3?.length) {
    return { id, title: bucket.label, variant: "product", entries };
  }

  /*
   * Proposed changes only: headings in the panel. Rows that sit under a
   * heading move after the plain rows, so a heading never appears to own the
   * rows that follow it by accident.
   */
  const byId = new Map(bucket.children.map((c, i) => [c.id, entries[i]!]));
  const sectioned = new Set([
    ...(bucket.sections ?? []).flatMap((s) => s.childIds),
    ...(bucket.openL3 ?? []),
  ]);
  const out: FlyoutEntry[] = entries.filter(
    (e) => e.kind === "item" && !sectioned.has(e.item.id),
  );
  for (const childId of bucket.openL3 ?? []) {
    const c = bucket.children.find((x) => x.id === childId);
    if (!c?.l3) continue;
    out.push({ kind: "label", id: `${c.id}-section`, text: c.label });
    for (const x of c.l3) {
      out.push({
        kind: "item",
        item: {
          id: agencyL3Id(c.id, x.label),
          label: x.label,
          icon: x.icon,
          ...(x.badge ? { badge: x.badge } : {}),
        },
      });
    }
  }
  for (const section of bucket.sections ?? []) {
    const rows = section.childIds.flatMap((cid) => {
      const e = byId.get(cid);
      return e ? [e] : [];
    });
    if (rows.length === 0) continue;
    out.push({ kind: "label", id: section.id, text: section.label }, ...rows);
  }
  return { id, title: bucket.label, variant: "product", entries: out };
}

export const agencyFlyouts: Record<string, FlyoutConfig> = Object.fromEntries(
  agencyBuckets
    .filter((bucket) => bucket.children.length > 0)
    .map((bucket): [string, FlyoutConfig] => [bucket.id, panelFor(bucket)]),
);

/**
 * Every place the agency tree can put you, by id — L1, L2 and L3 alike.
 *
 * One index so the nav row, the canvas page and the breadcrumb all read the
 * same record. `tabs` is the row's own third level, which the page draws as a
 * tab strip.
 */
export interface AgencyPlace {
  label: string;
  /**
   * The row's own glyph.
   *
   * Added when agency pins became real: a pin is stored as an id, and every
   * surface that draws one — the capsule, the merged list, the panel — needs a
   * label and an icon back out of it. Everything except the icon was already
   * here, so the icon was the one thing each caller had to go and find by
   * walking the bucket tree itself.
   */
  icon: LucideIcon;
  description?: string;
  /** The L1 this place sits under. Equal to the place itself for a bucket row. */
  bucket: AgencyBucket;
  /** The L2 above an L3 row. Absent for L1 and L2. */
  parent?: AgencyChild;
  tabs: readonly string[];
}

function placesFor(
  buckets: readonly AgencyBucket[],
  settings: AgencyBucket,
): Record<string, AgencyPlace> {
  const out: Record<string, AgencyPlace> = {};
  for (const bucket of [...buckets, settings]) {
    out[bucket.id] = {
      label: bucket.label,
      icon: bucket.icon,
      ...(bucket.description ? { description: bucket.description } : {}),
      bucket,
      tabs: [],
    };
    for (const c of bucket.children) {
      out[c.id] = {
        label: c.label,
        // `NavItem.icon` is optional, so a child that never declared one
        // borrows its bucket's rather than leaving a pinned row blank.
        icon: c.icon ?? bucket.icon,
        description: c.description,
        bucket,
        tabs: (c.l3 ?? []).map((x) => x.label),
      };
      for (const x of c.l3 ?? []) {
        out[agencyL3Id(c.id, x.label)] = {
          label: x.label,
          icon: x.icon,
          bucket,
          parent: c,
          tabs: [],
        };
      }
    }
  }
  return out;
}

export const agencyPlaces: Record<string, AgencyPlace> = placesFor(
  agencyBuckets,
  agencySettingsBucket,
);

/** How the agency has edited its own tree. Everything is optional. */
export interface AgencyOverrides {
  order?: readonly string[];
  labels?: Record<string, string>;
  icons?: Record<string, LucideIcon>;
  hidden?: readonly string[];
  /** Editing shows hidden rows, faded, so they can be brought back. */
  showHidden?: boolean;
  /** The tree to draw. Defaults to the shipped one; see `agencyConfigFor`. */
  buckets?: readonly AgencyBucket[];
}

/**
 * The flat entry list. Every bucket with children opens a panel.
 *
 * Overrides are applied here rather than baked into `agencyBuckets` so the
 * config stays the shipped tree and the store stays the diff against it —
 * which is what makes "reset to default" a deletion rather than a second
 * source of truth.
 */
export function agencyEntriesFor(o: AgencyOverrides = {}): NavEntry[] {
  const buckets = o.buckets ?? agencyBuckets;
  const byId = new Map(buckets.map((b) => [b.id, b]));
  const ordered = o.order
    ? [
        ...o.order.map((id) => byId.get(id)).filter((b): b is AgencyBucket => !!b),
        // A bucket the saved order predates (Custom apps, proposed changes)
        // goes last rather than vanishing.
        ...buckets.filter(
          (b) => !agencyBuckets.includes(b) && !o.order!.includes(b.id),
        ),
      ]
    : buckets;

  return ordered
    .filter((b) => o.showHidden || !o.hidden?.includes(b.id))
    .map((bucket) => ({
      kind: "item",
      item: {
        id: bucket.id,
        label: o.labels?.[bucket.id] ?? bucket.label,
        icon: o.icons?.[bucket.id] ?? bucket.icon,
        ...(bucket.children.length > 0 ? { hasFlyout: true } : {}),
      },
    }));
}

/**
 * What the agency starts pinned with.
 *
 * Ids of real places, not a hand-written list of labels and icons. It was the
 * latter for as long as agency pins were decorative: the capsule drew five
 * chips and nothing could be pinned or unpinned, so the chips did not have to
 * name anywhere you could actually go — and none of them did. Now that the
 * agency has a pin store, every one of these has to resolve, or the row it
 * draws is a dead end.
 *
 * The same five concepts, pointed at the places that exist.
 */
export const agencyPinnedSeed: string[] = [
  // Ask AI and SaaS configurator (Ashwin, Dec 3, 2026): phase 1's set.
  "agency-ask-ai",
  "agency-saas-configurator",
];

/* ------------------------------------------------------------------------ */
/* Proposed changes A–C (Varun's agency nav notes, Dec 9 2026).              */
/* ------------------------------------------------------------------------ */

/** The agency switches from `useProposed()`. All off is the shipped tree. */
export interface AgencyProposedOptions {
  /** A. Custom/niche app links grouped under one "Custom apps" flyout. */
  customApps?: boolean;
  /** B. Sub-accounts: Workflow settings as an open section, full labels. */
  subAccountsFlyout?: boolean;
  /** C. What moves into Settings ▸ Sub-account defaults. */
  defaultsMove?: "off" | "launchpad" | "all";
}

export interface AgencyConfig {
  buckets: AgencyBucket[];
  settingsBucket: AgencyBucket;
  flyouts: Record<string, FlyoutConfig>;
  places: Record<string, AgencyPlace>;
}

/**
 * Sample custom menu links (A). Production piles these up as loose rows at the
 * bottom of the agency sidebar; the shipped demo data has none, so they exist
 * only while the switch is on.
 */
export const AGENCY_CUSTOM_APPS_ID = "agency-custom-apps";
const agencyCustomAppsBucket: AgencyBucket = {
  id: AGENCY_CUSTOM_APPS_ID,
  label: "Custom apps",
  icon: LayoutGrid,
  description: "Links you added to the nav for your own tools.",
  children: [
    child("agency-custom-niche-login", "Niche apps login flow", Link2, "Custom menu link."),
    child("agency-custom-salon", "Salon", Link2, "Custom menu link."),
    child("agency-custom-gym", "Gym niche app", Link2, "Custom menu link."),
    child("agency-custom-home-services", "Home services", Link2, "Custom menu link."),
    child("agency-custom-wavv-admin", "WAVV admin", Link2, "Custom menu link."),
    child("agency-custom-message-hub", "Message hub", Link2, "Custom menu link."),
  ],
};

const SUB_ACCOUNT_DEFAULTS_MOVES = {
  off: [],
  launchpad: ["agency-launchpad-settings"],
  all: [
    "agency-launchpad-settings",
    "agency-workflow-settings",
    "agency-domain-purchase",
  ],
} as const satisfies Record<string, readonly string[]>;

const SHIPPED: AgencyConfig = {
  buckets: agencyBuckets,
  settingsBucket: agencySettingsBucket,
  flyouts: agencyFlyouts,
  places: agencyPlaces,
};

const configCache = new Map<string, AgencyConfig>();

/**
 * The agency tree with the proposed switches applied.
 *
 * Cached per combination, so the flyouts keep their identity across renders
 * (the shell compares panels by identity). All off returns the module
 * constants themselves: the main URL draws exactly what it always has.
 * Moved rows keep their ids, so they open the same pages.
 */
export function agencyConfigFor(o: AgencyProposedOptions = {}): AgencyConfig {
  const move = o.defaultsMove ?? "off";
  const key = `${!!o.customApps}|${!!o.subAccountsFlyout}|${move}`;
  if (key === "false|false|off") return SHIPPED;
  const hit = configCache.get(key);
  if (hit) return hit;

  const moved: readonly string[] = SUB_ACCOUNT_DEFAULTS_MOVES[move];
  const subAccounts = agencyBuckets.find((b) => b.id === "agency-sub-accounts")!;

  const buckets = agencyBuckets.map((b): AgencyBucket => {
    if (b !== subAccounts) return b;
    const children = b.children.filter((c) => !moved.includes(c.id));
    return {
      ...b,
      children,
      ...(o.subAccountsFlyout && children.some((c) => c.id === "agency-workflow-settings")
        ? { openL3: ["agency-workflow-settings"] }
        : {}),
    };
  });
  if (o.customApps) buckets.push(agencyCustomAppsBucket);

  const movedChildren = moved.flatMap((id) => {
    const c = subAccounts.children.find((x) => x.id === id);
    return c ? [c] : [];
  });
  const settingsBucket: AgencyBucket =
    movedChildren.length === 0
      ? agencySettingsBucket
      : {
          ...agencySettingsBucket,
          children: [...agencySettingsBucket.children, ...movedChildren],
          sections: [
            {
              id: "agency-settings-sub-account-defaults",
              label: "Sub-account defaults",
              childIds: movedChildren.map((c) => c.id),
            },
          ],
        };

  const flyouts = Object.fromEntries(
    buckets
      .filter((bucket) => bucket.children.length > 0)
      .map((bucket): [string, FlyoutConfig] => [
        bucket.id,
        // Untouched buckets reuse the shipped panel, identity and all.
        agencyBuckets.includes(bucket) ? agencyFlyouts[bucket.id]! : panelFor(bucket),
      ]),
  );

  const config: AgencyConfig = {
    buckets,
    settingsBucket,
    flyouts,
    places: placesFor(buckets, settingsBucket),
  };
  configCache.set(key, config);
  return config;
}

/**
 * Any place an agency tree can hold, whichever proposed switches are on.
 *
 * For the pin: `PinButton` and `WithPin` are handed a bare id by every surface
 * that lists places, and need to know whether it is the agency's — and so goes
 * to the agency pin store — without each caller threading the live config
 * through. The shipped index plus the one proposal that adds rows (Custom
 * apps) is every id any variant can draw; the defaults move only re-files ids
 * that already exist.
 */
export function anyAgencyPlace(id: string): AgencyPlace | undefined {
  return (
    agencyPlaces[id] ?? agencyConfigFor({ customApps: true }).places[id]
  );
}
