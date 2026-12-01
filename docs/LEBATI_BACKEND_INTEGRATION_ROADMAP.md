# Backend integration roadmap

Review date: 1 December 2026. Branch: `feature/lebati-frontend-expansion`.

This phase implements a browser sandbox. No entry below is an operational institutional, banking, identity or delivery connection. The existing server AI implementation remains separate and unchanged. A frontend status, simulated OTP or proposed role never grants server permissions.

## Integration contracts and release gates

| Capability | Frontend now | Required backend work | Acceptance gate |
| --- | --- | --- | --- |
| Production OTP | Six-input isolated challenge, expiry, cooldown, attempts, outcome history | Approved provider; server-generated random codes; hashed short-lived challenges; authenticated purpose binding; destination and IP quotas; one-time atomic consumption; audit without codes | Replay, brute-force, resend, provider failure and expiry tests; no code in browser storage/logs |
| Authentication and MFA | Existing fictional login preserved; proposed role matrix and MFA previews | Identity provider, secure recovery, real MFA/passkeys, opaque HttpOnly sessions, revocation, session rotation, server tenant/assignment checks | Role and cross-tenant negative tests; CSRF controls and recovery review |
| Banking transaction ingestion | Shared fictional payment events and classification controls | Authorised institution/bank contracts; signed webhooks or authenticated feeds; schema validation, replay protection, idempotent IDs, reconciliation, data quality monitoring | Duplicate/out-of-order event tests; source timestamps and provenance on every record |
| Payment authorisation | Fictional release/retry eligibility | Determine lawful authority and payment rail capabilities; separate recommendation from authorisation; transactional commands; human override, reconciliation and compensation | Never treat browser state as permission to release funds; verified provider acknowledgements |
| Merchant classification | MCC/category fields and synthetic risk scores | Reliable acquirer MCC, merchant identity matching, classification confidence, versioned rules, correction workflow and restricted-category policy approval | False-positive evaluation and evidence review before consequential decisions |
| AI risk processing | Illustrative rule scores; existing server AI remains read-only | Authorised aggregate tools over a server dataset, approved prompts/model evaluation, provenance, human review, bias and error monitoring; no arbitrary client dataset ingestion | Dataset-scoped answers with period/denominator/source; no inferred individual wrongdoing |
| Intervention state management | Pure reducer, wall-clock expiry, education gating, local audit | Durable state machine, optimistic locking, idempotent transitions, server clock, timer jobs, assigned reviewers, outcome webhooks and immutable event log | Concurrent completion/timeout and duplicate delivery tests; audited manual resolution |
| WhatsApp delivery | Phone preview, templates, simulated delivered/failed history | Approved business account, templates/consent, secure provider credentials, webhook signature validation, retries/dead-letter handling and channel fallback | Delivery status must derive from verified provider receipts |
| SMS, email and push | Preview channels and simulated summaries | Approved providers, consent/preferences, destination validation, quotas, credential vault, retry policy and receipt ingestion | No personal destinations in sandbox; delivery and opt-out tests |
| USSD sessions | Mobile flow preview and interactive learning scenario | Network/provider provisioning, short-code approval, session store, bounded timeouts, numeric input validation, signed callbacks and resilient retries | Expiry/reconnect and low-bandwidth accessibility tests |
| Institutional data | NSFAS/SASSA synthetic observations; fictional partner profiles | Data-sharing agreements, documented lawful basis, source mappings, verified enrolment/programme attribution, reconciled denominators, freshness SLAs | No official population/disbursement claims until source validation is complete |
| Geographic intelligence | Existing licensed boundary layer and synthetic aggregate cohort preserved | Verified geographic attribution, separately versioned source metadata, aggregation/minimum thresholds and anti-differencing controls | Small-cell suppression under combined filters; municipality/town attribution quality review |
| Consumer financial profiles | Observed-spend summaries, unknown income/savings, correction request | Consented/otherwise lawfully authorised observations, provenance, completeness rules, consumer access/correction service; any lending use requires a separately approved model and policy | No grant-status/gambling/learning proxy used as proof of creditworthiness |
| Merchant financial profiles | Observed digital revenue/patronage over selected periods | Reconciled settlement feeds, owner and account verification, cash exclusions, provenance and merchant correction process | Explicit observed/unknown distinction; no automatic lending recommendation |
| Merchant verification | Fictional documents, required checklist, licence gate and badge lifecycle | Secure upload with malware scanning, registry/licence validation, reviewer permissions, expiry/revalidation, appeal and audit services | Platform badge never substitutes for government licensing |
| Retail incentives | Campaign wizard; local issue/redeem-once vouchers and bounded savings | Retailer agreements, campaign eligibility, server inventory/limits, signed unique vouchers, atomic redemption, refunds and settlement | Concurrent redemption and expiry tests; real financial liability approved before launch |
| Reports and scheduling | Filtered CSV, print, schedule preview | Scoped report queries, immutable source snapshots, export audit, secure download expiry, approved recipients, scheduler and retention | Export permissions and small-group privacy checks; no scheduled delivery from browser state |
| Security and compliance | Existing server security preserved; synthetic consent/correction/audit views | Threat model, POPIA review, access minimisation, retention/deletion jobs, encryption/key rotation, incident handling, data-subject rights and external immutable audit | Security review, restore tests, access review, DPIA where required and operational ownership |

## Proposed service boundaries

Use stable source IDs and tenant scope on beneficiaries, merchants, transactions, interventions, challenges, communications, verification requests, campaigns, vouchers and events. The frontend types are presentation contracts, not an approved production database schema. Version requests, validate them server-side and return provenance/freshness alongside metrics.

Introduce authenticated services behind the existing API boundary in stages: identity and scope; read-only institutional ingestion; merchant evidence; education and communications; intervention orchestration; independently approved payment actions; then incentives and scheduled reports. Keep secrets in server-managed environment configuration. Do not use `VITE_*` credentials or accept client role/workspace claims as authority.

## Sandbox migration and review

The new local snapshot uses `lebati-sandbox-v1`. It imports existing fictional workspace IDs on first use. Existing record administration and licensed geographic cohorts retain their stores and behaviour; they are not bidirectionally synchronised with new sandbox actions. Production needs a single authoritative server model and migration/reconciliation plan. Browser storage is user-editable, single-device and unsuitable for durable audit, secure tenancy or personal data.

Review the feature branch locally before authorising any preview or production deployment. No production environment variables or deployment configuration were changed in this phase.
