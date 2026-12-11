import Image from "next/image";
import Link from "next/link";

export function Shell({
  children,
  title,
  lede,
}: {
  children: React.ReactNode;
  title?: string;
  lede?: string;
}) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link href="/" className="app-brand" style={{ textDecoration: "none" }}>
          <span className="app-brand-mark">
            <Image
              src="/logo-karumi.svg"
              alt="Karumi"
              width={107}
              height={20}
              priority
            />
          </span>
          <span className="app-brand-divider" aria-hidden />
          <span className="app-brand-copy">
            <span className="app-brand-product">Demo Sync</span>
            <span className="app-brand-tagline">
              Knowledge Graph in lockstep with every deploy
            </span>
          </span>
        </Link>
        <nav className="app-nav">
          <Link href="/">Inbox</Link>
          <Link href="/sync">Sync status</Link>
          <Link href="/connect">Connect GitHub</Link>
        </nav>
      </header>
      <div className="app-main">
        {title ? <h1 className="app-title">{title}</h1> : null}
        {lede ? <p className="app-lede">{lede}</p> : null}
        {children}
      </div>
      <footer className="app-footer">
        Unofficial demo · not affiliated with or endorsed by Karumi
      </footer>
    </div>
  );
}
