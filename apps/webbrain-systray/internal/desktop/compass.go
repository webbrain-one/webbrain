package desktop

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"slices"

	"github.com/esokullu/webbrain-systray/internal/compass"
)

// Voice is a built-in Compass capability. It never starts the optional
// general-purpose Compass proxy, publishes an alias, or sends it LAN traffic.
func (c *client) requireModel(ctx context.Context, model string, missing error) error {
	if !ValidModelName(model) {
		return missing
	}
	if model == compass.ModelID {
		if !compass.ValidGuid(c.deviceID) {
			return errCompassDevice
		}
		return ctx.Err()
	}
	models, err := c.models(ctx)
	if err != nil {
		return err
	}
	if !slices.Contains(models, model) {
		return missing
	}
	return nil
}

var errCompassDevice = errors.New("WebBrain Compass device ID is unavailable")

// The server owns the prompts. No credentials, messages, model selection or
// endpoint from the caller can change where the device identifier is sent.
func (c *client) compassCommand(ctx context.Context, payload any) (string, error) {
	if !compass.ValidGuid(c.deviceID) {
		return "", errCompassDevice
	}
	body, err := json.Marshal(payload)
	if err != nil {
		return "", err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, compass.DefaultUpstream+"/voice/commands", bytes.NewReader(body))
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-WebBrain-Device-Id", c.deviceID)
	req.Header.Set("X-WebBrain-Client", "companion")
	req.Header.Set("X-WebBrain-Help-Improve", "0")
	// Fall back to the regular transport only before sending a request.
	// Never replay a command after the provider may have received it.
	client := *c.http
	if conn := takeCompassConnection(ctx); conn != nil {
		defer conn.Close()
		client.Transport = conn
	}
	if err := ctx.Err(); err != nil {
		return "", err
	}
	resp, err := client.Do(req)
	if err != nil {
		if ctx.Err() != nil {
			return "", ctx.Err()
		}
		return "", errors.New(tr("Could not reach WebBrain Compass.", "WebBrain Compass’a ulaşılamadı."))
	}
	defer resp.Body.Close()
	switch resp.StatusCode {
	case http.StatusOK:
	case http.StatusPaymentRequired:
		return "", errors.New(tr("Check your WebBrain Compass allowance.", "WebBrain Compass kotanı kontrol et."))
	case http.StatusTooManyRequests:
		return "", errors.New(tr("Compass limit reached. Try again later.", "Compass sınırına ulaşıldı. Daha sonra tekrar dene."))
	default:
		return "", fmt.Errorf("WebBrain Compass · HTTP %d", resp.StatusCode)
	}
	raw, err := io.ReadAll(io.LimitReader(resp.Body, 4097))
	if err != nil || len(raw) > 4096 {
		return "", errPlan
	}
	return string(raw), nil
}
