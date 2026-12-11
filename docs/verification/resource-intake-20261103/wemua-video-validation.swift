import Foundation
import AppKit
import AVFoundation
let root=URL(fileURLWithPath:CommandLine.arguments[1]),out=URL(fileURLWithPath:CommandLine.arguments[2])
var records:[[String:Any]]=[],samples:[(String,CGImage)]=[]
for folder in ["表情资源","动画完成"] {
 for d in try FileManager.default.contentsOfDirectory(at:root.appendingPathComponent(folder),includingPropertiesForKeys:nil).filter({$0.hasDirectoryPath}).sorted(by:{$0.lastPathComponent.localizedStandardCompare($1.lastPathComponent) == .orderedAscending}) {
  let asset=AVURLAsset(url:d.appendingPathComponent("video.mp4")), track=try await asset.loadTracks(withMediaType:.video).first!
  let reader=try AVAssetReader(asset:asset), output=AVAssetReaderTrackOutput(track:track,outputSettings:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA]);reader.add(output)
  guard reader.startReading() else {throw reader.error!}
  var count=0;while let _=output.copyNextSampleBuffer(){count+=1}
  let formats=try await track.load(.formatDescriptions), cc=CMFormatDescriptionGetMediaSubType(formats[0]);let codec=String(bytes:[UInt8((cc>>24)&255),UInt8((cc>>16)&255),UInt8((cc>>8)&255),UInt8(cc&255)],encoding:.ascii) ?? "unknown"
  records.append(["path":folder+"/"+d.lastPathComponent,"decodedFrames":count,"readerCompleted":reader.status == .completed,"codec":codec])
  if folder=="动画完成" {
   let gen=AVAssetImageGenerator(asset:asset); gen.requestedTimeToleranceBefore = .zero; gen.requestedTimeToleranceAfter = .zero; let duration=try await asset.load(.duration).seconds
   for portion in [0.25,0.75,0.95] {
    let cg=try gen.copyCGImage(at:CMTime(seconds:duration*portion,preferredTimescale:600),actualTime:nil).cropping(to:CGRect(x:0,y:0,width:750,height:1334))!
    samples.append((d.lastPathComponent+" \(Int(portion*100))%",cg))
   }
  }
 }
}
let sheet=NSImage(size:NSSize(width:720,height:1280));sheet.lockFocus();NSColor.darkGray.setFill();NSRect(x:0,y:0,width:720,height:1280).fill()
for (i,s) in samples.enumerated(){let x=i%3*240,y=(3-i/3)*320;NSImage(cgImage:s.1,size:NSSize(width:750,height:1334)).draw(in:NSRect(x:x+35,y:y+25,width:170,height:290));(s.0 as NSString).draw(at:NSPoint(x:x+15,y:y+5),withAttributes:[.foregroundColor:NSColor.white,.font:NSFont.systemFont(ofSize:13)])};sheet.unlockFocus()
try NSBitmapImageRep(data:sheet.tiffRepresentation!)!.representation(using:.png,properties:[:])!.write(to:out.appendingPathComponent("completion-samples.png"))
try JSONSerialization.data(withJSONObject:records,options:[.prettyPrinted,.sortedKeys]).write(to:out.appendingPathComponent("video-decode.json")); print("Video validation: \(records.count) files")
