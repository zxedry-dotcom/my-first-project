# Deployment — Render ឬ VPS?

| | Render (Blueprint) | VPS + PM2/Nginx |
|---|---|---|
| ថែទាំ | តិច; Render គ្រប់គ្រង uptime/restart/SSL | ច្រើនជាង; រៀប Nginx, firewall, backup ខ្លួនឯង |
| តម្លៃ | Plan paid + persistent disk | VPS paid; ប្រើដើមទុនថេរជាង |
| សាកល្បងលឿន | លឿនបំផុត បើត្រូវ GitHub repo | យូរជាងបន្តិច |
| វីដេអូធំ | ត្រូវ disk ធំ/object storage | គ្រប់គ្រង disk ផ្ទាល់បាន |
| ការគ្រប់គ្រង | យល់តាម Render platform | SSH/root control ពេញលេញ |

## ត្រូវការពីអ្នកមុន push បាន

### Render
- GitHub account
- Render account និងបានជ្រើស paid plan
- (ណែនាំ) domain ផ្ទាល់
- វិធីផ្ទេរ DB/video ទៅ persistent disk `/data`

មើលលម្អិត៖ [RENDER.md](RENDER.md)

### VPS
- VPS provider ផ្ទាល់ (DigitalOcean, Vultr, Hetzner, Linode, AWS Lightsail...)
- IPv4 address
- SSH username/password ឬ SSH key
- (ណែនាំ) domain + DNS A record
- Ubuntu 22/24

មើលលម្អិត៖ [VPS.md](VPS.md)
ស្គ្រីប Windows៖ [vps/deploy-vps.ps1](vps/deploy-vps.ps1)
ស្គ្រីប server៖ [vps/setup-vps.sh](vps/setup-vps.sh)
Nginx template៖ [vps/nginx-rorngkhmer.conf](vps/nginx-rorngkhmer.conf)

## លំដាយផ្ដើមដែលណែនាំ

1. Upload កូដទៅ GitHub ឬ tarball។
2. ជ្រើស Render ឬ VPS។
3. រក្សា DB/video ចាស់ក្នុង persistent volume `/data` ឬ `/var/lib/rorng`។
4. បើក HTTPS domain។
5. ផ្លាស់ Admin password បន្ទាន់។
6. ផ្ញើ URL ទៅអតិថិជន៖ Android Chrome → Install; iOS Safari → Add to Home Screen។
7. APK ពិត (`.apk`) សង់ក្រោយ URL HTTPS ស្ថិតស្ថាន។
