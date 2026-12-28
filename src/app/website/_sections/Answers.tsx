import { Part } from "../_components/page";
import { delay } from "../_components/ui";

/** Questions with every answer open, so the page can be scanned and searched. Items arrive in this country's words. */
export function Answers({ items, title }: { items: { q: string; a: string }[]; title: string }) {
  return (
    <Part title={title} over className="cf-answers">
      <dl>
        {items.map(({ q, a }, i) => (
          <div key={q} data-reveal style={delay((i % 2) * 80)}>
            <dt>{q}</dt>
            <dd>{a}</dd>
          </div>
        ))}
      </dl>
    </Part>
  );
}
