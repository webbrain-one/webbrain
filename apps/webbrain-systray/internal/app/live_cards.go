package app

import (
	"errors"
	"regexp"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/esokullu/webbrain-systray/internal/tray"
)

var cardSeparator = regexp.MustCompile(`(?i)(?:,\s*(?:(?:and|ve) )?| (?:and|ve) )`)
var errLiveCard = errors.New("use up to eight short items, with a positive number after each chart label")

// A small native vocabulary. No markup, URLs, arbitrary event handlers,
// clipboard reads or model-generated scripts on the desktop.
func liveCard(text string) (tray.ResultCard, bool, error) {
	var card tray.ResultCard
	name, items, ok := strings.Cut(strings.TrimRight(text, ".!?"), " ")
	if !ok {
		return card, false, nil
	}
	switch strings.ToLower(strings.TrimRight(name, ":,")) {
	case "checklist", "liste":
	case "chart", "grafik":
		card.Chart = true
	default:
		return card, false, nil
	}
	for _, item := range cardSeparator.Split(items, -1) {
		item = strings.TrimSpace(item)
		if card.Chart {
			i := strings.LastIndexByte(item, ' ')
			if i < 1 {
				return card, true, errLiveCard
			}
			n, err := strconv.ParseUint(item[i+1:], 10, 32)
			if err != nil || n == 0 {
				return card, true, errLiveCard
			}
			card.Values = append(card.Values, n)
			item = strings.TrimSpace(item[:i])
		}
		if item == "" || utf8.RuneCountInString(item) > 70 || len(card.Labels) >= 8 {
			return card, true, errLiveCard
		}
		card.Labels = append(card.Labels, item)
	}
	return card, true, nil
}
