import { useEffect, useMemo, useState } from 'react'
import QuantumScene from './QuantumScene.tsx'
import { factorsFromPeriod, modularOrbit } from './shor.ts'

const steps = [
  {
    label: 'Target',
    title: 'Lock onto 15',
    kicker: 'Classical problem',
    body: 'We need two non-trivial integers whose product is 15. For tiny numbers this is easy; as digit counts grow, classical search becomes punishingly slow.',
    equation: 'N = 15',
    note: 'Shor reframes factoring as a hunt for a repeating pattern.',
  },
  {
    label: 'Choose base',
    title: 'Prepare the orbit',
    kicker: 'Classical setup',
    body: 'Choose a number smaller than N that shares no factor with it. We use a = 2, and gcd(2, 15) = 1, so period finding can begin.',
    equation: 'a = 2',
    note: 'If the gcd were already greater than 1, we would have found a factor by accident.',
  },
  {
    label: 'Find period',
    title: 'Watch the pattern close',
    kicker: 'Quantum advantage',
    body: 'Evaluate 2ˣ mod 15 across many x values in superposition. The outputs return to 1 after four steps, revealing period r = 4.',
    equation: '2ˣ mod 15  →  r = 4',
    note: 'The quantum computer samples the periodic structure rather than checking one exponent at a time.',
  },
  {
    label: 'Transform',
    title: 'Turn rhythm into peaks',
    kicker: 'Quantum Fourier transform',
    body: 'The QFT converts the hidden repetition into sharp probability peaks. Measuring a peak lets us recover the period with classical fraction math.',
    equation: 'QFT  →  peaks at k / 4',
    note: 'Interference suppresses unlikely answers and reinforces states aligned with the period.',
  },
  {
    label: 'Extract',
    title: 'Open the factor vault',
    kicker: 'Classical finish',
    body: 'Because r is even, compute the gcd on either side of 2ʳᐟ². Both results are non-trivial, so the factorization succeeds.',
    equation: '15 = 3 × 5',
    note: 'Quantum period finding hands the final, easy gcd calculation back to a classical computer.',
  },
]

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return reduced
}

export default function App() {
  const [step, setStep] = useState(0)
  const reducedMotion = useReducedMotion()
  const orbit = useMemo(() => modularOrbit(2, 15), [])
  const factors = useMemo(() => factorsFromPeriod(2, 15, orbit.length - 1), [orbit])
  const current = steps[step]

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#lesson" aria-label="Quantum Factor Lab, lesson home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>Quantum Factor Lab</span>
        </a>
        <div className="session-id">
          <span>Module 01</span>
          <strong>Period finding</strong>
        </div>
        <div className="lab-status"><span aria-hidden="true" /> Simulation online</div>
      </header>

      <main id="lesson" tabIndex={-1}>
        <aside className="step-rail" aria-label="Lesson steps">
          <p className="rail-label">Shor protocol</p>
          <ol>
            {steps.map((item, index) => (
              <li key={item.label}>
                <button
                  type="button"
                  className={index === step ? 'active' : index < step ? 'complete' : ''}
                  aria-current={index === step ? 'step' : undefined}
                  onClick={() => setStep(index)}
                >
                  <span className="step-index">{String(index + 1).padStart(2, '0')}</span>
                  <span>{item.label}</span>
                  <i aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
          <div className="runtime-card">
            <span>Demo runtime</span>
            <strong>00:04.15</strong>
            <small>Simulated locally</small>
          </div>
        </aside>

        <section className="viewport" aria-labelledby="scene-title">
          <div className="viewport-meta">
            <span>State field / 015</span>
            <span>Drag to inspect</span>
          </div>
          <QuantumScene step={step} reducedMotion={reducedMotion} />
          <div className="crosshair" aria-hidden="true"><i /><i /></div>
          <div className="scene-caption">
            <span>0{step + 1} — {current.label}</span>
            <h1 id="scene-title">{current.equation}</h1>
          </div>
          <div className="axis-labels" aria-hidden="true">
            <span>x-state</span><span>phase</span><span>probability</span>
          </div>
        </section>

        <article className="lesson-panel" aria-live="polite">
          <header>
            <span className="kicker">{current.kicker}</span>
            <span className="step-count">{step + 1} / {steps.length}</span>
          </header>
          <h2>{current.title}</h2>
          <p className="lesson-copy">{current.body}</p>

          {step === 2 && (
            <div className="orbit-readout">
              <p>Modular orbit</p>
              <ol aria-label="Powers of 2 modulo 15">
                {orbit.map((point, index) => (
                  <li key={point.x} className={index === orbit.length - 1 ? 'returns' : ''}>
                    <span>x = {point.x}</span>
                    <strong>{point.value}</strong>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {step === 4 && (
            <div className="factor-result">
              <p>Recovered factors</p>
              <div><span>{factors[0]}</span><i>×</i><span>{factors[1]}</span></div>
              <small>gcd(2² − 1, 15) &nbsp;·&nbsp; gcd(2² + 1, 15)</small>
            </div>
          )}

          <div className="field-note">
            <span aria-hidden="true">↳</span>
            <p><strong>Lab note</strong>{current.note}</p>
          </div>

          <nav className="lesson-controls" aria-label="Lesson navigation">
            <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
              <span aria-hidden="true">←</span> Back
            </button>
            <button type="button" className="next-button" onClick={() => setStep(step === steps.length - 1 ? 0 : step + 1)}>
              {step === steps.length - 1 ? 'Run again' : 'Next phase'} <span aria-hidden="true">→</span>
            </button>
          </nav>
        </article>
      </main>

      <footer className="footerbar">
        <p><span>QFL–015</span> A guided simulation — not quantum hardware</p>
        <div aria-label={`Lesson progress: ${step + 1} of ${steps.length}`}>
          {steps.map((item, index) => <i key={item.label} className={index <= step ? 'filled' : ''} />)}
        </div>
        <p>Three.js field renderer <span>v1</span></p>
      </footer>
    </div>
  )
}
