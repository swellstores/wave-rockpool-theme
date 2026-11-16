import type { ReactElement } from 'react';
import { Breadcrumbs, Container, Heading, Icon, Image, ProductForm, RichText, SellList } from 'ui-kit';
import type { ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';

// A toy's page: a big, soft gallery beside the buy box. Everything about the product comes from the store: its photos,
// name, rating (a reviews app's), price, options, stock, purchase options, attributes and bundle items. Under the name,
// up to four quick facts read from the product's attributes by name (age, pieces, players, batteries: only those it
// has). The buy box is ui-kit's add-to-cart form, with the product's cross-sells as one-tap add-ons (batteries, gift
// wrap) and its up-sells as "Pairs with". A "gift wrap available" note shows when the product has a gift option of its
// own. The merchant's promises and notes sit underneath. Only the page's own product (its address is the page's) gets
// the page's heading (h1) and the primary form (the one whose choice goes into the address). The quantity box is the
// theme's own setting (site.theme_settings.quantity_box), and the gallery stays clear of a sticky header (ui-kit's
// --uk-header-sticky: the header's height while it stays in view, else 0).
export const schema = {
  label: 'Product showcase',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    {
      id: 'facts', type: 'list', label: 'Quick facts under the name (product attributes, by name)', max: 4,
      item: [
        { id: 'name', type: 'text', label: 'Attribute name' },
        { id: 'icon', type: 'select', label: 'Icon', options: ['sparkle', 'box', 'user', 'check', 'ruler', 'leaf', 'shield', 'clock', 'heart', 'star'], default: 'check' },
      ],
      default: [{ name: 'Age', icon: 'sparkle' }, { name: 'Pieces', icon: 'box' }, { name: 'Players', icon: 'user' }, { name: 'Batteries', icon: 'check' }],
    },
    { id: 'purchase_default', type: 'select', label: 'Purchase option chosen first (when the product sells once and by subscription)', options: ['one_time', 'subscribe'], default: 'one_time' },
    { id: 'addons', type: 'product_list', label: 'Add-ons in the buy box (its cross-sells, e.g. batteries, gift wrap)', max: 2, default: { from: 'cross_sells', limit: 2 } },
    { id: 'pairs', type: 'product_list', label: 'Pairs with (the product\'s up-sells)', max: 4, default: { from: 'up_sells', limit: 3 } },
    { id: 'gift_note', type: 'select', label: '"Gift wrap available" when the product has a gift option', options: ['show', 'hide'], default: 'show' },
    {
      id: 'points', type: 'list', label: 'Promises (your own, such as free gift wrap)', max: 4,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['truck', 'return', 'gift', 'shield', 'heart', 'leaf', 'clock', 'check'], default: 'check' },
        { id: 'text', type: 'text', label: 'Text' },
      ],
      default: [],
    },
    {
      id: 'details', type: 'list', label: 'Notes on every product (put product facts in its description or attributes)', max: 6,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
      default: [],
    },
    { id: 'gallery', type: 'select', label: 'Gallery background', options: ['crayon', 'plain'], default: 'crayon' },
  ],
  blocks: { types: ['text'], max: 4 },
} as const;

type Props = {
  blocks?: ReactElement[]; // core text blocks, under the buy box
  t: Translate; site?: SiteInfo;
  product?: ProductData | null; facts?: { name?: string; icon?: string }[]; purchase_default?: string;
  addons?: ProductList | null; pairs?: ProductList | null; gift_note?: string; points?: { icon?: string; text?: string }[]; details?: { title?: string; body?: string }[];
  gallery?: string;
};

const TINT: Record<string, string> = {
  sun: 'color-mix(in oklch, var(--uk-color-highlight) 30%, var(--uk-color-bg))',
  sky: 'color-mix(in oklch, var(--uk-color-accent) 16%, var(--uk-color-bg))',
  peach: 'color-mix(in oklch, var(--uk-color-sale) 16%, var(--uk-color-bg))',
  mint: 'color-mix(in oklch, var(--uk-color-success) 20%, var(--uk-color-bg))',
};
const FACT_ICONS = ['sparkle', 'box', 'user', 'check', 'ruler', 'leaf', 'shield', 'clock', 'heart', 'star'] as const;
const POINT_ICONS = ['truck', 'return', 'gift', 'shield', 'heart', 'leaf', 'clock', 'check'] as const;
const FACT_TINTS = ['sky', 'sun', 'mint', 'peach'];
const GIFT_RE = /gift|wrap/i;

export default function ProductShowcase(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  if (!item) return <>{p.blocks}</>; // no product: the merchant's text blocks alone
  const own = p.site?.page.kind === 'product' && item.url === p.site.page.path;
  const main = item.selected?.image ?? item.image;
  const photos = Array.isArray(item.images) ? item.images : [];
  const attrs = Array.isArray(item.attributes) ? item.attributes : [];
  const facts = (Array.isArray(p.facts) ? p.facts : []).flatMap((f) => {
    const key = (f?.name ?? '').trim().toLowerCase();
    const a = key ? attrs.find((x) => x && typeof x.name === 'string' && x.name.trim().toLowerCase() === key) : null;
    const value = a && Array.isArray(a.values) ? a.values.filter(Boolean).join(', ') : '';
    return value && a ? [{ key: a.id, name: a.name, value, icon: FACT_ICONS.includes(f.icon as (typeof FACT_ICONS)[number]) ? (f.icon as (typeof FACT_ICONS)[number]) : 'check' }] : [];
  }).slice(0, 4);
  const points = (Array.isArray(p.points) ? p.points : []).filter((pt) => pt && pt.text);
  const details = (Array.isArray(p.details) ? p.details : []).filter((d) => d && (d.title || d.body));
  const rating = item.rating && item.rating.count > 0 && t('product.rating') ? item.rating : null;
  const giftReady = p.gift_note !== 'hide' && (Array.isArray(item.options) ? item.options : []).some((o) => o && typeof o.name === 'string' && GIFT_RE.test(o.name)) && t('showcase.gift_ready');
  const sold = !!item.price && !item.available;
  const off = item.compare_at && item.price && item.compare_at.amount > 0 ? Math.round((1 - item.price.amount / item.compare_at.amount) * 100) : 0;
  const bundle = item.type === 'bundle' && Array.isArray(item.bundle) ? item.bundle : [];
  // the theme's settings (every one filled in by the platform; without them, the defaults)
  const ts = p.site?.theme_settings ?? {};
  const labels = {
    add: t('product.add_to_cart'), sold_out: t('product.sold_out'), unavailable: t('product.unavailable'), preorder: t('product.preorder'), backorder: t('product.backorder'),
    was: t('product.was'), now: t('product.now'), quantity: ts.quantity_box === false ? '' : t('common.quantity'), purchase: t('product.purchase_options'), one_time: t('product.one_time'),
    subscribe: t('product.subscribe'), trial: t('product.trial'), save: (percent: number) => t('product.save', { percent }),
    delivered: (every: string) => t('product.delivered', { every }), billed: (every: string) => t('product.billed', { every }),
    payments: (count: number) => t('product.payments', { count }), trial_then: (days: string, price: string) => t('product.trial_then', { days, price }),
    promise: t('product.promise'), addons: t('product.addons'), addon: (name: string, price: string) => t('product.addon', { name, price }),
  };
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
                <span className="uk-badge" style={{ position: 'absolute', top: 16, left: 16, background: 'var(--uk-color-ink)', color: 'var(--uk-color-bg)', padding: '8px 12px', fontSize: 13 }}>{t('product.sold_out')}</span>
              ) : off >= 1 && t('cards.sale_percent') ? (
                <span className="uk-badge" style={{ position: 'absolute', top: 16, left: 16, background: 'var(--uk-color-sale)', color: 'var(--uk-color-bg)', padding: '8px 12px', fontSize: 13 }}>{t('cards.sale_percent', { percent: off })}</span>
              ) : null}
              {bundle.length && t('cards.gift_set') ? (
                <span className="uk-badge" style={{ position: 'absolute', top: 16, right: 16, background: TINT.sun, color: 'var(--uk-color-ink)', padding: '8px 12px', fontSize: 13 }}><Icon name="gift" size={15} />{t('cards.gift_set')}</span>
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
          <div className="show-buy" style={{ display: 'grid', gap: 'var(--uk-space-5)', minWidth: 0 }}>
            <div style={{ display: 'grid', gap: 'var(--uk-space-3)' }}>
              <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, item.category, { name: item.name, url: item.url }]} label={t('navigation.breadcrumb')} />
              <Heading level={own ? 1 : 2} size="lg">{item.name}</Heading>
              {rating ? (
                <p style={{ display: 'flex', alignItems: 'center', gap: 10, margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
                  <span aria-hidden="true" style={{ display: 'inline-flex', gap: 2, color: 'var(--uk-color-highlight)' }}>
                    {Array.from({ length: Math.round(Math.min(5, Math.max(0, rating.average))) }, (_, i) => <Icon key={i} name="star" size={18} />)}
                  </span>
                  {t('product.rating', { average: String(Math.round(rating.average * 10) / 10), count: String(rating.count) })}
                </p>
              ) : null}
              {facts.length ? (
                <ul className="show-facts" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '4px 0 0', padding: 0, listStyle: 'none' }}>
                  {facts.map((f, i) => {
                    const turn = i % FACT_TINTS.length;
                    const crayon = FACT_TINTS[turn];
                    return (
                      <li key={f.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 12px 6px 6px', borderRadius: 999, background: TINT[crayon], color: 'var(--uk-color-ink)', fontSize: 'var(--uk-text-sm)' }}>
                        <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', width: 26, height: 26, borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-accent)' }}><Icon name={f.icon} size={15} /></span>
                        <span><span style={{ fontWeight: 400 }}>{`${f.name}: `}</span><strong style={{ fontWeight: 700 }}>{f.value}</strong></span>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
            <ProductForm product={item} labels={labels} primary={own} locale={p.site?.locale} purchaseDefault={p.purchase_default === 'subscribe' ? 'subscription' : 'standard'} addons={p.addons} />
            {p.blocks}
            {giftReady || bundle.length ? (
              <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px', margin: 0, padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-ink)' }}>
                {giftReady ? (
                  <li style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span aria-hidden="true" style={{ display: 'inline-grid', color: 'var(--uk-color-accent)' }}><Icon name="gift" size={18} /></span>
                    {t('showcase.gift_ready')}
                  </li>
                ) : null}
                {bundle.length && t('showcase.set_count') ? (
                  <li style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span aria-hidden="true" style={{ display: 'inline-grid', color: 'var(--uk-color-accent)' }}><Icon name="box" size={18} /></span>
                    <a href="#set-contents" style={{ color: 'inherit', textUnderlineOffset: 3 }}>{t('showcase.set_count', { count: bundle.reduce((n, b) => n + (b.quantity > 0 ? b.quantity : 1), 0) })}</a>
                  </li>
                ) : null}
              </ul>
            ) : null}
            {p.pairs?.items?.length ? (
              <div style={{ display: 'grid', gap: 'var(--uk-space-3)', padding: 'var(--uk-space-4)', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)', boxShadow: 'inset 0 0 0 2px var(--uk-color-line)' }}>
                {t('product.pairs_with') ? <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-md)', fontWeight: 600, color: 'var(--uk-color-heading)' }}>{t('product.pairs_with')}</h2> : null}
                <SellList list={p.pairs} labels={{ add: t('product.quick_add'), choose: t('product.choose'), was: t('product.was'), now: t('product.now'), sold_out: t('product.sold_out') }} />
              </div>
            ) : null}
            {points.length ? (
              <ul style={{ display: 'grid', gap: 'var(--uk-space-3)', margin: 0, padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-ink)' }}>
                {points.map((pt, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', width: 34, height: 34, borderRadius: 999, background: TINT.sun, color: 'var(--uk-color-ink)' }}>
                      <Icon name={POINT_ICONS.includes(pt.icon as (typeof POINT_ICONS)[number]) ? (pt.icon as (typeof POINT_ICONS)[number]) : 'check'} size={17} />
                    </span>
                    {pt.text}
                  </li>
                ))}
              </ul>
            ) : null}
            {item.description.length ? (
              <div className="show-description" style={{ fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}><RichText value={item.description} /></div>
            ) : null}
            {details.length ? (
              <div style={{ borderTop: '2px solid var(--uk-color-line)' }}>
                {details.map((d, i) => (
                  <details key={i} className="uk-disclosure" open={i === 0}>
                    <summary>
                      {d.title}
                      <Icon name="chevron" size={18} />
                    </summary>
                    <p style={{ whiteSpace: 'pre-line' }}>{d.body}</p>
                  </details>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}

export const styles = `
& .show-thumb[aria-current="true"] { box-shadow: inset 0 0 0 3px var(--uk-color-accent); }
& .show-thumb:hover { box-shadow: inset 0 0 0 2px var(--uk-color-ink); }
& .show-buy .uk-product-price { font-family: var(--uk-font-heading); font-size: var(--uk-heading-sm); }
& .show-buy .uk-button--full { min-height: 56px; font-size: var(--uk-text-md); }
& .show-buy .uk-disclosure > summary { font-family: var(--uk-font-heading); font-size: var(--uk-text-lg); font-weight: 500; }
& .show-description .uk-heading { font-size: var(--uk-heading-sm); }
@media (max-width: 900px) {
  & .show-gallery { position: static !important; }
  & .show-thumbs { grid-template-columns: none !important; grid-auto-flow: column; grid-auto-columns: 72px; overflow-x: auto; padding-bottom: 6px !important; }
}
`;
