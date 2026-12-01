import { z } from 'zod';

export const createLeadSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  phone: z.string().trim().max(30),
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email')]),
  interest: z.string().trim().max(300),
  notes: z.string().trim().max(2000),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
