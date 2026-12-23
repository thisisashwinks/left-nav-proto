"use client";

import * as React from "react";
import { Monitor, Moon, Sun, SunMoon } from "lucide-react";
import { cn } from "@/lib/utils";
import { agency as AGENCY_ACCOUNT, accounts as ALL_ACCOUNTS } from "@/components/accounts/accounts-data";
import { Modal } from "@/components/page/modal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { APPEARANCES, APPEARANCE_LABELS, resolveAppearance, type Appearance } from "@/design/branding";
import { useBranding } from "./branding-provider";
import { AppearanceRadios } from "./branding-controls";
import { useSystemDark, useUserMode } from "./branding-applier";
import { useTheme } from "@/components/theme/theme-provider";
import { useImpersonation } from "@/components/shell/impersonation";

/*
 * Light and dark for each user (Dec 10, 2026).
 *
 * The agency picks a color mode in White label › Themes; that's where every
 * user starts. Each user can then pick their own, from the top bar switch or
 * Business profile › Appearance, and theirs wins for them. Only while Themes
 * offers color mode (proto themeMode).
 */

const ICONS: Record<Appearance, typeof Sun> = { light: Sun, dark: Moon, system: Monitor };

const BUTTON = cn(
  "relative flex size-[26px] shrink-0 items-center justify-center rounded-full",
  "motion-tap motion-press text-hdr-fg-muted hover:scale-110 hover:bg-hdr-chip hover:text-hdr-fg active:scale-95",
);

/*
 * The agency's "for everyone" confirm (proto agencyModeSwitch "everyone"),
 * shared by every placement of the switch. The modal lives with the top bar
 * button, which stays mounted even when only the avatar menu shows the switch,
 * so a pick from the menu survives the menu closing.
 */
let askingMode: Appearance | null = null;
const askingListeners = new Set<() => void>();
function setAskingMode(a: Appearance | null) {
  askingMode = a;
  askingListeners.forEach((l) => l());
}
function useAskingMode(): Appearance | null {
  return React.useSyncExternalStore(
    (l) => {
      askingListeners.add(l);
      return () => askingListeners.delete(l);
    },
    () => askingMode,
    () => null,
  );
}

/**
 * The light/dark switch's state for one placement (Dec 23, 2026): whether it
 * shows there, the current mode, and the pick every placement shares, so the
 * top bar and the avatar menu's Appearance row always agree.
 * proto modeSwitchIn says which accounts; modeSwitchPlace which placements.
 */
export function useModeSwitch(place: "topbar" | "avatar") {
  const { proto } = useBranding();
  const user = useUserMode();
  const isAgency = user.key === AGENCY_ACCOUNT.id;
  const where = proto.modeSwitchIn ?? "both";
  const placement = proto.modeSwitchPlace ?? "topbar";
  const forAccount =
    (proto.themeMode ?? true) && (where === "both" || (where === "agency" ? isAgency : where === "sub" ? !isAgency : false));
  const shown = forAccount && (placement === "both" || placement === place);
  const current: Appearance = user.choice ?? user.agency;
  // Agency, proto agencyModeSwitch "everyone": the switch sets the agency's mode for all, after a confirm.
  const forEveryone = isAgency && proto.agencyModeSwitch === "everyone";
  const pick = (a: Appearance) => {
    if (forEveryone) setAskingMode(a);
    else user.set(a);
  };
  return { shown, forAccount, isAgency, current, pick, forEveryone };
}

/** Top bar switch, right of Ask AI. Proto modeSwitchIn says where; modeSwitchStyle how. */
export function ModeSwitchHeaderButton() {
  const { proto, saved, setAgencyTheme } = useBranding();
  const user = useUserMode();
  const systemDark = useSystemDark();
  const asking = useAskingMode();
  const { shown, forAccount, current, pick } = useModeSwitch("topbar");
  // Hidden from the top bar, the confirm still has to be here for the avatar menu's picks.
  if (!forAccount) return null;

  const dark = resolveAppearance(current, systemDark) === "dark";
  const setAsking = setAskingMode;
  const apply = () => {
    if (!asking) return;
    setAgencyTheme({ ...saved.agency.theme, appearance: asking });
    // The agency user follows what they just set for everyone.
    user.set(null);
    setAsking(null);
  };

  const button =
    (proto.modeSwitchStyle ?? "menu") === "toggle" ? (
      <button
        type="button"
        title={dark ? "Switch to light mode" : "Switch to dark mode"}
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        onClick={() => pick(dark ? "light" : "dark")}
        className={BUTTON}
      >
        {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      </button>
    ) : (
      <ModeMenu value={current} onPick={pick} />
    );

  return (
    <>
      {shown ? button : null}
      {asking ? (
        <Modal
          title="Apply to all sub-accounts?"
          width={440}
          onClose={() => setAsking(null)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setAsking(null)}
                className="motion-tap h-[36px] rounded-[8px] px-[14px] text-[14px] font-medium text-pg-text shadow-[inset_0_0_0_1px_var(--pg-border)] hover:bg-pg active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                type="button"
                autoFocus
                onClick={apply}
                className="motion-tap h-[36px] rounded-[8px] bg-brand px-[14px] text-[14px] font-medium text-white hover:brightness-95 active:scale-[0.98]"
              >
                Apply
              </button>
            </>
          }
        >
          <p className="text-[14px] leading-[20px] text-pg-text">
            {asking === "system"
              ? `Your agency and all ${ALL_ACCOUNTS.length} sub-accounts will follow each device's light or dark setting.`
              : `Your agency and all ${ALL_ACCOUNTS.length} sub-accounts will use ${asking} mode.`}{" "}
            Anyone who picked their own mode keeps it.
          </p>
        </Modal>
      ) : null}
    </>
  );
}

/**
 * proto modeSwitchStyle "menu": the icon shows the current mode and opens Light, Dark, and System.
 *
 * Dressed like the top bar's other menus (Dec 21, 2026; see header/account-menu):
 * a 10px page-surface panel with a hairline and the same lift, full-width 36px
 * rows at 13.5px with muted 16px icons, and the page's own hover. It wears the
 * app's page theme (not the shadcn popover colours), so in dark mode it is a
 * dark panel like the canvas it opens over. The tick is the brand colour.
 */
function ModeMenu({ value, onPick }: { value: Appearance; onPick: (a: Appearance) => void }) {
  const Icon = ICONS[value];
  const { effective } = useTheme();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button type="button" title="Color mode" aria-label={`Color mode: ${APPEARANCE_LABELS[value]}`} className={BUTTON}>
            <Icon size={18} aria-hidden="true" />
          </button>
        }
      />
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        data-page-theme={effective.appTheme}
        className="w-[184px] min-w-0 rounded-[10px] bg-pg-surface p-0 py-[4px] font-sans text-pg-text shadow-[0_12px_32px_0_rgba(16,24,40,0.16),inset_0_0_0_1px_var(--pg-border)] ring-0"
      >
        <DropdownMenuRadioGroup value={value} onValueChange={(v) => onPick(v as Appearance)}>
          {APPEARANCES.map((a) => {
            const I = ICONS[a];
            return (
              <DropdownMenuRadioItem
                key={a}
                value={a}
                className={cn(
                  "motion-tap gap-[10px] rounded-none py-[9px] pr-[36px] pl-[14px] text-[13.5px] leading-[18px] text-pg-text",
                  "focus:bg-pg focus:text-pg-heading data-highlighted:bg-pg data-highlighted:text-pg-heading",
                  "data-checked:text-pg-heading [&_[data-slot=dropdown-menu-radio-item-indicator]]:right-[14px] [&_[data-slot=dropdown-menu-radio-item-indicator]_svg]:!text-brand",
                )}
              >
                <I size={16} aria-hidden="true" className="!text-pg-muted" />
                {APPEARANCE_LABELS[a]}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Theme's Color mode accordion (white-label-ideal-tab); agency-company-page falls back to the Theme section. */
const COLOR_MODE_ANCHOR = "wl-mode";

/**
 * The avatar menu's Appearance row (Dec 23, 2026; proto modeSwitchPlace
 * "avatar" or "both"). The label on the left, Light, Dark, and System on the
 * right, sharing the top bar's pick so the two always agree.
 *
 * The label is a way in for agency users only: it opens Company setup ›
 * White label at Color mode, through openCompany without `direct`, so an
 * agency admin inside a sub-account is asked to switch to the agency first.
 * For plain sub-account users (layout role "user") the label is plain text.
 */
export function AppearanceMenuRow({ onClose }: { onClose: () => void }) {
  const { openCompany } = useBranding();
  const { shown, current, pick, forEveryone } = useModeSwitch("avatar");
  /*
   * An agency user, wherever they are standing (the rail lets them into any
   * sub-account); not a plain sub-account user, who has no agency to go to.
   * The same test "Log in as" uses.
   */
  const isAgency = useImpersonation().canLogInAs;
  if (!shown) return null;

  const label = (
    <>
      <SunMoon size={16} aria-hidden="true" className="shrink-0 text-pg-muted" />
      <span className="min-w-0 truncate">Appearance</span>
    </>
  );

  return (
    <div
      className={cn(
        "flex w-full items-center gap-[8px] py-[5px] pr-[10px] pl-[14px] text-[13.5px] leading-[18px] text-pg-text",
        isAgency && "has-[[data-appearance-label]:hover]:bg-pg has-[[data-appearance-label]:hover]:text-pg-heading",
      )}
    >
      {isAgency ? (
        <button
          type="button"
          role="menuitem"
          data-appearance-label=""
          title="Open color mode settings"
          onClick={() => {
            onClose();
            openCompany("White label", COLOR_MODE_ANCHOR);
          }}
          className="motion-tap flex min-w-0 flex-1 items-center gap-[10px] self-stretch text-left"
        >
          {label}
        </button>
      ) : (
        <span className="flex min-w-0 flex-1 cursor-default items-center gap-[10px]">{label}</span>
      )}
      <span
        role="radiogroup"
        aria-label="Color mode"
        className="flex shrink-0 items-center gap-[2px] rounded-full bg-pg p-[2px] shadow-[inset_0_0_0_1px_var(--pg-border)]"
      >
        {APPEARANCES.map((a) => {
          const I = ICONS[a];
          const on = a === current;
          return (
            <button
              key={a}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={APPEARANCE_LABELS[a]}
              title={APPEARANCE_LABELS[a]}
              onClick={(e) => {
                e.stopPropagation();
                pick(a);
                // The confirm lives with the top bar; let it have the page.
                if (forEveryone) onClose();
              }}
              className={cn(
                "motion-tap grid size-[24px] place-items-center rounded-full",
                on
                  ? "bg-pg-surface text-pg-heading shadow-[0_1px_2px_0_rgba(16,24,40,0.12),inset_0_0_0_1px_var(--pg-border)]"
                  : "text-pg-muted hover:text-pg-heading",
              )}
            >
              <I size={14} aria-hidden="true" />
            </button>
          );
        })}
      </span>
    </div>
  );
}

/**
 * Business profile › Appearance (Dec 10, 2026): the same Light, Dark, and
 * System, just for the signed-in user. Null while Themes has no color mode.
 */
export function AppearanceCard() {
  const { proto } = useBranding();
  const user = useUserMode();
  if (!(proto.themeMode ?? true)) return null;
  return (
    <div className="max-w-[360px]">
      <AppearanceRadios value={user.choice ?? user.agency} onChange={(a) => user.set(a)} />
    </div>
  );
}
