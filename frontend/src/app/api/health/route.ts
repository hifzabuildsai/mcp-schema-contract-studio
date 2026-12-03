export function GET() {
  return Response.json({
    ok: true,
    transport: "http",
    auth: Boolean(process.env.AUTH_SECRET && process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET),
    database: Boolean(process.env.DATABASE_URL),
  });
}
