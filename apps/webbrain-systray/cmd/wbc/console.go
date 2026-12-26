package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"sort"
	"strconv"
	"strings"
	"time"
	"unicode"

	"github.com/esokullu/webbrain-systray/internal/accounts"
	"github.com/esokullu/webbrain-systray/internal/core"
	"github.com/esokullu/webbrain-systray/internal/quota"
)

type console struct {
	out      io.Writer
	input    <-chan string
	terminal *os.File
	mgmt     *core.Mgmt
	port     int
}

// Provider-supplied labels and model IDs must be plain terminal text.
func plain(s string) string {
	return strings.Map(func(r rune) rune {
		if !unicode.IsPrint(r) {
			return -1
		}
		return r
	}, s)
}

func printProviders(out io.Writer) {
	for i, p := range accounts.Catalog {
		fmt.Fprintf(out, "%2d  %-12s %-11s %s\n", i+1, p.ID, p.Name, p.Product)
	}
}

func providerFor(s string) (accounts.Provider, bool) {
	s = strings.ToLower(strings.TrimSpace(s))
	// "kimi" is also the display name of the separate "kimi-ai" entry.
	if p, ok := accounts.Lookup(s); ok {
		return p, true
	}
	for i, p := range accounts.Catalog {
		if s == strconv.Itoa(i+1) || strings.EqualFold(s, p.Name) {
			return p, true
		}
	}
	switch s {
	case "gemini":
		s = "antigravity"
	case "muse":
		s = "meta"
	}
	return accounts.Lookup(accounts.ProviderFor(s).ID)
}

func checkArgs(args []string) error {
	switch args[0] {
	case "login":
		if len(args) == 1 {
			return nil
		}
		if _, ok := providerFor(strings.Join(args[1:], " ")); !ok {
			return errors.New("choose a provider with wbc providers, or run wbc login for a menu")
		}
	case "disable", "enable", "logout":
		if len(args) != 2 || args[1] == "" {
			return fmt.Errorf("use wbc %s ACCOUNT. Run wbc accounts to find the account ID", args[0])
		}
	default:
		if len(args) != 1 {
			return errors.New("unexpected arguments. Run wbc --help for usage")
		}
	}
	return nil
}

func (c *console) prompt(ctx context.Context, text string) (string, error) {
	fmt.Fprint(c.out, text)
	select {
	case <-ctx.Done():
		return "", ctx.Err()
	case line, ok := <-c.input:
		if !ok {
			return "", io.EOF
		}
		return line, nil
	}
}

func (c *console) shell(ctx context.Context) {
	fmt.Fprintln(c.out, "\nType login to add a subscription, help for commands or quit to stop.")
	for {
		line, err := c.prompt(ctx, "\nwbc> ")
		if err != nil {
			fmt.Fprintln(c.out)
			return
		}
		if line == "" {
			continue
		}
		args := strings.SplitN(line, " ", 2)
		if len(args) == 2 {
			args[1] = strings.TrimSpace(args[1])
		}
		switch args[0] {
		case "quit", "exit":
			return
		case "help", "?":
			fmt.Fprintln(c.out, "login [provider]   providers   accounts   usage   models   status\nenable ACCOUNT     disable ACCOUNT        logout ACCOUNT   quit")
			continue
		case "providers":
			printProviders(c.out)
			continue
		}
		if err := c.command(ctx, args); err != nil && ctx.Err() == nil {
			fmt.Fprintln(c.out, plain(err.Error()))
		}
	}
}

func (c *console) command(ctx context.Context, args []string) error {
	if err := checkArgs(args); err != nil {
		return err
	}
	switch args[0] {
	case "login":
		var id string
		if len(args) == 1 {
			printProviders(c.out)
			var err error
			id, err = c.prompt(ctx, "\nPick a number or provider ID (Enter to cancel) > ")
			if err != nil || id == "" {
				return errors.New("sign-in canceled")
			}
		} else {
			id = strings.Join(args[1:], " ")
		}
		p, ok := providerFor(id)
		if !ok {
			return errors.New("unknown provider. Type providers to see the list")
		}
		return c.login(ctx, p, c.mgmt)
	case "models":
		ids, err := c.mgmt.Models(ctx)
		if err != nil {
			return errors.New("could not read models from Companion")
		}
		sort.Strings(ids)
		for _, id := range ids {
			fmt.Fprintln(c.out, plain(id))
		}
		if len(ids) == 0 {
			fmt.Fprintln(c.out, "No models available yet. Check your accounts or sign in with wbc login.")
		}
		return nil
	case "accounts", "status", "usage", "logout", "enable", "disable":
		creds, err := c.mgmt.Credentials(ctx)
		if err != nil {
			return errors.New("could not read accounts from Companion")
		}
		list := accounts.FromCredentials(creds, nil)
		if args[0] == "status" {
			fmt.Fprintf(c.out, "Running on http://127.0.0.1:%d/v1\nSaved accounts  %d\n", c.port, len(list))
			return nil
		}
		if args[0] != "accounts" && args[0] != "usage" {
			return c.changeAccount(ctx, list, args[0], args[1])
		}
		if len(list) == 0 {
			fmt.Fprintln(c.out, "No accounts yet. Run wbc login to add one.")
			return nil
		}
		if args[0] == "accounts" {
			fmt.Fprintf(c.out, "%-11s %-12s %-28s %s\n", "Provider", "Status", "Account", "ID")
			for _, a := range list {
				state := "enabled"
				if a.Disabled {
					state = "disabled"
				} else if a.Unavailable {
					state = "unavailable"
				}
				fmt.Fprintf(c.out, "%-11s %-12s %-28s %s\n", plain(a.ProviderName), state, plain(a.Who()), plain(a.Name))
			}
			return nil
		}
		for _, cred := range creds {
			if ctx.Err() != nil {
				return ctx.Err()
			}
			c.usage(ctx, cred)
		}
		return nil
	default:
		return errors.New("unknown command. Type help for a list")
	}
}

func (c *console) changeAccount(ctx context.Context, list []accounts.Account, cmd, id string) error {
	var match *accounts.Account
	for i, a := range list {
		if a.Name == id || strings.EqualFold(a.Who(), id) {
			if match != nil {
				return errors.New("multiple accounts match. Use the full account ID from wbc accounts")
			}
			match = &list[i]
		}
	}
	if match == nil || match.Name == "" {
		return errors.New("account not found. Use the email or ID from wbc accounts")
	}
	if cmd == "logout" {
		answer, err := c.prompt(ctx, fmt.Sprintf("Remove the saved %s sign-in for %s? [y/N] ", plain(match.ProviderName), plain(match.Who())))
		if err != nil || !(strings.EqualFold(answer, "y") || strings.EqualFold(answer, "yes")) {
			return errors.New("sign-out canceled")
		}
		if err := c.mgmt.DeleteCredential(ctx, match.Name); err != nil {
			return errors.New("could not remove the saved sign-in")
		}
		fmt.Fprintln(c.out, "Removed the saved sign-in.")
		return nil
	}
	if err := c.mgmt.SetCredentialDisabled(ctx, match.Name, cmd == "disable"); err != nil {
		return errors.New("could not update the account")
	}
	fmt.Fprintf(c.out, "Account %sd.\n", cmd)
	return nil
}

func (c *console) usage(ctx context.Context, cred core.Credential) {
	ctx, cancel := context.WithTimeout(ctx, 40*time.Second)
	defer cancel()
	a := accounts.FromCredentials([]core.Credential{cred}, nil)
	if len(a) == 0 {
		return
	}
	fmt.Fprintf(c.out, "%s  %s\n", plain(a[0].ProviderName), plain(a[0].Who()))
	if a[0].Disabled {
		fmt.Fprintln(c.out, "  Disabled")
		return
	}
	q := quota.Fetch(ctx, c.mgmt, cred)
	if q.Status != "ok" {
		fmt.Fprintln(c.out, "  Usage unavailable")
		return
	}
	for _, row := range q.Rows {
		fmt.Fprintf(c.out, "  %s", plain(row.Label))
		if row.Remaining != nil {
			fmt.Fprintf(c.out, "  %.0f%% left", *row.Remaining)
		}
		if row.Detail != "" {
			fmt.Fprintf(c.out, "  %s", plain(row.Detail))
		}
		if row.ResetAt != nil {
			fmt.Fprintf(c.out, "  resets %s", row.ResetAt.Local().Format("Mon Jan 2 15:04 MST"))
		}
		fmt.Fprintln(c.out)
	}
}
