// Local smoke check with a system voice. Never start a microphone, speaker
// or AppKit panel. Exercise the same synthesis, resampling and cancellation.
#import "LiveAudio.m"

@interface TestEngine : NSObject
@end
@implementation TestEngine
- (BOOL)isRunning { return YES; }
@end

static long frames, nonzero;
@interface TestPlayer : NSObject
@end
@implementation TestPlayer
- (BOOL)isPlaying { return NO; }
- (void)play {}
- (void)stop {}
- (void)scheduleBuffer:(AVAudioPCMBuffer *)buffer completionHandler:(id)cb {
    NSCAssert(buffer.format.sampleRate == 24000 && buffer.format.channelCount == 1, @"format mismatch");
    frames += buffer.frameLength;
    for (int i = 0; i < buffer.frameLength; i++) {
        if (buffer.floatChannelData[0][i] != 0) nonzero++;
    }
}
@end

int main(void) {
    @autoreleasepool {
        active = [WBLive new];
        active->lock = OS_UNFAIR_LOCK_INIT;
        int16_t out[320];
        void *handle = (__bridge void *)active;
        NSCAssert(wb_live_read(handle, out) == -1, @"permission pending");
        atomic_store(&active->status, WBReady);
        active->head = 31999;
        active->count = 320;
        active->pcm[31999] = 96;
        active->pcm[318] = -42;
        NSCAssert(wb_live_read(handle, out) == 320 && out[0] == 96 && out[319] == -42, @"ring wrap");
        NSCAssert(wb_live_read(handle, out) == 0, @"a frame was delivered twice");
        active.player = (id)[TestPlayer new];
        active.engine = (id)[TestEngine new];
        active.playFormat = [[AVAudioFormat alloc] initStandardFormatWithSampleRate:24000 channels:1];
        [active speak:@"This is a test of the voice player. No sound should be audible."];
        NSDate *deadline = [NSDate dateWithTimeIntervalSinceNow:8];
        while (nonzero < 3000 && [deadline timeIntervalSinceNow] > 0) {
            [[NSRunLoop mainRunLoop] runUntilDate:[NSDate dateWithTimeIntervalSinceNow:0.05]];
        }
        [active silence];
        long before = frames;
        [[NSRunLoop mainRunLoop] runUntilDate:[NSDate dateWithTimeIntervalSinceNow:0.3]];
        printf("frames=%ld, nonzero=%ld, after interrupt=%ld\n", before, nonzero, frames-before);
        return nonzero > 0 && before == frames ? 0 : 1;
    }
}
