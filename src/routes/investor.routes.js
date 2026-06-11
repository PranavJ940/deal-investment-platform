const { Router } = require('express');
const investorController = require('../controllers/investor.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { authenticate, authorize, loadUser } = require('../middleware/auth');
const { investorProfileSchema } = require('../validators/investor.validator');

const router = Router();

router.use(authenticate, loadUser, authorize('INVESTOR'));

router.put(
  '/profile',
  validate(investorProfileSchema),
  asyncHandler(investorController.upsertProfile)
);

router.get('/profile', asyncHandler(investorController.getProfile));

module.exports = router;
