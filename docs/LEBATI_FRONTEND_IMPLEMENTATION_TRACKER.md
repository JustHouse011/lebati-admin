# Phase 2 frontend implementation tracker

Branch: `feature/lebati-frontend-expansion`. Audit date: 1 December 2026.

## Audited baseline

React 19, TypeScript, Vite 8, Tailwind 4, React Router 7, Recharts, Lucide, React Hook Form and Zod are already installed. The portal uses a shared dashboard shell with local workspace and theme preferences. Existing modules cover record administration, geography, approvals, onboarding and settings. The server AI endpoints are isolated Node functions with opaque sessions, read-only tools and persistent quotas. The frontend login is a fictional OTP flow and does not grant server AI permissions.

Baseline checks: 32 tests passed; ESLint passed; TypeScript and production build passed. The existing JavaScript bundle has a size warning. No source changes were present before the audit. The two JPG reference files in `New folder` are untracked.

The supplied proposal is a planning reference. Its completion claims are historical, not verification results. The pasted request defines the frontend scope and the no-production-deployment review gate.

## Implementation plan

1. A - Shared typed simulation, reused seed identifiers, persistent sandbox snapshot, grouped navigation and common components.
2. B - Unified overview and transaction/risk/intervention views, consistent filters, event history and central intervention simulator.
3. C - Education authoring and challenges, message previews and isolated OTP simulator with expiry and attempt controls.
4. D - Category and institutional views from shared records; preserve the existing licensed geographic layer.
5. E - Consumer corrections, merchant registration and verification, SMME observation profiles, campaigns and vouchers.
6. F - Partner directory, reports, audit/privacy, integration previews, proposed roles and configuration forms.
7. G - Regression tests, domain invariants, browser walkthroughs in both themes and multiple viewports, build and documentation.

New functionality is sandbox-only. No production environment changes or automatic production deployment are authorised by this phase.

## Module status

| Module | Existing functionality | New requirements | Status | Components / routes | Tests / limitations / dependencies / remaining work |
| --- | --- | --- | --- | --- | --- |
| Foundation | Shared shell and record services | Typed reducer, persistent simulation, shared tables/drawers/charts and six navigation groups | Frontend complete; backend integration required | `src/features/sandbox`, dashboard shell, scoped CSS | Deterministic ID and relationship tests; browser persistence and navigation passed. Existing record store is imported once, not synchronised bidirectionally. |
| Overview | Shared dashboard | Metrics, charts, scope filters, drill-through | Frontend complete | `/dashboard` | Derived from synthetic observations; does not claim actual disbursements, income or a live transaction feed. |
| Transactions and category intelligence | Generic transaction records | Search, sorting, pagination, CSV, detail drawers, sample feed, gambling/liquor views | Frontend complete | `/dashboard/transactions`, `/gambling`, `/liquor` | Scope/date/category tests; filtered CSV checked in browser. Feed is browser-only. |
| Risk and interventions | Generic risk/referral records | Review decisions, reviewer assignment, countdown, learning gate, retry/release eligibility | Frontend complete; backend integration required | `/dashboard/risk-intelligence`, `/interventions`, `/intervention-simulator` | Completion, timeout idempotency, failure, manual reason and audit tests. No payment authorisation. Legacy referrals remain reachable at `/dashboard/referrals`. |
| Education | Basic learning records | Curriculum/question authoring, publication/archive, preview answers, challenge history and analytics | Frontend complete for local authoring; backend integration required | `/dashboard/education` | Question validity and curriculum reference tests; simulator answers update shared challenge history. Campaign assignment/automated delivery and reviewed translations remain outstanding. |
| Communications | Notification settings | Message history, template editing, phone/channel previews and delivery outcomes | Frontend complete; backend integration required | `/dashboard/communications` | Shared intervention message assertions. USSD is a preview; no short code or external messages. |
| OTP | Existing fictional login OTP | Isolated six-input verification, expiry, attempts, resend and summary history | Frontend complete; backend integration required | `/dashboard/otp`, merchant contact step | Pure machine and DOM tests cover paste/focus/expiry/lock/cooldown/replay. Codes stay in memory and never create an authentication session. |
| Institutions | Scoped workspaces and licensed map | NSFAS/SASSA programme observations and university/TVET profile drawers | Frontend complete for synthetic views; backend integration required | `/dashboard/nsfas`, `/sassa`, existing `/geographic-risk` | Existing geographic tests retained. Institution profiles use explicit provincial proxies; enrolment and real disbursement attribution are unavailable. Geographic cohorts remain a separately labelled dataset. |
| Consumer profiles | Existing beneficiary registry | Observed spending, completeness, provenance and correction requests | Frontend complete; backend integration required | `/dashboard/consumer-credit` | Unknown income/savings shown explicitly. No credit scoring or lending decision. |
| Merchants and SMMEs | Existing merchant IDs | Seven-step registration, isolated contact OTP, evidence checklist, licence gate, badge, observed trade/patronage profiles | Frontend complete; backend integration required | `/dashboard/merchants`, `/merchant-verification`, `/smme-credit` | Browser registration/verification/persistence passed; licence/badge invariant tests passed. Documents and registry checks remain fictional. |
| Incentives | None | Campaign wizard, eligible partner selection, voucher issue, redemption and savings | Frontend complete; backend integration required | `/dashboard/rewards` | One-time redemption and bounded savings tests. No real vouchers, retailer connection or settlement. |
| Administration | Settings, approvals and secure AI API | Partner directory, proposed roles, 19 integration cards, configuration and audit/privacy views | Frontend complete for previews; backend integration required | `/dashboard/operators`, `/users-roles`, `/integrations`, `/configuration`, `/audit-logs` | Existing settings tests pass. Proposed roles do not modify actual permissions. Retention and compliance panels are planning previews. |
| Reports | Existing CSV utilities | Fifteen source-labelled templates, scope filters, CSV, print, schedule preview | Frontend complete; backend integration required | `/dashboard/reports` | No scheduled email or server PDF generation. Non-transaction records without a matching geographic/category attribution are excluded under those filters. |
| QA and delivery | 32 baseline tests | Domain, DOM and browser regression checks | Frontend checks passed; manual review required | `engine.test.ts`, `OtpSimulator.test.tsx`, `scripts/verify-frontend.mjs` | 45 tests passed; strict TypeScript and lint passed. Production build passed with existing large-bundle warning. No automatic deployment. |

## Review and remaining dependencies

- All new sandbox actions use a single reducer and local snapshot; this is not a production database, cross-tab transaction manager or immutable audit service.
- Existing beneficiary/programme/case/policy administration, approvals, settings, login, AI endpoints and geographic layer are retained. Existing administration edits made after initial import are not mirrored into the new snapshot. Resetting the sandbox removes only the new local sandbox history.
- New expanded navigation is available to the existing Global Administrator, scoped by the Global/NSFAS/SASSA workspace selector. Existing non-global role routes and backend authorisation rules remain unchanged. The ten proposed roles are UI planning data only.
- Institutional attribution, true incoming disbursements, cash spending, verified financial scores, automatic campaign assignment, real communications, provider onboarding, durable interventions, retention enforcement and scheduled delivery require backend work.
- Use `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort` for review, then `node scripts/verify-frontend.mjs` for the repeatable browser walkthrough. Screenshots are written under ignored `test-results/frontend`.
- The user review gate applies to preview and production deployment. No deployment or production environment changes were performed.

See [backend roadmap](LEBATI_BACKEND_INTEGRATION_ROADMAP.md) and [delivery report](LEBATI_FRONTEND_DELIVERY_REPORT.md).

## Phase 3 continuation

Continued from the Phase 2 commit on `feature/lebati-phase-3-ux-refinement`. The shared design system, compact context header/page search, grouped navigation, six-KPI executive view, transaction/risk drawers, presentation simulator, OTP/phone previews, question editor and merchant progress have been refined. Frontend routes/charts now load lazily, with a stable framework chunk and no increased warning threshold. Original API/server security, production environment and legacy records remain preserved.

The UX register and full delivery report are in [LEBATI_PHASE_3_UX_REFINEMENT.md](LEBATI_PHASE_3_UX_REFINEMENT.md). It records baseline findings, screenshots, measured bundle sizes, final validation, known limitations and local commit details. This continues to be a synthetic frontend build requiring manual review; nothing is pushed or deployed. Production persistence, provider integrations and bidirectional legacy synchronisation remain backend dependencies.
