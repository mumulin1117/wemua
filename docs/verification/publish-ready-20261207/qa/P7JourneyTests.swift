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

 func fill(_ element: XCUIElement, _ value: String) {
  tap(element)
  element.typeText(value)
 }
 func dismissKeyboard() {
  let done = app.buttons["Done"].firstMatch
  if done.exists && done.isHittable { tap(done) }
 }
 func testPublishAfterPoll() {
  app.launch()
  XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout: 20))
  // 只清理首轮脚本误填的本批QA草稿；运行前已确认该隔离账号原本没有草稿。
  if control("publish.continue").waitForExistence(timeout: 5) {
   tap(control("publish.startNew"))
   tap(control("publish.discard"))
   tap(control("back"))
  }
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
   tap(control("compose"))
   XCTAssertTrue(control("publish.submit").waitForExistence(timeout: 15))
   XCTAssertFalse(control("publish.submit").isEnabled)
   let start = app.coordinate(withNormalizedOffset: CGVector(dx: 0.93, dy: 0.65))
   let end = app.coordinate(withNormalizedOffset: CGVector(dx: 0.93, dy: 0.3))
   start.press(forDuration: 0.05, thenDragTo: end)
   tap(control("publish.poll"))
   XCTAssertTrue(app.staticTexts[labels[code]!["publish.pollNav"]!].waitForExistence(timeout: 15))
   fill(app.textViews[labels[code]!["publish.question"]!].firstMatch, "QA share readiness " + code.uppercased())
   dismissKeyboard()
   fill(app.textFields[labels[code]!["publish.optionA"]!].firstMatch, "Sunny walk")
   dismissKeyboard()
   fill(app.textFields[labels[code]!["publish.optionB"]!].firstMatch, "Quiet break")
   dismissKeyboard()
   tap(control("publish.addPoll"))
   XCTAssertTrue(control("publish.submit").waitForExistence(timeout: 15))
   XCTAssertTrue(control("publish.submit").isEnabled)
   capture(code + "-poll-share-enabled")
   tap(control("publish.submit"))
   let quiet = app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", labels[code]!["mood.quiet"]!)).firstMatch
   XCTAssertTrue(quiet.waitForExistence(timeout: 15))
   capture(code + "-choose-feeling-before-publish")
   tap(control("cancel"))
   XCTAssertTrue(control("publish.submit").isEnabled)
   tap(control("publish.submit"))
   tap(quiet)
   // 选择情绪不自动发布，仍由下一次明确分享完成保存。
   XCTAssertTrue(control("publish.submit").waitForExistence(timeout: 15))
   tap(control("publish.submit"))
   XCTAssertTrue(app.staticTexts[labels[code]!["publish.successNav"]!].waitForExistence(timeout: 15))
   capture(code + "-poll-published")
   tap(control("back"))
   XCTAssertTrue(control("tab.home").waitForExistence(timeout: 15))
  }
  tap(control("tab.me"))
  tap(control("settings"))
  tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", "English")).firstMatch)
 }
}
