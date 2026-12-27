/** The guide, in order. */
export const SECTIONS = [
  { id: "logo", title: "Counterfoil logo", lead: "The mark and the name, side by side. It speaks for the company and for Counterfoil OS." },
  { id: "go-logo", title: "Counterfoil Go logo", lead: "For the till and the gate scanner only. The orange streaks and GO belong to this logo and to nothing else." },
  { id: "mark", title: "Mark and app icons", lead: "Use the mark alone where the name is already close by, or where there is no room for it." },
  { id: "construction", title: "Construction", lead: "How the logo is measured, the space it needs and how small it can go." },
  { id: "versions", title: "Colour versions", lead: "The logo is black or white. Take the one that stands out more." },
  { id: "misuse", title: "Logo misuse", lead: "Use the files as they are. If yours looks like one of these, start again from the download." },
  { id: "palette", title: "Colour palette", lead: "Ink and paper carry nearly everything. Ember is for the one thing you want noticed." },
  { id: "scales", title: "Colour scales", lead: "Six scales of eleven steps. Every colour in the products is one of these." },
  { id: "functional", title: "Functional colour", lead: "These four mean something, so they are never decoration. Say it in words too: not everyone sees the colour." },
  { id: "light-dark", title: "Light and dark", lead: "Same layout, same words, same ember. Only the greys change places. Drag across the screen to compare." },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];
