import { ContactsPage } from "@/components/contacts/contacts-page";
import { AppShell } from "@/components/shell/app-shell";

/**
 * Varun's nav proposal (Dec 9, 2026), with every change switched on.
 *
 * What it turns on is not decided here: the four existing axes are in
 * ROUTE_THEMES, the rest in ProposedChangesProvider. Both read the path once on
 * mount, so a refresh lands back on the proposal and the main URL is untouched.
 */
export default function ProposedChanges() {
  return (
    <AppShell>
      <ContactsPage />
    </AppShell>
  );
}
