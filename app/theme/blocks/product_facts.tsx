import type { SectionContext } from 'ui-kit';
import { Icon, sectionProduct } from 'ui-kit';

// A product section's block: up to four quick facts read from the product's attributes by name (age, pieces, players,
// batteries: only those it has), each a crayon-colored pill with its icon. Nothing when the product has none of them.
export const schema = {
  label: 'Quick facts',
  icon: 'list',
  fields: [
    {
      id: 'facts', type: 'list', label: 'Quick facts', help: 'Enter product attributes by name.', max: 4,
      item: [
        { id: 'name', type: 'text', label: 'Attribute name' },
        { id: 'icon', type: 'select', label: 'Icon', options: ['sparkle', 'box', 'user', 'check', 'ruler', 'leaf', 'shield', 'clock', 'heart', 'star'], default: 'check' },
      ],
      default: [{ name: 'Age', icon: 'sparkle' }, { name: 'Pieces', icon: 'box' }, { name: 'Players', icon: 'user' }, { name: 'Batteries', icon: 'check' }],
    },
  ],
} as const;

type Props = { section?: SectionContext; facts?: { name?: string; icon?: string }[] };

const TINT: Record<string, string> = {
  sun: 'color-mix(in oklch, var(--uk-color-highlight) 30%, var(--uk-color-bg))',
  sky: 'color-mix(in oklch, var(--uk-color-accent) 16%, var(--uk-color-bg))',
  peach: 'color-mix(in oklch, var(--uk-color-sale) 16%, var(--uk-color-bg))',
  mint: 'color-mix(in oklch, var(--uk-color-success) 20%, var(--uk-color-bg))',
};
const FACT_ICONS = ['sparkle', 'box', 'user', 'check', 'ruler', 'leaf', 'shield', 'clock', 'heart', 'star'] as const;
const FACT_TINTS = ['sky', 'sun', 'mint', 'peach'];

export default function ProductFacts({ section, facts: wanted }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
  const attrs = Array.isArray(item.attributes) ? item.attributes : [];
  const facts = (Array.isArray(wanted) ? wanted : []).flatMap((f) => {
    const key = (f?.name ?? '').trim().toLowerCase();
    const a = key ? attrs.find((x) => x && typeof x.name === 'string' && x.name.trim().toLowerCase() === key) : null;
    const value = a && Array.isArray(a.values) ? a.values.filter(Boolean).join(', ') : '';
    return value && a ? [{ key: a.id, name: a.name, value, icon: FACT_ICONS.includes(f.icon as (typeof FACT_ICONS)[number]) ? (f.icon as (typeof FACT_ICONS)[number]) : 'check' }] : [];
  }).slice(0, 4);
  if (!facts.length) return null;
  return (
    <ul className="show-facts" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
      {facts.map((f, i) => {
        const turn = i % FACT_TINTS.length;
        const crayon = FACT_TINTS[turn];
        return (
        <li key={f.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, paddingBlock: 6, paddingInline: '6px 12px', borderRadius: 999, background: TINT[crayon], color: 'var(--uk-color-ink)', fontSize: 'var(--uk-text-sm)' }}>
          <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', width: 26, height: 26, borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-accent)' }}><Icon name={f.icon} size={15} /></span>
          <span><span style={{ fontWeight: 400 }}>{`${f.name}: `}</span><strong style={{ fontWeight: 700 }}><bdi>{f.value}</bdi></strong></span>
        </li>
        );
      })}
    </ul>
  );
}
