import { Container, Icon, Image, sectionColours } from 'ui-kit';
import type { ImageData, SiteInfo } from 'ui-kit';

// The home page's playful opening: the merchant's words and buttons beside a photo in a soft blob (or arch, circle,
// rounded square) on a crayon-tinted band with a few confetti shapes, an optional round sticker on the photo and up to
// three little promises under the buttons. Without a photo, a drawing in the store's own colors (a rainbow over
// stacked blocks and a ball) stands in, so a new store looks finished before it has photography. Everything shown is
// the merchant's own copy; nothing here states a fact about the store.
export const schema = {
  label: 'Playful hero',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Small line above the heading', default: 'Toys and gifts' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Discover our latest products' },
    { id: 'text', type: 'textarea', label: 'Text', default: 'Shop toys, books and gifts for every age.' },
    { id: 'primary_label', type: 'text', label: 'Main button', default: 'Shop toys' },
    { id: 'primary_href', type: 'url', label: 'Main button link', default: '/products' },
    { id: 'secondary_label', type: 'text', label: 'Second button', default: 'Shop by category' },
    { id: 'secondary_href', type: 'url', label: 'Second button link', default: '/categories' },
    { id: 'image', type: 'image', label: 'Photo' },
    { id: 'image_shape', type: 'select', label: 'Photo shape', options: ['blob', 'arch', 'circle', 'rounded'], default: 'blob' },
    { id: 'sticker', type: 'text', label: 'Round sticker on the photo', help: 'Use a few words.' },
    { id: 'art', type: 'select', label: 'Drawing when there is no photo', options: ['toys', 'none'], default: 'toys' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['split', 'centered'], default: 'split' },
    { id: 'tone', type: 'select', label: 'Background', options: ['sun', 'sky', 'mint', 'peach', 'lilac', 'sand', 'page'], default: 'sun' },
    { id: 'confetti', type: 'select', label: 'Confetti shapes', options: ['show', 'hide'], default: 'show' },
    {
      id: 'notes', type: 'list', label: 'Little promises under the buttons', help: 'Write your own. For example, free gift wrap.', max: 3,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['gift', 'truck', 'heart', 'star', 'leaf', 'shield', 'sparkle', 'return'], default: 'gift' },
        { id: 'text', type: 'text', label: 'Text' },
      ],
      default: [],
    },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  site?: SiteInfo;
  eyebrow?: string; heading?: string; text?: string; primary_label?: string; primary_href?: string; secondary_label?: string; secondary_href?: string;
  image?: ImageData | null; image_shape?: string; sticker?: string; art?: string; layout?: string; tone?: string; confetti?: string;
  notes?: { icon?: string; text?: string }[]; background_colour?: string; text_colour?: string; accent_colour?: string;
};

const TINT: Record<string, string> = {
  sun: 'color-mix(in oklch, var(--uk-color-highlight) 30%, var(--uk-color-bg))',
  sky: 'color-mix(in oklch, var(--uk-color-accent) 16%, var(--uk-color-bg))',
  peach: 'color-mix(in oklch, var(--uk-color-sale) 16%, var(--uk-color-bg))',
  mint: 'color-mix(in oklch, var(--uk-color-success) 20%, var(--uk-color-bg))',
  lilac: 'color-mix(in oklch, color-mix(in oklch, var(--uk-color-accent) 50%, var(--uk-color-sale)) 16%, var(--uk-color-bg))',
  sand: 'var(--uk-color-muted-bg)',
};
// The second tint behind the photo, so it stands out from the band.
const PARTNER: Record<string, string> = { sun: 'sky', sky: 'sun', peach: 'mint', mint: 'peach', lilac: 'sun', sand: 'sky', page: 'sun' };
const SHAPES: Record<string, string> = {
  blob: '58% 42% 46% 54% / 48% 56% 44% 52%',
  arch: '999px 999px 28px 28px',
  circle: '50%',
  rounded: 'var(--uk-radius-lg)',
};
const ICONS = ['gift', 'truck', 'heart', 'star', 'leaf', 'shield', 'sparkle', 'return'] as const;

// A drawing in the store's colors: a rainbow over two clouds, three stacked blocks, a striped ball and sparkles.
function ToyArt() {
  return (
    <svg viewBox="0 0 400 360" width="100%" height="100%" aria-hidden="true" focusable="false" className="hero-art" style={{ display: 'block', overflow: 'visible' }}>
      <path d="M58 250a142 142 0 0 1 284 0" style={{ fill: 'none', stroke: 'var(--uk-color-sale)', strokeWidth: 30, strokeLinecap: 'round' }} />
      <path d="M92 250a108 108 0 0 1 216 0" style={{ fill: 'none', stroke: 'var(--uk-color-highlight)', strokeWidth: 30, strokeLinecap: 'round' }} />
      <path d="M126 250a74 74 0 0 1 148 0" style={{ fill: 'none', stroke: 'var(--uk-color-accent)', strokeWidth: 30, strokeLinecap: 'round' }} />
      <g style={{ fill: 'var(--uk-color-surface)' }}>
        <circle cx="52" cy="262" r="26" /><circle cx="84" cy="254" r="32" /><circle cx="114" cy="266" r="22" /><rect x="34" y="262" width="96" height="26" rx="13" />
        <circle cx="300" cy="262" r="22" /><circle cx="330" cy="252" r="30" /><circle cx="360" cy="266" r="22" /><rect x="282" y="262" width="96" height="26" rx="13" />
      </g>
      <g className="hero-blocks">
        <rect x="128" y="276" width="70" height="70" rx="16" style={{ fill: 'var(--uk-color-accent)' }} />
        <rect x="204" y="276" width="70" height="70" rx="16" style={{ fill: 'var(--uk-color-success)' }} />
        <rect x="166" y="202" width="70" height="70" rx="16" transform="rotate(-8 201 237)" style={{ fill: 'var(--uk-color-highlight)' }} />
        <circle cx="163" cy="311" r="13" style={{ fill: 'var(--uk-color-surface)', opacity: 0.85 }} />
        <path d="M226 300l12 22h-24z" style={{ fill: 'var(--uk-color-surface)', opacity: 0.85 }} />
        <rect x="190" y="226" width="22" height="22" rx="5" transform="rotate(-8 201 237)" style={{ fill: 'var(--uk-color-surface)', opacity: 0.85 }} />
      </g>
      <g className="hero-ball">
        <circle cx="318" cy="318" r="34" style={{ fill: 'var(--uk-color-sale)' }} />
        <path d="M288 302c20 8 42 8 60 0M290 332c18 8 40 8 56 0" style={{ fill: 'none', stroke: 'var(--uk-color-surface)', strokeWidth: 7, strokeLinecap: 'round' }} />
      </g>
      <g style={{ fill: 'var(--uk-color-highlight)' }} className="hero-sparkles">
        <path d="M64 120l7 17 17 7-17 7-7 17-7-17-17-7 17-7z" />
        <path d="M344 96l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" style={{ fill: 'var(--uk-color-accent)' }} />
        <path d="M206 34l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" style={{ fill: 'var(--uk-color-success)' }} />
      </g>
    </svg>
  );
}

// Confetti around the band's edges (decorative).
function Confetti() {
  return (
    <span aria-hidden="true" className="hero-confetti" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <svg viewBox="0 0 40 40" width="34" height="34" className="hero-bob" style={{ position: 'absolute', top: '12%', insetInlineStart: '3%', fill: 'var(--uk-color-accent)', opacity: 0.85 }}><circle cx="20" cy="20" r="14" /></svg>
      <svg viewBox="0 0 80 24" width="74" height="22" className="hero-bob hero-bob--slow" style={{ position: 'absolute', bottom: '14%', insetInlineStart: '42%', fill: 'none', stroke: 'var(--uk-color-sale)', strokeWidth: 5, strokeLinecap: 'round' }}><path d="M4 16c8-12 16-12 24 0s16 12 24 0 16-12 24 0" /></svg>
      <svg viewBox="0 0 40 40" width="28" height="28" className="hero-bob hero-bob--slow" style={{ position: 'absolute', top: '8%', insetInlineEnd: '6%', fill: 'var(--uk-color-success)' }}><rect x="7" y="7" width="26" height="26" rx="7" transform="rotate(18 20 20)" /></svg>
      <svg viewBox="0 0 40 40" width="24" height="24" className="hero-bob" style={{ position: 'absolute', bottom: '10%', insetInlineEnd: '3%', fill: 'var(--uk-color-highlight)' }}><path d="M20 3l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" /></svg>
    </span>
  );
}

export default function PlayHero(p: Props) {
  const tone = p.tone && Object.hasOwn(TINT, p.tone) ? p.tone : p.tone === 'page' ? 'page' : 'sun';
  const band = tone === 'page' ? undefined : TINT[tone];
  const partnerKey = PARTNER[tone] ?? 'sky';
  const partner = TINT[partnerKey];
  const shape = p.image_shape && Object.hasOwn(SHAPES, p.image_shape) ? SHAPES[p.image_shape] : SHAPES.blob;
  const centered = p.layout === 'centered';
  const level1 = p.site?.page.kind === 'home';
  const image = p.image && typeof p.image === 'object' && p.image.url ? p.image : null;
  const notes = (Array.isArray(p.notes) ? p.notes : []).filter((n) => n && n.text).slice(0, 3);
  const showArt = !image && p.art !== 'none';
  const words = (
    <div className="hero-words" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--uk-space-5)', justifyItems: centered ? 'center' : 'start', textAlign: centered ? 'center' : 'start', maxWidth: centered ? 760 : 620, margin: centered ? '0 auto' : undefined, position: 'relative', zIndex: 1 }}>
      {p.eyebrow ? (
        <p style={{ display: 'inline-flex', alignItems: 'center', gap: 8, margin: 0, paddingBlock: 7, paddingInline: '10px 14px', borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-ink)', fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-sm)', fontWeight: 500, boxShadow: '0 2px 0 color-mix(in oklch, var(--uk-color-ink) 10%, transparent)' }}>
          <span style={{ display: 'inline-grid', color: 'var(--uk-color-accent)' }}><Icon name="sparkle" size={16} /></span>
          {p.eyebrow}
        </p>
      ) : null}
      {p.heading ? (level1 ? (
        <h1 className="hero-title" style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(40px, 6.2vw, 76px)', fontWeight: 600, lineHeight: 1.02, letterSpacing: '-.015em', color: 'var(--uk-color-heading)', textWrap: 'balance', overflowWrap: 'anywhere' }}>{p.heading}</h1>
      ) : (
        <h2 className="hero-title" style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(40px, 6.2vw, 76px)', fontWeight: 600, lineHeight: 1.02, letterSpacing: '-.015em', color: 'var(--uk-color-heading)', textWrap: 'balance', overflowWrap: 'anywhere' }}>{p.heading}</h2>
      )) : null}
      {p.text ? <p style={{ margin: 0, maxWidth: 34 * 16, fontSize: 'clamp(17px, 1.6vw, 20px)', lineHeight: 1.55, color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
      {p.primary_label || p.secondary_label ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: centered ? 'center' : 'flex-start' }}>
          {p.primary_label ? <a className="uk-button uk-button--primary hero-cta" href={p.primary_href}>{p.primary_label}<Icon name="arrow" size={18} /></a> : null}
          {p.secondary_label ? <a className="uk-button uk-button--secondary hero-cta" href={p.secondary_href} style={{ background: 'var(--uk-color-surface)' }}>{p.secondary_label}</a> : null}
        </div>
      ) : null}
      {notes.length ? (
        <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 22px', justifyContent: centered ? 'center' : 'flex-start', margin: 0, padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)', fontWeight: 600, color: 'var(--uk-color-ink)' }}>
          {notes.map((n, i) => (
            <li key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ display: 'inline-grid', placeItems: 'center', width: 30, height: 30, borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-accent)' }}>
                <Icon name={ICONS.includes(n.icon as (typeof ICONS)[number]) ? (n.icon as (typeof ICONS)[number]) : 'gift'} size={16} />
              </span>
              {n.text}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
  const visual = image || showArt ? (
    <div className="hero-visual" style={{ position: 'relative', justifySelf: 'center', width: '100%', maxWidth: centered ? 560 : 540, aspectRatio: image ? '1 / 1' : '10 / 9', zIndex: 1 }}>
      {image ? (
        <>
          <span aria-hidden="true" style={{ position: 'absolute', insetBlock: '6% -4%', insetInline: '8% -4%', borderRadius: shape, background: partner }} />
          <span className="hero-photo" style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: shape, border: '8px solid var(--uk-color-surface)', background: 'var(--uk-color-tile)', boxShadow: '0 22px 44px color-mix(in oklch, var(--uk-color-ink) 14%, transparent)' }}>
            <Image image={image} sizes="(max-width: 900px) 92vw, 540px" priority />
          </span>
        </>
      ) : (
        <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
          <span aria-hidden="true" style={{ position: 'absolute', inset: '4% 6% 0 6%', borderRadius: SHAPES.blob, background: partner }} />
          <span style={{ position: 'relative', width: '88%' }}><ToyArt /></span>
        </span>
      )}
      {p.sticker ? (
        <span className="hero-sticker" style={{ position: 'absolute', top: '2%', insetInlineEnd: '2%', zIndex: 2, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', alignItems: 'center', width: 'clamp(92px, 11vw, 124px)', height: 'clamp(92px, 11vw, 124px)', padding: 12, overflow: 'hidden', borderRadius: '50%', background: 'var(--uk-color-accent)', color: 'var(--uk-color-on-accent)', fontFamily: 'var(--uk-font-heading)', fontSize: p.sticker.split(/\s+/).some((w) => w.length > 9) ? 'clamp(11px, 1.1vw, 14px)' : 'clamp(15px, 1.5vw, 19px)', fontWeight: 600, lineHeight: 1.1, textAlign: 'center', transform: 'rotate(calc(10deg * var(--uk-dir, 1)))', boxShadow: '0 8px 20px color-mix(in oklch, var(--uk-color-ink) 20%, transparent)' }}>
          {p.sticker}
        </span>
      ) : null}
    </div>
  ) : null;
  return (
    <section className="hero" style={{ overflowWrap: 'anywhere', position: 'relative', overflow: 'hidden', padding: 'clamp(40px, 7vw, 96px) 0 clamp(48px, 8vw, 112px)', background: band, ...sectionColours(p) }}>
      {p.confetti !== 'hide' ? <Confetti /> : null}
      <Container>
        {centered ? (
          <div style={{ display: 'grid', gap: 'var(--uk-space-7)' }}>{words}{visual}</div>
        ) : (
          <div className="hero-split" style={{ display: 'grid', gridTemplateColumns: visual ? 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))' : 'minmax(0, 1fr)', alignItems: 'center', gap: 'clamp(32px, 5vw, 72px)' }}>
            {words}
            {visual}
          </div>
        )}
      </Container>
    </section>
  );
}

export const styles = `
& .hero-photo img { width: 100%; height: 100%; object-fit: cover; }
& .hero-cta { box-shadow: 0 3px 0 color-mix(in oklch, var(--uk-color-ink) 18%, transparent); }
& .hero-cta:active { transform: translateY(2px); box-shadow: none; }
@keyframes bob { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-10px) rotate(6deg); } }
@keyframes wobble { 0%, 100% { transform: rotate(calc(10deg * var(--uk-dir, 1))); } 50% { transform: rotate(calc(4deg * var(--uk-dir, 1))) scale(1.04); } }
@media (prefers-reduced-motion: no-preference) {
  & .hero-bob { animation: bob 6s ease-in-out infinite; }
  & .hero-bob--slow { animation-duration: 9s; animation-delay: -2s; }
  & .hero-sticker { animation: wobble 5s ease-in-out infinite; }
  & .hero-photo img { transition: transform 1.2s cubic-bezier(.2,.7,.2,1); }
  & .hero-visual:hover .hero-photo img { transform: scale(1.04); }
}
@media (max-width: 900px) {
  & .hero-words { justify-items: start; }
  & .hero-visual { max-width: 420px !important; }
  & .hero-confetti svg:nth-child(1), & .hero-confetti svg:nth-child(2) { display: none; }
}
@media (max-width: 560px) {
  & .hero-cta { flex: 1 1 100%; }
  & .hero-confetti svg { width: 22px; height: 22px; }
}
`;
