# H2 动态详情当前源码复核

日期：2026-11-11。仅 L10/L17/L18 与共用回复输入。当前修正代码已存在，本批先核对源码指纹，保留已修正的详情结构，不重复改公共样式或恢复原生业务。

## 原因、实现和设计

修正前的 SE M02b 中，`.page` 同时滚动导航与正文，Safe Area padding 随之滚走；聚焦逻辑再滚动外层，使标题进入状态栏。当前 `.moment-scroll` 只滚动帖子与回复，导航、编辑器仍在原详情页中。`data-keyboard-contained` 阻止视口逻辑再次滚动外层；原生只缩短一次可用高度。返回和滚动恢复仍走原账号、来源 Tab、routeKey。

输入框使用主题紫色焦点和 caret，关闭该输入的 UA appearance；按钮保留 focus-visible。输入仍允许编辑、选区和复制粘贴。空白轻点以 pointerup 完成判断，拖动、pointercancel、lostpointercapture 和离页会清理，不在 pointerdown 提前收键盘。

本批重新调用蓝湖目录、三稿分析与切图接口，返回仍86稿；三稿 ID、原图 URL 与更新时间未变。原图按750×1624对应375×812逻辑画布核对，187.5×406为目录缩略尺寸。L10照片、L17文字和L18投票使用同一详情容器。已重新查看三张原图、修正前 SE M02b 及修正后真实键盘截图。

实时接口文本返回见 [design-refresh.json](design-refresh.json)、[detail-slices.json](detail-slices.json)，图片预览字节不重复写入JSON，原图保留于上级目录。L10切图版本3/7项、L18版本2/9项；同名 L17 独立切图及完整 Schema 仍未验证。分析返回0份完整HTML、2份回退标注，不能当作完整 Schema。标题17/Poppins700、回复字11/400、发送44、原主题色继续沿用；不重新绘制图标或绘制假系统状态栏。精确字体版本、部分渐变参数及独立素材缺口继续保留；输入现值46px与L18回退路径边界47px的差异继续登记，尚未据完整路径核实，不称为所有参数逐像素一致。

## 本批文件与范围

[source-hashes.json](source-hashes.json) 记录当前指纹。MainPage.vue、main.css、viewport.ts、blankTapDismiss.ts 和详情专项测试与上一份 H2 最终记录完全一致，未再修改这些源码。现有 Vue 业务服务、Bridge、草稿、幂等、失败重试和 schema1 均保持。

本批实际修改 `WemuaH5UITests.swift` 的照片入口滚动助手。SE初批照片失败截图显示，帖子文字仍在浮动TabBar后面，AX却报告hittable；中心点轻点实际打开了已有发布页。已限定测试先把目标中心滚入TabBar上方，再截图并触摸。没有修改页面/TabBar行为或借重复轻点掩盖失败。原始SE批次为1通过/1失败，原日志和截图保留；独立照片重跑1/1通过。本批找到的原因不倒推为所有历史同类失败的结论。

发现前一自动续做留下两份未接通的录音源码，引用尚不存在的存储接口；本批将其逐字节保存在 `/tmp/wemua-h2-scoped-20261111` 后移出 App 自动编译目录。见 [scope-checkpoint.json](scope-checkpoint.json)。不增加麦克风权限、录音入口或音频 RPC；这两份源码不能算已交付录音能力，后续独立任务可恢复继续。

生产构建、114项本地资源审计、sync:ios、Debug测试构建及Release App构建日志均保存在本目录。[bundle-build-check.json](bundle-build-check.json) 对照含manifest的115个包文件。测试夹具只在测试Target，不进入生产H5。

## 编译、交互与视觉结果

- 编译：上述生产/资源/sync/Debug/Release及修改后的测试Runner构建均通过。两台设备的115文件和实际可执行文件均与本批Release相同，见 [安装包校验](installed-bundle-check.json)。原相册实现的Swift6捕获提示与AppIntents未依赖提示仍有记录，不称无编译警告。
- 交互：四宽度×英泰×文字/照片/投票及两项失败重试，共26/26 WebKit通过。SE初批test05通过、test06误触失败；修正测试后独立test06为1/1通过。Max初批test05/test06为2/2通过。不要把SE失败批次改写为2/2，也不把专项与历史全量数字相加。见 [机器结果](results.json)。
- 视觉：实际查看SE英泰文字/投票冷恢复、照片聚焦，以及Max英泰冷恢复/照片截图；标题/返回未进入状态栏，单紫色焦点、输入和发送可见。SE完整按键已显示；Max只有工具栏，完整按键门槛保留。四宽度重点查看320泰语投票与430英语照片滚动状态，无水平溢出。修正前后与全部设备图见 [SCREENSHOTS.md](SCREENSHOTS.md)。

[数据对照](data-integrity.json) 确认双机账号、天气、Mind、目录、主发布草稿和原帖/原回复均保留；每台仅新增4条真实QA回复，最终其余根字段与开始快照相同。没有新增帖子、重置账户或重播演示初始化。15分钟App日志查询未命中overflow/约束冲突条目，查询范围不代表永久无警报。

## 验收边界与复测

WebKit 的缩短视口验证不代替真实系统键盘。设备只使用专用 SE3/iOS17.5 和17 Pro Max/iOS26.5，保留安装和账号；没有卸载、重置或修改其他项目设备。系统 Reduce Motion 读回均为1。

Mac 当前仍锁屏，CUA 返回 `The Mac is locked and automatic unlock could not unlock it`。Max完整软件键盘的可见按键（尤其冷启动后）仍需解锁后检查 Simulator Keyboard 设置并补截图，不能仅凭 AX frame 或录入成功关闭此项。实际复制粘贴菜单、物理iPhone及iOS17.0边界继续未验。

复测：`h5` 执行 `npm run build`、`npm run sync:ios`、`npx playwright test tests/moment-keyboard.spec.ts`。在上述双机用 Release App 操作广场→文字/照片/投票详情，切英泰，输入、拖动、空白收起、重新聚焦、杀进程恢复草稿、发送并返回来源；照片打开/关闭查看器。核对顶部控件、输入和发送与实际键盘的位置。QA数据原始副本在工程外，报告不导出凭证。

编译、交互、视觉和剩余项分开登记；不将本批视为整个H2或全项目完成。
