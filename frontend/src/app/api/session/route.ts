import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ user: null });
  return Response.json({
    user: { id: session.user.id, name: session.user.name ?? "", email: session.user.email ?? "" },
  });
}
