import type { Policy } from "./types";
import privacy from "./privacy-policy";
import terms from "./terms-of-service";
import cookies from "./cookie-policy";
import accessibility from "./accessibility-statement";
import refund from "./refund-policy";

export type { Policy, Section, Block } from "./types";

/** The five policies, in the order the footer lists them. Slugs mirror counterfoil.app/legal/*. */
export const POLICIES: Record<string, Policy> = {
  "privacy-policy": privacy,
  "terms-of-service": terms,
  "cookie-policy": cookies,
  "accessibility-statement": accessibility,
  "refund-policy": refund,
};

export const POLICY_SLUGS = Object.keys(POLICIES);

/** Short names for links to the other policies. */
export const POLICY_LABEL: Record<string, string> = {
  "privacy-policy": "Privacy policy",
  "terms-of-service": "Terms of service",
  "cookie-policy": "Cookie policy",
  "accessibility-statement": "Accessibility statement",
  "refund-policy": "Refund policy",
};
