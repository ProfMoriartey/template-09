import Link from "next/link";
import { site } from "~/content/site";

export default function NotFound() {
  return (
    <main id="main" className="not-found gutter">
      <p className="eyebrow">404</p>
      <h1 className="h2">
        This page sold out <em className="accent">early.</em>
      </h1>
      <p>
        <Link className="text-link" href="/">
          Back to {site.brand.short}
        </Link>
      </p>
    </main>
  );
}
