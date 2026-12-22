/** Moving light behind a section. CSS only: transform and opacity, so it costs the compositor, not the main thread. */
export function Backdrop({ kind }: { kind: "beams" | "orbs" | "rings" | "dots" }) {
  return (
    <div aria-hidden className={`cf-v2-bg cf-v2-bg-${kind}`}>
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
