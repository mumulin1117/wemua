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
  let frame = element.frame
  app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: frame.midX, dy: frame.midY)).tap()
 }

 func capture(_ name: String) {
  let shot = XCTAttachment(screenshot: app.screenshot())
  shot.name = name
  shot.lifetime = .keepAlways
  add(shot)
 }

 func testEntryNavigation() {
  app.launch()
  XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout: 20))
  // 兼容已有QA账号停留在设置或二级页，不重置账号或导航文件。
  if app.buttons[labels["th"]!["back"]!].exists || app.buttons[labels["th"]!["tab.home"]!].exists { language = "th" }
  let originalLanguage = language
  for _ in 0..<5 {
   if control("tab.home").exists { break }
   tap(control("back"))
  }
  for code in ["en", "th"] {
   tap(control("tab.me"))
   tap(control("settings"))
   let label = code == "en" ? "English" : "ไทย"
   tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", label)).firstMatch)
   language = code
   tap(control("back"))
   tap(control("tab.home"))
   tap(control("home.find"))
   XCTAssertTrue(control("tab.plaza").waitForExistence(timeout: 10))
   XCTAssertTrue(app.staticTexts[labels[code]!["plaza.heading"]!].waitForExistence(timeout: 10))
   capture(code + "-circle")
   tap(control("tab.messages"))
   // 横幅包含标题和说明，按标题查找整个真实按钮。
   tap(app.buttons.matching(NSPredicate(format: "label CONTAINS %@", labels[code]!["question.title"]!)).firstMatch)
   XCTAssertTrue(control("mind.restart").waitForExistence(timeout: 10))
   XCTAssertFalse(control("tab.messages").exists)
   capture(code + "-mind-test")
   tap(control("back"))
   XCTAssertTrue(app.staticTexts[labels[code]!["messages.heading"]!].waitForExistence(timeout: 10))
   XCTAssertTrue(control("tab.messages").exists)
   capture(code + "-connection-return")
  }
  // 恢复安装级语言偏好；仅来源导航状态按实际点击保存。
  tap(control("tab.me"))
  tap(control("settings"))
  let originalLabel = originalLanguage == "en" ? "English" : "ไทย"
  tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", originalLabel)).firstMatch)
  language = originalLanguage
 }
}
