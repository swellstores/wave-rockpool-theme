import { Container, countryNames, Icon, PaymentIcons, paymentMarks, safeUrl, sectionColours, telHref } from 'ui-kit';
import type { SiteInfo, Translate } from 'ui-kit';

// A row of friendly reassurance cards above the footer, on every page. The merchant's own promises come first (free
// gift wrap, a safety pledge: only they can say so), then the store's facts from Swell, each only when Swell holds it:
// its payment methods (checkout: their brands' logos, ui-kit PaymentIcons, never their names; no card when none has a
// logo), its refund policy (a link to it), how to reach it (support email or phone) and where it ships (its shipping
// countries). While the site has nothing to sell (site.shop false), only the merchant's own. At most four cards. A
// scalloped top edge joins it to the page above.
export const schema = {
  label: 'Promise strip',
  fields: [
    {
      id: 'items', type: 'list', label: 'Your promises', help: 'Shown first.', max: 4,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['gift', 'truck', 'return', 'shield', 'heart', 'leaf', 'star', 'chat', 'clock', 'sparkle'], default: 'gift' },
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'text', type: 'text', label: 'Text' },
        { id: 'href', type: 'url', label: 'Link', help: 'Optional.' },
      ],
      default: [],
    },
    { id: 'facts', type: 'select', label: 'Store facts from Swell', help: 'Covers checkout, refunds, help and shipping.', options: ['show', 'hide'], default: 'show' },
    { id: 'tone', type: 'select', label: 'Background', options: ['sky', 'sun', 'mint', 'peach', 'lilac', 'sand'], default: 'sky' },
    { id: 'edge', type: 'select', label: 'Scalloped top edge', options: ['show', 'hide'], default: 'show' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  items?: { icon?: string; title?: string; text?: string; href?: string }[]; facts?: string; tone?: string; edge?: string;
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
const ICONS = ['gift', 'truck', 'return', 'shield', 'heart', 'leaf', 'star', 'chat', 'clock', 'sparkle'] as const;
type IconName = (typeof ICONS)[number];
type Promise = { key: string; icon: IconName; title: string; text: string; href?: string; pay?: boolean };

export default function PromiseStrip(p: Props) {
  const { t, site } = p;
  const store = site?.store;
  const own: Promise[] = (Array.isArray(p.items) ? p.items : []).filter((x) => x && x.title).map((x, i) => ({
    key: `own-${i}`, icon: ICONS.includes(x.icon as IconName) ? (x.icon as IconName) : 'gift', title: x.title!, text: x.text ?? '', href: safeUrl(x.href),
  }));
  const facts: Promise[] = [];
  if (site?.shop !== false && p.facts !== 'hide' && store && !store.missing) {
    if (paymentMarks(store.payment_methods).length && t('promise.checkout')) facts.push({ key: 'pay', icon: 'shield', title: t('promise.checkout'), text: '', pay: true });
    const refund = (Array.isArray(store.policies) ? store.policies : []).find((x) => x.id === 'refund');
    if (refund && t('promise.returns')) facts.push({ key: 'refund', icon: 'return', title: t('promise.returns'), text: t('promise.returns_text'), href: safeUrl(refund.url) });
    const mail = store.support_email ? safeUrl(`mailto:${store.support_email}`) : undefined;
    const tel = telHref(store.support_phone);
    if ((mail || tel) && t('promise.help')) facts.push({ key: 'help', icon: 'chat', title: t('promise.help'), text: (mail ? store.support_email : store.support_phone) ?? '', href: mail ?? tel });
    const countries = Array.isArray(store.countries) ? store.countries : [];
    if (countries.length === 1 && t('promise.ships_within')) facts.push({ key: 'ship', icon: 'truck', title: t('promise.shipping'), text: t('promise.ships_within', { country: countryNames(site?.locale)(countries[0]) }) });
    else if (countries.length > 1 && t('promise.ships_to')) facts.push({ key: 'ship', icon: 'truck', title: t('promise.shipping'), text: t('promise.ships_to', { count: countries.length }) });
  }
  const cards = [...own, ...facts].slice(0, 4);
  if (!cards.length) return null;
  const tone = p.tone && Object.hasOwn(TINT, p.tone) ? TINT[p.tone] : TINT.sky;
  // the scallops take the band's color: the merchant's background when set, else the tint
  const band = sectionColours(p)?.background ?? tone;
  return (
    <section className={p.edge === 'hide' ? 'promises' : 'promises promises--edge'} style={{ position: 'relative', overflowWrap: 'anywhere', padding: 'clamp(36px, 5vw, 56px) 0', background: tone, '--promise-tone': band, ...sectionColours(p) } as Record<string, string>}>
      <Container>
        <ul style={{ display: 'grid', gridTemplateColumns: cards.length > 3 ? 'repeat(auto-fit, minmax(min(100%, max(220px, min(50% - 7px, (922px - 100%) * 999))), 1fr))' : 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 14, margin: 0, padding: 0, listStyle: 'none' }}>
          {cards.map((c) => {
            const words = (
              <>
                <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-md)', fontWeight: 600, color: 'var(--uk-color-heading)' }}>{c.title}</span>
                {c.text ? <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)', overflowWrap: 'anywhere' }}>{c.text}</span> : null}
              </>
            );
            // the checkout card's logos are a list, so its words sit in a block (it is never a link)
            const body = (
              <>
                <span aria-hidden="true" className="promise-icon" style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', width: 48, height: 48, borderRadius: 16, background: tone, color: 'var(--uk-color-accent)' }}><Icon name={c.icon} size={24} /></span>
                {c.pay ? (
                  <div style={{ display: 'grid', gap: 8, minWidth: 0 }}>
                    {words}
                    <PaymentIcons methods={store?.payment_methods} label={t('footer.payment_methods')} />
                  </div>
                ) : (
                  <span style={{ display: 'grid', gap: 2, minWidth: 0 }}>{words}</span>
                )}
              </>
            );
            return (
              <li key={c.key} style={{ display: 'flex', minWidth: 0 }}>
                {c.href ? (
                  <a href={c.href} className="promise promise--link" style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%', padding: '16px 18px', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)', color: 'inherit', textDecoration: 'none' }}>{body}</a>
                ) : (
                  <div className="promise" style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%', padding: '16px 18px', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)' }}>{body}</div>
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
& .promises--edge::before { content: ""; position: absolute; left: 0; right: 0; top: -13px; height: 14px; background: radial-gradient(circle at 14px 14px, var(--promise-tone, transparent) 13px, transparent 13.5px) 0 0 / 28px 14px repeat-x; }
& .promise--link:hover { box-shadow: inset 0 0 0 2px var(--uk-color-ink); }
& .promise--link:focus-visible { outline: 3px solid var(--uk-color-ink); outline-offset: 2px; }
@media (max-width: 560px) {
  & .promises ul { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 10px !important; }
  & .promise { flex-direction: column; align-items: flex-start !important; gap: 10px !important; padding: 14px !important; }
  & .promise-icon { width: 40px !important; height: 40px !important; border-radius: 12px !important; }
}
@media (prefers-reduced-motion: no-preference) {
  & .promise--link { transition: transform .25s cubic-bezier(.2,.8,.2,1.3), box-shadow .2s; }
  & .promise--link:hover { transform: translateY(-3px); }
  & .promise--link:hover .promise-icon { transform: rotate(-8deg); }
  & .promise-icon { transition: transform .3s cubic-bezier(.2,.8,.2,1.4); }
}
`;
