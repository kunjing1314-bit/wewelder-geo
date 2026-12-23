param(
  [string]$Label = 'page',
  [string]$TabContains = '',
  [string]$MenuItem = '',
  [string]$RowContains = '',
  [int]$WaitSeconds = 6
)
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$desktop = [System.Windows.Automation.AutomationElement]::RootElement
$win = $desktop.FindAll([System.Windows.Automation.TreeScope]::Children, [System.Windows.Automation.Condition]::TrueCondition) | Where-Object { $_.Current.ClassName -eq 'Chrome_WidgetWin_1' -and $_.Current.Name -like '*Bing Webmaster Tools*' } | Select-Object -First 1
if (-not $win) { throw 'No BWT Chrome window found' }
$script:chromeHandle = [IntPtr]$win.Current.NativeWindowHandle
$root = [System.Windows.Automation.AutomationElement]::FromHandle($script:chromeHandle)
if ($TabContains) {
  $tabs = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::TabItem)))
  $tab = $tabs | Where-Object { $_.Current.Name -like "*$TabContains*" } | Select-Object -First 1
  if (-not $tab) { throw "Tab not found: $TabContains" }
  $pattern = $tab.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern)
  $pattern.Select()
  Start-Sleep -Seconds $WaitSeconds
  $root = [System.Windows.Automation.AutomationElement]::FromHandle($script:chromeHandle)
}
if ($MenuItem) {
  $items = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::TreeItem)))
  $item = $items | Where-Object { $_.Current.Name -eq $MenuItem } | Select-Object -First 1
  if (-not $item) { throw "Menu item not found: $MenuItem" }
  $selected = $false
  try { $item.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern).Select(); $selected = $true } catch {}
  if (-not $selected) { $item.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke() }
  Start-Sleep -Seconds $WaitSeconds
  $root = [System.Windows.Automation.AutomationElement]::FromHandle($script:chromeHandle)
}
if ($RowContains) {
  $rows = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::DataItem)))
  $row = $rows | Where-Object { $_.Current.Name -like "*$RowContains*" } | Select-Object -First 1
  if (-not $row) { throw "Data row not found: $RowContains" }
  $done = $false
  try { $row.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke(); $done = $true } catch {}
  if (-not $done) { try { $row.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern).Select(); $done = $true } catch {} }
  if (-not $done) { try { $row.GetCurrentPattern([System.Windows.Automation.LegacyIAccessiblePattern]::Pattern).DoDefaultAction(); $done = $true } catch {} }
  if (-not $done) {
    Add-Type @'
using System;
using System.Runtime.InteropServices;
public class BwtMouse {
 [DllImport("user32.dll")] public static extern bool SetCursorPos(int X, int Y);
 [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
 [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
 [DllImport("user32.dll")] public static extern void mouse_event(uint flags, uint dx, uint dy, uint data, UIntPtr extra);
}
'@
    [BwtMouse]::ShowWindow($script:chromeHandle, 9) | Out-Null
    [BwtMouse]::SetForegroundWindow($script:chromeHandle) | Out-Null
    Start-Sleep -Milliseconds 800
    $bounds = $row.Current.BoundingRectangle
    [BwtMouse]::SetCursorPos([int]($bounds.Left + 40), [int]($bounds.Top + $bounds.Height / 2)) | Out-Null
    Start-Sleep -Milliseconds 300
    [BwtMouse]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero)
    [BwtMouse]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero)
  }
  Start-Sleep -Seconds $WaitSeconds
  $root = [System.Windows.Automation.AutomationElement]::FromHandle($script:chromeHandle)
}
$lines = @()
$lines += "WINDOW: $($root.Current.Name)"
$edits = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::Edit)))
foreach ($e in $edits) {
  if ($e.Current.Name -eq '地址和搜索栏') {
    try { $lines += "URL: $($e.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern).Current.Value)" } catch {}
  }
}
$doc = $root.FindFirst([System.Windows.Automation.TreeScope]::Descendants, (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::Document)))
if (-not $doc) { throw 'No document found' }
$els = $doc.FindAll([System.Windows.Automation.TreeScope]::Descendants, [System.Windows.Automation.Condition]::TrueCondition)
foreach ($e in $els) {
  $n = $e.Current.Name
  if ($n -and $n.Trim()) { $lines += "[$($e.Current.ControlType.ProgrammaticName.Replace('ControlType.',''))] $n" }
}
$out = "C:\Users\Administrator\Desktop\SEO&GEO\.dsh\tmp\bwt-$Label.txt"
$lines | Set-Content -Path $out -Encoding UTF8
$lines | Select-Object -First 800
"OUTPUT: $out"
