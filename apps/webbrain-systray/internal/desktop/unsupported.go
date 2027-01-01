//go:build !darwin

package desktop

import "context"

type DictationTarget struct{}

func PinDictationTarget(context.Context) *DictationTarget     { return nil }
func (*DictationTarget) EndRecording()                        {}
func (*DictationTarget) Close()                               {}
func Dictate(context.Context, string, *DictationTarget) error { return errUnavailable }

func newPilot() (pilot, error) { return nil, errUnavailable }

func newVoiceReview() (voiceReview, error) { return nil, errUnavailable }

type VoiceHUD struct{}

func Listen(_ func() float64, _ func(), _ func()) *VoiceHUD { return &VoiceHUD{} }
func (*VoiceHUD) Transcribing(func())                       {}
func (*VoiceHUD) SentToBrowser()                            {}
func (*VoiceHUD) Finish(error)                              {}

type liveTarget struct{}

func WatchPoints(context.Context, func([]Point)) error                { return errUnavailable }
func runNative(context.Context, string, []liveCommand, []Point) error { return errUnavailable }
