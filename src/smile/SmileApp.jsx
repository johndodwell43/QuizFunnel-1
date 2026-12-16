import React, { useEffect, useRef, useState } from 'react';
import Header from '../components/Header.jsx';
import { useLang } from '../i18n/index.jsx';
import { offerForAnswers } from '../lib/offerMatch.js';
import { cartUrl } from '../lib/checkout.js';
import { money, LINKS, DENTIST_LINE } from '../config.js';
import { trackSmile, smileCheckoutTracking } from '../lib/track.js';
import { fileToJpeg, stampLabel, fitSize } from './photo.js';
import { requestPreview } from './request.js';
import { distanceHint, videoFaceFinder, findFaceInImage } from './face.js';
import './smile.css';

// /smile and /sonrisa: "See your new smile". Photo -> AI preview -> 2 quick questions -> price -> checkout.
// The photo and the preview stay in this tab's memory only. Nothing is saved anywhere.

const archChoices = (t) => [
  ['upper', t('smile.arch.upper', 'Top')],
  ['lower', t('smile.arch.lower', 'Bottom')],
  ['both', t('smile.arch.both', 'Both')]
];
const teethChoices = (t) => [
  ['1', t('smile.teeth.one', '1 tooth')],
  ['2-6', t('smile.teeth.few', '2 to 6 teeth')]
];

export default function SmileApp() {
  const { t, lang } = useLang();
  const [screen, setScreen] = useState('intro'); // intro | working | result
  const [agree, setAgree] = useState(false);
  const [before, setBefore] = useState(null);
  const [after, setAfter] = useState(null);
  const [error, setError] = useState(null);
  const [arch, setArch] = useState(null);
  const [teeth, setTeeth] = useState(null);
  const [sku, setSku] = useState('flex');
  const [cam, setCam] = useState(false);
  // Live camera view with closer/further guidance wherever the browser allows it. If it can't open
  // (some in-app browsers), phones fall back to their own camera app.
  const [useWebcam, setUseWebcam] = useState(hasLiveCamera);
  const priceRef = useRef(null);
  const priceSeen = useRef(false);
  const label = t('smile.label', 'AI simulation · actual results vary');

  useEffect(() => { trackSmile('preview_started'); }, []);

  async function onFile(e, source) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    let jpeg;
    try {
      jpeg = await fileToJpeg(file, undefined, findFaceInImage);
    } catch {
      setError('photo');
      return;
    }
    usePhoto(jpeg, source);
  }

  function usePhoto(jpeg, source) {
    setCam(false);
    setError(null);
    trackSmile('photo_added', { source });
    setBefore(jpeg);
    run(jpeg);
  }

  async function run(jpeg) {
    setScreen('working');
    setError(null);
    const t0 = Date.now();
    try {
      const { image } = await requestPreview(jpeg);
      const stamped = await stampLabel(image, label).catch(() => image);
      setAfter(stamped);
      setScreen('result');
      trackSmile('preview_shown', { seconds: Math.round((Date.now() - t0) / 1000) });
      window.scrollTo({ top: 0 });
    } catch (e) {
      trackSmile('preview_failed', { reason: String(e.message || 'busy').slice(0, 20) });
      setError(e.message === 'no-gap' ? 'nogap' : e.message === 'offline' ? 'offline' : e.message === 'too-big' || e.message === 'bad-image' ? 'photo' : 'busy');
      setScreen('intro');
    }
  }

  const ready = arch && teeth;
  const offer = ready ? offerForAnswers({ arch, teeth: arch === 'both' ? '2-6' : teeth }, { lang }) : null;

  useEffect(() => {
    if (!ready || priceSeen.current) return;
    priceSeen.current = true;
    trackSmile('price_seen');
    setTimeout(() => priceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  }, [ready]);

  function checkout() {
    const c = offer[sku];
    const tracking = smileCheckoutTracking(c.sku, c.price);
    window.location.href = cartUrl(c.variantId, { ...tracking, entry: 'smile' }, lang);
  }

  async function save() {
    try {
      const blob = await (await fetch(after)).blob();
      const file = new File([blob], 'klyros-smile-preview.jpg', { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: t('smile.title', 'See your new smile') });
        trackSmile('preview_saved', { how: 'share' });
        return;
      }
    } catch { /* share cancelled or not supported: fall back to download */ }
    const a = document.createElement('a');
    a.href = after;
    a.download = 'klyros-smile-preview.jpg';
    a.click();
    trackSmile('preview_saved', { how: 'download' });
  }

  function restart() {
    setBefore(null);
    setAfter(null);
    setArch(null);
    setTeeth(null);
    priceSeen.current = false;
    setScreen('intro');
  }

  const errText = {
    photo: t('smile.err.photo', "We couldn't read that photo. Try another one, taken in good light."),
    offline: t('smile.err.offline', "You're offline. Check your connection and try again."),
    nogap: t('smile.err.nogap', "We couldn't see a missing tooth in that photo. Show the gap clearly and try again. For a back tooth, open wide."),
    cameratap: t('smile.err.cameratap', "Tap Take a selfie again to use your phone's camera."),
    camera: t('smile.err.camera', "We couldn't open your camera. Allow camera access, or upload a photo instead."),
    busy: t('smile.err.busy', 'Our preview is busy right now. Please try again in a moment.')
  };

  return (
    <div className="smile-page">
      <div className="smile-shell">
        <Header showBack={screen === 'result'} onBack={restart} plain />

        {screen === 'intro' && (
          <section className="smile-card">
            <p className="smile-kicker">{t('smile.kicker', 'Free · takes 10 seconds')}</p>
            <h1 className="smile-title">{t('smile.title', 'See your new smile')}</h1>
            <p className="smile-sub">
              {t('smile.sub', 'Snap a photo. See yourself with your tooth back.')}
            </p>
            <Example t={t} />
            <p className="smile-tip">{t('smile.tip', 'Show the gap. Back tooth? Open wide.')}</p>

            {error && <p className="smile-error" role="alert">{errText[error]}</p>}
            {error === 'busy' && before && (
              <button className="smile-btn smile-btn-ghost" onClick={() => run(before)}>
                {t('smile.retry', 'Try again')}
              </button>
            )}

            <label className="smile-consent">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>
                {t('smile.consent', 'Use my photo only to make my preview. It is not saved.')}
              </span>
            </label>

            <div className="smile-actions">
              {useWebcam ? (
                <button className={'smile-btn' + (agree ? '' : ' is-off')} disabled={!agree} onClick={() => setCam(true)}>
                  {t('smile.take', 'Take a selfie')}
                </button>
              ) : (
                <label className={'smile-btn' + (agree ? '' : ' is-off')} aria-disabled={!agree}>
                  <input type="file" accept="image/*" capture="user" disabled={!agree} onChange={(e) => onFile(e, 'camera')} />
                  {t('smile.take', 'Take a selfie')}
                </label>
              )}
              <label className={'smile-btn smile-btn-ghost' + (agree ? '' : ' is-off')} aria-disabled={!agree}>
                <input type="file" accept="image/*" disabled={!agree} onChange={(e) => onFile(e, 'upload')} />
                {t('smile.upload', 'Upload a photo')}
              </label>
            </div>
            <p className="smile-fine">
              {t('smile.fine', 'Your own photo only. AI simulation, not a diagnosis. Actual results vary.')}
            </p>
          </section>
        )}

        {cam && (
          <Webcam
            t={t}
            onShot={(jpeg) => usePhoto(jpeg, 'webcam')}
            onClose={(failed) => {
              setCam(false);
              if (!failed) return;
              const phone = window.matchMedia?.('(pointer: coarse)').matches;
              if (phone) setUseWebcam(false);
              setError(phone ? 'cameratap' : 'camera');
            }}
          />
        )}

        {screen === 'working' && (
          <section className="smile-card smile-working" aria-live="polite">
            <div className="smile-frame smile-scan">
              {before && <img src={before} alt="" />}
            </div>
            <p className="smile-title-sm">{t('smile.working', 'Making your preview…')}</p>
            <p className="smile-sub">{t('smile.workingSub', 'About 10 seconds.')}</p>
          </section>
        )}

        {screen === 'result' && after && (
          <>
            <section className="smile-card">
              <h1 className="smile-title-sm">{t('smile.resultTitle', 'Here you are, with your smile filled in')}</h1>
              <Compare before={before} after={after} label={label} t={t} loop />
              <div className="smile-row">
                <button className="smile-link" onClick={save}>{t('smile.save', 'Save my preview')}</button>
                <button className="smile-link" onClick={restart}>{t('smile.another', 'Try another photo')}</button>
              </div>
            </section>

            <section className="smile-card">
              <h2 className="smile-h2">{t('smile.q.arch', 'Where is the gap?')}</h2>
              <div className="smile-chips">
                {archChoices(t).map(([v, text]) => (
                  <button key={v} className={'smile-chip' + (arch === v ? ' is-on' : '')} aria-pressed={arch === v} onClick={() => setArch(v)}>
                    {text}
                  </button>
                ))}
              </div>
              {arch && arch !== 'both' && (
                <>
                  <h2 className="smile-h2">{t('smile.q.teeth', 'How many teeth are missing there?')}</h2>
                  <div className="smile-chips">
                    {teethChoices(t).map(([v, text]) => (
                      <button key={v} className={'smile-chip' + (teeth === v ? ' is-on' : '')} aria-pressed={teeth === v} onClick={() => setTeeth(v)}>
                        {text}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {arch === 'both' && !teeth && <AutoSet set={() => setTeeth('2-6')} />}
            </section>

            {offer && (
              <section className="smile-card" ref={priceRef}>
                <h2 className="smile-h2">{t('smile.priceTitle', 'Your price')}</h2>
                {['flex', 'precision'].map((k) => (
                  <button key={k} className={'smile-plan' + (sku === k ? ' is-on' : '')} aria-pressed={sku === k} onClick={() => setSku(k)}>
                    <span className="smile-plan-name">{offer[k].name}</span>
                    <span className="smile-plan-price">{money(offer[k].price)}</span>
                  </button>
                ))}
                <p className="smile-note">{t('smile.dentist', DENTIST_LINE)}</p>
                <p className="smile-note smile-refund">
                  {t('smile.refund', 'If our partner dentist declines your case, you get a full refund minus a $49 review fee.')}{' '}
                  <a href={LINKS.refund} target="_blank" rel="noopener">{t('smile.refundLink', 'Refund policy')}</a>
                </p>
                <button className="smile-btn smile-cta" onClick={checkout}>
                  {t('smile.checkout', 'Start my order · {price}', { price: money(offer[sku].price) })}
                </button>
                <p className="smile-fine">{t('smile.affirm', 'Or pay over time with flexible payment plans at checkout.')}</p>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function hasLiveCamera() {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
}

// Live camera with real-time distance guidance. Face finding runs on the device. The stream is
// stopped as soon as the shot is taken or the view closes. The button always works, with or without guidance.
function Webcam({ t, onShot, onClose }) {
  const video = useRef(null);
  const stream = useRef(null);
  const [live, setLive] = useState(false);
  const [hint, setHint] = useState(null); // null until the face finder is ready
  useEffect(() => {
    let gone = false;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 } }, audio: false })
      .then((s) => {
        if (gone) { s.getTracks().forEach((x) => x.stop()); return; }
        stream.current = s;
        video.current.srcObject = s;
        video.current.play().then(() => setLive(true)).catch(() => onClose(true));
      })
      .catch(() => { if (!gone) onClose(true); });
    return () => {
      gone = true;
      stream.current?.getTracks().forEach((x) => x.stop());
    };
  }, []);
  useEffect(() => {
    if (!live) return undefined;
    let timer = null;
    let off = false;
    videoFaceFinder()
      .then((find) => {
        if (off) return;
        timer = setInterval(() => {
          const v = video.current;
          if (!v || v.readyState < 2 || !v.videoWidth) return;
          try {
            const face = find(v);
            setHint(distanceHint(face ? face.width / v.videoWidth : null));
          } catch { /* skip this frame */ }
        }, 250);
      })
      .catch(() => { /* no guidance: the plain camera still works */ });
    return () => { off = true; if (timer) clearInterval(timer); };
  }, [live]);
  function shoot() {
    const v = video.current;
    const { w, h } = fitSize(v.videoWidth, v.videoHeight);
    if (!w) return;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.translate(w, 0);
    g.scale(-1, 1); // same way round as the mirror view they just posed in
    g.drawImage(v, 0, 0, w, h);
    onShot(c.toDataURL('image/jpeg', 0.88));
  }
  const hints = {
    none: t('smile.cam.none', 'Put your face in the frame'),
    closer: t('smile.cam.closer', 'Move closer'),
    back: t('smile.cam.back', 'Move back a little'),
    good: t('smile.cam.good', 'Perfect. Smile and hold still')
  };
  return (
    <div className="smile-cam" role="dialog" aria-modal="true" aria-label={t('smile.take', 'Take a selfie')}>
      <div className="smile-cam-box">
        <div className={'smile-cam-view' + (hint === 'good' ? ' is-good' : '')}>
          <video ref={video} playsInline muted className="smile-cam-video" />
          <div className="smile-cam-oval" aria-hidden="true" />
          <p className="smile-cam-hint" aria-live="polite">
            {hint ? hints[hint] : t('smile.cam.start', 'Fill the oval with your face')}
          </p>
        </div>
        <button className="smile-btn" disabled={!live} onClick={shoot}>{t('smile.shoot', 'Take photo')}</button>
        <button className="smile-link" onClick={() => onClose(false)}>{t('smile.cancel', 'Cancel')}</button>
      </div>
    </div>
  );
}

// Before/after example on the intro. Shows only when both files exist:
// public/images/smile/example-before.jpg and example-after.jpg (same size, same framing).
// The person is AI-generated, and the label says so.
const EXAMPLE = { before: '/images/smile/example-before.jpg', after: '/images/smile/example-after.jpg' };
function Example({ t }) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let gone = false;
    const load = (src) => new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im.naturalWidth > 1);
      im.onerror = () => resolve(false);
      im.src = src;
    });
    Promise.all([load(EXAMPLE.before), load(EXAMPLE.after)]).then(([x, y]) => { if (!gone) setOk(x && y); });
    return () => { gone = true; };
  }, []);
  if (!ok) return null;
  return (
    <div className="smile-example">
      <Compare
        before={EXAMPLE.before}
        after={EXAMPLE.after}
        label={t('smile.exampleLabel', 'Example · AI-generated person · simulation')}
        t={t}
        loop
      />
    </div>
  );
}

function AutoSet({ set }) {
  useEffect(() => { set(); }, [set]);
  return null;
}

// Before/after reveal: drag (or tap) to slide. Plays a one-time sweep so the change is obvious.
// loop: sweep back and forth on its own (the intro example) until the visitor touches it.
function Compare({ before, after, label, t, loop = false }) {
  const [pos, setPos] = useState(100);
  const box = useRef(null);
  useEffect(() => {
    const a = setTimeout(() => setPos(loop ? 4 : 50), 350);
    return () => clearTimeout(a);
  }, [loop]);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!loop || touched) return undefined;
    const id = setInterval(() => setPos((p) => (p < 50 ? 96 : 4)), 2200);
    return () => clearInterval(id);
  }, [loop, touched]);
  function move(clientX) {
    const r = box.current.getBoundingClientRect();
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  }
  return (
    <div
      className="smile-frame smile-compare"
      ref={box}
      onPointerDown={(e) => { setTouched(true); e.currentTarget.setPointerCapture?.(e.pointerId); move(e.clientX); }}
      onPointerMove={(e) => e.buttons && move(e.clientX)}
      role="slider"
      aria-label={t('smile.slider', 'Before and after')}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 5));
        if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 5));
      }}
    >
      <img src={after} alt={label} draggable={false} />
      <div className="smile-before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={before} alt={t('smile.beforeAlt', 'Your photo')} draggable={false} />
      </div>
      <div className="smile-handle" style={{ left: `${pos}%` }} />
      <span className="smile-tag smile-tag-l">{t('smile.before', 'Before')}</span>
      <span className="smile-tag smile-tag-r">{t('smile.after', 'Preview')}</span>
      <span className="smile-ai">{label}</span>
    </div>
  );
}
