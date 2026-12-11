# Pro Max 冷启动软件键盘补验

日期：2026-11-12。产品源码未修改；唯一代码调整是UITest的可选检查窗口：`WEMUA_QA_COLD_INSPECTION_SECONDS`默认0、最多30秒，只存在测试Runner。原有校验、发送、保存、返回及冷恢复断言全部保留。测试资料仍取H5夹具，没有增加App Bridge或生产控制入口。

## 本批结果

- [测试Runner构建](../manual-cold-debug-build.log)通过；[实际Release流程](summary.json)1/1通过。测试期间四次冷启动均恢复正确草稿，继续实际发送及返回。
- 在英/泰×文字/投票四个冷启动点暂停30秒，准备使用专用Max的Simulator软件键盘菜单。主机曾短暂允许读取和选择模拟器菜单，进入实际检查窗口时再次锁屏；CUA明确返回自动解锁失败。没有执行软件键盘或硬件键盘切换，[偏好对照](keyboard-preferences.json)无变化，其他设备未操作。
- 四个最终冷启动截图仍只有工具栏，没有完整按键。等待30秒、AX几何校验和测试通过均不能代替可见键盘证明，保留该验收门槛。
- 前一[显示唤醒批次](../awake-max/summary.json)同样1/1通过；其中英泰普通输入已经拍到完整键盘并核对导航、输入、发送，冷启动仍只有工具栏。它与本批是重复的同一测试，不相加为两个不同用例。
- [数据对照](data-integrity.json)：本轮两批Max共新增8条专用QA回复，旧账号含凭证、旧回复/帖子、天气、Mind、目录、发布草稿和其他账号回复草稿保留。SE本轮无新增；从整个editing开始累计SE新增20、Max新增28，历史阶段的20条记录不改写。
- [产物对照](bundle-check.json)确认115文件在当前dist、同步、Debug/Release和双机安装一致，安装可执行文件为Release。[源码指纹](source-hashes.json)仅UITest检查窗口不同；产品版本与401项WebKit回归相同。临时显示唤醒断言已释放。

## 可见状态

- [英语普通输入完整键盘](../awake-max/attachments/996182D8-FBDD-4C4C-8393-179CCB3FDE58.png)
- [泰语普通输入完整键盘](../awake-max/attachments/B8FCA237-0BC4-4597-814C-38100DB61C7B.png)
- [英语文字冷启动：工具栏](attachments/5AE69090-21CB-40F2-9894-659EC695AA36.png)
- [英语投票冷启动：工具栏](attachments/3AB9A1B5-B00A-429A-B879-956D37255D07.png)
- [泰语文字冷启动：工具栏](attachments/3819E8AE-1E0A-4073-B6DA-96169507FE87.png)
- [泰语投票冷启动：工具栏](attachments/B2B8D733-5ACE-4EA4-A157-8BA5A5E0B8AA.png)

原始附件清单见[manifest](attachments/manifest.json)。[手动检查前原始帧](en-text-before.png)由simctl直接读取设备帧缓冲，未编辑；它包含动态岛显示，与XCTest截图的系统合成方式不同。

## 继续条件

手动解锁Mac并在补验期间保持界面可操作。复用[status中的命令](status.json)与测试Runner环境参数，在四个`WEMUA_MANUAL_COLD_BEGIN`窗口中检查专用Max的I/O → Keyboard → Toggle Software Keyboard；只在当前确实没有完整按键时操作，先读取菜单的可用状态。拍摄完整键盘下的导航、安全区、输入、发送及滚动，再核对返回与草稿。

当前没有未结束的测试任务。WebKit完整401项已有独立通过证据；本批没有把未验视觉项或整个H2标完成。
