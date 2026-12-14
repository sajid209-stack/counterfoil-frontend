/** One block of policy text. Inline markup: **bold** and <a href="...">label</a>. A "\n" in a paragraph is a line break. */
export type Block = { t: "h3"; text: string } | { t: "p"; text: string } | { t: "ul"; items: string[] };

export type Section = { id: string; title: string; blocks: Block[] };

export type Policy = { title: string; updated?: string; sections: Section[] };
