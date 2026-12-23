param([Parameter(Mandatory=$true)][string]$IssuePrefix,[Parameter(Mandatory=$true)][string]$Label)
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -AssemblyName System.Windows.Forms
Add-Type @'
using System; using System.Runtime.InteropServices; public class BwtIssueNav { [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] public static extern bool SetCursorPos(int x,int y); [DllImport("user32.dll")] public static extern void mouse_event(uint f,uint x,uint y,uint d,UIntPtr e); }
'@
$h=[IntPtr]32316332
[BwtIssueNav]::SetForegroundWindow($h)|Out-Null
Start-Sleep -Milliseconds 600
function Get-Root { [System.Windows.Automation.AutomationElement]::FromHandle($h) }
function Find-IssueRow($root) {
  $rows=$root.FindAll([System.Windows.Automation.TreeScope]::Descendants,(New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::DataItem)))
  $rows | Where-Object {$_.Current.Name -like "$IssuePrefix*"} | Select-Object -First 1
}
$root=Get-Root
$row=Find-IssueRow $root
if(-not $row){
  $backName=[string]::Concat([char]0x8FD4,[char]0x56DE)
  $typeCond=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::Hyperlink)
  $nameCond=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::NameProperty,$backName)
  $both=[System.Windows.Automation.AndCondition]::new($typeCond,$nameCond)
  $back=$root.FindFirst([System.Windows.Automation.TreeScope]::Descendants,$both)
  if(-not $back){throw 'Neither issue row nor Back link found'}
  $target=($back.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)).Current.Value
  $editCond=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::Edit)
  $address=$root.FindFirst([System.Windows.Automation.TreeScope]::Descendants,$editCond)
  $address.SetFocus()
  ($address.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)).SetValue($target)
  [BwtIssueNav]::SetForegroundWindow($h)|Out-Null
  Start-Sleep -Milliseconds 400
  [System.Windows.Forms.SendKeys]::SendWait('{ENTER}')
  Start-Sleep -Seconds 6
  $root=Get-Root
  $row=Find-IssueRow $root
  for($i=0; $i -lt 10 -and -not $row; $i++){
    Start-Sleep -Seconds 2
    $root=Get-Root
    $row=Find-IssueRow $root
  }
}
if(-not $row){throw "Issue row not found: $IssuePrefix"}
($row.GetCurrentPattern([System.Windows.Automation.ScrollItemPattern]::Pattern)).ScrollIntoView()
Start-Sleep -Milliseconds 1500
$b=$row.Current.BoundingRectangle
[BwtIssueNav]::SetCursorPos([int]($b.Left+150),[int]($b.Top+$b.Height/2))|Out-Null
1..2 | ForEach-Object {[BwtIssueNav]::mouse_event(2,0,0,0,[UIntPtr]::Zero); [BwtIssueNav]::mouse_event(4,0,0,0,[UIntPtr]::Zero); Start-Sleep -Milliseconds 180}
Start-Sleep -Seconds 6
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
& 'C:\Users\Administrator\Desktop\SEO&GEO\.dsh\tmp\bwt-uia.ps1' -Label $Label -WaitSeconds 1
