import Foundation
import ImageIO
import CoreGraphics
let url=URL(fileURLWithPath:CommandLine.arguments[1])
let source=CGImageSourceCreateWithURL(url as CFURL,nil)!
let image=CGImageSourceCreateImageAtIndex(source,0,nil)!
let w=image.width,h=image.height
var bytes=[UInt8](repeating:0,count:w*h*4)
let space=CGColorSpace(name:CGColorSpace.sRGB)!
let context=CGContext(data:&bytes,width:w,height:h,bitsPerComponent:8,bytesPerRow:w*4,space:space,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue|CGBitmapInfo.byteOrder32Big.rawValue)!
context.interpolationQuality = .none
context.draw(image,in:CGRect(x:0,y:0,width:w,height:h))
var values:[String:[String:Any]]=[:]
for (name,x,y) in [("card",100,300),("track",610,330),("thumb",650,330),("root",720,800)] {
 let i=(y*w+x)*4;values[name]=["x":x,"y":y,"rgba":Array(bytes[i..<i+4])]
}
let data=try JSONSerialization.data(withJSONObject:["source":"L5.png","width":w,"height":h,"space":"ImageIO to sRGB RGBA8","samples":values],options:[.prettyPrinted,.sortedKeys])
FileHandle.standardOutput.write(data + Data([0x0A]))
