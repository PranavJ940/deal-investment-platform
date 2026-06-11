const prisma = require('../config/database');
const dealRepository = require('../repositories/deal.repository');
const interestRepository = require('../repositories/interest.repository');
const investmentRepository = require('../repositories/investment.repository');
const dealService = require('./deal.service');
const { computeDealStatus } = require('../utils/dealStatus');
const {
  NotFoundError,
  ValidationError,
  ConflictError,
} = require('../utils/errors');

async function expressInterest(dealId, investorId, amount) {
  const deal = await dealRepository.findById(dealId);
  if (!deal) throw new NotFoundError('Deal not found');
  if (deal.status === 'CLOSED') throw new ConflictError('Deal is closed');

  validateInvestmentAmount(amount, deal);

  return interestRepository.upsertInterest(dealId, investorId, amount);
}

async function invest(dealId, investorId, amount) {
  return prisma.$transaction(async (tx) => {
    const deal = await dealRepository.findByIdForUpdate(tx, dealId);
    if (!deal || deal.isDeleted) throw new NotFoundError('Deal not found');
    if (deal.status === 'CLOSED') throw new ConflictError('Deal is closed');

    const closingDate = new Date(deal.closingDate);
    if (closingDate < new Date()) {
      throw new ConflictError('Deal closing date has passed');
    }

    validateInvestmentAmount(amount, deal);

    const currentRaised = Number(deal.currentRaisedAmount);
    const target = Number(deal.targetAmount);
    const remaining = target - currentRaised;

    if (amount > remaining) {
      throw new ValidationError(
        `Investment exceeds remaining capacity. Available: ${remaining}`
      );
    }

    const existingTotal = await investmentRepository.getInvestorTotalOnDeal(
      dealId,
      investorId
    );
    const maxInvestment = Number(deal.maxInvestment);
    if (existingTotal + amount > maxInvestment) {
      throw new ValidationError(
        `Total investment would exceed deal max of ${maxInvestment}`
      );
    }

    const investment = await investmentRepository.create(tx, {
      dealId,
      investorId,
      amount,
    });

    const newRaised = currentRaised + amount;
    const newStatus = computeDealStatus(newRaised, target, closingDate);

    const updatedDeal = await dealRepository.incrementRaisedAmount(
      tx,
      dealId,
      amount,
      newStatus
    );

    const interest = await interestRepository.findByDealAndInvestor(dealId, investorId);
    if (interest) {
      await interestRepository.markConverted(dealId, investorId, tx);
    }

    await dealService.invalidateDealCache();

    return { investment, deal: updatedDeal };
  });
}

function validateInvestmentAmount(amount, deal) {
  const min = Number(deal.minInvestment);
  const max = Number(deal.maxInvestment);

  if (amount < min || amount > max) {
    throw new ValidationError(
      `Investment amount must be between ${min} and ${max}`
    );
  }
}

module.exports = { expressInterest, invest };
