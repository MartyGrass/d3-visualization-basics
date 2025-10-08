export const runtime = 'edge';
import { neon } from '@neondatabase/serverless';

export default async function handler() {
  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`SELECT name, value FROM sales ORDER BY name;`;
    return new Response(JSON.stringify(rows), {
      headers: { 'content-type': 'application/json' },
      status: 200
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      headers: { 'content-type': 'application/json' },
      status: 500
    });
  }
}
