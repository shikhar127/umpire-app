function getOptionClass(option, selectedAnswer, revealAnswer, correctAnswer) {
  if (!revealAnswer) {
    return selectedAnswer === option ? "option is-selected" : "option";
  }

  if (option === correctAnswer) {
    return "option is-correct";
  }

  if (selectedAnswer === option && option !== correctAnswer) {
    return "option is-wrong";
  }

  return "option";
}

export default function QuestionCard({
  question,
  levelLabel,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  revealAnswer,
  onAnswer,
  onNext,
}) {
  return (
    <section className="panel question-card">
      <div className="question-card__header">
        <div>
          <p className="eyebrow">{levelLabel}</p>
          <h2>{question.question}</h2>
        </div>
        <div className="question-card__meta">
          <span className="pill">Q {questionNumber}/{totalQuestions}</span>
          <span className="pill">Difficulty {question.difficulty}/5</span>
        </div>
      </div>

      <div className="options">
        {question.options.map((option) => (
          <button
            key={option}
            type="button"
            className={getOptionClass(
              option,
              selectedAnswer,
              revealAnswer,
              question.correct_answer,
            )}
            onClick={() => onAnswer(option)}
            disabled={revealAnswer}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="question-card__footer">
        {revealAnswer ? (
          <div className="feedback">
            <p className={selectedAnswer === question.correct_answer ? "feedback__result is-correct" : "feedback__result is-wrong"}>
              {selectedAnswer === question.correct_answer ? "Correct" : "Incorrect"}
            </p>
            <p className="feedback__answer">Correct answer: {question.correct_answer}</p>
            <p className="feedback__law">
              {question.law_refs.join(", ")}
            </p>
            <p>{question.explanation}</p>
            <button type="button" className="primary-button" onClick={onNext}>
              {questionNumber === totalQuestions ? "See result" : "Next question"}
            </button>
          </div>
        ) : (
          <p className="hint">Select one option. The ruling and law explanation appear immediately.</p>
        )}
      </div>
    </section>
  );
}
