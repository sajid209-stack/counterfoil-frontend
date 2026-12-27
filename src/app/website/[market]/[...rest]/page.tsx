import { notFound } from "next/navigation";

/* v18: any /website path no page matches lands on website/not-found.tsx (the site's own 404),
   not the admin app's. Next only uses a nested not-found when notFound() runs inside the segment. */
export default function Unknown() {
  notFound();
}
