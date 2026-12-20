//go:build !darwin

package desktop

func newPilot() (pilot, error) { return nil, errUnavailable }

func newVoiceReview() (voiceReview, error) { return nil, errUnavailable }
