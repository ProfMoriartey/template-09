import { Arrow } from "./Arrow";
import { BackToTop } from "./BackToTop";
import { FallingWords } from "./FallingWords";
import { Mark } from "./Logo";
import { Slot } from "./Slot";
import { site } from "~/content/site";

export function Footer() {
  const { footer } = site;
  return (
    <footer id="visit" className="footer">
      <div className="gutter footer-cta">
        <FallingWords
          text={footer.falling}
          accentWords={footer.accentWords}
          floorSelector=".footer-floor"
          obstacleSelector=".footer-button"
        />
        <a className="btn footer-button" href={footer.cta.href}>
          {footer.cta.label} <Arrow />
        </a>
        <hr className="footer-floor" />
      </div>

      <nav className="gutter footer-links" aria-label="Footer">
        <ul>
          {footer.links.map((l) => (
            <li key={l.label}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="gutter footer-grid">
        <div className="footer-info">
          <div>
            <p className="eyebrow">({footer.visit.label})</p>
            <address>
              {footer.visit.lines.map((l) => (
                <span key={l}>{l}</span>
              ))}
              <span>{footer.visit.hours}</span>
            </address>
          </div>
          <div>
            <p className="eyebrow">({footer.contact.label})</p>
            <p>
              <a href={`tel:${footer.contact.phone.replace(/\s/g, "")}`}>
                {footer.contact.phone}
              </a>
              <br />
              <a href={`mailto:${footer.contact.email}`}>
                {footer.contact.email}
              </a>
            </p>
          </div>
          <div>
            <p className="eyebrow">
              (<a href={footer.social.href}>{footer.social.label}</a>)
            </p>
            <ul className="footer-tiles">
              {footer.social.images.map((img) => (
                <li key={img.alt}>
                  <a href={footer.social.href} aria-label={img.alt}>
                    <Slot slot={img} decorative sizes="5rem" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="footer-big" aria-hidden="true">
          <Mark className="footer-mark" />
          {footer.bigWord}
        </p>
      </div>

      <div className="gutter footer-legal">
        <p>{footer.legal}</p>
        <ul>
          {footer.legalLinks.map((l) => (
            <li key={l.label}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
      </div>
      <BackToTop label={footer.backToTop} />
    </footer>
  );
}
