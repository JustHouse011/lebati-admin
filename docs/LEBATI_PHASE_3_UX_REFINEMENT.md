# Phase 3 UX refinement register

Base: `6fc46a55e64a5a51fc3012a5014fbcb7eb4f937e`. Branch: `feature/lebati-phase-3-ux-refinement`. Local-only review; no push, deployment, production environment or backend changes authorised.

## Baseline evidence

45 tests pass across seven files. Lint and build pass. Main chunk 1,319.22 kB / 378.51 kB gzip; shared sandbox route chunk 112.42 / 27.27 kB; geographic chunk 29.57 / 9.25 kB; CSS 51.05 / 10.70 kB. These are Vite output decimal kB, not real-user latency measurements.

The browser audit covers 36 shell routes in light/dark themes at 1440 and 390px. Screenshots and machine-readable checks are under ignored `test-results/phase3/before`. Shared components, route dependencies, charts, local stores and the existing authentication/AI boundaries were inspected. Unrelated untracked JPG references remain untouched.

## Prioritised register

| Priority / module | Observed issue | Improvement | Status / components | Validation / limitations |
| --- | --- | --- | --- | --- |
| P1 / shell | Oversized duplicate logo/role header, no page context, all groups initially open | Compact context header, route search, active group expansion, persistent preferences | Implemented: DashboardShell, GroupedNavigation | Baseline screenshots: `-dashboard-light-1440.png`, dark/mobile equivalents |
| P1 / overview | Twelve equal KPI cards crowd initial viewport, repeated all-bar charts | Six primary KPIs, supported comparisons, secondary summary, activity trend and operational signals | Implemented: ExecutiveOverview, shared Chart | Comparisons must use equal observed reporting windows, never fabricated deltas |
| P1 / simulator | Two stacked columns mix pipeline/admin/phone, no scoped reset or presentation controls | Three-part layout, ten-stage processing explanation, beneficiary feedback, pause/restart/reset and presentation mode | Implemented: simulator/panel/reducer | Pause changes only the active fictional intervention clock; reset must preserve other records/auth |
| P1 / performance | Dashboard, legacy charts and settings loaded from login; all new routes bundled together | Authenticated-shell and feature-route lazy boundaries; chart dependency isolation; avoid idle snapshot cloning | Implemented: App, SandboxRoutes, shared Chart, engine | Measure output and initial network JS before/after; keep warning threshold unchanged |
| P2 / shared design | Inconsistent teal/blue actions, thin hierarchy, cramped numeric cells, underspecified pending status | Consolidated theme tokens, numeric alignment, semantic status and focus states, consistent controls | Implemented: index.css/shared | Both themes, forced narrow widths, reduced motion; no accessibility certification claim |
| P2 / drawers | Long content scrolls header away, generic one-size width, sparse section hierarchy | Sticky header, standard/complex widths, explicit sections, focus restoration and Escape | Implemented: shared Drawer, transaction/risk/education | Native dialog focus containment retained; test focus restoration |
| P2 / OTP | Inputs and error feedback lack hierarchy, fixed-light preview, provider states visually ambiguous | Channel-specific phone, progress, success/error announcement, connection-status distinction | Implemented: OTP/shared Phone | Preserve six digits, paste, expiry, attempts and no-session invariants |
| P2 / education | Editor preview below long form | Complex split-screen editor with mobile fallback | Implemented: EducationPage/shared Drawer | Authored content and answer rules retained |
| P2 / remaining modules | Repeated wizard/checklist/directory patterns lack clear progress and emphasis | Shared section/panel/status/wizard refinement, readable financial profiles and map legend | Implemented: merchant/rewards/communications/institution/geography/shared | Existing source labels, privacy thresholds and licensing caveats retained |
| P2 / data | Legacy and new stores are separate; dashboard delivery ignores some filters | Reuse composed selectors and source IDs for related local observations | Implemented: selectors/overview | No destructive migration or automatic legacy overwrite; durable synchronisation remains future work |

## Review method

`node scripts/review-phase3.mjs before` captures the baseline. `node scripts/review-phase3.mjs after` checks all shell routes at 1920, 1440, 1280, 1024, 768, 390 and 360px in both themes and saves desktop/mobile screenshots. `node scripts/verify-frontend.mjs` exercises functional cross-module workflows. Before screenshots are the untouched Phase 2 baseline.

## Implemented refinements and delivery report

### 1. Initial visual findings

The baseline contained 12 equally weighted overview cards, duplicate header branding, a large role heading and all expanded sidebar groups. The simulator combined processing, mobile experience and administrative controls vertically. Charts used a single bar treatment and long labels. Native drawers scrolled their headers away. Education and Rewards overflowed by 17px and 10px respectively at 390px in both themes. Baseline route audit: 144 checks, no browser exceptions; screenshots cover all 36 shell routes in both themes at 1440 and 390px.

### 2. Design system

Existing surface/control primitives now use common surface, border, text, muted, blue, radius and motion tokens. Gold logos remain untouched. Inter's official variable WOFF2 supplies real Light/Regular faces; body/display type stays Light, controls use Regular. Numeric values use tabular figures. Primary actions use royal blue; pending, successful, failed and unavailable states include text and icons. The font source, checksum and existing SIL OFL licence are recorded under `public/fonts`.

### 3. Navigation and shell

The compact header supplies breadcrumbs and current page context, workspace selection, notification/profile controls and theme switching. Page search is keyboard-accessible via its trigger or Ctrl/Cmd K; it searches navigation labels only. Navigation groups default to a restrained closed state, open automatically when their page becomes active, remain manually collapsible and persist preferences. Icon-only navigation, the existing collapse arrow and independent sidebar scroll remain.

### 4. Executive dashboard

Six primary metrics prioritise value, volume, flags, active interventions, distinct beneficiaries and verified merchants. Selected-record comparisons include their month labels and partial-window caveat. A secondary summary retains category, education, institution and SMME links. Added risk distribution, combined gambling/liquor trend, recent alerts and dependency readiness. Category/province charts support drill-through and accessible data buttons. Active interventions include those awaiting their first challenge, not only running timers. Communication observations follow the selected intervention cohort.

### 5. Transaction monitoring

Advanced filters are a disclosure rather than another permanently expanded panel. Shared tables have keyboard-scrollable regions, numeric alignment, quieter row highlighting, consistent sort/search/export controls and semantic status chips. Transaction drawers separate overview, merchant evidence, classification/risk explanation, intervention/communication history and audit sections. Existing filtering, pagination and exports remain functional.

### 6. Risk intelligence

Investigation drawers distinguish illustrative confidence, observed fictional evidence and interpretation/human review. Confidence has a labelled meter. Scores remain simulated, and merchant status never establishes illegal activity. Risk/transaction/institutional views now use the configured high-risk threshold consistently. Existing review reasons and assignment actions remain.

### 7. Intervention simulator

The simulator separates scenario configuration, processing timeline and beneficiary experience, with a ten-stage annotated pipeline and channel-specific preview. Presentation mode overlays unrelated shell controls, supports Escape and minimises reviewer administration. Pause/resume freezes only the selected fictional challenge; answers are blocked while paused, and completion duration excludes the pause. Paused challenges can also be resumed from their detail panel after navigation. Restart creates a new event; reset stops the current challenge for review and clears the stage while retaining history and unrelated records. No global data wipe occurs from these scenario controls.

### 8. OTP

The simulator is the first OTP view, with the mobile interaction prioritised on narrow screens. Six uniform numeric inputs retain paste, focus progression, arrow/backspace navigation, cooldown, expiry, attempt limits and resend bounds. New challenges focus the first digit. Outcomes have atomic announcements, described error states and restrained success feedback. Authenticator/passkey cards are explicitly enrolment previews requiring configuration. No message provider or authentication session is created.

### 9. Institutions and geography

NSFAS/SASSA retain consistent shared layouts and source-labelled observations. Geography retains its licensed data, reset, keyboard-selectable map and tabular alternatives; its scale now uses coordinated blue shades. Map trend bars avoid entrance animation and use the shared blue accent. No claim of real incoming disbursements, verified enrolment attribution or live institutional connectivity was added.

### 10. Merchant and financial profiles

Registration adds explicit step/total progress, a labelled progress bar, a sticky action area and completion notice directing the merchant to evidence review. Shared drawer/table/status improvements carry through verification, consumer/SMME observations, corrections and digital rewards. The voucher remains source-labelled and non-financial. Unknown income/savings, licensing distinctions and unvalidated financial completeness remain explicit.

### 11. Shared components and administration

Tables, status chips, metric cards, filters, tabs, channel phones, charts and drawers are reused across education, communications, rewards, partners, users, compliance, integrations, reports and configuration. Question editing uses a complex split-screen drawer with a live mobile preview and stacked fallback. Existing settings save/cancel/reset and unsaved-change handling remain. No independent redesign or duplicate module was introduced.

### 12. Responsive design

Tabs scroll within their container, filter fields wrap, long numeric cards span the narrow layout, tables scroll internally and drawers occupy the available phone width. At wide desktop sizes, the simulator shows processing and mobile content together. On small screens, forms and scenario stages stack; OTP interaction precedes its longer method descriptions. See the final route matrix below.

### 13. Accessibility and motion

Added consistent visible focus, labelled scroll regions and confidence/progress meters, text/icon status distinctions, native dialog focus containment, focus restoration and Escape behaviour. Drawers have sticky headers and 550px standard / 750px complex widths. Short entrance, button, status and navigation motion respects reduced-motion preferences. Native close is immediate; a deferred exit animation was deliberately not added to focus-sensitive dialogs. Chart data remains available as text. This is engineering validation, not an independent WCAG certification or complete assistive-technology assessment.

### 14–15. Performance and bundle comparison

| Measurement | Phase 2 baseline | Phase 3 final |
| --- | ---: | ---: |
| Initial JS, including static preloads | 1,319.22 kB | 600.92 kB |
| Initial gzip, Vite-reported chunks summed | 378.51 kB | 189.40 kB |
| Largest chunk | 1,319.22 kB | 383.56 kB, lazy chart library |
| Authenticated shell | In initial chunk | 245.62 kB, lazy |
| New route registry | 112.42 kB with all feature views | 5.25 kB, individual lazy features |
| CSS | 51.05 kB | 63.74 kB |
| Total JS across all chunks | Approximately 1,461.65 kB | 1,492.64 kB |
| Chunk warning | Present | None; default threshold unchanged |

The entry graph is about 54% smaller before compression. Code splitting changes when code loads; it does not remove all feature code. The added UI increases total JS and CSS slightly. Figures use decimal kB and rounded Vite output; they are not LCP, INP, bandwidth or user-latency measurements. `measure-build.mjs` traverses the generated manifest and separately records exact raw bytes and Node gzip bytes (600,924 / 187,607); its compressor result is reported separately from Vite's gzip output and is not used for the baseline gzip comparison.

Authenticated shell, onboarding, legacy role overview, individual feature pages and chart rendering are lazy. A framework cache boundary avoids duplicating React/router dependencies. The existing 1,358,922-byte geography JSON loads only for geography. The active font is 352,240 bytes; the original 325,748-byte Light TTF remains on disk but is no longer requested by CSS. Idle clock ticks now avoid cloning the whole sandbox when nothing expires; no speculative production data migration or external service was introduced.

### 16–18. Validation and visual evidence

Reproducible commands:

```text
npx tsc -p tsconfig.app.json --noEmit --strict
npm run lint
npm test -- --maxWorkers=1
npm run build
node scripts/measure-build.mjs
node scripts/review-phase3.mjs after
node scripts/verify-frontend.mjs
node scripts/verify-phase3-workflows.mjs
```

Screenshots: `test-results/phase3/before` and `after`, with matching route/theme/width filenames; focused simulator evidence is under `test-results/phase3/workflows`. These files are local and ignored by Git. Compare `-dashboard-light-1440.png`, `-dashboard-otp-light-390.png`, `-dashboard-intervention-simulator-light-1440.png` and their dark variants. Authored sample data and viewport are consistent; screenshots are review evidence, not automated pixel-difference certification.

### 19. Known limitations

Legacy registry and new sandbox snapshots retain separate stores. Source IDs/selectors are reused and new cross-module actions remain coherent; there is no bidirectional reconciliation. All snapshots are user-editable local presentation data, without durable concurrency, server-enforced tenant security or immutable audit. Presentation pause persists in the local record until resumed or reviewed. Arbitrary comparison windows can be partial, which the UI labels. Shared chart and drawer patterns are refined; retained legacy settings/approval dialogs are not fully rewritten. No real device/screen-reader lab or independent accessibility assessment was performed.

### 20. Backend requirements

Production identity/MFA, provider delivery, payment authority, durable interventions, verified merchant/institutional feeds, consent/lawful processing, access enforcement, small-cell protection, credit validation, real incentives, retention and legacy migration remain as documented in `LEBATI_BACKEND_INTEGRATION_ROADMAP.md`. The existing AI endpoints, opaque sessions, tools, quotas, backend tests and deployment environment were preserved. Contextual AI access remains separate from the new browser dataset; no live model-provider or institutional availability was claimed.

### 21. File inventory

New: `src/features/sandbox/ChartCanvas.tsx`, `RouteSearch.tsx`, `src/features/dashboard/LegacyRoleOverview.tsx`, `public/fonts/InterVariable.woff2`, `public/fonts/SOURCE.md`, `scripts/review-phase3.mjs`, `scripts/verify-phase3-workflows.mjs`, `scripts/measure-build.mjs` and this register/report.

Changed: `src/App.tsx`, `App.test.tsx`, `src/index.css`, `vite.config.ts`, existing browser runner, dashboard shell; sandbox overview/navigation/routes/reducer/types/shared components and reducer test; intervention panel/simulator; OTP; education; risk; institutions; geographic map/charts; merchant page/wizard; settings test; existing frontend tracker. `git diff 6fc46a5..HEAD --stat` is the exact committed inventory. No API/server, dependency, environment, Vercel or production configuration file changes were made; Vite changes concern frontend build chunking and a local build manifest only.

### 22. Git and local review

Continued from the verified Phase 2 commit on `feature/lebati-phase-3-ux-refinement`.

- `89886cb`: `feat: refine shared design system and flagship financial workflows`
- `fa38d91`: `perf: split frontend bundles and verify local presentation workflows`
- `0387506`: `docs: record Phase 3 UX audit and validation results`
- Responsive chart fix and its validation update: final delivery message and Git history.

Main and Phase 2 are preserved. No push, force push, Vercel deployment or production environment change. The Vite app remains available at `http://127.0.0.1:5173` for manual review. The compiled build was separately served locally on port 5174; this is not a deployment.

## Final verification results

| Check | Actual result |
| --- | --- |
| Strict frontend TypeScript | Passed, `npx tsc -p tsconfig.app.json --noEmit --strict` |
| ESLint | Passed, no warnings/errors |
| Unit/component/server regression suite | 46 passed across 7 files, 47.26s final run; original 45 preserved, plus scoped pause/resume invariant |
| Production build | Passed; no chunk-size warning; warning threshold unchanged |
| Functional browser regression | Passed: 23 expanded routes; shared intervention, OTP, merchant onboarding/verification, persistence, scoped CSV, AI opening, navigation and light/dark desktop/tablet/mobile drawers |
| Phase 3 workflow browser checks | Passed: search and focus, active group, pause/resume, wrong/correct answer, presentation/Escape, restart/scoped reset, evidence meter, drawer focus restoration, live question preview and voucher redemption |
| Compiled-build smoke/workflow check | The same Phase 3 walkthrough passed against the locally served production bundle on port 5174, including real lazy chunk loading |
| Theme/responsive matrix | 36 shell routes × 7 widths × 2 themes = 504 checks; no document overflow or browser exceptions |
| Baseline comparison | 144 baseline checks exposed Education/Rewards phone overflow; both corrected and covered by final matrix |
| AI/backend regression | Existing server/session/tool/quota tests pass; API/server files unchanged; contextual assistant opens in browser. No live provider request asserted |
| Local app availability | HTTP 200 at `http://127.0.0.1:5173` |

Initial regression runs exposed delayed unauthenticated redirection behind the lazy shell. The existing browser-session check now runs before requesting that shell; it does not create a session or change server authentication. Settings tests await asynchronous shell rendering, and test-module preload hooks allow cold TypeScript transformation outside the OTP assertions. All behavioural assertions remain, with the original five-second test budget. The final suite passes. Visual review also corrected chart axes/legends, phone metric wrapping and OTP interaction ordering. Browser drawer checks wait for the short entrance animation to settle before measuring bounds.


A repeated final matrix exposed a transient chart overflow while Recharts applied a ResizeObserver update. Chart frames now contain the previous SVG width during resize, with a max-width bound. A three-cycle Education resize stress check (768/390/360/1440px) passes in the Phase 3 workflow runner; chart data alternatives and interactions remain available. The full route matrix was repeated after this correction.
