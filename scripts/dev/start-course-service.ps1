<#
.SYNOPSIS
    Securely launches Learnora Course Service on port 8081 using process-scoped
    MySQL credentials prompted interactively from the terminal.

.DESCRIPTION
    Sets DB_USERNAME to 'learnora_course_app', prompts for DB_PASSWORD with
    Read-Host -AsSecureString, converts the password in memory only immediately
    before starting the Spring Boot Maven Wrapper, and clears all credential
    variables and restores the original working directory in a finally block.
#>

$ErrorActionPreference = 'Stop'

$originalLocation = Get-Location
$hadDbUsername = Test-Path Env:DB_USERNAME
$priorDbUsername = if ($hadDbUsername) { $env:DB_USERNAME } else { $null }
$hadDbPassword = Test-Path Env:DB_PASSWORD
$priorDbPassword = if ($hadDbPassword) { $env:DB_PASSWORD } else { $null }
$hadServerPort = Test-Path Env:SERVER_PORT
$priorServerPort = if ($hadServerPort) { $env:SERVER_PORT } else { $null }

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$courseServiceDir = Join-Path $repoRoot 'backend\course-service'
$mvnwPath = Join-Path $courseServiceDir 'mvnw.cmd'

if (-not (Test-Path $mvnwPath)) {
    throw "Maven Wrapper not found at '$mvnwPath'."
}

$bstr = [IntPtr]::Zero
$plainPassword = $null

try {
    $dbUser = 'learnora_course_app'
    $securePassword = Read-Host -Prompt "Enter MySQL password for '$dbUser'@127.0.0.1" -AsSecureString

    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    $plainPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringUni($bstr)

    if ([string]::IsNullOrWhiteSpace($plainPassword)) {
        throw 'Password cannot be empty. Aborting Course Service startup.'
    }

    $env:DB_USERNAME = $dbUser
    $env:DB_PASSWORD = $plainPassword
    $env:SERVER_PORT = '8081'

    $plainPassword = $null
    if ($bstr -ne [IntPtr]::Zero) {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
        $bstr = [IntPtr]::Zero
    }

    Write-Host ''
    Write-Host 'Starting Learnora Course Service...' -ForegroundColor Cyan
    Write-Host "  Database User : $dbUser@127.0.0.1"
    Write-Host '  Target Schema : learnora_course_db'
    Write-Host '  Service URL   : http://localhost:8081'
    Write-Host '  Press Ctrl+C to stop the service.' -ForegroundColor DarkGray
    Write-Host ''

    Set-Location $courseServiceDir
    & $mvnwPath spring-boot:run
}
finally {
    $plainPassword = $null
    if ($bstr -ne [IntPtr]::Zero) {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
        $bstr = [IntPtr]::Zero
    }

    if ($hadDbUsername) {
        $env:DB_USERNAME = $priorDbUsername
    } else {
        Remove-Item Env:DB_USERNAME -ErrorAction SilentlyContinue
    }

    if ($hadDbPassword) {
        $env:DB_PASSWORD = $priorDbPassword
    } else {
        Remove-Item Env:DB_PASSWORD -ErrorAction SilentlyContinue
    }

    if ($hadServerPort) {
        $env:SERVER_PORT = $priorServerPort
    } else {
        Remove-Item Env:SERVER_PORT -ErrorAction SilentlyContinue
    }

    Set-Location $originalLocation
}
