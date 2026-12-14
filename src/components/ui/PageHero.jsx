export function PageHero({ eyebrow, title, subtitle, action = null, backLink = null }) {
  return (
    <section className="page-hero">
      <div className="page-hero__main">
        {backLink}
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="h1-editorial">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {action && <div className="page-hero__action">{action}</div>}
    </section>
  );
}
