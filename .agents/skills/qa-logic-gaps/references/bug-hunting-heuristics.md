# Danh mục Heuristics Săn lỗi Nghiệp vụ & UI/UX (Bug Hunting Heuristics)

Hướng dẫn áp dụng ở tầng spec cho skill `qa-logic-gaps`: mỗi mục ánh xạ heuristic sang helper và
rule tĩnh (`<!-- staticRule: ... | coverage: ... -->`). `tools/qa/lib/learner.js` **không** đọc file
này; file dùng tiền tố `[SDH-xx]` (*Spec Defect Heuristic*) để tách bạch hoàn toàn với mã chuẩn
`[DH-xx]` trong [defect-heuristics-catalog.md](defect-heuristics-catalog.md). Khi trích dẫn finding,
dùng cột "Mã chuẩn để trích dẫn" dưới đây.

| Mục trong file này | Chủ đề | Mã chuẩn để trích dẫn |
|---|---|---|
| SDH-01 | Idempotency & double-submit | `DH-01` |
| SDH-02 | BVA, khoảng trắng, Unicode | `DH-03` (khoảng trắng), `DH-04` (biên số học) |
| SDH-03 | Bền vững sau reload | `DH-11` |
| SDH-04 | UI geometry & a11y | Chưa có mã chuẩn — trích dẫn helper + capability `ui-geometry`/`a11y` |
| SDH-05 | XSS & injection sinks | `DH-05` |
| SDH-06 | Lỗi ngầm console/pageerror/5xx | Chưa có mã chuẩn — trích dẫn `runtimeTrap` |

Category của mục SDH-04 dưới đây là `Resilience & Recovery` chỉ vì enum catalog hiện chưa có nhóm UI;
đừng suy ra rằng lỗi hình học là lỗi phục hồi.

---

### [SDH-01] Chống gửi trùng và thao tác lặp (Idempotency & Double-Submit)
<!-- staticRule: missing-idempotency-guard | coverage: partial -->
- **Category**: State & Concurrency
- **Trigger**: Màn hình có nút hành động tạo mới, thanh toán, gửi biểu mẫu hoặc cập nhật trạng thái (`POST`/`PUT`/`PATCH`/`DELETE`).
- **Failure Mode**: Nhấn đúp chuột liên tiếp (< 50ms) hoặc mạng chậm khiến client phát sinh nhiều request trùng lặp, tạo bản ghi nhân bản hoặc trừ tiền hai lần.
- **Actionable Check**: Khai báo `- **Capabilities**: idempotency` trong Test Case và dùng `await expectIdempotentSubmit(page, trigger, urlPattern)` từ `support/deep-guards.ts`.

### [SDH-02] Giá trị biên, chuỗi cực đại và định dạng dị biệt (BVA & Unicode Overflow)
<!-- staticRule: none | coverage: semantic -->
- **Category**: Data & BVA
- **Trigger**: Trường nhập số lượng, tiền tệ, ngày tháng hoặc chuỗi văn bản có giới hạn độ dài.
- **Failure Mode**: Bỏ sót biên `min - 1`, `max + 1`, chuỗi toàn khoảng trắng, số âm, hoặc chuỗi Unicode tổ hợp/Zero-Width/RTL (`UNICODE_OVERFLOW_PAYLOADS`) gây lỗi 500 hoặc tràn cột DB.
- **Actionable Check**: Khai báo `- **Capabilities**: boundary` và dùng `await expectBoundaryRejected(page, trigger, errorLocator, { forbidMutationRequest: true })` từ `support/deep-guards.ts`.

### [SDH-03] Bền vững trạng thái sau khi tải lại trang (State Persistence After Reload)
<!-- staticRule: none | coverage: semantic -->
- **Category**: State & Concurrency
- **Trigger**: Thao tác cập nhật dữ liệu hiển thị ngay trên giao diện (Optimistic UI) hoặc lưu cấu hình người dùng.
- **Failure Mode**: Giao diện chỉ cập nhật tạm trong bộ nhớ Redux/React state mà chưa thực sự ghi xuống backend; sau khi `page.reload()` dữ liệu quay về giá trị cũ.
- **Actionable Check**: Khai báo `- **Capabilities**: persistence` và dùng `await expectStatePersistence(page, assertFn)` từ `support/deep-guards.ts`.

### [SDH-04] Đứt gãy bố cục hình học, che khuất tâm điểm và thiếu tên tiếp cận (UI Geometry & A11y)
<!-- staticRule: missing-ui-coverage | coverage: partial -->
- **Category**: Resilience & Recovery
- **Trigger**: Màn hình giao diện người dùng (`UI coverage: Required`) hiển thị bảng biểu, thẻ thông tin, thanh điều hướng cố định (`sticky`/`fixed`) hoặc modal.
- **Failure Mode**: Xuất hiện thanh cuộn ngang ngoài ý muốn, chữ bị cắt cụt không có tooltip, nút hành động bị header/toast che khuất tại tâm điểm (`elementFromPoint`), hoặc nút chỉ có icon mà thiếu `aria-label`.
- **Actionable Check**: Khai báo `- **Capabilities**: ui-geometry, a11y, responsive` và gọi bộ 5 hàm trong `support/ui-checks.ts`: `expectNoHorizontalScroll`, `expectNoTextOverflow`, `expectNotOccluded`, `expectInteractiveA11y`, `expectResponsiveIntegrity`.

### [SDH-05] Tiêm nhiễm mã độc qua vùng hiển thị và đầu vào (XSS & Injection Sinks)
<!-- staticRule: missing-xss-coverage | coverage: partial -->
- **Category**: Security & Access
- **Trigger**: Tính năng nhận dữ liệu văn bản từ người dùng hoặc URL query và phản chiếu lại lên DOM (`XSS applicability: Applicable`).
- **Failure Mode**: Dữ liệu chứa `<script>`, `<img onerror=...>` hoặc `<svg onload=...>` được gán thẳng vào `innerHTML` mà không escape, dẫn tới thực thi mã độc hoặc phá vỡ cấu trúc DOM.
- **Actionable Check**: Khai báo `- **Capabilities**: xss` và dùng `await expectSafeXssRender(page, inputAction, { sinkLocator })` với `XSS_PAYLOADS` từ `support/deep-guards.ts`.

### [SDH-06] Rò rỉ lỗi ngầm trên Console, PageError và API 5xx (Silent Runtime Errors)
<!-- staticRule: none | coverage: semantic -->
- **Category**: Resilience & Recovery
- **Trigger**: Mọi kịch bản kiểm thử E2E tương tác với trang web và gọi API nền.
- **Failure Mode**: Giao diện bề ngoài vẫn chuyển trang hoặc hiển thị thông báo chung chung nhưng bên dưới phát sinh `Uncaught TypeError`, `console.error`, ảnh `<img>` gãy (`naturalWidth === 0`) hoặc API phụ trả về HTTP `>= 500`.
- **Actionable Check**: Luôn import `{ test, expect }` từ `fixtures/test-fixtures` để kích hoạt bẫy lỗi tự động `runtimeTrap` (Zero-Config Runtime Trap).
