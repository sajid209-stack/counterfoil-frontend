"use client";

import { useTo } from "../_market/client";

/* The company's legal notices, written once. The footer and the contact page both
   render these, so a change to a registration number or a sentence is made here and
   nowhere else. Wording is the company's own (supplied 2026-12-17); only a doubled
   space and the unfinished last sentence were corrected. The registration
   identifiers are set a step brighter so they can be found and checked. */

export const NOTE_LINK = "text-[var(--cf-body)] underline decoration-[var(--cf-line-strong)] underline-offset-[3px] transition-colors hover:text-[var(--cf-fg)] hover:decoration-[var(--cf-body)]";
const ID = "whitespace-nowrap font-medium text-[var(--cf-body)]";

function PolicyLinks() {
  const at = useTo();
  return (
    <>
      <a href={at("/website/legal/terms-of-service")} className={NOTE_LINK}>
        Terms of Service
      </a>{" "}
      and{" "}
      <a href={at("/website/legal/privacy-policy")} className={NOTE_LINK}>
        Privacy Policy
      </a>
    </>
  );
}

/** Third-party marks, in the order the payment strip and the store badges use them. */
export function TrademarkText({ us = false }: { us?: boolean }) {
  return (
    <>
      Apple, the Apple logo, and App Store are trademarks or service marks of Apple Inc., registered in the U.S. and other countries and regions. Google Play and the Google Play logo are trademarks of Google LLC. Visa is a registered trademark of Visa International Service Association. Mastercard and the circles design are registered trademarks of Mastercard International Incorporated. American Express and Amex are registered trademarks of American Express Company. {us ? "Google Pay is a trademark of Google LLC. Stripe is a trademark of Stripe, Inc. Cash App is a trademark of Block, Inc." : "bKash, Nagad, and Rocket are trademarks or registered trademarks of their respective owners."}
    </>
  );
}

export function OtherMarksText() {
  return (
    <>
      All other trademarks, service marks, trade names, logos, and brand identities appearing on this website or within the Counterfoil platform are the property of their respective owners. Their use is for identification and informational purposes and does not necessarily imply sponsorship, endorsement, or affiliation.
    </>
  );
}

export function AvailabilityText() {
  return (
    <>
      Counterfoil products, features, integrations, payment methods, and services may not be available in all countries, territories, or jurisdictions. Availability is subject to applicable laws, regulatory requirements, commercial agreements, and technical limitations.
    </>
  );
}

/** Who provides the service in the United States, and who holds the money. */
export function UnitedStatesText() {
  return (
    <>
      In the United States, Counterfoil is provided by Counterfoil, Inc., 222 Broadway Floor 22, New York, NY 10038. Card payments are processed by Stripe in an account that belongs to the venue, which is the merchant of record. Your use of Counterfoil is governed by our <PolicyLinks />. All intellectual property rights in the Counterfoil platform and its content are the exclusive property of Counterfoil, Inc.
    </>
  );
}

/** Who operates the platform in Bangladesh, with the registrations a buyer can check. */
export function BangladeshText() {
  return (
    <>
      For all operational and distribution activities within the People’s Republic of Bangladesh, the Counterfoil platform is exclusively operated and managed by <span className={ID}>Ternary Limited</span>, a company registered under the Companies Act (Act XVIII) of 1994 as a Private company limited by shares with the Registrar of Joint Stock Companies (RJSC), Bangladesh having Incorporation Number <span className={ID}>C-199910/2025</span>, with its registered office located at 36 Sonargaon Janapath Floor 2, Sector 12, Uttara, Dhaka 1230, People’s Republic of Bangladesh and is duly licensed for its operations and distribution activities under Dhaka North City Corporation Trade License Number <span className={ID}>TRAD/DNCC/033535/2024</span>, holding Business Identification Number (BIN) <span className={ID}>006988321-0102</span> with the National Board of Revenue, Bangladesh.
    </>
  );
}

export function IpText() {
  return (
    <>
      All proprietary intellectual property rights in and to the Counterfoil platform, including its platform and content, are the exclusive property of Counterfoil, Inc. Your use of Counterfoil in Bangladesh is governed by our comprehensive{" "}
      <PolicyLinks />
      . Disputes arising from the use of Counterfoil services provided by Ternary Limited in the People’s Republic of Bangladesh are subject to mandatory applicable law.
    </>
  );
}
