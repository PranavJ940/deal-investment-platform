const prisma = require('../config/database');

async function getDealAnalytics(dealId) {
  const [interestCount, investmentStats, convertedCount] = await Promise.all([
    prisma.interest.count({ where: { dealId } }),
    prisma.investment.aggregate({
      where: { dealId },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.interest.count({ where: { dealId, status: 'CONVERTED' } }),
  ]);

  return {
    totalInterested: interestCount,
    totalRaised: Number(investmentStats._sum.amount || 0),
    totalInvestments: investmentStats._count,
    convertedInterests: convertedCount,
    conversionRate: interestCount > 0 ? (convertedCount / interestCount) * 100 : 0,
  };
}

async function getPlatformAnalytics() {
  const [investorCount, dealCount, totalRaised, interestCount, convertedCount] =
    await Promise.all([
      prisma.user.count({ where: { role: 'INVESTOR' } }),
      prisma.deal.count({ where: { isDeleted: false } }),
      prisma.investment.aggregate({ _sum: { amount: true } }),
      prisma.interest.count(),
      prisma.interest.count({ where: { status: 'CONVERTED' } }),
    ]);

  return {
    totalInvestors: investorCount,
    totalDeals: dealCount,
    totalRaised: Number(totalRaised._sum.amount || 0),
    totalInterests: interestCount,
    conversionRate: interestCount > 0 ? (convertedCount / interestCount) * 100 : 0,
  };
}

async function getInvestmentTrends(from, to, granularity) {
  const investments = await prisma.investment.findMany({
    where: {
      createdAt: {
        ...(from && { gte: from }),
        ...(to && { lte: to }),
      },
    },
    select: { amount: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  });

  const buckets = {};
  for (const inv of investments) {
    const key = formatDateBucket(inv.createdAt, granularity);
    if (!buckets[key]) buckets[key] = { date: key, count: 0, amount: 0 };
    buckets[key].count += 1;
    buckets[key].amount += Number(inv.amount);
  }

  return Object.values(buckets);
}

async function getInterestTrends(from, to, granularity) {
  const interests = await prisma.interest.findMany({
    where: {
      createdAt: {
        ...(from && { gte: from }),
        ...(to && { lte: to }),
      },
    },
    select: { createdAt: true },
    orderBy: { createdAt: 'asc' },
  });

  const buckets = {};
  for (const interest of interests) {
    const key = formatDateBucket(interest.createdAt, granularity);
    if (!buckets[key]) buckets[key] = { date: key, count: 0 };
    buckets[key].count += 1;
  }

  return Object.values(buckets);
}

function formatDateBucket(date, granularity) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  if (granularity === 'month') return `${year}-${month}`;
  if (granularity === 'week') {
    const start = new Date(d);
    start.setDate(d.getDate() - d.getDay());
    return start.toISOString().split('T')[0];
  }
  return `${year}-${month}-${day}`;
}

module.exports = {
  getDealAnalytics,
  getPlatformAnalytics,
  getInvestmentTrends,
  getInterestTrends,
};
