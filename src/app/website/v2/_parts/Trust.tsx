import type { CSSProperties } from "react";
import { Plus } from "lucide-react";
import { Container, delay } from "../../_components/ui";

/* Real companies only: a name here tells visitors that company uses Counterfoil. `logo` is its own artwork in white, from
   /public/website/trust, with the size it is shown at. `beside` sets the name next to a logo that is only a symbol. */
type Company = { name: string; href: string; logo?: { file: string; w: number; h: number }; beside?: true };
const COMPANIES: readonly Company[] = [
  { name: "bKash", href: "https://www.bkash.com/", logo: { file: "bkash.svg", w: 100, h: 46 } },
  { name: "RYZE", href: "https://ryze.live/" },
  { name: "Turfly", href: "https://turfly.app/", logo: { file: "turfly.svg", w: 80, h: 37 } },
  { name: "ArtPix", href: "https://artpix.limited/", logo: { file: "artpix.png", w: 41, h: 38 }, beside: true },
];

/** Who uses it, on one line. A wave of light goes from name to name, as it does round the arena above. */
export function Trust() {
  return (
    <section aria-labelledby="v2-trust" className="cf-v2-trust">
      <Container className="cf-v2-trust-in">
        <h2 id="v2-trust" data-reveal>
          They run on Counterfoil.
        </h2>
        <ul data-reveal style={delay(120)}>
          {COMPANIES.map((c, i) => (
            <li key={c.name} style={{ "--i": i } as CSSProperties}>
              <a href={c.href} target="_blank" rel="noopener noreferrer">
                {c.logo && (
                  // eslint-disable-next-line @next/next/no-img-element -- small one-colour files
                  <img src={`/website/trust/${c.logo.file}`} alt={c.beside ? "" : c.name} width={c.logo.w} height={c.logo.h} />
                )}
                {(!c.logo || c.beside) && c.name}
              </a>
            </li>
          ))}
          <li style={{ "--i": COMPANIES.length } as CSSProperties}>
            <a href="#start" className="cf-v2-trust-you">
              <Plus size={16} aria-hidden /> Your venue
            </a>
          </li>
        </ul>
      </Container>
    </section>
  );
}
