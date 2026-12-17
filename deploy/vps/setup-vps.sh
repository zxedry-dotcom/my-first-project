#!/usr/bin/env bash
# រឿងខ្មែរ — រៀបចំ VPS Ubuntu 22/24 + PM2 + Nginx
# រត់ក្នុងថតគម្រោងបន្ទាប់ពីបានផ្ទេរកូដឡើង VPS៖
#   bash deploy/vps/setup-vps.sh your-domain.com
set -euo pipefail

DOMAIN="${1:-}"
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DATA_DIR="${DATA_DIR:-/var/lib/rorng/db}"
UPLOAD_ROOT="${UPLOAD_ROOT:-/var/lib/rorng/uploads}"
NODE_MAJOR=22

echo "== រឿងខ្មែរ VPS setup =="
echo "PROJECT_DIR=$PROJECT_DIR"
echo "DATA_DIR=$DATA_DIR"
echo "UPLOAD_ROOT=$UPLOAD_ROOT"
echo "DOMAIN=${DOMAIN:-(មិនបានបញ្ជាក់; ប្រើ IP/Nginx ផ្ទាល់ជាមុន)}"

if ! command -v sudo >/dev/null 2>&1; then
  echo "ERROR: sudo មិនមាន។ រត់លើ Ubuntu/Debian ជា user មានសិទ្ធិ sudo។" >&2
  exit 1
fi

sudo apt-get update
sudo apt-get install -y curl git nginx ufw ffmpeg ca-certificates gnupg python3-certbot-nginx

if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 18 ]; then
  curl -fsSL https://deb.nodesource.com/setup_${NODE_MAJOR}.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

if ! command -v pm2 >/dev/null 2>&1; then
  sudo npm install -g pm2
fi

sudo mkdir -p "$DATA_DIR" "$UPLOAD_ROOT/episodes" "$UPLOAD_ROOT/covers" "$UPLOAD_ROOT/qr" "$UPLOAD_ROOT/misc"
sudo chown -R "$USER":"$USER" /var/lib/rorng 2>/dev/null || true

cd "$PROJECT_DIR"
npm ci --omit=dev

DATA_DIR="$DATA_DIR" UPLOAD_ROOT="$UPLOAD_ROOT" FFMPEG_PATH="/usr/bin/ffmpeg" \
  pm2 startOrReload ecosystem.config.js --update-env
pm2 save

echo
echo "== បើក PM2 ឱ្យចាប់ផ្ដើមពេល VPS កើតឡើងវិញ =="
pm2 startup systemd -u "$USER" --hp "$HOME"
echo "ចម្លង command ខាងលើដែលចាប់ផ្ដើមដោយ sudo មករត់ម្តង បន្ទាប់មករត់: pm2 save"

sudo ufw allow OpenSSH || true
sudo ufw allow 80/tcp || true
sudo ufw allow 443/tcp || true

NGINX_TEMPLATE="$PROJECT_DIR/deploy/vps/nginx-rorngkhmer.conf"
if [ -n "$DOMAIN" ]; then
  sudo cp "$NGINX_TEMPLATE" /etc/nginx/sites-available/rorng-khmer
  sudo sed -i "s/YOUR_DOMAIN_OR_IP/$DOMAIN/g" /etc/nginx/sites-available/rorng-khmer
  sudo ln -sf /etc/nginx/sites-available/rorng-khmer /etc/nginx/sites-enabled/rorng-khmer
  sudo nginx -t
  sudo systemctl reload nginx
  echo
  echo "== សូមបើក DNS A record របស់ $DOMAIN ទៅ IP នេះ រួចរត់៖ =="
  echo "sudo certbot --nginx -d $DOMAIN"
else
  echo
  echo "បន្ទាប់ពីមាន domain៖ sudo cp deploy/vps/nginx-rorngkhmer.conf /etc/nginx/sites-available/rorng-khmer"
  echo "ប្ដូរ YOUR_DOMAIN_OR_IP រួចរត់៖ sudo ln -sf /etc/nginx/sites-available/rorng-khmer /etc/nginx/sites-enabled/rorng-khmer && sudo nginx -t && sudo systemctl reload nginx"
fi

echo
echo "== ត្រូវពិនិត្យ =="
echo "1. កូដ DB old: $DATA_DIR/db.json"
echo "2. Uploads old: $UPLOAD_ROOT/episodes, covers, qr"
echo "3. ផ្លាស់ពាក្យ Admin នៅ /admin"
echo "4. បើក URL តាមរយៈ Nginx/HTTPS"
