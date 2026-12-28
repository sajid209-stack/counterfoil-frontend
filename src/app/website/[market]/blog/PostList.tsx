"use client";

import { useState, type ReactNode } from "react";
import { MarketLink, useSay } from "@/app/website/_market/client";

export type Card = { slug: string; title: string; topic: string; minutes: number; lead: string; art: ReactNode };

/** The posts under their topics. The topics stay in reach while the list scrolls. */
export function PostList({ posts }: { posts: Card[] }) {
  const say = useSay(), all = "All";
  const topics = [all, ...new Set(posts.map((p) => p.topic))];
  const [topic, setTopic] = useState(all);
  return (
    <>
      <div role="group" aria-label="Topics" className="cf-v2-kinds cf-post-topics">
        {topics.map((t) => (
          <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)}>
            {say(t)}
          </button>
        ))}
      </div>
      <ul className="cf-posts" aria-live="polite">
        {posts.filter((p) => topic === all || p.topic === topic).map((p) => (
          <li key={p.slug}>
            <MarketLink href={`/website/blog/${p.slug}`}>
              {p.art}
              <h2>{p.title}</h2>
              <p>{p.lead}</p>
              <small>
                {say(p.topic)}, {p.minutes} min read
              </small>
            </MarketLink>
          </li>
        ))}
      </ul>
    </>
  );
}
