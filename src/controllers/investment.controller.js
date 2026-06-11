const investmentService = require('../services/investment.service');

async function expressInterest(req, res) {
  const interest = await investmentService.expressInterest(
    req.params.dealId,
    req.user.id,
    req.body.amount
  );
  res.status(201).json({ success: true, data: interest });
}

async function invest(req, res) {
  const result = await investmentService.invest(
    req.params.dealId,
    req.user.id,
    req.body.amount
  );
  res.status(201).json({ success: true, data: result });
}

module.exports = { expressInterest, invest };
