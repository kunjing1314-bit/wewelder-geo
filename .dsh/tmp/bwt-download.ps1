param([int]$Handle = 32316332)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$start = Get-Date
$root = [System.Windows.Automation.AutomationElement]::FromHandle([IntPtr]$Handle)
$cond = [System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::Button)
$buttons = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants,$cond)
$btn = @($buttons | Where-Object { $_.Current.Name -eq '全部下载' })[0]
if (-not $btn) { throw 'download button missing' }
'PATTERNS:'
$btn.GetSupportedPatterns() | ForEach-Object { $_.ProgrammaticName }
$pattern = $btn.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern)
$pattern.Invoke()
Start-Sleep -Seconds 10
'NEW FILES:'
Get-ChildItem 'C:\Users\Administrator\Downloads' -File | Where-Object { $_.LastWriteTime -ge $start.AddSeconds(-2) } | Select-Object Name,Length,LastWriteTime
