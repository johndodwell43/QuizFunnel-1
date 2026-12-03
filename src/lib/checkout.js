const SHOP = 'tfvziu-ia.myshopify.com';

// upper1 / lower1 = the 1-tooth variants (Shopify "Upper · 1 tooth" / "Lower · 1 tooth").
export const CART_VARIANTS = {
  flex:      { upper: '63304031961457', lower: '63304032158065', both: '63304032354673', upper1: '68500112015729', lower1: '68500112048497' },
  precision: { upper: '63304040481137', lower: '63304040677745', both: '63304040874353', upper1: '68500112179569', lower1: '68500112212337' }
};


export const archFromAnswer = (answer = '') =>
  /both/i.test(answer) ? 'both' : /lower/i.test(answer) ? 'lower' : 'upper';

// Spanish pages tell Shopify two things: open checkout in Spanish (locale=es) and mark the order
// as Spanish (attributes[lang]=es, shown in the order's Notes). English links are unchanged.
export function cartUrl(variantId, tracking = {}, lang = 'en') {
  const params = new URLSearchParams();
  Object.entries(tracking).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    params.append(key, String(value));
  });
  if (lang === 'es') {
    params.append('locale', 'es');
    params.append('attributes[lang]', 'es');
  }
  const qs = params.toString();
  return `https://${SHOP}/cart/${variantId}:1${qs ? `?${qs}` : ''}`;
}

function go(variantId, tracking = {}, lang = 'en') {
  window.location.href = cartUrl(variantId, tracking, lang);
}

export function checkoutOneArch(sku, step1Answer, tracking, lang = 'en') {
  go(CART_VARIANTS[sku][archFromAnswer(step1Answer)], tracking, lang);
}
export function checkoutVariant(variantId, tracking, lang = 'en') {
  go(variantId, tracking, lang);
}
export function checkoutBothArches(sku, tracking, lang = 'en') {
  go(CART_VARIANTS[sku].both, tracking, lang);
}
