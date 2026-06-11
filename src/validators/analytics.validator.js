const { z } = require('zod');

const analyticsQuerySchema = z.object({
  dealId: z.string().uuid().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  granularity: z.enum(['day', 'week', 'month']).default('day'),
});

module.exports = { analyticsQuerySchema };
