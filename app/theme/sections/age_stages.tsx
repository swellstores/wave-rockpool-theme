import { Container, Eyebrow, Heading, Icon, safeUrl, sectionColours } from 'ui-kit';
import type { CollectionData, ProductList, SiteInfo, Translate } from 'ui-kit';

// "Shop by age": one bright tile per age band, youngest first, with the age large ("0–12" over "months") and an
// optional stage name the merchant gives it ("Baby"). The bands come from Swell: the values of the products' age
// attribute (the theme's own setting, site.theme_settings.age_attribute; each tile opens the product list filtered to
// that age, Swell's own filter, so the attribute must be filterable), with how many products have each when every
// product was read; or the categories the merchant picks (one category per age band). Nothing when the store has neither.
export const schema = {
  label: 'Shop by age',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Shop by age' },
    { id: 'text', type: 'textarea', label: 'Text under the heading' },
    { id: 'source', type: 'select', label: 'Age bands from', help: 'The attribute option uses the age attribute in the theme settings.', options: ['attribute', 'categories'], default: 'attribute' },
    { id: 'products', type: 'product_list', label: 'Products to read the ages from', max: 48, default: { from: 'all', sort: 'newest', limit: 48 } },
    { id: 'base_href', type: 'url', label: 'Age tiles open', help: 'Link to a product list.', default: '/products' },
    { id: 'collections', type: 'collection_list', label: 'Categories, one per age band', help: 'Used when the age bands come from categories.', max: 10 },
    {
      id: 'names', type: 'list', label: 'Stage names', help: 'Optional.', max: 10,
      item: [
        { id: 'age', type: 'text', label: 'Age', help: 'Write it exactly as it is in Swell. For example, 0–12 months.' },
        { id: 'name', type: 'text', label: 'Stage name', help: 'For example, Baby.' },
      ],
      default: [],
    },
    { id: 'show_count', type: 'select', label: 'Product counts', help: 'Shown when every product was read.', options: ['show', 'hide'], default: 'show' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'sand', 'sky', 'sun', 'mint', 'peach', 'lilac'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; text?: string; source?: string; products?: ProductList | null; base_href?: string;
  collections?: CollectionData[] | null; names?: { age?: string; name?: string }[]; show_count?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const TINT: Record<string, string> = {
  sun: 'color-mix(in oklch, var(--uk-color-highlight) 30%, var(--uk-color-bg))',
  sky: 'color-mix(in oklch, var(--uk-color-accent) 16%, var(--uk-color-bg))',
  peach: 'color-mix(in oklch, var(--uk-color-sale) 16%, var(--uk-color-bg))',
  mint: 'color-mix(in oklch, var(--uk-color-success) 20%, var(--uk-color-bg))',
  lilac: 'color-mix(in oklch, color-mix(in oklch, var(--uk-color-accent) 50%, var(--uk-color-sale)) 16%, var(--uk-color-bg))',
  sand: 'var(--uk-color-muted-bg)',
};
const CYCLE = ['sun', 'sky', 'peach', 'mint', 'lilac'];
// Each tile's corner shape and its color, in turn.
const MARKS = [
  { d: 'M20 3l5 12 12 5-12 5-5 12-5-12-12-5 12-5z', fill: 'var(--uk-color-accent)' },
  { d: 'M20 6a14 14 0 1 1 0 28a14 14 0 1 1 0-28z', fill: 'var(--uk-color-sale)' },
  { d: 'M8 8h24v24H8z', fill: 'var(--uk-color-success)' },
  { d: 'M20 5l16 28H4z', fill: 'var(--uk-color-highlight)' },
  { d: 'M20 34s-14-8.2-14-17.8A7.8 7.8 0 0 1 20 11a7.8 7.8 0 0 1 14 5.2C34 25.8 20 34 20 34z', fill: 'var(--uk-color-accent)' },
];

// Where an age sits on the ages line, in months: its first number, months when it says so, else years; ages without a
// number last.
function ageKey(label: string): number {
  const m = /(\d+(?:[.,]\d+)?)/.exec(label);
  if (!m) return 1e6;
  const n = Number(m[1].replace(',', '.'));
  return /m(?:o|onth|th)?s?\b/i.test(label.slice(m.index)) && !/y(?:ea)?rs?\b/i.test(label.slice(m.index, m.index + 12)) ? n : n * 12;
}

// An age's large part ("0–12", "3+") and the rest ("months"); the whole as the large part when it has no number.
function split(label: string): { big: string; small: string } {
  const m = /^\s*(?:ages?\s*)?(\d+(?:[.,]\d+)?(?:\s*(?:[–—-]|to)\s*\d+(?:[.,]\d+)?)?\s*\+?)\s*(.*)$/i.exec(label);
  if (!m) return { big: label.trim(), small: '' };
  return { big: m[1].replace(/\s*(?:[–—-]|to)\s*/i, '–').replace(/\s+\+/, '+'), small: m[2].trim() };
}

type Band = { key: string; label: string; href: string; count: number | null };

export default function AgeStages(p: Props) {
  const { t } = p;
  const age = p.site?.theme_settings?.age_attribute;
  const want = (typeof age === 'string' ? age : 'Age').trim().toLowerCase();
  const list = p.products && typeof p.products === 'object' ? p.products : null;
  const items = Array.isArray(list?.items) ? list!.items : [];
  // every product read: the counts are exact
  const whole = !!list && typeof list.total === 'number' && list.total <= items.length;
  const base = safeUrl(p.base_href || '/products');
  const root = base && base.startsWith('/') ? base.replace(/#.*$/, '') : '/products';
  let bands: Band[] = [];
  if (p.source !== 'categories' && want) {
    const seen = new Map<string, { id: string; count: number }>();
    for (const x of items) {
      const a = (Array.isArray(x?.attributes) ? x.attributes : []).find((y) => y && typeof y.name === 'string' && y.name.trim().toLowerCase() === want);
      if (!a || !/^[A-Za-z0-9_-]{1,64}$/.test(a.id)) continue;
      for (const v of Array.isArray(a.values) ? a.values : []) {
        if (typeof v !== 'string' || !v.trim()) continue;
        const had = seen.get(v);
        if (had) had.count += 1;
        else seen.set(v, { id: a.id, count: 1 });
      }
    }
    bands = [...seen].sort((a, b) => ageKey(a[0]) - ageKey(b[0])).slice(0, 10).map(([v, s]) => ({
      key: v, label: v, href: `${root}${root.includes('?') ? '&' : '?'}filter_${s.id}=${encodeURIComponent(v)}`, count: whole ? s.count : null,
    }));
  }
  // the chosen source only: an unset data field is a labeled sample in the editor, so nothing falls back silently
  if (p.source === 'categories') {
    bands = (Array.isArray(p.collections) ? p.collections : []).filter((c) => c && c.url && c.name).slice(0, 10).map((c) => ({ key: c.id, label: c.name, href: c.url, count: null }));
  }
  if (!bands.length) return null;
  const names = new Map((Array.isArray(p.names) ? p.names : []).filter((n) => n && n.age && n.name).map((n) => [n.age!.trim().toLowerCase(), n.name!]));
  const level = p.heading ? 3 : 2;
  const tone = p.tone && p.tone !== 'page' && Object.hasOwn(TINT, p.tone) ? TINT[p.tone] : undefined;
  return (
    <section className="ages" style={{ padding: 'var(--uk-section-sm) 0', background: tone, ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading || p.text ? (
          <div style={{ maxWidth: 680, marginBottom: 'var(--uk-space-6)' }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading level={2} size="md">{p.heading}</Heading> : null}
            {p.text ? <p style={{ margin: 'var(--uk-space-2) 0 0', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
          </div>
        ) : null}
        <ul className="ages-list" style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(170px, 44%), 240px))', gap: 16, margin: 0, padding: '4px 2px 8px', listStyle: 'none' }}>
          {bands.map((b, i) => {
            const turn = i % CYCLE.length;
            const crayon = CYCLE[turn];
            const mark = MARKS[turn];
            const { big, small } = split(b.label);
            const stage = names.get(b.label.trim().toLowerCase());
            // a number reads large ("0–12"); words ("Toddlers") at a size that keeps them whole
            const numeric = /\d/.test(big);
            const label = (
              <span style={{ display: 'grid', gap: 2 }}>
                <span className="ages-big" style={{ fontFamily: 'var(--uk-font-heading)', fontSize: !numeric ? 'clamp(22px, 2.2vw, 27px)' : big.length > 6 ? 'clamp(28px, 2.8vw, 34px)' : 'clamp(36px, 4vw, 50px)', fontWeight: 600, lineHeight: numeric ? 1 : 1.12, letterSpacing: numeric ? '-.02em' : '-.01em', color: 'var(--uk-color-heading)', overflowWrap: 'break-word', hyphens: 'auto' }}>{big}</span>
                {small ? <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-md)', fontWeight: 500, color: 'var(--uk-color-ink)' }}>{small}</span> : null}
              </span>
            );
            return (
              <li key={b.key} style={{ minWidth: 0, scrollSnapAlign: 'start' }}>
                <a href={b.href} className="ages-tile" style={{ position: 'relative', display: 'grid', alignContent: 'space-between', gap: 18, minHeight: 168, height: '100%', padding: '18px 18px 16px', overflow: 'hidden', borderRadius: 'var(--uk-radius-lg)', background: TINT[crayon], color: 'inherit', textDecoration: 'none' }}>
                  <svg viewBox="0 0 40 40" width="46" height="46" aria-hidden="true" className="ages-mark" style={{ position: 'absolute', top: -6, insetInlineEnd: -6, fill: mark.fill, opacity: 0.9 }}><path d={mark.d} /></svg>
                  {level === 2 ? <h2 style={{ margin: 0, fontSize: 'inherit', fontWeight: 'inherit' }}>{label}</h2> : <h3 style={{ margin: 0, fontSize: 'inherit', fontWeight: 'inherit' }}>{label}</h3>}
                  <span style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ display: 'grid', gap: 2 }}>
                      {stage ? <span style={{ justifySelf: 'start', padding: '2px 10px', borderRadius: 999, background: 'var(--uk-color-surface)', fontSize: 'var(--uk-text-xs)', fontWeight: 700, color: 'var(--uk-color-ink)' }}>{stage}</span> : null}
                      {b.count !== null && p.show_count !== 'hide' ? <span style={{ fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{t('collection.count', { count: b.count })}</span> : null}
                    </span>
                    <span className="ages-go" aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', width: 36, height: 36, borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-accent)' }}><Icon name="arrow" size={18} /></span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

export const styles = `
& .ages-tile:focus-visible { outline: 3px solid var(--uk-color-ink); outline-offset: 3px; }
& .ages-tile:hover .ages-go { background: var(--uk-color-accent); color: var(--uk-color-on-accent); }
@media (prefers-reduced-motion: no-preference) {
  & .ages-tile { transition: transform .3s cubic-bezier(.2,.8,.2,1.3); }
  & .ages-tile:hover { transform: translateY(-5px) rotate(-1deg); }
  & .ages-mark { transition: transform .5s cubic-bezier(.2,.8,.2,1.3); }
  & .ages-tile:hover .ages-mark { transform: rotate(25deg) scale(1.15); }
  & .ages-go { transition: background-color .2s, color .2s; }
}
@media (max-width: 700px) {
  & .ages-list { grid-template-columns: none !important; grid-auto-flow: column; grid-auto-columns: 42%; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 14px !important; }
  & .ages-list::-webkit-scrollbar { height: 6px; }
  & .ages-list::-webkit-scrollbar-thumb { background: var(--uk-color-line-strong); border-radius: 999px; }
}
`;
