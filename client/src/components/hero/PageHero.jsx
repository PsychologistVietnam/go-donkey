import "./PageHero.css";

function PageHero({ titleId, title, lead, children, navLabel, links, imageSrc, imageAlt }) {
  return (
    <header className="page-hero editorial-split editorial-split--bleed">
      <div className="page-hero__copy">
        <h1 id={titleId}>{title}</h1>
        <p className="page-hero__lead">{lead}</p>
        <p className="page-hero__introduction">{children}</p>
        <nav className="page-hero__links" aria-label={navLabel}>
          {links.map(({ href, label }) => (
            <a key={href} href={href}>{label}</a>
          ))}
        </nav>
      </div>
      <div className="page-hero__image">
        <img src={imageSrc} alt={imageAlt} fetchPriority="high" />
      </div>
    </header>
  );
}

export default PageHero;
