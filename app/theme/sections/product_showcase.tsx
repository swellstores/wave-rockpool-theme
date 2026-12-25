import type { ReactElement } from 'react';
import { Container, Icon, Image, pricesHiddenFor, ProductInfo } from 'ui-kit';
import type { ProductData, SiteInfo, Translate } from 'ui-kit';

// A toy's page: a big, soft gallery beside the buy box. Everything about the product comes from the store: its photos,
// name, rating (a reviews app's), price, options, stock, purchase options, attributes and bundle items. The buy box is
// blocks (2026-11-25), in the order the merchant sets: by default the trail, name and rating, the quick facts (read
// from the product's attributes by name: age, pieces, players, batteries, only those it has), the price, options,
// purchase choices, the product's cross-sells as one-tap add-ons (batteries, gift wrap), the quantity and buy buttons
// (one product form wherever they sit: ui-kit ProductInfo), the "gift wrap available" and set-size line, its up-sells as
// "Pairs with" and the description; promises, notes (collapsible rows), text and app blocks go anywhere. The buy buttons
// can be hidden, never removed. Only the page's own product (its address is the page's) gets the page's heading (h1)
// and the primary form (the one whose choice goes into the address). The theme setting "Quantity box"
// (site.theme_settings.quantity_box) still hides the Quantity block, and the gallery stays clear of a sticky header
// (ui-kit's --uk-header-sticky: the header's height while it stays in view, else 0). The retired fields are what blocks
// hold now; a template from before blocks gets the default blocks with its old values carried into them (migrate: the
// purchase option chosen first goes to the Purchase options block's own "Chosen first").
export const schema = {
  label: 'Product showcase',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    {
      id: 'facts', type: 'list', label: 'Quick facts under the name (product attributes, by name)', max: 4, retired: true,
      item: [
        { id: 'name', type: 'text', label: 'Attribute name' },
        { id: 'icon', type: 'select', label: 'Icon', options: ['sparkle', 'box', 'user', 'check', 'ruler', 'leaf', 'shield', 'clock', 'heart', 'star'], default: 'check' },
      ],
    },
    { id: 'purchase_default', type: 'select', label: 'Purchase option chosen first (when the product sells once and by subscription)', options: ['one_time', 'subscribe'], retired: true },
    { id: 'addons', type: 'product_list', label: 'Add-ons in the buy box (its cross-sells, e.g. batteries, gift wrap)', max: 2, retired: true },
    { id: 'pairs', type: 'product_list', label: 'Pairs with (the product\'s up-sells)', max: 4, retired: true },
    { id: 'gift_note', type: 'select', label: '"Gift wrap available" when the product has a gift option', options: ['show', 'hide'], retired: true },
    {
      id: 'points', type: 'list', label: 'Promises (your own, such as free gift wrap)', max: 4, retired: true,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['truck', 'return', 'gift', 'shield', 'heart', 'leaf', 'clock', 'check'], default: 'check' },
        { id: 'text', type: 'text', label: 'Text' },
      ],
    },
    {
      id: 'details', type: 'list', label: 'Notes on every product (put product facts in its description or attributes)', max: 6, retired: true,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
    },
    { id: 'gallery', type: 'select', label: 'Gallery background', options: ['crayon', 'plain'], default: 'crayon' },
  ],
  blocks: {
    types: [
      'product_breadcrumbs', 'product_title', 'product_rating', 'product_facts', 'product_price', 'variant_picker', 'purchase_options', 'product_addons',
      'product_quantity', 'add_to_cart', 'gift_line', 'pairs_with', 'product_description', 'product_specs', 'product_stock', 'bundle_items', 'promises',
      'collapsible_row', 'text', 'app_block',
    ],
    max: 30,
    default: [
      { type: 'product_breadcrumbs' }, { type: 'product_title' }, { type: 'product_rating' },
      { type: 'product_facts', props: { facts: [{ name: 'Age', icon: 'sparkle' }, { name: 'Pieces', icon: 'box' }, { name: 'Players', icon: 'user' }, { name: 'Batteries', icon: 'check' }] } },
      { type: 'product_price' }, { type: 'variant_picker' }, { type: 'purchase_options' }, { type: 'product_addons', props: { products: { from: 'cross_sells', limit: 2 } } },
      { type: 'product_quantity' }, { type: 'add_to_cart' }, { type: 'gift_line', props: { gift_note: 'show' } },
      { type: 'pairs_with', props: { products: { from: 'up_sells', limit: 3 } } }, { type: 'product_description' },
    ],
    required: ['add_to_cart'],
    migrate: [
      { block: 'product_facts', props: { facts: 'facts' } },
      { block: 'purchase_options', props: { first: 'purchase_default' } },
      { block: 'product_addons', props: { products: 'addons' } },
      { block: 'gift_line', props: { gift_note: 'gift_note' } },
      { block: 'pairs_with', props: { products: 'pairs' } },
      { add: 'promises', props: { points: 'points' }, after: 'pairs_with' },
      { add: 'collapsible_row', items: 'details', props: { title: 'title', text: 'body' }, set: { open: 'closed' }, first: { open: 'open' }, after: 'product_description' },
    ],
  },
} as const;

type Props = {
  blocks?: ReactElement[]; // the buy box's blocks
  t: Translate; site?: SiteInfo;
  product?: ProductData | null; gallery?: string;
};

const TINT: Record<string, string> = {
  sun: 'color-mix(in oklch, var(--uk-color-highlight) 30%, var(--uk-color-bg))',
  sky: 'color-mix(in oklch, var(--uk-color-accent) 16%, var(--uk-color-bg))',
};

export default function ProductShowcase(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  // no product: the merchant's own blocks alone, in the page's column
  if (!item) return <section className="uk-if-blocks uk-section uk-section--sm"><Container><div className="uk-product-info">{p.blocks}</div></Container></section>;
  const own = p.site?.page.kind === 'product' && item.url === p.site.page.path;
  const main = item.selected?.image ?? item.image;
  const photos = Array.isArray(item.images) ? item.images : [];
  const sold = !!item.price && !item.available;
  const off = item.compare_at && item.price && item.compare_at.amount > 0 ? Math.round((1 - item.price.amount / item.compare_at.amount) * 100) : 0;
  const bundle = item.type === 'bundle' && Array.isArray(item.bundle) ? item.bundle : [];
  const hidden = pricesHiddenFor(p.site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: p.site?.theme_settings?.apply_page });
  const stage = p.gallery === 'plain' ? 'var(--uk-color-tile)' : TINT.sky;
  return (
    <section className="show" style={{ padding: 'var(--uk-space-6) 0 var(--uk-section-sm)' }}>
      <Container>
        <div className="show-split" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 'clamp(28px, 5vw, 64px)', alignItems: 'start' }}>
          <div className="show-gallery" style={{ position: 'sticky', top: 'calc(var(--uk-header-sticky, 0px) + 24px)', minWidth: 0 }}>
            <div className="uk-media show-stage" style={{ position: 'relative', aspectRatio: '1 / 1', borderRadius: 'clamp(22px, 3vw, 36px)', background: stage }}>
              {main ? (
                <Image image={main} sizes="(max-width: 900px) calc(100vw - 48px), (max-width: 1200px) calc(53.9vw - 52px), 596px" priority variantImage />
              ) : (
                <span style={{ display: 'inline-grid', color: 'var(--uk-color-text-muted)' }}><Icon name="gift" size={80} /></span>
              )}
              {sold && t('product.sold_out') ? (
                <span className="uk-badge" style={{ position: 'absolute', top: 16, insetInlineStart: 16, background: 'var(--uk-color-ink)', color: 'var(--uk-color-bg)', padding: '8px 12px', fontSize: 13 }}>{t('product.sold_out')}</span>
              ) : off >= 1 && t('cards.sale_percent') ? (
                <span className="uk-badge" style={{ position: 'absolute', top: 16, insetInlineStart: 16, background: 'var(--uk-color-sale)', color: 'var(--uk-color-bg)', padding: '8px 12px', fontSize: 13 }}>{t('cards.sale_percent', { percent: off })}</span>
              ) : null}
              {bundle.length && t('cards.gift_set') ? (
                <span className="uk-badge" style={{ position: 'absolute', top: 16, insetInlineEnd: 16, background: TINT.sun, color: 'var(--uk-color-ink)', padding: '8px 12px', fontSize: 13 }}><Icon name="gift" size={15} />{t('cards.gift_set')}</span>
              ) : null}
            </div>
            {photos.length > 1 ? (
              <ul className="show-thumbs" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))', gap: 10, margin: '12px 0 0', padding: 0, listStyle: 'none' }}>
                {photos.map((ph, i) => (
                  <li key={i}>
                    <a href={ph.url} data-site-photo="" aria-current={ph.url === main?.url ? 'true' : undefined} className="uk-media show-thumb" style={{ aspectRatio: '1 / 1', borderRadius: 'var(--uk-radius-md)', background: stage }}>
                      <Image image={ph} alt={ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 1 }) || `${item.name} ${i + 1}`} sizes="96px" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className={p.site?.theme_settings?.quantity_box === false ? 'show-buy show-noqty' : 'show-buy'} style={{ minWidth: 0 }}>
            <ProductInfo product={item} primary={own} locale={p.site?.locale} pricesHidden={hidden} blocks={p.blocks} />
          </div>
        </div>
      </Container>
    </section>
  );
}

// The buy box's blocks in this theme's look: the heading (trail, name, rating) closer together, the quick facts just
// under it, the core blocks' own sizes giving way to the theme's (stars in the highlight color, the Pairs with card,
// promises on sun-colored dots, rows ruled in the heading face).
export const styles = `
& .show-thumb:hover::after, & .show-thumb[aria-current="true"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 2px var(--uk-color-ink); }
& .show-thumb[aria-current="true"]::after { box-shadow: inset 0 0 0 3px var(--uk-color-accent), inset 0 0 0 5px var(--uk-color-bg); }
& .show-buy .uk-product-price { font-family: var(--uk-font-heading); font-size: var(--uk-heading-sm); }
& .show-buy .uk-button--full { min-height: 56px; font-size: var(--uk-text-md); }
& .show-buy .uk-disclosure > summary { font-family: var(--uk-font-heading); font-size: var(--uk-text-lg); font-weight: 500; }
& .show-buy .uk-product-rows { border-top-width: 2px; }
& .show-buy [data-block-type="product_description"] .uk-heading { font-size: var(--uk-heading-sm); }
& .show-buy .uk-product-info > div:not([data-block]):not(.uk-product-rows) { display: grid; gap: var(--uk-space-3); }
& .show-buy .uk-product-info > div:not([data-block]) > [data-block]:empty, & .show-buy .uk-product-info > div:not([data-block]):not(:has(> [data-block]:not(:empty))) { display: none; }
& .show-buy .uk-product-trail { margin-bottom: 0; }
& .show-buy [data-block-type="product_title"] > .uk-heading { margin: 0; font-size: var(--uk-heading-lg); }
& .show-buy .uk-product-info > div:has([data-block-type="product_rating"]:not(:empty)) [data-block-type="product_title"] > .uk-heading, & .show-buy .uk-product-info > div:has(+ [data-block-type="product_facts"]:not(:empty)) [data-block-type="product_title"] > .uk-heading { margin-bottom: .45em; }
& .show-buy .uk-product-rating { margin: 0; }
& .show-buy [data-block-type="product_rating"] .uk-stars { display: inline-flex; gap: 2px; color: var(--uk-color-highlight); }
& .show-buy [data-block-type="product_rating"] .uk-stars svg { width: 18px; height: 18px; }
& .show-buy [data-block-type="product_rating"] .uk-stars svg[fill="none"] { display: none; }
& .show-buy .uk-product-info > div:not([data-block]) + [data-block-type="product_facts"] { margin-top: calc(var(--uk-space-3) - var(--uk-space-5) + 4px); }
& .show-noqty [data-block-type="product_quantity"] { display: none !important; }
& .show-buy [data-block-type="pairs_with"] > div { display: grid; gap: var(--uk-space-3); padding: var(--uk-space-4); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); box-shadow: inset 0 0 0 2px var(--uk-color-line); }
& .show-buy .uk-pairs-heading { margin: 0; font-family: var(--uk-font-heading); font-size: var(--uk-text-md); font-weight: 600; }
& .show-buy .uk-promises { padding: 0; background: none; border-radius: 0; color: var(--uk-color-ink); }
& .show-buy .uk-promise { gap: 12px; }
& .show-buy .uk-promise-icon { place-items: center; width: 34px; height: 34px; border-radius: 999px; background: color-mix(in oklch, var(--uk-color-highlight) 30%, var(--uk-color-bg)); color: var(--uk-color-ink); }
& .show-buy .uk-promise-icon svg { width: 17px; height: 17px; }
@media (max-width: 900px) {
  & .show-gallery { position: static !important; }
  & .show-thumbs { grid-template-columns: none !important; grid-auto-flow: column; grid-auto-columns: 72px; overflow-x: auto; padding-bottom: 6px !important; }
}
`;
