import { FILES, SHAPES, svgFile } from "../_lib/art.mjs";

export type Kind = keyof typeof SHAPES;
type Shape = [w: number, h: number, body: string];
export const shape = (kind: Kind) => SHAPES[kind] as Shape;

/** One of the logos, drawn from the same paths as the downloads. It takes the colour of the text around it. */
export function Art({ kind, label, className, box }: { kind: Kind; label?: string; className?: string; box?: string }) {
  const [w, h, body] = shape(kind);
  return (
    <svg viewBox={box ?? `0 0 ${w} ${h}`} fill="currentColor" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} dangerouslySetInnerHTML={{ __html: body }} />
  );
}

/** Address of a file in the kit, without its ending, and its SVG source. */
export function file(name: string) {
  const f = FILES.find((x) => String(x[0]).endsWith(`/${name}`));
  if (!f) throw new Error(`No ${name} in the brand kit`);
  return { path: `/brand/${f[0]}`, svg: svgFile(f[1] as Kind, f[2] as string) };
}
