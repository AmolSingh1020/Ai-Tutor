import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowLeft, ArrowRight, BookOpen, BrainCircuit, Check, ChevronRight,
  CircleHelp, Compass, Lightbulb, RotateCcw, Sparkles, Target, Trophy
} from 'lucide-react';
import './styles.css';

const values = [3, 8, 12, 17, 23, 31, 38, 42, 56];
const steps = [
  { low: 0, high: 8, mid: 4, value: 23, direction: 'right', explanation: '23 is smaller than 31. Because the array is sorted, every number to the left of 23 is also too small. We can safely ignore that half.' },
  { low: 5, high: 8, mid: 6, value: 38, direction: 'left', explanation: '38 is larger than 31. Everything to the right of 38 is too large, so we can ignore that half and keep searching to the left.' },
  { low: 5, high: 5, mid: 5, value: 31, direction: 'found', explanation: 'You found 31! The target is at index 5. Binary Search found it in just 3 inspections.' }
];

function App() {
  const [screen, setScreen] = useState('welcome');
  const [stepIndex, setStepIndex] = useState(0);
  const [chosenMid, setChosenMid] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [completed, setCompleted] = useState(false);
  const step = steps[stepIndex];
  const progress = completed ? 100 : Math.round((stepIndex / steps.length) * 100);
  const visibleIndices = useMemo(
    () => values.map((_, i) => i).filter(i => i >= step.low && i <= step.high),
    [step]
  );

  function startLesson() {
    setScreen('lesson');
    setStepIndex(0);
    setChosenMid(null);
    setFeedback('');
    setCompleted(false);
  }

  function chooseNumber(index) {
    if (chosenMid !== null || completed) return;
    if (index !== step.mid) {
      setFeedback('Not quite. Binary Search checks the middle of the current range. Look at the highlighted low and high indices, then choose the number halfway between them.');
      return;
    }
    setChosenMid(index);
    setFeedback('');
  }

  function chooseDirection(direction) {
    if (direction !== step.direction) {
      setFeedback(stepIndex === 0
        ? 'Since 23 is less than 31, and the array is sorted, the target must be on the right. Try “31 is larger”.'
        : 'Compare the midpoint with 31. Remember: smaller means search right; larger means search left.');
      return;
    }
    if (stepIndex === steps.length - 1) {
      setCompleted(true);
      setFeedback('');
      return;
    }
    setFeedback('Correct! ' + step.explanation);
    window.setTimeout(() => {
      setStepIndex(current => current + 1);
      setChosenMid(null);
      setFeedback('');
    }, 1100);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setScreen('welcome')} aria-label="Mindbridge home">
          <span className="brand-mark"><BrainCircuit size={21} /></span>
          <span>mind<span className="brand-accent">bridge</span></span>
        </button>
        <div className="topbar-note"><span className="status-dot" /> A calmer way to learn</div>
        <button className="topbar-link" onClick={() => setScreen('welcome')}>Home <ArrowRight size={15} /></button>
      </header>

      {screen === 'welcome' ? (
        <main className="welcome">
          <section className="welcome-copy">
            <div className="eyebrow"><Sparkles size={14} /> YOUR PERSONAL LEARNING COMPANION</div>
            <h1>Learn to think.<br /><span>Not just to answer.</span></h1>
            <p className="welcome-lede">Mindbridge helps you understand a concept by guiding you through it, one small decision at a time. No confusing instructions. No need to know where to begin.</p>
            <button className="primary-button large" onClick={startLesson}>Start my first lesson <ArrowRight size={18} /></button>
            <div className="welcome-proof"><span><Check size={14} /> Beginner friendly</span><span><Check size={14} /> Step-by-step guidance</span></div>
          </section>
          <section className="preview-card" aria-label="How a lesson works">
            <div className="preview-top"><span className="preview-icon"><Target size={19} /></span><span className="preview-label">YOUR FIRST MINI-CHALLENGE</span><span className="preview-time">3 steps</span></div>
            <h2>Can you find <span>31</span>?</h2>
            <p>Search this sorted row of numbers. We'll show you exactly what to do.</p>
            <div className="preview-array">{values.map((n, i) => <span key={n} className={n === 31 ? 'preview-target' : ''}>{n}</span>)}</div>
            <div className="preview-hint"><Lightbulb size={17} /><span><b>You'll learn as you go.</b><br />We'll explain every choice, even if you get stuck.</span></div>
          </section>
          <section className="how-section">
            <div><span className="section-kicker">MADE FOR FIRST-TIME LEARNERS</span><h2>Here's how it works.</h2><p>Three simple steps. We'll guide you through each one.</p></div>
            <div className="how-grid">
              <article><span className="how-number">01</span><BookOpen size={21} /><h3>Get a clear mission</h3><p>Understand the goal before you start. No jargon or guesswork.</p></article>
              <article><span className="how-number">02</span><Compass size={21} /><h3>Make small choices</h3><p>Try each step yourself. Helpful hints explain what to do next.</p></article>
              <article><span className="how-number">03</span><Trophy size={21} /><h3>See what you learned</h3><p>Finish with a simple recap of the idea you just practised.</p></article>
            </div>
          </section>
        </main>
      ) : (
        <main className="lesson-page">
          <button className="back-link" onClick={() => setScreen('welcome')}><ArrowLeft size={16} /> Back to introduction</button>
          {!completed ? (
            <>
              <div className="lesson-heading">
                <div><span className="section-kicker">YOUR FIRST LESSON · BINARY SEARCH</span><h1>Let's find <span>31</span> together.</h1><p>Follow the steps below. You don't need to know Binary Search already — we'll teach you as you go.</p></div>
                <div className="progress-card"><div className="progress-top"><span>YOUR PROGRESS</span><b>Step {stepIndex + 1} of 3</b></div><div className="progress-track"><span style={{ width: progress + '%' }} /></div><div className="progress-dots">{steps.map((_, i) => <span key={i} className={i <= stepIndex ? 'active' : ''}>{i + 1}</span>)}</div></div>
              </div>
              <div className="lesson-layout">
                <section className="work-card">
                  <div className="card-heading"><div><span className="card-kicker">THE CHALLENGE</span><h2>Find the target number</h2></div><span className="target-pill"><Target size={14} /> Target: 31</span></div>
                  <p className="instruction">Choose the <b>middle number</b> in the current range. The highlighted numbers show where we're searching.</p>
                  <div className="range-labels"><span>LOW <b>{step.low}</b></span><span>HIGH <b>{step.high}</b></span></div>
                  <div className="number-grid">{values.map((n, i) => {
                    const inRange = visibleIndices.includes(i);
                    const isMiddle = i === step.mid;
                    const isSelected = chosenMid === i;
                    return <button key={n} className={['number-tile', !inRange ? 'outside' : '', isMiddle ? 'middle' : '', isSelected ? 'selected' : ''].join(' ')} onClick={() => chooseNumber(i)} disabled={!inRange || chosenMid !== null}>
                      <span>{n}</span><small>index {i}</small>{isMiddle && <em>MIDDLE</em>}
                    </button>;
                  })}</div>
                  <div className="range-explain"><Lightbulb size={17} /><span><b>Quick tip</b> Binary Search checks the middle, then ignores the half that cannot contain the target.</span></div>
                  {chosenMid === null ? (
                    <div className="action-area"><h3>Step 1: Pick the middle number</h3><p>Look between low index {step.low} and high index {step.high}. Which number is exactly in the middle?</p></div>
                  ) : (
                    <div className="action-area"><h3>Nice! You picked {step.value}.</h3><p>Now compare it with the target, 31. What should we do?</p><div className="choice-row">
                      {stepIndex === 2 ? <button className="choice-button" onClick={() => chooseDirection('found')}>It's the target! <Check size={16} /></button> : <>
                        <button className="choice-button" onClick={() => chooseDirection('left')}>Search the left half <ArrowLeft size={16} /></button>
                        <button className="choice-button" onClick={() => chooseDirection('right')}>Search the right half <ArrowRight size={16} /></button>
                      </>}
                    </div></div>
                  )}
                  {feedback && <div className={feedback.startsWith('Correct') ? 'feedback good' : 'feedback'}><Lightbulb size={17} /><span>{feedback}</span></div>}
                </section>
                <aside className="guide-card">
                  <div className="guide-icon"><BrainCircuit size={22} /></div><span className="card-kicker">YOUR MINDbridge GUIDE</span><h2>What do I do?</h2>
                  <p>It's simple. Follow these two actions:</p>
                  <ol><li><b>Pick the middle.</b><span>Choose the number halfway between LOW and HIGH.</span></li><li><b>Compare with 31.</b><span>If it's smaller, go right. If it's larger, go left. If it's equal, you're done.</span></li></ol>
                  <div className="guide-note"><CircleHelp size={16} /><span>Made a wrong choice? That's okay. We'll explain why and let you try again.</span></div>
                  <button className="text-button" onClick={() => { setChosenMid(null); setFeedback(''); }}><RotateCcw size={14} /> Reset this step</button>
                </aside>
              </div>
            </>
          ) : (
            <section className="finish-card">
              <div className="finish-icon"><Trophy size={34} /></div><span className="section-kicker">LESSON COMPLETE</span><h1>You found <span>31!</span></h1><p>You completed your first Binary Search challenge. Here's what you just learned.</p>
              <div className="recap-grid"><article><b>3</b><span>numbers inspected</span></article><article><b>5</b><span>target index</span></article><article><b>3</b><span>steps completed</span></article></div>
              <div className="recap-steps">{steps.map((s, i) => <div key={i}><span className="recap-check"><Check size={15} /></span><p><b>Step {i + 1}: Checked {s.value}</b><br />{s.explanation}</p></div>)}</div>
              <button className="primary-button large" onClick={startLesson}>Try the lesson again <RotateCcw size={17} /></button>
              <button className="text-button finish-home" onClick={() => setScreen('welcome')}>Back to home</button>
            </section>
          )}
        </main>
      )}
      <footer className="footer"><span className="footer-brand">mind<span>bridge</span></span><span>Teach, don't tell.</span><span>Learn at your own pace.</span></footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
