package core

import (
	"context"
	"fmt"
	"time"
)

type ChatService struct{}

func NewChatService() *ChatService {
	return &ChatService{}
}

// SendMessage simulates a FastAPI agent reply and will later call your Python backend.
func (s *ChatService) SendMessage(ctx context.Context, prompt string) (string, error) {
	select {
	case <-time.After(400 * time.Millisecond):
		return fmt.Sprintf("[Simulated Backend Reply] You sent: %q", prompt), nil
	case <-ctx.Done():
		return "", ctx.Err()
	}
}