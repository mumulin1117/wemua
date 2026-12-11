# 蓝湖原稿与本批截图口径

## 参照

- [L27基础资料](../foundation/design/L27.png)、[L28资料状态](../foundation/design/L28.png)、[L2原图](../foundation/design/L2.png)：375×812逻辑画布（原PNG750×1624），不是目录缩略尺寸187.5×406。三稿复用同一容器。
- [L27回退标注](design/L27-analysis.md)、[L28回退标注](design/L28-analysis.md)、[L2标注](../foundation/design/L2-analysis.md)：分别39/39/45层；完整Schema仍未取得。L2原图封面未显示弹层，Mutual Follow Required来自其实际隐藏图层/独立切图及SVG，不能把封面图当弹层不存在。
- L25四角色无文字装饰与SVG背景见[资源清单](design/slice-downloads.json)、[四背景提取](design/hero-panel-derivation.json)。铃铛和背景分开，未使用含英文的整张弹窗切图。
- [L8编辑预检](design/L8-analysis.md)仅供下一批，不代表本批实现了资料编辑或有权使用原稿中的隐藏头像。

## WebKit可比尺寸与多宽度

- `web/375-en-profile.png`、`375-en-mutual.png`：与375×812原稿比较图层锚点/尺寸；正文、姓名、兴趣和天气公开状态使用实际数据，不能假装与Kimmy示例相同。
- 320/375/390/430×EN/TH各有profile/mutual两态，共16图；长泰语姓名另1图；键盘Tab进入的紫色焦点另1图（375-th-purple-focus.png），连同四角色8图，共26图。
- 四角色分别有375英文/320泰语，共8图；断言来自独立原SVG记录的42/39/34/39偏移和实际图像比例。导航返回图标375宽x15/y53、320宽x15/y29，人物完整可见，不拉伸。
- Web没有真实状态栏/灵动岛；不能将其替代实际WKWebView、系统键盘或实体机。

## 实际App触摸

最终`se-PUI01…PUI05-EN/TH.png`与`max-PUI01…PUI05-EN/TH.png`各10张：

1. PUI01：已有动态→真实回复作者→资料，本地角色/背景及真实名字。
2. PUI02：服务重新校验后未互关弹窗，未开始通话。
3. PUI03：保存后单向关注状态，未自动反向关注。
4. PUI04：真实terminate/launch后恢复同资料、已保存关注和必要滚动位置。
5. PUI05：明确取消关注，返回原动态/Plaza；最终恢复EN并退出登录。

SE为375×667（iOS17.5），Pro Max为440×956（iOS26.5）；430宽由Web覆盖，不能把Max写成430。实际系统Reduce Motion开启后操作并恢复。截图/summary对应最终同名manifest，不能用首轮清理失败的10图称为完整通过。

## 仍有差异

资料根背景精确渐变及字体版本仍缺；Chat暂用本项目TabMessages切图，Video暂用L19真实glyph按白色标注着色，两者不是L27专用独立切图，形状差异不报精确通过。更多已复用现有纯点切图，去除房间样式的多余圆底。正常卡片与弹窗背景的SVG渐变/圆角/内阴影已取得，长文本使用伸缩背景与内部滚动，不能笼统把这些已取得参数继续记作未知。

真实账号缺少公开简介/兴趣时如实显示未分享，不借用演示数据或私有天气/测试结果；未开放聊天/通话有明确说明。L8编辑、A/B实际页面矩阵、泰文IME/既有键盘与独立设备门槛另验。完整视觉还原与完整P4/H3/H2保持未完成。

## 焦点修正前后

before-purple-focus内SE/Max EN/TH四张PUI02保留系统蓝色焦点；本目录最终同名图均为局部紫色outline，未删除焦点可辨识性。人工复查最终两机泰语图，框线、文字与操作完整可见；Web另以真实Tab验证focus-visible和#7756f6/2px。最后原生各1/1对应focus-touch结果，summary及SHA清单已更新，不能用前一批截图冒称本次修正。
