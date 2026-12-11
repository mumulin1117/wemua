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

 func control(_ key: String) -> XCUIElement {
  // 带按下状态的H5分类按钮由iOS辅助功能映射为开关。
  if key == "feed.forYou" || key == "feed.following" {
   return app.switches[labels[language]![key]!].firstMatch
  }
  return app.buttons[labels[language]![key]!].firstMatch
 }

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

 func testHomeFeed() {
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
   tap(control("feed.forYou"))
   capture(code + "-for-you")
   tap(control("feed.following"))
   XCTAssertTrue(app.staticTexts[labels[code]!["moment.followingEmpty"]!].waitForExistence(timeout: 10))
   capture(code + "-following-empty")
   tap(control("tab.plaza"))
   tap(control("moment.follow"))
   XCTAssertTrue(control("profile.public.followed").waitForExistence(timeout: 10))
   tap(control("tab.home"))
   XCTAssertFalse(app.staticTexts[labels[code]!["moment.followingEmpty"]!].exists)
   capture(code + "-following-real-posts")
   // 恢复本批QA初始的空关注关系，再验证已选分类立即刷新。
   tap(control("tab.plaza"))
   tap(control("profile.public.followed"))
   tap(control("tab.home"))
   XCTAssertTrue(app.staticTexts[labels[code]!["moment.followingEmpty"]!].waitForExistence(timeout: 10))
   tap(control("moment.browse"))
   XCTAssertFalse(app.staticTexts[labels[code]!["moment.followingEmpty"]!].exists)
  }
  tap(control("tab.me"))
  tap(control("settings"))
  tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", "English")).firstMatch)
 }
}
