import "@/components/inner-pages.css";

type SitePageHeroProps = {
  eyebrow: string;
  title: string;
  emphasis: string;
  description: string;
};

export function SitePageHero({ eyebrow, title, emphasis, description }: SitePageHeroProps) {
  return (
    <section className="page-hero">
      <div className="page-hero-inner">
        <span className="eyebrow">{eyebrow}</span>
        <h1>
          {title} <em>{emphasis}</em>
        </h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
