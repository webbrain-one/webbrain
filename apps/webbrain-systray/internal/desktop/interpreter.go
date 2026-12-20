package desktop

import (
	"context"
	"errors"
	"slices"
	"time"
)

type voiceReview interface {
	progress(context.CancelFunc, string) func()
	launch(context.Context, string, string) error
	close()
}

// Interpret runs on the shortcut's worker. It never records audio, captures
// a window, or gives the classifier the local app inventory.
func Interpret(ctx context.Context, port int, transcript, model string) (string, error) {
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
	return interpret(ctx, cancel, c, review, transcript, model)
}

func interpret(ctx context.Context, cancel context.CancelFunc, c *client, review voiceReview, transcript, model string) (string, error) {
	if !ValidModelName(model) {
		return "", errVoiceModel
	}
	models, err := c.models(ctx)
	if err != nil {
		return "", err
	}
	if !slices.Contains(models, model) {
		return "", errVoiceModel
	}
	if err := ctx.Err(); err != nil {
		return "", err
	}
	dismiss := review.progress(cancel, model)
	proposal, err := c.classify(ctx, model, transcript)
	dismiss()
	if ctx.Err() != nil {
		return "", ctx.Err()
	}
	if err != nil {
		if errors.Is(err, errPlan) {
			return "", errors.New(tr("The model returned an invalid command. Try another model.", "Model geçerli bir komut döndürmedi. Başka bir model dene."))
		}
		return "", err
	}
	switch proposal.Kind {
	case "ask", "act", "desktop":
		// Each destination already has a separate review step.
	case "next_tab", "prev_tab", "scroll_down", "scroll_up":
		// Inferred navigation uses the same four reversible commands as
		// exact shortcuts. No free-form text goes into the browser action.
	case "open_app":
		if err := review.launch(ctx, transcript, proposal.App); err != nil {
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
