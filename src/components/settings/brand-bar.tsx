"use client";

/**
 * The brand bar at the top of White label (Dec 4, 2026, Ashwin): "N brands",
 * a dropdown to pick which brand the page edits, a ⋮ menu (Set as default,
 * Delete), and Add new brand (up to 2). Same bar whether or not the new
 * navigation is on in Labs.
 *
 * Proto:
 *  brandsLinked   on: each brand has its own logos, themes, and custom CSS and
 *                 JS on both navigations — a new brand starts empty (default
 *                 theme, dark legacy sidebar, no code). Off: only details,
 *                 domains, and policies are per brand.
 *  brandSidebar   "edited": the sidebar shows the brand being edited.
 *                 "default": leaving White label puts the default brand back.
 *  brandAddModal  Add new brand asks for a name and domain first.
 */

import * as React from "react";
import { Check, ChevronDown, CircleCheck, MoreVertical, Plus, Trash2 } from "lucide-react";
import { agency } from "@/components/accounts/accounts-data";
import { useBrand, type BrandKind, type BrandUpload } from "@/components/accounts/brand-store";
import { useBranding } from "@/components/branding/branding-provider";
import { useTheme } from "@/components/theme/theme-provider";
import { DEFAULT_THEME, withAgencyTheme } from "@/design/branding";
import { Modal } from "@/components/page/modal";
import { cn } from "@/lib/utils";
import { useCustomCode } from "./custom-code-store";
import { getLegacyLogoRaw, setLegacyLogoRaw, useLegacyLogo } from "./legacy-brand-store";
import {
  MAX_BRANDS,
  addBrand,
  getBrands,
  removeBrand,
  setDefaultBrand,
  switchTo,
  useBrands,
  type Brand,
  type BrandLook,
} from "./brands-store";

const KINDS: BrandKind[] = ["logoSrc", "wordmarkSrc", "logoDarkSrc", "wordmarkDarkSrc"];

/** Reads the live look, and loads one into the live stores. */
function useLook() {
  const brand = useBrand();
  const branding = useBranding();
  const { navTheme, setNavTheme } = useTheme();
  const code = useCustomCode();
  const live = { brand, branding, navTheme, setNavTheme, code };
  const ref = React.useRef(live);
  React.useEffect(() => {
    ref.current = live;
  });

  const capture = React.useCallback((): BrandLook => {
    const { brand, branding, navTheme, code } = ref.current;
    return {
      upload: brand.uploads[agency.id],
      name: brand.names[agency.id],
      avatar: brand.avatars[agency.id],
      theme: branding.saved.agency.theme,
      legacyLogo: getLegacyLogoRaw(),
      navTheme,
      code: { css: code.css, js: code.js, newCss: code.newCss, newJs: code.newJs, onNewNav: code.onNewNav },
    };
  }, []);

  const load = React.useCallback((look: BrandLook | "blank") => {
    const { brand, branding, setNavTheme, code } = ref.current;
    const l: BrandLook =
      look === "blank"
        ? {
            upload: undefined,
            name: undefined,
            avatar: undefined,
            theme: DEFAULT_THEME,
            legacyLogo: null,
            navTheme: "dark",
            code: { css: "", js: "", newCss: "", newJs: "", onNewNav: false },
          }
        : look;
    const now: BrandUpload = brand.uploads[agency.id] ?? {};
    for (const k of KINDS) {
      const want = l.upload?.[k];
      if (want) brand.set(agency.id, k, want);
      else if (now[k]) brand.clear(agency.id, k);
    }
    brand.setName(agency.id, l.name ?? null);
    brand.setAvatar(agency.id, l.avatar ?? null);
    const theme = l.theme ?? DEFAULT_THEME;
    // An open theme draft would swallow the write: fold it in and close it.
    if (branding.draft) branding.commitDraft((d) => withAgencyTheme(d, theme));
    else branding.writeState((s) => withAgencyTheme(s, theme));
    setLegacyLogoRaw(l.legacyLogo);
    setNavTheme(l.navTheme);
    code.setCss(l.code.css);
    code.setJs(l.code.js);
    code.setNewCss(l.code.newCss);
    code.setNewJs(l.code.newJs);
    code.setOnNewNav(l.code.onNewNav);
  }, []);

  return { capture, load };
}

/*
 * The look to load after a switch, and a flag that a switch is under way.
 * Module-level: on the original page the bar itself remounts with the page.
 */
let queued: BrandLook | "blank" | null = null;
let switching = false;

export function BrandBar() {
  const { proto } = useBranding();
  // Fallbacks: a prototype state saved before these options existed has no value for them.
  const linked = proto.brandsLinked ?? true;
  const { brands, activeId, defaultId } = useBrands();
  const { capture, load } = useLook();
  // Loaded after the page below remounts, so its unmount (which drops an unapplied theme) can't undo it.
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    switching = false;
    if (!queued) return;
    const look = queued;
    queued = null;
    load(look);
  }, [tick, activeId, load]);

  const go = React.useCallback(
    (id: string) => {
      const incoming = switchTo(id, linked ? capture() : null);
      queued = incoming;
      switching = true;
      setTick((t) => t + 1);
    },
    [linked, capture],
  );

  // "Default" sidebar: leaving White label puts the default brand back in the sidebar.
  const sidebarDefault = proto.brandSidebar === "default";
  React.useEffect(
    () => () => {
      if (!sidebarDefault || switching) return;
      const s = getBrands();
      if (s.activeId === s.defaultId) return;
      const incoming = switchTo(s.defaultId, linked ? capture() : null);
      if (incoming) load(incoming);
    },
    [sidebarDefault, linked, capture, load],
  );

  const [asking, setAsking] = React.useState(false);
  // The brand to delete, once confirmed (the ⋮ menu deletes the active one; the dropdown, any non-default one).
  const [confirmDelete, setConfirmDelete] = React.useState<string | null>(null);
  const full = brands.length >= MAX_BRANDS;
  const active = brands.find((b) => b.id === activeId) ?? brands[0]!;
  const isDefault = active.id === defaultId;
  const doomed = brands.find((b) => b.id === confirmDelete) ?? null;
  // Actions in the dropdown itself instead of a ⋮ menu (proto brandActions, Dec 4, 2026).
  const inDropdown = (proto.brandActions ?? "menu") === "dropdown";
  // Each brand's logo in the dropdown (Dec 7, 2026): the one being edited is in the live stores, the others in their snapshot.
  const liveUpload = useBrand().uploads[agency.id];
  const liveLegacy = useLegacyLogo();
  const logoOf = (b: Brand): BrandLogo => {
    const look = b.id === activeId ? null : b.look;
    const up = b.id === activeId ? liveUpload : look && look !== "blank" ? look.upload : undefined;
    const legacy = b.id === activeId ? liveLegacy : look && look !== "blank" ? (look.legacyLogo ?? undefined) : undefined;
    if (up?.logoSrc) return { src: up.logoSrc, wide: false };
    if (up?.wordmarkSrc) return { src: up.wordmarkSrc, wide: true };
    if (legacy) return { src: legacy, wide: true };
    return null;
  };
  /*
   * Dec 4, 2026: 1 brand → only Add new brand. 2 brands (the limit) → the
   * count, the dropdown, and ⋮; no Add (there's no room for another).
   */
  const single = brands.length <= 1;

  const create = (name?: string, domain?: string) => {
    const id = addBrand({ ...(name ? { brandName: name } : {}), ...(domain ? { domain } : {}) });
    if (id) go(id);
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-[12px]">
      {single ? null : (<>
      <span className="text-[14px] leading-[20px] text-pg-muted">
        {brands.length} {brands.length === 1 ? "brand" : "brands"}
      </span>
      <Menu
        label="Choose brand"
        align={inDropdown ? "right" : "left"}
        trigger={(open) => (
          <span className="flex h-[36px] min-w-[220px] items-center gap-[8px] rounded-[8px] bg-pg-surface px-[12px] text-[14px] font-medium text-pg-heading shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg">
            <BrandMark logo={logoOf(active)} name={active.details.brandName} size={20} />
            <span className="min-w-0 flex-1 truncate text-left">{nameOf(active.details.brandName)}</span>
            {isDefault ? <DefaultChip /> : null}
            <ChevronDown size={16} aria-hidden="true" className={cn("shrink-0 text-pg-muted transition-transform", open && "rotate-180")} />
          </span>
        )}
      >
        {(close) =>
          brands.map((b) =>
            inDropdown ? (
              /*
               * Row actions in the dropdown (proto brandActions "dropdown"):
               * the row picks the brand; a non-default brand also offers
               * "Set as default" and a delete icon, quiet until the row is
               * hovered or focused, and always reachable by Tab.
               */
              <div key={b.id} role="none" className="group flex w-[340px] items-center gap-[4px] rounded-[6px] pr-[6px] hover:bg-pg focus-within:bg-pg">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={b.id === activeId}
                  onClick={() => {
                    close();
                    go(b.id);
                  }}
                  className="flex min-w-0 flex-1 items-center gap-[8px] rounded-[6px] py-[8px] pl-[12px] text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--hr-primary-600)]"
                >
                  <Check size={16} aria-hidden="true" className={cn("shrink-0 text-[var(--hr-primary-600)]", b.id !== activeId && "invisible")} />
                  <BrandMark logo={logoOf(b)} name={b.details.brandName} size={32} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[14px] leading-[20px] font-medium text-pg-heading">{nameOf(b.details.brandName)}</span>
                    <span className="truncate text-[13px] leading-[18px] text-pg-muted">{b.details.domain || "No domain yet"}</span>
                  </span>
                </button>
                {b.id === defaultId ? (
                  <DefaultChip />
                ) : (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        close();
                        setDefaultBrand(b.id);
                      }}
                      className="motion-tap h-[28px] shrink-0 rounded-[6px] px-[8px] text-[13px] leading-[18px] font-medium text-[var(--hr-primary-600)] opacity-60 outline-none group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-[var(--hr-primary-50)] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[var(--hr-primary-600)]"
                    >
                      Set as default
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      aria-label={`Delete ${nameOf(b.details.brandName)}`}
                      title="Delete brand"
                      onClick={() => {
                        close();
                        setConfirmDelete(b.id);
                      }}
                      className="motion-tap flex size-[28px] shrink-0 items-center justify-center rounded-[6px] text-pg-muted opacity-60 outline-none group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-[var(--hr-error-50)] hover:text-[var(--hr-error-600)] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[var(--hr-error-600)]"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            ) : (
              <button
                key={b.id}
                type="button"
                role="menuitemradio"
                aria-checked={b.id === activeId}
                onClick={() => {
                  close();
                  go(b.id);
                }}
                className="flex w-[320px] items-center gap-[12px] rounded-[6px] px-[12px] py-[8px] text-left hover:bg-pg"
              >
                <BrandMark logo={logoOf(b)} name={b.details.brandName} size={32} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[14px] leading-[20px] font-medium text-pg-heading">{nameOf(b.details.brandName)}</span>
                  <span className="truncate text-[13px] leading-[18px] text-pg-muted">{b.details.domain || "No domain yet"}</span>
                </span>
                {b.id === defaultId ? <DefaultChip /> : null}
                <Check size={16} aria-hidden="true" className={cn("shrink-0 text-[var(--hr-primary-600)]", b.id !== activeId && "invisible")} />
              </button>
            ),
          )
        }
      </Menu>
      {inDropdown ? null : (
      <Menu
        label="Brand actions"
        align="right"
        trigger={() => (
          <span className="flex size-[36px] items-center justify-center rounded-[8px] bg-pg-surface text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg">
            <MoreVertical size={16} aria-hidden="true" />
          </span>
        )}
      >
        {(close) => (
          <>
            <button
              type="button"
              role="menuitem"
              disabled={isDefault}
              onClick={() => {
                close();
                setDefaultBrand(active.id);
              }}
              className="flex w-[200px] items-center gap-[8px] rounded-[6px] px-[12px] py-[8px] text-left text-[14px] leading-[20px] text-pg-text hover:bg-pg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
            >
              <CircleCheck size={16} aria-hidden="true" className="text-pg-muted" />
              Set as default
            </button>
            <button
              type="button"
              role="menuitem"
              disabled={isDefault}
              onClick={() => {
                close();
                setConfirmDelete(active.id);
              }}
              className="flex w-[200px] items-center gap-[8px] rounded-[6px] px-[12px] py-[8px] text-left text-[14px] leading-[20px] text-[var(--hr-error-600)] hover:bg-pg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
            >
              <Trash2 size={16} aria-hidden="true" />
              Delete
            </button>
          </>
        )}
      </Menu>
      )}
      </>)}
      {full ? null : (
        <button
          type="button"
          onClick={() => ((proto.brandAddModal ?? false) ? setAsking(true) : create())}
          className="motion-tap flex h-[36px] items-center gap-[6px] rounded-[8px] bg-[var(--hr-primary-600)] px-[14px] text-[14px] font-medium text-white hover:bg-[var(--hr-primary-700)]"
        >
          <Plus size={16} aria-hidden="true" />
          Add new brand
        </button>
      )}

      {asking ? <AddBrandModal onClose={() => setAsking(false)} onAdd={(n, d) => { setAsking(false); create(n, d); }} /> : null}
      {doomed ? (
        <Modal
          title="Delete this brand?"
          width={440}
          onClose={() => setConfirmDelete(null)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="motion-tap h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(null);
                  const id = doomed.id;
                  // Deleting the brand being edited goes back to the default first.
                  if (id === activeId) go(defaultId);
                  removeBrand(id);
                }}
                className="motion-tap h-[36px] rounded-[8px] bg-[var(--hr-error-600)] px-[14px] text-[14px] font-medium text-white hover:brightness-95"
              >
                Delete brand
              </button>
            </>
          }
        >
          <p className="text-[14px] leading-[20px] text-pg-text">
            {nameOf(doomed.details.brandName)} and its logos, themes, domain, and custom CSS and JS will be removed. Sub-accounts on it move to your default brand.
          </p>
        </Modal>
      ) : null}
    </div>
  );
}

type BrandLogo = { src: string; wide: boolean } | null;

/**
 * A brand's logo in the dropdown: the square icon in a tile, else the wide
 * logo's left end in the same tile, else the brand's initial.
 */
function BrandMark({ logo, name, size }: { logo: BrandLogo; name: string; size: 20 | 32 }) {
  const box = size === 32 ? "h-[32px] rounded-[6px]" : "h-[20px] rounded-[4px]";
  if (logo) {
    // Same square tile for every brand so names line up. A wide logo shows its left end, where its icon usually sits.
    return (
      <span
        aria-hidden="true"
        className={cn(box, "flex shrink-0 items-center overflow-hidden bg-white shadow-[inset_0_0_0_1px_var(--pg-border)]", logo.wide ? (size === 32 ? "justify-start py-[6px] pl-[4px]" : "justify-start py-[4px] pl-[2px]") : "justify-center")}
        style={{ width: size }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo.src} alt="" className={logo.wide ? "h-full w-auto max-w-none" : "size-full object-cover"} />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(box, "flex shrink-0 items-center justify-center bg-pg font-semibold text-pg-muted shadow-[inset_0_0_0_1px_var(--pg-border)]", size === 32 ? "text-[13px]" : "text-[11px]")}
      style={{ width: size }}
    >
      {nameOf(name).charAt(0).toUpperCase()}
    </span>
  );
}

function nameOf(name: string) {
  return name.trim() || "New brand";
}

function DefaultChip() {
  return (
    <span className="shrink-0 rounded-full bg-pg px-[8px] py-[1px] text-[12px] leading-[18px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)]">
      Default
    </span>
  );
}

function AddBrandModal({ onClose, onAdd }: { onClose: () => void; onAdd: (name: string, domain: string) => void }) {
  const [name, setName] = React.useState("");
  const [domain, setDomain] = React.useState("");
  const field =
    "h-[36px] w-full rounded-[8px] bg-pg-surface px-[11px] text-[14px] text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] outline-none placeholder:text-pg-faint focus:shadow-[inset_0_0_0_1px_var(--hr-primary-600)]";
  return (
    <Modal
      title="Add new brand"
      width={480}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="motion-tap h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!name.trim() || !domain.trim()}
            onClick={() => onAdd(name.trim(), domain.trim())}
            className="motion-tap h-[36px] rounded-[8px] bg-[var(--hr-primary-600)] px-[14px] text-[14px] font-medium text-white hover:bg-[var(--hr-primary-700)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add brand
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-[16px]">
        <label className="flex flex-col gap-[4px]">
          <span className="text-[14px] leading-[20px] font-medium text-pg-text">Brand name</span>
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Acme Health" className={field} />
        </label>
        <label className="flex flex-col gap-[4px]">
          <span className="text-[14px] leading-[20px] font-medium text-pg-text">White label domain</span>
          <input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="app.yourdomain.com" className={field} />
          <span className="text-[13px] leading-[18px] text-pg-muted">Each brand needs its own domain.</span>
        </label>
        <p className="text-[13px] leading-[18px] text-pg-muted">The new brand starts empty: add its logos, theme, and custom code after.</p>
      </div>
    </Modal>
  );
}

/** A small popover menu under its trigger; closes on outside click or Escape. */
function Menu({
  label,
  trigger,
  children,
  align = "left",
}: {
  label: string;
  trigger: (open: boolean) => React.ReactNode;
  children: (close: () => void) => React.ReactNode;
  align?: "left" | "right";
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="rounded-[8px]">
        {trigger(open)}
      </button>
      {open ? (
        <div
          role="menu"
          aria-label={label}
          className={cn(
            "motion-tap absolute top-[calc(100%+6px)] z-[60] flex flex-col rounded-[8px] bg-pg-surface p-[4px] shadow-[0_12px_16px_-4px_rgba(16,24,40,0.08),0_4px_6px_-2px_rgba(16,24,40,0.03),inset_0_0_0_1px_var(--pg-border)]",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {children(() => setOpen(false))}
        </div>
      ) : null}
    </div>
  );
}
