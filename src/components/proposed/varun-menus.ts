import type { FlyoutConfig, FlyoutEntry } from "@/components/flyout/types";
import { childById, productById } from "@/components/nav/catalogue";
import {
  UNGROUPED_ID,
  iconForGroup,
  labelForGroup,
  type CustomGroup,
  type NavLayoutState,
  type ResolvedGroup,
} from "@/components/nav/grouping";
import { nameForIcon } from "@/components/nav/icon-catalogue";

import {
  VARUN_L1_ORDER,
  VARUN_MENUS,
  VARUN_STANDARD_REPORTS,
  VARUN_TOP_LINKS,
  type VarunMenu,
} from "./varun-ia";

/** Proposal 13–15, carried on each group so the flyout builder can read them. */
export interface VarunFlags {
  renames: boolean;
  sections: boolean;
  shortcuts: boolean;
}

type VarunGroup = ResolvedGroup & { varun: VarunFlags };

function isVarunGroup(group: ResolvedGroup): group is VarunGroup {
  return (group as Partial<VarunGroup>).varun !== undefined;
}

const menuLabel = (m: VarunMenu, flags: VarunFlags) =>
  (flags.renames && m.renamedLabel) || m.label;

/** The product that provisions a row: itself, or the product owning a child id. */
const owningProduct = (id: string) =>
  productById(id) ? id : (childById(id)?.product.id ?? id);

/**
 * The sub-account nav value with Varun's menu set swapped in (proposal 12).
 *
 * Only what the nav and the shell READ changes — `state` and `groups` — so
 * nothing is persisted and switching the toggle off returns the account's own
 * tree untouched. Mutations still run against the real store.
 */
export function withVarunMenus<T extends { state: NavLayoutState; groups: ResolvedGroup[] }>(
  value: T,
  flags: VarunFlags,
): T {
  const { state } = value;
  const seen = new Set<string>();
  const menus = VARUN_MENUS.map((m) => {
    // Shortcuts are never members: a page's home is the menu it is filed in.
    const productIds = m.sections
      .flatMap((s) => s.rows)
      .filter((r) => !r.shortcut && !seen.has(r.id))
      .map((r) => {
        seen.add(r.id);
        return r.id;
      });
    return { menu: m, productIds };
  });

  // A top-level link that is also pinned is shown once, in Pinned.
  const loose = VARUN_TOP_LINKS.map((l) => l.id).filter((id) => !state.pinned.includes(id));

  const referenced = [
    ...VARUN_TOP_LINKS.map((l) => l.id),
    ...VARUN_MENUS.flatMap((m) => m.sections.flatMap((s) => s.rows.map((r) => r.id))),
  ].map(owningProduct);

  const customGroups: CustomGroup[] = menus.map(({ menu, productIds }) => ({
    id: menu.id,
    label: menuLabel(menu, flags),
    iconName: nameForIcon(menu.icon) ?? "Folder",
    productIds,
  }));

  const varunState: NavLayoutState = {
    ...state,
    grouping: "proposed",
    customGroups,
    enabledProducts: [...new Set([...state.enabledProducts, ...referenced])],
    groupOrder: { ...state.groupOrder, proposed: [...VARUN_L1_ORDER] },
    accountProductLabels: {
      ...state.accountProductLabels,
      ...Object.fromEntries(
        VARUN_TOP_LINKS.filter((l) => l.label !== productById(l.id)?.label).map((l) => [l.id, l.label]),
      ),
    },
  };

  const groups: ResolvedGroup[] = menus.map(
    ({ menu, productIds }): VarunGroup => ({
      id: menu.id,
      label: menuLabel(menu, flags),
      defaultLabel: menu.label,
      icon: menu.icon,
      productIds,
      custom: false,
      varun: flags,
    }),
  );
  if (loose.length > 0) {
    groups.push({
      id: UNGROUPED_ID,
      label: labelForGroup(varunState, UNGROUPED_ID),
      defaultLabel: "Top level navigation",
      icon: iconForGroup(varunState, UNGROUPED_ID),
      productIds: loose,
      custom: false,
    });
  }

  return { ...value, state: varunState, groups };
}

/**
 * The panel for one of Varun's menus, or null for any other group.
 *
 * With `varunSections` the rows sit under the flyout's existing section labels;
 * without, the same rows in the same order as one flat list. Shortcut rows
 * (arrow icon) appear only with `varunShortcuts`.
 */
export function varunFlyoutFor(group: ResolvedGroup): FlyoutConfig | null {
  if (!isVarunGroup(group)) return null;
  const menu = VARUN_MENUS.find((m) => m.id === group.id);
  if (!menu) return null;
  const flags = group.varun;
  const entries: FlyoutEntry[] = [];
  menu.sections.forEach((section, i) => {
    const rows = section.rows.filter((r) => flags.shortcuts || !r.shortcut);
    if (rows.length === 0) return;
    const heading =
      flags.renames &&
      menu.id === VARUN_STANDARD_REPORTS.menuId &&
      i === VARUN_STANDARD_REPORTS.sectionIndex
        ? VARUN_STANDARD_REPORTS.renamed
        : section.heading;
    if (flags.sections && heading) {
      entries.push({ kind: "label", id: `vr-sec-${menu.id}-${i}`, text: heading });
    }
    for (const row of rows) {
      entries.push({
        kind: "item",
        item: {
          id: row.id,
          label: (flags.renames && row.renamedLabel) || row.label,
          icon: row.icon,
        },
      });
    }
  });
  return { id: group.id, title: group.label, variant: "product", entries };
}
