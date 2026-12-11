# 本批运行截图

2026-11-12。这些是既有流程的回归与退出失败状态，不能作为尚未接入的举报/黑名单页面验收。

## 实际Release WKWebView

### SE3 / iOS17.5

- [P-initial-en](accessible-ui-se-attachments/C7E06B34-69E8-4AFA-B312-C762D2D17D45.png)
- [P-keyboard-en](accessible-ui-se-attachments/D013C650-4718-42C5-A2F0-43F9FAF8D80C.png)
- [P-viewer-en](accessible-ui-se-attachments/143AD28E-5321-4C3F-AD24-B114B9CBEAF1.png)
- [P-before-return-en](accessible-ui-se-attachments/E9017C27-5AAE-4BB0-9809-8F2E084411CE.png)
- [P-initial-th](accessible-ui-se-attachments/5BFCEA90-32A1-4883-9DBE-7E7BF13AED6D.png)
- [P-keyboard-th](accessible-ui-se-attachments/532A512C-51E4-4E18-A87D-84C3CB156A2B.png)
- [P-viewer-th](accessible-ui-se-attachments/8F8B3CB4-FE29-4A56-B2A5-76B1D15E79D4.png)
- [P-before-return-th](accessible-ui-se-attachments/27203AD8-A0E9-4276-95A0-5DCDFC5A46AD.png)

### 17 Pro Max / iOS26.5

- [P-initial-en](accessible-ui-max-attachments/DE68A968-8C30-41BA-9D26-63F7FAA7DF6E.png)
- [P-keyboard-en](accessible-ui-max-attachments/8C921C51-5281-453C-A584-ACCD66D49FB9.png)
- [P-viewer-en](accessible-ui-max-attachments/2E7A24F0-7312-457E-A843-D491076F5EDE.png)
- [P-before-return-en](accessible-ui-max-attachments/8E74766D-DDE3-4904-B8F0-95B867971334.png)
- [P-initial-th](accessible-ui-max-attachments/0026A135-0BE4-4CC9-B244-1D8C3DA0B707.png)
- [P-keyboard-th](accessible-ui-max-attachments/BF245D53-8AF2-4D7C-8CA4-655223D0DF37.png)
- [P-viewer-th](accessible-ui-max-attachments/CB1A5530-7135-467A-BC8F-4AA8F4BD5364.png)
- [P-before-return-th](accessible-ui-max-attachments/CEB51312-71B4-4570-AEDD-F03B464940CF.png)

## WebKit退出失败状态

测试夹具注入原子写入失败，UI保留当前账号并可重试；非真实系统录音或新安全页面。
- [320 / en](web/320-en-logout-failure.png)
- [320 / th](web/320-th-logout-failure.png)
- [375 / en](web/375-en-logout-failure.png)
- [375 / th](web/375-th-logout-failure.png)
- [390 / en](web/390-en-logout-failure.png)
- [390 / th](web/390-th-logout-failure.png)
- [430 / en](web/430-en-logout-failure.png)
- [430 / th](web/430-th-logout-failure.png)

## 原图与差异边界

- [L6 Settings](../design/L6.png)、[L24退出](../design/L24.png)用于本次必要依赖复核；既有最小Settings/深色确认容器尚未还原其完整菜单与白色底部sheet。本批只调整退出按钮等宽、最小触摸尺寸和紫色可见焦点，未完成整体样式还原。
- [L48菜单](../design/L48.png)、[L85举报](../design/L85.png)、[L47回执](../design/L47.png)、[L22黑名单](../design/L22.png)、[L7删除](../design/L7.png)仅完成设计/材料及业务依赖核对，UI仍待实施。
- 完整Schema、精确字体/渐变版本及缺失独立层素材继续记录，不将现有近似效果称为精确还原。

## 最终生产包退出专项

- SE [English](focus-ui-se-attachments/A34CA775-B075-48BC-80AA-AC0CE8613D05.png)、[ไทย](focus-ui-se-attachments/B038BCF1-F730-49FC-B774-9D70CCBCC449.png)。
- Max [English](dismissed-ui-max-attachments/1352438B-8980-4656-9B21-A236A68FBCAA.png)、[ไทย](dismissed-ui-max-attachments/DDF009C9-26B8-4A0D-8C86-2BCF6F33BC70.png)。
- 同尺寸同状态SE泰语Cancel焦点：[修正前蓝环](final-logout-se-attachments/F0DE6E90-AD91-458F-B92B-6EBFF83E6451.png) → [修正后紫环](focus-ui-se-attachments/B038BCF1-F730-49FC-B774-9D70CCBCC449.png)，见[尺寸与hash](logout-focus-comparison.json)。这是焦点差异对照，不是完整L24视觉验收。
- Max旧录屏提帧为无弹窗Settings，与最终确认框状态不一致；[诊断记录](logout-visual-comparison.json)明确禁止作为可比前后图。
- 最终截图中按钮文字、等宽区域、系统安全区可见。Max专项在提交登录前先收起键盘；保留此前键盘打开时登录准备失败记录，不视为已修复认证键盘触摸。


2026-11-12后续回归说明：上述Web退出失败截图由共用测试在安全UI批次重新生成，反映后续Settings容器，不能再当作本基础批次的旧源码截图。实际XCTest附件与焦点前后对照仍保留原文件；当前Web图副本见[安全UI验收](../ui/README.md)。
