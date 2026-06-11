const dealService = require('../services/deal.service');

async function create(req, res) {
  const deal = await dealService.createDeal(req.user.id, req.body);
  res.status(201).json({ success: true, data: deal });
}

async function getById(req, res) {
  const deal = await dealService.getDealById(req.params.id);
  res.json({ success: true, data: deal });
}

async function list(req, res) {
  const result = await dealService.listDeals(req.query);
  res.json({ success: true, ...result });
}

async function update(req, res) {
  const deal = await dealService.updateDeal(
    req.params.id,
    req.user.id,
    req.user.role,
    req.body
  );
  res.json({ success: true, data: deal });
}

async function remove(req, res) {
  const deal = await dealService.deleteDeal(
    req.params.id,
    req.user.id,
    req.user.role
  );
  res.json({ success: true, data: deal });
}

module.exports = { create, getById, list, update, remove };
