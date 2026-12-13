import { Heading, Section, delay } from "../_components/ui";
import { Phone, Still } from "../_components/media";
import { Spotlight } from "../_components/motion";

/* v9: a bento of real captures. The tall phone ticket anchors the right edge; the
   wide refund card leads. Each card lifts and its image drifts on hover. */
const TILES = [
  { title: "Refunds on the spot", body: "Choose who can refund without asking, booking by booking.", still: "os-refund-spot", zoom: 1.7, origin: "62% 62%", alt: "The refund setting on a booking, with who may refund without asking", span: "lg:col-span-4" },
  { title: "Tickets on every phone", body: "A QR ticket by SMS or e-mail, with your logo.", still: "go-ticket", zoom: 1, origin: "50% 0%", alt: "A Counterfoil ticket on a phone, with the venue logo and a QR code", span: "lg:col-span-2 lg:row-span-2", tall: true },
  { title: "E-mails in your brand", body: "Confirmations and reminders that look like you.", still: "os-emails", zoom: 1.7, origin: "80% 40%", alt: "The e-mail templates for confirmations and reminders", span: "lg:col-span-2" },
  { title: "Write-offs with a second check", body: "Large balances need another manager.", still: "os-writeoff", zoom: 1.7, origin: "78% 30%", alt: "The write-off screen clearing old balances", span: "lg:col-span-2" },
  { title: "Every booking type", body: "Tickets, sessions, lanes, seats, tours and passes.", still: "os-catalog", zoom: 1.5, origin: "45% 25%", alt: "The catalog listing every kind of bookable item", span: "lg:col-span-3" },
  { title: "Customers you remember", body: "Visits, spend and notes in one record.", still: "os-customer", zoom: 1.5, origin: "45% 25%", alt: "A customer record with visits, spend and notes", span: "lg:col-span-3" },
];

export function Details() {
  return (
    <Section id="details">
      <Heading title="The details that make it work." lead="Small things a front desk feels every day." />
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
