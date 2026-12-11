# P5-B 截图与对照

## 蓝湖原图与相同逻辑尺寸

原图及17稿来源沿用[P5-A设计证据](../p5a-sky-secrets/foundation/design/originals.json)。本轮新清单/回退输出在design/。375×812 Web截图可与750×1624原图按2倍密度对照；账号数量/余额必须看当前真实数据，不套用设计示例120 Coins。

- 主页：[L67原图](../p5a-sky-secrets/foundation/design/L67-original.png)、[375英文](web/375-en-home.png)、[375泰文](web/375-th-home.png)。
- 选择：[L41原图](../p5a-sky-secrets/foundation/design/L41-original.png)、[375英文](web/375-en-choose.png)；确认：[L40原图](../p5a-sky-secrets/foundation/design/L40-original.png)、[375英文](web/375-en-chosen.png)。
- 收藏：[L35原图](../p5a-sky-secrets/foundation/design/L35-original.png)、[375英文](web/375-en-collection.png)、[320泰文](web/320-th-collection.png)。
- 隐藏详情：[L37原图](../p5a-sky-secrets/foundation/design/L37-original.png)、[375英文](web/375-en-detail.png)、[430泰文](web/430-th-detail.png)。
- 结果：[L39原图](../p5a-sky-secrets/foundation/design/L39-original.png)、[375英文](web/375-en-result.png)。Web固定QA票得到Aurora，原稿示例Cloud不同；不能把角色/业务差异当作相同状态像素比对。
- 不足：[L30原图](../p5a-sky-secrets/foundation/design/L30-original.png)、[375英文](web/375-en-insufficient.png)；规则：[L68原图](../p5a-sky-secrets/foundation/design/L68-original.png)、[375泰文](web/375-th-rules.png)。
- 额外消费：[375英文夹具20Coins](web/375-en-extra-20-fixture-coins.png)，仅本地测试信用，不是实际购买或正式用户余额。

web目录的320/375/390/430英泰截图由最终固定产物运行生成。输入/主要操作没有水平溢出，短屏允许纵向滚动；不承诺整个长页同时可见。

## 实际QA触摸截图

native-se与native-max记录64/65/66/67流程。每台实际只抽一次；A/B实际数据与原文案对应。

- before-polish-SK01…SK05：泰语主页、规则、六卡禁用、选中未消费、取消冷恢复与系统Reduce Motion，早于最后标题/触摸及预览资源收尾。
- SE的before-polish-SK06…SK12：实际抽取/结果冷恢复/收藏/切starter/不足/A-B，早于最后副标题和触摸范围修正。
- Max的SK06…SK12：修正后完整实际流程，早于最终组合预览切图接入。用户实际结果随机，不按Web固定票示例改写。
- SK13…SK18：最终只读主页/收藏/隐藏预览、英泰和冷恢复，早于最后组合预览切图接入；不重抽、不伪造新结果。
- 原始失败日志/摘要保留；Max66登录后Tab等待失败不计通过，后续67从已确认QA A会话冷启动。来源与数据限制见README。

## 最后资源的实际WK渲染

- [SE最终主页渲染](platform-artifacts/se-production-home-render.png)、[Max最终主页渲染](platform-artifacts/max-production-home-render.png)。
- 当前生产Vue、唯一Bridge、临时NativeStore、原始SVG和组合预览PNG在实际WK视口绘制；截图是宿主视图，不含系统状态栏层。
- DOM绿色曾不足：Max第一张仍是旧加载帧，保留before-pixel-check-production-home-render.png。最终补像素门槛后，预览区SE12765、Max28988个高亮角色像素，截图已人工查看。不是实际用户触摸或StoreKit验收；证明真实资源在当前WK渲染。[SE证明](platform-artifacts/se-production-home-proof.json)、[Max证明](platform-artifacts/max-production-home-proof.json)。
- SE逻辑375×667，长页主要动作在下方可滚动；Max逻辑440×956，不是430。不能用这些截图冒充四台设备或SE全部控件同时可见。

## 普通Release

[SE启动](ordinary-release/se-ordinary-welcome.png)、[Max启动](ordinary-release/max-ordinary-welcome.png)仅证明227资源的普通Release已安装启动，与QA/同步/dist及实际可执行文件一致。真实功能操作来自上述QA Release，不能把普通启动当完整业务流程重新通过。

## 仍未精确核对

普通Cloud/Moon姿态、精确背景/按钮渐变、字体版本、专用分享glyph、隐藏头像专用裁切、动画和泰语卡面仍缺；详见README。没有整页截图作为产品页面，没有把静态结果称为完成动画。
