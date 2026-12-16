/* Halaman sisi pelanggan. Setiap halaman: async (param) => ({ title, desc, html, mount }) */
(() => {
  const { h, rp, ic, on, field, ATURAN: A } = BA;
  const S = BA.state = { products: [], settings: {}, user: null, cart: [], langsung: null };
  const P = BA.pages = {};
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------- produk & keranjang ---------- */
  /* Katalog menampilkan setiap warna kerudung sebagai kartu sendiri */
  const etalase = () => S.products.filter((p) => p.is_active).flatMap((p) => p.variants.length ? p.variants.map((v) => ({ p, v })) : [{ p, v: null }]);
  const stok = ({ p, v }) => (v || p).stock;
  const nama = ({ p, v }) => v ? `Bergo ${v.color_name}` : p.name;
  const judulEtalase = (x) => x.v ? (x.p.slug === 'kerudung-bergo' ? nama(x) : `${x.p.name} ${x.v.color_name}`) : x.p.name;
  const tautan = ({ p, v }) => `#produk-${p.slug}${v ? '--' + BA.slug(v.color_name) : ''}`;
  const temukan = (it) => { const p = S.products.find((x) => x.id === it.product_id && x.is_active); if (!p) return null; const v = it.variant_id ? p.variants.find((x) => x.id === it.variant_id) : null; return it.variant_id && !v ? null : p.variants.length && !v ? null : { p, v }; };
  const sama = (a, b) => a.product_id === b.product_id && (a.variant_id || null) === (b.variant_id || null);
  const isiKeranjang = (l) => l.map((it) => ({ it, x: temukan(it) })).filter((r) => r.x);
  BA.simpanKeranjang = () => {
    try { localStorage.setItem('bergo_keranjang', JSON.stringify(S.cart)); } catch (e) { /* abaikan */ }
    BA.lencana(); if (S.user) BA.store.saveCart(S.cart).catch((e) => console.error(e));
  };
  BA.lencana = () => { const n = isiKeranjang(S.cart).reduce((s, r) => s + r.it.quantity, 0); document.querySelectorAll('[data-lencana]').forEach((b) => { b.hidden = !n; b.textContent = n > 99 ? '99+' : n; }); };
  function tambah(x, q = 1) {
    const it = { product_id: x.p.id, variant_id: x.v ? x.v.id : null, quantity: q }, ada = S.cart.find((c) => sama(c, it)), punya = ada ? ada.quantity : 0;
    if (punya + q > stok(x)) return BA.toast(stok(x) <= 0 ? `${judulEtalase(x)} sedang habis.` : `Stok ${judulEtalase(x)} hanya ${stok(x)}, dan ${punya} sudah ada di keranjang.`, { err: true });
    if (ada) ada.quantity += q; else S.cart.push(it);
    BA.simpanKeranjang(); BA.toast(`${judulEtalase(x)} masuk keranjang`, { href: '#keranjang', label: 'Lihat' });
  }
  const kartu = (x) => h`<article class="card"><a class="foto" href="${tautan(x)}" tabindex="-1" aria-hidden="true"><img class="${x.v ? '' : 'aks'}" src="${BA.fotoProduk(x.p, x.v)}" alt="" loading="lazy">${BA.tagStok(stok(x))}</a>
    <h3><a href="${tautan(x)}">${judulEtalase(x)}</a></h3><p class="harga">${rp(x.p.price)}</p>
    <div class="aksi"><button class="btn sm" data-tambah="${x.p.id}" data-v="${x.v ? x.v.id : ''}" ${stok(x) <= 0 ? h`disabled` : ''} aria-label="Tambah ${judulEtalase(x)} ke keranjang">${stok(x) <= 0 ? 'Habis' : 'Tambah'}</button><a class="link" href="${tautan(x)}" aria-label="Lihat detail ${judulEtalase(x)}">Detail</a></div></article>`;
  const pasangTambah = (root) => on(root, 'click', '[data-tambah]', (b) => { const x = temukan({ product_id: b.dataset.tambah, variant_id: b.dataset.v || null }); if (x) tambah(x); });
  const wa = (t) => BA.waLink(S.settings.whatsapp, t);

  /* ---------- Beranda ---------- */
  P.beranda = async () => {
    const semua = etalase(), bergo = semua.filter((x) => x.v), aks = semua.filter((x) => x.p.category === 'Aksesoris');
    const urut = ['Rose', 'Navy', 'Cream', 'Black', 'Prafucino'], ke = (x) => (urut.indexOf(x.v.color_name) + 9) % 9, pajang = bergo.slice().sort((a, b) => ke(a) - ke(b)).slice(0, 5), unggulan = [...bergo.slice(-3).reverse(), ...aks.slice(0, 1), ...bergo.slice(0, 2), ...aks.slice(1, 3)].slice(0, 8);
    return {
      title: 'Bergo by Ayu | Simple Style, Beautiful You', desc: 'Toko kerudung bergo rayon dan aksesoris hijab. Nyaman dipakai, banyak pilihan warna, mulai Rp10.000.',
      html: h`<section class="hero"><div class="wrap">
          ${S.user && h`<p style="margin:0 auto 14px;font-weight:600">Halo, ${S.user.full_name.split(' ')[0]}</p>`}
          <h1 tabindex="-1"><span>Simple Style,</span> <span>Beautiful You</span></h1>
          <p class="sub">Temukan bergo favoritmu dengan pilihan warna yang nyaman untuk menemani aktivitas sehari-hari.</p>
          <div class="row"><a class="btn" href="#katalog">Belanja Sekarang</a>${bergo.length > 0 && h`<button class="lanjut" data-ke="pilih-warna">Pilih warna</button>`}</div></div></section>
        ${pajang.length > 0 && h`<section class="rak" aria-label="Galeri warna"><div class="galeri" tabindex="0" role="group" aria-label="Pilihan warna kerudung bergo">${pajang.map((x) => h`<a href="${tautan(x)}"><h2>${x.v.color_name}</h2><p>${rp(x.p.price)}</p><img src="${BA.fotoProduk(x.p, x.v)}" alt="Kerudung bergo warna ${x.v.color_name}"></a>`)}</div><div class="wrap panah"><button data-geser="-1" aria-label="Sebelumnya">${ic('kiri')}</button><button data-geser="1" aria-label="Berikutnya">${ic('kanan')}</button></div></section>`}
        <section class="sec"><div class="wrap"><div class="head"><h2>Dibuat untuk dipakai setiap hari.</h2></div><div class="bento">
          <div class="a"><div><h3>Bahan rayon yang nyaman</h3><p>Desain simpel dan praktis untuk menemani aktivitas sehari-hari.</p></div><img src="img/bergo-cream.jpg" alt="Kerudung bergo warna Cream" loading="lazy"></div>
          <div class="b"><span class="titik">${pajang.map((x) => h`<i style="--w:${BA.hex(x.v.color_code)}"></i>`)}</span><h3>${bergo.length} pilihan warna</h3><p>Mudah dipadukan dengan outfit apa pun.</p></div>
          <div class="c"><b>${rp(Math.min(...semua.map((x) => x.p.price)))}</b><h3>Harga mulai dari sini</h3><p>Praktis dipakai, mudah dipesan langsung lewat website.</p></div></div></div></section>
        ${bergo.length > 0 && h`<section class="pilih sec" id="pilih-warna"></section>`}
        <section class="sec"><div class="wrap"><div class="head"><h2>Produk unggulan</h2><a href="#katalog">Lihat semua produk</a></div><div class="grid">${unggulan.map(kartu)}</div></div></section>
        <section class="sec" style="padding-top:0"><div class="wrap"><div class="kat">
          <a href="#katalog-kerudung-bergo"><div><h3>Kerudung Bergo</h3><p>Bahan rayon, langsung pakai.</p><span>Belanja kerudung</span></div><img src="img/bergo-rose.jpg" alt="" loading="lazy"></a>
          <a href="#katalog-aksesoris"><div><h3>Aksesoris Hijab</h3><p>Anting, renda, dan jepit.</p><span>Belanja aksesoris</span></div><img src="img/lace-headscarf.jpg" alt="" loading="lazy"></a></div></div></section>
        <section class="ajak sec"><div class="wrap"><h2>Bingung pilih warna?</h2><p>Ceritakan outfit kamu lewat WhatsApp, kami bantu pilihkan.</p><div class="row"><a class="btn" href="${wa('Halo Bergo by Ayu, saya mau tanya tentang warna kerudung.')}" target="_blank" rel="noopener">Chat WhatsApp</a><a class="lanjut" href="#tentang">Tentang kami</a></div></div></section>`,
      mount(root) {
        pasangTambah(root);
        const gal = $('.galeri', root);
        if (gal) {
          const tb = root.querySelectorAll('[data-geser]'), langkah = () => gal.firstElementChild.offsetWidth + 18;
          const cek = () => { tb[0].disabled = gal.scrollLeft < 8; tb[1].disabled = gal.scrollLeft > gal.scrollWidth - gal.clientWidth - 8; };
          const geser = (n) => gal.scrollBy({ left: n * langkah(), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
          on(root, 'click', '[data-geser]', (b) => geser(+b.dataset.geser)); gal.addEventListener('scroll', cek, { passive: true }); cek();
          gal.addEventListener('keydown', (e) => { if (e.target === gal && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); geser(e.key === 'ArrowLeft' ? -1 : 1); } });
        }
        on(root, 'click', '[data-ke]', (b) => document.getElementById(b.dataset.ke).scrollIntoView());
        const el = $('#pilih-warna', root); let i = Math.min(1, bergo.length - 1);
        const gambar = () => {
          const x = bergo[i]; BA.isi(el, h`<div class="wrap"><img src="${BA.fotoProduk(x.p, x.v)}" alt="Kerudung bergo warna ${x.v.color_name}"><div class="stack"><h2>Pilih warnamu.</h2><div class="warna">${bergo.map((b, n) => h`<button data-i="${n}" aria-pressed="${n === i ? 'true' : 'false'}"><i class="dot" style="--w:${BA.hex(b.v.color_code)}"></i>${b.v.color_name}</button>`)}</div><p aria-live="polite">${x.v.description}</p><p class="besar harga">${rp(x.p.price)}</p><div class="row"><button class="btn" data-tambah="${x.p.id}" data-v="${x.v.id}" ${stok(x) <= 0 ? h`disabled` : ''}>${stok(x) <= 0 ? 'Stok habis' : 'Tambah ke Keranjang'}</button><a class="btn alt" href="${tautan(x)}">Lihat Detail</a></div></div></div>`);
        };
        if (el) { gambar(); on(el, 'click', '[data-i]', (b) => { i = +b.dataset.i; gambar(); $(`[data-i="${i}"]`, el).focus(); }); }
      }
    };
  };

  /* ---------- Tentang & Kontak ---------- */
  P.tentang = async () => ({
    title: 'Tentang Kami | Bergo by Ayu', desc: 'Kenalan dengan Bergo by Ayu, toko kerudung bergo dan aksesoris hijab.',
    html: h`<section class="sec" style="padding-bottom:0"><div class="wrap"><h1 tabindex="-1" style="font-size:clamp(38px,4.6vw,60px);letter-spacing:-.03em;margin-bottom:28px">Tentang Bergo by Ayu</h1><img class="potret" src="img/bergo-rose.jpg" alt="Kerudung bergo warna Rose"></div></section>
      <section class="sec"><div class="wrap"><p class="cerita">${BA.DESKRIPSI}</p></div></section>
      <section class="ajak sec"><div class="wrap"><h2>Visi kami</h2><p>Menjadi pilihan pertama perempuan muslimah untuk kerudung yang praktis, nyaman, dan terjangkau, sehingga setiap orang bisa tampil anggun dengan gaya hijabnya sendiri.</p><div class="row"><a class="btn" href="#katalog">Lihat Katalog</a></div></div></section>`
  });
  P.kontak = async () => {
    const s = S.settings, ig = BA.igNama(s.instagram);
    return {
      title: 'Kontak | Bergo by Ayu', desc: 'Hubungi Bergo by Ayu lewat WhatsApp, email, Instagram, atau formulir pesan.',
      html: h`<section class="sec"><div class="wrap"><h1 tabindex="-1">Hubungi kami</h1><p style="margin:12px 0 28px">Ada pertanyaan soal warna, stok, atau pesanan? Pilih cara yang paling mudah buat kamu.</p><div class="dual" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr))">
        <div class="stack">
          <div class="kotak row between"><div><h3>WhatsApp</h3><p class="num">${s.whatsapp}</p></div><a class="btn" href="${wa('Halo Bergo by Ayu, saya mau bertanya.')}" target="_blank" rel="noopener">Chat sekarang</a></div>
          <div class="kotak row between"><div><h3>Email</h3><p style="overflow-wrap:anywhere">${s.email}</p></div><a class="btn alt" href="mailto:${s.email}">Kirim email</a></div>
          <div class="kotak row between"><div><h3>Instagram</h3><p>@${ig}</p></div><a class="btn alt" href="https://www.instagram.com/${encodeURIComponent(ig)}/" target="_blank" rel="noopener">Buka profil</a></div></div>
        <form class="kotak form" novalidate><h2>Tinggalkan pesan</h2>${field('name', 'Nama', { auto: 'name', value: S.user ? S.user.full_name : '' })}${field('email', 'Email', { type: 'email', auto: 'email', value: S.user ? S.user.email : '' })}${field('message', 'Pesan', { area: true })}<button class="btn">Kirim Pesan</button></form></div></div></section>`,
      mount(root) {
        const f = $('form', root); f.addEventListener('submit', (e) => {
          e.preventDefault(); const d = BA.periksa(f, { name: (v) => A.wajib(v, 'Nama'), email: A.email, message: (v) => v.length < 10 && 'Tulis pesan minimal 10 huruf.' });
          if (d) BA.sibuk($('button.btn', f), async () => { await BA.store.sendMessage(d); f.elements.message.value = ''; BA.toast('Pesan terkirim ke admin toko'); });
        });
      }
    };
  };

  /* ---------- Katalog ---------- */
  P.katalog = async (arg) => {
    let kat = BA.KATEGORI.find((k) => BA.slug(k) === arg) || 'Semua', q = '';
    const daftar = () => etalase().filter((x) => (kat === 'Semua' || x.p.category === kat) && (`${judulEtalase(x)} ${x.p.name} ${x.p.category}`).toLowerCase().includes(q));
    return {
      title: 'Katalog Produk | Bergo by Ayu', desc: 'Semua kerudung bergo dan aksesoris hijab Bergo by Ayu, lengkap dengan harga dan stok.',
      html: h`<section class="sec" style="padding-top:36px"><div class="wrap"><h1 tabindex="-1">Katalog produk</h1>
        <div class="saring"><div class="chips" role="group" aria-label="Filter kategori">${['Semua', ...BA.KATEGORI].map((k) => h`<button class="chip" data-kat="${k}" aria-pressed="${k === kat ? 'true' : 'false'}">${k}</button>`)}</div><input class="in cari" type="search" placeholder="Cari produk atau warna" aria-label="Cari produk"></div><p class="muted small" id="jml" aria-live="polite" style="margin-bottom:14px"></p><div id="hasil"></div></div></section>`,
      mount(root) {
        pasangTambah(root);
        const gambar = () => { const l = daftar(); $('#jml', root).textContent = `${l.length} produk`; BA.isi($('#hasil', root), l.length ? h`<div class="grid">${l.map(kartu)}</div>` : h`<div class="kosong"><h2>Produk tidak ditemukan</h2><p>Coba kata lain, misalnya "navy" atau "anting".</p><button class="btn alt" data-reset>Tampilkan semua</button></div>`); };
        on(root, 'click', '[data-kat]', (b) => { kat = b.dataset.kat; root.querySelectorAll('[data-kat]').forEach((x) => x.setAttribute('aria-pressed', x === b)); gambar(); });
        on(root, 'click', '[data-reset]', () => { $('.cari', root).value = q = ''; $('[data-kat=Semua]', root).click(); });
        $('.cari', root).addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); if (q === 'anting') q = 'earrings'; if (q === 'jepit') q = 'clips'; if (q === 'renda') q = 'lace'; gambar(); });
        gambar();
      }
    };
  };

  /* ---------- Detail produk ---------- */
  P.produk = async (arg = '') => {
    const [slug, warna] = arg.split('--'), p = S.products.find((x) => x.slug === slug && x.is_active); if (!p) return P.kosong();
    let v = p.variants.find((x) => BA.slug(x.color_name) === warna) || p.variants[0] || null, q = 1, foto = 0;
    const lain = etalase().filter((x) => x.p.id !== p.id).slice(0, 4);
    return {
      title: `${p.name} | Bergo by Ayu`, desc: p.description.slice(0, 150),
      html: h`<section class="sec" style="padding-top:28px"><div class="wrap"><p class="remah"><a href="#katalog">Katalog</a> / <a href="#katalog-${BA.slug(p.category)}">${p.category}</a></p><div class="detail" id="d"></div></div></section>
        ${lain.length > 0 && h`<section class="sec" style="padding-top:0"><div class="wrap"><div class="head"><h2>Lengkapi gayamu</h2></div><div class="grid">${lain.map(kartu)}</div></div></section>`}`,
      mount(root) {
        pasangTambah(root); const el = $('#d', root);
        const gambar = () => {
          const x = { p, v }, n = stok(x), g = [...(v ? v.images : []), ...p.images]; q = Math.max(1, Math.min(q, n));
          const pic = g[foto] || BA.fotoProduk(p, v);
          BA.isi(el, h`<div><img class="utama" src="${pic}" alt="${p.name}${v ? ' warna ' + v.color_name : ''}">
            ${(p.variants.length > 1 || g.length > 1) && h`<div class="thumbs" aria-label="Galeri foto">${g.map((s, i) => h`<button data-foto="${i}" aria-pressed="${i === foto ? 'true' : 'false'}" aria-label="Foto ${i + 1}"><img src="${s}" alt=""></button>`)}${p.variants.filter((z) => z !== v).map((z) => h`<button data-warna="${z.id}" aria-pressed="false" aria-label="Foto warna ${z.color_name}"><img src="${BA.fotoProduk(p, z)}" alt=""></button>`)}</div>`}</div>
            <div class="stack"><h1 tabindex="-1">${p.name}</h1><p class="besar harga">${rp(p.price)}</p>
            ${v && h`<div><p><b>Warna:</b> ${v.color_name}</p><div class="warna">${p.variants.map((z) => h`<button data-warna="${z.id}" aria-pressed="${z === v ? 'true' : 'false'}"><i class="dot" style="--w:${BA.hex(z.color_code)}"></i>${z.color_name}${z.stock <= 0 ? ' (habis)' : ''}</button>`)}</div></div><p aria-live="polite">${v.description}</p>`}
            <p>${p.description}</p>${p.material && h`<p><b>Bahan:</b> ${p.material}</p>`}
            <p><b>Stok:</b> ${n > 0 ? `${n} pcs` : h`<span class="tag err">Habis</span>`}${n > 0 && n < BA.BATAS_STOK ? ', segera habis' : ''}</p>
            ${n > 0 && h`<div class="row"><span class="lab" style="margin:0">Jumlah</span><div class="qty"><button data-q="-1" aria-label="Kurangi" ${q <= 1 ? h`disabled` : ''}>&minus;</button><output>${q}</output><button data-q="1" aria-label="Tambah" ${q >= n ? h`disabled` : ''}>+</button></div></div>`}
            <div class="row"><button class="btn" data-beli="0" ${n <= 0 ? h`disabled` : ''}>${n <= 0 ? 'Stok habis' : 'Tambah ke Keranjang'}</button><button class="btn alt" data-beli="1" ${n <= 0 ? h`disabled` : ''}>Beli Sekarang</button></div></div>`);
        };
        gambar();
        on(el, 'click', '[data-warna]', (b) => { v = p.variants.find((z) => z.id === b.dataset.warna); foto = 0; gambar(); try { history.replaceState(null, '', tautan({ p, v })); } catch (e) { /* abaikan */ } const t = $(`.warna [data-warna="${v.id}"]`, el); if (b.closest('.warna')) t.focus(); });
        on(el, 'click', '[data-foto]', (b) => { foto = +b.dataset.foto; gambar(); });
        on(el, 'click', '[data-q]', (b) => { const d = b.dataset.q; q += +d; gambar(); const t = $(`[data-q="${d}"]`, el); if (!t.disabled) t.focus(); });
        on(el, 'click', '[data-beli]', (b) => {
          if (b.dataset.beli === '0') return tambah({ p, v }, q);
          S.langsung = [{ product_id: p.id, variant_id: v ? v.id : null, quantity: q }]; try { sessionStorage.setItem('bergo_langsung', JSON.stringify(S.langsung)); } catch (e) { /* abaikan */ } location.hash = 'checkout-langsung';
        });
      }
    };
  };

  /* ---------- Keranjang ---------- */
  const GAMBAR_KOSONG = h`<svg viewBox="0 0 190 150" aria-hidden="true"><path d="M20 128h150" stroke="#EBC9CC" stroke-width="4" stroke-linecap="round"/><path d="M50 52h90l9 76H41z" fill="#EBC9CC"/><path d="M72 64V42a23 23 0 0 1 46 0v22" fill="none" stroke="#9B626C" stroke-width="5" stroke-linecap="round"/><path d="M140 58c20-14 34 6 22 18s-30 4-26 20 22 12 32 2" fill="none" stroke="#C9828F" stroke-width="7" stroke-linecap="round"/><path d="M84 96c4 7 18 7 22 0" fill="none" stroke="#9B626C" stroke-width="4" stroke-linecap="round"/></svg>`;
  P.keranjang = async () => ({
    title: 'Keranjang | Bergo by Ayu', desc: 'Produk yang siap kamu pesan.', html: h`<section class="sec" style="padding-top:36px"><div class="wrap" id="k"></div></section>`,
    mount(root) {
      const el = $('#k', root);
      S.cart = isiKeranjang(S.cart).map((r) => { const m = stok(r.x); if (m > 0 && r.it.quantity > m) { r.it.quantity = m; BA.toast(`Jumlah ${judulEtalase(r.x)} disesuaikan dengan stok (${m}).`); } return r.it; }); BA.simpanKeranjang();
      const gambar = () => {
        const l = isiKeranjang(S.cart), total = l.reduce((s, r) => s + r.x.p.price * r.it.quantity, 0), habis = l.some((r) => stok(r.x) < r.it.quantity);
        BA.isi(el, !l.length ? h`<div class="kosong">${GAMBAR_KOSONG}<h1 tabindex="-1">Keranjangmu masih kosong</h1><p>Pilih warna bergo favoritmu, lalu tambahkan ke sini.</p><a class="btn" href="#katalog">Mulai Belanja</a></div>`
          : h`<h1 tabindex="-1" style="margin-bottom:18px">Keranjang</h1><div class="dual"><div>${l.map((r, i) => { const { x, it } = r, n = stok(x); return h`<div class="item"><a href="${tautan(x)}"><img src="${BA.fotoProduk(x.p, x.v)}" alt="${judulEtalase(x)}"></a><div><h3>${x.p.name}</h3>${x.v && h`<p class="muted">Warna ${x.v.color_name}</p>`}<p class="harga">${rp(x.p.price)}</p>${n <= 0 ? h`<p><span class="tag err">Habis</span> Hapus untuk melanjutkan.</p>` : h`<div class="row" style="margin-top:8px"><div class="qty"><button data-i="${i}" data-q="-1" aria-label="Kurangi ${judulEtalase(x)}" ${it.quantity <= 1 ? h`disabled` : ''}>&minus;</button><output>${it.quantity}</output><button data-i="${i}" data-q="1" aria-label="Tambah ${judulEtalase(x)}" ${it.quantity >= n ? h`disabled` : ''}>+</button></div>${it.quantity >= n && h`<span class="small muted">Batas stok</span>`}</div>`}</div><div class="kanan" style="text-align:right"><p class="harga"><b>${rp(x.p.price * it.quantity)}</b></p><button class="link" data-hapus="${i}" aria-label="Hapus ${judulEtalase(x)}">Hapus</button></div></div>`; })}</div>
            <aside class="kotak stack"><h2>Ringkasan</h2><dl class="sum"><div><dt>Subtotal (${l.reduce((s, r) => s + r.it.quantity, 0)} barang)</dt><dd>${rp(total)}</dd></div><div><dt>Ongkos kirim</dt><dd>Dihitung saat checkout</dd></div><div class="tot"><dt>Total</dt><dd>${rp(total)}</dd></div></dl><button class="btn full" data-co ${habis ? h`disabled` : ''}>Checkout</button><a class="btn alt full" href="#katalog">Lanjut Belanja</a></aside></div>`);
        return l;
      };
      let l = gambar();
      on(el, 'click', '[data-q]', (b) => { const { i, q } = b.dataset; l[i].it.quantity += +q; BA.simpanKeranjang(); l = gambar(); const t = $(`[data-i="${i}"][data-q="${q}"]`, el); if (t && !t.disabled) t.focus(); });
      on(el, 'click', '[data-hapus]', async (b) => { const r = l[b.dataset.hapus]; if (!await BA.tanya('Hapus dari keranjang?', `${judulEtalase(r.x)} akan dikeluarkan dari keranjang.`, 'Hapus')) return; S.cart = S.cart.filter((c) => c !== r.it); BA.simpanKeranjang(); l = gambar(); BA.toast('Produk dihapus dari keranjang'); });
      on(el, 'click', '[data-co]', () => { location.hash = 'checkout'; });
    }
  });

  /* ---------- Checkout ---------- */
  P.checkout = async (arg) => {
    const langsung = arg === 'langsung';
    if (langsung && !S.langsung) { try { S.langsung = JSON.parse(sessionStorage.getItem('bergo_langsung')); } catch (e) { /* abaikan */ } }
    const l = isiKeranjang((langsung ? S.langsung : S.cart) || []), u = S.user, st = S.settings, kurir = st.couriers.filter((c) => c.active);
    if (!l.length) return P.keranjang();
    const sub = l.reduce((s, r) => s + r.x.p.price * r.it.quantity, 0);
    const metode = [...st.banks.map((b) => ({ v: `Transfer Bank ${b.name}`, t: `Transfer Bank ${b.name}` })), { v: 'QRIS', t: 'QRIS' }, ...(st.ewallet ? [{ v: 'E-Wallet', t: 'E-Wallet', k: st.ewallet }] : []), ...(st.cod ? [{ v: 'COD', t: 'COD', k: 'Bayar tunai saat barang tiba' }] : [])];
    return {
      title: 'Checkout | Bergo by Ayu', desc: 'Isi data pengiriman dan pilih pembayaran.',
      html: h`<section class="sec" style="padding-top:36px"><div class="wrap"><h1 tabindex="-1" style="margin-bottom:22px">Checkout</h1><form class="dual" novalidate><div class="stack" style="--g:20px">
        <fieldset class="kotak"><legend style="float:left;width:100%">Data penerima</legend><div class="form" style="clear:both">${field('recipient_name', 'Nama lengkap', { auto: 'name', value: u.full_name })}<div class="dua">${field('phone', 'Nomor WhatsApp', { auto: 'tel', mode: 'tel', value: u.phone, ph: '081234567890' })}${field('email', 'Email', { type: 'email', auto: 'email', value: u.email })}</div>${field('address', 'Alamat lengkap', { area: true, auto: 'street-address', value: u.address, ph: 'Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan' })}<div class="tiga">${field('city', 'Kota/Kabupaten', { auto: 'address-level2', value: u.city })}${field('province', 'Provinsi', { pilihan: BA.PROVINSI, kosong: 'Pilih provinsi', auto: 'address-level1', value: u.province })}${field('postal_code', 'Kode pos', { mode: 'numeric', auto: 'postal-code', value: u.postal_code })}</div>${field('note', 'Catatan pesanan', { area: true, opt: true })}</div></fieldset>
        <fieldset class="kotak"><legend style="float:left;width:100%">Pengiriman</legend><div class="form" style="clear:both">${field('courier', 'Ekspedisi', { pilihan: kurir.map((c) => c.name), value: kurir[0] && kurir[0].name })}<div class="opsi" id="layanan"></div></div></fieldset>
        <fieldset class="kotak"><legend style="float:left;width:100%">Metode pembayaran</legend><div class="opsi" style="clear:both">${metode.map((m) => h`<label><input type="radio" name="payment_method" value="${m.v}"><span>${m.t}${m.k && h`<br><span class="small muted">${m.k}</span>`}</span></label>`)}</div></fieldset></div>
        <aside class="kotak stack"><h2>Ringkasan pesanan</h2><div>${l.map((r) => h`<div class="item s"><img src="${BA.fotoProduk(r.x.p, r.x.v)}" alt=""><div><b>${r.x.p.name}</b><p class="small muted">${r.x.v && `${r.x.v.color_name}, `}${r.it.quantity} x ${rp(r.x.p.price)}</p></div><span class="harga">${rp(r.x.p.price * r.it.quantity)}</span></div>`)}</div><dl class="sum" id="tot"></dl><button class="btn full">Buat Pesanan</button><p class="small muted">Pembayaran di website ini hanya simulasi. Jangan mentransfer uang sungguhan.</p></aside></form></div></section>`,
      mount(root) {
        const f = $('form', root), lay = $('#layanan', root);
        const k = () => kurir.find((c) => c.name === f.elements.courier.value);
        const ongkir = () => { const s = f.elements.shipping_method; return s.value === 'Express' ? k().express : k().reguler; };
        const total = () => BA.isi($('#tot', root), h`<div><dt>Subtotal</dt><dd>${rp(sub)}</dd></div><div><dt>Ongkos kirim</dt><dd>${rp(ongkir())}</dd></div><div class="tot"><dt>Total bayar</dt><dd>${rp(sub + ongkir())}</dd></div>`);
        const layanan = () => { const p = f.elements.shipping_method ? f.elements.shipping_method.value : 'Reguler'; BA.isi(lay, [['Reguler', 'Estimasi 2 sampai 4 hari', k().reguler], ['Express', 'Estimasi 1 sampai 2 hari', k().express]].map(([n, e, t]) => h`<label><input type="radio" name="shipping_method" value="${n}" ${n === p ? h`checked` : ''}><span>${n}<br><span class="small muted">${e}</span></span><b>${rp(t)}</b></label>`)); total(); };
        if (!kurir.length) { BA.isi(lay, h`<p class="info err">Belum ada ekspedisi aktif. Hubungi toko lewat WhatsApp.</p>`); $('aside .btn', f).disabled = true; return; }
        layanan(); f.elements.courier.addEventListener('change', layanan); lay.addEventListener('change', total);
        f.addEventListener('submit', (e) => {
          e.preventDefault();
          const d = BA.periksa(f, { recipient_name: (v) => A.wajib(v, 'Nama lengkap'), phone: A.hp, email: A.email, address: (v) => v.length < 10 && 'Tulis alamat lengkap, minimal 10 huruf.', city: (v) => A.wajib(v, 'Kota/Kabupaten'), province: (v) => !v && 'Pilih provinsi.', postal_code: A.pos, payment_method: (v) => !v && 'Pilih metode pembayaran.' });
          if (!d) return BA.toast('Masih ada data yang perlu dilengkapi.', { err: true });
          BA.sibuk($('aside .btn', f), async () => {
            const o = await BA.store.createOrder({ ...d, items: l.map((r) => r.it) });
            if (!u.phone || !u.address) await BA.store.updateProfile({ full_name: u.full_name, phone: u.phone || d.phone, address: u.address || d.address, city: u.city || d.city, province: u.province || d.province, postal_code: u.postal_code || d.postal_code }).catch(() => {});
            if (langsung) { S.langsung = null; try { sessionStorage.removeItem('bergo_langsung'); } catch (x) { /* abaikan */ } } else { S.cart = []; BA.simpanKeranjang(); }
            location.hash = 'berhasil-' + o.order_number;
          });
        });
      }
    };
  };

  /* ---------- Pesanan ---------- */
  const qrContoh = () => { let r = 7, s = ''; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { r = (r * 73 + 41) % 1009; const sudut = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12); if (!sudut && r % 2) s += `<rect x="${x}" y="${y}" width="1" height="1"/>`; } const m = (x, y) => `<path d="M${x} ${y}h7v7h-7zm1 1v5h5v-5zm1 1h3v3h-3z" fill-rule="evenodd"/>`; return { __h: `<svg class="qr" viewBox="0 0 21 21" role="img" aria-label="Contoh kode QRIS, tidak bisa dipindai" fill="#493B3B">${s}${m(0, 0)}${m(14, 0)}${m(0, 14)}<rect x="2.500" y="8.300" width="16" height="4.400" fill="#fff"/><text x="10.500" y="11.700" text-anchor="middle" font-size="3.200" font-weight="700" font-family="sans-serif">CONTOH</text></svg>` }; };
  const caraBayar = (o) => {
    const b = S.settings.banks.find((x) => o.payment_method === 'Transfer Bank ' + x.name);
    if (b) return h`<p>Transfer ke rekening ${b.name} atas nama ${b.holder}:</p><p class="rek num">${b.number}</p>`;
    if (o.payment_method === 'QRIS') return h`<p>Pindai kode QRIS dengan aplikasi bank atau e-wallet:</p>${S.settings.qris_image ? h`<img class="qr" src="${S.settings.qris_image}" alt="Kode QRIS toko">` : qrContoh()}`;
    return h`<p>Bayar lewat ${S.settings.ewallet || 'e-wallet pilihanmu'} ke nomor ${S.settings.whatsapp}.</p>`;
  };
  const kotakBayar = (o) => {
    if (o.status === 'Menunggu Pembayaran') return h`<div class="kotak stack"><div class="row between"><h2>Selesaikan pembayaran</h2>${BA.tagStatus(o.status)}</div>${caraBayar(o)}<p>Jumlah yang dibayar: <b class="harga">${rp(o.total)}</b></p><p class="info">Ini simulasi untuk demonstrasi, jadi jangan mentransfer uang sungguhan. Tekan tombol di bawah seolah kamu sudah membayar, lalu sistem mengonfirmasinya otomatis.</p><div class="row"><button class="btn" data-bayar="${o.id}">Simulasikan Pembayaran</button><button class="btn danger" data-batal="${o.id}">Batalkan Pesanan</button></div></div>`;
    if (o.status === 'Dibatalkan') return h`<p class="info err"><b>Pesanan dibatalkan.</b> Kamu bisa memesan lagi dari katalog.</p>`;
    if (o.payment_status === 'Lunas') return h`<p class="info ok"><b>Pembayaran Terkonfirmasi Otomatis</b><br>${o.paid_at && `${BA.tgl(o.paid_at, true)}. `}Pesananmu ${o.status === 'Dibayar' ? 'segera diproses' : o.status.toLowerCase()}.</p>`;
    return h`<p class="info ok"><b>Pesanan COD sedang diproses.</b><br>Siapkan ${rp(o.total)} saat kurir tiba.</p>`;
  };
  const daftarItem = (o) => o.items.map((i) => h`<div class="item s"><img src="${i.image || BA.fotoProduk()}" alt=""><div><b>${i.product_name}</b><p class="small muted">${i.color_name && `${i.color_name}, `}${i.quantity} x ${rp(i.price)}</p></div><span class="harga">${rp(i.subtotal)}</span></div>`);
  const rincian = (o) => h`<div class="dual"><div class="stack">${kotakBayar(o)}${o.status !== 'Dibatalkan' && h`<div class="kotak"><h2 style="margin-bottom:20px">Status pengiriman</h2><ol class="jalur">${[['Dibuat', 0], [o.payment_method === 'COD' ? 'COD' : 'Dibayar', 1], ['Diproses', 2], ['Dikirim', 3], ['Selesai', 4]].map(([t, i]) => h`<li class="${BA.STATUS.indexOf(o.status) >= i ? 'done' : ''}">${t}</li>`)}</ol>${o.tracking_number && h`<p style="margin-top:18px">Nomor resi ${o.courier}: <b class="num">${o.tracking_number}</b></p>`}</div>`}<div class="kotak"><h2 style="margin-bottom:8px">Produk</h2>${daftarItem(o)}</div></div>
    <aside class="kotak stack"><h2>Rincian</h2><dl class="sum"><div><dt>Subtotal</dt><dd>${rp(o.subtotal)}</dd></div><div><dt>Ongkos kirim</dt><dd>${rp(o.shipping_cost)}</dd></div><div class="tot"><dt>Total</dt><dd>${rp(o.total)}</dd></div></dl><dl class="sum"><div><dt>Pembayaran</dt><dd>${o.payment_method}</dd></div><div><dt>Pengiriman</dt><dd>${o.courier} ${o.shipping_method}</dd></div></dl><div><b>Dikirim ke</b><p>${o.recipient_name}<br>${o.phone}<br>${o.address}, ${o.city}, ${o.province} ${o.postal_code}</p>${o.note && h`<p class="muted">Catatan: ${o.note}</p>`}</div></aside></div>`;
  const pasangBayar = (root) => {
    on(root, 'click', '[data-bayar]', async (b) => { if (await BA.sibuk(b, () => BA.store.payOrder(b.dataset.bayar))) { BA.toast('Pembayaran Terkonfirmasi Otomatis'); BA.render(true); } });
    on(root, 'click', '[data-batal]', async (b) => { if (!await BA.tanya('Batalkan pesanan ini?', 'Pesanan yang dibatalkan tidak bisa diaktifkan lagi.', 'Batalkan pesanan')) return; if (await BA.sibuk(b, () => BA.store.cancelOrder(b.dataset.batal))) { BA.toast('Pesanan dibatalkan'); BA.render(true); } });
  };
  P.berhasil = async (no) => {
    const o = await BA.store.order(no); if (!o) return P.kosong();
    return { title: 'Pesanan Berhasil Dibuat | Bergo by Ayu', html: h`<section class="sec" style="padding-top:36px"><div class="wrap"><div class="stack" style="margin-bottom:26px"><h1 tabindex="-1">${o.status === 'Dibatalkan' ? 'Pesanan dibatalkan' : 'Terima kasih, pesananmu berhasil dibuat'}</h1><p>Nomor pesanan <b class="num">${o.order_number}</b>. Simpan nomor ini untuk mengecek status.</p><div class="row"><a class="btn alt sm" href="#beranda">Kembali ke Beranda</a><a class="btn alt sm" href="#pesanan">Lihat Riwayat Pesanan</a></div></div>${rincian(o)}</div></section>`, mount: pasangBayar };
  };
  P.pesanan = async (no) => {
    if (no) { const o = await BA.store.order(no); if (!o) return P.kosong(); return { title: `Pesanan ${no} | Bergo by Ayu`, html: h`<section class="sec" style="padding-top:28px"><div class="wrap"><p class="remah"><a href="#pesanan">Riwayat pesanan</a></p><div class="row between" style="margin-bottom:22px"><div><h1 tabindex="-1" style="overflow-wrap:anywhere">${o.order_number}</h1><p class="muted">${BA.tgl(o.created_at, true)}</p></div>${BA.tagStatus(o.status)}</div>${rincian(o)}</div></section>`, mount: pasangBayar }; }
    const l = await BA.store.myOrders();
    return {
      title: 'Riwayat Pesanan | Bergo by Ayu', desc: 'Daftar pesanan dan statusnya.',
      html: h`<section class="sec" style="padding-top:36px"><div class="wrap" style="max-width:980px"><h1 tabindex="-1" style="margin-bottom:22px">Riwayat pesanan</h1>${!l.length ? h`<div class="kosong">${GAMBAR_KOSONG}<h2>Belum ada pesanan</h2><p>Pesanan yang kamu buat akan muncul di sini.</p><a class="btn" href="#katalog">Mulai Belanja</a></div>` : l.map((o) => h`<article class="pes"><div class="row between"><div><b class="num">${o.order_number}</b>${o.is_sample && h` <span class="small muted">(data contoh)</span>`}<p class="small muted">${BA.tgl(o.created_at)}</p></div><div class="row">${BA.tagStatus(o.status)}</div></div>${daftarItem(o)}<dl class="sum small"><div><dt>Pembayaran</dt><dd>${o.payment_method}, ${o.payment_status.toLowerCase()}</dd></div><div><dt>Pengiriman</dt><dd>${o.courier} ${o.shipping_method}${o.tracking_number && `, resi ${o.tracking_number}`}</dd></div></dl><div class="row between" style="margin-top:10px"><span>Total <b class="harga" style="font-size:19px">${rp(o.total)}</b></span><a class="btn sm ${o.status === 'Menunggu Pembayaran' ? '' : 'alt'}" href="#pesanan-${o.order_number}">${o.status === 'Menunggu Pembayaran' ? 'Bayar sekarang' : 'Lihat Detail'}</a></div></article>`)}</div></section>`
    };
  };

  /* ---------- Akun ---------- */
  const halAkun = (judul, isi) => h`<section class="sec"><div class="wrap"><div class="akun kotak">${h`<h1 tabindex="-1" style="font-size:32px;margin-bottom:20px">${judul}</h1>`}${isi}</div></div></section>`;
  const kembali = () => { let t = ''; try { t = sessionStorage.getItem('bergo_kembali') || ''; sessionStorage.removeItem('bergo_kembali'); } catch (e) { /* abaikan */ } return t; };
  async function setelahMasuk() {
    S.user = await BA.store.session(); let server = []; try { server = await BA.store.loadCart(); } catch (e) { console.error(e); }
    server.forEach((c) => { const a = S.cart.find((x) => sama(x, c)); if (a) a.quantity = Math.max(a.quantity, c.quantity); else S.cart.push(c); });
    BA.simpanKeranjang(); BA.toast(`Selamat datang, ${S.user.full_name.split(' ')[0] || 'Kak'}`);
    const t = kembali() || (S.user.is_admin ? 'admin' : 'beranda'); if (location.hash === '#' + t) BA.render(); else location.hash = t;
  }
  P.masuk = async () => ({
    title: 'Masuk | Bergo by Ayu', desc: 'Masuk ke akun pelanggan Bergo by Ayu.',
    html: halAkun('Masuk', h`<form class="form" novalidate>${field('email', 'Email', { type: 'email', auto: 'username' })}${field('sandi', 'Password', { type: 'password', auto: 'current-password' })}<button class="btn full">Login</button></form><div class="row between" style="margin-top:14px"><a href="#lupa-password">Lupa password?</a><a href="#daftar">Daftar akun baru</a></div>${BA.store.mode === 'demo' && h`<div class="info" style="margin-top:22px"><b>Mode demo</b><p class="small" style="margin:4px 0 12px">Coba dengan akun yang sudah disiapkan. Data hanya tersimpan di browser ini.</p><div class="row"><button class="btn lite sm" data-isi="demo@bergobyu.com|BergoAyu123">Isi akun pelanggan</button><button class="btn lite sm" data-isi="kerudungbyayu@gmail.com|AdminAyu123">Isi akun admin</button></div></div>`}`),
    mount(root) {
      const f = $('form', root); on(root, 'click', '[data-isi]', (b) => { const [e, s] = b.dataset.isi.split('|'); f.elements.email.value = e; f.elements.sandi.value = s; $('.btn', f).focus(); });
      f.addEventListener('submit', (e) => { e.preventDefault(); const d = BA.periksa(f, { email: A.email, sandi: (v) => A.wajib(v, 'Password') }); if (d) BA.sibuk($('.btn', f), async () => { await BA.store.login(d.email, d.sandi); await setelahMasuk(); }); });
    }
  });
  P.daftar = async () => ({
    title: 'Daftar | Bergo by Ayu', desc: 'Buat akun pelanggan Bergo by Ayu.',
    html: halAkun('Daftar akun', h`<form class="form" novalidate>${field('nama', 'Nama lengkap', { auto: 'name' })}${field('email', 'Email', { type: 'email', auto: 'email' })}${field('sandi', 'Password', { type: 'password', auto: 'new-password' })}${field('sandi2', 'Konfirmasi password', { type: 'password', auto: 'new-password' })}<button class="btn full">Daftar</button></form><p style="margin-top:14px">Sudah punya akun? <a href="#masuk">Masuk</a></p>`),
    mount(root) {
      const f = $('form', root); f.addEventListener('submit', (e) => {
        e.preventDefault(); const d = BA.periksa(f, { nama: (v) => A.wajib(v, 'Nama lengkap'), email: A.email, sandi: A.sandi, sandi2: (v, s) => v !== s.sandi && 'Konfirmasi password tidak sama.' });
        if (d) BA.sibuk($('.btn', f), async () => { const r = await BA.store.register({ full_name: d.nama, email: d.email, password: d.sandi }); if (r.masuk) return setelahMasuk(); BA.isi(root, halAkun('Cek emailmu', h`<p>Kami mengirim tautan konfirmasi ke <b>${d.email}</b>. Buka tautannya, lalu masuk.</p><a class="btn" style="margin-top:18px" href="#masuk">Ke halaman masuk</a>`)); });
      });
    }
  });
  const formSandi = (email) => halAkun('Buat password baru', h`<form class="form" novalidate data-email="${email || ''}">${email && h`<p class="info">Di mode demo tidak ada email yang dikirim, jadi password bisa langsung diganti di sini.</p>`}${field('sandi', 'Password baru', { type: 'password', auto: 'new-password' })}${field('sandi2', 'Konfirmasi password', { type: 'password', auto: 'new-password' })}<button class="btn full">Simpan Password</button></form>`);
  const pasangSandi = (root) => { const f = $('form', root); f.addEventListener('submit', (e) => { e.preventDefault(); const d = BA.periksa(f, { sandi: A.sandi, sandi2: (v, s) => v !== s.sandi && 'Konfirmasi password tidak sama.' }); if (d) BA.sibuk($('.btn', f), async () => { await BA.store.setPassword(d.sandi, f.dataset.email); BA.toast('Password baru tersimpan'); location.hash = S.user ? 'profil' : 'masuk'; }); }); };
  P['password-baru'] = async () => ({ title: 'Password Baru | Bergo by Ayu', html: formSandi(), mount: pasangSandi });
  P['lupa-password'] = async () => ({
    title: 'Lupa Password | Bergo by Ayu', html: halAkun('Lupa password', h`<p style="margin-bottom:18px">Masukkan email akunmu untuk membuat password baru.</p><form class="form" novalidate>${field('email', 'Email', { type: 'email', auto: 'email' })}<button class="btn full">Lanjutkan</button></form><p style="margin-top:14px"><a href="#masuk">Kembali ke halaman masuk</a></p>`),
    mount(root) { const f = $('form', root); f.addEventListener('submit', (e) => { e.preventDefault(); const d = BA.periksa(f, { email: A.email }); if (d) BA.sibuk($('.btn', f), async () => { const r = await BA.store.resetRequest(d.email); if (r.langsung) { BA.isi(root, formSandi(d.email)); pasangSandi(root); } else BA.isi(root, halAkun('Cek emailmu', h`<p>Jika <b>${d.email}</b> terdaftar, tautan untuk membuat password baru sudah dikirim.</p>`)); }); }); }
  });
  P.profil = async () => {
    const u = S.user;
    return {
      title: 'Profil | Bergo by Ayu', desc: 'Data akun dan alamat pengiriman.',
      html: h`<section class="sec" style="padding-top:36px"><div class="wrap" style="max-width:820px"><h1 tabindex="-1" style="margin-bottom:22px">Profil saya</h1><div id="pr"></div><div class="row" style="margin-top:20px"><a class="btn alt" href="#pesanan">Riwayat Pesanan</a>${u.is_admin && h`<a class="btn alt" href="#admin">Panel Admin</a>`}<button class="btn danger" data-keluar>Logout</button></div></div></section>`,
      mount(root) {
        const el = $('#pr', root), lihat = () => { const x = S.user, al = [x.address, x.city, [x.province, x.postal_code].filter(Boolean).join(' ')].filter(Boolean).join(', '); BA.isi(el, h`<div class="kotak stack"><dl class="sum">${[['Nama lengkap', x.full_name], ['Email', x.email], ['Nomor WhatsApp', x.phone], ['Alamat', al]].map(([a, b]) => h`<div><dt class="muted">${a}</dt><dd>${b || 'Belum diisi'}</dd></div>`)}</dl><button class="btn" data-edit>Edit Profil</button></div>`); };
        lihat();
        on(root, 'click', '[data-edit]', () => { const x = S.user; BA.isi(el, h`<form class="kotak form" novalidate>${field('full_name', 'Nama lengkap', { auto: 'name', value: x.full_name })}${field('phone', 'Nomor WhatsApp', { mode: 'tel', auto: 'tel', value: x.phone })}${field('address', 'Alamat', { area: true, auto: 'street-address', value: x.address })}<div class="tiga">${field('city', 'Kota/Kabupaten', { value: x.city })}${field('province', 'Provinsi', { pilihan: BA.PROVINSI, kosong: 'Pilih provinsi', value: x.province })}${field('postal_code', 'Kode pos', { mode: 'numeric', value: x.postal_code })}</div><p class="small muted">Email ${x.email} dipakai untuk masuk dan tidak bisa diubah di sini.</p><div class="row"><button class="btn">Simpan Perubahan</button><button type="button" class="btn alt" data-tutup>Kembali</button></div></form>`); $('input', el).focus(); });
        on(root, 'click', '[data-tutup]', lihat);
        root.addEventListener('submit', (e) => { e.preventDefault(); const d = BA.periksa(e.target, { full_name: (v) => A.wajib(v, 'Nama lengkap'), phone: (v) => v && A.hp(v), postal_code: (v) => v && A.pos(v) }); if (d) BA.sibuk($('.btn', e.target), async () => { await BA.store.updateProfile(d); S.user = await BA.store.session(); lihat(); BA.toast('Profil tersimpan'); }); });
        on(root, 'click', '[data-keluar]', () => BA.keluar());
      }
    };
  };
  BA.keluar = async () => { await BA.store.logout(); S.user = null; S.cart = []; try { localStorage.removeItem('bergo_keranjang'); } catch (e) { /* abaikan */ } BA.lencana(); BA.toast('Kamu sudah keluar'); location.hash = 'masuk'; };
  P.kosong = async () => ({ title: 'Tidak Ditemukan | Bergo by Ayu', html: h`<section class="sec"><div class="wrap kosong"><h1 tabindex="-1">Halaman tidak ditemukan</h1><p>Produk atau pesanan ini mungkin sudah tidak tersedia.</p><a class="btn" href="#katalog">Lihat Katalog</a></div></section>` });
})();
