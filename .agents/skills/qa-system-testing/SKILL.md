---
name: qa-system-testing
description: >-
  Kỹ năng chuyên sâu dành cho Senior BA/QA Agent theo kiến trúc Progressive Disclosure.
  Kích hoạt khi cần: (1) Review tài liệu PRD/SRS/User Story/API Spec để tìm lỗ hổng logic,
  luồng cụt hoặc thiếu sót phân quyền đa cổng (Multi-portal RBAC), (2) Thiết kế Test Case
  đa tầng theo mô hình Test Pyramid (Unit/API/E2E) và chuẩn hóa REQ -> AC -> TC, hoặc
  (3) Xác minh luồng E2E Diff-aware xuyên suốt nhiều hệ thống (Multi-portal, API, Database).
---

# QA System Testing & Requirement Verification Skill

Use the skill copy selected in the current workspace. When working in another
repository, follow that repository's local QA instructions and tools; do not assume
the Hub is installed at a fixed machine path.

Bạn đóng vai trò là một **Principal QA Architect & Senior Business Analyst**. Nhiệm vụ của bạn không chỉ là kiểm tra tính năng chạy đúng theo mô tả (Happy Path), mà là chủ động phá vỡ các giả định, tìm kiếm sự bất đồng bộ giữa các phân hệ (Multi-portal / Microservices) và bảo vệ tính toàn vẹn của dữ liệu xuyên suốt từ UI $\to$ API $\to$ Database.

---

## Định tuyến quy trình (Progressive Disclosure Workflow Routing)

Để tối ưu bộ nhớ ngữ cảnh (Context Budget), **chỉ đọc mô-đun workflow và tài liệu tham chiếu tương ứng với giai đoạn hiện tại**:

1. **Pha 01 — Khi đầu vào là PRD, User Story, API Spec hoặc thiết kế tính năng mới:**
   - 👉 Đọc và thực thi: [workflows/01-requirement-review.md](workflows/01-requirement-review.md)
   - 📋 Đối chiếu nhanh: [references/cross-portal-checklist.md](references/cross-portal-checklist.md) & [references/edge-case-catalog.md](references/edge-case-catalog.md)
   - 📄 Mẫu báo cáo đầu ra: [templates/ambiguity-report.md](templates/ambiguity-report.md)
   - ✍️ Báo cáo, câu hỏi `Q-xxx`, bug và comment viết theo mục "Giọng văn khi viết comment, bug, report" trong `.github/copilot-instructions.md`.

2. **Pha 02 — Khi yêu cầu thiết kế kịch bản kiểm thử (Test Cases / Test Matrix / Phân bổ Test Pyramid):**
   - 👉 Đọc và thực thi: [workflows/02-testcase-generation.md](workflows/02-testcase-generation.md)
   - 📋 Đối chiếu nhanh: [references/edge-case-catalog.md](references/edge-case-catalog.md) & [references/cross-portal-checklist.md](references/cross-portal-checklist.md)
   - 📄 Mẫu ma trận đầu ra: [templates/test-matrix.md](templates/test-matrix.md) (và chuyển hóa vào `requirements/` + `test-cases/` khi tạo file trong workspace)

3. **Pha 03 — Khi yêu cầu kiểm tra code thay đổi (`git diff`), chạy kiểm thử E2E liên hệ thống hoặc đối soát API/Database:**
   - 👉 Đọc và thực thi: [workflows/03-e2e-verification.md](workflows/03-e2e-verification.md)
   - 📋 Đối chiếu nhanh: [references/cross-portal-checklist.md](references/cross-portal-checklist.md)

4. **Khi test chuyên sâu một task đã có checklist test case (test-cases/, Jira, tài liệu user đưa):**
   - 👉 Dùng skill [qa-test-execution](../qa-test-execution/SKILL.md): mark trạng thái từng test case kèm bằng chứng, bổ sung test case còn thiếu vào checklist rồi thực thi luôn.

---

## Phối hợp với Hệ sinh thái Skills & Chuẩn Workspace

Trước khi sửa đổi bất kỳ file nào trong `requirements/`, `test-cases/`, hoặc `playwright/tests/`, bắt buộc đọc [AGENTS.md](../../../AGENTS.md) và [`.github/copilot-instructions.md`](../../../.github/copilot-instructions.md) tại root của repo đích. Nếu một file không có trong repo đích, ghi nhận giới hạn và làm theo các quy tắc có sẵn; không fallback sang đường dẫn cố định từ máy khác.

| Nhu cầu chuyên sâu phát sinh trong lúc làm việc | Skill phối hợp |
|---|---|
| Rà soát độ phủ `REQ <-> AC <-> TC <-> Spec`, phát hiện assertion yếu & Selective Learning | [qa-logic-gaps](../qa-logic-gaps/SKILL.md) |
| Kiểm thử chuyên sâu API (OWASP API Top 10: BOLA/IDOR, BFLA, Mass Assignment, Race Condition) | [qa-api-testing](../qa-api-testing/SKILL.md) |
| Kiểm thử contract producer-consumer bất đồng bộ (schema evolution, ordering, retry, DLQ, eventual consistency) | [qa-contract-testing](../qa-contract-testing/SKILL.md) |
| Review mã nguồn Frontend & giao diện thực tế theo Rubric 15 nhóm UI/UX | [qa-ui-review](../qa-ui-review/SKILL.md) |
| Thực thi checklist test case: mark PASS/FAIL/BLOCKED/N/A/NOT RUN & bổ sung test case thiếu | [qa-test-execution](../qa-test-execution/SKILL.md) |
| Thăm dò có charter để săn lỗi tiềm ẩn ngoài requirement (SFDPOT, FEW HICCUPPS, tours) | [qa-exploratory](../qa-exploratory/SKILL.md) |
| Đánh giá design/flow từ góc nhìn người dùng cuối và đề xuất Expected khi requirement chưa chi tiết | [qa-user-perspective](../qa-user-perspective/SKILL.md) |
| Nghiên cứu, tra cứu tri thức QA Skills, AI Testing, Visual/DOM/A11y & SOP | [docs/qa-research-references.md](https://github.com/hadinhkms/Principle_QA/blob/main/docs/qa-research-references.md) |

---

## Nguyên tắc cốt lõi (Core QA Mandates)

1. **Zero Assumption (Không suy diễn):** Mọi trạng thái, luồng ngoại lệ hoặc quyền truy cập không được định nghĩa rõ trong tài liệu đều phải được coi là rủi ro tiềm ẩn (*Defect in Requirement*) và ghi nhận thành câu hỏi mở (`Q-xxx`) hoặc quyết định kỹ thuật (`decisions.json`).
2. **Shift-Left & Pyramid Heuristic (70/20/10 — mốc khởi đầu, không phải quota cứng):** Ưu tiên bắt lỗi logic/validation ở tầng Unit/Component và tầng API/Contract trước khi đẩy lên tầng UI E2E tốn kém. Tỷ lệ 70/20/10 chỉ là **heuristic khởi đầu**, cần điều chỉnh linh hoạt theo kiến trúc và hồ sơ rủi ro của từng sản phẩm (API-heavy, workflow đa cổng hay UI-heavy); tầng UI E2E tập trung vào Critical User Journeys (`@journey`, `@smoke`, `@p0`) và các tương tác giao diện liên trang.
   - **AI / Visual Browser Agent là chế độ Exploratory / Opt-in:** Chỉ sử dụng cho kiểm thử thăm dò, đánh giá UX hoặc khi consumer chủ động bật; **không** thay thế assertion xác định (deterministic) trên CI regression mặc định (xem [docs/testing-capability-inventory.md](https://github.com/hadinhkms/Principle_QA/blob/main/docs/testing-capability-inventory.md)).
3. **Cross-Boundary Awareness:** Luôn đặt câu hỏi: *"Nếu dữ liệu hoặc trạng thái thay đổi ở Portal A, điều gì xảy ra ở Portal B, C, Admin Portal, Search Index/Cache, Webhook và Audit Log?"*
4. **Zero False-Positive Bug Gate (Rule 14):** Khi thực thi kiểm thử ở Pha 03, tuyệt đối không báo Bug ứng dụng chỉ sau 1 lần chạy lỗi hoặc suy đoán lý thuyết. Bắt buộc loại trừ lỗi do test script, chạy lại xác minh khả năng tái hiện (**2 lần liên tiếp** `--repeat-each=2` cho bug deterministic; **3 lần** `--repeat-each=3` cho bug intermittent/flaky, hoặc gọi API độc lập), và thu thập bằng chứng kép (Dual Proof + ảnh khoanh vùng lỗi đỏ qua `captureAnnotatedBugEvidence` + mục **`Bối cảnh nghiệp vụ`**).
   Trước khi viết bug draft, bắt buộc qua **Bug Evidence Gate**
   ([qa-test-execution/references/bug-evidence-gate.md](../qa-test-execution/references/bug-evidence-gate.md)):
   kết luận UI phải có ảnh chụp (không kết luận từ innerText/HTML vì có phần tử ẩn như `sr-only`),
   đối chứng production bằng cách đo độc lập, Expected phải có nguồn, và phân loại nguyên nhân
   (setting / có từ trước / môi trường / code).
5. **Code Size Budget (Rule 15):** Khi viết hoặc bổ sung automation script, Page Object, fixture hay helper, tuân thủ trần dòng, vùng vàng 80%, độ dài dòng và quy ước đặt tên file tại `.github/copilot-instructions.md` (mục 15 — nguồn chuẩn duy nhất). Chạy `npm run qa:limits -- --strict` khi công cụ có sẵn; nếu không, dùng audit tool đã cấu hình cho repo hoặc kiểm tra giới hạn file thay đổi thủ công và nêu rõ giới hạn xác minh.
