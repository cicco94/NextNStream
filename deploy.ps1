# Builds the NextNStream frontend image FROM THIS FOLDER (your local code, committed or not),
# checks it, pushes it to Google Artifact Registry (+ Docker Hub) and deploys it on Cloud Run.
# Usage, in PowerShell:   .\deploy.ps1
# Needs: Docker Desktop running, `docker login` (Docker Hub) and `gcloud init` done once.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$Project    = 'score-manager-516407'
$Region     = 'europe-west1'
$Registry   = "$Region-docker.pkg.dev/$Project/nextnstream"   # Google Artifact Registry: what Cloud Run runs
$Service    = 'nextnstream-frontend'
$Image      = "$Registry/${Service}:latest"
$HubImage   = "d8rcicco94/${Service}:latest"

function Invoke-Step([string]$Title, [scriptblock]$Command) {
    Write-Host "`n==> $Title" -ForegroundColor Cyan
    & $Command
    if ($LASTEXITCODE -ne 0) { throw "Step failed: $Title" }
}

# --- Required tools: stop now rather than after a long build ---
foreach ($tool in 'docker', 'gcloud', 'curl.exe') {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        $hint = @{
            'docker'   = 'install and start Docker Desktop'
            'gcloud'   = 'install the Google Cloud CLI: winget install --id Google.CloudSDK -e, reopen the terminal, then run gcloud init'
            'curl.exe' = 'it ships with Windows 10/11: check that C:\Windows\System32 is on the PATH'
        }[$tool]
        throw "'$tool' not found: $hint"
    }
}

Write-Host "Building from: $PSScriptRoot" -ForegroundColor Yellow

# --- Artifact Registry (created automatically the first time) ---
Invoke-Step 'Enable Artifact Registry' { gcloud services enable artifactregistry.googleapis.com --project $Project }
$ErrorActionPreference = 'Continue'   # "not found" is an expected answer here, not an error
gcloud artifacts repositories describe nextnstream --location $Region --project $Project 2>&1 | Out-Null
$repoExists = ($LASTEXITCODE -eq 0)
$ErrorActionPreference = 'Stop'
if (-not $repoExists) {
    Invoke-Step 'Create the Docker repository "nextnstream" in Artifact Registry' {
        gcloud artifacts repositories create nextnstream --repository-format docker --location $Region --project $Project --description 'NextNStream images'
    }
}
Invoke-Step 'Let Docker push to Artifact Registry' { gcloud auth configure-docker "$Region-docker.pkg.dev" --quiet }

Invoke-Step "Build $Image" { docker build -t $Image -t $HubImage . }

# --- Check the image before publishing it ---
Invoke-Step 'Start a test container on http://localhost:4399' {
    docker run --rm -d -p 4399:8080 --name nns-deploy-check $Image | Out-Null
}
try {
    Start-Sleep -Seconds 3
    $headers = curl.exe -s -D - -o NUL http://localhost:4399/mfe/score-manager/remoteEntry.json
    $contacts = curl.exe -s -o NUL -w '%{http_code}' http://localhost:4399/mfe/contacts/remoteEntry.json
    if ($contacts -ne '200') { throw "contacts micro-frontend missing from the image (HTTP $contacts)" }
    $observability = curl.exe -s -o NUL -w '%{http_code}' http://localhost:4399/mfe/observability/remoteEntry.json
    if ($observability -ne '200') { throw "observability micro-frontend missing from the image (HTTP $observability)" }
    if (-not ($headers -match 'Access-Control-Allow-Origin')) {
        throw 'remoteEntry.json has no CORS header: the image does not contain docker/nginx.conf.template of this folder'
    }
    $manifest = curl.exe -s -H 'X-Fh-Requested-Host: nextnstream.web.app' -H 'X-Forwarded-Proto: https' http://localhost:4399/federation.manifest.json
    if ($manifest -notmatch 'https://nextnstream.web.app/mfe/score-manager/remoteEntry.json' -or
        $manifest -notmatch 'https://nextnstream.web.app/mfe/observability/remoteEntry.json' -or
        $manifest -notmatch 'https://nextnstream.web.app/mfe/contacts/remoteEntry.json') {
        throw "Unexpected federation.manifest.json: $manifest"
    }
    foreach ($file in 'robots.txt', 'sitemap.xml', 'og-image.jpg', 'ads.txt') {
        $code = curl.exe -s -o NUL -w '%{http_code}' "http://localhost:4399/$file"
        if ($code -ne '200') { throw "$file missing from the image (HTTP $code)" }
    }
    Write-Host 'Image check OK' -ForegroundColor Green
}
finally {
    docker stop nns-deploy-check | Out-Null
}

Invoke-Step "Push $Image" { docker push $Image }
Invoke-Step "Push $HubImage (Docker Hub, public copy)" { docker push $HubImage }

Invoke-Step 'Deploy on Cloud Run' {
    gcloud run deploy $Service --image $Image --region $Region --project $Project --allow-unauthenticated
}

# --- Check that Cloud Run really runs the image just pushed ---
$pushed = (docker inspect --format '{{range .RepoDigests}}{{println .}}{{end}}' $Image |
    Where-Object { $_ -like "$Registry/*" } | Select-Object -First 1) -replace '^.*@', ''
$revision = gcloud run services describe $Service --region $Region --project $Project --format 'value(status.latestReadyRevisionName)'
$deployed = (gcloud run revisions describe $revision --region $Region --project $Project --format 'value(status.imageDigest)') -replace '^.*@', ''
if ($deployed -eq $pushed) {
    Write-Host "Cloud Run revision $revision runs the new image ($pushed)" -ForegroundColor Green
} else {
    Write-Warning "Cloud Run revision $revision runs $deployed, but the image just pushed is $pushed"
}

Write-Host "`nDeployed $Image" -ForegroundColor Green
Write-Host 'Site: https://nextnstream.web.app'
