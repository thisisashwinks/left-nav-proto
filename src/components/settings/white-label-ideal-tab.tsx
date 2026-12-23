"use client";

import { logoTraits } from "@/lib/logo-traits";
import { useNavTemplates } from "@/components/nav/nav-templates";
import { scrollToSection } from "@/lib/scroll-to-section";
import { addLeaveGuard } from "@/components/branding/customize-panel";
import { Modal } from "@/components/page/modal";
import { brandInitials, logoName, trimLogo } from "@/lib/logo-trim";
import { AvatarPreviewEditor } from "./avatar-preview-editor";
import { LegacyLogoField } from "./legacy-logo-field";
import { BrandBar } from "./brand-bar";
import { activeBrand, setActiveDetails, useBrands } from "./brands-store";
import { SingleLogoField } from "./single-logo-field";
import { CustomThemePlace, useAgencyLogoColors } from "@/components/branding/branding-controls";
import { avatarTile } from "@/design/branding";
import { AccountLogo } from "@/components/accounts/account-logo";

/** The seeded rule (two words → both first letters), for names not read off a logo. */
function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length > 1) return (words[0]![0]! + words[1]![0]!).toUpperCase();
  return brandInitials(words[0] ?? "?");
}
import * as React from "react";
import { ChevronDown, Code, Info, Mail, Plus, Pencil, Trash2, TriangleAlert, X } from "lucide-react";
import type { Account } from "@/components/accounts/accounts-data";
import { accounts as ALL_ACCOUNTS, agency as SEED_AGENCY } from "@/components/accounts/accounts-data";
import { useTheme } from "@/components/theme/theme-provider";
import { useBrand } from "@/components/accounts/brand-store";
import { useLabs } from "./labs-state";
import { useNewNavAccess } from "./new-nav-access";
import { NewNavCodeToggleRow } from "./new-nav-code-toggle";
import { useCustomCode } from "./custom-code-store";
import { BrandAssetRow } from "./logo-upload-field";
import { Field, HeaderSave } from "./white-label-parts";
import { CodeBlock, ThemeChoice } from "./white-label-ideal";
import { cn } from "@/lib/utils";
import { useBrandingOptional } from "@/components/branding/branding-provider";

/**
 * White label, redesigned whole.
 *
 * The code half is the same idea as the code-only option — one group per
 * navigation, each with its own CSS and JS — and everything around it is
 * rebuilt, because the page the groups sit in has its own problems that
 * predate Switchyard entirely.
 *
 * WHAT CHANGED, AND WHY.
 *
 * One Save for the FORM, and one per editor. Production gives every section
 * its own Cancel and Save over one form, so an agency who edits the logo, a
 * domain and the CSS has to find and press three buttons, and nothing says
 * which of their edits are committed. The form half of this page answers that
 * with one bar: it appears when anything is unsaved, counts what is pending,
 * and commits the lot. "2 unsaved changes" is a fact a person can check
 * against what they remember doing.
 *
 * Appearance is the exception, and it is deliberate — Ashwin, Oct 27. A
 * stylesheet, a script and a theme are three separate pieces of work that
 * happen to share a page: you write the CSS, look at it, then start on the
 * JS. Folding them into the page's Save means committing two of them to
 * check one, and it puts the control for a 200-line editor at the bottom of
 * a scroll, where it is out of sight at the moment it is wanted. So each
 * editor and the theme carry their own Save, shown only while that one piece
 * is dirty, and the page's bar counts the form alone.
 *
 * Headings above their content, not beside it. Production spends a 224px
 * column on a two-word label and then runs a code editor in what is left.
 * Stacking gives the editors and the domain rows the full width, and a
 * heading directly above its fields is read as belonging to them without the
 * reader having to track across a gap.
 *
 * Four groups, in the order the questions get asked: who you are, where you
 * live, what you promise, how it looks. Appearance comes last because it is
 * the only part that differs per navigation, and putting the one complicated
 * thing at the end means the first three are a form rather than a decision.
 *
 * Nothing warns. There is no toggle, no "may break it", no greyed control —
 * the whole category of warning on this page exists because one set of fields
 * served two navigations, and that is the thing this undoes.
 */

/**
 * Multiple brands (Dec 4, 2026): the page below is remounted per brand so
 * every field starts from that brand (see brands-store). The brand bar stays
 * outside it, so a switch never remounts the bar; it's laid over the right
 * end of the content column's title row, with the side menu running from
 * the top of the tab.
 */
export function WhiteLabelIdealTab(props: { agency: Account; themeSlot?: React.ReactNode }) {
  const { activeId } = useBrands();
  return (
    <div className="relative w-full">
      <div className="absolute top-0 right-0 z-[5]">
        <BrandBar />
      </div>
      <WhiteLabelIdealBody key={activeId} {...props} />
    </div>
  );
}

function WhiteLabelIdealBody({
  agency,
  themeSlot = null,
}: {
  agency: Account;
  /** Sidebar theme, drawn right under Brand (Nov 26, 2026). */
  themeSlot?: React.ReactNode;
}) {
  // Custom code stays folded until asked for (Nov 26, 2026).
  const [codeOpen, setCodeOpen] = React.useState(false);
  /*
   * Sections (Nov 26, 2026): all open, everything but Brand and Theme
   * folded, or every section a full accordion — with or without a side
   * menu that scrolls to each one (proto wlSections, wlNav).
   */
  const wlProto = useBrandingOptional()?.proto;
  // The separate Color mode / Appearance accordion (Dec 23, 2026), drawn by the branding section.
  const modeShown = (wlProto?.themeMode ?? true) && (wlProto?.themeModeLayout ?? "separate") === "separate";
  const modeTitle = (wlProto?.modeLabel ?? "color-mode") === "appearance" ? "Appearance" : "Color mode";
  const sectionsMode = wlProto?.wlSections ?? "open";
  const collapse = sectionsMode === "fold";
  const acc = sectionsMode === "accordion";
  const navMode = wlProto?.wlNav ?? "side";
  const navOn = navMode !== "none";
  // Tabs (Nov 26, 2026): the menu shows one section at a time.
  const tabs = navMode === "tabs";
  // Grouped menu (proto wlMenu, Dec 3, 2026): Advanced sits inside Theming, so it shows with that tab.
  const grouped = wlProto?.wlMenu === "grouped";
  /*
   * Compact By navigation (Dec 4, 2026, default): New navigation is Logos,
   * Themes, and Advanced (Custom CSS and JS inside Advanced); Legacy
   * navigation is one item at the bottom — a drawer, or one page.
   */
  const compact = grouped && (wlProto?.wlGroupStyle ?? "compact") === "compact";
  const legacyPage = compact && wlProto?.legacyMenu === "page";
  /*
   * Dec 4, 2026: the New navigation part shows only once the agency turns the
   * new navigation on in Labs. Advanced sits inside Themes behind a button
   * (proto advancedIn), and Custom code is its own section (in the menu or not).
   * Legacy Branding shows only while the new navigation is off.
   */
  /*
   * Dec 8, 2026: two Labs flags. The New navigation part needs "Customize
   * theming and branding for the new navigation" (menu "full"); with proto
   * navFlagScope "themes", the new navigation alone brings Logos ("logos").
   */
  const navAccess = useNewNavAccess();
  const newNavOn = navAccess.menu !== "none";
  const newNavFull = navAccess.menu === "full";
  const advInThemes = compact && (wlProto?.advancedIn ?? "section") === "themes";
  const codeInMenu = wlProto?.codeInMenu ?? true;
  const legacyBrandOn = !newNavOn && (wlProto?.legacyLogoSection ?? true);
  /*
   * Dec 10, 2026 (default): Logos sits up top with Brand details, Policies,
   * and Domains, outside both navigation groups. Compact layout only, and only
   * once the new navigation is on (it's the new navigation's logo).
   */
  const logosAt = wlProto?.logosPlace ?? "first";
  const logosTop = compact && newNavOn && logosAt !== "newNav";
  // First in the list (Dec 10, 2026, default), or after Domains.
  const logosFirst = logosTop && logosAt === "first";
  // Grouped opens on its first item, Brand details (Dec 4, 2026).
  const [activeSec, setActiveSec] = React.useState(grouped && !logosFirst ? "wl-details" : "wl-brand");
  const sectionOf = (id: string) =>
    grouped && !compact && id === "wl-advanced"
      ? "wl-theme"
      : legacyPage && id.startsWith("wl-legacy-")
        ? "wl-legacy"
        : id;
  const off = (id: string) => tabs && activeSec !== sectionOf(id);
  // A request to open a section (Customize theme, the side menu) also picks its tab.
  React.useEffect(() => {
    if (!tabs) return;
    const on = (e: Event) => setActiveSec((e as CustomEvent<string>).detail);
    window.addEventListener("wl-open-section", on);
    return () => window.removeEventListener("wl-open-section", on);
  }, [tabs]);
  // Save and Cancel in each accordion's header instead of its foot.
  const saveTop = acc && wlProto?.wlSavePlace === "top";
  const advancedOn = wlProto?.themeSet === "advanced";
  const labs = useLabs();
  const code = useCustomCode();
  const brand = useBrand();
  const { navTheme, setNavTheme } = useTheme();
  /*
   * Production's look, or the flat form. See WHITE_LABEL_LAYOUTS.
   * Same fields and copy either way; only the frame changes. Ashwin, Nov 9.
   */
  const cards = useTheme().effective.whiteLabelLayout === "cards";
  // Hidden by default (Nov 26, 2026): the multiple-brands notice is noise here.
  const [noticeOn, setNoticeOn] = React.useState(false);

  const onOldNav = ALL_ACCOUNTS.filter((a) => !labs.accountOn(a.id));
  const oldCount = onOldNav.length;
  const newCount = ALL_ACCOUNTS.length - oldCount;

  /*
   * One draft for the page.
   *
   * Held flat rather than per-section because the Save is per-page: a
   * section-shaped state would have to be reassembled on every save and
   * every cancel, and the count below reads more honestly off one object.
   */
  // The brand being edited (Dec 4, 2026): its details seed the form, and Save writes them back.
  const brandDetails = activeBrand(useBrands()).details;
  const initial = React.useMemo(
    () => ({
      brandName: brandDetails.brandName,
      brandEmail: brandDetails.brandEmail,
      brandPhone: brandDetails.brandPhone,
      privacy: brandDetails.privacy,
      terms: brandDetails.terms,
    }),
    // Seeded once per brand; the page remounts on a switch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [form, setForm] = React.useState(initial);
  const [saved, setSaved] = React.useState(initial);
  React.useEffect(() => {
    if (saved !== initial) setActiveDetails(saved);
  }, [saved, initial]);
  const [domain, setDomain] = React.useState(brandDetails.domain);
  const set = (k: keyof typeof initial, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  /*
   * The two logos are part of the Brand card's draft (Nov 23): picking one
   * previews here, and only Save changes puts it in the sidebar; Cancel
   * drops it. `undefined` = untouched, `null` = removed.
   *
   * A full logo is trimmed of empty margin on the way in, and the name it
   * carries fills Brand name — which, saved, renames the agency and its
   * initials avatar.
   */
  // Simple and Upload modal (Dec 2, 2026): an upload saves at once — in
  // Upload modal, on the crop modal's Save logo. Only Full drafts logos.
  const autoSave = wlProto?.brandingPhase !== "full";
  // Toasts go through the nav's notifier, which every page shows.
  const notify = useNavTemplates().notify;
  const [logoDraft, setLogoDraft] = React.useState<{ wordmark?: string | null; icon?: string | null }>({});
  const [iconError, setIconError] = React.useState<string | null>(null);
  /*
   * The avatar's initials (Nov 24): follow Brand name until edited here.
   */
  const [initialsDraft, setInitialsDraft] = React.useState<string | null>(null);
  const savedInitials = brand.names[agency.id]?.initials ?? initialsOf(saved.brandName);
  const shownInitials =
    initialsDraft ??
    (form.brandName !== saved.brandName ? brandInitials(form.brandName.trim().split(/\s+/)[0] || "?") : savedInitials);
  const shownWordmark = logoDraft.wordmark === undefined ? agency.wordmarkSrc : logoDraft.wordmark ?? undefined;
  const shownIcon = logoDraft.icon === undefined ? agency.logoSrc : logoDraft.icon ?? undefined;
  // Sidebar avatar colour (Nov 26, 2026): the brand store's tile, as onboarding sets it.
  const logoColors = useAgencyLogoColors();
  const avatarStyle = useBrandingOptional()?.proto.avatarStyle ?? "solid";
  const avatarTileNow = brand.avatars[agency.id];
  const avatarLogo = {
    ...agency.logo,
    initials: shownInitials,
    ...(avatarTileNow ? { from: avatarTileNow.from, to: avatarTileNow.to, brandTile: true } : {}),
  };
  const logosDirty =
    logoDraft.wordmark !== undefined || logoDraft.icon !== undefined || (initialsDraft !== null && initialsDraft !== savedInitials);

  const pickWordmark = async (src: string, fileName?: string) => {
    const [trimmed, name] = await Promise.all([trimLogo(src), logoName(src, fileName)]);
    // Simple branding (phase 1, Dec 1, 2026): an upload saves at once.
    if (autoSave) {
      brand.set(agency.id, "wordmarkSrc", trimmed);
      notify("Logo saved.");
    }
    else setLogoDraft((d) => ({ ...d, wordmark: trimmed }));
    if (name) set("brandName", name);
  };
  const pickIcon = (src: string) => {
    // Simple: no shape or size checks, and the upload saves at once.
    if (autoSave) {
      setIconError(null);
      brand.set(agency.id, "logoSrc", src);
      notify("Square logo saved.");
      return;
    }
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight;
      if (Math.abs(w - h) > 2) return setIconError("Use a square image, like 512 × 512 px.");
      if (w < 128) return setIconError("Use an image at least 128 × 128 px. 560 × 560 px or larger is best.");
      setIconError(null);
      setLogoDraft((d) => ({ ...d, icon: src }));
    };
    img.src = src;
  };

  /*
   * Upload modal (Dec 2, 2026): a square or tall file uploaded as the full
   * logo can go to the sidebar icon instead. The full logo is cleared so the
   * header shows the icon and the agency name.
   */
  const useAsIcon = (src: string) => {
    setIconError(null);
    if (autoSave) {
      brand.set(agency.id, "logoSrc", src);
      brand.clear(agency.id, "wordmarkSrc");
    } else {
      setLogoDraft((d) => ({ ...d, icon: src, wordmark: null }));
    }
    notify("Square logo saved. Your agency name shows in the header.");
  };

  /** What Save does for the Brand card: logos to the store, name to the agency. */
  const commitBrand = () => {
    if (logoDraft.wordmark !== undefined) {
      if (logoDraft.wordmark) brand.set(agency.id, "wordmarkSrc", logoDraft.wordmark);
      else brand.clear(agency.id, "wordmarkSrc");
    }
    if (logoDraft.icon !== undefined) {
      if (logoDraft.icon) brand.set(agency.id, "logoSrc", logoDraft.icon);
      else brand.clear(agency.id, "logoSrc");
    }
    const name = form.brandName.trim() || saved.brandName;
    const initials = shownInitials || brandInitials(name.split(/\s+/)[0]!);
    if (name !== SEED_AGENCY.name || initials !== initialsOf(SEED_AGENCY.name)) {
      brand.setName(agency.id, { name, initials });
    } else {
      brand.setName(agency.id, null);
    }
    setInitialsDraft(null);
    setLogoDraft({});
    setIconError(null);
  };
  /*
   * Leaving with unsaved logos (Dec 1, 2026): the same ask as an unapplied
   * theme. Save keeps them, Discard drops them, then the tab changes.
   */
  const [leavingLogos, setLeavingLogos] = React.useState<(() => void) | null>(null);
  // Logos, and the Brand name an upload fills in: the whole Brand section.
  const brandDirtyRef = React.useRef(false);
  React.useEffect(
    () =>
      addLeaveGuard((go) => {
        if (!brandDirtyRef.current) return false;
        setLeavingLogos(() => go);
        return true;
      }),
    [],
  );
  const cancelBrand = () => {
    setInitialsDraft(null);
    setLogoDraft({});
    setIconError(null);
  };

  const [oldCss, setOldCss] = React.useState(code.css);
  const [oldJs, setOldJs] = React.useState(code.js);
  const [theme, setTheme] = React.useState(navTheme);
  const [newCss, setNewCss] = React.useState(code.newCss);
  const [newJs, setNewJs] = React.useState(code.newJs);

  // The theme is also driven from the prototype's controls; adjust during
  // render so a change there is not overwritten by a stale draft on save.
  const [seenTheme, setSeenTheme] = React.useState(navTheme);
  if (seenTheme !== navTheme) {
    setSeenTheme(navTheme);
    setTheme(navTheme);
  }

  /*
   * What is pending, itemised.
   *
   * Counted as fields rather than as sections, because that is what the
   * person did. "2 unsaved changes" after editing a brand name and a URL is
   * checkable; "2 sections" is not.
   */
  const pending = [
    logoDraft.wordmark !== undefined,
    logoDraft.icon !== undefined,
    form.brandName !== saved.brandName,
    form.brandEmail !== saved.brandEmail,
    form.brandPhone !== saved.brandPhone,
    form.privacy !== saved.privacy,
    form.terms !== saved.terms,
  ].filter(Boolean).length;

  /*
   * The form's own Cancel and Save. Appearance is not in either: each editor
   * commits itself, so counting a dirty stylesheet here would offer two ways
   * to save one thing and disagree about whether it was saved.
   */
  const revert = () => {
    setForm(saved);
    cancelBrand();
  };
  const commit = () => {
    commitBrand();
    setSaved(form);
  };

  /* Per-card Cancel and Save, for the cards layout: each owns its keys. */
  const sectionSave = (keys: (keyof typeof initial)[]) => ({
    dirty: keys.some((k) => form[k] !== saved[k]),
    onCancel: () =>
      setForm((f) => ({ ...f, ...Object.fromEntries(keys.map((k) => [k, saved[k]])) })),
    onSave: () =>
      setSaved((sv) => ({ ...sv, ...Object.fromEntries(keys.map((k) => [k, form[k]])) })),
  });
  const brandKeys = sectionSave(["brandName", "brandEmail", "brandPhone"]);
  const brandSave = {
    dirty: brandKeys.dirty || logosDirty,
    onCancel: () => {
      brandKeys.onCancel();
      cancelBrand();
    },
    onSave: () => {
      const logos = logosDirty;
      commitBrand();
      brandKeys.onSave();
      // Say it landed (Dec 1, 2026): the sidebar previews before Save, so the save itself is silent otherwise.
      notify(logos ? "Logo saved." : "Brand details saved.");
    },
  };
  React.useEffect(() => {
    brandDirtyRef.current = brandSave.dirty;
  });
  const policySave = sectionSave(["privacy", "terms"]);

  // Theme and Advanced come from the branding section; frame them to match.
  const themedSlot = React.isValidElement(themeSlot)
    ? React.cloneElement(themeSlot as React.ReactElement<{ frame?: ThemeFrame; advancedInTheme?: boolean }>, {
        advancedInTheme: advInThemes,
        frame: (part, node, save) =>
          off(`wl-${part}`) ? null : acc ? (
            <AccordionSection
              key={`${part}-acc`}
              id={`wl-${part}`}
              title={part === "mode" ? modeTitle : part === "theme" ? (compact ? "Themes" : grouped ? "Theming" : "Theme") : "Advanced"}
              {...(grouped && part !== "mode" ? { titleExtra: newNavMark } : {})}
              sub={
                part === "mode"
                  ? "Light, dark, or system. Just for you; other admins keep their own."
                  : (part === "theme"
                  ? grouped
                    ? "Sidebar colors for the new navigation, on every sub-account."
                    : "Sidebar colors for every sub-account."
                  : compact
                    ? advancedSub
                    : "Font, gradient, font size, corners, and item colors.") +
                (grouped && soonNote ? (part === "theme" ? " Platform-wide theming is coming soon." : " Platform-wide options are coming soon.") : "")
              }
              defaultOpen={part === "theme" || part === "mode" || tabs}
              {...(saveTop && save ? { save } : {})}
            >
              {node(true, saveTop)}
              {compact && part === "advanced" ? codeInAdvanced : null}
            </AccordionSection>
          ) : (
            <div key={part} id={`wl-${part}`} className="flex scroll-mt-[16px] flex-col gap-[20px]">
              {node(false)}
              {compact && part === "advanced" ? codeInAdvanced : null}
            </div>
          ),
      })
    : themeSlot;
  // Compact: the Custom theme editor in Advanced or beside the presets (needs Advanced on to sit there).
  const customPlace: "tab" | "advanced" | null = compact
    ? wlProto?.customThemePlace === "advanced" && advancedOn
      ? "advanced"
      : "tab"
    : null;
  const placedThemeSlot = <CustomThemePlace.Provider value={customPlace}>{themedSlot}</CustomThemePlace.Provider>;
  // Static: the second brand is a whole flow (Ashwin scoped this to one).
  // Add brand lives in the brand bar above the page now (Dec 4, 2026).
  const addBrand = null;
  // Logo and icon layout (Dec 2, 2026): side by side by default, Sidebar avatar under both.
  const layout = wlProto?.brandAssetLayout ?? "pair-below";
  const pair = layout !== "stacked";
  const placeTile: "below" | "beside" | undefined = layout === "pair-below" ? "below" : layout === "pair-beside" ? "beside" : undefined;
  // Sidebar avatar: title over the avatar and its controls (default) or beside them (Dec 2, 2026).
  /*
   * Same square logo in both slots (Dec 2, 2026): the header shows it, the
   * rail shows initials instead of repeating it — so the avatar stays live.
   */
  const iconIsLogo = useSameSquare(shownIcon, shownWordmark);
  const avatarOff = Boolean(shownIcon) && !iconIsLogo;
  const avatarStacked = wlProto?.avatarPlace !== "beside";
  // Initials editor (proto avatarEdit, Dec 2, 2026): typed into the avatar by default.
  const avatarEditor = (
    <AvatarPreviewEditor
      mode={wlProto?.avatarEdit ?? "inline"}
      initials={shownInitials}
      onInitials={setInitialsDraft}
      onResetInitials={() => setInitialsDraft(null)}
      color={avatarTileNow?.color ?? "#475467"}
      logoColors={logoColors}
      style={avatarStyle}
      onColor={(c) => brand.setAvatar(agency.id, { ...avatarTile(c, avatarStyle), color: c, custom: true })}
      preview={<AccountLogo logo={avatarLogo} size={40} radius={10} />}
    />
  );
  const avatarBlock = (
              wlProto?.sidebarAvatar === false || wlProto?.squareChoice !== "separate" ? null : /*
                Sidebar avatar, inside the icon's card (Nov 26, 2026): title,
                then the avatar, then initials and colour. Stays visible once
                an icon is uploaded, dimmed and inert, so it is clear what
                comes back if the icon is removed.
              */
              <div
                aria-disabled={avatarOff ? true : undefined}
                className={cn(
                  avatarStacked
                    ? "flex flex-col gap-y-[12px]"
                    : "flex flex-col gap-y-[12px] @[620px]:flex-row @[620px]:items-center @[620px]:gap-x-[32px]",
                  avatarOff && "pointer-events-none opacity-50 select-none",
                )}
              >
                <div className={cn("flex min-w-0 flex-col gap-[2px]", !avatarStacked && "@[620px]:max-w-[400px] @[620px]:flex-1")}>
                  <span className="text-[14px] leading-[20px] font-semibold text-pg-heading">Sidebar avatar</span>
                  <p className="text-[13px] leading-[18px] text-pg-muted">
                    {iconIsLogo
                      ? "Shown in the rail, since your sidebar icon is the same as your logo."
                      : shownIcon
                        ? "Not shown while you have an icon uploaded."
                        : "Shown as your sidebar icon until you upload one."}
                  </p>
                </div>
                <div className="@[620px]:shrink-0">{avatarEditor}</div>
              </div>
  );
  /*
   * Square logo or initials (Dec 2, 2026, Ashwin): one card, one choice.
   * An uploaded square logo means "upload"; choosing initials puts it aside
   * (choosing upload again brings it back) and the rail shows the initials.
   */
  const squareChoice = wlProto?.sidebarAvatar === false ? "none" : wlProto?.squareChoice ?? "radio";
  const choose = squareChoice === "radio" || squareChoice === "segmented" || squareChoice === "link";
  const squarePickRef = React.useRef<(() => void) | null>(null);
  const [squarePick, setSquarePick] = React.useState<"upload" | "initials">("initials");
  const squareStash = React.useRef<string | undefined>(undefined);
  const squareMode: "upload" | "initials" = shownIcon ? "upload" : squarePick;
  const pickSquare = (m: "upload" | "initials") => {
    if (m === squareMode) return;
    setSquarePick(m);
    if (m === "initials" && shownIcon) {
      squareStash.current = shownIcon;
      if (autoSave) brand.clear(agency.id, "logoSrc");
      else setLogoDraft((d) => ({ ...d, icon: null }));
    }
    if (m === "upload" && squareStash.current) {
      const back = squareStash.current;
      squareStash.current = undefined;
      if (autoSave) brand.set(agency.id, "logoSrc", back);
      else setLogoDraft((d) => ({ ...d, icon: back }));
    }
  };
  const squareOptions = [
    { id: "upload", label: "Upload a logo" },
    { id: "initials", label: "Use initials" },
  ] as const;
  const linkBtn = "motion-tap self-start text-[13px] leading-[18px] font-semibold text-[var(--hr-primary-600)] hover:underline";
  const squareChoiceNode = !choose || squareChoice === "link" ? undefined : squareChoice === "radio" ? (
    <div role="radiogroup" aria-label="Square logo" className="flex flex-wrap gap-x-[20px] gap-y-[8px]">
      {squareOptions.map((o) => (
        <label key={o.id} className="flex cursor-pointer items-center gap-[8px] text-[14px] leading-[20px] text-pg-text">
          <input
            type="radio"
            name="wl-square-logo"
            checked={squareMode === o.id}
            onChange={() => pickSquare(o.id)}
            className="size-[16px] cursor-pointer accent-[var(--hr-primary-600)]"
          />
          {o.label}
        </label>
      ))}
    </div>
  ) : (
    <div role="radiogroup" aria-label="Square logo" className="inline-flex self-start rounded-[8px] bg-pg p-[2px] shadow-[inset_0_0_0_1px_var(--pg-border)]">
      {squareOptions.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={squareMode === o.id}
          onClick={() => pickSquare(o.id)}
          className={cn(
            "motion-tap h-[28px] rounded-[6px] px-[12px] text-[13px] leading-[18px] font-medium",
            squareMode === o.id ? "bg-pg-surface text-pg-heading shadow-[0_1px_2px_rgba(16,24,40,0.08),inset_0_0_0_1px_var(--pg-border)]" : "text-pg-muted hover:text-pg-heading",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
  // Initials chosen: the avatar takes the upload tile's place.
  const squareSwap =
    choose && squareMode === "initials" ? (
      squareChoice === "link" ? (
        <div className="flex flex-col gap-[8px]">
          {avatarEditor}
          <button
            type="button"
            className={linkBtn}
            onClick={() => {
              setSquarePick("upload");
              squarePickRef.current?.();
            }}
          >
            Upload a logo instead
          </button>
        </div>
      ) : (
        avatarEditor
      )
    ) : undefined;
  // Side by side (default): upload tile, "or", initials — one row; the initials go once a logo is in.
  const squareAside =
    squareChoice === "beside" && !shownIcon ? (
      <div className="flex items-center gap-[16px] pt-[16px]">
        <span className="text-[13px] leading-[18px] text-pg-faint">or</span>
        {avatarEditor}
      </div>
    ) : undefined;
  // Same square logo in both slots: the rail shows the initials, so they stay editable here.
  const sameNote = (
    <div className="flex flex-col gap-[8px]">
      <p className="text-[13px] leading-[18px] text-pg-muted">Your rectangle logo is square, so the rail shows these initials instead.</p>
      {avatarEditor}
    </div>
  );
  const squareFooter =
    squareChoice === "separate"
      ? pair
        ? undefined
        : avatarBlock
      : squareChoice === "auto"
        ? !shownIcon
          ? (
              <div className="flex flex-col gap-[8px]">
                <p className="text-[13px] leading-[18px] text-pg-muted">Until you upload one, your initials show instead.</p>
                {avatarEditor}
              </div>
            )
          : iconIsLogo
            ? sameNote
            : undefined
        : (choose || squareChoice === "beside") && shownIcon && iconIsLogo
          ? sameNote
          : squareChoice === "link" && squareMode === "upload"
            ? (
                <button type="button" className={linkBtn} onClick={() => pickSquare("initials")}>
                  Use initials instead
                </button>
              )
            : undefined;
  /* Pieces shared by the current menu and the grouped one (Dec 3, 2026). */
  const logosNode = (
    <>
        {wlProto?.logoFields === "one" ? (
          <div className="border-b border-pg-border pb-[20px]">
            <SingleLogoField
              {...(shownWordmark ? { wordmark: shownWordmark } : {})}
              {...(shownIcon ? { icon: shownIcon } : {})}
              initials={avatarEditor}
              onWordmark={(src, name) => void pickWordmark(src, name)}
              onIcon={(src) => pickIcon(src)}
              onRemoveWordmark={() =>
                autoSave ? brand.clear(agency.id, "wordmarkSrc") : setLogoDraft((d) => ({ ...d, wordmark: null }))
              }
              onRemoveIcon={() => {
                setIconError(null);
                if (autoSave) brand.clear(agency.id, "logoSrc");
                else setLogoDraft((d) => ({ ...d, icon: null }));
              }}
            />
          </div>
        ) : (
        <div
          className={cn(
            // Side by side (Dec 2, 2026, default): Full logo | Sidebar icon, avatar under both.
            pair
              ? cn("grid grid-cols-1 gap-[24px] lg:grid-cols-2", wlProto?.assetFrame !== "cards" && "border-b border-pg-border pb-[20px]")
              : // Each asset is its own card now (Nov 26, 2026): stacked, no rules.
            wlProto?.assetFrame === "cards"
              ? "flex flex-col gap-[16px]"
              : // Dividers: between the assets, and one under them before the brand fields.
                "flex flex-col divide-y divide-pg-border border-b border-pg-border pb-[20px] [&>*]:py-[20px] [&>*:first-child]:pt-0 [&>*:last-child]:pb-0",
          )}
        >
          <BrandAssetRow
            label="Rectangle logo"
            brandName={form.brandName}
            hint="Your wide logo, shown in the sidebar header and in emails."
            spec="Rectangular, 3:1 to 6:1 · Ideal 540 × 84 px · Max 2.5 MB"
            aspect="wide"
            {...(placeTile ? { place: placeTile } : {})}
            darkFor={{ accountId: agency.id, kind: "wordmark" }}
              guide
            {...(shownWordmark ? { src: shownWordmark } : {})}
            {...(shownIcon ? { otherSrc: shownIcon } : {})}
            onUseAsIcon={(src) => useAsIcon(src)}
            onPick={(src, fileName) => void pickWordmark(src, fileName)}
            onRemove={() =>
              autoSave ? brand.clear(agency.id, "wordmarkSrc") : setLogoDraft((d) => ({ ...d, wordmark: null }))
            }
          />

          <BrandAssetRow
            label="Square logo"
            hint="Your square logo, shown in the sidebar rail and as your browser tab icon."
            spec="Square, 1:1 · Ideal 560 × 560 px · Max 2.5 MB"
            aspect="square"
            {...(placeTile ? { place: placeTile } : {})}
            darkFor={{ accountId: agency.id, kind: "logo" }}
            {...(shownIcon ? { src: shownIcon } : {})}
            {...(shownWordmark ? { otherSrc: shownWordmark } : {})}
            fallback={{ ...agency.logo, initials: shownInitials }}
            {...(iconError ? { error: iconError } : {})}
            onPick={(src) => pickIcon(src)}
            onRemove={() => {
              setIconError(null);
              if (autoSave) brand.clear(agency.id, "logoSrc");
              else setLogoDraft((d) => ({ ...d, icon: null }));
            }}
            {...(squareFooter ? { footer: squareFooter } : {})}
            {...(squareChoiceNode ? { choice: squareChoiceNode } : {})}
            {...(squareSwap ? { swap: squareSwap } : {})}
            {...(squareAside ? { aside: squareAside } : {})}
            pickRef={squarePickRef}
          />
        </div>
        )}
    </>
  );
  const avatarNode = (
    <>
        {pair && avatarBlock && wlProto?.logoFields !== "one" ? (
          <div className={cn("@container", wlProto?.assetFrame === "cards" ? "rounded-[10px] px-[16px] py-[14px] shadow-[inset_0_0_0_1px_var(--pg-border)]" : "border-b border-pg-border pb-[20px]")}>
            {avatarBlock}
          </div>
        ) : null}
    </>
  );
  const brandFieldsNode = (
    <>
        <div className="flex flex-wrap gap-[16px]">
          <Field
            label="Brand name"
            value={form.brandName}
            onChange={(v) => set("brandName", v)}
          />
          <Field
            label="Brand email"
            value={form.brandEmail}
            onChange={(v) => set("brandEmail", v)}
            icon={<Mail size={15} aria-hidden="true" />}
          />
          <Field
            label="Brand phone number"
            value={form.brandPhone}
            onChange={(v) => set("brandPhone", v)}
          />
        </div>
    </>
  );
  const domainsBody = (
    <>
        <div className="flex flex-col gap-[4px]">
          <span className="text-[13px] leading-[18px] text-pg-text">
            White label domain
          </span>
          <div className="flex gap-[8px]">
            <input
              placeholder="yourdomain.com"
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value);
                setActiveDetails({ domain: e.target.value });
              }}
              className="h-[36px] min-w-0 flex-1 rounded-[8px] bg-pg-surface px-[11px] text-[14px] text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] outline-none placeholder:text-pg-faint"
            />
            <button
              type="button"
              disabled
              className="motion-tap flex h-[36px] shrink-0 items-center gap-[6px] rounded-[8px] px-[12px] text-[14px] font-medium text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border)] opacity-60"
            >
              <Plus size={15} aria-hidden="true" />
              Add domain
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[13px] leading-[18px] text-pg-text">
            API domain
          </span>
          <div className="flex gap-[8px]">
            <div className="flex h-[36px] min-w-0 flex-1 items-center rounded-[8px] bg-pg px-[11px] text-[14px] text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)]">
              racingbulls.vinitaitesting.store
            </div>
            <button
              type="button"
              aria-label="Edit API domain"
              className="motion-tap flex size-[36px] items-center justify-center rounded-[8px] text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg"
            >
              <Pencil size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Remove API domain"
              className="motion-tap flex size-[36px] items-center justify-center rounded-[8px] text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg"
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
    </>
  );
  const policiesBody = (
    <>
        {/* Stacked in a card, as production has them; paired in the flat form. */}
        <div className={cn("flex gap-[16px]", cards ? "flex-col" : "flex-wrap")}>
          <Field
            label="Privacy policy URL"
            value={form.privacy}
            onChange={(v) => set("privacy", v)}
          />
          <Field
            label="Terms and conditions URL"
            value={form.terms}
            onChange={(v) => set("terms", v)}
          />
        </div>
    </>
  );
  const newCodeBlocks = (
    <>
            <CodeBlock
              label="Custom CSS"
              sub="Customize the platform with CSS."
              value={newCss}
              onChange={setNewCss}
              action={
                <SectionSave
                  what="new CSS"
                  dirty={newCss !== code.newCss}
                  onSave={() => code.setNewCss(newCss)}
                  onCancel={() => setNewCss(code.newCss)}
                />
              }
            />
            <CodeBlock
              label="Custom JS"
              sub="Customize the platform with JS."
              value={newJs}
              onChange={setNewJs}
              action={
                <SectionSave
                  what="new JS"
                  dirty={newJs !== code.newJs}
                  onSave={() => code.setNewJs(newJs)}
                  onCancel={() => setNewJs(code.newJs)}
                />
              }
            />
    </>
  );
  const legacyCodeBlocks = (
    <>
            <CodeBlock
              label="Custom CSS"
              sub="Customize the platform with CSS."
              value={oldCss}
              onChange={setOldCss}
              action={
                <SectionSave
                  what="legacy CSS"
                  dirty={oldCss !== code.css}
                  onSave={() => code.setCss(oldCss)}
                  onCancel={() => setOldCss(code.css)}
                />
              }
            />
            <CodeBlock
              label="Custom JS"
              sub="Customize the platform with JS."
              value={oldJs}
              onChange={setOldJs}
              action={
                <SectionSave
                  what="legacy JS"
                  dirty={oldJs !== code.js}
                  onSave={() => code.setJs(oldJs)}
                  onCancel={() => setOldJs(code.js)}
                />
              }
            />
    </>
  );
  const legacyThemeRow = (
    <>
            {/* The same two columns the editors above take, so the block
                reads as one list of settings rather than two shapes. */}
            <div className="flex flex-col gap-[12px] sm:flex-row sm:gap-[24px]">
              <div className="flex shrink-0 flex-col gap-[2px] sm:w-[220px]">
                <span className="text-[13px] leading-[18px] font-medium text-pg-text">
                  Theme
                </span>
                <span className="text-[13px] leading-[18px] text-pg-muted">
                  How the sidebar is painted
                </span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-[12px]">
                <ThemeChoice value={theme} onChange={setTheme} />
                <div className="flex justify-end">
                  <SectionSave
                    what="legacy theme"
                    dirty={theme !== navTheme}
                    onSave={() => setNavTheme(theme)}
                    onCancel={() => setTheme(navTheme)}
                  />
                </div>
              </div>
            </div>
    </>
  );
  const legacyItems = [
    ...(legacyBrandOn ? [{ id: "wl-legacy-brand", label: "Branding" }] : []),
    { id: "wl-legacy-theme", label: "Themes" },
    { id: "wl-legacy-code", label: "Advanced" },
  ];
  // Brand details, Policies, and Domains first (Dec 4, 2026): they apply to both navigations.
  const groupedNav: NavEntry[] = [
    ...(logosFirst ? [{ id: "wl-brand", label: "Logos" }] : []),
    { id: "wl-details", label: "Brand details" },
    { id: "wl-policies", label: "Policies" },
    { id: "wl-domains", label: "Domains" },
    ...(logosTop && !logosFirst ? [{ id: "wl-brand", label: "Logos" }] : []),
    { divider: true },
    ...(!newNavOn ? [] : [{ heading: "New navigation" }]),
    ...(compact
      ? [
          ...(!newNavOn
            ? []
            : [
                ...(logosTop ? [] : [{ id: "wl-brand", label: "Logos" }]),
                ...(newNavFull && themeSlot && modeShown ? [{ id: "wl-mode", label: modeTitle }] : []),
                ...(newNavFull && themeSlot ? [{ id: "wl-theme", label: "Themes" }] : []),
                ...(!newNavFull
                  ? []
                  : advInThemes
                  ? codeInMenu
                    ? [{ id: "wl-code-new", label: "Custom code" }]
                    : []
                  : [{ id: "wl-advanced", label: "Advanced" }]),
                { divider: true as const },
              ]),
          legacyPage
            ? { id: "wl-legacy", label: "Legacy navigation" }
            : { drawer: "Legacy navigation", items: legacyItems },
        ]
      : [
          ...(!newNavOn
            ? []
            : [
                { id: "wl-brand", label: "Branding" },
                ...(newNavFull && themeSlot ? [{ id: "wl-theme", label: "Theming" }] : []),
                ...(newNavFull ? [{ id: "wl-code-new", label: "Custom CSS and JS" }] : []),
                { divider: true as const },
              ]),
          { heading: "Legacy navigation" },
          ...legacyItems,
        ]),
  ];
  // Branding saves only the logos; Brand details saves name, email, and phone.
  const logoSave = {
    dirty: logosDirty,
    onCancel: cancelBrand,
    onSave: () => {
      commitBrand();
      notify("Logo saved.");
    },
  };
  const detailsSave = {
    dirty: brandKeys.dirty,
    onCancel: brandKeys.onCancel,
    onSave: () => {
      commitBrand();
      brandKeys.onSave();
      notify("Brand details saved.");
    },
  };
  const codeWarning = (
    <div className="flex gap-[8px] rounded-[8px] bg-[var(--hr-warning-50)] px-[12px] py-[10px] shadow-[inset_0_0_0_1px_var(--hr-warning-200)]">
      <TriangleAlert size={16} aria-hidden="true" className="mt-[1px] shrink-0 text-[var(--hr-warning-600)]" />
      <p className="text-[13px] leading-[18px] text-pg-text">
        Custom CSS and JS can break or conflict with new features as we release them. Use them only when you need to, and check your pages after each update.
      </p>
    </div>
  );
  const gp = { cards, saveTop, accordion: acc, collapsed: collapse, defaultOpen: tabs };
  // Compact: Advanced also holds the new navigation's Custom CSS and JS (Dec 4, 2026).
  /*
   * Dec 8, 2026: Themes and Advanced say they're only for the new navigation
   * (a tag, or text after a dash), so nobody reads them as platform-wide; the
   * legacy part says it's going away (a tag, a sentence, or nothing).
   */
  const soonNote = wlProto?.comingSoonNote ?? true;
  const markStyle = wlProto?.newNavMark ?? "off";
  const newNavMark =
    markStyle === "off" ? null : markStyle === "tag" ? (
      <Tag tone="primary">Only for new navigation</Tag>
    ) : (
      <span className="font-normal text-pg-muted">– only for new navigation</span>
    );
  const legacyDep = wlProto?.legacyDeprecation ?? "tag";
  const legacyMark = legacyDep === "tag" ? <Tag tone="warning">Leaving soon</Tag> : null;
  // Dec 8, 2026 copy. "and themes" only while the custom theme lives in Advanced.
  // Colors live in Themes (proto themeCustom, Dec 14, 2026): Advanced is fonts and code.
  const advancedSub =
    (wlProto?.themeCustom ?? "tile") !== "off"
      ? "Customize fonts. Add custom CSS and JS."
      : customPlace === "advanced"
      ? "Customize fonts, gradients, item colors and themes. Add custom CSS and JS."
      : "Customize fonts, gradients and item colors. Add custom CSS and JS.";
  /*
   * Inside Advanced, closed until asked for (Dec 8, 2026), so it doesn't read
   * as part of the Basic and Colors tabs above it: a button (default) or its
   * own small accordion (proto advCodeStyle).
   */
  const codeInAdvanced = (
    <AdvancedCode style={wlProto?.advCodeStyle ?? "button"} inset={acc}>
      {codeWarning}
      {newCodeBlocks}
    </AdvancedCode>
  );
  // Open at rest (Dec 4, 2026): Brand details, Policies, Domains, Logos, and Themes.
  // Collapsed: Advanced, Custom CSS and JS, and everything under Legacy navigation.
  const logosGroup = (
    <Group
      id="wl-brand"
      key={`g-brand-${sectionsMode}`}
      off={off("wl-brand")}
      saveTop={saveTop}
      accordion={acc}
      defaultOpen
      cards={cards}
      title={compact ? "Logos" : "Branding"}
      sub={wlProto?.sidebarAvatar === false ? "Your logos in the new navigation's sidebar." : "Your logos and initials in the new navigation's sidebar."}
      save={logoSave}
    >
      {/* Its own section: no rule under the last row, nothing follows it (Dec 11, 2026). */}
      <div className="flex flex-col gap-[20px] [&>*:last-child]:border-b-0 [&>*:last-child]:pb-0">
        {logosNode}
        {avatarNode}
      </div>
    </Group>
  );
  const groupedBody = (
    <>
      {logosFirst ? logosGroup : null}
      <Group key={`g-details-${sectionsMode}-${tabs}`} {...gp} defaultOpen id="wl-details" off={off("wl-details")} title="Brand details" sub="Your brand name and contact details, on both navigations." save={detailsSave}>
        {brandFieldsNode}
      </Group>
      <Group key={`g-policies-${sectionsMode}-${tabs}`} {...gp} defaultOpen id="wl-policies" off={off("wl-policies")} title="Policies" sub="Linked from your sign-up and footer." save={policySave}>
        {policiesBody}
      </Group>
      <Group key={`g-domains-${sectionsMode}-${tabs}`} {...gp} defaultOpen id="wl-domains" off={off("wl-domains")} title="Domains" sub="Where your platform lives.">
        {domainsBody}
      </Group>
      {logosTop && !logosFirst ? logosGroup : null}

      {newNavOn ? (<>
      <div aria-hidden="true" className="my-[4px] h-px bg-pg-border" />
      <GroupEyebrow label="New navigation" count={newCount} />
      {logosTop ? null : logosGroup}
      {newNavFull && themeSlot ? (
        <div className={cn(!cards && !acc && "border-t border-pg-border py-[24px]", acc && "contents")}>{placedThemeSlot}</div>
      ) : null}
      {!newNavFull ? null : !compact || advInThemes ? (
        // Its own section (Dec 4, 2026): "Custom code" in the compact layout.
        <Group
          key={`g-code-new-${sectionsMode}-${tabs}`}
          {...gp}
          id="wl-code-new"
          off={off("wl-code-new")}
          title={compact ? "Custom code" : "Custom CSS and JS"}
          sub="This only runs on the new navigation."
        >
          {codeWarning}
          {newCodeBlocks}
        </Group>
      ) : themeSlot && advancedOn ? null : (
        // Advanced theme options off: Advanced still holds Custom CSS and JS.
        <Group key={`g-adv-code-${sectionsMode}-${tabs}`} {...gp} id="wl-advanced" off={off("wl-advanced")} title="Advanced" sub="Custom CSS and JS. This only runs on the new navigation.">
          {codeWarning}
          {newCodeBlocks}
        </Group>
      )}
      </>) : null}

      <div id={legacyPage ? "wl-legacy" : undefined} className="flex scroll-mt-[16px] flex-col gap-[inherit]">
        <div aria-hidden="true" className="my-[4px] h-px bg-pg-border" />
        <GroupEyebrow label="Legacy navigation" count={oldCount} extra={legacyMark} />
        {legacyDep === "text" ? (
          <p className="px-[2px] text-[13px] leading-[18px] text-pg-muted">The legacy navigation will be deprecated in the coming months.</p>
        ) : null}
      </div>
      {legacyBrandOn ? (
        <Group key={`g-lbrand-${sectionsMode}-${tabs}`} {...gp} id="wl-legacy-brand" off={off("wl-legacy-brand")} title="Branding" sub="The logo in the legacy navigation's sidebar.">
          <LegacyLogoField onSaved={notify} />
        </Group>
      ) : null}
      <Group key={`g-ltheme-${sectionsMode}-${tabs}`} {...gp} id="wl-legacy-theme" off={off("wl-legacy-theme")} title="Themes" sub="A light or dark sidebar for the legacy navigation.">
        <ThemeChoice value={theme} onChange={setTheme} />
        <div className="flex justify-end">
          <SectionSave what="legacy theme" dirty={theme !== navTheme} onSave={() => setNavTheme(theme)} onCancel={() => setTheme(navTheme)} />
        </div>
      </Group>
      <Group key={`g-lcode-${sectionsMode}-${tabs}`} {...gp} id="wl-legacy-code" off={off("wl-legacy-code")} title="Advanced" sub="Custom CSS and JS. Runs on the legacy navigation only.">
        {navAccess.legacyToggle ? <LegacyToggleRow /> : null}
        {codeWarning}
        {legacyCodeBlocks}
      </Group>
    </>
  );
  const navItems: NavEntry[] = grouped ? groupedNav : [
    { id: "wl-brand", label: "Brand" },
    ...(themeSlot ? [{ id: "wl-theme", label: "Theme" }] : []),
    ...(themeSlot && advancedOn ? [{ id: "wl-advanced", label: "Advanced" }] : []),
    { id: "wl-domains", label: "Domains" },
    { id: "wl-policies", label: "Policies" },
    { id: "wl-code", label: "Custom code" },
  ];

  return (
    <div
      className={cn(
        "flex w-full flex-col",
        /*
          The 96px exists to let the sticky SaveBar float over the last
          section instead of resting on it — so it is only owed while that
          bar is on screen, and the bar renders only when something is
          pending. Unconditional, it left a blank sixth of a screen under
          the tab at rest, which is what Ashwin photographed: nothing below
          the Theme cards but scroll. Ashwin, Oct 28.
          
          The per-section Saves do not need it. They sit in the flow under
          their own editor and cover nothing.
        */
        !cards && pending > 0 ? "pb-[96px]" : "pb-[16px]",
        cards && "gap-[20px]",
      )}
    >
      {cards && noticeOn ? (
        <div className="flex gap-[12px] rounded-[8px] bg-brand-soft p-[16px] shadow-[inset_0_0_0_1px_var(--hr-primary-200)]">
          <Info size={18} aria-hidden="true" className="mt-[1px] shrink-0 text-brand" />
          <div className="min-w-0 flex-1">
            <p className="text-[14px] leading-[20px] font-semibold text-brand">
              You can now create and manage multiple white label brands
            </p>
            <p className="mt-[4px] text-[13px] leading-[18px] text-brand">
              Create up to 2 white label brands, and assign them to SaaS plans
              and sub-accounts.
            </p>
            <button
              type="button"
              className="motion-tap mt-[8px] text-[13px] leading-[18px] font-medium text-brand hover:underline"
            >
              Learn more →
            </button>
          </div>
          <button
            type="button"
            onClick={() => setNoticeOn(false)}
            aria-label="Dismiss"
            className="motion-tap grid size-[24px] shrink-0 place-items-center rounded-[6px] text-brand hover:bg-[var(--hr-primary-100)]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Accordions: "Add brand" sits in the Brand header instead (Nov 26, 2026). Gone with the brand bar (Dec 4, 2026). */}
      {acc || !addBrand ? null : (
      <header
        className={cn(
          "flex items-center justify-between gap-[16px]",
          cards ? "-mb-[8px] pt-[4px]" : "pt-[8px] pb-[20px]",
        )}
      >
        {/* No "White label" title: the tab above already says it (Nov 26, 2026). */}
        <span aria-hidden="true" />
        {addBrand}
      </header>
      )}

      <div className={cn(navOn && "flex items-start gap-[24px]")}>
      {navOn ? <SectionNav items={navItems} tabs={tabs} active={activeSec} onSelect={setActiveSec} /> : null}
      <div className={cn("flex min-w-0 flex-1 flex-col", (cards || acc) && (acc ? "gap-[12px]" : "gap-[20px]"))}>
      {/* Title row (Dec 4, 2026): the brand bar sits over its right end (see WhiteLabelIdealTab). */}
      <div className={cn("flex min-h-[40px] flex-col gap-[2px] pr-[8px]", !(cards || acc) && "pb-[16px]")}>
        <h2 className="text-[16px] leading-[22px] font-semibold text-pg-heading">White label</h2>
        <p className="text-[13px] leading-[18px] text-pg-muted">Your brand, domains, and how both navigations look.</p>
      </div>
      {grouped ? groupedBody : (<>
      <Group
        id="wl-brand"
        key={`brand-${sectionsMode}`}
        off={off("wl-brand")}
        saveTop={saveTop}
        accordion={acc}
        defaultOpen
        action={addBrand}
        title="Brand"
        sub="What your clients think they are using."
        cards={cards}
        save={brandSave}
      >
        {/*
          The same two rows Business profile draws, from the same component.
          Ashwin, Nov 6.
          
          The wide logo here was a dead placeholder — a box with "1:1" in it
          and a Replace that did nothing — sitting next to a square mark that
          was fully wired. Two assets, one real. Both are real now and both
          write to the brand store, so what the agency uploads here is what
          the nav draws.
        */}
        {/*
          Side by side on the agency's full-width page. Ashwin, Nov 6.
        
          Stacked, each row spans the whole tab — so the preview sits at the
          far left and its own Upload and Remove end up most of a screen away
          at the far right, with nothing in between. The buttons stop reading
          as belonging to the asset beside them.
        
          Two columns put each asset's controls back within reach of its
          preview, and the pair reads as one decision taken twice rather than
          two stacked settings. One column under `lg`, where half a tab is no
          longer wide enough to hold the row without wrapping.
        
          The sub-account's Business profile stays stacked: that card shares
          its page with a second column already, so it is never full width.
        */}
        {logosNode}

        {avatarNode}

        {brandFieldsNode}
      </Group>

      {themeSlot ? (
        <div className={cn(!cards && !acc && "border-t border-pg-border py-[24px]", acc && "contents")}>
          {themedSlot}
        </div>
      ) : null}

      <Group title="Domains" sub="Where your platform lives." cards={cards} key={`domains-${sectionsMode}-${tabs}`} id="wl-domains" off={off("wl-domains")} saveTop={saveTop} defaultOpen={tabs} accordion={acc} collapsed={collapse}>
        {domainsBody}
      </Group>

      <Group
        title="Policies"
        sub="Linked from your sign-up and footer."
        cards={cards}
        key={`policies-${sectionsMode}-${tabs}`} id="wl-policies" off={off("wl-policies")} saveTop={saveTop} defaultOpen={tabs} accordion={acc} collapsed={collapse}
        save={policySave}
      >
        {policiesBody}
      </Group>

      {/*
        Appearance, split by navigation.

        The same two groups the code-only option draws, without the section
        shell or its buttons. The sub-heading row carries the navigation's
        name and its reach, which is the only labelling this needs: a reader
        who knows which sub-accounts are on which navigation knows which
        editor they are typing into.
      */}
      <Group
        title="Custom code"
        sub="Your code runs on the navigation it was written for, and only that one."
        cards={cards}
        key={`code-${sectionsMode}-${tabs}`} id="wl-code" off={off("wl-code")} saveTop={saveTop} defaultOpen={tabs} accordion={acc} collapsed={collapse}
      >
        <div className="flex gap-[8px] rounded-[8px] bg-[var(--hr-warning-50)] px-[12px] py-[10px] shadow-[inset_0_0_0_1px_var(--hr-warning-200)]">
          <TriangleAlert size={16} aria-hidden="true" className="mt-[1px] shrink-0 text-[var(--hr-warning-600)]" />
          <p className="text-[13px] leading-[18px] text-pg-text">
            Custom CSS and JS can break or conflict with new features as we release them. Use them only when you need to, and check your pages after each update.
          </p>
        </div>
        {/* Accordions: the section itself folds, so no second toggle (Nov 26, 2026). */}
        {acc ? null : (
        <button
          type="button"
          aria-expanded={codeOpen}
          onClick={() => setCodeOpen((o) => !o)}
          className="motion-tap flex h-[36px] items-center gap-[6px] self-start rounded-[8px] px-[12px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg"
        >
          <Code size={16} aria-hidden="true" className="text-pg-muted" />
          {codeOpen ? "Hide custom code" : "Show custom code"}
          <ChevronDown size={16} aria-hidden="true" className={cn("text-pg-muted transition-transform", codeOpen && "rotate-180")} />
        </button>
        )}
        {codeOpen || acc ? (
        <div className="motion-panel-in flex flex-col gap-[16px]">
        {/*
          The NEW navigation leads. Ashwin, Oct 28.
          
          Legacy was first because it is the older of the two and the list
          read as a timeline. That is the wrong axis: 38 sub-accounts are on
          the new navigation and 2 are on the legacy one, so the block almost
          everyone is editing was below the block almost nobody is. Ordered
          by where the work is, not by when it shipped — and the counts on
          the right say which is which anyway.
        */}
        {newCount > 0 ? (
          <NavBlock name="New navigation (released Oct 2027)" count={newCount} flat={cards}>
            {newCodeBlocks}
          </NavBlock>
        ) : null}
        {oldCount > 0 ? (
          <NavBlock name="Legacy navigation (before Oct 2027)" count={oldCount} flat={cards}>
            {legacyCodeBlocks}
            {legacyThemeRow}
          </NavBlock>
        ) : null}
        </div>
        ) : null}
      </Group>
      </>)}
      </div>
      </div>

      {cards ? null : <SaveBar pending={pending} onCancel={revert} onSave={commit} />}
      {leavingLogos ? (
        <Modal
          title="Save your brand changes?"
          width={440}
          onClose={() => setLeavingLogos(null)}
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  const go = leavingLogos;
                  setLeavingLogos(null);
                  brandSave.onCancel();
                  go();
                }}
                className="motion-tap h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg active:scale-[0.98]"
              >
                Discard
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  const go = leavingLogos;
                  setLeavingLogos(null);
                  brandSave.onSave();
                  setTimeout(go, 0);
                }}
                className="motion-tap h-[36px] rounded-[8px] bg-brand px-[14px] text-[14px] font-medium text-white hover:brightness-95 active:scale-[0.98]"
              >
                Save changes
              </button>
            </>
          }
        >
          <p className="text-[14px] leading-[20px] text-pg-text">
            Your logo or brand details have unsaved changes. Save them, or discard to keep what you had.
          </p>
        </Modal>
      ) : null}
    </div>
  );
}

/**
 * A group: heading above its fields, hairline above the heading.
 *
 * No card. Production wraps every section in a bordered surface, which on a
 * page of five sections draws five boxes inside the canvas's own box and
 * leaves the fields floating in the middle of each. A rule and a heading
 * separate content just as well and cost nothing.
 */
function Group({
  title,
  sub,
  children,
  cards = false,
  save,
  collapsed = false,
  id,
  accordion = false,
  defaultOpen = false,
  action,
  off = false,
  saveTop = false,
}: {
  /** Tabs mode: another section is showing. */
  off?: boolean;
  /** Save and Cancel go in the accordion header. */
  saveTop?: boolean;
  /** In an accordion's header, beside the chevron. */
  action?: React.ReactNode;
  /** Anchor for the side menu. */
  id?: string;
  /** A full accordion section (proto wlSections "accordion"). */
  accordion?: boolean;
  defaultOpen?: boolean;
  title: string;
  sub: string;
  children: React.ReactNode;
  /** Starts folded; the heading opens it (prototype control, Nov 26, 2026). */
  collapsed?: boolean;
  /**
   * Production's frame: title on the left, fields in a card on the right,
   * and — when `save` is given — that card's own Cancel and Save.
   */
  cards?: boolean;
  save?: { dirty: boolean; onCancel: () => void; onSave: () => void };
}) {
  const [open, setOpen] = React.useState(!collapsed);
  if (off) return null;
  if (accordion) {
    return (
      <AccordionSection
        id={id}
        title={title}
        sub={sub}
        defaultOpen={defaultOpen}
        action={action}
        {...(saveTop && save
          ? { save: <HeaderSave dirty={save.dirty} onCancel={save.onCancel} onSave={save.onSave} divider={Boolean(action)} /> }
          : {})}
      >
        <div className="flex flex-col gap-[16px] p-[16px]">{children}</div>
        {save && !saveTop ? <SaveFooter save={save} /> : null}
      </AccordionSection>
    );
  }
  if (collapsed) {
    return (
      <section id={id} className="flex scroll-mt-[16px] flex-col border-t border-pg-border first-of-type:border-t-0">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="motion-tap -mx-[8px] flex items-center gap-[12px] rounded-[8px] px-[8px] py-[16px] text-left hover:bg-pg"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] leading-[21px] font-semibold text-pg-heading">{title}</span>
            <span className="mt-[2px] block text-[13px] leading-[18px] text-pg-muted">{sub}</span>
          </span>
          <ChevronDown size={16} aria-hidden="true" className={cn("shrink-0 text-pg-muted transition-transform", open && "rotate-180")} />
        </button>
        {open ? <div className="motion-panel-in flex flex-col gap-[16px] pb-[24px]">{children}</div> : null}
      </section>
    );
  }
  if (cards) {
    return (
      <section id={id} className="flex scroll-mt-[16px] flex-col gap-[12px] border-t border-pg-border pt-[20px] first-of-type:border-t-0 first-of-type:pt-0 md:flex-row md:gap-[24px]">
        <header className="shrink-0 md:w-[224px] md:pt-[2px]">
          <h3 className="text-[14px] leading-[20px] font-medium text-pg-heading">
            {title}
          </h3>
          <p className="mt-[2px] text-[13px] leading-[18px] text-pg-muted">
            {sub}
          </p>
        </header>
        <div className="min-w-0 flex-1 rounded-[12px] bg-pg-surface shadow-[0_1px_2px_rgba(16,24,40,0.05),inset_0_0_0_1px_var(--pg-border)]">
          <div className="flex flex-col gap-[16px] p-[16px]">{children}</div>
          {save ? (
            <footer className="flex justify-end gap-[12px] border-t border-pg-border px-[16px] py-[12px]">
              <button
                type="button"
                onClick={save.onCancel}
                className="motion-tap h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={save.onSave}
                disabled={!save.dirty}
                className={cn(
                  "motion-tap h-[36px] rounded-[8px] bg-brand px-[14px] text-[14px] font-medium text-white",
                  save.dirty
                    ? "hover:brightness-95 active:scale-[0.98]"
                    : "cursor-not-allowed opacity-50",
                )}
              >
                Save changes
              </button>
            </footer>
          ) : null}
        </div>
      </section>
    );
  }
  return (
    <section id={id} className="flex scroll-mt-[16px] flex-col gap-[16px] border-t border-pg-border py-[24px] first-of-type:border-t-0 first-of-type:pt-[4px]">
      <header>
        <h3 className="text-[15px] leading-[21px] font-semibold text-pg-heading">
          {title}
        </h3>
        <p className="mt-[2px] text-[13px] leading-[18px] text-pg-muted">
          {sub}
        </p>
      </header>
      {children}
    </section>
  );
}

/** One navigation's code, inside Appearance. */
function NavBlock({
  name,
  count,
  children,
  flat = false,
}: {
  name: string;
  count: number;
  children: React.ReactNode;
  /** Inside a card already: a ruled subsection, not a card in a card. */
  flat?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-[12px]",
        flat
          ? "border-t border-pg-border pt-[16px] first:border-t-0 first:pt-0"
          : "rounded-[12px] bg-pg-surface p-[16px] shadow-[inset_0_0_0_1px_var(--pg-border)]",
      )}
    >
      <div className="flex items-baseline justify-between gap-[12px]">
        <span className="text-[14px] leading-[20px] font-medium text-pg-heading">
          {name}
        </span>
        <span className="text-[12px] leading-[17px] text-pg-muted">
          {count} sub-account{count === 1 ? "" : "s"}
        </span>
      </div>
      {children}
    </div>
  );
}

/**
 * One editor's own Cancel and Save, on its label row.
 *
 * Absent until that editor is dirty, for the reason the page's bar is: a
 * permanent pair of dead buttons above every code box is four controls that
 * are wrong three-quarters of the time, and a reader stops checking them.
 * Appearing is also the signal — the row changing is what says this editor
 * now holds something uncommitted, which is the fact a page of five editors
 * otherwise cannot state.
 *
 * `what` is for the screen reader alone. Four buttons all called "Save" is
 * a list with no information in it, and the visible label cannot carry the
 * difference without getting long enough to crowd the row.
 */
function SectionSave({
  what,
  dirty,
  onSave,
  onCancel,
}: {
  what: string;
  dirty: boolean;
  onSave: () => void;
  onCancel: () => void;
}) {
  /*
   * Save is always on screen; Cancel arrives with the edit.
   *
   * The whole control used to vanish when clean, on the reasoning that a
   * dead button is furniture. That reasoning holds for the page's own
   * SaveBar — it is a bar that appears when there is something to commit —
   * and it fails here, because these Saves are the thing that TELLS you the
   * parts commit separately. Absent, the section reads as belonging to the
   * form at the foot, which is the opposite of what it does: each editor
   * writes on its own. Ashwin asked for them twice, which is the symptom.
   *
   * Cancel still comes and goes, because it is not making a claim about the
   * model — there is simply nothing to discard until you have typed.
   * Ashwin, Oct 28.
   */
  return (
    <span className="flex shrink-0 items-center gap-[8px]">
      {dirty ? (
        <button
          type="button"
          onClick={onCancel}
          aria-label={`Discard changes to ${what}`}
          className="motion-tap h-[28px] rounded-[7px] px-[10px] text-[13px] font-medium text-pg-muted hover:bg-pg hover:text-pg-text active:scale-[0.98]"
        >
          Cancel
        </button>
      ) : null}
      <button
        type="button"
        onClick={onSave}
        disabled={!dirty}
        aria-label={`Save ${what}`}
        className={cn(
          "motion-tap h-[28px] rounded-[7px] px-[10px] text-[13px] font-medium",
          dirty
            ? "bg-brand text-white hover:brightness-95 active:scale-[0.98]"
            : /*
                 Greyed and inert rather than hidden — it says "this part
                 saves on its own" even with nothing to save, which is the
                 only job it has when clean.
               */
              "cursor-not-allowed bg-pg-row-border text-pg-faint",
        )}
      >
        {/* "Save changes", as every other commit on this page says it. */}
        Save changes
      </button>
    </span>
  );
}

/**
 * The form's Save.
 *
 * Sticky, and present only when there is something to commit — a bar that is
 * always there with a dead button in it is furniture, and furniture stops
 * being read. Arriving when the first edit is made is also the moment the
 * person most needs to know that something is now pending.
 */
function SaveBar({
  pending,
  onCancel,
  onSave,
}: {
  pending: number;
  onCancel: () => void;
  onSave: () => void;
}) {
  if (pending === 0) return null;

  return (
    <div
      className={cn(
        "sticky bottom-[16px] z-10 mt-[8px] flex items-center justify-between gap-[16px]",
        "rounded-[12px] bg-pg-surface px-[16px] py-[12px]",
        "shadow-[0_12px_16px_-4px_rgba(16,24,40,0.08),0_4px_6px_-2px_rgba(16,24,40,0.03),inset_0_0_0_1px_var(--pg-border)]",
      )}
    >
      <span className="text-[13px] leading-[18px] text-pg-text">
        {pending} unsaved change{pending === 1 ? "" : "s"}
      </span>
      <span className="flex shrink-0 gap-[12px]">
        <button
          type="button"
          onClick={onCancel}
          className="motion-tap h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg active:scale-[0.98]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          className="motion-tap h-[36px] rounded-[8px] bg-brand px-[14px] text-[14px] font-medium text-white hover:brightness-95 active:scale-[0.98]"
        >
          Save changes
        </button>
      </span>
    </div>
  );
}

type ThemeFrame = (
  part: "theme" | "advanced" | "mode",
  node: (bare: boolean, hideFooter?: boolean) => React.ReactNode,
  save?: React.ReactNode,
) => React.ReactNode;

const OPEN_EVENT = "wl-open-section";

/**
 * A whole section as an accordion (Nov 26, 2026): the card is the section,
 * its header row the toggle. The side menu opens one before scrolling to it.
 */
function AccordionSection({
  id,
  title,
  sub,
  defaultOpen = false,
  action,
  save,
  titleExtra,
  children,
}: {
  /** Beside the title, e.g. the "Only for new navigation" tag (Dec 8, 2026). */
  titleExtra?: React.ReactNode;
  /** Save and Cancel in the header (proto wlSavePlace "top"): a HeaderSave. */
  save?: React.ReactNode;
  action?: React.ReactNode;
  id?: string;
  title: string;
  sub: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const bodyId = React.useId();
  React.useEffect(() => {
    if (!id) return;
    const on = (e: Event) => {
      if ((e as CustomEvent<string>).detail === id) setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, on);
    return () => window.removeEventListener(OPEN_EVENT, on);
  }, [id]);
  return (
    <section
      id={id}
      className="scroll-mt-[16px] rounded-[12px] bg-pg-surface shadow-[0_1px_2px_rgba(16,24,40,0.05),inset_0_0_0_1px_var(--pg-border)]"
    >
      <div
        className={cn(
          "flex items-center gap-[12px] rounded-[12px] pr-[16px] hover:bg-pg",
          open && "rounded-b-none shadow-[inset_0_-1px_0_0_var(--pg-border)]",
        )}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((o) => !o)}
          className="motion-tap flex min-w-0 flex-1 items-center gap-[12px] py-[14px] pl-[16px] text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-[8px] text-[16px] leading-[24px] font-semibold text-pg-heading">
              {title}
              {titleExtra}
            </span>
            <span className="block text-[13px] leading-[18px] text-pg-muted">{sub}</span>
          </span>
        </button>
        {action}
        {save}
        <button
          type="button"
          aria-label={open ? `Collapse ${title}` : `Expand ${title}`}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="motion-tap flex size-[28px] shrink-0 items-center justify-center rounded-[6px] text-pg-muted"
        >
          <ChevronDown size={18} aria-hidden="true" className={cn("transition-transform", open && "rotate-180")} />
        </button>
      </div>
      {open ? (
        <div id={bodyId} className="motion-panel-in">
          {children}
        </div>
      ) : null}
    </section>
  );
}

function SaveFooter({ save }: { save: { dirty: boolean; onCancel: () => void; onSave: () => void } }) {
  return (
    <footer className="flex justify-end gap-[12px] border-t border-pg-border px-[16px] py-[12px]">
      <button
        type="button"
        onClick={save.onCancel}
        className="motion-tap h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg active:scale-[0.98]"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={save.onSave}
        disabled={!save.dirty}
        className={cn(
          "motion-tap h-[36px] rounded-[8px] bg-brand px-[14px] text-[14px] font-medium text-white",
          save.dirty ? "hover:brightness-95 active:scale-[0.98]" : "cursor-not-allowed opacity-50",
        )}
      >
        Save changes
      </button>
    </footer>
  );
}

/**
 * The side menu (proto wlNav "side", Nov 26, 2026): one item per section,
 * click to scroll there (and open it, when sections are accordions). The
 * item for the section in view is highlighted.
 */
/** The sidebar's "Pinned" label (nav-section-label.tsx): 11px semibold, 0.4px tracking, subtle ink. */
const SECTION_LABEL = "text-[11px] leading-[13px] font-semibold tracking-[0.4px] text-nav-fg-subtle uppercase";

type NavItem = { id: string; label: string };
/** drawer: one item that expands in place to its sub-items (Dec 4, 2026). */
type NavEntry = NavItem | { heading: string } | { divider: true } | { drawer: string; items: NavItem[] };

/** A group's label in the content column, grouped menu only (Dec 3, 2026). */
function GroupEyebrow({ label, count, first = false, extra }: { label: string; count: number; first?: boolean; extra?: React.ReactNode }) {
  return (
    <div className={cn("flex items-center justify-between gap-[12px] px-[2px]", first ? "pb-[2px]" : "pt-[12px] pb-[2px]")}>
      <span className="flex min-w-0 items-center gap-[8px]">
        <span className={SECTION_LABEL}>{label}</span>
        {extra}
      </span>
      <span className="text-[12px] leading-[16px] text-pg-muted">
        {count} sub-account{count === 1 ? "" : "s"}
      </span>
    </div>
  );
}

function SectionNav({
  items: entries,
  tabs = false,
  active: tabActive,
  onSelect,
}: {
  items: NavEntry[];
  /** Tabs: the item picks the one section shown; no scrolling. */
  tabs?: boolean;
  active?: string;
  onSelect?: (id: string) => void;
}) {
  const items = entries.flatMap((e) => ("id" in e ? [e] : "drawer" in e ? e.items : []));
  const [scrollActive, setActive] = React.useState(items[0]?.id ?? "");
  const active = tabs ? (tabActive ?? "") : scrollActive;
  // Drawers start closed and open by themselves when one of their items is active, until toggled.
  const [drawerState, setDrawerState] = React.useState<Record<string, boolean>>({});
  const drawerOpen = (d: { drawer: string; items: NavItem[] }) =>
    drawerState[d.drawer] ?? d.items.some((x) => x.id === active);
  const ids = items.map((i) => i.id).join(",");
  React.useEffect(() => {
    if (tabs) return;
    // The last section whose top has passed a line near the top of the view.
    const update = () => {
      const all = ids.split(",");
      let hit = all[0] ?? "";
      for (const id of all) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) hit = id;
      }
      setActive(hit);
    };
    update();
    window.addEventListener("scroll", update, true);
    return () => window.removeEventListener("scroll", update, true);
  }, [ids, tabs]);
  const go = (id: string) => {
    if (tabs) {
      onSelect?.(id);
      return;
    }
    setActive(id);
    scrollToSection(() => document.getElementById(id), OPEN_EVENT);
  };
  return (
    <nav aria-label="White label sections" className="sticky top-[calc(16px-var(--canvas-pad,24px))] hidden w-[176px] shrink-0 flex-col gap-[2px] lg:flex">
      {entries.map((i, n) =>
        "divider" in i ? (
          <span key={`d${n}`} aria-hidden="true" className="mx-[12px] my-[8px] h-px bg-pg-border" />
        ) : "heading" in i ? (
          <span key={`h${n}`} className={cn(SECTION_LABEL, "px-[12px] pt-[6px] pb-[6px]")}>
            {i.heading}
          </span>
        ) : "drawer" in i ? (
          <React.Fragment key={`dr${n}`}>
            <button
              type="button"
              aria-expanded={drawerOpen(i)}
              onClick={() => setDrawerState((cur) => ({ ...cur, [i.drawer]: !drawerOpen(i) }))}
              className="motion-tap flex h-[32px] items-center justify-between gap-[8px] rounded-[6px] px-[12px] text-left text-[14px] leading-[20px] text-pg-text hover:bg-pg"
            >
              {i.drawer}
              <ChevronDown size={16} aria-hidden="true" className={cn("shrink-0 text-pg-muted transition-transform", drawerOpen(i) && "rotate-180")} />
            </button>
            {drawerOpen(i)
              ? i.items.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    aria-current={active === x.id ? "true" : undefined}
                    onClick={() => go(x.id)}
                    className={cn(
                      "motion-tap flex h-[32px] items-center rounded-[6px] pr-[12px] pl-[24px] text-left text-[14px] leading-[20px]",
                      active === x.id ? "bg-[var(--hr-primary-50)] font-medium text-[var(--hr-primary-700)]" : "text-pg-text hover:bg-pg",
                    )}
                  >
                    {x.label}
                  </button>
                ))
              : null}
          </React.Fragment>
        ) : (
        <button
          key={i.id}
          type="button"
          aria-current={active === i.id ? "true" : undefined}
          onClick={() => go(i.id)}
          className={cn(
            "motion-tap flex h-[32px] items-center rounded-[6px] px-[12px] text-left text-[14px] leading-[20px]",
            active === i.id
              ? "bg-[var(--hr-primary-50)] font-medium text-[var(--hr-primary-700)]"
              : "text-pg-text hover:bg-pg",
          )}
        >
          {i.label}
        </button>
        ),
      )}
    </nav>
  );
}

/** Both images present, the full logo square or tall, and the two look the same. */
function useSameSquare(icon: string | undefined, wordmark: string | undefined): boolean {
  const [res, setRes] = React.useState<{ key: string; ok: boolean } | null>(null);
  const key = `${icon ?? ""}|${wordmark ?? ""}`;
  React.useEffect(() => {
    if (!icon || !wordmark) return;
    let live = true;
    void Promise.all([logoTraits(wordmark)]).then(
      // The rail's own rule (Dec 3, 2026): a square rectangle logo means the rail shows initials,
      // whether or not the two files match pixel for pixel (a cropped copy has extra space).
      ([t]) => live && setRes({ key, ok: Boolean(t && t.height > 0 && t.width / t.height < 1.4) }),
      () => live && setRes({ key, ok: false }),
    );
    return () => {
      live = false;
    };
  }, [icon, wordmark, key]);
  return Boolean(icon && wordmark && res?.key === key && res.ok);
}

/**
 * The old switch, while the new navigation is on without its own CSS and JS
 * (Dec 8, 2026). Saves on its own, like the editors below it.
 */
function LegacyToggleRow() {
  const code = useCustomCode();
  const [draft, setDraft] = React.useState(code.onNewNav);
  return (
    <div className="flex flex-col gap-[12px] rounded-[8px] p-[12px] shadow-[inset_0_0_0_1px_var(--pg-border)]">
      <NewNavCodeToggleRow on={draft} onChange={setDraft} />
      {draft !== code.onNewNav ? (
        <div className="flex justify-end">
          <SectionSave what="new navigation switch" dirty onSave={() => code.setOnNewNav(draft)} onCancel={() => setDraft(code.onNewNav)} />
        </div>
      ) : null}
    </div>
  );
}

/** A small status tag beside a heading (Dec 8, 2026). */
function Tag({ tone, children }: { tone: "primary" | "warning"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-[20px] shrink-0 items-center rounded-full px-[8px] text-[12px] leading-[16px] font-medium tracking-normal normal-case",
        tone === "primary"
          ? "bg-[var(--hr-primary-50)] text-[var(--hr-primary-700)] shadow-[inset_0_0_0_1px_var(--hr-primary-200)]"
          : "bg-[var(--hr-warning-50)] text-[var(--hr-warning-700)] shadow-[inset_0_0_0_1px_var(--hr-warning-200)]",
      )}
    >
      {children}
    </span>
  );
}

/** The new navigation's Custom CSS and JS inside Advanced, closed by default (Dec 8, 2026). */
function AdvancedCode({ style, inset, children }: { style: "button" | "accordion"; inset: boolean; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const body = (
    <div className="flex flex-col gap-[12px]">
      <p className="text-[13px] leading-[18px] text-pg-muted">This only runs on the new navigation.</p>
      {children}
    </div>
  );
  if (style === "button") {
    return (
      <div className={cn("flex flex-col gap-[12px] border-t border-pg-border pt-[16px]", inset && "px-[16px] pb-[16px]")}>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="motion-tap flex h-[36px] w-fit items-center gap-[6px] rounded-[8px] px-[12px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg"
        >
          <Code size={16} aria-hidden="true" className="text-pg-muted" />
          Custom CSS and JS
          <ChevronDown size={16} aria-hidden="true" className={cn("text-pg-muted transition-transform", open && "rotate-180")} />
        </button>
        {open ? <div className="motion-panel-in">{body}</div> : null}
      </div>
    );
  }
  return (
    <div className={cn("border-t border-pg-border pt-[16px]", inset && "px-[16px] pb-[16px]")}>
      <div className="rounded-[8px] shadow-[inset_0_0_0_1px_var(--pg-border)]">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={cn("motion-tap flex w-full items-center gap-[12px] rounded-[8px] px-[12px] py-[10px] text-left hover:bg-pg", open && "rounded-b-none shadow-[inset_0_-1px_0_0_var(--pg-border)]")}
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] leading-[20px] font-semibold text-pg-heading">Custom CSS and JS</span>
            <span className="block text-[13px] leading-[18px] text-pg-muted">This only runs on the new navigation.</span>
          </span>
          <ChevronDown size={16} aria-hidden="true" className={cn("shrink-0 text-pg-muted transition-transform", open && "rotate-180")} />
        </button>
        {open ? <div className="motion-panel-in flex flex-col gap-[12px] p-[12px]">{children}</div> : null}
      </div>
    </div>
  );
}
