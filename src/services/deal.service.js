const dealRepository = require('../repositories/deal.repository');
const cache = require('../config/cache');
const { deriveRiskScore, computeDealStatus } = require('../utils/dealStatus');
const { NotFoundError, ForbiddenError } = require('../utils/errors');

const CACHE_PREFIX = 'deals:';

async function invalidateDealCache() {
  await cache.del('deals:*');
  await cache.del('deals:recommended:*');
}

async function createDeal(userId, data) {
  const riskScore = deriveRiskScore(data.riskLevel);
  const deal = await dealRepository.create({
    ...data,
    riskScore,
    status: 'OPEN',
    currentRaisedAmount: 0,
    createdById: userId,
  });
  await invalidateDealCache();
  return deal;
}

async function getDealById(id) {
  const deal = await dealRepository.findById(id);
  if (!deal) throw new NotFoundError('Deal not found');
  return deal;
}

async function listDeals(filters) {
  const cacheKey = `${CACHE_PREFIX}list:${JSON.stringify(filters)}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const deals = await dealRepository.findMany(filters);
  const hasMore = deals.length > filters.limit;
  const items = hasMore ? deals.slice(0, filters.limit) : deals;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  const result = {
    data: items,
    pagination: { nextCursor, hasMore, limit: filters.limit },
  };

  await cache.set(cacheKey, result);
  return result;
}

async function updateDeal(id, userId, userRole, data) {
  const existing = await dealRepository.findById(id);
  if (!existing) throw new NotFoundError('Deal not found');
  if (userRole !== 'ADMIN' && existing.createdById !== userId) {
    throw new ForbiddenError('You can only update your own deals');
  }

  const updateData = { ...data };
  if (data.riskLevel) {
    updateData.riskScore = deriveRiskScore(data.riskLevel);
  }

  if (data.currentRaisedAmount !== undefined || data.targetAmount || data.closingDate) {
    const raised = data.currentRaisedAmount ?? existing.currentRaisedAmount;
    const target = data.targetAmount ?? existing.targetAmount;
    const closing = data.closingDate ?? existing.closingDate;
    updateData.status = computeDealStatus(raised, target, closing);
  }

  const deal = await dealRepository.update(id, updateData);
  await invalidateDealCache();
  return deal;
}

async function deleteDeal(id, userId, userRole) {
  const existing = await dealRepository.findById(id);
  if (!existing) throw new NotFoundError('Deal not found');
  if (userRole !== 'ADMIN' && existing.createdById !== userId) {
    throw new ForbiddenError('You can only delete your own deals');
  }

  const deal = await dealRepository.softDelete(id);
  await invalidateDealCache();
  return deal;
}

module.exports = {
  createDeal,
  getDealById,
  listDeals,
  updateDeal,
  deleteDeal,
  invalidateDealCache,
};
