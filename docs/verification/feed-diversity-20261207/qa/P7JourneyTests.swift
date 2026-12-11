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

 func testDiverseFeedAndPlayback() {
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
   let homeText = code == "en" ? "A tiny win:" : "ชัยชนะเล็ก ๆ วันนี้"
   let circleText = code == "en" ? "A slow morning" : "เช้าที่ค่อยเป็นค่อยไป"
   let home = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", homeText)).firstMatch
   XCTAssertTrue(home.waitForExistence(timeout: 15))
   XCTAssertFalse(app.buttons.matching(NSPredicate(format: "label CONTAINS %@", circleText)).firstMatch.exists)
   capture(code + "-home-media-covers")
   tap(app.switches[labels[code]!["feed.following"]!].firstMatch)
   XCTAssertTrue(app.staticTexts[labels[code]!["moment.followingEmpty"]!].waitForExistence(timeout: 10))
   tap(app.switches[labels[code]!["feed.forYou"]!].firstMatch)
   tap(control("tab.plaza"))
   let circle = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", circleText)).firstMatch
   XCTAssertTrue(circle.waitForExistence(timeout: 15))
   XCTAssertFalse(app.buttons.matching(NSPredicate(format: "label CONTAINS %@", homeText)).firstMatch.exists)
   capture(code + "-circle-distinct-feed")
   let play = control("voice.play")
   XCTAssertTrue(play.waitForExistence(timeout: 10))
   for _ in 0..<8 {
    let frame = play.frame
    if play.isHittable && frame.minY > 80 && frame.maxY < app.frame.height - 100 { break }
    app.swipeUp()
   }
   tap(play)
   let pause = control("voice.pausePlayback")
   XCTAssertTrue(pause.waitForExistence(timeout: 10))
   capture(code + "-real-voice-playing")
   tap(pause)
   XCTAssertTrue(play.waitForExistence(timeout: 10))
   capture(code + "-voice-paused")
   app.terminate()
   app.launch()
   XCTAssertTrue(control("tab.home").waitForExistence(timeout: 20))
   XCTAssertTrue(circle.waitForExistence(timeout: 15))
   XCTAssertFalse(control("voice.pausePlayback").exists)
   capture(code + "-cold-circle-restored")
  }
  tap(control("tab.me"))
  tap(control("settings"))
  tap(app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", "English")).firstMatch)
 }
 func testHomeDemoPhotoAndDetail() {
  app.launch()
  XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout: 20))
  for _ in 0..<6 {
   if control("tab.home").waitForExistence(timeout: 3) { break }
   tap(control("back"))
  }
  tap(control("tab.home"))
  tap(app.switches[labels["en"]!["feed.forYou"]!].firstMatch)
  let target = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Rain on the window")).firstMatch
  XCTAssertTrue(target.waitForExistence(timeout: 15))
  let y = target.frame.minY + 85
  for _ in 0..<6 {
   let frame = target.frame
   if frame.minX >= 0 && frame.maxX < app.frame.width { break }
   app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: app.frame.width-30, dy: y)).press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: 30, dy: y)))
  }
  XCTAssertGreaterThanOrEqual(target.frame.minX, 0)
  XCTAssertLessThan(target.frame.maxX, app.frame.width)
  capture("home-local-photo-cover")
  tap(target)
  XCTAssertFalse(control("tab.home").exists)
  XCTAssertTrue(app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "Rain on the window")).firstMatch.waitForExistence(timeout: 15))
  capture("same-post-photo-detail")
  tap(control("back"))
  XCTAssertTrue(control("tab.home").waitForExistence(timeout: 15))
 }

}
