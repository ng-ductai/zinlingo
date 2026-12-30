# Zinlingo V5 · Agent, Jira và MCP

V5 bổ sung công cụ phát triển. Không cần cài Python vào container ứng dụng. Các vai trò là hướng dẫn cho client AI. Lệnh plan tạo workspace, không tự gọi model hoặc tự merge.

## Cài trên macOS/Linux

Dùng Python 3.12–3.14, Node 24, Git. Chạy ở thư mục gốc sau khi đọc scripts/ai. Mỗi worktree dùng môi trường riêng.

```sh
python3 -m venv .ai-local/venv
source .ai-local/venv/bin/activate
python -m pip install -r scripts/ai/requirements.txt
python scripts/ai/check.py
python scripts/ai/agent.py graph
python scripts/ai/smoke.py
python scripts/ai/agent.py bench billing frontend backend
```

Graphify cập nhật bản sao các file TypeScript, TSX, MJS và CJS đã được Git theo dõi trong apps và packages. Không đưa .env, issue Jira hay dữ liệu học viên vào index. Chạy lại graph sau khi đổi mã. Tìm symbol bằng MCP symbol_graph hoặc chạy lệnh sau.

```sh
graphify query BillingService --graph .ai-local/index/graphify-out/graph.json --budget 900
```

role_packet chọn nguyên file trong ngân sách 6.000 token theo o200k_base. Tên file bỏ qua xuất ra stderr. Đọc thêm diff, schema, i18n, test và các symbol liên quan nếu thiếu. Tải tokenizer cần mạng lần đầu. Xem .agents/context/domain-map.md để chọn vai trò.

## Kết nối MCP

check.py tạo lại cấu hình mẫu trong .ai-local. Chỉ ghép những server cần dùng vào cấu hình client sau khi kiểm tra đường dẫn tuyệt đối và quyền. Giữ nguyên cấu hình khác. Không commit cấu hình cá nhân.

| Client | Mẫu | Đích |
| --- | --- | --- |
| Codex | codex.toml | ~/.codex/config.toml hoặc project đáng tin cậy |
| Claude Code | claude.json | .mcp.json |
| Cursor | cursor.json | .cursor/mcp.json |
| VS Code | vscode.json | .vscode/mcp.json |

Mở client từ môi trường có uvx và npx trên PATH. Khi chuyển checkout, tạo lại mẫu. Chỉ bật lingo sau khi smoke.py đạt. Serena tra symbol trực tiếp, Context7 tra tài liệu công khai, Playwright dùng phiên cô lập, thinking dành cho tác vụ cần phân rã. Xem xét và ghim phiên bản uvx/npx đã kiểm duyệt trước khi triển khai cho đội. Các server ngoài có thể tải code hoặc gửi truy vấn ra mạng. Không gửi mã riêng tư hay bí mật. Tắt server chưa cần.

## Jira Cloud

Dùng Atlassian Rovo MCP qua OAuth. Với Codex đã nạp cấu hình, chạy codex mcp login atlassian. Chọn đúng site và xác minh cloudId cùng project key trước khi đọc. Mẫu Codex chỉ bật ba công cụ đọc. Với client khác, giới hạn quyền trong client và dùng tài khoản Jira chỉ đọc. Quy tắc prompt không thay thế phân quyền. Nếu dùng ChatGPT, kết nối Atlassian riêng trong phiên chat. Không cần token trong repo.

1. Dùng getAccessibleAtlassianResources và getJiraIssue. Lọc backlog bằng searchJiraIssuesUsingJql với JQL ví dụ `project = LNG AND statusCategory != Done ORDER BY priority DESC`. LNG chỉ là ví dụ.
2. Đọc .agents/workflows/jira.md. Sau khi có commit gốc sạch, chạy lệnh dưới đây với key thật. Các thư mục cùng cấp phải cho phép ghi.
3. Mở mỗi worktree trong một phiên agent riêng. Điền tiêu chí tại .ai-local/task.md và dùng .agents/roles tương ứng. Chốt hợp đồng chung trước. Không giao backend và billing cùng lúc vì trùng phạm vi.
4. Reviewer đối chiếu SHA gốc trong task.md. Lệnh review chạy kiểm tra diff, ranh giới và unit test. Kiểm tra thêm file mới chưa stage, nghiệp vụ và tiêu chí Jira bằng tay. Dùng .agents/templates/handoff.md để bàn giao. Không tự gửi bình luận hoặc đổi trạng thái.
5. Sau khi kiểm tra và merge, dùng git worktree remove với đường dẫn đã kiểm tra. Lưu ghi chú cần giữ trước khi xóa.

```sh
ISSUE=LNG-42 python scripts/ai/agent.py plan frontend billing qa
git worktree list
python scripts/ai/agent.py review HEAD^
```

## Chi phí

Dùng bench cho đầu vào tĩnh. Không suy ra tổng chi phí từ kích thước packet. Để so sánh, chạy cùng ticket trên cùng revision, model và tiêu chí, cộng mọi lượt bao gồm retry rồi so kết quả test. Ghi số liệu thật từ runtime bằng python scripts/ai/usage.py ROLE MODEL INPUT OUTPUT. File .ai-local/usage.jsonl chỉ lưu vai trò, model, số token và lựa chọn xuất. Không tự đọc dữ liệu tài khoản.

Tùy chọn Langfuse cần pip install 'langfuse>=3,<5', đặt LANGFUSE_BASE_URL, LANGFUSE_PUBLIC_KEY và LANGFUSE_SECRET_KEY trong môi trường rồi thêm --langfuse. Chỉ bật khi được phép gửi số liệu. Dùng model nhỏ cho phân loại, model mạnh cho migration và review thanh toán nếu client hỗ trợ. Repo không tự thay đổi model.

## v6.14 · Working across machines

Use Python 3.11+ from the repository root. On Windows use py -3 if python is unavailable.

```sh
python scripts/ai/agent.py mcp codex local
python scripts/ai/agent.py bench backend
python scripts/ai/agent.py context backend
python scripts/ai/agent.py graph
python scripts/ai/agent.py handoff origin/main
python scripts/ai/test_agent.py
```

Choose local for repository work, jira for issue lookups, or full for all configured servers (default for compatibility). Regenerate and review the local client configuration before loading it. This does not disable globally installed servers.

ZIN_CONTEXT_TOKENS accepts 1–6000 per role. Start with 6000. Inspect stderr for omitted paths, especially instructions. Bench compares encoded input with all tracked app and package sources. Compare the same role at two commits using the same tokenizer. This excludes tool responses, chat and output. No model billing data is collected.

Graphify skips identical source snapshots. On changes it copies only modified files, removes deleted files and rebuilds the graph. Remove .ai-local/graph.sha256 to force refresh after a tool upgrade.

The main push workflow saves .ai-local/handoff.json as an artifact named for the commit. A fresh checkout can recreate it using HEAD^ as the default base. The report covers committed paths only. Check dirty files separately. Use .agents/templates/handoff.md for human notes and test evidence. Never transfer credentials or uncommitted source via the artifact.

Agent checks use a branch score starting at one plus conditions, loops, catch and case clauses. New or increased scores above 15 fail. Anonymous callbacks sharing a scope are grouped by maximum. Knip reports candidates for manual review. Confirm dynamic imports and framework entry points before deleting files.
