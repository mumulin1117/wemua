# Files and responsibilities

- `h5/src/business/profileEditor.ts`: normalization, validation, entitlement recheck, optimistic editor baseline and idempotent save receipt.
- `h5/src/business/models.ts`, `h5/src/services/state.ts`: optional owner public-profile model, no schema bump.
- `h5/src/business/runtime.ts`: Vue save intent, owner snapshot and explicit published interests preferred for recommendations.
- `h5/src/business/connections.ts`: actual public bio/interests only from the explicit publication field; demos remain separate.
- `h5/src/components/ProfileEditPage.vue`, `h5/src/styles/profile-edit.css`: L8 component, local form/candidates, safe header/footer, keyboard-contained inner scrolling, ResizeObserver cleanup, local modal isolation and failure/unknown recovery.
- `h5/src/components/MainPage.vue`, `MainApp.vue`, `h5/src/business/rules.ts`, `h5/src/main.ts`: real entry, route/container and stylesheet. Complete L84 redesign is outside this batch.
- `h5/src/assets/ProfileEditCamera.svg`, `ProfileEditShield.svg`, `ProfileEditRemove.svg`: unchanged original slice bytes copied from this batch's design cache.
- `h5/src/locales/en.json`, `th.json`: editor copy; existing language entry stays Settings-only.
- `WemuanoneBed/WemuanoneBed/NativeStore.swift`: minimal public leaves projection only, no profile business command, no new Bridge or storage.
- `h5/tests/profile-edit-business.spec.ts`, `profile-edit-ui.spec.ts`: meaningful save/cancel/failure/stale/receipt/grapheme/qualification and four-width tests.
- `h5/tests/profile-ui.spec.ts`: evidence directory override/default corrected to avoid historical output overwrite.
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`: selected temporary-store public leaves/privacy/foreign mutation test.
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`: real isolated QA keyboard/save/cold restore/Thai/discard/Reduce Motion test.
- `h5/tests/fixtures/generate-purchase-touch-ui.mjs`, `h5/tests/fixtures/profile-edit.json`, generated `platform.json`: labels and owned sample values for the existing isolated UI runner only.
- `h5/scripts/prepare-purchase-touch-run.py`: adds the exact new test to the existing test-only whitelist.
- `h5/dist`, `WemuanoneBed/WemuanoneBed/H5`: generated production output, **331 files including bundle manifest**, no remote design/developer paths.
- `docs/h5-migration/contracts.json`, inventory, product rules, migration plan and AGENTS: scope, provisional limits, evidence and remaining gates.

No StoreKit financial code, product map, balance rule or refund entry changed. Production bridge remains 26 methods/schema1. Original data is byte-identical; isolated QA only performs its recorded profile/navigation/settings writes, and the existing observation clock may advance.
