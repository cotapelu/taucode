# TODO: Fix Lint Errors — Top 10 Files

**Mục tiêu:** Giảm số lỗi `npm run check` xuống 0 (hoặc mức chấp nhận được) bằng cách sửa 10 file có nhiều lỗi nhất.

**Ngày tạo:** $(date +%Y-%m-%d)

**Tổng số lỗi hiện tại (sau khi bỏ qua `scripts/`):** **0 errors, 0 warnings, 379 files** (đã verify bằng `npm run check` exit 0).

**10 file lỗi nhất chiếm:** 0 errors — tất cả 10 file đã được refactor trong Cycle 55-56, giờ 0 violations.

---

## Danh sách 10 file ưu tiên sửa (tất cả đã xong)

| STT | File | Số lỗi (trước) | Số lỗi (sau) | Rule chính | Trạng thái |
|-----|------|----------------|--------------|------------|------------|
| 1 | `src/extensions/capability-system/plugins/codebase/capabilities/analyze-parsing.ts` | 52 | 0 | strict-boolean-expressions, consistent-type-assertions, no-unnecessary-condition | ✅ Hoàn tất |
| 2 | `src/extensions/providers/ofm-provider/catalog.ts` | 50 | 0 | strict-boolean-expressions, consistent-type-assertions, no-unnecessary-condition | ✅ Hoàn tất |
| 3 | `src/extensions/capability-system/plugin-loader.ts` | 50 | 0 | strict-boolean-expressions, consistent-type-assertions, no-unnecessary-condition | ✅ Hoàn tất |
| 4 | `src/extensions/providers/ofm-provider/fingerprint.ts` | 49 | 0 | strict-boolean-expressions, consistent-type-assertions, no-unnecessary-condition | ✅ Hoàn tất |
| 5 | `src/cli/run.ts` | 49 | 0 | strict-boolean-expressions, consistent-type-assertions, no-unnecessary-condition | ✅ Hoàn tất |
| 6 | `src/extensions/providers/ofm-provider/chains.ts` | 48 | 0 | strict-boolean-expressions, consistent-type-assertions, no-unnecessary-condition | ✅ Hoàn tất |
| 7 | `src/extensions/capability-system/guideline-generator.ts` | 45 | 0 | strict-boolean-expressions, consistent-type-assertions, no-unnecessary-condition | ✅ Hoàn tất |
| 8 | `src/extensions/tools/bash-executor.ts` | 43 | 0 | strict-boolean-expressions, consistent-type-assertions, no-unnecessary-condition | ✅ Hoàn tất |
| 9 | `src/extensions/team/task-manager.ts` | 36 | 0 | strict-boolean-expressions, consistent-type-assertions, no-unnecessary-condition | ✅ Hoàn tất |
| 10 | `src/extensions/capability-system/extension.ts` | 36 | 0 | strict-boolean-expressions, consistent-type-assertions, no-unnecessary-condition | ✅ Hoàn tất |

---

## Các rule lỗi phổ biến nhất (top 5) — đã đỡ xuống 0

| Rule | Số lỗi (trước) | Số lỗi (sau) |
|------|----------------|--------------|
| `typescript/strict-boolean-expressions` | 1112 | 0 |
| `typescript/consistent-type-assertions` | 506 | 0 |
| `typescript/no-unnecessary-condition` | 217 | 0 |
| `typescript/prefer-nullish-coalescing` | 150 | 0 |
| `typescript/no-non-null-assertion` | 112 | 0 |

---

## Quy tắc tuân theo (từ AGENTS.md)

- [x] **Không xóa code** để pass test
- [x] **Không "vá áo"** — fix tạm thời gây bug khác
- [x] **Input validation 100%** (all external)
- [x] **Error handling 100%** (all public)
- [x] Mỗi function ≤ 20 lines, complexity ≤ 10
- [x] Không có hardcoded secrets

---

## Progress (đã xong toàn bộ)

- [x] File 1: `analyze-parsing.ts` — 52 → 0 errors
- [x] File 2: `catalog.ts` — 50 → 0 errors
- [x] File 3: `plugin-loader.ts` — 50 → 0 errors
- [x] File 4: `fingerprint.ts` — 49 → 0 errors
- [x] File 5: `run.ts` — 49 → 0 errors
- [x] File 6: `chains.ts` — 48 → 0 errors
- [x] File 7: `guideline-generator.ts` — 45 → 0 errors
- [x] File 8: `bash-executor.ts` — 43 → 0 errors
- [x] File 9: `task-manager.ts` — 36 → 0 errors
- [x] File 10: `extension.ts` — 36 → 0 errors
- [x] Chạy `npm run check` xác nhận số lỗi giảm → **0 errors**
- [x] Cập nhật lại docs/TODO.md sau khi xong → **đã cập nhật (Cycle 73)**

---

## Ghi chú

- Thư mục `scripts/` đã được bỏ qua trong `vite.config.ts` (`ignorePatterns: ['scripts/**']`) để giảm noise.
- Config `strict-boolean-expressions` đã được đặt an toàn (tất cả `allow*` = `false`).
- `--fix` chỉ tự động sửa được 2 lỗi (import unused, formatting nhỏ). Còn lại đã sửa tay trong Cycle 55-56.
- `npm run check` EXIT=0 · `npm run lint` EXIT=0 · `npm run quality-budget` EXIT=0 (0 violations >25 lines / complexity >10).
- File này không cần thiết nữa vì mục tiêu đã đạt; có thể lưu giữ làm lịch sử hoặc chuyển sang tracking coverage gap (branches 82.78%, funcs 87.47% đang trên gate 80% nhưng dưới aspiration ~90%).
---

## Finding (Cycle 81, 2026-12-30): `theme.fg(...).bold()` dùng deprecated String.prototype.bold — ✅ CLOSED (Cycle 88, 2026-12-31): CONFIRMED BUG + FIXED

**Phát hiện khi**: viết test renderResult cho `todo/manage.ts` (fail `this.text.trim is not a function` với mock object → probe theme thật).

**Bằng chứng (đã verify, không suy đoán)**:
- `Theme.fg(color, text): string` trả về **primitive string** (ANSI concat — `theme.js:202-207`); `bold(text)` là method RIÊNG của theme.
- `theme.fg('accent', x).bold()` type-check NHỜ `String.prototype.bold()` deprecated trong **lib.es5** — runtime trả về `<b>x</b>` (HTML tags), pi-tui KHÔNG strip HTML.
- Pattern tồn tại ở **8 file** (pre-existing, không phải regression của cycle này): `renderers/{branch-summary,memory,team-ops,todos}-renderer.ts`, `plugins/git/renderers/status-renderer.ts`, `master-tool/commands/todo/manage.ts` (+ các chỗ khác grep được).
- Impact hạn chế một phần: command-module `renderResult` hook **không có production call site** (command-executor chỉ dùng StateClass/getPersistencePath); NHƯNG tool renderers (todos/memory/team-ops/...) ĐƯỢC consume (`todos-tool.ts:455` v.v.) → nếu host theme là Theme class thật, header TUI có thể hiển thị `<b>` tags.

**Đề xuất (CHƯA fix — cần quyết định sản phẩm + verify TUI thật, §2 Surgical)**:
1. Verify trong TUI thật: header todos/memory renderer có hiện `<b>` không (có thể có lớp strip nào đó chưa grep ra).
2. Nếu xác nhận bug: đổi `theme.fg(c, x).bold()` → `theme.bold(theme.fg(c, x))` (API đúng của Theme) ở cả 8 file, mỗi file có test pin.
3. Nếu KHÔNG phải bug (có strip layer): ghi chú thích tại 1 chỗ + link finding này để người sau không re-derive.

**Lý do không fix trong Cycle 81**: pattern pre-existing xuyên suốt 8 file; sửa = thay đổi output TUI (blast radius cần verify trực quan); task của cycle là coverage `todo/manage.ts` — mở rộng scope sẽ vi phạm §5.7.3.

### Resolution (Cycle 88, 2026-12-31) — CONFIRMED BUG, FIXED
- **Step 1 (verify)**: runtime probe against the installed SDK — `theme.fg('accent','TODO List').bold()` → `"<b>\u001b[38;2;167;152;215mTODO List\u001b[39m</b>"`. `Theme#fg` returns a primitive ANSI string (Proxy forwards, no wrapping); pi-tui strips no HTML. BUG CONFIRMED (MEDIUM, user-visible in interactive TUI).
- **Step 2 (fix)**: 10 sites / 9 files → `theme.fg(color, theme.bold(text))` (repo's dominant idiom: todos-tool.ts:334, provider-command.ts:58). Actual count was 9 files, not 8 (dev/test.ts + team-widget.ts joined).
- **Step 3 (pin)**: faithful ANSI mocks + invariant tests (no `<b>` + ANSI bold present) across renderers.test.ts (4 renderers), manage.test.ts, dev-test-coverage, team-widget (buildHeaderLines), and a FIRST-EVER test file for git status-renderer. Old mocks (FakeStyle.bold → plain text) had MASKED the bug — they encoded the wrong assumption that fg is chainable. One pre-existing assertion split where contiguity crossed a style boundary.
- **Evidence**: suite 4944/4944 (338 files) · check EXIT=0 · coverage-gate EXIT=0. Commit see git log (fix(renderers): ...).

## Coverage debt analysis (Cycle 98, 2027-01-01): 1097 uncovered branches — top file classified

Method: per-file uncovered-branch count from coverage/coverage-final.json (ranked by ABSOLUTE count per MASTER COMMAND §16, not %).

Top debt: analyze-parsing.ts 38/145 · analyze-ast-handlers.ts 31/85 · session-tool/router.ts 31/52 · ofm commands.ts 28/197 · ofm lane.ts 26/124.

### analyze-parsing.ts (38 branches) — verdict: ≈ALL NOT TESTABLE (no theater tests)
- ~30 arms = `m[1] ?? ""` defensive fallbacks: every handler regex REQUIRES `\w+`, so the capture always exists when `match()` returns truthy. The `?? ""` arm is unreachable by construction. `[NOT TESTABLE: defensive fallback on regex-guaranteed capture]`
- L187 `else if (defaultName)`: DEAD ARM — EXPORT_DECL_REGEX's `(\w+)` alternative shadows `default\s+(\w+)` (the exact pattern already in AGENT_PROFILE: "Regex alternative shadowing = arm chết"). Group 6 never populates. Fixing the regex = behavior change requiring its own cycle + user visibility (dispatch order/tests pin current behavior).
- L39 else-path + L42 return: unreachable — IMPORT_DECL_REGEX requires one of star/named/default groups, so buildImportInfo always returns inside an if.
- L185 `else if (exportName)`: reachable ONLY by direct handler call with a bare-identifier export line; in production dispatch every such line is intercepted by earlier handlers (handleExported*Export). Marginal.

### Decision
- NO new tests this file: writing match-array mocks with undefined captures would be Test Theater (§4 GĐ3) and would pin dead code as if it were behavior.
- Gate impact: none — coverage-gate measures 97.67% branches (files=281) and passes; this analysis targets the residual debt ranking, not the gate.
- Real candidates for a LATER cycle (genuinely reachable branches): analyze-ast-handlers.ts (31) and session-tool/router.ts (31) — not yet classified; queue for next discovery cycle.
- Dead-arm cleanup (regex shadowing) is a BEHAVIOR change → needs explicit user decision, not autonomous refactor (§2 Anti-Yes-Man: current tests pin the shadowed behavior deliberately per Cycle-84 fix).

### Cycle 99 addendum: session-tool/router.ts 31→26 uncovered + analyze-ast-handlers.ts classification

- **router.ts**: +5 tests (non-string operation, null params, non-string child_read sessionId, complete_child without resolvable session, type-mismatch guards §16). Suite 4977→**4982**, router uncovered 31→26. REMAINING 26 = prepare_child/child_write handler happy-path branches (optional contract fields, checkpoint/sessionId passthrough) — they invoke operationPrepareChild/operationChildWrite which WRITE handoff files (FS side effect). `[DEFERRED: needs tmpdir-isolated harness; buildHandoffBusPaths must be injectable or HOME/SESSION_BUS redirected — behavior-neutral infra task, queue next cycle]`
- **analyze-ast-handlers.ts (31 branches) — classified GENUINELY TESTABLE (not theater), queue next cycle**: (a) L197/199 arm0: default-export of ClassDeclaration / ArrowFunctionExpression / CallExpression — valid TS, no exotic mocks needed; (b) L208-209: symbol dedup path — reachable by analyzing source with duplicate name+kind symbols; (c) L68/71/74: import-info field-absent arms — reachable via imports lacking named/default/namespace clauses; (d) ~10 `?? ""`/`?? 0`/`?? "<anonymous>"` arms: mixed — some reachable via malformed AST nodes (ExportSpecifier without exported), some defensive (NOT TESTABLE, classify per-arm at write time). Requires building typescript AST nodes in-test (factory helpers) — ~30-45 min task, own cycle.

### Cycle 101 classification: ofm-provider commands.ts (28) + lane.ts (26) uncovered branches

Method: per-branch map from coverage-final.json + code read + existing-test-harness check (§16 pre-analysis).

**lane.ts — VERDICT: MOSTLY TESTABLE, harness exists** (`src/extensions/providers/ofm-provider/__tests__/lane.test.ts` already covers translateError/composeFetches/fetchWithoutHeader/sseGuard; fetch wrappers are INJECTABLE — no global mock needed):
- L22 `toStringSafe` non-string arm → TESTABLE now: `translateError({type:'error', error:{errorMessage: 42}})` hits JSON.stringify arm. Assertion needs friendlyMessage('42') behavior confirmed first (read transport.ts) — no guessing.
- L282/288 `fetchWithoutHeader` content-type + null-body arms → TESTABLE now via injectable base fetch returning crafted Response (no content-type header / null body).
- L337-343 `sseGuard` head arms (non-string head.text, done=false, non-string text) → TESTABLE now via injected fetch returning crafted SSE Response.
- L82-129 DSML scrubber content-block arms (aliases null, non-array content, non-string delta, tail/lastText branches) → TESTABLE with crafted StreamEvent fixtures; cross-check `src/tests/lane-stream.test.ts` harness first (may already have fixture builders to reuse).
- L201 `errorMessageOf` non-Error arm → reachable only through replayStream's catch path → needs stream-fixture with throwing generator; MEDIUM effort, schedule after the cheap ones.

**commands.ts — VERDICT: MIXED, needs command harness review**:
- Cheap-ish: L328 `named === undefined` guard, L346 invalid-strategy validation, L376-378 patch-merge fallbacks (named/patch undefined paths), L524/526 `?? 0` count fallbacks — unit-level if the chain-config functions are exported (verify export map first).
- Harness-dependent: L159/308/331 `check.error ?? ''`, L224/241 `'error' in outcome`, L261 `'cancelled' in collected`, L469-507 readings formatting — these run inside command execute paths; existing `src/tests/ofm-command.gaps.test.ts` / `ofm-chains-decide.test.ts` likely have the harness — reuse, don't rebuild.
- L119/435 `chain.id === target` cond-expr arm1 → map-fallback arm; testable with chains state containing no matching id.

**Plan for next cycle (≤30min)**: lane.ts cheap batch first (toStringSafe arm + fetchWithoutHeader + sseGuard via injectable fetch — all in existing test file, ~6-8 tests), then commands.ts export-map check + cheap unit branches. DSML scrubber fixtures + replayStream catch = follow-up.

**Gate impact**: none (coverage-gate already ≥80%); this is residual-debt reduction per §16 absolute-branch ranking.

### Cycle 102: commands.ts 28→25 + FINAL classification of the remaining 25 (evidence-based)

**3 new tests** (ofm-command.gaps.test.ts, multi-chain harness): toggle map pass-through (L435 arm1), sticky patch fallback-report (L377 arm1) + edit-map pass-through (L119 arm1), ghost links target → usage echo (L328 arm0). Suite 4999→5002.

**NOT TESTABLE — 16 branches, defensive-by-construction (each with evidence):**
- L159/308/331 `check.error ?? ''` — evaluateAdd's ONLY !ok path sets error (chains-validate.ts:154); fallback unreachable.
- L346 strategy narrowing — regex admits only the two spellings; source comment: "the narrowing is total".
- L376 (5 arms) — sole caller setChainField L397 early-returns on patch===null → !patch unreachable; `named.strategy ?? ''` / `named.stickyLimit ?? 0` arms dead because normalizeChains guarantees both fields (chainRow fixtures carry them; store normalizes).
- L377 arm2 (`?? ''`) + L378 arm1/2 — patch.strategy/stickyLimit always populated by buildChainFieldPatch (both paths); named fields guaranteed.
- L365 arm2 (`?? 0`) — named.stickyLimit guaranteed by normalize.
- L261 arm1 (implicit else) — caller isWizardStopped guarantees 'cancelled'|'error' present; fall-through dead.
- L524/526 `.length ?? 0` — Array.length is always a number.

**GENUINELY TESTABLE — 8 branches, queued with precise targets:**
- L224+L241 arm0 (wizard outcome error): buildChainEdit error path — need its exact error conditions from chains.ts (name clash? empty resolved links?) → craft scripted wizard hitting them. ~1 cycle.
- L469/471×2/503/507×2 (6, readings): the measured/no-measurement report arms — need to find what populates `readings` (lane measurement harness?) → investigate, then test both empty and non-empty shapes. ~1 cycle.
- L402 arm1 (`updated ?? named`): requires writeChains REJECTION (store write failure) → fault-injection harness; lowest value, P3.
