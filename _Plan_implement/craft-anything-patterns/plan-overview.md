# Craft-Anything Pattern Adoption (Automation Studio) — Plan Overview

> **Plan ID:** `PLAN-AUTO-craft-anything-patterns-2026-11-28` · **Baseline Commit:** `3d64eba` · **Cấp độ:** L2  
> **Trạng thái:** `DONE (Gate 3 R2 PASS · Gate 4 R2 READY_WITH_NOTES — 12/12 scope tests, check:limits 0 warnings)`  
> **Research Gate:** R1 inline (đối chiếu `storytold/craft-anything` ngày 2026-11-28; áp dụng thực chiến sau Đợt 2B của `Principle_QA`)

---

## 1. Bối Cảnh & Mục Tiêu Kinh Doanh
- `_Automation-Project` đang vận hành Playwright Automation Studio + Web Dashboard + Mobile/Native Inspector (`PLAN-25`).
- Áp dụng 3 kỹ thuật từ `craft-anything` (Đợt 3A): (1) HAR Stand-in Fixture để chạy E2E cô lập khi môi trường `qc`/`stg` chập chờn; (2) Output Budget (giữ đầu + 16 KiB cuối stderr) & kiểm tra tiến trình con dừng sạch cho Mobile/Native Inspector; (3) A11y + Multi-state capture trong `core/deep-testing/`.

## 2. WBS & Dependency Graph
| Phase | Tên | Phụ thuộc | Chủ (BA / TL) |
|---|---|---|---|
| 1 | [phase-1-standin-native-a11y.md](phase-1-standin-native-a11y.md) | `Principle_QA` Đợt 2B | @ba-agent / @tl-agent |

```text
Principle_QA Đợt 2B ──► Phase 1 (HAR Stand-in Fixture + Native Output Budget + Deep A11y Capture)
```

## 3. Research Impact
> Research Gate: R1 inline (tham chiếu `web_standin_*`, `output_budget`, `docs/pitfalls.md` về file-lock exit probe, `web_page_states_capture`).

| IMP | Chủ | Xử lý | Lý do | Áp dụng ở | Kiểm chứng |
|---|---|---|---|---|---|
| IMP-1 | TL | ADOPT | Cô lập E2E khỏi biến động môi trường `qc`/`stg` | Phase 1 / REQ-01 | unit/integration test |
| IMP-2 | TL | ADOPT | Giữ trọn dòng lỗi cuối khi ADB/Appium/WDIO crash log dài | Phase 1 / REQ-02 | unit/integration test |
| IMP-3 | TL | ADOPT | Ghép cặp A11y tree + multi-state vào `core/deep-testing` | Phase 1 / REQ-03 | unit/integration test |

## 4. Checklist Tổng Thể
- [x] Gate 1 — Đạt `master.py plan-check`
- [x] Unit + integration tests PASS (`12/12` scope tests), mọi file service giữ ≤ 200 dòng (`0` vi phạm vùng vàng 80%)
- [x] Gate 3 — Code Review độc lập (`Code-Reviewer`: R2 `PASS`)
- [x] Gate 4 — QA độc lập (`Principal-QA`: R2 `READY_WITH_NOTES`; chờ `UAT-01`)
