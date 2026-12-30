import { Card, Pic, creditFor } from "@/app/website/_components/Card";
import { PageHero, Part, SitePage } from "@/app/website/_components/page";
import { Container } from "@/app/website/_components/ui";
import { POSTS } from "@/app/website/_content/blog";
import { pageMeta, type InMarket } from "@/app/website/_market/meta";
import { local } from "@/app/website/_market/words";
import { PostList } from "./PostList";
import { Subscribe } from "./Subscribe";

export const generateMetadata = pageMeta("/blog", "Blog", "Working notes for people who run venues: capacity, pricing, the gate, members and changing systems.");

export default async function BlogPage({ params }: InMarket) {
  const { market } = await params, posts = local(market, POSTS), [first, ...rest] = posts;
  return (
    <SitePage form="theatre" hero={<PageHero small title="Notes for operators." lead="Short, practical pieces on running a place people visit. Most come with a sum you can check." />}>
      <section aria-label="Posts" className="cf-in-part">
        <Container>
          <div data-reveal className="cf-card-lead">
            <Card big href={`/website/blog/${first.slug}`} pic={<Pic name={first.cover} market={market} sizes="(min-width: 1024px) 60vw, 100vw" />} kind={first.topic} meta={`${first.minutes} min read`} title={first.title} lead={first.lead} more="Read the article" />
          </div>
          <PostList posts={rest.map((p) => ({ slug: p.slug, topic: p.topic, card: <Card href={`/website/blog/${p.slug}`} pic={<Pic name={p.cover} market={market} />} kind={p.topic} meta={`${p.minutes} min read`} title={p.title} lead={p.lead} more="Read" /> }))} />
          <p className="cf-in-fine">Photos: {creditFor(posts.map((p) => p.cover))}. CC BY 2.0.</p>
        </Container>
      </section>
      <Part title="New notes, by email." lead="One message when something new is up. Nothing in between.">
        <Subscribe />
      </Part>
    </SitePage>
  );
}
