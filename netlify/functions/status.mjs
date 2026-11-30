// Minimal server-side health check. Does not accept or store personal data.
// When deployed via Netlify Functions:
//   GET /.netlify/functions/status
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

  const body = {
    project: "АТРИУМ",
    api: "available",
    phase: "demo",
    database_connected: false,
    accepts_real_applications: false,
  };

  return new Response(request.method === "HEAD" ? null : JSON.stringify(body), {
    status: 200,
    headers,
  });
}
