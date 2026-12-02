import { About } from "~/components/About";
import { Bakes } from "~/components/Bakes";
import { Footer } from "~/components/Footer";
import { Hero } from "~/components/Hero";
import { ImageFlash } from "~/components/ImageFlash";
import { Manifesto } from "~/components/Manifesto";
import { Newsletter } from "~/components/Newsletter";
import { Reviews } from "~/components/Reviews";
import { Services } from "~/components/Services";
import { ShapeTrack } from "~/components/ShapeTrack";
import { Shelf } from "~/components/Shelf";
import { site } from "~/content/site";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <ImageFlash images={site.flash.images} label={site.flash.label} />
        <Bakes />
        <Services />
        <About />
        <Shelf />
        <Manifesto />
        <ShapeTrack />
        <Newsletter />
        <Reviews />
      </main>
      <Footer />
    </>
  );
}
