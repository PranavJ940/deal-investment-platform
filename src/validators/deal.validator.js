const { z } = require('zod');

const riskLevel = z.enum(['LOW', 'MEDIUM', 'HIGH']);

const dealBaseSchema = z.object({
  companyName: z.string().min(1).max(200),
  industry: z.string().min(1).max(100),
  investmentRequired: z.coerce.number().positive(),
  expectedRoi: z.coerce.number().min(0).max(1000),
  riskLevel,
  description: z.string().min(10).max(5000),
  minInvestment: z.coerce.number().positive(),
  maxInvestment: z.coerce.number().positive(),
  targetAmount: z.coerce.number().positive(),
  closingDate: z.coerce.date(),
  tags: z.array(z.string()).default([]),
});

const createDealSchema = dealBaseSchema
  .refine((d) => d.minInvestment <= d.maxInvestment, {
    message: 'minInvestment must be <= maxInvestment',
    path: ['minInvestment'],
  })
  .refine((d) => d.maxInvestment <= d.targetAmount, {
    message: 'maxInvestment must be <= targetAmount',
    path: ['maxInvestment'],
  });

const updateDealSchema = dealBaseSchema.partial().superRefine((d, ctx) => {
  if (d.minInvestment !== undefined && d.maxInvestment !== undefined && d.minInvestment > d.maxInvestment) {
    ctx.addIssue({ code: 'custom', message: 'minInvestment must be <= maxInvestment', path: ['minInvestment'] });
  }
  if (d.maxInvestment !== undefined && d.targetAmount !== undefined && d.maxInvestment > d.targetAmount) {
    ctx.addIssue({ code: 'custom', message: 'maxInvestment must be <= targetAmount', path: ['maxInvestment'] });
  }
});

const dealFilterSchema = z.object({
  industry: z.string().optional(),
  riskLevel: riskLevel.optional(),
  minRoi: z.coerce.number().optional(),
  maxRoi: z.coerce.number().optional(),
  minInvestment: z.coerce.number().optional(),
  maxInvestment: z.coerce.number().optional(),
  status: z.enum(['OPEN', 'PARTIALLY_FILLED', 'CLOSED']).optional(),
  search: z.string().optional(),
  sortBy: z.enum(['expectedRoi', 'popularity', 'closingDate', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

module.exports = { createDealSchema, updateDealSchema, dealFilterSchema };
