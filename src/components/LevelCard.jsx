export default function LevelCard({
  level,
  isSelected,
  isUnlocked,
  lastScore,
  onSelect,
}) {
  return (
    <button
      type="button"
      className={`level-card${isSelected ? " is-selected" : ""}${isUnlocked ? "" : " is-locked"}`}
      onClick={() => onSelect(level.key)}
      disabled={!isUnlocked}
    >
      <div className="level-card__topline">
        <span className="level-card__label">{level.label}</span>
        <span className="level-card__meta">
          {isUnlocked ? "Unlocked" : "Locked"}
        </span>
      </div>
      <p className="level-card__description">{level.description}</p>
      <div className="level-card__footer">
        <span>{level.question_count} questions</span>
        <span>{lastScore == null ? "No test yet" : `Last score: ${lastScore}/10`}</span>
      </div>
    </button>
  );
}
