import Foundation
var exceptions:[String:String] = [:]
for value in UInt32(0)...0x10FFFF {
 guard let scalar = Unicode.Scalar(value) else {continue}
 let text = String(scalar), lower = text.lowercased(), folded = text.folding(options:.caseInsensitive,locale:Locale(identifier:"en_US_POSIX"))
 if lower != folded {exceptions[lower] = folded}
}
FileHandle.standardOutput.write(try JSONSerialization.data(withJSONObject:exceptions,options:[.prettyPrinted,.sortedKeys,.withoutEscapingSlashes]))
