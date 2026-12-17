# VPS Deployment Guide — រឿងខ្មែរ (Ubuntu 22/24)

VPS ផ្ដល់ការគ្រប់គ្រងពេញលេញ និងសមស្របសម្រាប់វីដេអូធំ។ យើងប្រើ Node 22 + PM2 + Nginx + HTTPS (Certbot)។

## តម្រូវការ

- VPS Ubuntu 22.04 ឬ 24.04 (RAM យ៉ាងតិច 1 GB; 2 GB ណែនាំ)
- Disk យ៉ាងតិច 15–20 GB (វីដេអូបច្ចុប្បន្ន ~1.2 GB)
- SSH access (`root` ឬ user មាន sudo)
- Domain ដែលអាចបង្កើត A record ទៅ VPS IP (ណែនាំ)
- Windows local machine មាន `ssh`, `scp`, `tar` (មានស្រាប់ក្នុង Windows 10/11)

## ជម្រើស A៖ Deploy ស្វ័យប្រវត្តិពី Windows

1. បើក `deploy/vps/deploy-vps.ps1`
2. កែអថេរ៖

```powershell
$ServerUser = 'root'              # ឬ ubuntu
$ServerHost = '203.0.113.10'
$Domain     = 'rorngkhmer.com'
$AppDir     = '/opt/rorng-khmer'
$RemoteData = '/var/lib/rorng'
```

3. (ណែនាំ) រៀបចំ SSH key ដើម្បីកុំបញ្ចូលពាក្យសម្ងាត់ម្ដងៗ៖

```powershell
ssh-keygen -t ed25519
ssh-copy-id root@203.0.113.10
```

`ssh-copy-id` អាចមិនមានលើ Windows; អាចប្រើ `type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh root@203.0.113.10 "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"`។

4. រត់៖

```powershell
powershell -ExecutionPolicy Bypass -File deploy/vps/deploy-vps.ps1
```

Script នឹង៖

- បង្កើត tar កូដដោយមិនបញ្ចូល `node_modules`, DB ចាស់, និង media
- ផ្ទេរកូដទៅ `/opt/rorng-khmer`
- ផ្ទេរ `data/db.json` និង `uploads/` ទៅ `/var/lib/rorng/`
- រត់ `deploy/vps/setup-vps.sh` ដំឡើង Node, ffmpeg, PM2, Nginx
- ចាប់ផ្ដើម app តាម PM2

## ជម្រើស B៖ Deploy ដោយដៃ

លើ VPS៖

```bash
sudo apt update
sudo apt install -y curl git nginx ufw ffmpeg
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

ផ្ទេរកូដពី local ឧទាហរណ៍តាម git ឬ scp ទៅ `/opt/rorng-khmer`។ បន្ទាប់មក៖

```bash
cd /opt/rorng-khmer
mkdir -p /var/lib/rorng/db /var/lib/rorng/uploads/{episodes,covers,qr,misc}
# ផ្ទេរ db.json ទៅ /var/lib/rorng/db/db.json
# ផ្ទេរ uploads/* ទៅ /var/lib/rorng/uploads/
npm ci --omit=dev
DATA_DIR=/var/lib/rorng/db UPLOAD_ROOT=/var/lib/rorng/uploads FFMPEG_PATH=/usr/bin/ffmpeg \
  pm2 startOrReload ecosystem.config.js --update-env
pm2 save
pm2 startup systemd -u root --hp /root
```

Nginx៖

```bash
sudo cp deploy/vps/nginx-rorngkhmer.conf /etc/nginx/sites-available/rorng-khmer
sudo sed -i 's/YOUR_DOMAIN_OR_IP/rorngkhmer.com/g' /etc/nginx/sites-available/rorng-khmer
sudo ln -sf /etc/nginx/sites-available/rorng-khmer /etc/nginx/sites-enabled/rorng-khmer
sudo nginx -t
sudo systemctl reload nginx
```

HTTPS៖

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d rorngkhmer.com
```

## DNS

នៅ DNS provider បង្កើត៖

| Type | Name | Value |
|---|---|---|
| A | @ | VPS IPv4 |
| A | www | VPS IPv4 |

រង់ចាំ DNS propagate (ជាញឹកញាប់ ៥–៦០ នាទី) មុនរត់ certbot។

## PM2 ត្រួតពិនិត្យ

```bash
pm2 list
pm2 logs rorng-khmer-shop
pm2 restart rorng-khmer-shop
pm2 save
```

PM2 នឹងចាប់ផ្ដើមឡើងវិញពេល VPS restart ហើយ `autorestart=true` ចាប់ service គាំងឡើងវិញ។

## បម្រុងទុកទិន្នន័យ

បម្រុងទុកជាប្រចាំ៖

- `/var/lib/rorng/db/db.json`
- `/var/lib/rorng/uploads/`

ម៉ោង VPS អាចរៀប `cron` រៀងរាល់យប់ ចម្លង DB និង manifest media ទៅ S3/R2/Google Drive។

## សុវត្ថិភាពក្រោយដំណើរការ

1. ផ្លាស់ពាក្យ Admin នៅ `/admin`។
2. បើក UFW: allow OpenSSH, 80, 443 បិទ ports ផ្សេង។
3. ប្រើ SSH key បិទ password login។
4. រក្សា `npm audit` និង system packages ឱ្យទាន់សម័យ។
5. បិទ exposure ដោយផ្ទាល់ port 3000 ទៅសាធារណៈ; តភ្ជាប់តាម Nginx ប៉ុណ្ណោះ។
