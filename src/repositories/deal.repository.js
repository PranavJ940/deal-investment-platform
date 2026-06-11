const prisma = require('../config/database');

const dealSelect = {
  id: true,
  companyName: true,
  industry: true,
  investmentRequired: true,
  expectedRoi: true,
  riskLevel: true,
  riskScore: true,
  status: true,
  description: true,
  minInvestment: true,
  maxInvestment: true,
  targetAmount: true,
  currentRaisedAmount: true,
  closingDate: true,
  tags: true,
  createdById: true,
  createdAt: true,
  updatedAt: true,
};

function buildWhereClause(filters) {
  const where = { isDeleted: false };

  if (filters.industry) where.industry = { equals: filters.industry, mode: 'insensitive' };
  if (filters.riskLevel) where.riskLevel = filters.riskLevel;
  if (filters.status) where.status = filters.status;
  if (filters.minRoi !== undefined || filters.maxRoi !== undefined) {
    where.expectedRoi = {};
    if (filters.minRoi !== undefined) where.expectedRoi.gte = filters.minRoi;
    if (filters.maxRoi !== undefined) where.expectedRoi.lte = filters.maxRoi;
  }
  if (filters.minInvestment !== undefined) {
    where.maxInvestment = { gte: filters.minInvestment };
  }
  if (filters.maxInvestment !== undefined) {
    where.minInvestment = { lte: filters.maxInvestment };
  }
  if (filters.search) {
    where.OR = [
      { companyName: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
      { tags: { has: filters.search } },
    ];
  }

  return where;
}

function buildOrderBy(sortBy, sortOrder) {
  if (sortBy === 'popularity') {
    return { interests: { _count: sortOrder } };
  }
  return { [sortBy]: sortOrder };
}

async function create(data) {
  return prisma.deal.create({ data, select: dealSelect });
}

async function findById(id) {
  return prisma.deal.findFirst({
    where: { id, isDeleted: false },
    select: {
      ...dealSelect,
      _count: { select: { interests: true, investments: true } },
    },
  });
}

async function findMany(filters) {
  const where = buildWhereClause(filters);
  const orderBy = buildOrderBy(filters.sortBy, filters.sortOrder);

  const query = {
    where,
    select: {
      ...dealSelect,
      _count: { select: { interests: true } },
    },
    orderBy,
    take: filters.limit + 1,
  };

  if (filters.cursor) {
    query.cursor = { id: filters.cursor };
    query.skip = 1;
  }

  return prisma.deal.findMany(query);
}

async function update(id, data) {
  return prisma.deal.update({
    where: { id },
    data,
    select: dealSelect,
  });
}

async function softDelete(id) {
  return prisma.deal.update({
    where: { id },
    data: { isDeleted: true, deletedAt: new Date(), status: 'CLOSED' },
    select: dealSelect,
  });
}

async function findOpenDealsForMatching() {
  return prisma.deal.findMany({
    where: {
      isDeleted: false,
      status: { in: ['OPEN', 'PARTIALLY_FILLED'] },
      closingDate: { gt: new Date() },
    },
    select: {
      ...dealSelect,
      _count: { select: { interests: true } },
    },
  });
}

async function findByIdForUpdate(tx, id) {
  const rows = await tx.$queryRaw`
    SELECT id, status, "minInvestment", "maxInvestment", "targetAmount",
           "currentRaisedAmount", "closingDate", "isDeleted"
    FROM deals
    WHERE id = ${id}::uuid
    FOR UPDATE
  `;
  return rows[0] || null;
}

async function incrementRaisedAmount(tx, id, amount, status) {
  return tx.deal.update({
    where: { id },
    data: {
      currentRaisedAmount: { increment: amount },
      status,
    },
    select: dealSelect,
  });
}

module.exports = {
  create,
  findById,
  findMany,
  update,
  softDelete,
  findOpenDealsForMatching,
  findByIdForUpdate,
  incrementRaisedAmount,
  dealSelect,
};
