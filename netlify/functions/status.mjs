// Health endpoint for the ATРИУМ prototype.
// Checks PostgreSQL without accepting or storing anyone's personal data.
// Public output contains only an allowlisted failure category, never raw errors.
import { withDatabase } from "./_lib/db.mjs";

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

function safeConnectionError(error) {
  const code = String(error?.code || "");
  const codes = {
    "28P01": "authentication_failed",
    "28000": "authorization_failed",
    "3D000": "database_not_found",
    "ENOTFOUND": "dns_lookup_failed",
    "EAI_AGAIN": "dns_lookup_failed",
    "ETIMEDOUT": "connection_timeout",
    "ESOCKETTIMEDOUT": "connection_timeout",
    "ECONNREFUSED": "connection_refused",
    "ENETUNREACH": "network_unreachable",
    "EHOSTUNREACH": "network_unreachable",
    "ERR_TLS_CERT_ALTNAME_INVALID": "tls_error",
    "SELF_SIGNED_CERT_IN_CHAIN": "tls_error",
    "DEPTH_ZERO_SELF_SIGNED_CERT": "tls_error",
    "ERR_INVALID_URL": "invalid_connection_string",
  };
  return codes[code] || "connection_failed";
}

export default async function handler(request) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), {
      status: 405,
      headers: { ...headers, Allow: "GET, HEAD" },
    });
  }

  let databaseConnected = false;
  let schemaReady = false;
  let databaseCheck = "not_configured";
  const connectionString = process.env.DATABASE_URL;
  if (connectionString) {
    if (!/^postgres(?:ql)?:\/\//.test(connectionString)) {
      databaseCheck = "invalid_connection_string";
    } else {
      try {
        schemaReady = await withDatabase(async db => {
          databaseConnected = true;
          databaseCheck = "connected";
          const result = await db.query(`
            SELECT
              (to_regclass('public.atrium_demo_teachers') IS NOT NULL)
              AND (to_regclass('public.atrium_demo_courses') IS NOT NULL)
              AS ready
          `);
          return result.rows[0]?.ready === true;
        });
        databaseCheck = schemaReady ? "ready" : "schema_missing";
      } catch (error) {
        databaseCheck = databaseConnected ? "schema_check_failed" : safeConnectionError(error);
      }
    }
  }

  const body = {
    project: "АТРИУМ",
    api: "available",
    phase: "demo",
    database_connected: databaseConnected,
    demo_schema_ready: schemaReady,
    database_check: databaseCheck,
    accepts_real_applications: false,
  };
  return new Response(request.method === "HEAD" ? null : JSON.stringify(body), {
    status: 200,
    headers,
  });
}
