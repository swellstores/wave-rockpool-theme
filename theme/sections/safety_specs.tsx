import { Container, Heading, Icon } from 'ui-kit';
import type { ProductData, SiteInfo, Translate } from 'ui-kit';

// Safety, materials and specifications, for parents who check before they buy: the product's visible attributes from
// Swell as friendly tiles, each with an icon picked from its name (age, safety and certifications, materials, batteries,
// size, weight, care, origin, pieces, skills), and any warning attribute (a choking hazard, "not for under 3s") pulled
// out first as a clear notice with its exact wording. The merchant's own safety note can sit under the heading. The
// section shows only what the product holds; nothing without attributes or a note.
export const schema = {
  label: 'Safety and specs',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', default: 'Safety & specs' },
    { id: 'intro', type: 'textarea', label: 'Your safety note', help: 'Shown on every product. For example, the standards you test to.' },
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'leave_out', type: 'text', label: 'Attributes to leave out', help: 'Separate names with commas.' },
    { id: 'warning_names', type: 'text', label: 'Attributes shown as a safety warning', help: 'Enter words found in their names, separated by commas.', default: 'warning, caution, hazard, choking' },
    { id: 'tone', type: 'select', label: 'Background', options: ['sand', 'page', 'sky', 'mint'], default: 'sand' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  heading?: string; intro?: string; product?: ProductData | null; leave_out?: string; warning_names?: string; tone?: string;
};

const TINT: Record<string, string> = {
  sun: 'color-mix(in oklch, var(--uk-color-highlight) 30%, var(--uk-color-bg))',
  sky: 'color-mix(in oklch, var(--uk-color-accent) 16%, var(--uk-color-bg))',
  peach: 'color-mix(in oklch, var(--uk-color-sale) 16%, var(--uk-color-bg))',
  mint: 'color-mix(in oklch, var(--uk-color-success) 20%, var(--uk-color-bg))',
  lilac: 'color-mix(in oklch, color-mix(in oklch, var(--uk-color-accent) 50%, var(--uk-color-sale)) 16%, var(--uk-color-bg))',
  sand: 'var(--uk-color-muted-bg)',
};
const CYCLE = ['sky', 'sun', 'mint', 'peach', 'lilac'];
// An attribute's icon from its name, first match wins.
const KINDS: { re: RegExp; icon: 'sparkle' | 'shield' | 'leaf' | 'check' | 'ruler' | 'weight' | 'droplet' | 'globe' | 'box' | 'user' | 'star' | 'clock' }[] = [
  { re: /\bage/i, icon: 'sparkle' },
  { re: /safe|certif|standard|tested|complian|\bce\b|astm|en ?71|ukca|cpsia|toxic/i, icon: 'shield' },
  { re: /materia|fabric|wood|finish|paint|made of|filling|plastic|cotton|organic/i, icon: 'leaf' },
  { re: /batter|power|charg/i, icon: 'clock' },
  { re: /dimension|size|height|width|length|depth/i, icon: 'ruler' },
  { re: /weight/i, icon: 'weight' },
  { re: /care|wash|clean/i, icon: 'droplet' },
  { re: /origin|made in|country/i, icon: 'globe' },
  { re: /piece|part|content/i, icon: 'box' },
  { re: /player|people|child/i, icon: 'user' },
  { re: /skill|learn|develop|stem|benefit/i, icon: 'star' },
];
const words = (s: string | undefined) => (typeof s === 'string' ? s : '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);

export default function SafetySpecs(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  const skip = new Set(words(p.leave_out));
  const warn = words(typeof p.warning_names === 'string' ? p.warning_names : 'warning, caution, hazard, choking');
  const attrs = (item && Array.isArray(item.attributes) ? item.attributes : []).filter((a) => a && typeof a.name === 'string' && Array.isArray(a.values) && a.values.length && !skip.has(a.name.trim().toLowerCase()));
  const isWarning = (name: string) => warn.some((w) => name.toLowerCase().includes(w));
  const warnings = attrs.filter((a) => isWarning(a.name));
  const facts = attrs.filter((a) => !isWarning(a.name)).map((a) => ({ id: a.id, name: a.name, value: a.values.join(', '), icon: KINDS.find((k) => k.re.test(a.name))?.icon ?? 'check' }));
  if (!warnings.length && !facts.length && !p.intro) return null;
  const tone = p.tone && p.tone !== 'page' && Object.hasOwn(TINT, p.tone) ? TINT[p.tone] : undefined;
  return (
    <section className="specs" style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-sm) 0', background: tone }}>
      <Container>
        <div style={{ display: 'grid', gap: 'var(--uk-space-5)' }}>
          {p.heading || p.intro ? (
            <div style={{ display: 'grid', gap: 'var(--uk-space-3)', maxWidth: 720 }}>
              {p.heading ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                  <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', width: 44, height: 44, borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-accent)' }}><Icon name="shield" size={22} /></span>
                  <Heading level={2} size="md">{p.heading}</Heading>
                </span>
              ) : null}
              {p.intro ? <p style={{ margin: 0, fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{p.intro}</p> : null}
            </div>
          ) : null}
          {warnings.map((a) => (
            <div key={a.id} role="note" className="specs-warning" style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '16px 18px', borderRadius: 'var(--uk-radius-md)', background: TINT.sun, boxShadow: 'inset 0 0 0 2px var(--uk-color-sale)', color: 'var(--uk-color-ink)' }}>
              <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', width: 34, height: 34, borderRadius: 999, background: 'var(--uk-color-sale)', color: 'var(--uk-color-bg)', fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 20 }}>!</span>
              <p style={{ margin: 0, fontSize: 'var(--uk-text-md)', lineHeight: 1.5 }}>
                <strong style={{ display: 'block', fontFamily: 'var(--uk-font-heading)', fontWeight: 600 }}>{!t('safety.warning') ? a.name : /^\s*(?:safety\s+)?warnings?\s*$/i.test(a.name) ? t('safety.warning') : `${t('safety.warning')}: ${a.name}`}</strong>
                {a.values.join(' ')}
              </p>
            </div>
          ))}
          {facts.length ? (
            <dl className="specs-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 230px), 1fr))', gap: 12, margin: 0 }}>
              {facts.map((f, i) => {
                const turn = i % CYCLE.length;
                const crayon = CYCLE[turn];
                return (
                  <div key={f.id} className="specs-tile" style={{ position: 'relative', display: 'grid', alignContent: 'start', gap: 2, minHeight: 72, paddingBlock: 16, paddingInline: '70px 16px', borderRadius: 'var(--uk-radius-md)', background: 'var(--uk-color-surface)', boxShadow: 'inset 0 0 0 2px var(--uk-color-line)' }}>
                    <dt style={{ fontSize: 'var(--uk-text-xs)', fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>
                      <span aria-hidden="true" style={{ position: 'absolute', top: 16, insetInlineStart: 16, display: 'inline-grid', placeItems: 'center', width: 40, height: 40, borderRadius: 12, background: TINT[crayon], color: 'var(--uk-color-ink)' }}><Icon name={f.icon} size={20} /></span>
                      {f.name}
                    </dt>
                    <dd style={{ margin: 0, fontSize: 'var(--uk-text-md)', fontWeight: 600, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}><bdi>{f.value}</bdi></dd>
                  </div>
                );
              })}
            </dl>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
