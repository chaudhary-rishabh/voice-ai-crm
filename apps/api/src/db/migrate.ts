import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { db, pool } from './client.js';

const here = path.dirname(fileURLToPath(import.meta.url));
// Works from src (tsx) and from dist (compiled, migrations are copied next to it in the Docker image)
await migrate(db, { migrationsFolder: path.join(here, 'migrations') });
console.log('Migrations applied');
await pool.end();
