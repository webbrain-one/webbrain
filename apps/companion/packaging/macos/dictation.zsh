# Source this file in an interactive zsh. Keep the helper beside this script
# inside the installed app, regardless of the shell's working directory.
[[ -o interactive ]] || return
typeset -g _webbrain_dictation_app="${${(%):-%x}:A:h:h}/MacOS/WebBrain Companion"

_webbrain_dictate() {
  emulate -L zsh
  # Only the primary command prompt, never vared, a continuation, or a paste.
  [[ $CONTEXT == start && $ZLE_RECURSIVE == 0 && -z $SSH_TTY && -z $SSH_CONNECTION ]] || return 1
  (( PENDING == 0 && KEYS_QUEUED_COUNT == 0 )) || return 1

  local transcript
  # zle -I restores canonical input, so redraw only after the stop key.
  print -ru2
  { transcript="$(command "$_webbrain_dictation_app" --terminal-dictation </dev/tty)" || return 1 } always {
    zle -I
  }
  # Leave the original line alone if the user typed ahead during transcription.
  (( PENDING == 0 && KEYS_QUEUED_COUNT == 0 )) || return 1
  [[ -n $transcript && $transcript != *[[:cntrl:]]* ]] || return 1
  LBUFFER+="$transcript"
}

zle -N webbrain-dictate _webbrain_dictate
bindkey -M emacs '^X^V' webbrain-dictate
bindkey -M viins '^X^V' webbrain-dictate
