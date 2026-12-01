# Phase 3 UX refinement register

Base: `6fc46a55e64a5a51fc3012a5014fbcb7eb4f937e`. Branch: `feature/lebati-phase-3-ux-refinement`. Local-only review; no push, deployment, production environment or backend changes authorised.

## Baseline evidence

45 tests pass across seven files. Lint and build pass. Main chunk 1,319.22 kB / 378.51 kB gzip; shared sandbox route chunk 112.42 / 27.27 kB; geographic chunk 29.57 / 9.25 kB; CSS 51.05 / 10.70 kB. These are Vite output decimal kB, not real-user latency measurements.

The browser audit covers 36 shell routes in light/dark themes at 1440 and 390px. Screenshots and machine-readable checks are under ignored `test-results/phase3/before`. Shared components, route dependencies, charts, local stores and the existing authentication/AI boundaries were inspected. Unrelated untracked JPG references remain untouched.

## Prioritised register

| Priority / module | Observed issue | Improvement | Status / components | Validation / limitations |
| --- | --- | --- | --- | --- |
| P1 / shell | Oversized duplicate logo/role header, no page context, all groups initially open | Compact context header, route search, active group expansion, persistent preferences | Planned: DashboardShell, GroupedNavigation | Baseline screenshots: `-dashboard-light-1440.png`, dark/mobile equivalents |
| P1 / overview | Twelve equal KPI cards crowd initial viewport, repeated all-bar charts | Six primary KPIs, supported comparisons, secondary summary, activity trend and operational signals | Planned: ExecutiveOverview, shared Chart | Comparisons must use equal observed reporting windows, never fabricated deltas |
| P1 / simulator | Two stacked columns mix pipeline/admin/phone, no scoped reset or presentation controls | Three-part layout, ten-stage processing explanation, beneficiary feedback, pause/restart/reset and presentation mode | Planned: simulator/panel/reducer | Pause changes only the active fictional intervention clock; reset must preserve other records/auth |
| P1 / performance | Dashboard, legacy charts and settings loaded from login; all new routes bundled together | Authenticated-shell and feature-route lazy boundaries; chart dependency isolation; avoid idle snapshot cloning | Planned: App, SandboxRoutes, shared Chart, engine | Measure output and initial network JS before/after; keep warning threshold unchanged |
| P2 / shared design | Inconsistent teal/blue actions, thin hierarchy, cramped numeric cells, underspecified pending status | Consolidated theme tokens, numeric alignment, semantic status and focus states, consistent controls | Planned: index.css/shared | Both themes, forced narrow widths, reduced motion; no accessibility certification claim |
| P2 / drawers | Long content scrolls header away, generic one-size width, sparse section hierarchy | Sticky header, standard/complex widths, explicit sections, focus restoration and Escape | Planned: shared Drawer, transaction/risk/education | Native dialog focus containment retained; test focus restoration |
| P2 / OTP | Inputs and error feedback lack hierarchy, fixed-light preview, provider states visually ambiguous | Channel-specific phone, progress, success/error announcement, connection-status distinction | Planned: OTP/shared Phone | Preserve six digits, paste, expiry, attempts and no-session invariants |
| P2 / education | Editor preview below long form | Complex split-screen editor with mobile fallback | Planned: EducationPage/shared Drawer | Authored content and answer rules retained |
| P2 / remaining modules | Repeated wizard/checklist/directory patterns lack clear progress and emphasis | Shared section/panel/status/wizard refinement, readable financial profiles and map legend | Planned: merchant/rewards/communications/institution/geography/shared | Existing source labels, privacy thresholds and licensing caveats retained |
| P2 / data | Legacy and new stores are separate; dashboard delivery ignores some filters | Reuse composed selectors and source IDs for related local observations | Planned: selectors/overview | No destructive migration or automatic legacy overwrite; durable synchronisation remains future work |

## Review method

`node scripts/review-phase3.mjs before` captures the baseline. `node scripts/review-phase3.mjs after` checks all shell routes at 1920, 1440, 1280, 1024, 768, 390 and 360px in both themes and saves desktop/mobile screenshots. `node scripts/verify-frontend.mjs` exercises functional cross-module workflows. Before screenshots are the untouched Phase 2 baseline. Final results, exact file inventory, commits, remaining gaps and measurement definitions will be recorded here after validation.
