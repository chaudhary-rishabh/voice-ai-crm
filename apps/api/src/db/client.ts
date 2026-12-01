import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { env } from '../config/env.js';
import * as schema from './schema/index.js';

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  ssl: env.DATABASE_SSL || /neon\.tech/.test(env.DATABASE_URL) ? { rejectUnauthorized: true } : undefined,
});

export const db = drizzle(pool, { schema });
export type DB = typeof db;
