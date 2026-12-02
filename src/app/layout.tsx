import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/500.css";
import "@fontsource/hanken-grotesk/600.css";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import "@fontsource/instrument-serif/400-italic.css";
import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";
import { Cursor } from "~/components/Cursor";
import { FadeIn } from "~/components/FadeIn";
import { Nav } from "~/components/Nav";
import { Preloader, preloaderScript } from "~/components/Preloader";
import { ToneSwitch } from "~/components/ToneSwitch";
import { site } from "~/content/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.brand.url),
  title: site.brand.name,
  description: site.brand.description,
  openGraph: {
    title: site.brand.name,
    description: site.brand.description,
    url: site.brand.url,
    siteName: site.brand.name,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: site.brand.name,
    description: site.brand.description,
  },
};

export const viewport: Viewport = { themeColor: "#2a1810" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-tone="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preloaderScript }} />
      </head>
      <body>
        <Preloader />
        <Cursor />
        <Nav />
        {children}
        <ToneSwitch heroId="top" />
        <FadeIn />
      </body>
    </html>
  );
}
