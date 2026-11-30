import pg from "pg";

// Universal PostgreSQL driver. No provider-specific APIs.
// DATABASE_URL exists only in Netlify's Functions environment, never in site/.
export async function withDatabase(callback) {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("database_not_configured");
  }
  const client = new pg.Client({
    connectionString,
    connectionTimeoutMillis: 6000,
    query_timeout: 6000,
    statement_timeout: 6000,
    application_name: "atrium_demo",
  });
  let connected = false;
  try {
    await client.connect();
    connected = true;
    return await callback(client);
  } finally {
    if (connected) await client.end().catch(() => {});
  }
}
