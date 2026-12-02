import crypto from 'node:crypto';

export const NAME = 'crm-ai';

export type Carrier = {
  phoneNumber: string;
  address: string;
  username: string;
  password: string;
  headers?: Record<string, string>;
};

export type CarrierContext = { sipHost: string; phoneNumber?: string; areaCode: string };

export function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Set ${name} in apps/api/.env before running telephony setup.`);
  return value;
}

export const secret = (bytes: number) => crypto.randomBytes(bytes).toString('hex');
