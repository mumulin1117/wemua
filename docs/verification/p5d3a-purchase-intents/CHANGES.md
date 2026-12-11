# P5-D3A changed files and purpose

- h5/src/business/purchases.ts: Vue-owned immutable purchase intention IDs, quoted SKU/display text, review/app-confirm/cancel, one unresolved request, idempotency and cold snapshot. An app confirmation never proves a system purchase or grant.
- h5/src/business/runtime.ts, models.ts and h5/src/services/state.ts: same BusinessRuntime dispatch and account-only DTO; optional fields do not initialize legacy accounts.
- h5/src/data/ownership-schema-v1.json: the same owner-key deletion rule for intentions in the primary and migration backup.
- h5/src/locales/en.json and th.json: purchase intention failures; no new language entrance or product UI.
- WemuanoneBed/WemuanoneBed/NativeStoreKitFoundation.swift: NativePurchaseIntentBoundary type/ownership/append-only/immutable-decision integrity; it does not choose an SKU, start a system purchase or grant Coins.
- WemuanoneBed/WemuanoneBed/NativeStore.swift: authenticated account projection and preservation of other accounts; merges through the existing protected CAS file only.
- h5/tests/purchase-intents.spec.ts and memory-platform.ts: current Vue rules and account projection fixtures, explicit failure/unknown acknowledgement/concurrency/old-state/deletion coverage.
- h5/tests/fixtures/purchase-intents.json, purchase-runtime-probe.ts, generate-purchase-intent-probe.mjs: H5-owned temporary data and a current Vue to existing Bridge to NativeStore probe.
- h5/tests/fixtures/platform.json: 11 related embedded probes explicitly listed in SOURCE_BOUNDARIES regenerated after the shared runtime changed. Separate historical UI-preparation artifacts are not claimed as current product-UI coverage.
- WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift: immutable fields, invalid authority, foreign ID/cross-account isolation, failed atomic confirm, actual current Vue roundtrip, main/backup deletion and cold re-read.
- h5/tests/wallet-ui.spec.ts: configurable evidence output keeps new runs separate from historical wallet screenshots.
- docs/h5-migration/contracts.json, iap-product-catalog.json and WEMUA_IAP_CONFIGURATION.md: intention dependency contract and corrected outdated configuration-only wording; IDs, quantities and productionEnabled=false unchanged.
- h5/dist, WemuanoneBed/WemuanoneBed/H5 and generated resources: current production build and iOS synchronization.

Schema1,22 same-handler methods, the existing password and verified StoreKit grant boundaries remain. Wallet Continue remains disabled. No production SDK purchase dispatch, result handling, automatic listener, refund or real-account intention is enabled by this dependency.
