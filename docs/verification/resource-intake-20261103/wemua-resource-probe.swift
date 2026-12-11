import Foundation
import AppKit
import AVFoundation
import ImageIO
let root=URL(fileURLWithPath:CommandLine.arguments[1])
let output=URL(fileURLWithPath:CommandLine.arguments[2]); try FileManager.default.createDirectory(at:output,withIntermediateDirectories:true)
var report:[[String:Any]]=[]
var samples:[(String,NSImage)]=[]
for folder in ["表情资源","动画完成"] {
 let dirs=try FileManager.default.contentsOfDirectory(at:root.appendingPathComponent(folder),includingPropertiesForKeys:nil).filter{$0.hasDirectoryPath}.sorted{$0.lastPathComponent.localizedStandardCompare($1.lastPathComponent) == .orderedAscending}
 for d in dirs {
  let asset=AVURLAsset(url:d.appendingPathComponent("video.mp4"))
  let tracks=try await asset.loadTracks(withMediaType:.video)
  guard let track=tracks.first else {continue}
  let size=try await track.load(.naturalSize), fps=try await track.load(.nominalFrameRate), range=try await track.load(.timeRange)
  let audios=try await asset.loadTracks(withMediaType:.audio)
  let duration=try await asset.load(.duration).seconds
  let config=try JSONSerialization.jsonObject(with:Data(contentsOf:d.appendingPathComponent("vapc.json"))) as! [String:Any]
  let info=config["info"] as! [String:Any]
  let gen=AVAssetImageGenerator(asset:asset); gen.requestedTimeToleranceBefore = .zero; gen.requestedTimeToleranceAfter = .zero; gen.appliesPreferredTrackTransform=true
  let cg=try gen.copyCGImage(at:CMTime(seconds:duration*0.5,preferredTimescale:600),actualTime:nil)
  let rgb=info["rgbFrame"] as! [Int], alpha=info["aFrame"] as! [Int]
  let color=cg.cropping(to:CGRect(x:rgb[0],y:rgb[1],width:rgb[2],height:rgb[3]))!
  let mask=cg.cropping(to:CGRect(x:alpha[0],y:alpha[1],width:alpha[2],height:alpha[3]))!
  let w=color.width,h=color.height
  var rgba=[UInt8](repeating:0,count:w*h*4); var gray=[UInt8](repeating:0,count:w*h)
  rgba.withUnsafeMutableBytes { ptr in
   let ctx=CGContext(data:ptr.baseAddress,width:w,height:h,bitsPerComponent:8,bytesPerRow:w*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
   ctx.draw(color,in:CGRect(x:0,y:0,width:w,height:h))
  }
  gray.withUnsafeMutableBytes {ptr in
   let ctx=CGContext(data:ptr.baseAddress,width:w,height:h,bitsPerComponent:8,bytesPerRow:w,space:CGColorSpaceCreateDeviceGray(),bitmapInfo:CGImageAlphaInfo.none.rawValue)!
   ctx.interpolationQuality = .high; ctx.draw(mask,in:CGRect(x:0,y:0,width:w,height:h))
  }
  for i in 0..<(w*h) {let a=Int(gray[i]); for c in 0..<3 {rgba[i*4+c]=UInt8(Int(rgba[i*4+c])*a/255)}; rgba[i*4+3]=UInt8(a)}
  let data=Data(rgba) as CFData
  let result=CGImage(width:w,height:h,bitsPerComponent:8,bitsPerPixel:32,bytesPerRow:w*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGBitmapInfo(rawValue:CGImageAlphaInfo.premultipliedLast.rawValue),provider:CGDataProvider(data:data)!,decode:nil,shouldInterpolate:true,intent:.defaultIntent)!
  samples.append((folder+"/"+d.lastPathComponent, NSImage(cgImage:result,size:NSSize(width:w,height:h))))
  report.append(["path":folder+"/"+d.lastPathComponent,"durationSeconds":duration,"videoWidth":Int(size.width),"videoHeight":Int(size.height),"nominalFPS":fps,"videoTrackSeconds":range.duration.seconds,"audioTracks":audios.count,"config":config,"midpointDecoded":true])
 }
}
let frames=try FileManager.default.contentsOfDirectory(at:root.appendingPathComponent("抽卡动画"),includingPropertiesForKeys:nil).filter{$0.pathExtension=="png"}.sorted{$0.lastPathComponent<$1.lastPathComponent}
for (i,f) in frames.enumerated(){
 let source=CGImageSourceCreateWithURL(f as CFURL,nil)!, cg=CGImageSourceCreateImageAtIndex(source,0,nil)!
 report.append(["path":"抽卡动画/"+f.lastPathComponent,"width":cg.width,"height":cg.height,"alphaInfo":cg.alphaInfo.rawValue,"decoded":true])
 if [0,15,30,45,60,75,89].contains(i){samples.append((f.lastPathComponent,NSImage(cgImage:cg,size:NSSize(width:cg.width,height:cg.height))))}
}
let cols=6, cellW=170,cellH=300,rows=(samples.count+cols-1)/cols
let sheet=NSImage(size:NSSize(width:cols*cellW,height:rows*cellH));sheet.lockFocus()
NSColor(calibratedWhite:0.12,alpha:1).setFill();NSRect(x:0,y:0,width:cols*cellW,height:rows*cellH).fill()
for (i,s) in samples.enumerated(){let x=(i%cols)*cellW,y=(rows-1-i/cols)*cellH
 s.1.draw(in:NSRect(x:x+5,y:y+25,width:160,height:270),from:.zero,operation:.sourceOver,fraction:1,respectFlipped:false,hints:nil)
 (s.0 as NSString).draw(in:NSRect(x:x+4,y:y+2,width:164,height:22),withAttributes:[.font:NSFont.systemFont(ofSize:11),.foregroundColor:NSColor.white])
}
sheet.unlockFocus()
let bitmap=NSBitmapImageRep(data:sheet.tiffRepresentation!)!
try bitmap.representation(using:.png,properties:[:])!.write(to:output.appendingPathComponent("contact-sheet.png"))
try JSONSerialization.data(withJSONObject:report,options:[.prettyPrinted,.sortedKeys]).write(to:output.appendingPathComponent("probe.json"))
print("Decoded \(frames.count) PNGs; inspected \(report.count-frames.count) videos; wrote contact-sheet.png, probe.json")
