# Run once in an interactive PowerShell session. This does not edit a profile.
#Requires -Version 5.1
#Requires -Modules PSReadLine

$chord = 'Ctrl+Shift+F9'
$exe = Join-Path $PSScriptRoot 'wbc.exe'
if ($Host.Name -ne 'ConsoleHost' -or $PSSenderInfo -or $env:SSH_CONNECTION -or
    [Console]::IsInputRedirected -or [Console]::IsOutputRedirected -or [Console]::IsErrorRedirected) {
    throw 'Open a local, interactive PowerShell console to enable dictation.'
}
if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) {
    throw 'Keep this script next to wbc.exe in the extracted Windows CLI folder.'
}
if (Get-PSReadLineKeyHandler -Chord $chord -ErrorAction Stop) {
    throw "$chord already has a binding. WebBrain left it unchanged."
}

# PSReadLine can read a batch containing both the shortcut and Enter.
# Those pending events are invisible to Console.KeyAvailable. There is no
# public queue-count API. Inspect the count only, never enumerate or consume
# keys. A version without a verifiable queue cannot enable this shortcut.
$readerType = [Microsoft.PowerShell.PSConsoleReadLine]
$singleton = $readerType.GetField('_singleton', 'NonPublic, Static')
$reader = if ($null -ne $singleton) { $singleton.GetValue($null) }
$queueField = $readerType.GetField('_queuedKeys', 'NonPublic, Instance')
if ($null -eq $reader -or $null -eq $queueField -or
    $queueField.GetValue($reader) -isnot [Collections.ICollection]) {
    throw 'This version of PSReadLine cannot verify pending input.'
}
$inputIdle = {
    param([object] $queue, [bool] $consolePending)
    return ($queue -is [Collections.ICollection] -and $queue.Count -eq 0 -and -not $consolePending)
}

# The helper returns one bounded UTF-8 line in an ASCII envelope. Treat every
# character as text, including dollar signs, quotes and shell operators.
$decode = {
    param([string] $frame)
    if ($frame -cnotmatch '\AWB1:[a-zA-Z0-9+/]{2,2668}={0,2}\z') { return }
    try {
        $bytes = [Convert]::FromBase64String($frame.Substring(4))
        $text = [Text.UTF8Encoding]::new($false, $true).GetString($bytes)
    } catch { return }
    if ([string]::IsNullOrWhiteSpace($text) -or $text -match '[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]') { return }
    return $text
}

# Inherit stdin and stderr from the terminal. Only stdout is a private pipe.
$runHelper = {
    param($program, $id)
    $start = [Diagnostics.ProcessStartInfo]::new($program, "--terminal-dictation $id")
    $start.UseShellExecute = $false
    $start.RedirectStandardOutput = $true
    $child = [Diagnostics.Process]::Start($start)
    try {
        $frame = $child.StandardOutput.ReadToEnd()
        $child.WaitForExit()
        if ($child.ExitCode -eq 0) { return $frame }
    } finally {
        $child.Dispose()
    }
}

$handler = {
    param($key, $arg)
    if (-not (& $inputIdle ($queueField.GetValue($reader)) ([Console]::KeyAvailable))) { return }
    $id = [Guid]::NewGuid().ToString('N')
    $previous = [Console]::Title
    $title = "WebBrain: hold Ctrl to dictate, release to insert, Esc cancels - $id"
    try {
        [Console]::Title = $title
        $frame = & $runHelper $exe $id
        $text = & $decode $frame
        # A queued Enter must never apply to the new draft.
        if ($text -and [Console]::Title -ceq $title -and
            (& $inputIdle ($queueField.GetValue($reader)) ([Console]::KeyAvailable))) {
            [Microsoft.PowerShell.PSConsoleReadLine]::Insert($text)
        }
    } finally {
        [Console]::Title = $previous
    }
}.GetNewClosure()

Set-PSReadLineKeyHandler -Chord $chord -BriefDescription WebBrainDictation -ScriptBlock $handler
Write-Host 'WebBrain dictation enabled here. Tap Ctrl+Shift+F9, release, then hold Ctrl to speak. Release to insert. Esc cancels.'
