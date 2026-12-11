# 本批QA复验

本目录是测试源码与配置，不属于生产App资源。依赖本机已有Xcode、Ruby xcodeproj、Node和项目的Playwright；未安装新第三方库。原生历史边界测试源/Target缺失，本目录不声称恢复了那些用例。

只使用专用设备：

- SE3/17.5：7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F。
- 15 Pro Max/17.5：7FFAAE90-E053-4A88-A6F1-BA6D8556BD40。

先执行生产build及sync:ios，再核对原App/旧QA文件哈希。不要安装覆盖原Bundle，不清除模拟器、账号、钱包、StoreKit历史，不修改设备时间。

## Web

从项目h5目录运行Playwright。web-final.config.mjs是本轮实际执行配置的冻结副本，引用full-final证据目录；复验时复制为新配置并修改outputDir/JSON报告路径到全新的目录，禁止覆盖旧证据。端口4189必须空闲，不能复用其他任务的服务。

```sh
npm --prefix /Users/linqian/Documents/wemua/h5 run build
npm --prefix /Users/linqian/Documents/wemua/h5 run sync:ios
```

完整回归覆盖1200项、四宽英泰。浏览器使用原生边界夹具；超时专项才装虚拟浏览器时钟，正常布局/媒体测试不共用虚拟时钟。

## 实际WKWebView

setup-project.rb复制生产工程到固定临时目录，挂载同一生产源，增加只在该临时工程内存在的UI测试Target。Bundle白名单限本批Final/Auth，生产项目文件不修改。

```sh
ruby /Users/linqian/Documents/wemua/docs/verification/p7a-20261201/qa/setup-project.rb \
  /Users/linqian/Documents/wemua /private/tmp/wemua-p7-ui \
  com.lisBuatoia.WemuaP7Final20261201
```

以临时工程P7Journey scheme、Release、专用UUID、CODE_SIGNING_ALLOWED=NO、独立derivedDataPath和全新resultBundlePath运行。测试方法含义：

1. test01ConnectedJourney：Final容器注册/未完成资料恢复至Settings；已完成账号不可直接当新注册重跑。
2. test02EnglishThaiContinuity：设置/真实重启/天气/搜索/房间。
3. test03MomentsPublishingAndChat：英泰动态回复/草稿重启/发布/房间消息及摘要，会明确新增测试创作。
4. test04MindSafetyAndCards：结果推荐、安全、免费抽卡/收藏/不足提示；每个新账号仅一次当日免费，不自动加币或改变日期。
5. test05AccountsAndAuthReset：独立QA内两个账号的真实凭证登录、离页清空、错误Toast及删号错密取消。
6. test07FreshAuthentication：构建包名改为Auth后，单次全新启动至首页/Settings；本批已安装完成后不能假称再次全新。
7. test08SystemReduceMotion：Auth容器实际操作；系统开关原始值本批已记录为0，结束重启Settings并读回0。该恢复策略只用于本批已确认基线的设备，不能直接用于别人的设备。
8. test09RestoreSystemMotion：本批失败恢复专用，当前原值已恢复，非正常流程或通用清理命令。

示例参数（需要换成新的resultBundlePath，按本机当前QA账号状态选择方法）：

```sh
xcodebuild -project /private/tmp/wemua-p7-ui/WemuanoneBed.xcodeproj \
  -scheme P7Journey -configuration Release \
  -destination 'platform=iOS Simulator,id=7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F' \
  -derivedDataPath /private/tmp/wemua-p7-ui-build \
  -only-testing:P7JourneyTests/P7JourneyTests/test02EnglishThaiContinuity \
  -resultBundlePath /private/tmp/wemua-p7-new-check.xcresult \
  CODE_SIGNING_ALLOWED=NO test
```

切换App构建包名时，UI源码里Final与Auth分别代表业务承接容器和首次注册容器；两个容器都必须以当前资源构建，不能借其他App的页面充当证据。新的全新批次需要新的受控QA包名及相应测试配置，不通过删除已有容器获得“首次进入”。

短时Toast同时检查实际截图文字和中间位置，弹层内不把不稳定的StaticText查询等同提示消失。系统设置的恢复必须确认开关读回，不能仅记录点击。当前失败批次、恢复过程和最终通过的xcresult分别保留。

9. test11CanonicalRoomVisual：Auth容器已有完整账号时，从Settings进入Small steps群组搜索结果，失焦并截图，返回来源，不加入群组。
