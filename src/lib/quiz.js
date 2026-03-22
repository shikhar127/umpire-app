export function sampleQuestions(questions, count) {
  const pool = [...questions];

  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
  }

  return pool.slice(0, count);
}

export function getNextLevel(currentLevelKey, levels) {
  const currentIndex = levels.findIndex((level) => level.key === currentLevelKey);

  if (currentIndex === -1 || currentIndex === levels.length - 1) {
    return null;
  }

  return levels[currentIndex + 1];
}

export function calculateScore(answers) {
  return answers.reduce(
    (total, answer) => total + (answer.isCorrect ? 1 : 0),
    0,
  );
}
