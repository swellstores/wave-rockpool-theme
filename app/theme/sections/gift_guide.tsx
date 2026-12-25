import { Container, Eyebrow, Heading, Icon, Image, safeUrl, sectionColours } from 'ui-kit';
import type { CollectionData, ProductList, SiteInfo, Translate } from 'ui-kit';

// A gift finder on a soft panel: three short paths to a present, each a row of friendly pill links. By age: the values
// of the products' age attribute (the theme's own setting, site.theme_settings.age_attribute; Swell's own filter on the
// product list) or picked categories. By budget and by occasion: the categories the merchant makes for them ("Under
// $25", "New baby", "Birthdays"), so every price and grouping is the store's own. Beside them, an optional featured gift
// category with its photo. A path with nothing to show is left out; the section shows nothing at all without any.
export const schema = {
  label: 'Gift finder',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'Gift finder' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Find the perfect present' },
    { id: 'text', type: 'textarea', label: 'Text', default: 'Pick an age, a budget or an occasion.' },
    { id: 'age_heading', type: 'text', label: 'By age: heading', default: 'By age' },
    { id: 'age_source', type: 'select', label: 'By age: from', help: 'The attribute option uses the age attribute in the theme settings.', options: ['attribute', 'categories', 'none'], default: 'attribute' },
    { id: 'age_products', type: 'product_list', label: 'By age: products to read the ages from', max: 48, default: { from: 'all', sort: 'newest', limit: 48 } },
    { id: 'age_base', type: 'url', label: 'By age: links open', help: 'Link to a product list.', default: '/products' },
    { id: 'age_collections', type: 'collection_list', label: 'By age: categories', help: 'Used when the age bands come from categories.', max: 8 },
    { id: 'budget_heading', type: 'text', label: 'By budget: heading', default: 'By budget' },
    { id: 'budgets', type: 'collection_list', label: 'By budget: categories', help: 'For example, Under $25.', max: 6 },
    { id: 'occasion_heading', type: 'text', label: 'By occasion: heading', default: 'By occasion' },
    { id: 'occasions', type: 'collection_list', label: 'By occasion: categories', help: 'For example, New baby or Birthdays.', max: 8 },
    { id: 'feature', type: 'collection', label: 'Featured gift category', help: 'Shown beside the finder.' },
    { id: 'feature_label', type: 'text', label: 'Featured category: link label', default: 'Shop now' },
    { id: 'tone', type: 'select', label: 'Panel color', options: ['peach', 'sun', 'sky', 'mint', 'lilac', 'sand'], default: 'peach' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; text?: string;
  age_heading?: string; age_source?: string; age_products?: ProductList | null; age_base?: string; age_collections?: CollectionData[] | null;
  budget_heading?: string; budgets?: CollectionData[] | null; occasion_heading?: string; occasions?: CollectionData[] | null;
  feature?: CollectionData | null; feature_label?: string; tone?: string;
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

function ageKey(label: string): number {
  const m = /(\d+(?:[.,]\d+)?)/.exec(label);
  if (!m) return 1e6;
  const n = Number(m[1].replace(',', '.'));
  return /m(?:o|onth|th)?s?\b/i.test(label.slice(m.index)) && !/y(?:ea)?rs?\b/i.test(label.slice(m.index, m.index + 12)) ? n : n * 12;
}

type Pill = { key: string; label: string; href: string };
const ofCollections = (list: CollectionData[] | null | undefined): Pill[] =>
  (Array.isArray(list) ? list : []).filter((c) => c && c.url && c.name).map((c) => ({ key: c.id, label: c.name, href: c.url }));

const GROUP_ICONS = { age: 'sparkle', budget: 'gift', occasion: 'heart' } as const;

export default function GiftGuide(p: Props) {
  const age = p.site?.theme_settings?.age_attribute;
  const want = (typeof age === 'string' ? age : 'Age').trim().toLowerCase();
  const base = safeUrl(p.age_base || '/products');
  const root = base && base.startsWith('/') ? base.replace(/#.*$/, '') : '/products';
  const seen = new Map<string, string>();
  const ageSource = p.age_source === 'categories' || p.age_source === 'none' ? p.age_source : 'attribute';
  if (want && ageSource === 'attribute') {
    for (const x of Array.isArray(p.age_products?.items) ? p.age_products!.items : []) {
      const a = (Array.isArray(x?.attributes) ? x.attributes : []).find((y) => y && typeof y.name === 'string' && y.name.trim().toLowerCase() === want);
      if (!a || !/^[A-Za-z0-9_-]{1,64}$/.test(a.id)) continue;
      for (const v of Array.isArray(a.values) ? a.values : []) if (typeof v === 'string' && v.trim() && !seen.has(v)) seen.set(v, a.id);
    }
  }
  const byAttribute: Pill[] = [...seen].sort((a, b) => ageKey(a[0]) - ageKey(b[0])).slice(0, 8).map(([v, id]) => ({
    key: v, label: v, href: `${root}${root.includes('?') ? '&' : '?'}filter_${id}=${encodeURIComponent(v)}`,
  }));
  const groups = [
    { id: 'age' as const, heading: p.age_heading, pills: ageSource === 'attribute' ? byAttribute : ageSource === 'categories' ? ofCollections(p.age_collections) : [] },
    { id: 'budget' as const, heading: p.budget_heading, pills: ofCollections(p.budgets) },
    { id: 'occasion' as const, heading: p.occasion_heading, pills: ofCollections(p.occasions) },
  ].filter((g) => g.pills.length);
  const feature = p.feature && typeof p.feature === 'object' && p.feature.url ? p.feature : null;
  if (!groups.length && !feature) return null;
  const tone = p.tone && Object.hasOwn(TINT, p.tone) ? TINT[p.tone] : TINT.peach;
  const level = p.heading ? 3 : 2;
  const finder = (
    <div style={{ position: 'relative', display: 'grid', gap: 'var(--uk-space-6)', alignContent: 'start', minWidth: 0 }}>
      {p.eyebrow || p.heading || p.text ? (
        <div style={{ maxWidth: 560, minWidth: 0 }}>
          {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
          {p.heading ? <Heading level={2} size="lg">{p.heading}</Heading> : null}
          {p.text ? <p style={{ margin: 'var(--uk-space-2) 0 0', fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
        </div>
      ) : null}
      {groups.map((g) => {
        const head = g.heading ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', width: 30, height: 30, borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-accent)' }}><Icon name={GROUP_ICONS[g.id]} size={16} /></span>
            {g.heading}
          </span>
        ) : null;
        return (
          <div key={g.id} style={{ display: 'grid', gap: 12 }}>
            {head ? (level === 2
              ? <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-lg)', fontWeight: 600, color: 'var(--uk-color-heading)' }}>{head}</h2>
              : <h3 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-lg)', fontWeight: 600, color: 'var(--uk-color-heading)' }}>{head}</h3>) : null}
            <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: 0, padding: 0, listStyle: 'none' }}>
              {g.pills.map((x) => (
                <li key={x.key}>
                  <a className="gift-pill" href={x.href} style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 18px', borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-ink)', fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-md)', fontWeight: 500, textDecoration: 'none', boxShadow: 'inset 0 0 0 2px transparent, 0 2px 0 color-mix(in oklch, var(--uk-color-ink) 10%, transparent)' }}>
                    {x.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
  const card = feature ? (
    <a href={feature.url} className="gift-feature" style={{ position: 'relative', display: 'grid', alignContent: 'end', minHeight: 340, overflow: 'hidden', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)', color: 'inherit', textDecoration: 'none' }}>
      {feature.image ? (
        <span className="gift-feature-photo" style={{ position: 'absolute', inset: 0 }}><Image image={feature.image} alt="" sizes="(max-width: 900px) 92vw, 460px" /></span>
      ) : (
        <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: TINT.sun, color: 'var(--uk-color-accent)' }}><Icon name="gift" size={96} /></span>
      )}
      <span style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, margin: 14, padding: '14px 16px', borderRadius: 'var(--uk-radius-md)', background: 'var(--uk-color-surface)' }}>
        <span style={{ display: 'grid', gap: 2, minWidth: 0 }}>
          <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-lg)', fontWeight: 600, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{feature.name}</span>
          {p.feature_label ? <span style={{ fontSize: 'var(--uk-text-sm)', fontWeight: 600, color: 'var(--uk-color-accent)' }}>{p.feature_label}</span> : null}
        </span>
        <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', width: 40, height: 40, borderRadius: 999, background: 'var(--uk-color-accent)', color: 'var(--uk-color-on-accent)' }}><Icon name="arrow" size={18} /></span>
      </span>
    </a>
  ) : null;
  return (
    <section className="gifts" style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-sm) 0', ...sectionColours(p) }}>
      <Container>
        <div className="gift-panel" style={{ position: 'relative', overflow: 'hidden', display: 'grid', gridTemplateColumns: card && groups.length ? 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))' : 'minmax(0, 1fr)', alignItems: 'stretch', gap: 'clamp(28px, 4vw, 56px)', padding: 'clamp(24px, 4vw, 56px)', borderRadius: 'clamp(24px, 3vw, 40px)', background: tone }}>
          <svg viewBox="0 0 120 120" width="160" height="160" aria-hidden="true" style={{ position: 'absolute', insetInlineEnd: -40, top: -40, opacity: 0.5, fill: 'var(--uk-color-surface)' }}><circle cx="60" cy="60" r="60" /></svg>
          {groups.length ? finder : null}
          {card}
        </div>
      </Container>
    </section>
  );
}

export const styles = `
& .gift-pill:hover { box-shadow: inset 0 0 0 2px var(--uk-color-ink), 0 2px 0 transparent; }
& .gift-pill:focus-visible { outline: 3px solid var(--uk-color-ink); outline-offset: 2px; }
& .gift-feature-photo img { width: 100%; height: 100%; object-fit: cover; }
& .gift-feature:focus-visible { outline: 3px solid var(--uk-color-ink); outline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) {
  & .gift-pill { transition: transform .2s cubic-bezier(.2,.8,.2,1.4), box-shadow .2s; }
  & .gift-pill:hover { transform: translateY(-2px); }
  & .gift-feature-photo img { transition: transform .8s cubic-bezier(.2,.7,.2,1); }
  & .gift-feature:hover .gift-feature-photo img { transform: scale(1.05); }
}
`;
