// Command wbc serves WebBrain Companion subscriptions without a desktop.
package main

import (
	"bufio"
	"context"
	"errors"
	"flag"
	"fmt"
	"io"
	"os"
	"os/signal"
	"strings"
	"syscall"

	"github.com/mattn/go-isatty"
	"github.com/sirupsen/logrus"

	"github.com/esokullu/webbrain-systray/internal/core"
	"github.com/esokullu/webbrain-systray/internal/instance"
	"github.com/esokullu/webbrain-systray/internal/logx"
	"github.com/esokullu/webbrain-systray/internal/paths"
	"github.com/esokullu/webbrain-systray/internal/settings"
)

var version = "0.5.0-dev"

const help = `WebBrain Companion CLI

  wbc                     Start the proxy with an interactive prompt
  wbc serve [--port N]    Run in the foreground without reading stdin
  wbc install             Install and start a Linux user service
  wbc login [provider]    Choose a subscription or sign in directly
  wbc providers           Show the supported subscriptions
  wbc status              Check the running server and its address
  wbc accounts            List your accounts
  wbc usage               Fetch remaining quotas now
  wbc models              List available model IDs
  wbc disable ACCOUNT     Pause an account
  wbc enable ACCOUNT      Resume an account
  wbc logout ACCOUNT      Remove a saved sign-in after confirmation
  wbc --version           Print the version

Try "wbc login chatgpt" and then "wbc serve". Open the sign-in link
in your own browser. You can also run commands from a second terminal.
`

func main() {
	if handled, err := terminalHelper(os.Args[1:]); handled {
		if err != nil {
			if !errors.Is(err, context.Canceled) {
				fmt.Fprintln(os.Stderr, "wbc:", err)
			}
			os.Exit(1)
		}
		return
	}
	// Keep the original streams. The embedded SDK also writes to os.Stdout.
	out, stderr := os.Stdout, os.Stderr
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	err := run(ctx, os.Args[1:], os.Stdin, out)
	stop()
	if errors.Is(err, context.Canceled) {
		os.Exit(130)
	}
	if err != nil {
		fmt.Fprintln(stderr, "wbc:", plain(err.Error()))
		os.Exit(1)
	}
}

func run(ctx context.Context, args []string, in *os.File, out io.Writer) error {
	tty := isatty.IsTerminal(in.Fd())
	if len(args) == 0 {
		if tty {
			args = []string{"shell"}
		} else {
			args = []string{"serve"}
		}
	}
	cmd := args[0]
	if len(args) == 2 && (args[1] == "--help" || args[1] == "-h") && cmd != "serve" {
		fmt.Fprint(out, help)
		return nil
	}
	port := 0
	switch cmd {
	case "help", "-h", "--help":
		fmt.Fprint(out, help)
		return nil
	case "version", "--version":
		fmt.Fprintln(out, "WebBrain Companion CLI", version)
		return nil
	case "providers":
		printProviders(out)
		return nil
	case "install":
		if len(args) != 1 {
			return errors.New("use wbc install")
		}
		return installService(ctx, in, out)
	case "serve":
		flags := flag.NewFlagSet("serve", flag.ContinueOnError)
		flags.SetOutput(out)
		flags.IntVar(&port, "port", 0, "listen on this port for this run only (1024–65535)")
		if err := flags.Parse(args[1:]); errors.Is(err, flag.ErrHelp) {
			return nil
		} else if err != nil {
			return err
		}
		if flags.NArg() != 0 || (flags.NFlag() > 0 && (port < 1024 || port > 65535)) {
			return errors.New("use wbc serve [--port 1024-65535]")
		}
	case "shell", "status", "accounts", "usage", "models", "login", "logout", "disable", "enable":
		if err := checkArgs(args); err != nil {
			return err
		}
	default:
		return errors.New("unknown command. Run wbc --help for a list")
	}

	c := console{out: out}
	if tty {
		c.terminal = in
	}
	return c.execute(ctx, in, args, port)
}

func (c *console) execute(ctx context.Context, in io.Reader, args []string, port int) error {
	cmd := args[0]
	if err := paths.Ensure(); err != nil {
		return err
	}
	serving := cmd == "serve" || cmd == "shell"
	lock, err := instance.TryAcquire(paths.LockFile())
	if errors.Is(err, instance.ErrHeld) {
		r, err := instance.ReadRuntime()
		if err != nil || r.CLIKey == "" {
			return errors.New("another Companion owns this profile. If the desktop app is running, quit it first or set WBC_HOME to another directory")
		}
		c.mgmt, err = core.ConnectTerminal(r.Port, r.CLIKey)
		if err != nil {
			return err
		}
		c.port = r.Port
		if serving {
			return fmt.Errorf("already serving on http://127.0.0.1:%d/v1. Run wbc login to add an account", c.port)
		}
	} else if err != nil {
		return err
	} else {
		defer lock.Close()
		if cmd == "status" {
			fmt.Fprintln(c.out, "WebBrain Companion is stopped. Run wbc to start it.")
			return nil
		}
		logx.Init(paths.Logs(), false)
		// Skip the SDK's per-request access log, including OAuth polling.
		logrus.SetLevel(logrus.WarnLevel)
		store, err := settings.Open()
		if err != nil {
			return err
		}
		proxy, err := startProxy(store.Get(), port, serving)
		if err != nil {
			return err
		}
		defer proxy.Stop()
		c.port, c.mgmt = proxy.Port(), proxy.Mgmt()
		if serving {
			defer os.Remove(paths.Runtime())
			// startProxy has verified the HTTP listener and published the runtime.
			if cmd == "serve" {
				if err := notifyReady(); err != nil {
					return fmt.Errorf("notify systemd: %w", err)
				}
			}
			return c.serve(ctx, proxy, in, cmd == "shell")
		}
	}
	if cmd == "login" || cmd == "logout" {
		c.input = readLines(ctx, in)
	}
	if err := c.command(ctx, args); err != nil {
		return err
	}
	if cmd == "login" && lock != nil {
		fmt.Fprintln(c.out, "Start the proxy with wbc serve.")
	}
	return nil
}

func (c *console) serve(ctx context.Context, p *core.Proxy, in io.Reader, interactive bool) error {
	fmt.Fprintf(c.out, "WebBrain Companion CLI %s\nOpenAI base URL  %s/v1\nLocal apps need no API key. Press Ctrl+C to stop.\n", version, p.BaseURL())
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	go func() {
		select {
		case <-ctx.Done():
		case <-p.Done():
			cancel()
		}
	}()
	if interactive {
		c.input = readLines(ctx, in)
		c.shell(ctx)
	} else {
		fmt.Fprintln(c.out, "Run wbc login or wbc status in another terminal.")
		<-ctx.Done()
	}
	if !p.Running() {
		return fmt.Errorf("proxy stopped unexpectedly: %v", p.LastError())
	}
	return nil
}

// One reader across the prompt and login keeps automatic redirects from
// leaving a second reader behind, competing for the next command.
func readLines(ctx context.Context, in io.Reader) <-chan string {
	lines := make(chan string)
	go func() {
		defer close(lines)
		s := bufio.NewScanner(in)
		for s.Scan() {
			select {
			case lines <- strings.TrimSpace(s.Text()):
			case <-ctx.Done():
				return
			}
		}
	}()
	return lines
}
