import Link from "next/link";
import { Shell } from "@/components/ui/Shell";
import { isGitHubOAuthConfigured } from "@/lib/github/oauth-configured";

export const dynamic = "force-dynamic";

export default function ConnectPage() {
  const ready = isGitHubOAuthConfigured();

  return (
    <Shell title="Connect GitHub">
      {ready ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 520 }}>
          <p style={{ color: "var(--color-faint)", margin: 0 }}>
            OAuth is configured. Sign in to merge live pull requests into the Inbox
            alongside the Nova fixtures.
          </p>
          <Link
            href="/api/auth/signin"
            style={{
              display: "inline-block",
              width: "fit-content",
              background: "var(--color-primary)",
              color: "var(--color-canvas)",
              padding: "10px 18px",
              borderRadius: "var(--radius-md)",
              textDecoration: "none",
              fontFamily: "var(--font-display)",
              fontSize: 18,
            }}
          >
            Continue with GitHub
          </Link>
        </div>
      ) : (
        <div
          style={{
            maxWidth: 640,
            background: "var(--color-canvas)",
            border: "1px solid var(--color-hairline)",
            borderRadius: "var(--radius-lg)",
            padding: 24,
            boxShadow: "var(--shadow-md)",
          }}
        >
          <p style={{ marginTop: 0, color: "var(--color-faint)" }}>
            GitHub OAuth is not configured yet. The fixture demo path still works
            without it — this is only for live PRs.
          </p>
          <ol style={{ paddingLeft: 20, lineHeight: 1.6, color: "var(--color-body)" }}>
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
          <p style={{ marginBottom: 0, fontSize: 13, color: "var(--color-neutral)" }}>
            Generate a secret with:{" "}
            <code>openssl rand -base64 32</code>
          </p>
        </div>
      )}
    </Shell>
  );
}
