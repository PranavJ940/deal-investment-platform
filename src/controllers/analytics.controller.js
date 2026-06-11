const analyticsService = require('../services/analytics.service');

async function dealAnalytics(req, res) {
  const data = await analyticsService.getDealAnalytics(req.params.dealId);
  res.json({ success: true, data });
}

async function platformAnalytics(req, res) {
  const data = await analyticsService.getPlatformAnalytics();
  res.json({ success: true, data });
}

async function trends(req, res) {
  const data = await analyticsService.getTrends(req.query);
  res.json({ success: true, data });
}

module.exports = { dealAnalytics, platformAnalytics, trends };
