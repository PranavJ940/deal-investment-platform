const prisma = require('../config/database');

async function upsertProfile(userId, data) {
  return prisma.investorProfile.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
}

async function findProfile(userId) {
  return prisma.investorProfile.findUnique({ where: { userId } });
}

async function getHistoricalInvestments(userId) {
  return prisma.investment.findMany({
    where: { investorId: userId },
    select: {
      id: true,
      amount: true,
      createdAt: true,
      deal: {
        select: {
          id: true,
          companyName: true,
          industry: true,
          expectedRoi: true,
          riskLevel: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

module.exports = {
  upsertProfile,
  findProfile,
  getHistoricalInvestments,
};
