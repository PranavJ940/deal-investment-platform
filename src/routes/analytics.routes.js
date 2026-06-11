const { Router } = require('express');
const analyticsController = require('../controllers/analytics.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { authenticate, authorize, loadUser } = require('../middleware/auth');
const { analyticsQuerySchema } = require('../validators/analytics.validator');

const router = Router();

router.use(authenticate, loadUser);

router.get(
  '/platform',
  authorize('ADMIN', 'CORPORATE'),
  asyncHandler(analyticsController.platformAnalytics)
);

router.get(
  '/trends',
  authorize('ADMIN', 'CORPORATE'),
  validate(analyticsQuerySchema, 'query'),
  asyncHandler(analyticsController.trends)
);

router.get(
  '/deals/:dealId',
  authorize('ADMIN', 'CORPORATE'),
  asyncHandler(analyticsController.dealAnalytics)
);

module.exports = router;
