export function GET() {
  const url = process.env.DATABASE_URL ?? "";
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    host = "invalid";
  }
  return Response.json({
    ok: true,
    transport: "http",
    auth: Boolean(process.env.AUTH_SECRET && process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET),
    database: Boolean(url),
    dbHost: host,
  });
}
