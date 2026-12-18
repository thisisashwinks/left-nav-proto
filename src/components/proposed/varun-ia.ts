import {
  AppWindow,
  ArrowUpRight,
  Award,
  BarChart3,
  Blocks,
  BookOpen,
  Bot,
  Boxes,
  Brain,
  Building2,
  Calendar,
  CalendarCheck,
  CalendarCog,
  CalendarDays,
  Car,
  ChartLine,
  ChartPie,
  CircleUser,
  ClipboardList,
  Code,
  Compass,
  CreditCard,
  Database,
  FileSignature,
  FileText,
  FlaskConical,
  FolderOpen,
  Gauge,
  Gift,
  Globe,
  GraduationCap,
  Handshake,
  HeartPulse,
  House,
  IdCard,
  Import,
  KanbanSquare,
  KeyRound,
  LayoutTemplate,
  Link,
  Link2,
  List,
  ListChecks,
  ListFilter,
  ListTodo,
  Mail,
  Medal,
  Megaphone,
  MessageCircle,
  MessagesSquare,
  Mic,
  MonitorSmartphone,
  Newspaper,
  Package,
  Palette,
  Phone,
  Plug,
  Presentation,
  Puzzle,
  QrCode,
  Radar,
  Receipt,
  Repeat,
  ScrollText,
  SearchCheck,
  Settings,
  Share2,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Tag,
  Target,
  TextCursorInput,
  Ticket,
  TicketPercent,
  Timer,
  TrendingUp,
  Users,
  UsersRound,
  Video,
  Wallet,
  Wand,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import type { CatalogueEntry } from "@/components/nav/catalogue-types";

/**
 * Varun's menu set (proposal 12–15, Slack #project-switchyard, Dec 9 2026).
 *
 * A SEPARATE, additive set: it swaps in for the sub-account nav only while
 * `varunMenus` is on (see `withVarunMenus` in varun-menus.ts). Nothing in
 * proposed-ia.ts, catalogue.ts or grouping.ts is restructured for it.
 *
 * Rows point at the proposed tree's existing ids wherever the prototype already
 * has that page (`ia-*`), so they open the same canvas. Rows with no page at
 * all get a lightweight `vr-*` entry below, which opens the generic product page.
 */

export interface VarunRow {
  /** A page id the prototype knows: an `ia-*` product or child, or a `vr-*` entry. */
  id: string;
  label: string;
  icon: LucideIcon;
  /** The label when `varunRenames` is on (13). */
  renamedLabel?: string;
  /** A shortcut to a page whose home is another menu (15). Only drawn with `varunShortcuts`. */
  shortcut?: true;
}

export interface VarunSection {
  /** Empty for a headless lead section. */
  heading: string;
  rows: VarunRow[];
}

export interface VarunMenu {
  id: string;
  label: string;
  /** The L1 label (and flyout title) when `varunRenames` is on. */
  renamedLabel?: string;
  icon: LucideIcon;
  sections: VarunSection[];
}

/* ------------------------------------------------- pages with no prototype page */

const leaf = (id: string, label: string, icon: LucideIcon, blurb: string): CatalogueEntry => ({
  id,
  label,
  icon,
  blurb,
});

/** Pages Varun names that the prototype has nothing for. Generic product page. */
export const varunCatalogue: CatalogueEntry[] = [
  leaf("vr-crm-opps-bulk", "Bulk actions", ListChecks, "Bulk edits across opportunities."),
  leaf("vr-crm-settings", "CRM settings", SlidersHorizontal, "Defaults for contacts, deals, and records."),
  leaf("vr-ai-creator-studio", "Creator studio", Wand, "Build images, video, and copy with AI."),
  leaf("vr-ai-usage", "AI usage", Gauge, "What every agent has used this month."),
  leaf("vr-commerce-receipts", "Receipts", Receipt, "Receipt templates and delivery."),
  leaf("vr-creators-portal-ai", "Client portal AI", Sparkles, "An assistant inside your client portal."),
  leaf("vr-creators-meeting-room", "Meeting room", Video, "Branded video meetings with clients."),
  leaf("vr-settings-conversation-providers", "Conversation providers", MessageCircle, "SMS, email, and WhatsApp providers."),
];

const sc = (id: string, label: string, renamedLabel?: string): VarunRow => ({
  id,
  label,
  icon: ArrowUpRight,
  shortcut: true,
  ...(renamedLabel ? { renamedLabel } : {}),
});

/* ------------------------------------------------------------------ menus */

const CRM: VarunMenu = {
  id: "vr-crm",
  label: "CRM",
  icon: IdCard,
  sections: [
    {
      heading: "Contacts",
      rows: [
        { id: "ia-crm-contacts-list", label: "Smart lists", icon: ListFilter },
        { id: "ia-crm-companies", label: "Companies", icon: Building2 },
        { id: "ia-crm-contacts-tags", label: "Tags", icon: Tag },
        { id: "ia-crm-contacts-scoring", label: "Scoring", icon: Gauge },
        { id: "ia-crm-bulk-actions", label: "Bulk actions", icon: ListChecks },
      ],
    },
    {
      heading: "Conversations",
      rows: [
        { id: "ia-crm-conversations-inbox", label: "Conversations", icon: MessagesSquare },
        { id: "ia-crm-conversations-manual", label: "Manual actions", icon: Phone },
        { id: "ia-crm-conversations-analytics", label: "Conversation analytics", icon: BarChart3 },
      ],
    },
    {
      heading: "Opportunities",
      rows: [
        { id: "ia-crm-opportunities-list", label: "Pipeline", icon: KanbanSquare },
        { id: "ia-crm-opps-list-all", label: "Opportunity list", icon: List },
        { id: "ia-crm-opportunities-forecast", label: "Forecast", icon: TrendingUp },
        { id: "vr-crm-opps-bulk", label: "Bulk actions", icon: ListChecks },
      ],
    },
    {
      heading: "Calendars",
      rows: [
        { id: "ia-crm-calendars", label: "Calendar view", icon: Calendar },
        { id: "ia-crm-calendars-appointments", label: "Appointment list", icon: CalendarCheck },
        { id: "ia-crm-calendars-settings", label: "Calendar settings", icon: CalendarCog },
        { id: "ia-crm-calendars-services", label: "Services", icon: Handshake },
        { id: "ia-crm-calendars-rentals", label: "Rentals", icon: KeyRound },
      ],
    },
    {
      heading: "Work",
      rows: [
        { id: "ia-crm-tasks", label: "Tasks", icon: ListTodo },
        { id: "ia-crm-ticketing", label: "Tickets", icon: Ticket },
        { id: "ia-crm-custom-object", label: "Customer entries", icon: ClipboardList },
      ],
    },
    {
      heading: "Setup",
      rows: [
        { id: "ia-crm-custom-fields", label: "Custom fields", icon: TextCursorInput },
        { id: "ia-crm-custom-values", label: "Custom values", icon: Database },
        { id: "ia-crm-object-settings", label: "Objects", icon: Boxes },
        { id: "ia-marketing-snippets", label: "Templates", icon: FileText },
        { id: "ia-marketing-trigger-links", label: "Trigger links", icon: Link },
        { id: "ia-crm-conversations-settings", label: "Conversation settings", icon: MessageCircle },
        { id: "vr-crm-settings", label: "CRM settings", icon: SlidersHorizontal },
        {
          id: "ia-crm-calendars-connections",
          label: "Connections",
          renamedLabel: "Calendar connections",
          icon: Link2,
        },
        { id: "ia-crm-media", label: "Media storage", icon: FolderOpen },
      ],
    },
    {
      // In today's CRM bucket, named nowhere in Varun's spec.
      heading: "More",
      rows: [
        { id: "ia-crm-policies", label: "Policies", icon: ShieldCheck },
        { id: "ia-crm-vehicles", label: "Vehicles", icon: Car },
        { id: "ia-crm-properties", label: "Properties", icon: House },
      ],
    },
  ],
};

const COMMERCE: VarunMenu = {
  id: "vr-commerce",
  label: "Commerce",
  icon: ShoppingCart,
  sections: [
    {
      heading: "",
      rows: [
        { id: "ia-commerce-invoices", label: "Invoices", icon: Receipt },
        { id: "ia-commerce-documents", label: "Documents", icon: FileSignature },
        { id: "ia-commerce-orders", label: "Orders", icon: ShoppingBag },
      ],
    },
    {
      heading: "Payments",
      rows: [
        { id: "ia-commerce-transactions", label: "Transactions", icon: Wallet },
        { id: "ia-commerce-subscriptions", label: "Subscriptions", icon: Repeat },
        { id: "ia-commerce-payment-links", label: "Payment links", icon: Link2 },
      ],
    },
    {
      heading: "Products",
      rows: [
        { id: "ia-commerce-products", label: "Products", icon: Package },
        { id: "ia-commerce-coupons", label: "Coupons", icon: TicketPercent },
        { id: "ia-commerce-gift-cards", label: "Gift cards", icon: Gift },
      ],
    },
    { heading: "Storefront", rows: [sc("ia-content-stores", "Online stores")] },
    {
      heading: "Setup",
      rows: [
        { id: "vr-commerce-receipts", label: "Receipts", icon: Receipt },
        { id: "ia-commerce-integrations", label: "Payment integrations", icon: CreditCard },
      ],
    },
    { heading: "More", rows: [{ id: "ia-commerce-settings", label: "Settings", icon: Settings }] },
  ],
};

const CREATORS: VarunMenu = {
  id: "vr-creators",
  label: "Client Apps",
  renamedLabel: "Creators",
  icon: GraduationCap,
  sections: [
    {
      heading: "",
      rows: [
        { id: "ia-creators-portal", label: "Client portal", icon: MonitorSmartphone },
        { id: "vr-creators-portal-ai", label: "Client portal AI", icon: Sparkles },
        { id: "ia-creators-courses", label: "Courses", icon: BookOpen },
      ],
    },
    {
      heading: "Communities",
      rows: [
        { id: "ia-creators-communities", label: "Communities", icon: UsersRound },
        { id: "ia-creators-events", label: "Events", icon: CalendarDays },
        { id: "ia-creators-gokollab", label: "GoKollab", icon: Handshake },
      ],
    },
    {
      heading: "",
      rows: [
        { id: "ia-creators-credentials", label: "Credentials", icon: Award },
        { id: "vr-creators-meeting-room", label: "Meeting room", icon: Video },
      ],
    },
  ],
};

const MARKETING: VarunMenu = {
  id: "vr-marketing",
  label: "Marketing",
  icon: Megaphone,
  sections: [
    {
      heading: "Channels",
      rows: [
        { id: "ia-marketing-email", label: "Emails", icon: Mail },
        { id: "ia-marketing-social", label: "Social planner", icon: Share2 },
        { id: "ia-marketing-ads", label: "Ad manager", icon: Target },
        { id: "ia-marketing-messages", label: "Marketing messages", icon: MessageCircle },
        { id: "ia-marketing-prospecting", label: "Prospecting", icon: Radar },
        // A one-row section in the spec; filed under Channels so it keeps a heading.
        { id: "ia-marketing-reputation", label: "Reputation", icon: Star },
      ],
    },
    {
      heading: "Programs",
      rows: [
        { id: "ia-marketing-loyalty", label: "Loyalty", icon: Medal },
        // Another one-row section in the spec.
        { id: "ia-marketing-affiliate", label: "Affiliate manager", icon: Users },
      ],
    },
    {
      heading: "Assets",
      rows: [
        { id: "ia-marketing-snippets", label: "Templates", icon: FileText },
        { id: "ia-marketing-trigger-links", label: "Trigger links", icon: Link },
        { id: "ia-marketing-brand-boards", label: "Brand boards", icon: Palette },
        { id: "ia-marketing-countdown", label: "Countdown timer", icon: Timer },
      ],
    },
    {
      heading: "More",
      rows: [
        { id: "ia-marketing-ai-visibility", label: "AI and search visibility", icon: SearchCheck },
        { id: "ia-marketing-preferences", label: "Preference management", icon: SlidersHorizontal },
      ],
    },
  ],
};

const SITES: VarunMenu = {
  id: "vr-sites",
  label: "Sites",
  icon: LayoutTemplate,
  sections: [
    {
      heading: "Pages",
      rows: [
        { id: "ia-content-sites", label: "Funnels", icon: Workflow },
        { id: "ia-content-websites", label: "Websites", icon: Globe },
        { id: "ia-content-stores", label: "Stores", icon: Store },
        { id: "ia-content-blogs", label: "Blogs", icon: Newspaper },
        { id: "ia-content-webinars", label: "Webinars", icon: Presentation },
        { id: "ia-content-wordpress", label: "WordPress", icon: Code },
        { id: "ia-content-ai-studio", label: "Vibe", icon: Wand },
      ],
    },
    {
      heading: "Capture",
      rows: [
        { id: "ia-content-forms-list", label: "Forms", icon: TextCursorInput },
        { id: "ia-content-surveys", label: "Surveys", icon: ClipboardList },
        { id: "ia-content-quizzes", label: "Quizzes", icon: ListChecks },
        { id: "ia-content-chat", label: "Chat widget", icon: MessageCircle },
        { id: "ia-content-qr", label: "QR codes", icon: QrCode },
      ],
    },
    {
      heading: "Traffic and tracking",
      rows: [
        { id: "ia-content-seo", label: "SEO", icon: SearchCheck },
        { id: "ia-content-analytics", label: "Analytics", icon: ChartPie },
        { id: "ia-content-tracking", label: "External tracking", icon: Radar },
      ],
    },
    {
      heading: "Domains",
      rows: [
        { id: "ia-content-domains-list", label: "Domains", icon: Globe },
        { id: "ia-content-redirects", label: "URL redirects", icon: Repeat },
      ],
    },
  ],
};

const AI: VarunMenu = {
  id: "vr-ai",
  label: "AI",
  icon: Sparkles,
  sections: [
    {
      heading: "Agents",
      rows: [
        { id: "ia-ai-agent-studio", label: "Agent studio", icon: Bot },
        { id: "ia-ai-voice", label: "Voice AI", icon: Mic },
        { id: "ia-ai-conversation", label: "Conversation AI", icon: MessagesSquare },
        { id: "ia-ai-content", label: "Content AI", icon: FileText },
        { id: "ia-ai-templates", label: "Agent templates", icon: LayoutTemplate },
        { id: "ia-ai-knowledge", label: "Knowledge base", icon: BookOpen },
      ],
    },
    {
      heading: "Build",
      rows: [
        { id: "ia-ai-studio", label: "Vibe", icon: Wand },
        { id: "vr-ai-creator-studio", label: "Creator studio", icon: Palette },
      ],
    },
    {
      heading: "Monitor",
      rows: [
        { id: "ia-ai-logs", label: "Agent logs", icon: ScrollText },
        { id: "ia-ai-evaluations", label: "Agent health", icon: HeartPulse },
        { id: "vr-ai-usage", label: "AI usage", icon: Gauge },
      ],
    },
    {
      heading: "More",
      rows: [
        { id: "ia-ai-getting-started", label: "Getting started", icon: Compass },
        { id: "ia-ai-industry", label: "Industry agents", icon: Building2 },
        { id: "ia-ai-memory", label: "AI memory", icon: Brain },
      ],
    },
  ],
};

const REPORTING: VarunMenu = {
  id: "vr-reporting",
  label: "Reporting",
  icon: ChartLine,
  sections: [
    { heading: "Reports", rows: [{ id: "ia-reporting-custom", label: "Custom reports", icon: ChartPie }] },
    {
      // Stock name "Reports"; varun-menus.ts applies the rename.
      heading: "Reports",
      rows: [
        { id: "ia-reporting-google", label: "Google ads", icon: Target },
        { id: "ia-reporting-meta", label: "Facebook ads", icon: Target },
        { id: "ia-reporting-attribution", label: "Attribution", icon: TrendingUp },
        { id: "ia-reporting-call", label: "Call", icon: Phone },
        { id: "ia-reporting-appointment", label: "Appointment", icon: CalendarCheck },
        { id: "ia-reporting-agent", label: "Agent", icon: Bot },
        { id: "ia-reporting-audit", label: "Local marketing audit", icon: SearchCheck },
      ],
    },
    {
      heading: "More analytics",
      rows: [
        sc("ia-crm-conversations-analytics", "Conversation analytics"),
        sc("ia-crm-opportunities-forecast", "Opportunity forecast"),
        sc("ia-content-analytics", "Site analytics"),
        sc("ia-creators-courses-analytics", "Course analytics"),
      ],
    },
  ],
};

/** Index of the Reporting section whose heading `varunRenames` changes. */
export const VARUN_STANDARD_REPORTS = { menuId: "vr-reporting", sectionIndex: 1, renamed: "Standard reports" };

const INTEGRATIONS: VarunMenu = {
  id: "vr-integrations",
  label: "Integrations",
  icon: Blocks,
  sections: [
    {
      heading: "Apps",
      rows: [
        { id: "ia-integrations-lead-connector", label: "Integrations", icon: Plug },
        sc("ia-integrations-marketplace", "Marketplace apps"),
        { id: "ia-integrations-private", label: "Private integrations", icon: Puzzle },
      ],
    },
    {
      heading: "Connections",
      rows: [
        sc("vr-settings-conversation-providers", "Conversation providers"),
        sc("ia-commerce-integrations", "Payment integrations"),
        sc("ia-crm-calendars-connections", "Connections", "Calendar connections"),
        sc("ia-content-domains-list", "Domains"),
      ],
    },
  ],
};

/**
 * Settings keeps the proposed tree's bucket id, so the shell still anchors it
 * at the bottom of the nav and opens it as the Settings flyout.
 */
const SETTINGS: VarunMenu = {
  id: "ia-settings",
  label: "Settings",
  icon: Settings,
  sections: [
    {
      heading: "Account",
      rows: [
        { id: "ia-settings-business", label: "Company", icon: Building2 },
        { id: "ia-settings-profile", label: "My profile", icon: CircleUser },
        { id: "ia-settings-users", label: "Team", icon: Users },
        { id: "ia-settings-billing", label: "Billing", icon: CreditCard },
      ],
    },
    {
      heading: "Communications",
      rows: [
        { id: "ia-settings-comms-phone-numbers", label: "Phone system", icon: Phone },
        { id: "vr-settings-conversation-providers", label: "Conversation providers", icon: MessageCircle },
        { id: "ia-settings-comms-additional", label: "Preferences", icon: SlidersHorizontal },
      ],
    },
    {
      heading: "Data",
      rows: [
        { id: "ia-settings-import", label: "Import data", icon: Import },
        { id: "ia-settings-audit", label: "Audit logs", icon: ScrollText },
        sc("ia-crm-custom-fields", "Custom fields"),
        sc("ia-crm-custom-values", "Custom values"),
        sc("ia-crm-contacts-tags", "Tags"),
      ],
    },
    {
      heading: "Apps and previews",
      rows: [
        { id: "ia-integrations-marketplace", label: "App marketplace", icon: AppWindow },
        { id: "ia-settings-labs", label: "Labs", icon: FlaskConical },
      ],
    },
  ],
};

/** The flyout menus, in sidebar order. Settings is anchored separately. */
export const VARUN_MENUS: readonly VarunMenu[] = [
  CRM,
  COMMERCE,
  CREATORS,
  MARKETING,
  SITES,
  AI,
  REPORTING,
  INTEGRATIONS,
  SETTINGS,
];

/** Top-level links that open a page directly (no flyout). */
export const VARUN_TOP_LINKS: readonly { id: string; label: string }[] = [
  { id: "ia-reporting-dashboard", label: "Dashboard" },
  { id: "ia-ai-ask", label: "Ask AI" },
  { id: "ia-automation-workflows", label: "Automations" },
];

/**
 * Sidebar order (12): Dashboard, Ask AI / CRM, Commerce, Client Apps /
 * Marketing, Sites, Automations, AI / Reporting, Integrations. Anything
 * unlisted (custom links) follows, as `applyOrder` appends it.
 */
export const VARUN_L1_ORDER: readonly string[] = [
  "ia-reporting-dashboard",
  "ia-ai-ask",
  "vr-crm",
  "vr-commerce",
  "vr-creators",
  "vr-marketing",
  "vr-sites",
  "ia-automation-workflows",
  "vr-ai",
  "vr-reporting",
  "vr-integrations",
];
