# Demo Sync

Unofficial demo. Not affiliated with Karumi.

I built this after looking at karumi.ai. Their pitch is live demos on the real product that stay in sync as you ship. I kept wondering what happens the day someone renames a button or moves a route: does Sales find out mid-call, or does anyone catch it on the PR? Demo Sync is built for if that ever happens.

It sits on the PR, reads the diff, matches it against a Knowledge Graph of active demos (seed product “Nova”), and tells you if you’re safe, drifting selectors, or breaking a journey. One click proposes the graph heal. There’s a GitHub Action dry-run too; the MCP adapter is local for now, typed so a real Karumi backend can replace it later.

## Run it

```bash
npm install
npm run db:reset
npm run dev
```

Open http://localhost:3000. Click **Rename Settings nav to Workspace**, approve the heal, then check Sync status. Fixtures work with no GitHub setup.

```bash
npm test
```

GitHub OAuth is optional. See `/connect` if you want live PRs in the Inbox.

## Stack

Next.js, TypeScript, Vitest, SQLite, NextAuth, Octokit.
