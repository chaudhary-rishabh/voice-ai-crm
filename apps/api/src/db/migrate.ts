import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { db, pool } from './client.js';

const here = path.dirname(fileURLToPath(import.meta.url));

await migrate(db, { migrationsFolder: path.join(here, 'migrations') });
console.log('Migrations applied');
await pool.end();
