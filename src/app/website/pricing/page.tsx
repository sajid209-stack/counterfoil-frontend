import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Band, PageHero, Points, SitePage } from "../_components/page";
import { DemoButton } from "../_components/DemoButton";
import { LinkButton } from "../_components/ui";
import { Pricing } from "../_sections/Pricing";
import { COLUMNS, COLUMN_PRICE, FAQ, GROUPS, INCLUDED, type Cell } from "../_content/pricing";
import "../_styles/pricing-page.css";

export const metadata: Metadata = {
  title: "Pricing — Counterfoil",
  description: "Flat monthly plans in taka with no cut of your tickets, and every limit in one table.",
};

function CellValue({ value }: { value: Cell }) {
  if (value === true) return <Check aria-label="Included" size={18} strokeWidth={2.2} className="cf-pr2-cell-yes" />;
  if (value === false) return <span role="img" aria-label="Not included" className="cf-pr2-cell-no" />;
  return <span className="text-[var(--cf-fg)]">{value}</span>;
}

export default function PricingPage() {
  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "Pricing" }]}
        eyebrow="Pricing"
        title="Plans that stay the same as you sell more."
        lead="Four plans for venues in taka, and one for events. Start free; every limit is in the table below."
        actions={
          <>
            <DemoButton />
            <LinkButton href="/sign-up" variant="ghost">
              Start free
            </LinkButton>
          </>
        }
      />

      <Pricing headless />

      <Band label="Compare plans" id="compare-plans">
        <h2 data-reveal className="cf-pg-h max-w-[18ch]">
          Every plan, every limit.
        </h2>
        <p data-reveal className="cf-body mt-4 max-w-[56ch]">
          A dash means the plan does not include it. On a phone, scroll the table sideways; the feature names stay in view.
        </p>
        <div data-reveal className="cf-pr2-scroll mt-10">
          <table className="cf-pr2-table">
            <caption className="sr-only">What each plan includes</caption>
            <thead>
              <tr>
                <th scope="col" className="cf-pr2-first">
                  <span className="sr-only">Feature</span>
                </th>
                {COLUMNS.map((c, i) => (
                  <th key={c} scope="col" className={c === "Growth" ? "cf-pr2-featured" : undefined}>
                    <span className="cf-pr2-plan">{c}</span>
                    <span className="cf-pr2-plan-price">{COLUMN_PRICE[i]}</span>
                  </th>
                ))}
              </tr>
            </thead>
            {GROUPS.map((g) => (
              <tbody key={g.title}>
                <tr className="cf-pr2-group">
                  <th scope="colgroup" colSpan={6} className="cf-pr2-first">
                    {g.title}
                  </th>
                </tr>
                {g.rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row" className="cf-pr2-first">
                      {r.label}
                    </th>
                    {r.cells.map((v, i) => (
                      <td key={i}>
                        <CellValue value={v} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        <p className="cf-caption cf-pr2-note">
          Past the allowance, SMS runs from ৳0.75 down to ৳0.60 a message and waivers from ৳1.50 down to ৳1.00, falling as the plan grows. Lite can add SMS for ৳490 a month.
        </p>
      </Band>

      <Band tone="raise" label="Every plan includes">
        <h2 data-reveal className="cf-pg-h mb-10 max-w-[18ch]">
          Every plan includes the whole system.
        </h2>
        <Points items={INCLUDED} />
      </Band>

      <Band label="Pricing questions">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
          <h2 data-reveal className="cf-pg-h max-w-[12ch]">
            Pricing questions
          </h2>
          <div data-reveal className="cf-pr2-faq">
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <p className="cf-body">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Band>
    </SitePage>
  );
}
