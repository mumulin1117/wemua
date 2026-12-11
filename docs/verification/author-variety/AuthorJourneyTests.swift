import XCTest

final class P7JourneyTests: XCTestCase {
 let app = XCUIApplication(bundleIdentifier: "com.lisBuatoia.WemuaBlockVisibilityQA")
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


 func testAuthorNamesAfterUpgrade() {
  app.launch()
  if app.buttons[labels["th"]!["tab.home"]!].waitForExistence(timeout: 2) { language = "th" }
  tap(control("tab.plaza"))
  XCTAssertTrue(control("search.placeholder").waitForExistence(timeout: 10))
  for name in ["Mira Lin", "Tao Beats", "June Park", "นกวาดเล่น", "Luca Reed", "PimReads", "Kai Frames", "NoriLoops"] {
   XCTAssertEqual(app.buttons.matching(identifier: name).count, 1, name)
  }
  capture(language + "-circle")
  tap(app.buttons["Mira Lin"].firstMatch)
  XCTAssertTrue(app.staticTexts["Mira Lin"].firstMatch.waitForExistence(timeout: 10))
  capture(language + "-profile")
  tap(control("back"))
  app.swipeUp()
  capture(language + "-authors")
  tap(control("tab.messages"))
  for name in ["Tao Beats","June Park"] {
   XCTAssertTrue(app.buttons.matching(NSPredicate(format: "label CONTAINS %@", name)).firstMatch.waitForExistence(timeout: 10))
  }
  capture(language + "-messages")
  tap(control("tab.me"))
  XCTAssertTrue(app.buttons["Robin K."].firstMatch.waitForExistence(timeout: 10))
  app.terminate()
  app.launch()
  tap(control("tab.plaza"))
  XCTAssertTrue(app.buttons["Mira Lin"].firstMatch.waitForExistence(timeout: 10))
 }
}
