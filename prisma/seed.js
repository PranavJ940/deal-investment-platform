const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const password = await bcrypt.hash('Password123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@dealplatform.com' },
    update: {},
    create: {
      email: 'admin@dealplatform.com',
      password,
      name: 'Platform Admin',
      role: 'ADMIN',
    },
  });

  const corporate1 = await prisma.user.upsert({
    where: { email: 'corp@techventures.com' },
    update: {},
    create: {
      email: 'corp@techventures.com',
      password,
      name: 'Tech Ventures Corp',
      role: 'CORPORATE',
    },
  });

  const corporate2 = await prisma.user.upsert({
    where: { email: 'corp@greenenergy.com' },
    update: {},
    create: {
      email: 'corp@greenenergy.com',
      password,
      name: 'Green Energy Ltd',
      role: 'CORPORATE',
    },
  });

  const investor1 = await prisma.user.upsert({
    where: { email: 'investor1@example.com' },
    update: {},
    create: {
      email: 'investor1@example.com',
      password,
      name: 'Alice Investor',
      role: 'INVESTOR',
    },
  });

  const investor2 = await prisma.user.upsert({
    where: { email: 'investor2@example.com' },
    update: {},
    create: {
      email: 'investor2@example.com',
      password,
      name: 'Bob Capital',
      role: 'INVESTOR',
    },
  });

  await prisma.investorProfile.upsert({
    where: { userId: investor1.id },
    update: {},
    create: {
      userId: investor1.id,
      riskAppetite: 'MEDIUM',
      preferredIndustries: ['Technology', 'Healthcare'],
      minBudget: 10000,
      maxBudget: 500000,
    },
  });

  await prisma.investorProfile.upsert({
    where: { userId: investor2.id },
    update: {},
    create: {
      userId: investor2.id,
      riskAppetite: 'LOW',
      preferredIndustries: ['Real Estate', 'Energy'],
      minBudget: 50000,
      maxBudget: 1000000,
    },
  });

  const closingDate1 = new Date();
  closingDate1.setMonth(closingDate1.getMonth() + 3);

  const closingDate2 = new Date();
  closingDate2.setMonth(closingDate2.getMonth() + 6);

  const closingDate3 = new Date();
  closingDate3.setMonth(closingDate3.getMonth() + 2);

  const deal1 = await prisma.deal.create({
    data: {
      companyName: 'AI Startup Inc',
      industry: 'Technology',
      investmentRequired: 2000000,
      expectedRoi: 35,
      riskLevel: 'HIGH',
      riskScore: 3,
      status: 'OPEN',
      description: 'Revolutionary AI platform for enterprise automation with proven traction.',
      minInvestment: 25000,
      maxInvestment: 500000,
      targetAmount: 2000000,
      currentRaisedAmount: 450000,
      closingDate: closingDate1,
      tags: ['AI', 'SaaS', 'Enterprise'],
      createdById: corporate1.id,
    },
  });

  const deal2 = await prisma.deal.create({
    data: {
      companyName: 'SolarGrid Solutions',
      industry: 'Energy',
      investmentRequired: 5000000,
      expectedRoi: 18,
      riskLevel: 'LOW',
      riskScore: 1,
      status: 'PARTIALLY_FILLED',
      description: 'Large-scale solar farm project with government incentives and fixed contracts.',
      minInvestment: 100000,
      maxInvestment: 1000000,
      targetAmount: 5000000,
      currentRaisedAmount: 2800000,
      closingDate: closingDate2,
      tags: ['Solar', 'Renewable', 'Infrastructure'],
      createdById: corporate2.id,
    },
  });

  const deal3 = await prisma.deal.create({
    data: {
      companyName: 'HealthTech Diagnostics',
      industry: 'Healthcare',
      investmentRequired: 800000,
      expectedRoi: 28,
      riskLevel: 'MEDIUM',
      riskScore: 2,
      status: 'OPEN',
      description: 'Point-of-care diagnostic devices with FDA clearance pathway.',
      minInvestment: 15000,
      maxInvestment: 200000,
      targetAmount: 800000,
      currentRaisedAmount: 120000,
      closingDate: closingDate3,
      tags: ['Healthcare', 'MedTech', 'Diagnostics'],
      createdById: corporate1.id,
    },
  });

  await prisma.interest.createMany({
    data: [
      { dealId: deal1.id, investorId: investor1.id, amount: 100000 },
      { dealId: deal2.id, investorId: investor2.id, amount: 200000 },
      { dealId: deal3.id, investorId: investor1.id, amount: 50000 },
    ],
  });

  await prisma.investment.createMany({
    data: [
      { dealId: deal1.id, investorId: investor1.id, amount: 75000 },
      { dealId: deal2.id, investorId: investor2.id, amount: 150000 },
    ],
  });

  console.log('Seed completed successfully!');
  console.log('\nTest accounts (password: Password123!):');
  console.log('  Admin:     admin@dealplatform.com');
  console.log('  Corporate: corp@techventures.com, corp@greenenergy.com');
  console.log('  Investor:  investor1@example.com, investor2@example.com');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
