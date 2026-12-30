package desktop

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"
	"unicode/utf8"
)

const (
	maxPoints     = 6
	pointLifetime = 2 * time.Minute
)

// Point is a local display label and an opaque reference to one native
// control. The label is neither an instruction nor an execution handle.
// Copy the slice when committing an utterance. Never send it to a model.
type Point struct {
	Label  string
	target *liveTarget
}

// RunLive accepts a committed user command. Only unpointed, unresolved tasks
// may use Run's separately reviewed vision flow. Never retry a local dispatch,
// a denied review or an expired pointer through another execution path.
func RunLive(ctx context.Context, task string, port int, model, deviceID string, points []Point) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	task = strings.TrimSpace(task)
	if !utf8.ValidString(task) || !safeSpeech(task) {
		return errUnsafe
	}
	commands, err := parseLive(task, len(points))
	if err != nil {
		return err
	}
	if len(commands) > 0 {
		err = runNative(ctx, task, commands, points)
		if !errors.Is(err, errNoMatch) || len(points) > 0 || len(commands) != 1 {
			return err
		}
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	return Run(ctx, task, port, model, deviceID)
}

var (
	errNoMatch = errors.New("no matching native control")
	errPoint   = errors.New("point to the control again or clear the selection and try another command")
)

type liveCommand struct {
	kind, name string
	number     int // one-based position in the original snapshot, zero for named controls
}

func normalizeName(s string) string {
	return strings.ToLower(strings.Join(strings.Fields(s), " "))
}

// The grammar applies only to the user's words. A label is compared by
// equality with one complete argument, never parsed as another command.
func parseLive(task string, count int) ([]liveCommand, error) {
	if count < 0 || count > maxPoints {
		return nil, errPoint
	}
	s := strings.TrimRight(normalizeName(task), ".!?")
	s = strings.TrimPrefix(s, "please ")
	s = strings.TrimPrefix(s, "lütfen ")
	s = strings.NewReplacer(" and then ", " then ", ", then ", " then ", " and ", " then ", " sonra ", " then ", " ve ", " then ").Replace(s)
	var plan []liveCommand
	var previous string
	for i, part := range strings.Split(s, " then ") {
		kind, arg := liveVerb(part)
		if kind == "" && i > 0 {
			kind, arg = previous, part
		}
		if kind == "" {
			if count > 0 {
				return nil, errPoint
			}
			return nil, nil // use the ordinary reviewed vision agent
		}
		previous = kind
		name := strings.TrimSpace(arg)
		arg = strings.TrimPrefix(name, "the ")
		if arg == "this one" || arg == "that one" {
			arg = strings.TrimSuffix(arg, " one")
		}
		match := func(n int) { plan = append(plan, liveCommand{kind: kind, number: n}) }
		switch arg {
		case "both", "both of these", "ikisini", "ikisine":
			if count != 2 {
				return nil, errPoint
			}
			match(1)
			match(2)
		case "all", "all of these", "these", "them", "bunları", "bunlara", "hepsini", "hepsine":
			if count < 1 {
				return nil, errPoint
			}
			for n := 1; n <= count; n++ {
				match(n)
			}
		case "this", "that", "it", "here", "bunu", "şunu", "buna", "şuna", "burada", "":
			if count == 0 && arg == "" && strings.HasPrefix(kind, "scroll_") {
				match(0)
			} else if count == 1 {
				match(1)
			} else {
				return nil, errPoint
			}
		default:
			ordinals := map[string]int{
				"first": 1, "second": 2, "third": 3, "fourth": 4, "fifth": 5, "sixth": 6, "last": count,
				"birinciyi": 1, "ikinciyi": 2, "üçüncüyü": 3, "dördüncüyü": 4, "beşinciyi": 5, "altıncıyı": 6,
				"birincisine": 1, "ikincisine": 2, "üçüncüsüne": 3, "dördüncüsüne": 4, "beşincisine": 5, "altıncısına": 6,
			}
			if n, ok := ordinals[strings.TrimSuffix(arg, " one")]; ok {
				if n < 1 || n > count {
					return nil, errPoint
				}
				match(n)
			} else {
				if count > 0 || !plain(name, 80) {
					return nil, errPoint
				}
				plan = append(plan, liveCommand{kind: kind, name: name})
			}
		}
		if len(plan) > maxPoints {
			return nil, errPlan
		}
	}
	return plan, nil
}

func liveVerb(part string) (string, string) {
	for _, pair := range [][2]string{
		{"scroll down", "scroll_down"}, {"scroll up", "scroll_up"}, {"focus on", "focus"}, {"click on", "click"},
		{"click", "click"}, {"press", "click"}, {"select", "select"}, {"focus", "focus"},
		{"check", "check"}, {"uncheck", "uncheck"}, {"toggle", "toggle"},
	} {
		if part == pair[0] || strings.HasPrefix(part, pair[0]+" ") {
			return pair[1], strings.TrimPrefix(part, pair[0])
		}
	}
	for _, pair := range [][2]string{
		{"aşağı kaydır", "scroll_down"}, {"yukarı kaydır", "scroll_up"}, {"tıkla", "click"},
		{"bas", "click"}, {"seç", "select"}, {"odaklan", "focus"}, {"işaretle", "check"},
	} {
		if part == pair[0] || strings.HasSuffix(part, " "+pair[0]) {
			return pair[1], strings.TrimSuffix(part, pair[0])
		}
	}
	return "", ""
}

// Execute a prepared, bounded list. Only simple related operations may share
// a review. A button press gets its own prompt. A later failure is terminal,
// including when the app has already accepted an earlier step.
func applyLive(ctx context.Context, groupable []bool, review func(start, end int) error, dispatch func(int) error) error {
	if len(groupable) == 0 || len(groupable) > maxPoints {
		return errPlan
	}
	for start := 0; start < len(groupable); {
		if err := ctx.Err(); err != nil {
			return err
		}
		end := start + 1
		for end < len(groupable) && groupable[start] && groupable[end] {
			end++
		}
		if err := review(start, end); err != nil {
			return err
		}
		for i := start; i < end; i++ {
			if err := ctx.Err(); err != nil {
				return err
			}
			if err := dispatch(i); err != nil {
				if i == 0 {
					return err
				}
				return fmt.Errorf("stopped at step %d of %d: %w", i+1, len(groupable), err)
			}
		}
		start = end
	}
	return nil
}
