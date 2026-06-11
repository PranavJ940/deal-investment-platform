const investorService = require('../services/investor.service');

async function upsertProfile(req, res) {
  const profile = await investorService.upsertProfile(req.user.id, req.body);
  res.json({ success: true, data: profile });
}

async function getProfile(req, res) {
  const profile = await investorService.getProfile(req.user.id);
  res.json({ success: true, data: profile });
}

async function getRecommended(req, res) {
  const result = await investorService.getRecommendedDeals(req.user.id);
  res.json({ success: true, ...result });
}

module.exports = { upsertProfile, getProfile, getRecommended };
