/**
 * Tags and tooltips on Khoi's link, /dark-mode/values (Dec 22, 2026).
 *
 * Written into the page by DarkModeApplier only on that route, and every rule
 * also waits for the app to be dark and for `data-dv-*` on <html>, so
 * /dark-mode and light mode never see it.
 *
 * Literal HighRise hexes, not --hr-* ramps: inside [data-page-theme="dark"]
 * the staging engine flips the ramps (gray-900 is near-white there), and the
 * avatar menu sits inside that scope while the nav does not. One tag has to
 * look the same in both.
 *
 * The tags are found by what they wear: BADGE_TONE's classes (New, Beta, and
 * the Offer tag in its default yellow), the promo row's soft red (inline
 * style), and the settings Tag ("Leaving soon"). Inline colours and other
 * scopes are why every declaration is !important.
 */

type Hue = { s300: string; s400: string; s500: string; s600: string; solidFg: string };

const PRIMARY: Hue = { s300: "#84adff", s400: "#528bff", s500: "#2970ff", s600: "#155eef", solidFg: "#ffffff" };
const WARNING: Hue = { s300: "#fec84b", s400: "#fdb022", s500: "#f79009", s600: "#dc6803", solidFg: "#101828" };
const ERROR: Hue = { s300: "#fda29b", s400: "#f97066", s500: "#f04438", s600: "#d92d20", solidFg: "#ffffff" };

const ON = ':root[data-app-theme="dark"]';

const TAGS: [string, Hue][] = [
  [".bg-fly-badge-bg", PRIMARY],
  [".bg-fly-badge-beta-bg", WARNING],
  ['[style*="--nav-promo-red-bg"]', ERROR],
  ['[class*="rounded-full"][class*="bg-[var(--hr-primary-50)]"][class*="h-[20px]"]', PRIMARY],
  ['[class*="rounded-full"][class*="bg-[var(--hr-warning-50)]"][class*="h-[20px]"]', WARNING],
];

function tagRules(sel: string, h: Hue): string {
  const subtle = `background:color-mix(in srgb, ${h.s500} var(--dv-tag-tint, 15%), transparent)!important;color:${h.s300}!important;box-shadow:none!important`;
  // Amber takes dark ink on its fill; blue and red take white.
  const solid = `background:${h.solidFg === "#ffffff" ? h.s600 : h.s400}!important;color:${h.solidFg}!important;box-shadow:none!important`;
  const outline = `background:transparent!important;color:${h.s300}!important;box-shadow:inset 0 0 0 1px color-mix(in srgb, ${h.s400} 70%, transparent)!important`;
  return [
    `${ON}[data-dv-tags="subtle"] ${sel}{${subtle}}`,
    `${ON}[data-dv-tags="solid"] ${sel}{${solid}}`,
    `${ON}[data-dv-tags="outline"] ${sel}{${outline}}`,
  ].join("\n");
}

/** Every tooltip but the coachmark's own "Try it to continue" hint. */
const TIP = ':is([role="tooltip"]:not([data-nav-tour] *), [data-slot="tooltip-content"])';
const TIP_ARROW = '[data-slot="tooltip-content"] [class*="bg-foreground"]';

const TIPS = [
  `${ON}[data-dv-tip="raised"] ${TIP}{background-color:var(--dv-tip-bg)!important;color:#f2f4f7!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,0.1),0 8px 16px -4px rgba(0,0,0,0.5)!important}`,
  `${ON}[data-dv-tip="raised"] ${TIP_ARROW}{background-color:var(--dv-tip-bg)!important;fill:var(--dv-tip-bg)!important}`,
  `${ON}[data-dv-tip="inverted"] ${TIP}{background-color:#f9fafb!important;color:#101828!important;box-shadow:0 8px 16px -4px rgba(0,0,0,0.5)!important}`,
  `${ON}[data-dv-tip="inverted"] ${TIP_ARROW}{background-color:#f9fafb!important;fill:#f9fafb!important}`,
  `${ON}[data-dv-tip="inverted"] ${TIP} [class*="text-[#94a3b8]"]{color:#667085!important}`,
];

export function darkOverlaysCss(): string {
  return [...TAGS.map(([sel, h]) => tagRules(sel, h)), ...TIPS].join("\n");
}
