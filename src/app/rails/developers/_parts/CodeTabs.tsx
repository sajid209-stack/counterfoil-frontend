"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/ui";
import { CodeBlock } from "./CodeBlock";

/** The same code in more than one language: a small switch above one block. */
export function CodeTabs({ tabs, label }: { tabs: { id: string; label: string; code: string }[]; label: string }) {
  const [id, setId] = useState(tabs[0].id);
  const tab = tabs.find((t) => t.id === id) ?? tabs[0];
  return (
    <div className="flex min-w-0 flex-col gap-tight">
      <SegmentedControl aria-label="Language" size="sm" tone="neutral" value={id} onChange={setId} options={tabs.map((t) => ({ value: t.id, label: t.label }))} />
      <CodeBlock code={tab.code} label={`${label} in ${tab.label}`} caption={tab.label} />
    </div>
  );
}
