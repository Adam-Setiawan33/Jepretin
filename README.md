# Jepretin, photobooth online

Web statis tanpa proses build, siap dipasang di Netlify, GitHub Pages, Vercel, Cloudflare Pages, atau cPanel.

| Berkas | Isi |
|---|---|
| `index.html` | Struktur halaman |
| `style.css` | Tampilan |
| `config.js` | **Alamat server cadangan untuk foto jarak jauh** |
| `filters.js` | 88 filter dan pengolah gambar WebGL |
| `templates.js` | Jumlah foto, 44 bingkai pertama, stiker, dan cara menggambar bingkai |
| `bingkai.js` | 90 bingkai tambahan dan bentuk hiasannya |
| `app.js` | Kamera, pemotretan, penyimpanan |
| `duo.js` | Sambungan foto jarak jauh (WebRTC) |
| `peerjs.min.js` | PeerJS 1.5.4, lisensi MIT |
| `icon.svg` | Ikon tab browser |
| `demo.js` | Empat foto contoh: tokoh 3D, dirender sendiri dari model dasar VRoid Studio (CC0, bebas dipakai) |

## Coba di komputer
    python -m http.server 8000
Buka http://localhost:8000. Kamera hanya jalan di `localhost` atau alamat `https`.

## Pasang online
**Netlify Drop:** buka https://app.netlify.com/drop, seret folder ini, lalu bagikan alamat https yang muncul.

**GitHub Pages:** unggah semua berkas ke repositori, lalu Settings > Pages > Deploy from a branch > main.

## Foto jarak jauh: pasang server cadangan sendiri (disarankan)
Sebagian jaringan seluler dan kantor memblokir sambungan langsung antar-HP. Di keadaan itu video dan foto dilewatkan server cadangan (TURN). Tanpa pengaturan pun web memakai server umum gratis, tapi server itu dipakai banyak orang dan tidak dijamin selalu hidup.

1. Daftar gratis di https://dashboard.metered.ca/signup?tool=turnserver (paket Open Relay: 20 GB per bulan). Jangan memasukkan kartu pembayaran.
2. Di dasbornya, catat nama aplikasi dan API key untuk TURN.
3. Buka `config.js` dengan Notepad, lalu isi `turnUrl` dengan:
   `https://NAMAAPLIKASI.metered.live/api/v1/turn/credentials?apiKey=APIKEY`
4. Simpan, lalu unggah ulang folder ini ke hosting.
5. Buka web, pilih **Foto jarak jauh**, buka "Susah tersambung? Cek jaringanmu", tekan **Tes sekarang**. Baris "Jalur cadangan milikmu" harus bertuliskan "jalan".

API key di `config.js` bisa dilihat siapa pun yang membuka kode web. Risikonya hanya jatah bulanan terpakai orang lain. Kalau itu terjadi, buat API key baru di dasbor.

Layanan lain juga bisa, asal alamat di `turnUrl` membalas daftar `iceServers` dalam bentuk JSON.

### Cara kerjanya
- Mencoba jalur langsung dulu, lalu jalur cadangan, bergantian sampai enam kali.
- Tiap HP memotret separuhnya sendiri dan mengirim foto aslinya, jadi hasil tetap tajam walau videonya tersendat.
- Kalau putus, menyambung lagi sendiri sampai dua menit dan foto yang belum terkirim diminta ulang.
- Hitung mundur memakai selisih jam kedua HP supaya jepretannya bersamaan.

## Tambah template atau filter
Salin satu baris di `TEMPLATES` (templates.js) atau `FILTERS` (filters.js), lalu ubah nama, warna, dan angkanya. Tambahkan baris baru di akhir daftar supaya pilihan yang tersimpan tidak bergeser.

## Privasi
Foto diolah di browser dan tidak disimpan di server. Pada foto jarak jauh, video dan foto dikirim terenkripsi ke HP teman. Server cadangan hanya meneruskan data terenkripsi itu.
