import { Container, Icon, Image, sectionColours } from 'ui-kit';
import type { ImageData, SiteInfo } from 'ui-kit';

// Two or three big, cheerful cards that point shoppers somewhere (new arrivals, a gift guide, a category): each a
// crayon-colored panel with the merchant's words, a pill button and a photo in a circle, or, without a photo, a small
// doodle in the store's colors so a new store looks finished. The whole card is the link.
export const schema = {
  label: 'Promo cards',
  fields: [
    {
      id: 'cards', type: 'list', label: 'Cards', min: 1, max: 3,
      item: [
        { id: 'eyebrow', type: 'text', label: 'Small line' },
        { id: 'heading', type: 'text', label: 'Heading' },
        { id: 'text', type: 'text', label: 'Text' },
        { id: 'link_label', type: 'text', label: 'Button' },
        { id: 'link_href', type: 'url', label: 'Link' },
        { id: 'image', type: 'image', label: 'Photo' },
        { id: 'tone', type: 'select', label: 'Color', options: ['sun', 'sky', 'peach', 'mint', 'lilac', 'accent'], default: 'sun' },
        { id: 'doodle', type: 'select', label: 'Doodle', help: 'Shown when there is no photo.', options: ['stars', 'gift', 'blocks', 'heart'], default: 'stars' },
      ],
      default: [
        { eyebrow: 'Just landed', heading: 'New arrivals', text: 'See what\'s just arrived.', link_label: 'Shop new arrivals', link_href: '/products?sort=newest', tone: 'mint', doodle: 'blocks' },
        { eyebrow: 'Gift ideas', heading: 'Shop gifts', text: 'Ideas for every age and budget.', link_label: 'Find a gift', link_href: '/categories', tone: 'peach', doodle: 'gift' },
      ],
    },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Card = { eyebrow?: string; heading?: string; text?: string; link_label?: string; link_href?: string; image?: ImageData | null; tone?: string; doodle?: string };
type Props = { site?: SiteInfo; cards?: Card[]; background_colour?: string; text_colour?: string; accent_colour?: string };

const TINT: Record<string, string> = {
  sun: 'color-mix(in oklch, var(--uk-color-highlight) 30%, var(--uk-color-bg))',
  sky: 'color-mix(in oklch, var(--uk-color-accent) 16%, var(--uk-color-bg))',
  peach: 'color-mix(in oklch, var(--uk-color-sale) 16%, var(--uk-color-bg))',
  mint: 'color-mix(in oklch, var(--uk-color-success) 20%, var(--uk-color-bg))',
  lilac: 'color-mix(in oklch, color-mix(in oklch, var(--uk-color-accent) 50%, var(--uk-color-sale)) 16%, var(--uk-color-bg))',
  accent: 'var(--uk-color-accent-strong)',
};

function Doodle({ kind }: { kind: string }) {
  if (kind === 'gift') {
    return (
      <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
        <rect x="18" y="46" width="84" height="62" rx="12" style={{ fill: 'var(--uk-color-sale)' }} />
        <rect x="12" y="34" width="96" height="22" rx="8" style={{ fill: 'var(--uk-color-highlight)' }} />
        <rect x="53" y="34" width="14" height="74" style={{ fill: 'var(--uk-color-surface)' }} />
        <path d="M60 34c-10-18-30-18-28-4s20 6 28 4zM60 34c10-18 30-18 28-4s-20 6-28 4z" style={{ fill: 'none', stroke: 'var(--uk-color-accent)', strokeWidth: 6, strokeLinejoin: 'round' }} />
      </svg>
    );
  }
  if (kind === 'blocks') {
    return (
      <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
        <rect x="14" y="62" width="44" height="44" rx="10" style={{ fill: 'var(--uk-color-accent)' }} />
        <rect x="62" y="62" width="44" height="44" rx="10" style={{ fill: 'var(--uk-color-sale)' }} />
        <rect x="38" y="16" width="44" height="44" rx="10" transform="rotate(-8 60 38)" style={{ fill: 'var(--uk-color-highlight)' }} />
        <circle cx="36" cy="84" r="8" style={{ fill: 'var(--uk-color-surface)' }} />
        <path d="M84 74l9 16H75z" style={{ fill: 'var(--uk-color-surface)' }} />
      </svg>
    );
  }
  if (kind === 'heart') {
    return (
      <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
        <path d="M60 104S16 78 16 46a22 22 0 0 1 44-6 22 22 0 0 1 44 6c0 32-44 58-44 58z" style={{ fill: 'var(--uk-color-sale)' }} />
        <path d="M96 20l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" style={{ fill: 'var(--uk-color-highlight)' }} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
      <path d="M60 10l12 30 30 12-30 12-12 30-12-30-30-12 30-12z" style={{ fill: 'var(--uk-color-highlight)' }} />
      <path d="M98 70l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" style={{ fill: 'var(--uk-color-accent)' }} />
      <circle cx="22" cy="98" r="10" style={{ fill: 'var(--uk-color-sale)' }} />
    </svg>
  );
}

export default function PromoCards(p: Props) {
  const cards = (Array.isArray(p.cards) ? p.cards : []).filter((c) => c && (c.heading || c.text || c.image)).slice(0, 3);
  if (!cards.length) return null;
  return (
    <section className="promos" style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-sm) 0', ...sectionColours(p) }}>
      <Container>
        <ul style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${cards.length === 3 ? 300 : 380}px), 1fr))`, gap: 20, margin: 0, padding: 0, listStyle: 'none' }}>
          {cards.map((c, i) => {
            const dark = c.tone === 'accent';
            const background = c.tone && Object.hasOwn(TINT, c.tone) ? TINT[c.tone] : TINT.sun;
            const ink = dark ? 'var(--uk-color-on-accent)' : 'var(--uk-color-heading)';
            const muted = dark ? 'var(--uk-color-on-accent-muted)' : 'var(--uk-color-text-muted)';
            const inner = (
              <>
                <span style={{ display: 'grid', gap: 10, alignContent: 'center', minWidth: 0, position: 'relative', zIndex: 1 }}>
                  {c.eyebrow ? <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-sm)', fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: muted }}>{c.eyebrow}</span> : null}
                  {c.heading ? <span className="promo-title" style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(26px, 2.8vw, 36px)', fontWeight: 600, lineHeight: 1.08, color: ink, textWrap: 'balance' }}>{c.heading}</span> : null}
                  {c.text ? <span style={{ fontSize: 'var(--uk-text-md)', color: muted }}>{c.text}</span> : null}
                  {c.link_label ? (
                    <span className="promo-cta" style={{ justifySelf: 'start', display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, marginTop: 6, padding: '0 20px', borderRadius: 999, background: dark ? 'var(--uk-color-bg)' : 'var(--uk-color-accent)', color: dark ? 'var(--uk-color-accent-strong)' : 'var(--uk-color-on-accent)', fontSize: 'var(--uk-text-sm)', fontWeight: 700 }}>
                      {c.link_label}
                      <Icon name="arrow" size={16} />
                    </span>
                  ) : null}
                </span>
                <span className="promo-art" aria-hidden="true" style={{ position: 'relative', flex: 'none', width: cards.length === 3 ? 'clamp(88px, 8.5vw, 116px)' : 'clamp(104px, 12vw, 170px)', aspectRatio: '1 / 1', alignSelf: 'center' }}>
                  {c.image?.url ? (
                    <span style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '50%', border: '6px solid var(--uk-color-surface)' }}><Image image={c.image} alt="" sizes="180px" /></span>
                  ) : (
                    <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', borderRadius: '50%', background: dark ? 'var(--uk-color-accent)' : 'var(--uk-color-surface)', padding: '16%' }}><Doodle kind={c.doodle ?? 'stars'} /></span>
                  )}
                </span>
              </>
            );
            return (
              <li key={i} style={{ display: 'flex', minWidth: 0 }}>
                {c.link_href ? (
                  <a href={c.link_href} className="promo-card" style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', gap: 20, width: '100%', minHeight: 230, padding: 'clamp(22px, 3vw, 34px)', overflow: 'hidden', borderRadius: 'clamp(22px, 2.6vw, 34px)', background, color: ink, textDecoration: 'none' }}>{inner}</a>
                ) : (
                  <div className="promo-card" style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', gap: 20, width: '100%', minHeight: 230, padding: 'clamp(22px, 3vw, 34px)', overflow: 'hidden', borderRadius: 'clamp(22px, 2.6vw, 34px)', background, color: ink }}>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

export const styles = `
& .promo-art img { width: 100%; height: 100%; object-fit: cover; }
& .promo-card:focus-visible { outline: 3px solid var(--uk-color-ink); outline-offset: 3px; }
& a.promo-card:hover .promo-title { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; }
@media (max-width: 480px) {
  & .promo-card { grid-template-columns: minmax(0, 1fr) !important; }
  & .promo-art { order: -1; width: 96px !important; }
}
@media (prefers-reduced-motion: no-preference) {
  & .promo-art { transition: transform .45s cubic-bezier(.2,.8,.2,1.3); }
  & a.promo-card:hover .promo-art { transform: rotate(-6deg) scale(1.06); }
  & .promo-cta { transition: transform .2s cubic-bezier(.2,.8,.2,1.4); }
  & a.promo-card:hover .promo-cta { transform: translateX(calc(4px * var(--uk-dir, 1))); }
}
`;
