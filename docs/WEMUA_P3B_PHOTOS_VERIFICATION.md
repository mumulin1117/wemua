# P3-B 照片附件与系统选图验收

日期：2026-11-11。承接P3-A的文字、话题、投票与主草稿，新增照片选择/拍照入口、预览、顺序、移除、持久化及发布。仅关闭下列有证据的子项；实体相机、完整H2/H3/P3均未标完成。

## 设计与实现

重新核对L9照片状态、L80相机权限原图、回退标注和独立切图。它们属于同一ComposePage，不是两张业务页面。375×812逻辑画布中的照片107×107、删除标记18×18及原位置取自标注；真实PublishPhotoRemove切图已进入本地资源管线，删除按钮保持44触摸区。照片来源/多张排序/失败状态无独立稿，沿用现有组件。Photo卡左侧原负偏移的圆角曾被滚动区裁掉，已扩展绘制余量，未改变卡片可见尺寸。

Vue拥有最多6张、2048长边/10MB参数、附件互斥、顺序/首图、替换确认、有效性、草稿和提交幂等。使用同一BusinessRuntime、稳定mediaID与schema1 JSON；照片或投票有效时允许空白正文，空白原文保留；列表使用可见的View moment入口，详情不制造空白正文间距。

原生只新增系统PHPicker/相机、图片方向/静态化/编码、受保护文件和账号/会话边界。统一wemua handler追加media.pick/cancel/inspect/release，媒体仍由现有wemua-app本地资源通道读取，不新增数据库、HTTP服务器或第二Bridge。PHPicker只获取实际选中项，不强制申请整库权限；系统确认后保存附件，替换投票须明确确认。

取消、处理/写入失败保留旧内容；候选失败可重试或取消。缺失文件和实际缩略图加载失败均可移除/重试，重试会重新创建图片请求。取消但已派发的保存通过重读对账，不凭取消响应假装回滚。录入、预览、发布均校验实际文件；原生新引用校验所有权。异步选择按owner+session epoch隔离，A→B→A不能复活旧操作；迟到文件清理，不返回旧账号结果。

## 编译与交互

- 生产构建/类型检查/资源审计/sync通过，114个本地payload加manifest为115文件。Debug、Release编译通过，最终产物与双机已安装Release可执行文件一致，见[包核对](verification/p3b-photos/final-bundle-consistency.json)。
- [全量WebKit](verification/p3b-photos/body-final-web-tests.log)359/359；含15个照片UI用例、5个照片业务用例与既有发布/认证/搜索/回复等回归。四宽度320/375/390/430及EN/TH、失败重试/取消/缺失资源/缩略图404、照片空白正文均覆盖。不把重复专项运行相加。
- [原生平台14/14](verification/p3b-photos/platform-order-proof-summary.json)：原9项存储/凭证边界，加方向/尺寸/定位与私有EXIF清理、动态转静态、写入回滚/GC、私有/公开读取与外来引用拒绝、epoch、真实文件排序原子保存及冷重读。
- 双机Debug普通正文批次各2/2；空白正文最终批次各1/1；双机Release最终批次各2/2。各批summary/日志分别保留，不混成一批。实际系统选择2张→预览→调整顺序→删除1张→后台及杀进程恢复→A/B草稿隔离→Settings切泰语→发布→本人动态/详情/查看器→英语/退出均已操作。
- 实际系统选择器Cancel保留草稿；模拟器相机不可用状态可关闭。系统Reduce Motion已开启。测试选择器按iOS17的Add和iOS26的Done定位，未用生产假数据冒充系统选择。

最终双机原始xcresult在 `/tmp/wemua-p3b-release-se.xcresult`、`/tmp/wemua-p3b-release-max.xcresult`。源码、文件用途、逐批结果及截图见[证据目录](verification/p3b-photos/README.md)、[FILES](verification/p3b-photos/FILES.md)、[SCREENSHOTS](verification/p3b-photos/SCREENSHOTS.md)、[results.json](verification/p3b-photos/results.json)。

## 视觉、数据与未验范围

已查看蓝湖L9及双机Release照片草稿、空白正文详情等原图；本地原图标、107缩略图、18删除标记、圆角、字体与安全区逐项核对。SE内容需要内部滚动，头像等离开可视区属于滚动状态，不删组件。320/375/390/430无页面水平溢出；真实Pro Max为440pt，不能替代430Web测试。

QA选图为真实本地天气插画，设计人物照片独立资源未取得，不称照片内容与蓝湖相同。精确字体版本、部分渐变停点及完整DDS Schema仍缺，近似项不标精确完成。当前Pro Max完整软件键盘仍受锁屏/模拟器输入状态限制，见[H2最终复核](verification/h2-moment-keyboard/FINAL_CHECK.md)，不以本阶段照片通过关闭该项。

[Release数据对照](verification/p3b-photos/release-data-and-media-integrity.json)确认账号/天气/Mind/房间/schema、所有原帖原回复与原媒体字节保留；此Release批次每台新增1条真实照片帖。正文的空格/换行在EN/TH投影原样保留。实际JPEG为2048×512、168741字节、单帧，owner与作者一致、无GPS及源私有EXIF；ImageIO自动生成PixelXDimension/PixelYDimension展示元数据，因此不声称完全没有EXIF字典。后续H2新增的QA回复单独记账。

尚未验证：实体iPhone相机首次允许/拒绝/受限/拍摄、系统权限弹框英泰实际截图、iOS17.0边界。系统控件/权限语言由iOS提供，Vue切换应用内文案；EN/TH InfoPlist用途资源已配置，不篡改系统语言机制。部分早期XCTest选择器/转场/动画通知批次失败、一次Max混合详情入口失败及不充分的媒体监控观察均保留，不将其改写为通过或用空监控证明排序。

## 可执行复测与下一阶段

1. h5运行npm run build、npm run sync:ios、npm test；先保存本轮结果，避免后续专项覆盖test-results。
2. 专用SE/Max保留安装升级，系统Reduce Motion开启；从中央发布进入，系统选图、取消、预览/移除/排序、互斥确认、保存失败/文件缺失、冷启动及A/B隔离。
3. Settings切英泰，发布照片空白正文/带正文帖，核对同postID的列表、本人动态、详情和实际图片；重启不重复发布，其他账号不能读私有附件或将公开他人照片作为自有附件。
4. 实体机补相机权限和拍摄；不把模拟器不可用反馈当作已拍摄。

下一可执行子项为P3-C录音：先核对L59/L69/L77/L78/L79状态关系、真实切图，再证明WKWebView现有本地资源通道可否承载Vue播放，随后按平台边界实现采集/中断/真实变声及Vue草稿发布。实体相机或Mac锁屏仅阻塞对应验收，不重写已完成业务。
