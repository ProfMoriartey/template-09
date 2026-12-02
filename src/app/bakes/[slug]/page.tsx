import { type Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BakeDetails,
  BakeGallery,
  BakeHero,
  MoreBakes,
} from "~/components/BakePage";
import { Footer } from "~/components/Footer";
import { ShapeTrack } from "~/components/ShapeTrack";
import { site } from "~/content/site";

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => site.bakes.items.find((b) => b.slug === slug);

// One static page per bake in src/content/site.ts; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return site.bakes.items.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bake = find((await params).slug);
  if (!bake) return {};
  const title = `${bake.name} · ${site.brand.name}`;
  return {
    title,
    description: bake.summary,
    alternates: { canonical: `/bakes/${bake.slug}` },
    openGraph: { title, description: bake.summary, type: "website" },
  };
}

export default async function BakePage({ params }: Props) {
  const bake = find((await params).slug);
  if (!bake) notFound();
  return (
    <>
      <main id="main">
        <BakeHero bake={bake} />
        <BakeDetails bake={bake} />
        <BakeGallery bake={bake} />
        <MoreBakes bake={bake} />
        <ShapeTrack />
      </main>
      <Footer />
    </>
  );
}
