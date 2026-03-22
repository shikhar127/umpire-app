import { useEffect, useState } from "react";
import LevelCard from "./components/LevelCard";
import QuestionCard from "./components/QuestionCard";
import ResultCard from "./components/ResultCard";
import { calculateScore, getNextLevel, sampleQuestions } from "./lib/quiz";
import { loadProgress, saveProgress } from "./lib/storage";

const DATA_BASE = `${import.meta.env.BASE_URL}data`;

const LEVEL_DESCRIPTIONS = {
  "gully-cricket": "Basic decisions, extras, overs, boundaries, and first-principles umpiring.",
  "club-cricket": "Sharper appeals, LBW fundamentals, substitutions, and scoring detail.",
  "state-level": "Technical law application, obstruction, retired batters, and edge-case rulings.",
  "franchise-league": "High-speed professional scenarios with combined-law decision making.",
  "international-level": "Rare incidents, layered rulings, and top-tier law precision.",
};

const LEVEL_ORDER = [
  "gully-cricket",
  "club-cricket",
  "state-level",
  "franchise-league",
  "international-level",
];

const INITIAL_PROGRESS = {
  lastScoreByLevel: {},
  lastLevel: "gully-cricket",
};

function withDescriptions(levels) {
  return levels.map((level) => ({
    ...level,
    description: LEVEL_DESCRIPTIONS[level.key] || "",
  }));
}

function getScoreTone(score) {
  if (score == null) {
    return "pending";
  }

  if (score >= 8) {
    return "positive";
  }

  if (score >= 5) {
    return "warning";
  }

  return "negative";
}

export default function App() {
  const [levels, setLevels] = useState([]);
  const [selectedLevelKey, setSelectedLevelKey] = useState("gully-cricket");
  const [status, setStatus] = useState("loading");
  const [progress, setProgress] = useState(INITIAL_PROGRESS);
  const [currentQuestions, setCurrentQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    loadLevels();
  }, []);

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    saveProgress(progress);
  }, [progress, status]);

  const currentLevel = levels.find((level) => level.key === selectedLevelKey);

  async function loadLevels() {
    try {
      setError("");
      setStatus("loading");
      const [levelsResponse] = await Promise.all([
        fetch(`${DATA_BASE}/levels.json`),
      ]);

      if (!levelsResponse.ok) {
        throw new Error("Could not load level metadata.");
      }

      const levelsJson = await levelsResponse.json();
      const savedProgress = loadProgress();
      const mergedProgress = {
        ...INITIAL_PROGRESS,
        ...savedProgress,
      };

      setLevels(withDescriptions(levelsJson));
      setProgress(mergedProgress);
      setSelectedLevelKey(mergedProgress.lastLevel || "gully-cricket");
      setStatus("home");
    } catch (loadError) {
      setError(loadError.message);
      setStatus("error");
    }
  }

  async function startLevel(levelKey) {
    try {
      setError("");
      const response = await fetch(`${DATA_BASE}/questions/${levelKey}.json`);
      if (!response.ok) {
        throw new Error("Could not load the question set for this level.");
      }

      const questions = await response.json();
      setCurrentQuestions(sampleQuestions(questions, 10));
      setCurrentQuestionIndex(0);
      setSelectedAnswer(null);
      setRevealAnswer(false);
      setAnswers([]);
      setSelectedLevelKey(levelKey);
      setStatus("quiz");
    } catch (startError) {
      setError(startError.message);
      setStatus("error");
    }
  }

  function handleAnswer(option) {
    const currentQuestion = currentQuestions[currentQuestionIndex];
    const answerRecord = {
      question: currentQuestion,
      selectedAnswer: option,
      isCorrect: option === currentQuestion.correct_answer,
    };

    setSelectedAnswer(option);
    setRevealAnswer(true);
    setAnswers((prev) => {
      const next = [...prev];
      next[currentQuestionIndex] = answerRecord;
      return next;
    });
  }

  function handleNext() {
    const isLastQuestion = currentQuestionIndex === currentQuestions.length - 1;

    if (isLastQuestion) {
      const score = calculateScore(answers);

      setProgress({
        lastScoreByLevel: {
          ...progress.lastScoreByLevel,
          [selectedLevelKey]: score,
        },
        lastLevel: selectedLevelKey,
      });
      setStatus("result");
      return;
    }

    setCurrentQuestionIndex((index) => index + 1);
    setSelectedAnswer(null);
    setRevealAnswer(false);
  }

  function retryLevel() {
    startLevel(selectedLevelKey);
  }

  function goHome() {
    setStatus("home");
    setSelectedAnswer(null);
    setRevealAnswer(false);
  }

  function moveNextLevel() {
    const nextLevel = getNextLevel(selectedLevelKey, levels);
    if (!nextLevel) {
      goHome();
      return;
    }

    startLevel(nextLevel.key);
  }

  const score = calculateScore(answers);
  const nextLevel = getNextLevel(selectedLevelKey, levels);
  const lastSelectedScore = progress.lastScoreByLevel[selectedLevelKey];
  const scoreTone = getScoreTone(lastSelectedScore);
  const selectedIndex = LEVEL_ORDER.indexOf(selectedLevelKey) + 1;
  const attemptedLevels = Object.keys(progress.lastScoreByLevel).length;
  const averageScore = Object.values(progress.lastScoreByLevel).length
    ? (
        Object.values(progress.lastScoreByLevel).reduce((sum, value) => sum + value, 0) /
        Object.values(progress.lastScoreByLevel).length
      ).toFixed(1)
    : null;

  return (
    <div className="app-shell">
      <main className="layout">
        {status === "home" ? (
          <>
            <section className="masthead">
              <div className="brand-mark">UA</div>
              <div className="masthead__text">
                <p className="masthead__title">Umpire App</p>
                <p className="masthead__subhead">Open law assessment across all five levels</p>
              </div>
            </section>

            <section className="hero">
              <div className="hero__content">
                <div className="hero__copy-block">
                  <p className="eyebrow">Cricket Laws Assessment</p>
                  <h1>See where you stand as an umpire and how well you know the laws of cricket.</h1>
                  <p className="hero__copy">
                    Assess your match-law judgement from gully cricket to international edge cases using a level-based test bank grounded in official MCC Laws.
                  </p>
                </div>

                <aside className="hero__metrics">
                  <div className="metric-card metric-card--dark">
                    <p className="metric-card__label">Selected level</p>
                    <p className="metric-card__value">{String(selectedIndex).padStart(2, "0")}<span>/05</span></p>
                    <p className="metric-card__note">{currentLevel?.label || "Choose any level at any time. No locks."}</p>
                  </div>
                  <div className={`metric-card metric-card--${scoreTone}`}>
                    <p className="metric-card__label">Last selected score</p>
                    <p className="metric-card__value">
                      {lastSelectedScore == null ? "--" : lastSelectedScore}
                      <span>/10</span>
                    </p>
                    <p className="metric-card__note">
                      {lastSelectedScore == null
                        ? "No completed attempt yet"
                        : `Last completed score in ${currentLevel?.label || "this level"}`}
                    </p>
                  </div>
                  <div className="metric-card">
                    <p className="metric-card__label">Levels attempted</p>
                    <p className="metric-card__value">{attemptedLevels}<span>/5</span></p>
                    <p className="metric-card__note">
                      {averageScore == null ? "620 total law scenarios in the bank" : `Average score ${averageScore}/10 across attempted levels`}
                    </p>
                  </div>
                </aside>
              </div>
            </section>
          </>
        ) : null}

        {status === "loading" ? <section className="panel">Loading question bank...</section> : null}

        {status === "error" ? (
          <section className="panel">
            <h2>Could not load the app</h2>
            <p>{error || "An unknown error occurred."}</p>
            <div className="result-card__actions">
              <button type="button" className="primary-button" onClick={loadLevels}>
                Retry loading
              </button>
              <button type="button" className="ghost-button" onClick={goHome}>
                Back home
              </button>
            </div>
          </section>
        ) : null}

        {status === "home" ? (
          <section className="panel home-panel">
            <div className="home-panel__header">
              <div>
                <p className="eyebrow">Choose your level</p>
                <h2>Five progressive levels of umpiring judgement</h2>
                <p className="section-copy">
                  Pick any band, sit a 10-question law test, get immediate explanations, and continue wherever you want next.
                </p>
              </div>
              <div className="home-panel__actions">
                <button
                  type="button"
                  className="primary-button primary-button--hero"
                  onClick={() => startLevel(selectedLevelKey)}
                >
                  Start trial
                </button>
              </div>
            </div>

            {currentLevel ? (
              <div className="selection-strip">
                <div>
                  <p className="selection-strip__label">Current selection</p>
                  <p className="selection-strip__value">{currentLevel.label}</p>
                </div>
                <div>
                  <p className="selection-strip__label">Access</p>
                  <p className="selection-strip__value">All levels open</p>
                </div>
                <div>
                  <p className="selection-strip__label">Question volume</p>
                  <p className="selection-strip__value">{currentLevel.question_count}</p>
                </div>
              </div>
            ) : null}

            <div className="level-grid">
              {levels.map((level, index) => (
                <LevelCard
                  key={level.key}
                  index={index}
                  level={level}
                  isSelected={selectedLevelKey === level.key}
                  lastScore={progress.lastScoreByLevel[level.key]}
                  onSelect={setSelectedLevelKey}
                  onStart={startLevel}
                />
              ))}
            </div>
          </section>
        ) : null}

        {status === "quiz" && currentLevel ? (
          <QuestionCard
            question={currentQuestions[currentQuestionIndex]}
            levelLabel={currentLevel.label}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={currentQuestions.length}
            selectedAnswer={selectedAnswer}
            revealAnswer={revealAnswer}
            onAnswer={handleAnswer}
            onNext={handleNext}
          />
        ) : null}

        {status === "result" && currentLevel ? (
          <ResultCard
            level={currentLevel}
            score={score}
            totalQuestions={currentQuestions.length}
            answers={answers}
            nextLevel={nextLevel}
            onRetry={retryLevel}
            onGoHome={goHome}
            onMoveNext={moveNextLevel}
          />
        ) : null}
      </main>
    </div>
  );
}
