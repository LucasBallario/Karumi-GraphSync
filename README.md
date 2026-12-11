# Demo Sync

Keep Karumi’s Knowledge Graph in lockstep with every engineering deploy.

Demo Sync analyzes UI diffs from pull requests, maps them onto a Knowledge Graph of live demo journeys, and proposes Auto-Heal patches before demos break in front of prospects.

## Quick start (< 1 minute)

```bash
npm install
npm run db:reset
npm run dev
```

1. Open [http://localhost:3000](http://localhost:3000)
2. Click **Rename Settings nav to Workspace**
3. Review the Impact view (diff · graph nodes · journeys)
4. Click **Approve Auto-Heal**
5. Open **Sync status** to see journeys marked `healed_pending_deploy`

No GitHub setup required for the fixture path.

## Connect GitHub (optional)

Fixtures work without GitHub. To pull live PRs:

1. Create a GitHub OAuth App with callback `http://localhost:3000/api/auth/callback/github`
2. Copy `.env.example` → `.env.local` and set `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `GITHUB_REPO`
3. Restart `npm run dev` and open **Connect GitHub**

Without those env vars, **Connect GitHub** shows setup instructions instead of a server error.

## GitHub Action

See `action/demo-sync/`. Dry-run locally:

```bash
npx tsx scripts/action-dry-run.ts \
  --diff-path data/seed/fixtures/pr-nav-rename.diff \
  --pr-id fixture-pr-nav-rename \
  --dashboard-url http://localhost:3000
```

Default check policy is warn / non-blocking (`fail-on-break=false`).

## Architecture

| Unit | Path |
| --- | --- |
| Impact Engine | `lib/engine/` |
| Karumi MCP adapter (local) | `lib/mcp/` |
| SQLite persistence | `lib/db/` |
| Dashboard | `app/`, `components/` |
| GitHub bridge | `lib/github/`, `action/demo-sync/` |

Design spec: `docs/superpowers/specs/2026-12-11-demo-sync-design.md`  
Implementation plan: `docs/superpowers/plans/2026-12-11-demo-sync.md`  
Visual tokens: `DESIGN.md`

## Tests

```bash
npm test
npm run build
```
