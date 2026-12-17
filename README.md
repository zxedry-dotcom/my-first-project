# រឿងខ្មែរ v2 — Website + PWA លក់វីដេអូរឿងខ្មែរជាភាគ

ហាងអនឡាញសម្រាប់លក់ **រឿង AI** និង **រឿងយាយខ្មែរប្រពៃណី** ជាវីដេអូច្រើនភាគ។
អ្នកគ្រប់គ្រង (Admin) ផ្ទុករឿង និងភាគខ្លួនឯងបាន កំណត់តម្លៃបាន អតិថិជនមានគណនីផ្ទាល់ខ្លួន ទិញរួចដោះសោមើលគ្រប់ភាគភ្លាម។

---

## ១. លក្ខណៈពិសេស

### អតិថិជន (Storefront PWA)
- ចុះឈ្មោះដោយ **លេខទូរសព្ទ + ពាក្យសម្ងាត់** (ចូល / ចេញ / មើលលំដាប់របស់ខ្ញុំ)
- តម្រៀបតាមក្រុម៖ រឿង AI / រឿងយាយខ្មែរ / ផ្សេងៗ + ស្វែងរក
- មួយរឿងមាន **ច្រើនភាគ** (អាច ១០០+ ភាគ)
- **ភាគឥតគិតថ្លៃ** ចាក់បានភ្លាម · ភាគបង់ប្រាក់បិទសោរ រហូតទិញរួច
- ទិញ **មួយដងដោះសោគ្រប់ភាគ** នៃរឿងនោះ
- **ចាក់វីដេអូផ្ទាល់ក្នុងវេបសាយ / App** — មានអ្នកចាក់ (player) ខាងលើបញ្ជីភាគ ព្រមប៊ូតុង **ភាគមុន / ភាគបន្ទាប់**; ភាគឥតគិតថ្លៃចាក់បានភ្លាម ភាគបង់ប្រាក់បើកដោយស្វ័យប្រវត្តិក្រោយ Admin បញ្ជាក់ប្រាក់ (មិនត្រូវបើកកម្មវិធីផ្សេង)
- លំដាប់ទិញមាន **កូដបញ្ជាទិញ** (ឧ. `RG-20261217-03FB`) ប៊ូតុង **Telegram ផ្ញើកូដដោយស្វ័យប្រវត្តិ** + QR ABA/Wing/KHQR
- ផ្នែក «លំដាប់របស់ខ្ញុំ** បង្ហាញស្ថានភាព៖ រង់ចាំបញ្ជាក់ / បានបង់ប្រាក់ / បានបោះបង់
- រចនាសម្របទូរសព្ទ ដំឡើងជា App (PWA) លើ Home Screen បានពេលមាន HTTPS

### Admin Panel (`/admin`)
- ផ្ទាំងស្ថិតិ៖ ចំនួនរឿង ភាគវីដេអូ លំដាប់រង់ចាំ អតិថិជន
- **រឿង + ភាគ**៖
  - បង្កើតរឿង (ចំណងជើង ក្រុម តម្លៃ រូបគម្រប ការពិពណ៌នា)
  - **ផ្ទុកវីដេអូជាដុំ**៖ ជ្រើសឯកសារ MP4 ច្រើនឯកសារ (១០០+ ឯកសារក៏បាន) តែម្តង ប្រព័ន្ធរាប់លេខភាគ (១, ២, ៣…) ស្វ័យប្រវត្តិ; ភាគនីមួយៗណែនាំប្រហែល ១–៤ នាទី
  - ក្រោយរក្សាទុករឿងថ្មី ប្រព័ន្ធ**បើកផ្ទាំងគ្រប់គ្រងភាគផ្ទុកជាដុំភ្លាម**; រឿងដែលទទេមានសារណែនាំច្បាស់លាស់
  - កែឈ្មោះភាគ · ធីកភាគណាឥតគិតថ្លៃ · ជំនួសវីដេអូ · ផ្លាស់លំដាប់ ↑↓ · លុបភាគ
- **លំដាប់ទិញ**៖ ឃើញកូដ អតិថិជន រឿង តម្លៃ ស្ថានភាព → ចុះ **បញ្ជាក់ទទួលប្រាក់** ភ្លាមគណនីអតិថិជនដោះសោ ឬ **បោះបង់**
- **អតិថិជន**៖ បញ្ជីលេខទូរសព្ទ/ឈ្មោះ ចំនួនលំដាប់ និងប៊ូតុងកំណត់ពាក្យសម្ងាត់ឡើងវិញ
- **ការកំណត់ហាង**៖ ឈ្មោះ ពាក្យស្លោក រូបិយប័ណ្ណ Telegram/Facebook/ទូរសព្ទ · ផ្ទុក QR ABA/Wing/KHQR · (ជាជម្រើស) Telegram Bot Token + Chat ID
- ផ្លាស់ពាក្យសម្ងាត់ Admin ផ្ទាល់

---

## ២. តម្រូវការ

- **Node.js ≥ 18** (សាកល្បងលើ Node 22)
- គ្មាន database ខាងក្រៅ៖ ទិន្នន័យក្នុង `data/db.json` វីដេអូក្នុង `uploads/`
- កញ្ចប់ `ffmpeg-static` (`npm install` ដំឡើងដោយស្វ័យប្រវត្តិ) បម្លែងវីដេអូ iPhone HEVC/H.265 ទៅ **H.264/AAC MP4** ដែល browser ទាំងអស់ចាក់បាន

## ៣. ដំណើរការលើកុំព្យូទ័រ

**វិធីរហ័ស (Windows)៖** ចុចពីរដងឯកសារ `start-shop.bat` — វាដំឡើង dependencies លើកដំបូង រួចចាប់ផ្ដើម server ឱ្យភ្លាម។

**ឬដោយដៃ៖**

```bash
npm install
npm start
```

| ទំព័រ | អាសយដ្ឋាន |
|---|---|
| ហាងអតិថិជន | http://localhost:3000/ |
| Admin Panel | http://localhost:3000/admin |

**Admin ដើម៖** `admin` / `admin123` — ត្រូវផ្លាស់ប្តូរភ្លាមក្នុងម៉ឺនុយ «ផ្លាស់ពាក្យ Admin»។

### ៣.១ បើកដំណើរការលើ Windows ឲ្យនៅ ២៤ ម៉ោង (មូលដ្ឋាន)

- ប្រើ `start-shop-forever.bat` ជំនួស bat ធម្មតា៖ បើ server គាំង/ចេញ វារង់ចាំ ៨ វិនាទី រួចចាប់ផ្ដើមឡើងវិញដោយស្វ័យប្រវត្តិ។
- Shortcut `RorngKhmerShop247.lnk` ត្រូវដាក់ក្នុង Startup Folder រួចហើយ ដើម្បីបើកដំណើរការពេលចូល Windows។
- កុំព្យូទ័រលើភ្លើង (AC) ត្រូវបានកំណត់កុំឲ្យចូល sleep/hibernate/disk-stop។ ពេលបើកថ្មី (battery) វានៅតែ sleep ធម្មតា ដើម្បីការពារថ្មី។
- **ដែនកំណត់៖** វាដំណើរការបានលុះត្រាតែ PC នេះបើក ភ្លើងមិនដាច់ និងអ៊ីនធឺណិតមិនដាច់។ បិទ PC / log out ដោយផ្ដាច់ process / ដាច់ភ្លើង ហាងនឹងឈប់។ សម្រាប់អតិថិជនខាងក្រៅ Wi-Fi ត្រូវប្រើ Cloud ២៤/៧ (ផ្នែក ៧)។

---

## ៤. លំហូរប្រើប្រាស់

### ៤.១ រៀបចំរឿង និងភាគ (Admin)
1. **រឿង + ភាគ** → **+ បន្ថែមរឿងថ្មី** → ដាក់ចំណងជើង ក្រុម តម្លៃ រូបគម្រប → **រក្សាទុករឿង**
2. ប្រព័ន្ធបើក **គ្រប់គ្រងភាគ** ភ្លាមៗ (បើមិនទេ ចុះប៊ូតុង **ភាគ (N)** លើរឿងនោះ)
3. ក្នុងប្រអប់ **ផ្ទុកវីដេអូជាដុំ** ជ្រើសឯកសារ MP4 ច្រើនឯកសារ (រៀបឈ្មោះ 01.mp4, 02.mp4…; ភាគនីមួយៗប្រហែល ១–៤ នាទី) → ចុះ **ផ្ទុកជាដុំចាប់ពីភាគបន្ទាប់**
4. ប្រព័ន្ធដាក់លេខភាគស្វ័យប្រវត្តិ; កែឈ្មោះភាគ ធីកឥតគិតថ្លៃ ឬផ្លាស់ ↑↓ តាមក្រោយបាន
5. ធីក **បោះពុម្ពបង្ហាញហាង** លើរឿង រួចវាមើលឃើញភ្លាម

### ៤.២ កំណត់ទូទាត់ និងទំនាក់ទំនង (Admin)
- **ការកំណត់ហាង** → ផ្ទុក QR ABA / Wing / KHQR (ថតពីកម្មវិធីធនាគារ)
- បំពេញ Telegram (ឈ្មោះ ឬតំណ t.me/...) Facebook លេខទូរសព្ទ
- (ជម្រើស) **Bot Token + Chat ID**៖
  - បើក @BotFather → `/newbot` ទទួល token
  - បើក @userinfobot ផ្ញើ /start ទទួល chat id
  - ផ្ទុកចូលទីនេះ — ប្រព័ន្ធផ្ញើដំណឹងលំដាប់ថ្មី និងសារបញ្ជាក់ប្រាក់ទៅ Telegram Admin ដោយស្វ័យប្រវត្តិ

### ៤.៣ ដំណើរការរបស់អតិថិជន
1. ចុះឈ្មោះ (លេខទូរសព្ទ + ពាក្យសម្ងាត់) → ចូលគណនី
2. មើលភាគឥតគិតថ្លៃសាកល្បង
3. ចុះ **ទិញរឿងនេះ** → បង្កើតលំដាប់មាន **កូដ RG-…**
4. ស្កែន QR ផ្ទេរ → ចុះប៊ូតុង **Telegram** (កូដ + ចំណងជើងរឿងបញ្ជូនទៅ Admin ជាស្វ័យប្រវត្តិ) ភ្ជាប់ភស្តុតាងផ្ទេរ
5. Admin ចុះ **បញ្ជាក់ទទួលប្រាក់** → ទំព័ររឿងដោះសោគ្រប់ភាគភ្លាម
6. អតិថិជនចុចភាគណាមួយក្នុង **អ្នកចាក់វីដេអូក្នុង App** បានតែម្តង (ប៊ូតុងភាគមុន/បន្ទាប់រុញឆ្លងភាគ) ហើយមើលលំដាប់ផ្ទាល់បានក្នុងម៉ឺនុយ «លំដាប់របស់ខ្ញុំ»

---

## ៥. ការទូទាត់

**កំណែនេះដំណើរការជា៖** ភ្ញៀវស្កែន QR (ABA/Wing/KHQR) → ផ្ញើកូដលំដាប់ + ភស្តុតាងមក Telegram → Admin បញ្ជាក់ដោយដៃ → ដោះសោ។
រហូតនេះមិនត្រូវការគណនីអាជីវកម្មធនាគារទេ។

**ការបង់ប្រាក់ស្វ័យប្រវត្តិពេញលេញ (API/Webhook)** ត្រូវការ Merchant ID / API Key ពី ABA Pay, Wing ឬ KHQR។
រចនាសម្ព័ន្ធលំដាប់ (`status: pending → paid`) បានរៀបចំទុករួចហើយ — ពេលមានលេខសម្គាល់ធនាគារ អាចបន្ថែម endpoint ផ្ទៀងផ្ទាត់បង់ប្រាក់ ហើយកំណត់ `paid` ដោយស្វ័យប្រវត្តិបានភ្លាម មិនចាំបាច់សាងសង់ថ្មីឡើងវិញទេ។

> ចំណាំបច្ចេកទេស៖ វីដេអូភាគបង់ប្រាក់ត្រូវបានបម្រើតាម endpoint ដែលត្រូវ**ចូលគណនី និងមានលំដាប់បានបង់** (មិនចែកតំណផ្ទាល់ទេ)។ ព្រោះ`<video>` បន្ថែម Bearer header មិនបាន ទើបកម្មវិធីភ្ជាប់ token ក្នុង URL stream (`?token=…`) — កុំចែកតំណនេះឲ្យអ្នកដទៃ ព្រោះវាដូចសោចូល។ សម្រាប់ការពារចម្លងបន្ថែមទឹកសញ្ញា (watermark) លើវីដេអូផង។

> **ទម្រង់វីដេអូ៖** គាំទ្រ MP4 (H.264 + AAC) ជាចម្បង។ វីដេអូ iPhone ថតដើមជា HEVC/H.265 (Chrome/Firefox/Android ខ្លះចាក់មិនបាន) — ប្រព័ន្ធបម្លែងទៅ H.264 ស្វ័យប្រវត្តិក្នុងពេលផ្ទុកថ្មី។ ឯកសារចាស់ៗដែលផ្ទុករួចហើយ ដំណើរការម្តងៗ៖ `node convert-existing-videos.mjs` (រំលងឯកសារដែលជា H.264 រួចហើយ)។

> **ការពារទិន្នន័យ៖** រាល់ការរក្សា DB ថ្មីមាន auto-backup ក្នុង `data/backups/` (រក្សា ២០ ចុងក្រោយ)។ ពេលលុយរឿង/ភាគពី Admin ឯកសារវីដេអូមិនត្រូវលុយទេ ដើម្បីកុំឲ្យបាត់ដោយចៃដន្យ។ បើ DB បាត់ភាគ តែឯកសារ MP4 នៅក្នុង `uploads/episodes/` ដំណើរការ `node restore-episodes-from-files.mjs` ដើម្បីភ្ជាប់វិញ (safe ហើយអាចរត់ម្តងហើយម្តងទៀត)។

## ៦. ដំឡើងជា App លើទូរសព្ទអតិថិជន (PWA)

ត្រូវបង្ហោះលើ **HTTPS** ជាមុន (localhost មិនអាច Install បានទេ)។

- **Android (Chrome)**៖ បើក URL ហាង → ម៉ឺនុយ `⋮` → **Install app / Add to Home screen**
- **iPhone (Safari)**៖ បើក URL ក្នុង Safari → រូប **Share** → **Add to Home Screen**

កម្មវិធីនឹងលេចជា Icon «រឿងខ្មែរ» បើកពេញអេក្រង់ដូច App ធម្មតា។

### ៦.១ APK Android (ជាជម្រើស — មិនមែនចាំបាច់សម្រាប់ដំណើរការដំបូង)

PWA ខាងលើគឺជាវិធីលឿនបំផុតដើម្បីឲ្យអតិថិជន «បើកដូច App» ទាំង Android និង iOS។ បើត្រូវការឯកសារ `.apk` ដោនឡូដផ្ទាល់៖

1. ត្រូវមាន URL **HTTPS ស្ថិតស្ថាន** លើ cloud ជាមុន (ផ្នែក ៧) ព្រោះ APK/WebView ត្រូវភ្ជាប់ server ពិតជានិច្ច។
2. ត្រូវការឧបករណ៍៖ JDK 17, Android Studio/SDK, Gradle; អាចបង្កើតដោយ Bubblewrap (Trusted Web Activity) ឬ Capacitor។
3. ពេល URL ស្ថិតស្ថានហើយ បង្កើត APK ដោយចង `https://YOUR-DOMAIN/` បន្ទាប់មុនចែក `.apk` ឲ្យអតិថិជនដំឡើង (ត្រូវអនុញ្ញាត Install unknown apps លើ Android)។
4. PWA អាចដាក់ដំណើរការមុន APK បានភ្លាម; APK ចាំបង្កើតក្រោយពេលមានអតិថិជនពិត និង URL ស្ថិតស្ថាន។

### ៦.២ សាកល្បងក្នុង Wi-Fi ដូចគ្នា (មិនមែន App សាធារណៈ)

ទូរសព្ទដែលភ្ជាប់ Wi-Fi ដូចកុំព្យូទ័រអាចបើក `http://<LAN-IP-PC>:3000/` (ឧ. `http://192.168.100.38:3000/`) ដើម្បីសាកល្បងមើលវីដេអូបាន ប៉ុន្តែ HTTP លើ LAN មិនមែន secure HTTPS ដូច្នេះ browser នឹងមិនផ្ដល់ Install PWA ពេញលេញទេ។ អតិថិជននៅខាងក្រៅ Wi-Fi នេះក៏ចូលមិនបានដែរ។

## ៧. ដាក់ដំណើរការលើអ៊ីនធឺណិត ២៤/៧ (Deployment)

ឯកសារ និងស្គ្រីបលម្អិត៖ `deploy/README.md` (ធៀប Render vs VPS), `deploy/RENDER.md`, `deploy/VPS.md`, `deploy/vps/deploy-vps.ps1`, `deploy/vps/setup-vps.sh`, `deploy/vps/nginx-rorngkhmer.conf`។

ហាងមាន database និងវីដេអូផ្ទាល់ ដូច្នេះកុំប្រើ hosting ឥតគិតថ្លៃដែលដេកលងពេលទំនេរ ឬលុប disk ពេល redeploy។ សម្រាប់ហាងពិតត្រូវបាន **Persistent Disk** ឬ Object Storage។

### ៧.1 Environment Variables

| បរិស្ថាន | លំនាំដើម | អត្ថន័យ |
|---|---|---|
| `PORT` | `3000` | ព័ត៌មានលប៉័ងដែល server បើក |
| `DATA_DIR` | `./data` | ថតផ្ទុក `db.json` លើ hosting |
| `UPLOAD_ROOT` | `./uploads` | ថតមេផ្ទុក `episodes/`, `covers/`, `qr/` |
| `FFMPEG_PATH` | `ffmpeg-static` | (ជម្រើស) ចង្អុលទៅ ffmpeg លើ VPS/Docker |

លើ cloud ប្រើ៖
- `DATA_DIR=/data/db`
- `UPLOAD_ROOT=/data/uploads`

### ៧.2 Render.com (Blueprint រួចរាល់ `render.yaml`)

1. បញ្ជាក់កូដទៅ GitHub (`.gitignore` មិនបញ្ចូល `data/db.json`, វីដេអូ, `node_modules`)។
2. Render → **New → Blueprint** → ជ្រើស repository ហើយប្រើ `render.yaml`។
3. ប្រើ plan បង់ប្រាក់ (starter ឡើងទៅ) ព្រោះ free tier ដេកលង។
4. បន្ថែម Persistent Disk mount `/data` (ទំហំគ្រប់គ្រាន់សម្រាប់វីដេអូ; ៧៧ ភាគប្រហែល ២–៣ GB ឡើងទៅតាមគុណភាព)។
5. Build `npm install` · Start `npm start` · Render ផ្ដល់ HTTPS URL ដោយស្វ័យប្រវត្តិ។
6. បន្ទាប់មក បើក URL នៅលើទូរសព្ទ → **Install / Add to Home Screen**។

### ៧.3 Railway / Koyeb

- Build command: `npm install`
- Start command: `npm start`
- Volume persistent mount `/data`
- Variables: `DATA_DIR=/data/db`, `UPLOAD_ROOT=/data/uploads`

### ៧.4 VPS Ubuntu + PM2 (ត្រួតពិនិត្យផ្ទាល់)

```bash
sudo apt update
sudo apt install -y nodejs npm ffmpeg git
sudo npm install -g pm2
npm install --omit=dev
sudo mkdir -p /var/lib/rorng/data/db /var/lib/rorng/uploads
sudo DATA_DIR=/var/lib/rorng/data/db UPLOAD_ROOT=/var/lib/rorng/uploads pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

បន្ថែម Nginx reverse proxy ទៅ port `3000` និងបើក HTTPS ដោយ Certbot/Let’s Encrypt។ PM2 នឹងចាប់ផ្ដើមឡើងវិញពេល server គាំង ឬ VPS របស់ឡើងវិញ។

### ៧.5 Docker (ជម្រើស)

```bash
docker build -t rorng-khmer .
docker volume create rorng-data
docker run -d -p 3000:3000 \
  -v rorng-data:/data \
  -e DATA_DIR=/data/db \
  -e UPLOAD_ROOT=/data/uploads \
  --restart=unless-stopped \
  rorng-khmer
```

### ៧.6 ផ្ទេរទិន្នន័យ PC ទៅ Cloud

ចម្លងពី folder ម៉ាស៊ីនចាស់៖
- `data/db.json` → `/data/db/db.json`
- `uploads/episodes/`, `uploads/covers/`, `uploads/qr/` → `/data/uploads/...`

បន្ទាប់មក Restart service។ បម្រុងទុក `db.json` និង `uploads/` ជាប្រចាំ។ វីដេអូធំ ៗ គួរពិចារណា Cloudflare R2 / Cloudinary ក្នុងពេលអនាគត ដើម្បីកុំឲ្យ disk ពេញ។

## ៨. រចនាសម្ព័ន្ធថត

```
rorng-khmer-app/
├─ server.js                 # ម៉ាស៊ីនមេ Express · Auth · Orders · Episode stream · បម្លែង H.264
├─ package.json
├─ start-shop.bat            # បើកធម្មតាលើ Windows
├─ start-shop-forever.bat    # បើក 24h រួច restart ដោយស្វ័យប្រវត្តិ
├─ convert-existing-videos.mjs # ឧបករណ៍បម្លែងវីដេអូ HEVC ចាស់ៗ (4 workers)
├─ restore-episodes-from-files.mjs # ភ្ជាប់ MP4 ក្នុង episodes ទៅ DB វិញដោយសុវត្ថិភាព
├─ Procfile / render.yaml    # Deploy Render/Railway
├─ ecosystem.config.js       # PM2 លើ VPS
├─ Dockerfile / .dockerignore # Deploy Docker
├─ .env.example                # Environment variables សម្រាប់ VPS/Render
├─ deploy/README.md            # ជ្រើស Render ឬ VPS
├─ deploy/RENDER.md            # Render Blueprint + persistent disk
├─ deploy/VPS.md               # Ubuntu + PM2 + Nginx + Certbot
├─ deploy/vps/deploy-vps.ps1   # Windows script ផ្ទេរកូដ/DB/video ទៅ VPS
├─ deploy/vps/setup-vps.sh     # Install Node/PM2/ffmpeg/Nginx លើ VPS
├─ deploy/vps/nginx-rorngkhmer.conf
├─ make_icons.py
├─ data/db.json              # Admin, អតិថិជន, រឿង+ភាគ, លំដាប់ (បង្កើតស្វ័យប្រវត្តិ)
├─ uploads/
│  ├─ episodes/              # វីដេអូភាគ (Admin ផ្ទុក)
│  ├─ covers/                 # រូបគម្របរឿង
│  └─ qr/                     # QR ABA / Wing / KHQR
└─ public/
   ├─ index.html             # ហាងអតិថិជន
   ├─ admin.html            # Admin Panel
   ├─ manifest.webmanifest  # PWA
   ├─ sw.js                 # Service Worker
   ├─ css/style.css
   └─ js/
      ├─ common.js          # API helper · token 2 ប្រភេទ (Admin/អតិថិជន)
      ├─ store.js           # ហាង: ចុះឈ្មោះ/ចូល, ភាគ, លំដាប់, ទិញ
      └─ admin.js           # គ្រប់គ្រងរឿង/ភាគ/លំដាប់/អតិថិជន/ការកំណត់
```

## ៩. API សំខាន់ៗ (សម្រាប់អភិវឌ្ឍបន្ត)

| មុខងារ | Endpoint |
|---|---|
| ចុះឈ្មោះ / ចូលអតិថិជន | `POST /api/auth/register` · `POST /api/auth/login` |
| បញ្ជីរឿង / លម្អិត | `GET /api/stories` · `GET /api/stories/:id` |
| បង្កើតលំដាប់ / លំដាប់ខ្ញុំ | `POST /api/orders` · `GET /api/orders/mine` |
| ចាក់វីដេអូភាគ (ពិនិត្យសិទ្ធិ) | `GET /api/episodes/:id/stream` |
| Admin ផ្ទុកភាគជាដុំ | `POST /api/admin/stories/:id/episodes/bulk` |
| Admin បញ្ជាក់ប្រាក់ | `POST /api/admin/orders/:id/paid` |

## ១០. សុវត្ថិភាពមុនបង្ហោះសាធារណៈ

1. ផ្លាស់ប្តូរពាក្យ Admin `admin123` ជាបន្ទាន់
2. ប្រើ HTTPS ជាកំហិតលើ hosting
3. បម្រុងទុក `data/` និង `uploads/` ជាប្រចាំ
4. កុំបង្ហោះ `data/db.json` ជាសាធារណៈ
5. ពិចារណាបន្ថែម watermark លើវីដេអូបង់ប្រាក់
