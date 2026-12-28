"use client";

import { useState } from "react";
import { useLocal } from "@/app/website/_market/client";
import { BOILER } from "@/app/website/_content/press";

/** The company in three lengths, to copy into an article. */
export function Boiler() {
  const texts = useLocal(BOILER);
  const [at, setAt] = useState(1);
  const [did, setDid] = useState("");
  const copy = () => navigator.clipboard.writeText(texts[at].text).then(() => setDid("Copied"), () => setDid("Select the text to copy it"));
  return (
    <div data-reveal className="cf-boiler">
      <div role="group" aria-label="Length" className="cf-v2-kinds">
        {texts.map((t, i) => (
          <button key={t.label} type="button" aria-pressed={at === i} onClick={() => { setAt(i); setDid(""); }}>{t.label}</button>
        ))}
      </div>
      <p>{texts[at].text}</p>
      <button type="button" className="cf-btn cf-btn-ghost" onClick={copy}>
        <span aria-live="polite">{did || "Copy the text"}</span>
      </button>
    </div>
  );
}
