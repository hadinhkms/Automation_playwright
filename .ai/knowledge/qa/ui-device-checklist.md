# Real-Device UI & WCAG Zoom Checklist

> **Boundary:** Headless Chromium / Playwright emulation emits `device_verification_bounds.status = "NOT_VERIFIED_EMULATION_ONLY"`. Use this checklist on physical mobile hardware before signing off high-impact mobile releases.

## 1. iOS `visualViewport` Virtual Keyboard Occlusion
- **Why emulation misses it:** Desktop DevTools and headless browsers do not replicate iOS Safari software keyboard resize behavior (`WebKit #259770`).
- **Do NOT rely on `interactive-widget=resizes-content`:** Unsupported in iOS WebKit; layouts assuming viewport height shrinks will hide inputs or sticky CTAs behind the keyboard.
- **Verify on real iOS:** Focus every form field inside modals, drawers, and bottom sheets; confirm the active input and primary submit button remain visible via `window.visualViewport` (`height`, `offsetTop`) adjustments.

## 2. Safe Area Insets (`viewport-fit=cover` + `env(safe-area-inset-*)`)
- Confirm `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` is set when rendering edge-to-edge on notched devices.
- Verify sticky headers, bottom navigation, snackbars, and modals apply `env(safe-area-inset-top)`, `env(safe-area-inset-bottom)`, `env(safe-area-inset-left)`, and `env(safe-area-inset-right)` in both portrait and landscape orientations with zero notch or home-indicator overlap.

## 3. iOS Input Focus Auto-Zoom (`< 16px`) & WCAG 1.4.4 Prohibition
- Ensure computed `font-size >= 16px` on all `<input>`, `<textarea>`, and `<select>` controls on iOS so focusing an input does not trigger involuntary Safari page zoom.
- **PROHIBITED (WCAG 2.2 SC 1.4.4 Violation):** NEVER set `user-scalable=no` or `maximum-scale=1` (or `maximum-scale=1.0`) in `<meta name="viewport">`. Disabling user zoom breaks accessibility compliance and fails Gate 4.

## 4. Physical Pinch-Zoom vs Browser 200% (`WCAG 1.4.4`) & 320px Reflow (`WCAG 1.4.10`)
- **Physical pinch-zoom:** Confirm two-finger pinch-zoom scales smoothly on real iOS/Android without trapping fixed overlays, floating FABs, or sticky toolbars over content.
- **Browser 200% text/page zoom (`WCAG 1.4.4`):** Verify no clipped labels, colliding controls, or unreadable truncated buttons at 200% zoom.
- **320 CSS px reflow (`WCAG 1.4.10`):** Verify single-column reflow at `320px` CSS width with zero horizontal page scroll (`scrollWidth <= clientWidth`), except exempt 2D data tables/maps.

## Sign-Off Record
- [ ] Tested on physical iOS Safari (`ios_virtual_keyboard`, `safe_area_inset`, `ios_input_focus_zoom_under_16px`, `physical_pinch_zoom`)
- [ ] Tested on physical Android Chrome (`physical_pinch_zoom`, `safe_area_inset`, `320px` reflow)
- [ ] Evidence linked in Gate 4 report alongside `visual-evidence.json`
