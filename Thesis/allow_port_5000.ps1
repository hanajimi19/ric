<#
Run this script as Administrator to add a Windows Firewall rule allowing inbound TCP on port 5000.
Usage (run PowerShell as Administrator):
  .\allow_port_5000.ps1
#>

$ruleName = 'Allow Flask 5000'
if (-not (Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue)) {
  New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -LocalPort 5000 -Protocol TCP -Action Allow
  Write-Output "Firewall rule '$ruleName' created."
} else {
  Write-Output "Firewall rule '$ruleName' already exists."
}

# Verify listener
Test-NetConnection -ComputerName 127.0.0.1 -Port 5000
Write-Output "Run 'Test-NetConnection -ComputerName <your-ip> -Port 5000' from another device to test network access." 
