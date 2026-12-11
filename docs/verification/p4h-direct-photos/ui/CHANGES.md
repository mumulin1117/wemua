# P4-H 私信照片产品页面：文件与影响

本批承接[照片依赖层](../foundation/README.md)，将已有能力接入 Vue 产品页面。没有新增 Bridge 方法、Web 数据库、schema 版本或真实通信。仓库原有未提交改动保留，不整包 stage/commit。

- `h5/src/components/RoomPhotoComposer.vue` 删除，提取为 `ChatPhotoComposer.vue`，由 `RoomChatPage.vue` 与 `DirectChatPage.vue` 共用。目标使用稳定 roomID/conversationID，私信不执行房间加入。系统选择、恢复、保留、丢弃、重试、未知结果重读与明确发送共用同一条实现。
- `h5/src/components/DirectChatPage.vue`：真实 Photos/Camera 托盘、独立候选冷恢复、照片气泡与同一个 PhotoViewer、弹层期间阻止底层操作和提前已读、关闭后按可见消息记录已读。发送照片保留独立文字草稿；已保存历史在受限会话仍可只读查看。Expression/Location 继续提供可关闭的未开放说明。
- `h5/src/styles/direct.css`：依据 L26 的私信容器、L72 的 116×150 照片及 L74 的附件托盘建立布局。托盘背景用 ImageIO 按原 PNG 内嵌 sRGB 渲染得到的 28；Safe Area 外沿同色，长泰语/小可用高度可伸缩。不能称缺失 DDS 的原始填充值已经取得。
- `h5/src/components/PhotoImage.vue`：私有媒体 URL 增加每次挂载、当前账号、重试次数的临时查询标识，迫使新查看/重试经过原生授权边界，避免复用 WebKit 已解码图片。持久化仍仅保存原 mediaID；查询参数不授予读取权，原生按路径 ID 和当前会话校验。
- `h5/src/locales/en.json`、`th.json`：附件未开放说明；语言仍仅在 Settings 切换。
- `WemuanoneBed/WemuanoneBed/NativeStore.swift`：仅修正无变化的天气投影提交重新排列整表的问题。当前账号天气行完全相等时保留原有完整数组；真正修改天气仍走原所有者合并。没有增加原生照片业务或更改凭证/文件权限。
- `h5/tests/direct-photos-ui.spec.ts`：新增 13 项（含英泰×320/375/390/430），覆盖真实业务服务的候选、发送、文字保留、查看器、冷恢复、失败/取消/重试、拉黑历史、图片失败及 URL 账号隔离。
- `h5/tests/direct-ui.spec.ts`、`fixtures/room-photo-fixture.ts`、`photo-fixture.ts`：原附件测试改验真实托盘和未开放入口；照片夹具匹配带临时 query 的真实资源请求，不取消已有房间/发布回归。
- `h5/tests/fixtures/generate-direct-photo-ui.mjs`、`generate-direct-photo-probe.mjs`、`generate-direct-ui.mjs`、`direct-photo-runtime-probe.ts`、`platform.json`：H5 拥有 QA 文本/身份/数据及当前 Vue→唯一 Bridge→真实 JPEG 读取探针，不打包进产品。
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：test49–53 系统选择取消、实际选图/保留/冷恢复、英泰、A/B、明确发送、图片查看、丢弃、最终托盘色与已存图片。test50 实际开启并恢复系统 Reduce Motion。旧私信附件断言更新为托盘内明确反馈。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：新增无变化天气数组顺序回归；实际当前 Vue 资源探针增加图片解码/伪造 query 仍拒绝第三方，15 个标志均须为真。
- `h5/scripts/verify-direct-photo-ui-bundle.py`：只读复用同一数据审计并核对 dist、同步、普通 Release 和实际已装的全部资源及可执行文件。
- `h5/scripts/run-direct-photo-ui-qa.py`：仅允许两台专用模拟器，执行 UI 后只读检查账号、消息、草稿、文件和无关业务。安装后重新获取真实容器路径；不写入/恢复/清除 App 数据。
- `h5/dist`、`WemuanoneBed/WemuanoneBed/H5`：生产构建与同步产物。文档/契约/清单仅更新本批有证据的子项。

## 业务、账号与数据

认证/注册规则与路由未改变。实际测试使用既有 QA A/B，不新建账号；原 SE/Max 的 4/6 个账号与每台 19 条房间消息保留。每台在原 4 条私信基础上刻意保留 1 条实际照片消息（总 5 条）、1 个所选 JPEG 与 sidecar；第二次候选丢弃，未保留残余文件。原文字草稿先保留验证，再通过真实输入框清空专用 QA 文本。接收方仅能读取保存后的所选附件，不能读取候选、inspect/release 发送者文件，第三方不授权。

初次产品流程暴露原生既有的天气数组顺序变化：行内容未变，但原整份 JSON 不再逐字节相同。已单独记录原顺序与变化后顺序的摘要，不还原 JSON 掩盖事实；上述最小修正及新增回归要求后续提交不再重排。其他原保护文件（备份/媒体/回执）逐字节检查，见最终审计。

## iOS 与未完成边界

继续单次键盘避让、内部滚动和原生唯一资源通道。实际设备为 SE375 与 Max440，Web 另验要求的四宽度。本批照片不要求编辑时弹键盘；不能据此关闭既有 Max 冷聚焦完整软件按键矩阵失败或旧标题间歇上移缺口。模拟器 Camera 明确不可用，不当实体相机/权限通过；用户暂不使用实体机、暂不登录蓝湖。精确字体、根渐变、完整 Schema、其他设备与实际系统权限继续登记。
