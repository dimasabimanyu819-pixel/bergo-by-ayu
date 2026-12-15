/* MODE SUPABASE: aktif otomatis jika js/config.js sudah diisi. */
(() => {
  let sb, pengguna = null;
  const PESAN = [
    [/invalid login credentials/i, 'Email atau password salah. Periksa lagi lalu coba kembali.'],
    [/email not confirmed/i, 'Email belum dikonfirmasi. Buka tautan konfirmasi di kotak masuk Anda.'],
    [/already registered/i, 'Email ini sudah terdaftar. Silakan masuk.'],
    [/rate limit|security purposes/i, 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'],
    [/duplicate key.*slug/i, 'Sudah ada produk dengan nama itu.'],
    [/row-level security|permission denied/i, 'Anda tidak punya izin untuk tindakan ini.'],
    [/failed to fetch|network/i, 'Tidak bisa terhubung ke server. Periksa koneksi internet Anda.']
  ];
  const ok = ({ data, error }) => {
    if (error) { console.error(error); const m = PESAN.find(([r]) => r.test(error.message)); throw new Error(m ? m[1] : error.message); }
    return data;
  };
  const muatSkrip = (src) => new Promise((r, x) => { const s = document.createElement('script'); s.src = src; s.onload = r; s.onerror = () => x(new Error('Pustaka Supabase gagal dimuat. Periksa koneksi internet.')); document.head.append(s); });
  const POLA = '*, items:order_items(*)';
  const rapikan = (o) => ({ ...o, items: (o.items || []).map((i) => ({ ...i, image: i.image_url })) });

  async function muatPengguna() {
    const { data } = await sb.auth.getSession(); const u = data.session && data.session.user;
    if (!u) { pengguna = null; return null; }
    const [p, a] = await Promise.all([sb.from('profiles').select('*').eq('id', u.id).maybeSingle(), sb.rpc('has_role', { p_role: 'admin' })]);
    pengguna = { phone: '', address: '', city: '', province: '', postal_code: '', full_name: '', ...(ok(p) || {}), id: u.id, email: u.email, is_admin: ok(a) === true };
    return pengguna;
  }

  BA.supabaseStore = {
    mode: 'supabase',
    async init() {
      await muatSkrip('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
      sb = window.supabase.createClient(BA_CONFIG.SUPABASE_URL, BA_CONFIG.SUPABASE_ANON_KEY);
      sb.auth.onAuthStateChange((e) => { if (e === 'PASSWORD_RECOVERY') setTimeout(() => { location.hash = 'password-baru'; }, 0); });
      await sb.auth.getSession();
    },
    session: muatPengguna,
    async register({ full_name, email, password }) {
      const d = ok(await sb.auth.signUp({ email, password, options: { data: { full_name }, emailRedirectTo: location.href.split('#')[0] } }));
      if (d.user && d.user.identities && !d.user.identities.length) throw new Error('Email ini sudah terdaftar. Silakan masuk.');
      return { masuk: !!d.session };
    },
    async login(email, password) { ok(await sb.auth.signInWithPassword({ email, password })); },
    async logout() { await sb.auth.signOut(); pengguna = null; },
    async resetRequest(email) { ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split('#')[0] })); return { langsung: false }; },
    async setPassword(password) { ok(await sb.auth.updateUser({ password })); },
    async updateProfile(d) { const { full_name, phone, address, city, province, postal_code } = d; ok(await sb.from('profiles').update({ full_name, phone, address, city, province, postal_code }).eq('id', pengguna.id)); },

    async products() {
      const d = ok(await sb.from('products').select('*, variants:product_variants(*)').order('created_at'));
      return d.map((p) => ({ ...p, images: p.images || [], variants: p.variants.sort((a, b) => a.sort_order - b.sort_order) }));
    },
    async settings() { const d = ok(await sb.from('store_settings').select('data').eq('id', 1).maybeSingle()); return { ...BA.SEED_PENGATURAN, ...(d ? d.data : {}) }; },
    async loadCart() { if (!pengguna) return []; const d = ok(await sb.from('carts').select('items').eq('user_id', pengguna.id).maybeSingle()); return d ? d.items : []; },
    async saveCart(items) { if (pengguna) ok(await sb.from('carts').upsert({ user_id: pengguna.id, items, updated_at: new Date().toISOString() })); },
    async sendMessage(m) { ok(await sb.from('messages').insert(m)); },

    /* Harga, ongkir, dan stok dihitung di server, bukan dari browser */
    async createOrder(d) { const no = ok(await sb.rpc('buat_pesanan', { d })); return this.order(no); },
    async myOrders() { return ok(await sb.from('orders').select(POLA).eq('user_id', pengguna.id).order('created_at', { ascending: false })).map(rapikan); },
    async order(no) { const d = ok(await sb.from('orders').select(POLA).eq('order_number', no).maybeSingle()); return d && rapikan(d); },
    async payOrder(id) { await new Promise((r) => setTimeout(r, 1200)); ok(await sb.rpc('simulasi_bayar', { p_order: id })); },
    async cancelOrder(id) { ok(await sb.rpc('batalkan_pesanan', { p_order: id })); },

    async allOrders() { return ok(await sb.from('orders').select(POLA).order('created_at', { ascending: false })).map(rapikan); },
    async updateOrder(id, { status, tracking_number }) { ok(await sb.rpc('admin_ubah_pesanan', { p_order: id, p_status: status, p_resi: tracking_number })); },
    async saveProduct(p) {
      const { variants, id, slug, name, category, price, material, description, images, stock, is_active } = p;
      const baris = { slug, name, category, price, material, description, images, image_url: images[0] || (variants[0] && variants[0].images[0]) || '', stock, is_active };
      const s = id ? ok(await sb.from('products').update(baris).eq('id', id).select('id').single()) : ok(await sb.from('products').insert(baris).select('id').single());
      const lama = ok(await sb.from('product_variants').select('id').eq('product_id', s.id)).map((v) => v.id), tetap = variants.map((v) => v.id);
      const buang = lama.filter((v) => !tetap.includes(v)); if (buang.length) ok(await sb.from('product_variants').delete().in('id', buang));
      for (const [i, v] of variants.entries()) {
        const b = { product_id: s.id, color_name: v.color_name, color_code: v.color_code, stock: v.stock, description: v.description, images: v.images, sort_order: i };
        ok(v.id ? await sb.from('product_variants').update(b).eq('id', v.id) : await sb.from('product_variants').insert(b));
      }
    },
    async deleteProduct(id) { ok(await sb.from('products').delete().eq('id', id)); },
    async setStock(list) { for (const x of list) ok(x.variant_id ? await sb.from('product_variants').update({ stock: x.stock }).eq('id', x.variant_id) : await sb.from('products').update({ stock: x.stock }).eq('id', x.product_id)); },
    async customers() { const [p, r] = await Promise.all([sb.from('profiles').select('*').order('created_at'), sb.from('user_roles').select('user_id').eq('role', 'admin')]); const a = ok(r).map((x) => x.user_id); return ok(p).filter((x) => !a.includes(x.id)); },
    async messages() { return ok(await sb.from('messages').select('*').order('created_at', { ascending: false })); },
    async deleteMessage(id) { ok(await sb.from('messages').delete().eq('id', id)); },
    async saveSettings(s) { ok(await sb.from('store_settings').upsert({ id: 1, data: s })); },
    async uploadImage(file) {
      const b = await BA.kecilkan(file, 1200, 0.85), nama = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      ok(await sb.storage.from('produk').upload(nama, b, { contentType: 'image/jpeg' })); return sb.storage.from('produk').getPublicUrl(nama).data.publicUrl;
    }
  };
})();
