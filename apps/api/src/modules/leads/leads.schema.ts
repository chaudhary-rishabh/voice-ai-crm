import { z } from 'zod';

export const leadStatusSchema = z.enum(['new', 'contacted', 'showing', 'closed']);
export const createLeadSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  email: z.string().trim().email('Enter a valid email').optional().or(z.literal('')),
  interest: z.string().trim().max(300).optional().or(z.literal('')),
  notes: z.string().trim().max(2000).optional().or(z.literal('')),
});
export const updateLeadSchema = z.object({
  status: leadStatusSchema.optional(),
  notes: z.string().trim().max(2000).optional(),
});
