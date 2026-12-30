import type { CSSProperties, ReactNode } from "react";
import { Download, X } from "lucide-react";
import { RevealRoot, SmoothScroll } from "@/app/website/_components/motion";
import { Nav } from "@/app/website/_components/Nav";
import { Container, LinkButton, delay } from "@/app/website/_components/ui";
import { pageMeta } from "@/app/website/_market/meta";
import { MarketLink, Say } from "@/app/website/_market/client";
import { Crowd } from "@/app/website/_home/Crowd";
import { Foot } from "@/app/website/_home/Foot";
import { FUNCTIONAL, contrast, hexOf } from "@/app/website/_brand/_lib/colours.mjs";
import { ART } from "@/app/website/_brand/_lib/art.mjs";
import { Art } from "@/app/website/_brand/_parts/Art";
import { Formats, Palette, Scales } from "@/app/website/_brand/_parts/Colours";
import { Construction } from "@/app/website/_brand/_parts/Construction";
import { Contents } from "@/app/website/_brand/_parts/Contents";
import { CopyNote } from "@/app/website/_brand/_parts/Copy";
import { Modes } from "@/app/website/_brand/_parts/Modes";
import { SECTIONS, type SectionId } from "@/app/website/_brand/_parts/sections";
import { Stage } from "@/app/website/_brand/_parts/Stage";
import "@/app/website/_styles/v2.css";
import "@/app/website/_styles/v2-brand.css";
import "@/app/website/_styles/phone.css";
import { picture } from "../../_components/picture";

export const generateMetadata = pageMeta("/brand", "Brand guidelines", "Download the Counterfoil and Counterfoil Go logos, marks, app icons and colours, and see how to use them.");

function Part({ id, children }: { id: SectionId; children: ReactNode }) {
  const s = SECTIONS.find((x) => x.id === id)!;
  return (
    <section id={id} aria-labelledby={`bk-${id}`} className="cf-bk-part">
      <header>
        <h2 id={`bk-${id}`} data-reveal className="cf-h2">
          <Say>{s.title}</Say>
        </h2>
        <p data-reveal style={delay(90)} className="cf-lead">
          <Say>{s.lead}</Say>
        </p>
      </header>
      <div data-reveal style={delay(150)}>
        {children}
      </div>
    </section>
  );
}

const VERSIONS = [
  { ground: "#FFFFFF", ink: "#000000", name: "Black on white" },
  { ground: "#F5F2EB", ink: "#000000", name: "Black on paper" },
  { ground: "#141413", ink: "#FFFFFF", name: "White on ink" },
  { ground: "#F94A00", ink: "#FFFFFF", name: "White on ember, never black" },
];

const NAME_ONLY = "97 0 373 80";
const WRONG: { say: string; ground?: string; art: ReactNode }[] = [
  { say: "Stretch it", art: <Art kind="logo" className="cf-bk-w-stretch" /> },
  { say: "Tilt it", art: <Art kind="logo" className="cf-bk-w-tilt" /> },
  { say: "Recolour it", art: <Art kind="logo" className="cf-bk-w-colour" /> },
  { say: "Put black on ember", ground: "#F94A00", art: <Art kind="logo" /> },
  { say: "Outline it", art: <Art kind="logo" className="cf-bk-w-line" /> },
  { say: "Add a shadow or a glow", art: <Art kind="logo" className="cf-bk-w-shadow" /> },
  {
    say: "Move its parts",
    art: (
      <span className="cf-bk-w-swap">
        <svg viewBox={NAME_ONLY} fill="currentColor" aria-hidden>
          <path fillRule="evenodd" d={ART.word} />
        </svg>
        <Art kind="mark" />
      </span>
    ),
  },
  { say: "Retype the name", art: <span className="cf-bk-w-type">Counterfoil</span> },
];

/**
 * Brand guidelines: how to use the logos and colours, and every file to download. The artwork and the colours live in
 * `_lib`; `npm run brand:kit` makes the downloads in public/brand from the same two files. Spec: docs/website-v19.md.
 */
export default function BrandPage() {
  return (
    <div id="cf-root" className="cf-root cf-v2">
      <RevealRoot rootId="cf-root" />
      <SmoothScroll rootId="cf-root" />
      <Crowd page="brand" />
      <Nav />
      <main>
        <section id="top" className="cf-v2-hero cf-bk-hero">
          <Container>
            <div className="cf-v2-hero-copy">
              <h1 data-reveal className="cf-display">
                Counterfoil brand guidelines
              </h1>
              <p data-reveal style={delay(90)} className="cf-lead">
                <Say>Every logo, mark and colour we use, ready to download, and how to use them well.</Say>
              </p>
              <div data-reveal style={delay(170)} className="cf-v2-hero-cta">
                <a href="/brand/counterfoil-brand-assets.zip" download className="cf-btn cf-btn-primary">
                  <Download aria-hidden size={17} />
                  Download brand assets
                </a>
                <a href="/brand/counterfoil-brand-guidelines.pdf" download className="cf-btn cf-btn-ghost">
                  Download guidelines
                </a>
              </div>
              <p data-reveal style={delay(230)} className="cf-v2-hero-note">
                Assets: one zip with SVG and PNG. Guidelines: a 12-page PDF.
              </p>
            </div>
          </Container>
        </section>

        <Container>
          <div id="guide" className="cf-bk-guide">
            <Contents />
            <div className="cf-bk-parts">
              <Part id="logo">
                <Stage kind="logo" name="Counterfoil logo" files={{ light: "counterfoil-logo-black", dark: "counterfoil-logo-white" }} />
              </Part>
              <Part id="go-logo">
                <Stage kind="go" name="Counterfoil Go logo" start="dark" files={{ light: "counterfoil-go-logo-for-light", dark: "counterfoil-go-logo-for-dark" }} />
                <p className="cf-bk-aside">Keep it off ember: its own orange would vanish. There, use the white Counterfoil logo.</p>
              </Part>
              <Part id="mark">
                <div className="cf-bk-pair">
                  <Stage small kind="mark" name="Counterfoil mark" files={{ light: "counterfoil-mark-black", dark: "counterfoil-mark-white" }} />
                  <Stage small kind="goMark" name="Counterfoil Go mark" files={{ light: "counterfoil-go-mark-for-light", dark: "counterfoil-go-mark-for-dark" }} />
                  <Stage small kind="icon" name="Counterfoil app icon" files={{ light: "counterfoil-app-icon" }} />
                  <Stage small kind="goIcon" name="Counterfoil Go app icon" files={{ light: "counterfoil-go-app-icon" }} />
                </div>
              </Part>
              <Part id="construction">
                <Construction />
              </Part>
              <Part id="versions">
                <ul className="cf-bk-versions">
                  {VERSIONS.map((v) => (
                    <li key={v.name}>
                      <div className="cf-bk-ground" style={{ background: v.ground, color: v.ink }}>
                        <Art kind="logo" label={v.name} />
                      </div>
                      <p>{v.name}</p>
                    </li>
                  ))}
                  <li>
                    <div className="cf-bk-ground cf-bk-photo">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img {...picture("/demo/pages/concert-5.jpg", "(min-width: 1024px) 68vw, 100vw")} alt="" loading="lazy" decoding="async" />
                      <Art kind="logo" label="White on a dark photo" />
                    </div>
                    <p>White on a photo, over its darkest part. Photo: Leonhard Lenz, CC0</p>
                  </li>
                </ul>
              </Part>
              <Part id="misuse">
                <ul className="cf-bk-wrong">
                  {WRONG.map((w) => (
                    <li key={w.say}>
                      <div aria-hidden className="cf-bk-ground" style={{ background: w.ground ?? "#FFFFFF", color: "#000000" }}>
                        {w.art}
                      </div>
                      <p>
                        <X aria-hidden size={17} />
                        <span className="sr-only">Do not: </span>
                        <Say>{w.say}</Say>
                      </p>
                    </li>
                  ))}
                </ul>
              </Part>
              <Formats>
                <Part id="palette">
                  <Palette />
                </Part>
                <Part id="scales">
                  <Scales />
                </Part>
              </Formats>
              <Part id="functional">
                <ul className="cf-bk-functional">
                  {FUNCTIONAL.map((f) => (
                    <li key={f.name}>
                      <div aria-hidden>
                        {(["light", "dark"] as const).map((m) => {
                          const [text, ground, line] = f[m].map(hexOf);
                          return (
                            <div key={m} style={{ background: m === "light" ? "#FFFFFF" : "#22211F" }}>
                              <span style={{ color: text, background: ground, "--line": line } as CSSProperties}>{f.eg}</span>
                              <small style={{ color: m === "light" ? "#514E48" : "#B8B3A8" }}>
                                {f[m][0]} on {f[m][1]}, {contrast(text, ground).toFixed(1)}:1
                              </small>
                            </div>
                          );
                        })}
                      </div>
                      <h3 className="cf-h3">{f.name}</h3>
                      <p>{f.says}</p>
                    </li>
                  ))}
                </ul>
              </Part>
              <Part id="light-dark">
                <Modes />
              </Part>
            </div>
          </div>

          <section aria-labelledby="bk-ask" className="cf-bk-ask">
            <h2 id="bk-ask" data-reveal className="cf-display">
              Not sure? Ask us.
            </h2>
            <div data-reveal style={delay(90)}>
              <p className="cf-lead">Send what you are making and we will tell you if the logo is right.</p>
              <div className="cf-v2-hero-cta">
                <LinkButton href="/website/contact">Contact us</LinkButton>
                <LinkButton href="/website/press" variant="ghost">Press and media</LinkButton>
              </div>
              <p className="cf-bk-legal">
                All Counterfoil trademarks and copyrights are the sole property of Counterfoil, Inc. and may not be used without prior written permission. Any use must comply with these guidelines and our <MarketLink href="/website/legal/terms-of-service">terms</MarketLink>. When a credit line is needed, use: “Counterfoil is a registered trademark of Counterfoil, Inc. All rights reserved.”
              </p>
            </div>
          </section>
        </Container>
      </main>
      <Foot />
      <CopyNote />
    </div>
  );
}
