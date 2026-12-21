import { RailTriggerPanel } from "@/components/accounts/rail-trigger-panel";
import { ContactsPage } from "@/components/contacts/contacts-page";
import { AppShell } from "@/components/shell/app-shell";

/**
 * /rail-trigger (Dec 21, 2026): the main prototype with only the sub-account
 * rail's open options in Prototype controls, open on load. Click only vs
 * delayed hover, for Sean's "triggers too easily" flag. Ashwin, Dec 21.
 */
export default function RailTrigger() {
  return (
    <>
      <AppShell>
        <ContactsPage />
      </AppShell>
      <RailTriggerPanel />
    </>
  );
}
