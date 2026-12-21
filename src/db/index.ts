import "server-only";

import { mkdirSync } from "node:fs";
import path from "node:path";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";

import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { fairCourtDb?: Promise<Db> };

async function createPostgresDb(url: string): Promise<Db> {
  const { drizzle } = await import("drizzle-orm/postgres-js");
  const { default: postgres } = await import("postgres");
  const client = postgres(url, {
    // Supabase transaction pooler does not support prepared statements
    prepare: false,
    max: 5,
    // One query at a time per connection: pipelined queries hung through the transaction pooler
    max_pipeline: 1,
    queue_timeout: 15,
    idle_timeout: 20,
    max_lifetime: 60 * 5,
    connect_timeout: 10,
  });
  return drizzle({ client, schema });
}

async function createLocalDb(): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");

  // Local development only
  const dataDir = path.resolve(
    /*turbopackIgnore: true*/ process.env.PGLITE_DIR ?? path.join(process.cwd(), ".data", "pglite"),
  );
  mkdirSync(path.dirname(dataDir), { recursive: true });
  const client = new PGlite(dataDir);
  const db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: path.join(/*turbopackIgnore: true*/ process.cwd(), "drizzle") });
  return db as unknown as Db;
}

/** Postgres (Supabase) when DATABASE_URL is set, otherwise embedded PGlite in .data/ for local use. */
export function getDb(): Promise<Db> {
  if (!globalForDb.fairCourtDb) {
    const url = process.env.DATABASE_URL;
    const pending = url ? createPostgresDb(url) : createLocalDb();
    pending.catch(() => {
      if (globalForDb.fairCourtDb === pending) globalForDb.fairCourtDb = undefined;
    });
    globalForDb.fairCourtDb = pending;
  }
  return globalForDb.fairCourtDb;
}

export { schema };
