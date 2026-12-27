import { Check } from "lucide-react";
import { DemoButton } from "@/app/website/_components/DemoButton";
import { Facts, PageHero, Part, SitePage } from "@/app/website/_components/page";
import { Container } from "@/app/website/_components/ui";
import { PRICING, type Cell } from "@/app/website/_content/pricing";
import { Meter } from "@/app/website/_home/Meter";
import { metaFor, type InMarket } from "@/app/website/_market/meta";
import { Faq } from "@/app/website/_sections/Faq";
import { Payout } from "@/app/website/_sections/Payout";

export async function generateMetadata({ params }: InMarket) {
  const { market } = await params;
  return metaFor(market, "/pricing", "Pricing", PRICING[market].lead);
}

const show = (c: Cell) =>
  typeof c === "string" ? (
    c
  ) : c ? (
    <>
      <Check aria-hidden size={18} />
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <i aria-hidden />
      <span className="sr-only">Not included</span>
    </>
  );

export default async function PricingPage({ params }: InMarket) {
  const { market } = await params;
  const p = PRICING[market];
  return (
    <SitePage form="theatre" hero={<PageHero small title={p.title} lead={p.lead} actions={<DemoButton />} />}>
      <Meter bare />
      {market === "us" && (
        <Part title="What lands in your bank." lead="Payments run on Stripe, in an account that belongs to you. Try a sale." over>
          <Payout />
        </Part>
      )}
      <section aria-label="Every plan, line by line" className="cf-in-part">
        <Container>
          <div className="cf-in-table cf-in-plans" role="region" aria-label="Every plan, line by line" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr-only">What you get</span>
                  </th>
                  {p.columns.map((c) => (
                    <th key={c.name} scope="col">
                      {c.name}
                      <small>{c.price}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              {p.groups.map((g) => (
                <tbody key={g.title}>
                  <tr className="cf-in-group">
                    <th scope="colgroup" colSpan={p.columns.length + 1}>
                      {g.title}
                    </th>
                  </tr>
                  {g.rows.map((r) => (
                    <tr key={r.label}>
                      <th scope="row">{r.label}</th>
                      {r.cells.map((c, i) => (
                        <td key={i}>{show(c)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
          <p className="cf-in-fine">{p.note}</p>
        </Container>
      </section>
      <Part title="In every plan." over>
        <Facts items={p.included} />
      </Part>
      <Faq items={p.faq} title="Before you pick." />
    </SitePage>
  );
}
