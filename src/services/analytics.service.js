const analyticsRepository = require('../repositories/analytics.repository');
const dealRepository = require('../repositories/deal.repository');
const { NotFoundError } = require('../utils/errors');

async function getDealAnalytics(dealId) {
  const deal = await dealRepository.findById(dealId);
  if (!deal) throw new NotFoundError('Deal not found');
  return analyticsRepository.getDealAnalytics(dealId);
}

async function getPlatformAnalytics() {
  return analyticsRepository.getPlatformAnalytics();
}

async function getTrends({ from, to, granularity }) {
  const [investments, interests] = await Promise.all([
    analyticsRepository.getInvestmentTrends(from, to, granularity),
    analyticsRepository.getInterestTrends(from, to, granularity),
  ]);

  return { investments, interests };
}

module.exports = {
  getDealAnalytics,
  getPlatformAnalytics,
  getTrends,
};
