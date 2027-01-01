# Taucode - Professional AI Coding Agent CLI/SDK

[![license](https://img.shields.io/github/license/cotapelu/taucode?style=flat-square)](LICENSE)

Taucode is a professional, deep coding agent that integrates the full set of AI-ready software development tools. It is built on the **Pi SDK** family: `@earendil-works/pi-coding-agent`, `@earendil-works/pi-ai`, `@earendil-works/pi-tui`, `@earendil-works/pi-agent-core`.

> **Brand:** command and package names are standardized to `taucode` (repository `github:cotapelu/taucode`); both the install command and the binary use the name `taucode`.

## Requirements

- Node.js >= 22.19

## Install

Prebuilt artifacts are published on GitHub Releases (no build required):

```bash
npm i -g https://github.com/cotapelu/taucode/releases/latest/download/taucode.tgz
```

Then:

```bash
taucode --help
```

## Usage

```bash
tau                              # interactive agent (short alias)
taucode                          # interactive agent (full name)
taucode "<prompt>"              # run a prompt (interactive on a TTY, print mode otherwise)
taucode --print "<prompt>"      # run a prompt non-interactively
taucode --continue             # resume the most recent session
taucode --session <id|path>   # resume a specific session
taucode --mode json "<prompt>" # stream JSON events instead of text
taucode --metrics               # emit Prometheus-formatted metrics and exit
taucode session list|info <id>|create|switch <id>|rename <id> <name>|tag <id> <tag>|delete <id> --yes
taucode --help; taucode --version
```

Options: `--model <id>`, `--provider <id>` override model and provider.

## Tools

| Tool | Function |
|------|----------|
| `todo_tool` | Task management (create, update, delete tasks) |
| `memory_tool` | Memory save/retrieve (add, list, get, delete, search) |
| `team_run` | Create and run multi-agent teams (parallel, background) |
| `tool_template` | Template for registering new tools |
| `skill_reader` | Read `.md` skill content |
| `subtool_loader` | HTTP subtool (run, find, list, stats, help) |
| `bash_action` | Execute bash commands (run, find, list, stats, help) |
| `session_tool` | Session management (list, info, create, switch, rename, tag, delete) |
| `master_tool` | Run `category.action` commands via the master tool |
| `provider_command` | Provider commands (kilo, ofm, nvidia) |
| `team_command` | Team management commands |

## API Compatibility

**APIs Used:**
- Pi SDK family: `@earendil-works/pi-coding-agent`, `@earendil-works/pi-ai`, `@earendil-works/pi-tui`, `@earendil-works/pi-agent-core`
- Build: TypeScript, Vite-plus, Vitest, ESLint, Prettier
- Runtime: Node.js 22.19+

**Deprecation Status:** None in use. Dependencies are pinned in `package-lock.json`; updates are applied via `npm update` within semver ranges.

**Fallback Strategy:** Not applicable (no deprecated APIs).

**Migration Plan:**
- Monthly check for outdated dependencies (`npm outdated`).
- Test new major versions in a feature branch before upgrading.
- Track migration tasks in GitHub Issues.

**Version Pinning:**
- Exact versions committed in `package-lock.json`.
- Update schedule: monthly or as needed for security patches.

## Observability

```bash
# Prometheus-formatted metrics
taucode --metrics

# Machine-readable JSON events
taucode --mode json "<prompt>"
```

Metrics include: registered commands, total executions, success rate, per-command count & average duration, cache stats, and recent errors. Useful for SLO monitoring and capacity planning.

Logs are structured JSON; every line carries a correlation ID (`PI_RUN_ID`) and a level (ERROR/WARN/INFO/DEBUG). No PII is logged.

## Compliance

See [docs/COMPLIANCE.md](docs/COMPLIANCE.md) for the compliance matrix (GDPR, HIPAA, PCI-DSS, SOX, COPTA, SOC 2) and audit evidence.

Taucode is developer tooling (CLI/SDK): it does not process personal data (PII), handle payment/financial transactions, store health records, or target children under 13; it is not a public-company financial system. All listed standards are **N/A (Not Applicable)** for the current scope.

## Development

```bash
git clone https://github.com/cotapelu/taucode.git
cd taucode
npm install
npm run build
npm test
```

Quality gates (scripts): lint, typecheck, coverage gate, secret-scan, architecture-check, mutation-check, compliance-check, pii-scan, config-check, artifact-verify, package-audit, observability-check, worker-race-check, chaos-check, cli-smoke (integration/contract/performance).

## License

Apache License 2.0 - see [LICENSE](LICENSE).
