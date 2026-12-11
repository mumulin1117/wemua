import AppKit
import WebKit
let app = NSApplication.shared
final class Renderer: NSObject, WKNavigationDelegate {
    var web: WKWebView!
    var finished = false
    let input: String; let output: String; let width: CGFloat; let height: CGFloat
    init(input: String, output: String, width: CGFloat, height: CGFloat) {
        self.input = input; self.output = output; self.width = width; self.height = height
        super.init()
        let configuration = WKWebViewConfiguration(); configuration.websiteDataStore = .nonPersistent(); configuration.defaultWebpagePreferences.allowsContentJavaScript = false
        web = WKWebView(frame: NSRect(x:0,y:0,width:width,height:height),configuration:configuration);web.navigationDelegate = self
        web.setValue(false,forKey:"drawsBackground")
        let svg = try! String(contentsOfFile:input,encoding:.utf8).replacingOccurrences(of:"<?xml version='1.0' encoding='utf-8'?>",with:"")
        web.loadHTMLString("<html><head><meta name='viewport' content='width=device-width,initial-scale=1'></head><body style='margin:0;background:transparent'>"+svg+"</body></html>",baseURL:URL(fileURLWithPath:input).deletingLastPathComponent())
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        DispatchQueue.main.asyncAfter(deadline:.now()+0.3) {
            let config = WKSnapshotConfiguration();config.rect = CGRect(x:0,y:0,width:self.width,height:self.height);config.snapshotWidth = NSNumber(value:Double(self.width*4))
            webView.takeSnapshot(with:config) { image,_ in
                if let data = image?.tiffRepresentation,let bitmap = NSBitmapImageRep(data:data),let png = bitmap.representation(using:.png,properties:[:]) { try! png.write(to:URL(fileURLWithPath:self.output)) }
                self.finished = true
            }
        }
    }
}
let args = CommandLine.arguments
let renderer = Renderer(input:args[1],output:args[2],width:Double(args[3])!,height:Double(args[4])!)
while !renderer.finished { RunLoop.current.run(until:Date(timeIntervalSinceNow:0.05)) }
