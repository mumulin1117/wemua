# P4-J 截图与视觉检查

原图为750×1624（逻辑375×812），从原图/状态/切图目录复查，未取得完整DDS。目录缩略图不参与布局计算。

- [L26私信原图](design/L26-original.png)：私信导航、头像、底部输入与附件入口。
- [L49位置卡片/地图原图](design/L49-original.png)、[L50选点原图](design/L50-original.png)、[L51系统权限参考](design/L51-original.png)。L49/L50地理示例文字互相矛盾，不作为实际位置。L51系统弹窗由iOS渲染，品牌与权限含义不能照抄原稿错字。

## WebKit矩阵

320/375/390/430 × EN/TH，每组包含 point/confirm/view/message，位于web。地图使用明确测试夹具，不能当作真实提供商、GPS或实际系统键盘。短可用高度只模拟原生已缩小容器，真实软件键盘另验。

- [375英文选点](web/375-en-point.png)：可与逻辑375宽L50对照本地标记、勾、复位、信息卡、按钮、圆角和边距。复位按钮现完整位于面板上方11px，测试检查其下缘≤面板上缘−10px。
- [320泰语确认](web/320-th-confirm.png)：必要私信确认沿用既有弹层，文案换行、主操作及Keep完整；无独立蓝湖确认稿，不称精确专属设计。
- [430泰语只读地图](web/430-th-view.png)、[375英文气泡](web/375-en-message.png)：实际所选四字段、原生动态位图显示组件与只读关闭；不是整张设计图作为页面。

最终几何修正在visual-final-results.json中的78项通过。完整849项属于此前产物，版本边界见README及两个before-*-bundle.json。

## 实际WKWebView证据与版本

SE375×667/iOS17.5、Max440×956/iOS26.5，不把大屏说成430。相同逻辑宽度比较组件；不同可用高度、语言、真实地理内容/账号信息不能直接计算整页像素一致率。

- 初test60双机均在翻译夹具强解包处失败，保留recovery/run.log和失败summary，0用例重启段不算通过。此前真实系统拒绝、手动地图选点和明确私信确认可见于 [SE权限](native-se/recovery/screens/DL01-actual-system-permission.png)、[SE选点](native-se/recovery/screens/DL02-private-manual-point.png)、[Max确认](native-max/recovery/screens/DL03-private-confirm-without-room-join.png)。此版复位按钮被上叠面板遮住一部分，作为修正前证据，不隐藏。
- 标签修正后的test62沿原ID/原点跨版本继续，双机各1/1：[SE冷候选](native-se/recovery-final/screens/DL04b-correct-translated-cold-candidate.png)、[SE原点](native-se/recovery-final/screens/DL04c-original-cold-selected-point.png)、[Max泰语原点](native-max/recovery-final/screens/DL06b-thai-original-cold-point.png)。A/B隔离、泰语丢弃、独立文字保留及最终EN/退出另有同目录截图/审计。这版在复位几何修正前，不据此关闭按钮遮挡。
- 最终复位几何/当前产物test61双机各1/1：[SE泰语选点及完整复位按钮](native-se/send/screens/DL07-thai-manual-point.png)、[Max泰语明确发送](native-max/send/screens/DL08-thai-before-explicit-send.png)、[SE冷启动卡片](native-se/send/screens/DL09-sender-after-cold-start-card.png)、[SE只读地图](native-se/send/screens/DL09-sender-after-cold-start-read-only-map.png)、[Max接收方卡片](native-max/send/screens/DL10-recipient-same-location-card.png)、[Max接收方只读地图](native-max/send/screens/DL10-recipient-same-location-read-only-map.png)。复位按钮实际触达且完整在面板之上，卡片可滚到输入栏上方再打开。每台只新增一条QA位置消息7→8，文字清空，原备份/媒体/回执不变。截图尺寸与SHA见screenshots-index.json；原失败不合并标绿。

## 保留差异

精确DDS、字体版本、根渐变等原缺口继续开放。地图采用真实MapKit地理内容，提供商标记/地名与原稿城市背景不同；确认暂停地图时背景为中性灰，未称和无此状态的原稿完全一致。手动选点显示坐标而非示例地址，真实用户资料/消息不同于示例。没有用字体近似或整页截图冒充精确还原。

Max完整冷软件键盘、旧标题间歇上移/启动、泰文IME、系统偏好实时变化、实体机/iOS17.0、真实搜索/反查正结果、麦克风/相机等门槛未因本批关闭。SE既有表情09单次像素采样失败独立保留，不当作位置页面视觉失败或全量通过。
