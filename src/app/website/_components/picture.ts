import list from "./pictures.json";

const WIDTHS: Record<string, number[] | undefined> = list;

/** `<img {...picture("/demo/hudson/field.jpg", "(min-width: 1024px) 50vw, 100vw")} />`: the browser takes the smallest WebP that
 *  is sharp at that width. `sizes` is how wide the picture is drawn, before its frame crops it. A picture that has not been
 *  through scripts/website-images.mjs is served as it is. */
export function picture(src: string, sizes: string) {
  const widths = WIDTHS[src];
  if (!widths) return { src };
  const at = (w: number) => `/website/w/${src.slice(1, -4).replaceAll("/", "-")}-${w}.webp`;
  return { sizes, srcSet: widths.map((w) => `${at(w)} ${w}w`).join(", "), src: at(widths[widths.length - 1]) };
}
