const { Router } = require('express');
const investmentController = require('../controllers/investment.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { authenticate, authorize, loadUser } = require('../middleware/auth');
const {
  expressInterestSchema,
  investSchema,
} = require('../validators/investor.validator');

const router = Router();

router.use(authenticate, loadUser, authorize('INVESTOR'));

router.post(
  '/:dealId/interest',
  validate(expressInterestSchema),
  asyncHandler(investmentController.expressInterest)
);

router.post(
  '/:dealId/invest',
  validate(investSchema),
  asyncHandler(investmentController.invest)
);

module.exports = router;
