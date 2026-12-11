# P5-D2 changed files

- h5/src/components/WalletPage.vue, h5/src/styles/wallet.css: L23 Vue read-only wallet, actual balance, seven stable packs, SDK-only price, selection and scroll, explicit loading/cancel/failure/missing states. Continue remains disabled with a visible explanation; no payment is initiated.
- h5/src/main.ts: registers the scoped wallet stylesheet.
- h5/src/services/products.ts: account-bound ephemeral catalog session, exact DTO validation, cancellation and late response rejection.
- h5/src/services/bridge.ts: only existing wemua transport; iap.products and iap.cancel are read-only and cannot poison business writes after cancellation.
- h5/src/components/MainApp.vue, SkySecretsPage.vue, h5/src/business/rules.ts: legal wallet route, real Sky Secrets balance entrance, source stack and scroll restoration.
- h5/src/locales/en.json, th.json: all wallet and platform errors; language entry remains Settings.
- h5/resources/local-images.json, h5/scripts/prepare-resources.py: original 82/37 point coin PNGs, generated trusted catalog from the same user mapping; no reference prices in production.
- h5/src/generated/iap-products.json, assets.json, h5/public: generated local catalog/image paths, two original coin images and provenance; reproducible through resources/build, never edited as a second catalog.
- WemuanoneBed/WemuanoneBed/NativeStoreKitFoundation.swift: ephemeral authenticated SDK lookup coordinator, owner/epoch, deadline, exact cancellation, trusted mapping validation. No purchase calls added.
- WemuanoneBed/WemuanoneBed/H5ContainerController.swift: same-handler 22 methods, cleanup on background/reload/failure/close/session change; no second transport or persisted store.
- h5/tests/products-client.spec.ts, wallet-ui.spec.ts and WemuaStoreTests.swift: local fixtures and real SDK/WK evidence kept distinct.
- h5/dist and WemuanoneBed/WemuanoneBed/H5: production build and resource sync.
- docs/h5-migration/contracts.json and verification records: read-only contract, source boundaries, build/test/data/visual evidence.
- h5/scripts/verify-wallet-catalog.py: read-only three-device protected-byte and installed ordinary-production audit; never restores data.

Schema1 and the same protected JSON remain. No NativeStore, account credential, draw accounting or CoinCredit writer changes in this batch. No real purchase, grant, refund or coin consumption.
