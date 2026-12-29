# Website v23: the phone

One stylesheet, `src/app/website/_styles/phone.css`, holds how the website looks under 768px. It loads last and nothing in it
applies above that width.

- **Margins** 20px. **Sections** 48px of padding each side, 28px from a title to its content.
- **Buttons** 48px tall and fill their row. "Start free" stays beside the menu.
- **Choices** (`cf-v2-kinds`): up to four share one tray; five or more are one row to swipe.
- **Cards beside each other** (`cf-swipe`): swiped, one at a time, with the next one showing.
- **Lists to read** (`cf-cards` with `data-list`): picture beside title.
- **Questions** fold to one line each (`Answers.tsx`). CSS folds them, so nothing jumps when the page wakes up.
- **Desktop screens** are cropped to the part being talked about at 2.3 times the size, never shrunk whole. The crop skips the
  sidebar; a screen whose subject is elsewhere gets its own `margin-left`.
- **Motion**: things start arriving before the screen gets to them, travel 14px and take no turns. A press answers in 120ms.
  Fingers keep the phone's own scrolling.

A page that does not use `SitePage` must import `phone.css` itself, last.
