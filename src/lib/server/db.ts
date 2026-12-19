
import "server-only";

import { Pool } from "pg";
import { createDatabaseConnector } from "@aws-amplifygen3/db-js";

let poolPromise: Promise<Pool> | undefined;

/**
 * Returns the shared PostgreSQL connection pool.
 *
 * The connector obtains short-lived credentials automatically.
 * Initialization is deferred until this function is first called.
 */
export async function getDbPool(): Promise<Pool> {
  if (!poolPromise) {
    poolPromise = (async () => {
      const connector = createDatabaseConnector();
      const config = await connector.pgConfig();

      return new Pool(config);
    })().catch((error: unknown) => {
      // Allow a later retry if initialization fails.
      poolPromise = undefined;
      throw error;
    });
  }

  return poolPromise;
}
