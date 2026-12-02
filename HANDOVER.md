# Handover: Template 09 ("Still Warm")

The template ships with a fictional business, **VidaKai Bakery** in Bristol, so every section has believable content. Everything client-specific is a placeholder. Work through this list before a site built from it goes live.

**Best for:** bakeries, patisseries, cafés, chocolatiers, ice-cream shops, and other small makers with a handful of products that have recognisable shapes (the order shelf turns into each one).
**Less suited to:** businesses with no physical products, or ones that need many pages. This is a one-page site.

---

## 1. Must do before launch

### Identity and contact (`src/content/site.ts`)
- [ ] `brand.name`, `brand.short`, `brand.description`, `brand.founded`, `brand.city`.
- [ ] `brand.url`: currently `https://vidakai-bakery.example`. Used for canonical links, the sitemap and robots.
- [ ] `footer.visit`: address lines and opening hours.
- [ ] `footer.contact`: phone and email. The phone number is from the UK range reserved for drama (0117 496 0xxx), and the email uses a `.example` domain.
- [ ] `footer.social`: Instagram handle and link (currently the Instagram home page).
- [ ] `footer.legalLinks`: Privacy and Allergens point to `#`. Add the real pages or remove them.
- [ ] Replace `src/app/icon.svg` with the client's icon.

### Wordmark
- [ ] `hero.wordmark.text`, then run `pnpm glyphs` and commit the new `src/content/glyphs.json`.
- [ ] Check every letter on the live page: hover each one and watch the auto letters cycle. If an alternate is hard to read, drop that typeface from `scripts/build-glyphs.mjs` and rebuild.
- [ ] Replace the logo mark (`mark` in `src/content/shapes.ts`) with the client's own. It's used in the nav, the preloader and the footer.

### Photos (all still painted placeholders)
Each slot is `{ src?, alt, art, backdrop }` in `site.ts`. Add `src: "/photos/name.jpg"` (file in `public/photos/`) to switch a slot to a real photo, and rewrite `alt` to describe it.

| Where | Count | Shape to shoot |
|---|---|---|
| `flash.images` (full-width cuts) | 4 | landscape, at least 2400 × 1350 |
| `bakes.items[].image` | 7 | slots 1, 4, 7 at 4:3 · slots 2, 3, 6 at 4:5 · slot 5 square (also the 4:5 hero of each bake's page, so keep the subject centred) |
| `bakes.items[].gallery` (bake pages) | 2 per bake, 14 in all | first 4:3, second 4:5 (shown 15% larger for the parallax) |
| `about.heading.images` (between words) | 2 | small landscape crops, 2:1 |
| `about.image` | 1 | 4:3 (it's shown 15% larger for the parallax, so leave margin) |
| `reviews.items[].image` | 4 | portrait 4:5 |
| `footer.social.images` | 4 | square |

- [ ] Photos with one clear subject on a plain background suit the layout best. The placeholders show the intended framing.
- [ ] Remote images need their host in `images.remotePatterns` in `next.config.js`.

### Real figures and copy
- [ ] **Prices** in `bakes.items[].price` are invented.
- [ ] **Bake pages:** every bake's `summary`, `description`, `facts`, `ingredients` and `allergens` are invented. **Allergens must come from the client's own recipes**; never publish the sample lists. Each `slug` becomes the page address (`/bakes/<slug>`): lowercase words joined by hyphens, and change it before launch, not after.
- [ ] Adding or removing a bake: edit `bakes.items`. The home grid has seven slots with set offsets (`.spot-1` to `.spot-7` in `globals.css`); with more or fewer bakes, adjust those rules.
- [ ] **"Since 2014"**, **"eleven bakers"**, **"81 layers"**, **"250 °C"**, **"48-hour dough"**, **"ten miles away"** and similar facts in `about`, `rules`, `manifesto` and the stamp text are invented. Replace each with the client's real numbers or remove it.
- [ ] **Stockists** (`hero.stockists`) are invented names. Use real stockists with their permission, or remove the marquee.
- [ ] **Reviews** are invented. Replace them with real ones quoted with permission, or delete the section from `src/app/page.tsx`.
- [ ] **Services** (`services.items`): keep only what the client actually offers.
- [ ] **Order shelf** (`order.items`): labels and shapes. `order.button.href` goes to the footer; point it to a real ordering page if there is one.

### Newsletter
- [ ] The form validates the address and shows a thank-you, but **sends nothing**. Connect a provider (Mailchimp, Buttondown, ConvertKit…) in `src/components/Newsletter.tsx` where the comment says so.

---

## 2. Should do

- [ ] **Colours:** the block at the top of `src/styles/globals.css`. Keep hex values (the placeholders and confetti read them). Update `src/lib/tones.ts` if a new colour is light.
- [ ] **Fonts:** Bricolage Grotesque (display), Hanken Grotesk (text), Instrument Serif italic (accents), DM Mono (labels), imported in `src/app/layout.tsx`.
- [ ] Update `DESIGN.md` and `PRODUCT.md` so they describe the client, not VidaKai.
- [ ] Run `pnpm check`, `pnpm test` and `pnpm build` before deploying.
- [ ] Run Lighthouse on the deployed site once real photos are in.

## 3. Optional

- [ ] Social preview images (`opengraph-image`) for link previews.
- [ ] Structured data (JSON-LD `Bakery` with opening hours) and a Google Business Profile.
- [ ] A menu page or online ordering.
- [ ] Mark this repository as a GitHub template (Settings → General → Template repository).
