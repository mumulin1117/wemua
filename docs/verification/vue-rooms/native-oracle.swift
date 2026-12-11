import Foundation
struct CommunityText: Codable, Equatable {let en: String;let th: String}
enum HomeDirectory:String,Codable {case room,group}
enum WemuaMood:String,Codable {case sunny,cloudy,rainy,quiet}
struct RoomTopic: Codable, Equatable {
    let id: String
    let title: CommunityText
}
struct CommunityRoom: Codable, Equatable {
    let id: UUID
    let kind: HomeDirectory
    let title: CommunityText
    let summary: CommunityText
    let mood: WemuaMood
    let backgroundAsset: String
    let topicIDs: [String]
    let memberIDs: [UUID]
}
struct RoomDirectory: Codable, Equatable {
    var version = 1
    var topics: [RoomTopic]
    var rooms: [CommunityRoom]
}

enum MindDimension: String,CaseIterable {case listener="L",quiet="Q",sunny="S",pace="P"
 var tag: String {switch self {case .listener:"thoughtful_talk";case .quiet:"quiet_moments";case .sunny:"small_wins";case .pace:"at_your_pace"}}
}
enum MindTestError:Error {case unavailable}
struct MindRoomMetadata: Codable, Equatable {
    var version = 1
    var tagsByRoomID: [String: [String]]
    static let initial = MindRoomMetadata(tagsByRoomID: [
        WemuaStore.roomID(1).uuidString: ["small_wins"],
        WemuaStore.roomID(2).uuidString: ["quiet_moments"],
        WemuaStore.roomID(3).uuidString: ["quiet_moments", "at_your_pace"],
        WemuaStore.roomID(4).uuidString: ["thoughtful_talk"],
        WemuaStore.roomID(5).uuidString: ["small_wins"],
        WemuaStore.roomID(6).uuidString: ["thoughtful_talk", "quiet_moments"],
        WemuaStore.roomID(7).uuidString: ["at_your_pace"]
    ])
}
struct State {var roomDirectory:RoomDirectory?}
class WemuaStore {var state = State()
 func commit(_ value:State) throws {state=value}
 static func demoID(_ n:Int)->UUID {UUID(uuidString:String(format:"D2000000-0000-4000-8000-%012d",n))!}
static func roomID(_ number: Int) -> UUID { UUID(uuidString:String(format:"D2B00000-0000-4000-8000-%012d",number))! }
func ensureRoomDirectoryInitialized() throws {
        guard state.roomDirectory == nil else {return}
        let topics = [
            RoomTopic(id:"small_steps",title:CommunityText(en:"Small steps",th:"ก้าวเล็ก ๆ")),
            RoomTopic(id:"quiet_moments",title:CommunityText(en:"Quiet moments",th:"ช่วงเวลาเงียบสงบ")),
            RoomTopic(id:"small_wins",title:CommunityText(en:"Small wins",th:"ความสำเร็จเล็ก ๆ"))]
        let a = Self.demoID(1), b = Self.demoID(2), c = Self.demoID(3)
        func room(_ id: Int,_ kind: HomeDirectory,_ en: String,_ th: String,_ description: String,_ thaiDescription: String,_ mood: WemuaMood,_ background: String,_ tags: [String],_ members: [UUID]) -> CommunityRoom {
            CommunityRoom(id:Self.roomID(id),kind:kind,title:CommunityText(en:en,th:th),summary:CommunityText(en:description,th:thaiDescription),mood:mood,backgroundAsset:background,topicIDs:tags,memberIDs:members)
        }
        let rooms = [
            room(1,.room,"A Little Bit of Sunshine","แสงแดดอุ่น ๆ เล็กน้อย","Share a bright moment from your day.","แบ่งปันช่วงเวลาสดใสในวันนี้",.sunny,"RoomPurple",["small_wins"],[a,b]),
            room(2,.room,"When the Sky Feels Blue","เมื่อท้องฟ้าหม่นเศร้า","A gentle space for cloudy thoughts.","พื้นที่อ่อนโยนสำหรับความคิดที่หม่นหมอง",.rainy,"RoomBreeze",["quiet_moments"],[a,c]),
            room(3,.room,"A Sky Full of Little Dreams","ท้องฟ้าที่เต็มไปด้วยความฝันเล็ก ๆ","A quiet moment for hopes and dreams.","ช่วงเวลาเงียบสงบสำหรับความหวังและความฝัน",.quiet,"RoomDream",["quiet_moments"],[b,c]),
            room(4,.room,"A Place to Share Your Clouds","พื้นที่แบ่งปันเมฆในใจ","Find a little understanding together.","มาร่วมแบ่งปันความเข้าใจเล็ก ๆ ไปด้วยกัน",.cloudy,"RoomStars",["quiet_moments"],[a,b,c]),
            room(5,.group,"The good bits","เรื่องราวดี ๆ","A small win, a kind gesture, a little reason to smile.","ความสำเร็จเล็ก ๆ น้ำใจดี ๆ และเหตุผลเล็กน้อยให้ยิ้มได้",.sunny,"GroupPurple",["small_wins"],[a,b]),
            room(6,.group,"After-hours thoughts","ความคิดหลังเลิกงาน","A quiet corner for busy minds and late-night conversations.","มุมสงบสำหรับใจที่ยุ่งวุ่นวายและบทสนทนายามค่ำคืน",.rainy,"GroupBreeze",["quiet_moments"],[a,c]),
            room(7,.group,"Small steps club","ชมรมก้าวเล็ก ๆ","For days when the little things feel like big things.","สำหรับวันที่เรื่องเล็กน้อยกลับดูเป็นเรื่องใหญ่ ค่อย ๆ ก้าวไปด้วยกัน",.cloudy,"GroupStars",["small_steps"],[a,b,c])]
        var next = state;next.roomDirectory = RoomDirectory(topics:topics,rooms:rooms);try commit(next)
    }
static func normalizedRoomQuery(_ value: String) -> String {
        value.split(whereSeparator:\.isWhitespace).joined(separator:" ").folding(options:.caseInsensitive,locale:Locale(identifier:"en_US_POSIX"))
    }
static func searchRooms(_ query: String, in directory: RoomDirectory) -> [CommunityRoom] {
        let query = normalizedRoomQuery(query);guard !query.isEmpty else{return []}
        let matchingTopics = Set(directory.topics.filter { normalizedRoomQuery($0.title.en).contains(query) || normalizedRoomQuery($0.title.th).contains(query) }.map(\.id))
        return directory.rooms.filter { room in
            [room.title.en,room.title.th,room.summary.en,room.summary.th].contains { normalizedRoomQuery($0).contains(query) } || !matchingTopics.isDisjoint(with:room.topicIDs)
        }
    }
static func recommendedRooms(for dimension: MindDimension, directory: RoomDirectory, metadata: MindRoomMetadata, interestIDs: [String]) throws -> [CommunityRoom] {
        guard metadata.version == 1 else {throw MindTestError.unavailable}
        let interests = Set(interestIDs)
        return directory.rooms.filter {metadata.tagsByRoomID[$0.id.uuidString]?.contains(dimension.tag) == true}.sorted {
            let left = interests.intersection($0.topicIDs).count, right = interests.intersection($1.topicIDs).count
            return left == right ? $0.id.uuidString < $1.id.uuidString : left > right
        }
    }
}

let store = WemuaStore();try store.ensureRoomDirectoryInitialized()
let directory=store.state.roomDirectory!
let queries = try JSONDecoder().decode([String].self,from:Data(#"["  SMALL   STEPS CLUB \n", "\u0e01\u0e49\u0e32\u0e27\u0e40\u0e25\u0e47\u0e01", "Quiet moments", "\u0e0a\u0e48\u0e27\u0e07\u0e40\u0e27\u0e25\u0e32\u0e40\u0e07\u0e35\u0e22\u0e1a\u0e2a\u0e07\u0e1a", "kind gesture", " \n ", "wemua@gmail.com", "Soft Cloud", "\u0e44\u0e21\u0e48\u0e15\u0e23\u0e07\u0e01\u0e31\u0e1a\u0e2b\u0e49\u0e2d\u0e07\u0e43\u0e14", "This week felt like", "thoughtful_talk", "at_your_pace", "SUNSHINE", "small\u00a0steps", "quiet\u0085moments", "\ufeffsmall steps", "A Sky Full of Little Dreams"]"#.utf8))
let searches:[[String:Any]]=queries.map { ["query":$0,"normalized":WemuaStore.normalizedRoomQuery($0),"ids":WemuaStore.searchRooms($0,in:directory).map {$0.id.uuidString}] }
var recommendations:[[String:Any]]=[]
for dimension in MindDimension.allCases {for interests in [[],["quiet_moments"],["small_wins","small_steps"],["quiet_moments","quiet_moments"]] {
 recommendations.append(["dimension":dimension.rawValue,"interests":interests,"ids":try WemuaStore.recommendedRooms(for:dimension,directory:directory,metadata:.initial,interestIDs:interests).map {$0.id.uuidString}])
}}
let encodedDirectory=try JSONSerialization.jsonObject(with:JSONEncoder().encode(directory))
let encodedMetadata=try JSONSerialization.jsonObject(with:JSONEncoder().encode(MindRoomMetadata.initial))
let output:[String:Any] = ["source":"Executed unmodified extracted Swift search and recommendation functions before migration","directory":encodedDirectory,"metadata":encodedMetadata,"searches":searches,"recommendations":recommendations]
FileHandle.standardOutput.write(try JSONSerialization.data(withJSONObject:output,options:[.prettyPrinted,.sortedKeys]))
