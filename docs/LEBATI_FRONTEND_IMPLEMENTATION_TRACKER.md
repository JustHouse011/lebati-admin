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
| Foundation | Shared shell and record services | Unified simulation and grouped navigation | In progress | `src/features/sandbox` | Baseline passed. Production persistence remains a backend dependency. |
| Core intelligence | Generic transaction and risk tables | Timers, education gating, coherent state | In progress | Existing route paths retained | Domain and browser checks pending. |
| Education and communications | Basic learning and login OTP | Authoring, messages and isolated OTP lifecycle | Not started | Planned shared feature modules | No real delivery provider. |
| Institutional intelligence | Scoped dashboards and geography | Category and institution drill-down | Not started | Existing geography preserved | Source synthetic; backend institutional agreements required. |
| Financial inclusion | Merchant table | Profiles, registration, badges and rewards | Not started | Planned sandbox routes | No credit validation or real vouchers. |
| Administration | Settings and read-only API | Previews and simulation audit | Not started | Existing routes extended | Server security remains unchanged. |
| QA | 32 passing tests | Cross-module and workflow coverage | In progress | Existing test infrastructure | Browser walkthrough and final regression run pending. |
