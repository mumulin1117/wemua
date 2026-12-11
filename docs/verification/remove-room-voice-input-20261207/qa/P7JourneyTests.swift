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

 func testRoomWithoutVoiceInput() {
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
   tap(control("directory.group"))
   let title = code == "en" ? "Small steps club" : "ชมรมก้าวเล็ก ๆ"
   tap(app.buttons.matching(NSPredicate(format: "label CONTAINS %@", title)).firstMatch)
   let input = app.textViews[labels[code]!["chat.placeholder"]!].firstMatch
   XCTAssertTrue(input.waitForExistence(timeout: 15))
   XCTAssertFalse(control("chat.voice").exists)
   XCTAssertFalse(control("chat.voice.pending").exists)
   capture(code + "-no-voice-input")
   tap(input)
   XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 10))
   let frame = input.frame
   let keyboard = app.keyboards.firstMatch.frame
   XCTAssertLessThanOrEqual(frame.maxY, keyboard.minY + 1)
   capture(code + "-text-keyboard")
   // 仅聚焦检查布局，不填写或发送内容；轻点标题收起键盘。
   tap(app.staticTexts[title].firstMatch)
   XCTAssertFalse(app.keyboards.firstMatch.exists)
   tap(control("back"))
  }
  tap(control("tab.me"))
  tap(control("settings"))
  tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", "English")).firstMatch)
 }
}
