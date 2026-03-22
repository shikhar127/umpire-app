export default function LevelCard({
  level,
  index,
  isSelected,
  lastScore,
  onSelect,
}) {
  return (
    <button
      type="button"
      className={`level-card${isSelected ? " is-selected" : ""}`}
      onClick={() => onSelect(level.key)}
    >
      <div className="level-card__topline">
        <span className="level-card__index">{String(index + 1).padStart(2, "0")}</span>
        <span className="level-card__meta">Open level</span>
      </div>
      <span className="level-card__label">{level.label}</span>
      <p className="level-card__description">{level.description}</p>
      <div className="level-card__footer">
        <span>{level.question_count} questions</span>
        <span>{lastScore == null ? "No test yet" : `Last score: ${lastScore}/10`}</span>
      </div>
    </button>
  );
}
