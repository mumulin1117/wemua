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

 func testHomeCoverLayout() {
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
   let forYou = app.switches[labels[code]!["feed.forYou"]!].firstMatch
   tap(forYou)
   let own = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "P7 Cloud")).firstMatch
   XCTAssertTrue(own.waitForExistence(timeout: 15))
   capture(code + "-for-you-cover")
   let y = own.frame.minY + 80
   for _ in 0..<2 {
    let start = app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: app.frame.width - 30, dy: y))
    let end = app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: 30, dy: y))
    start.press(forDuration: 0.05, thenDragTo: end)
   }
   let name = code == "en" ? "Soft Cloud" : "เมฆนุ่ม"
   let demo = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", name)).allElementsBoundByIndex
   XCTAssertTrue(demo.contains { $0.isHittable })
   XCTAssertTrue(control("tab.home").exists)
   capture(code + "-long-title-cover")
   tap(app.switches[labels[code]!["feed.following"]!].firstMatch)
   XCTAssertTrue(app.staticTexts[labels[code]!["moment.followingEmpty"]!].waitForExistence(timeout: 15))
   tap(forYou)
  }
  tap(control("tab.me"))
  tap(control("settings"))
  tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", "English")).firstMatch)
 }
}
