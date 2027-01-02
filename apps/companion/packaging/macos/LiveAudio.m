// Live Voice is loaded only by the foreground macOS Companion bundle.
// One voice-processing I/O graph supplies both the microphone and the exact
// speech playback reference for acoustic echo cancellation.
#import <Cocoa/Cocoa.h>
#import <AVFoundation/AVFoundation.h>
#import <os/lock.h>
#import <stdatomic.h>

#define ON_MAIN(code) dispatch_async(dispatch_get_main_queue(), ^{ code; })
enum { WBWaiting, WBReady, WBDenied, WBFailed, WBOverflow };
enum { WBPause = 1, WBResume, WBStop, WBEnd, WBQueue };

@interface WBLive : NSObject {
@public
    atomic_int status, action;
    os_unfair_lock lock;
    int16_t pcm[32000];
    int head, count;
}
@property AVAudioEngine *engine;
@property AVAudioPlayerNode *player;
@property AVSpeechSynthesizer *synth;
@property AVAudioFormat *playFormat;
@property NSUInteger generation;
@property NSPanel *card, *result;
@property NSTextField *counter;
@property NSMutableArray<NSButton *> *checks;
@property NSTextField *message, *detail;
@property NSButton *pause;
@property BOOL tr;
@end

static WBLive *active; // main thread only
@implementation WBLive
- (void)clicked:(NSButton *)sender {
    if (sender.tag == WBEnd || sender.tag == WBStop || sender.tag == WBPause) [self silence];
    if (sender.tag == WBEnd) {
        [self.engine stop];
        atomic_store(&action, WBEnd);
    } else if (atomic_load(&action) != WBEnd) {
        atomic_store(&action, (int)sender.tag);
    }
}
- (void)showCard {
    NSPanel *p = [[NSPanel alloc] initWithContentRect:NSMakeRect(0,0,392,141)
        styleMask:NSWindowStyleMaskNonactivatingPanel|NSWindowStyleMaskFullSizeContentView|NSWindowStyleMaskTitled
        backing:NSBackingStoreBuffered defer:NO];
    self.card = p;
    p.titleVisibility = NSWindowTitleHidden;
    p.titlebarAppearsTransparent = YES;
    p.floatingPanel = YES;
    p.hidesOnDeactivate = NO;
    p.movableByWindowBackground = YES;
    p.sharingType = NSWindowSharingNone;
    p.collectionBehavior = NSWindowCollectionBehaviorCanJoinAllSpaces|NSWindowCollectionBehaviorFullScreenAuxiliary;
    NSRect screen = NSScreen.mainScreen.visibleFrame;
    [p setFrameTopLeftPoint:NSMakePoint(NSMaxX(screen)-412, NSMaxY(screen)-18)];
    NSTextField *title = [NSTextField labelWithString:self.tr ? @"●  WebBrain   ·   Mikrofon açık" : @"●  WebBrain   ·   Live microphone"];
    title.textColor = NSColor.systemTealColor;
    title.font = [NSFont boldSystemFontOfSize:12];
    self.message = [NSTextField labelWithString:self.tr ? @"Dinliyorum…" : @"Listening…"];
    self.detail = [NSTextField labelWithString:@""];
    self.detail.textColor = NSColor.secondaryLabelColor;
    int y = 107;
    for (NSTextField *label in @[title, self.message, self.detail]) {
        label.lineBreakMode = NSLineBreakByTruncatingTail;
        label.frame = NSMakeRect(18,y,356,20);
        [p.contentView addSubview:label];
        y -= 24;
    }
    NSArray *names = self.tr ? @[@"Duraklat",@"Temizle",@"Sıra",@"Bitir"] : @[@"Pause",@"Clear",@"Queue",@"End"];
    int tags[] = {WBPause, WBStop, WBQueue, WBEnd};
    for (int i=0;i<4;i++) {
        NSButton *b = [NSButton buttonWithTitle:names[i] target:self action:@selector(clicked:)];
        b.tag = tags[i];
        b.frame = NSMakeRect(11+92*i,12,92,30);
        if (!i) self.pause = b;
        if (i == 3) b.contentTintColor = NSColor.systemRedColor;
        [p.contentView addSubview:b];
    }
    [p orderFrontRegardless];
}
- (void)toggleItem:(NSButton *)item {
    NSUInteger checked = 0;
    for (NSButton *button in self.checks) {
        if (button.state == NSControlStateValueOn) checked++;
    }
    self.counter.stringValue = [NSString stringWithFormat:@"%@   ·   %lu / %lu",
        self.tr ? @"Liste" : @"Checklist", (unsigned long)checked, (unsigned long)self.checks.count];
}

- (void)showResult:(NSData *)data {
    NSDictionary *card = [NSJSONSerialization JSONObjectWithData:data options:0 error:nil];
    NSArray *labels = card[@"labels"], *values = card[@"values"];
    BOOL chart = [card[@"chart"] boolValue];
    if (!labels.count || labels.count > 8 || (chart && values.count != labels.count)) return;
    [self.result orderOut:nil];
    CGFloat height = labels.count * 32 + 60;
    NSPanel *p = [[NSPanel alloc] initWithContentRect:NSMakeRect(0,0,392,height)
        styleMask:NSWindowStyleMaskNonactivatingPanel|NSWindowStyleMaskTitled|NSWindowStyleMaskClosable
        backing:NSBackingStoreBuffered defer:NO];
    self.result = p;
    p.releasedWhenClosed = NO;
    p.floatingPanel = YES;
    p.hidesOnDeactivate = NO;
    p.movableByWindowBackground = YES;
    p.sharingType = NSWindowSharingNone;
    p.title = @"WebBrain";
    p.collectionBehavior = NSWindowCollectionBehaviorCanJoinAllSpaces|NSWindowCollectionBehaviorFullScreenAuxiliary;
    NSRect screen = NSScreen.mainScreen.visibleFrame;
    [p setFrameTopLeftPoint:NSMakePoint(NSMaxX(screen)-412,NSMaxY(screen)-180)];
    self.counter = [NSTextField labelWithString:self.tr ? @"Grafik" : @"Chart"];
    self.counter.frame = NSMakeRect(18,height-33,356,20);
    self.counter.font = [NSFont boldSystemFontOfSize:14];
    [p.contentView addSubview:self.counter];
    self.checks = [NSMutableArray new];
    double largest = 1;
    if (chart) for (NSNumber *n in values) largest = MAX(largest, n.doubleValue);
    for (int i=0;i<labels.count;i++) {
        CGFloat y = height-65-32*i;
        NSString *text = labels[i];
        if (chart) {
            NSTextField *label = [NSTextField labelWithString:text];
            label.frame = NSMakeRect(18,y,130,20);
            label.lineBreakMode = NSLineBreakByTruncatingTail;
            label.toolTip = text;
            [p.contentView addSubview:label];
            NSProgressIndicator *bar = [[NSProgressIndicator alloc] initWithFrame:NSMakeRect(154,y+2,134,18)];
            bar.indeterminate = NO;
            bar.maxValue = largest;
            bar.doubleValue = [values[i] doubleValue];
            [p.contentView addSubview:bar];
            NSTextField *value = [NSTextField labelWithString:[values[i] stringValue]];
            value.frame = NSMakeRect(290,y,84,20);
            value.alignment = NSTextAlignmentRight;
            [p.contentView addSubview:value];
        } else {
            NSButton *button = [NSButton checkboxWithTitle:text target:self action:@selector(toggleItem:)];
            button.frame = NSMakeRect(18,y,356,22);
            button.toolTip = text;
            [self.checks addObject:button];
            [p.contentView addSubview:button];
        }
    }
    if (!chart) [self toggleItem:nil];
    [p orderFrontRegardless];
}
- (void)start {
    @try {
        self.engine = [AVAudioEngine new];
        AVAudioInputNode *input = self.engine.inputNode;
        if (![input setVoiceProcessingEnabled:YES error:nil] || !input.voiceProcessingEnabled) {
            atomic_store(&status, WBFailed);
            return;
        }
        self.player = [AVAudioPlayerNode new];
        [self.engine attachNode:self.player];
        self.playFormat = [[AVAudioFormat alloc] initStandardFormatWithSampleRate:24000 channels:1];
        [self.engine connect:self.player to:self.engine.mainMixerNode format:self.playFormat];
        AVAudioFormat *source = [input outputFormatForBus:0];
        AVAudioFormat *dest = [[AVAudioFormat alloc] initWithCommonFormat:AVAudioPCMFormatInt16
            sampleRate:16000 channels:1 interleaved:YES];
        AVAudioConverter *converter = [[AVAudioConverter alloc] initFromFormat:source toFormat:dest];
        if (!converter || !source.sampleRate || !source.channelCount) {
            atomic_store(&status, WBFailed);
            return;
        }
        __weak WBLive *ref = self;
        [input installTapOnBus:0 bufferSize:480 format:source block:^(AVAudioPCMBuffer *buf, AVAudioTime *time) {
            WBLive *s = ref;
            if (!s || atomic_load(&s->status) != WBReady) return;
            AVAudioPCMBuffer *out = [[AVAudioPCMBuffer alloc] initWithPCMFormat:dest
                frameCapacity:ceil(buf.frameLength * 16000.0 / source.sampleRate) + 64];
            __block BOOL used = NO;
            AVAudioConverterOutputStatus result = [converter convertToBuffer:out error:nil
                withInputFromBlock:^AVAudioBuffer *(AVAudioPacketCount n, AVAudioConverterInputStatus *st) {
                    if (used) { *st = AVAudioConverterInputStatus_NoDataNow; return nil; }
                    used = YES;
                    *st = AVAudioConverterInputStatus_HaveData;
                    return buf;
                }];
            if (result == AVAudioConverterOutputStatus_Error) { atomic_store(&s->status, WBFailed); return; }
            os_unfair_lock_lock(&s->lock);
            if (s->count + out.frameLength > 32000) atomic_store(&s->status, WBOverflow);
            else {
                const int16_t *samples = out.int16ChannelData[0];
                for (int i=0;i<out.frameLength;i++) s->pcm[(s->head+s->count+i)%32000] = samples[i];
                s->count += out.frameLength;
            }
            os_unfair_lock_unlock(&s->lock);
        }];
        if (![self.engine startAndReturnError:nil]) { atomic_store(&status, WBFailed); return; }
        [self showCard];
        atomic_store(&status, WBReady);
    } @catch (NSException *e) { atomic_store(&status, WBFailed); }
}
- (void)silence {
    self.generation++;
    [self.synth stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
    self.synth = nil;
    [self.player stop];
}
- (void)speak:(NSString *)text {
    if (atomic_load(&status) != WBReady || !self.engine.running) return;
    if (!self.synth) self.synth = [AVSpeechSynthesizer new];
    AVSpeechUtterance *utterance = [AVSpeechUtterance speechUtteranceWithString:text];
    utterance.voice = [AVSpeechSynthesisVoice voiceWithLanguage:self.tr ? @"tr-TR" : @"en-US"];
    __weak WBLive *ref = self;
    AVAudioFormat *format = self.playFormat;
    NSUInteger generation = self.generation;
    __block AVAudioConverter *converter;
    [self.synth writeUtterance:utterance toBufferCallback:^(AVAudioBuffer *buffer) {
        AVAudioPCMBuffer *buf = (AVAudioPCMBuffer *)buffer;
        if (![buf isKindOfClass:AVAudioPCMBuffer.class] || !buf.frameLength) return;
        if (!converter) converter = [[AVAudioConverter alloc] initFromFormat:buf.format toFormat:format];
        AVAudioPCMBuffer *out = [[AVAudioPCMBuffer alloc] initWithPCMFormat:format
            frameCapacity:ceil(buf.frameLength * 24000.0 / buf.format.sampleRate)+64];
        __block BOOL used = NO;
        [converter convertToBuffer:out error:nil withInputFromBlock:^AVAudioBuffer *(AVAudioPacketCount n, AVAudioConverterInputStatus *st) {
            if (used) { *st = AVAudioConverterInputStatus_NoDataNow; return nil; }
            used = YES;
            *st = AVAudioConverterInputStatus_HaveData;
            return buf;
        }];
        ON_MAIN(
            WBLive *s = ref;
            if (!s || s != active || generation != s.generation || !s.engine.running || !out.frameLength) return;
            @try {
                [s.player scheduleBuffer:out completionHandler:nil];
                if (!s.player.playing) [s.player play];
            } @catch (NSException *e) { atomic_store(&s->status, WBFailed); }
        );
    }];
}
@end

// Handle retained by Go until close. The input callback never enters Go.
void *wb_live_begin(int tr) {
    WBLive *s = [WBLive new];
    s->lock = OS_UNFAIR_LOCK_INIT;
    s.tr = tr != 0;
    ON_MAIN(
        active = s;
        [AVCaptureDevice requestAccessForMediaType:AVMediaTypeAudio completionHandler:^(BOOL ok) {
            ON_MAIN(
                if (active != s) return;
                if (ok) [s start]; else atomic_store(&s->status, WBDenied);
            );
        }];
    );
    return (__bridge_retained void *)s;
}
int wb_live_read(void *handle, int16_t *out) {
    WBLive *s = (__bridge WBLive *)handle;
    int status = atomic_load(&s->status);
    if (status == WBWaiting) return -1; // permission prompt or graph startup
    if (status != WBReady) return -status;
    os_unfair_lock_lock(&s->lock);
    int n = s->count >= 320 ? 320 : 0;
    for (int i=0;i<n;i++) out[i] = s->pcm[(s->head+i)%32000];
    s->count -= n;
    s->head = (s->head+n)%32000;
    os_unfair_lock_unlock(&s->lock);
    return n;
}
int wb_live_action(void *handle) {
    WBLive *s = (__bridge WBLive *)handle;
    return atomic_exchange(&s->action, 0);
}
void wb_live_speak(void *handle, const char *text) {
    WBLive *s = (__bridge WBLive *)handle;
    NSString *str = [[NSString alloc] initWithUTF8String:text];
    ON_MAIN(if (active == s) { if (str.length) [s speak:str]; else [s silence]; });
}
void wb_live_card(void *handle, const char *text, const char *detail, int paused) {
    WBLive *s = (__bridge WBLive *)handle;
    NSString *message = [[NSString alloc] initWithUTF8String:text];
    NSString *status = [[NSString alloc] initWithUTF8String:detail];
    ON_MAIN(
        if (active != s) return;
        s.message.stringValue = message;
        s.detail.stringValue = status;
        s.pause.tag = paused ? WBResume : WBPause;
        s.pause.title = paused ? (s.tr ? @"Sürdür" : @"Resume") : (s.tr ? @"Duraklat" : @"Pause");
        if (atomic_load(&s->status) == WBReady && !s.engine.running) atomic_store(&s->status, WBFailed);
    );
}
void wb_live_result(void *handle, const char *json) {
    WBLive *s = (__bridge WBLive *)handle;
    NSData *data = [[NSData alloc] initWithBytes:json length:strlen(json)];
    ON_MAIN(if (active == s) [s showResult:data];);
}
void wb_live_close(void *handle) {
    WBLive *s = (__bridge_transfer WBLive *)handle;
    ON_MAIN(
        if (active == s) active = nil;
        atomic_store(&s->status, WBWaiting);
        [s silence];
        [s.engine stop];
        [s.card orderOut:nil];
        [s.result orderOut:nil];
        s.result = nil;
        s.card = nil;
    );
}
