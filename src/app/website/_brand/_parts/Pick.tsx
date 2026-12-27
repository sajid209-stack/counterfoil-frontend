"use client";

/** A small choice between a few views of one thing. */
export function Pick<T extends string>({ label, options, value, onPick }: { label: string; options: readonly { id: T; name: string }[]; value: T; onPick: (id: T) => void }) {
  return (
    <div role="group" aria-label={label} className="cf-bk-pick">
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onPick(o.id)}>
          {o.name}
        </button>
      ))}
    </div>
  );
}
