"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Search, X } from "lucide-react";

import { AccountLogo } from "@/components/accounts/account-logo";
import {
  accounts as ALL_ACCOUNTS,
  matchAccounts,
} from "@/components/accounts/accounts-data";
import {
  BulkModal,
  Box,
  PrimaryButton,
  SecondaryButton,
} from "@/components/bulk/bulk-modal";
import { BulkHistoryModal } from "@/components/bulk/bulk-history-modal";
import { plural } from "@/components/bulk/bulk-provider";
import { useTheme } from "@/components/theme/theme-provider";

/**
 * Proposed changes, 9 (Ashwin): the bulk flow's step 0.
 *
 * With the rail's "Manage sub-accounts" button gone, the edit-mode More menu
 * carries the entry instead — and the menu has no ticked rows to hand over, so
 * the modal asks for them first. Continue lands in the EXISTING bulk modal
 * exactly as the rail's "Apply layout" does (`initialPath: null`); its Back on
 * the first step returns here with the ticks intact.
 *
 * Mounted by BulkActionsProvider, which sits above the shell, so the list is
 * the agency's full directory from accounts-data rather than the live session.
 */
export function SelectAccountsFlow({ onClose }: { onClose: () => void }) {
  const [stage, setStage] = React.useState<"select" | "run" | "history">(
    "select",
  );
  const [selected, setSelected] = React.useState<readonly string[]>([]);

  if (stage === "history") return <BulkHistoryModal onClose={onClose} />;

  if (stage === "run") {
    return (
      <BulkModal
        // Table order, like the rail hands them over.
        accounts={ALL_ACCOUNTS.filter((a) => selected.includes(a.id))}
        initialPath={null}
        onBack={() => setStage("select")}
        onClose={onClose}
        onCompleted={onClose}
        onOpenHistory={() => setStage("history")}
      />
    );
  }

  return (
    <SelectAccountsStep
      selected={selected}
      onChange={setSelected}
      onCancel={onClose}
      onContinue={() => setStage("run")}
    />
  );
}

function SelectAccountsStep({
  selected,
  onChange,
  onCancel,
  onContinue,
}: {
  selected: readonly string[];
  onChange: (next: readonly string[]) => void;
  onCancel: () => void;
  onContinue: () => void;
}) {
  const { effective } = useTheme();
  const [query, setQuery] = React.useState("");
  const visible = matchAccounts(query, ALL_ACCOUNTS);
  const visibleIds = visible.map((a) => a.id);
  const onCount = visibleIds.filter((id) => selected.includes(id)).length;
  const allOn = visible.length > 0 && onCount === visible.length;

  const toggle = (id: string) =>
    onChange(
      selected.includes(id)
        ? selected.filter((x) => x !== id)
        : [...selected, id],
    );
  const toggleAll = () =>
    onChange(
      allOn
        ? selected.filter((id) => !visibleIds.includes(id))
        : [...new Set([...selected, ...visibleIds])],
    );

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onCancel();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [onCancel]);

  return createPortal(
    <div
      data-page-theme={effective.appTheme}
      className="fixed inset-0 z-[90] flex items-center justify-center p-[16px]"
    >
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={onCancel}
        className="absolute inset-0 cursor-default bg-[#10182899]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Select sub-accounts"
        style={{ width: 520 }}
        className="motion-panel-in relative flex max-h-[calc(100dvh-32px)] max-w-full flex-col overflow-hidden rounded-[8px] bg-pg-surface shadow-[0_20px_24px_-4px_rgba(16,24,40,0.08),0_8px_8px_-4px_rgba(16,24,40,0.03)]"
      >
        {/* Header — 12px top, 16px horizontal, per the modal spec. */}
        <header className="flex shrink-0 items-start gap-[10px] px-[16px] pt-[12px] pb-[10px]">
          <h2 className="min-w-0 flex-1 text-[16px] leading-[22px] font-semibold text-pg-heading">
            Select sub-accounts
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="motion-tap -mt-[2px] flex size-[24px] shrink-0 items-center justify-center rounded-[6px] text-pg-muted hover:bg-pg-row-border hover:text-pg-heading"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-[8px] overflow-y-auto px-[16px] pb-[16px]">
          <p className="text-[14px] leading-[20px] text-pg-text">
            Pick the sub-accounts to update. You choose what changes next.
          </p>

          <label className="flex h-[36px] shrink-0 items-center gap-[8px] rounded-[6px] bg-pg-surface px-[10px] shadow-[inset_0_0_0_1px_var(--pg-border)] focus-within:shadow-[inset_0_0_0_1.5px_var(--brand)]">
            <Search size={14} aria-hidden="true" className="shrink-0 text-pg-faint" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sub-accounts"
              aria-label="Search sub-accounts"
              className="min-w-0 flex-1 bg-transparent text-[14px] leading-[20px] text-pg-heading placeholder:text-pg-faint focus:outline-none"
            />
          </label>

          <div className="min-h-[220px] max-h-[340px] overflow-y-auto rounded-[8px] shadow-[inset_0_0_0_1px_var(--pg-card-border)]">
            <div className="flex items-center gap-[10px] bg-pg px-[16px] py-[8px] shadow-[inset_0_-1px_0_0_var(--pg-row-border)]">
              <Box
                checked={allOn}
                mixed={onCount > 0 && !allOn}
                onClick={toggleAll}
                label="Select all sub-accounts"
              />
              <span className="min-w-0 flex-1 truncate text-[13px] leading-[18px] font-medium text-pg-muted">
                Select all
              </span>
            </div>
            {visible.length === 0 ? (
              <p className="px-[16px] py-[18px] text-[13px] leading-[18px] text-pg-muted">
                No sub-accounts match “{query.trim()}”.
              </p>
            ) : null}
            {visible.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => toggle(a.id)}
                className="flex w-full items-center gap-[10px] px-[16px] py-[8px] text-left shadow-[inset_0_-1px_0_0_var(--pg-row-border)] last:shadow-none hover:bg-pg"
              >
                <Box
                  checked={selected.includes(a.id)}
                  onClick={() => toggle(a.id)}
                  label={a.name}
                />
                <AccountLogo logo={a.logo} src={a.logoSrc} size={20} radius={5} />
                <span className="min-w-0 flex-1 truncate text-[14px] leading-[20px] text-pg-heading">
                  {a.name}
                </span>
                <span className="max-w-[45%] shrink truncate text-[13px] leading-[18px] text-pg-muted">
                  {a.meta}
                </span>
              </button>
            ))}
          </div>
        </div>

        <footer className="flex shrink-0 items-center gap-[12px] px-[16px] py-[12px] shadow-[inset_0_1px_0_0_var(--pg-border)]">
          <span className="min-w-0 flex-1 truncate text-[13px] leading-[18px] text-pg-muted">
            {selected.length === 0
              ? "Select sub-accounts to get started"
              : `${plural(selected.length, "sub-account")} selected`}
          </span>
          <SecondaryButton onClick={onCancel}>Cancel</SecondaryButton>
          <PrimaryButton disabled={selected.length === 0} onClick={onContinue}>
            Continue
          </PrimaryButton>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
