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

 func testHomeCardLayers() {
  app.launch()
  XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout: 20))
  for _ in 0..<6 {
   if control("tab.home").waitForExistence(timeout: 3) { break }
   tap(control("back"))
  }
  for code in ["en", "th"] {
   tap(control("tab.me"))
   tap(control("settings"))
   tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", code == "en" ? "English" : "ไทย")).firstMatch)
   language = code
   tap(control("back"))
   tap(control("tab.home"))
   tap(app.switches[labels[code]!["feed.forYou"]!].firstMatch)
   let caption = code == "en" ? "A tiny win:" : "ชัยชนะเล็ก ๆ วันนี้"
   let card = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", caption)).firstMatch
   XCTAssertTrue(card.waitForExistence(timeout: 15))
   let y = card.frame.minY + 80
   for _ in 0..<6 {
    if card.frame.minX >= 0 && card.frame.maxX < app.frame.width { break }
    app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: app.frame.width-30, dy:y)).press(forDuration:0.05, thenDragTo:app.coordinate(withNormalizedOffset:.zero).withOffset(CGVector(dx:30,dy:y)))
   }
   XCTAssertGreaterThanOrEqual(card.frame.minX, 0)
   XCTAssertLessThan(card.frame.maxX, app.frame.width)
   capture(code + "-home-layered-cards")
   tap(card)
   XCTAssertFalse(control("tab.home").exists)
   XCTAssertTrue(control("back").waitForExistence(timeout:15))
   capture(code + "-detail-unchanged")
   tap(control("back"))
   XCTAssertTrue(control("tab.home").waitForExistence(timeout:15))
   tap(app.switches[labels[code]!["feed.following"]!].firstMatch)
   XCTAssertTrue(app.staticTexts[labels[code]!["moment.followingEmpty"]!].waitForExistence(timeout:15))
   tap(app.switches[labels[code]!["feed.forYou"]!].firstMatch)
  }
  tap(control("tab.me"))
  tap(control("settings"))
  tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", "English")).firstMatch)
 }
}
