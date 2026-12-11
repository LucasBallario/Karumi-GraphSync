# Demo Sync GitHub Action

Runs the Impact Engine against a unified diff and prints a PR-ready markdown diagnosis.

## Inputs

| Input | Required | Default | Description |
| --- | --- | --- | --- |
| `diff-path` | yes | — | Path to unified diff |
| `pr-id` | yes | — | PR identifier |
| `dashboard-url` | no | `""` | Link target for Impact view |
| `fail-on-break` | no | `false` | Exit 1 on `journey_break` |

Default policy is **warn / non-blocking**.
