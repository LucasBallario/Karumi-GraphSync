# Demo Sync — Design Spec

**Date:** 2026-12-11  
**Status:** Approved for planning  
**Product name:** Demo Sync  
**Engine (internal):** Graph Sync  
**Tagline:** Keep Karumi’s Knowledge Graph in lockstep with every engineering deploy.

## Goal

Ship a **usable MVP** with a strong UI that a technical founder can try end-to-end: real GitHub PRs/diffs/comments, a faithful simulated Karumi Knowledge Graph, and a typed Karumi MCP adapter ready to swap for the real API.

Primary audience for the first release: Karumi founders evaluating a cold-email application artifact that also works as a real product spike.

### Success criteria (aha sequence)

1. **Impact** — “This PR breaks 2 demos” is obvious in under a minute.
2. **Heal** — One click applies the Auto-Heal patch via the MCP contract; journeys update.
3. **Teams** — Sync status shows engineering releases tied to live demos (Sales/CS stop discovering breaks on calls).

## Non-goals (MVP)

- LLM-based semantic diff analysis on the critical path
- Arbitrary multi-repo / multi-org Knowledge Graph generation from raw codebases
- Hard merge blocking as the default policy
- Real Karumi production API write access (adapter is local; contract is production-shaped)
- CRM sync, complex team RBAC, billing

## Approach

**Seed-first platform** with dual first-class surfaces:

| Surface | Role |
| --- | --- |
| Dashboard (web) | Primary narrative + heal UX; Karumi-family visual system |
| GitHub (Action + PR comment + optional check) | Engineering-native guardrail using the same Impact Engine |

## Architecture

Four bounded units:

1. **Dashboard** — Next.js app using tokens from repo `DESIGN.md` (Karumi family: Tiempos Headline / Inter, coral accents, surface `#FBF9F5`).
2. **Impact Engine** — Pure service: `(diff, KnowledgeGraph) → ImpactReport + HealPatch`. Deterministic matching (routes, labels/copy, `data-testid` / selectors, file paths). No LLM required.
3. **GitHub Bridge** — Dashboard auth via **GitHub OAuth** (read PRs/diffs). **GitHub Action** on `pull_request` uses `GITHUB_TOKEN` (or a GitHub App later) to comment and set an optional `Demo Sync` check. Both call the same Impact Engine API.
4. **Karumi MCP Adapter** — Typed interface (`getGraph`, `listJourneys`, `proposeHeal`, `applyHeal`). MVP implementation mutates the local seed store. Designed so a real Karumi MCP/API can replace the backend without rewriting the UI.

```
PR (fixture | GitHub)
        │
        ▼
  Impact Engine ──► ImpactReport + HealPatch
        │
        ├────────► GitHub comment / check
        └────────► Dashboard Impact view
                         │
                         ▼ Approve
                  MCP Adapter.applyHeal
                         │
                         ▼
              Graph + journeys updated
                         │
                         ▼
                   Sync status UI
```

## Seed product: Nova

Fictional B2B SaaS used as the Knowledge Graph subject:

- Domains: workspaces, projects, settings / permissions
- Graph nodes: `screen` | `route` | `selector` | `copy`
- Journeys: ordered steps referencing graph nodes (active demos)

### Three fixture PR scenarios

| # | Change | Expected severity |
| --- | --- | --- |
| 1 | Rename a nav/menu section label | `selector_fix` / copy drift |
| 2 | Change “create project” flow (route or steps) | `journey_break` |
| 3 | Add a new feature screen/route | `safe` + `unmapped` suggestion |

Seed PRs ship with the product so the <1 minute path needs no GitHub setup. Connecting a real GitHub repo is supported for live diffs against the Nova graph.

## Dashboard screens

1. **Home / Inbox** — PR list (3 fixtures + connected GitHub PRs). Columns: title, risk (`safe` | `selector_fix` | `journey_break`), affected demo count, status (`open` | `healed` | `synced`).
2. **Impact view** (hero) — Three panes: code diff | affected Knowledge Graph nodes | journeys with severity + short rationale. Primary CTA: **Approve Auto-Heal**; secondary: view patch.
3. **Sync status** — Live demos on latest product version vs pending review; timeline `analyzed → heal_proposed → heal_applied → journeys_synced`.

## GitHub surface

- Bot comment mirrors the ImpactReport summary and links to the Impact view.
- Optional check named `Demo Sync` (default: warn / non-blocking; configurable to fail on `journey_break`).
- If the dashboard is unreachable, the comment still contains the full inline diagnosis.

## Data model

- `Product` → `GraphNode[]` → `Journey[]` (steps → node ids)
- `PullRequest` (fixture | GitHub) → `DiffHunk[]`
- `ImpactReport`: findings (`nodeId`, `changeType`, `severity`, `evidence`) + `affectedJourneyIds`
- `HealPatch`: atomic ops (`update_route` | `rename_label` | `retarget_selector` | `flag_journey_review`) + human-readable preview
- `SyncEvent` for the timeline

### Journey states

`synced` | `at_risk` | `broken` | `healed_pending_deploy`

### Persistence

**SQLite** for runtime state (reports, heals, sync events) plus versioned seed JSON in the repo so resets are reproducible. Heals survive refresh.

## Data pipeline

1. PR selected in UI or Action webhook fires  
2. Fetch unified diff → extract UI signals  
3. Match against graph indexes → assign per-journey severity  
4. Generate `HealPatch`  
5. Persist report; comment on GitHub; render Impact view  
6. `applyHeal` via MCP adapter → mutate graph, update journeys, append `SyncEvent`

## Error handling

| Case | Behavior |
| --- | --- |
| Empty / backend-only diff | `safe` + clear copy (“no UI surface signals”) |
| GitHub auth / rate limit | Fixtures remain usable; Action fails with actionable comment |
| Heal on already-healed journey | Idempotent no-op |
| Matched node, unmapped journey | `unmapped` finding; no aggressive auto-heal |
| Dashboard down during Action | Full diagnosis in PR comment |

## Testing strategy

- **Unit:** signal extractor, matcher, severity rules, `HealPatch` generation  
- **Fixtures:** 3 seed PRs → snapshot expected `ImpactReport`s  
- **Adapter:** apply/get roundtrip; idempotency  
- **UI smoke:** Home → Impact → Approve → Sync status  
- **Action:** dry-run against fixture diff (no live GitHub required in project CI)

## Visual system

Use existing `DESIGN.md` (extracted Karumi system) as the source of truth for colors, type, spacing, and elevation. Demo Sync should read as a natural extension of karumi.ai, not a generic AI dashboard.

## Implementation notes for later planning

- Prefer small, focused modules matching the four architecture units.
- GitHub connectivity is real; Knowledge Graph + MCP backend are simulated but contract-first.
- Multiple atomic git commits preferred over one monolith commit when building.
- Commit authorship: repository owner only — do not add `Co-authored-by` trailers for tools/agents.

## Open decisions resolved in brainstorming

| Topic | Decision |
| --- | --- |
| Ambition | Usable MVP + strong UI (not theatrical-only) |
| Karumi API | Hybrid: real GitHub + simulated graph + typed MCP stub |
| Surfaces | Dual first-class (dashboard + GitHub) |
| Graph subject | Nova seed + connectable GitHub |
| Timeline | Quality-gated; no fixed ship date |
| Aha order | Impact → Heal → Team narrative |
| Visual | Karumi-family via `DESIGN.md` |
| Approach | Seed-first platform (not CI-thin, not LLM-heavy) |
