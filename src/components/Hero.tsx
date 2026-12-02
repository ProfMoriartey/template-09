import { Marquee } from "./Marquee";
import { MorphWordmark } from "./MorphWordmark";
import { StretchText } from "./StretchText";
import { site } from "~/content/site";
import { motion } from "~/lib/motion";

export function Hero() {
  const { hero, brand } = site;
  return (
    <section id="top" className="hero">
      <div className="hero-top gutter">
        <p className="hero-intro">{hero.introLeft}</p>
        <StretchText
          before={hero.introRight.before}
          accent={hero.introRight.accent}
        />
      </div>
      <h1 className="hero-title gutter">
        <MorphWordmark
          text={hero.wordmark.text}
          autoMorph={hero.wordmark.autoMorph}
          hoverTones={hero.wordmark.hoverTones}
          label={brand.name}
        />
      </h1>
      <div className="hero-bottom">
        <p className="eyebrow gutter">{hero.stockistsLabel}</p>
        <Marquee
          speed={motion.marquee.stockists}
          className="stockists"
          label={hero.stockistsLabel}
        >
          {hero.stockists.map((name, i) => (
            <span key={name} className={`stockist stockist-${i % 4}`}>
              {name}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
