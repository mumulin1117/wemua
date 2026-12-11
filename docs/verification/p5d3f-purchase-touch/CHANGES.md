# 本批文件与作用

仅测试、工具、记录变化，生产 Vue/原生业务与 Bridge 均未修改。

- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：新增独立绑定隔离 Bundle 的 WemuaPurchaseTouchUITests；实际系统触摸、审核取消、SDK待批准/到账、四次进程重启、英泰与系统Reduce Motion恢复。原测试类的App绑定不改。
- `h5/tests/fixtures/generate-purchase-touch-ui.mjs`：由已有EN/TH文案生成测试标签；沿用H5测试账号及用户500 Coins商品，未加入产品资源。
- `h5/tests/fixtures/platform.json`：生成的purchaseTouchUI测试配置；其他业务夹具保留。
- `h5/scripts/prepare-purchase-touch-run.py`：只读校验隔离普通App与生产H5一致，生成只包含新UI类/隔离App的xctestrun，不写项目或业务数据。
- `h5/scripts/verify-purchase-touch-qa.py`：只读检查隔离容器信用/唯一交易/原生认领/回执/确认意图一致、抽卡0、安装资源相同；不导出完整账号资料或凭证。
- `AGENTS.md`、`docs/WEMUA_H5_MIGRATION_PLAN.md`：补有证据的本批进度，保留独立未完门槛。
- 本目录：README、截图/索引/manifest、测试日志、Web/XCTest摘要、原App和隔离容器审计、SOURCE_BOUNDARIES版本说明。

构建路径：隔离普通App `/tmp/wemua-p5d3f-isolated/Build/Products/Release-iphonesimulator/WemuanoneBed.app`；UI产物 `/tmp/wemua-p5d3f-ui/Build/Products`；原App普通Release `/tmp/wemua-p5d-production/Build/Products/Release-iphonesimulator/WemuanoneBed.app`。

原始最终结果 `/tmp/wemua-p5d3f-{se,max17}-touch-v7.xcresult`；v1/v3/v4/v5/v6原失败/部分结果仍在各自原路径，不覆盖或清除。测试只用两台17.5专用模拟器，26.5原App只做只读审计。
