export function calculateRiskScore(position, prediction) {
  if (!prediction) return 0;
  const dist = prediction.currentDistToBorder;
  const borderScore = dist < 2 ? 40 : dist < 5 ? 30 : dist < 10 ? 20 : dist < 20 ? 10 : 0;
  const timeScore = prediction.willCross
    ? prediction.minutesToCross <= 10 ? 35 : prediction.minutesToCross <= 20 ? 25 : 15
    : 0;
  return Math.min(100, borderScore + timeScore);
}