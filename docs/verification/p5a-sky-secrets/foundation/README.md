# P5-A：Sky Secrets 抽卡事务基础（2026-11-16）

本批只开放 Vue 服务与受保护文件契约，**没有开放产品抽卡、角色 Use、动画、分享、钱包或 StoreKit 页面**。主页面原未开放反馈保留。继续使用唯一 wemua Bridge（20项）、schema 1 和原 JSON；没有新增 Web 业务库或真实后端。本批不关闭完整 P5/H4，也不改变 P4/H3/H2 的未完成门槛。

## 已实现的业务

- 五个稳定 characterID 与 60 张票的权重在 H5 目录中定义：Cloud Friend 27、Moon Dreamer 27、Frost Empress/Aurora Muse/Eclipse Prince 各2。免费和10 Coins共用同一抽取器；六个视觉位置不决定角色。生产使用系统加密随机数和拒绝采样，失败给出本地化错误；测试才注入固定票。
- begin/select/cancel 不扣费、不占免费次数、不抽结果。selectionID、模式、卡位和日期报价落盘；更换未完成选择须明确绑定旧ID。过午夜先返回报价过期，由明确 requote 保留模式及卡位，不能静默转收费。
- 最终 confirm 原子保存 drawID、当日免费使用/10 Coins扣减、结果和收藏计数；成功后才能 reveal。重复提交返回同一已存结果，不再抽取/扣费；旧操作重放不清除新选择。未揭晓结果优先恢复，不能先开始另一轮。
- 账号固定 IANA 时区与公历日期决定每日免费资格；下一日边界按时区日历计算，覆盖23/25小时夏令时与跳日，不加固定86400秒。运行时单调计时及持久化 observedAt 抵御时钟回拨；没有可信服务器时间，不能承诺防止离线用户把时钟拨向未来。
- 四个 starter 使用权与五角色抽卡收藏分开。新账号仍0/5；重复只增加数量，不补偿金币。首次抽得标记 NEW，查看详情服务清除标记；本批尚无详情产品入口。抽卡不改头像、首次天气或当日情绪，隐藏角色的 Use 与头像原图接入留后续。
- Coins = 原生受保护 credit 总和 − 已保存 draw.cost；Vue 没有 credit/充值方法。本批只预留只读 credit 形状，**20 Coins 仅为临时原生测试文件中的显式夹具，不是正式商品、验签或用户余额发放**。
- 旧账号没有新表时不自动初始化，不改旧收藏；显式 observe 才创建缺失本人账本并固定既有收藏基数。损坏账本显示局部错误，不重置，也不阻止未修改账本的其他业务保存。
- 私有账本/信用记录只投影给完整登录本人；其他账号或仅凭证/未完成注册范围看不到。删号沿用唯一 H5 归属清单，清主/迁移备份的本人账本/credits及指向本人 drawID 的导航，保留他人数据。

## 原生职责

NativeEconomyBoundary 只做文件完整性：账号投影、credits不可由H5创建或改写、已存历史前缀不可删除/重排/改价/改结果、收藏增量对应行数、扣减总额不超过受保护 credit、时间观察不回退及他人私有ID不可认领。Vue保留角色池、概率、每日规则、10 Coins价格、选择、揭晓和NEW规则，原生没有第二套抽卡业务。

当前预留 credits 不是支付实现。后续 StoreKit 必须由系统验签生成 credit，并补齐跨账号/删号后交易重放账目、未决发放恢复及商品真实价格；不能把本批临时 credit 夹具当作购买通过。

## 设计和素材核对

重新获取清单并逐张检查 L29–L42、L66/L67/L68 共17张原图、回退属性、状态和独立切图清单；750×1624原稿按375×812逻辑尺寸理解，不能用187.5×406缩略图布局。完整DDS仍需登录，用户已决定暂不登录，精确字体版本/根渐变/部分图层继续保留。

- L67/L34是同主页的免费/收费状态；L41/L32六卡，L40/L31选中；L33只是最终扣费确认，不能在打开时消费；L30不足；L29恢复/失败；L42装饰洗牌不消费。
- L35收藏目录，L36/L37/L38是同一角色详情的不同角色/资格状态，L39结果；L68规则。L66原图为 Share to my moment，与旧流程“系统分享”不一致，后续须先按业务计划明确目标再接入，不伪造分享成功。
- L67 SVG 内有三位隐藏角色原始1024×1536 PNG，已按原字节提取，与原图核对 Aurora/Eclipse/Frost 身份，ImageIO确认透明像素。没有截图抠图或生成替代角色；目前仅入证据目录，**尚未注册产品资源或验收其布局**。[来源与哈希](design/slices/embedded-character-manifest.json)、[alpha扫描](design/slices/embedded-alpha-audit.json)。
- 90张序列帧仍缺原始帧率/循环说明；四套完成视频可读不代表映射/透明合成/声音/设备播放已通过，仍缺 Frost 对应完成动画、无字/泰语卡面。视频20fps不能套到PNG帧。下一批先接静态真实素材、再按证据接动画，不影响已存抽卡结果。

## 验证结果

- 最终完整 Web **899/899**，0失败/跳过/flaky；结果见 [原始JSON](web/full-final-results.json) 和 [日志](web/full-final.log)；包含本批18项业务用例及既有英泰320/375/390/430页面回归。只按实际输出计数。
- 前一相关54项通过，发生在最后随机系统异常本地化与测试重排断言补充前；[相关结果](web/related-results.json)。首轮14项中12通过/2失败，是测试错误假设测试账号原头像和天气；修为比较实际初始值，没有改产品数据。[首次结果](web/first-results.json)。
- 最终原生完整所选 **SE 174/174、Max 174/174**，0失败/跳过，明确排除两个既有定位门槛。首轮新增8项各通过，最终全量包含这些用例及新增重排断言，不相加成182项。[SE](platform-artifacts/se-full-final-summary.json)、[Max](platform-artifacts/max-full-final-summary.json)。
- 当前 Vue BusinessRuntime → 唯一 Bridge → 临时 NativeStore 的16个标志全真；同测试执行账号切换、冷VueRuntime重放、固定10扣减、主/备份删号、冷NativeStore重读，均使用临时保护文件，不操作专用App真实账号。[SE证明](platform-artifacts/se-current-vue-proof.json)、[Max证明](platform-artifacts/max-current-vue-proof.json)。
- 生产构建/资源校验/sync:ios、QA构建和普通Release构建通过。215个文件在 dist/同步/QA/普通Release/实际双机安装完全一致，实际可执行文件与普通Release相同。[最终审计](ordinary-release/final-audit.json)。
- 两台实际主JSON/迁移备份/媒体/回执与本批基线逐字节相同，账号4/6、房间各19、私信各8、保护文件20/16；EN/退出登录，没有初始化实际钱包/抽卡或发放测试Coins。审计不恢复或替换任何文件。
- 普通Release已在专用 SE3 iOS17.5（375×667）、17 Pro Max iOS26.5（440×956，不是430）安装并启动，欢迎截图已人工查看。SE长页下方需滚动，此截图不是全页控件可见证明。本批没有新的输入或产品抽卡页，不能将启动观察或平台夹具称为抽卡视觉/触摸/键盘通过。用户暂不使用实体机，旧设备与Max键盘/标题/启动等门槛保留。

## 复核步骤

1. h5中运行 `npm test -- tests/sky-secrets-business.spec.ts tests/account-removal.spec.ts tests/business.spec.ts`，分别验证票池、全6卡位、免费/收费、重复、失败、未知回执、竞争CAS、回拨、跨日/DST、A/B及删号。
2. `node h5/tests/fixtures/generate-sky-secrets-probe.mjs` 生成当前业务的临时原生夹具；它不写生产账本。执行 `npm --prefix h5 run build`、`npm --prefix h5 run sync:ios` 后构建 WemuaAuthQA / Release。
3. 只在指定两台QA模拟器运行 `WemuaStoreTests` 中8个 `testSkySecrets...`；完整所选原生回归继续显式排除原两项定位门槛，不删除断言。
4. 查看附加的16标志证明，并核对临时主/备份的A删除和B保留。此流程不等于系统购买或真实产品点击。
5. 安装普通Release后只读执行 `python3 h5/scripts/verify-sky-secrets-foundation.py --baseline /tmp/wemua-p5a-before --ordinary-app /tmp/wemua-p5a-production/Build/Products/Release-iphonesimulator/WemuanoneBed.app --qa-app /tmp/wemua-p5a-qa/Build/Products/Release-iphonesimulator/WemuanoneBed.app --output /tmp/wemua-p5a-recheck.json`；输出路径必须不存在。私有基线不进仓库，不打印原文，不恢复数据。

## 下一批

P5-B先接Vue静态抽卡/六选一/最终确认/不足/恢复/结果/收藏/详情及真实角色使用资格，注册本地原图，按英泰四宽与实际双机验收；动画单独补帧率、映射、透明合成、声音、Reduce Motion和低内存证据。钱包/商品/StoreKit另分批。原7档商品与1:1Coins/10Coins规则保持，不伪造支付。完整P5/H4/P4/H3/H2保持未完成。
