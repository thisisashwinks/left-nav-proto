import { ContactsPage } from "@/components/contacts/contacts-page";
import { FontPicksPanel } from "@/components/fonts/font-picks-panel";
import { AppShell } from "@/components/shell/app-shell";

/**
 * /fonts (Dec 8, 2026): the full prototype with a floating Font picks panel,
 * so the team can try each candidate font on the real navigation (sidebar,
 * sub-account rail, top bar, L2 flyouts) and shortlist the dropdown's fonts.
 * Opens like the main URL (see ROUTE_THEMES).
 */
export default function FontsPage() {
  // The panel sits beside the shell, not inside it: the shell only draws its
  // children on the Contacts page, and the panel has to stay on every page.
  return (
    <>
      <AppShell>
        <ContactsPage />
      </AppShell>
      <FontPicksPanel />
    </>
  );
}
