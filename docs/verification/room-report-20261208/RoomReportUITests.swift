import XCTest

final class P7JourneyTests: XCTestCase {
 let app = XCUIApplication(bundleIdentifier: "com.lisBuatoia.WemuaRoomReportQA")
 func tap(_ element: XCUIElement) {
  XCTAssertTrue(element.waitForExistence(timeout: 12))
  for _ in 0..<6 {
   if element.isHittable && element.frame.midY < app.frame.height-30 && element.frame.midY > 20 { break }
   if element.frame.midY < 20 { app.swipeDown() } else { app.swipeUp() }
  }
  XCTAssertTrue(element.isHittable)
  element.tap()
 }
 func capture(_ name: String) {
  let shot = XCTAttachment(screenshot: app.screenshot())
  shot.name = name
  shot.lifetime = .keepAlways
  add(shot)
 }
 func testReportRoom() throws {
  continueAfterFailure = false
  let url = Bundle(for: Self.self).url(forResource:"en",withExtension:"json")!
  let words = try JSONSerialization.jsonObject(with:Data(contentsOf:url)) as! [String:String]
  func button(_ key:String) -> XCUIElement { app.buttons[words[key]!].firstMatch }
  app.launch()
  XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout:20))
  if button("agree").waitForExistence(timeout:3) { tap(button("agree")) }
  if button("existing").waitForExistence(timeout:3) {
   tap(button("existing"))
   let email=app.textFields.firstMatch, password=app.secureTextFields.firstMatch
   tap(email);email.typeText(words["qa.email"]!)
   tap(password);password.typeText(words["qa.password"]!)
   tap(button("login"))
  }
  if !button("chat.more").exists {
   if !button("tab.home").waitForExistence(timeout:3) { tap(button("back")) }
   tap(button("tab.home"))
   let card=app.buttons.matching(NSPredicate(format:"label CONTAINS %@", "A Little Bit of Sunshine")).firstMatch
   for _ in 0..<7 {
    if card.exists && card.isHittable && card.frame.midY < app.frame.height-112 { break }
    app.swipeUp()
   }
   tap(card)
  }
  tap(button("chat.more"))
  XCTAssertTrue(app.staticTexts[words["safety.room.title"]!].waitForExistence(timeout:12))
  XCTAssertFalse(button("safety.block").exists)
  XCTAssertFalse(app.switches[words["safety.alsoBlock"]!].exists)
  XCTAssertFalse(button("safety.submit").isEnabled)
  let choice=app.descendants(matching:.any).matching(NSPredicate(format:"label == %@",words["safety.reason.room_spam"]!)).firstMatch
  tap(choice)
  capture("room-report-form")
  tap(button("safety.submit"))
  XCTAssertTrue(app.staticTexts[words["safety.received"]!].waitForExistence(timeout:12))
  capture("room-report-receipt")
  tap(button("ok"))
  XCTAssertTrue(button("chat.more").waitForExistence(timeout:12))
 }
}
