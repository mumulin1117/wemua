# P5-C：已有完成视频接入（2026-11-17）

本批把已收到的四套完成视频接到实际Vue抽卡结果；**不等于完成全部抽卡动画或P5**。90帧洗牌的fps/循环、Frost完成视频、无字/泰语卡面仍缺。分享目标问题继续等待用户答案，不阻塞本批。用户暂不登录蓝湖、不使用实体机的决定继续有效。

## 实现与业务边界

- `SkyCompletionPlayback.vue`复用已有`VapPlayer`，一个静音、inline、非循环解码器和一个WebGL纹理，按原RGB/alpha矩形合成，不展示1136×1344打包画面。保持原125帧/20fps/6.25秒；不套用旧800ms默认规格。所有播放、导航和文案都在Vue，无生产Swift/NativeStore新增，唯一wemua Bridge仍20项，schema1不变。
- `SkySecretsPage.vue`只有confirm与reveal保存成功后才启动本次结果的动画，或者在用户明确继续已保存揭晓后播放。失败确认不播放，不在ended/skip里提交抽卡事务。四角色按稳定ID选片；Frost保留它自己的静态结果，不借用其他角色。
- 播放状态仅为当前页面内存状态。自然结束、跳过、Escape、后台、pagehide和Reduce Motion变为开启都释放解码器/GPU/定时器/监听并返回已保存结果。冷启动直接显示原结果，不自动重播，不重抽或扣费。
- 加载有busy和超时；加载/播放/GPU失败有明确说明、重新播放和跳过。重试创建新canvas与解码器，不再次执行业务。离开后的迟到Promise不会操作新页面。
- 弹层复用祖先链inert隔离、完整pointer生命周期、44点操作区域和安全区。使用同一背景以免后方文字透出。原电影以contain等比显示；SE与泰语长文保留操作，不拉伸、裁切或删除组件。
- 影片含音轨，但当前**始终静音**，没有声称已验收声音策略/听感。英泰外围文案已本地化，原视频烧录的英文卡面没有改绘或遮盖，泰语卡面仍是明确素材缺口。

## 资源与原稿核对

- 本轮重新读取86稿清单、L36/L38/L39/L42原图和回退标注；L39版本1、L42版本2切图均只返回Back。没有新的独立Cloud/Moon人物层，不能从整页截图抠图替代原素材。完整DDS仍提示登录权限失败；用户不登录的决定保持，不索要凭证。
- 四套映射：女常规→Cloud Friend；常规-月亮女→Moon Dreamer；女→Aurora Muse；男→Eclipse Prince。由原视频实际人物、既有角色原图和本轮实际渲染核对；非按文件夹名随意匹配。原字节SHA与2026-11-03入库清单一致，见[原资源清单](design/original-resource-manifest.json)。
- 仅打包四套MP4/JSON，未把90张PNG预加载到内存，也未猜测它们的fps。继续复用原播放器，不引入第三方库或第二条通信链。
- 原片自身有卡背、柔边、光效和人物运动，完成视频帧不能与L39静态人物页当作同状态逐像素比较。播放后静态结果页沿P5-B；普通角色最终静态姿态仍与原稿有差异。

## 验证记录

- 最终固定H5完整Web **938/938**，0失败/跳过/flaky；包括新增21项真实WebKit解码/透明像素/四宽英泰/控件命中/自然结束/跳过/冷恢复/GPU和文件失败/重试/Reduce Motion/后台/保存失败/Frost真实性。最终资源构建、locale校验及sync:ios通过。
- 原生首次四片专项在专用SE与Max各1/1通过；最终完整所选双机各**176/176**，0失败/跳过，包含同一四片专项。明确继续排除`testLocationActualSimulatorOneShotWithExplicitSetup`与`testLocationSystemMapSearchReverseUseActualProviderAndLeaveBusinessUntouched`，未删除或放松旧断言。实际生产Vue→唯一Bridge→临时NativeStore，真实本地播放器、原时长、alpha像素、实际合成截图及冷NativeStore恢复均有附件；不是实际用户触摸。
- 通过系统Settings真实开启与恢复关闭Reduce Motion的UI操作双机各1/1；同一原生专项在reduced测试环境双机各1/1，四角色均校验实际UIKit偏好、实际matchMedia、零play及已保存静态结果。此为176中同一用例的另一环境，不相加为177项，不注入浏览器偏好。
- 首轮新增测试失败15项：11项把页面正常重观察的observedAt当成财务变化，4项默认5秒等待短于6.25秒影片。修正为严格比较除observedAt外的完整账本，和12秒结束等待；记录原始失败，未放松交易、角色、权限或持久化断言。首次构建因Vue属性ID大小写失败，改正绑定后通过。
- 第二轮17项通过后人工检查发现半透明底色透出后方文字，已修不透底；截图改在原视频1.8秒后取样，避免初始卡背帧冒充人物展示。前版934与最终938项均包含此修正。
- 最终人工复核又发现隐藏角色说明显示character.*键名：改用既有角色目录的英泰名称，并增加四角色双语精确名称断言。前版934/176记录与错误截图保存在before-name-fix，不作最终名称修复证据。
- 原生日志中的既有WebContent进程结束提示不当作素材或视觉通过；旧位置正结果、Max完整键盘/标题/启动、实体权限与iOS17.0等独立门槛保持。

## 数据范围

本轮所有新抽卡/结果只写临时NativeStore或浏览器替身；未对两个专用模拟器实际QA账号执行新抽卡、充值、删号或初始化。只读基线在`/tmp/wemua-p5c-before`，不进仓库、不恢复覆盖用户文件。最终SE4账号/Max6账号、房间各19、私信各8、20/16个受保护文件，**连同主JSON/备份/媒体/回执整个文件树逐字节与本批基线一致**；仍是P5-B刻意保留的A各1免费结果、B为0，没有新实际消费。dist/同步/QA/普通Release/实际安装的235文件及普通可执行文件一致，见[SE审计](native-se/installed-final-audit.json)、[Max审计](native-max/installed-final-audit.json)。普通Release安装启动不当作完整真实触摸动画通过。

## 可执行复核

1. `npm --prefix h5 run build`、`npm --prefix h5 run sync:ios`，确认235个文件（234载荷及清单）与实际Bundle一致。
2. `npm --prefix h5 test -- tests/sky-completion-ui.spec.ts`；需要完整回归时运行`npm --prefix h5 test`。测试随机票仅作用于浏览器/临时文件，不用于产品用户。
3. `node h5/tests/fixtures/generate-sky-completion-probe.mjs`后构建WemuaAuthQA Release。四片原生专项：`testSkyCompletionFourOriginalMoviesUseCurrentVueRealNativeDecodersAndColdStaticResults`；普通模式必须实际系统Reduce Motion关闭。
4. 真实系统设置开启Reduce Motion后，使用同一xctestrun的测试专用`WEMUA_COMPLETION_REDUCE_QA=1`环境验证四种结果均保存后静态显示、零解码器play。断言同时核对UIKit与实际matchMedia，不注入浏览器偏好；结束恢复关闭。该环境只被测试目标读取，产品不读取。
5. 不重跑P5-B的65实际抽卡流程，不清空、重置或恢复QA账号。需要未来真实触摸动画时，单独安排可明确审计的QA操作；本批临时存储的DOM操作不能冒充真实触摸。

## 剩余项

90帧原始fps/循环已向用户询问；Frost视频、无字/泰语卡面、声音策略/听感、WebContent峰值内存和真实触摸动画仍需补验。当前没有完整洗牌页，不能把结果视频替代L42。精确DDS/字体/渐变、Cloud/Moon最终静态姿态与既有独立设备门槛继续保留。下一段可独立推进钱包/StoreKit，必须沿已确认7档商品和1:1Coins，不由H5自报发放。
