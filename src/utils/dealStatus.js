const RISK_SCORE_MAP = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
};

function deriveRiskScore(riskLevel) {
  return RISK_SCORE_MAP[riskLevel] ?? 2;
}

function computeDealStatus(currentRaisedAmount, targetAmount, closingDate) {
  const now = new Date();
  const raised = Number(currentRaisedAmount);
  const target = Number(targetAmount);

  if (now > new Date(closingDate) || raised >= target) {
    return 'CLOSED';
  }
  if (raised > 0 && raised < target) {
    return 'PARTIALLY_FILLED';
  }
  return 'OPEN';
}

module.exports = {
  deriveRiskScore,
  computeDealStatus,
  RISK_SCORE_MAP,
};
