# Rockpool

Rockpool is a free storefront theme for **Wave**, the Swell storefront app with a visual editor and an AI agent. It is bright and playful, for toy shops, baby and kids brands and gift stores. Rounded type, crayon colors and little drawings make it cheerful; a cream page and navy ink keep it calm for a parent shopping on a phone.

![Rockpool on a desktop screen](assets/preview.png)

- Listing copy (the Swell Theme Store page): [`DESCRIPTION.md`](DESCRIPTION.md)
- The installable theme app: [`app/`](app)

## Using it

1. Install Rockpool from the Swell Theme Store. It is free.
2. Customize it in the Wave editor: click any section or line of text to change it, set fonts, colors, spacing and Rockpool's own settings in the Theme tab, or ask the AI agent for a change in plain words.
3. Publish when it's ready. Until then every change stays a draft.

Rockpool reads the store's own Swell data (products and their attributes, bundles, cross-sells and up-sells, categories, menus, the blog and store details), so set those up in the Swell dashboard first. Shopping by age reads one product attribute, Age by default; make it filterable in Swell so the age links and chips can filter. The gift wrap panel needs a gift wrap product of your own. Shoppers check out on Swell's hosted checkout.

## What's inside

Rockpool is the toys and gifts one of Swell's free themes: shopping by age, a gift finder and gift wrap. Its own sections:

- `play_hero`: the home page opening: your words and two buttons beside a photo in a blob, arch, circle or rounded square, on a crayon-colored band with confetti shapes, an optional round sticker and up to three little promises; a drawing of toys until there is a photo
- `category_bubbles`: categories, or a category's subcategories, as round or soft-square tiles with their photos (the name's first letter without one); also the categories page
- `age_stages`: Shop by age: a tile per age band, youngest first, from the products' age attribute or one category per band, with optional stage names such as Baby and product counts
- `product_shelf`: products on crayon-tinted tiles, in a grid or a row that scrolls sideways: badges (sale percent, sold out, Gift set, the tags you pick), an age chip, a reviews app's rating, the price and quick add; on category and search pages, the count, one-tap age chips, filters in a fold or beside the list, sort and pages
- `promo_cards`: up to three big colored cards that link anywhere, each with a photo in a circle or a doodle
- `gift_guide`: the gift finder: links by age, by budget and by occasion (budget and occasion from your categories), with a featured gift category beside them
- `collection_hero`: a category's opening on a colored band: the trail, its name, description, product count, subcategories as pills and its photo
- `product_showcase`: the product page: a big gallery beside a column of blocks: the trail, name, rating, quick facts (age, pieces, players, batteries), price, options, purchase options, cross-sells as add-ons, quantity and Add to cart, "Gift wrap available" and the set size, Pairs with (the up-sells) and the description
- `bundle_contents`: What's in the set: a bundle's items with their quantities, linked when sold on their own
- `safety_specs`: safety and specifications: warning attributes (such as a choking hazard) as a notice in their exact words, every other attribute as a tile with a matching icon, and your own safety note
- `gift_wrap`: Make it a gift, in the cart and the cart drawer: your gift wrap product with its price, options and an Add button
- `promise_strip`: up to four cards above the footer: your own promises first, then the store's payment methods, refund policy, contact and shipping countries from Swell

Its own templates are home, product, collection, categories, search, cart, not found and password, plus a Gift guide page layout; its own Header group holds the announcement bar and the header, and its own Footer group the promise strip above a footer with an email sign-up. Its own blocks fill the product page's column: quick facts, and gift wrap and set size. Its theme settings (`theme/config/settings_content.json`) cover: the product cards' add button (a button, a round + or none), second photo on hover, filled or cut-out photos, age chip, tag badges, sale badge, Gift set badge and star rating; the age attribute behind every age tile, chip and link; the quantity box; a sticky header; what happens after adding to the cart; Powered by Swell. Its colors, fonts and style choices are in `theme/config/settings.json`.

Rockpool adds no JavaScript of its own: quick add, filters and the gift finder are plain links and forms.

## How it's built

Rockpool is built on Swell's shared theme core, like every Wave theme. The core provides the sections every theme has (header, footer, cart, account, search, blog, policies and the rest) and Store text, and every theme must show a Header and a Footer group on every page; Rockpool adds its own sections, templates, settings and design over it. `app/` is the assembled theme, built from the core and the files here; change Rockpool's own files and rebuild it, never edit `app/` by hand.

How a section is written, the repository layout and how a theme is assembled are the same for every theme on the core: see the README of [Tide](https://github.com/swellstores/wave-tide-theme), Swell's first free theme.

## License

Rockpool is open source under the MIT license (`LICENSE`).
