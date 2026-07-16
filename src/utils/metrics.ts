import type { KeystrokeLog } from '../store/useTestStore';

export function calculateMetrics(
  keystrokes: KeystrokeLog[],
  userInput: string,
  text: string,
  timeInMins: number
) {
  const validKeystrokes = keystrokes.filter((k) => k.key !== 'Backspace');
  const total = validKeystrokes.length;
  const correct = validKeystrokes.filter((k) => k.isCorrect).length;
  const errors = total - correct;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 100;

  let correctWordChars = 0;
  const expectedWords = text.split(' ');
  const typedWords = userInput.split(' ');

  for (let i = 0; i < typedWords.length; i++) {
    if (typedWords[i] === expectedWords[i]) {
      correctWordChars += expectedWords[i].length;
      if (i < typedWords.length - 1) {
        correctWordChars += 1; // Count the space after the word
      }
    }
  }

  const wpm = timeInMins > 0 ? Math.round(correctWordChars / 5 / timeInMins) : 0;
  const rawWpm = timeInMins > 0 ? Math.round(userInput.length / 5 / timeInMins) : 0;

  return {
    wpm,
    rawWpm,
    accuracy,
    totalKeystrokes: total,
    correctKeystrokes: correct,
    errorCount: errors,
  };
}
