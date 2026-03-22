export default function ResultCard({
  level,
  score,
  totalQuestions,
  answers,
  canAdvance,
  nextLevel,
  onRetry,
  onGoHome,
  onMoveNext,
}) {
  const passed = score >= 8;

  return (
    <section className="panel result-card">
      <p className="eyebrow">{level.label} complete</p>
      <h2>{score} / {totalQuestions}</h2>
      <p className="result-card__summary">
        {passed
          ? "You cleared this level. The next challenge is available."
          : "You are not over the progression line yet. Review the law explanations and try again."}
      </p>

      <div className="result-card__actions">
        <button type="button" className="primary-button" onClick={onRetry}>
          Retry this level
        </button>
        {canAdvance ? (
          <button type="button" className="secondary-button" onClick={onMoveNext}>
            Move to {nextLevel.label}
          </button>
        ) : null}
        <button type="button" className="ghost-button" onClick={onGoHome}>
          Back home
        </button>
      </div>

      <div className="review-list">
        {answers.map((answer, index) => (
          <article
            key={answer.question.id}
            className={`review-item${answer.isCorrect ? " is-correct" : " is-wrong"}`}
          >
            <p className="review-item__index">Q{index + 1}</p>
            <p className="review-item__question">{answer.question.question}</p>
            <p>Your answer: {answer.selectedAnswer}</p>
            {!answer.isCorrect ? <p>Correct answer: {answer.question.correct_answer}</p> : null}
            <p className="review-item__law">{answer.question.law_refs.join(", ")}</p>
            <p>{answer.question.explanation}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
