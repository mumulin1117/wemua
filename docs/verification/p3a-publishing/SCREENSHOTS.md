# P3-A 截图索引

原图L57/L58/L60/L61/L76/L81均在本目录。`web/compare-*` 为375×812、44/34安全区可比状态；真实SE为375×667、Pro Max为440×956，不直接按物理像素拉伸比对。小屏媒体区可滚动，底部动作独立，不要求所有内容同时塞入一屏。

## 蓝湖与可比运行状态

- [L61原图](L61.png) / [375×812运行](web/compare-L61-editor.png)。
- [L60原图](L60.png) / [375×812运行](web/compare-L60-topics.png)。
- [L58原图](L58.png) / [375×812运行](web/compare-L58-poll.png)。
- [L76原图](L76.png) / [375×812运行](web/compare-L76-attached-poll.png)。
- [L57原图](L57.png) / [375×812运行](web/compare-L57-success.png)。

L81输入状态与L61/L76复用编辑器，实际键盘截图C02/C04，未额外建立页面。原图中的示例姓名/头像、天气/话题与QA账号不同；成功页通知承诺按实际本地能力修正，字体版本/精确渐变缺口保留。

## 实际WKWebView

C01为进入/继续编辑状态，部分QA重跑恢复已有草稿，不能称为全新空白草稿；全新空白由四宽度Web及先前实际首轮截图提供。C02正文键盘、C03话题选择、C04投票键盘、C05草稿冷启动、C06成功、C07成功回执冷启动、C08本人列表。

### SE

- [C08-my-moments-th](SE/C08-my-moments-th.png)
- [C07-cold-receipt-th](SE/C07-cold-receipt-th.png)
- [C06-success-th](SE/C06-success-th.png)
- [C05-cold-draft-th](SE/C05-cold-draft-th.png)
- [C04-poll-keyboard-th](SE/C04-poll-keyboard-th.png)
- [C03-topic-th](SE/C03-topic-th.png)
- [C02-keyboard-th](SE/C02-keyboard-th.png)
- [C01-entry-th](SE/C01-entry-th.png)
- [C08-my-moments-en](SE/C08-my-moments-en.png)
- [C07-cold-receipt-en](SE/C07-cold-receipt-en.png)
- [C06-success-en](SE/C06-success-en.png)
- [C05-cold-draft-en](SE/C05-cold-draft-en.png)
- [C04-poll-keyboard-en](SE/C04-poll-keyboard-en.png)
- [C03-topic-en](SE/C03-topic-en.png)
- [C02-keyboard-en](SE/C02-keyboard-en.png)
- [C01-entry-en](SE/C01-entry-en.png)

### MAX

- [C08-my-moments-th](MAX/C08-my-moments-th.png)
- [C07-cold-receipt-th](MAX/C07-cold-receipt-th.png)
- [C06-success-th](MAX/C06-success-th.png)
- [C05-cold-draft-th](MAX/C05-cold-draft-th.png)
- [C04-poll-keyboard-th](MAX/C04-poll-keyboard-th.png)
- [C03-topic-th](MAX/C03-topic-th.png)
- [C02-keyboard-th](MAX/C02-keyboard-th.png)
- [C01-entry-th](MAX/C01-entry-th.png)
- [C08-my-moments-en](MAX/C08-my-moments-en.png)
- [C07-cold-receipt-en](MAX/C07-cold-receipt-en.png)
- [C06-success-en](MAX/C06-success-en.png)
- [C05-cold-draft-en](MAX/C05-cold-draft-en.png)
- [C04-poll-keyboard-en](MAX/C04-poll-keyboard-en.png)
- [C03-topic-en](MAX/C03-topic-en.png)
- [C02-keyboard-en](MAX/C02-keyboard-en.png)
- [C01-entry-en](MAX/C01-entry-en.png)

## 四宽度与失败状态

- `web/320/375/390/430-en/th-editor/poll/keyboard/success.png` 为英泰布局/触摸证据。
- [写入失败](web/375-en-write-failure.png)：生产Vue服务调用底层写入替身失败；保留输入、显示错误、不出现成功。恢复后同一submissionID仅一个帖子。
- 浏览器收缩视口只验证布局，不冒充真实系统键盘；真实键盘以上方SE/MAX为准。

## A/B实际隔离补充

C09 为A账号自己的草稿，C10为B账号自己的不同草稿，退出再登录恢复后才截图；之后通过实际丢弃入口清理本批QA草稿，未删除其他账号内容。

- [SE C10-account-B-draft](SE/C10-account-B-draft.png)
- [SE C09-account-A-draft](SE/C09-account-A-draft.png)
- [MAX C10-account-B-draft](MAX/C10-account-B-draft.png)
- [MAX C09-account-A-draft](MAX/C09-account-A-draft.png)
