import { Cover } from "@/app/website/_components/Cover";
import { PageHero, Part, SiteLink, SitePage } from "@/app/website/_components/page";
import { Container } from "@/app/website/_components/ui";
import { POSTS } from "@/app/website/_content/blog";
import { pageMeta, type InMarket } from "@/app/website/_market/meta";
import { local } from "@/app/website/_market/words";
import { PostList } from "./PostList";
import { Subscribe } from "./Subscribe";

export const generateMetadata = pageMeta("/blog", "Blog", "Working notes for people who run venues: capacity, pricing, the gate, members and changing systems.");

export default async function BlogPage({ params }: InMarket) {
  const posts = local((await params).market, POSTS), [first, ...rest] = posts;
  return (
    <SitePage form="theatre" hero={<PageHero small title="Notes for operators." lead="Short, practical pieces on running a place people visit. Most come with a sum you can check." />}>
      <section aria-label="Posts" className="cf-in-part">
        <Container>
          <SiteLink href={`/website/blog/${first.slug}`} className="cf-post-first">
            <Cover kind={first.cover} />
            <span>
              <small>Start here. {first.topic}, {first.minutes} min read</small>
              <b>{first.title}</b>
              <em>{first.lead}</em>
            </span>
          </SiteLink>
          <PostList posts={rest.map((p) => ({ slug: p.slug, title: p.title, topic: p.topic, minutes: p.minutes, lead: p.lead, art: <Cover kind={p.cover} /> }))} />
        </Container>
      </section>
      <Part title="New notes, by email." lead="One message when something new is up. Nothing in between.">
        <Subscribe />
      </Part>
    </SitePage>
  );
}
