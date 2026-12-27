# Project Agent Guidelines & Master Process Reference

> **Hiến Pháp Dự Án**: Dự án này tuân thủ nghiêm ngặt Quy trình Phát triển Phần mềm Chuẩn & Hệ thống Trí tuệ Tự học (Project Intelligence Layer) được định nghĩa tại **Master Process Hub**.

---

## 1. Tham Chiếu Quy Trình Chuẩn (Master Process References)

Mọi yêu cầu phát triển phần mềm, thay đổi UI/UX hoặc cải tiến kỹ thuật trong toàn bộ dự án BẮT BUỘC phải tuân thủ tài liệu quy trình chuẩn tại **Master Hub** (tra cứu qua liên kết cục bộ [.master_process/](file:///.master_process/) hoặc trực tiếp tại [D:\_Master_Process](file:///D:/_Master_Process)):

* 📘 **Quy trình tổng thể & 4 Quality Gates:**  
  [.master_process/00_CORE_PROCESS_GUIDE.md](file:///.master_process/00_CORE_PROCESS_GUIDE.md) (hoặc [D:\_Master_Process\00_CORE_PROCESS_GUIDE.md](file:///D:/_Master_Process/00_CORE_PROCESS_GUIDE.md))
* 📜 **Quy trình chi tiết 5 giai đoạn (A -> E):**  
  [.master_process/SOFTWARE_DELIVERY_PROCESS_MASTER.md](file:///.master_process/SOFTWARE_DELIVERY_PROCESS_MASTER.md) (hoặc [D:\_Master_Process\SOFTWARE_DELIVERY_PROCESS_MASTER.md](file:///D:/_Master_Process/SOFTWARE_DELIVERY_PROCESS_MASTER.md))
* 🛡️ **Hệ thống Kiểm soát Cổng Nghiệm thu (Acceptance Gates v1.0):**  
  [.master_process/03_ACCEPTANCE_GATES.md](file:///.master_process/03_ACCEPTANCE_GATES.md) (hoặc [D:\_Master_Process\03_ACCEPTANCE_GATES.md](file:///D:/_Master_Process/03_ACCEPTANCE_GATES.md))
* ⚡ **Kiến trúc Kiểm soát Quota & Tối ưu Token v1.0:**  
  [.master_process/01_TOKEN_OPTIMIZATION_AND_KNOWLEDGE_SCALING.md](file:///.master_process/01_TOKEN_OPTIMIZATION_AND_KNOWLEDGE_SCALING.md) (hoặc [D:\_Master_Process\01_TOKEN_OPTIMIZATION_AND_KNOWLEDGE_SCALING.md](file:///D:/_Master_Process/01_TOKEN_OPTIMIZATION_AND_KNOWLEDGE_SCALING.md))
* 🧠 **Nguyên lý Tự học & Quản trị Tri thức (Gate 0.5):**  
  [.master_process/project_intelligence_layer_10_of_10.md](file:///.master_process/project_intelligence_layer_10_of_10.md) (hoặc [D:\_Master_Process\project_intelligence_layer_10_of_10.md](file:///D:/_Master_Process/project_intelligence_layer_10_of_10.md))
* 🎯 **Kho Master Prompts cho từng Role:**  
  [.master_process/prompts/](file:///.master_process/prompts/) (hoặc [D:\_Master_Process\prompts](file:///D:/_Master_Process/prompts))

| Nhiệm Vụ | Tài Liệu & Prompt Tham Chiếu |
|---|---|
| Thực thi Plan | [Execute Plan prompt]($MASTER_PROCESS_HUB/prompts/12_Execute_Implementation_Plan.prompt.md) |
| Code / Dev | Prompt B ([05_B_Dev_Implementation]($MASTER_PROCESS_HUB/prompts/05_B_Dev_Implementation.prompt.md)) & [Modular Guide]($MASTER_PROCESS_HUB/02_MODULAR_ARCHITECTURE_AND_EXTENSIBILITY_GUIDE.md) |
| Code Review | Prompt C ([06_C_Code_Review_Gate3]($MASTER_PROCESS_HUB/prompts/06_C_Code_Review_Gate3.prompt.md)) |
| QA Verification | Prompt D ([07_D_QA_Verification_Gate4]($MASTER_PROCESS_HUB/prompts/07_D_QA_Verification_Gate4.prompt.md)), skills [qa-logic-gaps](.agents/skills/qa-logic-gaps/SKILL.md), [qa-api-testing](.agents/skills/qa-api-testing/SKILL.md), [qa-system-testing](.agents/skills/qa-system-testing/SKILL.md), [qa-ui-review](.agents/skills/qa-ui-review/SKILL.md) |
| **Đóng phase / nghiệm thu** | [Acceptance Gates]($MASTER_PROCESS_HUB/03_ACCEPTANCE_GATES.md): contract AC/TC, ma trận scenarios, receipts JUnit và review độc lập |
| Curate knowledge | Prompt [11_Knowledge_Curator_Gate0_5]($MASTER_PROCESS_HUB/prompts/11_Knowledge_Curator_Gate0_5.prompt.md) & [Knowledge Guide]($MASTER_PROCESS_HUB/01_TOKEN_OPTIMIZATION_AND_KNOWLEDGE_SCALING.md) |

### Tối Ưu Tốc Độ & Tiết Kiệm Token (Speed & Token-Saving Policy)
- **Tra cứu JIT 2 tầng (Tiered JIT):** Luôn tra cứu Bản đồ tri thức nhanh [.ai/knowledge/manifest.json](file:///.ai/knowledge/manifest.json) (< 400 tokens) trước, CHỈ NẠP đúng 1-2 file `.md` liên quan trực tiếp đến task.
- **Tác vụ nhỏ/vừa (L1/L2):** Dùng ngay file gộp siêu tốc [.master_process/prompts/00_Fast_Track_L1_L2.prompt.md](file:///.master_process/prompts/00_Fast_Track_L1_L2.prompt.md) để giải quyết trọn vẹn cả 5 vai trò trong 1 lượt prompt duy nhất, tiết kiệm 80% token.
- **Tác vụ lớn (L3/L4):** Thực hiện tuần tự qua các file prompt con tương ứng (A1 -> A2 -> A3 -> B -> C -> D -> E).
- **Nguyên tắc phản hồi:** Trả lời trực diện, súc tích, đi thẳng vào bảng ma trận, code diff và checklist kiểm thử; KHÔNG chào hỏi xã giao, KHÔNG lặp lại toàn bộ đề bài, KHÔNG giải thích triết lý lan man.

---

## 2. Hệ Thống Trí Nhớ & Tri Thức Riêng Của Dự Án (.ai/)

Mọi tri thức tự học, quyết định kỹ thuật, quy tắc bất biến của riêng dự án này được lưu trữ và tra cứu tại thư mục `.ai/` cục bộ:

### A. Tri thức Kỹ thuật & Kiểm thử (Engineering & QA)
* Bản đồ tri thức nhanh (L0 Manifest Router): [.ai/knowledge/manifest.json](file:///.ai/knowledge/manifest.json)
* Hồ sơ kỹ thuật & Lệnh chạy: [.ai/knowledge/engineering/project-profile.md](file:///.ai/knowledge/engineering/project-profile.md)
* Tiêu chuẩn viết code & Rào chắn: [.ai/knowledge/engineering/coding-conventions.md](file:///.ai/knowledge/engineering/coding-conventions.md)
* Quy chuẩn kịch bản kiểm thử: [.ai/knowledge/qa/test-conventions.md](file:///.ai/knowledge/qa/test-conventions.md)
* Điểm nóng hồi quy & Cạm bẫy: [.ai/knowledge/qa/regression-hotspots.md](file:///.ai/knowledge/qa/regression-hotspots.md)

### B. Vùng Tự Học & Quản Trị Tri Thức (Self-Learning & Archiving Loop)
* Sau mỗi feature, bugfix hoặc review, mọi quan sát và bài học mới phải được trích xuất vào:  
  👉 [.ai/learning/candidates.md](file:///.ai/learning/candidates.md) (Giới hạn trần < 50 dòng)
* Định kỳ chạy **Knowledge Curator (Gate 0.5)** qua [.master_process/prompts/11_Knowledge_Curator_Gate0_5.prompt.md](file:///.master_process/prompts/11_Knowledge_Curator_Gate0_5.prompt.md) để thăng cấp candidate thành tiêu chuẩn dự án.
* Công cụ tự động hóa đo lường & lưu trữ lạnh: `powershell -ExecutionPolicy Bypass -File ".master_process/scripts/optimize-knowledge.ps1"`
* Kho lưu trữ lạnh (L2 Cold Archive): [.ai/learning/archive/](file:///.ai/learning/archive/) (0 token trong context hàng ngày)

---

## 3. Chỉ Dẫn Chuyên Sâu Từng Module (Subsystem Guidelines)

### Định tuyến yêu cầu "test" (áp dụng cho Claude, Codex, Gemini và mọi agent)
User có 2 kiểu test. Xác định kiểu trước khi làm:

| User nói | Nghĩa | Làm gì |
|---|---|---|
| "test / testing cho dashboard", "test dashboard" | Test **Dashboard Web Studio** (`dashboard/`, công cụ nội bộ của repo), **không** phải màn hình dashboard của sản phẩm | Theo mục B: `ai/dashboard/DASHBOARD_AI_PROMPT.md` (mục "Mandatory Senior QA protocol"), `ai/dashboard/AI_LESSONS.md`, skill `dashboard-maintainer`. Chạy những gì repo có: unit test `npm run test:dashboard:unit` (`node --test dashboard` hỏng trên Node >= 22: không nhận thư mục), `npm run test:dashboard:api` khi có `tests/dashboard-api/`, `npm run test:dashboard:regression` khi có `playwright.dashboard.config.js`, `node scripts/verify-dashboard-features.js` (đủ 5 mảnh của mỗi view). Rồi mở dashboard (`npm run dashboard:start`) và **chạy lại từng tính năng của repo qua giao diện** (Run Test, BDD Studio, Page Manager, Test Suites, các view QA/Master Process…): liệt kê view theo `dashboard/public/js/main.js`, mỗi view thao tác happy path + lỗi/rỗng, đối chiếu kết quả với lệnh CLI tương ứng (`npm run …` / `node tools/qa …`), xem console trình duyệt và log server. Báo cáo theo từng tính năng: PASS / FAIL (UI lỗi trong khi CLI chạy được) / BLOCKED, kèm bằng chứng. |
| "test / testing cho ticket", "test ticket JS-xxxx / KAN-xxx", "test chuyên sâu task …" | Test **sản phẩm** theo một Jira issue / REQ | Skill `qa-test-execution` (lấy theo Live Skill Discovery bên dưới), thêm `qa-system-testing`, `qa-api-testing`, `qa-ui-review`, `qa-tracking-analytics` khi phạm vi cần |
| Màn hình dashboard nằm trong sản phẩm (VD dashboard của provider) | Test sản phẩm | Xử lý như test ticket |
| Không rõ là kiểu nào | | Hỏi lại đúng một câu trước khi làm |

### A. Playwright Automation & QA Testing Skills
Khi làm việc với các file Playwright test, Page Objects, fixtures, `requirements/`, `test-cases/`:
- Đọc và tuân thủ tuyệt đối [ai/shared/AI_PROMPTS.md](file:///ai/shared/AI_PROMPTS.md) và [ai/shared/TEST_AUTOMATION_LESSONS.md](file:///ai/shared/TEST_AUTOMATION_LESSONS.md).
- **Nguồn skill & Live Skill Discovery (áp dụng cho Claude, Codex, Gemini và mọi agent đọc file này):** skill QA chuẩn nằm ở repo `hadinhkms/Support_doc_n_TestCase`, nhánh `main`, thư mục `.agents/skills/` (clone cục bộ: `D:/_QA_Test_Automation`). Chỉ dùng bản **đã commit và push**; không đọc working tree đang sửa dở. Lấy skill theo thứ tự, dừng ở mức đầu tiên làm được:
  1. **Clone cục bộ, nhánh `origin/main`** (chạy được lệnh git): `git -C D:/_QA_Test_Automation fetch origin main` (lỗi mạng thì bỏ qua, dùng `origin/main` đang có); liệt kê skill `git -C D:/_QA_Test_Automation ls-tree -d --name-only origin/main .agents/skills/`; đọc `git -C D:/_QA_Test_Automation show "origin/main:./.agents/skills/<skill>/SKILL.md"` (giữ `./` và dấu nháy để chạy được cả PowerShell lẫn Git Bash); file phụ `git -C D:/_QA_Test_Automation ls-tree -r --name-only origin/main .agents/skills/<skill>/` rồi `git -C D:/_QA_Test_Automation show "origin/main:./<đường dẫn>"` từng file cần.
  2. **GitHub** (không có clone, có mạng): `https://raw.githubusercontent.com/hadinhkms/Support_doc_n_TestCase/main/.agents/skills/<skill>/SKILL.md` (repo public, không cần token); danh sách skill xem tại `https://github.com/hadinhkms/Support_doc_n_TestCase/tree/main/.agents/skills`.
  3. **Bản cục bộ** `.agents/skills/` của repo này và danh sách bên dưới (CI, offline, hoặc agent không chạy được lệnh/mạng).
  - Chọn skill theo `name` + `description` trong front-matter của từng `SKILL.md`, kể cả skill mới chưa có trong danh sách bên dưới. Dòng "Live Source" trong `SKILL.md` được hiểu theo đúng thứ tự trên.
  - Ghi rõ đã dùng mức nào (và commit hash `git -C D:/_QA_Test_Automation rev-parse --short origin/main` nếu mức 1) khi kết quả dùng cho release/sign-off.
- Sử dụng bộ skills chuyên sâu trong `.agents/skills/` (đồng bộ từ `D:\_QA_Test_Automation`):
  * Viết/sửa Playwright test script (POM/BDD): [.agents/skills/playwright_test/SKILL.md](file:///.agents/skills/playwright_test/SKILL.md)
  * Rà soát Logic Gaps, độ phủ `REQ -> AC -> TC -> Spec` & Selective Learning: [.agents/skills/qa-logic-gaps/SKILL.md](file:///.agents/skills/qa-logic-gaps/SKILL.md)
  * Thiết kế & viết Deep API Testing (OWASP API Top 10, BVA, Race Condition): [.agents/skills/qa-api-testing/SKILL.md](file:///.agents/skills/qa-api-testing/SKILL.md)
  * Phân tích PRD/SRS, thiết kế Test Matrix đa tầng & E2E Multi-portal: [.agents/skills/qa-system-testing/SKILL.md](file:///.agents/skills/qa-system-testing/SKILL.md)
  * Audit UI/UX, Responsive, Accessibility & Visual Evidence: [.agents/skills/qa-ui-review/SKILL.md](file:///.agents/skills/qa-ui-review/SKILL.md)
  * Review tracking analytics Mixpanel (event cần bắn, checklist `TR-xx`, report khai thác được; helper `core/deep-testing/mixpanel-capture.js`): [.agents/skills/qa-tracking-analytics/SKILL.md](file:///.agents/skills/qa-tracking-analytics/SKILL.md)
  * Contract testing producer/consumer (schema evolution, async delivery, idempotency, eventual consistency): [.agents/skills/qa-contract-testing/SKILL.md](file:///.agents/skills/qa-contract-testing/SKILL.md)
  * Test chuyên sâu / test lại / regression theo checklist test case (mark PASS/FAIL/BLOCKED kèm bằng chứng, bổ sung TC còn thiếu rồi chạy luôn): [.agents/skills/qa-test-execution/SKILL.md](file:///.agents/skills/qa-test-execution/SKILL.md)
- Không load tài liệu Dashboard trừ khi task chỉnh sửa hoặc test `dashboard/`.
- **Kiểm tra bắt buộc trước khi bàn giao / commit:** Chạy `npm run check:framework` và `npm run check:limits:strict` (hoặc `npm run mp:audit:changed`) để đảm bảo 100% file mới/đã sửa không lố trần dòng code và không thêm logic vào vùng vàng `>= 80%` (Spec `< 640/800`, Page Object/Fixture/Module `< 200/250`, Service `< 160/200`, Utils `< 120/150`).

### B. Dashboard Web Studio
Khi làm việc với Dashboard (`dashboard/`):
- Đọc và tuân thủ [ai/dashboard/DASHBOARD_AI_PROMPT.md](file:///ai/dashboard/DASHBOARD_AI_PROMPT.md) và [ai/dashboard/AI_LESSONS.md](file:///ai/dashboard/AI_LESSONS.md).
- Nếu hỗ trợ skill cục bộ, dùng `.agents/skills/dashboard-maintainer/SKILL.md`.
- Giữ nguyên kiến trúc Vanilla HTML/CSS/JS, tái sử dụng các primitives, layout tokens, panels và code editor có sẵn.
- **Bảo mật (Q4): mở Dashboard trên một repo = tin tưởng chạy test của repo đó.** `GET /api/config` chạy `playwright test --list`, và `--list` nạp + thực thi mã cấp cao nhất của MỌI file spec và của `playwright.config.*` (specProjects lấy từ đây; có cache theo mtime, TTL 10 phút, timeout 20 s: `DASHBOARD_SPEC_LIST_TIMEOUT_MS`, `DASHBOARD_SPEC_LIST_TTL_MS`). Vì vậy không mở dashboard trên repo/nhánh chưa tin cậy (vừa clone, PR từ bên ngoài) — mã spec chạy ngay khi trang tải, không cần bấm Run.
- **Che bí mật trong log trực tiếp (Z-2):** log của run (`/api/state`, SSE, Mobile) được che theo dòng bằng `secretMask` (mẫu: URL userinfo, Bearer/Basic, key=value, token GitHub/Slack, JWT, header cookie/authorization, webhook Discord; giá trị: biến môi trường tên TOKEN|SECRET|KEY|PASSWORD|WEBHOOK ≥ 8 ký tự và registrationBearerToken). Giới hạn: bí mật bị ghi thành nhiều lần cách nhau > 200 ms mà không xuống dòng, hoặc vắt qua mốc 8 KB của một dòng chưa kết thúc, có thể không được che; chuỗi liền không khoảng trắng > 16 KB bị thay bằng `***(N ký tự)`. Văn bản dài hơn 16 KB được cắt tại khoảng trắng thành các đoạn rồi che từng đoạn: một bí mật nằm vắt qua mốc cắt 16 KB có thể bị tách đôi và không được che (N-3). Log Appium ghi ra file `test-results/appium/inspector.log` CHƯA được che (nợ kỹ thuật).
- API ghi (`POST/PUT/PATCH/DELETE /api/*`) bắt buộc `Content-Type: application/json` (server trả 415) và Host/Origin phải là localhost đúng port (403). Shim `js/core/jsonFetchDefault.js` tự gắn header cho `fetch(url, {method, body: string|undefined})`; KHÔNG xử lý `fetch(new Request(...))` và body `URLSearchParams` — tự đặt header + `JSON.stringify` khi dùng hai kiểu đó.

---

## 4. Senior QA Verification Gate (Gate 4 Bắt Buộc & Acceptance Gates)

Sau mỗi lần hiện thực hóa mã nguồn, đóng vai trò **Senior QA Engineer với hơn 10 năm kinh nghiệm** trước khi báo cáo hoàn tất:
- **Nguyên tắc đóng Phase:** Hoàn tất sửa các lỗi đã báo KHÔNG đồng nghĩa hoàn tất phase. Sau mỗi đợt sửa, phải đối chiếu lại toàn bộ điều kiện ra phase trong plan và contract. Chỉ đóng phase khi mọi điều kiện bắt buộc đều có bằng chứng đạt và kiểm định qua `master.ps1 gate`.
- **Ma trận Scenarios Bắt Buộc:** Kiểm tra đầy đủ các scenario áp dụng trong [config/gate-scenarios.json](file:///.master_process/config/gate-scenarios.json):
  * `async_state` (`ASYNC-01..05`): edit while save pending, session/entity switch, late response, save failure retry.
  * `ownership_lifecycle` (`OWN-01..05`): registration identity, stale disposer safe, double dispose, 20-roundtrip mount-unmount without multiplying listeners, completion after dispose.
  * `router_ui` (`UI-01..05`): independent DOM inventory parity, panel visibility/focus, rapid A-B-A navigation, dirty guard.
  * `lifecycle_integration` (`LIFE-01`): module exercise qua public API/UI thực tế, không dùng in-memory/unit tests thay integration/E2E.
- **Quy trình Kiểm định Cổng Tự Động:**
  * Xuất JUnit test report với test ID ổn định dạng `classname.name`.
  * Chạy runner lấy receipt: `python .master_process/scripts/record-gate-run.py`.
  * Kiểm định cổng bằng `master.ps1 gate` hoặc `.master_process/scripts/check-gate.ps1`.
  * Rerun độc lập các critical test cases trên cùng commit SHA.
- **Kiểm thử đa chiều:** Áp dụng risk-based testing (BVA, fault injection, edge cases). Đối với UI, kiểm tra 1920x1080, 1440x900, 1280px, 390x844 trên cả Light/Dark mode.
- **Rà soát Console & Rendered DOM:** Quét UI đã render để loại bỏ ghi chú debug, lỗi thô, `undefined`, `null`, TODOs và comment mã nguồn thừa thãi. Zero unexpected console errors/warnings.
