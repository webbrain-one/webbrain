package desktop

import (
	"context"
	"errors"
	"slices"
	"time"
)

// Interpreter belongs to one explicitly enabled shortcut session. The only
// retained value is the chosen model ID, discarded on disable or quit.
type Interpreter struct{ model string }

type voiceReview interface {
	chooseModel(context.Context, string, []string) (string, error)
	progress(context.CancelFunc, string) func()
	approve(context.Context, string, Intent) error
	notice(context.Context, string)
	close()
}

// Interpret runs on the shortcut's worker. It never records audio, captures
// a window, or gives the classifier the local app inventory.
func (i *Interpreter) Interpret(ctx context.Context, port int, transcript string) (string, error) {
	if err := ctx.Err(); err != nil {
		return "", err
	}
	if !safeSpeech(transcript) {
		return "", errors.New(tr("Command too long or sensitive to interpret.", "Komut çok uzun veya hassas bilgi içeriyor."))
	}
	if port < 1 || port > 65535 {
		return "", errors.New("Companion is not running")
	}
	if !running.CompareAndSwap(false, true) {
		return "", errors.New("another command is already active")
	}
	defer running.Store(false)
	review, err := newVoiceReview()
	if err != nil {
		return "", err
	}
	defer review.close()
	c := newClient(port)
	defer c.http.CloseIdleConnections()
	ctx, cancel := context.WithTimeout(ctx, 2*time.Minute)
	defer cancel()
	kind, err := i.interpret(ctx, cancel, c, review, transcript)
	if err != nil && !errors.Is(err, context.Canceled) && ctx.Err() == nil {
		review.notice(ctx, err.Error())
	}
	return kind, err
}

func (i *Interpreter) interpret(ctx context.Context, cancel context.CancelFunc, c *client, review voiceReview, transcript string) (string, error) {
	models, err := c.models(ctx)
	if err != nil {
		return "", err
	}
	if !slices.Contains(models, i.model) {
		i.model = ""
		choice, err := review.chooseModel(ctx, transcript, models)
		if err != nil {
			return "", err
		}
		if !slices.Contains(models, choice) {
			return "", errPlan
		}
		i.model = choice
	}
	if err := ctx.Err(); err != nil {
		return "", err
	}
	dismiss := review.progress(cancel, i.model)
	proposal, err := c.classify(ctx, i.model, transcript)
	dismiss()
	if ctx.Err() != nil {
		return "", ctx.Err()
	}
	if err != nil {
		i.model = "" // Let the user change an incompatible or unavailable model.
		if errors.Is(err, errPlan) {
			return "", errors.New(tr("The model returned an invalid command. Try another model.", "Model geçerli bir komut döndürmedi. Başka bir model dene."))
		}
		return "", err
	}
	switch proposal.Kind {
	case "ask", "act", "desktop":
		// Each destination already has a separate review step.
	case "open_app", "next_tab", "prev_tab", "scroll_down", "scroll_up":
		if err := review.approve(ctx, transcript, proposal); err != nil {
			return "", err
		}
	default:
		return "", errors.New(tr("Couldn’t determine a safe action. Nothing was done.", "Ne istediğini anlayamadım. Hiçbir işlem yapılmadı."))
	}
	if err := ctx.Err(); err != nil {
		return "", err
	}
	return proposal.Kind, nil
}
