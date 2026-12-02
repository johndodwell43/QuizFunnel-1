import React, { useState, useCallback, useEffect, useRef } from 'react';
import { QUESTIONS, TOTAL_STEPS } from './data/questions.js';
import Header from './components/Header.jsx';
import ProgressBar from './components/ProgressBar.jsx';
import QuestionScreen from './components/QuestionScreen.jsx';
import EmailGate from './components/EmailGate.jsx';
import PauseScreen from './components/PauseScreen.jsx';
import OfferScreen from './components/OfferScreen.jsx';
import SmsScreen from './components/SmsScreen.jsx';
import { captureAttribution, emailCode } from './lib/reward.js';
import { resumePendingQuizLead } from './lib/pendingLead.js';
import { trackQuizStarted, trackStep } from './lib/track.js';
import { LangProvider, isDirectPath, langFromPath } from './i18n/index.jsx';

const SELECT_DELAY_MS = 170;

// quiz.klyrosdental.com/new: the results lander without the quiz, for website visitors who already
// know what they want ("Shop" / "Buy now"). /shop redirects here (vercel.json).
// /es and /newes are the Spanish twins of / and /new. Same components, Spanish text (src/i18n).
const PATH = typeof window !== 'undefined' ? window.location.pathname : '/';
const DIRECT = isDirectPath(PATH);
const LANG = langFromPath(PATH);

export default function App() {
  return <LangProvider lang={LANG}>{DIRECT ? <DirectShop /> : <Quiz />}</LangProvider>;
}

function DirectShop() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#ffffff',
        fontFamily: "'Plus Jakarta Sans Variable', 'Inter', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
        color: '#0a1628',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '0 16px 48px 16px',
        boxSizing: 'border-box'
      }}
    >
      <div className="shell shell-offer" style={{ width: '100%' }}>
        <Header showBack={false} offer />
        <OfferScreen direct />
      </div>
    </div>
  );
}

// Where the visitor is in the funnel, kept for this browser tab so a refresh doesn't
// send them back to the email gate. Closing the tab starts fresh.
const PROGRESS_KEY = LANG === 'es' ? 'klyros_quiz_progress_es' : 'klyros_quiz_progress';
function loadProgress() {
  try {
    const raw = window.sessionStorage.getItem(PROGRESS_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    if (!saved || !saved.lead || typeof saved.screen !== 'string') return null;
    return saved;
  } catch {
    return null;
  }
}
function saveProgress(progress) {
  try {
    if (progress.lead) window.sessionStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    else window.sessionStorage.removeItem(PROGRESS_KEY);
  } catch {
    /* storage blocked: the funnel still works, a refresh just starts over */
  }
}

function Quiz() {
  const restored = useRef(typeof window !== 'undefined' ? loadProgress() : null).current;
  const [step, setStep] = useState(restored?.step ?? 0);
  const [screen, setScreen] = useState(restored?.screen ?? 'email'); // email | quiz | pause | sms | offer
  const [answers, setAnswers] = useState(restored?.answers ?? {});
  const [lead, setLead] = useState(restored?.lead ?? null);
  const [sel, setSel] = useState(null);
  const [pause, setPause] = useState(restored?.pause ?? { kind: 'healing', step: 2 });

  useEffect(() => {
    saveProgress({ step, screen, answers, lead, pause });
  }, [step, screen, answers, lead, pause]);
  const leadRef = useRef(null);
  leadRef.current = lead;

  const onGate = lead === null || screen === 'email';
  const isQuiz = screen === 'quiz' && lead !== null;
  const isPause = screen === 'pause' && lead !== null;
  const isOffer = screen === 'offer' && lead !== null;
  const isSms = screen === 'sms' && lead !== null;

  // Fire once when the funnel first mounts. The gate is the first screen.
  useEffect(() => {
    captureAttribution();          // first touch: our tagged link, an ad click, or unknown
    emailCode();                   // keep a credit code from one of our emails for this visit
    trackQuizStarted();
  }, []);

  // A lead that failed to save is retried on the next visit and on each step.
  useEffect(() => {
    resumePendingQuizLead();
  }, [step, screen]);

  const inPersonFirst = answers.pain === 'yes' || answers.loose === 'yes';

  const advance = useCallback((stepIndex, value) => {
    const q = QUESTIONS[stepIndex];
    const saved = leadRef.current !== null;
    if (value === 'yes' && q.pauseKind) {
      setPause({ kind: q.pauseKind, step: stepIndex });
      setScreen(saved ? 'pause' : 'email');
      setSel(null);
      return;
    }
    if (stepIndex >= QUESTIONS.length - 1) {
      setScreen(saved ? 'sms' : 'email');
      setSel(null);
      return;
    }
    setStep(stepIndex + 1);
    setSel(null);
  }, []);

  const pick = useCallback(
    (key, value, index) => {
      if (sel !== null) return;
      setAnswers((prev) => ({ ...prev, [key]: value }));
      setSel(index);
      trackStep(step + 1);
      const reduce =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => advance(step, value), reduce ? 0 : SELECT_DELAY_MS);
    },
    [sel, step, advance]
  );

  const goBack = useCallback(() => {
    if (screen === 'offer') {
      setScreen('sms');
      return;
    }
    if (screen === 'sms' || screen === 'pause') {
      setScreen('quiz');
      setStep(screen === 'pause' ? pause.step : QUESTIONS.length - 1);
      setSel(null);
      return;
    }
    if (screen === 'email' || lead === null) return;
    if (step > 0) {
      setStep(step - 1);
      setSel(null);
      return;
    }
    setScreen('email');
    setSel(null);
  }, [lead, pause.step, screen, step]);

  // "Yes, start over": back to question 1. They already gave their email, so skip the gate.
  const restart = useCallback(() => {
    setStep(0);
    setScreen(leadRef.current ? 'quiz' : 'email');
    setAnswers({});
    setSel(null);
    setPause({ kind: 'healing', step: 2 });
  }, []);

  const continueAfterLead = useCallback((saved) => {
    setLead(saved);
    setScreen('quiz');
    setSel(null);
  }, []);

  // Gate is step 1, questions follow, result is the last step. Same total as before.
  const stepNum = onGate ? 1 : isQuiz ? step + 2 : TOTAL_STEPS;
  const progress = isOffer || isPause ? 100 : Math.round((stepNum / TOTAL_STEPS) * 100);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: isOffer ? '#ffffff' : onGate ? '#d6ecff' : '#d7ecff',
        fontFamily: "'Plus Jakarta Sans Variable', 'Inter', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
        color: isOffer ? '#0a1628' : '#111827',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '0 16px 48px 16px',
        boxSizing: 'border-box'
      }}
    >
      <div
        className={onGate ? 'gate-screen' : isOffer ? 'shell shell-offer' : 'shell shell-flow'}
        style={{ width: '100%' }}
      >
        <Header
          showBack={!onGate && !isOffer}
          onBack={goBack}
          gate={onGate}
          plain={isSms || isOffer}
          offer={isOffer}
          showExit={!isQuiz && !isSms && !isOffer}
          stepNum={onGate ? undefined : stepNum}
          totalSteps={TOTAL_STEPS}
        />
        {!isOffer && <ProgressBar progress={progress} gate={onGate} />}

        {onGate && (
          <EmailGate
            initialEmail={lead?.email || ''}
            initialPhone={lead?.phone || ''}
            initialEmailConsent={lead ? lead.emailMarketingConsent === true : true}
            initialSmsConsent={lead?.smsConsent === true}
            onSuccess={continueAfterLead}
          />
        )}
        {isQuiz && (
          <QuestionScreen question={QUESTIONS[step]} sel={sel} onPick={pick} />
        )}
        {isPause && <PauseScreen onRestart={restart} />}
        {isSms && (
          <SmsScreen
            lead={lead}
            inPersonFirst={inPersonFirst}
            onDone={(next) => {
              if (next) setLead(next);
              setScreen('offer');
            }}
          />
        )}
        {isOffer && <OfferScreen answers={answers} inPersonFirst={inPersonFirst} />}
      </div>
    </div>
  );
}
