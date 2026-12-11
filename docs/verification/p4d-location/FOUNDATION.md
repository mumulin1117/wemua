# P4-D 系统位置能力契约（同一 wemua handler）

**后续状态：** 产品UI已接，允许/新鲜度与已完成结果的后台边界见[current记录](current/README.md)；capturedAt为Unix秒。下方未接入描述为系统依赖批次历史；其余接口及安全边界不变。

**同日Vue依赖后续：** 候选/替换/原子消息和公开投影/删除已由Vue实现，见[验收](vue-business/README.md)。本文的三个原生方法及安全边界不变；“Vue业务尚未接”按此前系统批次理解，产品页面仍待。

2026-11-13，接续[真实地图探针](PLATFORM_PROBE.md)。本批增加必要iOS边界；Vue房间入口、私有候选、确认/消息、删除归属和L49/L50页面尚未接通。具体运行结果与未通过项见[验收](foundation/README.md)，不能把本契约当作完整P4-D/H3/H2通过。

## 职责与接口

原14项方法保留，只在同一版本1、主frame、`wemua-app://bundle` origin的 `wemua` handler追加下列3项，总计17项。没有第二Bridge、Web地理定位、MapKit JS、HTTP服务或Web业务库。

- `location.status {}` → `{authorization,accuracy}`。仅已完整登录账号；不请求权限，不含任何坐标。授权值为notDetermined/restricted/denied/authorizedWhenInUse/authorizedAlways，精度为full/reduced。
- `location.request {contextID,operationID,action,...}` → `{contextID,operationID,action,...result}`。两个ID为UUID，返回规范大写；context代表页面实例，operation代表一次系统动作。action为current/map/search/reverse，字段严格白名单，不能传入token、任意文件路径或远程地址。
- `location.cancel {contextID,operationID?}` → `{cancelled:boolean}`。有operation只停止该任务；没有operation则停止并关闭整个页面context。已完成ID、已取消ID与已关闭context在当前账号epoch内留有限内存墓碑，拒绝迟到重放；重试用新operation，离页后用新context。没有已完成坐标/地图响应缓存。

所有方法在系统资源分配前重新读取既有NativeStore，核对请求信封owner；完成时再核对owner和epoch，不能把旧账号命令改为替换后的账号执行。登录/退出/删除后的原有storage/vault调用会验证并撤销未决任务；取消、容器加载失败/关闭/重载、真实didEnterBackground及超时均停止系统任务。后台不定位，不自动打开设置或启动持续定位。

同一requestID的**正在执行**请求仍由原handler合并等待者，避免双击创建两个任务。位置方法不加入通用64条完成响应缓存，页面不能通过旧requestID重新取出坐标或大图。普通方法原有缓存策略保留。

## Action DTO

### current

仅common字段。未决定权限时调用实际 `requestWhenInUseAuthorization`；拒绝/受限分别返回错误，已授权才调用一次 `requestLocation()`。原生不绘制假L51系统弹窗，不申请Always或临时全精度，也不提供附近朋友/后台定位。

结果为 `{latitude,longitude,horizontalAccuracy,capturedAt,accuracy}`，时间戳来自实际CLLocation。只接受有效经纬度、非负有限精度和原生当前时刻前30秒至后5秒范围的系统结果；旧缓存/无效精度不伪装成新定位。此为系统结果新鲜度边界，不是Vue候选的业务过期规则。精度reduced可真实返回，不声称精确定位。

同一时间只允许一个current任务，含其他context；总系统任务最多4个，同一context/action不能并发重复。权限等待最多120秒，获准后采集最多25秒；取消不能撤回用户已经做出的iOS授权决定，也不声称能关闭系统权限弹窗。

### map

额外字段 `{coordinate:{latitude,longitude},width,height,mapPointWidth}`。width整数64–440、height整数64–812，坐标有限且合法，渲染纬度限制在Web Mercator范围±85.05112878；mapPointWidth为地图世界点单位，不是CSS宽度。跨度至少256、至多世界宽，地图矩形高度也不得越出世界高度。y边缘做真实世界内夹取，x保持地图环绕；世界边缘/跨日期线产品手势仍待专门验收。

使用真实MKMapSnapshotter平面标准地图和浅色配置。结果包含：

```text
image: data:image/png;base64,...
width, height: 实际返回逻辑尺寸
pixelWidth, pixelHeight, scale: 实际返回像素与scale
mapRect: {x,y,width,height} 原地图点矩形
centerPoint: {x,y} SDK对请求coordinate的实际投影
```

最多400万像素/400万PNG字节，25秒超时。这些是原生内存/图像安全上限，不将它们描述为蓝湖精确规格。Vue按实际返回尺寸、矩形和point投影标记，不能假定trait设置一定决定scale。图像仅作为内存Data URI返回，原生产CSP已允许；不落App地图文件，不增加持久化地图缓存/业务库。系统SDK自身缓存不属于App新增业务状态。真实地图的动态标签/样式与稿件示例差异继续登记；自定义标记和按钮使用本地原切图。

### search

额外字段 `{coordinate,query}`。非空、首尾空白规范化，最多500个Swift用户可见字符的系统资源上限；业务搜索规则/输入状态仍归Vue。以传入坐标附近20km区域为提示，调用实际MKLocalSearch，最多返回20条真实地点，不自动定位、不请求GPS授权。

结果 `{places:[{placeID,latitude,longitude,title,address}]}`。标题最多200、地址500个字符，只保留服务实际提供内容；不导出电话、URL、provider私有对象、凭证或文件路径。placeID为规范经纬度指纹，独立于翻译文本；它是系统结果关联标识，不代替Vue业务候选/消息ID。SDK地图/搜索标签遵循系统服务的语言行为，不宣称能由Vue强制切成指定语言。

### reverse

额外字段 `{coordinate,language:en|th}`，返回同一places DTO。iOS26使用MKReverseGeocodingRequest及preferredLocale；iOS17–25使用CLGeocoder及preferredLocale。地点名称/坐标来自真实返回对象，不能用请求坐标配一个无关的示例地址。25秒超时，最多20条。

系统MapKit `placemarkNotFound`、CLGeocoder `geocodeFoundNoResult`明确映射为空列表；这不同于服务器、网络、限流和其他错误。当前环境真实查询的正结果验收未通过，详见运行记录，不能用这种空结果映射伪造正结果。

## 取消、失败与Vue承接

系统错误仅给H5稳定messageKey：`location.permissionDenied`、restricted、unavailable、mapFailed、searchFailed、timeout、busy、cancelled；协议/账号错误沿既有h5.invalidRequest/h5.staleAccount。诊断只留错误domain/code，不将NSError userInfo、URL或位置混进错误信封。英泰业务文案唯一源为 `h5/src/locales`。

H5 `bridgeCall` 将三项定位方法视为非业务写入。等待中断/超时/传输异常时，同一Bridge自动发送对应operation的cancel；不把它们标成“业务可能已保存”，不锁住发帖/天气等无关操作。取消调用的传输失败无法在离开后的页面展示，原生超时/生命周期清理仍是兜底；产品页主动取消与重试反馈仍由下一批Vue页面处理。已有不确定业务写入期间，仅允许定位status/cancel，不能开启新location.request。

Vue后续负责新context及AbortController、busy/disabled、错误/重试、pointer全生命周期、取消/离页、当前账号检查、结果选中/候选、确认加入及幂等发送。获取定位或地图不产生房间成员、消息、未读、关注或钱包变更。必要公开字段/删除归属仍须在真正写消息前补齐；本批没有向原业务JSON写入坐标。

## 用途文案与边界

仅增加 `NSLocationWhenInUseUsageDescription` 及en/th的InfoPlist.strings：“Use your location to select a place you choose to share in a room.”/对应泰语。Vue错误可即时切英泰，语言入口仍Settings。iOS系统权限弹窗由系统及App本地化配置决定；本批CLI预授权未验实际弹窗文字或内部语言切换后的系统弹窗语言，不将资源存在视为该门槛通过。

官方接口依据：[单次定位与取消](https://developer.apple.com/documentation/corelocation/cllocationmanager/requestlocation%28%29)、[搜索请求与region提示](https://developer.apple.com/documentation/mapkit/mklocalsearch/request)、[MapKit无地点结果](https://developer.apple.com/documentation/mapkit/mkerror/code/placemarknotfound)。iOS26反查接口另已核对本机26.5 SDK头文件；运行事实以上述验收记录为准。
