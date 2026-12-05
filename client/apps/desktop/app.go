package main

import (
	"context"

	"github.com/raushancena/codeatlas/client/packages/core"
)

type App struct {
	ctx  context.Context
	chat *core.ChatService
}

func NewApp() *App {
	return &App{
		chat: core.NewChatService(),
	}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

func (a *App) shutdown(ctx context.Context) {}

func (a *App) SendChatMessage(prompt string) (string, error) {
	return a.chat.SendMessage(a.ctx, prompt)
}