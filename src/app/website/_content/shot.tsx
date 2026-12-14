import { Browser, Phone, Still } from "../_components/media";
import { PointerTilt } from "../_components/motion";

export type ShotSpec = { kind: "browser" | "phone"; name: string; alt: string };

/** A real capture in its frame: desktop in a Browser, phone stills in a Phone. */
export function ShotView({ shot, eager = false }: { shot: ShotSpec; eager?: boolean }) {
  if (shot.kind === "phone") {
    return (
      <div className="mx-auto w-[min(100%,280px)]">
        <PointerTilt>
          <Phone>
            <Still name={shot.name} alt={shot.alt} eager={eager} />
          </Phone>
        </PointerTilt>
      </div>
    );
  }
  return (
    <PointerTilt>
      <Browser>
        <Still name={shot.name} alt={shot.alt} eager={eager} />
      </Browser>
    </PointerTilt>
  );
}
