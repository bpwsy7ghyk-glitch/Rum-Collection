import SiteHeader from "./site-header";

type SectionPageProps = {
  active: string;
  eyebrow: string;
  title: string;
  intro: string;
  status: string;
  features: string[];
};

export default function SectionPage({ active, eyebrow, title, intro, status, features }: SectionPageProps) {
  return (
    <main className="shell catalogue-shell">
      <SiteHeader active={active} />
      <section className="catalogue-intro">
        <div className="kicker">{eyebrow}</div>
        <h1>{title}</h1>
        <p className="lead">{intro}</p>
      </section>
      <section className="section-module">
        <div className="section-module-status">{status}</div>
        <div className="section-module-grid">
          {features.map((feature, index) => (
            <article className="card section-module-card" key={feature}>
              <span className="section-module-index">{String(index + 1).padStart(2, "0")}</span>
              <strong>{feature}</strong>
            </article>
          ))}
        </div>
      </section>
      <footer className="footer">RUM COLLECTION · A collector-first global rum archive.</footer>
    </main>
  );
}
