import Link from "next/link";

export function Shell({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-surface)",
        color: "var(--color-body)",
      }}
    >
      <header
        style={{
          borderBottom: "1px solid var(--color-hairline)",
          background: "var(--color-canvas)",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <Link
            href="/"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 28,
              textDecoration: "none",
              color: "var(--color-ink)",
            }}
          >
            Demo Sync
          </Link>
          <span style={{ color: "var(--color-neutral)", fontSize: 13 }}>
            Keep Karumi’s Knowledge Graph in lockstep with every deploy
          </span>
        </div>
        <nav style={{ display: "flex", gap: 16, fontSize: 14, fontWeight: 600, alignItems: "center" }}>
          <Link href="/">Inbox</Link>
          <Link href="/sync">Sync status</Link>
          <Link href="/api/auth/signin">Connect GitHub</Link>
        </nav>
      </header>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        {title ? (
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 40,
              fontWeight: 400,
              margin: "0 0 24px",
            }}
          >
            {title}
          </h1>
        ) : null}
        {children}
      </div>
    </div>
  );
}
