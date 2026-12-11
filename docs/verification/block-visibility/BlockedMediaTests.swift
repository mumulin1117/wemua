import XCTest
import UIKit
@testable import WemuanoneBed

@MainActor final class BlockedMediaTests: XCTestCase {
    func testSavedPhotoAddressRespectsBothDirectionsOfBlocking() throws {
        let root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        let file = root.appendingPathComponent("wemua-state-v1.json")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: root) }

        let url = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "legacy-seed", withExtension: "json"))
        var document = try XCTUnwrap(JSONSerialization.jsonObject(with: Data(contentsOf: url)) as? [String: Any])
        var accounts = try XCTUnwrap(document["accounts"] as? [[String: Any]])
        let owner = try XCTUnwrap(accounts.first?["id"] as? String)
        accounts[0]["salt"] = Data(repeating: 1, count: 16).base64EncodedString()
        accounts[0]["passwordHash"] = Data(repeating: 2, count: 32).base64EncodedString()
        document["accounts"] = accounts
        document["session"] = ["userID": owner]
        document["wemuaEULAAccepted"] = true
        var community = try XCTUnwrap(document["community"] as? [String: Any])
        var posts = try XCTUnwrap(community["posts"] as? [[String: Any]])
        let author = try XCTUnwrap(posts[0]["authorID"] as? String)
        let files = NativeMediaFiles(root: root.appendingPathComponent("Media"))
        let bytes = UIGraphicsImageRenderer(size: CGSize(width: 8, height: 8)).jpegData(withCompressionQuality: 0.9) { context in
            UIColor.purple.setFill()
            context.fill(CGRect(x: 0, y: 0, width: 8, height: 8))
        }
        let photo = try files.store(EncodedPhoto(data: bytes, width: 8, height: 8), owner: author)
        posts[0]["photoMediaIDs"] = [photo.id]
        community["posts"] = posts
        document["community"] = community
        func save() throws {
            try JSONSerialization.data(withJSONObject: document).write(to: file, options: .atomic)
        }

        try save()
        let store = try NativeStore(directory: root)
        XCTAssertEqual(try store.readMedia(photo.id), bytes)
        for (blocker, blocked) in [(owner, author), (author, owner)] {
            document["socialSafetyByAccount"] = [blocker: ["blocks": [["userID": blocked, "createdAt": 100]], "reports": []]]
            try save()
            XCTAssertThrowsError(try store.readMediaResource(photo.id))
            // 同一文件在解除后能重新读取，验证屏蔽没有连带删除媒体。
            document["socialSafetyByAccount"] = [:]
            try save()
            XCTAssertEqual(try store.readMedia(photo.id), bytes)
        }
    }
}
