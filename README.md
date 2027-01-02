# KLIKI Marketing Dashboard

Web app (PWA) untuk pantau prestasi marketing media sosial KLIKI. Data dibaca **terus dari Google Sheet** setiap kali app dibuka, jadi tiada data disimpan dalam repo ini.

## Sumber data

| Sheet | Tab | Digunakan untuk |
|---|---|---|
| CONTENT SUBMIT | Tiktok, Facebook, Instagram, Youtube (dulu "… Insight"; dibaca ikut gid, jadi tukar nama tab tak jejaskan) | Views, engagement, followers / subscribers harian |
| CONTENT SUBMIT | Threads, Telegram (mula 01/10/2026; gid 307219779 / 54749228, kolum dibaca ikut nama header) | Views, follow/unfollow, followers Threads; followers, joined/left, views, shares, reactions channel Telegram |
| CONTENT SUBMIT | Supply Video V2, Customer, Before/After, Leads, Walk-in | KPI outlet |
| REPORT CONTENT DATA | Tab bulanan (JAN'26 … OKT'26) | Data per-post: content, bucket, outlet, tier |
| REPORT CONTENT DATA | LINKTREE | Klik WhatsApp, lokasi, Telegram, CTR (tahun 2026) |
| Mirror MASTER SHEET SALES OUTLET | masterFRONT (tarikh + blok lead/walk-in sahaja) | Lead & Walk-in company ikut Phone / Repair / Cash Converter |

### Lead & Walk-in company (Overview, paling atas)
- Target ikut brief **WhatsApp Leads and Walk-in Required, Okt–Dis 2026** dan **Jan–Dis 2027** (brief suku tahun 10A-10D, 2 Jan 2027; `targets.leadPlan` dalam `js/config.js`). Target berbeza setiap bulan dan setiap outlet. Kategori Phone / Repair / CC (CC = "CCTI Received" dalam brief). Pendang tiada repair.

  | Company | Okt | Nov | Dis |
  |---|---|---|---|
  | Lead (Phone / Repair / CC) | 2,580 (1,453 / 816 / 311) | 2,270 (1,254 / 705 / 311) | 2,751 (1,562 / 877 / 311) |
  | Walk-in | 1,003 (436 / 449 / 118) | 882 (376 / 387 / 118) | 1,069 (469 / 483 / 118) |

  | 2027 | Lead (Phone / Repair / CC) | Walk-in |
  |---|---|---|
  | Jan | 3,950 (2,195 / 545 / 1,210) | 1,452 (658 / 436 / 357) |
  | Feb | 3,610 (2,040 / 503 / 1,067) | 1,329 (612 / 403 / 315) |
  | Mac | 3,461 (1,966 / 499 / 997) | 1,283 (590 / 399 / 294) |
  | Apr | 4,005 (2,219 / 554 / 1,232) | 1,473 (666 / 443 / 363) |
  | Mei | 4,153 (2,287 / 577 / 1,289) | 1,528 (686 / 462 / 380) |
  | Jun | 3,602 (2,036 / 503 / 1,064) | 1,327 (611 / 402 / 314) |
  | Jul | 3,133 (1,801 / 499 / 834) | 1,185 (540 / 399 / 246) |
  | Ogo | 3,493 (1,982 / 499 / 1,012) | 1,292 (595 / 399 / 299) |
  | Sep | 3,425 (1,947 / 499 / 979) | 1,272 (584 / 399 / 289) |
  | Okt | 3,599 (2,035 / 502 / 1,062) | 1,326 (610 / 402 / 313) |
  | Nov | 4,009 (2,221 / 555 / 1,233) | 1,474 (666 / 444 / 364) |
  | Dis | 4,533 (2,460 / 637 / 1,436) | 1,671 (738 / 510 / 424) |

- Angka company & total outlet diambil terus dari brief (bukan dijumlahkan semula), jadi jumlah kategori outlet boleh beza 1 akibat pembundaran brief.
- **Hari operasi:** Alor Setar, Sg Petani, Pendang tutup Rabu; Kulim/Kelang Lama buka setiap hari (`leadPlan.closedWeekdays`). Lead hari tutup dicatat hari bekerja berikutnya.
- **Status on track** = actual ÷ jangkaan sehingga tarikh data terakhir, dengan jangkaan = jumlah (target outlet × hari operasi dah lepas ÷ hari operasi sebulan).
- **Harian** = target sehari pada hari biasa (semua outlet buka). **Perlu sehari** = jumlah baki setiap outlet ÷ baki hari operasi outlet itu. Purata kalendar brief (target ÷ hari sebulan) dipapar sebagai rujukan sahaja.
- Bulan sebelum Okt 2026 guna target lama (`leadPlan.legacy`: Lead 780 / Walk-in 360 per outlet, Pendang 570 / 180). Bulan selepas Dis 2027 tanpa entri dalam `leadPlan.months` = "target belum ditetapkan" (tiada status).
- Kulim & Kelang Lama dikira satu kedai: kolum `kul` sehingga 19/08/2026, `kll` mulai 20/08/2026.
- **Lead HQ masuk Total company** (keputusan Hafiz 22 Nov 2026): kolum `hq ONLINE POSTAGE LEAD` masuk Lead Phone, `hq BUYBACK LEAD` masuk Lead CC (company sahaja; halaman outlet tak berubah, HQ tiada walk-in). Mulai 20/12/2026 lead HQ (CRM 1 + Online Postage) datang dari tab `Murpati` lajur `crm1 LEAD PHONE/REPAIR/CC/OTHERS` dan masuk kategori masing-masing; Others tak dikira ke target. Funnel "Dari content ke kedai" dan nisbah lead / klik kekal guna lead 4 outlet supaya sepadan dengan klik WhatsApp outlet.
- **Jumlah ikut target** = Phone + Repair + CC sahaja (cincin %, status, harian, perlu sehari, scorecard, outlet, trend, funnel). **Semua (incl. others)** = Phone + Repair + CC + Others, dipapar di hero Overview sebagai "Total lead" / "Total walk-in" tanpa target. Others (kolum AF:AM masterFRONT) diisi auto dari Outlet Tracker mulai 23/10/2026 dan tiada target sendiri. Blok OVERALL dalam masterFRONT tidak dibaca (formula Lead Repair tertinggal AOR).
- MASTER SHEET asal ada angka jualan RM, jadi app **tidak** baca terus. App baca sheet mirror *KLIKI Lead Walk-in Mirror (untuk Dashboard)* (`sheets.leadDetail` dalam `js/config.js`). Sejak 24/10/2026 sheet ini ialah master sendiri (bukan lagi IMPORTRANGE): tab `masterFRONT` = DATE + 30 kolum lead/walk-in (kul, aor, sgp, pdg, kll) + 8 kolum Others. Sehingga 22/10/2026 diisi manual; mulai 23/10/2026 diisi auto setiap 5 minit oleh `mirror.gs` (`syncLiveToDashboard`) dalam Apps Script *KLIKI Outlet Tracker API*. Formula asal disimpan dalam tab `_backup_formula`.
- Jika header kolum dalam master bertukar, kemaskini julat dalam formula mirror dan nama header dalam `leadDetail.outlets`. Jika `sheets.leadDetail` = null, jumlah lead/walk-in diambil dari tab Leads / Walk-in CONTENT SUBMIT (tiada pecahan kategori).

Semua sheet yang app baca (CONTENT SUBMIT, REPORT CONTENT DATA, mirror lead/walk-in) mesti dikongsi **"Anyone with the link → Viewer"** supaya app boleh baca.

## Tukar target / tambah tab bulan baru

Semua dalam `js/config.js`:
- `targets` — target rasmi bulanan. Target lead/walk-in bulan baru: tambah entri `'YYYY-MM'` dalam `targets.leadPlan.months` (format `[phone, repair, cc, total]`).
- `monthTabs` — `gid` tab per-post ikut bulan. Bulan yang tiada dalam senarai akan dicari ikut nama tab (contoh `NOV'26`, `DIS'26`) dan disahkan ikut tarikh dalam tab.

Semua formula KPI ada dalam `js/data.js`. `js/app.js` hanya paparan.

## Struktur tab (mesyuarat bulanan)

- **Overview: Company Marketing** (halaman utama): content output (Total / POV Customer / Strategic), Total Views, Total Engagement, Follower Growth merentas TikTok, Facebook, Instagram, YouTube, WhatsApp Clicks & Leads, status KPI dan highlights. Tiada jadual outlet.
- **Content Performance**: prestasi platform, trend views bulanan, output vs target, top content, prestasi ikut TYPE / kategori / bucket, funnel TOFU-MOFU-BOFU (muncul automatik bila tab per-post ada lajur bernilai TOFU/MOFU/BOFU).
- **Status KPI** (dalam Overview): KPI capai dulu, kemudian dikejar, jauh dan tiada data (% tertinggi di atas), boleh ditapis; perubahan vs bulan lepas, insights.
- **Funnel** ("Dari content ke kedai", dalam Content): View content & Profile visit (TikTok + IG + FB) → Buka Linktree (unique) → Klik WhatsApp 4 outlet → Lead → Walk-in, dengan ratio setiap peringkat dan kotak Channel HQ (WA Online Postage, WA Buyback). Lebar bar tetap mengecil untuk visual, bukan ikut skala.
- **Outlet, Trend**: drill-down.

YouTube (tab `Youtube`, mula 24/10/2025): View, Watch Time (hrs), Impressions, CTR (%), New / Lost / Net Subscribers, diisi dari export YouTube Studio → Advanced mode, breakdown **Date**. Views YouTube masuk jumlah View content; CTR bulanan = purata berpemberat ikut impressions; YouTube tiada reach & engagement dalam export jadi tak masuk jumlah engagement; follower baru YouTube = subscriber baru.

Threads & Telegram (tab `Threads`, `Telegram`, mula 01/10/2026): platform rasmi KLIKI, jadi **masuk** jumlah views / engagement / follower baru semua platform dan View content (keputusan Hafiz 21 Nov 2026; `extraInTotal: true` dalam `js/config.js`). Followers = jumlah hujung bulan (nilai terakhir), bukan dijumlahkan. Engagement Telegram = Shares + Reactions; Threads tiada data engagement.

Peraturan data: sel kosong = tiada data (bukan 0). Views per-post (tab bulanan) tidak dicampur dengan views akaun (tab platform). Engagement FB/IG = lajur Interactions (tiada pecahan like/comment/share). Net follower hanya untuk TikTok (FB/IG tiada data unfollow).

## Pasang di phone

Buka URL GitHub Pages di phone:
- **iPhone (Safari):** Share → *Add to Home Screen*
- **Android (Chrome):** menu ⋮ → *Install app* / *Add to Home screen*

## Struktur

```
index.html            shell app
styles.css            gaya (Inter; tema hijau petrol #0D4244 dengan corak titik lead harian, milik app ini sahaja; cerah dan gelap ikut phone)
fon/inter.woff2       fon Inter, disimpan sekali supaya app sama rupa bila offline
js/config.js          ID sheet, gid tab, target
js/cover.js           id video TikTok setiap post teratas (tarikh|outlet), untuk cover dan pautan dalam Content terbaik
cover/                gambar cover 180x240. Post tanpa cover guna jubin warna. Cover baru dipasang oleh tugas berjadual cover-dashboard-marketing (setiap 2 hari)
js/data.js            fetch CSV + parse + kira KPI
js/app.js             paparan 4 tab: Overview (termasuk status KPI dan insights), Content (termasuk funnel), Outlet, Trend
sw.js                 service worker (buka laju, offline guna data terakhir)
manifest.webmanifest  maklumat app untuk "Add to Home Screen"
```
