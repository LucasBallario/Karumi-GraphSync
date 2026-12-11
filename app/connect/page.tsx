import Link from "next/link";
import { Shell } from "@/components/ui/Shell";
import { isGitHubOAuthConfigured } from "@/lib/github/oauth-configured";

export const dynamic = "force-dynamic";

export default function ConnectPage() {
  const ready = isGitHubOAuthConfigured();

  return (
    <Shell
      title="Connect GitHub"
      lede={
        ready
          ? "Credentials look good. Sign in to pull open PRs from your repo into the Inbox (fixtures stay too)."
          : "Skip this if you're just trying the fixtures. You only need OAuth for real GitHub PRs."
      }
    >
      {ready ? (
        <Link href="/api/auth/signin" className="btn-primary">
          Continue with GitHub
        </Link>
      ) : (
        <div className="panel" style={{ maxWidth: 640, padding: 24 }}>
          <ol style={{ paddingLeft: 20, lineHeight: 1.6, color: "var(--color-body)", margin: 0 }}>
            <li>
              Create a GitHub OAuth App (Settings → Developer settings → OAuth Apps).
            </li>
            <li>
              Homepage URL: <code>http://localhost:3000</code>
            </li>
            <li>
              Authorization callback URL:{" "}
              <code>http://localhost:3000/api/auth/callback/github</code>
            </li>
            <li>
              Copy <code>.env.example</code> to <code>.env.local</code> and set:
              <pre
                style={{
                  background: "var(--color-surface)",
                  padding: 12,
                  borderRadius: "var(--radius-md)",
                  fontFamily: "var(--font-mono)",
                  fontSize: 12,
                  overflow: "auto",
                  marginTop: 10,
                }}
              >{`AUTH_SECRET=<random string>
AUTH_GITHUB_ID=<client id>
AUTH_GITHUB_SECRET=<client secret>
GITHUB_REPO=owner/repo
NEXT_PUBLIC_APP_URL=http://localhost:3000`}</pre>
            </li>
            <li>
              Restart <code>npm run dev</code> and return here.
            </li>
          </ol>
          <p
            style={{
              marginBottom: 0,
              marginTop: 16,
              fontSize: 13,
              color: "var(--color-neutral)",
            }}
          >
            Generate a secret with: <code>openssl rand -base64 32</code>
          </p>
        </div>
      )}
    </Shell>
  );
}
