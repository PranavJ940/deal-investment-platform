const prisma = require('../config/database');

async function upsertInterest(dealId, investorId, amount) {
  return prisma.interest.upsert({
    where: { dealId_investorId: { dealId, investorId } },
    create: { dealId, investorId, amount },
    update: { amount, status: 'PENDING' },
  });
}

async function findByDealAndInvestor(dealId, investorId) {
  return prisma.interest.findUnique({
    where: { dealId_investorId: { dealId, investorId } },
  });
}

async function countByDeal(dealId) {
  return prisma.interest.count({ where: { dealId } });
}

async function markConverted(dealId, investorId, tx) {
  const client = tx || prisma;
  return client.interest.update({
    where: { dealId_investorId: { dealId, investorId } },
    data: { status: 'CONVERTED' },
  });
}

module.exports = {
  upsertInterest,
  findByDealAndInvestor,
  countByDeal,
  markConverted,
};
