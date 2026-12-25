import { Breadcrumbs, Container, Image, RichText } from 'ui-kit';
import type { CollectionData, SiteInfo, Translate } from 'ui-kit';

// A category's playful opening: on a crayon-tinted band, the trail (Home › its parent › it), its name large, its
// description, how many products it has (on its own page, when Swell gives the count) and its subcategories as
// friendly pills; its photo, when it has one, in a soft blob beside them. Without a category (another page) it shows
// the heading and text set here, and nothing when those are empty too.
export const schema = {
  label: 'Category hero',
  fields: [
    { id: 'collection', type: 'collection', label: 'Category', default: 'current' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Shown when the page has no category.' },
    { id: 'text', type: 'textarea', label: 'Text', help: 'Shown when the page has no category.' },
    { id: 'show_image', type: 'select', label: 'Category photo', options: ['show', 'hide'], default: 'show' },
    { id: 'show_children', type: 'select', label: 'Subcategories', options: ['show', 'hide'], default: 'show' },
    { id: 'show_count', type: 'select', label: 'Product count', options: ['show', 'hide'], default: 'show' },
    { id: 'tone', type: 'select', label: 'Background', options: ['sky', 'sun', 'mint', 'peach', 'lilac', 'sand', 'page'], default: 'sky' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  collection?: CollectionData | null; heading?: string; text?: string; show_image?: string; show_children?: string; show_count?: string; tone?: string;
};

const TINT: Record<string, string> = {
  sun: 'color-mix(in oklch, var(--uk-color-highlight) 30%, var(--uk-color-bg))',
  sky: 'color-mix(in oklch, var(--uk-color-accent) 16%, var(--uk-color-bg))',
  peach: 'color-mix(in oklch, var(--uk-color-sale) 16%, var(--uk-color-bg))',
  mint: 'color-mix(in oklch, var(--uk-color-success) 20%, var(--uk-color-bg))',
  lilac: 'color-mix(in oklch, color-mix(in oklch, var(--uk-color-accent) 50%, var(--uk-color-sale)) 16%, var(--uk-color-bg))',
  sand: 'var(--uk-color-muted-bg)',
};

export default function CollectionHero(p: Props) {
  const { t } = p;
  const c = p.collection && typeof p.collection === 'object' ? p.collection : null;
  const title = c ? c.name : p.heading;
  const description = c && Array.isArray(c.description) ? c.description : [];
  const image = c && p.show_image !== 'hide' ? c.image : null;
  const children = c && p.show_children !== 'hide' && Array.isArray(c.children) ? c.children : [];
  const count = c && p.show_count !== 'hide' && typeof c.count === 'number' && c.count > 0 ? t('collection.count', { count: c.count }) : '';
  if (!title && !description.length && !p.text && !image) return null;
  // the page's heading only for the page's own category
  const own = !!c && p.site?.page.path === c.url;
  const toneKey = p.tone && Object.hasOwn(TINT, p.tone) ? p.tone : 'sky';
  const tone = p.tone === 'page' ? undefined : TINT[toneKey];
  const copy = (
    <div style={{ display: 'grid', gap: 'var(--uk-space-4)', alignContent: 'center', minWidth: 0, position: 'relative', zIndex: 1 }}>
      {c ? <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, c.parent, { name: c.name, url: c.url }]} label={t('navigation.breadcrumb')} /> : null}
      {title ? (own ? (
        <h1 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(38px, 5.4vw, 64px)', fontWeight: 600, lineHeight: 1.04, letterSpacing: '-.015em', color: 'var(--uk-color-heading)', textWrap: 'balance' }}>{title}</h1>
      ) : (
        <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(34px, 4.6vw, 54px)', fontWeight: 600, lineHeight: 1.06, letterSpacing: '-.015em', color: 'var(--uk-color-heading)', textWrap: 'balance' }}>{title}</h2>
      )) : null}
      {description.length ? (
        <div className="hero-copy" style={{ maxWidth: '58ch', fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-text-muted)' }}><RichText value={description} /></div>
      ) : !c && p.text ? <p style={{ margin: 0, maxWidth: '58ch', fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
      {count ? <p style={{ justifySelf: 'start', margin: 0, padding: '4px 12px', borderRadius: 999, background: 'var(--uk-color-surface)', fontSize: 'var(--uk-text-sm)', fontWeight: 600, color: 'var(--uk-color-ink)', fontVariantNumeric: 'tabular-nums' }}>{count}</p> : null}
      {children.length ? (
        <nav aria-label={t('collection.subcategories') || undefined}>
          <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: 0, padding: 0, listStyle: 'none' }}>
            {children.map((k) => (
              <li key={k.slug}>
                <a className="kid-pill" href={k.url} style={{ display: 'inline-flex', alignItems: 'center', minHeight: 42, padding: '0 16px', borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-ink)', fontFamily: 'var(--uk-font-heading)', fontWeight: 500, textDecoration: 'none' }}>{k.name}</a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
  return (
    <section className="cat-hero" style={{ position: 'relative', overflow: 'hidden', padding: 'clamp(28px, 4vw, 56px) 0', background: tone }}>
      <svg viewBox="0 0 40 40" width="140" height="140" aria-hidden="true" style={{ position: 'absolute', insetInlineStart: -50, bottom: -60, fill: 'var(--uk-color-surface)', opacity: 0.55 }}><circle cx="20" cy="20" r="20" /></svg>
      <svg className="cat-star" viewBox="0 0 40 40" width="26" height="26" aria-hidden="true" style={{ position: 'absolute', insetInlineEnd: '4%', top: '14%', fill: 'var(--uk-color-highlight)' }}><path d="M20 3l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" /></svg>
      <Container>
        {image ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', alignItems: 'center', gap: 'clamp(24px, 5vw, 64px)' }}>
            {copy}
            <div className="cat-photo" style={{ position: 'relative', justifySelf: 'center', width: '100%', maxWidth: 460, aspectRatio: '5 / 4' }}>
              <span aria-hidden="true" style={{ position: 'absolute', insetBlock: '8% -5%', insetInline: '6% -3%', borderRadius: '58% 42% 46% 54% / 48% 56% 44% 52%', background: TINT.sun }} />
              <span style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '46% 54% 42% 58% / 52% 44% 56% 48%', border: '6px solid var(--uk-color-surface)', background: 'var(--uk-color-tile)' }}>
                <Image image={image} sizes="(max-width: 700px) 240px, (max-width: 900px) 92vw, 460px" priority />
              </span>
            </div>
          </div>
        ) : copy}
      </Container>
    </section>
  );
}

export const styles = `
& .hero-copy p { margin: 0 0 .6em; }
& .hero-copy p:last-child { margin-bottom: 0; }
& .cat-photo img { width: 100%; height: 100%; object-fit: cover; }
& .kid-pill:hover { box-shadow: inset 0 0 0 2px var(--uk-color-ink); }
& .kid-pill:focus-visible { outline: 3px solid var(--uk-color-ink); outline-offset: 2px; }
@media (max-width: 700px) {
  & .cat-photo { max-width: 240px !important; justify-self: start !important; }
  & .cat-star { top: 14px !important; }
}
@media (prefers-reduced-motion: no-preference) {
  & .kid-pill { transition: transform .2s cubic-bezier(.2,.8,.2,1.4); }
  & .kid-pill:hover { transform: translateY(-2px); }
}
`;
