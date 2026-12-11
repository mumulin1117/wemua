📊 Design Analysis Results
📁 Project: wemua-天气匿名社交-刘颖
✓ 1/1 images downloaded
✓ 0/1 HTML codes generated
✓ 1 design(s) using Sketch annotation fallback (标注模式)

📋 Design List (display order from top to bottom):
下方图片顺序与列表中「设计图 1」「设计图 2」… 一一对应，请按序号关联图片与代码。

🚨 CRITICAL: 设计稿代码使用流程（必须按顺序执行）
以下 HTML+CSS 是从设计稿 Schema 生成的【设计规格书】，是所有设计参数的权威来源。
⚠️ 权威优先级: HTML+CSS 代码 > Design Tokens 标注 > 设计图图片
⚠️ 核心原则: 直接复用 CSS 属性值，禁止修改/简化/美化任何 CSS 值

STEP 1 - 探测用户项目环境：
  读取项目配置文件（package.json / tsconfig.json / pubspec.yaml / build.gradle / Podfile 等）
  识别框架: React/Vue/Angular/Svelte/Flutter/SwiftUI/Compose/纯HTML
  识别样式方案: CSS Modules / Tailwind / SCSS / Styled Components / scoped style 等
  识别项目目录结构和命名规范
  如无法判断框架，默认输出纯 HTML 单文件

STEP 2 - 下载图片资源到本地（必须在生成代码前完成）：
  下方每个设计图的 HTML 代码中，图片已替换为本地路径（./assets/slices/xxx.png）
  每个设计图下方附有「图片资源下载映射」，列出 本地路径 ← 远程下载地址
  文件名已按 CSS 类名生成（如 thumbnail_54.png、group_1.png），具备初步语义。
  ⚠️ 若文件名仍不够语义化，在下载时重命名为更清晰的英文名，并同步更新 HTML 中的路径引用。
  必须按映射表下载所有图片到项目本地 assets 目录：
    macOS/Linux → curl -o <path> "<url>"
    Windows → PowerShell Invoke-WebRequest -Uri "<url>" -OutFile <path>
  如需更多切图（图标、背景等），调用 lanhu_get_design_slices(url, design_name)

STEP 3 - 生成框架适配代码（直接复用 CSS 值，禁止修改）：
  从下方 HTML+CSS 直接复制所有 CSS 属性值（颜色/字号/间距/圆角/渐变等）
  ⚠️ 必须原样使用 CSS 值，禁止做任何修改：
    - rgba(255,115,10,1) 不要改成 #FF730A
    - linear-gradient 不要简化成纯色
    - margin/padding 数值不要四舍五入
    - font-family 不要删减或重排
  按目标框架生成组件代码：
    React/Next.js  → JSX + CSS Modules 或跟随项目已有方案
    Vue/Nuxt       → .vue SFC + <style scoped>
    Angular        → .ts + .html + .css
    Flutter        → Widget + EdgeInsets/BoxDecoration，px→逻辑像素
    SwiftUI        → View + ViewModifier，px→pt
    Android Compose → @Composable + Modifier，px→dp，font px→sp
    纯 HTML         → 单个 .html 文件，内联 <style>（含 common.css 工具类）
  图片路径按框架约定适配（代码中已是本地路径，只需调整路径格式）：
    React/Vue → import img from '@/assets/slices/xxx.png'
    Flutter   → AssetImage('assets/images/xxx.png')
    纯 HTML   → <img src="./assets/slices/xxx.png">（已就绪）

STEP 4 - 对照 Design Tokens 补充校验（如下方包含 Design Tokens）：
  Design Tokens 来自原始 Sketch 设计数据，作为补充参考。
  优先级: HTML+CSS > Design Tokens > 设计图
  仅当 HTML+CSS 中明显缺失某属性时，用 Design Token 补充：
    如渐变填充、复杂阴影、多边圆角等 CSS 未能完整表达的属性
  Design Token 不能覆盖 HTML+CSS 中已有的值。

STEP 5 - 代码完成后逐属性还原度核查（必须执行，不得跳过）：
  适用于所有目标平台：HTML/CSS、React、Vue、Flutter、SwiftUI、Compose、Android XML 等。
  将设计稿 HTML+CSS 中每个属性映射到目标平台等价写法，逐一核查值是否还原：
  ① 尺寸约束：设计稿固定 height 的地方，目标平台不得变为自适应/wrap
     HTML: height 不能改成 min-height | Flutter: SizedBox 不能换成 Flexible
     SwiftUI: .frame(height:) 不能省略 | Compose: height() 不能用 wrapContent
  ② 裁剪：设计稿 overflow:hidden 的容器，各平台必须同步裁剪
     HTML: overflow:hidden | Flutter: ClipRect/ClipRRect | SwiftUI: .clipped()
     Compose: clip() | Android: android:clipChildren="true"
  ③ 颜色值：rgba(r,g,b,a) 转换到目标平台格式时，数值不得偏移
     HTML: 保持 rgba() | Flutter: Color.fromRGBO() | SwiftUI: Color(red:green:blue:opacity:)
     Compose: Color(r,g,b,a) | Android XML: #AARRGGBB，禁止四舍五入
  ④ 渐变：linear-gradient 必须映射为平台渐变，不能退化为纯色
     Flutter: LinearGradient | SwiftUI: LinearGradient | Compose: Brush.linearGradient
  ⑤ 绝对定位：left/top 坐标值必须原样映射
     Flutter: Positioned(left:,top:) | SwiftUI: .offset() | Compose: Modifier.offset()
  ⑥ 字体：family、weight、size 三者都必须还原；HTML 还需保留 fallback 顺序
  ⑦ 间距：每个方向的 margin/padding 数值不得改动
     Flutter: EdgeInsets | SwiftUI: .padding() | Compose: Modifier.padding()
     Android: android:layout_margin / android:padding
  ⑧ 图片资源：任何图片不得被 SVG/CSS形状/emoji/占位图替换
  ⑨ 元素完整性：设计稿中每个可见元素，目标代码中必须对应存在
  ⑩ 远程 URL：最终代码中不得残留任何蓝湖 CDN 远程地址
  核查结论：对每处差异明确说明是「有意的平台适配（如 px→dp 单位换算）」
  还是「错误偏差（值发生了改变）」，错误偏差必须立即修正后再交付。

❌ 严禁行为：
  - 禁止修改 CSS 属性值（不要改颜色格式、不要简化渐变、不要调整数值）
  - 禁止凭空编造设计参数（颜色、尺寸、间距等必须来自下方 CSS）
  - 禁止用设计图的视觉感受覆盖 CSS 中的精确值
  - 禁止用 SVG/CSS 形状/emoji 替换切图资源
  - 禁止省略任何视觉元素
  - 禁止在最终代码中使用蓝湖远程 URL

📐 common.css 工具类含义（用于理解布局意图）：
  flex-col = Column 方向布局    flex-row = Row 方向布局
  justify-between/center/start/end/around/evenly = 主轴对齐
  align-start/center/end = 交叉轴对齐


--- 设计图 1：他人资料卡 ---

   ⚠️ DDS Schema 不可用（store_schema_revise 失败: 登录权限校验失败），已使用「设计原图底图 + 真实文字 + CSS 标注」方案生成 HTML。
   渲染策略：
   - 设计原图作为 .design 容器的 background-image（一张图覆盖所有视觉效果）
   - 文字图层：渲染真实文本（可选中/可编辑）+ font/color/size 属性
   - 切图组件：<img> 标签 + 切图 URL
   - 每个元素的 data-css 属性包含精确 CSS 标注值（颜色/圆角/阴影/字体等），供代码生成使用

   📄 HTML+CSS 代码:
   ```html
<!DOCTYPE html><html><head><meta charset=UTF-8><meta name=referrer content=no-referrer><meta name=viewport content="width=device-width,initial-scale=1.0"><title>Design</title><style>
*{margin:0;padding:0;box-sizing:border-box}img{display:block}.design{position:relative;width:375.0px;height:812.0px;overflow:hidden;margin:0 auto;background:url(https://alipic.lanhuapp.com/FigmaCover4c88447498e492eba1aa9fd33cdb3466.png) no-repeat;background-size:375.0px 812.0px}} .el1{position:absolute;left:168.0px;top:473.0px;width:39.0px;height:24.0px;z-index:10;color:rgba(255,255,255,1);font-size:14.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:24.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el2{position:absolute;left:64.0px;top:387.0px;width:251.0px;height:48.0px;z-index:10;color:rgba(0,0,0,1);font-size:14.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:500;text-align:center;line-height:24.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el3{position:absolute;left:82.0px;top:353.0px;width:216.0px;height:24.0px;z-index:10;color:rgba(0,0,0,1);font-size:18.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:24.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el4{position:absolute;left:97.0px;top:191.0px;width:171.0px;height:171.0px} .el5{position:absolute;left:38.0px;top:263.0px;width:301.0px;height:269.0px} .el6{position:absolute;left:1.0px;top:0.0px;width:375.0px;height:812.0px} .el7{position:absolute;left:124.0px;top:799.0px;width:127.0px;height:4.0px} .el8{position:absolute;left:260.4px;top:392.0px;width:38.0px;height:18.0px;z-index:10;color:rgba(175,156,255,1);font-size:12.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;text-align:center;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el9{position:absolute;left:239.9px;top:387.0px;width:75.3px;height:28.6px} .el10{position:absolute;left:134.0px;top:392.0px;width:73.0px;height:18.0px;z-index:10;color:rgba(175,156,255,1);font-size:12.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;text-align:center;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el11{position:absolute;left:111.2px;top:387.0px;width:118.8px;height:28.6px} .el12{position:absolute;left:43.0px;top:392.0px;width:37.0px;height:18.0px;z-index:10;color:rgba(175,156,255,1);font-size:12.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;text-align:center;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el13{position:absolute;left:21.0px;top:387.0px;width:80.3px;height:28.6px} .el14{position:absolute;left:21.0px;top:352.0px;width:265.0px;height:21.0px;z-index:10;color:rgba(243,241,255,1);font-size:14.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el15{position:absolute;left:21.0px;top:329.0px;width:233.0px;height:21.0px;z-index:10;color:rgba(243,241,255,1);font-size:14.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el16{position:absolute;left:161.0px;top:650.0px;width:53.0px;height:24.0px;z-index:10;color:rgba(255,255,255,1);font-size:16.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:24.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el17{position:absolute;left:315.6px;top:219.1px;width:18.9px;height:11.5px} .el18{position:absolute;left:306.0px;top:206.0px;width:36.0px;height:36.0px} .el19{position:absolute;left:208.5px;top:215.2px;width:15.0px;height:17.5px} .el20{position:absolute;left:345.5px;top:66.0px;width:1.8px;height:1.8px} .el21{position:absolute;left:339.1px;top:66.0px;width:1.8px;height:1.8px} .el22{position:absolute;left:332.7px;top:66.0px;width:1.8px;height:1.8px} .el23{position:absolute;left:232.0px;top:214.0px;width:36.0px;height:20.0px;z-index:10;color:rgba(255,255,255,1);font-size:14.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:20.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el24{position:absolute;left:189.0px;top:206.0px;width:103.0px;height:36.0px} .el25{position:absolute;left:28.0px;top:451.0px;width:37.0px;height:37.0px} .el26{position:absolute;left:76.0px;top:506.0px;width:150.0px;height:20.0px;z-index:10;color:rgba(243,241,255,1);font-size:13.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el27{position:absolute;left:76.0px;top:484.0px;width:225.0px;height:20.0px;z-index:10;color:rgba(243,241,255,1);font-size:13.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el28{position:absolute;left:76.0px;top:459.0px;width:162.0px;height:21.0px;z-index:10;color:rgba(175,156,255,1);font-size:14.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el29{position:absolute;left:338.8px;top:473.5px;width:12.2px;height:2.4px} .el30{position:absolute;left:330.1px;top:471.8px;width:12.2px;height:2.4px} .el31{position:absolute;left:324.3px;top:457.3px;width:22.0px;height:22.0px} .el32{position:absolute;left:15.0px;top:443.0px;width:345.0px;height:107.0px} .el33{position:absolute;left:190.0px;top:147.0px;width:158.0px;height:40.0px;z-index:10;color:rgba(44,44,44,1);font-size:13.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el34{position:absolute;left:190.0px;top:117.0px;width:133.0px;height:20.0px;z-index:10;color:rgba(0,0,0,1);font-size:20.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:20.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el35{position:absolute;left:25.0px;top:62.0px;width:5.8px;height:10.6px} .el36{position:absolute;left:15.0px;top:53.0px;width:28.0px;height:28.0px} .el37{position:absolute;left:15.0px;top:54.0px;width:175.0px;height:262.0px} .el38{position:absolute;left:15.0px;top:96.0px;width:345.0px;height:172.0px} .el39{position:absolute;left:26.9px;top:13.8px;width:52.0px;height:17.0px;z-index:10;color:rgba(255,255,255,1);font-size:14.4px;font-family:"undefined-undefined","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:590;text-align:center;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el40{position:absolute;left:290.4px;top:19.2px;width:16.3px;height:10.3px} .el41{position:absolute;left:312.5px;top:19.2px;width:14.7px;height:10.6px} .el42{position:absolute;left:335.9px;top:20.5px;width:17.3px;height:7.1px} .el43{position:absolute;left:356.1px;top:22.1px;width:1.3px;height:3.8px} .el44{position:absolute;left:334.0px;top:18.6px;width:21.2px;height:10.9px} .el45{position:absolute;left:0.0px;top:0.0px;width:375.0px;height:812.0px}
</style></head><body><div class=design><div class=el1 title="Got It" data-css="position: absolute; left: 168.0px; top: 473.0px; width: 39.0px; height: 24.0px; color: rgba(255,255,255,1); font-size: 14.0px; font-family: Poppins; font-weight: 700">Got It</div><div class=el2 title="You can start a video call once you follow each other." data-css="position: absolute; left: 64.0px; top: 387.0px; width: 251.0px; height: 48.0px; color: rgba(0,0,0,1); font-size: 14.0px; font-family: Poppins; font-weight: 500; text-align: center">You can start a video call once you follow each other.</div><div class=el3 title="Mutual Follow Required" data-css="position: absolute; left: 82.0px; top: 353.0px; width: 216.0px; height: 24.0px; color: rgba(0,0,0,1); font-size: 18.0px; font-family: Poppins; font-weight: 700">Mutual Follow Required</div><div class=el4 title="image 1537" data-css="position: absolute; left: 97.0px; top: 191.0px; width: 171.0px; height: 171.0px"></div><div class=el5 title="Rectangle 3469084" data-css="position: absolute; left: 38.0px; top: 263.0px; width: 301.0px; height: 269.0px; box-shadow: inset 0.0px 10.0px 15.7px rgba(255,255,255,0.25)"></div><div class=el6 title="Modal scrim" data-css="position: absolute; left: 1.0px; top: 0.0px; width: 375.0px; height: 812.0px; background-color: rgba(0,0,0,1)"></div><div class=el7 title=Vector data-css="position: absolute; left: 124.0px; top: 799.0px; width: 127.0px; height: 4.0px; background-color: rgba(243,241,255,1)"></div><div class=el8 title=Books data-css="position: absolute; left: 260.4px; top: 392.0px; width: 38.0px; height: 18.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 700; text-align: center">Books</div><div class=el9 title=Vector data-css="position: absolute; left: 239.9px; top: 387.0px; width: 75.3px; height: 28.6px; background-color: rgba(34,34,45,1)"></div><div class=el10 title="Quiet walks" data-css="position: absolute; left: 134.0px; top: 392.0px; width: 73.0px; height: 18.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 700; text-align: center">Quiet walks</div><div class=el11 title=Vector data-css="position: absolute; left: 111.2px; top: 387.0px; width: 118.8px; height: 28.6px; background-color: rgba(34,34,45,1)"></div><div class=el12 title=Music data-css="position: absolute; left: 43.0px; top: 392.0px; width: 37.0px; height: 18.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 700; text-align: center">Music</div><div class=el13 title=Vector data-css="position: absolute; left: 21.0px; top: 387.0px; width: 80.3px; height: 28.6px; background-color: rgba(34,34,45,1)"></div><div class=el14 title="conversations that do not feel rushed." data-css="position: absolute; left: 21.0px; top: 352.0px; width: 265.0px; height: 21.0px; color: rgba(243,241,255,1); font-size: 14.0px; font-family: Poppins; font-weight: 400">conversations that do not feel rushed.</div><div class=el15 title="Slow mornings, long playlists and" data-css="position: absolute; left: 21.0px; top: 329.0px; width: 233.0px; height: 21.0px; color: rgba(243,241,255,1); font-size: 14.0px; font-family: Poppins; font-weight: 400">Slow mornings, long playlists and</div><div class=el16 title=Follow data-css="position: absolute; left: 161.0px; top: 650.0px; width: 53.0px; height: 24.0px; color: rgba(255,255,255,1); font-size: 16.0px; font-family: Poppins; font-weight: 700">Follow</div><div class=el17 title=Vector data-css="position: absolute; left: 315.6px; top: 219.1px; width: 18.9px; height: 11.5px; background-color: rgba(255,255,255,1)"></div><div class=el18 title="Rectangle 3469083" data-css="position: absolute; left: 306.0px; top: 206.0px; width: 36.0px; height: 36.0px; background-color: rgba(255,55,245,1)"></div><div class=el19 title=Vector data-css="position: absolute; left: 208.5px; top: 215.2px; width: 15.0px; height: 17.5px; background-color: rgba(255,255,255,1)"></div><div class=el20 title=Vector data-css="position: absolute; left: 345.5px; top: 66.0px; width: 1.8px; height: 1.8px; border: 1.0px solid rgba(184,183,204,1); background-color: rgba(184,183,204,1)"></div><div class=el21 title=Vector data-css="position: absolute; left: 339.1px; top: 66.0px; width: 1.8px; height: 1.8px; border: 1.0px solid rgba(184,183,204,1); background-color: rgba(184,183,204,1)"></div><div class=el22 title=Vector data-css="position: absolute; left: 332.7px; top: 66.0px; width: 1.8px; height: 1.8px; border: 1.0px solid rgba(184,183,204,1); background-color: rgba(184,183,204,1)"></div><div class=el23 title=Chat data-css="position: absolute; left: 232.0px; top: 214.0px; width: 36.0px; height: 20.0px; color: rgba(255,255,255,1); font-size: 14.0px; font-family: Poppins; font-weight: 700">Chat</div><div class=el24 title="Rectangle 3469082" data-css="position: absolute; left: 189.0px; top: 206.0px; width: 103.0px; height: 36.0px; background-color: rgba(142,66,255,1)"></div><div class=el25 title="image 1530" data-css="position: absolute; left: 28.0px; top: 451.0px; width: 37.0px; height: 37.0px"></div><div class=el26 title="your day a little better?" data-css="position: absolute; left: 76.0px; top: 506.0px; width: 150.0px; height: 20.0px; color: rgba(243,241,255,1); font-size: 13.0px; font-family: Poppins; font-weight: 400">your day a little better?</div><div class=el27 title="What is one small thing that made" data-css="position: absolute; left: 76.0px; top: 484.0px; width: 225.0px; height: 20.0px; color: rgba(243,241,255,1); font-size: 13.0px; font-family: Poppins; font-weight: 400">What is one small thing that made</div><div class=el28 title="A conversation starter" data-css="position: absolute; left: 76.0px; top: 459.0px; width: 162.0px; height: 21.0px; color: rgba(175,156,255,1); font-size: 14.0px; font-family: Poppins; font-weight: 700">A conversation starter</div><div class=el29 title="Rectangle 3468588" data-css="position: absolute; left: 338.8px; top: 473.5px; width: 12.2px; height: 2.4px; background-color: rgba(255,255,255,1)"></div><div class=el30 title="Rectangle 3468587" data-css="position: absolute; left: 330.1px; top: 471.8px; width: 12.2px; height: 2.4px; background-color: rgba(255,255,255,1)"></div><div class=el31 title="Ellipse 2743" data-css="position: absolute; left: 324.3px; top: 457.3px; width: 22.0px; height: 22.0px; background-color: rgba(98,98,98,1)"></div><div class=el32 title=Vector data-css="position: absolute; left: 15.0px; top: 443.0px; width: 345.0px; height: 107.0px; box-shadow: 0.0px 8.0px 20.0px rgba(0,0,0,0.3); background-color: rgba(34,34,45,1)"></div><div class=el33 title="A gentle listener · Cloudy today" data-css="position: absolute; left: 190.0px; top: 147.0px; width: 158.0px; height: 40.0px; color: rgba(44,44,44,1); font-size: 13.0px; font-family: Poppins; font-weight: 400">A gentle listener · Cloudy today</div><div class=el34 title="Kimmy Liuas" data-css="position: absolute; left: 190.0px; top: 117.0px; width: 133.0px; height: 20.0px; color: rgba(0,0,0,1); font-size: 20.0px; font-family: Poppins; font-weight: 700">Kimmy Liuas</div><div class=el35 title=Vector data-css="position: absolute; left: 25.0px; top: 62.0px; width: 5.8px; height: 10.6px; border: 1.0px solid rgba(255,255,255,1)"></div><div class=el36 title="Ellipse 3" data-css="position: absolute; left: 15.0px; top: 53.0px; width: 28.0px; height: 28.0px; background-color: rgba(5,5,5,0.46)"></div><div class=el37 title="image 12" data-css="position: absolute; left: 15.0px; top: 54.0px; width: 175.0px; height: 262.0px"></div><div class=el38 title="Rectangle 3469081" data-css="position: absolute; left: 15.0px; top: 96.0px; width: 345.0px; height: 172.0px; background-color: rgba(255,201,53,1)"></div><div class=el39 title=Time data-css="position: absolute; left: 26.9px; top: 13.8px; width: 52.0px; height: 17.0px; color: rgba(255,255,255,1); font-size: 14.4px; font-family: undefined-undefined; font-weight: 590; text-align: center">9:41</div><div class=el40 title="Cellular Connection" data-css="position: absolute; left: 290.4px; top: 19.2px; width: 16.3px; height: 10.3px; background-color: rgba(255,255,255,1)"></div><div class=el41 title=Wifi data-css="position: absolute; left: 312.5px; top: 19.2px; width: 14.7px; height: 10.6px; background-color: rgba(255,255,255,1)"></div><div class=el42 title=Capacity data-css="position: absolute; left: 335.9px; top: 20.5px; width: 17.3px; height: 7.1px; background-color: rgba(255,255,255,1)"></div><div class=el43 title=Cap data-css="position: absolute; left: 356.1px; top: 22.1px; width: 1.3px; height: 3.8px; background-color: rgba(255,255,255,1)"></div><div class=el44 title=Border data-css="position: absolute; left: 334.0px; top: 18.6px; width: 21.2px; height: 10.9px; border: 1.0px solid rgba(255,255,255,1)"></div><div class=el45 title=Vector data-css="position: absolute; left: 0.0px; top: 0.0px; width: 375.0px; height: 812.0px"></div></div></body></html>
   ```

   📥 资源下载映射（共 1 个，请全部下载到项目本地后替换 HTML 中的 URL）:
   ⚠️ 下载时必须带 Referer: https://lanhuapp.com/ 请求头
     ./assets/designs/design.png ← https://alipic.lanhuapp.com/FigmaCover4c88447498e492eba1aa9fd33cdb3466.png


   🎯 使用指南:
     1. 先下载上方所有资源到本地对应路径，然后替换 HTML 中的远程 URL 为本地路径
     2. 其中 ./assets/designs/design.png 是设计底图，HTML 的 .design 容器用它做 background-image
     3. 每个元素的 data-css 属性包含精确 CSS 标注值，请直接复用到代码中
     4. 文字图层是真实文本（可选中/修改），切图是 <img> 标签
     5. 调用 lanhu_get_design_slices 可获取更多细粒度切图资源


   📐 图层精确 CSS 标注（共 45 个图层）:
     [textLayer] Got It: position: absolute; left: 168.0px; top: 473.0px; width: 39.0px; height: 24.0px; color: rgba(255,255,255,1); font-size: 14.0px; font-family: Poppins; font-weight: 700 | text="Got It"
     [textLayer] You can start a video call once you follow each other.: position: absolute; left: 64.0px; top: 387.0px; width: 251.0px; height: 48.0px; color: rgba(0,0,0,1); font-size: 14.0px; font-family: Poppins; font-weight: 500; text-align: center | text="You can start a video call once you follow each ot"
     [textLayer] Mutual Follow Required: position: absolute; left: 82.0px; top: 353.0px; width: 216.0px; height: 24.0px; color: rgba(0,0,0,1); font-size: 18.0px; font-family: Poppins; font-weight: 700 | text="Mutual Follow Required"
     [shapeLayer] image 1537: position: absolute; left: 97.0px; top: 191.0px; width: 171.0px; height: 171.0px
     [shapeLayer] Rectangle 3469084: position: absolute; left: 38.0px; top: 263.0px; width: 301.0px; height: 269.0px; box-shadow: inset 0.0px 10.0px 15.7px rgba(255,255,255,0.25)
     [shapeLayer] Modal scrim: position: absolute; left: 1.0px; top: 0.0px; width: 375.0px; height: 812.0px; background-color: rgba(0,0,0,1)
     [shapeLayer] Vector: position: absolute; left: 124.0px; top: 799.0px; width: 127.0px; height: 4.0px; background-color: rgba(243,241,255,1)
     [textLayer] Books: position: absolute; left: 260.4px; top: 392.0px; width: 38.0px; height: 18.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 700; text-align: center | text="Books"
     [shapeLayer] Vector: position: absolute; left: 239.9px; top: 387.0px; width: 75.3px; height: 28.6px; background-color: rgba(34,34,45,1)
     [textLayer] Quiet walks: position: absolute; left: 134.0px; top: 392.0px; width: 73.0px; height: 18.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 700; text-align: center | text="Quiet walks"
     [shapeLayer] Vector: position: absolute; left: 111.2px; top: 387.0px; width: 118.8px; height: 28.6px; background-color: rgba(34,34,45,1)
     [textLayer] Music: position: absolute; left: 43.0px; top: 392.0px; width: 37.0px; height: 18.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 700; text-align: center | text="Music"
     [shapeLayer] Vector: position: absolute; left: 21.0px; top: 387.0px; width: 80.3px; height: 28.6px; background-color: rgba(34,34,45,1)
     [textLayer] conversations that do not feel rushed.: position: absolute; left: 21.0px; top: 352.0px; width: 265.0px; height: 21.0px; color: rgba(243,241,255,1); font-size: 14.0px; font-family: Poppins; font-weight: 400 | text="conversations that do not feel rushed."
     [textLayer] Slow mornings, long playlists and: position: absolute; left: 21.0px; top: 329.0px; width: 233.0px; height: 21.0px; color: rgba(243,241,255,1); font-size: 14.0px; font-family: Poppins; font-weight: 400 | text="Slow mornings, long playlists and"
     [textLayer] Follow: position: absolute; left: 161.0px; top: 650.0px; width: 53.0px; height: 24.0px; color: rgba(255,255,255,1); font-size: 16.0px; font-family: Poppins; font-weight: 700 | text="Follow"
     [shapeLayer] Vector: position: absolute; left: 315.6px; top: 219.1px; width: 18.9px; height: 11.5px; background-color: rgba(255,255,255,1)
     [shapeLayer] Rectangle 3469083: position: absolute; left: 306.0px; top: 206.0px; width: 36.0px; height: 36.0px; background-color: rgba(255,55,245,1)
     [shapeLayer] Vector: position: absolute; left: 208.5px; top: 215.2px; width: 15.0px; height: 17.5px; background-color: rgba(255,255,255,1)
     [shapeLayer] Vector: position: absolute; left: 345.5px; top: 66.0px; width: 1.8px; height: 1.8px; border: 1.0px solid rgba(184,183,204,1); background-color: rgba(184,183,204,1)
     [shapeLayer] Vector: position: absolute; left: 339.1px; top: 66.0px; width: 1.8px; height: 1.8px; border: 1.0px solid rgba(184,183,204,1); background-color: rgba(184,183,204,1)
     [shapeLayer] Vector: position: absolute; left: 332.7px; top: 66.0px; width: 1.8px; height: 1.8px; border: 1.0px solid rgba(184,183,204,1); background-color: rgba(184,183,204,1)
     [textLayer] Chat: position: absolute; left: 232.0px; top: 214.0px; width: 36.0px; height: 20.0px; color: rgba(255,255,255,1); font-size: 14.0px; font-family: Poppins; font-weight: 700 | text="Chat"
     [shapeLayer] Rectangle 3469082: position: absolute; left: 189.0px; top: 206.0px; width: 103.0px; height: 36.0px; background-color: rgba(142,66,255,1)
     [shapeLayer] image 1530: position: absolute; left: 28.0px; top: 451.0px; width: 37.0px; height: 37.0px
     [textLayer] your day a little better?: position: absolute; left: 76.0px; top: 506.0px; width: 150.0px; height: 20.0px; color: rgba(243,241,255,1); font-size: 13.0px; font-family: Poppins; font-weight: 400 | text="your day a little better?"
     [textLayer] What is one small thing that made: position: absolute; left: 76.0px; top: 484.0px; width: 225.0px; height: 20.0px; color: rgba(243,241,255,1); font-size: 13.0px; font-family: Poppins; font-weight: 400 | text="What is one small thing that made"
     [textLayer] A conversation starter: position: absolute; left: 76.0px; top: 459.0px; width: 162.0px; height: 21.0px; color: rgba(175,156,255,1); font-size: 14.0px; font-family: Poppins; font-weight: 700 | text="A conversation starter"
     [shapeLayer] Rectangle 3468588: position: absolute; left: 338.8px; top: 473.5px; width: 12.2px; height: 2.4px; background-color: rgba(255,255,255,1)
     [shapeLayer] Rectangle 3468587: position: absolute; left: 330.1px; top: 471.8px; width: 12.2px; height: 2.4px; background-color: rgba(255,255,255,1)
     [shapeLayer] Ellipse 2743: position: absolute; left: 324.3px; top: 457.3px; width: 22.0px; height: 22.0px; background-color: rgba(98,98,98,1)
     [shapeLayer] Vector: position: absolute; left: 15.0px; top: 443.0px; width: 345.0px; height: 107.0px; box-shadow: 0.0px 8.0px 20.0px rgba(0,0,0,0.3); background-color: rgba(34,34,45,1)
     [textLayer] A gentle listener · Cloudy today: position: absolute; left: 190.0px; top: 147.0px; width: 158.0px; height: 40.0px; color: rgba(44,44,44,1); font-size: 13.0px; font-family: Poppins; font-weight: 400 | text="A gentle listener · Cloudy today"
     [textLayer] Kimmy Liuas: position: absolute; left: 190.0px; top: 117.0px; width: 133.0px; height: 20.0px; color: rgba(0,0,0,1); font-size: 20.0px; font-family: Poppins; font-weight: 700 | text="Kimmy Liuas"
     [shapeLayer] Vector: position: absolute; left: 25.0px; top: 62.0px; width: 5.8px; height: 10.6px; border: 1.0px solid rgba(255,255,255,1)
     [shapeLayer] Ellipse 3: position: absolute; left: 15.0px; top: 53.0px; width: 28.0px; height: 28.0px; background-color: rgba(5,5,5,0.46)
     [shapeLayer] image 12: position: absolute; left: 15.0px; top: 54.0px; width: 175.0px; height: 262.0px
     [shapeLayer] Rectangle 3469081: position: absolute; left: 15.0px; top: 96.0px; width: 345.0px; height: 172.0px; background-color: rgba(255,201,53,1)
     [textLayer] Time: position: absolute; left: 26.9px; top: 13.8px; width: 52.0px; height: 17.0px; color: rgba(255,255,255,1); font-size: 14.4px; font-family: undefined-undefined; font-weight: 590; text-align: center | text="9:41"
     [shapeLayer] Cellular Connection: position: absolute; left: 290.4px; top: 19.2px; width: 16.3px; height: 10.3px; background-color: rgba(255,255,255,1)
     [shapeLayer] Wifi: position: absolute; left: 312.5px; top: 19.2px; width: 14.7px; height: 10.6px; background-color: rgba(255,255,255,1)
     [shapeLayer] Capacity: position: absolute; left: 335.9px; top: 20.5px; width: 17.3px; height: 7.1px; background-color: rgba(255,255,255,1)
     [shapeLayer] Cap: position: absolute; left: 356.1px; top: 22.1px; width: 1.3px; height: 3.8px; background-color: rgba(255,255,255,1)
     [shapeLayer] Border: position: absolute; left: 334.0px; top: 18.6px; width: 21.2px; height: 10.9px; border: 1.0px solid rgba(255,255,255,1)
     [shapeLayer] Vector: position: absolute; left: 0.0px; top: 0.0px; width: 375.0px; height: 812.0px

   --- 设计标注详情（参考补充） ---
============================================================
设计标注信息（从原始 Sketch/PSD 数据提取）
============================================================
设计稿名称: 
设备:   |  缩放: @1x
画布尺寸: 0.0x0.0 (逻辑像素)
画布背景色: #FFFFFF

以下所有尺寸/坐标均为逻辑像素（已除以 @1x）
------------------------------------------------------------

============================================================
   --- End 设计标注 ---

