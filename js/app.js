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
    if (st.level === 'warn') return st.reason === 'up' ? 'Bawah target, naik' : (live ? 'Perlahan' : 'Hampir');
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
    panah: '<path d="m7 10 5 5 5-5"/>',
  };
  const svg = (k, cls = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${LUKIS[k] || LUKIS.others}</svg>`;
  // Jubin warna 60x80 dengan ikon dan tajuk pendek
  // Ada id video: cover sebenar menutup jubin; kalau gambar gagal dibuka, jubin warna kekal nampak
  const COVER = window.KLIKI_COVER || {}, pad = n => String(n).padStart(2, '0');
  const kad = (warna, ikon, teks, video = '') => `<span class="jubin kad k-${warna}" aria-hidden="true">${svg(ikon)}<span>${esc(teks)}</span>${video ? `<img src="cover/${video}.jpg" alt="" width="60" height="80" loading="lazy" onerror="this.remove()">` : ''}</span>`;

  // ---------- logo platform (Simple Icons, CC0) ----------
  const LOGO = {
    tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
    instagram: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
    facebook: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
    youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
    threads: 'M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z',
    telegram: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
    whatsapp: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z',
    linktree: 'm13.73635 5.85251 4.00467-4.11665 2.3248 2.3808-4.20064 4.00466h5.9085v3.30473h-5.9365l4.22865 4.10766-2.3248 2.3338L12.0005 12.099l-5.74052 5.76852-2.3248-2.3248 4.22864-4.10766h-5.9375V8.12132h5.9085L3.93417 4.11666l2.3248-2.3808 4.00468 4.11665V0h3.4727zm-3.4727 10.30614h3.4727V24h-3.4727z',
  };
  // Ikon sendiri untuk ukuran tanpa logo platform. r = lapis pudar, g = warna petak, a = warna aksen, s = garis aksen
  const IKON = {
    post: '<rect class="r" x="6.5" y="2" width="11" height="6" rx="2"/><rect x="3" y="6" width="18" height="15.5" rx="3.6"/><path class="g" d="M10 10.3v6.9l5.9-3.45z"/>',
    pov: '<rect x="1.5" y="5.5" width="15" height="13" rx="3.6"/><path class="a" d="m18 10.4 4.5-2.9v9L18 13.6z"/><circle class="g" cx="9" cy="10" r="2"/><path class="g" d="M5 15.8a4 3.4 0 0 1 8 0z"/>',
    sasar: '<circle class="r" cx="11" cy="13" r="9.3"/><circle cx="11" cy="13" r="5.9"/><circle class="g" cx="11" cy="13" r="2.4"/><path class="s" d="m11 13 7.5-7.5"/><path class="a" d="m16.6 4.3 3-3 .8 2.3 2.3.8-3 3-2.5-.6z"/>',
    view: '<rect class="r" x="2.5" y="13" width="5" height="8.5" rx="1.6"/><rect class="r" x="9.5" y="9.5" width="5" height="12" rx="1.6"/><rect x="16.5" y="4" width="5" height="17.5" rx="1.6"/><path class="a" d="M3 2.4v6.4l5.5-3.2z"/>',
    iphone: '<rect x="5.8" y="1.2" width="12.4" height="21.6" rx="3.4"/><rect class="g" x="9.8" y="3.3" width="4.4" height="1.7" rx=".85"/><path class="g" d="M10 8.9v6.6l5.5-3.3z"/><rect class="g" x="9.6" y="19.6" width="4.8" height="1.1" rx=".55"/>',
    android: '<path d="M2.6 18a9.4 9.4 0 0 1 18.8 0 .9.9 0 0 1-.9.9h-17a.9.9 0 0 1-.9-.9z"/><path class="s p" d="M7.3 10.2 5.2 6.6M16.7 10.2l2.1-3.6"/><circle class="g" cx="8.3" cy="14.4" r="1.25"/><circle class="g" cx="15.7" cy="14.4" r="1.25"/>',
    baiki: '<path d="M15.6 5.5a4.9 4.9 0 0 0-6.5 6.3L2.9 18a2.3 2.3 0 0 0 0 3.2 2.3 2.3 0 0 0 3.2 0l6.2-6.2a4.9 4.9 0 0 0 6.3-6.5l-3 3-2.6-.4-.4-2.6z"/><path class="a" d="m18.6 14.6 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/>',
    tukar: '<rect x="2" y="7.5" width="8.8" height="14.5" rx="2.4"/><rect class="r" x="13.2" y="2" width="8.8" height="14.5" rx="2.4"/><path class="s" d="M4.2 3.6h5.4M7.7 1.7l1.9 1.9-1.9 1.9M19.8 20.4h-5.4M16.3 18.5l-1.9 1.9 1.9 1.9"/>',
    lead: '<path d="M12 2C6.3 2 1.8 5.8 1.8 10.6c0 2.8 1.5 5.2 3.9 6.8l-.8 4.1 4.6-2.4c.8.1 1.6.2 2.5.2 5.7 0 10.2-3.9 10.2-8.7S17.7 2 12 2z"/><circle class="g" cx="12" cy="8" r="2.4"/><path class="g" d="M7.4 14.8a4.6 4 0 0 1 9.2 0z"/>',
    kedai: '<path class="r" d="M4 11.5h16v8a2.3 2.3 0 0 1-2.3 2.3H6.3A2.3 2.3 0 0 1 4 19.5z"/><path d="M5.2 2.2h13.6a1 1 0 0 1 .9.6l2.5 5.8a3.4 3.4 0 0 1-6.7.9 3.5 3.5 0 0 1-7 0 3.4 3.4 0 0 1-6.7-.9l2.5-5.8a1 1 0 0 1 .9-.6z"/><path d="M9.2 21.8v-4.7a2.8 2.8 0 0 1 5.6 0v4.7z"/>',
    tukaran: '<path d="M3 2.8h18a1 1 0 0 1 .8 1.7l-7.2 8.3v5.6a1 1 0 0 1-.5.9l-3 1.8a1 1 0 0 1-1.5-.9v-7.4L2.2 4.5A1 1 0 0 1 3 2.8z"/><circle class="a" cx="18.8" cy="17.8" r="3.9"/><path class="s d" d="m17.2 17.9 1.2 1.2 2.1-2.4"/>',
    mata: '<path d="M1.2 12S5.2 4.4 12 4.4 22.8 12 22.8 12 18.8 19.6 12 19.6 1.2 12 1.2 12z"/><circle class="g" cx="12" cy="12" r="4.5"/><circle class="a" cx="13.6" cy="10.4" r="1.6"/>',
    orang: '<circle cx="12" cy="7" r="4.8"/><path class="r" d="M2.8 21.8a9.2 8.3 0 0 1 18.4 0z"/>',
  };
  const ikon = k => `<span class="logo w w-${k}" aria-hidden="true"><svg viewBox="0 0 24 24">${IKON[k]}</svg></span>`;
  // Petak logo dengan warna rasmi platform; hiasan, nama platform sentiasa ada sebagai teks
  const logo = (k, cls = '') => `<span class="logo l-${k}${cls ? ' ' + cls : ''}" aria-hidden="true"><svg viewBox="0 0 24 24">${k === 'tiktok' ? `<path class="t1" d="${LOGO.tiktok}"/><path class="t2" d="${LOGO.tiktok}"/>` : ''}<path d="${LOGO[k]}"/></svg></span>`;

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
      ${kata || nota || mom ? `<div class="m2${kata.length > 12 && nota ? ' panjang' : ''}">${kata ? `<span class="kata ${lvl}">${pct == null ? '' : `${Math.round(pct)}% `}${kata}</span>` : ''}${nota ? `<span class="mn">${nota}</span>` : ''}${mom}</div>` : ''}${extra}</div>`;
  }

  // ---------- kepala skrin ----------
  // Corak kepala: lead sebenar setiap hari (4 outlet + HQ, semua kategori), jumlahnya sama dengan TOTAL LEAD.
  // Satu lajur satu hari, 12 titik = hari tertinggi bulan itu. Satu titik samar = hari belum tiba atau tiada data.
  function leadHarian(y, m) {
    const dlm = r => r.date && r.date.y === y && r.date.m === m, hari = {};
    const kutip = (r, v) => { const ada = v.filter(x => x != null); if (ada.length) hari[r.date.d] = (hari[r.date.d] || 0) + ada.reduce((a, x) => a + x, 0); };
    const detail = ((state.ds && state.ds.leadDetail) || []).filter(dlm);
    if (detail.length) detail.forEach(r => kutip(r, [...KD.KEYS.outlet4.flatMap(x => (r[x] ? Object.values(r[x].lead) : [])), ...(r.HQ ? [...r.HQ.lead, ...Object.values(r.HQ.cats || {})] : [])]));
    else ((state.ds && state.ds.leads) || []).filter(dlm).forEach(r => kutip(r, [...KD.KEYS.outlet4.map(x => r[x]), r.HQ]));
    return hari;
  }
  function corak(key) {
    const [y, m] = parseKey(key), dim = daysIn(y, m), k = 126 / dim, f = n => n.toFixed(1), lead = leadHarian(y, m);
    const tinggi = Math.max(0, ...Object.values(lead)), puncak = Object.keys(lead).find(d => lead[d] === tinggi);
    let latar = '', on = '', off = '';
    for (let x = -1296; x <= 420; x += 14) for (let q = -8; q > -270; q -= 14) if (x < -136 || x > 8 || q < -80) latar += `M${x} ${q}h0`;
    for (let i = 1; i <= dim; i++) {
      const x = f(-126 + (i - .5) * k), n = lead[i] && tinggi ? Math.max(1, Math.round(12 * lead[i] / tinggi)) : 0;
      if (!n) off += `M${x} -6h0`;
      for (let j = 0; j < n; j++) on += `M${x} ${f(-6 - j * 4.4)}h0`;
    }
    const info = tinggi ? `Lead setiap hari, tertinggi ${fmt(tinggi)} pada ${puncak}/${m}` : '';
    return `<svg class="corak"${info ? ` role="img" aria-label="${info}"` : ' aria-hidden="true"'}><path class="latar" d="${latar}"/><path class="off" d="${off}"/><path class="on" d="${on}"/>${info ? `<text x="0" y="-64" text-anchor="end">Lead harian</text>` : ''}</svg>`;
  }
  function kepala(key, sub, panel) {
    const [y, m] = parseKey(key), live = isCurrent(key);
    return `<div class="tajuk${panel ? '' : ' pendek'}"><div><h1>${TITLES[state.tab]}</h1><p><i class="hidup" aria-hidden="true"></i>${sub || (live ? `${monLabel(key)}, hari ${new Date().getDate()}/${daysIn(y, m)}` : `${monLabel(key)}, bulan lengkap`)}</p></div>${corak(key)}</div>${panel || ''}`;
  }
  const sel = (nilai, label, bawah = '', titik = '') => `<div><b>${nilai}</b><span${titik ? ` class="titik ${titik}"` : ''}>${label}</span>${bawah ? `<small>${bawah}</small>` : ''}</div>`;
  const panelKosong = (n, isi, cls = '') => `<div class="panel p${n} ${cls}">${isi}</div>`;

  // Bulatan pencapaian dalam kad: penuh = 100%, garis putih/hitam = kedudukan sepatutnya hari ini
  function gelung(ratio, lvl, tanda, isi) {
    const n = Math.max(0, Math.min(1, ratio || 0)), a = 2 * Math.PI * (tanda || 0), t = r => `${(50 + r * Math.sin(a)).toFixed(1)} ${(50 - r * Math.cos(a)).toFixed(1)}`;
    return `<div class="gelung"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="off" cx="50" cy="50" r="43"/>${n ? `<circle class="${lvl}" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="${(100 * n).toFixed(1)} 100" transform="rotate(-90 50 50)"/>` : ''}${tanda > 0 && tanda < 1 ? `<path class="jarum" d="M${t(37)}L${t(49)}"/>` : ''}</svg><b>${isi}</b></div>`;
  }
  const pil = (lvl, t) => `<span class="kata pil ${lvl}">${t}</span>`;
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
    const W = opts.w || chartW(), H = opts.h || (W > 500 ? 220 : 180), pl = 42, pr = 14, pt = 28, pb = 24;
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
        if (r._hl) label = `<text class="tv" x="${Math.max(cx, cx - bw + w / 2 + 3 + tl(tot[i]).length * 3.9).toFixed(1)}" y="${(tot[i] < 0 ? y(tot[i]) + 15 : y(tot[i]) - 8).toFixed(1)}" text-anchor="middle">${tl(tot[i])}</text>`;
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
    h += `<div class="utama kotak${TD ? '' : ' satu'}"><div class="dua">${blokDail('Lead', L, TD && TD.lead)}${blokDail('Walk-in', Wk, TD && TD.walkin)}</div>
      ${TD ? `<div class="hariini"><h2>Sasaran hari ini <span>${HARI[TD.dow]} ${TD.day}/${m}</span></h2><div class="dua">${blokHari('Lead', TD.lead)}${blokHari('Walk-in', TD.walkin)}</div></div>` : ''}</div>`;

    h += sek('Lead & walk-in ikut kategori');
    if (!LC.available) h += kosong('Pecahan Phone, Repair dan Cash Converter belum disambung.');
    else {
      // Kad berwarna setiap kategori: bulatan, angka dan status di atas, kadar harian di bawah
      const satu = (lab, k, td, tanpa) => {
        const p = pctN(k.actual, k.target), bebas = tanpa || k.target == null;
        return `<div class="${bebas ? 'bebas' : ''}">${bebas ? '' : gelung((k.actual || 0) / k.target, st(k).level, td ? td.mark : null, `${p}%`)}<h4>${lab}</h4><p class="dv"><b>${fullN(k.actual)}</b>${bebas ? '' : ` <small>/ ${fullN(k.target)}</small>`}</p>${bebas ? '' : pil(st(k).level, statusWord(st(k), k.partial))}</div>`;
      };
      const kaki = (lab, k, tanpa) => `<li><b>${lab}</b><span class="mn">${tanpa ? 'tiada target' : kadar(k)}</span>${ubah(k.mom)}</li>`;
      h += `<div class="grid2">${CAT_KEYS.map(c => {
        const td = TD && TD.cats[c], tanpa = c === 'others';
        return `<article class="kat k-${c}"><header>${svg(c)}<h3>${CAT_NAME[c]}</h3></header><div class="dua">${satu('Lead', LC.lead[c], td && td.lead, tanpa)}${satu('Walk-in', LC.walkin[c], td && td.walkin, tanpa)}</div><ul>${kaki('Lead', LC.lead[c], tanpa)}${kaki('Walk-in', LC.walkin[c], tanpa)}</ul></article>`;
      }).join('')}</div>`;
    }
    return h + await statusKpi(key);
  }

  // ---------- Status KPI (dulu tab Analisis) ----------
  const NA_WHY = { 'Linktree & WhatsApp': 'LINKTREE belum diisi untuk bulan ini (dikemas kini sebulan sekali)', 'Leads & Walk-in': 'Tab Leads / Walk-in belum ada data bulan ini', TikTok: 'Tiada data tab Tiktok bulan ini', Content: 'Tab per-post tiada data' };
  // KPI satu platform guna logo platform tu; KPI Content dan kedai kekal ikon neutral
  const KPI_LOGO = { telegram: 'telegram', wa: 'whatsapp', uniqueClicks: 'linktree', ctrProfile: 'linktree', ctrAction: 'linktree' };
  const IKON_KPI = { totalContent: 'post', pov: 'pov', strategic: 'sasar', postViews: 'view', leads: 'lead', walkin: 'kedai', conversion: 'tukaran' };
  const IKON_BUCKET = [[/iphone/i, 'iphone'], [/android/i, 'android'], [/repair/i, 'baiki'], [/trade|buyback|\bcc\b/i, 'tukar']];
  const ikonKpi = k => (k.group === 'TikTok' ? logo('tiktok') : KPI_LOGO[k.id] ? logo(KPI_LOGO[k.id]) : ikon(IKON_KPI[k.id] || (IKON_BUCKET.find(([r]) => r.test(k.id)) || [0, 'view'])[1]));
  async function statusKpi(key) {
    const [y, m] = parseKey(key), { c, pc, cPace, live } = await monthContent(key);
    const prevLbl = monShort(...KD.prevYM(y, m)), sc = KD.scorecard(state.ds, y, m, c, pc, cPace), dim = daysIn(y, m);
    const n = sc.list.length, nH = sc.hit.length, nM = sc.miss.length, nN = sc.na.length;
    // Belum capai dipecah: merah (jauh) dulu, kuning (80–99% / naik) kemudian
    const missW = sc.miss.filter(k => k.status.level === 'warn'), missB = sc.miss.filter(k => k.status.level !== 'warn');
    let h = sek('Status KPI', `<b>${nH} / ${n}</b> KPI ${live ? 'on track' : 'capai target'}, ${n ? Math.round(100 * nH / n) : 0}%${nM ? `. ${nM} perlu tindakan` : ''}`);
    const tapis = (id, kira, lab, titik) => `<button type="button" data-kpi="${id}" aria-pressed="${state.kpi === id}"${kira ? '' : ' disabled'}><b>${kira}</b><span${titik ? ` class="titik ${titik}"` : ''}>${lab}</span></button>`;
    if (state.kpi !== 'semua' && !{ good: nH, warn: missW.length, bad: missB.length, na: nN }[state.kpi]) state.kpi = 'semua';
    h += `<div class="panel p5" role="group" aria-label="Tapis KPI">${tapis('semua', n, 'Semua')}${tapis('bad', missB.length, live ? 'Jauh' : 'Gagal', 'bad')}${tapis('warn', missW.length, 'Dikejar', 'warn')}${tapis('good', nH, live ? 'On track' : 'Capai', 'good')}${tapis('na', nN, 'Tiada data', 'na')}</div>`;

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
      return `<li class="kotak kk"><div class="kk1">${ikonKpi(k)}<div class="butir"><h3 class="ml">${utuh(esc(k.label))}</h3><span class="meta">${esc(k.group || '')}</span></div>${pil(st.level, statusWord(st, k.partial))}</div>
        <div class="m1"><span class="mv"><b>${fmtVal(k.actual, k.unit)}</b> <small>/ ${tg}</small></span>${pct == null ? '' : `<span class="kata pc ${st.level}">${Math.round(pct)}%</span>`}</div>${palang(pct == null ? 0 : pct, st.level, paced ? k.pace : null, paced ? `Patut ${fmt(Math.round(should))} hari ini` : '')}
        <div class="m2"><span class="mn">${nota}</span>${mom}</div></li>`;
    };
    const blok = (id, tajuk, list) => list.length ? `<section data-lvl="${id}"${state.kpi === 'semua' || state.kpi === id ? '' : ' hidden'}>${sek(tajuk, '', list.length)}<ul class="grid2">${list.map(baris).join('')}</ul></section>` : '';
    h += blok('bad', live ? 'KPI jauh ketinggalan' : 'KPI gagal capai', missB);
    h += blok('warn', live ? 'KPI perlu dikejar' : 'KPI hampir capai / naik', missW);
    // Yang dah on track dilipat; terbuka bila penapis On track ditekan
    if (nH) h += `<section data-lvl="good"${state.kpi === 'semua' || state.kpi === 'good' ? '' : ' hidden'}><details class="lipat kotak kpi"${state.kpi === 'good' ? ' open' : ''}><summary class="sek"><h2>${live ? 'KPI on track' : 'KPI capai target'} <span>${nH}</span></h2>${svg('panah', 'panah')}</summary><ul class="grid2">${sc.hit.map(baris).join('')}</ul></details></section>`;
    if (nN) {
      const byG = {};
      for (const k of sc.na) (byG[k.group] = byG[k.group] || []).push(k.label);
      h += `<section data-lvl="na"${state.kpi === 'semua' || state.kpi === 'na' ? '' : ' hidden'}>${sek('Tiada data', 'Tak dikira sebagai 0', nN)}<ul class="rata kotak">${Object.entries(byG).map(([g, l]) => `<li class="baris">${g === 'TikTok' ? logo('tiktok') : g.startsWith('Linktree') ? logo('linktree') : ikon(g === 'Content' ? 'post' : 'lead')}<div class="butir"><h3>${esc(l.join(', '))}</h3><p class="meta">${esc(g)}</p><p class="nota">${esc(NA_WHY[g] || 'Sumber data kosong')}</p></div></li>`).join('')}</ul></section>`;
    }
    if (!c) h += amaran(`KPI content tidak dinilai kerana tab per-post ${monLabel(key)} tiada data.`);

    const ins = KD.insights(state.ds, y, m), f = KD.funnel(state.ds, y, m);
    const withMom = sc.list.filter(k => k.mom != null && Number.isFinite(k.mom) && !k.floor);
    const up = [...withMom].sort((a, b) => b.mom - a.mom).filter(k => k.mom > 0).slice(0, 5), down = [...withMom].sort((a, b) => a.mom - b.mom).filter(k => k.mom < 0).slice(0, 5);
    const senarai = (t, list) => `<div><h3>${t}</h3>${list.length ? `<ul class="gerak">${list.map(k => `<li><span>${utuh(esc(k.label))}</span>${ubah(k.mom)}</li>`).join('')}</ul>` : '<p class="nota">Tiada</p>'}</div>`;
    h += `<div class="pasang"><section>${sek('Insights')}${ins.length ? `<ul class="grid1">${ins.map(i => `<li class="ins ${i.kind === 'good' ? 'good' : 'bad'}"><div><h3>${esc(i.title)}</h3><p class="nota">${esc(i.text)}</p></div><span class="kata ${i.kind === 'good' ? 'good' : 'bad'}">${i.kind === 'good' ? 'Baik' : 'Perhatian'}${i.chip ? `<b>${esc(i.chip)}</b>` : ''}</span></li>`).join('')}</ul>` : kosong('Belum cukup data.')}
      ${f.weakest && ACT[f.weakest.id] ? fokus(`Cadangan fokus: ${esc(f.weakest.label)}`, ACT[f.weakest.id]) : ''}</section>
      <section>${sek(`Perubahan vs ${prevLbl}`, 'Dinormalkan ikut hari data')}<div class="gerak2 kotak">${senarai('Naik paling banyak', up)}${senarai('Turun paling banyak', down)}</div></section></div>`;
    return h;
  }
  const fokus = (t, x) => `<div class="fokus"><h3>${t}</h3><p>${x}</p></div>`;

  // =========================================================
  // CONTENT
  // =========================================================
  const T_IKON = [[/repair/i, 'repair', 'repair'], [/trade|buyback|\bcc\b/i, 'cc', 'cc'], [/phone|iphone|android/i, 'phone', 'phone']];
  async function viewContent(key) {
    const [y, m] = parseKey(key), { res, c, pc, cPace } = await monthContent(key);
    const cc = KD.companyCompare(state.ds, y, m), co = cc.cur, dim = daysIn(y, m);
    let h = kepala(key, '', panelKosong(3, sel(fmt(co.views), 'Views', ubah(cc.ch('views'))) + sel(fmt(co.engagement), 'Engagement', ubah(cc.ch('engagement'))) + sel(fmt(co.newFollowers), 'Follower baru', ubah(cc.ch('newFollowers')))));
    h += `<p class="bawahpanel">Jumlah ${co.plats.filter(p => p.views != null).length} platform</p>`;

    // ---- 1. Prestasi platform ----
    const sgn = v => v == null ? '—' : (v > 0 ? '+' : '') + fmt(v), ch = (k, p) => ubah(cc.ch(k, p.id));
    const plat = (p, kanan, tiga) => `<li class="plat p-${p.id}"><header>${logo(p.id)}<div class="butir"><h3>${esc(p.name)}</h3><span class="meta">${p.days}/${dim} hari data</span></div>${kanan ? `<p><b>${kanan[0]}</b><span>${kanan[1]}</span></p>` : ''}</header>
        <div class="isi"><p class="mv"><b>${fmt(p.views)}</b> views ${ch('views', p)}</p><dl class="tiga">${tiga.map(([l, v, d]) => `<div><dt>${l}</dt><dd>${v} ${d || ''}</dd></div>`).join('')}</dl></div></li>`;
    const extra = p => plat(p, [p.followers == null ? '—' : fmt(p.followers), 'followers'], p.id === 'telegram'
      ? [['Joined', fmt(p.newFollowers)], ['Net growth', sgn(p.netFollowers)], ['Shares + reactions', fmt(p.engagement), ch('engagement', p)]]
      : [['Follow baru', fmt(p.newFollowers), ch('newFollowers', p)], ['Unfollow', fmt(p.lostFollowers)], ['Net followers', sgn(p.netFollowers)]]);
    h += sek('Prestasi platform') + `<ul class="grid2">${co.plats.map(p => {
      if (p.extra) return p.days ? extra(p) : '';
      const share = co.views && p.views != null ? Math.round(100 * p.views / co.views) : null;
      return plat(p, share != null ? [`${share}%`, 'daripada views'] : null, p.id === 'youtube'
        ? [['Watch time', p.watchHours == null ? '—' : fmt(p.watchHours) + ' j', ch('watchHours', p)], ['CTR thumbnail', p.ctr == null ? '—' : p.ctr.toFixed(1) + '%'], ['Subscriber baru', fmt(p.newFollowers)]]
        : [['Reach', fmt(p.reach)], ['Engagement', fmt(p.engagement), ch('engagement', p)], ['Follower baru', fmt(p.newFollowers)]]);
    }).join('')}${co.extra.filter(p => p.days).map(extra).join('')}</ul>`;

    // ---- 2. Trend views bulanan ----
    const series = KD.monthlySeries(state.ds).filter(r => r.key <= key).slice(-12).map(r => {
      const [yy, mm] = parseKey(r.key), d = daysIn(yy, mm);
      return { ...r, _lab: MON[mm - 1], _full: monLabel(r.key), _hl: r.key === key, _dim: ['tt', 'fb', 'ig', 'yt'].some(q => r[q + '_days'] && r[q + '_days'] < d * 0.9) };
    });
    if (series.length) h += `<section class="kotak lepas">${sek('Views ikut platform', '12 bulan terakhir')}${petunjuk}${tChart(series, siriPlat, { aria: 'Views bulanan ikut platform' })}</section>`;

    // ---- 3. Output vs target ----
    h += sek('Output ikut target');
    if (!c) h += kosong(res.error ? `Tak dapat baca tab per-post untuk ${monLabel(key)}: ${esc(res.error)}` : `Belum ada post direkod untuk ${monLabel(key)}.`);
    else {
      const sc = KD.scorecard(state.ds, y, m, c, pc, cPace);
      const OUT = { totalContent: ['Total post', 'Semua post bulan ini'], pov: ['POV Customer', 'Video POV customer'], strategic: ['Strategic', 'Educational, trend, review, promo'], postViews: ['Views content', 'Jumlah view semua post'] };
      if (res.warning) h += amaran(esc(res.warning));
      h += `<ul class="empat">${Object.keys(OUT).map(id => sc.list.find(k => k.id === id)).filter(Boolean).map(k => {
        const f = k.id === 'postViews' ? fmt : fullN;
        return `<li class="kotak gk"><div class="gk1"><h3 class="ml">${OUT[k.id][0]}</h3>${ubah(k.mom)}</div><div class="gk2">${gelung((k.status.pct || 0) / 100, k.status.level, k.pace < 1 ? k.pace : null, k.status.pct == null ? '—' : `${Math.round(k.status.pct)}%`)}<p class="mv"><b>${f(k.actual)}</b> <small>/ ${f(k.target)}</small></p></div>${pil(k.status.level, statusWord(k.status, k.partial))}<p class="nota">${OUT[k.id][1]}</p></li>`;
      }).join('')}</ul>`;
      if (c.noType) h += amaran(`${c.noType} post tiada TYPE dalam sheet, jadi tak dikira sebagai POV atau Strategic.`);
      if (c.hasType) {
        const mix = (tajuk, counts, tg) => {
          const tot = Object.keys(tg).reduce((a, k) => a + (counts[k] || 0), 0), tt = Object.values(tg).reduce((a, b) => a + b, 0);
          return `<section class="kotak">${sek(tajuk, `<b>${tot}</b> / ${tt} post`)}<ul class="rapat">${Object.keys(tg).map(k => {
            const st = KD.status(counts[k], tg[k], cPace);
            return `<li>${metrik({ label: esc(k), kecil: `<span class="kata ${st.level}">${statusWord(st, cPace < 1)}</span>`, nilai: counts[k], target: tg[k], lebar: 100 * counts[k] / tg[k], lvl: st.level })}</li>`;
          }).join('')}</ul></section>`;
        };
        h += `<div class="pasang">${mix('Jenis strategic', c.typeCount, T.strategicType)}${mix('Subjek strategic', c.subjCount, T.strategicSubject)}</div>`;
      }
    }

    if (c) {
      // ---- 4. Content terbaik ----
      h += sek('Content terbaik', 'Top 5 views TikTok per post') + `<ul class="rata kotak">${c.top.map((p, i) => {
        const ttl = `${p.kategori}${p.sub ? ', ' + p.sub : ''}`, meta = [p.date ? `${p.date.d}/${p.date.m}` : '', p.type, CFG.outletNames[p.outlet] || p.outlet].filter(Boolean);
        const [, ik, wr] = T_IKON.find(([r]) => r.test(p.kategori)) || [0, 'video', 'others'];
        const video = p.date && COVER[`${p.date.y}-${pad(p.date.m)}-${pad(p.date.d)}|${p.outlet}`], pautan = p.url || (video ? `https://www.tiktok.com/@kliki.my/video/${video[0]}` : '');
        const isi = `<span class="no">${i + 1}</span>${kad(wr, ik, p.kategori || 'Post', video && video[1] ? video[0] : '')}<span class="butir"><b class="h3">${esc(ttl)}</b><span class="meta">${meta.map(esc).join(', ')}</span></span><span class="hujung"><b>${i === 0 ? fullN(p.views) : fmt(p.views)}</b><span>${KD.tierOf(p.views)}</span></span>`;
        return `<li>${pautan ? `<a class="baris" href="${esc(pautan)}" target="_blank" rel="noopener">${isi}</a>` : `<div class="baris">${isi}</div>`}</li>`;
      }).join('')}</ul>`;

      // ---- 5. Type, funnel, kategori, bucket ----
      const kongsi = (tajuk, g, order) => {
        const keys = Object.keys(g).sort((a, b) => (order ? order.indexOf(a) - order.indexOf(b) : g[b].views - g[a].views));
        const tv = keys.reduce((a, k) => a + g[k].views, 0), maxAvg = Math.max(...keys.map(k => g[k].views / g[k].posts), 1);
        return `<section class="kotak">${sek(tajuk)}<ul class="rapat">${keys.map(k => {
          const p = tv ? 100 * g[k].views / tv : 0, av = g[k].views / g[k].posts;
          return `<li>${metrik({ label: esc(k), kecil: `${g[k].posts} post`, nilai: fmt(g[k].views), lebar: p, lvl: 'ink', nota: `${Math.round(p)}% views, purata <b>${fmt(av)}</b>/post`, mom: av === maxAvg && keys.length > 1 ? '<span class="kata good">Purata tertinggi</span>' : '' })}</li>`;
        }).join('')}</ul></section>`;
      };
      h += `<div class="pasang">${c.hasType ? kongsi('Content type', c.byType) : `<section class="kotak">${sek('Content type')}${kosong('Lajur TYPE tiada dalam tab bulan ini.')}</section>`}`;
      h += c.hasFunnel ? kongsi('Funnel', c.byFunnel, ['TOFU', 'MOFU', 'BOFU']) : `<section class="kotak">${sek('Funnel')}<p class="nota">Tab per-post belum ada lajur TOFU/MOFU/BOFU. Tambah satu lajur dengan nilai TOFU, MOFU atau BOFU untuk setiap post dan bahagian ini akan keluar sendiri.</p></section>`;
      h += kongsi('Kategori', c.kategori);
      h += `<section class="kotak">${sek('Views ikut bucket', 'Bebas, tak dijumlahkan')}<ul class="rapat">${Object.entries(c.bucketStats).map(([k, b]) => {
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
    const ICO = { allViews: 'mata', allVisits: 'orang', leads: 'lead', walkin: 'kedai' };
    const kadar = s => {
      const r = s.rate; if (r == null) return null;
      if (s.id === 'wa') return null; // klik WA tak unik: nisbah vs unique view mengelirukan
      if (s.id === 'leads') { const wa = f.stages.find(x => x.id === 'wa').value; return wa ? [(s.value / wa).toFixed(1), 'lead / klik'] : null; }
      if (s.id === 'walkin') return [Math.round(r) + '%', 'dari lead'];
      return [fmtPct(r, r < 10 ? 2 : 1), s.note];
    };
    const top = f.stages[0].value, end = f.stages[f.stages.length - 1].value, every = top && end ? Math.round(top / end) : null;
    let h = sek('Dari content ke kedai', every ? `<b>1 : ${every.toLocaleString('en-MY')}</b>, 1 walk-in setiap ${every.toLocaleString('en-MY')} view` : '');
    h += `<div class="kotak"><ol class="corong">${f.stages.map((s, i) => {
      const isW = f.weakest && f.weakest.id === s.id, isS = f.strongest && f.strongest.id === s.id, rt = i ? kadar(s) : null;
      const sub = s.id === 'walkin' ? `Klik lokasi: ${fmt((f.extra || {}).location)}` : s.sub, a = (100 - W[i]) / 2, b = (100 - (W[i + 1] || W[i] - 6)) / 2;
      const tp = i && s.rate != null ? `${s.note}: ${fmtPct(s.rate)}${s.avg3 != null ? ', purata 3 bln ' + fmtPct(s.avg3) : ''}` : `${s.label}: ${fullN(s.value)}`;
      return `<li>${s.id === 'uniqueClicks' ? logo('linktree') : s.id === 'wa' ? logo('whatsapp') : ikon(ICO[s.id])}<div class="butir"><h3>${esc(s.label)}</h3><p class="meta">${esc(sub)}</p>${rt ? `<p class="nota"><b>${rt[0]}</b> ${esc(rt[1])}</p>` : ''}${rt && (isW || isS) ? `<p class="kata ${isW ? 'bad' : 'good'}">${isW ? '▼ bawah' : '▲ atas'} purata 3 bln</p>` : ''}</div>
        <div class="seg${s.outlet ? ' staf' : ''}" style="clip-path:polygon(${a}% 0,${100 - a}% 0,${100 - b}% 100%,${b}% 100%)" data-tip="${esc(tp)}">${fullN(s.value)}</div></li>`;
    }).join('')}</ol><ul class="petunjuk"><li class="s-data">Data platform & Linktree</li><li class="s-staf">Direkod staff outlet</li></ul></div>`;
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
    let h = kepala(key, '', '');
    h += sek('Skor outlet', `KPI ${live ? 'on track' : 'capai'} setiap outlet, tekan untuk butiran`) + `<div class="empat">${cards.map((cd, i) => `<button type="button" class="kotak sk" data-outlet="${cd.x}"><small class="rk">#${i + 1}</small>${gelung(cd.total ? cd.hit / cd.total : 0, cd.lvl, null, `${cd.hit}<small>/${cd.total}</small>`)}<span class="nm">${nama(cd.x)}</span><span class="meta">${cd.miss.length ? `${cd.miss.length} KPI merah` : 'Tiada KPI merah'}</span></button>`).join('')}</div>`;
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
    h += sek('KPI setiap outlet', 'Susun ikut skor') + `<div class="pasang rapatatas">${cards.map((cd, i) => `<details class="lipat kotak" id="o-${cd.x}"${wide || i === cards.length - 1 ? ' open' : ''}>
      <summary class="baris"><span class="no">${i + 1}</span><span class="butir"><b class="h3">${nama(cd.x)}</b><span class="meta">${cd.miss.length ? `${cd.miss.length} KPI merah: ${esc(cd.miss.join(', '))}` : 'Tiada KPI merah'}</span></span><span class="hujung"><b>${cd.hit}<small>/${cd.total}</small></b></span>${svg('panah', 'panah')}</summary>
      ${GROUPS.map(([g, ks]) => { const r = ks.map(k => brs(cd.x, k, cd.vals)).join(''); return r ? `<h3 class="kump">${g}</h3><ul class="rapat">${r}</ul>` : ''; }).join('')}</details>`).join('')}</div>`;

    // ---- Content ikut outlet ----
    if (c) {
      const order = ['KUL', 'AOR', 'SP', 'PDG', 'HQ', 'REPOST'], rank = x => order.indexOf(x) < 0 ? 99 : order.indexOf(x);
      const keys = Object.keys(c.outlets).sort((a, b) => rank(a) - rank(b)), maxV = Math.max(...keys.map(x => c.outlets[x].views || 0), 1);
      h += sek('Content ikut outlet') + `<ul class="rata lajur kotak">${keys.map(x => {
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
    const kata = (lab, r) => `<span class="kata pil ${r.status.level}">${lab} ${r.diff == null ? '—' : `${r.diff >= 0 ? 'Surplus' : 'Deficit'} ${pm(r)}`}</span>`;
    return h + `<div class="pasang rapatatas">${OP.outlets.map(o => `<section class="kedai kotak"><div class="m1"><h3>${esc(CFG.outletNames[o.x] || o.x)}</h3><span class="meta">${o.pace < 1 ? `Hari operasi ${o.done}/${o.total}` : `${o.total} hari operasi`}</span></div>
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
    // Garis kecil 12 bulan dalam kad
    const garis = k => {
      const v = rows.map(r => r[k]), ada = v.filter(x => x != null); if (ada.length < 2) return '';
      const a = Math.min(...ada), b = Math.max(...ada), q = v.map((x, i) => x == null ? null : `${(3 + 114 * i / (v.length - 1)).toFixed(1)} ${(b === a ? 16 : 28 - 24 * (x - a) / (b - a)).toFixed(1)}`).filter(Boolean);
      return `<svg class="garis" viewBox="0 0 120 32" aria-hidden="true"><path d="M${q.join('L')}"/><circle cx="${q[q.length - 1].split(' ')[0]}" cy="${q[q.length - 1].split(' ')[1]}" r="2.6"/></svg>`;
    };
    const petak = (lab, k) => `<div class="kotak tk"><div class="gk1"><h3 class="ml">${lab}</h3>${ubah(mom(cur[k], prev && prev[k]))}</div><b>${cur[k] == null ? '—' : fmt(cur[k])}</b>${garis(k)}</div>`;
    let h = kepala(key, `12 bulan hingga ${monLabel(key)}`, '');
    h += sek('Bulan ini', `Berbanding ${prev ? prev._full : 'bulan lepas'}. Lead dan walk-in ikut target`) + `<div class="empat">${petak('Views', 'allV')}${petak('Views TikTok', 'tt_views')}${petak('Lead', 'lead_all')}${petak('Walk-in', 'walk_all')}</div>`;
    const carta = (tajuk, k, siri, opt = {}) => {
      const b = best(k), a = avg(k);
      return `<section class="kotak${opt.penuh ? ' lepas' : ''}${opt.logo ? ` pl-${opt.logo}` : ''}">${sek((opt.logo ? logo(opt.logo, 'kecil') : '') + tajuk, `${b ? `Terbaik ${b._lab}, <b>${fmt(b[k])}</b>` : ''}${a != null ? `${b ? '. ' : ''}Purata <b>${fmt(a)}</b>` : ''}`)}${opt.atas || ''}${tChart(rows, siri || [{ k, n: tajuk }], { w: chartW(!opt.penuh), target: opt.target, aria: tajuk + ' bulanan' })}</section>`;
    };
    h += carta(`View content ${CFG.extraInTotal ? 'semua 6 platform' : 'TikTok + IG + FB + YT'}`, 'allV', siriPlat, { penuh: true, atas: petunjuk });
    h += `<div class="pasang">${carta('Lead (4 outlet + HQ)', 'lead_all', null, { target: tgLead })}${carta('Walk-in (4 outlet)', 'walk_all', null, { target: tgWalk })}${carta('Views TikTok', 'tt_views', null, { target: T.tiktokViews, logo: 'tiktok' })}${carta('Net followers TikTok', 'tt_netGrowth', null, { logo: 'tiktok' })}`;
    if (rows.some(r => r.th_views != null || r.tg_views != null)) h += carta('Views Threads', 'th_views', null, { logo: 'threads' }) + carta('Net followers Threads', 'th_netFollowers', null, { logo: 'threads' }) + carta('Views Telegram', 'tg_views', null, { logo: 'telegram' }) + carta('Net growth Telegram', 'tg_netGrowth', null, { logo: 'telegram' });
    h += `</div>`;
    const cell = (k, i) => `<td><b>${fmt(rows[i][k])}</b>${k === 'tt_netGrowth' ? '' : ubah(mom(rows[i][k], i > 0 ? rows[i - 1][k] : null))}</td>`;
    const LAJUR = [['View content', 'allV'], ['TikTok', 'tt_views'], ['Net fol.', 'tt_netGrowth'], ['FB', 'fb_views'], ['IG', 'ig_views'], ['YT', 'yt_views'], ['Threads', 'th_views'], ['Telegram', 'tg_views'], ['Lead', 'lead_all'], ['Walk-in', 'walk_all']];
    h += sek('Jadual bulanan') + `<div class="gulung kotak" tabindex="0" role="region" aria-label="Jadual bulanan"><table class="bulanan"><thead><tr><th>Bulan</th>${LAJUR.map(([l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr${r._hl ? ' class="on"' : ''}><th>${r._full}${r._dim ? '<small>separa</small>' : ''}</th>${LAJUR.map(([, k]) => cell(k, i)).join('')}</tr>`).reverse().join('')}</tbody></table></div>`;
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
      <p>Titik di kepala: lead sebenar setiap hari dalam bulan. Lajur paling tinggi ialah hari lead paling banyak.</p>`;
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
      const l = document.querySelector('.lipat.kpi'); if (l) l.open = state.kpi === 'good';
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
