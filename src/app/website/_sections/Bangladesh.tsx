import { Heading, Section, delay } from "../_components/ui";
import { RollingNumber } from "../_components/motion";

/* Only what the app really does: BDT, bKash and Bangla QR, cards and cash,
   VAT and BIN receipts, Bangla and English. The four figures are facts of the
   product and the price list, not statistics. */
const FIGURES = [
  { value: "0%", label: "cut of your tickets on a monthly plan" },
  { value: "2", label: "languages on every screen of the till" },
  { value: "15%", label: "VAT worked per line and printed with your BIN" },
  { value: "৳10,000", label: "phone is all the till needs" },
];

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
      <div aria-hidden className="cf-bd-glow" />
      <Heading title="Made for how Bangladesh pays." lead="Taka by default, local wallets at the counter and online, and receipts the VAT office accepts." />
      <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 md:mt-16 lg:grid-cols-4">
        {FIGURES.map((f, i) => (
          <div key={f.value} data-reveal style={delay(i * 90)} className="cf-hairline-top pt-6">
            <dt className="sr-only">{f.label}</dt>
            <dd className="cf-figure">
              <RollingNumber value={f.value} />
            </dd>
            <dd aria-hidden className="cf-body mt-3 max-w-[220px] text-[15px]">
              {f.label}
            </dd>
          </div>
        ))}
      </dl>
      <ul className="mt-16 grid gap-x-12 md:grid-cols-2 lg:mt-20">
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
