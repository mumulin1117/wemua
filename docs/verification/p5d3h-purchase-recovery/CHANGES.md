# 本批文件

- `h5/src/locales/en.json`、`th.json`：claimed提示改为尚无确认结果，避免断言Apple仍处理。
- `h5/tests/wallet-purchase-ui.spec.ts`：新增8项四宽英泰claimed冷上下文、不加币、不重买、可检查与文本布局；默认截图落test-results。
- `h5/tests/wallet-ui.spec.ts`：默认截图落test-results，支持共用本轮证据环境变量，避免旧默认历史目录覆写。
- `h5/tests/fixtures/platform.json`：由既有生成器同步英泰测试标签，业务ID/商品配置不变。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：临时NativeStore真实权限拒写/原字节/CAS恢复测试，未改生产NativeStore。
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：实际付款/真实拒写/进程结束/权限恢复/一次补交付；存活宿主取消清理与PID核对。
- `h5/scripts/prepare-purchase-touch-run.py`：QA runner专用UUID/语言编排、cleanup限定临时anchor部署；无产品启动开关或Bridge变更。
- `h5/scripts/run-purchase-io-qa.py`：严格两个QA UDID/隔离Bundle/owner/path检查，当前容器重查、真实errno、宿主结束验证、finally恢复权限；不恢复业务字节。
- `h5/scripts/verify-purchase-io-qa.py`：只读核对拒写证据、进程边界、两次重启同一SDK结果、旧财务记录与当前权限。
- `AGENTS.md`、`docs/WEMUA_H5_MIGRATION_PLAN.md`及本目录：分项证据、失败、版本、数据/视觉边界与剩余门槛。

生产原生可执行仍与D3G相同；Bridge26/schema1/正式开关false保持，无新商品映射、数据库、原生业务页面或真实后端。
