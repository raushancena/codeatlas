import { useEffect, useState } from "react";

type Health = { status: string; service?: string };

export default function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/health")
      .then((response) => {
        if (!response.ok) throw new Error("API health request failed");
        return response.json() as Promise<Health>;
      })
      .then(setHealth)
      .catch((reason: Error) => setError(reason.message));
  }, []);

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand-mark">CA</div>
        <div><p className="eyebrow">CODEBASE INTELLIGENCE</p><h1>CodeAtlas</h1></div>
        <span className="phase">FOUNDATION</span>
      </header>
      <section className="hero">
        <p className="eyebrow">YOUR CODEBASE, CONNECTED</p>
        <h2>Understand how your software fits together.</h2>
        <p className="intro">CodeAtlas will map repositories, reveal dependencies, and help engineers explore code with evidence-backed answers.</p>
        <div className="status"><span className={health ? "dot online" : "dot"} />{health ? "API connected" : error ?? "Checking API connection…"}</div>
      </section>
      <section className="foundation">
        <h3>Foundation is being assembled</h3>
        <div className="foundation-grid">
          <article><strong>01</strong><span>Repository indexing</span><small>Coming next</small></article>
          <article><strong>02</strong><span>Architecture graph</span><small>Planned</small></article>
          <article><strong>03</strong><span>Evidence-backed AI</span><small>Planned</small></article>
        </div>
      </section>
    </main>
  );
}
