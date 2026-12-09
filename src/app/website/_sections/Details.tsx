import { Heading, Section, delay } from "../_components/ui";
import { Still } from "../_components/media";
import { Spotlight } from "../_components/motion";

const TILES = [
  { title: "Refunds on the spot", body: "Choose who can refund without asking, booking by booking.", still: "os-refund-spot", pos: "object-top", zoom: 1.9, origin: "62% 40%", alt: "The refund setting on a booking, with who may refund without asking" },
  { title: "Receipts with your logo", body: "80 mm, 58 mm or A4, with VAT shown by rate.", still: "os-receipt-crop", pos: "object-top", zoom: 1, origin: "50% 0%", alt: "A receipt with the venue logo and VAT shown by rate" },
  { title: "E-mails in your brand", body: "Confirmations and reminders that look like you.", still: "os-emails", pos: "object-top", zoom: 1.7, origin: "80% 40%", alt: "The e-mail templates for confirmations and reminders" },
  { title: "Write-offs with a second check", body: "Clear old balances in bulk; large ones need another manager.", still: "os-writeoff", pos: "object-top", zoom: 1.7, origin: "78% 30%", alt: "The write-off screen clearing old balances" },
  { title: "Every booking type", body: "Tickets, sessions, lanes, seats, tours and passes.", still: "os-catalog", pos: "object-top", zoom: 1.6, origin: "45% 25%", alt: "The catalog listing every kind of bookable item" },
  { title: "Customers you remember", body: "Visits, spend and notes in one record.", still: "os-customer", pos: "object-top", zoom: 1.6, origin: "45% 25%", alt: "A customer record with visits, spend and notes" },
];

export function Details() {
  return (
    <Section id="details">
      <Heading title="The details that make it work." lead="Small things a front desk feels every day." />
      <ul data-reveal style={delay(120)} className="mt-14 grid overflow-hidden rounded-2xl border border-[var(--cf-line)] md:mt-16 md:grid-cols-3">
        {TILES.map((t) => (
          <Spotlight
            as="li"
            key={t.title}
            className="flex flex-col border-b border-[var(--cf-line)] p-6 last:border-b-0 md:border-r md:p-7 md:[&:nth-child(3n)]:border-r-0 md:[&:nth-last-child(-n+3)]:border-b-0"
          >
            <h3 className="cf-h3">{t.title}</h3>
            <p className="cf-body mt-2 text-[15px]">{t.body}</p>
            <div className="mt-6 aspect-[16/10] overflow-hidden rounded-lg border border-[var(--cf-line-strong)] bg-[var(--cf-raise)] md:mt-auto md:pt-0">
              <div className="h-full w-full" style={{ transform: `scale(${t.zoom})`, transformOrigin: t.origin }}>
                <Still name={t.still} alt={t.alt} className={t.pos} />
              </div>
            </div>
          </Spotlight>
        ))}
      </ul>
    </Section>
  );
}
