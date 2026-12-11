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

 func unblockSunny() {
  tap(control("tab.me"))
  tap(control("settings"))
  tap(control("settings.blocked"))
  let buttonName = labels[language]!["safety.unblock.person"]!.replacingOccurrences(of: "%s", with: "Tao Beats")
  tap(app.buttons[buttonName].firstMatch)
  tap(control("safety.unblock"))
  tap(control("back"))
  tap(control("back"))
  tap(control("tab.messages"))
 }

 func testInboxFilteringAndUnblockRestoresHistory() {
  app.launch()
  if control("agree").waitForExistence(timeout: 3) { tap(control("agree")) }
  if control("existing").waitForExistence(timeout: 4) {
   tap(control("existing"))
   let email = app.textFields.firstMatch
   let password = app.secureTextFields.firstMatch
   tap(email)
   email.typeText(labels["en"]!["qa.email"]!)
   tap(password)
   password.typeText(labels["en"]!["qa.password"]!)
   tap(control("login"))
  }
  if app.buttons[labels["th"]!["tab.me"]!].exists { language = "th" }
  if app.frame.width > 400 && language == "en" {
   tap(control("tab.me"))
   tap(control("settings"))
   tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", "ไทย")).firstMatch)
   language = "th"
   tap(control("back"))
  }

  tap(control("tab.messages"))
  let target = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Tao Beats")).firstMatch
  let other = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "June Park")).firstMatch
  XCTAssertTrue(other.waitForExistence(timeout: 10))
  if !target.exists { unblockSunny() }
  XCTAssertTrue(target.waitForExistence(timeout: 10))
  capture(language + "-before")
  tap(target)
  tap(control("moment.more"))
  tap(control("safety.block"))
  capture(language + "-confirm")
  tap(control("safety.block"))
  XCTAssertTrue(other.waitForExistence(timeout: 10))
  XCTAssertFalse(target.exists)
  capture(language + "-returned")
  app.terminate()
  app.launch()
  tap(control("tab.messages"))
  XCTAssertTrue(other.waitForExistence(timeout: 10))
  XCTAssertFalse(target.exists)
  capture(language + "-restart")
  unblockSunny()
  XCTAssertTrue(target.waitForExistence(timeout: 10))
  XCTAssertTrue(other.exists)
 }
}
