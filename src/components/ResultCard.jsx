import { useState } from "react";

export default function ResultCard({
  level,
  score,
  totalQuestions,
  answers,
  nextLevel,
  onRetry,
  onGoHome,
  onMoveNext,
}) {
  const passed = score >= 8;
  const [showIncorrectOnly, setShowIncorrectOnly] = useState(true);
  const visibleAnswers = showIncorrectOnly
    ? answers.filter((answer) => !answer.isCorrect)
    : answers;
  const incorrectCount = answers.filter((answer) => !answer.isCorrect).length;

  return (
    <section className="panel result-card">
      <p className="eyebrow">{level.label} complete</p>
      <h2>{score} / {totalQuestions}</h2>
      <p className="result-card__summary">
        {passed
          ? "Strong result. Use the review below to tighten edge cases or jump straight into another level."
          : "This level still needs work. Review the missed rulings first, then retry or switch to another level."}
      </p>

      <div className="result-card__actions">
        <button type="button" className="primary-button" onClick={onRetry}>
          Retry this level
        </button>
        {nextLevel ? (
          <button type="button" className="secondary-button" onClick={onMoveNext}>
            Continue to {nextLevel.label}
          </button>
        ) : null}
        <button type="button" className="ghost-button" onClick={onGoHome}>
          Back home
        </button>
      </div>

      <div className="selection-strip review-toolbar">
        <div>
          <p className="selection-strip__label">Review mode</p>
          <p className="selection-strip__value">
            {showIncorrectOnly ? `Incorrect only (${incorrectCount})` : `All questions (${answers.length})`}
          </p>
        </div>
        <button
          type="button"
          className="ghost-button ghost-button--inverse"
          onClick={() => setShowIncorrectOnly((value) => !value)}
        >
          {showIncorrectOnly ? "Show all answers" : "Show incorrect only"}
        </button>
      </div>

      <div className="review-list">
        {visibleAnswers.map((answer, index) => (
          <article
            key={answer.question.id}
            className={`review-item${answer.isCorrect ? " is-correct" : " is-wrong"}`}
          >
            <p className="review-item__index">Q{answers.indexOf(answer) + 1}</p>
            <p className="review-item__question">{answer.question.question}</p>
            <p>Your answer: {answer.selectedAnswer}</p>
            {!answer.isCorrect ? <p>Correct answer: {answer.question.correct_answer}</p> : null}
            <p className="review-item__law">{answer.question.law_refs.join(", ")}</p>
            <p>{answer.question.explanation}</p>
          </article>
        ))}
        {visibleAnswers.length === 0 ? (
          <article className="review-item is-correct">
            <p className="review-item__question">No incorrect answers to review.</p>
            <p>You got all 10 correct in this attempt.</p>
          </article>
        ) : null}
      </div>
    </section>
  );
}
