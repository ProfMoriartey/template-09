# Template 09: "Still Warm"

A one-page website template for a neighbourhood bakery, shown as the fictional **VidaKai Bakery** in Bristol. The hero wordmark changes typeface letter by letter, the page turns from dark to light as you scroll, each featured bake tints its section, a round stamp swings down the page beside the bakes, and a shape travels along a shelf, becoming each product it reaches.

Start with **[HANDOVER.md](HANDOVER.md)**. It lists everything a client has to supply or change before a site goes live.

## What's in it

- **Home page, twelve blocks:** preloader · hero · image flash · today's bakes · services · about · how we bake · manifesto · order shelf · newsletter · reviews · footer
- **A page for every bake** (`/bakes/<slug>`): hero with price sticker · details on the bake's own colour · parallax gallery · more bakes with the swinging stamp and previous / next · order shelf · footer
- **Placeholders that look like photos:** every image slot paints a lit still life in code until a real photo is supplied
- **SEO:** metadata per page, sitemap with every bake, robots, icon
- Phones, keyboard, screen readers and reduced motion are all handled (see [Accessibility](#accessibility))

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Matter.js (footer physics only). Animation is plain Web Animations, `requestAnimationFrame`, `IntersectionObserver` and CSS transitions. Native scrolling, no animation library, no WebGL. Fonts are self-hosted from `@fontsource`.

## Run locally

```bash
pnpm install
pnpm dev
```

```bash
pnpm check     # lint and types
pnpm test      # morph engine tests
pnpm build     # production build
```

## Where things live

| What | File |
|---|---|
| Every word, number, link and image slot | `src/content/site.ts` |
| Bakes and their pages (description, facts, ingredients, allergens, gallery) | `bakes.items` in `src/content/site.ts`; page labels in `bakePage` |
| Colours and fonts (one block) | `src/styles/globals.css`, the `@theme static` block at the top |
| Line art: shelf shapes, logo mark, stamp figure, bird | `src/content/shapes.ts` |
| Hero letter outlines (built from fonts) | `src/content/glyphs.json`, built by `pnpm glyphs` |
| Timings and distances for every effect | `src/lib/motion.ts` |
| Which colours need dark text on top | `src/lib/tones.ts` |
| Design rules | `DESIGN.md` |
| Audience, voice and brand rules | `PRODUCT.md` |

## Re-theming for a client

1. **Colours.** Edit the `@theme static` block at the top of `src/styles/globals.css`. Keep the names, change the hex values. Colours must be hex, because the painted placeholders and the confetti read them from JavaScript. If you add a colour, add its name to the `Tone` type in `src/content/site.ts`. If it is light enough to need dark text, add it to `src/lib/tones.ts`.
2. **Words and images.** Everything is in `src/content/site.ts`. Each image slot looks like `{ src?, alt, art, backdrop }`: give `src` a path in `/public` for a real photo, or leave it out to keep the painted placeholder.
3. **The wordmark.** Change `hero.wordmark.text`, then run `pnpm glyphs`. The script reads the text, pulls each letter from the base face and eight alternate faces, fits them to the same slot and writes `src/content/glyphs.json`. To use other typefaces, install them from `@fontsource` and edit the list at the top of `scripts/build-glyphs.mjs`.
4. **Products on the shelf.** `order.items` in `site.ts` picks shapes from `src/content/shapes.ts`. Each shape is one closed SVG path in a 120 × 76 box sitting on its bottom edge, so a florist could swap loaves for vases without touching any code.
5. **Fonts.** Imported in `src/app/layout.tsx`, named in the `--font-*` variables in the same `@theme` block.

## Sections and how each effect works

All scroll-driven effects share one scheduler (`src/lib/frame.ts`). It runs every subscriber once per animation frame, so scrolling never does layout work twice.

### Preloader (`Preloader.tsx`)
Plays once per browser session and never under reduced motion. A tiny inline script in `<head>` decides before first paint, so there is no flash. Three bake outlines draw themselves (`pathLength = 1` plus an animated `stroke-dashoffset`, 230 ms each, 130 ms apart) and pop away. The logo draws and fills, then the panel slides up in 620 ms. A 5 s failsafe always releases the page.

### Hero: letters that change typeface (`MorphWordmark.tsx`, `lib/morph.ts`)
Every letter is an SVG outline, not text; the real name sits in a visually hidden span for screen readers. Each letter has nine outlines: the base face plus eight alternates.

- **Auto letters** (`autoMorph`, default 3, 5 and 6) morph on their own. Every 520–840 ms one of them morphs to another alternate over 620 ms (ease-in-out cubic). The morph engine splits each outline into contours and flattens curves. It resamples each contour at one point per 9 units (24–220 points), makes them wind the same way, sorts them by area and pairs them. A contour without a partner grows from its partner's centre. Finally it rotates the target's start point to the offset with the least travel, so shapes don't twist. The loop pauses when the hero is off screen or the tab is hidden.
- **Hover letters** switch instantly to a random alternate in a random colour every 170 ms while the pointer is on them, and reset when it leaves. A tap runs them for 1.6 s.
- Letters rise in on load (900 ms, staggered 60 ms).

### Hero: dark to light (`ToneSwitch.tsx`)
While `scrollY` is under 35% of the hero's height, `<html data-tone="dark">`; past that, `light`. Every page colour reads `--bg` and `--fg`, so this one attribute flips the page, the nav tiles and the text, with a 0.4 s transition. Transitions switch on one frame after load, so the first paint doesn't animate.

### Hero extras
- **"Baked before sunrise"** (`StretchText.tsx`): on hover or tap, each letter stretches down (scaleY 2.2–4.4, a random delay of up to 0.35 s) and springs back with an overshoot curve, while a sparrow hops across the screen (6 hops on desktop, 4 on phones).
- **Stockists** run in a marquee (`Marquee.tsx`): the group repeats until it covers the screen, then slides left by exactly one group width, forever, at 50 px/s. Copies are `inert` and `aria-hidden`.

### Image flash (`ImageFlash.tsx`)
Hard cuts to the next image every 2 s, only while on screen and the tab is visible.

### Today's bakes (`Bakes.tsx`, `BakeCard.tsx`, `SwingStamp.tsx`)
- **Tint per card:** each frame finds the last card whose top is above 60% of the viewport and sets the section background to that card's `tint` (0.8 s transition). Tints listed in `darkTints` turn the section's text light.
- **The swinging stamp:** an overlay covers the section, and inside it the stamp is `position: sticky; top: 35vh` (10 rem wide, 8 on tablet, 6 on phone). Scroll progress through the section is `e = (vh − top) / (height + vh)`. The stamp moves to `sin(9e) × 0.6 × its width` (about ±96 px) and the wheat figure turns to `420e − 20` degrees. Each frame eases 15% of the way there. The ring text is an SVG `textPath` from `bakes.stamp`.
- **Typewriter:** erases at 60 ms a letter, types at 90 ms, holds for 1.8 s, and gives each word its own colour. Screen readers get the full sentence once.
- **Card hover:** the arrow shoots out and comes back in 650 ms. Each card opens the bake's own page.
- Cards sit on a 12-column grid with uneven offsets. On tablets they form two staggered columns, on phones one.

### Services (`Services.tsx`)
A draggable marquee at 40 px/s. Dragging scrubs the animation; a drag of more than 5 px cancels the click.

### About (`About.tsx`)
The photos between the heading's words grow from zero width (900 ms, starting 280 ms after the heading appears, 480 ms apart). The large photo has a parallax: scaled 1.15, moving from +6% to −6% as it crosses the screen. The signature draws as it rises through the lower 45% of the screen.

### How we bake (`Shelf.tsx`)
Four tiles like book spines. Hover (mouse only), click, or press Enter or Space to open one; the others close. Each is a real `<button aria-expanded>`. On phones they stack as bars.

### Manifesto (`Manifesto.tsx`)
Words light up as you scroll: progress `(0.85·vh − top) / (height + 0.35·vh)` decides how many words are at full opacity. The rest sit at 0.18.

### Order shelf: the travelling shape (`ShapeTrack.tsx`)
1. Each outline on the shelf is sampled at 120 points with `getPointAtLength`, starting from its topmost point so morphs never spin.
2. **From scroll:** the shape crosses the whole shelf while the shelf rises from 90% to 30% of the screen. **From the pointer or a finger:** it follows the pointer's x; scrolling hands control back. Either way it eases 12% of the remaining distance per frame.
3. **Shape and colour:** between two outlines it only morphs in the middle fifth of the gap (smoothstep), so it holds each product's form most of the way. The fill colour blends with the same weight.
4. **Highlight:** when its centre is within 0.3 × an outline's width of that outline, the outline fills with its colour and its label appears.
5. **Squash:** horizontal speed skews it (at most 12°). Arriving at an item kicks a spring (`m += −0.15s − 0.18m`), which gives a small jelly bounce. A sparrow hops across the third item, at most once every 8 s.
6. The loop runs only while the shelf is on screen.

### Newsletter (`Newsletter.tsx`)
A 4 am sky with 14 twinkling stars and two shooting stars. The form validates the address and shows confetti on success. **It does not send anything yet:** connect a provider where the comment says so.

### Reviews (`Reviews.tsx`)
One review at a time. It loops by showing a copy of the first review after the last, and autoplays every 6 s, pausing while hovered or focused. Swiping locks to the horizontal axis and changes review past 15% of the width or 0.35 px/ms. On phones the height follows the current review.

### Footer: falling words (`FallingWords.tsx`)
The sentence holds still so it can be read. When its top passes 30% of the screen, or you rest at the bottom of the page for 2.5 s, Matter.js loads (only then) and each word becomes a body. Words fall with gravity 1.4, released 24 ms apart, bottom line first, and pile on the divider and the button. You can drag them. Scrolling away removes the simulation and puts the sentence back.

### Bake pages (`src/app/bakes/[slug]/page.tsx`, `BakePage.tsx`)
One static page per entry in `bakes.items`, built at deploy time (`generateStaticParams`); any other address is a 404. Each page has its own title, description and canonical link, and is listed in the sitemap. Home cards link here with client-side navigation.
- **Hero:** dark like the home hero (`id="top"`), so the same tone switch flips the page light as you scroll. The bake's name is the `h1`; its last word stretches on hover with the bird run (`StretchText as="h1"`). A rotated price sticker sits on the photo.
- **Details:** the band takes the bake's `tint`; dark tints switch the text to light (`src/lib/tones.ts`). Description, a facts list (`<dl>`), ingredients and allergens.
- **Gallery:** the two `gallery` images, offset, each with the same parallax as the about photo (`Parallax.tsx`).
- **More bakes:** the next `bakePage.moreCount` bakes on a small scrapbook, with the swinging stamp (`SwingStamp.tsx`, shared with the home page), then previous / next links that wrap around.
- **Order shelf and footer** as on the home page, so "order ahead" and "visit" work from every page.

The layout stays mounted between pages, so the tone switch and the fade-ins re-run on every route change.

### Small details
- **Cursor** (`Cursor.tsx`): a dot that blends with what is under it and swells over anything clickable. Mouse only.
- **Confetti** (`lib/confetti.ts`): a Canvas 2D burst on the nav's order button and the newsletter. The canvas exists only while pieces are flying.
- **Fade-in** (`FadeIn.tsx`): elements marked `data-fade` that start below the fold rise 1.5 rem as they reach 92% of the screen, up to five at a time.
- **Back to top** appears after one screen of scrolling.

### Painted placeholders (`Slot.tsx`, `lib/paint.ts`)
Each slot paints a small still life on Canvas 2D: a wall and table in the slot's backdrop colour, a window light at the upper left, a soft contact shadow and a longer cast shadow. Each object gets a broad highlight toward the light, a core shadow on the far side, a darker bottom edge, and texture: crust specks, flour, open scores, sugar, laminated creases. Kinds: `boule`, `baguette`, `croissant`, `cake`, `tart`, `bun`, and the scenes `shelf`, `oven` and `bench`. A canvas paints when it first comes near the screen, repaints only if resized while visible, and frees its bitmap on unmount. The same seed gives the same painting every time.

## Accessibility

- All text is real HTML. The wordmark, typewriter and stretched letters have screen-reader text, and their animated copies are hidden from assistive tech.
- Under `prefers-reduced-motion`: no preloader, letter morphs, stamp swing, marquee motion (rows scroll instead), falling words or ambient sky. The tone flip, tints and shelf highlight still change, instantly.
- Keyboard: skip link, visible focus, real buttons for tiles, reviews and menu. Escape closes the phone menu.
- Small orange labels are darkened to meet AA contrast on the light ground.

## Notes for developers

- React's dev-mode double mount is safe. Every effect cleans up its listeners, timers, animations, observers, canvases and the physics world. Checked with `next dev`: one marquee animation each, no warnings.
- The theme block is `@theme static` so Tailwind keeps every colour variable, including ones only referenced from content or JavaScript.
