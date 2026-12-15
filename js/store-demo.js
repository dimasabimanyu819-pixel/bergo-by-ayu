/* MODE DEMO: semua data disimpan di localStorage browser ini.
   Fungsinya sama persis dengan store-supabase.js sehingga mudah ditukar. */
(() => {
  const KUNCI = 'bergo_demo_v1';
  let mem = null;
  const salin = (x) => JSON.parse(JSON.stringify(x));
  const jeda = (ms = 450) => new Promise((r) => setTimeout(r, ms));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const gagal = (m) => { throw new Error(m); };

  async function sidik(teks, garam) {
    const s = garam + '|' + teks;
    if (window.crypto && crypto.subtle) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
    }
    let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return 'x' + h;
  }

  function contohPesanan(demoId) {
    const pel = [
      { id: 'c1', n: 'Siti (contoh)', k: 'Kota Tangerang', pv: 'Banten', z: '15111' },
      { id: 'c2', n: 'Nadia (contoh)', k: 'Kota Bekasi', pv: 'Jawa Barat', z: '17111' },
      { id: demoId, n: 'Pelanggan Demo', k: 'Kota Tangerang', pv: 'Banten', z: '15111' }
    ];
    const P = BA.SEED_PRODUK, V = P[0].variants;
    const b = (i, q) => ({ product_id: 'p1', variant_id: V[i].id, product_name: P[0].name, color_name: V[i].color_name, quantity: q, price: 45000, subtotal: 45000 * q, image: V[i].images[0] });
    const a = (i, q) => ({ product_id: P[i].id, variant_id: null, product_name: P[i].name, color_name: null, quantity: q, price: P[i].price, subtotal: P[i].price * q, image: P[i].images[0] });
    /* [hari lalu, pelanggan, isi, ekspedisi, layanan, metode, status] */
    return [
      [0, 1, [b(3, 1), a(1, 1)], 'JNE', 'Reguler', 'QRIS', 'Dibayar'],
      [0, 0, [b(0, 2)], 'J&T', 'Reguler', 'Transfer Bank BCA', 'Menunggu Pembayaran'],
      [1, 2, [b(4, 1), a(2, 1)], 'SiCepat', 'Express', 'QRIS', 'Diproses'],
      [2, 0, [b(1, 3)], 'JNE', 'Reguler', 'Transfer Bank BRI', 'Dikirim'],
      [4, 1, [a(3, 2), a(1, 2)], 'J&T', 'Reguler', 'E-Wallet', 'Selesai'],
      [5, 0, [b(2, 2), b(0, 1)], 'JNE', 'Express', 'QRIS', 'Selesai'],
      [9, 2, [b(3, 2)], 'SiCepat', 'Reguler', 'Transfer Bank BCA', 'Selesai'],
      [13, 1, [b(0, 1), b(4, 1), a(2, 1)], 'JNE', 'Reguler', 'QRIS', 'Selesai'],
      [18, 0, [a(1, 3)], 'J&T', 'Reguler', 'E-Wallet', 'Dibatalkan'],
      [22, 1, [b(1, 2)], 'JNE', 'Reguler', 'QRIS', 'Selesai']
    ].map(([h, p, items, courier, service, pay, status], i) => {
      const d = new Date(); d.setDate(d.getDate() - h); if (h) d.setHours(9 + i % 8, 12 + i * 4, 0, 0);
      const c = pel[p], subtotal = items.reduce((s, x) => s + x.subtotal, 0), ongkir = service === 'Express' ? 20000 : 10000;
      const lunas = !['Menunggu Pembayaran', 'Dibatalkan'].includes(status), ymd = BA.ymd(d).slice(2).replace(/-/g, '');
      return { id: 's' + i, is_sample: true, user_id: c.id, order_number: `BA-${ymd}-C${String(i + 1).padStart(3, '0')}`, recipient_name: c.n, phone: '080000000000', email: p === 2 ? 'demo@bergobyu.com' : `contoh${p + 1}@contoh.test`, address: 'Alamat contoh', city: c.k, province: c.pv, postal_code: c.z, note: '', courier, shipping_method: service, shipping_cost: ongkir, payment_method: pay, subtotal, total: subtotal + ongkir, status, payment_status: lunas ? 'Lunas' : status === 'Dibatalkan' ? 'Dibatalkan' : 'Belum dibayar', tracking_number: ['Dikirim', 'Selesai'].includes(status) ? 'CONTOH' + (1000 + i) : '', paid_at: lunas ? d.toISOString() : null, created_at: d.toISOString(), stock_deducted: false, items };
    });
  }

  async function buatAwal() {
    const akun = async (id, full_name, email, pw, is_admin) => ({ id, full_name, email, phone: '', address: '', city: '', province: '', postal_code: '', is_admin, created_at: new Date().toISOString(), garam: id, sandi: await sidik(pw, id) });
    const users = [await akun('u-demo', 'Pelanggan Demo', 'demo@bergobyu.com', 'BergoAyu123', false), await akun('u-admin', 'Admin Bergo', 'kerudungbyayu@gmail.com', 'AdminAyu123', true)];
    return { users, sesi: null, products: salin(BA.SEED_PRODUK), settings: salin(BA.SEED_PENGATURAN), orders: contohPesanan('u-demo'), messages: [], carts: {} };
  }
  const baca = () => { try { const s = localStorage.getItem(KUNCI); if (s) mem = JSON.parse(s); } catch (e) { /* pakai memori */ } return mem; };
  const tulis = () => {
    try { localStorage.setItem(KUNCI, JSON.stringify(mem)); } catch (e) {
      if (e && e.name === 'QuotaExceededError') { baca(); gagal('Penyimpanan browser penuh. Kurangi jumlah foto lalu coba lagi.'); }
    }
  };
  const aman = (u) => { if (!u) return null; const { sandi, garam, ...x } = u; return salin(x); };
  const aktif = () => baca().users.find((u) => u.id === mem.sesi) || null;
  const harusMasuk = () => aktif() || gagal('Sesi berakhir. Silakan masuk lagi.');
  const harusAdmin = () => { const u = harusMasuk(); return u.is_admin ? u : gagal('Hanya admin yang boleh melakukan ini.'); };

  const cariStok = (it) => { const p = mem.products.find((x) => x.id === it.product_id); return it.variant_id ? p && p.variants.find((v) => v.id === it.variant_id) : p; };
  function kurangi(o) {
    if (o.is_sample || o.stock_deducted) return;
    for (const it of o.items) { const s = cariStok(it); if (!s || s.stock < it.quantity) gagal(`Stok ${it.product_name}${it.color_name ? ' ' + it.color_name : ''} tidak cukup.`); }
    o.items.forEach((it) => { cariStok(it).stock -= it.quantity; }); o.stock_deducted = true;
  }
  function kembalikan(o) { if (!o.stock_deducted) return; o.items.forEach((it) => { const s = cariStok(it); if (s) s.stock += it.quantity; }); o.stock_deducted = false; }
  function gantiStatus(o, status) {
    if (['Menunggu Pembayaran', 'Dibatalkan'].includes(status)) {
      kembalikan(o); o.payment_status = status === 'Dibatalkan' ? 'Dibatalkan' : 'Belum dibayar'; o.paid_at = null;
    } else {
      kurangi(o);
      if (o.payment_method === 'COD' && status !== 'Selesai' && status !== 'Dibayar') { o.payment_status = 'Bayar di tempat'; o.paid_at = null; }
      else { o.payment_status = 'Lunas'; o.paid_at = o.paid_at || new Date().toISOString(); }
    }
    o.status = status;
  }

  BA.demoStore = {
    mode: 'demo',
    async init() { if (!baca()) { mem = await buatAwal(); tulis(); } },
    async session() { return aman(aktif()); },
    async register({ full_name, email, password }) {
      await jeda(); baca(); email = email.toLowerCase();
      if (mem.users.some((u) => u.email === email)) gagal('Email ini sudah terdaftar. Silakan masuk.');
      const id = uid(); mem.users.push({ id, full_name, email, phone: '', address: '', city: '', province: '', postal_code: '', is_admin: false, created_at: new Date().toISOString(), garam: id, sandi: await sidik(password, id) });
      mem.sesi = id; tulis(); return { masuk: true };
    },
    async login(email, password) {
      await jeda(); baca(); const u = mem.users.find((x) => x.email === email.toLowerCase());
      if (!u || u.sandi !== await sidik(password, u.garam)) gagal('Email atau password salah. Periksa lagi lalu coba kembali.');
      mem.sesi = u.id; tulis();
    },
    async logout() { baca(); mem.sesi = null; tulis(); },
    async resetRequest(email) { await jeda(); baca(); if (!mem.users.some((u) => u.email === email.toLowerCase())) gagal('Email ini belum terdaftar.'); return { langsung: true }; },
    async setPassword(password, email) {
      await jeda(); baca(); const u = email ? mem.users.find((x) => x.email === email.toLowerCase()) : aktif(); if (!u) gagal('Akun tidak ditemukan.');
      u.sandi = await sidik(password, u.garam); tulis();
    },
    async updateProfile(d) { await jeda(250); const u = harusMasuk(); Object.assign(u, d); tulis(); },

    async products() { return salin(baca().products); },
    async settings() { return salin(baca().settings); },
    async loadCart() { const u = aktif(); return u ? salin(mem.carts[u.id] || []) : []; },
    async saveCart(items) { const u = aktif(); if (u) { mem.carts[u.id] = salin(items); tulis(); } },
    async sendMessage(m) { await jeda(); baca(); mem.messages.unshift({ id: uid(), ...m, created_at: new Date().toISOString() }); tulis(); },

    async createOrder(d) {
      await jeda(700); const u = harusMasuk(); if (!d.items.length) gagal('Keranjang masih kosong.');
      const k = mem.settings.couriers.find((c) => c.name === d.courier && c.active) || gagal('Ekspedisi tidak tersedia.');
      const items = d.items.map(({ product_id, variant_id, quantity }) => {
        const p = mem.products.find((x) => x.id === product_id && x.is_active) || gagal('Ada produk yang sudah tidak dijual.');
        const v = variant_id ? p.variants.find((x) => x.id === variant_id) || gagal('Warna tidak tersedia.') : null;
        if ((v || p).stock < quantity) gagal(`Stok ${p.name}${v ? ' ' + v.color_name : ''} tinggal ${(v || p).stock}.`);
        return { product_id, variant_id: variant_id || null, product_name: p.name, color_name: v ? v.color_name : null, quantity, price: p.price, subtotal: p.price * quantity, image: BA.fotoProduk(p, v) };
      });
      const subtotal = items.reduce((s, x) => s + x.subtotal, 0), shipping_cost = d.shipping_method === 'Express' ? k.express : k.reguler;
      const { items: _, ...data } = d;
      const o = { id: uid(), user_id: u.id, order_number: `BA-${BA.ymd(new Date()).slice(2).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 7).toUpperCase().padEnd(5, '7')}`, ...data, shipping_cost, subtotal, total: subtotal + shipping_cost, status: 'Menunggu Pembayaran', payment_status: 'Belum dibayar', tracking_number: '', paid_at: null, created_at: new Date().toISOString(), stock_deducted: false, items };
      if (d.payment_method === 'COD') gantiStatus(o, 'Diproses');
      mem.orders.unshift(o); tulis(); return salin(o);
    },
    async myOrders() { const u = harusMasuk(); return salin(mem.orders.filter((o) => o.user_id === u.id)).sort(BA.terbaru); },
    async order(no) { const u = harusMasuk(); const o = mem.orders.find((x) => x.order_number === no && (u.is_admin || x.user_id === u.id)); return o ? salin(o) : null; },
    async payOrder(id) {
      await jeda(1600); const u = harusMasuk(); const o = mem.orders.find((x) => x.id === id && x.user_id === u.id) || gagal('Pesanan tidak ditemukan.');
      if (o.status !== 'Menunggu Pembayaran') gagal('Pesanan ini tidak sedang menunggu pembayaran.'); gantiStatus(o, 'Dibayar'); tulis();
    },
    async cancelOrder(id) {
      await jeda(); const u = harusMasuk(); const o = mem.orders.find((x) => x.id === id && x.user_id === u.id);
      if (!o || o.status !== 'Menunggu Pembayaran') gagal('Pesanan ini sudah tidak bisa dibatalkan.'); gantiStatus(o, 'Dibatalkan'); tulis();
    },

    /* ---- khusus admin ---- */
    async allOrders() { harusAdmin(); return salin(mem.orders).sort(BA.terbaru); },
    async updateOrder(id, { status, tracking_number }) { await jeda(300); harusAdmin(); const o = mem.orders.find((x) => x.id === id); if (status !== o.status) gantiStatus(o, status); o.tracking_number = tracking_number; tulis(); },
    async saveProduct(p) {
      await jeda(300); harusAdmin(); p = salin(p); p.variants.forEach((v) => { v.id = v.id || uid(); });
      if (mem.products.some((x) => x.slug === p.slug && x.id !== p.id)) gagal('Sudah ada produk dengan nama itu.');
      const i = mem.products.findIndex((x) => x.id === p.id); if (i < 0) mem.products.push({ ...p, id: uid() }); else mem.products[i] = p; tulis();
    },
    async deleteProduct(id) { await jeda(300); harusAdmin(); mem.products = mem.products.filter((p) => p.id !== id); tulis(); },
    async setStock(list) { await jeda(300); harusAdmin(); list.forEach((x) => { cariStok(x).stock = x.stock; }); tulis(); },
    async customers() { harusAdmin(); const l = mem.users.filter((u) => !u.is_admin).map(aman); mem.orders.forEach((o) => { if (!l.some((u) => u.id === o.user_id)) l.push({ id: o.user_id, full_name: o.recipient_name, email: o.email, phone: o.phone }); }); return l; },
    async messages() { harusAdmin(); return salin(mem.messages); },
    async deleteMessage(id) { harusAdmin(); mem.messages = mem.messages.filter((m) => m.id !== id); tulis(); },
    async saveSettings(s) { await jeda(300); harusAdmin(); mem.settings = salin(s); tulis(); },
    async uploadImage(file) { const b = await BA.kecilkan(file, 720, 0.78); return new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); },
    async clearSamples() { harusAdmin(); mem.orders = mem.orders.filter((o) => !o.is_sample); tulis(); },
    async resetDemo() { harusAdmin(); mem = await buatAwal(); tulis(); }
  };
})();
