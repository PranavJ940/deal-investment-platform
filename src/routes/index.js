const { Router } = require('express');
const authRoutes = require('./auth.routes');
const dealRoutes = require('./deal.routes');
const investorRoutes = require('./investor.routes');
const investmentRoutes = require('./investment.routes');
const analyticsRoutes = require('./analytics.routes');

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Deal Investment Platform API' });
});

router.use('/auth', authRoutes);
router.use('/deals', dealRoutes);
router.use('/investors', investorRoutes);
router.use('/investments', investmentRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;
