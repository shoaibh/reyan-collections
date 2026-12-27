# Liquid glass redesign and festival themes

Branch `design-update`. The PR stays unmerged until v1 is live and tested.

## Why

The v1 storefront looks generic. The owner reviewed three rounds of mockups and chose "Liquid glass": moving colour behind frosted glass, very large type, big product cutouts. Festivals must be able to change colours, banners and featured products from the admin, without a developer.

## Goals

- First screen: one product at a time, one giant word, price and "Add to cart" always visible.
- Uncluttered: hero, trust strip, categories, favourites, why us, footer.
- A festival switches on and off by date, and can be previewed by a signed-in admin first.
- Smooth on budget Android phones.

## Non-goals

- Pricing, checkout, payment, order and stock logic do not change.
- Existing Homepage fields keep working, so no content has to be re-entered.

## Approaches considered

1. **Festivals as a collection, resolved on each request (chosen).** Many festivals can be prepared in advance. Pages are already dynamic, so start and end dates need no scheduled job.
2. Fields on the Homepage global. Simpler, but holds one festival at a time and gets overwritten.
3. Payload scheduled publishing. Needs the job runner to be healthy at midnight for the shop to look right.

## Look

- Fonts: Syne 800 for display, Outfit for everything else.
- Soft colour is made with radial gradients moved by `transform`. No blur filter on large shapes.
- Real `backdrop-filter` is used only for the hero price card (`.glass`). Every other surface uses `.glass-lite`: translucent white gradient, bright edge, soft shadow.
- `html[data-lite]` (set on low-memory phones) and `prefers-reduced-motion` turn off blur, drifting colour, auto-advance and particles.
- The hero word is a solid colour, not see-through, so it stays readable.
- No ink outlines, offset shadows or tilted stickers remain.

## Hero

`Homepage.heroSlides` (0 to 4 rows): `product` (required), `word` (required, max 8), `cutout` (media), `base`, `glowA`, `glowB` (hex, optional).

- No rows: slides are built from `hero.productA` and `hero.productB` with their override images and no word.
- Unpublished products are skipped. No slides at all: only the headline band renders.
- With a cutout the product floats free. Without one the photo sits in a rounded glass frame.
- Slides advance every 4.5 s. They stop for good once the visitor taps, focuses or uses the dots or pause button; they pause while hovered or off screen. There is a visible pause button (WCAG 2.2.2).
- Headline (`h1`), highlight word, subtext, pill, CTAs and ratings move to a band directly under the hero.
- One variant in stock: "Add to cart" adds and opens the cart. Several variants: "Choose colour" links to the product. Sold out: "View".

## Festivals

Collection `festivals`, admin-only access: `name`, `word` (max 8), `enabled`, `startDate`, `endDate` (days, inclusive, India time), `palette` (`diwali`, `eid`, `holi`, `christmas`, `custom`), custom `base`, `glowA`, `glowB`, `accent`, `effect` (`none`, `sparks`, `stars`, `powder`, `snow`), `announcement`, `bannerPhone`, `bannerDesktop`, `bannerAlt`, `bannerLink`, `featured` (a curated collection).

- Active means enabled and today in India is within the dates. If two overlap, the later start date wins.
- While active: its word and colours replace those of every hero slide, its accent is used site-wide, its announcement comes first, its banner shows under the hero, and its featured collection replaces favourites under the heading "<name> picks".
- Checkout keeps the same layout and has no particles.
- Hero text is white or ink, whichever reaches 4.5:1 on base, glowA and glowB. Accent text works the same way. A palette where neither passes is refused with a plain message. Hero slide colours follow the same rule.
- Preview: the admin "Preview" button opens `/festival-preview?id=`, which checks for a signed-in admin, sets a 30-minute httpOnly cookie and redirects home. The cookie is ignored unless the request is from an admin. A bar says what is being previewed and has an exit link.

## Units

1. Data: festivals collection, hero slides, theme library, preview route, migration.
2. Home and layout components.
3. Listing and product components.
4. Cart, checkout, order, static and links pages.
