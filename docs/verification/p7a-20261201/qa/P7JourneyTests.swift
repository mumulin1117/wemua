import XCTest
import Vision
final class P7JourneyTests: XCTestCase {
 var app = XCUIApplication(bundleIdentifier: "com.lisBuatoia.WemuaP7Final20261201")
 var lang="en"
 var labels:[String:[String:String]] = [:]
 override func setUpWithError() throws {
  continueAfterFailure=false
  for language in ["en","th"] {
   let url=Bundle(for:Self.self).url(forResource:language,withExtension:"json")!
   labels[language]=try JSONSerialization.jsonObject(with:Data(contentsOf:url)) as? [String:String]
  }
 }
 override func tearDownWithError() throws { if app.state != .runningForeground {app.activate()}; print("P7_FINAL_AX\n"+app.debugDescription); capture("final-"+lang) }
 func text(_ key:String)->String { labels[lang]![key] ?? key }
 func button(_ key:String)->XCUIElement { app.buttons[text(key)].firstMatch }
 func tap(_ key:String) { tapElement(button(key)) }
 func tapElement(_ element:XCUIElement) {
  XCTAssertTrue(element.waitForExistence(timeout:15),"Missing control: \(element)")
  for _ in 0..<5 { if element.isHittable {break};if element.frame.minY < 20 {app.swipeDown()} else {app.swipeUp()} }
  XCTAssertTrue(element.isHittable,"Control not reachable: \(element)")
  XCTAssertEqual(XCTWaiter.wait(for:[XCTNSPredicateExpectation(predicate:NSPredicate(format:"enabled == true"),object:element)],timeout:10),.completed)
  let frame=element.frame
  app.coordinate(withNormalizedOffset:.zero).withOffset(CGVector(dx:frame.midX,dy:frame.midY)).tap()
 }
 func capture(_ name:String) { let shot=XCTAttachment(screenshot:app.screenshot());shot.name=name;shot.lifetime = .keepAlways;add(shot) }
 func fill(_ element:XCUIElement,_ value:String) {
  tapElement(element)
  if let old=element.value as? String,old != element.placeholderValue,!old.isEmpty { element.typeText(String(repeating:XCUIKeyboardKey.delete.rawValue,count:old.count)) }
  element.typeText(value)
 }
 func back(){tap("back")}
 func registrationJourney() {
  app.launch()
  XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout:20))
  if app.buttons[text("agree")].waitForExistence(timeout:3) {
   capture("01-first-eula")
   tap("privacy");capture("02-privacy-no-close");back()
   tap("cancel");capture("03-eula-cancel-welcome")
  }
  if app.buttons[text("register.send")].exists { back() }
  if app.buttons[text("signin")].exists {
   tap("signin")
   if button("agree").waitForExistence(timeout:2) {capture("04-register-eula-gate");tap("agree")}
  }
  if !app.textFields[text("profile.nickname")].exists {
  let email=app.textFields[text("email")].firstMatch
  XCTAssertTrue(email.waitForExistence(timeout:15))
  fill(email,"p7journey@qa.co")
  fill(app.secureTextFields.firstMatch,"Pass2026")
  capture("05-register-keyboard")
  tap("register.send")
  let code=app.textFields[text("verify.codeLabel")].firstMatch
  XCTAssertTrue(code.waitForExistence(timeout:15));fill(code,"987899");tap("verify.submit")
  capture("06-code-verified");tap("verified.profile")
  }
  fill(app.textFields[text("profile.nickname")].firstMatch,"P7 Cloud")
  let adult=app.switches[text("profile.declaration")].firstMatch
  if app.buttons["Done"].exists { tapElement(app.buttons["Done"].firstMatch) }
  XCTAssertTrue(adult.exists)
  for _ in 0..<4 {if adult.isHittable {break};app.swipeUp()}
  if (adult.value as? String) != "1" {
   let r=adult.frame
   app.coordinate(withNormalizedOffset:.zero).withOffset(CGVector(dx:r.minX+11,dy:r.minY+11)).tap()
  }
  XCTAssertEqual(adult.value as? String,"1")
  capture("07-profile");tapElement(app.buttons.matching(NSPredicate(format:"label == %@",text("next"))).firstMatch)
  XCTAssertTrue(app.staticTexts[text("mood.title")].waitForExistence(timeout:10))
  tapElement(app.switches.matching(NSPredicate(format:"label CONTAINS %@",text("mood.sunny"))).firstMatch)
  capture("08-weather");tap("mood.enter")
  XCTAssertTrue(button("tab.me").waitForExistence(timeout:20));capture("09-home")
  tap("tab.me");capture("10-me-real-data")
  tap("settings");capture("11-settings-en")
  print("P7_SETTINGS_AX\n"+app.debugDescription)
 }
 func test02EnglishThaiContinuity() {
  app.launch()
  if app.buttons[labels["th"]!["back"]!].exists || app.buttons[labels["th"]!["settings.notifications"]!].exists {lang="th"}
  if !app.staticTexts[text("settings")].exists {
   for _ in 0..<4 {if button("tab.me").exists {break};back()}
   tap("tab.me");tap("settings")
  }
  XCTAssertTrue(app.staticTexts[text("settings")].waitForExistence(timeout:15))
  for language in ["en","th"] {
   let target=app.switches.matching(NSPredicate(format:"label BEGINSWITH %@",language == "en" ? "English" : "ไทย")).firstMatch
   tapElement(target);lang=language
   XCTAssertTrue(app.staticTexts[text("settings")].waitForExistence(timeout:10))
   capture("12-settings-"+lang)
   app.terminate();app.launch()
   XCTAssertTrue(app.staticTexts[text("settings")].waitForExistence(timeout:15))
   capture("13-language-cold-"+lang)
   back();tap("tab.home")
   let weather=app.buttons.matching(NSPredicate(format:"label CONTAINS %@",text("weather.greeting").replacingOccurrences(of:"%@",with:"P7 Cloud"))).firstMatch
   tapElement(weather)
   XCTAssertTrue(button("weather.save").waitForExistence(timeout:10))
   tapElement(app.switches.matching(NSPredicate(format:"label CONTAINS %@",text("mood.cloudy"))).firstMatch)
   back();tapElement(weather)
   tapElement(app.switches.matching(NSPredicate(format:"label CONTAINS %@",text("mood.rainy"))).firstMatch)
   tap("weather.save");capture("14-weather-saved-"+lang)
   tap("search")
   let query=app.searchFields.firstMatch
   XCTAssertTrue(query.waitForExistence(timeout:15))
   fill(query,language == "en" ? "Sunshine" : "แสงแดด")
   capture("15-search-keyboard-"+lang)
   if app.buttons["Done"].exists {tapElement(app.buttons["Done"].firstMatch)}
   let room=app.buttons.matching(NSPredicate(format:"label CONTAINS %@",language == "en" ? "A Little Bit of Sunshine" : "แสงแดดอุ่น ๆ เล็กน้อย")).firstMatch
   tapElement(room)
   XCTAssertTrue(button("chat.send").waitForExistence(timeout:15))
   capture("16-room-"+lang)
   print("P7_ROOM_AX_"+lang+"\n"+app.debugDescription)
   back();tap("cancel");tap("tab.me");tap("settings")
  }
 }

 func detectLanguage(){
  if app.buttons[labels["th"]!["settings.notifications"]!].waitForExistence(timeout:3) || app.buttons[labels["th"]!["back"]!].exists || app.buttons[labels["th"]!["tab.me"]!].exists || app.buttons[labels["th"]!["existing"]!].exists {lang="th"}
 }
 func settingsRoot(){
  detectLanguage()
  if app.staticTexts[text("settings")].exists && button("settings.notifications").exists {return}
  if button("publish.continue").exists && button("cancel").exists {tap("cancel")}
  for _ in 0..<5 {
   if button("tab.me").exists {break}
   if button("publish.saveDraft").exists {tap("publish.saveDraft")} else {back()}
  }
  tap("tab.me");tap("settings")
  XCTAssertTrue(app.staticTexts[text("settings")].waitForExistence(timeout:15))
 }
 func selectLanguage(_ language:String){
  let target=app.switches.matching(NSPredicate(format:"label BEGINSWITH %@",language == "en" ? "English" : "ไทย")).firstMatch
  tapElement(target);lang=language
  XCTAssertTrue(app.staticTexts[text("settings")].waitForExistence(timeout:10))
 }
 func exactControl(_ key:String)->XCUIElement { app.descendants(matching:.any).matching(NSPredicate(format:"label == %@",text(key))).firstMatch }
 func test03MomentsPublishingAndChat(){
  app.launch();settingsRoot()
  for language in ["en","th"] {
   selectLanguage(language);back();tap("tab.plaza")
   tap("moment.open")
   let reply=app.textFields[text("moment.placeholder")].firstMatch
   XCTAssertTrue(reply.waitForExistence(timeout:15))
   tapElement(exactControl("moment.like"));tapElement(exactControl("moment.like"))
   fill(reply,"P7 "+lang+" reply");tap("moment.send")
   XCTAssertTrue(app.staticTexts["P7 "+lang+" reply"].waitForExistence(timeout:10))
   capture("17-reply-saved-"+lang)
   fill(reply,"P7 retained "+lang)
   if app.buttons["Done"].exists {tapElement(app.buttons["Done"].firstMatch)}
   app.terminate();app.launch()
   XCTAssertTrue(reply.waitForExistence(timeout:15));XCTAssertEqual(reply.value as? String,"P7 retained "+lang)
   capture("18-reply-draft-cold-"+lang);back()
   tap("compose")
   if button("publish.continue").waitForExistence(timeout:2) {tap("publish.continue")}
   let body=app.textViews[text("publish.placeholder")].firstMatch
   XCTAssertTrue(body.waitForExistence(timeout:15));fill(body,"P7 "+lang+" connected moment")
   if app.buttons["Done"].exists {tapElement(app.buttons["Done"].firstMatch)}
   tap("publish.chooseMood")
   tapElement(app.switches.matching(NSPredicate(format:"label CONTAINS %@",text("mood.rainy"))).firstMatch)
   tap("publish.submit")
   XCTAssertTrue(button("publish.viewMine").waitForExistence(timeout:15));capture("19-published-"+lang)
   tap("publish.viewMine")
   XCTAssertTrue(app.buttons["P7 "+lang+" connected moment"].firstMatch.waitForExistence(timeout:15))
   app.terminate();app.launch()
   XCTAssertTrue(app.buttons["P7 "+lang+" connected moment"].firstMatch.waitForExistence(timeout:15));capture("20-my-moment-cold-"+lang)
   back();tap("tab.home");tap("search")
   let query=app.searchFields.firstMatch
   XCTAssertTrue(query.waitForExistence(timeout:10));fill(query,language == "en" ? "Sunshine" : "แสงแดด")
   if app.buttons["Done"].exists {tapElement(app.buttons["Done"].firstMatch)}
   tapElement(app.buttons.matching(NSPredicate(format:"label CONTAINS %@",language == "en" ? "A Little Bit of Sunshine" : "แสงแดดอุ่น ๆ เล็กน้อย")).firstMatch)
   let message=app.textViews[text("chat.placeholder")].firstMatch
   XCTAssertTrue(message.waitForExistence(timeout:15));fill(message,"P7 "+lang+" room message");tap("chat.send")
   if button("chat.join.send").waitForExistence(timeout:2) {tap("chat.join.send")}
   XCTAssertTrue(app.staticTexts["P7 "+lang+" room message"].waitForExistence(timeout:15));capture("21-room-sent-"+lang)
   back();tap("cancel");tap("tab.messages")
   XCTAssertTrue(app.buttons.matching(NSPredicate(format:"label CONTAINS %@","P7 "+lang+" room message")).firstMatch.waitForExistence(timeout:15));capture("22-inbox-summary-"+lang)
   tap("tab.me");tap("settings")
  }
 }
 func test04MindSafetyAndCards(){
  app.launch();settingsRoot();selectLanguage("en");back();tap("tab.plaza")
  tapElement(app.buttons.matching(NSPredicate(format:"label CONTAINS %@","Mind")).firstMatch)
  let fresh=app.buttons.matching(NSPredicate(format:"label CONTAINS %@",text("mind.discover"))).firstMatch
  if fresh.exists {tapElement(fresh)} else {tapElement(app.buttons.matching(NSPredicate(format:"label CONTAINS %@",text("mind.viewResult"))).firstMatch)}
  if !button("mind.meet").exists {for index in 0..<4 {
   tapElement(app.switches.matching(NSPredicate(format:"label BEGINSWITH %@","A")).firstMatch)
   tap(index == 3 ? "mind.seeResult":"next")
  }}
  XCTAssertTrue(button("mind.meet").waitForExistence(timeout:15));capture("23-mind-result")
  tap("mind.meet");capture("24-recommendations")
  tapElement(app.buttons.matching(NSPredicate(format:"label CONTAINS %@"," members ")).firstMatch)
  XCTAssertTrue(button("chat.send").waitForExistence(timeout:15));back();back()
  XCTAssertTrue(button("mind.restart").waitForExistence(timeout:15));back()
  var visibleMore=app.buttons.matching(NSPredicate(format:"label == %@",text("moment.more"))).allElementsBoundByIndex.first(where:{$0.isHittable})
  for _ in 0..<5 {if visibleMore != nil {break};app.swipeUp();visibleMore=app.buttons.matching(NSPredicate(format:"label == %@",text("moment.more"))).allElementsBoundByIndex.first(where:{$0.isHittable})}
  XCTAssertNotNil(visibleMore);tapElement(visibleMore!);tap("safety.report")
  tapElement(exactControl("safety.reason.spam"));tapElement(exactControl("safety.alsoBlock"));tap("safety.submit")
  XCTAssertTrue(app.staticTexts[text("safety.received")].waitForExistence(timeout:15));capture("25-local-report-block");tap("ok")
  tap("tab.me");tap("settings");tap("settings.blocked")
  let unblock=app.buttons.matching(NSPredicate(format:"label BEGINSWITH %@","Unblock ")).firstMatch
  tapElement(unblock);tap("safety.unblock")
  XCTAssertTrue(app.staticTexts[text("safety.empty.title")].waitForExistence(timeout:15));capture("26-unblocked")
  back();back();tap("tab.plaza")
  tapElement(app.buttons.matching(NSPredicate(format:"label CONTAINS %@","Secrets")).firstMatch)
  tap("secrets.drawFree")
  let card=app.switches[text("secrets.cardNumber").replacingOccurrences(of:"%d",with:"1")].firstMatch
  XCTAssertTrue(card.waitForExistence(timeout:15));tapElement(card)
  capture("27-free-before-confirm");tap("secrets.confirmFree")
  if button("secrets.animation.skip").waitForExistence(timeout:2){tap("secrets.animation.skip")}
  XCTAssertTrue(button("secrets.viewCollection").waitForExistence(timeout:20));capture("28-free-result")
  tap("secrets.viewCollection");capture("29-collection")
  app.terminate();app.launch()
  XCTAssertTrue(exactControl("secrets.filter.all").waitForExistence(timeout:15));capture("30-collection-cold")
  back();tap("secrets.drawPaid")
  XCTAssertTrue(button("wallet.title").waitForExistence(timeout:10));capture("31-insufficient")
  tap("cancel");settingsRoot();selectLanguage("th");capture("32-settings-th-end")
 }

 func logOut(){tap("logout");tap("logout");XCTAssertTrue(button("existing").waitForExistence(timeout:15))}
 func login(_ email:String,_ password:String){
  tap("existing")
  fill(app.textFields[text("email")].firstMatch,email)
  fill(app.secureTextFields.firstMatch,password)
  tap("login")
 }
 func test05AccountsAndAuthReset(){
  app.launch();detectLanguage()
  if button("existing").waitForExistence(timeout:3) {login("p7journey@qa.co","Pass2026")}
  settingsRoot();selectLanguage("en");logOut()
  tap("existing")
  let email=app.textFields[text("email")].firstMatch
  fill(email,"p7journey@qa.co");fill(app.secureTextFields.firstMatch,"wrongpass");tap("login")
  assertCenteredToast("password.incorrect","33-login-error-center")
  back();tap("existing")
  XCTAssertEqual(email.value as? String,text("login.emailPlaceholder"))
  XCTAssertEqual(app.secureTextFields.firstMatch.value as? String,text("login.passwordPlaceholder"))
  fill(email,"wemua@gmail.com");fill(app.secureTextFields.firstMatch,"45674567");tap("login")
  XCTAssertTrue(button("tab.me").waitForExistence(timeout:15));tap("tab.me")
  XCTAssertTrue(app.buttons["Robin K."].waitForExistence(timeout:15));XCTAssertFalse(app.buttons["P7 Cloud"].exists);capture("34-seed-account-independent")
  tap("settings");logOut();login("p7journey@qa.co","Pass2026")
  XCTAssertTrue(button("tab.me").waitForExistence(timeout:15));tap("tab.me")
  XCTAssertTrue(app.buttons["P7 Cloud"].waitForExistence(timeout:15));capture("35-new-account-restored")
  tap("settings");tap("settings.delete");tap("deletion.confirm")
  fill(app.secureTextFields.firstMatch,"wrongpass")
  if app.buttons["Done"].exists {tapElement(app.buttons["Done"].firstMatch)}
  tap("deletion.title");assertCenteredToast("password.incorrect","36-delete-error-center")
  tap("cancel");back();selectLanguage("th")
  app.terminate();app.launch()
  XCTAssertTrue(app.staticTexts[text("settings")].waitForExistence(timeout:15));capture("37-account-language-cold")
 }
 func assertCenteredToast(_ key:String,_ name:String){
  let expected=text(key).filter{!$0.isWhitespace}.lowercased()
  for _ in 0..<4 {
   let shot=app.screenshot(),request=VNRecognizeTextRequest()
   request.recognitionLevel = .accurate;request.recognitionLanguages=["en-US"]
   do {
    try VNImageRequestHandler(cgImage:shot.image.cgImage!,options:[:]).perform([request])
    let matches=(request.results ?? []).filter{($0.topCandidates(1).first?.string ?? "").filter{!$0.isWhitespace}.lowercased().contains(expected)}
    if let line=matches.first {
     XCTAssertGreaterThan(line.boundingBox.midY,0.35);XCTAssertLessThan(line.boundingBox.midY,0.65)
     let evidence=XCTAttachment(screenshot:shot);evidence.name=name;evidence.lifetime = .keepAlways;add(evidence);return
    }
   } catch {XCTFail("Toast OCR failed: \(error)");return}
   RunLoop.current.run(until:Date(timeIntervalSinceNow:0.15))
  }
  capture(name+"-not-found");XCTFail("Centered toast text not visible: \(text(key))")
 }
 func test08SystemReduceMotion(){
  continueAfterFailure=true
  let preferences=XCUIApplication(bundleIdentifier:"com.apple.Preferences")
  preferences.launch()
  for _ in 0..<5 {
   if preferences.navigationBars["设置"].exists || preferences.navigationBars["Settings"].exists {break}
   let back=preferences.navigationBars.buttons.firstMatch
   if !back.exists {break};back.tap()
  }
  let accessibility=preferences.staticTexts.matching(NSPredicate(format:"label IN %@",["Accessibility","辅助功能"])).firstMatch
  for _ in 0..<6 {if accessibility.exists&&accessibility.isHittable {break};preferences.swipeUp()}
  guard accessibility.exists else {XCTFail("Accessibility settings unavailable");return};accessibility.tap()
  let motion=preferences.staticTexts.matching(NSPredicate(format:"label IN %@",["Motion","动态效果"])).firstMatch
  guard motion.waitForExistence(timeout:10) else {XCTFail("Motion settings unavailable");return};motion.tap()
  let reduce=preferences.switches.matching(NSPredicate(format:"label IN %@",["Reduce Motion","减弱动态效果"])).firstMatch
  guard reduce.waitForExistence(timeout:10) else {XCTFail("Reduce Motion unavailable");return}
  // 本轮首个失败批次在两台专用设备均从0切到1，收尾必须恢复该原始值。
  setMotion(preferences,reduce,"1")
  let on=XCTAttachment(screenshot:preferences.screenshot());on.name="38-system-reduce-motion-on";on.lifetime = .keepAlways;add(on)
  defer {
   // 恢复前重新启动系统设置，重新取得开关的位置和状态。
   preferences.launch()
   _ = reduce.waitForExistence(timeout:10)
   print("P7_RESTORE_PREFERENCES_AX\n"+preferences.debugDescription)
   setMotion(preferences,reduce,"0")
   let off=XCTAttachment(screenshot:preferences.screenshot());off.name="40-system-reduce-motion-restored-off";off.lifetime = .keepAlways;add(off)
   app.activate()
  }
  app=XCUIApplication(bundleIdentifier:"com.lisBuatoia.WemuaP7Auth20261201");lang="en";app.activate()
  guard app.staticTexts[text("settings")].waitForExistence(timeout:15) else {XCTFail("Fresh QA Settings unavailable");return}
  back();tap("tab.home");tap("search")
  fill(app.searchFields.firstMatch,"Sunshine")
  if app.buttons["Done"].exists {tapElement(app.buttons["Done"].firstMatch)}
  capture("39-system-reduce-motion-search")
  tap("cancel");tap("tab.me");tap("settings")
 }
 func test01ConnectedJourney(){registrationJourney()}
 func test07FreshAuthentication(){
  app=XCUIApplication(bundleIdentifier:"com.lisBuatoia.WemuaP7Auth20261201")
  registrationJourney()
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
 func test09RestoreSystemMotion(){
  continueAfterFailure=true
  let preferences=XCUIApplication(bundleIdentifier:"com.apple.Preferences");preferences.launch()
  print("P7_PREFERENCES_AX\n"+preferences.debugDescription)
  let reduce=preferences.switches.matching(NSPredicate(format:"label IN %@",["Reduce Motion","减弱动态效果"])).firstMatch
  guard reduce.waitForExistence(timeout:10) else {XCTFail("Motion switch not at known QA source");return}
  setMotion(preferences,reduce,"0")
  let screenshot=XCTAttachment(screenshot:preferences.screenshot());screenshot.name="40-system-reduce-motion-restored-off";screenshot.lifetime = .keepAlways;add(screenshot)
  app.activate()
 }

 func test11CanonicalRoomVisual(){
  app=XCUIApplication(bundleIdentifier:"com.lisBuatoia.WemuaP7Auth20261201");lang="en";app.launch()
  XCTAssertTrue(app.staticTexts[text("settings")].waitForExistence(timeout:15))
  back();tap("tab.home");tap("search")
  fill(app.searchFields.firstMatch,"small steps")
  if app.buttons["Done"].exists {tapElement(app.buttons["Done"].firstMatch)}
  tapElement(app.staticTexts["Search rooms"].firstMatch)
  XCTAssertTrue(app.buttons.matching(NSPredicate(format:"label CONTAINS[cd] %@","small steps")).firstMatch.waitForExistence(timeout:15))
  capture("41-L45-results-canonical")
  tap("cancel");tap("tab.me");tap("settings")
 }

}
