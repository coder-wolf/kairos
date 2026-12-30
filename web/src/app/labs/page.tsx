import Link from "next/link";
import { LABS } from "@/lib/labs";

export const metadata = {
  title: "Dashboard labs",
  description: `${LABS.length} dashboard directions for Kairos.`,
};

export default function LabsIndexPage() {
  return (
    <main className="labs-index">
      <header className="labs-index-head">
        <div>
          <div className="labs-index-kicker">Kairos · Dashboard lab · 2026</div>
          <h1>
            {LABS.length} ways to see <span>your time.</span>
          </h1>
        </div>
        <p className="labs-index-note">
          {LABS.length} working dashboard directions — different layouts, different art directions,
          one shared workspace. Open any one for the full-screen experience, then use the switcher or
          the <code>[</code> /{" "} <code>]</code> keys to flip between them.
        </p>
      </header>

      <div className="labs-index-grid">
        {LABS.map((lab) => (
          <Link prefetch={false} key={lab.slug} href={`/labs/${lab.slug}`} className="labs-card">
            <div className="labs-card-shot">
              <img src={`/labs/${lab.slug}.png`} alt={`${lab.name} dashboard`} />
            </div>
            <div className="labs-card-meta">
              <div>
                <div className="labs-card-title">
                  <b>{lab.index}</b>
                  <h2>{lab.name}</h2>
                </div>
                <div className="labs-card-tag">{lab.tagline}</div>
                <p className="labs-card-note">{lab.note}</p>
              </div>
              <span className="labs-card-go" aria-hidden>
                →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
