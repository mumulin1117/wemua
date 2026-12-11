import XCTest
@testable import WemuanoneBed

@MainActor final class TestFriendImportTests: XCTestCase {
 func fixture() throws -> [String: Any] {
  let url = Bundle(for: Self.self).url(forResource: "legacy-seed", withExtension: "json")!
  var document = try JSONSerialization.jsonObject(with: Data(contentsOf: url)) as! [String: Any]
  var accounts = document["accounts"] as! [[String: Any]]
  accounts[0]["salt"] = Data(repeating: 1, count: 16).base64EncodedString()
  accounts[0]["passwordHash"] = Data(repeating: 2, count: 32).base64EncodedString()
  document["accounts"] = accounts
  let account = accounts[0]
  document["session"] = ["userID": account["id"]!]
  document["wemuaEULAAccepted"] = true
  return document
 }
 func withStore(_ document: [String: Any], _ work: (NativeStore, URL) throws -> Void) throws {
  let root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
  try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
  defer { try? FileManager.default.removeItem(at: root) }
  try JSONSerialization.data(withJSONObject: document).write(to: root.appendingPathComponent("wemua-state-v1.json"))
  try work(NativeStore(directory: root), root)
 }
 let owner = "4C35A53B-6D21-49B6-ACAF-659F58327D88"
 let sunny = "D2000000-0000-4000-8000-000000000002"
 let night = "D2000000-0000-4000-8000-000000000003"

 func importFriends(_ store: NativeStore) throws -> [String: Any] {
  var envelope = try store.execute("storage.read", params: [:])
  var document = envelope["document"] as! [String: Any]
  document["testFriendsInstalled"] = true
  envelope["document"] = document
  return try store.execute("storage.commit", params: envelope)["document"] as! [String: Any]
 }

 func testReusesThreadRetainsReplyAndSkipsBlockedPeer() throws {
  var document = try fixture()
  let cid = UUID().uuidString, mid = UUID().uuidString
  let old: [String: Any] = ["id": mid, "conversationID": cid, "createdAt": 100, "body": "Earlier saved text", "authorID": owner]
  document["directMessages"] = ["version": 1, "conversations": [["id": cid, "leftUserID": owner, "rightUserID": sunny, "createdAt": 90]], "messages": [old]]
  document["socialSafetyByAccount"] = [owner: ["blocks": [["userID": night, "createdAt": 60]], "reports": []]]
  try withStore(document) { store, root in
   let saved = try importFriends(store)
   let table = saved["directMessages"] as! [String: Any], messages = table["messages"] as! [[String: Any]]
   XCTAssertEqual((table["conversations"] as! [[String: Any]]).count, 1)
   XCTAssertEqual(messages.count, 2)
   XCTAssertTrue(messages.contains { ($0 as NSDictionary) == old as NSDictionary })
   let incoming = try XCTUnwrap(messages.first { $0["authorID"] as? String == sunny })
   XCTAssertEqual(incoming["conversationID"] as? String, cid)
   XCTAssertLessThan(incoming["createdAt"] as! Double, 100)
   let edges = (saved["community"] as! [String: Any])["follows"] as! [[String: String]]
   XCTAssertEqual(edges, [["userID":owner,"authorID":sunny], ["userID":sunny,"authorID":owner]])
   let again = try importFriends(NativeStore(directory:root))
   XCTAssertEqual(again["directMessages"] as! NSDictionary, table as NSDictionary)
  }
 }

 func testAtomicFailureThenExactlyTwoConversations() throws {
  try withStore(try fixture()) { _, root in
   let file = root.appendingPathComponent("wemua-state-v1.json")
   let before = try Data(contentsOf: file)
   var fail = true
   let store = try NativeStore(directory:root, write:{ data, url in
    if fail { throw CocoaError(.fileWriteNoPermission) }
    try data.write(to:url, options:.atomic)
   })
   XCTAssertThrowsError(try importFriends(store))
   XCTAssertEqual(try Data(contentsOf:file),before)
   fail = false
   let saved = try importFriends(store)
   let table = saved["directMessages"] as! [String: Any]
   XCTAssertEqual((table["conversations"] as! [[String:Any]]).count, 2)
   XCTAssertEqual((table["messages"] as! [[String:Any]]).count, 2)
   XCTAssertEqual(((saved["community"] as! [String:Any])["follows"] as! [[String:String]]).count, 4)
   let cold = try importFriends(NativeStore(directory:root))
   XCTAssertEqual(cold["directMessages"] as! NSDictionary, table as NSDictionary)
  }
 }

 func testOtherAccountAndSignedOutCannotImport() throws {
  for signedIn in [false,true] {
   var document = try fixture(), accounts = document["accounts"] as! [[String:Any]]
   if signedIn {
    let other = UUID().uuidString
    accounts[0]["id"] = other
    document["accounts"] = accounts
    document["session"] = ["userID":other]
   } else { document.removeValue(forKey:"session") }
   try withStore(document) { store, _ in
    let saved = try importFriends(store)
    XCTAssertNil(saved["testFriendsInstalled"])
    XCTAssertNil(saved["directMessages"])
    XCTAssertTrue(((saved["community"] as! [String:Any])["follows"] as! [[String:Any]]).isEmpty)
   }
  }
 }
}
