import SiteHeader from "@/components/site-header";

export const metadata = {
  title: "Collection | Rum Collection",
  description: "Manage your private rum collection and explore the international bottle catalogue.",
};

const destinations = [
  {
    href: "/my-collection",
    number: "01",
    title: "My Collection",
    description: "Your personal inventory: owned bottles, quantities, condition and private ownership records.",
    action: "Open my collection",
  },
  {
    href: "/catalogue",
    number: "02",
    title: "Catalogue",
    description: "Explore the wider rum archive: releases, distilleries, producers, origins and technical profiles.",
    action: "Browse catalogue",
  },
];

export default function CollectionPage() {
  return (
    <main className="shell">
      <SiteHeader active="/collection" />
      <section className="hero">
        <div className="kicker">Your rum archive</div>
        <h1>Collection.</h1>
        <p className="lead">One place for the bottles you own and the wider world of rum releases. Your private inventory remains separate from the shared catalogue.</p>
      </section>
      <section className="section">
        <div className="dashboard-grid">
          {destinations.map((item) => (
            <a className="dashboard-module" href={item.href} key={item.href}>
              <span>{item.number}</span>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
              <em>{item.action} ↗</em>
            </a>
          ))}
        </div>
      </section>
      <footer className="footer">RUM COLLECTION · Private ownership, shared knowledge.</footer>
    </main>
  );
}
