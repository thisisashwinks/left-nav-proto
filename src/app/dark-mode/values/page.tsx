import { ContactsPage } from "@/components/contacts/contacts-page";
import { AppShell } from "@/components/shell/app-shell";

/**
 * Dark mode values (Dec 21, 2026): the link shared with Khoi. The /dark-mode
 * prototype, opened on agency › Company › White label at the theme, with the
 * dark values panel (components/theme/dark-values-panel.tsx) open in place of
 * the prototype controls.
 */
export default function DarkModeValues() {
  return (
    <AppShell>
      <ContactsPage />
    </AppShell>
  );
}
