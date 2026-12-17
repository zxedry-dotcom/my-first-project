# រឿងខ្មែរ — Deploy ពី Windows ទៅ VPS Ubuntu
# រត់៖ powershell -ExecutionPolicy Bypass -File deploy/vps/deploy-vps.ps1

$ErrorActionPreference = 'Stop'

# ===== កែតម្លៃទាំងនេះមុនរត់ =====
$ServerUser = 'root'
$ServerHost = 'YOUR_VPS_IP_OR_DOMAIN'
$Domain = 'YOUR_DOMAIN.COM'
$AppDir = '/opt/rorng-khmer'
$RemoteData = '/var/lib/rorng'
# ================================

if ($ServerHost -eq 'YOUR_VPS_IP_OR_DOMAIN') {
  throw 'Please set $ServerHost before running this script.'
}

$ProjectRoot = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$stamp = Get-Date -Format 'yyyyMMddHHmmss'
$codeTar = Join-Path $env:TEMP ('rorng-code-' + $stamp + '.tar.gz')

Write-Host '[1/5] Building code archive (excluding node_modules, DB, videos, logs)...'
tar.exe -czf $codeTar -C $ProjectRoot `
  --exclude=node_modules `
  --exclude=logs `
  --exclude='*.zip' `
  --exclude=.git `
  --exclude=data/backups `
  --exclude=data/db.json `
  --exclude=uploads/episodes `
  --exclude=uploads/covers `
  --exclude=uploads/qr `
  .

Write-Host '[2/5] Copying code archive to VPS...'
scp $codeTar "${ServerUser}@${ServerHost}:/tmp/rorng-code.tar.gz"

Write-Host '[3/5] Extracting code on VPS...'
$remoteSetup = "set -e; mkdir -p $AppDir $RemoteData/db $RemoteData/uploads/episodes $RemoteData/uploads/covers $RemoteData/uploads/qr $RemoteData/uploads/misc; tar -xzf /tmp/rorng-code.tar.gz -C $AppDir; rm -f /tmp/rorng-code.tar.gz"
ssh "${ServerUser}@${ServerHost}" $remoteSetup

Write-Host '[4/5] Copying DB and media (videos are about 1.2 GB; this may take long)...'
scp (Join-Path $ProjectRoot 'data\db.json') "${ServerUser}@${ServerHost}:${RemoteData}/db/db.json"
scp -r (Join-Path $ProjectRoot 'uploads\episodes') "${ServerUser}@${ServerHost}:${RemoteData}/uploads/"
scp -r (Join-Path $ProjectRoot 'uploads\covers') "${ServerUser}@${ServerHost}:${RemoteData}/uploads/"
scp -r (Join-Path $ProjectRoot 'uploads\qr') "${ServerUser}@${ServerHost}:${RemoteData}/uploads/"

Write-Host '[5/5] Installing Node, PM2, ffmpeg, Nginx on VPS...'
if ($Domain -ne 'YOUR_DOMAIN.COM') {
  $cmd = "cd $AppDir && DATA_DIR=$RemoteData/db UPLOAD_ROOT=$RemoteData/uploads bash deploy/vps/setup-vps.sh $Domain"
} else {
  $cmd = "cd $AppDir && DATA_DIR=$RemoteData/db UPLOAD_ROOT=$RemoteData/uploads bash deploy/vps/setup-vps.sh"
}
ssh "${ServerUser}@${ServerHost}" $cmd

Write-Host "Done. Check http://$ServerHost/ then run: sudo certbot --nginx -d $Domain"
