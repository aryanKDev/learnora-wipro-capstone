<#
.SYNOPSIS
    Securely launches Learnora Auth Service on port 8080 using process-scoped
    MySQL, JWT, and optional development Admin bootstrap credentials prompted
    interactively from the terminal.

.DESCRIPTION
    Sets DB_USERNAME to 'learnora_auth_app', prompts for DB_PASSWORD and
    JWT_SECRET with Read-Host -AsSecureString, optionally prompts to set
    process-scoped LEARNORA_ADMIN_EMAIL and LEARNORA_ADMIN_PASSWORD for
    controlled development ADMIN bootstrapping, converts secrets in memory only
    immediately before starting the Spring Boot Maven Wrapper, and clears all
    sensitive buffers, credential variables, and working directory changes in a
    finally block.
#>

$ErrorActionPreference = 'Stop'

function Clear-BstrPointer {
    param([ref]$BstrRef)
    if ($BstrRef.Value -ne [IntPtr]::Zero) {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($BstrRef.Value)
        $BstrRef.Value = [IntPtr]::Zero
    }
}

function Restore-EnvVar {
    param(
        [string]$Name,
        [bool]$HadOriginal,
        [string]$OriginalValue
    )
    if ($HadOriginal) {
        Set-Item -Path "Env:$Name" -Value $OriginalValue
    } else {
        Remove-Item -Path "Env:$Name" -ErrorAction SilentlyContinue
    }
}

$originalLocation = Get-Location
$hadDbUsername = Test-Path Env:DB_USERNAME
$priorDbUsername = if ($hadDbUsername) { $env:DB_USERNAME } else { $null }
$hadDbPassword = Test-Path Env:DB_PASSWORD
$priorDbPassword = if ($hadDbPassword) { $env:DB_PASSWORD } else { $null }
$hadJwtSecret = Test-Path Env:JWT_SECRET
$priorJwtSecret = if ($hadJwtSecret) { $env:JWT_SECRET } else { $null }
$hadServerPort = Test-Path Env:SERVER_PORT
$priorServerPort = if ($hadServerPort) { $env:SERVER_PORT } else { $null }
$hadAdminEmail = Test-Path Env:LEARNORA_ADMIN_EMAIL
$priorAdminEmail = if ($hadAdminEmail) { $env:LEARNORA_ADMIN_EMAIL } else { $null }
$hadAdminPassword = Test-Path Env:LEARNORA_ADMIN_PASSWORD
$priorAdminPassword = if ($hadAdminPassword) { $env:LEARNORA_ADMIN_PASSWORD } else { $null }

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$authServiceDir = Join-Path $repoRoot 'backend\auth-service'
$mvnwPath = Join-Path $authServiceDir 'mvnw.cmd'

if (-not (Test-Path $mvnwPath)) {
    throw "Maven Wrapper not found at '$mvnwPath'."
}

$dbBstr = [IntPtr]::Zero
$jwtBstr = [IntPtr]::Zero
$adminBstr = [IntPtr]::Zero
$plainDbPassword = $null
$plainJwtSecret = $null
$plainAdminPassword = $null

try {
    $dbUser = 'learnora_auth_app'
    $secureDbPassword = Read-Host -Prompt "Enter MySQL password for '$dbUser'@127.0.0.1" -AsSecureString
    $secureJwtSecret = Read-Host -Prompt 'Enter HS256 JWT_SECRET (minimum 32 characters)' -AsSecureString

    $dbBstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureDbPassword)
    $plainDbPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringUni($dbBstr)

    $jwtBstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureJwtSecret)
    $plainJwtSecret = [System.Runtime.InteropServices.Marshal]::PtrToStringUni($jwtBstr)

    if ([string]::IsNullOrWhiteSpace($plainDbPassword)) {
        throw 'Database password cannot be empty. Aborting Auth Service startup.'
    }
    if ([string]::IsNullOrWhiteSpace($plainJwtSecret) -or ([System.Text.Encoding]::UTF8.GetByteCount($plainJwtSecret) -lt 32)) {
        throw 'JWT_SECRET must be at least 32 UTF-8 bytes (256 bits) for HS256 signing.'
    }

    $bootstrapResponse = (Read-Host -Prompt 'Do you want to bootstrap a development ADMIN account? (Y/N)').Trim()
    $bootstrapAdmin = $false
    $adminEmail = $null

    if ($bootstrapResponse -match '^(?i)y(es)?$') {
        $bootstrapAdmin = $true
        $rawAdminEmail = Read-Host -Prompt 'Enter development ADMIN email'
        $adminEmail = if ($null -ne $rawAdminEmail) { $rawAdminEmail.Trim() } else { '' }

        $emailPattern = '^[^@\s]+@[^@\s]+\.[^@\s]+$'
        if ([string]::IsNullOrWhiteSpace($adminEmail) -or ($adminEmail -notmatch $emailPattern)) {
            throw 'Invalid ADMIN email format. Aborting Auth Service startup.'
        }
        try {
            $parsedMail = [System.Net.Mail.MailAddress]::new($adminEmail)
            if ($parsedMail.Address -ne $adminEmail) {
                throw 'ADMIN email must be a plain email address without display name.'
            }
        }
        catch {
            throw 'Invalid ADMIN email format. Aborting Auth Service startup.'
        }

        $secureAdminPassword = Read-Host -Prompt 'Enter development ADMIN password (minimum 8 characters)' -AsSecureString
        $adminBstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureAdminPassword)
        $plainAdminPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringUni($adminBstr)

        if ([string]::IsNullOrWhiteSpace($plainAdminPassword) -or $plainAdminPassword.Length -lt 8) {
            throw 'ADMIN bootstrap password must be at least 8 characters. Aborting Auth Service startup.'
        }
    }
    elseif (-not [string]::IsNullOrWhiteSpace($bootstrapResponse) -and ($bootstrapResponse -notmatch '^(?i)n(o)?$')) {
        throw "Invalid choice '$bootstrapResponse'. Enter Y or N."
    }

    $env:DB_USERNAME = $dbUser
    $env:DB_PASSWORD = $plainDbPassword
    $env:JWT_SECRET = $plainJwtSecret
    $env:SERVER_PORT = '8080'

    if ($bootstrapAdmin) {
        $env:LEARNORA_ADMIN_EMAIL = $adminEmail
        $env:LEARNORA_ADMIN_PASSWORD = $plainAdminPassword
    } else {
        Remove-Item Env:LEARNORA_ADMIN_EMAIL -ErrorAction SilentlyContinue
        Remove-Item Env:LEARNORA_ADMIN_PASSWORD -ErrorAction SilentlyContinue
    }

    $plainDbPassword = $null
    $plainJwtSecret = $null
    $plainAdminPassword = $null
    Clear-BstrPointer -BstrRef ([ref]$dbBstr)
    Clear-BstrPointer -BstrRef ([ref]$jwtBstr)
    Clear-BstrPointer -BstrRef ([ref]$adminBstr)

    Write-Host ''
    Write-Host 'Starting Learnora Auth Service...' -ForegroundColor Cyan
    Write-Host "  Database User   : $dbUser@127.0.0.1"
    Write-Host '  Target Schema   : learnora_auth_db'
    Write-Host '  Service URL     : http://localhost:8080'
    if ($bootstrapAdmin) {
        Write-Host "  Admin Bootstrap : Enabled for $adminEmail (process-scoped; idempotent)" -ForegroundColor Yellow
    } else {
        Write-Host '  Admin Bootstrap : Disabled'
    }
    Write-Host '  Press Ctrl+C to stop the service.' -ForegroundColor DarkGray
    Write-Host ''

    Set-Location $authServiceDir
    & $mvnwPath spring-boot:run
}
finally {
    $plainDbPassword = $null
    $plainJwtSecret = $null
    $plainAdminPassword = $null
    Clear-BstrPointer -BstrRef ([ref]$dbBstr)
    Clear-BstrPointer -BstrRef ([ref]$jwtBstr)
    Clear-BstrPointer -BstrRef ([ref]$adminBstr)

    Restore-EnvVar -Name 'DB_USERNAME' -HadOriginal $hadDbUsername -OriginalValue $priorDbUsername
    Restore-EnvVar -Name 'DB_PASSWORD' -HadOriginal $hadDbPassword -OriginalValue $priorDbPassword
    Restore-EnvVar -Name 'JWT_SECRET' -HadOriginal $hadJwtSecret -OriginalValue $priorJwtSecret
    Restore-EnvVar -Name 'SERVER_PORT' -HadOriginal $hadServerPort -OriginalValue $priorServerPort
    Restore-EnvVar -Name 'LEARNORA_ADMIN_EMAIL' -HadOriginal $hadAdminEmail -OriginalValue $priorAdminEmail
    Restore-EnvVar -Name 'LEARNORA_ADMIN_PASSWORD' -HadOriginal $hadAdminPassword -OriginalValue $priorAdminPassword

    Set-Location $originalLocation
}
