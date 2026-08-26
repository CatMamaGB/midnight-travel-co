import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

function normalizeEmail(email?: string | null) {
  return email?.trim().toLowerCase() ?? "";
}

export function getAdminEmail() {
  return normalizeEmail(process.env.ADMIN_EMAIL);
}

export function isAllowedAdminEmail(email?: string | null) {
  const adminEmail = getAdminEmail();

  return Boolean(adminEmail && normalizeEmail(email) === adminEmail);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_OAUTH_CLIENT_ID,
      clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
    }),
  ],
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  callbacks: {
    async signIn({ profile }) {
      return isAllowedAdminEmail(profile?.email);
    },
    async session({ session }) {
      if (session.user) {
        session.user.email = normalizeEmail(session.user.email);
      }

      return session;
    },
    authorized({ auth: session, request }) {
      const path = request.nextUrl.pathname;

      if (!path.startsWith("/admin")) {
        return true;
      }

      if (path === "/admin/login") {
        return true;
      }

      return isAllowedAdminEmail(session?.user?.email);
    },
  },
});
