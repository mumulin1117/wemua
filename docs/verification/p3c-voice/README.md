# P3-C 录音：前置与音频基础层

**最新平台子项（2026-11-12）：** 唯一Bridge已追加`audio.process`，真实离线AAC变声与原音保护、完成回执恢复已实现。双机各44项平台测试含实际信号变化、处理文件同源播放及跨回执保留保护，详见[DISGUISE_PLATFORM.md](DISGUISE_PLATFORM.md)。Vue录音/试听、选用、语音草稿/发布、实际系统麦克风与声音质量仍未完成；下方旧“变声未实现”限于此前批次。

**2026-11-12更新：** 系统采集平台代码与未决完成回执已接同一Bridge，双机各35项平台测试通过；使用夹具录音器，真实麦克风/权限、Vue录音/试听、变声和语音发布仍待后续。最新范围、取消/恢复语义与证据见[CAPTURE_PLATFORM.md](CAPTURE_PLATFORM.md)。下方“采集尚未实现”只描述此前基础层批次，不能覆盖当前平台进度。

**当前进度：** 已追加受保护AAC文件、旧JPEG兼容、账号/公开所选音频隔离及同源资源基础层；双机19项平台、照片20项WebKit与分批实际UI通过，见[当前基础层记录](MEDIA_FOUNDATION.md)。采集/变声/录音产品UI仍未实现。下文仅保留更早的前置探针批次，不能以15项旧计数覆盖当前结果。

2026-11-11。照片阶段交接已归档至[P3-B报告](../../WEMUA_P3B_PHOTOS_VERIFICATION.md)。本批只完成录音相关设计/资源核对及真实WKWebView播放通道探针，**录音、变声、语音草稿/发布尚未实施**；Voice入口继续如实反馈未开放，不伪造录音或播放状态。

## 页面状态与资源

- [L77](L77.png)：未录制，148×148渐变麦克风、00:00、Start recording。
- [L78](L78.png)：录制中，148×148暂停图、真实计时、取消/停止；不是独立发布页面。
- [L69](L69.png)：同一录音容器的Voice disguise开启变体；原图仍写Recording，不能单凭灰色麦克风将它当作暂停稿。
- [L79](L79.png)：同容器试听，Listen before sharing、播放、Record again和Use recording。
- [L59](L59.png)：原ComposePage中的语音附件摘要，不新增主发布页面，示例00:24应由真实文件时长替换。

实时目录仍86稿，上述ID及更新时间与已保存原图来源一致。[原始清单](original-designs.json)、[图片来源/hash](image-provenance.json)、[回退图层标注](lanhu-annotations.txt)、[独立切图完整返回](lanhu-slices.json)、[下载记录](slice-downloads.json)均保留。五张原图与八份去重切图均已实际查看；文件在本目录slices，尚未加入生产资源管线。

标注参数：逻辑375×812，标题17/Poppins700、Your voice matters为24/700、说明11/400、计时34/700、Voice disguise为14/700；主文本rgba(243,241,255,1)，辅助rgba(165,166,185,1)，主题rgba(175,156,255,1)。主圆按钮148、取消50、停止68、波形285×48，均有真实本地PNG；微小定位差异按具体稿记录，不能按187.5×406缩略图布局。渐变主按钮切图已自带源渐变，不自行重绘它。

缺口：完整DDS Schema仍受登录权限限制；精确字体版本、部分背景/底部按钮渐变与L69灰色麦克风独立素材仍需补取。没有用裁整页或任意滤镜替换后宣称精确还原。暂停文字/失败/权限拒绝等必要状态无独立稿，后续沿用现有视觉规范并标明适配来源。

## WKWebView实测与实现选择

测试使用生产的H5BundleHandler、原wemua-app://bundle源和真实AAC文件，没有HTTP服务器或额外生产Bridge。音频与HTML全部来自h5/tests/fixtures/platform.json，Swift只读取低层测试数据。1.5秒AAC共9747字节，HTML另保留[可读源](../../../h5/tests/fixtures/audio-probe.html)及[生成脚本](../../../h5/tests/fixtures/generate-audio-probe.py)。fixture不进入生产H5。

SE3/iOS17.5、17 Pro Max/iOS26.5各运行1项探针。直接audio.src及fetch→Blob→audio两条路径均实际读取到1.5s，播放时currentTime推进，暂停后稳定，seek到0.4s后续播并触发ended，最后清理元素/src和Blob URL。原始日志、summary、JSON附件及[source hashes/机器结果](audio-transport-results.json)保留。

随后全平台回归两台各15/15通过：[SE](platform-se-summary.json)、[Max](platform-max-summary.json)。原14项保护存储/凭证/照片边界均保留，加本批1项播放通道探针；不能把不同批次相加为更多独立用例。完整回归后业务JSON字节仍与前置私有备份相同，已将两台QA保留数据恢复安装回上一已验Release。生产构建/资源审计/sync通过，115个H5文件与前置逐字节相同，见[资源排除证据](resource-exclusion-proof.json)。

**范围限制：** QA配置仅为隔离传输问题关闭播放手势门槛；生产配置未改。这不能证明真实触摸、麦克风权限、录音文件、受保护音频路径、后台中断、听感或语音发布已验收。探针没有新增Native播放方法；目前证据支持后续优先使用Vue HTMLAudio控制实际播放器。新增受保护音频资源后，必须对该真实路径再次验证，不能用本批包内音频测试覆盖它。

参考[Apple播放手势配置](https://developer.apple.com/documentation/webkit/wkwebviewconfiguration/mediatypesrequiringuseractionforplayback)和[配置生命周期](https://developer.apple.com/documentation/webkit/wkwebviewconfiguration)。测试结束时WebKit出现RBS/ProcessCapabilities进程撤销诊断，原日志保留，不新增不适用的浏览器引擎entitlement来掩盖；后续实际播放器离页需继续核查。

本批只改原生平台测试和H5测试fixture，未修改生产页面、Bridge、存储schema或原生媒体实现。两台QA在探针前后业务JSON字节相同。生产构建与同步仅复核测试资源未被误带入，不把测试构建代替录音功能构建。

## 后续顺序与门槛

1. 扩展现有受保护媒体文件为向后兼容的图片/音频元数据和同scheme音频读取；复用media.inspect/release、所有权/会话保护。旧JPEG元数据及引用必须可冷重读，不能重建旧数据。公开帖仅包含最终选用音频，变声后的私有原音不得随公开记录暴露。
2. 通过唯一Bridge实现最小采集、暂停/恢复、停止、取消和状态；只在用户开始动作后请求麦克风。时长/组合在Vue，原生报告真实时长和资源安全边界；不靠前端秒表伪造录制。新资源就绪并确认前保留旧附件。
3. 后台/系统中断时停止；不少于1s的有效片段进入可恢复试听结果，不在后台继续采集。原生完成但Vue尚未保存时，用账号/操作/不透明draft上下文关联的受保护完成回执恢复；Vue保存成功后再确认回执，迟到回调仍受epoch隔离。须验证异常退出文件的真实可读性，不预先承诺未完成容器一定可恢复。
4. 真实离线变声处理产生可播放文件；试听、发布共用所选文件。原音/处理后文件保持私有，处理取消/失败保留已验证文件；处理参数属于实现决策，不能描述为蓝湖原事实或匿名保证。
5. Vue共用录音/试听容器和播放器，真实时长/进度、互斥、重录/移除/确认、missing/retry、主草稿/发布幂等。原生不新增产品发布规则。语言仅Settings、英泰展示不改业务ID。
6. 先平台文件/音频边界，再Vue业务与320/375/390/430英泰，最后SE/Max真实触摸/权限/中断/冷启动/A-B/Reduce Motion。完整软件键盘与实体权限仍分别留门槛；没有相应操作和截图不关闭完整P3-C/H3。

复测：普通WemuaAuthQA构建后仅运行 `WemuaStoreTests/testWKAudioTransportCapabilitiesOnExistingLocalScheme`；全平台回归运行WemuaStoreTests Target。专用QA升级保留原数据，不卸载或改其他设备。原始xcresult在/tmp/wemua-p3c-audio-probe-se.xcresult和max对应目录。
