import { Heading, Section, delay } from "../_components/ui";

/* Only what the app really does: BDT, bKash and Bangla QR, cards and cash,
   VAT and BIN receipts, Bangla and English. */
const ROWS = [
  { title: "bKash, Bangla QR, cards and cash", body: "Wallet and QR payments confirmed before the sale lands, a card terminal, cash with change due and part payments tracked to the taka." },
  { title: "VAT and BIN on every receipt", body: "Tax is worked per line, by rate, and printed the way the VAT office expects." },
  { title: "Bangla and English", body: "Every screen of the till speaks both, in taka by default." },
  { title: "Works on a ৳10,000 phone", body: "The till runs in a browser on the phone your staff already own." },
];

export function Bangladesh() {
  return (
    <Section id="bangladesh">
      <div aria-hidden className="cf-bd-glow" />
      <Heading title="Made for how Bangladesh pays." lead="Taka by default, local wallets at the counter and online, and receipts the VAT office accepts." />
      <ul className="mt-14 grid gap-x-10 md:mt-16 md:grid-cols-2 lg:grid-cols-4">
        {ROWS.map((r, i) => (
          <li key={r.title} data-reveal style={delay((i % 2) * 70)} className="cf-hairline-top py-6">
            <h3 className="cf-h3">{r.title}</h3>
            <p className="cf-body mt-1.5">{r.body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
