import XCTest
@testable import WemuanoneBed

@MainActor final class FeedBoundaryTests: XCTestCase {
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
 func catalog() throws -> [[String: Any]] {
  let url = Bundle.main.url(forResource: "feed-demo-catalog", withExtension: "json", subdirectory: "H5")!
  return (try JSONSerialization.jsonObject(with: Data(contentsOf: url)) as! [String: Any])["posts"] as! [[String: Any]]
 }
 func withStore(_ document: [String: Any], _ work: (NativeStore, URL) throws -> Void) throws {
  let root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
  try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
  defer { try? FileManager.default.removeItem(at: root) }
  try JSONSerialization.data(withJSONObject: document).write(to: root.appendingPathComponent("wemua-state-v1.json"))
  try work(NativeStore(directory: root), root)
 }
 func append(_ posts: [[String: Any]], to store: NativeStore) throws {
  var envelope = try store.execute("storage.read", params: [:])
  var document = envelope["document"] as! [String: Any]
  var community = document["community"] as! [String: Any]
  let url = try XCTUnwrap(Bundle.main.url(forResource: "feed-demo-catalog", withExtension: "json", subdirectory: "H5"))
  let catalog = try XCTUnwrap(JSONSerialization.jsonObject(with: Data(contentsOf: url)) as? [String: Any])
  if community["feedAuthorsInstalled"] as? Bool != true {
   let authors = try XCTUnwrap(catalog["additionalAuthors"] as? [[String: Any]])
   community["authors"] = (community["authors"] as! [[String: Any]]) + authors
   community["feedAuthorsInstalled"] = true
  }
  community["posts"] = (community["posts"] as! [[String: Any]]) + posts
  document["community"] = community
  envelope["document"] = document
  _ = try store.execute("storage.commit", params: envelope)
 }
 func storedPosts(_ root: URL) throws -> [[String: Any]] {
  let data = try Data(contentsOf: root.appendingPathComponent("wemua-state-v1.json"))
  return (try JSONSerialization.jsonObject(with: data) as! [String: Any])["community"].flatMap { ($0 as? [String: Any])?["posts"] as? [[String: Any]] }!
 }
 func testExactCatalogOnceAndColdRead() throws {
  let document = try fixture(), additions = try catalog()
  let old = (document["community"] as! [String: Any])["posts"] as! [[String: Any]]
  try withStore(document) { store, root in
   try append(additions, to: store)
   try append(additions, to: store)
   let posts = try storedPosts(root)
   XCTAssertEqual(posts.count, old.count + additions.count)
   for post in old { XCTAssertTrue(posts.contains { ($0 as NSDictionary) == (post as NSDictionary) }) }
   for post in additions { XCTAssertEqual(posts.filter { ($0 as NSDictionary) == (post as NSDictionary) }.count, 1) }
   _ = try NativeStore(directory: root).execute("storage.read", params: [:])
   XCTAssertEqual(try storedPosts(root).count, posts.count)
  }
 }
 func testForgedForeignAndModifiedCatalogDenied() throws {
  let document = try fixture()
  var tampered = try catalog()[0]
  tampered["body"] = ["en": "Forged", "th": "ปลอม"]
  var foreign = tampered
  foreign["id"] = UUID().uuidString
  try withStore(document) { store, root in
   let before = try storedPosts(root)
   try append([tampered, foreign], to: store)
   XCTAssertEqual(try storedPosts(root) as NSArray, before as NSArray)
  }
 }
 func testExistingIDWins() throws {
  var document = try fixture(), community = document["community"] as! [String: Any]
  var collision = try catalog()[0]
  collision["body"] = ["en": "Existing saved text", "th": "ข้อความเดิม"]
  community["posts"] = (community["posts"] as! [[String: Any]]) + [collision]
  document["community"] = community
  try withStore(document) { store, root in
   try append(try catalog(), to: store)
   let matches = try storedPosts(root).filter { $0["id"] as? String == collision["id"] as? String }
   XCTAssertEqual(matches.count, 1)
   XCTAssertEqual(matches[0] as NSDictionary, collision as NSDictionary)
  }
 }
 func testFailedWriteKeepsOldRowsAndRetryAddsExactlyOnce() throws {
  let document = try fixture(), additions = try catalog()
  try withStore(document) { _, root in
   let before = try storedPosts(root)
   var fail = true
   let store = try NativeStore(directory: root, write: { data, file in
    if fail { throw CocoaError(.fileWriteNoPermission) }
    try data.write(to: file, options: .atomic)
   })
   XCTAssertThrowsError(try append(additions, to: store))
   XCTAssertEqual(try storedPosts(root) as NSArray, before as NSArray)
   fail = false
   try append(additions, to: store)
   try append(additions, to: store)
   XCTAssertEqual(try storedPosts(root).count, before.count + additions.count)
  }
 }
 func testMissingOrRealAuthorDenied() throws {
  for real in [false, true] {
   var document = try fixture(), community = document["community"] as! [String: Any]
   let additions = try catalog(), blocked = additions[0]["authorID"] as! String
   if real {
    var accounts = document["accounts"] as! [[String: Any]]
    var account = accounts[0]; account["id"] = blocked; account["email"] = "collision@example.com"
    accounts.append(account); document["accounts"] = accounts
   } else {
    community["authors"] = (community["authors"] as! [[String: Any]]).filter { $0["id"] as? String != blocked }
    document["community"] = community
   }
   try withStore(document) { store, root in
    try append(additions, to: store)
    let added = try storedPosts(root).filter { ($0["id"] as? String)?.hasPrefix("D7E00000") == true }
    XCTAssertFalse(added.contains { $0["authorID"] as? String == blocked })
    XCTAssertEqual(added.count, additions.filter { $0["authorID"] as? String != blocked }.count)
   }
  }
 }
}
