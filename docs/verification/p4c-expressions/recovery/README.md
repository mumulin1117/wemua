# P4-C 未加入确认与私有候选：实际 iOS 补验

2026-11-13，接续上一批表情实现。上一批已取得真实播放、已加入发送和跨账号公开读取证据；未加入确认、候选冷恢复尚缺完整实际操作。本批补这些验收，不改业务含义、不接真实通信。

## 验收边界与保护

- 仅使用既有专用 SE/iOS17.5 与 Pro Max/iOS26.5。暂不使用实体机，不重复要求蓝湖登录。L52/L75 独立原素材与已记录的 Schema/运动参数缺口沿用上一批。
- 使用已有 QA 账号 A 与固定测试账号 B，不注册新账号。目标是同一目录既有 `The good bits` / `เรื่องราวดี ๆ`，两台原先 A/B 均未加入；保留已验证的 Small steps club，不重跑旧 test27。
- 原始保护快照仅保存于权限 0700 的 `/tmp/wemua-p4c-recovery-before`；每阶段账号文件副本为 0600，不同步凭证到仓库。公开证据只含必要业务 ID、计数与布尔核对结果。
- 计划每台只新增一份 A 的目标房间 QA 文字草稿，以及最终明确确认后的一条 Wink 表情和 A 的加入记录。保留草稿，B 不加入。其他账号、原17条消息、媒体、天气、钱包与收藏不重置。

## 四个实际阶段

1. **A / Keep + cold + cancel：** A 输入独立文字草稿，选择 Sad，实际出现首次加入说明；Keep 后杀进程，恢复相同候选，继续时仍需确认，再 Keep。结束正常退出。落盘必须仍为未加入、17条消息，候选与文字均保留。
2. **B / privacy + Thai + discard：** B 进入同一房间，看不到 A 的私有候选或文字；切回 A，经 Settings 切泰语，候选与原文保持，继续/取消加入后明确 Discard。落盘须未加入、17条消息，只有候选删除，文字草稿不变。
3. **C / final candidate：** A 选择另一个 Wink，首次加入说明后 Keep。记录真实私有 submissionID，仍不加入或发送，为下一阶段提供可核对的稳定 ID。
4. **D / confirm + commit + cold + public：** 恢复 C 的同一候选，明确 Join and send；保存后才播放，消息 ID 必须等于 C 的 submissionID，成员与消息一致。文字保留；杀进程后只有一条消息、真实收件箱摘要；B 可以重播公开消息，但仍不加入，也没有 A 的草稿。

H5 唯一拥有新增测试数据与双语映射：`h5/tests/fixtures/generate-expression-recovery.mjs` 从现有目录和 locales 生成 `platform.json.roomExpressionRecoveryUI`。原生 UI 测试只执行系统触摸、读控件和截图，不使用测试专用业务 Bridge、不注入页面成功或直接改账号文件。

## 已保留的首批失败

SE首批实际选中Sad并显示首次加入确认，随后测试用长文案作为XCTest identifier触发128字符限制，结果为失败（se-A-first-summary.json / se-A-first.log）。改用完整label谓词查询；保留当时真实candidate/submissionID和文字，继续同一候选，不改产品文案、不重置数据。

## 执行状态

双机四阶段各4/4，合计8/8实际产品流程与8份落盘审计通过；Sad候选冷恢复/英泰/取消/丢弃、另一账号不可见、最终Wink确认加入/发送、杀进程、真实摘要及另一账号公开重播均已实际操作。候选ID成为最终唯一新增消息ID；原17条消息逐条不变，目标成员2→3，仅A加入，B仍未加入。账号4/6、原媒体14/10及其他账号私有数据保留。

四阶段按设备串行执行，阶段通过后立即只读核对真实账号文件，再进入下一阶段。当前结果以同目录的阶段 summary / audit 和后续执行记录为准；未产生结果的阶段不算通过。普通产品仍为 Release WKWebView，UI runner 使用 QA 构建；两处 App 路径均绑定现有 Release。

本批所列业务补验与视觉修正已取得证据；不关闭完整 P4/H3/H2 或项目。系统 Reduce Motion 运行中实时更新、完整软件键盘矩阵、iOS17.0、实体设备及蓝湖精确参数仍独立保留。


## 截图发现的视觉修正

Max 的确认弹层受既有420pt最大宽度限制而左贴齐，且底部24pt不足以容纳34pt系统安全区。本轮仅修改 `chat.css` 的 `.chat-join-mask`：水平居中、顶部按Safe Area限制最大高度、底部取max(24pt, Safe Area)。保留字体、内容、图标、420pt最大宽度和按钮尺寸。作用于房间文字首次加入与表情确认，不修改照片弹层、业务或原生通信。

修正后双机各1/1视觉触摸专项通过，英泰均检查主按钮中心与屏幕中心一致，保留按钮完整触摸区避开Home Indicator；使用原目录另一个未加入房间，只选择/丢弃，不加入或发送。新增候选已由产品入口丢弃，`visual-audits`确认无额外业务变化。SE/Max均已实际查看最终位图；新增必要状态沿既有规范，不能称为已取得新的蓝湖精确标注。

## 结果分项

- **编译：通过。** 最终生产构建、类型检查、本地资源校验、sync:ios、Release及QA构建均通过；见production-build.log / release-build.log / qa-build.log / sync-ios.log。最新195文件包与两台已装Release、同步目录一致，见[bundle-data-check.json](bundle-data-check.json)。
- **交互：通过本批范围。** 四阶段双机8/8，见[runs.json](runs.json)和各阶段summary/audit；视觉修正后双机2/2，见[visual-runs.json](visual-runs.json)。首批1项XCTest查询异常保留，不计入8项成功。先有确认后的保存，才显示播放；冷启动复核同一messageID，无重复消息。
- **Web：通过。** 原业务5/5；样式影响范围回归38/38（房间文字UI、表情业务/页面、触摸）；补充8种宽度/语言组合中的88pt图像、44pt触摸及安全区断言后页面14/14。见business.log、modal-scoped.log、modal-size.log和对应JSON；没有把这些相加称为一次完整全量。此前595全量及84平台属于上一批，不冒称本批重跑。
- **视觉：分项核对。** 最终英泰确认弹层居中、图像不缩小、长文滚动、安全区和返回已检查；28张实际截图（24张流程、4张最终视觉）见[SCREENSHOTS.md](SCREENSHOTS.md)。未取得L75精确运动/完整Schema/字体参数，原缺口继续保留。
- **数据：通过。** 每台本轮17→18条，仅新增A的Wink及目标房间加入；保留原17条、A的文字草稿、其他账号、媒体14/10、钱包/收藏/天气/EULA。最终EN、正常退出、Reduce Motion=1。视觉补验无新消息/成员，当前状态与最后审计一致；原始凭证不进入仓库。

## 复验与交接

新增测试数据从现有H5目录/locales生成：`node h5/tests/fixtures/generate-expression-recovery.mjs`。只读审计程序在 `h5/scripts/verify-expression-recovery-qa.py`，可对受保护的阶段快照复核，例：`python3 h5/scripts/verify-expression-recovery-qa.py se A --document /tmp/wemua-p4c-recovery-state/se-A.json --output-dir /tmp/wemua-p4c-recovery-audit-replay`。它检查真实保存结果，不参与App业务，不回写App文件；原始快照要求仓库外0700目录/0600文件，公开报告仅含最小核对值。

34A–D为顺序的一次性持久化验收，完成后不得在同一已加入目标上直接重跑或重置数据；若中途失败，从真实已保存候选继续。35视觉专项仅选择/丢弃，仍须先确认没有其他保留候选。测试只用两台指定模拟器，不卸载、擦除、改系统时间或操作其他设备。

本批关闭“首次加入表情确认、私有候选冷恢复/英泰/取消/丢弃、A/B与公开重播”的实际iOS证据缺口。下一可执行项按既有P4-D前置记录验证真实系统地图/单次定位、取消和失败，再确定最小同Bridge能力；地图生产业务尚未实现。原键盘矩阵、iOS17.0、实体机和系统Reduce Motion运行中更新等门槛继续登记。
