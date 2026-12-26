"""Exercise the packaged ZLE widget in a disposable interactive shell, without a mic."""
import os
from pathlib import Path
import pty
import select
import shutil
import tempfile
import time


def wait_for(fd, marker):
    deadline = time.monotonic() + 4
    buf = b""
    while marker not in buf:
        if not select.select([fd], [], [], max(0, deadline - time.monotonic()))[0]:
            raise AssertionError((marker, buf))
        buf += os.read(fd, 4096)


def check(home, blocked=None):
    contents = home / "WebBrain Companion.app/Contents"
    (contents / "Resources").mkdir(parents=True)
    (contents / "MacOS").mkdir()
    source = Path(__file__).resolve().parents[1] / "packaging/macos/dictation.zsh"
    shutil.copy(source, contents / "Resources")
    helper = contents / "MacOS/WebBrain Companion"
    helper.write_text("""#!/bin/zsh -f
[[ $1 == --terminal-dictation && -t 0 ]] || exit 1
print -ru2 -- 'capture-ready'
read -sk1 key
[[ $key == ' ' ]] || exit 1
print -rn -- '$(print injected); $HOME · çay'
""")
    helper.chmod(0o700)
    config = """
PROMPT='widget-ready '
bindkey -e
source "$HOME/WebBrain Companion.app/Contents/Resources/dictation.zsh"
check_draft() { print -r -- "$LBUFFER|$RBUFFER" > "$HOME/result" }
zle -N check_draft
bindkey '^X^P' check_draft
"""
    if blocked:
        config += """
assert_refused() {
  _webbrain_dictate || print -ru2 -- "refused"
}
zle -N assert_refused
bindkey '^X^V' assert_refused
""" + blocked + "\n"
    (home / ".zshrc").write_text(config)
    pid, fd = pty.fork()
    if not pid:
        os.chdir(home)
        os.execve("/bin/zsh", ["zsh", "-di"], {
            "HOME": str(home), "ZDOTDIR": str(home), "PATH": "/usr/bin:/bin",
            "TERM": "xterm", "LC_ALL": "en_US.UTF-8",
        })
    try:
        wait_for(fd, b"widget-ready")
        if blocked:
            os.write(fd, b"\x18\x16")
            wait_for(fd, b"refused")
            return
        os.write(fd, b"leftZ\x02")
        for key, expected in [(b"\x1b", "left|Z"), (b" ", "left$(print injected); $HOME · çay|Z")]:
            os.write(fd, b"\x18\x16")
            wait_for(fd, b"capture-ready")
            os.write(fd, key)
            wait_for(fd, b"widget-ready")
            os.write(fd, b"\x18\x10")
            result = home / "result"
            deadline = time.monotonic() + 3
            while not result.exists() and time.monotonic() < deadline:
                time.sleep(0.01)
            assert result.read_text().rstrip("\n") == expected
            result.unlink()
    finally:
        os.close(fd)
        os.waitpid(pid, 0)


for mode in [None, "export SSH_TTY=/dev/ttys123", "vared -cp 'widget-ready ' sample"]:
    with tempfile.TemporaryDirectory() as directory:
        check(Path(directory), mode)
