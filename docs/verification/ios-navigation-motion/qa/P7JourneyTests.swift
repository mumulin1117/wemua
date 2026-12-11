import XCTest

final class P7JourneyTests: XCTestCase {
 let app = XCUIApplication(bundleIdentifier: "com.lisBuatoia.WemuaP7Auth20261201")
 var labels: [String: [String: String]] = [:]
 var language = "en"

 override func setUpWithError() throws {
  continueAfterFailure = false
  for code in ["en", "th"] {
   let url = Bundle(for: Self.self).url(forResource: code, withExtension: "json")!
   labels[code] = try JSONSerialization.jsonObject(with: Data(contentsOf: url)) as? [String: String]
  }
 }

 func control(_ key: String) -> XCUIElement { app.buttons[labels[language]![key]!].firstMatch }

 func tap(_ element: XCUIElement) {
  XCTAssertTrue(element.waitForExistence(timeout: 15))
  for _ in 0..<5 {
   if element.isHittable { break }
   if element.frame.minY < 20 { app.swipeDown() } else { app.swipeUp() }
  }
  XCTAssertTrue(element.isHittable)
  XCTAssertEqual(XCTWaiter.wait(for: [XCTNSPredicateExpectation(predicate: NSPredicate(format: "enabled == true"), object: element)], timeout: 10), .completed)
  // WK 在系统设置切回前台后可能短暂返回空的 AX 矩形。
  let visible = XCTNSPredicateExpectation(predicate: NSPredicate { [self] _,_ in
   guard element.exists && element.isHittable else { return false }
   let f=element.frame
   return !f.isEmpty && f.midX.isFinite && f.midY.isFinite && app.frame.contains(CGPoint(x:f.midX,y:f.midY))
  }, object:nil)
  guard XCTWaiter.wait(for:[visible],timeout:12) == .completed else {capture("target-unavailable");XCTFail("No visible control");return}
  element.tap()
 }

 func capture(_ name: String) {
  let shot = XCTAttachment(screenshot: app.screenshot())
  shot.name = name
  shot.lifetime = .keepAlways
  add(shot)
 }

 func setMotion(_ preferences:XCUIApplication,_ control:XCUIElement,_ value:String){
  if control.value as? String != value {
   // 按系统开关实际坐标触摸并等待读回，不把发出点击当成恢复成功。
   let frame=control.frame
   preferences.coordinate(withNormalizedOffset:.zero).withOffset(CGVector(dx:frame.maxX-28,dy:frame.midY)).tap()
  }
  let settled=XCTNSPredicateExpectation(predicate:NSPredicate(format:"value == %@",value),object:control)
  XCTAssertEqual(XCTWaiter.wait(for:[settled],timeout:5),.completed)
  XCTAssertEqual(control.value as? String,value)
 }

 func exerciseRoutes(_ code: String) {
  tap(control("tab.me"));tap(control("settings"))
  tap(app.switches.matching(NSPredicate(format:"label BEGINSWITH %@",code == "en" ? "English" : "ไทย")).firstMatch)
  language=code
  tap(control("settings.feedback"))
  XCTAssertTrue(control("feedback.later").waitForExistence(timeout:10))
  capture(code+"-feedback-open")
  tap(control("feedback.later"))
  XCTAssertTrue(control("settings.feedback").waitForExistence(timeout:10))
  tap(control("back"));tap(control("tab.home"))
  for _ in 0..<8 {
   if control("notifications").isHittable && control("notifications").frame.minY >= 15 {break}
   app.swipeDown()
  }
  tap(control("notifications"))
  XCTAssertTrue(app.staticTexts[labels[code]!["systemMessages.empty"]!].waitForExistence(timeout:10))
  capture(code+"-notification-pushed")
  tap(control("back"))
  XCTAssertTrue(control("tab.home").waitForExistence(timeout:10))
 }

 func openMotionSettings(_ preferences:XCUIApplication) -> XCUIElement {
  preferences.launch()
  for _ in 0..<6 {
   if preferences.navigationBars["设置"].exists || preferences.navigationBars["Settings"].exists {break}
   let back=preferences.navigationBars.buttons.firstMatch
   if !back.exists {break};back.tap()
  }
  let accessibility=preferences.staticTexts.matching(NSPredicate(format:"label IN %@",["Accessibility","辅助功能"])).firstMatch
  for _ in 0..<6 {if accessibility.exists && accessibility.isHittable {break};preferences.swipeUp()}
  XCTAssertTrue(accessibility.exists);accessibility.tap()
  let motion=preferences.staticTexts.matching(NSPredicate(format:"label IN %@",["Motion","动态效果"])).firstMatch
  XCTAssertTrue(motion.waitForExistence(timeout:10));motion.tap()
  let reduce=preferences.switches.matching(NSPredicate(format:"label IN %@",["Reduce Motion","减弱动态效果"])).firstMatch
  XCTAssertTrue(reduce.waitForExistence(timeout:10))
  return reduce
 }

 func testNavigationMotion() {
  let preferences=XCUIApplication(bundleIdentifier:"com.apple.Preferences")
  // 首次记录双机原始值均为关；包括上次中断的设备也按原值恢复。
  let initial=openMotionSettings(preferences)
  setMotion(preferences,initial,"0")
  addTeardownBlock { [self] in
   let control = openMotionSettings(preferences)
   setMotion(preferences,control,"0")
  }
  app.launch()
  XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout:20))
  if app.buttons[labels["th"]!["tab.home"]!].waitForExistence(timeout:2) || app.buttons[labels["th"]!["back"]!].exists { language="th" }
  if !control("tab.home").waitForExistence(timeout:2) { tap(control("back")) }
  exerciseRoutes("en")
  let reduce=openMotionSettings(preferences)
  setMotion(preferences,reduce,"1")
  let on=XCTAttachment(screenshot:preferences.screenshot());on.name="system-reduced-on";on.lifetime = .keepAlways;add(on)
  app.launch();exerciseRoutes("th")
  tap(control("tab.me"));tap(control("settings"))
  tap(app.switches.matching(NSPredicate(format:"label BEGINSWITH %@","English")).firstMatch)
 }
}
