const links = [
  { href: "/", label: "Dashboard" },
  { href: "/my-collection", label: "My Collection" },
  { href: "/catalogue", label: "Catalogue" },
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
        {links.map((link) => (
          <a key={link.href} href={link.href} aria-current={active === link.href ? "page" : undefined}>
            {link.label}
          </a>
        ))}
        <a href="/login">Sign in</a>
      </nav>
    </header>
  );
}
