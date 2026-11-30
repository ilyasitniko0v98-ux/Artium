// Health endpoint for the ATРИУМ prototype.
// Tests PostgreSQL without accepting or storing anyone's personal data.
import { withDatabase } from "./_lib/db.mjs";

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

export default async function handler(request) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), {
      status: 405,
      headers: { ...headers, Allow: "GET, HEAD" },
    });
  }

  let databaseConnected = false;
  let schemaReady = false;
  if (process.env.DATABASE_URL) {
    try {
      schemaReady = await withDatabase(async db => {
        const result = await db.query(`
          SELECT
            (to_regclass('public.atrium_demo_teachers') IS NOT NULL)
            AND (to_regclass('public.atrium_demo_courses') IS NOT NULL)
            AS ready
        `);
        databaseConnected = true;
        return result.rows[0]?.ready === true;
      });
    } catch {
      // Never reveal connection strings or database details to site visitors.
      databaseConnected = false;
    }
  }

  const body = {
    project: "АТРИУМ",
    api: "available",
    phase: "demo",
    database_connected: databaseConnected,
    demo_schema_ready: schemaReady,
    accepts_real_applications: false,
  };
  return new Response(request.method === "HEAD" ? null : JSON.stringify(body), {
    status: 200,
    headers,
  });
}
