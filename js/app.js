/* Router dan kerangka halaman */
(() => {
  const { h, ic, state: S } = BA, $ = (s) => document.querySelector(s), main = $('main');
  const LOGIN = ['checkout', 'berhasil', 'pesanan', 'profil'];
  const RUTE = ['password-baru', 'lupa-password', 'beranda', 'tentang', 'katalog', 'produk', 'keranjang', 'checkout', 'berhasil', 'pesanan', 'profil', 'masuk', 'daftar', 'kontak', 'admin'];
  const JUDUL_META = 'Kerudung bergo rayon dan aksesoris hijab dari Bergo by Ayu.';
  let urutan = 0;

  function rute() {
    let x = location.hash.slice(1); try { x = decodeURIComponent(x); } catch (e) { /* biarkan */ }
    if (!x || /[=&]/.test(x)) return { nama: 'beranda' };
    const n = RUTE.find((r) => x === r || x.startsWith(r + '-')); return n ? { nama: n, arg: x.slice(n.length + 1) || undefined } : { nama: 'kosong' };
  }
  function kerangka(n) {
    const u = S.user, s = S.settings, ig = BA.igNama(s.instagram), kini = (r) => n === r || (r === 'katalog' && n === 'produk') || (r === 'pesanan' && n === 'berhasil') || (r === 'profil' && ['masuk', 'daftar'].includes(n)) ? h`aria-current="page"` : '';
    const menu = [['beranda', 'Beranda'], ['katalog', 'Katalog'], ['tentang', 'Tentang Kami'], ['kontak', 'Kontak']];
    BA.isi($('.top'), h`<div class="wrap"><a class="logo" href="#beranda"><img src="img/logo.png" alt="Bergo by Ayu" width="700" height="312"></a><nav class="menu" id="menu" aria-label="Menu utama">${menu.map(([r, t]) => h`<a href="#${r}" ${kini(r)}>${t}</a>`)}${u && u.is_admin && h`<a href="#admin">Panel Admin</a>`}</nav><div class="tools"><a class="tool hp" href="#pesanan" ${kini('pesanan')}>${ic('nota')}Pesanan</a><a class="tool" href="#keranjang" aria-label="Keranjang">${ic('tas')}<span class="badge" data-lencana hidden></span></a><a class="tool" href="${u ? '#profil' : '#masuk'}" aria-label="${u ? 'Akun ' + u.full_name : 'Login'}">${ic('orang')}<span class="${u ? 'hp' : ''}">${u ? u.full_name.split(' ')[0] : 'Login'}</span></a><button class="tool burger" aria-label="Buka menu" aria-expanded="false" aria-controls="menu">${ic('menu')}</button></div></div>`);
    BA.isi($('.dock'), [['beranda', 'Beranda', 'rumah'], ['katalog', 'Katalog', 'kotak'], ['keranjang', 'Keranjang', 'tas'], ['pesanan', 'Pesanan', 'nota'], ['profil', 'Profil', 'orang']].map(([r, t, i]) => h`<a href="#${r}" ${kini(r)}>${ic(i)}${t}${i === 'tas' && h`<span class="badge" data-lencana hidden></span>`}</a>`));
    BA.isi($('.foot'), h`<div class="wrap"><div class="stack"><h2>Bergo by Ayu</h2><p>Simple Style, Beautiful You</p><p class="small">Kerudung bergo dan aksesoris hijab untuk menemani aktivitas sehari-hari.</p></div><div><h3>Menu</h3><ul>${[...menu, ['pesanan', 'Riwayat Pesanan']].map(([r, t]) => h`<li><a href="#${r}">${t}</a></li>`)}</ul></div><div><h3>Kontak</h3><ul><li><a href="${BA.waLink(s.whatsapp)}" target="_blank" rel="noopener">WhatsApp ${s.whatsapp}</a></li><li><a href="mailto:${s.email}">${s.email}</a></li><li><a href="https://www.instagram.com/${encodeURIComponent(ig)}/" target="_blank" rel="noopener">@${ig}</a></li></ul></div><p class="akhir">© ${new Date().getFullYear()} Bergo by Ayu. ${BA.store.mode === 'demo' && 'Mode demo: data tersimpan di browser ini dan pembayaran hanya simulasi.'}</p></div>`);
    BA.lencana();
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('.burger'), m = $('#menu'); if (!m) return; const buka = b ? !m.classList.contains('open') : false; m.classList.toggle('open', buka); const t = $('.burger'); if (t) t.setAttribute('aria-expanded', buka); });

  BA.render = async (diam) => {
    const no = ++urutan; let { nama, arg } = rute(); const y = scrollY;
    const tunggu = setTimeout(() => { if (no === urutan && !diam) BA.isi(main, h`<div class="muat"><div><i class="spin" style="display:block;margin:0 auto 12px"></i>Memuat halaman</div></div>`); }, 180);
    try {
      const [p, s, u] = await Promise.all([BA.store.products(), BA.store.settings(), BA.store.session()]); if (no !== urutan) return;
      S.products = p; S.settings = s; S.user = u;
      if ((LOGIN.includes(nama) || nama === 'admin') && !u) { try { sessionStorage.setItem('bergo_kembali', location.hash.slice(1)); } catch (e) { /* abaikan */ } BA.toast('Masuk dulu untuk melanjutkan'); location.hash = 'masuk'; return; }
      if (nama === 'admin' && !u.is_admin) { BA.toast('Halaman admin khusus pemilik toko.', { err: true }); location.hash = 'beranda'; return; }
      if (['masuk', 'daftar'].includes(nama) && u) { location.hash = 'beranda'; return; }
      const hal = await (nama === 'admin' ? BA.admin(arg) : BA.pages[nama](arg)); if (no !== urutan) return;
      document.body.classList.toggle('adm', nama === 'admin'); kerangka(nama);
      const baru = document.createElement('div'); BA.isi(baru, hal.html); main.replaceChildren(baru); if (hal.mount) hal.mount(baru);
      document.title = hal.title; $('meta[name=description]').content = hal.desc || JUDUL_META;
      if (diam) scrollTo(0, y); else { scrollTo(0, 0); const t = $('main h1'); if (t && no > 1) t.focus({ preventScroll: true }); }
    } catch (e) {
      console.error(e); if (no === urutan) { BA.isi(main, h`<div class="wrap kosong"><h1>Halaman gagal dimuat</h1><p>${e.message}</p><button class="btn" id="ulang">Coba lagi</button></div>`); $('#ulang').onclick = () => BA.render(); }
    } finally { clearTimeout(tunggu); }
  };

  (async () => {
    BA.store = BA_CONFIG.SUPABASE_URL && BA_CONFIG.SUPABASE_ANON_KEY ? BA.supabaseStore : BA.demoStore;
    try { S.cart = JSON.parse(localStorage.getItem('bergo_keranjang')) || []; } catch (e) { S.cart = []; }
    try { await BA.store.init(); } catch (e) { BA.isi(main, h`<div class="wrap kosong"><h1>Website belum bisa dibuka</h1><p>${e.message}</p></div>`); return; }
    addEventListener('hashchange', () => BA.render()); await BA.render();
    /* Perubahan dari tab lain (misalnya panel admin) langsung terlihat */
    addEventListener('storage', (e) => { if (e.key === 'bergo_demo_v1' && ['beranda', 'katalog', 'produk', 'pesanan', 'berhasil'].includes(rute().nama)) BA.render(true); });
  })();
})();
