import { Heading, Section, delay } from "../_components/ui";

/* Only what the app really does: BDT, bKash and Bangla QR, cards and cash,
   VAT and BIN receipts, Bangla and English. */
const ROWS = [
  { title: "bKash and Bangla QR", body: "Wallet and QR payments at the counter, confirmed before the sale lands." },
  { title: "Cards and cash", body: "A card terminal, cash with change due, and part payments tracked to the taka." },
  { title: "VAT and BIN on every receipt", body: "Tax is worked per line, by rate, and printed the way the VAT office expects." },
  { title: "Bangla and English", body: "Every screen of the till speaks both." },
  { title: "Works on a ৳10,000 phone", body: "The till runs in a browser on the phone your staff already own." },
];

export function Bangladesh() {
  return (
    <Section id="bangladesh">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
        <Heading title="Made for how Bangladesh pays." lead="Taka by default, local wallets at the counter and online, and receipts the VAT office accepts." />
        <ul>
          {ROWS.map((r, i) => (
            <li key={r.title} data-reveal style={delay(i * 70)} className="cf-hairline-top py-6 last:border-b last:border-[var(--cf-line)]">
              <h3 className="cf-h3">{r.title}</h3>
              <p className="cf-body mt-1.5">{r.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
