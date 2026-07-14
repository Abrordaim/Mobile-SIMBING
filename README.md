# SIMBING — Mobile-App (React Native & Expo Client)

Aplikasi mobile SIMBING dibangun menggunakan **React Native** dengan **Expo** untuk mempermudah Mahasiswa dan Dosen mengakses bimbingan skripsi dan menerima push notification langsung di smartphone mereka.

---

## 📋 1. Analisis Kebutuhan Sistem

### 1.1 Kebutuhan Perangkat Lunak & Keras (Prerequisites)
Sebelum menjalankan aplikasi, pastikan Anda telah memiliki:
- **Node.js**: Versi `>= 18`
- **npm** atau **yarn**
- **Android Studio / Xcode**: Untuk menjalankan emulator/simulator lokal.
- **Expo Go (Aplikasi Mobile)**: Pasang aplikasi "Expo Go" dari Play Store atau App Store pada device fisik jika ingin melakukan testing langsung tanpa emulator.
- **Akun Expo**: Untuk mengelola push notification menggunakan Expo Push Service (opsional untuk basic local running).

---

## ✨ 2. Fitur Utama Mobile-App

1. **Dashboard Khusus Per-Role**:
   - **Mahasiswa**: Statistik bimbingan, bar progress skripsi, daftar riwayat pengajuan, dan jadwal bimbingan terdekat.
   - **Dosen**: Ringkasan mahasiswa bimbingan aktif, daftar pengajuan yang perlu di-review, dan jadwal bimbingan mendatang.
2. **Review & Keputusan**: Dosen dapat membaca detail pengajuan dan memberikan status persetujuan atau revisi secara mobile.
3. **Chat Thread Diskusi**: Diskusi interaktif langsung per dokumen bimbingan dengan dosen/mahasiswa.
4. **Reschedule & Batal Pertemuan**: Mahasiswa dan dosen dapat melakukan konfirmasi, penolakan, pembatalan, atau penjadwalan ulang konsultasi dari handphone.
5. **Real-time Push Notifications**: Menerima pemberitahuan push langsung saat ada pengajuan baru, keputusan dosen, komentar baru, atau perubahan jadwal bimbingan.
6. **Keamanan**: Penyimpanan token autentikasi berbasis `expo-secure-store`.

---

## ⚙️ 3. Langkah Konfigurasi & Cara Menjalankan

Ikuti langkah-langkah berikut untuk menjalankan aplikasi mobile secara lokal:

### Langkah 1: Instal Dependensi
Masuk ke direktori `mobile-app` dan pasang modul Node:
```bash
cd mobile-app
npm install
```

### Langkah 2: Hubungkan Aplikasi ke Laravel Server (Web-App)
Aplikasi mobile perlu berkomunikasi dengan REST API Laravel. Buka file `services/api.ts` dan ubah konstanta `BASE_URL` sesuai lingkungan Anda:

```typescript
// services/api.ts
// Gunakan IP lokal mesin komputer Anda agar physical device dapat mengaksesnya
const BASE_URL = "http://192.168.x.x:8000/api"; 

// Catatan: 
// - Gunakan "http://10.0.2.2:8000/api" jika menggunakan Emulator Android bawaan.
// - Gunakan IP lokal host (misal http://192.168.1.10:8000/api) jika menggunakan device fisik (pastikan handphone dan PC berada dalam satu jaringan Wi-Fi yang sama).
```

### Langkah 3: Setup Environment Variables
Sebelum menjalankan aplikasi, Anda perlu menyiapkan konfigurasi environment variables lokal:
1. Salin berkas `.env.example` dan ubah namanya menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Buka `.env.local` dan masukkan Web Client ID Google Anda (didapat dari Google Cloud Console/Firebase Console):
   ```env
   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-google-web-client-id-here
   ```
   *Catatan: Pastikan menuliskan nilainya tanpa tanda kutip ganda (`"`) dan tanpa titik koma (`;`) di akhir.*

### Langkah 4: Setup Google Services (Firebase) & Admin SDK
Untuk menjaga keamanan kredensial, berkas sensitif berikut telah diabaikan dari pelacakan Git (`.gitignore`):
* `google-services.json` (Konfigurasi aplikasi Google Services/Firebase Android client)
* `simbing-app-firebase-adminsdk-fbsvc-*.json` (Private Key akun Firebase Admin SDK)

Jika Anda ingin men-deploy mandiri:
1. Unduh `google-services.json` dari Firebase Console proyek Anda, lalu tempatkan di root folder `mobile-app/`.
2. Jika ada perubahan pada konfigurasi, jalankan Expo dengan flag membersihkan cache:
   ```bash
   npx expo start -c
   ```

### Langkah 5: Jalankan Aplikasi
Jalankan perintah bundler Expo:
```bash
npx expo start
```
Atau jalankan dengan opsi LAN jika menggunakan device fisik:
```bash
npx expo start --lan
```

### Langkah 6: Buka Aplikasi di Device
Di terminal Anda, akan muncul **QR Code**. 
- **Android (Device Fisik)**: Buka aplikasi **Expo Go**, pilih opsi scan QR code, lalu scan QR code yang muncul di terminal Anda.
- **iOS (Device Fisik)**: Buka aplikasi **Kamera**, scan QR code tersebut, lalu ketuk link untuk membuka di Expo Go.
- **Android Emulator**: Tekan tombol `a` pada terminal saat bundler berjalan.
- **iOS Simulator**: Tekan tombol `i` pada terminal saat bundler berjalan.

---

## 💡 4. Pemecahan Masalah (Troubleshooting)

- **Network Error (Tidak dapat terhubung ke server)**:
  1. Pastikan server Laravel Anda sudah menyala dengan menjalankan `php artisan serve --host=0.0.0.0`.
  2. Pastikan handphone Anda dan komputer berada pada jaringan Wi-Fi/Hotspot yang sama.
  3. Cek kembali `BASE_URL` di `services/api.ts` apakah sudah menggunakan alamat IP lokal yang benar.
- **Push Notification Tidak Masuk ke Mobile**:
  1. Pastikan Anda telah mengizinkan notifikasi untuk aplikasi Expo Go di pengaturan smartphone Anda.
  2. Pastikan tabel `users` pada database backend menyimpan nilai token `expo_push_token` milik user yang bersangkutan.
  3. Pastikan server backend menjalankan worker antrean (`php artisan queue:listen`) karena pengiriman push notification diproses via queue.
