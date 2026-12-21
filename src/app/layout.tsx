import type { Metadata } from "next";
import { Inter, Geist, Geist_Mono } from "next/font/google";
import { Announcer } from "@/components/a11y/announcer";
import { BrandProvider } from "@/components/accounts/brand-store";
import { BrandingApplier } from "@/components/branding/branding-applier";
import { BrandingProvider } from "@/components/branding/branding-provider";
import { BulkActionsProvider } from "@/components/bulk/bulk-provider";
import { AgencyLayoutProvider } from "@/components/nav/agency-layout";
import { NavTemplatesProvider } from "@/components/nav/nav-templates";
import { PinFeedbackProvider } from "@/components/nav/pin-feedback";
import { NavProfilesProvider } from "@/components/nav/nav-profiles";
import { NavLayoutProvider } from "@/components/nav/nav-layout-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { DarkModeApplier } from "@/components/theme/dark-mode-applier";
import { TuningPanelGate } from "@/components/tuning/tuning-panel";
import { TuningProvider } from "@/components/tuning/tuning-provider";
import { ProposedChangesProvider } from "@/components/proposed/proposed-changes";
import "@/components/proposed/proposed-changes.css";
import "@/components/proposed/proposed-visual.css";
import "@/components/proposed/proposed-rail.css";
import "@/components/proposed/proposed-flyout.css";
import "@/components/proposed/proposed-agency.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DEFAULT_THEME } from "@/design/theme";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Varun's "Modern" type preset (proposed changes). Only worn under
// html[data-px-type="modern"].
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Left nav prototype",
  description: "Prototype harness for the left nav redesign",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // Rendered here so the first paint already has the right tokens;
      // ThemeProvider keeps these in sync when the theme changes at runtime.
      data-accent={DEFAULT_THEME.accent}
      data-app-theme={DEFAULT_THEME.appTheme}
      data-tint={DEFAULT_THEME.tint}
      data-nav-dark={DEFAULT_THEME.navDarkTone}
      className={`${inter.variable} ${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex h-dvh flex-col overflow-hidden bg-app text-app-fg">
        {/*
          Hidden until a keyboard user presses Tab on page load; jumps past
          the banner, account rail and nav to the canvas (<main id="main-content">).
        */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[10000] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-[14px] focus:font-medium focus:text-[#155eef] focus:shadow-lg"
        >
          Skip to content
        </a>
        <Announcer />
        <ThemeProvider>
          <TuningProvider>
          <ProposedChangesProvider>
            {/*
              Plans OUTSIDE the layout store, not inside it.

              The layout store now folds the agency plan into `can` — the
              permissions every editing surface reads — so it has to be able to
              ask what the plan allows. It used to sit three providers above the
              answer.
            */}
            <NavProfilesProvider>
              <NavLayoutProvider>
                <BrandProvider>
                <BrandingProvider>
                  <BrandingApplier />
                  <DarkModeApplier />
                  <PinFeedbackProvider>
                  <NavTemplatesProvider>
                    <AgencyLayoutProvider>
                      <BulkActionsProvider>
                        <TooltipProvider>{children}</TooltipProvider>
                        <TuningPanelGate />
                      </BulkActionsProvider>
                    </AgencyLayoutProvider>
                  </NavTemplatesProvider>
                  </PinFeedbackProvider>
                </BrandingProvider>
                </BrandProvider>
              </NavLayoutProvider>
            </NavProfilesProvider>
          </ProposedChangesProvider>
          </TuningProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
