import { ContactsPage } from "@/components/contacts/contacts-page";
import { AppShell } from "@/components/shell/app-shell";

/**
 * Dark mode, at a URL of its own (Dec 11, 2026).
 *
 * Every dark-mode piece lives here only: color mode in Themes, the top bar
 * light/dark switch, Business profile › Appearance, and dark logos.
 * `BrandingProvider` reads the path and switches them on; at `/` and every
 * other route they are forced off, so the main prototype stays frozen
 * without dark mode while this one keeps moving.
 */
export default function DarkMode() {
  return (
    <AppShell>
      <ContactsPage />
    </AppShell>
  );
}
