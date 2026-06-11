const investorRepository = require('../repositories/investor.repository');
const dealRepository = require('../repositories/deal.repository');
const cache = require('../config/cache');
const { calculateMatchScore } = require('../utils/matching');
const { NotFoundError } = require('../utils/errors');

async function upsertProfile(userId, data) {
  const profile = await investorRepository.upsertProfile(userId, data);
  await cache.del(`deals:recommended:${userId}`);
  return profile;
}

async function getProfile(userId) {
  const profile = await investorRepository.findProfile(userId);
  if (!profile) throw new NotFoundError('Investor profile not found');
  const investments = await investorRepository.getHistoricalInvestments(userId);
  return { ...profile, historicalInvestments: investments };
}

async function getRecommendedDeals(userId) {
  const cacheKey = `deals:recommended:${userId}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const profile = await investorRepository.findProfile(userId);
  if (!profile) throw new NotFoundError('Investor profile required for recommendations');

  const deals = await dealRepository.findOpenDealsForMatching();
  const maxInterestCount = Math.max(...deals.map((d) => d._count.interests), 1);

  const scored = deals.map((deal) => {
    const { matchScore, breakdown } = calculateMatchScore(deal, profile, maxInterestCount);
    return { ...deal, matchScore, scoreBreakdown: breakdown };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);

  const result = { data: scored, total: scored.length };
  await cache.set(cacheKey, result);
  return result;
}

module.exports = {
  upsertProfile,
  getProfile,
  getRecommendedDeals,
};
