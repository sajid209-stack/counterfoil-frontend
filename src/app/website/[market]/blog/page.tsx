import { PageHero, SitePage } from "@/app/website/_components/page";
import { pageMeta } from "@/app/website/_market/meta";
import { Subscribe } from "./Subscribe";

export const generateMetadata = pageMeta("/blog", "Blog", "Notes for operators on what is working in the experience economy, written by the people behind Counterfoil.");

export default function BlogPage() {
  return (
    <SitePage
      form="theatre"
      hero={
        <PageHero
          title="Notes for operators."
          lead="What's working for venues, what isn't, and what we're building next. The first posts are being written; leave your email address and we will send them to you."
          actions={<Subscribe />}
        />
      }
    />
  );
}
