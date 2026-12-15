/* Data awal toko. Dipakai oleh mode demo; versi Supabase ada di supabase/02_data_awal.sql */
window.BA = {};

BA.STATUS = ['Menunggu Pembayaran', 'Dibayar', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];
BA.KATEGORI = ['Kerudung Bergo', 'Aksesoris'];
BA.BATAS_STOK = 10;

BA.DESKRIPSI = 'Bergo by Ayu merupakan toko fashion muslimah yang menyediakan berbagai pilihan kerudung bergo dan aksesoris hijab untuk melengkapi serta mempercantik penampilan. Kami menghadirkan produk dengan desain simpel, nyaman digunakan, pilihan warna menarik, dan harga terjangkau untuk menemani berbagai aktivitas sehari-hari. Melalui produk yang praktis dan stylish, Bergo by Ayu ingin membantu setiap perempuan tampil lebih percaya diri, anggun, dan nyaman dengan gaya hijabnya sendiri.';

BA.SEED_PRODUK = [
  { id: 'p1', slug: 'kerudung-bergo', name: 'Kerudung Bergo By Ayu', category: 'Kerudung Bergo', price: 45000, material: 'Rayon', stock: 0, is_active: true, images: [],
    description: 'Kerudung bergo praktis dengan desain simpel dan nyaman digunakan untuk aktivitas sehari-hari. Tersedia dalam pilihan warna yang cantik dan mudah dipadukan dengan berbagai outfit.',
    variants: [
      { id: 'v1', color_name: 'Black', color_code: '#1D1B1F', stock: 50, images: ['img/bergo-black.jpg'], description: 'Warna hitam klasik yang memberikan kesan elegan, simpel, dan tidak lekang oleh waktu. Cocok untuk berbagai suasana dan mudah dipadukan dengan outfit apa pun.' },
      { id: 'v2', color_name: 'Prafucino', color_code: '#8F7467', stock: 50, images: ['img/bergo-prafucino.jpg'], description: 'Warna cokelat lembut dengan nuansa hangat yang memberikan kesan kalem dan natural. Pilihan tepat untuk tampilan manis, sederhana, dan tetap stylish.' },
      { id: 'v3', color_name: 'Navy', color_code: '#23264A', stock: 50, images: ['img/bergo-navy.jpg'], description: 'Warna biru gelap yang memberikan kesan dewasa, elegan, dan berkelas. Cocok untuk kamu yang ingin tampil rapi dengan sentuhan warna yang tidak terlalu mencolok.' },
      { id: 'v4', color_name: 'Rose', color_code: '#C9A3AE', stock: 50, images: ['img/bergo-rose.jpg'], description: 'Warna merah muda dengan kesan lembut dan feminin. Memberikan tampilan yang manis, fresh, dan anggun untuk menemani aktivitas sehari-hari.' },
      { id: 'v5', color_name: 'Cream', color_code: '#DCCFC8', stock: 50, images: ['img/bergo-cream.jpg'], description: 'Warna krem yang lembut dan netral, memberikan kesan bersih, minimalis, dan elegan. Mudah dipadukan dengan berbagai warna pakaian untuk tampilan yang lebih effortless.' }
    ] },
  { id: 'p2', slug: 'earrings-hijab', name: 'Earrings Hijab', category: 'Aksesoris', price: 10000, material: '', stock: 20, is_active: true, images: ['img/earrings-hijab.jpg'], variants: [],
    description: 'Earrings Hijab merupakan aksesoris khusus untuk mempercantik tampilan hijab dengan memberikan sentuhan manis dan elegan. Desain menarik yang cocok digunakan untuk acara formal maupun kegiatan sehari-hari.' },
  { id: 'p3', slug: 'lace-headscarf', name: 'Lace Headscarf', category: 'Aksesoris', price: 20000, material: '', stock: 15, is_active: true, images: ['img/lace-headscarf.jpg'], variants: [],
    description: 'Lace Headscarf adalah tambahan detail renda yang memberikan kesan feminin, anggun, dan elegan. Cocok untuk kamu yang ingin tampil lebih cantik dengan sentuhan renda yang lembut dan tidak berlebihan.' },
  { id: 'p4', slug: 'snap-clips-hijab', name: 'Snap Clips Hijab', category: 'Aksesoris', price: 15000, material: '', stock: 25, is_active: true, images: ['img/snap-clips-hijab.jpg'], variants: [],
    description: 'Snap Clips Hijab merupakan aksesoris berupa jepit kecil yang dapat digunakan untuk mempercantik sekaligus membantu merapikan tampilan hijab. Hiasan menarik sehingga membuat penampilan terlihat lebih rapi dan stylish.' }
];

/* Nomor rekening sengaja nol: ganti lewat Admin > Pengaturan Toko */
BA.SEED_PENGATURAN = {
  whatsapp: '012345678910', email: 'kerudungbyayu@gmail.com', instagram: 'bergobyayu_',
  banks: [
    { name: 'BCA', number: '0000000000', holder: 'Bergo by Ayu' },
    { name: 'BRI', number: '000000000000000', holder: 'Bergo by Ayu' },
    { name: 'Mandiri', number: '0000000000000', holder: 'Bergo by Ayu' }
  ],
  qris_image: '', ewallet: 'DANA, OVO, GoPay, ShopeePay', cod: true,
  couriers: [
    { name: 'JNE', active: true, reguler: 10000, express: 20000 },
    { name: 'J&T', active: true, reguler: 10000, express: 20000 },
    { name: 'SiCepat', active: true, reguler: 10000, express: 20000 },
    { name: 'AnterAja', active: true, reguler: 10000, express: 20000 },
    { name: 'Pos Indonesia', active: false, reguler: 10000, express: 20000 }
  ]
};

BA.PROVINSI = ['Aceh','Sumatera Utara','Sumatera Barat','Riau','Kepulauan Riau','Jambi','Sumatera Selatan','Kepulauan Bangka Belitung','Bengkulu','Lampung','DKI Jakarta','Banten','Jawa Barat','Jawa Tengah','DI Yogyakarta','Jawa Timur','Bali','Nusa Tenggara Barat','Nusa Tenggara Timur','Kalimantan Barat','Kalimantan Tengah','Kalimantan Selatan','Kalimantan Timur','Kalimantan Utara','Sulawesi Utara','Gorontalo','Sulawesi Tengah','Sulawesi Barat','Sulawesi Selatan','Sulawesi Tenggara','Maluku','Maluku Utara','Papua','Papua Barat','Papua Barat Daya','Papua Selatan','Papua Tengah','Papua Pegunungan'];
