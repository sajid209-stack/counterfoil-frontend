import type { Metadata } from "next";
import { EmailsShell } from "./_components/EmailsShell";

export const metadata: Metadata = {
  title: { default: "Emails · Counterfoil", template: "%s · Emails · Counterfoil" },
  description: "Every e-mail Counterfoil sends to the people who use it: account, security, team, alerts and billing.",
};

/** Outside the OS shell, like /design-system: its own top bar is the only chrome. */
export default function EmailsLayout({ children }: { children: React.ReactNode }) {
  return <EmailsShell>{children}</EmailsShell>;
}
