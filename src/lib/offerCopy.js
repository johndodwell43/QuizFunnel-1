import { PRICING, money } from '../config.js';
// One block for the What's included cards. Product name, arch, and price
// are filled from the selected Shopify variant.
export const INCLUDED_COPY = {
  heading: "What's included",
  dentist: 'A partner dentist licensed in your state reviews your photos.',
  kit: 'Kit',
  shipping: 'Prepaid, tracked 2-day shipping.',
  archUpper: 'Upper',
  archLower: 'Lower',
  archBoth: 'Both'
};

const ARCH_LABEL = {
  upper: INCLUDED_COPY.archUpper,
  lower: INCLUDED_COPY.archLower,
  both: INCLUDED_COPY.archBoth
};

export function includedArchLabel(arch) {
  return ARCH_LABEL[arch];
}

export function includedProductLine(name, arch, priceText) {
  return `${name} · ${includedArchLabel(arch)} · ${priceText}`;
}

const DENTIST_REVIEW = "A partner dentist licensed in your state reviews your photos and decides whether it's a fit.";
const KIT_STEP = 'A kit is sent to you to take your impressions.';
const LAB_STEP = 'A licensed U.S. dental lab makes your partial from your impressions.';

export const FAQ_COPY = [
  ['Dentist review', DENTIST_REVIEW],
  ['Kit', KIT_STEP],
  ['U.S. lab', LAB_STEP],
  ['Shipping', INCLUDED_COPY.shipping]
];

export const NEXT_HEADING = "What's next";

export const NEXT_STEPS = [
  ['Dentist review', DENTIST_REVIEW, 'PLACEHOLDER: partial product shot on plain background, 1:1, 800px'],
  ['Kit', KIT_STEP, 'PLACEHOLDER: kit on plain background, 1:1, 800px'],
  ['U.S. lab', LAB_STEP, 'PLACEHOLDER: finished partial on plain background, 1:1, 800px']
];

// Quiz result page: what happens after they pay, in order.
// Quiz result page: what happens after they pay. [title, what you do, what we do, photo]
export const ORDER_STEPS = [
  ['Your kit arrives', 'Ships to you 2-day air. A step-by-step guide and app walk you through it, with unlimited impression tries at no additional cost.', '/images/offer/step-kit.jpg'],
  ['A licensed dentist reviews your case', "Send in your impression photos. A licensed dentist reviews them, and you'll usually hear back within 48 hours.", '/images/offer/step-review.jpg'],
  ['Mail it in, and your partial comes to you', "Once you're approved, pick your tooth and gum shade with the shade cards in your kit. Then put your impressions in the prepaid 2-day shipping mailer and drop it in your mailbox to be picked up. A licensed U.S. lab makes your partial in about 11–14 business days and ships it 2-day to your door. Smile, talk and eat again without thinking twice.", '/images/offer/step-smile.jpg']
];

// Quiz result page questions, written the way buyers ask them.
export const QUIZ_FAQ = [
  ['What if I am missing more than one tooth?', `One tooth on one arch is ${money(PRICING.flexOneTooth)}. 2 to 6 teeth on the same arch are one price: ${money(PRICING.flexPrice)}. Need top and bottom? Both arches together are ${money(PRICING.flexBoth)}.`],
  ['What if it does not fit?', 'Send us photos within 60 days of delivery and a licensed dentist reviews them. If they confirm the problem came from how your partial was made, Fit Assurance includes up to 3 adjustments. If it still is not right after that, you can choose a new one for a flat $199. Not every fit issue qualifies. Terms apply.'],
  ['How do I take my impressions?', 'Your kit comes with a step-by-step app, visual guide and PDF. Not happy with a mold? Retake it as many times as you need, at no extra cost.'],
  ['Who checks that this is right for me?', 'A licensed dentist oversees your case at every step. Nothing is made until they say yes.'],
  ['How does shipping work?', '2-day shipping both ways is included, and we text you an update at every step.'],
  ["What if the dentist says it's not a fit?", 'Nothing is made until a dentist reviews your case. See our refund policy for what happens next.']
];

// "What you get with Klyros" rows on the case results page. Every line is a fact about how Klyros works.
// [icon, row title, what you get, why it matters]
export const WHY_ROWS = [
  ['tooth', 'Dentist case review', 'A licensed dentist reviews your case', 'Nothing is made until they say yes.'],
  ['box', 'Impression kit', 'Kit, guide and unlimited retakes included', 'Redo your impressions as many times as you need, at no extra cost.'],
  ['lab', 'Certified dental tech', 'Licensed U.S. dental labs fabricate your appliance', 'Made using your custom mouth impressions.'],
  ['truck', 'Shipping', '2-day shipping both ways, included', 'Tracked, with an update at every step.'],
  ['wrench', 'Fit', '60-day Fit Assurance', 'Up to 3 adjustments if a licensed dentist confirms the issue came from how it was made. Terms apply.'],
  ['chat', 'Support', 'Live chat with real people', 'Message us any time you need help.']
];
