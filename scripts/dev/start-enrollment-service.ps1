<#
.SYNOPSIS
    Securely launches Learnora Enrollment Service on port 8082 using process-scoped
    MySQL and shared HS256 JWT credentials prompted interactively from the terminal.

.DESCRIPTION
    Sets SERVER_PORT to 8082, DB_USERNAME to 'learnora_enrollment_app', and
    COURSE_SERVICE_BASE_URL to http://localhost:8081, prompts for DB_PASSWORD
    and the shared JWT_SECRET (matching Auth Service and Course Service) using
    Read-Host -AsSecureString, validates JWT_SECRET >= 32 UTF-8 bytes, runs
    Maven Wrapper spring-boot:run, and restores all environment variables and
    working directory in a finally block.
#>

$ErrorActionPreference = 'Stop'

$originalLocation = Get-Location
$hadDbUsername = Test-Path Env:DB_USERNAME
$priorDbUsername = if ($hadDbUsername) { $env:DB_USERNAME } else { $null }
$hadDbPassword = Test-Path Env:DB_PASSWORD
$priorDbPassword = if ($hadDbPassword) { $env:DB_PASSWORD } else { $null }
$hadJwtSecret = Test-Path Env:JWT_SECRET
$priorJwtSecret = if ($hadJwtSecret) { $env:JWT_SECRET } else { $null }
$hadServerPort = Test-Path Env:SERVER_PORT
$priorServerPort = if ($hadServerPort) { $env:SERVER_PORT } else { $null }
$hadCourseBaseUrl = Test-Path Env:COURSE_SERVICE_BASE_URL
$priorCourseBaseUrl = if ($hadCourseBaseUrl) { $env:COURSE_SERVICE_BASE_URL } else { $null }

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$enrollmentServiceDir = Join-Path $repoRoot 'backend\enrollment-service'
$mvnwPath = Join-Path $enrollmentServiceDir 'mvnw.cmd'

if (-not (Test-Path $mvnwPath)) {
    throw "Maven Wrapper not found at '$mvnwPath'."
}

$dbBstr = [IntPtr]::Zero
$jwtBstr = [IntPtr]::Zero
$plainDbPassword = $null
$plainJwtSecret = $null

try {
    $dbUser = 'learnora_enrollment_app'
    $secureDbPassword = Read-Host -Prompt "Enter MySQL password for '$dbUser'@127.0.0.1" -AsSecureString
    $secureJwtSecret = Read-Host -Prompt 'Enter shared HS256 JWT_SECRET (exact same secret as Auth & Course services, min 32 chars)' -AsSecureString

    $dbBstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureDbPassword)
    $plainDbPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringUni($dbBstr)

    $jwtBstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureJwtSecret)
    $plainJwtSecret = [System.Runtime.InteropServices.Marshal]::PtrToStringUni($jwtBstr)

    if ([string]::IsNullOrWhiteSpace($plainDbPassword)) {
        throw 'Database password cannot be empty. Aborting Enrollment Service startup.'
    }
    if ([string]::IsNullOrWhiteSpace($plainJwtSecret) -or ([System.Text.Encoding]::UTF8.GetByteCount($plainJwtSecret) -lt 32)) {
        throw 'JWT_SECRET must be at least 32 UTF-8 bytes (256 bits) for HS256 verification.'
    }

    $env:DB_USERNAME = $dbUser
    $env:DB_PASSWORD = $plainDbPassword
    $env:JWT_SECRET = $plainJwtSecret
    $env:SERVER_PORT = '8082'
    if (-not $hadCourseBaseUrl) {
        $env:COURSE_SERVICE_BASE_URL = 'http://localhost:8081'
    }

    $plainDbPassword = $null
    $plainJwtSecret = $null
    if ($dbBstr -ne [IntPtr]::Zero) {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($dbBstr)
        $dbBstr = [IntPtr]::Zero
    }
    if ($jwtBstr -ne [IntPtr]::Zero) {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($jwtBstr)
        $jwtBstr = [IntPtr]::Zero
    }

    Write-Host ''
    Write-Host 'Starting Learnora Enrollment Service...' -ForegroundColor Cyan
    Write-Host "  Database User  : $dbUser@127.0.0.1"
    Write-Host '  Target Schema  : learnora_enrollment_db'
    Write-Host "  Course API URL : $($env:COURSE_SERVICE_BASE_URL)"
    Write-Host '  JWT Security   : HS256 shared secret configured'
    Write-Host '  Service URL    : http://localhost:8082'
    Write-Host '  Press Ctrl+C to stop the service.' -ForegroundColor DarkGray
    Write-Host ''

    Set-Location $enrollmentServiceDir
    & $mvnwPath spring-boot:run
}
finally {
    $plainDbPassword = $null
    $plainJwtSecret = $null
    if ($dbBstr -ne [IntPtr]::Zero) {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($dbBstr)
        $dbBstr = [IntPtr]::Zero
    }
    if ($jwtBstr -ne [IntPtr]::Zero) {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($jwtBstr)
        $jwtBstr = [IntPtr]::Zero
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

    if ($hadJwtSecret) {
        $env:JWT_SECRET = $priorJwtSecret
    } else {
        Remove-Item Env:JWT_SECRET -ErrorAction SilentlyContinue
    }

    if ($hadServerPort) {
        $env:SERVER_PORT = $priorServerPort
    } else {
        Remove-Item Env:SERVER_PORT -ErrorAction SilentlyContinue
    }

    if ($hadCourseBaseUrl) {
        $env:COURSE_SERVICE_BASE_URL = $priorCourseBaseUrl
    } else {
        Remove-Item Env:COURSE_SERVICE_BASE_URL -ErrorAction SilentlyContinue
    }

    Set-Location $originalLocation
}
