package speech

import (
	"context"
	"os"
	"sync/atomic"
)

// Select the device once in this child, before loading CUDA libraries.
// Warm requests do not need another nvidia-smi probe.
func Worker() error {
	cuda := false
	if os.Getenv("WBC_WHISPER_CUDA") == "true" {
		if device := cudaDevice(context.Background()); device != "" {
			if err := os.Setenv("CUDA_VISIBLE_DEVICES", device); err != nil {
				return err
			}
			cuda = true
		}
	}
	model, err := loadNativeWhisper(cuda)
	if err != nil {
		return err
	}
	defer model.close()
	return serveJobs(os.Stdin, os.Stdout, cuda, func(req job, cancelled *atomic.Bool) (string, error) {
		if req.Detect {
			return model.detectLanguage(req, cancelled)
		}
		return model.transcribe(req, cancelled)
	})
}
