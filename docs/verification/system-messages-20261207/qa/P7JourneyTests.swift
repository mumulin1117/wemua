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

 func testSystemMessages() {
  app.launch()
  XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout: 20))
  for _ in 0..<5 {
   if control("tab.home").exists { break }
   tap(control("back"))
  }
  for code in ["en", "th"] {
   tap(control("tab.me"))
   tap(control("settings"))
   tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", code == "en" ? "English" : "ไทย")).firstMatch)
   language = code
   tap(control("back"))
   tap(control("tab.home"))
   // 首页只有底栏一个个人中心入口，右上只保留通知。
   XCTAssertEqual(app.buttons.matching(NSPredicate(format: "label == %@", labels[code]!["tab.me"]!)).count, 1)
   capture(code + "-home-header")
   tap(control("notifications"))
   XCTAssertTrue(app.staticTexts[labels[code]!["systemMessages.title"]!].waitForExistence(timeout: 15))
   XCTAssertTrue(app.staticTexts[labels[code]!["systemMessages.empty"]!].exists)
   XCTAssertFalse(control("tab.home").exists)
   capture(code + "-system-messages")
   // 使用真实进程终止与重新启动验证新路由保存，而非仅重载DOM。
   app.terminate()
   app.launch()
   XCTAssertTrue(app.staticTexts[labels[code]!["systemMessages.title"]!].waitForExistence(timeout: 20))
   XCTAssertTrue(app.staticTexts[labels[code]!["systemMessages.empty"]!].exists)
   capture(code + "-cold-system-messages")
   tap(control("back"))
   XCTAssertTrue(control("notifications").waitForExistence(timeout: 15))
   XCTAssertTrue(control("tab.home").exists)
  }
  tap(control("tab.me"))
  tap(control("settings"))
  tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", "English")).firstMatch)
 }
}
