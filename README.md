# Jepretin, photobooth online

web photobooth free 24 jam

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


### Cara kerjanya
- Mencoba jalur langsung dulu, lalu jalur cadangan, bergantian sampai enam kali.
- Tiap HP memotret separuhnya sendiri dan mengirim foto aslinya, jadi hasil tetap tajam walau videonya tersendat.
- Kalau putus, menyambung lagi sendiri sampai dua menit dan foto yang belum terkirim diminta ulang.
- Hitung mundur memakai selisih jam kedua HP supaya jepretannya bersamaan.

