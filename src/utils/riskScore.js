export function calculateRiskScore(position, prediction) {
  if (!prediction) return 0;
  const dist = prediction.currentDistToBorder;

  // Distance score — main factor (0–65)
  const distScore =
    dist < 1  ? 65 :
    dist < 2  ? 58 :
    dist < 3  ? 50 :
    dist < 5  ? 42 :
    dist < 8  ? 33 :
    dist < 12 ? 24 :
    dist < 18 ? 15 :
    dist < 25 ? 8  : 3;

  // Time-to-crossing score (0–35)
  const timeScore = prediction.willCross
    ? prediction.minutesToCross <= 5  ? 35
    : prediction.minutesToCross <= 10 ? 28
    : prediction.minutesToCross <= 15 ? 20
    : prediction.minutesToCross <= 20 ? 14
    : prediction.minutesToCross <= 30 ? 8 : 4
    : 0;

  return Math.min(100, Math.round(distScore + timeScore));
}