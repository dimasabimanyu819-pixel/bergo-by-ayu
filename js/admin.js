/* Panel admin: dashboard, produk, stok, pesanan, pelanggan, pengaturan */
(() => {
  const { h, rp, ic, on, field, ATURAN: A } = BA, S = BA.state, $ = (s, r = document) => r.querySelector(s);
  const MENU = [['', 'Dashboard', 'grafik'], ['produk', 'Produk', 'kotak'], ['stok', 'Stok', 'stok'], ['pesanan', 'Pesanan', 'nota'], ['pelanggan', 'Pelanggan', 'orang2'], ['pengaturan', 'Pengaturan Toko', 'gir']];
  const lunas = (o) => o.payment_status === 'Lunas', bersih = (o) => o.status !== 'Dibatalkan';
  const perluKirim = (o) => ['Dibayar', 'Diproses'].includes(o.status);
  const barisStok = () => S.products.flatMap((p) => p.variants.length ? p.variants.map((v) => ({ p, v, n: v.stock })) : [{ p, v: null, n: p.stock }]);
  const csvSel = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const unduhPesanan = (l) => {
    const k = ['Nomor Pesanan', 'Tanggal', 'Nama', 'WhatsApp', 'Email', 'Alamat', 'Kota', 'Provinsi', 'Kode Pos', 'Produk', 'Ekspedisi', 'Layanan', 'Nomor Resi', 'Metode Pembayaran', 'Status Pembayaran', 'Status Pesanan', 'Subtotal', 'Ongkir', 'Total', 'Catatan'];
    const b = l.map((o) => [o.order_number, BA.ymd(o.created_at), o.recipient_name, o.phone, o.email, o.address, o.city, o.province, o.postal_code, o.items.map((i) => `${i.product_name}${i.color_name ? ' ' + i.color_name : ''} x${i.quantity}`).join('; '), o.courier, o.shipping_method, o.tracking_number, o.payment_method, o.payment_status, o.status, o.subtotal, o.shipping_cost, o.total, o.note]);
    return BA.unduh(`pesanan-bergo-${BA.ymd(new Date())}.csv`, '﻿' + [k, ...b].map((r) => r.map(csvSel).join(';')).join('\r\n'));
  };
  const tabelPesanan = (l) => h`<div class="bungkus"><table class="tbl lipat"><thead><tr><th>Nomor</th><th>Tanggal</th><th>Pelanggan</th><th>Status</th><th class="r">Total</th><th></th></tr></thead><tbody>${l.map((o) => h`<tr><td data-l="Nomor"><b class="num">${o.order_number}</b></td><td data-l="Tanggal">${BA.tgl(o.created_at)}</td><td data-l="Pelanggan">${o.recipient_name}</td><td data-l="Status">${BA.tagStatus(o.status)}</td><td class="r" data-l="Total">${rp(o.total)}</td><td><a class="btn alt sm" href="#admin-pesanan-${o.order_number}" aria-label="Buka ${o.order_number}">Buka</a></td></tr>`)}</tbody></table></div>`;

  const HAL = {
    /* ---------- Dashboard ---------- */
    async ''() {
      const [l, pesan] = await Promise.all([BA.store.allOrders(), BA.store.messages()]), kini = BA.ymd(new Date()), bulan = kini.slice(0, 7);
      const jual = (f) => l.filter((o) => lunas(o) && o.paid_at && f(BA.ymd(o.paid_at))).reduce((s, o) => s + o.total, 0);
      const tipis = barisStok().filter((x) => x.n < BA.BATAS_STOK), laris = {};
      l.filter((o) => lunas(o)).forEach((o) => o.items.forEach((i) => { const k = i.product_name + (i.color_name ? ' ' + i.color_name : ''); laris[k] = (laris[k] || 0) + i.quantity; }));
      const top = Object.entries(laris).sort((a, b) => b[1] - a[1]).slice(0, 5), maks = top.length ? top[0][1] : 1, demo = BA.store.mode === 'demo', contoh = l.some((o) => o.is_sample);
      return {
        judul: 'Dashboard',
        html: h`${demo && h`<div class="info row between" style="margin-top:16px"><span>Mode demo.${contoh ? ' Pesanan berkode C001 sampai C010 adalah data contoh.' : ''}</span><span class="row">${contoh && h`<button class="btn lite sm" data-demo="clearSamples">Hapus data contoh</button>`}<button class="btn lite sm" data-demo="resetDemo">Reset demo</button></span></div>`}
          <div class="kpi"><div class="l"><span>Penjualan hari ini</span><b>${rp(jual((d) => d === kini))}</b></div><div class="l"><span>Penjualan bulan ini</span><b>${rp(jual((d) => d.startsWith(bulan)))}</b></div>
          <a href="#admin-pesanan"><span>Pesanan baru hari ini</span><b>${l.filter((o) => bersih(o) && BA.ymd(o.created_at) === kini).length}</b></a><a href="#admin-pesanan-menunggu"><span>Menunggu pembayaran</span><b>${l.filter((o) => o.status === 'Menunggu Pembayaran').length}</b></a><a href="#admin-pesanan-kirim"><span>Perlu dikirim</span><b>${l.filter(perluKirim).length}</b></a></div>
          <div class="two"><div class="kotak"><div class="row between"><h2 style="font-size:23px">Penjualan</h2><div class="chips"><button class="chip" data-hari="7" aria-pressed="true">7 hari</button><button class="chip" data-hari="30" aria-pressed="false">30 hari</button></div></div><div class="graf" id="graf"></div></div>
          <div class="kotak"><h2 style="font-size:23px">Produk terlaris</h2>${top.length ? top.map(([n, q]) => h`<div style="margin-top:14px"><div class="row between" style="flex-wrap:nowrap"><span>${n}</span><b class="num" style="white-space:nowrap">${q} pcs</b></div><div style="height:10px;margin-top:5px"><i style="display:block;height:100%;width:${Math.round(q / maks * 100)}%;background:var(--rose);border-radius:0 4px 4px 0"></i></div></div>`) : h`<p class="muted" style="margin-top:12px">Belum ada penjualan.</p>`}</div></div>
          <div class="head" style="margin:30px 0 14px"><h2 style="font-size:23px">Pesanan terbaru</h2><a href="#admin-pesanan">Semua pesanan</a></div>${l.length ? tabelPesanan(l.slice(0, 5)) : h`<p class="kotak muted">Belum ada pesanan.</p>`}
          <div class="two"><div class="kotak"><h2 style="font-size:23px;margin-bottom:10px">Pesan masuk</h2>${pesan.length ? pesan.slice(0, 20).map((m) => h`<div style="padding:12px 0;border-top:1px solid var(--line)"><div class="row between"><b>${m.name}</b><span class="small muted">${BA.tgl(m.created_at, true)}</span></div><a class="small" href="mailto:${m.email}">${m.email}</a><p style="margin:4px 0;white-space:pre-line;overflow-wrap:anywhere">${m.message}</p><button class="link small" data-hapus-pesan="${m.id}">Hapus pesan</button></div>`) : h`<p class="muted">Pesan dari formulir kontak muncul di sini.</p>`}</div>
          <div class="kotak"><h2 style="font-size:23px;margin-bottom:10px">Stok menipis (${tipis.length})</h2>${tipis.length ? tipis.map((x) => h`<div class="row between" style="padding:7px 0"><span>${x.p.name} ${x.v && x.v.color_name}</span>${BA.tagStok(x.n)}</div>`) : h`<p class="muted">Semua stok aman, tidak ada yang di bawah ${BA.BATAS_STOK} pcs.</p>`}<a class="btn alt sm" style="margin-top:14px" href="#admin-stok">Kelola Stok</a></div></div>`,
        mount(root) {
          const g = $('#graf', root);
          const gambar = (n) => {
            const d = Array.from({ length: n }, (_, i) => { const t = new Date(); t.setHours(12); t.setDate(t.getDate() - (n - 1 - i)); const k = BA.ymd(t); return { t, n: jual((x) => x === k) }; }), m = Math.max(...d.map((x) => x.n)), puncak = Math.max(50000, Math.ceil(m / 50000) * 50000);
            BA.isi(g, h`<p class="maks num">Garis atas ${rp(puncak)}, garis tengah ${rp(puncak / 2)}</p><div class="plot">${d.map((x, i) => h`<button class="kol" data-k="${i}" aria-label="${BA.tgl(x.t)}: ${rp(x.n)}"><i style="height:${x.n / puncak * 100}%"></i></button>`)}</div><div class="sumbu num">${d.map((x, i) => h`<span>${n === 7 ? h`${x.t.toLocaleDateString('id-ID', { weekday: 'short' })}<br>${x.t.getDate()}` : i % 7 === 1 ? x.t.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : ''}</span>`)}</div><div class="tip" hidden></div>`);
            const tip = $('.tip', g), lihat = (b) => { const x = d[b.dataset.k], r = b.getBoundingClientRect(), R = g.getBoundingClientRect(); tip.textContent = `${BA.tgl(x.t)}: ${rp(x.n)}`; tip.hidden = false; const w = tip.offsetWidth / 2; tip.style.left = Math.max(w, Math.min(R.width - w, r.left - R.left + r.width / 2)) + 'px'; tip.style.top = '-6px'; };
            g.querySelectorAll('.kol').forEach((b) => { b.onmouseenter = b.onfocus = b.onclick = () => lihat(b); b.onmouseleave = b.onblur = () => { tip.hidden = true; }; });
          };
          gambar(7); on(root, 'click', '[data-hari]', (b) => { root.querySelectorAll('[data-hari]').forEach((x) => x.setAttribute('aria-pressed', x === b)); gambar(+b.dataset.hari); });
          on(root, 'click', '[data-hapus-pesan]', async (b) => { if (await BA.tanya('Hapus pesan ini?', 'Pesan yang dihapus tidak bisa dikembalikan.', 'Hapus') && await BA.sibuk(null, () => BA.store.deleteMessage(b.dataset.hapusPesan))) BA.render(true); });
          on(root, 'click', '[data-demo]', async (b) => { const r = b.dataset.demo === 'resetDemo'; if (!await BA.tanya(r ? 'Reset semua data demo?' : 'Hapus pesanan contoh?', r ? 'Produk, stok, akun, dan pesanan kembali seperti awal. Kamu juga akan keluar dari akun.' : 'Hanya pesanan contoh yang dihapus. Pesanan buatanmu tetap ada.', r ? 'Reset demo' : 'Hapus')) return; if (await BA.sibuk(b, () => BA.store[b.dataset.demo]())) { BA.toast(r ? 'Data demo sudah direset' : 'Pesanan contoh dihapus'); BA.render(); } });
        }
      };
    },

    /* ---------- Produk ---------- */
    async produk(arg) {
      if (arg) return formProduk(arg);
      return {
        judul: 'Produk', aksi: h`<a class="btn" href="#admin-produk-baru">Tambah Produk</a>`,
        html: h`<div class="bungkus" style="margin-top:20px"><table class="tbl lipat"><thead><tr><th>Produk</th><th>Kategori</th><th class="r">Harga</th><th class="r">Stok</th><th>Tampil di toko</th><th></th></tr></thead><tbody>${S.products.map((p) => h`<tr><td><div class="row" style="flex-wrap:nowrap"><img src="${BA.fotoProduk(p)}" alt=""><b>${p.name}</b></div></td><td data-l="Kategori">${p.category}</td><td class="r" data-l="Harga">${rp(p.price)}</td><td class="r" data-l="Stok">${p.variants.length ? `${p.variants.reduce((s, v) => s + v.stock, 0)} (${p.variants.length} warna)` : p.stock}</td><td data-l="Tampil di toko"><label class="cek"><input type="checkbox" data-aktif="${p.id}" ${p.is_active ? h`checked` : ''}>${p.is_active ? 'Aktif' : 'Nonaktif'}</label></td><td><div class="row"><a class="btn alt sm" href="#admin-produk-${p.slug}" aria-label="Edit ${p.name}">Edit</a><button class="btn danger sm" data-hapus="${p.id}" aria-label="Hapus ${p.name}">Hapus</button></div></td></tr>`)}</tbody></table></div>${!S.products.length && h`<p class="kotak muted">Belum ada produk.</p>`}`,
        mount(root) {
          on(root, 'change', '[data-aktif]', async (c) => { const p = S.products.find((x) => x.id === c.dataset.aktif); const y = await BA.sibuk(null, () => BA.store.saveProduct({ ...p, is_active: c.checked })); if (y) BA.toast(`${p.name} ${c.checked ? 'ditampilkan' : 'disembunyikan'}`); BA.render(true); });
          on(root, 'click', '[data-hapus]', async (b) => { const p = S.products.find((x) => x.id === b.dataset.hapus); if (!await BA.tanya(`Hapus ${p.name}?`, 'Produk hilang dari katalog dan tidak bisa dikembalikan. Riwayat pesanan lama tetap tersimpan.', 'Hapus produk')) return; if (await BA.sibuk(b, () => BA.store.deleteProduct(p.id))) { BA.toast(`${p.name} dihapus`); BA.render(true); } });
        }
      };
    },

    /* ---------- Stok ---------- */
    async stok() {
      const l = barisStok().sort((a, b) => a.n - b.n);
      return {
        judul: 'Stok', html: h`<p style="margin:10px 0 20px">Ubah angka lalu simpan. Stok di bawah ${BA.BATAS_STOK} pcs ditandai sebagai peringatan.</p><form novalidate><div class="bungkus"><table class="tbl lipat"><thead><tr><th>Produk</th><th>Warna</th><th>Kondisi</th><th class="r">Stok (pcs)</th></tr></thead><tbody>${l.map((x, i) => h`<tr><td><div class="row" style="flex-wrap:nowrap"><img src="${BA.fotoProduk(x.p, x.v)}" alt=""><b>${x.p.name}</b></div></td><td data-l="Warna">${x.v ? h`<span><i class="dot k" style="--w:${BA.hex(x.v.color_code)}"></i> ${x.v.color_name}</span>` : 'Tanpa warna'}</td><td data-l="Kondisi">${x.n > 0 && x.n >= BA.BATAS_STOK ? h`<span class="tag ok">Aman</span>` : BA.tagStok(x.n)}</td><td class="r" data-l="Stok"><input class="in stokin" type="number" min="0" step="1" name="s${i}" value="${x.n}" aria-label="Stok ${x.p.name} ${x.v ? x.v.color_name : ''}"></td></tr>`)}</tbody></table></div><button class="btn" style="margin-top:18px">Simpan Stok</button></form>`,
        mount(root) {
          const f = $('form', root); f.addEventListener('submit', (e) => {
            e.preventDefault(); const at = {}; l.forEach((_, i) => { at['s' + i] = (v) => !/^\d{1,6}$/.test(v) && 'Isi angka 0 atau lebih.'; }); const d = BA.periksa(f, at); if (!d) return;
            const ubah = l.map((x, i) => ({ product_id: x.p.id, variant_id: x.v ? x.v.id : null, stock: +d['s' + i], lama: x.n })).filter((x) => x.stock !== x.lama).map(({ lama, ...x }) => x); if (!ubah.length) return BA.toast('Belum ada stok yang diubah.');
            BA.sibuk($('.btn', f), async () => { await BA.store.setStock(ubah); BA.toast(`${ubah.length} stok diperbarui`); BA.render(true); });
          });
        }
      };
    },

    /* ---------- Pesanan ---------- */
    async pesanan(arg) {
      if (arg && arg.startsWith('BA-')) return detailPesanan(arg);
      const l = await BA.store.allOrders();
      return {
        judul: 'Pesanan', aksi: h`<button class="btn alt" data-csv>Unduh CSV</button>`,
        html: h`<form class="saring" onsubmit="return false"><input class="in" style="flex:2 1 220px" type="search" name="q" placeholder="Cari nomor pesanan atau nama" aria-label="Cari pesanan"><select class="in" style="flex:1 1 190px" name="st" aria-label="Status"><option value="">Semua status</option><option value="kirim" ${arg === 'kirim' ? h`selected` : ''}>Perlu dikirim</option>${BA.STATUS.map((s) => h`<option ${arg === 'menunggu' && s === BA.STATUS[0] ? h`selected` : ''}>${s}</option>`)}</select><label class="row" style="flex:1 1 190px;flex-wrap:nowrap">Dari <input class="in" type="date" name="a"></label><label class="row" style="flex:1 1 190px;flex-wrap:nowrap">Sampai <input class="in" type="date" name="b"></label></form><p class="muted small" id="jml" style="margin-bottom:12px" aria-live="polite"></p><div id="hasil"></div>`,
        mount(root) {
          const f = $('form', root).elements; let k = l;
          const gambar = () => { const q = f.q.value.trim().toLowerCase(); k = l.filter((o) => (!q || (o.order_number + ' ' + o.recipient_name).toLowerCase().includes(q)) && (!f.st.value || (f.st.value === 'kirim' ? perluKirim(o) : o.status === f.st.value)) && (!f.a.value || BA.ymd(o.created_at) >= f.a.value) && (!f.b.value || BA.ymd(o.created_at) <= f.b.value)); $('#jml', root).textContent = `${k.length} pesanan, total ${rp(k.filter(bersih).reduce((s, o) => s + o.total, 0))} di luar yang dibatalkan`; BA.isi($('#hasil', root), k.length ? tabelPesanan(k) : h`<p class="kotak muted">Tidak ada pesanan yang cocok dengan filter.</p>`); };
          root.addEventListener('input', gambar); gambar();
          on(root, 'click', '[data-csv]', (b) => k.length ? BA.sibuk(b, () => unduhPesanan(k)) : BA.toast('Tidak ada pesanan untuk diunduh.', { err: true }));
        }
      };
    },

    /* ---------- Pelanggan ---------- */
    async pelanggan(arg) {
      const [c, l] = await Promise.all([BA.store.customers(), BA.store.allOrders()]), punya = (id) => l.filter((o) => o.user_id === id), belanja = (x) => x.filter(lunas).reduce((s, o) => s + o.total, 0);
      if (arg) { const u = c.find((x) => x.id === arg); if (!u) return { judul: 'Pelanggan tidak ditemukan', html: h`<a class="btn" href="#admin-pelanggan">Semua pelanggan</a>` }; const o = punya(arg); return { judul: u.full_name || u.email, balik: ['pelanggan', 'Pelanggan'], html: h`<p style="margin:8px 0 22px">${u.email}${u.phone && h`<br>${u.phone}`}<br>${o.length} pesanan, total belanja ${rp(belanja(o))}</p>${o.length ? tabelPesanan(o) : h`<p class="kotak muted">Belum pernah memesan.</p>`}` }; }
      return { judul: 'Pelanggan', html: h`<div class="bungkus" style="margin-top:20px"><table class="tbl lipat"><thead><tr><th>Nama</th><th>Email</th><th>Nomor HP</th><th class="r">Pesanan</th><th class="r">Total belanja</th><th></th></tr></thead><tbody>${c.map((u) => h`<tr><td><b>${u.full_name || 'Tanpa nama'}</b></td><td data-l="Email" style="overflow-wrap:anywhere">${u.email}</td><td data-l="Nomor HP">${u.phone || 'Belum diisi'}</td><td class="r" data-l="Pesanan">${punya(u.id).length}</td><td class="r" data-l="Total belanja">${rp(belanja(punya(u.id)))}</td><td><a class="btn alt sm" href="#admin-pelanggan-${u.id}" aria-label="Riwayat ${u.full_name}">Riwayat</a></td></tr>`)}</tbody></table></div>${!c.length && h`<p class="kotak muted">Belum ada pelanggan.</p>`}` };
    },

    /* ---------- Pengaturan ---------- */
    async pengaturan() {
      const s = JSON.parse(JSON.stringify(S.settings));
      const bank = (b, i) => h`<div class="tiga" data-baris="banks">${field(`bn${i}`, 'Bank', { value: b.name })}${field(`bb${i}`, 'Nomor rekening', { value: b.number, mode: 'numeric' })}<div class="row" style="flex-wrap:nowrap;align-items:end"><div style="flex:1">${field(`bh${i}`, 'Atas nama', { value: b.holder })}</div><button type="button" class="btn danger sm" data-buang="banks" data-i="${i}" aria-label="Hapus rekening ${b.name}">Hapus</button></div></div>`;
      const kurir = (c, i) => h`<div class="tiga" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));align-items:end">${field(`kn${i}`, 'Ekspedisi', { value: c.name })}${field(`kr${i}`, 'Ongkir Reguler', { value: c.reguler, mode: 'numeric' })}${field(`ke${i}`, 'Ongkir Express', { value: c.express, mode: 'numeric' })}<div class="row between"><label class="cek"><input type="checkbox" name="ka${i}" ${c.active ? h`checked` : ''}>Aktif</label><button type="button" class="btn danger sm" data-buang="couriers" data-i="${i}" aria-label="Hapus ${c.name}">Hapus</button></div></div>`;
      const isi = () => h`<form class="stack" novalidate style="margin-top:20px;max-width:900px"><fieldset class="kotak form"><h2 style="font-size:23px">Kontak</h2><div class="tiga">${field('whatsapp', 'WhatsApp', { value: s.whatsapp, mode: 'tel' })}${field('email', 'Email', { type: 'email', value: s.email })}${field('instagram', 'Instagram', { value: s.instagram })}</div></fieldset>
        <fieldset class="kotak form"><h2 style="font-size:23px">Pembayaran</h2>${s.banks.map(bank)}<div><button type="button" class="btn alt sm" data-baru="banks">Tambah Rekening</button></div>${field('ewallet', 'E-wallet yang diterima', { value: s.ewallet, opt: true })}<div><span class="lab">Gambar QRIS</span><div class="fotos">${s.qris_image && h`<div><img src="${s.qris_image}" alt="QRIS"><button type="button" data-hapus-qris aria-label="Hapus gambar QRIS">&times;</button></div>`}<label class="unggah">Pilih foto<input type="file" accept="image/jpeg,image/png,image/webp" data-qris></label></div></div><label class="cek"><input type="checkbox" name="cod" ${s.cod ? h`checked` : ''}>Terima COD (bayar di tempat)</label></fieldset>
        <fieldset class="kotak form"><h2 style="font-size:23px">Ekspedisi dan ongkir</h2>${s.couriers.map(kurir)}<div><button type="button" class="btn alt sm" data-baru="couriers">Tambah Ekspedisi</button></div></fieldset><button class="btn">Simpan Pengaturan</button></form>`;
      return {
        judul: 'Pengaturan Toko', html: h`<div id="set">${isi()}</div>`,
        mount(root) {
          const el = $('#set', root), f = () => $('form', el);
          const serap = () => { const e = f().elements; ['whatsapp', 'email', 'ewallet'].forEach((k) => { s[k] = e[k].value.trim(); }); s.instagram = BA.igNama(e.instagram.value.trim()); s.cod = e.cod.checked; s.banks = s.banks.map((_, i) => ({ name: e['bn' + i].value.trim(), number: e['bb' + i].value.trim(), holder: e['bh' + i].value.trim() })); s.couriers = s.couriers.map((_, i) => ({ name: e['kn' + i].value.trim(), reguler: +e['kr' + i].value, express: +e['ke' + i].value, active: e['ka' + i].checked })); };
          on(el, 'click', '[data-baru]', (b) => { serap(); s[b.dataset.baru].push(b.dataset.baru === 'banks' ? { name: '', number: '', holder: '' } : { name: '', reguler: 10000, express: 20000, active: true }); BA.isi(el, isi()); });
          on(el, 'click', '[data-buang]', (b) => { serap(); s[b.dataset.buang].splice(+b.dataset.i, 1); BA.isi(el, isi()); });
          on(el, 'click', '[data-hapus-qris]', () => { serap(); s.qris_image = ''; BA.isi(el, isi()); });
          on(el, 'change', '[data-qris]', (i) => { if (i.files[0]) BA.sibuk(i.parentElement, async () => { const u = await BA.store.uploadImage(i.files[0]); serap(); s.qris_image = u; BA.isi(el, isi()); }); });
          el.addEventListener('submit', (e) => {
            e.preventDefault(); const at = { whatsapp: (v) => !/^\+?\d{9,15}$/.test(v) && 'Isi angka saja, 9 sampai 15 digit.', email: A.email, instagram: (v) => A.wajib(v, 'Instagram') };
            s.banks.forEach((_, i) => { at['bn' + i] = (v) => A.wajib(v, 'Nama bank'); at['bb' + i] = (v) => !/^\d{5,20}$/.test(v) && 'Isi 5 sampai 20 angka.'; at['bh' + i] = (v) => A.wajib(v, 'Nama pemilik'); });
            s.couriers.forEach((_, i) => { at['kn' + i] = (v) => A.wajib(v, 'Nama ekspedisi'); ['kr', 'ke'].forEach((k) => { at[k + i] = (v) => !/^\d{1,7}$/.test(v) && 'Isi angka tanpa titik.'; }); });
            if (!BA.periksa(f(), at)) return; serap(); if (!s.couriers.some((c) => c.active)) return BA.toast('Aktifkan minimal satu ekspedisi.', { err: true });
            BA.sibuk($('form>.btn', el), async () => { await BA.store.saveSettings(s); BA.toast('Pengaturan tersimpan'); BA.render(true); });
          });
        }
      };
    }
  };

  /* ---------- Formulir produk ---------- */
  function formProduk(arg) {
    const asli = arg === 'baru' ? null : S.products.find((x) => x.slug === arg);
    if (arg !== 'baru' && !asli) return { judul: 'Produk tidak ditemukan', html: h`<a class="btn" href="#admin-produk">Semua produk</a>` };
    const p = asli ? JSON.parse(JSON.stringify(asli)) : { name: '', category: BA.KATEGORI[0], price: '', material: 'Rayon', description: '', images: [], stock: 0, is_active: true, variants: [{ color_name: '', color_code: '#C9828F', stock: 0, description: '', images: [] }] };
    const fotos = (l, k) => h`<div><span class="lab">Foto</span><div class="fotos">${l.map((s, i) => h`<div><img src="${s}" alt="Foto ${i + 1}"><button type="button" data-hf="${k}" data-i="${i}" aria-label="Hapus foto ${i + 1}">&times;</button></div>`)}<label class="unggah">Tambah foto<input type="file" multiple accept="image/jpeg,image/png,image/webp" data-unggah="${k}" aria-label="Tambah foto"></label></div></div>`;
    const isi = () => h`<form class="stack" novalidate style="margin-top:20px;max-width:900px"><fieldset class="kotak form">${field('name', 'Nama produk', { value: p.name })}<div class="tiga">${field('category', 'Kategori', { pilihan: BA.KATEGORI, value: p.category })}${field('price', 'Harga (Rp)', { value: p.price, mode: 'numeric', ph: '45000' })}${field('material', 'Bahan', { value: p.material, opt: true })}</div>${field('description', 'Deskripsi', { area: true, value: p.description })}${p.category !== BA.KATEGORI[0] && h`<div class="dua">${field('stock', 'Stok (pcs)', { type: 'number', value: p.stock, min: 0 })}</div>`}${fotos(p.images, 'p')}<label class="cek"><input type="checkbox" name="is_active" ${p.is_active ? h`checked` : ''}>Tampilkan di toko</label></fieldset>
      ${p.category === BA.KATEGORI[0] && h`<fieldset class="kotak"><h2 style="font-size:23px;margin-bottom:14px">Varian warna</h2>${p.variants.map((v, i) => h`<div class="varian form"><div class="tiga">${field('vn' + i, 'Nama warna', { value: v.color_name })}<label class="field"><span>Contoh warna</span><input type="color" name="vc${i}" value="${BA.hex(v.color_code)}"></label>${field('vs' + i, 'Stok (pcs)', { type: 'number', value: v.stock, min: 0 })}</div>${field('vd' + i, 'Deskripsi warna', { area: true, value: v.description, opt: true })}${fotos(v.images, i)}<div><button type="button" class="btn danger sm" data-hv="${i}">Hapus Warna</button></div></div>`)}<button type="button" class="btn alt" style="margin-top:16px" data-tv>Tambah Warna</button></fieldset>`}
      <div class="row"><button class="btn">Simpan Produk</button><a class="btn alt" href="#admin-produk">Batal</a></div></form>`;
    return {
      judul: asli ? `Edit ${asli.name}` : 'Tambah produk', balik: ['produk', 'Produk'], html: h`<div id="fp">${isi()}</div>`,
      mount(root) {
        const el = $('#fp', root), f = () => $('form', el), gambar = () => BA.isi(el, isi()), lst = (k) => k === 'p' ? p.images : p.variants[k].images;
        const serap = () => { const e = f().elements; ['name', 'category', 'material', 'description'].forEach((k) => { p[k] = e[k].value.trim(); }); p.price = e.price.value.trim(); if (e.stock) p.stock = e.stock.value; p.is_active = e.is_active.checked; if (e.vn0) p.variants.forEach((v, i) => { v.color_name = e['vn' + i].value.trim(); v.color_code = e['vc' + i].value; v.stock = e['vs' + i].value; v.description = e['vd' + i].value.trim(); }); };
        on(el, 'change', '[name=category]', () => { serap(); gambar(); });
        on(el, 'click', '[data-tv]', () => { serap(); p.variants.push({ color_name: '', color_code: '#C9828F', stock: 0, description: '', images: [] }); gambar(); $(`[name=vn${p.variants.length - 1}]`, el).focus(); });
        on(el, 'click', '[data-hv]', async (b) => { if (p.variants.length < 2) return BA.toast('Kerudung perlu minimal satu warna.', { err: true }); const v = p.variants[b.dataset.hv]; if (!await BA.tanya('Hapus warna ini?', 'Perubahan berlaku setelah produk disimpan.', 'Hapus warna')) return; serap(); p.variants = p.variants.filter((x) => x !== v); gambar(); });
        on(el, 'click', '[data-hf]', (b) => { serap(); lst(b.dataset.hf).splice(+b.dataset.i, 1); gambar(); });
        on(el, 'change', '[data-unggah]', (i) => { const files = [...i.files], k = i.dataset.unggah; BA.sibuk(i.parentElement, async () => { const u = []; for (const x of files) u.push(await BA.store.uploadImage(x)); serap(); lst(k).push(...u); gambar(); }); });
        el.addEventListener('submit', (e) => {
          e.preventDefault(); const kr = p.category === BA.KATEGORI[0], bulat = (v) => !/^\d{1,6}$/.test(v) && 'Isi angka 0 atau lebih.';
          const at = { name: (v) => v.length < 3 && 'Nama produk minimal 3 huruf.', price: (v) => !(/^\d{1,9}$/.test(v) && +v > 0) && 'Isi harga dengan angka tanpa titik, contoh 45000.', description: (v) => v.length < 10 && 'Deskripsi minimal 10 huruf.' };
          if (kr) p.variants.forEach((_, i) => { at['vn' + i] = (v, d) => A.wajib(v, 'Nama warna') || p.variants.some((_, j) => j < i && d['vn' + j].toLowerCase() === v.toLowerCase()) && 'Nama warna ini sudah dipakai.'; at['vs' + i] = bulat; }); else at.stock = bulat;
          if (!BA.periksa(f(), at)) return; serap();
          const d = { ...p, price: +p.price, slug: asli ? asli.slug : BA.slug(p.name), stock: kr ? 0 : +p.stock, variants: kr ? p.variants.map((v) => ({ ...v, stock: +v.stock })) : [] };
          if (!d.slug || d.slug === 'baru') return BA.toast('Pakai nama produk yang lain.', { err: true });
          BA.sibuk($('button.btn:not([type])', f()), async () => { await BA.store.saveProduct(d); BA.toast(`${d.name} tersimpan`); location.hash = 'admin-produk'; });
        });
      }
    };
  }

  /* ---------- Detail pesanan ---------- */
  async function detailPesanan(no) {
    const o = await BA.store.order(no); if (!o) return { judul: 'Pesanan tidak ditemukan', html: h`<a class="btn" href="#admin-pesanan">Semua pesanan</a>` };
    const s = S.settings, baris = h`<table><thead><tr><th>Produk</th><th class="r">Jumlah</th><th class="r">Harga</th><th class="r">Subtotal</th></tr></thead><tbody>${o.items.map((i) => h`<tr><td>${i.product_name} ${i.color_name}</td><td class="r">${i.quantity}</td><td class="r">${rp(i.price)}</td><td class="r">${rp(i.subtotal)}</td></tr>`)}</tbody></table>`;
    const tujuan = h`<b class="gd">${o.recipient_name}</b><br>${o.phone}<br>${o.address}<br>${o.city}, ${o.province} ${o.postal_code}`;
    const label = h`<div class="lbl"><h1>Bergo by Ayu</h1><p>${o.courier} ${o.shipping_method}${o.tracking_number && h`<br>Resi: <b class="gd">${o.tracking_number}</b>`}</p><hr><p>Kepada:<br>${tujuan}</p><hr><p>Pengirim: Bergo by Ayu, ${s.whatsapp}</p><p>Pesanan ${o.order_number}<br>${o.items.map((i) => `${i.product_name}${i.color_name ? ' ' + i.color_name : ''} x${i.quantity}`).join(', ')}</p>${o.payment_method === 'COD' && h`<p><b class="gd">COD ${rp(o.total)}</b></p>`}${o.note && h`<p>Catatan: ${o.note}</p>`}</div>`;
    const invoice = h`<div class="lbl" style="border:0"><h1>Bergo by Ayu</h1><p>Simple Style, Beautiful You<br>${s.whatsapp}, ${s.email}</p><hr><p><b class="gd">Invoice ${o.order_number}</b><br>${BA.tgl(o.created_at)}<br>${o.payment_method}, ${o.payment_status.toLowerCase()}</p><p>Untuk:<br>${tujuan}</p>${baris}<p class="r">Subtotal ${rp(o.subtotal)}<br>Ongkir ${o.courier} ${o.shipping_method} ${rp(o.shipping_cost)}<br><b class="gd">Total ${rp(o.total)}</b></p></div>`;
    const cet = BA.diClaude ? 'Unduh' : 'Cetak';
    return {
      judul: o.order_number, balik: ['pesanan', 'Pesanan'], aksi: h`<button class="btn alt" data-cetak="label">${cet} Label</button><button class="btn alt" data-cetak="invoice">${cet} Invoice</button>`,
      html: h`<p class="row" style="margin:8px 0 22px">${BA.tagStatus(o.status)}<span class="muted">${BA.tgl(o.created_at, true)}</span>${o.is_sample && h`<span class="tag">Data contoh</span>`}</p><div class="two" style="margin:0"><div class="stack"><div class="kotak"><h2 style="font-size:23px;margin-bottom:6px">Produk</h2>${o.items.map((i) => h`<div class="item s"><img src="${i.image || BA.fotoProduk()}" alt=""><div><b>${i.product_name}</b><p class="small muted">${i.color_name && `${i.color_name}, `}${i.quantity} x ${rp(i.price)}</p></div><span>${rp(i.subtotal)}</span></div>`)}<dl class="sum"><div><dt>Subtotal</dt><dd>${rp(o.subtotal)}</dd></div><div><dt>Ongkir (${o.courier} ${o.shipping_method})</dt><dd>${rp(o.shipping_cost)}</dd></div><div class="tot"><dt>Total</dt><dd>${rp(o.total)}</dd></div></dl></div>
        <div class="kotak stack"><h2 style="font-size:23px">Pembeli</h2><p>${o.recipient_name}<br>${o.email}<br>${o.address}<br>${o.city}, ${o.province} ${o.postal_code}</p>${o.note && h`<p><b>Catatan:</b> ${o.note}</p>`}<div class="row"><span class="num">${o.phone}</span><a class="btn alt sm" target="_blank" rel="noopener" href="${BA.waLink(o.phone, `Halo ${o.recipient_name}, ini Bergo by Ayu soal pesanan ${o.order_number}.`)}">Chat pembeli</a></div></div></div>
        <form class="kotak form" novalidate style="align-self:start"><h2 style="font-size:23px">Ubah status</h2><p><b>Pembayaran:</b> ${o.payment_method}, ${o.payment_status.toLowerCase()}</p>${field('status', 'Status pesanan', { pilihan: BA.STATUS, value: o.status })}${field('resi', 'Nomor resi (wajib saat Dikirim)', { value: o.tracking_number || '' })}<button class="btn">Simpan Status</button><p class="small muted">Stok berkurang otomatis saat pesanan dibayar dan kembali otomatis saat dibatalkan.</p></form></div>`,
      mount(root) {
        on(root, 'click', '[data-cetak]', (b) => BA.sibuk(b, () => BA.cetak(`${b.dataset.cetak}-${o.order_number}`, b.dataset.cetak === 'label' ? label : invoice)));
        const f = $('form', root); f.addEventListener('submit', async (e) => {
          e.preventDefault(); const d = BA.periksa(f, { resi: (v, x) => x.status === 'Dikirim' && !v && 'Isi nomor resi sebelum mengubah status menjadi Dikirim.' }); if (!d) return;
          if (d.status === 'Dibatalkan' && o.status !== 'Dibatalkan' && !await BA.tanya('Batalkan pesanan ini?', `Pesanan ${o.order_number} dibatalkan dan stoknya dikembalikan.`, 'Batalkan pesanan')) return;
          if (await BA.sibuk($('.btn', f), () => BA.store.updateOrder(o.id, { status: d.status, tracking_number: d.resi }))) { BA.toast('Status pesanan diperbarui'); BA.render(true); }
        });
      }
    };
  }

  BA.admin = async (arg = '') => {
    const [m] = arg.split('-'), ada = HAL[m] ? m : '', hal = await HAL[ada](arg.slice(ada.length + 1) || undefined);
    return {
      title: `${hal.judul} | Admin Bergo by Ayu`,
      html: h`<div class="bar"><a href="#admin"><img src="img/logo.png" alt="Bergo by Ayu"></a><button class="tool" data-sisi aria-label="Buka menu admin" aria-expanded="false">${ic('menu')}</button></div><div class="panel"><nav class="side" aria-label="Menu admin"><a class="logo" href="#admin"><img src="img/logo.png" alt="Bergo by Ayu"></a>${MENU.map(([k, t, i]) => h`<a class="m" href="#admin${k && '-' + k}" ${k === ada ? h`aria-current="page"` : ''}>${ic(i)}${t}</a>`)}<div class="bwh"><a class="m" href="#beranda">${ic('rumah')}Lihat Toko</a><button class="m" data-keluar>${ic('keluar')}Logout</button></div></nav><div class="isi">${hal.balik && h`<p class="remah" style="margin-bottom:10px"><a href="#admin-${hal.balik[0]}">${hal.balik[1]}</a></p>`}<div class="row between"><h1 tabindex="-1" style="overflow-wrap:anywhere">${hal.judul}</h1>${hal.aksi && h`<div class="row">${hal.aksi}</div>`}</div>${hal.html}</div></div>`,
      mount(root) { on(root, 'click', '[data-sisi]', (b) => b.setAttribute('aria-expanded', $('.side', root).classList.toggle('open'))); on(root, 'click', '.side a', () => $('.side', root).classList.remove('open')); on(root, 'click', '[data-keluar]', () => BA.keluar()); if (hal.mount) hal.mount(root); }
    };
  };
})();
