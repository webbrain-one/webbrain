# Validate the binding without using the microphone or a personal profile.
param([string] $Probe)
$ErrorActionPreference = 'Stop'
$file = Join-Path $PSScriptRoot 'Enable-WebBrainDictation.ps1'
$tokens = $errors = $null
$ast = [Management.Automation.Language.Parser]::ParseFile($file, [ref]$tokens, [ref]$errors)
if ($errors.Count) { throw $errors[0] }
$decoder = $ast.Find({
    param($node)
    $node -is [Management.Automation.Language.AssignmentStatementAst] -and $node.Left.Extent.Text -eq '$decode'
}, $true)
$decode = $decoder.Right.Expression.ScriptBlock.GetScriptBlock()
function New-TestFrame([string] $value) {
    'WB1:' + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($value))
}
$literal = '$(throw "never run") ; $x | & hello ' + [char]0x0130
if ((& $decode (New-TestFrame $literal)) -cne $literal) { throw 'Changed literal' }
foreach ($bad in @('', 'WB1:!!!!', 'WB1:/w==', 'WB1:YQ==extra', (New-TestFrame "a`nb"),
        (New-TestFrame "a`rb"), (New-TestFrame "a`tb"), (New-TestFrame "a`0b"),
        (New-TestFrame ('a' + [char]0x2028)), (New-TestFrame ('a' + [char]0x202e)))) {
    if ($null -ne (& $decode $bad)) { throw 'Accepted an invalid draft' }
}
$idleNode = $ast.Find({
    param($node)
    $node -is [Management.Automation.Language.AssignmentStatementAst] -and $node.Left.Extent.Text -eq '$inputIdle'
}, $true)
$inputIdle = $idleNode.Right.Expression.ScriptBlock.GetScriptBlock()
$queue = [Collections.Generic.Queue[string]]::new()
if (-not (& $inputIdle $queue $false)) { throw 'Empty input rejected' }
if (& $inputIdle $null $false) { throw 'Unknown input queue accepted' }
if (& $inputIdle $queue $true) { throw 'Pending console input accepted' }
$queue.Enqueue('Enter')
if (& $inputIdle $queue $false) { throw 'Buffered PSReadLine Enter accepted' }
if ($queue.Count -ne 1) { throw 'The check consumed a key' }
$methods = $ast.FindAll({
    param($node)
    $node -is [Management.Automation.Language.InvokeMemberExpressionAst] -and
        $node.Static -and $node.Expression.Extent.Text -eq '[Microsoft.PowerShell.PSConsoleReadLine]'
}, $true)
if ($methods.Count -ne 1 -or $methods[0].Member.Value -ne 'Insert') { throw 'Expected only PSReadLine Insert' }
if ($Probe) {
    # The probe has a dedicated console. Check registration in that process
    # only. The placeholder is never launched and no key events are generated.
    $folder = Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid().ToString('N'))
    $null = New-Item -ItemType Directory -Path $folder
    try {
        Copy-Item -LiteralPath $file -Destination $folder
        $null = New-Item -ItemType File -Path (Join-Path $folder 'wbc.exe')
        & (Join-Path $folder 'Enable-WebBrainDictation.ps1')
        if (-not (Get-PSReadLineKeyHandler -Chord 'Ctrl+Shift+F9')) { exit 11 }
    } catch { exit 12 } finally {
        Remove-Item -LiteralPath $folder -Recurse -Force
    }
    $launcher = $ast.Find({
        param($node)
        $node -is [Management.Automation.Language.AssignmentStatementAst] -and $node.Left.Extent.Text -eq '$runHelper'
    }, $true)
    $runHelper = $launcher.Right.Expression.ScriptBlock.GetScriptBlock()
    $reply = & $runHelper $Probe ('a' * 32)
    if ((& $decode $reply) -cne 'console ok') { exit 13 }
}
Write-Host 'PSReadLine dictation binding checks passed.'
