import type { Metadata } from "next";
import { Band, SitePage, PageHero } from "../_components/page";
import { Subscribe } from "./Subscribe";
import "../_styles/company.css";

export const metadata: Metadata = {
  title: "Blog | Counterfoil",
  description: "Notes for operators on what is working in the experience economy, written by the people behind Counterfoil.",
};

export default function BlogPage() {
  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "Blog" }]}
        eyebrow="Blog"
        title="Notes for operators."
        lead="What's working in the experience economy, what isn't, and what we're building next. Written by the people behind the product."
      />

      <Band label="Posts">
        <div className="max-w-[640px]">
          <h2 data-reveal className="cf-pg-h">
            The first posts land soon.
          </h2>
          <p data-reveal className="cf-body mt-4 mb-10">
            There is nothing to read yet. Leave your email address and we will send you the first posts when they are out.
          </p>
          <div data-reveal>
            <Subscribe />
          </div>
        </div>
      </Band>
    </SitePage>
  );
}
