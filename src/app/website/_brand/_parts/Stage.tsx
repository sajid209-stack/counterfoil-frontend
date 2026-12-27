"use client";

import { useState } from "react";
import { Copy, Download } from "lucide-react";
import { Art, file, type Kind } from "./Art";
import { copy } from "./Copy";
import { Pick } from "./Pick";

type Ground = "light" | "dark";
const GROUNDS = [{ id: "light", name: "On light" }, { id: "dark", name: "On dark" }] as const;

/** A logo on its ground, and the files for that ground under it. An app icon carries its own ground, so it has one file. */
export function Stage({ kind, name, files, start = "light", small = false }: { kind: Kind; name: string; files: Partial<Record<Ground, string>>; start?: Ground; small?: boolean }) {
  const [ground, setGround] = useState<Ground>(start);
  const both = !!(files.light && files.dark);
  const f = file((files[ground] ?? files.light ?? files.dark)!);
  const what = both ? `${name}, for ${ground} grounds` : name;
  return (
    <figure className="cf-bk-stage" data-small={small ? "" : undefined}>
      <div className="cf-bk-ground" data-ground={ground} data-kind={kind}>
        <Art kind={kind} label={name} />
      </div>
      <figcaption>
        {small && <b>{name}</b>}
        {both && <Pick label={`${name}: ground`} options={GROUNDS} value={ground} onPick={setGround} />}
        <div className="cf-bk-get">
          <button type="button" onClick={() => copy(f.svg, `${name} as SVG`)} aria-label={`Copy ${what} as SVG code`}>
            <Copy aria-hidden size={16} />
            Copy SVG
          </button>
          <a href={`${f.path}.svg`} download aria-label={`Download ${what}, SVG`}>
            <Download aria-hidden size={16} />
            SVG
          </a>
          <a href={`${f.path}.png`} download aria-label={`Download ${what}, PNG`}>
            <Download aria-hidden size={16} />
            PNG
          </a>
        </div>
      </figcaption>
    </figure>
  );
}
