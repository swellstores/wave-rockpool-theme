import { useId } from 'react';
import { ActiveFilters, Container, Eyebrow, FilterForm, Heading, Icon, Image, Pagination, Price, quickAddable, safeUrl, SearchBox, sectionColours, SortSelect } from 'ui-kit';
import type { ProductData, ProductFilter, ProductList, SiteInfo, Translate } from 'ui-kit';

// A shelf of the store's products as friendly cards: each photo sits on a soft tile in the palette's crayon tints, with
// badges from Swell's own data (sold out; the sale's percent from its two prices; "Gift set" for a bundle product; any
// of the merchant's chosen product tags, shown as the tag), an age chip read from the product's age attribute, the
// name, a reviews app's rating, the price and a one-tap add. How every card looks (the add, the second photo, cut-out
// photos, the age chip, the badges, the rating) and which attribute holds the age are the theme's own settings
// (theme/config/settings_content.json, site.theme_settings), the same on every shelf. The page's own list (a
// category's, all products' or a search's: it has sort options) also gets its toolbar: the count, one-tap age chips
// from the list's own age filter (with their counts), the full filters in a fold (or beside the products, clear of a
// sticky header: ui-kit's --uk-header-sticky), the sort and the page links; on the search page, the search box and
// heading above it.
//   Quick add: a product with nothing to choose (ui-kit quickAddable: no variant or required option, sold once) gets an
//   add button, a plain form posting to /cart/add at its least quantity (the platform script opens the cart drawer);
//   any other product that can be bought gets "Choose options", a link to its page. A button holds only text, as the
//   platform script writes "added" into it and then puts its text back.
//   Layout: a grid (at most the chosen columns, never fewer than 2 on a phone) or a row that scrolls sideways.
export const schema = {
  label: 'Product shelf',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'text', type: 'textarea', label: 'Text under the heading' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/products' },
    { id: 'products', type: 'product_list', label: 'Store products', max: 48, filters: true, default: { from: 'all', sort: 'best_selling', limit: 8 } },
    { id: 'layout', type: 'select', label: 'Layout', options: ['grid', 'row'], default: 'grid' },
    { id: 'columns', type: 'select', label: 'Columns', help: 'The most columns shown.', options: ['5', '4', '3', '2'], default: '4' },
    { id: 'age_filter', type: 'select', label: 'Age chips above the list', help: 'For the page\'s own list. Taken from its age filter.', options: ['show', 'hide'], default: 'show' },
    { id: 'tiles', type: 'select', label: 'Photo tiles', options: ['crayon', 'plain'], default: 'crayon' },
    { id: 'filters', type: 'select', label: 'Filters', help: 'For the page\'s own list.', options: ['fold', 'beside', 'hide'], default: 'fold' },
    { id: 'show_sort', type: 'select', label: 'Sort', help: 'For the page\'s own list.', options: ['show', 'hide'], default: 'show' },
    { id: 'show_count', type: 'select', label: 'Product count', help: 'For the page\'s own list.', options: ['show', 'hide'], default: 'show' },
    { id: 'search_box', type: 'select', label: 'Search box and heading', help: 'For the search page.', options: ['hide', 'show'], default: 'hide' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'sand', 'sky', 'sun', 'mint', 'peach', 'lilac'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; text?: string; link_label?: string; link_href?: string; products?: ProductList | null;
  layout?: string; columns?: string; age_filter?: string; tiles?: string; filters?: string; show_sort?: string; show_count?: string; search_box?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// The palette's crayon tints: each a theme color mixed into the page (OKLCH keeps the hue clean), so a new palette
// brings its own; ink reads on every one of them at 10:1 or more in both shipped palettes.
const TINT: Record<string, string> = {
  sun: 'color-mix(in oklch, var(--uk-color-highlight) 30%, var(--uk-color-bg))',
  sky: 'color-mix(in oklch, var(--uk-color-accent) 16%, var(--uk-color-bg))',
  peach: 'color-mix(in oklch, var(--uk-color-sale) 16%, var(--uk-color-bg))',
  mint: 'color-mix(in oklch, var(--uk-color-success) 20%, var(--uk-color-bg))',
  lilac: 'color-mix(in oklch, color-mix(in oklch, var(--uk-color-accent) 50%, var(--uk-color-sale)) 16%, var(--uk-color-bg))',
  sand: 'var(--uk-color-muted-bg)',
};
const CYCLE = ['sun', 'sky', 'peach', 'mint', 'lilac'];

// The values of the product's attribute with that name (case and spaces ignored), joined; '' without one.
function attributeText(p: ProductData, name: string): string {
  const key = name.trim().toLowerCase();
  if (!key) return '';
  const a = (Array.isArray(p.attributes) ? p.attributes : []).find((x) => x && typeof x.name === 'string' && x.name.trim().toLowerCase() === key);
  return a && Array.isArray(a.values) ? a.values.filter((v) => typeof v === 'string' && v.trim()).join(', ') : '';
}

// Where an age value sits on the ages line, in months: its first number, months when it says so, else years; values
// without a number after the rest, in their own order.
function ageKey(label: string): number {
  const m = /(\d+(?:[.,]\d+)?)/.exec(label);
  if (!m) return 1e6;
  const n = Number(m[1].replace(',', '.'));
  return /m(?:o|onth|th)?s?\b/i.test(label.slice(m.index)) && !/y(?:ea)?rs?\b/i.test(label.slice(m.index, m.index + 12)) ? n : n * 12;
}

// The sale badge's words: "−20%" from Swell's two prices (whole percent), or the word; '' for none.
function saleText(p: ProductData, t: Translate, mode: string): string {
  if (mode === 'none' || !p.compare_at || !p.price || !p.available) return '';
  const off = p.compare_at.amount > 0 ? Math.round((1 - p.price.amount / p.compare_at.amount) * 100) : 0;
  return mode === 'percent' && off >= 1 && t('cards.sale_percent') ? t('cards.sale_percent', { percent: off }) : t('product.sale');
}

type Look = { quick: string; age: string; tags: string[]; sale: string; set: boolean; swap: boolean; cutout: boolean; crayon: boolean; rating: boolean };

// The badges on the photo: sold out first; else the sale, a gift set (a bundle product) and the merchant's tags, at most three.
function Badges({ p, t, look }: { p: ProductData; t: Translate; look: Look }) {
  const sold = !!p.price && !p.available;
  const out: { key: string; text: string; style: Record<string, string> }[] = [];
  if (sold && t('product.sold_out')) out.push({ key: 'sold', text: t('product.sold_out'), style: { background: 'var(--uk-color-ink)', color: 'var(--uk-color-bg)' } });
  if (!sold) {
    const sale = saleText(p, t, look.sale);
    if (sale) out.push({ key: 'sale', text: sale, style: { background: 'var(--uk-color-sale)', color: 'var(--uk-color-bg)' } });
    if (look.set && p.type === 'bundle' && t('cards.gift_set')) out.push({ key: 'set', text: t('cards.gift_set'), style: { background: TINT.sun, color: 'var(--uk-color-ink)' } });
    const tags = Array.isArray(p.tags) ? p.tags : [];
    for (const want of look.tags) {
      const hit = tags.find((x) => typeof x === 'string' && x.trim().toLowerCase() === want);
      if (hit) out.push({ key: `tag-${want}`, text: hit.trim().charAt(0).toUpperCase() + hit.trim().slice(1), style: { background: TINT.mint, color: 'var(--uk-color-ink)' } });
    }
  }
  if (!out.length) return null;
  return (
    <span className="shelf-badges" style={{ position: 'absolute', top: 10, left: 10, right: 10, zIndex: 1, display: 'flex', flexWrap: 'wrap', gap: 6, pointerEvents: 'none' }}>
      {out.slice(0, 3).map((b) => (
        <span key={b.key} className="uk-badge" style={{ background: b.style.background, color: b.style.color, padding: '6px 10px', fontSize: 12, letterSpacing: '.02em' }}>
          {b.key === 'set' ? <Icon name="gift" size={14} /> : null}
          {b.text}
        </span>
      ))}
    </span>
  );
}

// A reviews app's rating (product.rating): a star, the average and the count, read out in full.
function Rating({ p, t }: { p: ProductData; t: Translate }) {
  const r = p.rating;
  if (!r || typeof r.average !== 'number' || typeof r.count !== 'number' || r.count < 1) return null;
  const average = Math.round(r.average * 10) / 10;
  return (
    <p style={{ display: 'flex', alignItems: 'center', gap: 4, margin: 0, fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
      <span aria-hidden="true" style={{ display: 'inline-flex', color: 'var(--uk-color-highlight)' }}><Icon name="star" size={15} /></span>
      <span aria-hidden="true">{`${average.toFixed(1)} (${r.count})`}</span>
      {t('product.rating') ? <span className="uk-visually-hidden">{t('product.rating', { average, count: r.count })}</span> : null}
    </p>
  );
}

// The add: a plain form to /cart/add (button), or the round "+" on the photo (round); "Choose options" for a product
// with choices; nothing when it can't be bought.
function Add({ p, t, mode }: { p: ProductData; t: Translate; mode: string }) {
  if (mode === 'hide') return null;
  const round = mode === 'round';
  if (quickAddable(p) && t('product.add_to_cart')) {
    const least = p.quantity && p.quantity.min > 1 ? p.quantity.min : 1;
    return (
      <form method="post" action="/cart/add" data-site-form="cart-add" className={round ? 'shelf-add shelf-add--round' : 'shelf-add'} style={{ position: round ? 'absolute' : undefined, insetInlineEnd: round ? 10 : undefined, bottom: round ? 10 : undefined, zIndex: round ? 2 : undefined, display: round ? undefined : 'flex', margin: 0 }}>
        <input type="hidden" name="product_id" value={p.id} />
        <input type="hidden" name="quantity" value={String(least)} />
        {round ? (
          <button type="submit" className="uk-button uk-button--primary shelf-plus" aria-label={t('cards.add_named', { name: p.name })} style={{ minWidth: 46, minHeight: 46, padding: '0 14px', fontFamily: 'var(--uk-font-heading)', fontSize: 26, fontWeight: 600, lineHeight: 1, boxShadow: '0 6px 16px color-mix(in oklch, var(--uk-color-ink) 22%, transparent)' }}>+</button>
        ) : (
          <button type="submit" className="uk-button uk-button--primary uk-button--full" aria-label={t('cards.add_named', { name: p.name })} style={{ minHeight: 44, padding: '8px 14px', whiteSpace: 'normal', lineHeight: 1.2, textAlign: 'center' }}>
            {t('product.add_to_cart')}
          </button>
        )}
      </form>
    );
  }
  if (round || !p.price || !p.available || !t('product.choose')) return null;
  return (
    <a className="uk-button uk-button--secondary uk-button--full" href={p.url} aria-label={t('cards.choose_named', { name: p.name })} style={{ minHeight: 44, padding: '8px 14px', whiteSpace: 'normal', lineHeight: 1.2, textAlign: 'center' }}>
      {t('product.choose')}
    </a>
  );
}

type Item = { p: ProductData; t: Translate; look: Look; index: number; priority: boolean; level: 2 | 3; sizes: string };

function Card({ p, t, look, index, priority, level, sizes }: Item) {
  const second = look.swap && p.image ? (Array.isArray(p.images) ? p.images : []).find((i) => i && i.url && i.url !== p.image!.url) : undefined;
  const age = look.age ? attributeText(p, look.age) : '';
  const turn = index % CYCLE.length;
  const crayon = CYCLE[turn];
  const tile = look.crayon ? TINT[crayon] : 'var(--uk-color-tile)';
  const name = <a href={p.url} className="shelf-name-link" style={{ color: 'var(--uk-color-heading)', textDecoration: 'none' }}>{p.name}</a>;
  return (
    <article className="shelf-card" style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 8, width: '100%', minWidth: 0 }}>
      <div className="shelf-visual" style={{ position: 'relative' }}>
        <a href={p.url} tabIndex={-1} aria-hidden="true" className="shelf-photo" style={{ display: 'block' }}>
          <span className="uk-media" style={{ display: 'grid', aspectRatio: '1 / 1', background: tile, borderRadius: 'var(--uk-radius-image, 22px)' }}>
            {p.image ? (
              <span className={look.cutout ? 'shelf-img shelf-img--cutout' : 'shelf-img'} style={{ display: 'block', width: '100%', height: '100%', padding: look.cutout ? '9%' : undefined, mixBlendMode: look.cutout ? 'multiply' : undefined }}>
                <Image image={p.image} alt="" sizes={sizes} priority={priority} />
              </span>
            ) : (
              <span style={{ display: 'inline-grid', color: 'var(--uk-color-text-muted)' }}><Icon name="gift" size={44} /></span>
            )}
            {second ? <span className="uk-card-alt"><Image image={second} alt="" sizes={sizes} /></span> : null}
          </span>
        </a>
        <Badges p={p} t={t} look={look} />
        {look.quick === 'round' ? <Add p={p} t={t} mode="round" /> : null}
      </div>
      <div className="shelf-body" style={{ display: 'grid', gap: 6, padding: '2px 4px 0', alignContent: 'start' }}>
        {age ? (
          <p className="shelf-age" style={{ justifySelf: 'start', display: 'inline-flex', alignItems: 'center', gap: 6, margin: 0, paddingBlock: 3, paddingInline: '8px 10px', borderRadius: 999, background: TINT.sky, color: 'var(--uk-color-ink)', fontSize: 'var(--uk-text-xs)', fontWeight: 600, lineHeight: 1.4 }}>
            <Icon name="sparkle" size={14} />
            {t('cards.age') ? <span className="uk-visually-hidden">{`${t('cards.age')}: `}</span> : null}
            {age}
          </p>
        ) : null}
        {level === 2 ? (
          <h2 className="shelf-name" style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'calc(var(--uk-text-md) + 1px)', fontWeight: 500, lineHeight: 1.25, overflowWrap: 'anywhere' }}>{name}</h2>
        ) : (
          <h3 className="shelf-name" style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'calc(var(--uk-text-md) + 1px)', fontWeight: 500, lineHeight: 1.25, overflowWrap: 'anywhere' }}>{name}</h3>
        )}
        {look.rating ? <Rating p={p} t={t} /> : null}
        <p style={{ margin: 0, fontSize: 'var(--uk-text-md)', fontVariantNumeric: 'tabular-nums', color: 'var(--uk-color-heading)' }}>
          <Price price={p.price} compare={p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />
        </p>
      </div>
      {look.quick === 'button' ? <div style={{ marginTop: 'auto', paddingTop: 4 }}><Add p={p} t={t} mode="button" /></div> : null}
    </article>
  );
}

// The list's own age filter (a select filter named like the age attribute): its values as one-tap chips with counts,
// youngest first, plus "All ages" when one is chosen. Each chip is the filter's own link (it toggles that value).
function AgeChips({ list, name, t, anchor }: { list: ProductList; name: string; t: Translate; anchor: string }) {
  const key = name.trim().toLowerCase();
  const f: ProductFilter | undefined = key ? (Array.isArray(list.filters) ? list.filters : []).find((x) => x && x.type === 'select' && typeof x.label === 'string' && x.label.trim().toLowerCase() === key) : undefined;
  const options = f && Array.isArray(f.options) ? f.options.filter((o) => o && typeof o.label === 'string') : [];
  if (options.length < 2) return null;
  const at = (url: string) => {
    const href = safeUrl(url);
    return href && href.startsWith('/') ? `${href.replace(/#.*$/, '')}#${anchor}` : null;
  };
  const chosen = options.filter((o) => o.selected);
  const chips = [...options].sort((a, b) => ageKey(a.label) - ageKey(b.label)).flatMap((o) => {
    const href = at(o.url);
    return href ? [{ key: o.value, label: o.label, count: o.count, href, on: o.selected === true }] : [];
  });
  const allHref = chosen.length === 1 ? at(chosen[0].url) : null;
  const all = allHref ? { href: allHref } : null;
  return (
    <nav aria-label={t('cards.shop_by_age') || undefined} className="shelf-agechips" style={{ minWidth: 0 }}>
      <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
        {t('cards.all_ages') && (all || !chosen.length) ? (
          <li>
            {all ? (
              <a className="uk-chip" href={all.href} rel="nofollow" style={{ minHeight: 40, fontWeight: 600 }}>{t('cards.all_ages')}</a>
            ) : (
              <span className="uk-chip uk-chip--active" aria-current="true" style={{ minHeight: 40, fontWeight: 600 }}>{t('cards.all_ages')}</span>
            )}
          </li>
        ) : null}
        {chips.map((c) => (
          <li key={c.key}>
            <a className={c.on ? 'uk-chip uk-chip--active' : 'uk-chip'} href={c.href} rel="nofollow" aria-current={c.on ? 'true' : undefined} style={{ minHeight: 40, fontWeight: 600 }}>
              {c.label}
              <span style={{ fontWeight: 400, opacity: 0.8, fontVariantNumeric: 'tabular-nums' }}>{String(c.count)}</span>
              {t('filter.count_word') ? <span className="uk-visually-hidden">{` ${t('filter.count_word')}`}</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function ProductShelf(p: Props) {
  const { t, site } = p;
  const anchor = useId();
  const list = p.products && typeof p.products === 'object' ? p.products : null;
  const items = Array.isArray(list?.items) ? list.items.filter((x) => x && typeof x.id === 'string') : [];
  const main = !!list && Array.isArray(list.sort_options) && list.sort_options.length > 0;
  const search = p.search_box === 'show' && site?.page.kind === 'search';
  const query = search && typeof list?.query === 'string' ? list.query : '';
  const chosen = main && Array.isArray(list.active_filters) ? list.active_filters.length : 0;
  const none = !items.length;
  // only the page's own list says it has nothing (a category without products, filters or a search matching none)
  if (none && !main && !search) return null;
  const columns = ['5', '4', '3', '2'].includes(p.columns ?? '') ? Number(p.columns) : 4;
  const least = { 5: 170, 4: 200, 3: 240, 2: 300 }[columns as 5 | 4 | 3 | 2];
  const row = p.layout === 'row';
  // the theme's settings as the platform resolves them (every one, defaults filled in); a value of the wrong kind (or
  // site data without theme settings) is the schema's default
  const ts = site?.theme_settings ?? {};
  const on = (id: string, fallback: boolean) => (typeof ts[id] === 'boolean' ? ts[id] as boolean : fallback);
  // the attribute that holds the age (empty: no ages), for the cards' chip and the list's age chips
  const ageName = typeof ts.age_attribute === 'string' ? ts.age_attribute : 'Age';
  const look: Look = {
    quick: ts.card_add === 'round' ? 'round' : ts.card_add === 'none' ? 'hide' : 'button',
    age: on('card_age', true) ? ageName : '',
    tags: (typeof ts.card_badge_tags === 'string' ? ts.card_badge_tags : 'new').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean).slice(0, 4),
    sale: ts.card_sale_badge === 'word' || ts.card_sale_badge === 'none' ? ts.card_sale_badge : 'percent',
    set: on('card_set_badge', true), swap: on('card_second_photo', true), cutout: ts.card_photo_style === 'cutout', crayon: p.tiles !== 'plain', rating: on('card_rating', true),
  };
  const place = (main && !none) || chosen ? (p.filters === 'beside' || p.filters === 'hide' ? p.filters : 'fold') : 'hide';
  const hasFilters = main && place !== 'hide' && ((list?.filters.length ?? 0) > 0 || chosen > 0);
  const form = hasFilters ? (
    <FilterForm list={list} labels={{ apply: t('common.apply'), min: t('filter.min'), max: t('filter.max'), count: t('filter.count_word'), remove: t('filter.remove') }} anchor={anchor} active={!(place === 'fold' && t('filter.button'))} />
  ) : null;
  const beside = !!form && place === 'beside';
  const countText = main && p.show_count !== 'hide'
    ? (search ? (query ? t('search.results', { count: list!.total, query }) : '') : t('collection.count', { count: list!.total }))
    : '';
  const sortLabels = {
    label: t('sort.label'), apply: t('common.apply'), featured: search ? t('search.sort_best_match') : t('sort.featured'), best_selling: t('sort.best_selling'), newest: t('sort.newest'),
    price_asc: t('sort.price_low'), price_desc: t('sort.price_high'), name: t('sort.name'),
  };
  const emptyText = chosen ? t('filter.empty') : search ? (query ? t('search.empty') : '') : t('collection.empty');
  const head = p.eyebrow || p.heading || p.link_label || p.text;
  const level = head || search ? 3 : 2;
  const sizes = row ? '(max-width: 600px) calc(72vw - 47px), 300px' : `(max-width: 600px) calc(50vw - 31px), (max-width: 1200px) ${Math.round(100 / Math.min(columns, 3))}vw, ${Math.round((1104 - (columns - 1) * 16) / columns)}px`;
  const cards = items.map((x, i) => (
    <li key={x.id} className="shelf-item" style={{ display: 'flex', minWidth: 0, scrollSnapAlign: row ? 'start' : undefined }}>
      <Card p={x} t={t} look={look} index={i} priority={main && i < columns} level={level} sizes={sizes} />
    </li>
  ));
  const grid = items.length ? (
    row ? (
      <ul className="shelf-row" style={{ position: 'relative', display: 'grid', gridAutoFlow: 'column', gridAutoColumns: `max(min(250px, 72%), calc((100% - ${columns - 1} * 20px) / ${columns}))`, gap: 20, margin: 0, padding: '2px 2px 14px', listStyle: 'none', overflowX: 'auto', scrollSnapType: 'x mandatory' }}>
        {cards}
      </ul>
    ) : (
      <ul className="shelf-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(max(min(${least}px, calc(50% - 8px)), calc((100% - ${columns - 1} * 24px) / ${columns})), 1fr))`, gap: 'var(--uk-space-6) 24px', margin: 0, padding: 0, listStyle: 'none' }}>
        {cards}
      </ul>
    )
  ) : null;
  const ages = main && !search && p.age_filter !== 'hide' && ageName ? <AgeChips list={list!} name={ageName} t={t} anchor={anchor} /> : null;
  const results = (
    <div style={{ flex: '999 1 560px', minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--uk-space-5)', alignContent: 'start' }}>
      {main && (!none || chosen) ? (
        <div className="shelf-toolbar" style={{ display: 'grid', gap: 'var(--uk-space-4)' }}>
          {ages}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, paddingBottom: 'var(--uk-space-3)', borderBottom: '2px dashed var(--uk-color-line-strong)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
              {countText ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{countText}</p> : null}
              {beside && t('filter.button') ? (
                <a href={`#${anchor}-filters`} className="uk-chip" style={{ minHeight: 36 }}>
                  <Icon name="sliders" size={16} />
                  {chosen ? `${t('filter.button')} (${chosen})` : t('filter.button')}
                </a>
              ) : null}
            </div>
            {p.show_sort !== 'hide' ? <SortSelect list={list} anchor={anchor} labels={sortLabels} /> : null}
          </div>
          {form && place === 'fold' && t('filter.button') ? (
            // closed even while filters are chosen: a filtered page (an age chip) opens at its products, the chosen
            // filters' removal links below
            <>
              <details className="uk-disclosure shelf-fold">
                <summary>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Icon name="sliders" size={18} />{chosen ? `${t('filter.button')} (${chosen})` : t('filter.button')}</span>
                  <Icon name="chevron" size={18} />
                </summary>
                <div style={{ maxWidth: 720 }}>{form}</div>
              </details>
              <ActiveFilters list={list} labels={{ remove: t('filter.remove') }} anchor={anchor} />
            </>
          ) : null}
        </div>
      ) : null}
      {none ? (emptyText ? <p style={{ margin: 0, padding: 'var(--uk-space-6)', borderRadius: 'var(--uk-radius-lg)', background: TINT.sun, fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-ink)', textAlign: 'center' }}>{emptyText}</p> : null) : grid}
      {main && list.pages > 1 && (list.prev_url || list.next_url) ? (
        <Pagination list={list} prev={t('pagination.previous')} next={t('pagination.next')} label={t('pagination.label')} page={t('pagination.page')} of={t('pagination.of')} anchor={anchor} />
      ) : null}
    </div>
  );
  const tone = p.tone && p.tone !== 'page' && Object.hasOwn(TINT, p.tone) ? TINT[p.tone] : undefined;
  return (
    <section id={main ? anchor : undefined} className="shelf" style={{ overflowWrap: 'anywhere', padding: `${head || search ? 'var(--uk-section-sm)' : 'var(--uk-space-5)'} 0 var(--uk-section-sm)`, background: tone, ...sectionColours(p) }}>
      <Container>
        {search ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--uk-space-3)', marginBottom: 'var(--uk-space-6)' }}>
            {t('search.search') ? <Heading level={1} size="lg">{t('search.search')}</Heading> : null}
            <SearchBox query={query} labels={{ field: t('search.field') || t('search.search'), button: t('search.search') }} />
          </div>
        ) : null}
        {head ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', columnGap: 24, rowGap: 10, marginBottom: 'var(--uk-space-6)' }}>
            <div style={{ maxWidth: 680 }}>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {p.heading ? <Heading level={2} size="md">{p.heading}</Heading> : null}
              {p.text ? <p style={{ margin: 'var(--uk-space-2) 0 0', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
            </div>
            {p.link_label ? (
              <a className="uk-link shelf-more" href={p.link_href} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {p.link_label}
                <Icon name="arrow" size={16} />
              </a>
            ) : null}
          </div>
        ) : null}
        {beside ? (
          <div style={{ display: 'flex', flexDirection: 'row-reverse', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'var(--uk-space-6)' }}>
            {results}
            <aside id={`${anchor}-filters`} aria-label={t('filter.button') || undefined} className="shelf-aside" style={{ flex: '1 1 220px', position: 'sticky', top: 'calc(var(--uk-header-sticky, 0px) + 24px)', maxHeight: 'max(calc(100vh - var(--uk-header-sticky, 0px) - 40px), calc((900px - 100vw) * 1000))', overflowY: 'auto', padding: 'var(--uk-space-5)', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)', boxShadow: 'inset 0 0 0 2px var(--uk-color-line)' }}>
              <p style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 var(--uk-space-4)', fontFamily: 'var(--uk-font-heading)', fontWeight: 600, fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-heading)' }}>
                <Icon name="sliders" size={18} />
                {t('filter.button')}
              </p>
              {form}
            </aside>
          </div>
        ) : results}
      </Container>
    </section>
  );
}

// Hover, focus and motion; phones get a little more room. The layout above stands without these.
export const styles = `
& .shelf-card { border-radius: var(--uk-radius-lg); }
& .shelf-photo .uk-media > .shelf-img > img { width: 100%; height: 100%; object-fit: cover; }
& .shelf-photo .uk-media > .shelf-img--cutout > img { object-fit: contain; background: transparent; }
& .shelf-card:hover .uk-card-alt, & .shelf-card:focus-within .uk-card-alt { opacity: 1; }
& .shelf-card:has(.shelf-name-link:focus-visible) { outline: 2px solid var(--uk-color-ink); outline-offset: 6px; }
& .shelf-card:has(.shelf-name-link:focus-visible) .shelf-name-link { outline: none; }
& .shelf-name-link:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
& .shelf-more:hover { opacity: .8; }
& .shelf-plus:hover { filter: brightness(1.08); }
& .shelf-add button, & .shelf-card .uk-button { -webkit-tap-highlight-color: transparent; }
& .shelf-row::-webkit-scrollbar { height: 8px; }
& .shelf-row::-webkit-scrollbar-thumb { background: var(--uk-color-line-strong); border-radius: 999px; }
& .shelf-agechips .uk-chip:hover { border-color: var(--uk-color-ink); }
& .shelf-fold > summary { font-family: var(--uk-font-heading); font-size: var(--uk-text-md); }
@media (prefers-reduced-motion: no-preference) {
  & .shelf-photo .uk-media { transition: transform .35s cubic-bezier(.2,.8,.2,1), border-radius .35s ease; }
  & .shelf-card:hover .shelf-photo .uk-media { transform: rotate(-1.2deg) scale(1.015); }
  & .shelf-plus { transition: transform .2s cubic-bezier(.2,.8,.2,1.4), filter .2s; }
  & .shelf-plus:hover { transform: scale(1.08); }
  & .shelf-plus:active { transform: scale(.94); }
}
@media (max-width: 600px) {
  & .shelf-grid { column-gap: 14px !important; }
  & .shelf-body h2, & .shelf-body h3 { font-size: var(--uk-text-md) !important; }
}
`;
