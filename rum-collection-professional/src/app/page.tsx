import SiteHeader from "@/components/site-header";
const modules = [
 { href:"/my-collection", title:"My Collection", text:"Your private bottle inventory, ownership records and technical dossiers." },
 { href:"/catalogue", title:"Global Catalogue", text:"Explore releases, producers, bottlers, vintages and bottle specifications." },
 { href:"/distillery-world", title:"Distillery World", text:"Discover rum-producing countries, active distilleries and historic sites." },
 { href:"/rum-market", title:"Rum Market", text:"Auction results, retailer asking prices and traceable market history." },
 { href:"/rare-collectible", title:"Rare & Collectible", text:"Limited editions, closed distilleries and historically significant releases." },
 { href:"/wishlist", title:"Wishlist & Opportunities", text:"Track target bottles, maximum prices and potential acquisitions." },
 { href:"/tasting-notes", title:"Tasting Notes", text:"Record sensory profiles and compare tasting experiences." },
 { href:"/rum-cocktails", title:"Rum Cocktails", text:"Classic recipes, preparation methods and rum pairing guidance." },
 { href:"/cellar-management", title:"Cellar Management", text:"Storage locations, bottle condition, documents and inventory." },
 { href:"/encyclopedia", title:"Rum Encyclopedia", text:"Production, fermentation, distillation, maturation and terminology." },
 { href:"/community", title:"Community", text:"A future space for public collector profiles and shared discoveries." },
];
export default function HomePage() {
 return <main className="shell"><SiteHeader active="/" /><section className="hero"><div className="kicker">The international rum collector's archive</div><h1>Every bottle has<br/>a story.</h1><p className="lead">A structured archive for rum bottles, distilleries, market history, tasting culture and collectors around the world.</p><div className="actions"><a className="button primary" href="/catalogue">Explore the catalogue</a><a className="button" href="/my-collection">Open my collection</a></div></section><section className="section"><div className="kicker">The platform</div><h2>One archive. Every dimension of rum.</h2><div className="dashboard-grid">{modules.map((m,i)=><a className="dashboard-module" href={m.href} key={m.href}><span>{String(i+1).padStart(2,"0")}</span><strong>{m.title}</strong><p>{m.text}</p><em>Explore section ↗</em></a>)}</div></section><section className="section"><div className="kicker">Built for the long term</div><h2>Private ownership. Shared knowledge.</h2><p className="lead">Public catalogue information stays separate from each collector's private ownership, purchase and valuation records. Public sharing will always be opt-in.</p></section><footer className="footer">RUM COLLECTION · Independent collector platform · Foundational build</footer></main>;
}
