const RISK_SCORE_MAP = { LOW: 1, MEDIUM: 2, HIGH: 3 };

const WEIGHTS = {
  risk: 0.3,
  industry: 0.25,
  budget: 0.2,
  roi: 0.15,
  popularity: 0.1,
};

function riskMatchScore(investorRisk, dealRisk) {
  const investorScore = RISK_SCORE_MAP[investorRisk] ?? 2;
  const dealScore = RISK_SCORE_MAP[dealRisk] ?? 2;
  const diff = Math.abs(investorScore - dealScore);
  return Math.max(0, 1 - diff / 2);
}

function industryMatchScore(preferredIndustries, dealIndustry) {
  if (!preferredIndustries?.length) return 0.5;
  const normalized = preferredIndustries.map((i) => i.toLowerCase());
  return normalized.includes(dealIndustry.toLowerCase()) ? 1 : 0;
}

function budgetMatchScore(minBudget, maxBudget, minInvestment, maxInvestment) {
  const investorMin = Number(minBudget);
  const investorMax = Number(maxBudget);
  const dealMin = Number(minInvestment);
  const dealMax = Number(maxInvestment);

  if (investorMax < dealMin || investorMin > dealMax) return 0;

  const overlapMin = Math.max(investorMin, dealMin);
  const overlapMax = Math.min(investorMax, dealMax);
  const overlap = overlapMax - overlapMin;
  const investorRange = investorMax - investorMin || 1;

  return Math.min(1, overlap / investorRange);
}

function roiScore(expectedRoi) {
  const roi = Number(expectedRoi);
  return Math.min(1, roi / 50);
}

function popularityScore(interestCount, maxInterestCount) {
  if (!maxInterestCount) return 0;
  return interestCount / maxInterestCount;
}

function calculateMatchScore(deal, profile, maxInterestCount) {
  const risk = riskMatchScore(profile.riskAppetite, deal.riskLevel);
  const industry = industryMatchScore(profile.preferredIndustries, deal.industry);
  const budget = budgetMatchScore(
    profile.minBudget,
    profile.maxBudget,
    deal.minInvestment,
    deal.maxInvestment
  );
  const roi = roiScore(deal.expectedRoi);
  const popularity = popularityScore(deal._count?.interests ?? 0, maxInterestCount);

  const score =
    risk * WEIGHTS.risk +
    industry * WEIGHTS.industry +
    budget * WEIGHTS.budget +
    roi * WEIGHTS.roi +
    popularity * WEIGHTS.popularity;

  return {
    matchScore: Math.round(score * 10000) / 100,
    breakdown: {
      risk: Math.round(risk * 100),
      industry: Math.round(industry * 100),
      budget: Math.round(budget * 100),
      roi: Math.round(roi * 100),
      popularity: Math.round(popularity * 100),
    },
  };
}

module.exports = {
  calculateMatchScore,
  WEIGHTS,
};
