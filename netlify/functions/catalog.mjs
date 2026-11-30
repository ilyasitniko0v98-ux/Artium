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
  if (!process.env.DATABASE_URL) {
    return new Response(JSON.stringify({ ok: false, error: "database_not_configured" }), {
      status: 503,
      headers,
    });
  }
  try {
    const data = await withDatabase(async db => {
      const courses = await db.query(`
        SELECT c.id, c.title, c.subject, c.grade, c.format,
               c.price_rub, c.duration_minutes, c.description,
               t.name AS teacher_name
        FROM public.atrium_demo_courses c
        LEFT JOIN public.atrium_demo_teachers t ON t.id = c.teacher_id
        ORDER BY c.id
        LIMIT 100
      `);
      return courses.rows;
    });
    return new Response(request.method === "HEAD" ? null : JSON.stringify({
      ok: true, mode: "demo", courses: data,
    }), { status: 200, headers });
  } catch {
    // Do not leak connection strings, SQL errors or credentials to visitors.
    return new Response(JSON.stringify({ ok: false, error: "catalog_unavailable" }), {
      status: 503,
      headers,
    });
  }
}
