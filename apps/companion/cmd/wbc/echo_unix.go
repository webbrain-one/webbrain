//go:build darwin || linux

package main

import "golang.org/x/sys/unix"

// Leave canonical line editing and interrupt signals enabled. The regular
// command reader must remain usable when the browser finishes first.
func hideInput(fd uintptr) (func(), error) {
	before, err := unix.IoctlGetTermios(int(fd), readTermios)
	if err != nil {
		return nil, err
	}
	hidden := *before
	hidden.Lflag &^= unix.ECHO
	if err := unix.IoctlSetTermios(int(fd), writeTermios, &hidden); err != nil {
		return nil, err
	}
	return func() { _ = unix.IoctlSetTermios(int(fd), writeTermios, before) }, nil
}
