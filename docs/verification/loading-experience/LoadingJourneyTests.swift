import XCTest

final class P7JourneyTests: XCTestCase {
 let app = XCUIApplication(bundleIdentifier: "com.lisBuatoia.WemuaLoadingExperienceFinalQA")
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

 func testFirstVisitToEachTab() {
  app.launch()
  if app.buttons[labels["th"]!["tab.home"]!].waitForExistence(timeout: 2) { language = "th" }
  XCTAssertTrue(control("home.find").waitForExistence(timeout: 12))
  for round in 1...2 {
   for tab in ["plaza", "messages", "me", "home"] {
    control("tab." + tab).tap()
    // WKWebView 可能仍在提交导航；取点击后的中间帧，并另验最终可操作控件。
    Thread.sleep(forTimeInterval: 0.32)
    let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
    shot.name = [language, "round" + String(round), tab].joined(separator: "-")
    shot.lifetime = .keepAlways
    add(shot)
    let readyKey: String
    switch tab {
    case "messages":
     XCTAssertTrue(app.staticTexts[labels[language]!["messages.heading"]!].firstMatch.waitForExistence(timeout: 5))
     XCTAssertFalse(control("list.refresh").exists)
     continue
    case "me": readyKey = "settings"
    case "home": readyKey = "home.find"
    default: readyKey = "search.placeholder"
    }
    XCTAssertTrue(control(readyKey).waitForExistence(timeout: 5))
    XCTAssertTrue(control(readyKey).isEnabled)
   }
  }
 }

 func openMotionSettings(_ preferences:XCUIApplication) -> XCUIElement {
  preferences.launch()
  for _ in 0..<6 {
   if preferences.navigationBars["设置"].exists || preferences.navigationBars["Settings"].exists {break}
   let back=preferences.navigationBars.buttons.firstMatch
   if !back.exists {break};back.tap()
  }
  let accessibility=preferences.staticTexts.matching(NSPredicate(format:"label IN %@",["Accessibility","辅助功能"])).firstMatch
  for _ in 0..<6 {if accessibility.exists && accessibility.isHittable {break};preferences.swipeUp()}
  XCTAssertTrue(accessibility.exists);accessibility.tap()
  let motion=preferences.staticTexts.matching(NSPredicate(format:"label IN %@",["Motion","动态效果"])).firstMatch
  XCTAssertTrue(motion.waitForExistence(timeout:10));motion.tap()
  let reduce=preferences.switches.matching(NSPredicate(format:"label IN %@",["Reduce Motion","减弱动态效果"])).firstMatch
  XCTAssertTrue(reduce.waitForExistence(timeout:10))
  return reduce
 }

 func setMotion(_ preferences:XCUIApplication,_ control:XCUIElement,_ value:String){
  if control.value as? String != value {
   // 按系统开关实际坐标触摸并等待读回，不把发出点击当成恢复成功。
   let frame=control.frame
   preferences.coordinate(withNormalizedOffset:.zero).withOffset(CGVector(dx:frame.maxX-28,dy:frame.midY)).tap()
  }
  let settled=XCTNSPredicateExpectation(predicate:NSPredicate(format:"value == %@",value),object:control)
  XCTAssertEqual(XCTWaiter.wait(for:[settled],timeout:5),.completed)
  XCTAssertEqual(control.value as? String,value)
 }

 func testLoadingJourney() {
  let preferences = XCUIApplication(bundleIdentifier: "com.apple.Preferences")
  let reduce = openMotionSettings(preferences)
  let original = reduce.value as! String
  addTeardownBlock { [self] in
   setMotion(preferences, openMotionSettings(preferences), original)
   let image = XCTAttachment(screenshot: preferences.screenshot())
   image.name = "06-motion-restored"; image.lifetime = .keepAlways; add(image)
  }
  setMotion(preferences, reduce, "1")
  let image = XCTAttachment(screenshot: preferences.screenshot())
  image.name = "00-motion-enabled"; image.lifetime = .keepAlways; add(image)
  app.launch()
  if app.buttons[labels["th"]!["tab.me"]!].waitForExistence(timeout:2) { language = "th" }
  // 复跑时使用专用测试包的正常退出入口，保留上次注册进度与业务数据。
  if control("tab.me").waitForExistence(timeout:3) {
   tap(control("tab.me"))
   tap(control("settings"))
   tap(control("logout"))
   tap(app.buttons.matching(identifier:labels[language]!["logout"]!).allElementsBoundByIndex.last!)
  }
  if control("agree").waitForExistence(timeout:4) { tap(control("agree")) }
  if control("existing").waitForExistence(timeout:4) {
   tap(control("signin"))
   let email = app.textFields.firstMatch, password = app.secureTextFields.firstMatch
   tap(email)
   email.typeText("loading-journey@wemua.example")
   tap(password)
   password.typeText("qa-loading-12")
   tap(control("register.send"))
   XCTAssertTrue(app.staticTexts[labels[language]!["verify.nav"]!].waitForExistence(timeout:12))
   capture("01-registration-code")
   tap(control("back"))
   tap(control("back"))
   tap(control("existing"))
   tap(email)
   email.typeText(labels["en"]!["qa.email"]!)
   tap(password)
   password.typeText(labels["en"]!["qa.password"]!)
   tap(control("login"))
  }
  if control("tab.me").waitForExistence(timeout:5) && app.frame.width > 400 && language != "th" {
   tap(control("tab.me"))
   tap(control("settings"))
   tap(app.switches.matching(NSPredicate(format:"label BEGINSWITH %@", "ไทย")).firstMatch)
   language="th"
   tap(control("back"))
  }
  if app.buttons[labels["th"]!["tab.plaza"]!].exists { language="th" }
  tap(control("tab.plaza"))
  let heading = app.staticTexts[labels[language]!["plaza.heading"]!].firstMatch
  XCTAssertTrue(heading.waitForExistence(timeout: 10))
  heading.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.65)))
  XCTAssertFalse(control("list.refresh").exists)
  capture("02-"+language+"-circle")
  let photoBody = app.buttons["Found a little patch of sunlight today. Keeping this small moment here."].firstMatch
  for _ in 0..<14 {
   if photoBody.isHittable && photoBody.frame.midY < app.frame.height - 75 && photoBody.frame.midY > 30 { break }
   app.swipeUp()
  }
  tap(photoBody)
  XCTAssertTrue(app.textFields.firstMatch.waitForExistence(timeout:10))
  tap(control("moment.photo"))
  tap(control("close"))
  capture("03-"+language+"-detail")
  XCUIDevice.shared.press(.home)
  XCTAssertTrue(app.wait(for: .runningBackground, timeout: 10))
  app.activate()
  XCTAssertTrue(control("moment.photo").waitForExistence(timeout: 10))
  capture("warm-"+language+"-detail")
  app.terminate()
  app.launch()
  XCTAssertTrue(control("home.find").waitForExistence(timeout:15))
  XCTAssertFalse(control("moment.photo").exists)
  capture("cold-"+language+"-home")
  tap(control("tab.plaza"))
  XCTAssertTrue(control("search.placeholder").waitForExistence(timeout: 10))
  tap(control("tab.messages"))
  XCTAssertTrue(app.staticTexts[labels[language]!["messages.heading"]!].firstMatch.waitForExistence(timeout: 10))
  app.coordinate(withNormalizedOffset: CGVector(dx: 0.55, dy: 0.16)).press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.55, dy: 0.66)))
  XCTAssertFalse(control("list.refresh").exists)
  capture("04-"+language+"-messages")
 }

 func testCorrectPasswordAfterFailure() {
  app.launch()
  if app.buttons[labels["th"]!["tab.me"]!].waitForExistence(timeout:2) { language = "th" }
  if control("tab.me").waitForExistence(timeout:3) {
   tap(control("tab.me"))
   tap(control("settings"))
   tap(control("logout"))
   tap(app.buttons.matching(identifier:labels[language]!["logout"]!).allElementsBoundByIndex.last!)
  }
  tap(control("existing"))
  let email = app.textFields.firstMatch
  let password = app.secureTextFields.firstMatch
  tap(email)
  email.typeText(labels["en"]!["qa.email"]!)
  tap(password)
  password.typeText("incorrect-qa-password")
  tap(control("login"))
  XCTAssertTrue(app.staticTexts[labels[language]!["password.incorrect"]!].firstMatch.waitForExistence(timeout:4))
  capture("07-"+language+"-login-error")
  XCTAssertEqual(email.value as? String, labels["en"]!["qa.email"]!)
  // 清除刚输入的测试密码，检查同一张表单能够纠错并重试。
  tap(password)
  password.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count:"incorrect-qa-password".count))
  password.typeText(labels["en"]!["qa.password"]!)
  tap(control("login"))
  XCTAssertTrue(control("tab.home").waitForExistence(timeout:10))
  capture("08-"+language+"-login-recovered")
 }
}
