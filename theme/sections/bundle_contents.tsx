import { Container, Heading, Icon } from 'ui-kit';
import type { ProductData, SiteInfo, Translate } from 'ui-kit';

// What's inside a gift set: a Swell bundle product's own items, in their order, each with its quantity and a link to
// its page when it is for sale on its own. Shown only on a bundle product (nothing for any other product), under the
// anchor the product showcase's "N items in this set" link opens (24 px below a sticky header: the page's own scroll
// padding clears the header itself).
export const schema = {
  label: 'Gift set contents',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', default: 'What\'s in the set' },
    { id: 'text', type: 'textarea', label: 'Text under the heading' },
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'sand', 'sky', 'sun', 'mint', 'peach', 'lilac'], default: 'page' },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; heading?: string; text?: string; product?: ProductData | null; tone?: string };

const TINT: Record<string, string> = {
  sun: 'color-mix(in oklch, var(--uk-color-highlight) 30%, var(--uk-color-bg))',
  sky: 'color-mix(in oklch, var(--uk-color-accent) 16%, var(--uk-color-bg))',
  peach: 'color-mix(in oklch, var(--uk-color-sale) 16%, var(--uk-color-bg))',
  mint: 'color-mix(in oklch, var(--uk-color-success) 20%, var(--uk-color-bg))',
  lilac: 'color-mix(in oklch, color-mix(in oklch, var(--uk-color-accent) 50%, var(--uk-color-sale)) 16%, var(--uk-color-bg))',
  sand: 'var(--uk-color-muted-bg)',
};
const CYCLE = ['sun', 'sky', 'peach', 'mint', 'lilac'];

export default function BundleContents(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  const parts = item && item.type === 'bundle' && Array.isArray(item.bundle) ? item.bundle.filter((b) => b && typeof b.name === 'string' && b.name) : [];
  if (!parts.length) return null;
  const units = parts.reduce((n, b) => n + (b.quantity > 0 ? b.quantity : 1), 0);
  const tone = p.tone && p.tone !== 'page' && Object.hasOwn(TINT, p.tone) ? TINT[p.tone] : undefined;
  return (
    <section id="set-contents" className="set" style={{ padding: 'var(--uk-section-sm) 0', background: tone, scrollMarginTop: 24 }}>
      <Container>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px 24px', marginBottom: 'var(--uk-space-5)' }}>
          <div style={{ maxWidth: 640 }}>
            {p.heading ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', width: 44, height: 44, borderRadius: 999, background: TINT.sun, color: 'var(--uk-color-ink)' }}><Icon name="gift" size={22} /></span>
                <Heading level={2} size="md">{p.heading}</Heading>
              </span>
            ) : null}
            {p.text ? <p style={{ margin: 'var(--uk-space-2) 0 0', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
          </div>
          {t('set.count') ? <p style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-lg)', fontWeight: 500, color: 'var(--uk-color-ink)' }}>{t('set.count', { count: units })}</p> : null}
        </div>
        <ol className="set-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
          {parts.map((b, i) => {
            const turn = i % CYCLE.length;
            const crayon = CYCLE[turn];
            const name = b.url ? <a href={b.url} className="set-link" style={{ color: 'var(--uk-color-heading)', textDecoration: 'none' }}>{b.name}</a> : b.name;
            return (
              <li key={i} className="set-item" style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 76, padding: '14px 16px', borderRadius: 'var(--uk-radius-md)', background: TINT[crayon] }}>
                <span style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', minWidth: 46, height: 46, padding: '0 8px', borderRadius: 999, background: 'var(--uk-color-surface)', fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-lg)', fontWeight: 600, color: 'var(--uk-color-ink)', fontVariantNumeric: 'tabular-nums' }}>
                  <span aria-hidden="true">{`×${b.quantity > 0 ? b.quantity : 1}`}</span>
                  {t('set.quantity') ? <span className="uk-visually-hidden">{t('set.quantity', { count: b.quantity > 0 ? b.quantity : 1 })}</span> : null}
                </span>
                <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-md)', fontWeight: 500, lineHeight: 1.3, overflowWrap: 'anywhere' }}>{name}</span>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}

export const styles = `
& .set-link:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
& .set-link::after { content: ""; position: absolute; inset: 0; border-radius: var(--uk-radius-md); }
& .set-item { position: relative; }
& .set-item:has(.set-link:focus-visible) { outline: 3px solid var(--uk-color-ink); outline-offset: 2px; }
& .set-item:has(.set-link:focus-visible) .set-link { outline: none; }
@media (prefers-reduced-motion: no-preference) {
  & .set-item { transition: transform .25s cubic-bezier(.2,.8,.2,1.3); }
  & .set-item:has(.set-link):hover { transform: translateY(-3px); }
}
`;
