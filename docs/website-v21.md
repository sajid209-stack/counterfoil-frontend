# Website v21: each page its own design

Builds on `website-v20.md`. The home page keeps "See it on your venue", the plan slider, "Open your first counter today" and the
demo section. No other page repeats them.

| Job | Home page | Everywhere else |
|---|---|---|
| Show how it works | Venue switcher | A working example per feature and venue: `_try/`, 18 in all, with example numbers |
| Ask for a demo | Demo card | Contact has a bookable week, `_sections/BookTime.tsx`; other pages link to it |
| End the page | "Open your first counter today" | `_components/Endings.tsx`: next part, other venues, what you would bring over, a plain line |
| Prices | Slider | A sheet of every limit, `_sections/PlanTable.tsx`; Bangladesh adds events or monthly |
| Questions | Accordion | All answers open, `_sections/Answers.tsx` |

- Content: `_content/{blog,press,careers,stories}.ts`. Press releases and roles come from counterfoil.app. Posts, job text and
  stories are drafts. Stories use example venues and say so on the page.
- Cards: `_components/Card.tsx`, one card for posts, news and stories: a real picture edge to edge, topic and date, title, lead.
  Photos are licensed (`public/website/posts/CREDITS.md`) and show the scene the words describe; our own news shows our own screens.
  No dot-drawn pictures: the owner rejected them. The working examples use bars, a real calendar and people, not dot grids.
- Styles: `_styles/v2-try.css` for the examples, `_styles/v2-more.css` for the rest.
- `npm run check:market` does not read the words of careers pages (the jobs are in Dhaka), nor the bodies of about, press and policies.
