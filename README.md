# Taucode - Professional AI Coding Agent CLI/SDK

[![npm version](https://img.shields.io/npm/v/taucode?style=flat-square)](https://www.npmjs.com/package/taucode)
[![license](https://img.shields.io/github/license/cotapelu/taucode?style=flat-square)](LICENSE)

Taucode là một coding agent chuyên sâu, tích hợp toàn bộ công cụ phát triển phần mềm AI-ready. Xây dựng trên nền tảng **Pi SDK** (`@earendil-works/pi-coding-agent`, `@earendil-works/pi-ai`, `@earendil-works/pi-tui`, `@earendil-works/pi-agent-core`).

> **Thương hiệu:** tên lệnh và package đã chuẩn hoá về `taucode` (repository `github:cotapelu/taucode`). Lệnh cài đặt và binary đều sử dụng tên `taucode`.

## Tính năng chính

- Quản lý session và context compaction
- Indexer codebase với AST
- Skills engine và test generation
- Extensions framework (Git, mastery tool, session, team, …)
- Logging có cấu trúc (structured JSON logging) với correlation ID
- Tuỳ chọn interactif TUI và in không tương tác (print mode)
- Xuất metric Prometheus (`--metrics`)
- Tuân thủ các standard production-readiness (xem `GOAL.md`)

## Cài đặt

Cài đặt nhanh bằng npm:

```bash
npm i -g github:cotapelu/taucode
```

Sau đó chạy:

```bash
taucode --help
```

Hoặc cài với tag cụ thể (ví dụ v0.0.7):

```bash
npm i -g github:cotapelu/taucode#v0.0.7
```

## Cách dùng cơ bản

```bash
# Khởi động agent (interactive TUI)
taucode

# Chạy prompt không tương tác (in kết quả rồi thoát)
taucode --print "Tóm tắt repo này"

# Chạy prompt: interactive khi có TTY, print mode khi không
taucode "Viết test cho src/cli"

# Tiếp tục session gần nhất của thư mục hiện tại
taucode --continue

# Mở một session cụ thể
taucode --session <id|path>

# Chạy ở chế độ JSON (stream sự kiện JSON thay vì text)
taucode --mode json "prompt"

# Xuất metric Prometheus và thoát
taucode --metrics
```

### Quản lý session từ CLI

```bash
# Liệt kê session của project hiện tại (thêm --all để xem mọi project)
taucode session list
taucode session list --all

# Xem chi tiết một session
taucode session info <id>

# Tạo session mới (tuỳ chọn tên và tag)
taucode session create
taucode session create --name "feature-x" --tag work

# Đặt session làm session gần nhất (dùng cho `taucode --continue`)
taucode session switch <id>

# Đổi tên hiển thị của session
taucode session rename <id> "tên mới"

# Gắn / gỡ tag của session
taucode session tag <id> urgent
taucode session tag <id> urgent --remove

# Xoá session (bắt buộc xác nhận --yes)
taucode session delete <id> --yes
```

### Tuỳ chọn khác

```bash
taucode --help      # hướng dẫn sử dụng
taucode --version   # phiên bản đang cài
```

> Session có thể quản lý trực tiếp trong phiên tương tác bằng lệnh `/session` của Pi SDK.

## Phát triển

```bash
git clone https://github.com/cotapelu/taucode.git
cd taucode
npm install
npm run build
npm test
```

### Scripts chính

| Lệnh | Mô tả |
|------|-------|
| `npm run build` | Build dist (generate-custom-models → prepare-build → typecheck → vp pack → copy assets) |
| `npm start` | Chạy `node dist/cli.mjs` |
| `npm test` | Chạy toàn bộ gate: typecheck + vp check + vp test |
| `npm run test:run` | Chỉ chạy test qua vitest |
| `npm run lint` | Chạy vp lint |
| `npm run check` | typecheck + vp check |
| `npm run typecheck` | Chạy tsrs --noEmit |
| `npm run fmt` | Chạy vp fmt |
| `npm run clean` | Xoá dist và coverage |
| `npm run quality-budget` | Chạy quality budget runner |
| `npm run coverage-gate` | Kiểm tra coverage gate |
| `npm run secret-scan` | Quét secret cứng trong code |
| `npm run architecture-check` | Kiểm tra kiến trúc phụ thuộc |
| `npm run mutation-check` | Kiểm tra mutation testing |
| `npm run compliance-check` | Kiểm tra tuân thủ |
| `npm run config-check` | Kiểm tra cấu hình |
| `npm run artifact-verify` | Xác thực artifact |
| `npm run package-audit` | Kiểm tra bảo mật gói npm |
| `npm run observability-check` | Kiểm tra quan sát hệ thống |
| `npm run pii-scan` | Quét PII trong log |
| `npm run quality-functions` | Tìm hàm quá dài |

### Vòng lặp nhanh khi sửa code

Toàn bộ gate (`npm test`, ~3-4 phút với 3400+ test) chỉ cần cho pre-commit/CI. Khi đang sửa một module, dùng các lệnh scope bằng cache:

```bash
npm run check                                   # vp check: lint + type ~0.6-1.4s
npm run test:file -- src/tests/extensions/context-logger.test.ts   # ~2-3s
```

Toolchain là Vite-plus (`vp`): `lint`/`check` = oxlint + tsrs, `test` = vitest 5 qua vp, `build` = `vp pack`. Toàn bộ gate (~3 phút) chỉ chạy ở pre-commit/CI.

Lưu ý: **KHÔNG** dùng `vitest --no-isolate` hay `--pool=threads` để "cho nhanh" — cả hai làm leak state giữa các test file và fail 9-25 test giả.

## API Compatibility

**APIs Used:**
- Pi SDK family: `@earendil-works/pi-coding-agent`, `@earendil-works/pi-ai`, `@earendil-works/pi-tui`, `@earendil-works/pi-agent-core`
- Build: TypeScript, Vite-plus, Vitest, ESLint, Prettier
- Runtime: Node.js 22.19+

**Deprecation Status:**
- No deprecated APIs in use. Dependencies are pinned in `package-lock.json` and updates are performed via `npm update` within semver ranges.

**Fallback Strategy:**
- Not applicable (no deprecated APIs). If future deprecations arise, we will use feature detection and polyfills where appropriate.

**Migration Plan:**
- Monthly check for outdated dependencies (`npm outdated`).
- Test new major versions in a feature branch before upgrading.
- Track migration tasks in GitHub Issues.

**Version Pinning:**
- Exact versions committed in `package-lock.json`.
- Update schedule: monthly or as needed for security patches.

## Observability

Taucode cung cấp các lệnh và metric nội dung:

```bash
# Human-readable (default)
taucode --metrics

# Machine-readable JSON events
taucode --mode json "<prompt>"
```

Metric bao gồm: registered commands, total executions, success rate, per-command count & average duration, cache stats, và recent errors. Hữu ích cho SLO monitoring và capacity planning.

Logs có cấu trúc JSON, mỗi dòng kèm correlation ID (`PI_RUN_ID`), level ERROR/WARN/INFO/DEBUG. Không ghi PII vào log.

## Production Standards

Taucode tuân thủ **GOAL.md** production-readiness framework. Xem `GOAL.md` để biết spec đầy đủ.

- Quality gates: Functions ≤20 lines, Complexity ≤10, Coverage ≥80%
- Security: Input validation, parameterized queries, TLS 1.2+, JWT RS256, rate limiting, no eval/crypto, no hardcoded secrets
- Performance: p50<100ms, p99<200ms, 1000+ RPS, O(n)
- Observability: Structured logs, metrics, tracing, health checks, correlation IDs
- Resilience: Retry (exp backoff + jitter, max 3-5), Timeout (10s default), Circuit breaker (threshold=5, timeout=60s), Bulkhead, Fallback, Health checks, Graceful shutdown
- Error handling: Format `[ERROR] Component Action - Reason - Suggestion`
- Concurrency safety: mutexes, atomic ops, deadlock avoidance

## Compliance

Xem `docs/COMPLIANCE.md` cho compliance matrix (GDPR, HIPAA, PCI, SOX, COPPA, SOC 2) và audit evidence.

Taucode là developer tooling CLI/SDK, không xử lý dữ liệu cá nhân (PII), không xử lý giao dịch thanh toán, không lưu bản ghi sức khỏe, không tiếp cận trẻ em dưới 13 tuổi, không phải hệ thống tài chính công ty công khai → tất cả các tiêu chuẩn trên đều **N/A** (Not Applicable) cho phạm vi hiện tại.

## License

Apache License 2.0 - xem file [LICENSE](LICENSE).
