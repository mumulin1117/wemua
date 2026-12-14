import Foundation
import CoreGraphics
import ImageIO
var rows=[[String:Any]]()
for name in CommandLine.arguments.dropFirst() {
    let url=URL(fileURLWithPath:name)
    guard let source=CGImageSourceCreateWithURL(url as CFURL,nil),let image=CGImageSourceCreateImageAtIndex(source,0,nil) else{fatalError("Decode failed")}
    let width=image.width,height=image.height
    var pixels=[UInt8](repeating:0,count:width*height*4)
    let result:[String:Any]=pixels.withUnsafeMutableBytes { bytes in
        let context=CGContext(data:bytes.baseAddress,width:width,height:height,bitsPerComponent:8,bytesPerRow:width*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
        context.draw(image,in:CGRect(x:0,y:0,width:width,height:height))
        let data=bytes.bindMemory(to:UInt8.self);var zero=0,partial=0,opaque=0,minimum=255,maximum=0
        for index in stride(from:3,to:data.count,by:4) {let a=Int(data[index]);minimum=min(minimum,a);maximum=max(maximum,a);if a==0{zero+=1}else if a==255{opaque+=1}else{partial+=1}}
        return ["file":url.lastPathComponent,"width":width,"height":height,"sourceAlphaInfo":image.alphaInfo.rawValue,"alphaExtrema":[minimum,maximum],"transparentPixels":zero,"partialAlphaPixels":partial,"opaquePixels":opaque]
    }
    rows.append(result)
}
let data=try JSONSerialization.data(withJSONObject:rows,options:[.prettyPrinted,.sortedKeys])
FileHandle.standardOutput.write(data + Data([0x0A]))
