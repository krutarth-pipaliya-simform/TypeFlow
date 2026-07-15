import type { AnalyticsResult } from "../store/useResultsStore";

export function generateFeedback(result: AnalyticsResult): string[] {
  const feedback: string[] = [];
  const { accuracy, wpm, mistypedKeys, errorCount } = result;

  if (errorCount === 0) {
    feedback.push("Flawless! Perfect accuracy. Try increasing the difficulty or duration.");
    return feedback;
  }

  // Accuracy feedback
  if (accuracy < 90) {
    feedback.push("Your accuracy is below 90%. Focus on precision over speed.");
  }

  // Weak keys
  const sortedMistyped = Object.entries(mistypedKeys)
    .sort(([, a], [, b]) => b - a);

  if (sortedMistyped.length > 0) {
    const topErrorKey = sortedMistyped[0][0];
    const topErrorCount = sortedMistyped[0][1];
    if (topErrorCount > 2) {
      feedback.push(`You frequently mistype '${topErrorKey === ' ' ? '␣' : topErrorKey}'. Take a moment to practice this specific key's reach.`);
    }
  }

  // Rhythm (Simplified for now)
  if (wpm < 30) {
    feedback.push("Keep practicing to build your baseline muscle memory.");
  }

  if (feedback.length === 0) {
    feedback.push("Solid session! Keep up the good work.");
  }

  return feedback;
}
