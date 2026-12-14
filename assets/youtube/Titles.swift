// Renders one native, direction-aware title and caption board per pair of shots.
import AppKit
import Foundation

struct Screen: Decodable {
    let title, subject, language, code, path: String
    let cues: [String]
    let vertical: Bool
}

let logo = NSImage(contentsOfFile: CommandLine.arguments[1])!
let jobs = try JSONDecoder().decode([Screen].self, from: FileHandle.standardInput.readDataToEndOfFile())
func color(_ rgb: Int) -> NSColor {
    NSColor(srgbRed: CGFloat((rgb >> 16) & 255)/255, green: CGFloat((rgb >> 8) & 255)/255, blue: CGFloat(rgb & 255)/255, alpha: 1)
}
let navy = color(0x0E1627), periwinkle = color(0xAFBFFF), pink = color(0xFF80AD)
let white = color(0xF9FAFF), gray = color(0xBDC9E0)
func board(_ v: Screen, _ beat: Int) throws {
    let vertical = v.vertical
    let w: CGFloat = vertical ? 1080 : 1440
    let h: CGFloat = vertical ? 1920 : 1080
    let fmt = NSBitmapImageRep(bitmapDataPlanes:nil, pixelsWide:Int(w), pixelsHigh:Int(h),
                      bitsPerSample:8, samplesPerPixel:4, hasAlpha:true, isPlanar:false,
                      colorSpaceName:.deviceRGB, bytesPerRow:0, bitsPerPixel:0)!
    NSGraphicsContext.saveGraphicsState()
    defer { NSGraphicsContext.restoreGraphicsState() }
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep:fmt)
    func rect(_ x:CGFloat, _ y:CGFloat, _ a:CGFloat, _ b:CGFloat) -> NSRect {
        NSRect(x:x, y:h-y-b, width:a, height:b)
    }
    func fill(_ frame:NSRect, _ ink:NSColor, radius:CGFloat=0) {
        ink.setFill()
        NSBezierPath(roundedRect:frame, xRadius:radius, yRadius:radius).fill()
    }
    let rtl = ["ar","he","fa"].contains(v.code)
    func label(_ text:String, _ box:NSRect, _ size:Int, _ weight:NSFont.Weight, _ ink:NSColor,
               _ align:NSTextAlignment = .center, localized:Bool=false, minSize:Int=18) {
        let style = NSMutableParagraphStyle()
        style.alignment = align
        style.baseWritingDirection = localized && rtl ? .rightToLeft : .leftToRight
        style.lineBreakMode = .byWordWrapping
        style.lineSpacing = 2
        if #available(macOS 11.0, *) { style.lineBreakStrategy = [.pushOut] }
        let opts: NSString.DrawingOptions = [.usesLineFragmentOrigin,.usesFontLeading]
        for points in stride(from:size,through:minSize,by:-1) {
            let font = NSFont.systemFont(ofSize:CGFloat(points),weight:weight)
            let a = NSAttributedString(string:text,attributes:[
                 .font:font,.paragraphStyle:style,.foregroundColor:ink,
                 NSAttributedString.Key(kCTLanguageAttributeName as String):localized ? v.code : "en"
            ])
            let measured = a.boundingRect(with:NSSize(width:box.width,height:4000),options:opts)
            if ceil(measured.height) > box.height-2 || measured.width > box.width + 1 { continue }
            var b = box
            b.size.height = ceil(measured.height)+2
            b.origin.y = floor(box.midY - b.height/2)
            a.draw(with:b,options:opts)
            return
        }
        fatalError("Title too long: \(v.code) \(v.path) \(text)")
    }
    fill(rect(0,0,w,h),navy)
    let brandY:CGFloat = vertical ? 130 : 22
    let x:CGFloat = vertical ? 64 : 42
    logo.draw(in:rect(x,brandY,70,70),from:.zero,operation:.sourceOver,fraction:1)
    label("WebBrain",rect(x+87,brandY-2,310,73),44,.bold,white,.left)
    let site = "webbrain.one"
    if vertical {
        label(site,rect(571,brandY+4,393,62),35,.medium,periwinkle,.right)
        label(v.title,rect(56,238,905,238),65,.bold,white,localized:true,minSize:30)
        label(v.cues[beat],rect(60,1184,870,334),57,.semibold,white,localized:true,minSize:34)
    } else {
        label(v.subject,rect(445,16,773,82),33,.semibold,periwinkle,.right,localized:true,minSize:23)
        fill(rect(1243,32,2,50),color(0x39445C))
        label(v.code.uppercased(),rect(1264,17,130,80),30,.semibold,gray)
        label(v.cues[beat],rect(45,901,1350,145),44,.semibold,white,localized:true,minSize:29)
    }
    let gap:CGFloat = 9
    let length:CGFloat = vertical ? 836 : 1320
    let step = (length - gap*3)/4
    for i in 0..<4 {
        let start:CGFloat = vertical ? 78 : 60
        let y:CGFloat = vertical ? 1137 : 1056
        fill(rect(start+CGFloat(i)*(step+gap),y,step,6),i == beat ? pink : (i < beat ? periwinkle : color(0x35425D)),radius:3)
    }
    let out = URL(fileURLWithPath:v.path + "-\(beat).png")
    try fmt.representation(using:.png,properties:[:])!.write(to:out,options:.atomic)
}
for j in jobs {
    for i in 0..<4 { try autoreleasepool { try board(j,i) } }
}
