import { Container, Icon, Image, ProductForm, sectionColours } from 'ui-kit';
import type { CartData, ProductData, SiteInfo, Translate } from 'ui-kit';

// "Make it a gift" in the cart (and so in the cart drawer, which shows the cart page's cart sections): the merchant's
// own gift wrap product, picked here, with its price and choices (a message as its text option, a ribbon color as a
// choice: whatever the product has) and an add button, all Swell's own product and cart. Once the wrap is in the cart
// it says so instead of offering it again. Nothing on an empty cart, or before a wrap product is picked.
// The order's gift message box itself is the cart summary's note (Swell's cart comments, kept on the order).
export const schema = {
  label: 'Gift wrap',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', default: 'Make it a gift' },
    { id: 'text', type: 'textarea', label: 'Text', default: 'Sending a present? Add the finishing touch.' },
    { id: 'cart', type: 'cart', label: 'Cart', default: 'current' },
    { id: 'wrap', type: 'product', label: 'Gift wrap product', help: 'Create it in Swell first.' },
    { id: 'show_photo', type: 'select', label: 'Wrap photo', options: ['show', 'hide'], default: 'show' },
    { id: 'tone', type: 'select', label: 'Panel color', options: ['sun', 'peach', 'sky', 'mint', 'lilac', 'sand'], default: 'sun' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  heading?: string; text?: string; cart?: CartData | null; wrap?: ProductData | null; show_photo?: string; tone?: string;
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

export default function GiftWrap(p: Props) {
  const { t } = p;
  const cart = p.cart && typeof p.cart === 'object' ? p.cart : null;
  const wrap = p.wrap && typeof p.wrap === 'object' && typeof p.wrap.id === 'string' ? p.wrap : null;
  if (!cart || cart.unavailable || !Array.isArray(cart.items) || !cart.items.length || !wrap) return null;
  const inCart = cart.items.find((i) => i && i.product && i.product.url && i.product.url === wrap.url);
  if (!inCart && !wrap.available) return null;
  const labels = {
    add: t('gifting.add_wrap'), sold_out: t('product.sold_out'), unavailable: t('product.unavailable'), preorder: t('product.preorder'), backorder: t('product.backorder'),
    was: t('product.was'), now: t('product.now'), quantity: '',
  };
  const tone = p.tone && Object.hasOwn(TINT, p.tone) ? TINT[p.tone] : TINT.sun;
  return (
    <section className="wrap" style={{ padding: '0 0 var(--uk-space-6)', ...sectionColours(p) }}>
      <Container>
        <div className="wrap-panel" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--uk-space-5)', padding: 'clamp(18px, 3vw, 28px)', borderRadius: 'var(--uk-radius-lg)', background: tone }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: '1 1 300px', minWidth: 0 }}>
            {p.show_photo !== 'hide' && wrap.image ? (
              <span className="uk-media wrap-photo" style={{ flex: 'none', width: 84, height: 84, borderRadius: 'var(--uk-radius-md)', background: 'var(--uk-color-surface)' }}>
                <Image image={wrap.image} alt="" width={168} height={168} sizes="84px" />
              </span>
            ) : (
              <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', width: 64, height: 64, borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-accent)' }}><Icon name="gift" size={30} /></span>
            )}
            <div style={{ display: 'grid', gap: 4, minWidth: 0 }}>
              {p.heading ? <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-sm)', fontWeight: 600, lineHeight: 1.15, color: 'var(--uk-color-heading)' }}>{p.heading}</h2> : null}
              {p.text ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
              <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', fontWeight: 600, color: 'var(--uk-color-ink)' }}>
                {wrap.url ? <a href={wrap.url} style={{ color: 'inherit', textUnderlineOffset: 3 }}>{wrap.name}</a> : wrap.name}
              </p>
            </div>
          </div>
          <div className="wrap-action" style={{ flex: '1 1 260px', minWidth: 0, maxWidth: 420 }}>
            {inCart ? (
              <p role="status" style={{ display: 'flex', alignItems: 'center', gap: 10, margin: 0, padding: '12px 16px', borderRadius: 'var(--uk-radius-md)', background: 'var(--uk-color-surface)', fontWeight: 600, color: 'var(--uk-color-ink)' }}>
                <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', width: 28, height: 28, borderRadius: 999, background: 'var(--uk-color-success)', color: 'var(--uk-color-bg)' }}><Icon name="check" size={16} /></span>
                {t('gifting.wrap_added', { name: wrap.name })}
              </p>
            ) : (
              <ProductForm product={wrap} labels={labels} locale={p.site?.locale} />
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

export const styles = `
& .wrap { container-type: inline-size; }
& .wrap-action .uk-product-form { gap: var(--uk-space-3); }
& .wrap-action .uk-product-price { font-size: var(--uk-text-md); }
& .wrap-action .uk-input { background: var(--uk-color-surface); }
@container (max-width: 480px) {
  & .wrap-panel { padding: 16px !important; gap: 14px !important; }
  & .wrap-photo { width: 56px !important; height: 56px !important; }
  & .wrap-panel h2 { font-size: var(--uk-text-lg) !important; }
}
`;
