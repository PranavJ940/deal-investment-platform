const { z } = require('zod');

const investorProfileSchema = z.object({
  riskAppetite: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  preferredIndustries: z.array(z.string().min(1)).min(1),
  minBudget: z.coerce.number().positive(),
  maxBudget: z.coerce.number().positive(),
}).refine((d) => d.minBudget <= d.maxBudget, {
  message: 'minBudget must be <= maxBudget',
  path: ['minBudget'],
});

const expressInterestSchema = z.object({
  amount: z.coerce.number().positive(),
});

const investSchema = z.object({
  amount: z.coerce.number().positive(),
});

module.exports = { investorProfileSchema, expressInterestSchema, investSchema };
