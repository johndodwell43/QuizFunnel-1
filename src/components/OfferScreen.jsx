import React, { useEffect, useRef, useState } from 'react';
import ImagePlaceholder from './ImagePlaceholder.jsx';
import { AFFIRM_LINE, DENTIST_LINE, LINKS, PRICING, SMS_REWARD, money } from '../config.js';
import { emailCode, rewardEarned, rewardParams } from '../lib/reward.js';
import { checkoutVariant } from '../lib/checkout.js';
import {
  FAQ_COPY,
  INCLUDED_COPY,
  NEXT_HEADING,
  NEXT_STEPS,
  ORDER_STEPS,
  QUIZ_FAQ,
  WHY_ROWS,
  includedProductLine
} from '../lib/offerCopy.js';
import {
  activeChoice,
  archOptions,
  offerForAnswers,
  partialImage,
  purchaseLine,
  teethCount,
  toothAttributes
} from '../lib/offerMatch.js';
import { setupScrollTracking, trackOfferPageViewed, trackSendKitClicked, trackPickerOpened, trackPickerDone, trackPickerClosed } from '../lib/track.js';
import { loadSavedCase, saveCase } from '../lib/savedCase.js';
import { useLang } from '../i18n/index.jsx';

const REVIEW_LINE =
  "A partner dentist licensed in your state reviews your photos and decides whether it's a fit. Placing your order starts that review.";
const HERO = ['16 / 9', 'PLACEHOLDER: Flex Partial with kit on plain background, 1:1, 1200px'];

const FILM = [
  ['1 / 1', 'PLACEHOLDER: Flex Partial three-quarter product shot on plain background, 1:1, 1200px'],
  ['1 / 1', 'PLACEHOLDER: kit contents on plain background, 1:1, 1200px'],
  ['1 / 1', 'PLACEHOLDER: partial case on plain background, 1:1, 1200px'],
  ['1 / 1', 'PLACEHOLDER: Flex Partial detail product shot on plain background, 1:1, 1200px']
];


// Accepted-payment marks (Apple Pay and Visa paths from Simple Icons; Mastercard's two circles).
// Affirm has its own button under the OR, so it isn't repeated here.
const PAY_MARKS = [
  {
    name: 'Apple Pay',
    svg: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#000000" d="M2.15 4.318a42.16 42.16 0 0 0-.454.003c-.15.005-.303.013-.452.04a1.44 1.44 0 0 0-1.06.772c-.07.138-.114.278-.14.43-.028.148-.037.3-.04.45A10.2 10.2 0 0 0 0 6.222v11.557c0 .07.002.138.003.207.004.15.013.303.04.452.027.15.072.291.142.429a1.436 1.436 0 0 0 .63.63c.138.07.278.115.43.142.148.027.3.036.45.04l.208.003h20.194l.207-.003c.15-.004.303-.013.452-.04.15-.027.291-.071.428-.141a1.432 1.432 0 0 0 .631-.631c.07-.138.115-.278.141-.43.027-.148.036-.3.04-.45.002-.07.003-.138.003-.208l.001-.246V6.221c0-.07-.002-.138-.004-.207a2.995 2.995 0 0 0-.04-.452 1.446 1.446 0 0 0-1.2-1.201 3.022 3.022 0 0 0-.452-.04 10.448 10.448 0 0 0-.453-.003zm0 .512h19.942c.066 0 .131.002.197.003.115.004.25.01.375.032.109.02.2.05.287.094a.927.927 0 0 1 .407.407.997.997 0 0 1 .094.288c.022.123.028.258.031.374.002.065.003.13.003.197v11.552c0 .065 0 .13-.003.196-.003.115-.009.25-.032.375a.927.927 0 0 1-.5.693 1.002 1.002 0 0 1-.286.094 2.598 2.598 0 0 1-.373.032l-.2.003H1.906c-.066 0-.133-.002-.196-.003a2.61 2.61 0 0 1-.375-.032c-.109-.02-.2-.05-.288-.094a.918.918 0 0 1-.406-.407 1.006 1.006 0 0 1-.094-.288 2.531 2.531 0 0 1-.032-.373 9.588 9.588 0 0 1-.002-.197V6.224c0-.065 0-.131.002-.197.004-.114.01-.248.032-.375.02-.108.05-.199.094-.287a.925.925 0 0 1 .407-.406 1.03 1.03 0 0 1 .287-.094c.125-.022.26-.029.375-.032.065-.002.131-.002.196-.003zm4.71 3.7c-.3.016-.668.199-.88.456-.191.22-.36.58-.316.918.338.03.675-.169.888-.418.205-.258.345-.603.308-.955zm2.207.42v5.493h.852v-1.877h1.18c1.078 0 1.835-.739 1.835-1.812 0-1.07-.742-1.805-1.808-1.805zm.852.719h.982c.739 0 1.161.396 1.161 1.089 0 .692-.422 1.092-1.164 1.092h-.979zm-3.154.3c-.45.01-.83.28-1.05.28-.235 0-.593-.264-.981-.257a1.446 1.446 0 0 0-1.23.747c-.527.908-.139 2.255.374 2.995.249.366.549.769.944.754.373-.014.52-.242.973-.242.454 0 .586.242.98.235.41-.007.667-.366.915-.733.286-.417.403-.82.41-.841-.007-.008-.79-.308-.797-1.209-.008-.754.615-1.113.644-1.135-.352-.52-.9-.578-1.09-.593a1.123 1.123 0 0 0-.092-.002zm8.204.397c-.99 0-1.606.533-1.652 1.256h.777c.072-.358.369-.586.845-.586.502 0 .803.266.803.711v.309l-1.097.064c-.951.054-1.488.484-1.488 1.184 0 .72.548 1.207 1.332 1.207.526 0 1.032-.281 1.264-.727h.019v.659h.788v-2.76c0-.803-.62-1.317-1.591-1.317zm1.94.072l1.446 4.009c0 .003-.073.24-.073.247-.125.41-.33.571-.711.571-.069 0-.206 0-.267-.015v.666c.06.011.267.019.335.019.83 0 1.226-.312 1.568-1.283l1.5-4.214h-.868l-1.012 3.259h-.015l-1.013-3.26zm-1.167 2.189v.316c0 .521-.45.917-1.024.917-.442 0-.731-.228-.731-.579 0-.342.278-.56.769-.593z" />
      </svg>
    )
  },
  {
    name: 'Visa',
    svg: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#1A1F71" d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z" />
      </svg>
    )
  },
  {
    name: 'Mastercard',
    svg: (
      <svg viewBox="0 0 24 16" aria-hidden="true">
        <circle cx="8.5" cy="8" r="6" fill="#EB001B" />
        <circle cx="15.5" cy="8" r="6" fill="#F79E1B" />
        <path fill="#FF5F00" d="M12 3.2a6 6 0 0 1 0 9.6a6 6 0 0 1 0-9.6z" />
      </svg>
    )
  }
];

function PayRow() {
  const { t } = useLang();
  return (
    <ul className="pay-marks" aria-label={t('pay.ways', 'Ways to pay')}>
      {PAY_MARKS.map((m) => (
        <li key={m.name} title={m.name} className={m.name === 'Apple Pay' ? 'is-apple' : undefined}>
          {m.svg}
          <span className="sr-only">{m.name}</span>
        </li>
      ))}
    </ul>
  );
}

const LockIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="11" width="16" height="10" rx="2.5" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

// Flex vs. Precision Pro, from the product facts. Price row is added from Shopify pricing.
// What's different first (strongest first), then what both include.
function compareRows(t, show) {
  return [
    [t('cmp.material', 'Material'), 'DuraFlex', 'Valplast'],
    [t('cmp.handmade', 'Handmade'), t('cmp.handmade.pro', 'Start to finish'), t('cmp.handmade.flex', 'Finished by hand')],
    [t('cmp.build', 'Build process'), t('cmp.build.pro', 'More thorough'), t('cmp.build.flex', 'Standard')],
    ...(show.lifespan ? [[t('cmp.life', 'Longer lifespan'), '✓', '—']] : []),
    ...(show.warranty ? [[t('cmp.warranty', 'Warranty'), t('cmp.warranty.pro', '1 year'), '—']] : [])
  ];
}
function sharedRows(t) {
  return [
    t('shared.0', 'Tooth & gum shade match'),
    t('shared.1', 'Impression kit'),
    t('shared.2', 'Dentist review'),
    t('shared.3', 'U.S. dental lab'),
    t('shared.4', '2-day shipping'),
    t('shared.5', 'Klyros Fit Assurance')
  ];
}

const YesMark = ({ strong }) => {
  const { t } = useLang();
  return (
  <span className={strong ? 'yes-mark is-strong' : 'yes-mark'} role="img" aria-label={t('mark.yes', 'Yes')}>
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  </span>
  );
};
const NoMark = () => {
  const { t } = useLang();
  return <span className="no-mark" role="img" aria-label={t('mark.no', 'No')} />;
};
const cellValue = (v, strong) => (v === '✓' ? <YesMark strong={strong} /> : v === '—' ? <NoMark /> : v);

// Low end of the typical U.S. dental office fee range for a partial denture (ADA fee survey data via
// dentalcosts.hellopearl.com, D5213, range $1,250–$3,280, updated May 2026). Shown as a comparison, not as our old price.
const HELP_LINKS = [
  ['help.how', 'How it works', LINKS.howItWorks],
  ['help.faq', 'FAQ', LINKS.faq],
  ['help.about', 'About us', LINKS.about],
  ['help.refund', 'Refund policy', LINKS.refund],
  ['help.privacy', 'Privacy policy', LINKS.privacy],
  ['help.terms', 'Terms of service', LINKS.terms],
  ['help.consent', 'Teledentistry consent', LINKS.consent]
];
const DENTAL_OFFICE_FROM = 1250;

// Affirm's official wordmark (public/images/pay/affirm.png) on a white tab so it reads on the dark button.
function AffirmMark() {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span className="affirm-word">affirm</span>
  ) : (
    <span className="affirm-chip">
      <img className="affirm-logo" src="/images/pay/affirm.png" alt="Affirm" onError={() => setFailed(true)} />
    </span>
  );
}

const archWord = (t, a) => (a === 'upper' ? t('arch.top', 'Top') : t('arch.bottom', 'Bottom'));
const teethNum = (tt) => {
  const n = teethCount(tt);
  return n === 6 ? '6+' : String(n);
};
const toothWord = (t, tt) => {
  const n = teethCount(tt);
  return `${teethNum(tt)} ${n === 1 ? t('unit.tooth', 'tooth') : t('unit.teeth', 'teeth')}`;
};

function PartialPhoto({ arch, teeth }) {
  const src = partialImage(arch, teeth);
  const [failed, setFailed] = useState(false);
  const n = teethCount(teeth);
  const label = `${arch === 'lower' ? 'Lower' : 'Upper'} partial` + (teeth ? ` · ${n === 6 ? '6+' : n} ${n === 1 ? 'tooth' : 'teeth'}` : '');
  return (
    <figure className="rec-shot">
      <div className="rec-photo">
        {failed ? (
          <ImagePlaceholder text={`PLACEHOLDER: ${src.replace('/images/partials/', '')}, 3:2, 1200px`} ratio="3 / 2" />
        ) : (
          <img src={src} alt={label} width="1200" height="800" onError={() => setFailed(true)} />
        )}
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

// Amazon-style gallery for the /new page: big photo, thumbnails underneath.
// First slide(s) are the partial for the chosen arch + tooth count, then the product shots.
function Thumb({ slide, teeth }) {
  const [failed, setFailed] = useState(false);
  if (slide.kind === 'partial') {
    const src = partialImage(slide.arch, teeth[slide.arch]);
    return failed ? (
      <span className="thumb-ph">{slide.arch === 'lower' ? 'Lower' : 'Upper'}</span>
    ) : (
      <img src={src} alt="" onError={() => setFailed(true)} />
    );
  }
  return <span className="thumb-ph">{slide.short}</span>;
}

function ProductGallery({ arch, teeth }) {
  const slides = [
    ...(arch === 'both' ? ['upper', 'lower'] : arch ? [arch] : []).map((a) => ({ kind: 'partial', arch: a, key: `p-${a}` })),
    ...FILM.map(([ratio, text], i) => ({ kind: 'ph', text, ratio, short: ['Angle', 'Kit', 'Case', 'Detail'][i], key: `f-${i}` }))
  ];
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [arch, teeth.upper, teeth.lower]);
  const current = slides[Math.min(index, slides.length - 1)];
  return (
    <div className="pg">
      <div className="pg-main">
        {current.kind === 'partial' ? (
          <PartialPhoto key={`${current.arch}-${teeth[current.arch]}`} arch={current.arch} teeth={teeth[current.arch]} />
        ) : (
          <div className="rec-photo">
            <ImagePlaceholder text={current.text} ratio="3 / 2" />
          </div>
        )}
      </div>
      <div className="pg-thumbs" role="tablist" aria-label="Product photos">
        {slides.map((slide, i) => (
          <button
            key={slide.key + teeth.upper + teeth.lower}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Photo ${i + 1}`}
            className={i === index ? 'pg-thumb is-on' : 'pg-thumb'}
            onClick={() => setIndex(i)}
          >
            <Thumb slide={slide} teeth={teeth} />
          </button>
        ))}
      </div>
    </div>
  );
}

const TEETH = ['1', '2', '3', '4', '5', '6+'];
// "How many teeth to replace?" — one picker per arch; Both shows top and bottom separately.
function TeethPickers({ arch, teeth, setTeeth, label }) {
  const { t } = useLang();
  return (arch === 'both' ? ['upper', 'lower'] : [arch]).map((a) => (
    <React.Fragment key={a}>
      <p className="pick-label">
        {label || t('pick.howMany', 'How many teeth to replace')}
        {arch === 'both' && (
          <>
            {t('pick.onThe', ' on the ')}
            <strong className="pick-arch">{a === 'upper' ? t('pick.topLow', 'top') : t('pick.bottomLow', 'bottom')}</strong>
          </>
        )}
        {t('pick.end', '?')}
      </p>
      <div className="teeth-row" role="group" aria-label={a === 'upper' ? t('pick.topTeeth', 'Top teeth') : t('pick.bottomTeeth', 'Bottom teeth')}>
        {TEETH.map((n) => (
          <button
            key={n}
            type="button"
            className={teeth[a] === n ? 'teeth-tile is-on' : 'teeth-tile'}
            aria-pressed={teeth[a] === n}
            aria-label={t('pick.tileAria', '{n} {unit} on the {side}', {
              n,
              unit: n === '1' ? t('unit.tooth', 'tooth') : t('unit.teeth', 'teeth'),
              side: a === 'upper' ? t('pick.topLow', 'top') : t('pick.bottomLow', 'bottom')
            })}
            onClick={() => setTeeth((prev) => ({ ...prev, [a]: n }))}
          >
            {n}
          </button>
        ))}
      </div>
    </React.Fragment>
  ));
}


// /new: a 2-tap popup over a blurred page. Tap where, tap how many, a short "matching" beat,
// then the card behind it shows their arch, tooth count and price. Big buttons, almost no words.
function CasePopup({ onDone, onClose }) {
  const { t } = useLang();
  const POP_ARCHES = [['upper', t('pop.top', 'Top')], ['lower', t('pop.bottom', 'Bottom')], ['both', t('pop.both', 'Top and bottom')]];
  const boxRef = useRef(null);
  const [step, setStep] = useState(0); // 0 = where, 1 = how many (top or only arch), 2 = how many bottom (Both), 3 = matching
  const [where, setWhere] = useState(null);
  const [count, setCount] = useState({ upper: null, lower: null });
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total = where === 'both' ? 3 : 2;

  // When the popup closes, swallow taps for a moment so a quick extra tap doesn't land on the
  // product photos or the insert video that sit under it.
  useEffect(() => () => {
    const swallow = (e) => { e.stopPropagation(); e.preventDefault(); };
    document.addEventListener('click', swallow, true);
    setTimeout(() => document.removeEventListener('click', swallow, true), 500);
  }, []);

  useEffect(() => {
    const prev = document.activeElement;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && boxRef.current) {
        const f = [...boxRef.current.querySelectorAll('button')];
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    trackPickerOpened();
    document.addEventListener('keydown', onKey);
    document.body.classList.add('has-popup');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('has-popup');
      if (prev && prev.focus) prev.focus();
    };
  }, []);
  // Keyboard users go straight to the next step's first button; tap users get no focus ring.
  const kbd = useRef(false);
  useEffect(() => {
    if (!boxRef.current) return;
    const b = kbd.current && boxRef.current.querySelector('.cp-opt');
    (b || boxRef.current).focus({ preventScroll: true });
  }, [step]);

  const finish = (a, c) => {
    setStep(3);
    setTimeout(() => onDone(a, c), reduce ? 250 : 1300);
  };
  const pickWhere = (a, e) => {
    kbd.current = !!e && e.detail === 0;
    setWhere(a);
    setTimeout(() => setStep(1), 420); // long enough to see the new tooth pop into the gap
  };
  const pickCount = (n, e) => {
    kbd.current = !!e && e.detail === 0;
    if (where === 'both' && step === 1) {
      const c = { ...count, upper: n };
      setCount(c);
      setTimeout(() => setStep(2), 160);
      return;
    }
    const key = where === 'both' ? 'lower' : where;
    const c = { ...count, [key]: n };
    setCount(c);
    setTimeout(() => finish(where, c), 160);
  };
  const countFor = step === 2 ? 'lower' : where === 'both' ? 'upper' : where;
  const title = step === 0 ? t('pop.where', 'Where are you missing teeth?')
    : where === 'both' ? (step === 1 ? t('pop.topCount', 'How many are missing on top?') : t('pop.bottomCount', 'How many are missing on the bottom?'))
    : t('pop.count', 'How many teeth are missing?');
  const word = (a) => archWord(t, a);
  const summary = where === 'both'
    ? `${word('upper')} ${count.upper} · ${word('lower')} ${count.lower}`
    : where ? `${word(where)} · ${count[where]} ${count[where] === '1' ? t('unit.tooth', 'tooth') : t('unit.teeth', 'teeth')}` : '';

  return (
    <div className="case-pop" onClick={step === 3 ? undefined : onClose}>
      <div
        className="case-pop-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-pop-title"
        tabIndex={-1}
        ref={boxRef}
        onClick={(e) => e.stopPropagation()}
      >
        {step < 3 && (
          <div className="cp-top">
            {step > 0 ? (
              <button type="button" className="cp-back" aria-label={t('pop.back', 'Back')} onClick={() => setStep(step - 1)}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
            ) : <span />}
            <span className="cp-dots" aria-label={t('hdr.step', 'Step {n} of {total}', { n: step + 1, total })}>
              {Array.from({ length: total }, (_, i) => <i key={i} className={i <= step ? 'on' : ''} />)}
            </span>
            <button type="button" className="cp-x" aria-label={t('pop.close', 'Close')} onClick={onClose}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        )}

        {step === 0 && (
          <>
            <h2 id="case-pop-title" className="cp-title">{title}</h2>
            <p className="cp-sub">{t('pop.whereSub', 'Every partial is made for your exact gap, front or back. Pick top, bottom, or both.')}</p>
            <div className="cp-arch" role="group" aria-label={t('pick.where', 'Where are your missing teeth?')}>
              {POP_ARCHES.map(([value, label]) => (
                <button key={value} type="button" className={'cp-opt' + (where === value ? ' is-on' : '')} aria-pressed={where === value} onClick={(e) => pickWhere(value, e)}>
                  <ArchGlyph arch={value} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {(step === 1 || step === 2) && (
          <>
            <h2 id="case-pop-title" className="cp-title">{title}</h2>
            <p className="cp-sub">{t('pop.countSub', 'Count them all, front and back.')}</p>
            <div className="cp-count" role="group" aria-label={title}>
              {TEETH.map((n) => (
                <button key={n} type="button" className={'cp-opt' + (count[countFor] === n ? ' is-on' : '')} aria-pressed={count[countFor] === n} onClick={(e) => pickCount(n, e)}>
                  {n}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <div className="cp-match" role="status" aria-live="polite">
            <span className="cp-spin" aria-hidden="true" />
            <h2 id="case-pop-title" className="cp-title">{t('pop.match', 'Matching your partial…')}</h2>
            <p className="cp-sum">{summary}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// A smiling mouth for each choice, with a dashed outline where a tooth is missing (toward the side, so it
// doesn't read as front teeth only): top row, bottom row, or both. When picked, a new tooth fills the gap (that's the partial). Drawn in SVG: sharp and instant.
const UPPER_W = [11, 13, 15, 15, 13, 11];
const LOWER_W = [12, 13.5, 13.5, 12];
function rowTeeth(widths, place) {
  const gap = 1.4;
  let x = 60 - (widths.reduce((a, w) => a + w, 0) + gap * (widths.length - 1)) / 2;
  return widths.map((w) => { const t = place(x, w); x += w + gap; return t; });
}
const UPPER = rowTeeth(UPPER_W, (x, w) => {
  const u = (x + w / 2 - 14) / 92;
  const h = 7 + w * 0.62;
  return { x, w, h, top: 29 + 14 * u * (1 - u) * 0.55 };
});
const LOWER = rowTeeth(LOWER_W, (x, w) => {
  const h = 5 + w * 0.55;
  return { x, w, h, top: 70 - Math.pow((x + w / 2 - 60) / 30, 2) * 7 - h };
});
function toothD(t, upper) {
  const r = Math.min(4.5, t.w / 2.4);
  return upper
    ? `M${t.x} ${t.top} h${t.w} v${t.h - r} q0 ${r} ${-r} ${r} h${-(t.w - 2 * r)} q${-r} 0 ${-r} ${-r} Z`
    : `M${t.x} ${t.top + t.h} h${t.w} v${-(t.h - r)} q0 ${-r} ${-r} ${-r} h${-(t.w - 2 * r)} q${-r} 0 ${-r} ${r} Z`;
}
const MOUTH = 'M14 40 Q30 24 60 28 Q90 24 106 40 Q90 72 60 72 Q30 72 14 40 Z';
function ArchGlyph({ arch }) {
  const id = 'g-' + arch;
  const tooth = (t, upper, missing, k) => {
    const d = toothD(t, upper);
    if (!missing) return <path key={k} d={d} fill={`url(#${id}-w)`} stroke="#d9cfc4" strokeWidth="0.8" />;
    return (
      <g key={k}>
        <path className="cp-gap" d={d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeDasharray="2.6 2" />
        <path className="cp-fill" d={d} fill={`url(#${id}-p)`} stroke="#ffffff" strokeWidth="1.4" />
      </g>
    );
  };
  return (
    <svg className="cp-glyph" viewBox="6 16 108 66" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#eef1f5" /></linearGradient>
        <linearGradient id={`${id}-p`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dbeafe" /></linearGradient>
        <clipPath id={`${id}-m`}><path d={MOUTH} /></clipPath>
      </defs>
      <path d="M8 40 Q26 16 60 22 Q94 16 112 40 Q94 80 60 80 Q26 80 8 40 Z" fill="#e8848f" />
      <path d={MOUTH} fill="#4a1d2a" />
      <g clipPath={`url(#${id}-m)`}>
        <path d="M10 20 L110 20 L110 33 Q60 42 10 33 Z" fill="#f2a0ab" />
        <path d="M20 74 L100 74 L100 60 Q60 76 20 60 Z" fill="#f2a0ab" />
        {UPPER.map((t, i) => tooth(t, true, arch !== 'lower' && i === 4, 'u' + i))}
        {LOWER.map((t, i) => tooth(t, false, arch !== 'upper' && i === 0, 'l' + i))}
      </g>
    </svg>
  );
}

// Quiz result hero: big blue card, the partial(s) for their answers, short callouts on top.
function HeroShot({ arch, teeth }) {
  const { t } = useLang();
  const [failed, setFailed] = useState(false);
  const src = partialImage(arch, teeth);
  return failed ? (
    <div className="hero-fallback" aria-hidden="true">
      <span>{arch === 'lower' ? 'Bottom' : 'Top'} partial</span>
    </div>
  ) : (
    <img src={src} alt={`${arch === 'lower' ? 'Bottom' : 'Top'} partial, ${toothWord(t, teeth)}`} width="1200" height="800" onError={() => setFailed(true)} />
  );
}

// Small image that hides itself (shows a soft placeholder) until the real file is dropped in.
function Slot({ src, className, label }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span className={className + ' is-empty'} aria-hidden="true">{label}</span>
  ) : (
    <img className={className} src={src} alt="" onError={() => setFailed(true)} />
  );
}

// Phones only auto-play a clip that is truly muted, and iPhones in Low Power Mode wait for a touch.
// This forces muted, starts it, and retries on the first touch or scroll so no play button is needed.
function useAutoLoop() {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    const play = () => { if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } };
    play();
    const evs = ['touchstart', 'scroll', 'click', 'visibilitychange'];
    evs.forEach((e) => document.addEventListener(e, play, { passive: true }));
    v.addEventListener('loadeddata', play);
    v.addEventListener('pause', () => { if (!document.hidden) setTimeout(play, 200); });
    return () => evs.forEach((e) => document.removeEventListener(e, play));
  }, []);
  return ref;
}

// Corner clip: someone putting the partial in, so it's obvious it's removable. Muted, looping, plays inline.
function InsertClip() {
  const [failed, setFailed] = useState(false);
  const clipRef = useAutoLoop();
  if (failed) return <span className="hero-clip is-empty" aria-hidden="true">Clip</span>;
  return (
    <video
      ref={clipRef}
      className="hero-clip"
      src="/images/offer/insert.mp4"
      poster="/images/offer/insert-poster.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      disableRemotePlayback
      tabIndex={-1}
      aria-label="Flex Partial up close"
      onError={() => setFailed(true)}
    />
  );
}

// Precision Pro photo on the blue card, shown when "What's the difference?" is open; hidden until the file exists.
function ProShot() {
  const { t } = useLang();
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <span className="pro-shot">
      <img src="/images/partials/precision-partial.webp" alt={t('alt.pro', 'Precision Partial Pro')} width="1200" height="743" onError={() => setFailed(true)} />
    </span>
  );
}

function HeroCard({ shots, teeth }) {
  const { t } = useLang();
  const tileClipRef = useAutoLoop();
  return (
    <figure className="hero-card hv">
      <div className="hv-kit">
        <img src="/images/offer/kit-banner.webp" alt={t('hero.kitAlt', 'The Klyros impression kit')} width="720" height="218" />
        <span>{t('hero.kit', 'Kit included')}</span>
      </div>
      <div className="hv-body">
        <div className="hv-left">
          <img className="hv-partial" src="/images/partials/flex-partial.webp" alt={t('alt.flex', 'Flex Partial')} width="1158" height="711" />
          <div className="hv-range" aria-label={t('hero.range', 'Partials for different gaps')}>
            {['p1', 'p2', 'p4', 'pmany'].map((k) => (
              <img key={k} src={`/images/partials/range-${k}.webp`} alt="" loading="lazy" />
            ))}
          </div>
        </div>
        <div className="hv-side">
          <figure className="hv-tile hv-ba">
            <img src="/images/offer/hero-ba.webp" alt={t('hero.baAlt', "A real patient's smile before and after a partial")} width="520" height="528" />
            <i className="hv-tag">{t('ba.before', 'Before')}</i>
            <i className="hv-tag hv-tag--after">{t('ba.after', 'After')}</i>
          </figure>
          <figure className="hv-tile">
            <video
              ref={tileClipRef}
              src="/images/offer/insert.mp4"
              poster="/images/offer/insert-poster.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              tabIndex={-1}
              aria-label={t('hero.videoAria', 'A Flex Partial being put in')}
            />
          </figure>
        </div>
      </div>
    </figure>
  );
}

// Image tile for picking the partial (photo, name, price, optional ribbon).
function PartialTile({ on, onClick, ribbon, name, sub, price, img }) {
  const [failed, setFailed] = useState(false);
  return (
    <button type="button" className={on ? 'ptile is-on' : 'ptile'} aria-pressed={on} onClick={onClick}>
      {ribbon && <span className={ribbon === 'Standard' ? 'ptile-ribbon' : 'ptile-ribbon is-alt'}>{ribbon}</span>}
      <span className="ptile-name">{name}</span>
      <span className="ptile-img">
        {failed ? <span className="ptile-ph" aria-hidden="true" /> : <img src={img} alt="" onError={() => setFailed(true)} />}
      </span>
      <span className="ptile-sub">{sub}</span>
      <span className="ptile-price">{price}</span>
    </button>
  );
}

// Image band further down the page: headline + callouts over a photo.
function Band({ src, title, points }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className={failed ? 'band no-img' : 'band'}>
      {!failed && <img src={src} alt="" onError={() => setFailed(true)} />}
      <figcaption>
        <span className="band-title">{title}</span>
        <span className="band-points">
          {points.map((pt) => (
            <span key={pt}>{pt}</span>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}

const WHY_ICONS = {
  tooth: <path d="M7 3c-2.5 0-4 2-4 4.5 0 2 1 3.5 1.6 5.6L6 19c.3 1.3 1.9 1.4 2.3.1L10 14h4l1.7 5.1c.4 1.3 2 1.2 2.3-.1l1.4-5.9C20 11 21 9.5 21 7.5 21 5 19.5 3 17 3c-1.9 0-3 1-5 1S8.9 3 7 3z" />,
  box: <><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5 12 12l9-4.5M12 12v9" /></>,
  // Certified: award rosette with a check
  lab: <><circle cx="12" cy="9" r="6" /><path d="M9.5 9l1.8 1.8 3.3-3.3" /><path d="M8.6 14 7 21.5l5-2.8 5 2.8-1.6-7.5" /></>,
  truck: <><path d="M2 6h11v10H2zM13 10h4l4 3.5V16h-8" /><circle cx="6" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  // Fit: puzzle piece (the part that fills the gap)
  wrench: <path d="M19.44 7.85c-.05.32.06.65.29.88l1.57 1.57c.47.47.7 1.09.7 1.7s-.23 1.24-.7 1.7l-1.61 1.62a.98.98 0 0 1-.84.27c-.47-.07-.8-.48-.97-.92a2.5 2.5 0 1 0-3.21 3.21c.44.17.85.5.92.97a.98.98 0 0 1-.27.84l-1.61 1.61a2.4 2.4 0 0 1-1.71.7 2.4 2.4 0 0 1-1.7-.7l-1.57-1.57a1.03 1.03 0 0 0-.88-.29c-.49.07-.84.5-1.02.97a2.5 2.5 0 1 1-3.24-3.24c.47-.18.9-.53.97-1.02a1.03 1.03 0 0 0-.29-.88L2.7 13.7A2.4 2.4 0 0 1 2 12c0-.62.24-1.23.7-1.7l1.53-1.53c.24-.24.58-.35.92-.3.51.08.88.53 1.07 1.01a2.5 2.5 0 1 0 3.26-3.26c-.48-.19-.93-.56-1.01-1.07-.05-.34.06-.68.3-.92L10.3 2.7A2.4 2.4 0 0 1 12 2c.62 0 1.23.24 1.7.7l1.57 1.57c.23.23.56.34.88.29.49-.07.84-.5 1.02-.97a2.5 2.5 0 1 1 3.24 3.24c-.47.18-.9.53-.97 1.02z" />,
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z" />
};

// "What you get with Klyros": one card per row (icon + title, then what you get vs. why it matters).
function WhyKlyros({ href, onBuy, name, price }) {
  const { t } = useLang();
  return (
    <section className="why" aria-label={t('why.aria', 'What you get with Klyros')}>
      <h2 className="why-title">
        {t('why.title1', "Everything that's included with your")}{' '}
        <span className="why-smile">
          {t('gate.newSmile', 'new smile')}
          <svg className="why-smile-face" viewBox="0 0 32 26" aria-hidden="true" focusable="false">
            <ellipse cx="10.5" cy="7" rx="2.7" ry="4" fill="currentColor" />
            <ellipse cx="21.5" cy="7" rx="2.7" ry="4" fill="currentColor" />
            <path d="M5 14.5 Q16 27 27 14.5" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
          </svg>
        </span>
      </h2>
      <div className="why-grid">
        {WHY_ROWS.map(([icon, englishTitle, englishGet, englishWhy], i) => {
          const title = t(`why.${i}.title`, englishTitle);
          const get = t(`why.${i}.get`, englishGet);
          const why = t(`why.${i}.why`, englishWhy);
          return (
          <article key={englishTitle} className="why-card">
            <header>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {WHY_ICONS[icon]}
              </svg>
              <h3>{title}</h3>
            </header>
            <div className="why-body">
              <span className="why-check" aria-hidden="true"><CheckIcon /></span>
              <span className="why-get">{get}</span>
              <span className="why-why">{why}</span>
            </div>
          </article>
          );
        })}
      </div>
      <a className="why-cta" href={href} onClick={onBuy} data-checkout-mid>
        <span className="why-cta-text">
          <strong>{t('why.cta', 'The sooner your impressions are in, the sooner a professional lab tech can start on your partial.')}</strong>
          <span className="cta-price"><b>{name}</b> · {price}. {t('why.included', 'Everything above is included.')}</span>
        </span>
        <span className="why-cta-btn">{t('why.btn', 'Start my case')}</span>
      </a>
    </section>
  );
}

// Fit Assurance block near the bottom: answers "what if it doesn't fit?" before the footer.
// Shows which partial is in the cart: filled "Selected" or an empty "Select".
function SelFlag({ on }) {
  const { t } = useLang();
  return (
    <span className={on ? 'sel-flag is-on' : 'sel-flag'} aria-hidden="true">
      <span className="sel-dot">
        {on && (
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        )}
      </span>
      {on ? t('sel.on', 'Selected') : t('sel.off', 'Select')}
    </span>
  );
}

function FitAssurance() {
  const { t, show } = useLang();
  return (
    <section className="fitassure" aria-label={t('fit.aria', 'Klyros Fit Assurance')}>
      <div className="fitassure-shield" aria-hidden="true">
        <svg viewBox="0 0 64 72" width="86" height="96">
          <path d="M32 3 6 13v22c0 17 11 28 26 34 15-6 26-17 26-34V13L32 3z" fill="#1d4ed8" />
          <path d="M32 9 11 17v18c0 14 9 23 21 28 12-5 21-14 21-28V17L32 9z" fill="#2563eb" />
          <path d="M20 37l8 8 16-17" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="fitassure-ribbon">{t('fit.ribbon', 'Klyros Fit Assurance')}</span>
      </div>
      <p className="fitassure-kicker">{t('fit.kicker', "You're probably wondering…")}</p>
      <h2 className="fitassure-title">{t('fit.title', "What if it doesn't fit?")}</h2>
      <p className="fitassure-lead">{t('fit.lead', "A licensed dentist reviews it and decides what happens next.")}</p>
      {show.fitBody ? (
        <p className="fitassure-body">
          Within 60 days of delivery, send us photos of the problem. If the dentist confirms it came from how your partial was made, we coordinate up to 3 adjustments with the lab and cover the shipping. Not every fit issue qualifies. Terms apply.
        </p>
      ) : (
        <p className="fitassure-body">{t('fit.approved', '')}</p>
      )}
      <a href={LINKS.refund} target="_blank" rel="noopener" className="fitassure-link">
        {t('fit.link', 'Read the Fit Assurance details')}
      </a>
    </section>
  );
}

// Right below Add to cart: the aftercare kit that ships with every finished partial.
// The box is shown already checked; it's included with every order, so there is nothing to toggle.
const KIT_ITEMS = [
  ['brush', '2', 'denture brushes'],
  ['tablet', '9', 'cleaning tablets'],
  ['case', '2', 'denture cases']
];
const KIT_KEYS = { brush: 'kit.brush', tablet: 'kit.tablet', case: 'kit.case' };

function KitIcon({ name }) {
  if (name === 'tablet') {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <ellipse cx="18" cy="27" rx="13" ry="6.5" fill="#bcd3fb" stroke="currentColor" strokeWidth="2.2" />
        <path d="M5 27v-4.2C5 19.3 10.8 16.5 18 16.5s13 2.8 13 6.3V27" fill="#bcd3fb" stroke="currentColor" strokeWidth="2.2" />
        <ellipse cx="18" cy="22.8" rx="13" ry="6.3" fill="#ffffff" stroke="currentColor" strokeWidth="2.2" />
        <path d="M11 22.6h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
        <circle cx="31.5" cy="9.5" r="3.2" fill="#ffffff" stroke="currentColor" strokeWidth="2" />
        <circle cx="25" cy="6" r="1.9" fill="currentColor" />
        <circle cx="36" cy="16" r="1.7" fill="currentColor" />
      </svg>
    );
  }
  if (name === 'brush') {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <g transform="rotate(-30 20 21)">
          <rect x="2" y="21" width="19" height="8" rx="4" fill="#bcd3fb" stroke="currentColor" strokeWidth="2.2" />
          <path d="M8 22.5v5M11.5 22.5v5M15 22.5v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          <path d="M21 23h5v4h-5" fill="#ffffff" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="25.5" y="21" width="12.5" height="8" rx="2.4" fill="#ffffff" stroke="currentColor" strokeWidth="2.2" />
          <rect x="27" y="12" width="9.5" height="8" rx="1.6" fill="currentColor" />
          <path d="M29.4 13.4v5.2M31.8 13.4v5.2M34.2 13.4v5.2" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M5 21c0-7.2 6.7-11.5 15-11.5S35 13.8 35 21" fill="#bcd3fb" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M5 21h30v3.5c0 5.7-6.7 9.5-15 9.5S5 30.2 5 24.5V21z" fill="#ffffff" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M11 15.5c2.4-1.9 5.6-2.9 9-2.9" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="15.5" cy="17" r="1.2" fill="currentColor" />
      <circle cx="20" cy="16" r="1.2" fill="currentColor" />
      <circle cx="24.5" cy="17" r="1.2" fill="currentColor" />
      <rect x="16.5" y="18.8" width="7" height="5.4" rx="1.8" fill="currentColor" />
    </svg>
  );
}

function AftercareKit() {
  const { t } = useLang();
  return (
    <div className="kit-inc" role="note" aria-label={t('kit.aria', 'Aftercare kit included with your partial')}>
      <span className="kit-inc-box" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </span>
      <div className="kit-inc-body">
        <p className="kit-inc-title">
          {t('kit.title', 'Aftercare kit included')}
          <span>{t('kit.sub', 'Ships with your finished partial denture, on us')}</span>
        </p>
        <ul className="kit-inc-items">
          {KIT_ITEMS.map(([icon, count, label, note]) => (
            <li key={icon}>
              <span className="kit-inc-ico"><KitIcon name={icon} /></span>
              <span className="kit-inc-txt"><b>{count}</b> {t(KIT_KEYS[icon], label)}</span>
              {note && <span className="kit-inc-note">{note}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Photo under each timeline step; hidden until the file exists.
function StepPhoto({ src }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <img className="tl-photo" src={src} alt="" loading="lazy" onError={() => setFailed(true)} />;
}

const DIRECT_ARCHES = ['upper', 'lower', 'both'];

// direct: visitor came straight from the website (no quiz), so they pick arch and teeth here.
export default function OfferScreen({ answers = {}, inPersonFirst = false, direct = false }) {
  const { t, lang, isEs, show } = useLang();
  const initial = offerForAnswers(answers, { lang });
  const arches = direct ? DIRECT_ARCHES : archOptions(answers.arch);
  // Separate counts so 'Both' can be e.g. 2 on top and 3 on the bottom.
  // /new starts from the visitor's own saved answers (same device, 30 days) or with nothing picked.
  // The quiz result starts from the answers.
  const [saved] = useState(() => (direct ? loadSavedCase() : null));
  const [teeth, setTeeth] = useState(
    direct ? (saved ? saved.teeth : { upper: null, lower: null }) : { upper: answers.teeth || '1', lower: answers.teeth || '1' }
  );
  // Quiz takers who said "both" start on one arch; the second arch comes back at the both-arch total.
  const [arch, setArch] = useState(direct ? (saved ? saved.arch : null) : initial.arch === 'both' ? 'upper' : initial.arch);
  // /new: a quick popup (where + how many teeth) opens on arrival until the visitor has a complete pick.
  const [popup, setPopup] = useState(false);
  useEffect(() => {
    if (!direct || saved) return undefined;
    const t = setTimeout(() => setPopup(true), 350);
    return () => clearTimeout(t);
  }, []);
  const [selected, setSelected] = useState(initial.selected);
  const [details, setDetails] = useState(false);
  const [bothOpen, setBothOpen] = useState(false);
  const [proOpen, setProOpen] = useState(false);
  const detailsRef = useRef(null);
  const howRef = useRef(null);
  const checkoutRef = useRef(null);
  const [sticky, setSticky] = useState(false);
  // On one arch, 1 tooth has its own price; 2-6 teeth share the arch price.
  const offer = offerForAnswers({ arch: arch || 'upper', teeth: arch && arch !== 'both' ? teeth[arch] : undefined }, { lang });
  // Rows of the Precision Pro vs. Flex chart, in the page's language.
  const compare = compareRows(t, show);
  const shared = sharedRows(t);
  const needArches = arch === 'both' ? ['upper', 'lower'] : arch ? [arch] : [];
  const ready = !direct || (needArches.length > 0 && needArches.every((a) => teeth[a]));
  const active = activeChoice(offer, selected);
  const oneArchPrice = activeChoice(offerForAnswers({ arch: 'upper' }, { lang }), selected).price;
  const fromPrice = activeChoice(offerForAnswers({ arch: 'upper', teeth: '1' }, { lang }), selected).price;
  const fromFlex = offerForAnswers({ arch: 'upper', teeth: '1' }, { lang }).flex.price;
  const fromPro = offerForAnswers({ arch: 'upper', teeth: '1' }, { lang }).precision.price;
  const startArch = arch === 'both' || !arch ? 'upper' : arch;
  const startPrice = activeChoice(offerForAnswers({ arch: startArch, teeth: teeth[startArch] }, { lang }), selected).price;
  const bothPrice = activeChoice(offerForAnswers({ arch: 'both' }, { lang }), selected).price;
  const secondArchPrice = bothPrice - oneArchPrice;
  const secondArchOff = oneArchPrice - secondArchPrice;
  const shots = arch === 'both' ? ['upper', 'lower'] : [arch];

  useEffect(() => {
    trackOfferPageViewed();
    setupScrollTracking();
  }, []);

  // Remember this visitor's arch + tooth counts on their device so /new can show them later.
  useEffect(() => {
    if (ready && arch) saveCase(arch, teeth);
  }, [ready, arch, teeth]);

  // Checkout bar pinned to the bottom whenever the main checkout button is off screen.
  useEffect(() => {
    const el = checkoutRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => {
      setSticky(!entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const credit = emailCode();        // a credit code from one of our emails; it comes off at checkout
  const reward = rewardEarned();
  const total = Math.max(0, active.price - (reward ? SMS_REWARD.amount : 0));
  // Price shown on the lower buy buttons; /new shows the starting price until an arch is picked.
  const priceText = ready ? money(total) : t('offer.from', 'From {price}', { price: money(fromPrice) });
  const flatLine = !ready
    ? t('yp.flatRange', '1 tooth {one} · 2 to 6 teeth {many}', { one: money(fromFlex), many: money(offerForAnswers({ arch: 'upper' }, { lang }).flex.price) })
    : arch === 'both'
      ? t('yp.flatBoth', 'Both arches together')
      : offer.flex.oneTooth
        ? t('yp.flatOne', 'Price for 1 tooth')
        : t('yp.flat', 'Same price for 2 to 6 teeth');
  const orderArches = arch === 'both' ? ['upper', 'lower'] : arch ? [arch] : [];
  const orderSpec = orderArches.map((a) => `${archWord(t, a)}: ${toothWord(t, teeth[a])}`).join(' · ');

  // Choose / No thanks in the compare chart: set the pick, close the chart, and bring
  // both cards plus the Add to cart total back into view so the change is obvious.
  const pickAndClose = (pick) => {
    setSelected(pick);
    setProOpen(false);
    requestAnimationFrame(() => {
      const el = document.querySelector('.offer-screen .your-partial');
      if (!el) return;
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const top = el.getBoundingClientRect().top + window.scrollY - 14;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    });
  };

  const openDetails = (target) => {
    setDetails(true);
    requestAnimationFrame(() => {
      const el = (target === 'how' ? howRef : detailsRef).current;
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  // /new: the popup closes on the last answer, so the card shows their arch, teeth and price,
  // the same way the quiz result card does.
  // /new: the popup hands back where + how many; fill the card, then glide to it with a short glow.
  const [justSet, setJustSet] = useState(false);
  const donePick = (nextArch, nextTeeth) => {
    trackPickerDone();
    setArch(nextArch);
    setTeeth({ upper: nextTeeth.upper || null, lower: nextTeeth.lower || null });
    setPopup(false);
    setJustSet(true);
    setTimeout(() => setJustSet(false), 1600);
    requestAnimationFrame(() => {
      const el = document.querySelector('.offer-screen .your-partial');
      if (!el) return;
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const top = el.getBoundingClientRect().top + window.scrollY - 14;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    });
  };

  // /new: any buy button tapped before the arch + teeth are picked opens the popup.
  const toPickers = () => setPopup(true);

  const buy = (event) => {
    event.preventDefault();
    if (!ready) {
      toPickers();
      return;
    }
    const tracking = { ...trackSendKitClicked(active.sku, offer.arch, active.price), ...toothAttributes(offer.arch, teeth), ...rewardParams() };
    checkoutVariant(active.variantId, tracking, lang);
  };

  return (
    <main data-screen-label="Offer" data-arch={offer.arch} className={inPersonFirst ? 'offer-screen has-visit' : 'offer-screen'}>
      {direct ? (
        // /new: visitors didn't come from the quiz here, so no "Based on your results".
        <header className="cr-head cr-head--direct">
          <h1 className="cr-title">
            <span className="cr-pill">
              {t('offer.fewA', 'Here are a few of')}<br className="cr-br" /> {t('offer.fewB', 'your options.')}
            </span>
          </h1>
        </header>
      ) : (
        <header className="cr-head">
          <h1 className="cr-title">
            <span className="cr-pill">{t('offer.based', 'Based on your results...')}</span>
          </h1>
          <p className="cr-sub">
            <span className="u-smile">{t('offer.few', 'Here are a few of your options.')}</span>
          </p>
        </header>
      )}
      <div className="offer-top rec">
        <HeroCard shots={shots} teeth={teeth} />

        <div className="offer-buy">
          {(
            <div
              className={(selected === 'flex' ? 'your-partial is-sel' : 'your-partial') + (justSet ? ' just-set' : '')}
              data-selected={selected}
              role="button"
              tabIndex={0}
              aria-pressed={selected === 'flex'}
              onClick={() => setSelected('flex')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelected('flex');
                }
              }}
            >
              <span className="yp-flagrow">
                {(!direct || saved) && <span className="yp-badge">{direct ? t('yp.yours', 'Your partial') : t('yp.rec', 'Recommended for you')}</span>}
                <SelFlag on={selected === 'flex'} />
              </span>
              <span className="your-partial-name">
                {offer.flex.name}
                {ready && (
                <span className="yp-answers">
                  {orderArches.map((a) => (
                    <span key={a} className="yp-row">
                      <span className="yp-k">{arch === 'both' ? (a === 'upper' ? t('yp.archTop', 'Top arch') : t('yp.archBottom', 'Bottom arch')) : t('yp.arch', 'Arch')}</span>
                      <span className="yp-v">{arch === 'both' ? toothWord(t, teeth[a]) : archWord(t, a)}</span>
                    </span>
                  ))}
                  {arch !== 'both' && (
                    <span className="yp-row">
                      <span className="yp-k">{t('yp.teeth', 'Teeth to replace')}</span>
                      <span className="yp-v">{teethNum(teeth[arch])}</span>
                    </span>
                  )}
                  {direct && (
                    <button
                      type="button"
                      className="yp-change"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPopup(true);
                      }}
                    >
                      {t('yp.change', 'Change')}
                    </button>
                  )}
                </span>
                )}
              </span>
              <span className="yp-price">
                {show.tradPrice && <span className="yp-ref-label">Traditional options</span>}
                {show.tradPrice && <s className="yp-ref">{money(DENTAL_OFFICE_FROM * (offer.arch === 'both' ? 2 : 1))}+</s>}
                <span className="your-partial-price">{ready ? money(offer.flex.price) : <><small className="yp-from">{t('offer.fromWord', 'From ')}</small>{money(fromFlex)}</>}</span>
                <span className="yp-flat">{flatLine}</span>
              </span>
              {direct && !ready && (
                <button
                  type="button"
                  className="yp-findprice"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPopup(true);
                  }}
                >
                  {t('offer.see', 'See your price')}
                </button>
              )}
              <span className="yp-feel">
                {t('offer.lead', 'This price includes your U.S. licensed dentist\'s review, your partial custom made by a U.S. dental lab, prepaid 2-day shipping with tracking both ways, and 60-day Fit Assurance (terms apply).')}
              </span>
            </div>
          )}
          {(
            <>
              <div
                className={'pro-drop' + (proOpen ? ' is-open' : '') + (selected === 'precision' ? ' is-sel' : '')}
                onClick={(e) => {
                  if (e.target.closest('.pro-cta, .both-body')) return;
                  setSelected('precision');
                }}
              >
                <div
                  className="pro-toggle"
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected === 'precision'}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelected('precision');
                    }
                  }}
                >
                  <SelFlag on={selected === 'precision'} />
                  <span className="pro-headrow">
                    <span className="pro-name">{t('pro.name', 'Precision Partial Pro')}</span>
                    <span className="pro-price">{ready ? money(offer.precision.price) : t('offer.from', 'From {price}', { price: money(fromPro) })}</span>
                  </span>
                  {proOpen && <ProShot />}
                  <span className="pro-why">{show.warranty ? 'Our premium partial, handcrafted start to finish and backed by a 1-year warranty.' : t('pro.why', 'Our premium partial, handcrafted start to finish.')}</span>
                </div>
                <div className="pro-cta-wrap">
                  <button type="button" className="pro-cta" aria-expanded={proOpen} onClick={() => setProOpen((v) => !v)}>
                    {proOpen ? t('pro.hide', 'Hide the difference') : t('pro.diff', "What's the difference?")}
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                </div>
                {proOpen && (
                  <div className="both-body">
<div className="cmp3" role="table" aria-label={t('cmp.aria', 'Precision Pro vs. Flex Partial')}>
                      <div className="cmp3-col cmp3-labels" role="rowgroup">
                        <div className="cmp3-head" aria-hidden="true" />
                        {compare.map(([label]) => (
                          <div key={label} className="cmp3-cell" role="rowheader">{label}</div>
                        ))}
                        <div className="cmp3-cell cmp3-sep" role="rowheader"><span className="cmp3-both">{t('cmp.both', 'Both include')}</span></div>
                        {shared.map((label) => (
                          <div key={label} className="cmp3-cell" role="rowheader">{label}</div>
                        ))}
                        <div className="cmp3-cell cmp3-price" role="rowheader">{t('cmp.price', 'Price')}</div>
                      </div>
                      <div className={selected === 'precision' ? 'cmp3-col cmp3-pro is-sel' : 'cmp3-col cmp3-pro'} role="rowgroup">
                        <span className="cmp3-tag">{t('cmp.upgrade', 'Upgrade')}</span>
                        <div className="cmp3-head" role="columnheader">{t('cmp.headPro', 'Precision Pro')}</div>
                        {compare.map(([label, pro]) => (
                          <div key={label} className="cmp3-cell" role="cell">{cellValue(pro, true)}</div>
                        ))}
                        <div className="cmp3-cell cmp3-sep" aria-hidden="true"><span className="cmp3-same">{t('cmp.same', 'Same')}</span></div>
                        {shared.map((label) => (
                          <div key={label} className="cmp3-cell" role="cell"><YesMark /></div>
                        ))}
                        <div className="cmp3-cell cmp3-price" role="cell">
                          {money(offer.precision.price)}
                        </div>
                      </div>
                      <div className="cmp3-col cmp3-flex" role="rowgroup">
                        <div className="cmp3-head" role="columnheader">{t('cmp.headFlex', 'Flex Partial')}</div>
                        {compare.map(([label, , flex]) => (
                          <div key={label} className="cmp3-cell" role="cell">{cellValue(flex, false)}</div>
                        ))}
                        <div className="cmp3-cell cmp3-sep" aria-hidden="true"><span className="cmp3-same">{t('cmp.same', 'Same')}</span></div>
                        {shared.map((label) => (
                          <div key={label} className="cmp3-cell" role="cell"><YesMark /></div>
                        ))}
                        <div className="cmp3-cell cmp3-price" role="cell">{money(offer.flex.price)}</div>
                      </div>
                    </div>
                    <button type="button" className="both-pick pro-choose" onClick={() => pickAndClose('precision')}>
                      {t('pro.choose', 'Choose Precision Pro')}
                    </button>
                    <button
                      type="button"
                      className="pro-skip"
                      onClick={() => pickAndClose('flex')}
                    >
                      {t('pro.skip', 'No thanks, keep Flex Partial')}
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {(
            <p className="cr-lead">
              <span className="sr-only" data-match-price>{money(offer.flex.price)}</span>
              <strong>{t('yp.feel1', 'Smile, chew and talk with confidence again.')}</strong>{' '}
              <span className="cr-lead-body">{t('yp.feel2', 'Take it out to clean, to sleep, or whenever you like. It pops right back in.')}</span>
            </p>
          )}


          {inPersonFirst && (
            <div className="offer-visit">
              <p>
                <strong>{t('visit.strong', 'See a dentist in person first.')}</strong>{' '}
                {t('visit.body', 'Pain, swelling, a loose tooth, or bleeding needs an in-person visit before a partial is planned. A licensed dentist in your state can tell you what is going on.')}
              </p>
            </div>
          )}

          {!direct && arches.length > 1 && (
            <>
              <p className="opt-label">{t('plan.label', 'Your plan')}</p>
              <div className="plan-list" role="group" aria-label={t('yp.arch', 'Arch')}>
                <button
                  type="button"
                  className={arch !== 'both' ? 'plan-row plan-row-stack is-on' : 'plan-row plan-row-stack'}
                  aria-pressed={arch !== 'both'}
                  onClick={() => setArch(arch === 'both' ? 'upper' : arch)}
                >
                  <span className="plan-top">
                    <span className="plan-title">{t('plan.one', 'Just one arch for now')}</span>
                    <span className="plan-price">{money(startPrice)}</span>
                  </span>
                  {show.secondArch && (
                  <span className="plan-detail" data-second-arch>
                    If you're satisfied, we'll take {money(secondArchOff)} off your second arch:
                    <span className="second-price">
                      <s>{money(oneArchPrice)}</s> <strong>{money(secondArchPrice)}</strong>
                    </span>
                    <span className="second-when">
                      Order within 60 days after your first case is finished.
                    </span>
                  </span>
                  )}
                </button>
                {arch !== 'both' && (
                  <div className="pick-row pick-row-2" role="group" aria-label={t('plan.first', 'Which arch first')}>
                    {[['upper', t('pick.top', 'Top')], ['lower', t('pick.bottom', 'Bottom')]].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className={arch === value ? 'pick-btn is-on' : 'pick-btn'}
                        aria-pressed={arch === value}
                        onClick={() => setArch(value)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
                <div className={bothOpen || arch === 'both' ? 'both-drop is-open' : 'both-drop'}>
                  <button
                    type="button"
                    className="both-toggle"
                    aria-expanded={bothOpen || arch === 'both'}
                    onClick={() => setBothOpen((v) => !v)}
                  >
                    <span>{t('plan.both', "I'm interested in replacing both top and bottom")}</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  {(bothOpen || arch === 'both') && (
                    <div className="both-body">
                      <p className="both-line">
                        {t('plan.bothLine', 'Both arches together:')}{' '}
                        <span className="second-price">
                          {show.savingsNote && <s>{money(oneArchPrice * 2)}</s>} <strong>{money(bothPrice)}</strong>
                        </span>
                      </p>
                      {show.savingsNote && <p className="both-note">{money(oneArchPrice * 2 - bothPrice)} less than ordering each arch on its own.</p>}
                      <button
                        type="button"
                        className={arch === 'both' ? 'both-pick is-on' : 'both-pick'}
                        aria-pressed={arch === 'both'}
                        onClick={() => setArch(arch === 'both' ? 'upper' : 'both')}
                      >
                        {arch === 'both' ? t('plan.bothOn', 'Both arches selected ✓') : t('plan.bothPick', 'Choose both for {price}', { price: money(bothPrice) })}
                      </button>
                    </div>
                  )}
                </div>
              </div>
              {arch === 'both' && <TeethPickers arch="both" teeth={teeth} setTeeth={setTeeth} />}
            </>
          )}

          {direct && popup && (
            <CasePopup onDone={donePick} onClose={() => { trackPickerClosed(); setPopup(false); }} />
          )}

          <p className={ready ? 'offer-selected sr-only' : 'offer-selected'} data-selected-offer>
            {ready ? purchaseLine(active) : t('offer.answer2', 'Answer 2 quick questions to see your price')}
          </p>
          <a
            ref={checkoutRef}
            className={ready ? 'offer-checkout atc' : 'offer-checkout is-locked'}
            data-checkout
            href={ready ? active.url : undefined}
            aria-disabled={!ready}
            onClick={buy}
          >
            <span>{ready ? t('offer.atc', 'Add to cart') : t('offer.see', 'See your price')}</span>
            <span>{ready ? money(total) : ''}</span>
          </a>

          <AftercareKit />

          {(
            <>
              <div className="atc-panel">
                {credit && (
                  <p className="atc-reward" data-email-credit>
                    {t('offer.email', 'Email offer applies at checkout')} <CheckIcon />
                  </p>
                )}
                {reward && (
                  <p className="atc-reward" data-reward>
                    {t('offer.reward', 'Your {amount} off is applied', { amount: money(SMS_REWARD.amount) })} <CheckIcon />
                  </p>
                )}
                <ul className="atc-value">
                  {[
                    [t('atc.fit1', 'Fit'), t('atc.fit2', 'Assurance')],
                    [t('atc.ship1', '2-day shipping'), t('atc.ship2', 'both ways')],
                    [t('atc.retake1', 'Unlimited'), t('atc.retake2', 'impression retakes')]
                  ].map(([a, b]) => (
                    <li key={a + b}>
                      <YesMark strong />
                      {a}
                      <br />
                      {b}
                    </li>
                  ))}
                </ul>
                <PayRow />
              </div>

              <div className="or-divider atc-or" aria-hidden="true">
                <span>{t('offer.or', 'OR')}</span>
              </div>

              <a className="affirm-btn" href={active.url} onClick={buy} data-affirm>
                <span>{t('affirm.pay', 'Pay over time with')}</span>
                <AffirmMark />
              </a>
              <div className="affirm-panel">
                <p>{t('affirm.panel', 'Monthly payments at checkout, subject to eligibility.')}</p>
              </div>


            </>
          )}

        </div>
      </div>

      {(
        <div className="cr-below">
              <figure className="ba" aria-label={t('ba.aria', 'Before and after a Flex Partial')}>
                <h2 className="ba-title"><span className="ba-pill">{t('ba.pill', 'No more avoiding your favorite foods.')}</span></h2>
                <div className="ba-pair">
                  <div className="ba-side">
                    <img src="/images/offer/ba-before.webp" alt={t('ba.beforeAlt', 'Lower teeth before a Flex Partial, with a gap on one side')} width="820" height="680" loading="lazy" />
                    <span className="ba-tag">{t('ba.before', 'Before')}</span>
                  </div>
                  <div className="ba-side">
                    <img src="/images/offer/ba-after.webp" alt={t('ba.afterAlt', 'The same lower teeth with a Flex Partial filling the gap')} width="820" height="680" loading="lazy" />
                    <span className="ba-tag ba-tag--after">{t('ba.after', 'After')}</span>
                  </div>
                </div>
                <figcaption className="ba-proof">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.4-3 8.2-7 9.5C8 19.2 5 15.4 5 11V6z" /><path d="M9 12l2 2 4-4" /></svg>
                  <span className="ba-proof-txt">
                    {t('ba.real', 'Real {logo} patient').split('{logo}').map((part, i) => (
                      <React.Fragment key={i}>
                        {i > 0 && <img className="ba-proof-logo" src="/images/klyros-wordmark.png" alt="Klyros" width="597" height="210" />}
                        {part}
                      </React.Fragment>
                    ))}
                  </span>
                </figcaption>
              </figure>

              <section className="tl" aria-label={t('tl.title', 'What happens after you order')}>
                <h2 className="tl-title">{t('tl.title', 'What happens after you order')}</h2>
                <ol className="tl-list">
                  {ORDER_STEPS.map(([title, body, photo], i) => (
                    <li key={title} className="tl-step">
                      <span className="tl-dot">{i + 1}</span>
                      <div className="tl-card">
                        <h3>{t(`order.${i}.title`, title)}</h3>
                        <p className="tl-body">{t(`order.${i}.body`, body)}</p>
                        <StepPhoto src={photo} />
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="tl-kitrow">
                  <figure className="tl-kit">
                    <img src="/images/offer/kit.webp" alt={t('tl.kitAlt', 'The Klyros impression kit: pouch, guide card, app steps, impression trays and a phone photo of an impression')} width="1400" height="749" loading="lazy" />
                  </figure>
                  <div className="tl-cta-col">
                  <p className="tl-step1">
                    <span className="tl-step1-pill">{t('gate.step1', 'Step 1')}</span> {t('tl.step1a', 'Take your impressions with our step-by-step guide.')} <span className="tl-step1-hl">{t('tl.step1b', 'Unlimited impression attempts')}</span>{t('tl.step1c', ', at no extra cost.')}
                  </p>
                  <a className="tl-cta" href={active.url} onClick={buy} data-checkout-steps>
                    <span className="tl-cta-btn">{t('tl.btn', 'Start with step 1')}</span>
                    <span className="tl-cta-sub cta-price"><b>{active.name}</b> · {priceText} · {t('tl.sub', '2-day shipping on us & live support every step of the way.')}</span>
                  </a>
                  </div>
                </div>
              </section>

              <section className="faq cr-faq cr-faq--below" aria-label={t('faq.aria', 'Questions')}>
                <h2 className="faq-title">{t('faq.title', 'Still have questions?')}</h2>
                {QUIZ_FAQ.map(([title, body], i) => (
                  <details key={title} className="faq-row">
                    <summary>
                      <span>{t(`faq.${i}.q`, title)}</span>
                      <span className="faq-plus" aria-hidden="true">+</span>
                    </summary>
                    <p>
                      {t(`faq.${i}.a`, body, { one: money(PRICING.flexOneTooth), flex: money(PRICING.flexPrice), both: money(PRICING.flexBoth) })}
                      {i === QUIZ_FAQ.length - 1 && (
                        <>
                          {' '}
                          <a href={LINKS.refund} target="_blank" rel="noopener" className="cr-policy">
                            {t('help.refund', 'Refund policy')}
                          </a>
                        </>
                      )}
                    </p>
                  </details>
                ))}
              </section>

              <hr className="sec-rule" aria-hidden="true" />
              <WhyKlyros href={active.url} onBuy={buy} name={active.name} price={priceText} />


        </div>
      )}

      {show.placeholderDetails && (
      <div className="offer-details" ref={detailsRef} hidden={!details}>
        <div className="offer-gallery">
          <div className="offer-hero">
            <ImagePlaceholder text={HERO[1]} ratio={HERO[0]} />
          </div>
          <div className="offer-film">
            {FILM.map(([ratio, text]) => (
              <ImagePlaceholder key={text} text={text} ratio={ratio} />
            ))}
          </div>
        </div>

        <section className="included" aria-label={INCLUDED_COPY.heading}>
          <h2>{INCLUDED_COPY.heading}</h2>
          <ul className="included-list">
            <li>{INCLUDED_COPY.dentist}</li>
            <li>{INCLUDED_COPY.kit}</li>
            <li>{INCLUDED_COPY.shipping}</li>
            <li data-included-product>{includedProductLine(active.name, offer.arch, money(active.price))}</li>
          </ul>
        </section>

        <section className="faq" aria-label="Details">
          {FAQ_COPY.map(([title, body]) => (
            <details key={title} className="faq-row">
              <summary>
                <span>{title}</span>
                <span className="faq-plus" aria-hidden="true">+</span>
              </summary>
              <p>{body}</p>
            </details>
          ))}
        </section>

        <section className="next" aria-label={NEXT_HEADING} ref={howRef}>
          <h2>{NEXT_HEADING}</h2>
          <ol className="next-list">
            {NEXT_STEPS.map(([title, body, shot], index) => (
              <li key={title} className={index % 2 === 1 ? 'next-step is-flip' : 'next-step'}>
                <div className="next-copy">
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
                <ImagePlaceholder text={shot} ratio="1 / 1" />
              </li>
            ))}
          </ol>
        </section>
      </div>
      )}


      {(
        <>
          <div className="cr-promise cr-promise--end">
            <p className="cr-promise-title">{t('promise.title', 'Nothing is made until a dentist says yes.')}</p>
            <p>{t('promise.line', DENTIST_LINE)}</p>
            <a href={LINKS.refund} target="_blank" rel="noopener" className="cr-policy">
              {t('promise.refund', 'Read our refund policy')}
            </a>
          </div>
          <FitAssurance />
          <a className="final-cta" href={active.url} onClick={buy} data-checkout-end>
            <span className="final-cta-text">
              <strong>{t('final.strong', 'Your fit is covered.')}</strong>
              <em>{t('final.em', 'Next, we send your impression kit.')}</em>
              <span>{active.name} · {priceText}</span>
            </span>
            <span className="final-cta-btn">{t('final.btn', 'Send my kit')}</span>
          </a>
        </>
      )}

      <section className="help" aria-label={t('help.aria', 'Contact Klyros')}>
        <h2 className="help-title">{t('help.title', 'Still have a question?')}</h2>
        <p className="help-sub">{t('help.sub', "Ask a real person on our team. We're happy to help before you order.")}</p>
        <div className="help-tiles">
          {show.textSupport && (
          <a className="help-tile" href={LINKS.sms}>
            <span className="help-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z" /></svg>
            </span>
            <span className="help-text"><strong>{t('help.text', 'Text us')}</strong><span>{LINKS.phone}</span></span>
          </a>
          )}
          <a className="help-tile" href={`mailto:${LINKS.email}`}>
            <span className="help-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
            </span>
            <span className="help-text"><strong>{t('help.email', 'Email us')}</strong><span>{LINKS.email}</span></span>
          </a>
          <a className="help-tile" href={lang === 'es' ? LINKS.contactEs : LINKS.contact} target="_blank" rel="noopener">
            <span className="help-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16v12H8l-4 4z" /><path d="M8 9h8M8 12h5" /></svg>
            </span>
            <span className="help-text"><strong>{t('help.msg', 'Send a message')}</strong><span>{t('help.form', 'Use our contact form')}</span></span>
          </a>
        </div>
        <nav className="help-links" aria-label={t('help.links', 'Helpful links')}>
          {HELP_LINKS.map(([key, label, href]) => (
            <a key={key} href={href} target="_blank" rel="noopener">{t(key, label)}</a>
          ))}
        </nav>
        <a className="help-logo" href={LINKS.home} aria-label={t('hdr.home', 'Klyros home')}>
          <img src="/images/klyros-logo.png" alt="Klyros" />
        </a>
      </section>
    </main>
  );
}
