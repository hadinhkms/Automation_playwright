# Phase 1 — HAR Stand-In Fixture, Native Inspector Output Budget & Deep A11y Capture

> **Parent Plan:** [plan-overview.md](plan-overview.md) · **Status:** `DRAFT`  
> **Tác giả Nghiệp vụ:** @ba-agent · **Tác giả Kỹ thuật:** @tl-agent · **Research Gate:** R1 inline  
> **Cấp độ:** L2

---

## A. Nghiệp Vụ (BA — A/R; Tech Lead — C)

### A0. System Baseline
- **File bị ảnh hưởng:** `core/fixtures/mockSampleTest.js` (121 dòng), `core/deep-testing/ui-responsive-checks.js` (81 dòng), `core/deep-testing/index.js` (15 dòng), `dashboard/services/mobileInspectorService.js` (121 dòng), `dashboard/services/mobileRunnerService.js` (144 dòng), `dashboard/services/mobileInspectorCommands.js` (68 dòng).
- **Behavior hiện tại:** E2E hiện phụ thuộc trực tiếp môi trường `qc`/`stg` hoặc mock tay từng route; log lỗi từ ADB/Appium/WDIO dài bị cắt mất nguyên nhân cuối; `core/deep-testing/` chưa có helper chụp kết hợp trạng thái menu/dialog/tab kèm A11y snapshot.
- **Data flow hiện tại:** `Dashboard UI → mobileInspectorService / mobileRunnerService → ADB/Appium/WDIO child process → log/artifacts`.

### A1. Mục Tiêu & Phạm Vi Phase
- **In-Scope:** Thêm `harStandinFixture.js`, `processOutputBudget.js` (gắn vào dịch vụ mobile/inspector), `ui-state-a11y-capture.js` (xuất qua `core/deep-testing/index.js`) cùng bộ test đầy đủ.
- **Out-of-Scope:** Không sửa `agentService.js` (494 dòng legacy) hay `dashboardConfig.js` (543 dòng legacy).
- **UI:** no

### A2. Yêu Cầu & Quy Tắc Nghiệp Vụ Áp Dụng
- `REQ-01` (dẫn `IMP-1`): Cung cấp Playwright fixture `harStandinFixture.js` nạp file HAR cục bộ để chạy E2E không phụ thuộc server thật và cho phép assert request thực tế đã gọi.
- `REQ-02` (dẫn `IMP-2`): Chuẩn hóa `processOutputBudget.js` giữ phần đầu + 16 KiB cuối của stdout/stderr và xác minh tiến trình con dừng hẳn cho `mobileInspectorService` / `mobileRunnerService`.
- `REQ-03` (dẫn `IMP-3`): Bổ sung `ui-state-a11y-capture.js` vào `core/deep-testing/` để chụp đồng thời screenshot + A11y tree qua các trạng thái menu/dialog/tab.
- `BR-01`: `harStandinFixture` chỉ mở cổng loopback (`127.0.0.1:0`), tự động loại bỏ header nhạy cảm (`Authorization`, `Cookie`) nếu file HAR chưa redact, tự đóng sau test kể cả khi spec fail, và từ chối file HAR sai cấu trúc.
- `BR-02`: Khi tiến trình mobile/inspector in quá ngưỡng bộ đệm, `processOutputBudget` bắt buộc giữ `headBytes = 8192` + `tailBytes = 16384` (đồng bộ contract Hub Đợt 1) kèm marker số byte bị lược bỏ và an toàn UTF-8 đa byte.
- `BR-03`: `ui-state-a11y-capture` ghi nhận đầy đủ cả trạng thái thành công lẫn trigger bị disabled/timeout, không nuốt ngoại lệ.
- `BR-04`: Khi dừng session hoặc hết timeout, `mobileInspectorService` / `mobileRunnerService` phải xác minh tiến trình con đã thoát hẳn (không để lại tiến trình mồ côi).

### A3. User Flow & Nhánh Lỗi/Hủy
- Happy Path: `Spec dùng harStandinFixture chạy offline → thu cặp PNG + A11y → Dashboard mobile/inspector hiển thị đúng lỗi cuối khi run fail`.
- Error Path: HAR hỏng / tiến trình con treo quá timeout → trả lỗi có mã rõ ràng và dọn tiến trình/server sạch.

### A4. Trạng Thái Biên (EDGE-xx)
- `EDGE-01`: Stderr 2 MiB có 1 dòng cuối dài > 20 KiB → vẫn giữ đúng 16 KiB cuối của dòng đó.
- `EDGE-02`: Hai worker Playwright chạy song song cùng dùng `harStandinFixture` → mỗi worker nhận cổng ephemeral riêng, không đụng cổng.
- `EDGE-03`: File HAR có UTF-8 BOM ở đầu hoặc chứa header `Authorization`/`Cookie` chưa redact → parse chuẩn và tự redact trước khi phục vụ/ghi log.

### A5. Tiêu Chí Nghiệm Thu (AC-xx)
- `AC-01` (dẫn `BR-01`): Given 2 spec chạy song song với HAR mẫu (gồm UTF-8 BOM + header `Authorization`/`Cookie`) và 1 ca HAR hỏng When chạy `harStandinFixture.test.js` Then 2 worker không đụng cổng, header nhạy cảm bị redact, assert đúng request và HAR hỏng bị từ chối rõ lỗi.
- `AC-02` (dẫn `BR-02`): Given luồng stderr 2 MiB kết thúc bằng `APPIUM-FATAL` When đi qua `processOutputBudget` và `mobileRunnerService` Then output giữ nguyên `headBytes=8192` + `tailBytes=16384` chứa `APPIUM-FATAL` và báo rõ số byte đã cắt.
- `AC-03` (dẫn `BR-03`): Given trang fixture có tab/dialog và 1 nút disabled When chạy `ui-state-a11y-capture.test.js` Then xuất đủ cặp PNG + A11y JSON và ghi nhận rõ trạng thái nút disabled.
- `AC-04` (dẫn `BR-04`): Given tiến trình con giả lập treo vượt timeout hoặc bị yêu cầu stop When gọi cleanup của `mobileInspectorService` / `mobileRunnerService` Then tiến trình con kết thúc hẳn (không còn PID sống / không còn tiến trình mồ côi).

### A6. Kịch Bản Nghiệm Thu Nghiệp Vụ (UAT-xx)
- `UAT-01`:
  - **Mục tiêu nghiệp vụ:** QA chạy được bộ E2E không phụ thuộc `qc`/`stg` và đọc ngay nguyên nhân lỗi cuối khi Mobile Inspector gặp sự cố.
  - **Vai trò / Persona:** QA Automation Engineer.
  - **Dữ liệu tiền đề:** File HAR mẫu và mock process xả log dài.
  - **Các bước thao tác:** Chạy suite test `harStandinFixture`, `processOutputBudget` và `ui-state-a11y-capture`.
  - **Kết quả mong đợi:** 100% pass, không còn tiến trình mồ côi, lỗi crash hiện rõ ở cuối log.
  - **Truy vết:** `REQ-01`–`REQ-03`, `BR-01`–`BR-04`, phủ `AC-01`–`AC-04`.

---

## B. Kỹ Thuật (Tech Lead — A/R; BA — C)

### B1. Quyết Định Kỹ Thuật (TECH-xx)
- `TECH-01` (dẫn `REQ-01`, `IMP-1`): Tách `core/fixtures/harStandinFixture.js` dùng `node:http` thuần nhằm không thêm dependency mới và giữ `mockSampleTest.js` gọn nhẹ.
- `TECH-02` (dẫn `REQ-02`, `IMP-2`): Tách `dashboard/services/processOutputBudget.js` để `mobileInspectorService.js` (121 dòng) và `mobileRunnerService.js` (144 dòng) giữ dưới ngưỡng vàng 160 dòng.

### B2. Bản Đồ File & Ngân Sách Dòng (File Splitting Budget)
| Path | Loại File | Thao Tác | Trần Số Dòng | Dự Kiến |
|---|---|:---:|:---:|:---:|
| `core/fixtures/harStandinFixture.js` | Service | Tạo | 200 | 140 |
| `core/fixtures/harStandinFixture.test.js` | Test | Tạo | 800 | 160 |
| `core/fixtures/mockSampleTest.js` | Utils | Sửa | 150 | 126 |
| `dashboard/services/processOutputBudget.js` | Utils | Tạo | 150 | 90 |
| `dashboard/services/processOutputBudget.test.js` | Test | Tạo | 800 | 140 |
| `dashboard/services/mobileInspectorService.js` | Service | Sửa | 200 | 132 |
| `dashboard/services/mobileRunnerService.js` | Service | Sửa | 200 | 155 |
| `dashboard/services/mobileInspectorCommands.js` | Utils | Sửa | 150 | 76 |
| `core/deep-testing/ui-state-a11y-capture.js` | Utils | Tạo | 150 | 135 |
| `core/deep-testing/ui-state-a11y-capture.test.js` | Test | Tạo | 800 | 150 |
| `core/deep-testing/ui-responsive-checks.js` | Utils | Sửa | 150 | 90 |
| `core/deep-testing/index.js` | Utils | Sửa | 150 | 20 |

### B3. Contract & Schemas
- `createOutputBudget({ headBytes = 8192, tailBytes = 16384 })` → `{ push(chunk), finalize() -> { text, truncated, omittedBytes } }`.

### B4. Quản Lý Phụ Thuộc (Dependencies)
- Không có.

### B5. Yêu Cầu Phi Chức Năng (NFR)
- Bộ đệm output tiêu thụ RAM O(head + tail) cố định (~24 KiB/process), chống OOM khi tiến trình con spam log.

### B6. Rủi Ro Kỹ Thuật & Cách Chặn
- Rủi ro ký tự UTF-8 đa byte bị cắt giữa chừng ở ranh giới 16 KiB → dùng `Buffer.subarray` và decode an toàn có xử lý boundary UTF-8.

---

## C. Ma Trận Kiểm Thử (BA + Tech Lead; QA — C)

| AC ID | TC ID | Mức | Critical? | File Test Dự Kiến | Ca Biên / Ghi Chú |
|---|---|:---:|:---:|---|---|
| `AC-01` | `TC-01` | `integration` | Yes | `core/fixtures/harStandinFixture.test.js` | Collision + Rejection: 2 worker song song & HAR hỏng |
| `AC-02` | `TC-02` | `unit` | Yes | `dashboard/services/processOutputBudget.test.js` | Boundary: 2 MiB stderr + dòng cuối dài + UTF-8 |
| `AC-03` | `TC-03` | `integration` | Yes | `core/deep-testing/ui-state-a11y-capture.test.js` | Tab/dialog mở + trigger disabled |
| `AC-04` | `TC-04` | `integration` | Yes | `dashboard/services/processOutputBudget.test.js` | Timeout/stop cleanup: xác minh tiến trình con tắt hẳn, 0 orphan PID |

---

## D. Phạm Vi Dev Được Tự Quyết (Local Decisions)
- Cách cài đặt ring-buffer trong `processOutputBudget.js` và tên helper trích xuất URL trong `harStandinFixture.js`.

---

## E. Câu Hỏi Mở & Giả Định (Open Questions)
- 0 câu hỏi chặn (zero blocking).

---

## F. Tiêu Chí Ra Phase (Exit Criteria)
- [ ] `TC-01`–`TC-03` và unit test liên quan đều PASS.
- [ ] `UAT-01` đạt `UAT ACCEPTED`.
- [ ] Mọi file mới/sửa đạt chuẩn số dòng `quality-policy.json`.

---

## H. Nhật Ký Thay Đổi Kế Hoạch (Plan Deviation Requests - PDR)
| PDR ID | Loại | Nội Dung Plan Gốc | Đề Xuất Thực Tế | Ảnh Hưởng | Trạng Thái |
|---|:---:|---|---|---|:---:|

---

## I. Bằng Chứng Thực Nghiệm (Evidence Block)
_(Điền khi thực thi hoàn tất)_
