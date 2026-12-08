"use client";

/**
 * The old "run your custom CSS and JS on the new navigation" switch, drawn as
 * production has it (Dec 8, 2026). Shown only while the new navigation is on
 * in Labs and "Customize theming and branding for the new navigation" is off;
 * once that flag is on the new navigation has its own CSS and JS and this
 * switch is gone (see useNewNavAccess).
 */

import * as React from "react";
import { Toggle } from "./labs-page";
import { useCustomCode } from "./custom-code-store";
import { Section } from "./white-label-parts";

export function NewNavCodeToggleRow({ on, onChange }: { on: boolean; onChange: (next: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-[16px]">
      <div className="flex min-w-0 flex-col gap-[2px]">
        <span className="text-[14px] leading-[20px] font-medium text-pg-heading">Run custom CSS and JS on the new navigation</span>
        <span className="text-[13px] leading-[18px] text-pg-muted">
          Off by default. Your code was written for the legacy navigation, so it may break the new layout. Turn this on to test it.
        </span>
      </div>
      <Toggle label="Run custom CSS and JS on the new navigation" on={on} onChange={onChange} />
    </div>
  );
}

/** Its own section, title on the left and the switch in a card, with Cancel and Save changes. */
export function NewNavCodeSection() {
  const code = useCustomCode();
  const [draft, setDraft] = React.useState(code.onNewNav);
  return (
    <Section
      title="New navigation"
      sub="How your custom code works on the new navigation"
      dirty={draft !== code.onNewNav}
      onCancel={() => setDraft(code.onNewNav)}
      onSave={() => code.setOnNewNav(draft)}
    >
      <NewNavCodeToggleRow on={draft} onChange={setDraft} />
    </Section>
  );
}
