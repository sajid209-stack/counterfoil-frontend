"use client";

import "../_styles/day.css";
import "../_styles/bd.css";
import { useRef } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Section, Panel, Cell, Wrap } from "../_components/quiet";
import { useScrollProgress } from "../_components/motion";
import { Frag, useLoop } from "../_components/frag";

/* v12 Bangladesh: three small stories of the real till. Labels are the app's
   (messages/en|bn pos.json); the BIN is the demo operator's (lib/mock/data.ts). */

const TXN = "9HX72KQML4";

function BkashFragment() {
  const ref = useRef<HTMLDivElement>(null);
  const i = useLoop(ref, 6, [900, 500, 500, 500, 1200, 2800], { rest: 5 });
  const typed = ["", TXN.slice(0, 4), TXN.slice(0, 8), TXN, TXN, TXN][i];
  const pending = i === 4;
  const done = i === 5;
  return (
    <div ref={ref} className="cf-day-stagefill">
      <Frag label="bKash payment: the transaction ID is entered, confirmed, and the sale of ৳1,495.00 lands" fade="bottom">
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-sm font-medium text-fg">bKash payment</p>
            <p className="text-lg font-semibold text-fg">৳1,495.00</p>
          </div>
          <div>
            <p className="mb-1.5 text-sm text-muted">Transaction ID</p>
            <div className={cn("flex h-11 items-center rounded-lg border bg-subtle px-3 text-base text-fg", done ? "border-success-line" : "border-line")}>
              {typed || <span className="text-muted">e.g. 9HX72KQML4</span>}
              {!done && !pending && i < 3 && <span className="cf-bd-caret ml-0.5 h-4 w-px bg-fg" />}
            </div>
          </div>
          {done ? (
            <div key="ok" className="cf-bd-in flex items-center gap-2 rounded-lg border border-success-line bg-success-wash px-4 py-3">
              <Check size={18} className="text-success" />
              <div>
                <p className="text-sm font-medium text-success">Payment received</p>
                <p className="text-sm text-muted">bKash confirmed — txn {TXN}</p>
              </div>
            </div>
          ) : (
            <Button fullWidth size="md" tabIndex={-1} disabled={!typed || typed.length < TXN.length || pending}>
              {pending ? "Confirming…" : "Payment received"}
            </Button>
          )}
        </div>
      </Frag>
    </div>
  );
}

function Bi({ en, bn, on, className }: { en: string; bn: string; on: boolean; className?: string }) {
  return (
    <span className={cn("cf-bd-lang", className)} data-bn={on ? "" : undefined}>
      <span>{en}</span>
      <span>{bn}</span>
    </span>
  );
}

const TIERS = [
  { en: "Adult", bn: "বড়দের", price: "৳500" },
  { en: "Child", bn: "শিশু", price: "৳300" },
  { en: "Family", bn: "পরিবার", price: "৳1,400" },
];

function BanglaFragment() {
  const ref = useRef<HTMLDivElement>(null);
  const i = useLoop(ref, 2, 3000, { rest: 1 });
  const bn = i === 1;
  return (
    <div ref={ref} className="cf-day-stagefill">
      <Frag label="The till in English and Bangla: General Admission with Adult, Child and Family prices" fade="bottom">
        <div className="flex flex-col gap-3 p-5">
          <Bi en="Choose tickets" bn="টিকিট বাছুন" on={bn} className="text-sm font-medium text-fg" />
          <div className="divide-y divide-line rounded-lg border border-line">
            {TIERS.map((t) => (
              <div key={t.en} className="flex items-center justify-between px-4 py-3">
                <Bi en={t.en} bn={t.bn} on={bn} className="text-base text-fg" />
                <span className="text-base font-medium text-fg">{t.price}</span>
              </div>
            ))}
          </div>
          <Button fullWidth size="md" tabIndex={-1}>
            <Bi en="Take payment" bn="পেমেন্ট নিন" on={bn} />
          </Button>
        </div>
      </Frag>
    </div>
  );
}

const LINES = [
  { l: "2 × Adult", v: "৳1,000.00" },
  { l: "1 × Child", v: "৳300.00" },
];

function VatFragment() {
  const ref = useRef<HTMLDivElement>(null);
  const i = useLoop(ref, 7, [700, 650, 650, 650, 650, 650, 2800], { rest: 6 });
  const row = (k: number, children: React.ReactNode, cls?: string) => (
    <div className={cn("flex items-baseline justify-between text-sm transition-opacity duration-300", i >= k ? "opacity-100" : "opacity-0", cls)}>{children}</div>
  );
  return (
    <div ref={ref} className="cf-day-stagefill">
      <Frag label="A receipt: 2 Adult and 1 Child, subtotal ৳1,300.00, VAT 15% ৳195.00, total ৳1,495.00, with the BIN" fade="bottom">
        <div className="flex flex-col gap-2.5 p-5">
          <p className="text-sm font-medium text-fg">Lalbagh Heritage Attractions</p>
          <p className="text-sm text-muted">VAT · BIN-000123456-0201</p>
          <div className="mt-2 flex flex-col gap-2.5 border-t border-line pt-4">
            {row(1, <><span className="text-fg">{LINES[0].l}</span><span className="text-fg">{LINES[0].v}</span></>)}
            {row(2, <><span className="text-fg">{LINES[1].l}</span><span className="text-fg">{LINES[1].v}</span></>)}
            {row(3, <><span className="text-muted">Subtotal</span><span className="text-muted">৳1,300.00</span></>, "border-t border-line pt-2.5")}
            {row(4, <><span className="text-muted">VAT 15%</span><span className="text-muted">৳195.00</span></>)}
            {row(5, <><span className="text-base text-fg">Total</span><span className="text-xl font-semibold text-fg">৳1,495.00</span></>, "border-t border-line pt-3")}
          </div>
        </div>
      </Frag>
    </div>
  );
}

/* The statement. Strings are the till'''s own (messages/en|bn/pos.json):
   pos.sheet.pickTickets "Choose tickets" / "টিকিট বাছুন"
   pos.charge            "Take payment"   / "পেমেন্ট নিন"
   pos.complete.print    "Print"          / "প্রিন্ট"
   Each phrase flips at its own point of the pinned scroll (t = start of flip). */
const STATEMENT = [
  { en: "Choose tickets.", bn: "টিকিট বাছুন", t: 0.18 },
  { en: "Take payment.", bn: "পেমেন্ট নিন", t: 0.42 },
  { en: "Print.", bn: "প্রিন্ট", t: 0.66 },
];

function Statement() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, 1);
  return (
    <div ref={ref} className="cf-bd-wrap">
      <div className="cf-bd-stage">
        <Wrap className="w-full">
          <div className="md:px-8">
            <p className="cf-bd-st">
              {STATEMENT.map((s) => (
                <span key={s.en} className="cf-bd-ph">
                  <span className="cf-bd-pair" style={{ "--t": s.t } as React.CSSProperties}>
                    <span className="cf-bd-en">{s.en}</span>
                    <span className="cf-bd-bn" lang="bn">{s.bn}</span>
                  </span>
                </span>
              ))}
            </p>
          </div>
        </Wrap>
      </div>
    </div>
  );
}

export function Bangladesh() {
  return (
    <>
      <Statement />
      <BangladeshCells />
    </>
  );
}

function BangladeshCells() {
  return (
    <Section id="bangladesh" title="Made for how Bangladesh pays." tail="Taka by default, local wallets at the counter and online, receipts the VAT office accepts.">
      <Panel cols={3}>
        <Cell title="bKash and Bangla QR." body="Wallet payments are confirmed before the sale lands." href="/pos">
          <BkashFragment />
        </Cell>
        <Cell title="বাংলা, all the way through." body="Every screen of the till and the office, in Bangla or English." href="/pos">
          <BanglaFragment />
        </Cell>
        <Cell title="VAT on every line." body="15% worked out per line and printed with your BIN." href="/orders">
          <VatFragment />
        </Cell>
      </Panel>
    </Section>
  );
}
