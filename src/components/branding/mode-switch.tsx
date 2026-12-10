"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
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

/** Top bar switch, right of Ask AI. Proto modeSwitchIn says where; modeSwitchStyle how. */
export function ModeSwitchHeaderButton() {
  const { proto, saved, setAgencyTheme } = useBranding();
  const user = useUserMode();
  const systemDark = useSystemDark();
  const [asking, setAsking] = React.useState<Appearance | null>(null);
  const isAgency = user.key === AGENCY_ACCOUNT.id;
  const where = proto.modeSwitchIn ?? "both";
  const shown =
    (proto.themeMode ?? true) && (where === "both" || (where === "agency" ? isAgency : where === "sub" ? !isAgency : false));
  if (!shown) return null;

  const current: Appearance = user.choice ?? user.agency;
  const dark = resolveAppearance(current, systemDark) === "dark";
  // Agency, proto agencyModeSwitch "everyone": the switch sets the agency's mode for all, after a confirm.
  const forEveryone = isAgency && proto.agencyModeSwitch === "everyone";
  const pick = (a: Appearance) => {
    if (forEveryone) setAsking(a);
    else user.set(a);
  };
  const apply = () => {
    if (!asking) return;
    setAgencyTheme({ ...saved.agency.theme, appearance: asking });
    // The agency user follows what they just set for everyone.
    user.set(null);
    setAsking(null);
  };

  const button =
    (proto.modeSwitchStyle ?? "toggle") === "toggle" ? (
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
      {button}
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

/** proto modeSwitchStyle "menu": the icon shows the current mode and opens Light, Dark, and System. */
function ModeMenu({ value, onPick }: { value: Appearance; onPick: (a: Appearance) => void }) {
  const Icon = ICONS[value];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button type="button" title="Color mode" aria-label={`Color mode: ${APPEARANCE_LABELS[value]}`} className={BUTTON}>
            <Icon size={18} aria-hidden="true" />
          </button>
        }
      />
      <DropdownMenuContent align="end" className="w-[160px]">
        <DropdownMenuRadioGroup value={value} onValueChange={(v) => onPick(v as Appearance)}>
          {APPEARANCES.map((a) => {
            const I = ICONS[a];
            return (
              <DropdownMenuRadioItem key={a} value={a}>
                <I size={16} aria-hidden="true" />
                {APPEARANCE_LABELS[a]}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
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
