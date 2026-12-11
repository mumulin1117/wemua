# P4-J 私信位置修改清单

2026-11-16。本批仅私信位置及复用组件，仍为本地账号间的持久化消息，不接真实通信。

- `h5/src/business/directLocations.ts`：独立候选、明确替换/丢弃、确认发送、严格四字段位置、重复提交及未知结果重读；已保存结果不清新候选，受限会话允许本人清理。
- `h5/src/business/directMessages.ts`：位置消息类型、严格解析、本人私有候选 Snapshot、跨意图 ID 保留。`runtime.ts` 分发同一 Vue 服务。
- `directPhotos.ts` / `directVoices.ts` / `directExpressions.ts`：对称保护位置候选 ID，避免其他附件/文字重用。
- `h5/src/data/ownership-schema-v1.json`：同一删号归属清单处理失效会话位置候选；不新增第二份删除逻辑。
- `h5/src/components/LocationSelector.vue`：房间与私信共用目标参数，私信明确确认/Keep，已限制会话只读及本人丢弃；后台取消读取，未知替换保存未生效时保留刚选的新点。房间原有确认加入不变。
- `DirectChatPage.vue`：真实 Location 入口、等待草稿保存可取消、独立继续入口、真实位置卡片和只读地图；不清其他编辑器。`MainPage.vue` 使用类型摘要。`RoomChatPage.vue` 迁移共用组件参数。
- `h5/src/styles/location.css`：复位按钮定位补偿底部面板20px上叠，保留11px净距；不改变地图/面板图层。
- `h5/src/styles/direct.css`：卡片沿用266pt最大宽度，小屏伸缩及真实头像间距。
- `h5/src/locales/{en,th}.json`：私信位置确认，不复制房间加入语义；不增加语言入口。
- `WemuanoneBed/WemuanoneBed/NativeStore.swift`：位置类型六字段及所选四字段投影，参与者/发送者/不可变保护复用；无新增 iOS 能力、Bridge 方法或业务规则。
- `h5/tests/direct-locations-{business,ui}.spec.ts`、`fixtures/direct-locations.json`、`direct-location-runtime-probe.ts`、`generate-direct-location-probe.mjs`、`platform.json`：H5拥有夹具，校验边界、账号、失败/幂等/清理、英泰四宽度及真实唯一 Bridge 临时保护文件往返。`direct-ui.spec.ts` 的旧“未开放”断言更新为真实选择器/关闭。
- `WemuaStoreTests.swift`：临时文件类型/权限/历史/删除/当前Vue往返五项。原两个定位门槛明确排除，不删断言。
- `WemuaH5UITests.swift`、`h5/scripts/run-direct-location-ui-qa.py`、`verify-direct-location-ui-qa.py`：只允许专用 SE/Max，一次实际系统拒绝/手动选点/保留/冷恢复/A-B/泰语丢弃，再一次明确发送、只读地图/接收方已读。发送前/后审计，已发送禁止重跑发送用例。
- `h5/dist`、`WemuanoneBed/WemuanoneBed/H5`：生产构建和校验后同步，不人工编辑产物。

认证注册流程未改。原 schema1、17项 `wemua` Bridge、唯一保护 JSON 持久化不变。真实坐标属于私信，未加入公开房间/动态索引或媒体授权。选择器地图由真实 MapKit 输出，原图仅用于视觉核对。

- `h5/scripts/verify-dist.mjs`：构建检查EN/TH键集合与源码静态t调用，保留不翻译的Wemua品牌；动态错误/服务键仍沿现有运行时处理，避免误称完全静态覆盖。
