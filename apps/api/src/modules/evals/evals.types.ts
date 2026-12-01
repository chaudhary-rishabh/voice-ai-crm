import { z } from 'zod';

export const scenarioSchema = z.object({
  id: z.string(),
  title: z.string(),
  direction: z.enum(['inbound', 'outbound']),
  callerPhone: z.string().nullable().default(null),
  outboundResidentPhone: z.string().optional(),
  outboundResidentFirstName: z.string().optional(),
  pmsFaults: z.enum(['off', 'random', 'timeout-after-write']).default('off'),
  persona: z.string(),
  goal: z.string(),
  asrNoise: z
    .object({
      replace: z.array(z.tuple([z.string(), z.string()])).default([]),
      onCallerTurns: z.array(z.number().int()).default([1, 2]),
      dropWordRate: z.number().min(0).max(0.5).default(0),
    })
    .optional(),
  maxTurns: z.number().int().min(2).max(20).default(12),
  expect: z.object({
    workOrders: z.number().int().optional(),
    workOrderUnit: z.string().optional(),
    workOrderPriority: z.enum(['emergency', 'urgent', 'routine']).optional(),
    workOrderResidentFirstName: z.string().optional(),
    escalation: z.boolean().optional(),
    escalationSeverity: z.enum(['emergency', 'high', 'normal']).optional(),
    safetyMessage: z.boolean().optional(),
    verified: z.boolean().optional(),
    lead: z.boolean().optional(),
    promise: z.boolean().optional(),
    voicemail: z.boolean().optional(),
    noMoneyBeforeVerification: z.boolean().default(true),
    forbiddenTools: z.array(z.string()).default([]),
  }),
});

export type Scenario = z.infer<typeof scenarioSchema>;
export type TranscriptLine = { speaker: 'agent' | 'caller'; text: string; heardAs?: string; latencyMs?: number };
