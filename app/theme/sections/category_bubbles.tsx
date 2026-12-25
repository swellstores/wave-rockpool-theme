import { Container, Eyebrow, Heading, Icon, Image, sectionColours } from 'ui-kit';
import type { CollectionData, SiteInfo, Translate } from 'ui-kit';

// The store's categories as round, characterful tiles: each category's own photo in a circle (or a soft square) on a
// crayon tint that changes from tile to tile, its name under it, a little tilt and lift on hover. Without a photo the
// tile shows the name's first letter, large, in the heading face. The list: the store's top categories (or picked
// ones), or a category's subcategories (on a category page: its own), or the categories page's own list, whose heading
// is the page's. Everything comes from Swell's categories.
export const schema = {
  label: 'Category bubbles',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Shop by category' },
    { id: 'link_label', type: 'text', label: 'Link label', default: 'All categories' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/categories' },
    { id: 'source', type: 'select', label: 'Show', options: ['categories', 'subcategories'], default: 'categories' },
    { id: 'collections', type: 'collection_list', label: 'Categories', help: 'Used when showing categories.', max: 24, default: { from: 'top', limit: 8 } },
    { id: 'collection', type: 'collection', label: 'Whose subcategories', help: 'On a category page, use "current" for its own.' },
    { id: 'page_list', type: 'select', label: 'The categories page\'s own list', help: 'The heading is the page\'s own.', options: ['no', 'yes'], default: 'no' },
    { id: 'shape', type: 'select', label: 'Tile shape', options: ['circle', 'soft square'], default: 'circle' },
    { id: 'image_fit', type: 'select', label: 'Photos', help: 'The fit option shows the whole photo inside the tile.', options: ['fill', 'fit'], default: 'fill' },
    { id: 'size', type: 'select', label: 'Tile size', options: ['large', 'small'], default: 'large' },
    { id: 'layout', type: 'select', label: 'On phones', options: ['wrap', 'row'], default: 'row' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'sand', 'sky', 'sun', 'mint', 'peach', 'lilac'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; link_label?: string; link_href?: string; source?: string; collections?: CollectionData[] | null; collection?: CollectionData | null;
  page_list?: string; shape?: string; image_fit?: string; size?: string; layout?: string; tone?: string;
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
// Each tile's resting tilt (degrees), so a row looks hand-placed; hover straightens it.
const TILTS = ['-3deg', '2deg', '-1.5deg', '3deg', '-2deg', '1deg'];

type Tile = { key: string; name: string; url: string; image: CollectionData['image'] };

export default function CategoryBubbles(p: Props) {
  const { t, site } = p;
  const own = p.page_list === 'yes' && site?.page.kind === 'categories';
  // the chosen list only (an unset data field is a labeled sample in the editor, so nothing falls back silently)
  const parent = p.source === 'subcategories' && p.collection && typeof p.collection === 'object' ? p.collection : null;
  const tiles: Tile[] = p.source === 'subcategories'
    ? (parent && Array.isArray(parent.children) ? parent.children : []).map((k) => ({ key: k.slug, name: k.name, url: k.url, image: k.image }))
    : (Array.isArray(p.collections) ? p.collections : []).filter((c) => c && c.url && c.name).map((c) => ({ key: c.id, name: c.name, url: c.url, image: c.image }));
  if (!tiles.length && !(own && t('collection.no_categories'))) return null;
  const square = p.shape === 'soft square';
  const small = p.size === 'small';
  const fit = p.image_fit === 'fit';
  const row = p.layout !== 'wrap';
  const least = small ? 104 : 148;
  const heading = own ? p.heading || site?.page.title || '' : p.heading;
  const level = heading ? 3 : 2;
  const tone = p.tone && p.tone !== 'page' && Object.hasOwn(TINT, p.tone) ? TINT[p.tone] : undefined;
  // a bubble never takes the band's own tint, where it would vanish
  const crayons = CYCLE.filter((x) => x !== p.tone);
  const items = tiles.map((c, i) => {
    const turn = i % crayons.length;
    const crayon = crayons[turn];
    const lean = i % TILTS.length;
    const initial = [...c.name.trim()][0] ?? '';
    const name = <span className="bubble-name" style={{ display: 'block', fontFamily: 'var(--uk-font-heading)', fontSize: small ? 'var(--uk-text-sm)' : 'var(--uk-text-md)', fontWeight: 500, lineHeight: 1.25, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{c.name}</span>;
    return (
      <li key={c.key} className="bubble-item" style={{ minWidth: 0, scrollSnapAlign: 'start' }}>
        <a href={c.url} className="bubble" style={{ display: 'grid', justifyItems: 'center', gap: 12, color: 'inherit', textDecoration: 'none', textAlign: 'center' }}>
          <span className="bubble-disc" style={{ position: 'relative', display: 'grid', placeItems: 'center', width: '100%', aspectRatio: '1 / 1', overflow: 'hidden', borderRadius: square ? 'var(--uk-radius-lg)' : '50%', background: TINT[crayon], rotate: TILTS[lean] }}>
            {c.image ? (
              <span style={{ position: 'absolute', inset: fit ? '14%' : 0, display: 'block' }}>
                <Image image={c.image} alt="" sizes={small ? '120px' : '(max-width: 600px) 40vw, 200px'} />
              </span>
            ) : (
              <span aria-hidden="true" style={{ fontFamily: 'var(--uk-font-heading)', fontSize: small ? 40 : 'clamp(44px, 6vw, 64px)', fontWeight: 600, lineHeight: 1, color: 'var(--uk-color-ink)' }}>{initial}</span>
            )}
          </span>
          {level === 2 ? <h2 style={{ margin: 0, fontSize: 'inherit', fontWeight: 'inherit' }}>{name}</h2> : <h3 style={{ margin: 0, fontSize: 'inherit', fontWeight: 'inherit' }}>{name}</h3>}
        </a>
      </li>
    );
  });
  return (
    <section className="bubbles" style={{ overflowWrap: 'anywhere', padding: own ? 'var(--uk-space-7) 0 var(--uk-section-sm)' : 'var(--uk-section-sm) 0', background: tone, ...sectionColours(p) }}>
      <Container>
        {own && !heading ? <h1 className="uk-visually-hidden">{site?.page.title}</h1> : null}
        {p.eyebrow || heading || p.link_label ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', columnGap: 24, rowGap: 10, marginBottom: 'var(--uk-space-6)' }}>
            <div>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {heading ? <Heading level={own ? 1 : 2} size={own ? 'xl' : 'md'}>{heading}</Heading> : null}
            </div>
            {p.link_label && !own ? (
              <a className="uk-link" href={p.link_href} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {p.link_label}
                <Icon name="arrow" size={16} />
              </a>
            ) : null}
          </div>
        ) : null}
        {items.length ? (
          <ul className={row ? 'bubble-list bubble-list--row' : 'bubble-list'} style={{ position: 'relative', display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${least}px, 1fr))`, gap: small ? '20px 16px' : '28px 24px', margin: 0, padding: '6px 4px 8px', listStyle: 'none' }}>
            {items}
          </ul>
        ) : <p style={{ margin: 0, fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{t('collection.no_categories')}</p>}
      </Container>
    </section>
  );
}

export const styles = `
& .bubble-disc img { width: 100%; height: 100%; object-fit: cover; }
& .bubble:hover .bubble-name { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
& .bubble:focus-visible { outline: none; }
& .bubble:focus-visible .bubble-disc { outline: 3px solid var(--uk-color-ink); outline-offset: 4px; }
@media (prefers-reduced-motion: no-preference) {
  & .bubble-disc { transition: rotate .35s cubic-bezier(.2,.8,.2,1.3), transform .35s cubic-bezier(.2,.8,.2,1.3); }
  & .bubble:hover .bubble-disc, & .bubble:focus-visible .bubble-disc { rotate: 0deg !important; transform: translateY(-6px) scale(1.04); }
}
@media (max-width: 700px) {
  & .bubble-list--row { grid-template-columns: none !important; grid-auto-flow: column; grid-auto-columns: 38%; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 14px !important; }
  & .bubble-list--row::-webkit-scrollbar { height: 6px; }
  & .bubble-list--row::-webkit-scrollbar-thumb { background: var(--uk-color-line-strong); border-radius: 999px; }
}
`;
