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
          // 2027: brief suku tahun 10A-10D dari Sales (2 Jan 2027), ganti "Target Terkini" 1 Jan 2027. KUL = Kelang Lama.
          '2027-01': {
            company: { lead: [2195, 545, 1210, 3950], walkin: [658, 436, 357, 1452] },
            AOR: { lead: [534, 147, 289, 969], walkin: [160, 117, 85, 363] },
            SP:  { lead: [687, 190, 374, 1251], walkin: [206, 152, 110, 468] },
            KUL: { lead: [737, 209, 417, 1363], walkin: [221, 167, 123, 511] },
            PDG: { lead: [236, 0, 131, 367], walkin: [71, 0, 39, 109] },
          },
          '2027-02': {
            company: { lead: [2040, 503, 1067, 3610], walkin: [612, 403, 315, 1329] },
            AOR: { lead: [504, 144, 253, 900], walkin: [151, 115, 75, 341] },
            SP:  { lead: [636, 170, 330, 1137], walkin: [191, 136, 97, 424] },
            KUL: { lead: [680, 190, 369, 1238], walkin: [204, 152, 109, 465] },
            PDG: { lead: [220, 0, 115, 335], walkin: [66, 0, 34, 100] },
          },
          '2027-03': {
            company: { lead: [1966, 499, 997, 3461], walkin: [590, 399, 294, 1283] },
            AOR: { lead: [489, 144, 235, 868], walkin: [147, 115, 69, 331] },
            SP:  { lead: [612, 165, 309, 1086], walkin: [183, 132, 91, 407] },
            KUL: { lead: [652, 190, 345, 1187], walkin: [196, 152, 102, 449] },
            PDG: { lead: [213, 0, 107, 321], walkin: [64, 0, 32, 96] },
          },
          '2027-04': {
            company: { lead: [2219, 554, 1232, 4005], walkin: [666, 443, 363, 1473] },
            AOR: { lead: [539, 149, 294, 982], walkin: [162, 119, 87, 368] },
            SP:  { lead: [695, 193, 381, 1269], walkin: [209, 154, 112, 475] },
            KUL: { lead: [746, 212, 424, 1383], walkin: [224, 170, 125, 519] },
            PDG: { lead: [239, 0, 133, 372], walkin: [72, 0, 39, 111] },
          },
          '2027-05': {
            company: { lead: [2287, 577, 1289, 4153], walkin: [686, 462, 380, 1528] },
            AOR: { lead: [555, 155, 308, 1018], walkin: [167, 124, 91, 382] },
            SP:  { lead: [716, 201, 399, 1315], walkin: [215, 161, 118, 493] },
            KUL: { lead: [769, 221, 444, 1434], walkin: [231, 177, 131, 539] },
            PDG: { lead: [246, 0, 139, 385], walkin: [74, 0, 41, 115] },
          },
          '2027-06': {
            company: { lead: [2036, 503, 1064, 3602], walkin: [611, 402, 314, 1327] },
            AOR: { lead: [503, 144, 252, 899], walkin: [151, 115, 74, 340] },
            SP:  { lead: [635, 169, 329, 1134], walkin: [191, 135, 97, 423] },
            KUL: { lead: [679, 190, 368, 1236], walkin: [204, 152, 108, 464] },
            PDG: { lead: [220, 0, 115, 334], walkin: [66, 0, 34, 100] },
          },
          '2027-07': {
            company: { lead: [1801, 499, 834, 3133], walkin: [540, 399, 246, 1185] },
            AOR: { lead: [455, 144, 195, 794], walkin: [137, 115, 58, 309] },
            SP:  { lead: [556, 165, 259, 980], walkin: [167, 132, 77, 375] },
            KUL: { lead: [591, 190, 291, 1071], walkin: [177, 152, 86, 415] },
            PDG: { lead: [199, 0, 89, 288], walkin: [60, 0, 26, 86] },
          },
          '2027-08': {
            company: { lead: [1982, 499, 1012, 3493], walkin: [595, 399, 299, 1292] },
            AOR: { lead: [492, 144, 239, 875], walkin: [148, 115, 71, 333] },
            SP:  { lead: [617, 165, 314, 1096], walkin: [185, 132, 93, 410] },
            KUL: { lead: [658, 190, 350, 1198], walkin: [197, 152, 103, 453] },
            PDG: { lead: [215, 0, 109, 324], walkin: [64, 0, 32, 97] },
          },
          '2027-09': {
            company: { lead: [1947, 499, 979, 3425], walkin: [584, 399, 289, 1272] },
            AOR: { lead: [485, 144, 231, 860], walkin: [146, 115, 68, 329] },
            SP:  { lead: [605, 165, 304, 1074], walkin: [182, 132, 90, 403] },
            KUL: { lead: [645, 190, 339, 1174], walkin: [193, 152, 100, 445] },
            PDG: { lead: [212, 0, 105, 317], walkin: [64, 0, 31, 95] },
          },
          '2027-10': {
            company: { lead: [2035, 502, 1062, 3599], walkin: [610, 402, 313, 1326] },
            AOR: { lead: [503, 144, 252, 898], walkin: [151, 115, 74, 340] },
            SP:  { lead: [635, 169, 329, 1133], walkin: [190, 135, 97, 423] },
            KUL: { lead: [678, 190, 367, 1235], walkin: [203, 152, 108, 464] },
            PDG: { lead: [219, 0, 115, 334], walkin: [66, 0, 34, 100] },
          },
          '2027-11': {
            company: { lead: [2221, 555, 1233, 4009], walkin: [666, 444, 364, 1474] },
            AOR: { lead: [539, 149, 294, 983], walkin: [162, 119, 87, 368] },
            SP:  { lead: [696, 193, 381, 1270], walkin: [209, 154, 112, 475] },
            KUL: { lead: [747, 213, 425, 1384], walkin: [224, 170, 125, 519] },
            PDG: { lead: [239, 0, 133, 372], walkin: [72, 0, 39, 111] },
          },
          '2027-12': {
            company: { lead: [2460, 637, 1436, 4533], walkin: [738, 510, 424, 1671] },
            AOR: { lead: [597, 171, 343, 1111], walkin: [179, 137, 101, 417] },
            SP:  { lead: [769, 222, 444, 1435], walkin: [231, 177, 131, 539] },
            KUL: { lead: [829, 244, 494, 1567], walkin: [249, 195, 146, 590] },
            PDG: { lead: [265, 0, 155, 420], walkin: [80, 0, 46, 125] },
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
