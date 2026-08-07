import { useEffect, useMemo, useState } from "react";
import QuantumScene from "./QuantumScene.tsx";
import { factorsFromPeriod, idealQftPeaks, modularOrbit } from "./shor.ts";

const completionKey = "qfl:lesson-complete";

const steps = [
  {
    label: "Target",
    title: "Lock onto 15",
    kicker: "Classical problem",
    body: "We need two non-trivial integers whose product is 15. For tiny numbers this is easy; as digit counts grow, classical search becomes punishingly slow.",
    equation: "N = 15",
    note: "Shor reframes factoring as a hunt for a repeating pattern.",
  },
  {
    label: "Qubit register",
    title: "Open sixteen paths",
    kicker: "Quantum state",
    body: "Four input qubits encode x values from 0 to 15. Hadamard gates place them in an equal superposition, so modular exponentiation can act on every basis state at once.",
    equation: "H⊗⁴|0000⟩  →  ¼ Σ|x⟩",
    note: "A second quantum register stores f(x) = 2ˣ mod 15 while the input register keeps the x states coherent.",
  },
  {
    label: "Choose base",
    title: "Prepare the orbit",
    kicker: "Classical setup",
    body: "Choose a number smaller than N that shares no factor with it. We use a = 2, and gcd(2, 15) = 1, so period finding can begin.",
    equation: "a = 2",
    note: "If the gcd were already greater than 1, we would have found a factor by accident.",
  },
  {
    label: "Find period",
    title: "Watch the pattern close",
    kicker: "Quantum advantage",
    body: "Evaluate 2ˣ mod 15 across many x values in superposition. The outputs return to 1 after four steps, revealing period r = 4.",
    equation: "2ˣ mod 15  →  r = 4",
    note: "The quantum computer samples the periodic structure rather than checking one exponent at a time.",
  },
  {
    label: "Transform",
    title: "Turn rhythm into peaks",
    kicker: "Quantum Fourier transform",
    body: "The QFT converts the hidden repetition into sharp probability peaks. Measuring a peak lets us recover the period with classical fraction math.",
    equation: "QFT  →  peaks at k / 4",
    note: "Interference suppresses unlikely answers and reinforces states aligned with the period.",
  },
  {
    label: "Extract",
    title: "Open the factor vault",
    kicker: "Classical finish",
    body: "Because r is even, compute the gcd on either side of 2ʳᐟ². Both results are non-trivial, so the factorization succeeds.",
    equation: "15 = 3 × 5",
    note: "Quantum period finding hands the final, easy gcd calculation back to a classical computer.",
  },
];

const practiceQuestions = [
  {
    prompt: "Which base is coprime with 15?",
    options: ["2", "3", "5"],
    answer: 0,
    feedback: "gcd(2, 15) = 1, so period finding can begin.",
  },
  {
    prompt: "What comes next in 1, 2, 4, 8, … modulo 15?",
    options: ["1", "2", "16"],
    answer: 0,
    feedback: "2⁴ mod 15 returns to 1 and closes the orbit.",
  },
  {
    prompt: "What is the period of 2ˣ mod 15?",
    options: ["2", "4", "8"],
    answer: 1,
    feedback: "The four-value sequence repeats, so r = 4.",
  },
  {
    prompt: "Where are the ideal QFT peaks?",
    options: ["0, 4, 8, 12", "1, 2, 4, 8", "3, 6, 9, 12"],
    answer: 0,
    feedback: "Four-state spacing produces peaks at 0, 4, 8, and 12.",
  },
  {
    prompt: "Which non-trivial factors are recovered?",
    options: ["1 × 15", "3 × 5", "5 × 5"],
    answer: 1,
    feedback: "The two gcd calculations recover 3 and 5.",
  },
];

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

export default function App() {
  const [mode, setMode] = useState<"learn" | "practice">("learn");
  const [step, setStep] = useState(0);
  const [periodAnswer, setPeriodAnswer] = useState<number | null>(null);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceAnswers, setPracticeAnswers] = useState<Array<number | null>>(
    () => practiceQuestions.map(() => null),
  );
  const [lessonComplete, setLessonComplete] = useState(() => {
    try {
      return localStorage.getItem(completionKey) === "true";
    } catch {
      return false;
    }
  });
  const reducedMotion = useReducedMotion();
  const orbit = useMemo(() => modularOrbit(2, 15), []);
  const qftPeaks = useMemo(() => idealQftPeaks(16, orbit.length - 1), [orbit]);
  const factors = useMemo(
    () => factorsFromPeriod(2, 15, orbit.length - 1),
    [orbit],
  );
  const current = steps[step];
  const periodCorrect = periodAnswer === 4;
  const practiceQuestion = practiceQuestions[practiceIndex];
  const practiceAnswer = practiceAnswers[practiceIndex];
  const practiceScore = practiceAnswers.filter(
    (answer, index) => answer === practiceQuestions[index].answer,
  ).length;
  const railLabels =
    mode === "learn"
      ? steps.map((item) => item.label)
      : practiceQuestions.map((_, index) => `Question ${index + 1}`);
  const railStep = mode === "learn" ? step : practiceIndex;
  const visualStep = mode === "learn" ? step : practiceIndex + 1;

  useEffect(() => {
    if (mode !== "learn" || step !== steps.length - 1 || lessonComplete) return;
    setLessonComplete(true);
    try {
      localStorage.setItem(completionKey, "true");
    } catch {
      /* Progress remains available for this session. */
    }
  }, [lessonComplete, mode, step]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="brand"
          href="#lesson"
          aria-label="Quantum Factor Lab, lesson home"
        >
          <span className="brand-mark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>Quantum Factor Lab</span>
        </a>
        <nav className="mode-switch" aria-label="Learning mode">
          {(["learn", "practice"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={mode === item}
              onClick={() => setMode(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="lab-status">
          <span aria-hidden="true" />{" "}
          {lessonComplete ? "Lesson complete" : "Simulation online"}
        </div>
      </header>

      <main id="lesson" tabIndex={-1}>
        <aside
          className="step-rail"
          aria-label={mode === "learn" ? "Lesson steps" : "Practice questions"}
        >
          <p className="rail-label">
            {mode === "learn" ? "Shor protocol" : "Practice set"}
          </p>
          <ol>
            {railLabels.map((label, index) => {
              const complete =
                mode === "learn"
                  ? index < step
                  : practiceAnswers[index] === practiceQuestions[index].answer;
              return (
                <li key={label}>
                  <button
                    type="button"
                    className={
                      index === railStep ? "active" : complete ? "complete" : ""
                    }
                    aria-current={index === railStep ? "step" : undefined}
                    disabled={mode === "learn" && index > 3 && !periodCorrect}
                    onClick={() =>
                      mode === "learn"
                        ? setStep(index)
                        : setPracticeIndex(index)
                    }
                  >
                    <span className="step-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{label}</span>
                    <i aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="runtime-card">
            <span>{mode === "learn" ? "Demo runtime" : "Current score"}</span>
            <strong>
              {mode === "learn"
                ? "00:04.15"
                : `${practiceScore} / ${practiceQuestions.length}`}
            </strong>
            <small>Simulated locally</small>
          </div>
        </aside>

        <section className="viewport" aria-labelledby="scene-title">
          <div className="viewport-meta">
            <span>State field / 015</span>
            <span>Move to inspect</span>
          </div>
          <QuantumScene step={visualStep} reducedMotion={reducedMotion} />
          {mode === "learn" && step === 1 && (
            <div className="qubit-hud" aria-hidden="true">
              {["q₀  |+⟩", "q₁  |+⟩", "q₂  |+⟩", "q₃  |+⟩"].map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
          )}
          <div className="crosshair" aria-hidden="true">
            <i />
            <i />
          </div>
          <div className="scene-caption">
            <span>
              0{railStep + 1} — {mode === "learn" ? current.label : "Practice"}
            </span>
            <h1 id="scene-title">
              {mode === "learn"
                ? current.equation
                : `Question ${practiceIndex + 1}`}
            </h1>
          </div>
          <div className="axis-labels" aria-hidden="true">
            <span>x-state</span>
            <span>phase</span>
            <span>probability</span>
          </div>
        </section>

        <article className="lesson-panel">
          {mode === "practice" ? (
            <>
              <header>
                <span className="kicker">Knowledge check</span>
                <span className="step-count">
                  {practiceIndex + 1} / {practiceQuestions.length}
                </span>
              </header>
              <div className="practice-question">
                <h2>{practiceQuestion.prompt}</h2>
                <fieldset className="activity-card">
                  <legend>Choose one answer</legend>
                  <div className="choice-list">
                    {practiceQuestion.options.map((option, index) => (
                      <label key={option}>
                        <input
                          type="radio"
                          name={`practice-${practiceIndex}`}
                          checked={practiceAnswer === index}
                          onChange={() =>
                            setPracticeAnswers((answers) =>
                              answers.map((answer, answerIndex) =>
                                answerIndex === practiceIndex ? index : answer,
                              ),
                            )
                          }
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                  <p
                    className={`activity-feedback ${practiceAnswer === null ? "" : practiceAnswer === practiceQuestion.answer ? "correct" : "wrong"}`}
                    aria-live="polite"
                  >
                    {practiceAnswer === null
                      ? "Select an answer to check it."
                      : practiceAnswer === practiceQuestion.answer
                        ? `Correct. ${practiceQuestion.feedback}`
                        : "Not quite. Review the pattern and try again."}
                  </p>
                </fieldset>
              </div>
              <nav className="lesson-controls" aria-label="Practice navigation">
                <button
                  type="button"
                  onClick={() =>
                    setPracticeIndex(Math.max(0, practiceIndex - 1))
                  }
                  disabled={practiceIndex === 0}
                >
                  <span aria-hidden="true">←</span> Back
                </button>
                <button
                  type="button"
                  className="next-button"
                  disabled={practiceAnswer === null}
                  onClick={() => {
                    if (practiceIndex < practiceQuestions.length - 1)
                      setPracticeIndex(practiceIndex + 1);
                    else {
                      setPracticeAnswers(practiceQuestions.map(() => null));
                      setPracticeIndex(0);
                    }
                  }}
                >
                  {practiceIndex === practiceQuestions.length - 1
                    ? "Try again"
                    : "Next question"}{" "}
                  <span aria-hidden="true">→</span>
                </button>
              </nav>
            </>
          ) : (
            <>
              <header>
                <span className="kicker">{current.kicker}</span>
                <span className="step-count">
                  {step + 1} / {steps.length}
                </span>
              </header>
              <h2>{current.title}</h2>
              <p className="lesson-copy">{current.body}</p>

              {step === 1 && (
                <div className="qubit-readout">
                  <p>Input register</p>
                  <ul aria-label="Four qubits in equal superposition">
                    {[0, 1, 2, 3].map((qubit) => (
                      <li key={qubit}>
                        <span>q{qubit}</span>
                        <strong>|+⟩</strong>
                      </li>
                    ))}
                  </ul>
                  <small>4 qubits · 2⁴ = 16 basis states</small>
                </div>
              )}

              {step === 3 && (
                <div className="orbit-readout">
                  <p>Modular orbit</p>
                  <ol aria-label="One period of powers of 2 modulo 15">
                    {orbit.map((point, index) => (
                      <li
                        key={point.x}
                        className={index === orbit.length - 1 ? "returns" : ""}
                      >
                        <span>x = {point.x}</span>
                        <strong>{point.value}</strong>
                      </li>
                    ))}
                  </ol>
                  <div
                    className="period-strip"
                    aria-label="The values 1, 2, 4, 8 repeat four times across sixteen input states"
                  >
                    {Array.from({ length: 16 }, (_, index) => (
                      <span
                        key={index}
                        className={
                          index > 0 && index % 4 === 0 ? "cycle-start" : ""
                        }
                      >
                        <i>x{index}</i>
                        {orbit[index % 4].value}
                      </span>
                    ))}
                  </div>
                  <fieldset className="activity-card">
                    <legend>Predict the period before continuing</legend>
                    <div className="choice-list">
                      {[2, 4, 8].map((answer) => (
                        <label key={answer}>
                          <input
                            type="radio"
                            name="period"
                            checked={periodAnswer === answer}
                            onChange={() => setPeriodAnswer(answer)}
                          />
                          <span>r = {answer}</span>
                        </label>
                      ))}
                    </div>
                    <p
                      className={`activity-feedback ${periodAnswer === null ? "" : periodCorrect ? "correct" : "wrong"}`}
                      aria-live="polite"
                    >
                      {periodAnswer === null
                        ? "Select the length of one repeating cycle."
                        : periodCorrect
                          ? "Correct. Four values repeat, so the QFT phase is unlocked."
                          : "Not quite. Count the values before the sequence returns to 1."}
                    </p>
                  </fieldset>
                </div>
              )}

              {step === 4 && (
                <div className="qft-readout">
                  <p>Ideal QFT spectrum</p>
                  <ol
                    className="spectrum-bars"
                    aria-label="Probability peaks at measured states 0, 4, 8, and 12"
                  >
                    {Array.from({ length: 16 }, (_, index) => {
                      const peak = qftPeaks.includes(index);
                      return (
                        <li key={index} className={peak ? "peak" : ""}>
                          <i />
                          <span>{index}</span>
                        </li>
                      );
                    })}
                  </ol>
                  <small>Peak spacing 4 → recovered period r = 4</small>
                </div>
              )}

              {step === 5 && (
                <div className="factor-result">
                  <p>Recovered factors</p>
                  <div>
                    <span>{factors[0]}</span>
                    <i>×</i>
                    <span>{factors[1]}</span>
                  </div>
                  <small>gcd(2² − 1, 15) &nbsp;·&nbsp; gcd(2² + 1, 15)</small>
                </div>
              )}

              <div className="field-note">
                <span aria-hidden="true">↳</span>
                <p>
                  <strong>Lab note</strong>
                  {current.note}
                </p>
              </div>

              <nav className="lesson-controls" aria-label="Lesson navigation">
                <button
                  type="button"
                  onClick={() => setStep(Math.max(0, step - 1))}
                  disabled={step === 0}
                >
                  <span aria-hidden="true">←</span> Back
                </button>
                <button
                  type="button"
                  className="next-button"
                  disabled={step === 3 && !periodCorrect}
                  onClick={() =>
                    setStep(step === steps.length - 1 ? 0 : step + 1)
                  }
                >
                  {step === steps.length - 1 ? "Run again" : "Next phase"}{" "}
                  <span aria-hidden="true">→</span>
                </button>
              </nav>
            </>
          )}
        </article>
      </main>

      <footer className="footerbar">
        <p>
          <span>QFL–015</span> A guided simulation — not quantum hardware
        </p>
        <div
          aria-label={
            mode === "learn"
              ? `Lesson progress: ${step + 1} of ${steps.length}`
              : `Practice score: ${practiceScore} of ${practiceQuestions.length}`
          }
        >
          {railLabels.map((label, index) => (
            <i
              key={label}
              className={
                mode === "learn"
                  ? index <= step
                    ? "filled"
                    : ""
                  : practiceAnswers[index] === practiceQuestions[index].answer
                    ? "filled"
                    : ""
              }
            />
          ))}
        </div>
        <p>
          Three.js field renderer <span>v1</span>
        </p>
      </footer>
    </div>
  );
}
