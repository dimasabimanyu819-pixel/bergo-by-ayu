/* Alat bantu tampilan: template aman, format, ikon, toast, dialog, formulir */
(() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nilai = (v) => v == null || v === false || v === true ? '' : Array.isArray(v) ? v.map(nilai).join('') : v.__h !== undefined ? v.__h : esc(v);
  /* h`...` otomatis mengamankan semua nilai yang disisipkan */
  const h = (st, ...v) => ({ __h: st.reduce((a, s, i) => a + nilai(v[i - 1]) + s) });
  BA.h = h; BA.isi = (el, x) => { el.innerHTML = nilai(x); };

  BA.rp = (n) => 'Rp' + Math.round(n || 0).toLocaleString('id-ID');
  const dua = (n) => String(n).padStart(2, '0');
  BA.ymd = (d) => { d = new Date(d); return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`; };
  BA.tgl = (d, jam) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) + (jam ? ', ' + new Date(d).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '');
  BA.terbaru = (a, b) => b.created_at.localeCompare(a.created_at);
  BA.slug = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  BA.hex = (c) => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#EBC9CC';
  BA.muda = (c, t = 0.78) => { const n = parseInt(BA.hex(c).slice(1), 16); return 'rgb(' + [[n >> 16, 255], [n >> 8 & 255, 244], [n & 255, 240]].map(([x, y]) => Math.round(x + (y - x) * t)).join(',') + ')'; };
  const KOSONG = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#F8E8E7"/><path d="M200 120c-66 0-98 52-98 118 0 80-34 110-34 150 60 26 204 26 264 0 0-40-34-70-34-150 0-66-32-118-98-118z" fill="#EBC9CC"/><ellipse cx="200" cy="222" rx="50" ry="62" fill="#FFF9F5"/></svg>');
  BA.fotoProduk = (p, v) => (v && v.images[0]) || (p && p.images[0]) || (p && p.variants[0] && p.variants[0].images[0]) || KOSONG;
  document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG' && e.target.src !== KOSONG) e.target.src = KOSONG; }, true);
  BA.waLink = (no, teks) => { let n = String(no).replace(/\D/g, ''); if (n[0] === '0') n = '62' + n.slice(1); return `https://wa.me/${n}${teks ? '?text=' + encodeURIComponent(teks) : ''}`; };
  BA.igNama = (s) => String(s).replace(/^@/, '');

  const IK = {
    kiri: '<path d="m14.500 5-7 7 7 7"/>', kanan: '<path d="m9.500 5 7 7-7 7"/>',
    rumah: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', kotak: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', tas: '<path d="M5 8h14l1 12H4zM9 10V7a3 3 0 0 1 6 0v3"/>',
    nota: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', orang: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.5-4.500 4-6.500 8-6.500s7.500 2 8 6.500"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    hati: '<path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z"/>', kain: '<path d="M5 4c5 3 9-2 14 1v13c-5-3-9 2-14-1zM5 9c5 3 9-2 14 1"/>', palet: '<path d="M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.300-2.500-.8-1.200 0-2.500 1.700-2.500h2.500A3.500 3.500 0 0 0 21 12.500C21 7 17 3 12 3z"/><path d="M8 11h.01M11 7.500h.01M15.500 8.500h.01"/>', cepat: '<path d="M13 3 5 14h6l-1 7 9-12h-7z"/>',
    grafik: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>', stok: '<path d="m12 3 8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10"/>', gir: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', keluar: '<path d="M14 4H5v16h9M10 12h10M17 8l4 4-4 4"/>', orang2: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.3-4 3-6 6.500-6s6.200 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.300 2.700 3.500 5.500"/>'
  };
  BA.ic = (n) => ({ __h: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>` });

  BA.toast = (pesan, { err, href, label } = {}) => {
    const t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : '');
    BA.isi(t, h`<span>${pesan}</span>${href && h`<a href="${href}">${label}</a>`}`);
    const k = document.getElementById('toast'); k.append(t); while (k.children.length > 2) k.firstChild.remove(); setTimeout(() => t.remove(), err ? 6000 : 3600);
  };
  BA.tanya = (judul, isi, ya = 'Ya, lanjutkan', bahaya = true) => new Promise((r) => {
    const d = document.createElement('dialog');
    BA.isi(d, h`<form method="dialog" class="stack"><h3>${judul}</h3><p>${isi}</p><div class="row"><button class="btn ${bahaya ? 'danger' : ''}" value="ya">${ya}</button><button class="btn alt" value="tidak" autofocus>Kembali</button></div></form>`);
    document.body.append(d); d.addEventListener('close', () => { r(d.returnValue === 'ya'); d.remove(); }); d.showModal();
  });
  BA.on = (root, ev, sel, fn) => root.addEventListener(ev, (e) => { const t = e.target.closest(sel); if (t && root.contains(t)) fn(t, e); });
  /* Jalankan aksi dengan status memuat pada tombol dan pesan gagal yang jelas */
  BA.sibuk = async (btn, fn) => {
    if (btn && btn.classList.contains('busy')) return false;
    if (btn) { btn.classList.add('busy'); btn.setAttribute('aria-busy', 'true'); }
    try { await fn(); return true; } catch (e) { console.error(e); BA.toast(e.message || 'Terjadi kesalahan. Coba lagi.', { err: true }); return false; }
    finally { if (btn) { btn.classList.remove('busy'); btn.removeAttribute('aria-busy'); } }
  };

  BA.field = (name, label, { type = 'text', value = '', opt, area, auto, mode, ph, pilihan, min, kosong } = {}) => h`<label class="field"><span>${label}${opt && h` <small class="muted">(opsional)</small>`}</span>${
    pilihan ? h`<select class="in" name="${name}" autocomplete="${auto || 'off'}">${kosong && h`<option value="">${kosong}</option>`}${pilihan.map((x) => h`<option ${x === value ? h`selected` : ''}>${x}</option>`)}</select>`
      : area ? h`<textarea class="in" name="${name}" autocomplete="${auto || 'off'}" placeholder="${ph || ''}">${value}</textarea>`
        : type === 'password' ? h`<span class="sandi"><input class="in" type="password" name="${name}" autocomplete="${auto || 'off'}"><button type="button" data-lihat>Tampilkan</button></span>`
          : h`<input class="in" type="${type}" name="${name}" value="${value}" autocomplete="${auto || 'off'}" inputmode="${mode || (type === 'email' ? 'email' : 'text')}" placeholder="${ph || ''}" ${min !== undefined ? h`min="${min}"` : ''}>`}</label>`;
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-lihat]'); if (!b) return; const i = b.previousElementSibling, t = i.type === 'password'; i.type = t ? 'text' : 'password'; b.textContent = t ? 'Sembunyikan' : 'Tampilkan'; });

  BA.ATURAN = {
    wajib: (v, l) => !v && `${l} wajib diisi.`,
    email: (v) => !v ? 'Email wajib diisi.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && 'Format email belum benar. Contoh: nama@email.com',
    hp: (v) => !v ? 'Nomor WhatsApp wajib diisi.' : !/^(\+?62|0)8\d{7,12}$/.test(v.replace(/[\s-]/g, '')) && 'Nomor belum benar. Contoh: 081234567890',
    pos: (v) => !/^\d{5}$/.test(v) && 'Kode pos terdiri dari 5 angka.',
    sandi: (v) => (v.length < 8 || !/[a-z]/i.test(v) || !/\d/.test(v)) && 'Password minimal 8 karakter, berisi huruf dan angka.'
  };
  /* aturan: { namaKolom: (nilai, semua) => pesan salah | false } */
  BA.periksa = (form, aturan) => {
    const d = {}; new FormData(form).forEach((v, k) => { if (typeof v === 'string') d[k] = /sandi/.test(k) ? v : v.trim(); });
    form.querySelectorAll('.salah').forEach((x) => x.remove()); form.querySelectorAll('[aria-invalid]').forEach((x) => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
    let pertama = null;
    for (const [k, cek] of Object.entries(aturan)) {
      const pesan = cek(d[k] || '', d); if (!pesan) continue;
      let el = form.elements[k]; if (el instanceof RadioNodeList) el = el[0]; const s = document.createElement('span'); s.className = 'salah'; s.id = 'salah-' + k; s.textContent = pesan;
      if (el) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', s.id); (el.closest('.opsi') || el.closest('.sandi') || el).after(s); pertama = pertama || el; }
    }
    if (pertama) { pertama.focus(); return null; } return d;
  };
  document.addEventListener('input', (e) => { const i = e.target; if (i.getAttribute && i.getAttribute('aria-invalid')) { i.removeAttribute('aria-invalid'); const s = document.getElementById(i.getAttribute('aria-describedby')); if (s) s.remove(); } });

  BA.kecilkan = (file, maks, mutu) => new Promise((r, x) => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return x(new Error('Pilih foto berformat JPG, PNG, atau WebP.'));
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const s = Math.min(1, maks / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob((b) => b ? r(b) : x(new Error('Foto gagal diproses.')), 'image/jpeg', mutu); };
    im.onerror = () => x(new Error('Foto tidak bisa dibuka.')); im.src = u;
  });

  /* Di halaman Claude, unduhan dan cetak harus lewat izin penampil */
  Object.defineProperty(BA, 'diClaude', { get: () => !!(window.claude && window.claude.use) });
  BA.unduh = async (nama, isi) => {
    if (BA.diClaude) { const d = await window.claude.use('downloads'); if (!d) throw new Error('Unduhan tidak tersedia di tampilan ini.'); try { await d.save({ filename: nama, data: isi }); } catch (e) { if (e.code !== 'declined') throw new Error('File gagal diunduh. Coba lagi.'); return; } }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: nama.endsWith('.csv') ? 'text/csv' : 'text/html' })); a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    BA.toast(`${nama} diunduh`);
  };
  BA.cetak = async (nama, x) => {
    const gaya = '<style>.lbl{font:15px/1.5 Arial,sans-serif;color:#000;max-width:640px;margin:20px auto;border:2px solid #000;padding:22px}.lbl h1{font:700 24px Georgia,serif;margin:0}.lbl table{width:100%;border-collapse:collapse;margin-top:14px}.lbl th,.lbl td{border-bottom:1px solid #999;padding:6px 4px;text-align:left}.lbl .r{text-align:right}.lbl hr{border:0;border-top:1px dashed #000;margin:14px 0}.lbl b.gd{font-size:20px}</style>';
    if (BA.diClaude) return BA.unduh(nama + '.html', '<!DOCTYPE html><html lang="id"><meta charset="utf-8"><title>' + esc(nama) + '</title>' + gaya + nilai(x));
    let c = document.getElementById('cetak'); if (!c) { c = document.createElement('div'); c.id = 'cetak'; document.body.append(c); } c.innerHTML = gaya + nilai(x); window.print();
  };
  BA.tagStatus = (s) => h`<span class="tag ${{ 'Menunggu Pembayaran': 'warn', Dibatalkan: 'err', Selesai: 'ok', Dibayar: 'ok' }[s] || ''}">${s}</span>`;
  BA.tagStok = (n) => n <= 0 ? h`<span class="tag err">Habis</span>` : n < BA.BATAS_STOK ? h`<span class="tag warn">Sisa ${n}</span>` : h`<span class="tag">Stok ${n}</span>`;
})();
