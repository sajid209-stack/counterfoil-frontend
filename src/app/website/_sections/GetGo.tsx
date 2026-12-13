import { Section, delay } from "../_components/ui";
import { Clip, Phone, Still } from "../_components/media";
import { ScrollVar } from "../_components/motion";
import { STORE } from "../_components/siteMap";
import { Qr } from "@/components/ui/Qr";
import "../_styles/getgo.css";

const WAYS = [
  { title: "Android", detail: "From Google Play" },
  { title: "iPhone and iPad", detail: "Open Go in Safari, then Add to Home Screen" },
  { title: "Any counter", detail: "Phone, tablet or desktop browser" },
] as const;

function PlayMark() {
  return (
    <svg aria-hidden width="26" height="26" viewBox="0 0 24 24">
      <path d="M3.6 1.8 13.4 11.6 3.6 21.4C3.2 21.2 3 20.8 3 20.3V2.9c0-.5.2-.9.6-1.1Z" fill="#00a0ff" />
      <path d="M3.6 1.8c.3-.2.6-.2.9 0l11.7 7-2.8 2.8Z" fill="#32d27a" />
      <path d="m3.6 21.4 9.8-9.8 2.8 2.8-11.7 6.9c-.3.2-.6.2-.9.1Z" fill="#ff3a44" />
      <path d="m16.2 8.8 4 2.3c.7.4.7 1.4 0 1.8l-4 2.3-2.8-2.8Z" fill="#ffd400" />
    </svg>
  );
}

/** Download / install Counterfoil Go: Google Play, plus how to add it on iPhone. */
export function GetGo() {
  return (
    <Section id="get-go">
      <div className="cf-gg">
        <div className="cf-gg-copy">
          <p data-reveal className="cf-eyebrow mb-5">Get Counterfoil Go</p>
          <h2 data-reveal style={delay(70)} className="cf-h2">Put a till on every counter.</h2>
          <p data-reveal style={delay(140)} className="cf-lead mt-6 max-w-[34rem]">
            Counterfoil Go runs the counter and the gate. It is free with every plan.
          </p>

          <div data-reveal style={delay(200)} className="cf-gg-get">
            <a className="cf-gg-badge" href={STORE.googlePlay} target="_blank" rel="noopener" aria-label="Get Counterfoil Go on Google Play">
              <PlayMark />
              <span>
                <small>GET IT ON</small>
                <b>Google Play</b>
              </span>
            </a>
            <div className="cf-gg-qr">
              <Qr value={STORE.googlePlay} size={96} className="cf-gg-qr-tile" />
              <p>Scan to get it on Android</p>
            </div>
          </div>

          <ul data-reveal style={delay(260)} className="cf-gg-ways">
            {WAYS.map((w) => (
              <li key={w.title}>
                <span className="cf-gg-way">{w.title}</span>
                <span className="cf-gg-detail">{w.detail}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="cf-gg-stage" aria-hidden={false}>
          <ScrollVar className="cf-gg-back">
            <Phone className="cf-gg-phone">
              <Still name="go-scan" alt="A scanned ticket on Counterfoil Go showing Let in" />
            </Phone>
          </ScrollVar>
          <ScrollVar className="cf-gg-front">
            <Phone className="cf-gg-phone">
              <Clip name="go-sell" label="Selling on the Counterfoil Go till: choosing a session and adding it to the cart" />
            </Phone>
          </ScrollVar>
        </div>
      </div>
    </Section>
  );
}
