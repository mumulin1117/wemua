import XCTest

final class P7JourneyTests: XCTestCase {
 let app = XCUIApplication(bundleIdentifier: "com.lisBuatoia.WemuaFriendsV2QA")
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
  element.tap()
 }

 func capture(_ name: String) {
  let shot = XCTAttachment(screenshot: app.screenshot())
  shot.name = name
  shot.lifetime = .keepAlways
  add(shot)
 }



 func buttonContaining(_ text: String) -> XCUIElement {
  app.buttons.matching(NSPredicate(format:"label CONTAINS %@",text)).firstMatch
 }
 func testFriends() {
  app.launch()
  XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout:20))
  if app.buttons[labels["th"]!["back"]!].exists || app.buttons[labels["th"]!["tab.home"]!].exists { language="th" }
  if control("agree").waitForExistence(timeout:3) { tap(control("agree")) }
  if control("existing").waitForExistence(timeout:3) {
   tap(control("existing"))
   let email=app.textFields.firstMatch, password=app.secureTextFields.firstMatch
   tap(email);email.typeText(labels["en"]!["qa.email"]!)
   tap(password);password.typeText(labels["en"]!["qa.password"]!)
   tap(control("login"))
  }
  for _ in 0..<4 {
   if control("tab.home").waitForExistence(timeout:3) { break }
   tap(control("back"))
  }
  tap(control("tab.me"))
  if app.frame.width > 400 {
   tap(control("settings"));tap(app.switches.matching(NSPredicate(format:"label BEGINSWITH %@","ไทย")).firstMatch)
   language="th";tap(control("back"))
  }
  let tr=labels[language]!
  let sunny="Tao Beats", night="June Park"
  let sunnyUnfollow=app.buttons[tr["profile.public.unfollow"]!.replacingOccurrences(of:"%@",with:sunny)].firstMatch
  let sunnyFollow=app.buttons[tr["profile.public.follow"]!.replacingOccurrences(of:"%@",with:sunny)].firstMatch
  for key in ["profile.following","profile.followers","profile.stat.friends"] {
   tap(app.buttons["2 " + tr[key]!].firstMatch)
   XCTAssertTrue(sunnyUnfollow.waitForExistence(timeout:12))
   XCTAssertTrue(app.buttons[tr["profile.public.unfollow"]!.replacingOccurrences(of:"%@",with:night)].exists)
   capture(language+"-"+key)
   if key == "profile.followers" {
    tap(sunnyUnfollow)
    XCTAssertTrue(sunnyFollow.waitForExistence(timeout:12))
    app.terminate();app.launch()
    XCTAssertTrue(sunnyFollow.waitForExistence(timeout:15))
    tap(sunnyFollow);XCTAssertTrue(sunnyUnfollow.waitForExistence(timeout:12))
    tap(app.buttons.matching(NSPredicate(format:"label BEGINSWITH %@",sunny)).firstMatch)
    tap(control("profile.public.chat"))
    XCTAssertTrue(app.staticTexts[tr["qa.message1"]!].waitForExistence(timeout:12))
    tap(control("back"));tap(control("back"))
    XCTAssertTrue(sunnyUnfollow.waitForExistence(timeout:12))
   }
   tap(control("back"))
  }
  tap(control("tab.messages"))
  for (index, name) in [sunny,night].enumerated() {
   let conversation=buttonContaining(name)
   XCTAssertTrue(conversation.waitForExistence(timeout:12))
   if index==0 { capture(language+"-inbox") }
   tap(conversation)
   XCTAssertTrue(app.staticTexts[tr[index==0 ? "qa.message1" : "qa.message2"]!].waitForExistence(timeout:12))
   capture(language+"-message-"+String(index));tap(control("back"))
  }
  if language == "th" {
   tap(control("tab.me"));tap(control("settings"))
   tap(app.switches.matching(NSPredicate(format:"label BEGINSWITH %@","English")).firstMatch)
  }
 }
}
