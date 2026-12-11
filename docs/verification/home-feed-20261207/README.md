# 2026-12-07 首页分类与数据卡片圆角

## 本轮实现

- 首页 For you 展示当前账号可见动态；Following 只展示真实已关注作者的动态，不自动关注、不拿演示帖子冒充关注结果。原有筛选表达式、Vue 关系投影、账号隔离和导航保存逻辑继续使用。
- 分类按钮补齐选中状态的辅助功能语义、稳定测试 ID，导航保存期间禁用。保存失败不提前切换分类，原列表保留，可再次点击重试。
- For you 没有动态时使用其专属空文案；Following 没有已关注动态时显示原有空态和 Explore For you 返回入口。
- `moment-preview` 首页动态预览、`moment-card` 共用动态列表、`room-card` 共用房间/群组外卡片统一为 **15 CSS px** 圆角。动态详情原本就是 15，保持；头像、按钮、标签及卡片内媒体不做全局圆角替换。
- 天气卡片原 PNG 自带不对称透明大圆角，仅改 CSS 会留下更大的可见缺口。`MomentCard.vue` 使用同一张原本地素材作为两层背景，后层放大补齐透明边缘，前层保留原图可见内容；最终外轮廓由 15px 裁切。没有绘制替代角色、替换素材或引入远程图片。
- 没有修改原生代码、Bridge、数据结构、登录注册、语言入口或财务规则。

## 修改文件

- `h5/src/components/MainPage.vue`：分类选中语义、禁用状态及分类空态。
- `h5/src/components/MomentCard.vue`：用原素材补齐卡片背景透明边缘。
- `h5/src/styles/main.css`：三类共用数据卡片圆角。
- `h5/tests/home-feed.spec.ts`：英泰四宽真实关注筛选、关注取消后的空态、圆角与保存失败重试。
- `docs/WEMUA_H5_MIGRATION_PLAN.md`：本轮进度。
- 本目录：Web 与隔离 QA 的证据、XCTest 源码；生产构建产物已同步至 `WemuanoneBed/WemuanoneBed/H5`。

## Web 验证

最终 **32/32 通过，零跳过**：9 项本轮首页 UI、8 项上一轮入口导航回归、15 项关系业务测试。英泰各检查 320/375/390/430 宽度。

本轮 UI 验证从真实原生边界夹具启动 Vue：For you 两位作者 → Following 仅已关注作者 → Circle 实际取消关注 → 首页 Following 空态 → Explore For you 恢复全部动态；检查三类卡片计算样式为 15px、没有页面水平溢出。另验分类保存失败不提前更新选中和数据、重试后成功。

结果在 `web-final-results.json`，截图在 `web-final/`。首轮有 9 项失败、8 项通过：新测试复用旧夹具时用非 UUID 的虚拟房间成员，导致资料/关系投影被正确拒绝；已将本轮房间夹具改为真实零成员状态，未放松生产校验，随后执行以上最终完整 32 项。初轮结果保留于 `web-initial-results.json`，不把首轮说成全部通过。

透明边缘修正前的一次 32/32 结果另存 `web-before-alpha-fix-results.json`，不与最终 32 项累加。修正后重新构建并完整执行相同 32 项，最终结果为当前生产产物。

从 h5 目录复验：

```sh
npx playwright test tests/home-feed.spec.ts tests/entry-navigation.spec.ts tests/connections-business.spec.ts --output=/private/tmp/wemua-home-feed-web-new
```

## 实际 WKWebView 验证说明

只使用专用 SE3/17.5（375）和 15 Pro Max/17.5（430），隔离 Bundle `com.lisBuatoia.WemuaP7Auth20261201`；不安装覆盖原 App，不使用实体机，不清数据。

测试源码在 `qa/P7JourneyTests.swift`，只置入已有临时 QA 工程。英泰均实际执行：首页 For you → Following 无关注空态 → Circle 真实关注 → 返回首页显示已关注动态 → Circle 取消关注 → 返回首页恢复空态 → Explore For you。结束恢复原英语与原空关注关系。点击通过系统坐标触摸，不使用 DOM 事件冒充实际触摸。

首次双机失败发生在任何关注操作之前：新增 `aria-pressed` 后，WKWebView 辅助功能把分类按钮映射为 Switch，脚本仍按 Button 查找。只修正 QA 查找方式，产品没有因此回退选中语义。初轮日志与 SE 失败附件独立保留，最终结果见本目录后续运行记录。

修正脚本后的 v2 双机各 1/1 通过，但 SE 实际截图发现原素材透明角仍大于 15px，因此不将这一版记为最终视觉通过。v2 日志保留于 `ios-*-before-alpha-fix.log`、SE 截图在 `se-before-alpha-fix/`；最后加入原素材补边后，再以 v3 重验双机完整流程。

**最终 v3：SE 与 Pro Max 各 1/1 通过，均含英泰完整流程，零跳过。** SE 为 Release 构建并测试、Pro Max 复用同一产物测试。最终日志是 `ios-se-final.log` 与 `ios-pro-max-final.log`；原始结果包在 `/private/tmp/wemua-home-feed-se-v3.xcresult`、`/private/tmp/wemua-home-feed-max-v3.xcresult`。

最终共 12 张独立系统截图，稳定名称副本不重复计数：

- SE 英文：[For you](se-final/en-for-you.png)、[Following 空态](se-final/en-following-empty.png)、[实际关注动态](se-final/en-following-real-posts.png)。
- SE 泰文：[For you](se-final/th-for-you.png)、[Following 空态](se-final/th-following-empty.png)、[实际关注动态](se-final/th-following-real-posts.png)。
- Pro Max 英文：[For you](pro-max-final/en-for-you.png)、[Following 空态](pro-max-final/en-following-empty.png)、[实际关注动态](pro-max-final/en-following-real-posts.png)。
- Pro Max 泰文：[For you](pro-max-final/th-for-you.png)、[Following 空态](pro-max-final/th-following-empty.png)、[实际关注动态](pro-max-final/th-following-real-posts.png)。

人工复查最终 SE 英文与 Pro Max 泰文实际关注截图：分类选中与作者内容相符，动态卡片外轮廓已统一为 15px；保留原背景及角色图层。原透明边缘补齐处仍有轻微色阶过渡，未取得无透明角背景原稿，不称全页面精确视觉还原完成。

## 构建、数据和未验证范围

- `npm run build`、Vue/TypeScript、英泰文案及本地资源校验通过：332 个清单产物；保留既有主 JS 大于 500 kB 体积提示。
- `npm run sync:ios` 通过。没有重新划分 Bridge 职责或数据所有权。
- 分类保存只改变当前账号导航偏好；测试关注与取消均通过正式 Vue 业务命令，不直接改业务文件。实际运行后的数据核对另存 `data-audit.json`。
- 最终两台 QA 主 JSON 与本轮开始前比较：仅 `h5NavigationByAccount` 改变；完整 accounts、community（包括原空关注关系）、语言及其他所有顶层域一致。没有发布、抽卡、充值或扣费。本核对限两份 QA 主 JSON，不扩大为全部设备文件逐字节审计。
- 页面视觉参数只调整指定外圆角。没有重新取得蓝湖完整标注，不宣称全页面精确视觉还原完成。键盘输入组件不在本轮修改范围，没有重新验收完整键盘、媒体或支付流程。
- 原账号隔离、冷恢复等关系业务回归不代替本轮所有设备上的实际杀进程/A-B 连贯流程。实体机、17.0/26.5、完整蓝湖视觉及既有其他阶段门槛继续开放。

## 人工复验

1. 首页点击 For you 和 Following，查看选中状态与不同作者的数据。
2. 没有关注时，Following 应显示真实空态；点击 Explore For you 回到可见动态。
3. 在 Circle 关注一名有动态的作者，返回 Following，应仅出现该作者及其他已关注作者动态；取消关注后即时移除对应数据。
4. 查看首页动态、房间/群组以及共用动态列表卡片，外圆角均为 15。
5. 在 Settings 切换泰语重复以上操作，最后恢复自己的语言与关注状态。
