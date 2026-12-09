# Arah desain TTX Command Center

Dokumen ini mencatat alasan di balik keputusan visual aplikasi, supaya perubahan berikutnya tetap konsisten.

## Konteks pemakaian

Aplikasi dipakai saat latihan tabletop berlangsung: fasilitator menjalankan konsol, peserta dari beberapa instansi menjawab inject di laptop atau ponsel, dan layar penonton diproyeksikan di ruang latihan. Latihan berjalan dua sampai tiga jam, sering di ruangan yang lampunya diredupkan untuk proyektor.

Dial: ENERGY 1 / RHYTHM 1 / MOTION 1. Ini alat kerja ruang kendali: tenang, terbaca, dan konsisten. Gerak hanya untuk menandai perubahan status.

## Keputusan visual

| Keputusan | Alasan |
| --- | --- |
| Tema gelap sebagai bawaan, dengan tombol tema terang | Ruang latihan sering redup untuk proyektor, dan layar gelap tidak menyilaukan selama sesi panjang. Tema terang tersedia untuk ruangan terang dan untuk cetak. |
| Aksen amber (`--accent`) | Menandai satu hal: waktu dan hal yang perlu ditindaklanjuti (jam simulasi, inject yang menunggu respons, tombol aksi utama). Amber dibaca sebagai "perhatian" tanpa terkesan darurat seperti merah. Di tema terang dipakai amber yang lebih gelap (`#9a5600`) agar teksnya lolos kontras 4,5:1. |
| Hijau, merah, biru hanya untuk status | Hijau berjalan atau disetujui, merah ditolak atau eskalasi, biru informasi atau keputusan. Status selalu disertai teks, tidak hanya warna. |
| Ungu dan merah muda hanya untuk kategori kejadian | Dipakai di timeline dan aktivitas untuk membedakan observasi atau pengumuman (ungu) dan pernyataan publik (merah muda). Selalu disertai legenda (`KindLegend`). |
| IBM Plex Sans untuk teks | Huruf humanis dengan bentuk tegas yang tetap jelas di ukuran kecil dan di proyektor, serta mendukung huruf Indonesia dengan baik. |
| IBM Plex Mono untuk jam dan waktu | Angka berlebar sama, jadi jam simulasi tidak bergeser saat berdetak. Dipakai hanya untuk waktu dan angka. |
| Tampilan inject sesuai jenisnya | Email, berita (judul serif), media sosial, log (latar terminal), telepon, dan memo masing-masing punya bentuk sendiri, supaya peserta langsung mengenali sumber informasi seperti dalam insiden nyata. Ini motif identitas utama aplikasi. |
| Radius 6 sampai 12 px, bayangan hanya untuk lapisan di atas halaman | Kartu dan kolom isian rata dengan halaman. Bayangan hanya untuk modal, toast, dan sidebar ponsel yang benar-benar berada di atas konten. |
| Label kapital di layar penonton | Judul kolom layar penonton dibaca dari jarak beberapa meter. Huruf kapital kecil dengan spasi huruf sedang (0,06em) memisahkan kolom tanpa bersaing dengan isi. Di aplikasi biasa label memakai huruf kalimat. |
| Garis tepi kolom isian `--field-line` | Minimal 3:1 terhadap latar agar letak kolom terlihat jelas, termasuk di proyektor. |

## Aturan yang harus dijaga

- Kontras teks minimal 4,5:1 di kedua tema; batas kolom dan kontrol minimal 3:1.
- Target sentuh minimal 44 px di layar sentuh dan lebar di bawah 860 px.
- Animasi berhenti bila pengguna memilih "kurangi gerakan". Tidak ada animasi yang berulang tanpa henti.
- Setiap daftar data menampilkan status memuat, galat (dengan tombol coba lagi), dan keadaan kosong yang menjelaskan langkah berikutnya. Gunakan `DataState` dan `Empty` dengan `hint`.
- Teks UI memakai bahasa Indonesia formal dan tidak memakai tanda pisah panjang.
