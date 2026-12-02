import { Arrow } from "./Arrow";
import { Marquee } from "./Marquee";
import { site } from "~/content/site";
import { motion } from "~/lib/motion";

/** A coloured band with a row of service cards you can drag. */
export function Services() {
  const { services } = site;
  return (
    <section id="services" className="services">
      <div className="gutter">
        <p className="eyebrow" data-fade>
          {services.eyebrow}
        </p>
        <h2 className="h2" data-fade>
          {services.headingBefore}{" "}
          <em className="accent">{services.headingAccent}</em>
        </h2>
      </div>
      <Marquee
        speed={motion.marquee.services}
        draggable
        className="svc-row"
        label={services.eyebrow}
      >
        {services.items.map((s) => (
          <a
            key={s.title}
            className="svc"
            href={services.cta.href}
            draggable={false}
          >
            <span className="svc-top">
              <span
                className="svc-chip"
                style={{ background: `var(--color-${s.tone})` }}
                aria-hidden="true"
              />
              <span className="svc-title">{s.title}</span>
              <Arrow />
            </span>
            <span className="svc-detail">{s.detail}</span>
          </a>
        ))}
      </Marquee>
      <p className="gutter svc-cta" data-fade>
        <a className="text-link" href={services.cta.href}>
          {services.cta.label} <Arrow />
        </a>
      </p>
    </section>
  );
}
