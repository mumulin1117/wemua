# 文件与影响

- `h5/src/services/pngSequence.ts`：单次4000ms时钟、至多三槽、真实PNG读取/位图释放/取消。
- `h5/src/components/SkyShufflePlayback.vue`：L42共用组件，加载/失败/重试/跳过，系统偏好和离页清理。
- `h5/src/components/SkySecretsPage.vue`：保存新选择后临时播放，再进入同一选卡页；恢复已有选择不重播，返回沿原事务取消。
- `h5/src/styles/sky-secrets.css`：L42文字规格、可伸缩contain区域、底部光晕和短屏规则。
- `h5/src/locales/en.json`、`th.json`：同一组稳定翻译键，英语/泰语；不新增语言入口。
- `h5/resources/sky-shuffle.json`、`h5/scripts/prepare-resources.py`：90张原文件路径、SHA256、用户时长及本地打包。`src/generated/sky-shuffle.json`/public/dist/原生H5为对应产物。
- `h5/tests/sky-shuffle-ui.spec.ts`：13项Web操作/四宽双语/计时/释放/错误/恢复；指标与截图可重现。
- `h5/tests/fixtures/generate-sky-shuffle-probe.mjs`、`platform.json`、`WemuaStoreTests.swift`：实际WKWebView和临时NativeStore原PNG/时钟/像素/冷恢复及真实系统Reduce Motion验收，不写真实QA账号。
- `h5/scripts/verify-sky-shuffle.py`：只读原始帧/原生包对比；既有verify-sky-completion.py用于主/备份/媒体/回执及全部安装产物校验。
- AGENTS、迁移计划、动画接收、契约与设计清单：更新用户4秒决定和分项进度；P5-C旧证据作为历史保留，未把缺少export fps继续当作实现阻塞。

动画未改登录/注册校验、账号资料、钱包、抽卡概率/免费次数/收费条件或持久化schema；不新增Bridge。

工作区先行的StoreKit基础文件、NativeStore私有摘要保护、IAP配置资源与两项测试属于独立P5-D1：见[支付记录](../p5d-storekit-foundation/README.md)。该草稿尚有本地SDK失败，未通过Bridge或产品页启用；其原生删除账号最小防重放摘要设计不是动画所需数据变更。
