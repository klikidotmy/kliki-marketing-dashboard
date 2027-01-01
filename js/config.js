// KLIKI Marketing Dashboard — konfigurasi
// Tukar ID sheet / target di sini sahaja. Tiada formula KPI dalam UI.
(function (root) {
  const CONFIG = {
    sheets: {
      contentSubmit: '1NxItlmxUlk1P1VECvarYmWUPyYRh9Ltnd6KmDpNDOec',
      reportContent: '1Q9XMBK0qBmZw8BLQT5w0pA3OC7EMFQz_ascdT50dYWI',
      // Mirror lead/walk-in dari MASTER SHEET SALES OUTLET (masterFRONT): tarikh + blok lead/walk-in setiap outlet sahaja.
      // Sheet "KLIKI Lead Walk-in Mirror (untuk Dashboard)" tarik 31 kolum sahaja guna IMPORTRANGE (tiada angka RM).
      // Jangan letak ID MASTER SHEET asal di sini: repo & site ini public.
      // Set null untuk guna jumlah dari CONTENT SUBMIT (tiada pecahan Phone/Repair/CC).
      leadDetail: '1Go5p9o2PE3xHZOhVmg1PZZZYKrqY7INaFiQ-28frz-w',
    },

    // Tab dalam CONTENT SUBMIT (gid tetap, tak bergantung pada nama tab)
    tabs: {
      tiktok:      { gid: 1028511161, range: 'A1:N2000' },
      facebook:    { gid: 720744037,  range: 'A1:G2000' },
      instagram:   { gid: 1521425497, range: 'A1:G2000' },
      // Date, View, Watch Time (hrs), Impressions, CTR (%), New / Lost / Net Subscribers (export YouTube Studio ikut tarikh)
      youtube:     { gid: 905511001,  range: 'A1:H2000' },
      supply:      { gid: 1718034587, range: 'A1:M2000' },
      beforeAfter: { gid: 492157388,  range: 'A1:D2000' },
      customer:    { gid: 1092329235, range: 'A1:E2000' },
      leads:       { gid: 1140900486, range: 'A1:E2000' },
      walkin:      { gid: 1368944537, range: 'A1:E2000' },
      // Tab baru Nov 2026 (data mula 01/10/2026). Kolum dibaca ikut NAMA header (KD.parseNamed), bukan kedudukan.
      // Threads: Date, Views, Follows, Unfollows, Net Followers, Followers (jumlah follower hujung hari)
      threads:     { gid: 307219779, range: 'A1:F2000' },
      // Telegram (channel): Date, Followers, Joined, Left, Net Growth, Views, Shares, Reactions
      telegram:    { gid: 54749228,  range: 'A1:H2000' },
    },
    // Threads & Telegram ialah platform rasmi KLIKI: MASUK jumlah views / engagement / follower baru semua platform
    // (termasuk KPI "Total view semua platform" 6M), keputusan Hafiz 21 Nov 2026. Set false untuk asingkan semula.
    extraInTotal: true,

    // Tab per-post bulanan dalam REPORT CONTENT DATA. Kunci = 'YYYY-MM'.
    // Bulan baru yang belum ada di sini akan dicari ikut nama tab (lihat monthTabNames).
    monthTabs: {
      '2025-06': 1404785294, '2025-07': 854355235, '2025-08': 425431932,
      '2025-09': 1616211774, '2025-10': 383090373, '2025-11': 1873767867,
      '2025-12': 1106743618, '2026-01': 1534333079, '2026-02': 585300308,
      '2026-03': 187278717,  '2026-04': 1100269545, '2026-05': 927526074,
      '2026-06': 867166240,  '2026-07': 203561696, '2026-08': 935231988,
      '2026-09': 1258728480, '2026-10': 1591275774, '2026-11': 192719563,
      '2026-12': 53461607,  '2027-01': 270127001,
    },
    // Calon nama tab untuk bulan yang tiada gid (contoh NOV'26, DIS'26)
    monthTabNames: {
      1: ['JAN'], 2: ['FEB'], 3: ['MAC', 'MAR'], 4: ['APR', 'APRIL'], 5: ['MEI', 'MAY'],
      6: ['JUN'], 7: ['JUL'], 8: ['OGOS', 'OGS', 'AUG'], 9: ['SEPT', 'SEP'],
      10: ['OKT', 'OCT'], 11: ['NOV'], 12: ['DIS', 'DEC'],
    },

    // year = tahun lajur bulan pertama (MAC 2026). Lajur selepas DEC dikira tahun berikutnya (JAN = 2027).
    linktree: { gid: 2026029153, range: 'A1:Z40', year: 2026 },

    // Pecahan lead & walk-in (Phone / Repair / CC / Others) ikut nama header masterFRONT.
    // others = [lead, walk-in]: kolum AF:AM, diisi auto dari Outlet Tracker mulai 23/10/2026 (tiada target).
    // Kulim tutup sementara, staf pindah ke Kelang Lama mulai 20/08/2026: dikira satu kedai (kunci KUL).
    leadDetail: {
      gid: 0, range: 'A1:AO2100',
      outlets: {
        KUL: [
          { until: '2026-08-19', lead: ['kul LEAD PHONE', 'kul LEAD REPAIR', 'kul LEAD CC'], walkin: ['kul WALK IN PHONE', 'kul WALK IN REPAIR', 'kul WALK IN CC'] },
          { from: '2026-08-20', lead: ['kll PHONE LEAD', 'kll REPAIR LEAD', 'kll CC LEAD'], walkin: ['kll PHONE WALK IN PHONE', 'kll REPAIR WALK IN REPAIR', 'kll WALK IN CC'], others: ['kll LEAD OTHERS', 'kll WALK IN OTHERS'] },
        ],
        AOR: [{ lead: ['aor LEAD PHONE', 'aor LEAD REPAIR', 'aor LEAD CC'], walkin: ['aor WALK IN PHONE', 'aor WALK IN REPAIR', 'aor WALK IN CC'], others: ['aor LEAD OTHERS', 'aor WALK IN OTHERS'] }],
        SP: [{ lead: ['sgp LEAD PHONE', 'sgp LEAD REPAIR', 'sgp LEAD CC'], walkin: ['sgp WALK IN PHONE', 'sgp WALK IN REPAIR', 'sgp WALK IN CC'], others: ['sgp LEAD OTHERS', 'sgp WALK IN OTHERS'] }],
        PDG: [{ lead: ['pdg LEAD PHONE', 'pdg LEAD REPAIR', 'pdg LEAD CC'], walkin: ['pdg WALK IN PHONE', 'pdg WALK IN REPAIR', 'pdg WALK IN CC'], others: ['pdg LEAD OTHERS', 'pdg WALK IN OTHERS'] }],
      },
      // HQ: lead WhatsApp Online Postage & Buyback (sumber REPORT MINGGUAN CCS). Nilai mingguan diletak pada hari akhir minggu.
      // Tak masuk perbandingan target 4 outlet; hanya dipaparkan sebagai tambahan dalam total lead.
      hq: { lead: ['hq ONLINE POSTAGE LEAD', 'hq BUYBACK LEAD'] },
    },

    // Lead dari Murpati (chat WhatsApp baru) ganti lead Outlet Tracker mulai 20/12/2026 (keputusan pengguna 21 Dis 2026).
    // Tab "Murpati" dalam sheet Mirror, diisi setiap pagi oleh tugas report Murpati. Walk-in kekal dari masterFRONT.
    // CRM 1 (termasuk nombor Online Postage) ganti lead HQ, dipecah ikut kategori dalam hqCats (keputusan pengguna 27 Dis 2026).
    // hq = jumlah, dipakai hanya bila lajur hqCats kosong. TikTok tak masuk jumlah (elak kira dua kali bila customer pindah ke WhatsApp outlet).
    // CC = trade-in + buyback, Others = lain-lain.
    murpatiLead: {
      gid: 902, range: 'A1:W400', from: '2026-12-20',
      outlets: {
        KUL: ['kul LEAD PHONE', 'kul LEAD REPAIR', 'kul LEAD CC', 'kul LEAD OTHERS'],
        AOR: ['aor LEAD PHONE', 'aor LEAD REPAIR', 'aor LEAD CC', 'aor LEAD OTHERS'],
        SP: ['sgp LEAD PHONE', 'sgp LEAD REPAIR', 'sgp LEAD CC', 'sgp LEAD OTHERS'],
        PDG: ['pdg LEAD PHONE', 'pdg LEAD REPAIR', 'pdg LEAD CC', 'pdg LEAD OTHERS'],
      },
      hq: 'crm1 LEAD',
      hqCats: ['crm1 LEAD PHONE', 'crm1 LEAD REPAIR', 'crm1 LEAD CC', 'crm1 LEAD OTHERS'],
    },

    outlets: ['KUL', 'AOR', 'SP', 'PDG'],
    // Mulai 2027 Kelang Lama ialah outlet sendiri (outlet Lunas akan dibuka semula, perlu kunci dan target sendiri nanti).
    // Kod dalaman kekal KUL. Nama ikut tahun bulan yang dipapar: setTahun() dipanggil setiap kali render.
    setTahun(y) { this.outletNames.KUL = y >= 2027 ? 'Kelang Lama' : 'Kulim / Kelang Lama'; },
    outletNames: { KUL: 'Kulim / Kelang Lama', AOR: 'Alor Setar', SP: 'Sg. Petani', PDG: 'Pendang', HQ: 'HQ', REPOST: 'Repost' },

    // Target rasmi bulanan (dimuktamadkan 5 Okt 2026)
    targets: {
      tiktokViews: 4000000,
      viewsPerPost: 3000000,
      likes: 150000,
      comments: 6000,
      shares: 8000,
      profileViews: 75000,
      newFollowers: 9000,
      netFollowersFloor: -3000,

      totalContent: 50,
      povCustomer: 25,
      strategic: 25,
      strategicType: { Educational: 10, Trend: 5, Review: 5, Promo: 5 },
      strategicSubject: { Buyback: 9, Repair: 8, 'Trade-in': 5, Phone: 3 },

      buckets: { iPhone: 1400000, Android: 400000, Repair: 60000, 'Trade-in / CC': 300000 },

      uniqueLinktree: 7000,
      ctrProfile: 17,
      ctrAction: 80,
      telegram: 1300,
      conversion: 40,

      // ===== Target lead & walk-in =====
      // Sumber: "WhatsApp Leads and Walk-in Required", Marketing reference Okt–Dis 2026 dan Jan–Dis 2027 (PDF).
      // Kategori: phone / repair / cc. "cc" = CCTI Received dalam PDF. Pendang tiada repair.
      // Setiap bulan: [phone, repair, cc, total] ikut PDF. Angka company (seksyen 2 PDF) & total outlet
      // diambil terus dari PDF (bukan dijumlahkan semula) supaya sama dengan angka yang boss pegang.
      // Bulan yang tiada dalam `months` dan selepas `legacy.until` = "target belum ditetapkan".
      leadPlan: {
        // Hari outlet TUTUP (0 = Ahad … 3 = Rabu). Lead hari tutup dicatat hari bekerja berikutnya.
        // Kulim/Kelang Lama buka setiap hari.
        closedWeekdays: { KUL: [], AOR: [3], SP: [3], PDG: [3] },
        months: {
          '2026-10': {
            company: { lead: [1453, 816, 311, 2580], walkin: [436, 449, 118, 1003] },
            AOR: { lead: [349, 221, 93, 663], walkin: [105, 121, 35, 261] },
            SP:  { lead: [454, 287, 93, 835], walkin: [136, 158, 35, 330] },
            KUL: { lead: [488, 308, 93, 889], walkin: [146, 170, 35, 351] },
            PDG: { lead: [163, 0, 31, 194],   walkin: [49, 0, 12, 61] },
          },
          '2026-11': {
            company: { lead: [1254, 705, 311, 2270], walkin: [376, 387, 118, 882] },
            AOR: { lead: [301, 190, 93, 585], walkin: [90, 105, 35, 230] },
            SP:  { lead: [392, 248, 93, 733], walkin: [118, 136, 35, 289] },
            KUL: { lead: [421, 266, 93, 780], walkin: [126, 146, 35, 308] },
            PDG: { lead: [140, 0, 31, 171],   walkin: [42, 0, 12, 54] },
          },
          '2026-12': {
            company: { lead: [1562, 877, 311, 2751], walkin: [469, 483, 118, 1069] },
            AOR: { lead: [375, 237, 93, 705], walkin: [112, 130, 35, 278] },
            SP:  { lead: [488, 309, 93, 890], walkin: [146, 170, 35, 352] },
            KUL: { lead: [524, 331, 93, 949], walkin: [157, 182, 35, 375] },
            PDG: { lead: [175, 0, 31, 206],   walkin: [52, 0, 12, 64] },
          },
          // 2027: brief Jan–Dis 2027 (PDF "Target Terkini", 1 Jan 2027). KUL = Kelang Lama.
          '2027-01': {
            company: { lead: [1882, 384, 1144, 3410], walkin: [550, 339, 307, 1196] },
            AOR: { lead: [575, 142, 468, 1185], walkin: [134, 95, 119, 348] },
            SP:  { lead: [517, 132, 324, 974], walkin: [166, 117, 75, 358] },
            KUL: { lead: [639, 110, 246, 995], walkin: [186, 127, 69, 382] },
            PDG: { lead: [151, 0, 106, 257], walkin: [64, 0, 44, 108] },
          },
          '2027-02': {
            company: { lead: [1685, 344, 1024, 3053], walkin: [493, 303, 275, 1070] },
            AOR: { lead: [515, 127, 419, 1061], walkin: [120, 85, 107, 312] },
            SP:  { lead: [463, 119, 290, 872], walkin: [149, 105, 67, 321] },
            KUL: { lead: [572, 98, 220, 890], walkin: [167, 113, 62, 342] },
            PDG: { lead: [135, 0, 95, 230], walkin: [57, 0, 39, 96] },
          },
          '2027-03': {
            company: { lead: [1589, 324, 966, 2879], walkin: [465, 286, 259, 1009] },
            AOR: { lead: [485, 120, 395, 1000], walkin: [113, 80, 101, 294] },
            SP:  { lead: [436, 112, 274, 822], walkin: [141, 99, 63, 303] },
            KUL: { lead: [540, 92, 207, 840], walkin: [157, 107, 58, 322] },
            PDG: { lead: [127, 0, 90, 217], walkin: [54, 0, 37, 91] },
          },
          '2027-04': {
            company: { lead: [1913, 390, 1162, 3465], walkin: [559, 344, 312, 1215] },
            AOR: { lead: [584, 145, 475, 1204], walkin: [136, 96, 121, 354] },
            SP:  { lead: [525, 135, 330, 990], walkin: [169, 119, 76, 364] },
            KUL: { lead: [650, 111, 250, 1011], walkin: [189, 129, 70, 388] },
            PDG: { lead: [153, 0, 108, 261], walkin: [65, 0, 45, 109] },
          },
          '2027-05': {
            company: { lead: [1992, 407, 1211, 3610], walkin: [583, 359, 325, 1266] },
            AOR: { lead: [609, 151, 495, 1254], walkin: [142, 100, 126, 368] },
            SP:  { lead: [547, 140, 343, 1031], walkin: [176, 124, 79, 379] },
            KUL: { lead: [677, 116, 260, 1053], walkin: [197, 134, 73, 404] },
            PDG: { lead: [159, 0, 112, 272], walkin: [67, 0, 47, 114] },
          },
          '2027-06': {
            company: { lead: [1680, 343, 1021, 3044], walkin: [491, 302, 274, 1067] },
            AOR: { lead: [513, 127, 418, 1058], walkin: [120, 85, 106, 311] },
            SP:  { lead: [462, 118, 290, 869], walkin: [149, 105, 67, 320] },
            KUL: { lead: [571, 98, 219, 888], walkin: [166, 113, 61, 341] },
            PDG: { lead: [134, 0, 95, 229], walkin: [57, 0, 39, 96] },
          },
          '2027-07': {
            company: { lead: [1367, 279, 831, 2477], walkin: [400, 246, 223, 868] },
            AOR: { lead: [418, 103, 340, 861], walkin: [97, 69, 87, 253] },
            SP:  { lead: [376, 96, 236, 707], walkin: [121, 85, 54, 260] },
            KUL: { lead: [464, 80, 178, 722], walkin: [135, 92, 50, 277] },
            PDG: { lead: [109, 0, 77, 186], walkin: [46, 0, 32, 78] },
          },
          '2027-08': {
            company: { lead: [1610, 329, 978, 2917], walkin: [471, 290, 262, 1023] },
            AOR: { lead: [492, 122, 400, 1014], walkin: [115, 81, 102, 298] },
            SP:  { lead: [442, 113, 278, 833], walkin: [142, 100, 64, 307] },
            KUL: { lead: [547, 94, 210, 851], walkin: [159, 108, 59, 326] },
            PDG: { lead: [129, 0, 91, 219], walkin: [54, 0, 38, 92] },
          },
          '2027-09': {
            company: { lead: [1565, 319, 951, 2835], walkin: [458, 282, 255, 994] },
            AOR: { lead: [478, 118, 389, 985], walkin: [112, 79, 99, 289] },
            SP:  { lead: [430, 110, 270, 810], walkin: [138, 98, 62, 298] },
            KUL: { lead: [532, 91, 204, 827], walkin: [155, 105, 57, 317] },
            PDG: { lead: [125, 0, 88, 213], walkin: [53, 0, 37, 89] },
          },
          '2027-10': {
            company: { lead: [1678, 343, 1020, 3041], walkin: [491, 302, 273, 1066] },
            AOR: { lead: [513, 127, 417, 1057], walkin: [120, 84, 106, 310] },
            SP:  { lead: [461, 118, 289, 869], walkin: [148, 105, 67, 320] },
            KUL: { lead: [570, 98, 219, 887], walkin: [166, 113, 61, 340] },
            PDG: { lead: [134, 0, 95, 229], walkin: [57, 0, 39, 96] },
          },
          '2027-11': {
            company: { lead: [1914, 391, 1163, 3469], walkin: [560, 345, 312, 1216] },
            AOR: { lead: [585, 145, 476, 1205], walkin: [136, 96, 121, 354] },
            SP:  { lead: [526, 135, 330, 991], walkin: [169, 119, 76, 365] },
            KUL: { lead: [650, 111, 250, 1012], walkin: [189, 129, 70, 388] },
            PDG: { lead: [153, 0, 108, 261], walkin: [65, 0, 45, 109] },
          },
          '2027-12': {
            company: { lead: [2198, 449, 1336, 3983], walkin: [643, 396, 358, 1397] },
            AOR: { lead: [672, 166, 546, 1384], walkin: [157, 111, 139, 406] },
            SP:  { lead: [604, 155, 379, 1138], walkin: [194, 137, 87, 419] },
            KUL: { lead: [747, 128, 287, 1162], walkin: [217, 148, 80, 446] },
            PDG: { lead: [176, 0, 124, 300], walkin: [74, 0, 51, 126] },
          },
        },
        // Target lama (sebelum Okt 2026), dikekalkan untuk bulan sejarah sahaja.
        legacy: {
          until: '2026-09',
          KUL: { lead: [480, 210, 90, 780], walkin: [150, 180, 30, 360] },
          AOR: { lead: [480, 210, 90, 780], walkin: [150, 180, 30, 360] },
          SP:  { lead: [480, 210, 90, 780], walkin: [150, 180, 30, 360] },
          PDG: { lead: [480, 0, 90, 570],   walkin: [150, 0, 30, 180] },
        },
      },

      // Target lead/walk-in outlet TIDAK di sini lagi: lihat leadPlan di atas.
      outlet: {
        KUL: { rawPhone: 4, rawRepair: 2, customer: 52, beforeAfter: 26, wa: 1500, location: 300 },
        AOR: { rawPhone: 4, rawRepair: 2, customer: 52, beforeAfter: 26, wa: 1500, location: 300 },
        SP:  { rawPhone: 4, rawRepair: 2, customer: 52, beforeAfter: 26, wa: 1500, location: 300 },
        PDG: { rawPhone: 4, rawRepair: null, customer: 52, beforeAfter: null, wa: 1500, location: 300 },
      },
    },

    tiers: [
      { name: 'Diamond', min: 1000000 },
      { name: 'Gold', min: 300000 },
      { name: 'Silver', min: 100000 },
      { name: 'Bronze', min: 0 },
    ],
  };
  root.KLIKI_CONFIG = CONFIG;
  if (typeof module !== 'undefined') module.exports = CONFIG;
})(typeof window !== 'undefined' ? window : globalThis);
