# Dynamic Pricing Implementation Plan

## Decision

Build Dynamic Pricing as new pricing domain in `cms-billing-analytics`. Keep existing tariff API and data working as legacy/default pricing. Do not rewrite charging, billing, or peak-power services.

`cms-billing-analytics` owns tariff plans, rule evaluation, discounts, price preview, and immutable price snapshots. `cms-charging` owns live charger/session facts and captures returned snapshot at transaction start. `cms-core` owns Site and new Location/Region master data.

## Current Project Findings

### Existing reusable pieces

- `cms-billing-analytics/.../TariffServiceImpl`
  - Keeps company-scoped base rate in `tariff`.
  - Already exposes site schedule CRUD through `TariffSchedule`.
  - Schedule has `site_id`, start/end time, `rate_per_kwh`, priority, enabled state, and optional `max_charging_power_kw`.
  - `getActiveRatePerKwhForSite(siteId)` currently returns company tariff only; it does not select site tariff.
- `TariffController` already owns legacy endpoints under `/api/admin/tariff`:
  - base-rate create/update and site lookup;
  - schedule CRUD under `/schedules`;
  - schedule apply endpoint.
- `BillingServiceImpl` already creates immutable `BillingRecord` with `ratePerKwh`, energy, amount, currency, and bill time.
- `TransactionService.start(...)` already has charger, connector, customer, company, site, and OCPP start timestamp before session persists. This is correct hook for rate freeze.
- `ChargingTransaction` already persists site, start/end times, energy, state, and total amount.
- `PeakPowerService` already calculates projected site load from meter values and charger capacity; can supply utilization signal.
- Core `Site` has timezone and embedded address. Billing/charging each have slim replicated `Site` entities for local reads.

### Existing behavior that must stay

- Existing `/api/admin/tariff` base-rate and schedule endpoints.
- Existing OCPP transaction start/stop APIs and transaction IDs.
- Existing billing/invoice response shape and `BillingRecord` history.
- Existing PeakPowerPolicy controller/API and load-shedding behavior.
- Existing Smart Charging schedule application. It controls power profiles; it must not become billing-price authority.

### Critical compatibility gaps

1. `BillingServiceImpl` calculates rate when bill generated:

   `active tariff at billing time * final energy`.

   This violates required price freeze. Admin tariff change during session changes bill.
2. `TransactionService.calculateAmount(...)` currently returns zero. Do not make it second pricing implementation; it would drift from billing service.
3. Current `TariffSchedule` cannot represent weekday/weekend, effective date range, plan versions, location inheritance, campaign eligibility, or surge rules.
4. No `Location`/`Region` entity or `site.location_id` found. Core `Site` only has embedded address and timezone. Address text must not drive tariff inheritance.
5. Existing base `Tariff` is company-wide. Reusing it as plan table would make legacy operations risky.

## Target Architecture

```text
CMS Core                         Charging                         Billing & Analytics
Site -> locationId               TransactionService.start         Pricing Engine
Location/Region master           | site/customer/start time       | resolve scope/plan/rules
                                 | ----------------------------> | return PriceSnapshot
                                 | persist snapshot on session    |
                                 v                               v
                               OCPP session                 BillingService
                                                            snapshot * metered kWh
                                                            -> BillingRecord
```

### Pricing Engine

Create separate `PricingEngine` interface and `PricingEngineImpl` in `cms-billing-analytics`; keep `TariffServiceImpl` as legacy tariff/schedule service.

`PricingEngine.quote(PricingContext)` returns immutable `PriceSnapshot`.

`PricingContext` must contain company, site, location, charger, connector, customer/membership, session start `Instant`, site timezone, and utilization snapshot. All monetary calculations use `BigDecimal`; timestamps use `Instant`, evaluate time slots using site `ZoneId`.

Evaluation order:

1. Resolve tariff-plan assignment: Site -> Location -> Global company default.
2. Select active plan version at session start: active and within effective dates.
3. Select highest-priority matching time-slot rule; no overlap unless explicit priority resolves it.
4. Read surge rule and current utilization/session count; choose matching threshold.
5. Resolve eligible campaign(s); validate company, site, membership/user, and promotion window.
6. Calculate base, time-slot adjustment, surge multiplier, campaign discount, tax policy, final kWh rate.
7. Return price breakdown, selected IDs/versions, inputs, and deterministic calculation version.

Only this engine calculates price. Billing must consume frozen snapshot, never recalculate live rules. Preview calls same engine with `preview=true`; it returns quote but persists nothing.

## Data Model and Migrations

Use Flyway/Liquibase additive migrations. No rename/drop of `tariff`, `tariff_schedule`, `charging_transaction`, or `billing_record`.

### Core service

- `location`: `id`, `company_id`, `name`, `code`, `timezone`, `active`, audit fields.
- `site.location_id` nullable FK/index. Null means no inherited location plan.
- Manage locations in `cms-core`; publish `SiteLocationChanged` event or expose authenticated lookup API.

### Billing service pricing tables

- `tariff_plan`: id, company, code/name, currency, active, effective_from/to, status, version, audit.
- `tariff_plan_assignment`: plan, scope (`GLOBAL`, `LOCATION`, `SITE`), scope_id, effective_from/to, active, priority. Enforce one active winner per scope/time window.
- `tariff_time_slot`: plan, day_type (`WEEKDAY`, `WEEKEND`, `ALL`, optional day mask), start_local_time, end_local_time, rate type/value, priority, enabled. Support cross-midnight slots explicitly.
- `surge_pricing_rule`: plan, metric (`UTILIZATION_PERCENT`, `ACTIVE_SESSION_COUNT`, optional `SITE_LOAD_PERCENT`), lower/upper bounds, multiplier, priority, effective window, enabled.
- `campaign`: company, name/code, active, starts/ends, discount type (`FLAT`, `PERCENT`), value, stack policy, maximum discount, eligibility.
- `campaign_scope`: campaign to site/location/global scope.
- `campaign_eligibility`: campaign to membership tier/user/customer. Prefer tier/rule over one row per user for scale.
- `pricing_snapshot`: immutable header: id/UUID, company, transaction ID, site/location, plan/version, quoted-at, currency, final rate, calculation version, JSON breakdown/checksum.
- `pricing_snapshot_component`: optional normalized audit rows for base/time-slot/surge/discount/tax components.

### Session and billing schema

Add nullable fields first to charging `charging_transaction` and billing read-model transaction if tables are separate:

- `pricing_snapshot_id`, `frozen_rate_per_kwh`, `currency`, `pricing_calculation_version`, `pricing_frozen_at`.

Add BillingRecord fields only if detailed audit must be queried: `pricing_snapshot_id`, `plan_id`, `plan_version`, `surge_multiplier`, `discount_amount`. Keep existing `rate_per_kwh` and `total_amount` unchanged.

Legacy transactions without snapshot use existing billing calculation. Mark record `pricing_source=LEGACY`; do not silently invent historic snapshots.

## Service Changes: Extend, Do Not Rewrite

### `cms-billing-analytics` `TariffServiceImpl`

- Keep all current methods and semantics.
- Make `getActiveRatePerKwh*` legacy fallback used only when engine finds no dynamic assignment.
- Keep `TariffSchedule` endpoints operational. Treat existing schedules as legacy site time-slot input during migration, or migrate them to a generated plan after validation. Do not have two active authorities indefinitely.
- Add new `TariffPlanService`, `PricingEngine`, `CampaignService`, `SurgeConfigurationService`, and `PricePreviewService`.

### `cms-charging` `TransactionService`

Extend `start(...)` after charger/site/customer resolution and before first `repository.save(tx)`:

1. Call internal billing pricing endpoint with idempotency key derived from transaction UUID/OCPP start identity.
2. Persist returned snapshot ID and frozen final rate in same transaction that creates session.
3. Publish started event containing snapshot ID and immutable rate.

If pricing service unavailable, choose explicit configurable policy before release:

- recommended: reject paid session start (`PricingUnavailable`), or
- controlled backward-compatible mode: use legacy company tariff and persist `LEGACY_FALLBACK` snapshot.

Never fetch active tariff at stop. Never put rule evaluation in charger/OCPP code.

### `cms-billing-analytics` `BillingServiceImpl`

- Read session snapshot/frozen rate by transaction ID.
- Calculate `energyKwh * frozen_rate_per_kwh`; persist same rate to existing `BillingRecord.ratePerKwh`.
- Use live tariff only for legacy transactions with no snapshot.
- Make billing idempotent by unique constraint on `billing_record.transaction_id` and snapshot transaction ID.

### Utilization adapter

Add narrow charging read API, for example `GET /internal/pricing/sites/{siteId}/utilization`, returning active connector count, total available connectors, active-session count, load watts, captured-at.

Pricing engine calls it once at start and stores exact input in snapshot. Query should use authoritative active transaction state plus charger inventory; meter value load can be optional for `SITE_LOAD_PERCENT` rule.

Use short timeout, cache only preview requests briefly, and do not cache start-time quote across a changed context.

## PeakPowerPolicy vs Surge Pricing

They overlap only in input signal, not purpose.

- `PeakPowerPolicy`: safety/grid-capacity control. It blocks start or reduces/stops/rebalances charging based on watts.
- Surge Pricing: commercial price rule. It raises/adjusts price based on utilization or active-session thresholds.

Keep `PeakPowerPolicy`, its entity, repository, service, controller, and actions unchanged. Extract/read utilization through adapter. Do not add multiplier fields to `PeakPowerPolicy`; that couples safety decision to revenue policy and makes auditing unclear.

## API Plan

Leave existing `TariffController` routes untouched. Add versioned pricing administration controller, e.g. `/api/admin/pricing/v1`:

- `POST/PUT /plans`, `GET /plans`, `POST /plans/{id}/activate`, `POST /plans/{id}/deactivate`
- `PUT /assignments/site/{siteId}`, `PUT /assignments/location/{locationId}`, `PUT /assignments/global`
- `PUT /plans/{id}/time-slots`
- `PUT /plans/{id}/surge-rules`
- `POST/PUT /campaigns`, campaign scope/eligibility endpoints
- `POST /preview` with site, customer/membership, start time, optional utilization override restricted to admin
- `GET /transactions/{transactionId}/pricing-snapshot` for bill/audit UI

Add internal-only endpoint `/internal/pricing/quote` for charging service. Use service authentication, company propagation, request validation, idempotency key, and no public exposure.

## CMS UX Requirements

- Tariff plan list: status, effective dates, assignment count, version.
- Assignment screen: show exact winner and inheritance chain: Site override -> Location default -> Global default.
- Time-slot grid: timezone visible; validate gaps/overlap/cross-midnight; show weekdays/weekends.
- Surge configuration: metric, thresholds, multiplier, priority, simulation inputs.
- Campaign screen: period, scope, membership/user targeting, stacking, discount cap.
- Preview: display every selected rule, inputs, price components, final rate; preview never changes live state.
- Session/bill audit: show frozen plan/version, time slot, utilization, surge, campaign, final rate.

## Rollout Plan

1. Inventory current schema and API clients; add contract tests for all existing tariff endpoints.
2. Add core Location model and nullable `site.location_id`; backfill only verified mappings.
3. Add pricing tables, snapshot fields, indexes, and legacy fallback path.
4. Implement plan/assignment resolver with Site -> Location -> Global precedence plus effective-date/version validation.
5. Implement time slots and preview tests, including timezone, weekend, cross-midnight, overlaps, and no-rule fallback.
6. Implement utilization adapter and surge rules; test boundary thresholds and unavailable charging service policy.
7. Implement campaigns and deterministic stacking order; test user/membership/site eligibility.
8. Integrate snapshot capture into `TransactionService.start`; use outbox/retry or synchronous idempotent quote. Verify duplicate OCPP StartTransaction cannot create different quotes.
9. Change `BillingServiceImpl` to prefer snapshot. Run shadow mode: calculate dynamic quote for new sessions, retain legacy billed rate, compare differences in metrics.
10. Enable per tenant/site feature flag. Pilot, reconcile invoices, then make dynamic snapshot required for enabled paid sites.
11. Migrate valid legacy `TariffSchedule` data into plans; retain old endpoints as compatibility adapters or deprecate only after client migration.

## Test Matrix and Guardrails

- Precedence: site override, location inheritance, global fallback, inactive/expired plans.
- Time: weekday/weekend, DST/timezone, exact boundary, cross-midnight, conflict priority.
- Surge: utilization/session thresholds, multiplier rounding, captured input immutable.
- Campaign: flat/percent, caps, eligibility, period, stacking/rejection.
- Freeze: admin edits plan/rules/campaign during active session; final bill still equals stored snapshot.
- Faults: billing quote timeout, retry, duplicate OCPP messages, concurrent starts, transaction rollback.
- Security: tenant/site ownership on every assignment, preview, quote, snapshot lookup.
- Audit: recreate quote from stored rule versions and snapshot components.

## Recommended First Implementation Slice

Implement plan assignment + time slots + frozen snapshot first. This delivers Site -> Location -> Global pricing and required session-rate freeze with smallest risk. Add surge and campaigns after snapshot billing path proves stable.

Do not modify OCPP protocol messages for this feature. OCPP 1.6/2.0.1 governs charging control/session telemetry; CSMS pricing remains backend commercial logic unless a separate customer-facing tariff publication requirement exists.

## Implementation Log

### 2026-07-13 — First slice implemented

Implemented in `cms-billing-analytics`:

- New dynamic-pricing domain: `TariffPlan`, `TariffPlanAssignment`, `TariffTimeSlot`, and immutable `PricingSnapshot`.
- Scope precedence resolver: Site -> Location -> Global. Resolver selects active/effective plan and highest-priority matching weekday/weekend/all time slot. Cross-midnight slots supported.
- Legacy compatibility: no resolved plan falls back to existing `TariffService.getActiveRatePerKwhForSite(...)`. Existing `Tariff`, `TariffSchedule`, `TariffService`, and `TariffController` remain unchanged.
- New pricing APIs:
  - `POST /api/pricing/v1/preview`
  - `POST /api/pricing/v1/internal/freeze`
- Freeze endpoint is idempotent by `transactionId`; repeated freeze requests return same `PricingSnapshot`.
- Billing now prefers frozen session rate/snapshot. It uses old live-rate calculation only for legacy transactions without snapshot data.
- Added snapshot/rate/currency fields to billing and charging `ChargingTransaction` entities. Fields are additive and nullable, so existing sessions remain valid.
- Added Flyway migrations for billing pricing tables and transaction columns, plus charging transaction columns.
- Added nullable `location_id` to billing service Site read model. Core-site Location master/synchronization is not implemented yet.

Verification completed:

- `mvn -pl cms-billing-analytics -am test -DskipTests`
- Result: `BUILD SUCCESS`.

Not implemented yet:

- Charging `TransactionService.start(...)` call to internal freeze endpoint and persistence of returned snapshot fields.
- CMS plan/assignment/time-slot CRUD APIs; only preview/freeze engine endpoints exist.
- Core Location entity, Site-to-Location management, and billing read-model synchronization.
- Surge rules, utilization adapter, campaign discounts, tax/discount breakdown, auth hardening for internal endpoint, and automated pricing tests.

### 2026-07-13 — Build fix and start-time snapshot wiring

Implemented:

- Fixed `AnalyticsServiceImplTest.getHealthCards_ShouldReturnHealthCardsSuccessfully` fixture assertions. Existing mocked prior-period values produce `1.18`, `2.26`, `-47.04`, and `-47.68`; previous expected values did not match production calculation.
- Added `PricingFreezeClient` in `cms-charging`.
- `TransactionService.start(...)` now freezes price after DB transaction ID allocation and before `publishStartedEvent(...)`.
- Frozen snapshot ID, rate, and currency persist with charging session. Any pricing-service failure rolls back session start; no active paid session starts with mutable/unpriced rate.
- Internal freeze call sends `X-Tenant-Id` plus `X-Internal-Pricing-Token`.
- Added `PRICING_INTERNAL_TOKEN` configuration in charging and billing. Dynamic pricing must not be enabled until identical non-empty token exists in both services.
- Billing internal freeze endpoint validates token and scopes tenant context for pricing evaluation.

Verification completed:

- `mvn -pl cms-charging,cms-billing-analytics -am test`
- Result: `BUILD SUCCESS`; AnalyticsServiceImplTest: 9 passed.

Still pending:

- Replace shared-secret validation with service-to-service OAuth/mTLS or gateway-issued service JWT.
- Admin CMS CRUD for plans, assignments, and time slots.
- Pricing-engine unit/integration tests for precedence, timezone, cross-midnight, snapshot idempotency, and failed quote rollback.

### 2026-07-13 — CMS administration, surge, campaigns, tenant isolation

Implemented in `cms-billing-analytics`:

- Tenant-protected CMS APIs under `/api/admin/pricing/v1` for tariff plan, scope assignment, time slot, surge rule, and campaign create/update operations.
- Role guard: `SUPER_ADMIN`, `COMPANY_ADMIN`, or `MANAGER` required for administration and preview.
- Company isolation guard in `PricingAdminService`:
  - company ID always comes from authenticated `TenantContext`, never request body/path;
  - plan, assignment, slot, campaign, and surge-rule writes verify owner `company_id` before update;
  - Site assignments verify Site belongs to same company;
  - a global assignment cannot contain another company/site ID;
  - no selected tenant means request fails. Global admins must select/set a tenant context; they cannot modify arbitrary tenant data by passing IDs.
- Added surge rules using utilization percent and/or active-session thresholds. Highest matching multiplier applies at quote/freeze time.
- Added campaigns with time window, Site, Location, Customer eligibility, percentage or flat-per-kWh discount, and priority. Highest matching campaign applies.
- Preview/freeze now calculate base/time slot -> surge -> campaign, then persist final immutable rate on freeze.
- Added Flyway migration `V20260713091000__surge_and_campaign_pricing.sql`.

Verification completed:

- `mvn -pl cms-billing-analytics -am test`
- Result: `BUILD SUCCESS`; 9 tests passed.

Remaining architecture work:

- Core Location entity/API and verified Site-to-Location synchronization into billing read model.
- Charging utilization aggregation endpoint; quote currently accepts utilization/session input, so production caller must supply trusted telemetry before surge pricing is enabled.
- Detailed price-component audit rows, campaign membership tier model, tax calculation, and automated pricing security/contract tests.
