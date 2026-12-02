/**
 * Every word, number, link and image slot on the site lives in this file.
 * A new client edits this file and the colour block in src/styles/globals.css.
 *
 * Image slots: give `src` a path in /public (e.g. "/photos/sourdough.jpg") to show a
 * real photo. Leave it out and a lit placeholder of `art` is painted in code instead.
 *
 * Tones are colour names from the colour block in globals.css (without "--color-").
 */

export type Tone =
  | "crust"
  | "flour"
  | "ink"
  | "oven"
  | "butter"
  | "cocoa"
  | "pistachio"
  | "apricot"
  | "raspberry"
  | "rye"
  | "night";

export type Art =
  | "boule"
  | "baguette"
  | "croissant"
  | "cake"
  | "tart"
  | "bun"
  | "shelf"
  | "oven"
  | "bench";

export type ImageSlot = {
  /** Path to a real photo. Leave out to use the painted placeholder. */
  src?: string;
  alt: string;
  /** What the placeholder paints. */
  art: Art;
  /** Background colour of the placeholder scene. */
  backdrop: Tone;
};

export type Shape =
  "boule" | "baguette" | "croissant" | "cake" | "tart" | "bun";

export type Link = { label: string; href: string };

/** A featured bake. Each one gets its own page at /bakes/<slug>. */
export type Bake = {
  /** Lowercase words joined by hyphens; becomes the page address. */
  slug: string;
  name: string;
  category: string;
  price: string;
  /** Background colour of its section on the home page and its page. */
  tint: Tone;
  image: ImageSlot;
  /** One line under the name. */
  summary: string;
  description: string;
  facts: { label: string; value: string }[];
  ingredients: string;
  allergens: string;
  gallery: ImageSlot[];
};

export const site = {
  brand: {
    name: "VidaKai Bakery",
    short: "VidaKai",
    url: "https://vidakai-bakery.example",
    description:
      "VidaKai Bakery is a neighbourhood bakery and patisserie in Bristol: slow sourdough, laminated pastry and celebration cakes, baked before sunrise.",
    founded: 2014,
    city: "Bristol",
  },

  nav: {
    links: [
      { label: "bakes", href: "/#bakes" },
      { label: "services", href: "/#services" },
      { label: "about", href: "/#about" },
      { label: "visit", href: "#visit" },
    ] satisfies Link[],
    cta: { label: "order ahead", href: "#order" } satisfies Link,
    menuLabel: "Menu",
    skipLabel: "Skip to content",
  },

  preloader: {
    // Outline shapes drawn in order, then the logo mark fills.
    shapes: ["boule", "croissant", "baguette"] satisfies Shape[],
    tag: "baking since 2014",
  },

  hero: {
    introLeft: "Neighbourhood bakery & patisserie in Bristol",
    introRight: { before: "Baked before", accent: "sunrise" },
    wordmark: {
      // Changing the text? Run `pnpm glyphs` to rebuild the letter outlines.
      text: "vidakai",
      // Letters (counting from 1) that change typeface on their own.
      // The others change only while hovered.
      autoMorph: [3, 5, 6],
      // Colours a hovered letter can take.
      hoverTones: [
        "butter",
        "apricot",
        "pistachio",
        "raspberry",
        "oven",
        "flour",
      ] satisfies Tone[],
    },
    stockistsLabel: "Find our bread at",
    stockists: [
      "Harbour Coffee",
      "the corner larder",
      "MILL & MASON",
      "Fern Street Deli",
      "Ostro",
      "Little Kiln Café",
      "GREENGROCER No. 9",
      "the Long Table",
    ],
  },

  flash: {
    label: "A morning at the bakery",
    images: [
      {
        alt: "Loaves going into the deck oven before dawn",
        art: "oven",
        backdrop: "night",
      },
      {
        alt: "Dough resting on a floured bench",
        art: "bench",
        backdrop: "rye",
      },
      {
        alt: "The morning's bread on the shop shelves",
        art: "shelf",
        backdrop: "apricot",
      },
      {
        alt: "A tray of cardamom buns cooling",
        art: "bun",
        backdrop: "pistachio",
      },
    ] satisfies ImageSlot[],
  },

  bakes: {
    eyebrow: "today's bakes",
    headingBefore: "we bake",
    // The typewriter cycles these words; each takes the next colour in `wordTones`.
    words: ["loaves", "croissants", "cakes", "tarts", "buns"],
    wordTones: [
      "oven",
      "pistachio",
      "raspberry",
      "apricot",
      "rye",
    ] satisfies Tone[],
    headingAfter: "people queue",
    headingAccent: "around the block for.",
    // Text on the round stamp that follows the scroll. Ends with a separator so it loops.
    stamp: "fresh at 4 am · small batches · since 2014 · ",
    viewLabel: "see it",
    // Tints whose background is dark; the section's text turns light on these.
    darkTints: ["cocoa"] satisfies Tone[],
    items: [
      {
        slug: "country-sourdough",
        name: "Country sourdough",
        category: "bread",
        price: "£6.50",
        tint: "butter",
        image: {
          alt: "A round sourdough loaf with a deep ear",
          art: "boule",
          backdrop: "flour",
        },
        summary:
          "Our everyday loaf: crackling crust, open crumb, a gentle sour finish.",
        description:
          "Heritage wheat with a little wholemeal rye, a starter we have fed every day since 2014, and two days of slow cold fermentation. Baked dark on the stone deck so the crust shatters and the crumb stays glossy and open. It keeps well and makes the best toast you will have this week.",
        facts: [
          { label: "weight", value: "900 g" },
          { label: "fermentation", value: "48 hours" },
          { label: "keeps", value: "4 days, cut side down" },
          { label: "baked", value: "every morning" },
        ],
        ingredients:
          "Wheat flour (heritage blend), water, wholemeal rye flour, sea salt, natural sourdough starter.",
        allergens:
          "Contains wheat and rye (gluten). Baked in a kitchen that handles nuts, sesame, milk and eggs.",
        gallery: [
          {
            alt: "The open crumb of a sliced sourdough",
            art: "bench",
            backdrop: "rye",
          },
          {
            alt: "Sourdough loaves on the morning shelf",
            art: "shelf",
            backdrop: "butter",
          },
        ],
      },
      {
        slug: "butter-croissant",
        name: "Butter croissant",
        category: "pastry",
        price: "£3.20",
        tint: "butter",
        image: {
          alt: "A glossy croissant on a plate",
          art: "croissant",
          backdrop: "apricot",
        },
        summary: "Three days, 81 layers and one farm's cultured butter.",
        description:
          "We laminate by hand at 14 °C, fold three times and rest the dough overnight between each turn. The result is a honeycomb inside, a shell that flakes onto your shirt, and a deep caramel colour from a long bake. Best before noon, still better than most at four.",
        facts: [
          { label: "layers", value: "81" },
          { label: "butter", value: "82% fat, cultured" },
          { label: "making", value: "3 days" },
          { label: "best", value: "same day" },
        ],
        ingredients:
          "Wheat flour, cultured butter (milk), water, sugar, whole milk, fresh yeast, sea salt, egg wash.",
        allergens: "Contains wheat (gluten), milk and egg.",
        gallery: [
          {
            alt: "Croissant dough being rolled",
            art: "bench",
            backdrop: "apricot",
          },
          {
            alt: "A tray of croissants out of the oven",
            art: "oven",
            backdrop: "night",
          },
        ],
      },
      {
        slug: "morning-baguette",
        name: "Morning baguette",
        category: "bread",
        price: "£3.40",
        tint: "cocoa",
        image: {
          alt: "A baguette with open scores",
          art: "baguette",
          backdrop: "rye",
        },
        summary: "Thin, crisp, and out of the oven three times a day.",
        description:
          "A long, slow poolish gives this baguette its creamy crumb and sweet, nutty crust. We shape every one by hand and score five cuts so it opens evenly in the steam. Buy it warm, tear the end off on the walk home; we will not tell.",
        facts: [
          { label: "length", value: "60 cm" },
          { label: "poolish", value: "16 hours" },
          { label: "batches", value: "7 am, 10 am, 1 pm" },
          { label: "keeps", value: "the day" },
        ],
        ingredients: "Wheat flour (T65), water, sea salt, fresh yeast.",
        allergens: "Contains wheat (gluten).",
        gallery: [
          { alt: "Baguettes cooling in a rack", art: "shelf", backdrop: "rye" },
          { alt: "The baking deck at dawn", art: "oven", backdrop: "night" },
        ],
      },
      {
        slug: "cardamom-knot",
        name: "Cardamom knot",
        category: "pastry",
        price: "£3.60",
        tint: "cocoa",
        image: {
          alt: "A cardamom bun dusted with pearl sugar",
          art: "bun",
          backdrop: "butter",
        },
        summary: "Soft, sticky and loud with freshly ground cardamom.",
        description:
          "A rich brioche-style dough rolled with brown butter, sugar and cardamom we grind ourselves each morning, then twisted into a knot and finished with syrup and pearl sugar. These sell out first on Saturdays, so order ahead if you are coming after ten.",
        facts: [
          { label: "spice", value: "green cardamom, ground daily" },
          { label: "glaze", value: "light syrup, pearl sugar" },
          { label: "sells out", value: "by 11 am at weekends" },
          { label: "best", value: "warm, same day" },
        ],
        ingredients:
          "Wheat flour, butter (milk), whole milk, sugar, eggs, cardamom, fresh yeast, sea salt, pearl sugar.",
        allergens: "Contains wheat (gluten), milk and egg.",
        gallery: [
          {
            alt: "Knots proving on a floured tray",
            art: "bench",
            backdrop: "cocoa",
          },
          {
            alt: "A cardamom knot pulled apart",
            art: "bun",
            backdrop: "apricot",
          },
        ],
      },
      {
        slug: "lemon-tart",
        name: "Lemon tart",
        category: "patisserie",
        price: "£4.80",
        tint: "pistachio",
        image: {
          alt: "A lemon tart with a shiny top",
          art: "tart",
          backdrop: "raspberry",
        },
        summary: "Sharp, silky curd in a sweet butter crust.",
        description:
          "Unwaxed lemons, zest and juice, cooked gently into a curd that sets just firm enough to slice. The pastry is blind-baked until golden so it stays crisp, and we glaze the top just before the tart goes into the cabinet. Also made whole, for eight, with a day's notice.",
        facts: [
          { label: "size", value: "individual, or whole for 8" },
          { label: "whole tart", value: "£32, one day's notice" },
          { label: "keeps", value: "2 days, chilled" },
          { label: "serve", value: "cool, not cold" },
        ],
        ingredients:
          "Lemons, eggs, sugar, butter (milk), wheat flour, ground almonds, icing sugar, sea salt.",
        allergens: "Contains wheat (gluten), egg, milk and almonds (nuts).",
        gallery: [
          { alt: "A slice of lemon tart", art: "tart", backdrop: "pistachio" },
          {
            alt: "Tart cases cooling on the bench",
            art: "bench",
            backdrop: "raspberry",
          },
        ],
      },
      {
        slug: "brown-butter-cake",
        name: "Brown butter cake",
        category: "cakes",
        price: "from £38",
        tint: "pistachio",
        image: {
          alt: "A layer cake topped with a raspberry",
          art: "cake",
          backdrop: "pistachio",
        },
        summary:
          "Our celebration cake: nutty sponge, vanilla cream, fresh raspberries.",
        description:
          "Three layers of brown butter sponge, a light vanilla cream and raspberries from the market, finished semi-naked so you can see what you are getting. It is the cake most people order for birthdays, and the one we make for our own.",
        facts: [
          { label: "6 inch", value: "serves 8–10, £38" },
          { label: "8 inch", value: "serves 14–18, £56" },
          { label: "notice", value: "2 weeks" },
          { label: "message", value: "free, piped by hand" },
        ],
        ingredients:
          "Butter (milk), sugar, eggs, wheat flour, double cream (milk), raspberries, vanilla, baking powder, sea salt.",
        allergens: "Contains wheat (gluten), milk and egg.",
        gallery: [
          { alt: "A slice of layer cake", art: "cake", backdrop: "raspberry" },
          {
            alt: "Cake layers on the bench",
            art: "bench",
            backdrop: "pistachio",
          },
        ],
      },
      {
        slug: "fig-walnut-loaf",
        name: "Fig & walnut loaf",
        category: "bread",
        price: "£7.20",
        tint: "pistachio",
        image: {
          alt: "A dark fig and walnut loaf",
          art: "boule",
          backdrop: "cocoa",
        },
        summary: "Dark rye, soft figs and toasted walnuts. Made for cheese.",
        description:
          "Our sourdough dough with more rye, folded with dried figs soaked in tea and walnuts we toast in the oven before the bread goes in. Dense, sweet and earthy, it is the loaf restaurants order for their cheese boards. Slice thin.",
        facts: [
          { label: "weight", value: "800 g" },
          { label: "fruit & nuts", value: "30% of the dough" },
          { label: "keeps", value: "6 days" },
          { label: "baked", value: "Thursday to Sunday" },
        ],
        ingredients:
          "Wheat flour, rye flour, water, dried figs, walnuts, black tea, sea salt, natural sourdough starter.",
        allergens: "Contains wheat and rye (gluten) and walnuts (nuts).",
        gallery: [
          {
            alt: "Sliced fig and walnut loaf",
            art: "bench",
            backdrop: "cocoa",
          },
          { alt: "Dark loaves on the shelf", art: "shelf", backdrop: "rye" },
        ],
      },
    ] satisfies Bake[],
    more: { label: "see the full menu", href: "#order" } satisfies Link,
  },

  // Labels on each bake's own page (/bakes/<slug>).
  bakePage: {
    back: "all bakes",
    backHref: "/#bakes",
    priceLabel: "price",
    detailsEyebrow: "the details",
    ingredientsLabel: "ingredients",
    allergensLabel: "allergens",
    order: { label: "order ahead", href: "#order" } satisfies Link,
    galleryLabel: "from the bakery",
    moreEyebrow: "also from the oven",
    moreHeadingBefore: "while you're",
    moreHeadingAccent: "here.",
    // How many other bakes to suggest.
    moreCount: 3,
    previous: "previous",
    next: "next",
  },

  services: {
    eyebrow: "what we do",
    headingBefore: "bread, cakes and everything",
    headingAccent: "in between.",
    items: [
      {
        title: "Wholesale",
        tone: "rye",
        detail:
          "Daily bread for cafés · Restaurant rolls · Pastry trays · Delivery before 7 am",
      },
      {
        title: "Celebration cakes",
        tone: "raspberry",
        detail: "Birthdays · Weddings · Tasting sessions · Two weeks' notice",
      },
      {
        title: "Bread subscription",
        tone: "butter",
        detail: "One loaf a week · Pick up or delivery · Pause any time",
      },
      {
        title: "Baking classes",
        tone: "pistachio",
        detail:
          "Sourdough basics · Croissant weekend · Kids' Saturday · Gift vouchers",
      },
      {
        title: "Catering",
        tone: "apricot",
        detail: "Office breakfasts · Platters · Events up to 200",
      },
      {
        title: "Market stall",
        tone: "cocoa",
        detail: "Saturdays at the harbourside · Bread, buns and coffee",
      },
    ] satisfies { title: string; tone: Tone; detail: string }[],
    cta: { label: "ask about wholesale", href: "#visit" } satisfies Link,
  },

  about: {
    eyebrow: "about us",
    // The heading reads: [before] [image 1] [middle] [image 2] [after]
    heading: {
      before: "we bake",
      middle: "slowly, and",
      after: "by hand.",
      images: [
        { alt: "Hands shaping dough", art: "bench", backdrop: "rye" },
        { alt: "A loaf fresh from the oven", art: "boule", backdrop: "butter" },
      ] satisfies ImageSlot[],
    },
    body: "Kai opened the bakery in 2014 with one deck oven and a starter older than the building. Today eleven bakers work through the night so the shop opens at seven with bread still warm. We buy flour from a mill ten miles away and butter from one farm.",
    image: {
      alt: "The bakery counter in the morning",
      art: "shelf",
      backdrop: "apricot",
    } satisfies ImageSlot,
    link: { label: "meet the bakers", href: "#visit" } satisfies Link,
    signature: "Kai, head baker",
  },

  rules: {
    eyebrow: "how we bake",
    headingBefore: "four things we",
    headingAccent: "never rush.",
    // Each tile opens like a book when hovered, clicked or selected with the keyboard.
    tiles: [
      {
        title: "Flour",
        subtitle: "milled ten miles away",
        body: "Heritage wheat and rye from a stone mill in the Mendips. We visit after every harvest and taste the flour before we buy it.",
        tone: "rye",
      },
      {
        title: "Time",
        subtitle: "the 48-hour dough",
        body: "Sourdough rests for two days in the cold. It is slower and harder to schedule, and it is why the crumb is open and the crust crackles.",
        tone: "cocoa",
      },
      {
        title: "Fire",
        subtitle: "250 °C and steam",
        body: "One stone deck oven, loaded by hand from 3 am. Steam for the first twelve minutes, then a dry finish for a dark, blistered crust.",
        tone: "oven",
      },
      {
        title: "Butter",
        subtitle: "82% fat, one farm",
        body: "Our croissants take three days and 81 layers. We only use cultured butter from a single dairy, folded in by hand at 14 °C.",
        tone: "butter",
      },
    ] satisfies { title: string; subtitle: string; body: string; tone: Tone }[],
    cta: { label: "book a class", href: "#services" } satisfies Link,
  },

  manifesto: {
    eyebrow: "what we believe",
    place: "Bristol",
    headingBefore: "slow dough,",
    headingAccent: "early starts",
    // Lights up word by word as you scroll.
    body: "Good bread is not complicated. It is flour, water, salt and time, and most of the craft is knowing when to wait. We would rather sell out by noon than bake a loaf we would not eat ourselves. Everything left at closing goes to the shelter on Mill Lane.",
    columns: [
      {
        title: "the counter",
        text: "Open Tuesday to Sunday from 7 am. Bread comes out of the oven in three batches, so there is always something warm.",
      },
      {
        title: "the kitchen",
        text: "Eleven bakers, two shifts and one rule: if it is not ready, it waits. That includes the cakes and the people waiting for them.",
      },
    ],
  },

  order: {
    eyebrow: "order ahead",
    headingBefore: "hungry",
    headingAccent: "yet?",
    body: "Order by 8 pm and pick up from 7 am the next morning. Cakes need two weeks' notice.",
    hintMouse: "hover to move",
    hintTouch: "drag to move",
    button: { label: "order", href: "#visit" } satisfies Link,
    // The shapes along the shelf, in order. The moving shape becomes each one.
    items: [
      { label: "sourdough", shape: "boule", tone: "rye" },
      { label: "baguettes", shape: "baguette", tone: "butter" },
      { label: "pastry", shape: "croissant", tone: "apricot" },
      { label: "cakes", shape: "cake", tone: "raspberry" },
      { label: "tarts", shape: "tart", tone: "pistachio" },
      { label: "buns", shape: "bun", tone: "cocoa" },
    ] satisfies { label: string; shape: Shape; tone: Tone }[],
  },

  newsletter: {
    eyebrow: "oven notes",
    heading: "fresh out of the oven",
    body: "One short email a week: what is baking, what is new, and when the cardamom knots sell out.",
    label: "Email address",
    placeholder: "you@example.com",
    button: "subscribe",
    success: "You're on the list. See you at the counter.",
    error: "Please enter a valid email address.",
  },

  reviews: {
    eyebrow: "overheard at the counter",
    previous: "Previous review",
    next: "Next review",
    readMore: "read more",
    readLess: "read less",
    items: [
      {
        quote:
          "The sourdough is the best I have had outside of Paris, and the croissants are better. We changed our café's whole bread order after one tasting.",
        name: "Amira Doyle",
        role: "Owner, Harbour Coffee",
        rating: 5,
        image: {
          alt: "Croissants on a café counter",
          art: "croissant",
          backdrop: "butter",
        },
      },
      {
        quote:
          "They made our wedding cake in three weeks and it was the thing everyone talked about. The tasting session alone was worth it.",
        name: "Tom & Priya Hale",
        role: "Wedding, June",
        rating: 5,
        image: {
          alt: "A tall celebration cake",
          art: "cake",
          backdrop: "raspberry",
        },
      },
      {
        quote:
          "I took the croissant weekend thinking I could bake. I could not. I can now. Kai is a patient teacher and very funny about butter.",
        name: "Lena Marsh",
        role: "Class student",
        rating: 5,
        image: {
          alt: "Pastry dough on a bench",
          art: "bench",
          backdrop: "pistachio",
        },
      },
      {
        quote:
          "Saturday is not Saturday without a cardamom knot from the market stall.",
        name: "Joe Okafor",
        role: "Regular since 2016",
        rating: 5,
        image: { alt: "A cardamom knot", art: "bun", backdrop: "apricot" },
      },
    ] satisfies {
      quote: string;
      name: string;
      role: string;
      rating: number;
      image: ImageSlot;
    }[],
  },

  footer: {
    // Each word becomes a physics body that falls once you scroll past it.
    // Words in `accentWords` are set in the italic accent face.
    falling: "every loaf we bake starts two days early and is gone by noon",
    accentWords: ["two", "days", "noon"],
    cta: { label: "order ahead", href: "#order" } satisfies Link,
    links: [
      { label: "bakes", href: "/#bakes" },
      { label: "services", href: "/#services" },
      { label: "about", href: "/#about" },
      { label: "classes", href: "/#services" },
      { label: "newsletter", href: "/#newsletter" },
      { label: "visit", href: "#visit" },
    ] satisfies Link[],
    visit: {
      label: "visit",
      lines: ["VidaKai Bakery", "21 Quarry Street", "Bristol BS1 4XX"],
      hours: "Tue–Sun · 7:00–15:00",
    },
    contact: {
      label: "say hello",
      phone: "+44 117 496 0000",
      email: "hello@vidakai-bakery.example",
    },
    social: {
      label: "@vidakaibakery",
      href: "https://instagram.com/",
      images: [
        { alt: "Sourdough loaves", art: "boule", backdrop: "rye" },
        { alt: "Croissant close-up", art: "croissant", backdrop: "apricot" },
        { alt: "Lemon tart slice", art: "tart", backdrop: "pistachio" },
        { alt: "The oven at night", art: "oven", backdrop: "night" },
      ] satisfies ImageSlot[],
    },
    bigWord: "still warm.",
    legal: `© ${new Date().getFullYear()} VidaKai Bakery. All rights reserved.`,
    legalLinks: [
      { label: "Privacy", href: "#" },
      { label: "Allergens", href: "#" },
    ] satisfies Link[],
    backToTop: "Back to top",
  },
};

export type Site = typeof site;
