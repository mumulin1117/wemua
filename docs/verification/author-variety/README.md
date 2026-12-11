# 用户昵称与动态作者分布

2026-12-10，使用现有安装的数据验证升级。

## Circle 两个图文推荐位

晴天花市排在 Circle 的 For you 第 1 条，雨天公交排在第 3 条。排序在可见性过滤后、每批八条分页前执行。样例被屏蔽或缺失时，其余可见内容紧凑排列。两条帖子沿用既有 ID、作者、照片及互动记录。

相关 WebKit 44 项通过，覆盖英泰四种宽度、分页刷新、拉黑可见性和照片详情。对八位演示作者的 256 种可见性组合，逐一核对了位置和帖子集合。iOS 17.5 专用 SE（英语）和 Pro Max（泰语）的实际 WKWebView 均检查了第一、第三条的正文，打开照片大图并返回。Vue 生产构建、资源同步及模拟器 Release 构建通过。两台 QA 的业务数据前后相同，仅浏览位置有变化。

[第 1 条花市动态，SE 英语](circle-photo-order/se-first.jpg) · [第 3 条公交动态，Pro Max 泰语](circle-photo-order/max-third.jpg)

## 动态照片的选取

首页 For you 和 Following 排除照片动态，继续用天气角色作为卡片封面。Circle 推荐池只保留花市买花、雨中公交两条演示图文，沿用原作者和 postID。调整了 Luca Reed 两条文字动态的推荐归属，使两张照片之间穿插其他内容。用户自行发布的图片仍可在 Circle 和本人动态中打开。旧插画样例退出推荐，河畔及陶艺两条样例下架，原始互动保留在旧库中。

相关 WebKit 回归 128 项通过，覆盖英泰与 320/375/390/430 宽度、推荐/关注、分页、发布、详情与大图。专用 iOS 17.5 SE 英语、Pro Max 泰语从首页进入 Circle，打开对应照片的大图后返回列表。两台升级前后的 34 条原始帖子、作者、关系和互动记录一致，仅浏览导航记录变化。生产 H5 构建、344 个本地文件校验、资源同步及 iOS Release 模拟器构建通过。

| 环境 | 首页 | Circle 列表 | 查看大图 |
| --- | --- | --- | --- |
| SE 英语 | [首页](circle-photo-selection/se-en-home.jpg) | [花市动态](circle-photo-selection/se-en-circle.jpg) | [花市照片](circle-photo-selection/se-en-circle-full.jpg) |
| Pro Max 泰语 | [首页](circle-photo-selection/max-th-home.jpg) | [公交动态](circle-photo-selection/max-th-circle.jpg) | [公交照片](circle-photo-selection/max-th-circle-full.jpg) |

## 人物心情照片的首次投放（历史版本）

首页新增晴天花市和雨中公交，Circle 新增阴天河畔散步和安静做陶。四位不同的演示作者各发一条图文，采用同一份本地照片展示封面、详情和大图。四个 JPEG 共 946,925 字节。[素材与生成提示词](../../../h5/resources/mood-photos/README.md)

WebKit 相关测试 67 项通过，涵盖英泰四种宽度、分页、两推荐池与四张人物照片的详情和大图。专用 iOS 17.5 SE 英文、Pro Max 泰文均实际从首页及 Circle 打开照片并返回。两台旧库各从 30 条增至 34 条，原 30 条逐条相等，业务数据的其他字段一致，仅浏览导航状态有变化。生产 H5 构建、346 个本地文件校验、iOS 同步及普通 Release 模拟器构建通过。

| 环境 | 首页 | Circle 列表 | Circle 大图 |
| --- | --- | --- | --- |
| SE 英语 | [首页](mood-photos/se-en-home.png) | [河畔散步](mood-photos/se-en-circle.png) | [大图](mood-photos/se-en-circle-full.png) |
| Pro Max 泰语 | [首页](mood-photos/max-th-home.png) | [一起做陶](mood-photos/max-th-circle.png) | [大图](mood-photos/max-th-circle-full.png) |

## 显示与排序

- 用户注册时自行填写昵称。昵称保留原文，界面语言只影响标签。首页横卡顶部显示发帖时的天气。Circle 作者、动态详情、回复、个人资料、群聊署名及私信联系人读取对应身份的昵称。
- 三位旧预置作者保留各自的 ID，原始预设昵称更新为 Mira Lin、Tao Beats、June Park。固定测试账号的原始默认名更新为 Robin K.。用户自行填写或已经保存的资料按原样保留。
- 新增五位有独立 ID、昵称、简介和兴趣的演示作者，向 Home 和 Circle 各补五条动态。既有动态及其作者归属保留。两个 For you 继续使用各自的演示池，真实用户发布仍能出现在两处。
- 首页与 Circle 先按可见范围筛选，再交错不同作者。每位作者自己的帖子按原有发布时间顺序展示。Circle 每次显示八条，下一页延续同一排序。Following 只使用实际关注的作者。只有一位作者时显示其所有帖子，发帖量差距大到无法完全错开时，将连续的帖子分散展示。

## 验证

- 相关 WebKit 测试 292 项通过，覆盖英泰、320/375/390/430 宽度、两推荐池、关注筛选、翻页、拉黑、昵称迁移及自选昵称保护。
- 补充检查个人中心、发布、私信与详情键盘时，110 项中 108 项首次通过。英泰各一项在广场首屏骨架结束前发送了键盘事件。测试改为等待搜索入口可聚焦后再按回车，随后完整重跑详情键盘 38 项，均通过。
- 专用 iOS 17.5 SE（375pt，英语）和 Pro Max（430pt，泰语）各通过一次 WKWebView 触摸流程。在 Circle 首批各找到八位不同作者，打开资料后昵称一致。消息列表显示两位好友昵称，个人中心显示当前账号昵称，重启后再次进入 Circle 可见已迁移的作者。[触摸测试](AuthorJourneyTests.swift)
- 两台测试设备升级后均由 20 条动态增至 30 条，三位演示作者增至八位。比对确认原有 20 条动态逐条一致，关注、点赞、回复、投票、草稿及会话数据保留。
- H5 生产构建、英泰词条和 341 个本地文件校验、iOS 资源同步、普通 Release 模拟器构建通过。SE 的原生存储边界专项 5 项通过。本轮使用模拟器。

## 运行截图

| 页面 | SE · 英语 | Pro Max · 泰语 |
| --- | --- | --- |
| Circle 首批 | [英文截图](screenshots/se-en-circle.png) | [泰文截图](screenshots/max-th-circle.png) |
| Circle 列表 | [英文截图](screenshots/se-en-authors.png) | [泰文截图](screenshots/max-th-authors.png) |
| 作者资料 | [英文截图](screenshots/se-en-profile.png) | [泰文截图](screenshots/max-th-profile.png) |
| 好友会话 | [英文截图](screenshots/se-en-messages.png) | [泰文截图](screenshots/max-th-messages.png) |

## 主要修改文件

- `h5/src/data/demo.json`、`feed-demo-catalog.json`、`demo-profiles.json` 更新预置昵称、作者及动态。
- `h5/src/business/feedDemos.ts`、`models.ts`、`profileEditor.ts`、`connections.ts`、`runtime.ts` 负责兼容旧数据、读取昵称和排序。
- `h5/src/components/MainPage.vue` 接入排序，`h5/src/locales/en.json` 和 `th.json` 更新注册昵称占位文字。
- `h5/scripts/prepare-resources.py` 与 `WemuanoneBed/WemuanoneBed/NativeStore.swift` 校验新增本地目录及其写入。对应业务与界面测试同步更新。
