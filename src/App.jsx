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

const INITIAL_PROGRESS = {
  unlockedLevels: ["gully-cricket"],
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
    async function loadLevels() {
      try {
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
          unlockedLevels: savedProgress.unlockedLevels?.length
            ? savedProgress.unlockedLevels
            : INITIAL_PROGRESS.unlockedLevels,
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

    loadLevels();
  }, []);

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    saveProgress(progress);
  }, [progress, status]);

  const currentLevel = levels.find((level) => level.key === selectedLevelKey);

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
      const nextLevel = getNextLevel(selectedLevelKey, levels);
      const passed = score >= 8;
      const unlocked = new Set(progress.unlockedLevels);

      if (passed && nextLevel) {
        unlocked.add(nextLevel.key);
      }

      setProgress({
        unlockedLevels: [...unlocked],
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
  const canAdvance = score >= 8 && nextLevel;
  const unlockedCount = progress.unlockedLevels.length;
  const lastSelectedScore = progress.lastScoreByLevel[selectedLevelKey];
  const scoreTone = getScoreTone(lastSelectedScore);

  return (
    <div className="app-shell">
      <main className="layout">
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
              <div className="metric-card">
                <p className="metric-card__label">Unlocked levels</p>
                <p className="metric-card__value">{unlockedCount}<span>/5</span></p>
              </div>
              <div className={`metric-card metric-card--${scoreTone}`}>
                <p className="metric-card__label">Selected level</p>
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
                <p className="metric-card__label">Question bank</p>
                <p className="metric-card__value">620<span> total</span></p>
                <p className="metric-card__note">Immediate explanations after every answer</p>
              </div>
            </aside>
          </div>
        </section>

        {status === "loading" ? <section className="panel">Loading question bank...</section> : null}

        {status === "error" ? (
          <section className="panel">
            <h2>Could not load the app</h2>
            <p>{error || "An unknown error occurred."}</p>
          </section>
        ) : null}

        {status === "home" ? (
          <section className="panel home-panel">
            <div className="home-panel__header">
              <div>
                <p className="eyebrow">Choose your level</p>
                <h2>Five progressive levels of umpiring judgement</h2>
                <p className="section-copy">
                  Start at your current unlocked level or revisit a previous band to sharpen weak law areas before moving up.
                </p>
              </div>
              <button
                type="button"
                className="primary-button"
                onClick={() => startLevel(selectedLevelKey)}
              >
                Start 10-question test
              </button>
            </div>

            {currentLevel ? (
              <div className="selection-strip">
                <div>
                  <p className="selection-strip__label">Current selection</p>
                  <p className="selection-strip__value">{currentLevel.label}</p>
                </div>
                <div>
                  <p className="selection-strip__label">Question volume</p>
                  <p className="selection-strip__value">{currentLevel.question_count}</p>
                </div>
                <div>
                  <p className="selection-strip__label">Progression rule</p>
                  <p className="selection-strip__value">8/10 to advance</p>
                </div>
              </div>
            ) : null}

            <div className="level-grid">
              {levels.map((level) => (
                <LevelCard
                  key={level.key}
                  level={level}
                  isSelected={selectedLevelKey === level.key}
                  isUnlocked={progress.unlockedLevels.includes(level.key)}
                  lastScore={progress.lastScoreByLevel[level.key]}
                  onSelect={setSelectedLevelKey}
                />
              ))}
            </div>
          </section>
        ) : null}

        {status === "quiz" && currentLevel ? (
          <QuestionCard
            question={currentQuestions[currentQuestionIndex]}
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
            canAdvance={Boolean(canAdvance)}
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
