import { notFound } from "next/navigation";
import { Detail } from "../_components/Detail";
import { SYSTEM_EMAIL_KINDS, emailName, isKind } from "../_lib/catalog";

export function generateStaticParams() {
  return SYSTEM_EMAIL_KINDS.map((kind) => ({ kind }));
}

export async function generateMetadata({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  return { title: isKind(kind) ? emailName(kind) : "Not found" };
}

export default async function EmailPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!isKind(kind)) notFound();
  return <Detail kind={kind} />;
}
