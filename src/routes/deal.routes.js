const { Router } = require('express');
const dealController = require('../controllers/deal.controller');
const investorController = require('../controllers/investor.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { authenticate, authorize, loadUser } = require('../middleware/auth');
const {
  createDealSchema,
  updateDealSchema,
  dealFilterSchema,
} = require('../validators/deal.validator');

const router = Router();

router.get(
  '/recommended',
  authenticate,
  loadUser,
  authorize('INVESTOR'),
  asyncHandler(investorController.getRecommended)
);

router.get(
  '/',
  validate(dealFilterSchema, 'query'),
  asyncHandler(dealController.list)
);

router.get('/:id', asyncHandler(dealController.getById));

router.post(
  '/',
  authenticate,
  loadUser,
  authorize('CORPORATE', 'ADMIN'),
  validate(createDealSchema),
  asyncHandler(dealController.create)
);

router.patch(
  '/:id',
  authenticate,
  loadUser,
  authorize('CORPORATE', 'ADMIN'),
  validate(updateDealSchema),
  asyncHandler(dealController.update)
);

router.delete(
  '/:id',
  authenticate,
  loadUser,
  authorize('CORPORATE', 'ADMIN'),
  asyncHandler(dealController.remove)
);

module.exports = router;
