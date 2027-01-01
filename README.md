# Taucode - Professional AI Coding Agent CLI/SDK

[![npm version](https://img.shields.io/npm/v/taucode?style=flat-square)](https://www.npmjs.com/package/taucode)
[![license](https://img.shields.io/github/license/cotapelu/taucode?style=flat-square)](LICENSE)

Taucode là một coding agent chuyên sâu, tích hợp toàn bộ công cụ phát triển phần mềm AI-ready. Xây dựng trên nền tảng **Pi SDK** (`@earendil-works/pi-coding-agent`, `@earendil-works/pi-ai`, `@earendil-works/pi-tui`, `@earendil-works/pi-agent-core`).

> **Thương hiệu:** tên lệnh và package đã chuẩn hoá về `taucode` (repository `github:cotapelu/taucode`). Lệnh cài đặt và binary đều sử dụng tên `taucode`.

## Cài đặt

Cài đặt từ bản build đã sẵn sàng trên GitHub Releases (không cần build):

```bash
npm i -g https://github.com/cotapelu/taucode/releases/latest/download/taucode.tgz
```

Sau đó chạy:

```bash
taucode --help
```

## Cách dùng

```bash
tau          # chạy interactive agent
taucode      # chạy interactive agent (tên đầy đủ)
```

## Phát triển

```bash
git clone https://github.com/cotapelu/taucode.git
cd taucode
npm install
npm run build
npm test
```

## Công cụ có sẵn

| Tool | Chức năng |
|------|-----------|
| `todo_tool` | Quản lý todo (tạo, cập nhật, xóa task) |
| `memory_tool` | Lưu/truy xuất memory (add, list, get, delete, search) |
| `team_run` | Tạo và chạy team multi-agent (song song, nền) |
| `tool_template` | Mẫu đăng ký tool mới |
| `skill_reader` | Đọc nội dung skill `.md` |
| `subtool_loader` | HTTP subtool (run, find, list, stats, help) |
| `bash_action` | Thực thi bash command (run, find, list, stats, help) |
| `session_tool` | Quản lý session (list, info, create, switch, rename, tag, delete) |
| `master_tool` | Chạy command `category.action` qua master tool |
| `provider_command` | Lệnh provider (kilo, ofm, nvidia) |
| `team_command` | Lệnh quản lý team |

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

## Compliance

Xem `docs/COMPLIANCE.md` cho compliance matrix (GDPR, HIPAA, PCI, SOX, COPPA, SOC 2) và audit evidence.

Taucode là developer tooling CLI/SDK, không xử lý dữ liệu cá nhân (PII), không xử lý giao dịch thanh toán, không lưu bản ghi sức khỏe, không tiếp cận trẻ em dưới 13 tuổi, không phải hệ thống tài chính công ty công khai → tất cả các tiêu chuẩn trên đều **N/A** (Not Applicable) cho phạm vi hiện tại.

## License

Apache License 2.0 - xem file [LICENSE](LICENSE).
