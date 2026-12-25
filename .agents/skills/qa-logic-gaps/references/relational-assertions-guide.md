# Relational Assertions & Red-Before-Green Guide

> Reference for `qa-logic-gaps` (adopted from `storytold/craft-anything` `AGENTS.md` #27-#29).

## 1. Assert Relations Over Fragile Constants
Prefer geometric and state relations over hardcoded pixel coordinates, arbitrary widths, or fixed timeouts:

| Fragile assertion (avoid) | Relational assertion (prefer) |
|---|---|
| `expect(box.x).toBe(412)` | `expect(child.x).toBeGreaterThanOrEqual(container.x)` (`inside`) |
| `expect(btn.width).toBe(128)` | `expect(primary.width).toBeGreaterThanOrEqual(label.width)` (`wider than`) |
| `expect(a.right).toBe(200)` | `expect(a.x + a.width).toBeLessThanOrEqual(b.x)` (`non-overlapping`) |
| `await page.waitForTimeout(500)` | Wait for observable DOM/network state transition (`changed`) |

## 2. Red-Before-Green & Hostile-Input Sweep
1. **Prove regression before fix:** Every non-trivial bug fix or crash fix requires a test that **fails** on the unpatched code for the exact expected reason and **passes** after the fix.
2. **Hostile-input sweep:** Any parser, URL/path boundary, or crash fix should append its triggering malformed input (BOM, truncated payload, oversized string, invalid UTF-8) to the project's negative/boundary fixture list.
3. **No silent test weakening:** Never delete, weaken, or `.skip()` an assertion just to make a gate green.

## 3. Honesty About Unverified Scope
When a suite runs with mocks, stand-ins, or on a single OS, record the exact unverified scope (e.g. `live backend not called`, `iOS Safari not run`) alongside pass counts.
