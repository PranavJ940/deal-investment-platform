const prisma = require('../config/database');

async function create(tx, data) {
  const client = tx || prisma;
  return client.investment.create({ data });
}

async function getTotalByDeal(dealId) {
  const result = await prisma.investment.aggregate({
    where: { dealId },
    _sum: { amount: true },
    _count: true,
  });
  return result;
}

async function getInvestorTotalOnDeal(dealId, investorId) {
  const result = await prisma.investment.aggregate({
    where: { dealId, investorId },
    _sum: { amount: true },
  });
  return Number(result._sum.amount || 0);
}

module.exports = {
  create,
  getTotalByDeal,
  getInvestorTotalOnDeal,
};
