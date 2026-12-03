import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  trustHost: true,
  session: { strategy: "jwt" },
  callbacks: {
    jwt({ token, profile }) {
      if (profile && typeof profile === "object" && "id" in profile && profile.id != null) {
        token.uid = String(profile.id);
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = String(token.uid ?? token.sub ?? "");
      return session;
    },
  },
});
