"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  LogIn,
  LogOut,
  Monitor,
  Palette,
  QrCode,
  Search,
  Smartphone,
} from "lucide-react";
import {
  IMPERSONATION_USERS,
  initialsOf,
  useImpersonation,
  type ImpersonationUser,
} from "@/components/shell/impersonation";
import { cn } from "@/lib/utils";
import { useAnchored } from "@/lib/use-anchored";
import { UserAvatar } from "./user-avatar";
import { QrView } from "./qr-view";
import { useTheme } from "@/components/theme/theme-provider";
import { type AppKind } from "./get-app-modal";
import {
  GET_APP_MENU_LABELS,
  GET_APP_ROW_BADGES,
} from "@/components/flyout/get-app-flyout";
import { BADGE_TONE } from "@/components/flyout/types";
import { useNavTourRestart } from "@/components/nav/nav-tour";
import { NavTourFlowRows } from "@/components/nav/nav-tour-menu";
import { useCustomizeEntry } from "@/components/branding/branding-entry";
import { AppearanceMenuRow } from "@/components/branding/mode-switch";
import type { FlyoutBadge } from "@/components/flyout/types";

const WIDTH = 268;

/** The prototype controls, and the button that opens them. */
function inControls(target: EventTarget | null): boolean {
  return Boolean(
    (target as Element | null)?.closest?.(
      '[aria-label="Prototype controls"], [aria-label="Open prototype controls"]',
    ),
  );
}
/** The menu's fade-out under the "fade" transition: `--dur-fast`. */
const QR_FADE_OUT_MS = 140;
const GAP = 8;

/**
 * The signed-in user's menu, hung off the avatar in the app bar.
 *
 * The avatar has been a button with no menu behind it since the bar was built —
 * a target that highlights on hover and does nothing. This is production's own
 * menu, plus the two rows that hand you the companion apps.
 *
 * Anchored and portalled like every other menu in the shell, so it escapes the
 * bar's own overflow and cannot be clipped by it.
 */
export function AccountMenu({
  anchor,
  name,
  email,
  initials,
  showApps,
  onOpenApp,
  onClose,
  businessName = null,
}: {
  anchor: HTMLElement;
  name: string;
  email: string;
  initials: string;
  /**
   * Whether the two companion-app rows live here.
   *
   * Off when the placement axis has moved them to the app bar or the sidebar.
   * The offer stands in exactly one place at a time — two copies of it a click
   * apart is the duplication the review objects to everywhere else.
   */
  showApps: boolean;
  onOpenApp: (kind: AppKind) => void;
  onClose: () => void;
  /**
   * The sub-account whose business QR the menu offers. Null at agency scope,
   * where there is no business to make a code for — and no QR icon.
   */
  businessName?: string | null;
}) {
  const { ref, top, left } = useAnchored(anchor, WIDTH, GAP);
  /** The menu, or the QR view that replaces it in place. See QrView. */
  const [view, setView] = React.useState<"menu" | "qr">("menu");
  /*
   * The menu ⇄ QR transition. `leaving` holds the menu on screen while it
   * fades out under "fade"; `cameBack` lets the menu slide in from the left
   * after Back under "slide". See QR_TRANSITIONS. Ashwin, Nov 9.
   */
  const { qrTransition, qrPlacement, appTheme } = useTheme().effective;
  const [leaving, setLeaving] = React.useState(false);
  const [cameBack, setCameBack] = React.useState(false);
  /*
   * What the swap is animating FROM: the panel's height before it, and for
   * the morph, where the QR icon sat. Read in the layout effect below, once
   * the new view is in the DOM. Ashwin, Nov 9.
   */
  const swapFrom = React.useRef<{ h: number; icon: DOMRect | null } | null>(null);
  const openQr = (icon?: HTMLElement) => {
    swapFrom.current = {
      h: ref.current?.offsetHeight ?? 0,
      icon: icon?.getBoundingClientRect() ?? null,
    };
    setCameBack(false);
    if (qrTransition !== "fade") {
      setView("qr");
      return;
    }
    setLeaving(true);
    window.setTimeout(() => {
      setLeaving(false);
      setView("qr");
    }, QR_FADE_OUT_MS);
  };
  /*
   * A new transition steps back to the menu, one click from playing it.
   * Every other QR control updates the open view where it stands.
   */
  const [seenTransition, setSeenTransition] = React.useState(qrTransition);
  if (seenTransition !== qrTransition) {
    setSeenTransition(qrTransition);
    if (view === "qr") {
      setView("menu");
      setCameBack(false);
    }
  }
  /*
   * The panel glides between the menu's height and the QR's instead of
   * snapping, and under "morph" the QR icon flies into the code. Both are
   * WAAPI on the live elements, so nothing re-renders mid-flight.
   */
  React.useLayoutEffect(() => {
    const from = swapFrom.current;
    const panel = ref.current;
    swapFrom.current = null;
    if (!from || !panel || qrTransition === "none" || qrPlacement === "modal") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = panel.offsetHeight;
    if (from.h && Math.abs(to - from.h) > 1) {
      panel.animate([{ height: `${from.h}px` }, { height: `${to}px` }], {
        duration: 280,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      });
    }
    if (view === "qr" && qrTransition === "morph" && from.icon) {
      const pic = panel.querySelector<HTMLElement>("[data-qr-picture]");
      if (!pic) return;
      const r = pic.getBoundingClientRect();
      const dx = from.icon.left + from.icon.width / 2 - (r.left + r.width / 2);
      const dy = from.icon.top + from.icon.height / 2 - (r.top + r.height / 2);
      const scale = from.icon.width / r.width;
      pic.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, borderRadius: "50%", opacity: 0.6 },
          { transform: "none", borderRadius: "12px", opacity: 1 },
        ],
        { duration: 460, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
      );
    }
  }, [view, qrTransition, qrPlacement, ref]);
  const qrInClass =
    qrTransition === "fade" || qrTransition === "grow" || qrTransition === "slide"
      ? `motion-qr-${qrTransition}`
      : qrTransition === "blend"
        ? "motion-qr-grow"
        : qrTransition === "blendSlide"
          ? "motion-qr-grow-slide"
          : undefined;
  const slidesBack = qrTransition === "slide" || qrTransition === "blendSlide";
  const { as, canLogInAs, logInAs, switchBack } = useImpersonation();
  // Branding B's door, when the prototype puts it in this menu.
  const customizeTheme = useCustomizeEntry("agency-menu");
  /*
   * The "Log in as" picker, open beside the menu. Its own portal, so the
   * away-click check has to count it as inside the menu — a click in the
   * picker's search field must not close the menu it belongs to.
   */
  const [picking, setPicking] = React.useState(false);
  const pickerRef = React.useRef<HTMLDivElement>(null);
  /*
   * The tour's flows, beside the menu the way "Log in as" is — the one
   * submenu this menu already has. One side panel open at a time. See
   * NAV_TOUR_RESTARTS. Ashwin, Oct 28.
   */
  const tourRow = useNavTourRestart("account");
  /** Where the submenu stands, taken from the menu as the row is pressed. */
  const [touring, setTouring] = React.useState<{ top: number; left: number } | null>(null);
  const tourRef = React.useRef<HTMLDivElement>(null);
  // Who the header names: the user being acted as, or you.
  const shownName = as ? as.name : name;
  const shownEmail = as ? as.email : email;
  const shownInitials = as ? initialsOf(as.name) : initials;

  React.useEffect(() => {
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      /*
        Tuning the QR from the prototype controls keeps the menu open, so a
        change shows on the open dropdown instead of costing three clicks to
        get back to it. Ashwin, Nov 9.
      */
      if (inControls(e.target)) return;
      if (
        !ref.current?.contains(t) &&
        !pickerRef.current?.contains(t) &&
        !tourRef.current?.contains(t)
      )
        onClose();
    };
    const esc = (e: KeyboardEvent) =>
      e.key === "Escape" && !inControls(e.target) && onClose();
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [onClose, ref]);

  /*
   * The QR code as a centred modal, when the axis asks. The menu gives way to
   * it entirely: the panel takes the menu's ref, so a press on the scrim is
   * "outside" and closes it, and Esc does what it does for the menu.
   * Ashwin, Nov 9. See QR_PLACEMENTS.
   */
  if (view === "qr" && businessName && qrPlacement === "modal") {
    return createPortal(
      /*
        The prototype's modal frame: the same scrim tint as the shortcut and
        tour-video modals, blurred, and above the coach marks (z-[95]).
      */
      <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[#10182899] p-[16px] backdrop-blur-[4px]">
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label="QR code"
          data-page-theme={appTheme}
          className="motion-panel-in relative w-[400px] max-w-full overflow-hidden rounded-[12px] bg-pg-surface shadow-[0_20px_24px_-4px_rgba(16,24,40,0.08),0_8px_8px_-4px_rgba(16,24,40,0.03),inset_0_0_0_1px_var(--pg-card-border)]"
        >
          <QrView
            personName={shownName}
            businessName={businessName}
            onBack={() => setView("menu")}
            onClose={onClose}
          />
        </div>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <>
    <div
      ref={ref}
      role="menu"
      aria-label="Account"
      data-page-theme={appTheme}
      style={{ top, left, width: WIDTH }}
      className="motion-panel-in fixed z-[72] overflow-hidden rounded-[10px] bg-pg-surface py-[4px] shadow-[0_12px_32px_0_rgba(16,24,40,0.16),inset_0_0_0_1px_var(--pg-border)]"
    >
      {/*
        Who you are signed in as, stated rather than implied.
        
        The email is the useful half: agencies keep several logins and the name
        on two of them is often the same person.
      */}
      {view === "qr" && businessName ? (
        <div className={qrInClass}>
        <QrView
          personName={shownName}
          businessName={businessName}
          onBack={() => {
            swapFrom.current = { h: ref.current?.offsetHeight ?? 0, icon: null };
            setCameBack(true);
            setView("menu");
          }}
          onClose={onClose}
        />
        </div>
      ) : (
      <div
        className={cn(
          leaving && "motion-qr-out",
          cameBack && slidesBack && "motion-qr-slide-back",
          cameBack && !slidesBack && qrTransition !== "none" && "motion-qr-fade",
        )}
      >
      <div className="flex items-center gap-[10px] px-[14px] py-[12px]">
        <UserAvatar size={38} initials={shownInitials} drawn={as !== null} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13.5px] leading-[18px] font-semibold text-pg-heading">
            {shownName}
          </span>
          <span className="block truncate text-[12.5px] leading-[17px] text-pg-muted">
            {shownEmail}
          </span>
        </span>
        {/* The QR codes, top right. Sub-account only. Ashwin, Nov 6. */}
        {businessName ? (
          <button
            type="button"
            aria-label="Show QR code"
            onClick={(e) => {
              setPicking(false);
              setTouring(null);
              openQr(e.currentTarget);
            }}
            className="motion-tap grid size-[32px] shrink-0 place-items-center rounded-full bg-pg text-pg-heading hover:bg-pg-border"
          >
            <QrCode size={16} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <Rule />

      {/*
        The way back, while you are someone else — the menu's copy of the
        banner's own verb, so it is found wherever you look for it.
      */}
      {as ? (
        <Row
          icon={ArrowLeftRight}
          label="Switch to my account"
          onSelect={() => {
            switchBack();
            onClose();
          }}
        />
      ) : null}
      {/*
        Live since Oct 22: opens the user picker beside the menu. Agency users
        only — a plain sub-account user has nobody to log in as, and the row
        stays the inert reference it always was for them.
      */}
      {/*
        The way in, paired with Sign out's way out at the foot. Ashwin, Oct 22:
        every row in the menu carries an icon.
      */}
      <Row
        icon={LogIn}
        label="Log in as"
        trailing={picking ? ChevronLeft : ChevronRight}
        active={picking}
        disabled={!canLogInAs}
        onSelect={() => {
          setTouring(null);
          setPicking((open) => !open);
        }}
      />

      {customizeTheme ? (
        <Row
          icon={Palette}
          label="Customize theme"
          onSelect={() => {
            customizeTheme();
            onClose();
          }}
        />
      ) : null}

      {/* Light, dark, and system, when proto modeSwitchPlace puts the switch here (Dec 23, 2026). */}
      <AppearanceMenuRow onClose={onClose} />

      {tourRow ? (
        <Row
          icon={Compass}
          label="Take the navigation tour"
          trailing={touring ? ChevronLeft : ChevronRight}
          active={touring !== null}
          onSelect={() => {
            setPicking(false);
            const r = ref.current?.getBoundingClientRect();
            setTouring((open) =>
              open || !r
                ? null
                : { top: r.top, left: Math.max(8, r.left - TOUR_WIDTH - 8) },
            );
          }}
        />
      ) : null}

      {showApps ? (
        <>
          <Rule />
          {/*
            The sidebar panel's words and its pills, not a second set.

            These rows used to read "Get Android & iOS app" / "Get Windows &
            macOS app" — the platform-qualified names, written for a surface
            where one row stands alone and has to answer "is my phone in
            there?". That argument was about the app bar. Here the two rows
            sit together under a rule, exactly as they do in the Download
            apps panel, and a reader who has seen one surface should not have
            to work out that the other is the same offer. So: one pair of
            names, and the Beta and New tags travel with them, because the
            maturity of the two apps is the same fact wherever it is read.
            Ashwin, Oct 21.
          */}
          <Row
            icon={Smartphone}
            label={GET_APP_MENU_LABELS.mobile}
            badge={GET_APP_ROW_BADGES.mobile}
            onSelect={() => {
              onOpenApp("mobile");
              onClose();
            }}
          />
          <Row
            icon={Monitor}
            label={GET_APP_MENU_LABELS.desktop}
            badge={GET_APP_ROW_BADGES.desktop}
            onSelect={() => {
              onOpenApp("desktop");
              onClose();
            }}
          />
        </>
      ) : null}

      <Rule />

      <Row icon={LogOut} label="Sign out" onSelect={onClose} />
      </div>
      )}
    </div>
      {picking ? (
        <LoginAsPicker
          ref={pickerRef}
          menu={ref}
          current={as}
          onPick={(user) => {
            logInAs(user);
            onClose();
          }}
        />
      ) : null}
      {touring && tourRow ? (
        <TourSubmenu ref={tourRef} at={touring} onPicked={onClose} />
      ) : null}
    </>,
    document.body,
  );
}

const TOUR_WIDTH = 300;

/** The tour's flows, opened to the left of the menu like LoginAsPicker. */
const TourSubmenu = React.forwardRef<
  HTMLDivElement,
  {
    at: { top: number; left: number };
    onPicked: () => void;
  }
>(function TourSubmenu({ at: pos, onPicked }, ref) {
  const { appTheme } = useTheme().effective;
  return (
    <div
      ref={ref}
      role="menu"
      aria-label="Navigation tour"
      data-page-theme={appTheme}
      style={{ top: pos.top, left: pos.left, width: TOUR_WIDTH }}
      className="motion-panel-in fixed z-[72] overflow-hidden rounded-[10px] bg-pg-surface py-[4px] shadow-[0_12px_32px_0_rgba(16,24,40,0.16),inset_0_0_0_1px_var(--pg-border)]"
    >
      <NavTourFlowRows onPicked={onPicked} />
    </div>
  );
});

const PICKER_WIDTH = 300;
/*
 * The list is tall, and it stops at 430 — Ashwin, Oct 23.
 *
 * It used to take whatever the viewport had left under the trigger, so on a
 * laptop it ran most of the way down the glass: a column of forty faces that
 * reads as the whole page rather than as a menu hanging off a row. 430 keeps
 * about nine rows visible, which is enough to show the list IS long and to
 * make scrolling the obvious next move, without the panel becoming the
 * screen. Short viewports still shrink below it — see `max`.
 */
const PICKER_MAX_HEIGHT = 430;

/**
 * "Log in as" — every user this agency user may act as, searchable.
 *
 * Opens to the LEFT of the menu, as production's does: the menu is pinned to
 * the window's right edge under the avatar, so the left is the only side with
 * room. Top-aligned with the menu and capped at the window, scrolling inside.
 * Search matches name or email — agencies keep several logins per person, and
 * the email is often the only thing that tells two of them apart.
 */
const LoginAsPicker = React.forwardRef<
  HTMLDivElement,
  {
    menu: React.RefObject<HTMLDivElement | null>;
    current: ImpersonationUser | null;
    onPick: (user: ImpersonationUser) => void;
  }
>(function LoginAsPicker({ menu, current, onPick }, ref) {
  const { appTheme } = useTheme().effective;
  const [query, setQuery] = React.useState("");
  const [pos, setPos] = React.useState<{ top: number; left: number; max: number } | null>(null);
  React.useLayoutEffect(() => {
    const r = menu.current?.getBoundingClientRect();
    if (!r) return;
    const top = r.top;
    setPos({
      top,
      left: Math.max(8, r.left - PICKER_WIDTH - 8),
      // The cap, or the room there is — whichever is less, with a floor so
      // the panel never collapses to its own chrome.
      max: Math.min(
        PICKER_MAX_HEIGHT,
        Math.max(240, window.innerHeight - top - 16),
      ),
    });
  }, [menu]);
  const q = query.trim().toLowerCase();
  const users = IMPERSONATION_USERS.filter(
    (u) =>
      u.id !== current?.id &&
      (q === "" ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)),
  );
  if (!pos) return null;
  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Log in as"
      data-page-theme={appTheme}
      style={{ top: pos.top, left: pos.left, width: PICKER_WIDTH, maxHeight: pos.max }}
      className="motion-panel-in fixed z-[72] flex flex-col overflow-hidden rounded-[10px] bg-pg-surface shadow-[0_12px_32px_0_rgba(16,24,40,0.16),inset_0_0_0_1px_var(--pg-border)]"
    >
      <div className="shrink-0 p-[12px] pb-[8px]">
        <label className="flex h-[36px] items-center gap-[8px] rounded-[8px] px-[10px] shadow-[inset_0_0_0_1px_var(--pg-border)] focus-within:shadow-[inset_0_0_0_1.5px_var(--hr-primary-600)]">
          <Search size={15} aria-hidden="true" className="shrink-0 text-pg-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users"
            aria-label="Search users"
            className="min-w-0 flex-1 bg-transparent text-[13.5px] leading-[18px] text-pg-text outline-none placeholder:text-pg-muted"
          />
        </label>
      </div>
      <p className="shrink-0 px-[16px] pt-[4px] pb-[6px] text-[11px] leading-[13px] font-semibold tracking-[0.4px] text-pg-muted uppercase">
        All users
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto px-[8px] pb-[8px]">
        {users.length === 0 ? (
          <p className="px-[8px] py-[12px] text-[13px] leading-[18px] text-pg-muted">
            No users match &ldquo;{query.trim()}&rdquo;.
          </p>
        ) : (
          users.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => onPick(u)}
              className="motion-tap flex w-full items-center gap-[10px] rounded-[8px] px-[8px] py-[7px] text-left hover:bg-pg"
            >
              <UserAvatar size={32} initials={initialsOf(u.name)} drawn />
              <span className="min-w-0">
                <span className="block truncate text-[13.5px] leading-[18px] text-pg-heading">
                  {u.name}
                </span>
                <span className="block truncate text-[12.5px] leading-[17px] text-pg-muted">
                  {u.email}
                </span>
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
});

function Rule() {
  return (
    <span
      aria-hidden="true"
      className="my-[4px] block h-px w-full bg-pg-border"
    />
  );
}

function Row({
  icon: Icon,
  label,
  badge,
  trailing: Trailing,
  disabled = false,
  active = false,
  onSelect,
}: {
  icon: typeof LogOut;
  label: string;
  /**
   * An editorial tag after the label — Beta, New.
   *
   * The nav's own pill, through the nav's own tokens, so the tag on "Mobile
   * apps" is the same object here as it is in the Download apps panel. A
   * second set of badge colours for a menu that shows the same two rows is
   * how one fact ends up looking like two.
   */
  badge?: FlyoutBadge;
  /** A chevron on the right, for a row that opens a sub-panel. */
  trailing?: typeof LogOut;
  disabled?: boolean;
  /** Its sub-panel is open beside the menu. */
  active?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "motion-tap flex w-full items-center gap-[10px] px-[14px] py-[9px] text-left text-[13.5px] leading-[18px] text-pg-text",
        disabled
          ? "cursor-default text-pg-muted"
          : active
            ? "bg-pg text-pg-heading"
            : "hover:bg-pg hover:text-pg-heading",
      )}
    >
      <Icon size={16} aria-hidden="true" className="shrink-0 text-pg-muted" />
      <span className="min-w-0 truncate">{label}</span>
      {badge ? (
        <span
          className={cn(
            "shrink-0 rounded-[2px] px-[4px] py-[2px] text-[10px] leading-[normal] font-semibold whitespace-nowrap",
            BADGE_TONE[badge.tone],
          )}
        >
          {badge.label}
        </span>
      ) : null}
      <span className="flex-1" />
      {Trailing ? (
        <Trailing size={16} aria-hidden="true" className="shrink-0 text-pg-muted" />
      ) : null}
    </button>
  );
}
