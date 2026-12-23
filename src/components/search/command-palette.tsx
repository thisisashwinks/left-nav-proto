"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { AiOrb } from "@/components/ai/ai-orb";
import type { SurfaceTheme } from "@/design/theme";
import { useReturnFocusOnUnmount } from "@/lib/a11y";
import { cn } from "@/lib/utils";
import { productById } from "@/components/nav/catalogue";
import { WithPin } from "@/components/nav/with-pin";
import { Kbd } from "./kbd";
import { trapTab, useSearch, type AccountSwitch } from "./use-search";

/**
 * The ⌘K command bar from "Search 3 · Command bar (⌘K)" in left-nav.pen.
 *
 * Geometry ported from the Palette frame: 600px wide, 12px radius, pinned 132px
 * from the top and horizontally centred, a 54px input with a 1px underline, an
 * 8px results well with 26px group labels and 38px rows, and a 36px footer of
 * key hints.
 */
export function CommandPalette({
  theme,
  onClose,
  onNavigate,
  onAskAi,
  accountSwitch,
}: {
  /** Sub-accounts ⌘K can switch to (Dec 23, 2026). */
  accountSwitch?: AccountSwitch;
  theme: SurfaceTheme;
  onClose: () => void;
  /** Where a chosen result lands — the nav's own row selection. */
  onNavigate: (id: string) => void;
  /** Hands the typed query to the Ask AI window — search's escape hatch. */
  onAskAi: (query: string) => void;
}) {
  const s = useSearch(onClose, onNavigate, accountSwitch);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listId = React.useId();
  // Mounted on open, unmounted on close: hand focus back to the opener.
  useReturnFocusOnUnmount();

  React.useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div
      data-search-theme={theme}
      className="absolute inset-0 z-50 flex justify-center"
    >
      {/* Scrim. Click-away closes, matching the flyouts. */}
      <button
        type="button"
        aria-label="Close search"
        tabIndex={-1}
        onClick={onClose}
        className="motion-tap absolute inset-0 cursor-default bg-[var(--sr-scrim)]"
      />

      <div
        role="dialog"
        aria-label="Search"
        aria-modal="true"
        data-cursor="menu"
        onKeyDown={trapTab}
        className="motion-panel-in absolute top-[132px] flex w-[600px] flex-col overflow-hidden rounded-[12px] bg-sr shadow-[0_20px_40px_-8px_var(--sr-shadow)]"
      >
        <div className="flex h-[54px] shrink-0 items-center gap-[10px] px-[16px] shadow-[inset_0_-1px_0_0_var(--sr-border)]">
          <Search size={17} aria-hidden="true" className="shrink-0 text-sr-icon" />
          <input
            ref={inputRef}
            type="text"
            value={s.query}
            onChange={(e) => s.setQuery(e.target.value)}
            onKeyDown={s.onKeyDown}
            placeholder="Search contacts, campaigns, pages…"
            aria-label="Search"
            role="combobox"
            aria-expanded={s.flat.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              s.activeId ? `${listId}-${s.activeId}` : undefined
            }
            className="min-w-0 flex-1 bg-transparent text-[15px] leading-[normal] text-sr-fg caret-[var(--sr-caret)] placeholder:text-sr-muted focus:outline-none"
          />
          <Kbd onClick={onClose}>esc</Kbd>
          {/*
            The far right belongs to the assistant: when search is not going
            to find it, the question — typed query included — jumps straight
            to Ask AI instead of dying in an empty result list.
          */}
          <button
            type="button"
            onClick={() => onAskAi(s.query)}
            className="motion-tap flex h-[32px] shrink-0 items-center gap-[6px] rounded-full pr-[11px] pl-[4px] shadow-[inset_0_0_0_1px_var(--sr-border)] hover:bg-sr-row-active active:scale-95"
          >
            <AiOrb size={24} state="idle" />
            <span className="text-[12.5px] leading-none font-medium whitespace-nowrap text-sr-fg">
              Ask AI
            </span>
          </button>
        </div>

        <div
          id={listId}
          role="listbox"
          aria-label="Search results"
          className="flex max-h-[360px] shrink-0 flex-col gap-[1px] overflow-y-auto p-[8px]"
        >
          {s.groups.length === 0 ? (
            <p className="px-[8px] py-[18px] text-center text-[13px] text-sr-muted">
              No matches for “{s.query}”
            </p>
          ) : null}

          {s.groups.map((group) => (
            <React.Fragment key={group.id}>
              <div className="flex h-[26px] shrink-0 items-center px-[8px]">
                <span className="text-[11px] leading-[normal] font-semibold tracking-[0.4px] whitespace-nowrap text-sr-muted uppercase">
                  {group.label}
                </span>
              </div>
              {group.results.map((r) => {
                const index = s.flat.indexOf(r);
                const active = r.id === s.activeId;
                const Icon = r.icon;
                const pinnable = productById(r.id.replace(/^p-/, "")) !== undefined;
                return (
                  <WithPin key={r.id} productId={r.id.replace(/^p-/, "")}>
                  <button
                    type="button"
                    id={`${listId}-${r.id}`}
                    role="option"
                    aria-selected={active}
                    onPointerEnter={() => s.setActiveIndex(index)}
                    onClick={() => s.pick(r)}
                    className={cn(
                      "group/row motion-tap flex h-[38px] w-full shrink-0 items-center gap-[10px] rounded-[6px] px-[8px] text-left",
                      // Holds the star's 22px plus the row's 10px gap.
                      pinnable && "pr-[40px]",
                      active ? "bg-sr-row-active" : "bg-transparent",
                    )}
                  >
                    <Icon
                      size={16}
                      aria-hidden="true"
                      className="shrink-0 text-sr-icon"
                    />
                    <span
                      className={cn(
                        "shrink-0 text-[14px] leading-[normal] whitespace-nowrap text-sr-fg",
                        active ? "font-medium" : "font-normal",
                      )}
                    >
                      {r.title}
                    </span>
                    {r.kind === "product" ? (
                      <span className="flex-1" />
                    ) : r.meta ? (
                      <span className="truncate text-[13px] leading-[normal] text-sr-muted">
                        {r.meta}
                      </span>
                    ) : null}
                    {active ? (
                      <>
                        <span className="flex-1" />
                        <span className="shrink-0 text-[12px] leading-[normal] whitespace-nowrap text-sr-muted">
                          {r.kind === "account" ? "Switch to" : "Jump to"}
                        </span>
                        <Kbd>↵</Kbd>
                      </>
                    ) : null}
                  </button>
                  </WithPin>
                );
              })}
            </React.Fragment>
          ))}
        </div>

        <div className="flex h-[36px] shrink-0 items-center gap-[14px] bg-sr-footer px-[16px] shadow-[inset_0_1px_0_0_var(--sr-border)]">
          <Hint keys="↑↓" label="Navigate" />
          <Hint keys="↵" label="Open" />
          <Hint keys="esc" label="Close" />
          <span className="flex-1" />
          <span className="text-[12px] leading-[normal] whitespace-nowrap text-sr-muted">
            Contacts, campaigns, pages, and settings
          </span>
        </div>
      </div>
    </div>
  );
}

function Hint({ keys, label }: { keys: string; label: string }) {
  return (
    <span className="flex shrink-0 items-center gap-[5px]">
      <Kbd small>{keys}</Kbd>
      <span className="text-[12px] leading-[normal] whitespace-nowrap text-sr-muted">
        {label}
      </span>
    </span>
  );
}
