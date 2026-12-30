import type { ReactNode } from "react";
import type { Market } from "@/app/website/_market/market";
import { Shot, SiteLink } from "./page";
import { Arrow } from "./ui";
import { picture } from "./picture";

/* The one card for things to read: a real picture edge to edge, then what it is, its title and why to open it. Photos: licensed,
   public/website/posts/CREDITS.md. Our own news shows our own screens. */

type Photo = { by: string; alt: string; at?: string };
const PHOTOS = {
  slots: { by: "Gautier Poupeau", alt: "Visitors spread along a long museum gallery, seen from the balcony" },
  evening: { by: "Brian Snelson", alt: "An indoor tennis court under lights, empty" },
  gate: { by: "Emily Burnett", alt: "Five guests asking questions at a front desk", at: "50% 70%" },
  packs: { by: "Neeta Lind", alt: "A yoga class on mats, some in headstands" },
  deposit: { by: "Steven Depolo", alt: "Two massage tables made up in a quiet room" },
  switching: { by: "Ogilvy PR", alt: "A long counter with a register at the end of it" },
  empty: { by: "Maureen", alt: "Rows of empty red theatre seats above a lit stage" },
  playzone: { by: "Rick McCharles", alt: "An inflatable castle in an indoor play zone", at: "50% 40%" },
  concert: { by: "Tomas Cuba", alt: "A band on stage under orange lights, with a crowd's hands up" },
  gallery: { by: "Julian Stallabrass", alt: "Visitors walking through a room-sized web of black cords" },
} satisfies Record<string, Photo>;
const SCREENS = {
  dashboard: { name: "os-dashboard", alt: "The Counterfoil OS dashboard" },
  orders: { name: "os-orders", alt: "Orders in Counterfoil OS, with how each was paid" },
};

export type PicName = keyof typeof PHOTOS | keyof typeof SCREENS;
const isScreen = (n: PicName): n is keyof typeof SCREENS => n in SCREENS;
export const creditFor = (names: PicName[]) => names.flatMap((n) => (isScreen(n) ? [] : [PHOTOS[n].by])).join(", ");

/** The picture on its own, filling its frame. */
export function Pic({ name, market, sizes = "(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 90vw" }: { name: PicName; market: Market; sizes?: string }) {
  const s = isScreen(name) ? { src: `/website/${market === "us" ? "dark-us" : "dark"}/${SCREENS[name].name}.jpg`, at: "0 0" } : { src: `/website/posts/${name}.jpg`, at: (PHOTOS[name] as Photo).at };
  // eslint-disable-next-line @next/next/no-img-element -- already the right size, cropped by its frame
  return <img {...picture(s.src, sizes)} alt="" decoding="async" data-screen={isScreen(name) || undefined} style={s.at ? { objectPosition: s.at } : undefined} />;
}

/** The same picture at the top of its own page, with its credit. */
export function HeroPic({ name, note, market }: { name: PicName; note?: string; market: Market }) {
  if (isScreen(name)) return <Shot eager shot={{ kind: "browser", ...SCREENS[name] }} />;
  return (
    <figure className="cf-in-photo" role="img" aria-label={PHOTOS[name].alt}>
      <Pic name={name} market={market} sizes="(min-width: 1024px) 60vw, 100vw" />
      <small>
        {note} Photo: {PHOTOS[name].by}, CC BY 2.0
      </small>
    </figure>
  );
}

export function Card({ href, pic, kind, meta, title, lead, more, big = false }: { href: string; pic: ReactNode; kind: ReactNode; meta?: ReactNode; title: string; lead: string; more: string; big?: boolean }) {
  return (
    <SiteLink href={href} className="cf-card">
      <span className="cf-card-pic">{pic}</span>
      <span className="cf-card-in" data-big={big || undefined}>
        <small>
          <span>{kind}</span>
          {meta && <span>{meta}</span>}
        </small>
        <b role="heading" aria-level={2}>{title}</b>
        <em>{lead}</em>
        <i>
          {more}
          <Arrow />
        </i>
      </span>
    </SiteLink>
  );
}
