/* =====================================================================
   KONEKSI SUPABASE
   Biarkan kosong  -> website berjalan dalam MODE DEMO (data di browser).
   Isi keduanya    -> website memakai Supabase (akun, produk, dan pesanan asli).
   Ambil dari Supabase: Project Settings > API Keys dan Data API.
   Pakai hanya kunci publik (anon / publishable).
   JANGAN PERNAH menaruh kunci service_role / secret di sini.
   ===================================================================== */
window.BA_CONFIG = {
  SUPABASE_URL: 'https://vrostjunhatkvrfymhmg.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_qDscVjulcXMs-fjFu-TVHQ_2CGkifCa'
};
