---
name: Template 09
description: A neighbourhood bakery, baked before sunrise.
colors:
  crust: "#2a1810"
  flour: "#efeae1"
  ink: "#22150e"
  muted: "#6e5c4e"
  oven: "#e2571e"
  butter: "#f2cf63"
  cocoa: "#4b2a1d"
  pistachio: "#a9c48b"
  apricot: "#f0a35e"
  raspberry: "#c3364f"
  rye: "#8a5a35"
  night: "#1d2233"
typography:
  wordmark:
    fontFamily: "SVG outlines: Bricolage Grotesque 800 + 8 alternates"
    fontSize: "min(17rem, (100vw − 2 × gutter) / word width)"
  display:
    fontFamily: "Bricolage Grotesque Variable"
    fontSize: "clamp(2rem, 4.2vw, 3.4rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  accent:
    fontFamily: "Instrument Serif"
    fontStyle: italic
  body:
    fontFamily: "Hanken Grotesk"
    fontSize: "1rem"
    lineHeight: 1.55
  label:
    fontFamily: "DM Mono"
    fontSize: "0.75rem"
    letterSpacing: "0.08em"
    textTransform: uppercase
---

# Design System: Template 09

> Source of truth for values: the `@theme static` block in `src/styles/globals.css`. This file describes how to use them.

## Overview

**Creative North Star: "Still Warm"**

A bakery's day starts in the dark and ends in daylight. The page does the same: it opens on the dark crust of 4 am with the name glowing in changing letterforms, then turns light as you scroll into the shop. The products themselves carry the colour: each bake tints the section it sits in, and the shelf at the bottom becomes each loaf and pastry as you pass it.

**Key characteristics:**
- Dark crust hero that flips to a light flour ground at 35% of the hero's height.
- One wordmark whose letters keep changing typeface. It is the only place more than four faces appear.
- Product tints (butter, cocoa, pistachio) take over whole sections. The page itself stays neutral.
- A single accent, oven orange, for the stamp, the cursor and small marks.
- Placeholders are lit still lifes, so the page looks finished before photography arrives.

## Colours

- **Crust / flour / ink / muted**: the neutral ramp. Crust for dark grounds, flour for light, ink and muted for text on flour.
- **Oven**: the accent. Stamp disc, cursor, review stars, the order button's dot. Small areas only. As text on flour, mix it 72% with ink to meet AA.
- **Product tints** (butter, cocoa, pistachio, apricot, raspberry, rye): backgrounds for sections, tiles, shelf items and service chips. A tint gets light text if it's dark (`cocoa`, `rye`, `oven`, `raspberry`) and ink text if it's light (`src/lib/tones.ts`).
- **Night**: the newsletter sky only.

## Typography

- **Wordmark:** SVG outlines (see README). Letters 3, 5 and 6 morph by themselves; the rest change on hover.
- **Display:** Bricolage Grotesque, weight 500 for headings, 800 for the footer and tiles (condensed with `font-stretch: 75–80%`).
- **Accent:** Instrument Serif italic, for the last phrase of a heading and for names. Never a whole heading.
- **Body:** Hanken Grotesk 400/500/600.
- **Labels:** DM Mono uppercase, 0.75rem, wrapped in brackets for categories: `(bread)`.

## Layout

- Content width up to 84rem, with a side gutter of 2.5rem (1.25rem on phones).
- Featured bakes sit on a 12-column scrapbook grid with uneven offsets: two staggered columns on tablets, one column on phones.
- Sections breathe: 5–7rem vertical padding on desktop.
- Nav links sit on small translucent tiles that follow the page tone.

## Motion

All numbers live in `src/lib/motion.ts`. Principles:
- Scroll drives state (tone, tint, stamp, shelf, manifesto). Ambient motion is limited to the wordmark, the stamp ring, steam puffs and stars.
- Ease-out `cubic-bezier(.22,1,.36,1)` for arrivals, `cubic-bezier(.77,0,.18,1)` for big moves (preloader, slides).
- Every loop sleeps when off screen.
- Reduced motion: state still changes, instantly; nothing moves by itself.

## Imagery

One subject per photo, lit from one side, on a plain surface. The painted placeholders demonstrate this: a window light at the upper left and a soft shadow on a table.
