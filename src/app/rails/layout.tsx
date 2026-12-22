import type { Metadata } from "next";
import { RailsShell } from "./_components/RailsShell";

export const metadata: Metadata = {
  title: { default: "Counterfoil Rails", template: "%s · Counterfoil Rails" },
  description: "The panel a marketplace runs its sales of Counterfoil venues from: sales, venues, commission, settlement and the API.",
};

/** Outside the OS shell: Rails is its own product with its own sign-in. */
export default function RailsLayout({ children }: { children: React.ReactNode }) {
  return <RailsShell>{children}</RailsShell>;
}
