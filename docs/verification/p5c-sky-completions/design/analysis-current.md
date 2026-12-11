📊 Design Analysis Results
📁 Project: wemua-天气匿名社交-刘颖
✓ 4/4 images downloaded
✓ 0/4 HTML codes generated
✓ 4 design(s) using Sketch annotation fallback (标注模式)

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


--- 设计图 1：隐藏2 ---

   ⚠️ DDS Schema 不可用（store_schema_revise 失败: 登录权限校验失败），已使用「设计原图底图 + 真实文字 + CSS 标注」方案生成 HTML。
   渲染策略：
   - 设计原图作为 .design 容器的 background-image（一张图覆盖所有视觉效果）
   - 文字图层：渲染真实文本（可选中/可编辑）+ font/color/size 属性
   - 切图组件：<img> 标签 + 切图 URL
   - 每个元素的 data-css 属性包含精确 CSS 标注值（颜色/圆角/阴影/字体等），供代码生成使用

   📄 HTML+CSS 代码:
   ```html
<!DOCTYPE html><html><head><meta charset=UTF-8><meta name=referrer content=no-referrer><meta name=viewport content="width=device-width,initial-scale=1.0"><title>Design</title><style>
*{margin:0;padding:0;box-sizing:border-box}img{display:block}.design{position:relative;width:375.0px;height:812.0px;overflow:hidden;margin:0 auto;background:url(https://alipic.lanhuapp.com/FigmaCover9191351dc9117ae3ff182d992a6bff00.png) no-repeat;background-size:375.0px 812.0px}} .el1{position:absolute;left:345.8px;top:54.9px;width:13.2px;height:13.5px} .el2{position:absolute;left:335.0px;top:54.0px;width:24.0px;height:24.0px} .el3{position:absolute;left:20.0px;top:758.0px;width:335.0px;height:16.0px;z-index:10;color:rgba(175,156,255,1);font-size:12.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;text-align:center;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el4{position:absolute;left:139.5px;top:713.0px;width:96.0px;height:20.0px;z-index:10;color:rgba(20,11,41,1);font-size:16.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:20.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el5{position:absolute;left:20.0px;top:659.0px;width:335.0px;height:16.0px;z-index:10;color:rgba(165,166,185,1);font-size:11.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;text-align:center;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el6{position:absolute;left:20.0px;top:603.0px;width:335.0px;height:38.0px;z-index:10;color:rgba(165,166,185,1);font-size:13.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;text-align:center;line-height:19.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el7{position:absolute;left:20.0px;top:556.0px;width:335.0px;height:41.0px;z-index:10;color:rgba(243,241,255,1);font-size:28.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;text-align:center;line-height:41.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el8{position:absolute;left:66.5px;top:165.0px;width:242.0px;height:363.0px} .el9{position:absolute;left:47.5px;top:526.0px;width:280.0px;height:44.0px} .el10{position:absolute;left:103.0px;top:114.0px;width:169.0px;height:16.0px;z-index:10;color:rgba(255,214,125,1);font-size:11.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el11{position:absolute;left:185.0px;top:112.0px;width:1.5px;height:1.5px} .el12{position:absolute;left:332.0px;top:555.0px;width:2.0px;height:2.0px} .el13{position:absolute;left:47.0px;top:487.0px;width:1.5px;height:1.5px} .el14{position:absolute;left:327.0px;top:215.0px;width:2.0px;height:2.0px} .el15{position:absolute;left:35.0px;top:143.0px;width:2.0px;height:2.0px} .el16{position:absolute;left:124.0px;top:799.0px;width:127.0px;height:4.0px} .el17{position:absolute;left:118.0px;top:54.0px;width:139.0px;height:25.0px;z-index:10;color:rgba(243,241,255,1);font-size:17.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:25.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el18{position:absolute;left:25.0px;top:62.0px;width:5.8px;height:10.6px} .el19{position:absolute;left:15.0px;top:53.0px;width:28.0px;height:28.0px} .el20{position:absolute;left:26.9px;top:13.8px;width:52.0px;height:17.0px;z-index:10;color:rgba(255,255,255,1);font-size:14.4px;font-family:"undefined-undefined","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:590;text-align:center;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el21{position:absolute;left:290.4px;top:19.2px;width:16.3px;height:10.3px} .el22{position:absolute;left:312.5px;top:19.2px;width:14.7px;height:10.6px} .el23{position:absolute;left:335.9px;top:20.5px;width:17.3px;height:7.1px} .el24{position:absolute;left:356.1px;top:22.1px;width:1.3px;height:3.8px} .el25{position:absolute;left:334.0px;top:18.6px;width:21.2px;height:10.9px}
</style></head><body><div class=design><div class=el1 title=Vector data-css="position: absolute; left: 345.8px; top: 54.9px; width: 13.2px; height: 13.5px; background-color: rgba(255,255,255,1)"></div><div class=el2 title=Vector data-css="position: absolute; left: 335.0px; top: 54.0px; width: 24.0px; height: 24.0px; background-color: rgba(255,255,255,1)"></div><div class=el3 title="Back to my collection" data-css="position: absolute; left: 20.0px; top: 758.0px; width: 335.0px; height: 16.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 400; text-align: center">Back to my collection</div><div class=el4 title="Draw a card" data-css="position: absolute; left: 139.5px; top: 713.0px; width: 96.0px; height: 20.0px; color: rgba(20,11,41,1); font-size: 16.0px; font-family: Poppins; font-weight: 700">Try my luck</div><div class=el5 title="Not yet discovered · Preview" data-css="position: absolute; left: 20.0px; top: 659.0px; width: 335.0px; height: 16.0px; color: rgba(165,166,185,1); font-size: 11.0px; font-family: Poppins; font-weight: 400; text-align: center">Not yet discovered · Preview</div><div class=el6 title="A small keeper of golden light, where the sun meets the moon." data-css="position: absolute; left: 20.0px; top: 603.0px; width: 335.0px; height: 38.0px; color: rgba(165,166,185,1); font-size: 13.0px; font-family: Poppins; font-weight: 400; text-align: center">A small keeper of golden light, where the sun meets the moon.</div><div class=el7 title="Eclipse Prince" data-css="position: absolute; left: 20.0px; top: 556.0px; width: 335.0px; height: 41.0px; color: rgba(243,241,255,1); font-size: 28.0px; font-family: Poppins; font-weight: 700; text-align: center">Eclipse Prince</div><div class=el8 title="Eclipse Prince" data-css="position: absolute; left: 66.5px; top: 165.0px; width: 242.0px; height: 363.0px"></div><div class=el9 title=Ellipse data-css="position: absolute; left: 47.5px; top: 526.0px; width: 280.0px; height: 44.0px"></div><div class=el10 title="HIDDEN EDITION · SOLAR ECLIPSE" data-css="position: absolute; left: 103.0px; top: 114.0px; width: 169.0px; height: 16.0px; color: rgba(255,214,125,1); font-size: 11.0px; font-family: Poppins; font-weight: 400">HIDDEN EDITION · SOLAR ECLIPSE</div><div class=el11 title=Ellipse data-css="position: absolute; left: 185.0px; top: 112.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)"></div><div class=el12 title=Ellipse data-css="position: absolute; left: 332.0px; top: 555.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el13 title=Ellipse data-css="position: absolute; left: 47.0px; top: 487.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)"></div><div class=el14 title=Ellipse data-css="position: absolute; left: 327.0px; top: 215.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el15 title=Ellipse data-css="position: absolute; left: 35.0px; top: 143.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el16 title="Home indicator" data-css="position: absolute; left: 124.0px; top: 799.0px; width: 127.0px; height: 4.0px; background-color: rgba(243,241,255,1)"></div><div class=el17 title="Hidden weather" data-css="position: absolute; left: 118.0px; top: 54.0px; width: 139.0px; height: 25.0px; color: rgba(243,241,255,1); font-size: 17.0px; font-family: Poppins; font-weight: 700">Hidden weather</div><div class=el18 title=Vector data-css="position: absolute; left: 25.0px; top: 62.0px; width: 5.8px; height: 10.6px; border: 1.0px solid rgba(255,255,255,1)"></div><div class=el19 title="Ellipse 3" data-css="position: absolute; left: 15.0px; top: 53.0px; width: 28.0px; height: 28.0px; background-color: rgba(5,5,5,0.46)"></div><div class=el20 title=Time data-css="position: absolute; left: 26.9px; top: 13.8px; width: 52.0px; height: 17.0px; color: rgba(255,255,255,1); font-size: 14.4px; font-family: undefined-undefined; font-weight: 590; text-align: center">9:41</div><div class=el21 title="Cellular Connection" data-css="position: absolute; left: 290.4px; top: 19.2px; width: 16.3px; height: 10.3px; background-color: rgba(255,255,255,1)"></div><div class=el22 title=Wifi data-css="position: absolute; left: 312.5px; top: 19.2px; width: 14.7px; height: 10.6px; background-color: rgba(255,255,255,1)"></div><div class=el23 title=Capacity data-css="position: absolute; left: 335.9px; top: 20.5px; width: 17.3px; height: 7.1px; background-color: rgba(255,255,255,1)"></div><div class=el24 title=Cap data-css="position: absolute; left: 356.1px; top: 22.1px; width: 1.3px; height: 3.8px; background-color: rgba(255,255,255,1)"></div><div class=el25 title=Border data-css="position: absolute; left: 334.0px; top: 18.6px; width: 21.2px; height: 10.9px; border: 1.0px solid rgba(255,255,255,1)"></div></div></body></html>
   ```

   📥 资源下载映射（共 1 个，请全部下载到项目本地后替换 HTML 中的 URL）:
   ⚠️ 下载时必须带 Referer: https://lanhuapp.com/ 请求头
     ./assets/designs/design.png ← https://alipic.lanhuapp.com/FigmaCover9191351dc9117ae3ff182d992a6bff00.png


   🎯 使用指南:
     1. 先下载上方所有资源到本地对应路径，然后替换 HTML 中的远程 URL 为本地路径
     2. 其中 ./assets/designs/design.png 是设计底图，HTML 的 .design 容器用它做 background-image
     3. 每个元素的 data-css 属性包含精确 CSS 标注值，请直接复用到代码中
     4. 文字图层是真实文本（可选中/修改），切图是 <img> 标签
     5. 调用 lanhu_get_design_slices 可获取更多细粒度切图资源


   📐 图层精确 CSS 标注（共 25 个图层）:
     [shapeLayer] Vector: position: absolute; left: 345.8px; top: 54.9px; width: 13.2px; height: 13.5px; background-color: rgba(255,255,255,1)
     [shapeLayer] Vector: position: absolute; left: 335.0px; top: 54.0px; width: 24.0px; height: 24.0px; background-color: rgba(255,255,255,1)
     [textLayer] Back to my collection: position: absolute; left: 20.0px; top: 758.0px; width: 335.0px; height: 16.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 400; text-align: center | text="Back to my collection"
     [textLayer] Draw a card: position: absolute; left: 139.5px; top: 713.0px; width: 96.0px; height: 20.0px; color: rgba(20,11,41,1); font-size: 16.0px; font-family: Poppins; font-weight: 700 | text="Try my luck"
     [textLayer] Not yet discovered · Preview: position: absolute; left: 20.0px; top: 659.0px; width: 335.0px; height: 16.0px; color: rgba(165,166,185,1); font-size: 11.0px; font-family: Poppins; font-weight: 400; text-align: center | text="Not yet discovered · Preview"
     [textLayer] A small keeper of golden light, where the sun meets the moon.: position: absolute; left: 20.0px; top: 603.0px; width: 335.0px; height: 38.0px; color: rgba(165,166,185,1); font-size: 13.0px; font-family: Poppins; font-weight: 400; text-align: center | text="A small keeper of golden light,
where the sun meet"
     [textLayer] Eclipse Prince: position: absolute; left: 20.0px; top: 556.0px; width: 335.0px; height: 41.0px; color: rgba(243,241,255,1); font-size: 28.0px; font-family: Poppins; font-weight: 700; text-align: center | text="Eclipse Prince"
     [shapeLayer] Eclipse Prince: position: absolute; left: 66.5px; top: 165.0px; width: 242.0px; height: 363.0px
     [shapeLayer] Ellipse: position: absolute; left: 47.5px; top: 526.0px; width: 280.0px; height: 44.0px
     [textLayer] HIDDEN EDITION · SOLAR ECLIPSE: position: absolute; left: 103.0px; top: 114.0px; width: 169.0px; height: 16.0px; color: rgba(255,214,125,1); font-size: 11.0px; font-family: Poppins; font-weight: 400 | text="HIDDEN EDITION · SOLAR ECLIPSE"
     [shapeLayer] Ellipse: position: absolute; left: 185.0px; top: 112.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 332.0px; top: 555.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 47.0px; top: 487.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 327.0px; top: 215.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 35.0px; top: 143.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Home indicator: position: absolute; left: 124.0px; top: 799.0px; width: 127.0px; height: 4.0px; background-color: rgba(243,241,255,1)
     [textLayer] Hidden weather: position: absolute; left: 118.0px; top: 54.0px; width: 139.0px; height: 25.0px; color: rgba(243,241,255,1); font-size: 17.0px; font-family: Poppins; font-weight: 700 | text="Hidden weather"
     [shapeLayer] Vector: position: absolute; left: 25.0px; top: 62.0px; width: 5.8px; height: 10.6px; border: 1.0px solid rgba(255,255,255,1)
     [shapeLayer] Ellipse 3: position: absolute; left: 15.0px; top: 53.0px; width: 28.0px; height: 28.0px; background-color: rgba(5,5,5,0.46)
     [textLayer] Time: position: absolute; left: 26.9px; top: 13.8px; width: 52.0px; height: 17.0px; color: rgba(255,255,255,1); font-size: 14.4px; font-family: undefined-undefined; font-weight: 590; text-align: center | text="9:41"
     [shapeLayer] Cellular Connection: position: absolute; left: 290.4px; top: 19.2px; width: 16.3px; height: 10.3px; background-color: rgba(255,255,255,1)
     [shapeLayer] Wifi: position: absolute; left: 312.5px; top: 19.2px; width: 14.7px; height: 10.6px; background-color: rgba(255,255,255,1)
     [shapeLayer] Capacity: position: absolute; left: 335.9px; top: 20.5px; width: 17.3px; height: 7.1px; background-color: rgba(255,255,255,1)
     [shapeLayer] Cap: position: absolute; left: 356.1px; top: 22.1px; width: 1.3px; height: 3.8px; background-color: rgba(255,255,255,1)
     [shapeLayer] Border: position: absolute; left: 334.0px; top: 18.6px; width: 21.2px; height: 10.9px; border: 1.0px solid rgba(255,255,255,1)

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

--- 设计图 2：隐藏款 ---

   ⚠️ DDS Schema 不可用（store_schema_revise 失败: 登录权限校验失败），已使用「设计原图底图 + 真实文字 + CSS 标注」方案生成 HTML。
   渲染策略：
   - 设计原图作为 .design 容器的 background-image（一张图覆盖所有视觉效果）
   - 文字图层：渲染真实文本（可选中/可编辑）+ font/color/size 属性
   - 切图组件：<img> 标签 + 切图 URL
   - 每个元素的 data-css 属性包含精确 CSS 标注值（颜色/圆角/阴影/字体等），供代码生成使用

   📄 HTML+CSS 代码:
   ```html
<!DOCTYPE html><html><head><meta charset=UTF-8><meta name=referrer content=no-referrer><meta name=viewport content="width=device-width,initial-scale=1.0"><title>Design</title><style>
*{margin:0;padding:0;box-sizing:border-box}img{display:block}.design{position:relative;width:375.0px;height:812.0px;overflow:hidden;margin:0 auto;background:url(https://alipic.lanhuapp.com/FigmaCover25810e4690265eea5b86d4c31d16b916.png) no-repeat;background-size:375.0px 812.0px}} .el1{position:absolute;left:20.0px;top:758.0px;width:335.0px;height:16.0px;z-index:10;color:rgba(175,156,255,1);font-size:12.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;text-align:center;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el2{position:absolute;left:345.8px;top:54.9px;width:13.2px;height:13.5px} .el3{position:absolute;left:335.0px;top:54.0px;width:24.0px;height:24.0px} .el4{position:absolute;left:139.5px;top:713.0px;width:96.0px;height:20.0px;z-index:10;color:rgba(20,11,41,1);font-size:16.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:20.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el5{position:absolute;left:20.0px;top:659.0px;width:335.0px;height:16.0px;z-index:10;color:rgba(165,166,185,1);font-size:11.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;text-align:center;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el6{position:absolute;left:20.0px;top:603.0px;width:335.0px;height:38.0px;z-index:10;color:rgba(165,166,185,1);font-size:13.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;text-align:center;line-height:19.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el7{position:absolute;left:20.0px;top:556.0px;width:335.0px;height:41.0px;z-index:10;color:rgba(243,241,255,1);font-size:28.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;text-align:center;line-height:41.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el8{position:absolute;left:66.5px;top:165.0px;width:242.0px;height:363.0px} .el9{position:absolute;left:47.5px;top:526.0px;width:280.0px;height:44.0px} .el10{position:absolute;left:117.5px;top:114.0px;width:140.0px;height:16.0px;z-index:10;color:rgba(255,214,125,1);font-size:11.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el11{position:absolute;left:185.0px;top:112.0px;width:1.5px;height:1.5px} .el12{position:absolute;left:332.0px;top:555.0px;width:2.0px;height:2.0px} .el13{position:absolute;left:47.0px;top:487.0px;width:1.5px;height:1.5px} .el14{position:absolute;left:327.0px;top:215.0px;width:2.0px;height:2.0px} .el15{position:absolute;left:35.0px;top:143.0px;width:2.0px;height:2.0px} .el16{position:absolute;left:124.0px;top:799.0px;width:127.0px;height:4.0px} .el17{position:absolute;left:118.0px;top:54.0px;width:139.0px;height:25.0px;z-index:10;color:rgba(243,241,255,1);font-size:17.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:25.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el18{position:absolute;left:25.0px;top:62.0px;width:5.8px;height:10.6px} .el19{position:absolute;left:15.0px;top:53.0px;width:28.0px;height:28.0px} .el20{position:absolute;left:26.9px;top:13.8px;width:52.0px;height:17.0px;z-index:10;color:rgba(255,255,255,1);font-size:14.4px;font-family:"undefined-undefined","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:590;text-align:center;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el21{position:absolute;left:290.4px;top:19.2px;width:16.3px;height:10.3px} .el22{position:absolute;left:312.5px;top:19.2px;width:14.7px;height:10.6px} .el23{position:absolute;left:335.9px;top:20.5px;width:17.3px;height:7.1px} .el24{position:absolute;left:356.1px;top:22.1px;width:1.3px;height:3.8px} .el25{position:absolute;left:334.0px;top:18.6px;width:21.2px;height:10.9px}
</style></head><body><div class=design><div class=el1 title="Back to my collection" data-css="position: absolute; left: 20.0px; top: 758.0px; width: 335.0px; height: 16.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 400; text-align: center">Back to my collection</div><div class=el2 title=Vector data-css="position: absolute; left: 345.8px; top: 54.9px; width: 13.2px; height: 13.5px; background-color: rgba(255,255,255,1)"></div><div class=el3 title=Vector data-css="position: absolute; left: 335.0px; top: 54.0px; width: 24.0px; height: 24.0px; background-color: rgba(255,255,255,1)"></div><div class=el4 title="Draw a card" data-css="position: absolute; left: 139.5px; top: 713.0px; width: 96.0px; height: 20.0px; color: rgba(20,11,41,1); font-size: 16.0px; font-family: Poppins; font-weight: 700">Try my luck</div><div class=el5 title="Not yet discovered · Preview" data-css="position: absolute; left: 20.0px; top: 659.0px; width: 335.0px; height: 16.0px; color: rgba(165,166,185,1); font-size: 11.0px; font-family: Poppins; font-weight: 400; text-align: center">Not yet discovered · Preview</div><div class=el6 title="She turns the quietest winter sky into a thousand crystal wishes." data-css="position: absolute; left: 20.0px; top: 603.0px; width: 335.0px; height: 38.0px; color: rgba(165,166,185,1); font-size: 13.0px; font-family: Poppins; font-weight: 400; text-align: center">She turns the quietest winter sky into a thousand crystal wishes.</div><div class=el7 title="Frost Empress" data-css="position: absolute; left: 20.0px; top: 556.0px; width: 335.0px; height: 41.0px; color: rgba(243,241,255,1); font-size: 28.0px; font-family: Poppins; font-weight: 700; text-align: center">Frost Empress</div><div class=el8 title="Frost Empress" data-css="position: absolute; left: 66.5px; top: 165.0px; width: 242.0px; height: 363.0px"></div><div class=el9 title=Ellipse data-css="position: absolute; left: 47.5px; top: 526.0px; width: 280.0px; height: 44.0px"></div><div class=el10 title="HIDDEN EDITION · BLIZZARD" data-css="position: absolute; left: 117.5px; top: 114.0px; width: 140.0px; height: 16.0px; color: rgba(255,214,125,1); font-size: 11.0px; font-family: Poppins; font-weight: 400">HIDDEN EDITION · BLIZZARD</div><div class=el11 title=Ellipse data-css="position: absolute; left: 185.0px; top: 112.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)"></div><div class=el12 title=Ellipse data-css="position: absolute; left: 332.0px; top: 555.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el13 title=Ellipse data-css="position: absolute; left: 47.0px; top: 487.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)"></div><div class=el14 title=Ellipse data-css="position: absolute; left: 327.0px; top: 215.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el15 title=Ellipse data-css="position: absolute; left: 35.0px; top: 143.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el16 title="Home indicator" data-css="position: absolute; left: 124.0px; top: 799.0px; width: 127.0px; height: 4.0px; background-color: rgba(243,241,255,1)"></div><div class=el17 title="Hidden weather" data-css="position: absolute; left: 118.0px; top: 54.0px; width: 139.0px; height: 25.0px; color: rgba(243,241,255,1); font-size: 17.0px; font-family: Poppins; font-weight: 700">Hidden weather</div><div class=el18 title=Vector data-css="position: absolute; left: 25.0px; top: 62.0px; width: 5.8px; height: 10.6px; border: 1.0px solid rgba(255,255,255,1)"></div><div class=el19 title="Ellipse 3" data-css="position: absolute; left: 15.0px; top: 53.0px; width: 28.0px; height: 28.0px; background-color: rgba(5,5,5,0.46)"></div><div class=el20 title=Time data-css="position: absolute; left: 26.9px; top: 13.8px; width: 52.0px; height: 17.0px; color: rgba(255,255,255,1); font-size: 14.4px; font-family: undefined-undefined; font-weight: 590; text-align: center">9:41</div><div class=el21 title="Cellular Connection" data-css="position: absolute; left: 290.4px; top: 19.2px; width: 16.3px; height: 10.3px; background-color: rgba(255,255,255,1)"></div><div class=el22 title=Wifi data-css="position: absolute; left: 312.5px; top: 19.2px; width: 14.7px; height: 10.6px; background-color: rgba(255,255,255,1)"></div><div class=el23 title=Capacity data-css="position: absolute; left: 335.9px; top: 20.5px; width: 17.3px; height: 7.1px; background-color: rgba(255,255,255,1)"></div><div class=el24 title=Cap data-css="position: absolute; left: 356.1px; top: 22.1px; width: 1.3px; height: 3.8px; background-color: rgba(255,255,255,1)"></div><div class=el25 title=Border data-css="position: absolute; left: 334.0px; top: 18.6px; width: 21.2px; height: 10.9px; border: 1.0px solid rgba(255,255,255,1)"></div></div></body></html>
   ```

   📥 资源下载映射（共 1 个，请全部下载到项目本地后替换 HTML 中的 URL）:
   ⚠️ 下载时必须带 Referer: https://lanhuapp.com/ 请求头
     ./assets/designs/design.png ← https://alipic.lanhuapp.com/FigmaCover25810e4690265eea5b86d4c31d16b916.png


   🎯 使用指南:
     1. 先下载上方所有资源到本地对应路径，然后替换 HTML 中的远程 URL 为本地路径
     2. 其中 ./assets/designs/design.png 是设计底图，HTML 的 .design 容器用它做 background-image
     3. 每个元素的 data-css 属性包含精确 CSS 标注值，请直接复用到代码中
     4. 文字图层是真实文本（可选中/修改），切图是 <img> 标签
     5. 调用 lanhu_get_design_slices 可获取更多细粒度切图资源


   📐 图层精确 CSS 标注（共 25 个图层）:
     [textLayer] Back to my collection: position: absolute; left: 20.0px; top: 758.0px; width: 335.0px; height: 16.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 400; text-align: center | text="Back to my collection"
     [shapeLayer] Vector: position: absolute; left: 345.8px; top: 54.9px; width: 13.2px; height: 13.5px; background-color: rgba(255,255,255,1)
     [shapeLayer] Vector: position: absolute; left: 335.0px; top: 54.0px; width: 24.0px; height: 24.0px; background-color: rgba(255,255,255,1)
     [textLayer] Draw a card: position: absolute; left: 139.5px; top: 713.0px; width: 96.0px; height: 20.0px; color: rgba(20,11,41,1); font-size: 16.0px; font-family: Poppins; font-weight: 700 | text="Try my luck"
     [textLayer] Not yet discovered · Preview: position: absolute; left: 20.0px; top: 659.0px; width: 335.0px; height: 16.0px; color: rgba(165,166,185,1); font-size: 11.0px; font-family: Poppins; font-weight: 400; text-align: center | text="Not yet discovered · Preview"
     [textLayer] She turns the quietest winter sky into a thousand crystal wishes.: position: absolute; left: 20.0px; top: 603.0px; width: 335.0px; height: 38.0px; color: rgba(165,166,185,1); font-size: 13.0px; font-family: Poppins; font-weight: 400; text-align: center | text="She turns the quietest winter sky
into a thousand "
     [textLayer] Frost Empress: position: absolute; left: 20.0px; top: 556.0px; width: 335.0px; height: 41.0px; color: rgba(243,241,255,1); font-size: 28.0px; font-family: Poppins; font-weight: 700; text-align: center | text="Frost Empress"
     [shapeLayer] Frost Empress: position: absolute; left: 66.5px; top: 165.0px; width: 242.0px; height: 363.0px
     [shapeLayer] Ellipse: position: absolute; left: 47.5px; top: 526.0px; width: 280.0px; height: 44.0px
     [textLayer] HIDDEN EDITION · BLIZZARD: position: absolute; left: 117.5px; top: 114.0px; width: 140.0px; height: 16.0px; color: rgba(255,214,125,1); font-size: 11.0px; font-family: Poppins; font-weight: 400 | text="HIDDEN EDITION · BLIZZARD"
     [shapeLayer] Ellipse: position: absolute; left: 185.0px; top: 112.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 332.0px; top: 555.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 47.0px; top: 487.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 327.0px; top: 215.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 35.0px; top: 143.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Home indicator: position: absolute; left: 124.0px; top: 799.0px; width: 127.0px; height: 4.0px; background-color: rgba(243,241,255,1)
     [textLayer] Hidden weather: position: absolute; left: 118.0px; top: 54.0px; width: 139.0px; height: 25.0px; color: rgba(243,241,255,1); font-size: 17.0px; font-family: Poppins; font-weight: 700 | text="Hidden weather"
     [shapeLayer] Vector: position: absolute; left: 25.0px; top: 62.0px; width: 5.8px; height: 10.6px; border: 1.0px solid rgba(255,255,255,1)
     [shapeLayer] Ellipse 3: position: absolute; left: 15.0px; top: 53.0px; width: 28.0px; height: 28.0px; background-color: rgba(5,5,5,0.46)
     [textLayer] Time: position: absolute; left: 26.9px; top: 13.8px; width: 52.0px; height: 17.0px; color: rgba(255,255,255,1); font-size: 14.4px; font-family: undefined-undefined; font-weight: 590; text-align: center | text="9:41"
     [shapeLayer] Cellular Connection: position: absolute; left: 290.4px; top: 19.2px; width: 16.3px; height: 10.3px; background-color: rgba(255,255,255,1)
     [shapeLayer] Wifi: position: absolute; left: 312.5px; top: 19.2px; width: 14.7px; height: 10.6px; background-color: rgba(255,255,255,1)
     [shapeLayer] Capacity: position: absolute; left: 335.9px; top: 20.5px; width: 17.3px; height: 7.1px; background-color: rgba(255,255,255,1)
     [shapeLayer] Cap: position: absolute; left: 356.1px; top: 22.1px; width: 1.3px; height: 3.8px; background-color: rgba(255,255,255,1)
     [shapeLayer] Border: position: absolute; left: 334.0px; top: 18.6px; width: 21.2px; height: 10.9px; border: 1.0px solid rgba(255,255,255,1)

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

--- 设计图 3：结果页面（动画） ---

   ⚠️ DDS Schema 不可用（store_schema_revise 失败: 登录权限校验失败），已使用「设计原图底图 + 真实文字 + CSS 标注」方案生成 HTML。
   渲染策略：
   - 设计原图作为 .design 容器的 background-image（一张图覆盖所有视觉效果）
   - 文字图层：渲染真实文本（可选中/可编辑）+ font/color/size 属性
   - 切图组件：<img> 标签 + 切图 URL
   - 每个元素的 data-css 属性包含精确 CSS 标注值（颜色/圆角/阴影/字体等），供代码生成使用

   📄 HTML+CSS 代码:
   ```html
<!DOCTYPE html><html><head><meta charset=UTF-8><meta name=referrer content=no-referrer><meta name=viewport content="width=device-width,initial-scale=1.0"><title>Design</title><style>
*{margin:0;padding:0;box-sizing:border-box}img{display:block}.design{position:relative;width:375.0px;height:812.0px;overflow:hidden;margin:0 auto;background:url(https://alipic.lanhuapp.com/FigmaCover0dcdbdb7ddc712cee089d98d0b80a011.png) no-repeat;background-size:375.0px 812.0px}} .el1{position:absolute;left:20.0px;top:750.0px;width:335.0px;height:16.0px;z-index:10;color:rgba(175,156,255,1);font-size:12.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;text-align:center;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el2{position:absolute;left:133.5px;top:703.0px;width:108.0px;height:20.0px;z-index:10;color:rgba(20,11,41,1);font-size:14.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:600;line-height:20.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el3{position:absolute;left:20.0px;top:653.0px;width:335.0px;height:16.0px;z-index:10;color:rgba(165,166,185,1);font-size:11.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;text-align:center;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el4{position:absolute;left:20.0px;top:620.0px;width:335.0px;height:16.0px;z-index:10;color:rgba(175,156,255,1);font-size:11.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;text-align:center;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el5{position:absolute;left:20.0px;top:577.0px;width:335.0px;height:41.0px;z-index:10;color:rgba(243,241,255,1);font-size:28.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;text-align:center;line-height:41.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el6{position:absolute;left:68.5px;top:202.0px;width:238.0px;height:357.0px} .el7{position:absolute;left:47.5px;top:545.0px;width:280.0px;height:44.0px} .el8{position:absolute;left:20.0px;top:154.0px;width:335.0px;height:29.0px;z-index:10;color:rgba(243,241,255,1);font-size:20.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;text-align:center;line-height:29.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el9{position:absolute;left:138.5px;top:113.0px;width:98.0px;height:16.0px;z-index:10;color:rgba(175,156,255,1);font-size:11.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el10{position:absolute;left:185.0px;top:112.0px;width:1.5px;height:1.5px} .el11{position:absolute;left:332.0px;top:555.0px;width:2.0px;height:2.0px} .el12{position:absolute;left:47.0px;top:487.0px;width:1.5px;height:1.5px} .el13{position:absolute;left:327.0px;top:215.0px;width:2.0px;height:2.0px} .el14{position:absolute;left:35.0px;top:143.0px;width:2.0px;height:2.0px} .el15{position:absolute;left:124.0px;top:799.0px;width:127.0px;height:4.0px} .el16{position:absolute;left:101.0px;top:54.0px;width:173.0px;height:25.0px;z-index:10;color:rgba(243,241,255,1);font-size:17.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:25.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el17{position:absolute;left:25.0px;top:62.0px;width:5.8px;height:10.6px} .el18{position:absolute;left:15.0px;top:53.0px;width:28.0px;height:28.0px} .el19{position:absolute;left:26.9px;top:13.8px;width:52.0px;height:17.0px;z-index:10;color:rgba(255,255,255,1);font-size:14.4px;font-family:"undefined-undefined","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:590;text-align:center;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el20{position:absolute;left:290.4px;top:19.2px;width:16.3px;height:10.3px} .el21{position:absolute;left:312.5px;top:19.2px;width:14.7px;height:10.6px} .el22{position:absolute;left:335.9px;top:20.5px;width:17.3px;height:7.1px} .el23{position:absolute;left:356.1px;top:22.1px;width:1.3px;height:3.8px} .el24{position:absolute;left:334.0px;top:18.6px;width:21.2px;height:10.9px}
</style></head><body><div class=design><div class=el1 title="Draw again · 10 coins" data-css="position: absolute; left: 20.0px; top: 750.0px; width: 335.0px; height: 16.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 400; text-align: center">Draw again · 10 coins</div><div class=el2 title="Draw a card" data-css="position: absolute; left: 133.5px; top: 703.0px; width: 108.0px; height: 20.0px; color: rgba(20,11,41,1); font-size: 14.0px; font-family: Poppins; font-weight: 600">View collection</div><div class=el3 title="Saved to your collection automatically." data-css="position: absolute; left: 20.0px; top: 653.0px; width: 335.0px; height: 16.0px; color: rgba(165,166,185,1); font-size: 11.0px; font-family: Poppins; font-weight: 400; text-align: center">Saved to your collection automatically.</div><div class=el4 title="COMMON · CLOUDY" data-css="position: absolute; left: 20.0px; top: 620.0px; width: 335.0px; height: 16.0px; color: rgba(175,156,255,1); font-size: 11.0px; font-family: Poppins; font-weight: 400; text-align: center">COMMON · CLOUDY</div><div class=el5 title="Cloud Friend" data-css="position: absolute; left: 20.0px; top: 577.0px; width: 335.0px; height: 41.0px; color: rgba(243,241,255,1); font-size: 28.0px; font-family: Poppins; font-weight: 700; text-align: center">Cloud Friend</div><div class=el6 title="Cloud Friend" data-css="position: absolute; left: 68.5px; top: 202.0px; width: 238.0px; height: 357.0px"></div><div class=el7 title=Ellipse data-css="position: absolute; left: 47.5px; top: 545.0px; width: 280.0px; height: 44.0px"></div><div class=el8 title="A soft cloud found you." data-css="position: absolute; left: 20.0px; top: 154.0px; width: 335.0px; height: 29.0px; color: rgba(243,241,255,1); font-size: 20.0px; font-family: Poppins; font-weight: 700; text-align: center">A soft cloud found you.</div><div class=el9 title="A NEW DISCOVERY" data-css="position: absolute; left: 138.5px; top: 113.0px; width: 98.0px; height: 16.0px; color: rgba(175,156,255,1); font-size: 11.0px; font-family: Poppins; font-weight: 400">A NEW DISCOVERY</div><div class=el10 title=Ellipse data-css="position: absolute; left: 185.0px; top: 112.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)"></div><div class=el11 title=Ellipse data-css="position: absolute; left: 332.0px; top: 555.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el12 title=Ellipse data-css="position: absolute; left: 47.0px; top: 487.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)"></div><div class=el13 title=Ellipse data-css="position: absolute; left: 327.0px; top: 215.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el14 title=Ellipse data-css="position: absolute; left: 35.0px; top: 143.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el15 title="Home indicator" data-css="position: absolute; left: 124.0px; top: 799.0px; width: 127.0px; height: 4.0px; background-color: rgba(243,241,255,1)"></div><div class=el16 title="Your weather friend" data-css="position: absolute; left: 101.0px; top: 54.0px; width: 173.0px; height: 25.0px; color: rgba(243,241,255,1); font-size: 17.0px; font-family: Poppins; font-weight: 700">Your weather friend</div><div class=el17 title=Vector data-css="position: absolute; left: 25.0px; top: 62.0px; width: 5.8px; height: 10.6px; border: 1.0px solid rgba(255,255,255,1)"></div><div class=el18 title="Ellipse 3" data-css="position: absolute; left: 15.0px; top: 53.0px; width: 28.0px; height: 28.0px; background-color: rgba(5,5,5,0.46)"></div><div class=el19 title=Time data-css="position: absolute; left: 26.9px; top: 13.8px; width: 52.0px; height: 17.0px; color: rgba(255,255,255,1); font-size: 14.4px; font-family: undefined-undefined; font-weight: 590; text-align: center">9:41</div><div class=el20 title="Cellular Connection" data-css="position: absolute; left: 290.4px; top: 19.2px; width: 16.3px; height: 10.3px; background-color: rgba(255,255,255,1)"></div><div class=el21 title=Wifi data-css="position: absolute; left: 312.5px; top: 19.2px; width: 14.7px; height: 10.6px; background-color: rgba(255,255,255,1)"></div><div class=el22 title=Capacity data-css="position: absolute; left: 335.9px; top: 20.5px; width: 17.3px; height: 7.1px; background-color: rgba(255,255,255,1)"></div><div class=el23 title=Cap data-css="position: absolute; left: 356.1px; top: 22.1px; width: 1.3px; height: 3.8px; background-color: rgba(255,255,255,1)"></div><div class=el24 title=Border data-css="position: absolute; left: 334.0px; top: 18.6px; width: 21.2px; height: 10.9px; border: 1.0px solid rgba(255,255,255,1)"></div></div></body></html>
   ```

   📥 资源下载映射（共 1 个，请全部下载到项目本地后替换 HTML 中的 URL）:
   ⚠️ 下载时必须带 Referer: https://lanhuapp.com/ 请求头
     ./assets/designs/design.png ← https://alipic.lanhuapp.com/FigmaCover0dcdbdb7ddc712cee089d98d0b80a011.png


   🎯 使用指南:
     1. 先下载上方所有资源到本地对应路径，然后替换 HTML 中的远程 URL 为本地路径
     2. 其中 ./assets/designs/design.png 是设计底图，HTML 的 .design 容器用它做 background-image
     3. 每个元素的 data-css 属性包含精确 CSS 标注值，请直接复用到代码中
     4. 文字图层是真实文本（可选中/修改），切图是 <img> 标签
     5. 调用 lanhu_get_design_slices 可获取更多细粒度切图资源


   📐 图层精确 CSS 标注（共 24 个图层）:
     [textLayer] Draw again · 10 coins: position: absolute; left: 20.0px; top: 750.0px; width: 335.0px; height: 16.0px; color: rgba(175,156,255,1); font-size: 12.0px; font-family: Poppins; font-weight: 400; text-align: center | text="Draw again · 10 coins"
     [textLayer] Draw a card: position: absolute; left: 133.5px; top: 703.0px; width: 108.0px; height: 20.0px; color: rgba(20,11,41,1); font-size: 14.0px; font-family: Poppins; font-weight: 600 | text="View collection"
     [textLayer] Saved to your collection automatically.: position: absolute; left: 20.0px; top: 653.0px; width: 335.0px; height: 16.0px; color: rgba(165,166,185,1); font-size: 11.0px; font-family: Poppins; font-weight: 400; text-align: center | text="Saved to your collection automatically."
     [textLayer] COMMON · CLOUDY: position: absolute; left: 20.0px; top: 620.0px; width: 335.0px; height: 16.0px; color: rgba(175,156,255,1); font-size: 11.0px; font-family: Poppins; font-weight: 400; text-align: center | text="COMMON · CLOUDY"
     [textLayer] Cloud Friend: position: absolute; left: 20.0px; top: 577.0px; width: 335.0px; height: 41.0px; color: rgba(243,241,255,1); font-size: 28.0px; font-family: Poppins; font-weight: 700; text-align: center | text="Cloud Friend"
     [shapeLayer] Cloud Friend: position: absolute; left: 68.5px; top: 202.0px; width: 238.0px; height: 357.0px
     [shapeLayer] Ellipse: position: absolute; left: 47.5px; top: 545.0px; width: 280.0px; height: 44.0px
     [textLayer] A soft cloud found you.: position: absolute; left: 20.0px; top: 154.0px; width: 335.0px; height: 29.0px; color: rgba(243,241,255,1); font-size: 20.0px; font-family: Poppins; font-weight: 700; text-align: center | text="A soft cloud found you."
     [textLayer] A NEW DISCOVERY: position: absolute; left: 138.5px; top: 113.0px; width: 98.0px; height: 16.0px; color: rgba(175,156,255,1); font-size: 11.0px; font-family: Poppins; font-weight: 400 | text="A NEW DISCOVERY"
     [shapeLayer] Ellipse: position: absolute; left: 185.0px; top: 112.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 332.0px; top: 555.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 47.0px; top: 487.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 327.0px; top: 215.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 35.0px; top: 143.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Home indicator: position: absolute; left: 124.0px; top: 799.0px; width: 127.0px; height: 4.0px; background-color: rgba(243,241,255,1)
     [textLayer] Your weather friend: position: absolute; left: 101.0px; top: 54.0px; width: 173.0px; height: 25.0px; color: rgba(243,241,255,1); font-size: 17.0px; font-family: Poppins; font-weight: 700 | text="Your weather friend"
     [shapeLayer] Vector: position: absolute; left: 25.0px; top: 62.0px; width: 5.8px; height: 10.6px; border: 1.0px solid rgba(255,255,255,1)
     [shapeLayer] Ellipse 3: position: absolute; left: 15.0px; top: 53.0px; width: 28.0px; height: 28.0px; background-color: rgba(5,5,5,0.46)
     [textLayer] Time: position: absolute; left: 26.9px; top: 13.8px; width: 52.0px; height: 17.0px; color: rgba(255,255,255,1); font-size: 14.4px; font-family: undefined-undefined; font-weight: 590; text-align: center | text="9:41"
     [shapeLayer] Cellular Connection: position: absolute; left: 290.4px; top: 19.2px; width: 16.3px; height: 10.3px; background-color: rgba(255,255,255,1)
     [shapeLayer] Wifi: position: absolute; left: 312.5px; top: 19.2px; width: 14.7px; height: 10.6px; background-color: rgba(255,255,255,1)
     [shapeLayer] Capacity: position: absolute; left: 335.9px; top: 20.5px; width: 17.3px; height: 7.1px; background-color: rgba(255,255,255,1)
     [shapeLayer] Cap: position: absolute; left: 356.1px; top: 22.1px; width: 1.3px; height: 3.8px; background-color: rgba(255,255,255,1)
     [shapeLayer] Border: position: absolute; left: 334.0px; top: 18.6px; width: 21.2px; height: 10.9px; border: 1.0px solid rgba(255,255,255,1)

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

--- 设计图 4：抽卡动画 ---

   ⚠️ DDS Schema 不可用（store_schema_revise 失败: 登录权限校验失败），已使用「设计原图底图 + 真实文字 + CSS 标注」方案生成 HTML。
   渲染策略：
   - 设计原图作为 .design 容器的 background-image（一张图覆盖所有视觉效果）
   - 文字图层：渲染真实文本（可选中/可编辑）+ font/color/size 属性
   - 切图组件：<img> 标签 + 切图 URL
   - 每个元素的 data-css 属性包含精确 CSS 标注值（颜色/圆角/阴影/字体等），供代码生成使用

   📄 HTML+CSS 代码:
   ```html
<!DOCTYPE html><html><head><meta charset=UTF-8><meta name=referrer content=no-referrer><meta name=viewport content="width=device-width,initial-scale=1.0"><title>Design</title><style>
*{margin:0;padding:0;box-sizing:border-box}img{display:block}.design{position:relative;width:375.0px;height:812.0px;overflow:hidden;margin:0 auto;background:url(https://alipic.lanhuapp.com/FigmaCoverb1d2b064ba04d9a7bbec03942945fe0a.png) no-repeat;background-size:375.0px 812.0px}} .el1{position:absolute;left:128.5px;top:717.0px;width:118.0px;height:20.0px;z-index:10;color:rgba(20,11,41,1);font-size:14.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:600;line-height:20.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el2{position:absolute;left:20.0px;top:618.0px;width:335.0px;height:20.0px;z-index:10;color:rgba(255,214,125,1);font-size:14.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:600;text-align:center;line-height:20.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el3{position:absolute;left:128.5px;top:497.0px;width:117.0px;height:16.0px;z-index:10;color:rgba(20,11,41,1);font-size:11.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el4{position:absolute;left:142.0px;top:474.0px;width:90.0px;height:20.0px;z-index:10;color:rgba(20,11,41,1);font-size:14.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:600;line-height:20.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el5{position:absolute;left:160.5px;top:273.0px;width:53.0px;height:16.0px;z-index:10;color:rgba(20,11,41,1);font-size:11.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:16.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el6{position:absolute;left:180.0px;top:380.0px;width:14.0px;height:14.0px} .el7{position:absolute;left:166.0px;top:366.0px;width:42.0px;height:42.0px} .el8{position:absolute;left:116.0px;top:316.0px;width:142.0px;height:142.0px} .el9{position:absolute;left:92.0px;top:255.0px;width:190.0px;height:276.0px} .el10{position:absolute;left:210.7px;top:490.1px;width:96.0px;height:14.0px;z-index:10;color:rgba(20,11,41,1);font-size:9.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:13.1px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el11{position:absolute;left:216.9px;top:469.1px;width:74.0px;height:17.0px;z-index:10;color:rgba(20,11,41,1);font-size:11.4px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:600;line-height:16.3px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el12{position:absolute;left:191.8px;top:306.1px;width:43.0px;height:14.0px;z-index:10;color:rgba(20,11,41,1);font-size:9.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:13.1px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el13{position:absolute;left:228.4px;top:387.1px;width:11.4px;height:11.4px} .el14{position:absolute;left:214.5px;top:378.8px;width:34.3px;height:34.3px} .el15{position:absolute;left:165.0px;top:349.0px;width:116.1px;height:116.1px} .el16{position:absolute;left:133.9px;top:305.4px;width:155.3px;height:225.6px} .el17{position:absolute;left:30.5px;top:508.0px;width:96.0px;height:14.0px;z-index:10;color:rgba(20,11,41,1);font-size:9.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:13.1px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el18{position:absolute;left:45.7px;top:492.5px;width:74.0px;height:17.0px;z-index:10;color:rgba(20,11,41,1);font-size:11.4px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:600;line-height:16.3px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el19{position:absolute;left:100.1px;top:336.7px;width:43.0px;height:14.0px;z-index:10;color:rgba(20,11,41,1);font-size:9.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;line-height:13.1px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el20{position:absolute;left:94.4px;top:425.4px;width:11.4px;height:11.4px} .el21{position:absolute;left:86.1px;top:411.6px;width:34.3px;height:34.3px} .el22{position:absolute;left:56.3px;top:362.0px;width:116.1px;height:116.1px} .el23{position:absolute;left:49.4px;top:308.9px;width:155.3px;height:225.6px} .el24{position:absolute;left:47.5px;top:570.0px;width:280.0px;height:44.0px} .el25{position:absolute;left:20.0px;top:163.0px;width:335.0px;height:19.0px;z-index:10;color:rgba(165,166,185,1);font-size:13.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:400;text-align:center;line-height:19.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el26{position:absolute;left:20.0px;top:120.0px;width:335.0px;height:29.0px;z-index:10;color:rgba(243,241,255,1);font-size:20.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;text-align:center;line-height:29.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el27{position:absolute;left:185.0px;top:112.0px;width:1.5px;height:1.5px} .el28{position:absolute;left:332.0px;top:555.0px;width:2.0px;height:2.0px} .el29{position:absolute;left:47.0px;top:487.0px;width:1.5px;height:1.5px} .el30{position:absolute;left:327.0px;top:215.0px;width:2.0px;height:2.0px} .el31{position:absolute;left:35.0px;top:143.0px;width:2.0px;height:2.0px} .el32{position:absolute;left:124.0px;top:799.0px;width:127.0px;height:4.0px} .el33{position:absolute;left:101.5px;top:54.0px;width:172.0px;height:25.0px;z-index:10;color:rgba(243,241,255,1);font-size:17.0px;font-family:"Poppins","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:700;line-height:25.0px;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el34{position:absolute;left:25.0px;top:62.0px;width:5.8px;height:10.6px} .el35{position:absolute;left:15.0px;top:53.0px;width:28.0px;height:28.0px} .el36{position:absolute;left:26.9px;top:13.8px;width:52.0px;height:17.0px;z-index:10;color:rgba(255,255,255,1);font-size:14.4px;font-family:"undefined-undefined","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif;font-weight:590;text-align:center;line-height:1;white-space:pre-wrap;overflow:hidden;word-break:break-all} .el37{position:absolute;left:290.4px;top:19.2px;width:16.3px;height:10.3px} .el38{position:absolute;left:312.5px;top:19.2px;width:14.7px;height:10.6px} .el39{position:absolute;left:335.9px;top:20.5px;width:17.3px;height:7.1px} .el40{position:absolute;left:356.1px;top:22.1px;width:1.3px;height:3.8px} .el41{position:absolute;left:334.0px;top:18.6px;width:21.2px;height:10.9px}
</style></head><body><div class=design><div class=el1 title="Draw a card" data-css="position: absolute; left: 128.5px; top: 717.0px; width: 118.0px; height: 20.0px; color: rgba(20,11,41,1); font-size: 14.0px; font-family: Poppins; font-weight: 600">Choose my card</div><div class=el2 title="Mixing the weather…" data-css="position: absolute; left: 20.0px; top: 618.0px; width: 335.0px; height: 20.0px; color: rgba(255,214,125,1); font-size: 14.0px; font-family: Poppins; font-weight: 600; text-align: center">Mixing the weather…</div><div class=el3 title="A little wonder awaits" data-css="position: absolute; left: 128.5px; top: 497.0px; width: 117.0px; height: 16.0px; color: rgba(20,11,41,1); font-size: 11.0px; font-family: Poppins; font-weight: 400">A little wonder awaits</div><div class=el4 title="SKY SECRETS" data-css="position: absolute; left: 142.0px; top: 474.0px; width: 90.0px; height: 20.0px; color: rgba(20,11,41,1); font-size: 14.0px; font-family: Poppins; font-weight: 600">SKY SECRETS</div><div class=el5 title="W E M U A" data-css="position: absolute; left: 160.5px; top: 273.0px; width: 53.0px; height: 16.0px; color: rgba(20,11,41,1); font-size: 11.0px; font-family: Poppins; font-weight: 400">W E M U A</div><div class=el6 title=Vector data-css="position: absolute; left: 180.0px; top: 380.0px; width: 14.0px; height: 14.0px; background-color: rgba(255,255,255,1)"></div><div class=el7 title=Vector data-css="position: absolute; left: 166.0px; top: 366.0px; width: 42.0px; height: 42.0px; background-color: rgba(255,229,160,1)"></div><div class=el8 title=Ellipse data-css="position: absolute; left: 116.0px; top: 316.0px; width: 142.0px; height: 142.0px; border: 1.0px solid rgba(255,255,255,0.3)"></div><div class=el9 title=Rectangle data-css="position: absolute; left: 92.0px; top: 255.0px; width: 190.0px; height: 276.0px; border: 1.0px solid rgba(255,255,255,0.6)"></div><div class=el10 title="A little wonder awaits" data-css="position: absolute; left: 210.7px; top: 490.1px; width: 96.0px; height: 14.0px; color: rgba(20,11,41,1); font-size: 9.0px; font-family: Poppins; font-weight: 400">A little wonder awaits</div><div class=el11 title="SKY SECRETS" data-css="position: absolute; left: 216.9px; top: 469.1px; width: 74.0px; height: 17.0px; color: rgba(20,11,41,1); font-size: 11.4px; font-family: Poppins; font-weight: 600">SKY SECRETS</div><div class=el12 title="W E M U A" data-css="position: absolute; left: 191.8px; top: 306.1px; width: 43.0px; height: 14.0px; color: rgba(20,11,41,1); font-size: 9.0px; font-family: Poppins; font-weight: 400">W E M U A</div><div class=el13 title=Vector data-css="position: absolute; left: 228.4px; top: 387.1px; width: 11.4px; height: 11.4px; background-color: rgba(255,255,255,1)"></div><div class=el14 title=Vector data-css="position: absolute; left: 214.5px; top: 378.8px; width: 34.3px; height: 34.3px; background-color: rgba(255,229,160,1)"></div><div class=el15 title=Ellipse data-css="position: absolute; left: 165.0px; top: 349.0px; width: 116.1px; height: 116.1px; border: 1.0px solid rgba(255,255,255,0.3)"></div><div class=el16 title=Rectangle data-css="position: absolute; left: 133.9px; top: 305.4px; width: 155.3px; height: 225.6px; border: 1.0px solid rgba(255,255,255,0.6)"></div><div class=el17 title="A little wonder awaits" data-css="position: absolute; left: 30.5px; top: 508.0px; width: 96.0px; height: 14.0px; color: rgba(20,11,41,1); font-size: 9.0px; font-family: Poppins; font-weight: 400">A little wonder awaits</div><div class=el18 title="SKY SECRETS" data-css="position: absolute; left: 45.7px; top: 492.5px; width: 74.0px; height: 17.0px; color: rgba(20,11,41,1); font-size: 11.4px; font-family: Poppins; font-weight: 600">SKY SECRETS</div><div class=el19 title="W E M U A" data-css="position: absolute; left: 100.1px; top: 336.7px; width: 43.0px; height: 14.0px; color: rgba(20,11,41,1); font-size: 9.0px; font-family: Poppins; font-weight: 400">W E M U A</div><div class=el20 title=Vector data-css="position: absolute; left: 94.4px; top: 425.4px; width: 11.4px; height: 11.4px; background-color: rgba(255,255,255,1)"></div><div class=el21 title=Vector data-css="position: absolute; left: 86.1px; top: 411.6px; width: 34.3px; height: 34.3px; background-color: rgba(255,229,160,1)"></div><div class=el22 title=Ellipse data-css="position: absolute; left: 56.3px; top: 362.0px; width: 116.1px; height: 116.1px; border: 1.0px solid rgba(255,255,255,0.3)"></div><div class=el23 title=Rectangle data-css="position: absolute; left: 49.4px; top: 308.9px; width: 155.3px; height: 225.6px; border: 1.0px solid rgba(255,255,255,0.6)"></div><div class=el24 title=Ellipse data-css="position: absolute; left: 47.5px; top: 570.0px; width: 280.0px; height: 44.0px"></div><div class=el25 title="No draw has been used yet." data-css="position: absolute; left: 20.0px; top: 163.0px; width: 335.0px; height: 19.0px; color: rgba(165,166,185,1); font-size: 13.0px; font-family: Poppins; font-weight: 400; text-align: center">No draw has been used yet.</div><div class=el26 title="A little magic is moving." data-css="position: absolute; left: 20.0px; top: 120.0px; width: 335.0px; height: 29.0px; color: rgba(243,241,255,1); font-size: 20.0px; font-family: Poppins; font-weight: 700; text-align: center">A little magic is moving.</div><div class=el27 title=Ellipse data-css="position: absolute; left: 185.0px; top: 112.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)"></div><div class=el28 title=Ellipse data-css="position: absolute; left: 332.0px; top: 555.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el29 title=Ellipse data-css="position: absolute; left: 47.0px; top: 487.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)"></div><div class=el30 title=Ellipse data-css="position: absolute; left: 327.0px; top: 215.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el31 title=Ellipse data-css="position: absolute; left: 35.0px; top: 143.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)"></div><div class=el32 title="Home indicator" data-css="position: absolute; left: 124.0px; top: 799.0px; width: 127.0px; height: 4.0px; background-color: rgba(243,241,255,1)"></div><div class=el33 title="Shuffling your skies" data-css="position: absolute; left: 101.5px; top: 54.0px; width: 172.0px; height: 25.0px; color: rgba(243,241,255,1); font-size: 17.0px; font-family: Poppins; font-weight: 700">Shuffling your skies</div><div class=el34 title=Vector data-css="position: absolute; left: 25.0px; top: 62.0px; width: 5.8px; height: 10.6px; border: 1.0px solid rgba(255,255,255,1)"></div><div class=el35 title="Ellipse 3" data-css="position: absolute; left: 15.0px; top: 53.0px; width: 28.0px; height: 28.0px; background-color: rgba(5,5,5,0.46)"></div><div class=el36 title=Time data-css="position: absolute; left: 26.9px; top: 13.8px; width: 52.0px; height: 17.0px; color: rgba(255,255,255,1); font-size: 14.4px; font-family: undefined-undefined; font-weight: 590; text-align: center">9:41</div><div class=el37 title="Cellular Connection" data-css="position: absolute; left: 290.4px; top: 19.2px; width: 16.3px; height: 10.3px; background-color: rgba(255,255,255,1)"></div><div class=el38 title=Wifi data-css="position: absolute; left: 312.5px; top: 19.2px; width: 14.7px; height: 10.6px; background-color: rgba(255,255,255,1)"></div><div class=el39 title=Capacity data-css="position: absolute; left: 335.9px; top: 20.5px; width: 17.3px; height: 7.1px; background-color: rgba(255,255,255,1)"></div><div class=el40 title=Cap data-css="position: absolute; left: 356.1px; top: 22.1px; width: 1.3px; height: 3.8px; background-color: rgba(255,255,255,1)"></div><div class=el41 title=Border data-css="position: absolute; left: 334.0px; top: 18.6px; width: 21.2px; height: 10.9px; border: 1.0px solid rgba(255,255,255,1)"></div></div></body></html>
   ```

   📥 资源下载映射（共 1 个，请全部下载到项目本地后替换 HTML 中的 URL）:
   ⚠️ 下载时必须带 Referer: https://lanhuapp.com/ 请求头
     ./assets/designs/design.png ← https://alipic.lanhuapp.com/FigmaCoverb1d2b064ba04d9a7bbec03942945fe0a.png


   🎯 使用指南:
     1. 先下载上方所有资源到本地对应路径，然后替换 HTML 中的远程 URL 为本地路径
     2. 其中 ./assets/designs/design.png 是设计底图，HTML 的 .design 容器用它做 background-image
     3. 每个元素的 data-css 属性包含精确 CSS 标注值，请直接复用到代码中
     4. 文字图层是真实文本（可选中/修改），切图是 <img> 标签
     5. 调用 lanhu_get_design_slices 可获取更多细粒度切图资源


   📐 图层精确 CSS 标注（共 41 个图层）:
     [textLayer] Draw a card: position: absolute; left: 128.5px; top: 717.0px; width: 118.0px; height: 20.0px; color: rgba(20,11,41,1); font-size: 14.0px; font-family: Poppins; font-weight: 600 | text="Choose my card"
     [textLayer] Mixing the weather…: position: absolute; left: 20.0px; top: 618.0px; width: 335.0px; height: 20.0px; color: rgba(255,214,125,1); font-size: 14.0px; font-family: Poppins; font-weight: 600; text-align: center | text="Mixing the weather…"
     [textLayer] A little wonder awaits: position: absolute; left: 128.5px; top: 497.0px; width: 117.0px; height: 16.0px; color: rgba(20,11,41,1); font-size: 11.0px; font-family: Poppins; font-weight: 400 | text="A little wonder awaits"
     [textLayer] SKY SECRETS: position: absolute; left: 142.0px; top: 474.0px; width: 90.0px; height: 20.0px; color: rgba(20,11,41,1); font-size: 14.0px; font-family: Poppins; font-weight: 600 | text="SKY SECRETS"
     [textLayer] W E M U A: position: absolute; left: 160.5px; top: 273.0px; width: 53.0px; height: 16.0px; color: rgba(20,11,41,1); font-size: 11.0px; font-family: Poppins; font-weight: 400 | text="W E M U A"
     [shapeLayer] Vector: position: absolute; left: 180.0px; top: 380.0px; width: 14.0px; height: 14.0px; background-color: rgba(255,255,255,1)
     [shapeLayer] Vector: position: absolute; left: 166.0px; top: 366.0px; width: 42.0px; height: 42.0px; background-color: rgba(255,229,160,1)
     [shapeLayer] Ellipse: position: absolute; left: 116.0px; top: 316.0px; width: 142.0px; height: 142.0px; border: 1.0px solid rgba(255,255,255,0.3)
     [shapeLayer] Rectangle: position: absolute; left: 92.0px; top: 255.0px; width: 190.0px; height: 276.0px; border: 1.0px solid rgba(255,255,255,0.6)
     [textLayer] A little wonder awaits: position: absolute; left: 210.7px; top: 490.1px; width: 96.0px; height: 14.0px; color: rgba(20,11,41,1); font-size: 9.0px; font-family: Poppins; font-weight: 400 | text="A little wonder awaits"
     [textLayer] SKY SECRETS: position: absolute; left: 216.9px; top: 469.1px; width: 74.0px; height: 17.0px; color: rgba(20,11,41,1); font-size: 11.4px; font-family: Poppins; font-weight: 600 | text="SKY SECRETS"
     [textLayer] W E M U A: position: absolute; left: 191.8px; top: 306.1px; width: 43.0px; height: 14.0px; color: rgba(20,11,41,1); font-size: 9.0px; font-family: Poppins; font-weight: 400 | text="W E M U A"
     [shapeLayer] Vector: position: absolute; left: 228.4px; top: 387.1px; width: 11.4px; height: 11.4px; background-color: rgba(255,255,255,1)
     [shapeLayer] Vector: position: absolute; left: 214.5px; top: 378.8px; width: 34.3px; height: 34.3px; background-color: rgba(255,229,160,1)
     [shapeLayer] Ellipse: position: absolute; left: 165.0px; top: 349.0px; width: 116.1px; height: 116.1px; border: 1.0px solid rgba(255,255,255,0.3)
     [shapeLayer] Rectangle: position: absolute; left: 133.9px; top: 305.4px; width: 155.3px; height: 225.6px; border: 1.0px solid rgba(255,255,255,0.6)
     [textLayer] A little wonder awaits: position: absolute; left: 30.5px; top: 508.0px; width: 96.0px; height: 14.0px; color: rgba(20,11,41,1); font-size: 9.0px; font-family: Poppins; font-weight: 400 | text="A little wonder awaits"
     [textLayer] SKY SECRETS: position: absolute; left: 45.7px; top: 492.5px; width: 74.0px; height: 17.0px; color: rgba(20,11,41,1); font-size: 11.4px; font-family: Poppins; font-weight: 600 | text="SKY SECRETS"
     [textLayer] W E M U A: position: absolute; left: 100.1px; top: 336.7px; width: 43.0px; height: 14.0px; color: rgba(20,11,41,1); font-size: 9.0px; font-family: Poppins; font-weight: 400 | text="W E M U A"
     [shapeLayer] Vector: position: absolute; left: 94.4px; top: 425.4px; width: 11.4px; height: 11.4px; background-color: rgba(255,255,255,1)
     [shapeLayer] Vector: position: absolute; left: 86.1px; top: 411.6px; width: 34.3px; height: 34.3px; background-color: rgba(255,229,160,1)
     [shapeLayer] Ellipse: position: absolute; left: 56.3px; top: 362.0px; width: 116.1px; height: 116.1px; border: 1.0px solid rgba(255,255,255,0.3)
     [shapeLayer] Rectangle: position: absolute; left: 49.4px; top: 308.9px; width: 155.3px; height: 225.6px; border: 1.0px solid rgba(255,255,255,0.6)
     [shapeLayer] Ellipse: position: absolute; left: 47.5px; top: 570.0px; width: 280.0px; height: 44.0px
     [textLayer] No draw has been used yet.: position: absolute; left: 20.0px; top: 163.0px; width: 335.0px; height: 19.0px; color: rgba(165,166,185,1); font-size: 13.0px; font-family: Poppins; font-weight: 400; text-align: center | text="No draw has been used yet."
     [textLayer] A little magic is moving.: position: absolute; left: 20.0px; top: 120.0px; width: 335.0px; height: 29.0px; color: rgba(243,241,255,1); font-size: 20.0px; font-family: Poppins; font-weight: 700; text-align: center | text="A little magic is moving."
     [shapeLayer] Ellipse: position: absolute; left: 185.0px; top: 112.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 332.0px; top: 555.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 47.0px; top: 487.0px; width: 1.5px; height: 1.5px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 327.0px; top: 215.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Ellipse: position: absolute; left: 35.0px; top: 143.0px; width: 2.0px; height: 2.0px; background-color: rgba(255,214,125,1)
     [shapeLayer] Home indicator: position: absolute; left: 124.0px; top: 799.0px; width: 127.0px; height: 4.0px; background-color: rgba(243,241,255,1)
     [textLayer] Shuffling your skies: position: absolute; left: 101.5px; top: 54.0px; width: 172.0px; height: 25.0px; color: rgba(243,241,255,1); font-size: 17.0px; font-family: Poppins; font-weight: 700 | text="Shuffling your skies"
     [shapeLayer] Vector: position: absolute; left: 25.0px; top: 62.0px; width: 5.8px; height: 10.6px; border: 1.0px solid rgba(255,255,255,1)
     [shapeLayer] Ellipse 3: position: absolute; left: 15.0px; top: 53.0px; width: 28.0px; height: 28.0px; background-color: rgba(5,5,5,0.46)
     [textLayer] Time: position: absolute; left: 26.9px; top: 13.8px; width: 52.0px; height: 17.0px; color: rgba(255,255,255,1); font-size: 14.4px; font-family: undefined-undefined; font-weight: 590; text-align: center | text="9:41"
     [shapeLayer] Cellular Connection: position: absolute; left: 290.4px; top: 19.2px; width: 16.3px; height: 10.3px; background-color: rgba(255,255,255,1)
     [shapeLayer] Wifi: position: absolute; left: 312.5px; top: 19.2px; width: 14.7px; height: 10.6px; background-color: rgba(255,255,255,1)
     [shapeLayer] Capacity: position: absolute; left: 335.9px; top: 20.5px; width: 17.3px; height: 7.1px; background-color: rgba(255,255,255,1)
     [shapeLayer] Cap: position: absolute; left: 356.1px; top: 22.1px; width: 1.3px; height: 3.8px; background-color: rgba(255,255,255,1)
     [shapeLayer] Border: position: absolute; left: 334.0px; top: 18.6px; width: 21.2px; height: 10.9px; border: 1.0px solid rgba(255,255,255,1)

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
