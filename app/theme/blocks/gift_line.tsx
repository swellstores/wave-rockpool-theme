import type { SectionContext, Translate } from 'ui-kit';
import { Icon, sectionProduct } from 'ui-kit';

// A product section's block: "Gift wrap available" when the product has a gift option of its own (an option named
// gift or wrap), and for a set, how many pieces it holds, linking to the set's contents further down the page.
// Nothing for a product with neither.
export const schema = {
  label: 'Gift wrap and set size',
  icon: 'package',
  fields: [
    { id: 'gift_note', type: 'select', label: '"Gift wrap available" when the product has a gift option', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

type Props = { t: Translate; section?: SectionContext; gift_note?: string };

const GIFT_RE = /gift|wrap/i;

export default function GiftLine({ t, section, gift_note }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
  const giftReady = gift_note !== 'hide' && (Array.isArray(item.options) ? item.options : []).some((o) => o && typeof o.name === 'string' && GIFT_RE.test(o.name)) && t('showcase.gift_ready');
  const bundle = item.type === 'bundle' && Array.isArray(item.bundle) ? item.bundle : [];
  if (!giftReady && !bundle.length) return null;
  return (
    <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px', margin: 0, padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-ink)' }}>
      {giftReady ? (
        <li style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <span aria-hidden="true" style={{ display: 'inline-grid', color: 'var(--uk-color-accent)' }}><Icon name="gift" size={18} /></span>
          {t('showcase.gift_ready')}
        </li>
      ) : null}
      {bundle.length && t('showcase.set_count') ? (
        <li style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <span aria-hidden="true" style={{ display: 'inline-grid', color: 'var(--uk-color-accent)' }}><Icon name="box" size={18} /></span>
          <a href="#set-contents" style={{ color: 'inherit', textUnderlineOffset: 3 }}>{t('showcase.set_count', { count: bundle.reduce((n, b) => n + (b.quantity > 0 ? b.quantity : 1), 0) })}</a>
        </li>
      ) : null}
    </ul>
  );
}
