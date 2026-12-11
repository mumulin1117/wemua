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

 func toTop(_ title: String) {
  let heading = app.staticTexts[title].firstMatch
  for _ in 0..<12 {
   if heading.exists && heading.isHittable && heading.frame.minY >= 0 && heading.frame.maxY < 180 { return }
   app.swipeDown()
  }
  XCTAssertTrue(heading.isHittable)
 }
 func pull() {
  app.coordinate(withNormalizedOffset:CGVector(dx:0.55,dy:0.16)).press(forDuration:0.05,thenDragTo:app.coordinate(withNormalizedOffset:CGVector(dx:0.55,dy:0.66)))
 }
 func testListsAndProfileChat() {
  app.launch()
  XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout:20))
  for _ in 0..<6 {
   if control("tab.home").waitForExistence(timeout:3) { break }
   tap(control("back"))
  }
  for code in ["en","th"] {
   tap(control("tab.me"));tap(control("settings"))
   tap(app.switches.matching(NSPredicate(format:"label BEGINSWITH %@",code == "en" ? "English" : "ไทย")).firstMatch)
   language=code;tap(control("back"));tap(control("tab.plaza"))
   toTop(labels[code]!["plaza.heading"]!)
   // 该夹具的两条本人动态没有关注按钮，16 条广场演示动态可关注。
   let firstFollowCount = app.buttons.matching(identifier:labels[code]!["moment.follow"]!).count
   XCTAssertTrue((1...8).contains(firstFollowCount))
   capture(code+"-circle-first-eight")
   let ended=app.staticTexts[labels[code]!["list.noMore"]!].firstMatch
   for _ in 0..<16 { if ended.exists { break };app.swipeUp() }
   XCTAssertTrue(ended.waitForExistence(timeout:15))
   XCTAssertEqual(app.buttons.matching(identifier:labels[code]!["moment.follow"]!).count,16)
   for _ in 0..<10 { if ended.isHittable && ended.frame.maxY < app.frame.height-80 { break };app.swipeUp() }
   capture(code+"-circle-loaded-all")
   toTop(labels[code]!["plaza.heading"]!);pull()
   XCTAssertEqual(XCTWaiter.wait(for:[XCTNSPredicateExpectation(predicate:NSPredicate { [self] _,_ in app.buttons.matching(identifier:labels[code]!["moment.follow"]!).count == firstFollowCount },object:nil)],timeout:15),.completed)
   capture(code+"-circle-pull-refresh-eight")
   let author=app.buttons["Mira Lin"].firstMatch
   XCTAssertTrue(author.waitForExistence(timeout:15))
   for _ in 0..<12 {
    if author.isHittable && author.frame.minY > 80 && author.frame.maxY < app.frame.height-110 { break }
    app.swipeUp()
   }
   tap(author);tap(control("profile.public.chat"))
   XCTAssertTrue(app.staticTexts[labels[code]!["profile.public.mutualTitle"]!].waitForExistence(timeout:15))
   XCTAssertTrue(app.staticTexts[labels[code]!["profile.public.mutualChatDetail"]!].exists)
   capture(code+"-chat-mutual-required")
   tap(control("profile.public.gotIt"));tap(control("back"))
   tap(control("tab.messages"));toTop(labels[code]!["messages.heading"]!);pull()
   XCTAssertTrue(app.staticTexts[labels[code]!["messages.heading"]!].firstMatch.waitForExistence(timeout:15))
   XCTAssertFalse(control("list.refresh").exists)
   capture(code+"-messages-pull-refresh")
  }
  tap(control("tab.me"));tap(control("settings"))
  tap(app.switches.matching(NSPredicate(format:"label BEGINSWITH %@","English")).firstMatch)
 }
}
