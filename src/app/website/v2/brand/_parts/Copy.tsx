"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

const SAID = "cf-brand-copy";

/** Put `text` on the clipboard and say so at the foot of the screen. */
export async function copy(text: string, name = text) {
  let ok = true;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    ok = false;
  }
  window.dispatchEvent(new CustomEvent(SAID, { detail: { ok, name } }));
}

export function CopyNote() {
  const [note, setNote] = useState<{ ok: boolean; name: string; n: number } | null>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    let timer = 0;
    const say = (e: Event) => {
      const d = (e as CustomEvent<{ ok: boolean; name: string }>).detail;
      setNote((o) => ({ ...d, n: (o?.n ?? 0) + 1 }));
      setOn(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setOn(false), 2200);
    };
    window.addEventListener(SAID, say);
    return () => {
      window.removeEventListener(SAID, say);
      window.clearTimeout(timer);
    };
  }, []);
  return (
    <div role="status" className="cf-bk-note" data-on={on ? "" : undefined}>
      {note && (
        <span key={note.n}>
          {note.ok ? <Check aria-hidden size={18} /> : <X aria-hidden size={18} />}
          {note.ok ? `Copied ${note.name}` : "Your browser blocked the copy. Use the download instead."}
        </span>
      )}
    </div>
  );
}
