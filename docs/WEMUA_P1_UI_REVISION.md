# P1 界面修正记录

**2026-12-01 EULA链接位置**：隐私政策在Cancel上方居中、用户协议在Agree上方居中；阅读正文隐藏右上X，返回EULA恢复X。英泰四宽10项、生产构建/同步/Release编译通过，见[记录](verification/eula-links-alignment-20261201/README.md)。

**2026-12-01 清空范围纠正**：清空仅限登录注册模块，清理离开的认证页未提交输入；其他模块保留原有草稿和返回恢复。撤回之前扩大范围的实现，见[当前记录](verification/auth-reset-scope-20261201/README.md)。

**2026-12-01 EULA补充修订**：保留首次启动及未同意时登录/注册入口弹出流程。EULA作为独立底部模态，用户“view的4/3”按75%可见视口高度理解；协议链接位于Cancel/Agree上方，正文内部滚动。覆盖此前链接放在按钮下方的安排。见[本轮记录](verification/eula-modal-20261201/README.md)。

**2026-12-01 统一操作反馈**：用户确认登录英语占位为Enter your email / Enter your password，成功/失败Toast居中显示约2秒、无操作按钮；Loading居中，仅旋转环和文字、无Cancel。Vue共用反馈层已接任务/通用提示，结果未知的核对入口保留在页面。实现与分项证据见[记录](verification/unified-feedback-20261201/README.md)。

**2026-12-01 用户修订**：欢迎页底部移除同意控件及说明，Terms of Service / Privacy Policy 迁入 EULA 按钮下方；保留首次弹出、取消停留和同意后继续。协议在同一面板阅读及返回，不改变 consent 保存逻辑。英泰四宽WebKit69项、生产构建/同步和普通Release编译通过，实际WK触摸及冷进程待复验。见[本轮记录](verification/welcome-eula-20261201/README.md)。此条覆盖历史欢迎页底部协议和复选框布局要求。

2026-11-02 用户后续要求覆盖先前版本的协议区和语言入口安排。

后续进度：注册闭环现已按本文件约束实现，见 [P1 注册验收](WEMUA_P1_REGISTRATION_VERIFICATION.md)。下文“注册尚未开发”和“完整注册待后续”描述为本次界面修正当时的历史状态。

## 本轮修改

1. 欢迎页 Terms of Service / Privacy Policy 两按钮在内容坐标中上移 **30pt**，与 Already have an account? Log in 共用 `AuthTheme.accountLink`，颜色为 RGB(255,167,212)。原来在 44pt 勾选行之后，现在改为 14pt 间距后显示协议行，随后显示勾选行：14−44=−30。这样保留按钮的 44pt 点击区域，避免与勾选重叠。
2. 登录页删除底部 By continuing 说明和相连的 Terms / Privacy 链接，同时清理不用的通用 footer 方法及英泰文案。顶部 EULA 入口、首次 EULA 和欢迎协议入口保留。
3. 欢迎、登录、协议阅读及用户承接页不再显示直接切换语言的按钮。唯一入口为 **用户页 → Settings → Language**。切换即时生效并持久化，返回、杀进程及退出登录后仍保留；首次系统语言选择继续有效。
4. 注册页尚未开发，本轮未创建注册页面；“注册页不显示底部 By continuing 相关区域、不显示语言切换”已写入 WEMUA_APP_FLOW.md，作为下一任务约束。

## 修改文件及职责

- `WemuanoneBed/WemuanoneBed/AuthControllers.swift`：协议行重排、登录 footer 清理、移除分散语言按钮，用户页增加 Settings 跳转及最小语言设置页。
- `WemuanoneBed/WemuanoneBed/AuthUI.swift`：共享粉色链接色，语言控件从公共页面基类移至 Settings 私有方法，移除无用 footer 构造方法；设置标题栏不显示认证 EULA 胶囊。
- `WemuanoneBed/WemuanoneBed/{en,th}.lproj/Localizable.strings`：新增设置/语言标题，删除旧 footer 文案。
- `WemuanoneBed/WemuaAuthUITests/WemuaAuthUITests.swift`：从 Settings 切换语言，断言欢迎/登录/阅读页/用户页无直接语言按钮；保留完整登录、错误、恢复及键盘回归。键盘取证期间若系统收起键盘，改点页面提交按钮；正常流程仍实际点击键盘操作条。
- `docs/WEMUA_APP_FLOW.md`、`WEMUA_P1_AUTH_VERIFICATION.md`、本文件及截图：登记最新要求，标记首版证据为历史记录。

账号服务、凭证格式、EULA 同意键和已有账号数据均未修改。设置只使用既有语言持久化方法，不清空用户数据。

## 验证和截图

实际构建运行 SE 第三代 / iOS 17.5 与 375×812 参考设备 / iOS 17.5。**编译通过、交互通过：两台共 16 项测试通过**（每台 6 项存储/字体测试及 2 项 UI 测试）。**视觉核对完成**：已检查粉色协议按钮、勾选区、登录 footer 移除和设置入口；具体结果见 `docs/verification/p1-ui-revision/results.json`。

- 原有 EULA 同意/取消及勾选、账号不存在/错误密码、正确登录、杀进程恢复仍可操作。
- 设置内切泰语、返回后立即更新；退出后欢迎保持泰语且没有语言按钮，再次登录可成功。
- 欢迎协议按钮粉色、位于勾选上方，完整点击区域互不重叠。
- 登录底部只保留注册入口，没有旧协议区及语言按钮。
- 键盘仍避让输入区域，有可操作的登录工具条，原生合成截图单独保存。

截图：`docs/verification/p1-ui-revision/{se,reference}/`。

- `03-agree-checkbox.png`：欢迎协议按钮和勾选布局。
- `06-login-default.png`：删除 footer 后的登录页。
- `10-thai-settings.png`：设置内唯一的语言入口。
- `13-logout-keeps-language.png`：退出后保留泰语，欢迎无语言按钮。
- `native-keyboard.png`：实际系统键盘画面。

本轮差异来自用户指定修改；欢迎插画、登录徽章和字体继续使用已核对的本地素材。当前用户页仍是 P1 账号承接页，Settings 仅提供所需语言功能，未宣称完成 P6 / L24 全量设置视觉。完整注册与主导航仍待后续任务；本轮未重新验收 Pro Max、真机和 iOS 17.0 边界。
