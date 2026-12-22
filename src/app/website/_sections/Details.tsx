import { Section, SectionHead, delay } from "../_components/ui";
import { Phone, Still } from "../_components/media";
import { Spotlight } from "../_components/motion";

/* v9: a bento of real captures. The tall phone ticket anchors the right edge; the
   wide refund card leads. Each card lifts and its image drifts on hover. */
const TILES = [
  { title: "Refunds on the spot", body: "Choose who can refund without asking, booking by booking.", still: "os-refund-spot", zoom: 1.7, origin: "62% 62%", alt: "The refund setting on a booking, with who may refund without asking", span: "lg:col-span-4" },
  { title: "The office in your pocket", body: "Approve a refund, move a booking or call a guest from anywhere. Nothing to install.", still: "os-m-refund", zoom: 1, origin: "50% 0%", alt: "Counterfoil OS on a phone: a refund request with buttons to refund or decline it", span: "lg:col-span-2 lg:row-span-2", tall: true },
  { title: "Your own online storefront", body: "A booking page in your venue's name, selling from the same live availability.", still: "web-storefront", zoom: 1.5, origin: "15% 10%", alt: "A venue's public storefront with Book tickets, opening hours and a starting price", span: "lg:col-span-2" },
  { title: "Write-offs with a second check", body: "Large balances need another manager.", still: "os-writeoff", zoom: 1.7, origin: "78% 30%", alt: "The write-off screen clearing old balances", span: "lg:col-span-2" },
];

export function Details() {
  return (
    <Section id="details">
      <SectionHead eyebrow="The details" title="The details that make it work." shine="make it work." lead="Small things a front desk feels every day." />
      <ul className="mt-14 grid gap-3 md:mt-16 md:grid-cols-2 lg:grid-cols-6">
        {TILES.map((t, i) => (
          <li key={t.title} data-reveal style={delay((i % 3) * 80)} className={`cf-bento ${t.span}`}>
            <Spotlight className="h-full rounded-[20px]">
              <div className="cf-bento-inner">
                <h3 className="cf-h3">{t.title}</h3>
                <p className="cf-body mt-2 text-[15px]">{t.body}</p>
                <div className={t.tall ? "cf-bento-media cf-bento-media-tall" : "cf-bento-media"}>
                  <div className="cf-bento-drift h-full w-full">
                    {t.tall ? (
                      <div className="flex h-full w-full justify-center pt-5">
                        <Phone className="aspect-[407/866] h-full rounded-b-none [&>div]:aspect-auto [&>div]:h-full [&>div]:rounded-b-none">
                          <Still name={t.still} alt={t.alt} className="object-top" />
                        </Phone>
                      </div>
                    ) : (
                      <div className="h-full w-full" style={{ transform: `scale(${t.zoom})`, transformOrigin: t.origin }}>
                        <Still name={t.still} alt={t.alt} className="object-top" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Spotlight>
          </li>
        ))}
      </ul>
    </Section>
  );
}
