# 底部导航与页面返回

2026-12-10。旧版 WebKit 回归中，模拟首页顶部回弹并触发页面位置保存，随后点击 Circle，首页停留并显示 “This action could not be read. Return and try again.”。预置 200 个详情页滚动位置后点击通知入口，也能触发同一提示。[旧版回弹截图](before-bounce.jpg)

Vue 在生成导航快照时将回弹位置归到顶部，过滤非有限值，保留合法的小数位置，并将位置数量限制在已有的 200 条内。容量满时优先保留各 Tab 根页及当前返回路径的有效位置。已满 20 层的单个 Tab 再打开页面时保留最近 20 层，仍可返回根页。后台滚动写入成功后只更新来源页面的位置。真实写入失败会留在来源页，用户可再次点击重试。

主要修改位于 [MainApp.vue](../../../h5/src/components/MainApp.vue)、[rules.ts](../../../h5/src/business/rules.ts) 和 [runtime.ts](../../../h5/src/business/runtime.ts)。[专项测试](../../../h5/tests/navigation-scroll.spec.ts)覆盖回弹中的 Tab 和返回、后台保存、满额缓存、历史越界值、写入失败后重试和深层导航。

## 最终验证

- WebKit 的 navigation-scroll、entry-navigation、navigation-motion、list-refresh 和 safety-navigation 共 29 项通过。入口和列表回归覆盖英泰及 320、375、390、430 四种宽度。回弹负值和满额缓存由测试夹具复现。
- 在专用 iOS 17.5 模拟器的实际 WKWebView 中，SE 英文、430 宽 Pro Max 泰文各完成一次连续点按。路径为 Home → Circle → 图文详情 → 返回 Circle → Messages → Me → Settings → 返回 Me → Home，下拉首页后再打开系统消息并返回。每一步检查目标控件，两个流程均通过。
- [SE 动态详情](se-en-circle-detail.png) · [SE 返回 Circle](se-en-circle-after-back.png) · [SE 返回首页](se-en-navigation-home.png)
- [Pro Max 动态详情](max-th-circle-detail.png) · [Pro Max 返回 Circle](max-th-circle-after-back.png) · [Pro Max 返回首页](max-th-navigation-home.png)
- Vue 类型检查、生产构建、英泰文案及本地资源校验通过。337 个产物加构建清单已同步至 iOS，普通模拟器 Release 构建通过，普通包和 QA 包内的 Vue 资源包与同步产物逐字节一致。
- 最终模拟器流程前后分别核对两台 QA 的业务 JSON。除导航字段外内容一致，业务目录其余文件哈希也一致。测试未使用实体机。
