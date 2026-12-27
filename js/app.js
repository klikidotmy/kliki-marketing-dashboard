// KLIKI Marketing Dashboard: paparan sahaja, semua kiraan dalam data.js
(function () {
  const CFG = window.KLIKI_CONFIG, KD = window.KD, T = CFG.targets;
  const $ = s => document.querySelector(s);
  const MON = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
  const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const CACHE_KEY = 'kliki-mkt-v1';
  const TABS = ['overview', 'content', 'outlet', 'trend'];
  const OLD_TAB = { analisis: 'overview', funnel: 'content' }; // tab lama digabung (Dis 2026)
  const TITLES = { overview: 'Overview', content: 'Content', outlet: 'Outlet', trend: 'Trend' };

  const savedTab = OLD_TAB[localGet('kliki-mkt-tab')] || localGet('kliki-mkt-tab');
  const state = { ds: null, month: null, picked: false, tab: TABS.includes(savedTab) ? savedTab : 'overview', loading: false, kpi: 'semua', amaran: '' };

  // ---------- helpers ----------
  function localGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function localSet(k, v) { try { localStorage.setItem(k, v); } catch { /* penuh / disekat */ } }
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Format nombor seragam: penuh dengan koma; juta ditulis "3.82M"
  function fmt(n) {
    if (n == null || Number.isNaN(n)) return '—';
    if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    return Math.round(n).toLocaleString('en-MY');
  }
  const fullN = n => n == null ? '—' : Math.round(n).toLocaleString('en-MY');
  const fmtPct = (n, d = 1) => n == null ? '—' : n.toFixed(d) + '%';
  const fmtVal = (n, unit) => unit === '%' ? fmtPct(n) : fmt(n);
  const pctN = (a, t) => a == null || !t ? null : Math.round(100 * a / t);
  const daysIn = (y, m) => KD.daysIn(y, m);
  const monLabel = key => { const [y, m] = key.split('-'); return `${MON[+m - 1]} ${y}`; };
  const monShort = (y, m) => `${MON[m - 1]} '${String(y).slice(2)}`;
  const parseKey = key => key.split('-').map(Number);
  function isCurrent(key) { const n = new Date(); return key === KD.ym(n.getFullYear(), n.getMonth() + 1); }
  const dua = n => String(n).padStart(2, '0');
  const jam = d => `${dua(d.getHours())}:${dua(d.getMinutes())}`;
  const tarikhJam = d => `${d.getDate()} ${MON[d.getMonth()]}, ${jam(d)}`;
  const LEBAR = 900; // dua lajur mulai lebar ni

  function statusWord(st, live) {
    if (st.level === 'good') return live ? 'On track' : 'Capai';
    if (st.level === 'warn') return st.reason === 'up' ? 'Naik' : (live ? 'Perlahan' : 'Hampir');
    if (st.level === 'bad') return live ? 'Ketinggalan' : 'Belum';
    return 'Tiada data';
  }

  // ---------- ikon ----------
  const LUKIS = {
    phone: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
    repair: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.3-.6-.6-2.3z"/>',
    cc: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    others: '<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3"/>',
    video: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 8.8v6.4l5.2-3.2z"/>',
    tiktok: '<path d="M13.5 4v11.2a3.6 3.6 0 1 1-3.6-3.6M13.5 4c.3 2.7 2 4.4 4.8 4.6"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.7"/><path d="M16.5 7.5h.01"/>',
    facebook: '<path d="M13 20v-9c0-2 1-3 3-3M9.5 12.5h6"/><circle cx="12" cy="12" r="8.5"/>',
    youtube: '<rect x="3" y="6" width="18" height="12.5" rx="4"/><path d="M10.5 9.7v5l4.2-2.5z"/>',
    threads: '<path d="M15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0zm0 0v1.4c0 3.4 4.4 2.8 4.4-1.6a8 8 0 1 0-3.2 6.6"/>',
    telegram: '<path d="M21 4 3 11l6 2.3L21 4l-3 16-6-5M9 13.3V19l3-4"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    wa: '<path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5zM8.5 11h7M8.5 14h4"/>',
    kedai: '<path d="M4 9.5 5.5 4h13L20 9.5a2.7 2.7 0 0 1-5.3.6 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 9.5zM5.5 12.5V20h13v-7.5M10 20v-4.5h4V20"/>',
    mata: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    orang: '<circle cx="12" cy="8" r="3.7"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    panah: '<path d="m7 10 5 5 5-5"/>',
  };
  const svg = (k, cls = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${LUKIS[k] || LUKIS.others}</svg>`;
  // Jubin warna 60x80 dengan ikon dan tajuk pendek; jubin neutral 44x52 dengan ikon sahaja
  const kad = (warna, ikon, teks) => `<span class="jubin kad k-${warna}" aria-hidden="true">${svg(ikon)}<span>${esc(teks)}</span></span>`;
  const jubin = ikon => `<span class="jubin" aria-hidden="true">${svg(ikon)}</span>`;

  // ---------- blok asas ----------
  const sek = (tajuk, sub = '', kira = '') => `<div class="sek"><h2>${tajuk}${kira !== '' ? ` <span>${kira}</span>` : ''}</h2>${sub ? `<p>${sub}</p>` : ''}</div>`;
  const kosong = t => `<p class="kosong">${t}</p>`;
  const amaran = t => `<p class="amaran belum">${t}</p>`;
  const ubah = v => v == null || !Number.isFinite(v) ? '' : `<span class="ubah ${v >= 0 ? 'naik' : 'turun'}">${v >= 0 ? '▲' : '▼'} ${Math.abs(v) >= 999 ? '>999' : Math.abs(v).toFixed(0)}%</span>`;
  // Metrik yang boleh negatif (net followers): peratus tak bermakna, guna beza mutlak
  function beza(k, base) {
    if (k.nowN == null || base == null) return '';
    const d = k.nowN - base;
    return `<span class="ubah ${d >= 0 ? 'naik' : 'turun'}">${d >= 0 ? '▲ +' : '▼ −'}${fmt(Math.abs(d))}</span>`;
  }
  const palang = (pct, lvl, tanda, tip) => `<span class="palang"><i class="${lvl}" style="width:${Math.max(0, Math.min(100, pct || 0)).toFixed(1)}%"></i>${tanda != null && tanda > 0 && tanda < 1 ? `<u style="left:${(100 * tanda).toFixed(1)}%"${tip ? ` data-tip="${esc(tip)}"` : ''}></u>` : ''}</span>`;
  // Satu metrik: label dan nilai sebaris, palang, kemudian status dalam perkataan
  // "Trade-in / CC" jangan terbelah pada sempang
  const utuh = t => t.replace(/Trade-in( \/ CC)?/g, '<span class="ls">$&</span>');
  function metrik({ label, kecil = '', nilai, target = '', pct = null, lebar = pct, lvl = 'na', kata = '', nota = '', mom = '', tanda = null, tip = '', extra = '' }) {
    return `<div class="metrik"><div class="m1"><span class="ml">${utuh(label)}${kecil ? ` <small>${kecil}</small>` : ''}</span><span class="mv"><b>${nilai}</b>${target ? ` <small>/ ${target}</small>` : ''}</span></div>
      ${lebar == null ? '' : palang(lebar, lvl, tanda, tip)}
      ${kata || nota || mom ? `<div class="m2">${kata ? `<span class="kata ${lvl}">${kata}${pct == null ? '' : ` ${Math.round(pct)}%`}</span>` : ''}${nota ? `<span class="mn">${nota}</span>` : ''}${mom}</div>` : ''}${extra}</div>`;
  }

  // ---------- kepala skrin ----------
  // Corak kepala: satu lajur titik sehari dalam bulan, menyala bila harinya dah lepas.
  // Tinggi lajur hiasan sahaja, bukan data
  function corak(key) {
    const [y, m] = parseKey(key), dim = daysIn(y, m), hari = isCurrent(key) ? new Date().getDate() : dim, k = 126 / dim, f = n => n.toFixed(1);
    let latar = '', on = '', off = '';
    let d = ''; for (let x = -1296; x <= 420; x += 14) for (let q = -8; q > -270; q -= 14) if (x < -136 || x > 8 || q < -72) d += `M${x} ${q}h0`;
    latar = `<path d="${d}"/>`;
    for (let i = 0; i < dim; i++) { const n = 2 + Math.round(10 * Math.pow((i + 1) / dim, 1.35) + Math.sin(i * 1.1)); let t = ''; for (let j = 0; j < n; j++) t += `M${f(-126 + (i + .5) * k)} ${f(-8 - j * 4.6)}h0`; if (i < hari) on += t; else off += t; }
    return `<svg class="corak" aria-hidden="true"><g class="latar">${latar}</g><path class="off" d="${off}"/><path class="on" d="${on}"/></svg>`;
  }
  function kepala(key, sub, panel) {
    const [y, m] = parseKey(key), live = isCurrent(key);
    return `<div class="tajuk${panel ? '' : ' pendek'}"><div><h1>${TITLES[state.tab]}</h1><p><i class="hidup" aria-hidden="true"></i>${sub || (live ? `${monLabel(key)}, hari ${new Date().getDate()}/${daysIn(y, m)}` : `${monLabel(key)}, bulan lengkap`)}</p></div>${corak(key)}</div>${panel || ''}`;
  }
  const sel = (nilai, label, bawah = '', titik = '') => `<div><b>${nilai}</b><span${titik ? ` class="titik ${titik}"` : ''}>${label}</span>${bawah ? `<small>${bawah}</small>` : ''}</div>`;
  const panelKosong = (n, isi, cls = '') => `<div class="panel p${n} ${cls}">${isi}</div>`;

  // Lengkok pencapaian: penuh = 100%, garis tegak = kedudukan sepatutnya hari ini
  function dail(ratio, lvl, tanda) {
    const P = (t, r) => { const s = Math.PI * (1 - t); return `${(70 + r * Math.cos(s)).toFixed(1)} ${(66 - r * Math.sin(s)).toFixed(1)}`; }, n = Math.max(0, Math.min(1, ratio || 0));
    const ark = t => `M${P(0, 56)}A56 56 0 0 1 ${P(t, 56)}`;
    return `<svg class="dail" viewBox="0 0 140 74" aria-hidden="true"><path class="off" d="${ark(1)}"/>${n > .005 ? `<path class="${lvl}" d="${ark(n)}"/>` : ''}${tanda != null && tanda > 0 && tanda < 1 ? `<path class="alas" d="M${P(tanda, 47)}L${P(tanda, 65)}"/><path class="jarum" d="M${P(tanda, 47)}L${P(tanda, 65)}"/>` : ''}</svg>`;
  }

  // ---------- chart ----------
  function chartW(separuh) {
    const cs = getComputedStyle($('#view')), dalam = $('#view').clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
    return Math.max(260, Math.round(separuh && innerWidth >= LEBAR ? (dalam - 48) / 2 : dalam));
  }
  const tl = v => Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.abs(v) >= 1e4 ? Math.round(v / 1e3) + 'K' : Math.round(v).toLocaleString('en-MY');
  // Bar bulanan: satu atau beberapa siri bertindan. Bulan dipilih = penuh dan berlabel; bulan lain lebih senyap.
  function tChart(rows, series, opts = {}) {
    const W = opts.w || chartW(), H = opts.h || (W > 500 ? 220 : 180), pl = 42, pr = 4, pt = 28, pb = 24;
    const tot = rows.map(r => series.reduce((a, sr) => a + (r[sr.k] || 0), 0));
    const hasAny = rows.map(r => series.some(sr => r[sr.k] != null));
    let max = Math.max(...tot, opts.target || 0, 0) * 1.08, min = Math.min(...tot, 0) * 1.08;
    if (max === min) max = min + 1;
    const y = v => pt + (H - pt - pb) * (max - v) / (max - min);
    const bw = (W - pl - pr) / rows.length, w = Math.max(3, Math.min(24, bw * .66));
    let s = `<svg class="tchart${series.length > 1 ? ' tindan' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.aria || '')}">`;
    [max, (max + min) / 2, min].forEach(t => { s += `<line class="tg" x1="${pl}" x2="${W - pr}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}"/><text x="${pl - 6}" y="${(y(t) + 3.5).toFixed(1)}" text-anchor="end">${tl(t)}</text>`; });
    if (min < 0) s += `<line class="tz" x1="${pl}" x2="${W - pr}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}"/>`;
    let label = '';
    rows.forEach((r, i) => {
      const cx = pl + (i + .5) * bw, x = cx - w / 2, cls = r._hl ? ' hl' : '';
      if (bw >= 21 || (rows.length - 1 - i) % 2 === 0) s += `<text class="tx${r._hl ? ' on' : ''}" x="${cx.toFixed(1)}" y="${H - 7}" text-anchor="middle">${esc(r._lab)}</text>`;
      if (hasAny[i]) {
        let acc = 0;
        series.forEach((sr, j) => {
          const v = r[sr.k]; if (v == null || v === 0) return;
          const neg = v < 0, atas = j === series.length - 1 || series.slice(j + 1).every(q => !r[q.k]);
          const y1 = y(neg ? 0 : acc + v), y2 = y(neg ? v : acc), h = Math.max(1, y2 - y1 - (!neg && acc > 0 && y2 - y1 > 4 ? 1.5 : 0)), rr = atas || neg ? Math.min(4, w / 2, h) : 0;
          s += `<path class="tb ${neg ? 'neg' : sr.c || 'ink'}${cls}" d="${neg
            ? `M${x},${y1}V${y1 + h - rr}q0,${rr} ${rr},${rr}h${w - 2 * rr}q${rr},0 ${rr},-${rr}V${y1}z`
            : `M${x},${y1 + h}V${y1 + rr}q0,-${rr} ${rr},-${rr}h${w - 2 * rr}q${rr},0 ${rr},${rr}V${y1 + h}z`}"/>`;
          if (!neg) acc += v;
        });
        if (r._hl) label = `<text class="tv" x="${Math.min(cx, W - pr - 16).toFixed(1)}" y="${(tot[i] < 0 ? y(tot[i]) + 15 : y(tot[i]) - 8).toFixed(1)}" text-anchor="middle">${tl(tot[i])}</text>`;
      }
      const tip = !hasAny[i] ? `${r._full}: tiada data` : `${r._full}: ${series.length > 1 ? series.map(sr => `${sr.n} ${fmt(r[sr.k])}`).join(', ') + ', Total ' + fmt(tot[i]) : fmt(tot[i])}${r._dim ? ' (data separa)' : ''}`;
      s += `<rect class="hit" x="${(pl + i * bw).toFixed(1)}" y="${pt - 10}" width="${bw.toFixed(1)}" height="${H - pt - pb + 10}" data-tip="${esc(tip)}"/>`;
    });
    if (opts.target) { const ty = y(opts.target); s += `<line class="tt" x1="${pl}" x2="${W - pr}" y1="${ty.toFixed(1)}" y2="${ty.toFixed(1)}"/><text class="ttl" x="${pl + 2}" y="${(ty - 7).toFixed(1)}">Target ${tl(opts.target)}</text>`; }
    return s + label + '</svg>';
  }
  const PLAT = [['TikTok', 'tiktok', 'tt_views', 'TikTok'], ['Instagram', 'instagram', 'ig_views', 'IG'], ['Facebook', 'facebook', 'fb_views', 'FB'], ['YouTube', 'youtube', 'yt_views', 'YT'], ...(CFG.extraInTotal ? [['Threads', 'threads', 'th_views', 'Threads'], ['Telegram', 'telegram', 'tg_views', 'Telegram']] : [])];
  const petunjuk = `<ul class="petunjuk">${PLAT.map(([n, c]) => `<li class="s-${c}">${n}</li>`).join('')}</ul>`;
  const siriPlat = PLAT.map(([, c, k, n]) => ({ k, n, c: 's-' + c }));

  const tip = $('#tip');
  function showTip(e) {
    const t = e.target.closest && e.target.closest('[data-tip]');
    if (!t) { tip.hidden = true; return; }
    const r = t.getBoundingClientRect();
    tip.textContent = t.dataset.tip; tip.hidden = false;
    const h = tip.offsetWidth / 2 + 8;
    tip.style.left = Math.min(Math.max(r.left + r.width / 2, h), innerWidth - h) + 'px'; tip.style.top = r.top + 'px';
  }
  document.addEventListener('pointerover', showTip);
  document.addEventListener('pointerdown', showTip);
  document.addEventListener('scroll', () => { tip.hidden = true; document.body.classList.toggle('tatal', scrollY > 52); }, { passive: true });

  // Cadangan fokus ikut peringkat funnel paling lemah
  const ACT = {
    allVisits: 'Hook 3 saat pertama dan CTA "tengok profile" dalam video.',
    uniqueClicks: 'Semak bio & pin video: pastikan sebab untuk klik link jelas (harga, promo, lokasi).',
    wa: 'Semak susunan Linktree: butang WhatsApp outlet patut paling atas dan jelas.',
    leads: 'Semak masa balas WhatsApp di outlet; klik yang tak dibalas cepat tak jadi lead.',
    walkin: 'Follow-up leads (harga, stok, janji temu) supaya mereka datang ke kedai.',
  };

  // ---------- data bulan (tab per-post bulan ini + bulan lepas) ----------
  async function monthContent(key) {
    const [y, m] = parseKey(key), [py, pm] = KD.prevYM(y, m);
    const [res, pres] = await Promise.all([KD.loadMonthPosts(state.ds, y, m), KD.loadMonthPosts(state.ds, py, pm)]);
    persist();
    const c = res.error ? null : KD.contentStats(res.posts), pc = pres.error ? null : KD.contentStats(pres.posts);
    const live = isCurrent(key);
    return { res, c: c && c.total ? c : null, pc: pc && pc.total ? pc : null, cPace: live ? new Date().getDate() / daysIn(y, m) : 1, live };
  }

  // =========================================================
  // OVERVIEW
  // =========================================================
  const CAT_NAME = { phone: 'Phone', repair: 'Repair', cc: 'Cash Converter', others: 'Others' };
  const CAT_KEYS = ['phone', 'repair', 'cc', 'others'];

  async function viewOverview(key) {
    const [y, m] = parseKey(key), live = isCurrent(key);
    const K = KD.kpis(state.ds, y, m), LC = KD.leadCategories(state.ds, y, m);
    const L = LC.available ? LC.lead.total : { ...K.leads, daily: KD.leadDaily(y, m, 'lead') };
    const Wk = LC.available ? LC.walkin.total : { ...K.walkin, daily: KD.leadDaily(y, m, 'walkin') };
    const TD = LC.available && live ? KD.leadToday(state.ds, y, m) : null;

    // Total lead / walk-in termasuk Others, tanpa target. Dail di bawah kekal Phone + Repair + CC sebab itu yang dinilai.
    let h = kepala(key, '', !LC.available ? '' : panelKosong(2, `<div><span>Total lead</span><b>${fullN(LC.leadWithHq.actual)}</b></div><div><span>Total walk-in</span><b>${fullN(LC.walkin.all.actual)}</b></div>`, 'besar'));

    const kadar = k => k.target == null ? 'tiada target' : `harian ${fmt(Math.round(k.daily))}${k.need != null ? `, perlu <b>${fmt(Math.ceil(k.need))}</b>` : ''}`;
    const st = k => k.status || { level: 'na' };
    const blokDail = (lab, k, td) => {
      const p = pctN(k.actual, k.target);
      return `<div>${dail(k.target ? (k.actual || 0) / k.target : 0, st(k).level, td ? td.mark : null)}
        <p class="dp">${p == null ? '—' : p + '%'}</p><h3>${lab} ikut target</h3><p class="dv"><b>${fullN(k.actual)}</b> <small>${k.target == null ? 'tiada target' : `/ ${fullN(k.target)}`}</small></p>
        <p class="m2"><span class="kata ${st(k).level}">${statusWord(st(k), k.partial)}</span>${ubah(k.mom)}</p>${TD ? '' : `<p class="m2"><span class="mn">${kadar(k)}</span></p>`}</div>`;
    };
    const blokHari = (lab, t) => `<div><h3>${lab} perlu hari ini</h3><p class="dv"><b>${t.open ? fullN(t.need) : '—'}</b></p>
        <p class="m2"><span class="mn"><i class="ijarum" aria-hidden="true"></i>Sepatutnya <b>${fullN(t.expected)}</b></span>${t.diff == null ? '' : `<span class="kata ${t.diff >= 0 ? 'good' : 'bad'}">${t.diff >= 0 ? 'lebih' : 'kurang'} ${fullN(Math.abs(t.diff))}</span>`}</p></div>`;
    h += `<div class="utama${TD ? '' : ' satu'}"><div class="dua">${blokDail('Lead', L, TD && TD.lead)}${blokDail('Walk-in', Wk, TD && TD.walkin)}</div>
      ${TD ? `<div class="hariini"><h2>Sasaran hari ini <span>${HARI[TD.dow]} ${TD.day}/${m}</span></h2><div class="dua">${blokHari('Lead', TD.lead)}${blokHari('Walk-in', TD.walkin)}</div></div>` : ''}</div>`;

    h += sek('Lead & walk-in ikut kategori');
    if (!LC.available) h += kosong('Pecahan Phone, Repair dan Cash Converter belum disambung.');
    else {
      const W = { phone: 'ungu', repair: 'perang', cc: 'hijau', others: 'kelabu' };
      const satu = (lab, k, td, tanpa) => {
        const p = pctN(k.actual, k.target);
        return metrik({ label: lab, nilai: fullN(k.actual), target: k.target == null || tanpa ? '' : fullN(k.target), pct: tanpa ? null : p, lvl: st(k).level, kata: tanpa || k.target == null ? '' : statusWord(st(k), k.partial), nota: tanpa ? 'tiada target' : kadar(k), mom: ubah(k.mom), tanda: td ? td.mark : null });
      };
      h += `<ul class="rata lajur">${CAT_KEYS.map(c => {
        const td = TD && TD.cats[c], tanpa = c === 'others';
        return `<li class="baris">${kad(W[c], c, CAT_NAME[c])}<div class="butir"><h3 class="sr">${CAT_NAME[c]}</h3>${satu('Lead', LC.lead[c], td && td.lead, tanpa)}${satu('Walk-in', LC.walkin[c], td && td.walkin, tanpa)}</div></li>`;
      }).join('')}</ul>`;
    }
    return h + await statusKpi(key);
  }

  // ---------- Status KPI (dulu tab Analisis) ----------
  const NA_WHY = { 'Linktree & WhatsApp': 'LINKTREE belum diisi untuk bulan ini (dikemas kini sebulan sekali)', 'Leads & Walk-in': 'Tab Leads / Walk-in belum ada data bulan ini', TikTok: 'Tiada data tab Tiktok bulan ini', Content: 'Tab per-post tiada data' };
  const G_IKON = { Content: 'video', TikTok: 'tiktok', 'Linktree & WhatsApp': 'link', 'Leads & Walk-in': 'kedai' };
  async function statusKpi(key) {
    const [y, m] = parseKey(key), { c, pc, cPace, live } = await monthContent(key);
    const prevLbl = monShort(...KD.prevYM(y, m)), sc = KD.scorecard(state.ds, y, m, c, pc, cPace), dim = daysIn(y, m);
    const n = sc.list.length, nH = sc.hit.length, nM = sc.miss.length, nN = sc.na.length;
    // Belum capai dipecah: kuning (80–99% / naik) dulu, merah (jauh) kemudian
    const missW = sc.miss.filter(k => k.status.level === 'warn'), missB = sc.miss.filter(k => k.status.level !== 'warn');
    let h = sek('Status KPI', `<b>${nH} / ${n}</b> KPI ${live ? 'on track' : 'capai target'}, ${n ? Math.round(100 * nH / n) : 0}%${nM ? `. ${nM} perlu tindakan` : ''}`);
    const tapis = (id, kira, lab, titik) => `<button type="button" data-kpi="${id}" aria-pressed="${state.kpi === id}"${kira ? '' : ' disabled'}><b>${kira}</b><span${titik ? ` class="titik ${titik}"` : ''}>${lab}</span></button>`;
    if (state.kpi !== 'semua' && !{ good: nH, warn: missW.length, bad: missB.length, na: nN }[state.kpi]) state.kpi = 'semua';
    h += `<div class="panel p5" role="group" aria-label="Tapis KPI">${tapis('semua', n, 'Semua')}${tapis('good', nH, live ? 'On track' : 'Capai', 'good')}${tapis('warn', missW.length, 'Dikejar', 'warn')}${tapis('bad', missB.length, live ? 'Jauh' : 'Gagal', 'bad')}${tapis('na', nN, 'Tiada data', 'na')}</div>`;

    const baris = k => {
      const st = k.status, pct = k.floor ? null : st.pct, tg = k.floor ? `≥ ${fmt(k.target)}` : fmtVal(k.target, k.unit);
      const paced = !k.floor && k.unit !== '%' && k.pace < 1 && k.target != null, should = paced ? k.target * k.pace : null;
      const remD = paced ? Math.max(1, Math.round(dim * (1 - k.pace))) : 0, gap = k.target != null && k.actual != null ? k.target - k.actual : null;
      let nota = '';
      if (k.floor) nota = `Minimum ${tg}`;
      else if (st.level === 'good') nota = paced ? `lebih ${fmt(Math.max(0, k.actual - should))}` : '';
      else if (paced && gap > 0) nota = `perlu <b>${fmt(Math.ceil(gap / remD))}</b> sehari`;
      else if (gap > 0) nota = k.unit === '%' ? `Kurang ${fmtVal(gap, '%')} dari target` : `Kurang ${fmt(gap)} dari target`;
      if (paced) nota = `Patut <b>${fmt(Math.round(should))}</b> hari ini${nota ? `, ${nota}` : ''}`;
      const mom = k.floor || (k.nowN != null && k.nowN < 0) ? beza(k, k.prev) : ubah(k.mom);
      return `<li class="baris">${jubin(G_IKON[k.group])}<div class="butir">${metrik({ label: esc(k.label), nilai: fmtVal(k.actual, k.unit), target: tg, pct, lebar: pct == null ? 0 : pct, lvl: st.level, kata: statusWord(st, k.partial), nota: esc(k.group || ''), mom, tanda: paced ? k.pace : null, tip: paced ? `Patut ${fmt(Math.round(should))} hari ini` : '', extra: nota ? `<p class="nota">${nota}</p>` : '' })}</div></li>`;
    };
    const blok = (id, tajuk, list) => list.length ? `<section data-lvl="${id}"${state.kpi === 'semua' || state.kpi === id ? '' : ' hidden'}>${sek(tajuk, '', list.length)}<ul class="rata lajur">${list.map(baris).join('')}</ul></section>` : '';
    h += blok('good', live ? 'KPI on track' : 'KPI capai target', sc.hit);
    h += blok('warn', live ? 'KPI perlu dikejar' : 'KPI hampir capai / naik', missW);
    h += blok('bad', live ? 'KPI jauh ketinggalan' : 'KPI gagal capai', missB);
    if (nN) {
      const byG = {};
      for (const k of sc.na) (byG[k.group] = byG[k.group] || []).push(k.label);
      h += `<section data-lvl="na"${state.kpi === 'semua' || state.kpi === 'na' ? '' : ' hidden'}>${sek('Tiada data', 'Tak dikira sebagai 0', nN)}<ul class="rata lajur">${Object.entries(byG).map(([g, l]) => `<li class="baris">${jubin(G_IKON[g])}<div class="butir"><h3>${esc(l.join(', '))}</h3><p class="meta">${esc(g)}</p><p class="nota">${esc(NA_WHY[g] || 'Sumber data kosong')}</p></div></li>`).join('')}</ul></section>`;
    }
    if (!c) h += amaran(`KPI content tidak dinilai kerana tab per-post ${monLabel(key)} tiada data.`);

    const ins = KD.insights(state.ds, y, m), f = KD.funnel(state.ds, y, m);
    const withMom = sc.list.filter(k => k.mom != null && Number.isFinite(k.mom) && !k.floor);
    const up = [...withMom].sort((a, b) => b.mom - a.mom).filter(k => k.mom > 0).slice(0, 5), down = [...withMom].sort((a, b) => a.mom - b.mom).filter(k => k.mom < 0).slice(0, 5);
    const senarai = (t, list) => `<div><h3>${t}</h3>${list.length ? `<ul class="gerak">${list.map(k => `<li><span>${utuh(esc(k.label))}</span>${ubah(k.mom)}</li>`).join('')}</ul>` : '<p class="nota">Tiada</p>'}</div>`;
    h += `<div class="pasang"><section>${sek('Insights')}${ins.length ? `<ul class="rata">${ins.map(i => `<li class="ins"><div><h3>${esc(i.title)}</h3><p class="nota">${esc(i.text)}</p></div><span class="kata ${i.kind === 'good' ? 'good' : 'bad'}">${i.kind === 'good' ? 'Baik' : 'Perhatian'}${i.chip ? `<b>${esc(i.chip)}</b>` : ''}</span></li>`).join('')}</ul>` : kosong('Belum cukup data.')}
      ${f.weakest && ACT[f.weakest.id] ? fokus(`Cadangan fokus: ${esc(f.weakest.label)}`, ACT[f.weakest.id]) : ''}</section>
      <section>${sek(`Perubahan vs ${prevLbl}`, 'Dinormalkan ikut hari data')}<div class="gerak2">${senarai('Naik paling banyak', up)}${senarai('Turun paling banyak', down)}</div></section></div>`;
    return h;
  }
  const fokus = (t, x) => `<div class="fokus"><h3>${t}</h3><p>${x}</p></div>`;

  // =========================================================
  // CONTENT
  // =========================================================
  const T_IKON = [[/repair/i, 'repair', 'perang'], [/trade|buyback|\bcc\b/i, 'cc', 'hijau'], [/phone|iphone|android/i, 'phone', 'ungu']];
  async function viewContent(key) {
    const [y, m] = parseKey(key), { res, c, pc, cPace } = await monthContent(key);
    const cc = KD.companyCompare(state.ds, y, m), co = cc.cur, dim = daysIn(y, m);
    let h = kepala(key, '', panelKosong(3, sel(fmt(co.views), 'Views', ubah(cc.ch('views'))) + sel(fmt(co.engagement), 'Engagement', ubah(cc.ch('engagement'))) + sel(fmt(co.newFollowers), 'Follower baru', ubah(cc.ch('newFollowers')))));
    h += `<p class="bawahpanel">Jumlah ${co.plats.filter(p => p.views != null).length} platform</p>`;

    // ---- 1. Output vs target ----
    h += sek('Output ikut target');
    if (!c) h += kosong(res.error ? `Tak dapat baca tab per-post untuk ${monLabel(key)}: ${esc(res.error)}` : `Belum ada post direkod untuk ${monLabel(key)}.`);
    else {
      const sc = KD.scorecard(state.ds, y, m, c, pc, cPace);
      const OUT = { totalContent: ['Total post', 'Semua post bulan ini'], pov: ['POV Customer', 'Video POV customer'], strategic: ['Strategic', 'Educational, trend, review, promo'], postViews: ['Views content', 'Jumlah view semua post'] };
      if (res.warning) h += amaran(esc(res.warning));
      h += `<ul class="rata lajur">${Object.keys(OUT).map(id => sc.list.find(k => k.id === id)).filter(Boolean).map(k => {
        const f = k.id === 'postViews' ? fmt : fullN;
        return `<li class="biasa">${metrik({ label: OUT[k.id][0], nilai: f(k.actual), target: f(k.target), pct: k.status.pct, lebar: k.status.pct || 0, lvl: k.status.level, kata: statusWord(k.status, k.partial), nota: OUT[k.id][1], mom: ubah(k.mom), tanda: k.pace < 1 ? k.pace : null })}</li>`;
      }).join('')}</ul>`;
      if (c.noType) h += amaran(`${c.noType} post tiada TYPE dalam sheet, jadi tak dikira sebagai POV atau Strategic.`);
      if (c.hasType) {
        const mix = (tajuk, counts, tg) => {
          const tot = Object.keys(tg).reduce((a, k) => a + (counts[k] || 0), 0), tt = Object.values(tg).reduce((a, b) => a + b, 0);
          return `<section>${sek(tajuk, `<b>${tot}</b> / ${tt} post`)}<ul class="rapat">${Object.keys(tg).map(k => {
            const st = KD.status(counts[k], tg[k], cPace);
            return `<li>${metrik({ label: esc(k), kecil: `<span class="kata ${st.level}">${statusWord(st, cPace < 1)}</span>`, nilai: counts[k], target: tg[k], lebar: 100 * counts[k] / tg[k], lvl: st.level })}</li>`;
          }).join('')}</ul></section>`;
        };
        h += `<div class="pasang">${mix('Jenis strategic', c.typeCount, T.strategicType)}${mix('Subjek strategic', c.subjCount, T.strategicSubject)}</div>`;
      }
    }

    // ---- 2. Prestasi platform ----
    const sgn = v => v == null ? '—' : (v > 0 ? '+' : '') + fmt(v), ch = (k, p) => ubah(cc.ch(k, p.id));
    const WP = { tiktok: 'merah', instagram: 'magenta', facebook: 'nila', youtube: 'bata', threads: 'hitam', telegram: 'biru' };
    const plat = (p, meta, tiga) => `<li class="baris atas">${kad(WP[p.id] || 'kelabu', p.id, p.name)}<div class="butir"><h3 class="sr">${esc(p.name)}</h3><div class="m1"><span class="ml">Views</span><span class="mv"><b>${fmt(p.views)}</b> ${ch('views', p)}</span></div>
        <p class="meta">${meta}${p.days}/${dim} hari data</p><dl class="tiga">${tiga.map(([l, v, d]) => `<div><dt>${l}</dt><dd>${v} ${d || ''}</dd></div>`).join('')}</dl></div></li>`;
    const extra = p => plat(p, `${p.followers == null ? '—' : fmt(p.followers)} followers, `, p.id === 'telegram'
      ? [['Joined', fmt(p.newFollowers)], ['Net growth', sgn(p.netFollowers)], ['Shares + reactions', fmt(p.engagement), ch('engagement', p)]]
      : [['Follow baru', fmt(p.newFollowers), ch('newFollowers', p)], ['Unfollow', fmt(p.lostFollowers)], ['Net followers', sgn(p.netFollowers)]]);
    h += sek('Prestasi platform') + `<ul class="rata lajur">${co.plats.map(p => {
      if (p.extra) return p.days ? extra(p) : '';
      const share = co.views && p.views != null ? Math.round(100 * p.views / co.views) : null;
      return plat(p, share != null ? `${share}% daripada views, ` : '', p.id === 'youtube'
        ? [['Watch time', p.watchHours == null ? '—' : fmt(p.watchHours) + ' j', ch('watchHours', p)], ['CTR thumbnail', p.ctr == null ? '—' : p.ctr.toFixed(1) + '%'], ['Subscriber baru', fmt(p.newFollowers)]]
        : [['Reach', fmt(p.reach)], ['Engagement', fmt(p.engagement), ch('engagement', p)], ['Follower baru', fmt(p.newFollowers)]]);
    }).join('')}${co.extra.filter(p => p.days).map(extra).join('')}</ul>`;

    // ---- 3. Trend views bulanan ----
    const series = KD.monthlySeries(state.ds).filter(r => r.key <= key).slice(-12).map(r => {
      const [yy, mm] = parseKey(r.key), d = daysIn(yy, mm);
      return { ...r, _lab: MON[mm - 1], _full: monLabel(r.key), _hl: r.key === key, _dim: ['tt', 'fb', 'ig', 'yt'].some(q => r[q + '_days'] && r[q + '_days'] < d * 0.9) };
    });
    if (series.length) h += sek('Views ikut platform', '12 bulan terakhir') + petunjuk + tChart(series, siriPlat, { aria: 'Views bulanan ikut platform' });

    if (c) {
      // ---- 4. Content terbaik ----
      h += sek('Content terbaik', 'Top 5 views TikTok per post') + `<ul class="rata">${c.top.map((p, i) => {
        const ttl = `${p.kategori}${p.sub ? ', ' + p.sub : ''}`, meta = [p.date ? `${p.date.d}/${p.date.m}` : '', p.type, CFG.outletNames[p.outlet] || p.outlet].filter(Boolean);
        const [, ik, wr] = T_IKON.find(([r]) => r.test(p.kategori)) || [0, 'video', 'kelabu'];
        const isi = `<span class="no">${i + 1}</span>${kad(wr, ik, p.kategori || 'Post')}<span class="butir"><b class="h3">${esc(ttl)}</b><span class="meta">${meta.map(esc).join(', ')}</span></span><span class="hujung"><b>${i === 0 ? fullN(p.views) : fmt(p.views)}</b><span>${KD.tierOf(p.views)}</span></span>`;
        return `<li>${p.url ? `<a class="baris" href="${esc(p.url)}" target="_blank" rel="noopener">${isi}</a>` : `<div class="baris">${isi}</div>`}</li>`;
      }).join('')}</ul>`;

      // ---- 5. Type, funnel, kategori, bucket ----
      const kongsi = (tajuk, g, order) => {
        const keys = Object.keys(g).sort((a, b) => (order ? order.indexOf(a) - order.indexOf(b) : g[b].views - g[a].views));
        const tv = keys.reduce((a, k) => a + g[k].views, 0), maxAvg = Math.max(...keys.map(k => g[k].views / g[k].posts), 1);
        return `<section>${sek(tajuk)}<ul class="rapat">${keys.map(k => {
          const p = tv ? 100 * g[k].views / tv : 0, av = g[k].views / g[k].posts;
          return `<li>${metrik({ label: esc(k), kecil: `${g[k].posts} post`, nilai: fmt(g[k].views), lebar: p, lvl: 'ink', nota: `${Math.round(p)}% views, purata <b>${fmt(av)}</b>/post`, mom: av === maxAvg && keys.length > 1 ? '<span class="kata good">Purata tertinggi</span>' : '' })}</li>`;
        }).join('')}</ul></section>`;
      };
      h += `<div class="pasang">${c.hasType ? kongsi('Content type', c.byType) : `<section>${sek('Content type')}${kosong('Lajur TYPE tiada dalam tab bulan ini.')}</section>`}`;
      h += c.hasFunnel ? kongsi('Funnel', c.byFunnel, ['TOFU', 'MOFU', 'BOFU']) : `<section>${sek('Funnel')}<p class="nota">Tab per-post belum ada lajur TOFU/MOFU/BOFU. Tambah satu lajur dengan nilai TOFU, MOFU atau BOFU untuk setiap post dan bahagian ini akan keluar sendiri.</p></section>`;
      h += kongsi('Kategori', c.kategori);
      h += `<section>${sek('Views ikut bucket', 'Bebas, tak dijumlahkan')}<ul class="rapat">${Object.entries(c.bucketStats).map(([k, b]) => {
        const st = KD.status(b.views, b.target, cPace);
        return `<li>${metrik({ label: esc(k), kecil: `${b.posts} post`, nilai: fmt(b.views), target: fmt(b.target), lebar: 100 * b.views / b.target, lvl: st.level, kata: statusWord(st, cPace < 1) })}</li>`;
      }).join('')}</ul></section></div>`;
    }
    return h + viewFunnel(key);
  }

  // ---------- Aliran pelanggan: dari content ke kedai ----------
  function viewFunnel(key) {
    const [y, m] = parseKey(key), f = KD.funnel(state.ds, y, m);
    if (!f.stages.some(s => s.value > 0)) return sek('Dari content ke kedai') + kosong(`Belum ada data aliran pelanggan untuk ${monLabel(key)}.`);
    // Lebar segmen tetap mengecil (visual), bukan ikut skala
    const W = [100, 80, 64, 52, 42, 34, 28];
    const ICO = { allViews: 'mata', allVisits: 'orang', uniqueClicks: 'link', wa: 'wa', leads: 'wa', walkin: 'kedai' };
    const kadar = s => {
      const r = s.rate; if (r == null) return null;
      if (s.id === 'wa') return null; // klik WA tak unik: nisbah vs unique view mengelirukan
      if (s.id === 'leads') { const wa = f.stages.find(x => x.id === 'wa').value; return wa ? [(s.value / wa).toFixed(1), 'lead / klik'] : null; }
      if (s.id === 'walkin') return [Math.round(r) + '%', 'dari lead'];
      return [fmtPct(r, r < 10 ? 2 : 1), s.note];
    };
    const top = f.stages[0].value, end = f.stages[f.stages.length - 1].value, every = top && end ? Math.round(top / end) : null;
    let h = sek('Dari content ke kedai', every ? `<b>1 : ${every.toLocaleString('en-MY')}</b>, 1 walk-in setiap ${every.toLocaleString('en-MY')} view` : '');
    h += `<ol class="corong">${f.stages.map((s, i) => {
      const isW = f.weakest && f.weakest.id === s.id, isS = f.strongest && f.strongest.id === s.id, rt = i ? kadar(s) : null;
      const sub = s.id === 'walkin' ? `Klik lokasi: ${fmt((f.extra || {}).location)}` : s.sub, a = (100 - W[i]) / 2, b = (100 - (W[i + 1] || W[i] - 6)) / 2;
      const tp = i && s.rate != null ? `${s.note}: ${fmtPct(s.rate)}${s.avg3 != null ? ', purata 3 bln ' + fmtPct(s.avg3) : ''}` : `${s.label}: ${fullN(s.value)}`;
      return `<li>${jubin(ICO[s.id])}<div class="butir"><h3>${esc(s.label)}</h3><p class="meta">${esc(sub)}</p>${rt ? `<p class="nota"><b>${rt[0]}</b> ${esc(rt[1])}</p>` : ''}${rt && (isW || isS) ? `<p class="kata ${isW ? 'bad' : 'good'}">${isW ? '▼ bawah' : '▲ atas'} purata 3 bln</p>` : ''}</div>
        <div class="seg${s.outlet ? ' staf' : ''}" style="clip-path:polygon(${a}% 0,${100 - a}% 0,${100 - b}% 100%,${b}% 100%)" data-tip="${esc(tp)}">${fullN(s.value)}</div></li>`;
    }).join('')}</ol><ul class="petunjuk"><li class="s-data">Data platform & Linktree</li><li class="s-staf">Direkod staff outlet</li></ul>`;
    const hq = KD.leadCategories(state.ds, y, m).hq;
    if (hq.total != null) {
      // Bulan dengan data Murpati: ikut kategori. Bulan lama: Online Postage / Buyback.
      const hc = hq.cats, jub = hc ? [['Phone', hc.phone], ['Repair', hc.repair], ['CC', hc.cc], ['Others', hc.others]] : [['Online Postage', hq.online], ['Buyback', hq.buyback]];
      h += sek('Lead WA HQ', hc ? 'CRM 1 + Online Postage + Buyback, sudah dalam Total lead' : 'Online Postage (masuk Phone) + Buyback (masuk CC), sudah dalam Total lead');
      h += panelKosong(jub.length + 1, jub.map(([n, v]) => sel(fmt(v), n)).join('') + sel(fmt(hq.total), hc ? 'Total HQ' : 'Total lead HQ'), 'lembut');
    }
    return h + (f.weakest && ACT[f.weakest.id] ? fokus('Cadangan fokus', ACT[f.weakest.id]) : '');
  }

  // =========================================================
  // OUTLET
  // =========================================================
  const OUTLET_ROWS = [
    ['RAW Video Phone', 'rawPhone'], ['RAW Video Repair', 'rawRepair'],
    ['Gambar Customer', 'customer'], ['Before / After', 'beforeAfter'],
    ['Klik WhatsApp', 'wa'], ['Klik Lokasi', 'location'],
    ['Leads', 'leads'], ['Walk-in', 'walkin'], ['Conversion', 'conversion'],
  ];
  const LBL = Object.fromEntries(OUTLET_ROWS.map(([l, k]) => [k, l]));
  function outletScores(key) {
    const [y, m] = parseKey(key);
    const o = KD.outletStats(state.ds, y, m), po = KD.outletStats(state.ds, ...KD.prevYM(y, m));
    const live = isCurrent(key), pace = live ? Math.max(o.days.leads, 1) / daysIn(y, m) : 1;
    const plan = KD.leadPlan(y, m), prog = KD.leadProgress(state.ds, y, m);
    const cards = CFG.outlets.map(x => {
      let hit = 0, total = 0; const miss = [], vals = {};
      for (const [label, k] of OUTLET_ROWS) {
        const isLW = k === 'leads' || k === 'walkin';
        const tg = k === 'conversion' ? T.conversion : isLW ? (plan ? plan.outlets[x][k === 'leads' ? 'lead' : 'walkin'].total : null) : T.outlet[x][k];
        const a = o.outlets[x][k];
        if (tg == null) continue;
        if (a == null) { vals[k] = { a: null, tg, st: { level: 'na' } }; continue; }
        total++;
        const p = po.outlets[x][k], kPace = k === 'conversion' ? 1 : isLW ? (live ? prog.outlets[x].pace : 1) : pace;
        const st = KD.status(a, tg, kPace, false, p != null ? a > p : null);
        vals[k] = { a, tg, st };
        if (st.level === 'good') hit++;
        if (st.level === 'bad') miss.push(label);
      }
      const ratio = total ? hit / total : 0;
      // warna skor: tiada KPI merah = hijau/kuning; ada merah = kuning (≤1) atau merah
      return { x, hit, total, ratio, lvl: !total ? 'na' : !miss.length ? (ratio >= 0.75 ? 'good' : 'warn') : miss.length <= 1 ? 'warn' : 'bad', miss, vals };
    }).sort((a, b) => b.ratio - a.ratio);
    return { live, cards };
  }

  async function viewOutlet(key) {
    const { live, cards } = outletScores(key), { c } = await monthContent(key);
    const [y, m] = parseKey(key), lc = KD.leadCategories(state.ds, y, m), nama = x => esc(CFG.outletNames[x] || x);
    let h = kepala(key, '', `<div class="panel p4" role="group" aria-label="Skor outlet, tekan untuk buka butiran">${cards.map(cd => `<button type="button" data-outlet="${cd.x}"><b>${cd.hit}<small>/${cd.total}</small></b><span class="titik ${cd.lvl}">${nama(cd.x)}</span><small>${cd.miss.length} merah</small></button>`).join('')}</div>`);
    h += `<p class="bawahpanel">KPI ${live ? 'on track' : 'capai'} setiap outlet</p>`;
    h += outletPace(key);

    // ---- KPI setiap outlet ----
    const GROUPS = [['Content supply', ['rawPhone', 'rawRepair', 'customer', 'beforeAfter']], ['Digital', ['wa', 'location']], ['Kedai', ['leads', 'walkin', 'conversion']]];
    const pecahan = (x, kind) => {
      const v = lc.available && lc.outlets[x] ? lc.outlets[x][kind] : null;
      if (!v || CAT_KEYS.every(k => v[k] == null)) return '';
      const tg = lc.plan ? lc.plan.outlets[x][kind] : {};
      return `<ul class="pecah">${CAT_KEYS.filter(k => tg[k] || v[k]).map(k => `<li>${k === 'cc' ? 'CC' : CAT_NAME[k]} <b>${fullN(v[k])}</b>${tg[k] ? ` / ${fmt(tg[k])}` : ''}</li>`).join('')}</ul>`;
    };
    const brs = (x, k, vals) => {
      const v = vals[k]; if (!v) return '';
      const isC = k === 'conversion', w = v.st.level;
      return `<li>${metrik({ label: LBL[k], kecil: `<span class="kata ${w}">${statusWord(v.st, live)}</span>`, nilai: v.a == null ? '—' : isC ? fmtPct(v.a, 0) : fullN(v.a), target: isC ? v.tg + '%' : fmt(v.tg), lebar: v.a == null ? 0 : 100 * v.a / v.tg, lvl: w, extra: k === 'leads' ? pecahan(x, 'lead') : k === 'walkin' ? pecahan(x, 'walkin') : '' })}</li>`;
    };
    const wide = innerWidth >= LEBAR;
    h += sek('KPI setiap outlet', 'Susun ikut skor') + `<div class="pasang rapatatas">${cards.map((cd, i) => `<details class="lipat" id="o-${cd.x}"${wide || i === cards.length - 1 ? ' open' : ''}>
      <summary class="baris"><span class="no">${i + 1}</span><span class="butir"><b class="h3">${nama(cd.x)}</b><span class="meta">${cd.miss.length ? `${cd.miss.length} KPI merah: ${esc(cd.miss.join(', '))}` : 'Tiada KPI merah'}</span></span><span class="hujung"><b>${cd.hit}<small>/${cd.total}</small></b></span>${svg('panah', 'panah')}</summary>
      ${GROUPS.map(([g, ks]) => { const r = ks.map(k => brs(cd.x, k, cd.vals)).join(''); return r ? `<h3 class="kump">${g}</h3><ul class="rapat">${r}</ul>` : ''; }).join('')}</details>`).join('')}</div>`;

    // ---- Content ikut outlet ----
    if (c) {
      const order = ['KUL', 'AOR', 'SP', 'PDG', 'HQ', 'REPOST'], rank = x => order.indexOf(x) < 0 ? 99 : order.indexOf(x);
      const keys = Object.keys(c.outlets).sort((a, b) => rank(a) - rank(b)), maxV = Math.max(...keys.map(x => c.outlets[x].views || 0), 1);
      h += sek('Content ikut outlet') + `<ul class="rata lajur">${keys.map(x => {
        const v = c.outlets[x], gold = (v.tiers.Gold || 0) + (v.tiers.Diamond || 0);
        return `<li class="biasa">${metrik({ label: nama(x), nilai: fmt(v.views), target: '', lebar: 100 * (v.views || 0) / maxV, lvl: 'ink', nota: `${v.posts} post, purata <b>${fmt(v.views / v.posts)}</b>, Gold ke atas <b>${gold}</b>${v.tiers.Diamond ? `, Diamond <b>${v.tiers.Diamond}</b>` : ''}` })}</li>`;
      }).join('')}</ul>`;
    }
    return h;
  }

  // Actual vs sepatutnya setakat hari data terakhir. Jumlah = Phone + Repair + CC, tanpa lead HQ.
  function outletPace(key) {
    const [y, m] = parseKey(key), OP = KD.leadOutletPace(state.ds, y, m);
    if (!OP.available) return '';
    let h = sek('Lead & walk-in ikut outlet', OP.noTarget || !OP.lastDay ? '' : `Berbanding sepatutnya ${OP.live ? `setakat ${OP.lastDay}/${m}` : 'bulan penuh'}`);
    if (OP.noTarget || !OP.lastDay) return h + kosong(OP.noTarget ? 'Target belum ditetapkan, status surplus / deficit tak dapat dikira.' : 'Belum ada data lead / walk-in bulan ini.');
    const pm = r => (r.diff >= 0 ? '+' : '−') + fmt(Math.abs(r.diff));
    const kotak = r => r.na ? '<td class="na">N/A</td>' : `<td><span><b>${fmt(r.actual ?? 0)}</b> / ${fmt(r.expected)}</span> <em class="kata ${r.status.level}">${r.diff == null ? '—' : pm(r)}</em></td>`;
    const kata = (lab, r) => `<span>${lab} <em class="kata ${r.status.level}">${r.diff == null ? '—' : `${r.diff >= 0 ? 'Surplus' : 'Deficit'} ${pm(r)}`}</em></span>`;
    return h + `<div class="pasang rapatatas">${OP.outlets.map(o => `<section class="kedai"><div class="m1"><h3>${esc(CFG.outletNames[o.x] || o.x)}</h3><span class="meta">${o.pace < 1 ? `Hari operasi ${o.done}/${o.total}` : `${o.total} hari operasi`}</span></div>
      <p class="ringkas">${kata('Lead', o.lead.total)}${kata('Walk-in', o.walkin.total)}</p>
      <table><thead><tr><th><span class="sr">Kategori</span></th><th>Lead</th><th>Walk-in</th></tr></thead><tbody>${['phone', 'repair', 'cc', 'total'].map(c => `<tr${c === 'total' ? ' class="tot"' : ''}><th>${c === 'total' ? 'Jumlah' : CAT_NAME[c]}</th>${kotak(o.lead[c])}${kotak(o.walkin[c])}</tr>`).join('')}</tbody></table>
      <p class="nota">Target sebulan: lead ${fmt(o.lead.total.target)}, walk-in ${fmt(o.walkin.total.target)}</p></section>`).join('')}</div>`;
  }

  // =========================================================
  // TREND
  // =========================================================
  function viewTrend(key) {
    const all = KD.monthlySeries(state.ds).filter(r => r.key <= key).slice(-12);
    if (!all.length) return kepala(key, '', '') + kosong('Belum ada data trend.');
    const sumO = (r, p) => { const v = [...CFG.outlets, 'HQ'].map(x => r[p + x]).filter(z => z != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
    const rows = all.map(r => {
      const [yy, mm] = parseKey(r.key), dim = daysIn(yy, mm), ttd = r.tt_days || 0;
      const vk = ['tt_views', 'fb_views', 'ig_views', 'yt_views', ...(CFG.extraInTotal ? ['th_views', 'tg_views'] : [])];
      const allV = vk.every(k => r[k] == null) ? null : vk.reduce((a, k) => a + (r[k] || 0), 0);
      return { ...r, _lab: MON[mm - 1], _full: monLabel(r.key), _hl: r.key === key, _dim: ttd > 0 && ttd < dim * 0.9, allV, lead_all: sumO(r, 'lead_'), walk_all: sumO(r, 'walk_') };
    });
    const cur = rows[rows.length - 1], prev = rows.length > 1 ? rows[rows.length - 2] : null, tPlan = KD.leadPlan(...parseKey(key));
    const tgLead = tPlan ? tPlan.company.lead.total : null, tgWalk = tPlan ? tPlan.company.walkin.total : null;
    const mom = (a, b) => a == null || b == null || !b ? null : 100 * (a - b) / Math.abs(b);
    const best = k => rows.filter(r => r[k] != null).reduce((a, b) => (b[k] > (a ? a[k] : -Infinity) ? b : a), null);
    const avg = k => { const v = rows.map(r => r[k]).filter(x => x != null && !rows.find(q => q[k] === x)._dim); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const petak = (lab, k) => sel(cur[k] == null ? '—' : fmt(cur[k]), lab, ubah(mom(cur[k], prev && prev[k])) || '—');
    let h = kepala(key, `12 bulan hingga ${monLabel(key)}`, panelKosong(4, petak('Views', 'allV') + petak('TikTok', 'tt_views') + petak('Lead', 'lead_all') + petak('Walk-in', 'walk_all')));
    h += `<p class="bawahpanel">Berbanding ${prev ? prev._full : 'bulan lepas'}. Lead dan walk-in ikut target.</p>`;
    const carta = (tajuk, k, siri, opt = {}) => {
      const b = best(k), a = avg(k);
      return `<section>${sek(tajuk, `${b ? `Terbaik ${b._lab}, <b>${fmt(b[k])}</b>` : ''}${a != null ? `${b ? '. ' : ''}Purata <b>${fmt(a)}</b>` : ''}`)}${opt.atas || ''}${tChart(rows, siri || [{ k, n: tajuk }], { w: chartW(!opt.penuh), target: opt.target, aria: tajuk + ' bulanan' })}</section>`;
    };
    h += carta(`View content ${CFG.extraInTotal ? 'semua 6 platform' : 'TikTok + IG + FB + YT'}`, 'allV', siriPlat, { penuh: true, atas: petunjuk });
    h += `<div class="pasang">${carta('Lead (4 outlet + HQ)', 'lead_all', null, { target: tgLead })}${carta('Walk-in (4 outlet)', 'walk_all', null, { target: tgWalk })}${carta('Views TikTok', 'tt_views', null, { target: T.tiktokViews })}${carta('Net followers TikTok', 'tt_netGrowth')}`;
    if (rows.some(r => r.th_views != null || r.tg_views != null)) h += carta('Views Threads', 'th_views') + carta('Net followers Threads', 'th_netFollowers') + carta('Views Telegram', 'tg_views') + carta('Net growth Telegram', 'tg_netGrowth');
    h += `</div>`;
    const cell = (k, i) => `<td><b>${fmt(rows[i][k])}</b>${k === 'tt_netGrowth' ? '' : ubah(mom(rows[i][k], i > 0 ? rows[i - 1][k] : null))}</td>`;
    const LAJUR = [['View content', 'allV'], ['TikTok', 'tt_views'], ['Net fol.', 'tt_netGrowth'], ['FB', 'fb_views'], ['IG', 'ig_views'], ['YT', 'yt_views'], ['Threads', 'th_views'], ['Telegram', 'tg_views'], ['Lead', 'lead_all'], ['Walk-in', 'walk_all']];
    h += sek('Jadual bulanan') + `<div class="gulung" tabindex="0" role="region" aria-label="Jadual bulanan"><table class="bulanan"><thead><tr><th>Bulan</th>${LAJUR.map(([l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr${r._hl ? ' class="on"' : ''}><th>${r._full}${r._dim ? '<small>separa</small>' : ''}</th>${LAJUR.map(([, k]) => cell(k, i)).join('')}</tr>`).reverse().join('')}</tbody></table></div>`;
    return h;
  }

  // Status data: dalam menu ⓘ, bukan di setiap skrin
  function fillInfo() {
    const ds = state.ds; if (!ds) { $('#info-body').innerHTML = '<p>Belum ada data.</p>'; return; }
    const names = { tiktok: 'Tiktok', facebook: 'Facebook', instagram: 'Instagram', youtube: 'Youtube', threads: 'Threads', telegram: 'Telegram', supply: 'Supply Video V2', beforeAfter: 'Before/After', customer: 'Customer', leads: 'Leads', walkin: 'Walk-in', linktree: 'LINKTREE' };
    const li = Object.entries(names).map(([k, n]) => {
      const s = ds.sources[k]; if (!s) return '';
      return `<li><span>${n}</span><span>${s.ok ? `${s.rows} baris` : esc(s.error)}</span><span class="kata ${s.ok ? 'good' : 'bad'}">${s.ok ? 'Ok' : 'Gagal'}</span></li>`;
    }).join('');
    $('#info-body').innerHTML = `<ul>${li}</ul><p>Dimuat ${tarikhJam(new Date(ds.loadedAt))}. Data dibaca terus dari Google Sheet setiap kali app dibuka atau bila tekan muat semula.</p>
      <p>Hijau: capai atau on track. Kuning: 80–99%, atau bawah target tapi naik vs bulan lepas. Merah: bawah target dan tak naik.</p>
      <p>Garis tegak pada lengkok dan palang: kedudukan sepatutnya hari ini. ▲▼: beza vs bulan lepas.</p>
      <p>Titik di kepala: satu lajur satu hari, menyala bila hari dah lepas. Tingginya hiasan, bukan angka.</p>`;
  }

  // ---------- render ----------
  let renderSeq = 0;
  async function render() {
    const seq = ++renderSeq;
    document.querySelectorAll('.tabs button').forEach(b => { if (b.dataset.tab === state.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    document.title = `${TITLES[state.tab]} – KLIKI Marketing`;
    if (!state.ds) return;
    const key = state.month, view = $('#view');
    view.className = 'v-' + state.tab;
    let html;
    try {
      if (state.tab !== 'trend' && !state.ds.posts[key]) view.innerHTML = `${kepala(key, '', '')}<div class="loading"><p>Memuatkan post ${monLabel(key)}…</p></div>`;
      html = state.tab === 'overview' ? await viewOverview(key) : state.tab === 'content' ? await viewContent(key) : state.tab === 'outlet' ? await viewOutlet(key) : viewTrend(key);
    } catch (e) {
      console.error(e);
      html = kepala(key, '', '') + kosong(`Ralat paparan: ${esc(e.message)}`);
    }
    if (seq !== renderSeq) return;
    view.innerHTML = html;
    lukisAmaran();
    fillInfo();
  }
  // Offline atau sumber gagal: satu baris di atas isi, dengan perkataan
  function lukisAmaran() {
    const v = $('#view'); v.querySelectorAll('.amaran.data').forEach(x => x.remove());
    if (!state.amaran) return;
    const p = document.createElement('p'); p.className = 'amaran data gagal'; p.textContent = state.amaran;
    const lepas = v.querySelector('.tajuk + .panel') || v.querySelector('.tajuk');
    if (lepas) lepas.after(p); else v.prepend(p);
  }

  function lukisBulan(months) {
    const kini = new Date(), cur = KD.ym(kini.getFullYear(), kini.getMonth() + 1);
    $('#month').hidden = false;
    $('#month').innerHTML = months.map(k => { const [y, m] = parseKey(k); return `<button type="button" data-bulan="${k}" aria-pressed="${k === state.month}" aria-label="${monLabel(k)}${k === cur ? ', bulan ini' : ''}"><span>${y}</span><b>${MON[m - 1]}</b></button>`; }).join('');
    keBulan();
  }
  const keBulan = () => { const s = $('#month'), b = s.querySelector('[aria-pressed=true]'); if (b) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; };
  function fillMonths() {
    const months = KD.monthsAvailable(state.ds).filter(k => k >= '2025-01');
    const now = new Date(), cur = KD.ym(now.getFullYear(), now.getMonth() + 1);
    if (!months.includes(cur)) months.push(cur);
    if (!state.picked || !months.includes(state.month)) {
      const withData = KD.monthsAvailable(state.ds);
      state.month = withData[withData.length - 1] || cur;
    }
    lukisBulan(months);
  }

  function persist() { if (state.ds) localSet(CACHE_KEY, JSON.stringify(state.ds)); }

  async function load() {
    if (state.loading) return;
    state.loading = true;
    const btn = $('#refresh'), line = $('#status-line');
    btn.classList.add('pusing'); line.textContent = 'Memuat…';
    try {
      const ds = await KD.loadAll((d, n) => { line.textContent = `Memuat ${d}/${n}`; });
      const failed = Object.entries(ds.sources).filter(([, s]) => !s.ok);
      if (failed.length === Object.keys(ds.sources).length) throw new Error(failed[0][1].error);
      state.ds = ds; persist();
      state.amaran = failed.length ? `${failed.length} sumber data gagal dibaca. Tekan ⓘ untuk semak.` : '';
      fillMonths();
      line.textContent = `Data ${jam(new Date())}`;
      await render();
    } catch (e) {
      line.textContent = state.ds ? 'Offline' : 'Gagal muat';
      if (state.ds) { state.amaran = `Offline. Ni data simpanan ${tarikhJam(new Date(state.ds.loadedAt))}.`; lukisAmaran(); }
      else $('#view').innerHTML = `<div class="tajuk pendek"><div><h1>${TITLES[state.tab]}</h1></div></div>${kosong('Tak dapat capai Google Sheet. Semak internet, atau pastikan sheet dikongsi "Anyone with the link".')}`;
    } finally { state.loading = false; btn.classList.remove('pusing'); }
  }

  // ---------- events ----------
  $('#month').addEventListener('click', e => {
    const b = e.target.closest('[data-bulan]'); if (!b) return;
    state.month = b.dataset.bulan; state.picked = true;
    $('#month').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    keBulan(); render(); scrollTo(0, 0);
  });
  $('#refresh').addEventListener('click', () => { if (state.ds) state.ds.posts = {}; load(); });
  $('#view').addEventListener('click', e => {
    const k = e.target.closest('[data-kpi]');
    if (k) {
      state.kpi = k.dataset.kpi;
      document.querySelectorAll('[data-kpi]').forEach(x => x.setAttribute('aria-pressed', x === k));
      document.querySelectorAll('[data-lvl]').forEach(x => { x.hidden = state.kpi !== 'semua' && x.dataset.lvl !== state.kpi; });
      return;
    }
    // Tekan skor outlet: buka KPI outlet tu dan skrol ke situ
    const o = e.target.closest('[data-outlet]'), d = o && document.getElementById('o-' + o.dataset.outlet); if (!d) return;
    d.open = true;
    d.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  $('#info').addEventListener('click', () => { fillInfo(); $('#info-dlg').showModal(); });
  $('#info-close').addEventListener('click', () => $('#info-dlg').close());
  $('#info-dlg').addEventListener('click', e => { if (e.target.id === 'info-dlg') e.target.close(); });
  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
    state.tab = b.dataset.tab; localSet('kliki-mkt-tab', state.tab); render(); scrollTo(0, 0);
  }));
  // Lukis semula chart bila lebar berubah ketara (putar phone, ubah saiz tetingkap)
  let lastW = innerWidth, rT;
  addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => { if (Math.abs(innerWidth - lastW) > 40 && state.ds) { lastW = innerWidth; keBulan(); render(); } }, 200);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.ds && Date.now() - new Date(state.ds.loadedAt) > 10 * 60 * 1000) { state.ds.posts = {}; load(); }
  });

  // ---------- boot ----------
  try { const c = localGet(CACHE_KEY); if (c) { state.ds = JSON.parse(c); fillMonths(); render(); } } catch { /* cache rosak */ }
  load();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
