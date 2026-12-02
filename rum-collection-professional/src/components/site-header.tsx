const links = [
  { href: "/", label: "Dashboard" },
  { href: "/collection", label: "Collection" },
  { href: "/distillery-world", label: "Distillery World" },
  { href: "/rum-market", label: "Rum Market" },
  { href: "/rare-collectible", label: "Rare & Collectible" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/tasting-notes", label: "Tasting Notes" },
  { href: "/rum-cocktails", label: "Rum Cocktails" },
  { href: "/cellar-management", label: "Cellar" },
  { href: "/encyclopedia", label: "Encyclopedia" },
  { href: "/community", label: "Community" },
];

export default function SiteHeader({ active }: { active?: string }) {
  return (
    <header className="topbar site-topbar">
      <a className="brand" href="/">RUM COLLECTION</a>
      <nav className="nav site-nav" aria-label="Main navigation">
        <details className="directory-menu">
          <summary className="directory-trigger">
            <span>Explore</span>
            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4" /></svg>
          </summary>
          <div className="directory-dropdown">
            <span className="directory-caption">RUM COLLECTION · NAVIGATION</span>
            {links.map((link) => (
              <a key={link.href} href={link.href} aria-current={active === link.href ? "page" : undefined}>
                {link.label}
                {active === link.href && <span className="directory-current">CURRENT</span>}
              </a>
            ))}
          </div>
        </details>
        <a className="site-signin" href="/login">Sign in</a>
      </nav>
    </header>
  );
}
