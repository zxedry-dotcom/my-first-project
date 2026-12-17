# Render.com Deployment Guide — រឿងខ្មែរ

Render ត្រូវការគណនី paid (Starter ឡើងទៅ) ព្រោះ free tier ដេកលង និងមិនស័ក្តិសមទទួលវីដេអូ 1.2 GB។ BluePrint `render.yaml` បានរៀបចំថាស persistent disk 10 GB រួចហើយ។

## តម្រូវការមុន

- GitHub account
- Render account (plan Starter ឬខ្ពស់ជាង)
- Domain ផ្ទាល់ (ជាជម្រើសតែណែនាំសម្រាប់ PWA/APK)
- ទំហំទំនេរគ្រប់គ្រាន់សម្រាប់វីដេអូបច្ចុប្បន្ន (~1.2 GB) និងទំនេរកើនឡើង

## ១. រៀប GitHub repository

ក្នុងថតគម្រោង៖

```bash
git init
git add .
git commit -m "Rorng Khmer shop v2"
```

`.gitignore` មិនបញ្ចូល `node_modules`, `data/db.json`, `data/backups`, និង media ក្នុង `uploads/` ឡើយ។ បង្កើត repo ឯកជនលើ GitHub រួច push។

## ២. បង្កើត Render service ពី Blueprint

1. Render Dashboard → **New → Blueprint**
2. ជ្រើស repository របស់ហាង
3. Render អាន `render.yaml` ដោយស្វ័យប្រវត្តិ៖
   - Build: `npm install`
   - Start: `npm start`
   - Env: `DATA_DIR=/data/db`, `UPLOAD_ROOT=/data/uploads`
   - Persistent disk: `/data` 10 GB
4. ជ្រើស plan Starter ឬខ្ពស់ជាង → **Apply**
5. រង់ចាំ build ពីរបីនាទី។

## ៣. ផ្ទេរទិន្នន័យចាស់ទៅ Render disk

កូដនៅលើ GitHub មិនមាន `db.json` ឬវីដេអូទេ។ បើចង់រក្សា 77 ភាគចាស់ ត្រូវបញ្ជូនទៅ disk `/data`។

វិធីងាយបំផុតសម្រាប់ DB តូច៖

1. Render service → **Shell**
2. បង្កើតថត៖

```bash
mkdir -p /data/db /data/uploads/episodes /data/uploads/covers /data/uploads/qr
```

3. ប្រើ Render dashboard file upload ឬ SSH/rsync តាម documentation របស់ Render សម្រាប់ផ្ទេរ៖
   - `data/db.json` → `/data/db/db.json`
   - `uploads/episodes/*` → `/data/uploads/episodes/`
   - `uploads/covers/*` → `/data/uploads/covers/`
   - `uploads/qr/*` → `/data/uploads/qr/`

វីដេអូធំ 1.2 GB គួរប្រើ rsync/SCP តាមផ្លាហ្សែលរបស់ Render ហើយអាចចំណាយពេលច្រើនអាស្រ័យ upload speed។

## ៤. Restart និងពិនិត្យ

បន្ទាប់ពីផ្ទេរ data រួច → **Manual Deploy → Clear build cache & Deploy** (ឬ Restart)។

ពិនិត្យ៖

- `GET https://SERVICE.onrender.com/api/stories`
- `GET https://SERVICE.onrender.com/api/stories/2` គួរឃើញ 77 episodes
- ភាគឥតគិតថ្លៃចាក់បាន
- `https://SERVICE.onrender.com/admin` ចូលបានដោយ Admin

## ៥. Domain + HTTPS

Render ផ្ដល់ HTTPS សម្រាប់ `.onrender.com` ដោយស្វ័យប្រវត្តិ។ សម្រាប់ domain ផ្ទាល់៖

1. Render → service → **Settings → Domains** → Add Custom Domain
2. បង្កើត CNAME record នៅ DNS provider ចង domain ទៅ Render
3. រង់ចាំ Render បញ្ហា SSL certificate

HTTPS គឺតម្រូវសម្រាប់ Install PWA លើ Android/iOS។

## ៦. ក្រោយដំណើរការ

1. ចូល `/admin` ផ្លាស់ពាក្យ Admin ពី `admin123`។
2. កំណត់ QR, Telegram, និង bot token/chat ID នៅ Settings។
3. បម្រុងទុក `db.json` និង `uploads/` ប្រចាំថ្ងៃ/សប្ដាហ៍។
4. បើ volume ជិតពេញ ផ្លាស់វីដេអូធំៗទៅ Cloudflare R2 / Cloudinary ហើយកែ storage adapter ជាជំហានបន្ទាប់។

## កម្រិតសុវត្ថិភាព

- កុំប្រើ plan free ផលិតកម្ម។
- កុំធ្វើ repo វីដេអូ និង `db.json` ជាសាធារណៈ។
- បិទ/ផ្លាស់ពាក្យ Admin ភ្លាមមុនបើក URL ឲ្យអតិថិជន។
- Payment auto unlock ត្រូវភ្ជាប់ ABA/Wing/KHQR API ពេលមាន merchant credentials។
