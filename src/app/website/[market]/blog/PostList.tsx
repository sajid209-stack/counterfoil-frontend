"use client";

import { useState, type ReactNode } from "react";
import { useSay } from "@/app/website/_market/client";

export type Listed = { slug: string; topic: string; card: ReactNode };

/** The posts under their topics. The topics stay in reach while the list scrolls. */
export function PostList({ posts }: { posts: Listed[] }) {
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
      <ul className="cf-cards" data-list aria-live="polite">
        {posts.filter((p) => topic === all || p.topic === topic).map((p) => (
          <li key={p.slug}>{p.card}</li>
        ))}
      </ul>
    </>
  );
}
