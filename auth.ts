import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { isGitHubOAuthConfigured } from "@/lib/github/oauth-configured";

const providers = isGitHubOAuthConfigured()
  ? [
      GitHub({
        clientId: process.env.AUTH_GITHUB_ID!,
        clientSecret: process.env.AUTH_GITHUB_SECRET!,
        authorization: { params: { scope: "read:user repo" } },
      }),
    ]
  : [];

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  secret: process.env.AUTH_SECRET,
  callbacks: {
    async jwt({ token, account }) {
      if (account?.access_token) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      (session as { accessToken?: string }).accessToken = token.accessToken as
        | string
        | undefined;
      return session;
    },
  },
  trustHost: true,
});
