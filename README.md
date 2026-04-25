# 🎓 UTS Microservices — Sistem Notifikasi Pendaftaran UMUKA

Proyek microservices sederhana untuk simulasi sistem **pendaftaran mahasiswa** berbasis **message queue**. Ketika mahasiswa mengisi form pendaftaran, data dikirim ke **ActiveMQ** oleh **Producer**, lalu **Consumer** (worker) membaca pesan tersebut dan memproses notifikasi email secara asinkron.

---

## 📐 Arsitektur Sistem

```
┌─────────────────┐        ┌──────────────────────┐        ┌─────────────────────┐
│   Browser       │        │   ActiveMQ Broker     │        │   Consumer (Worker) │
│  (Form HTML)    │        │   localhost:61613      │        │   consumer/worker.js│
│                 │  POST  │                        │  SUB   │                     │
│  Isi Form  ───► │──────► │  /queue/              │──────► │  Proses Notifikasi  │
│  Pendaftaran    │        │  registration_queue    │        │  (simulasi email)   │
└─────────────────┘        └──────────────────────┘        └─────────────────────┘
        ▲                           ▲
        │                           │ SEND
        │                  ┌────────┴────────┐
        └──────────────────│  Producer       │
           HTTP :3000       │  producer/      │
                            │  index.js       │
                            └─────────────────┘
```

**Alur singkat:**
1. User buka browser → isi form → klik Daftar
2. **Producer** (`index.js`) terima request → kirim pesan ke queue ActiveMQ
3. **Consumer** (`worker.js`) dengarkan queue → proses data → tampilkan log notifikasi

---

## 🛠️ Prasyarat (Prerequisites)

Pastikan semua tools berikut sudah terinstall di komputer kamu:

| Tool | Versi Minimum | Keterangan |
|------|--------------|------------|
| [Node.js](https://nodejs.org/) | v14+ | Runtime JavaScript |
| [npm](https://www.npmjs.com/) | v6+ | Sudah termasuk saat install Node.js |
| [Apache ActiveMQ](https://activemq.apache.org/components/classic/download/) | 5.x | Message broker (STOMP protocol) |

### Cek instalasi Node.js & npm
```bash
node -v
npm -v
```

---

## 📁 Struktur Proyek

```
uts-microservices/
├── producer/               # Service pengirim pesan (REST API + UI)
│   ├── views/
│   │   └── index.html      # Halaman form pendaftaran
│   ├── index.js            # Express server + kirim ke queue
│   └── package.json
│
├── consumer/               # Service penerima pesan (background worker)
│   ├── worker.js           # Subscribe queue + proses notifikasi
│   └── package.json
│
└── README.md
```

---

## 🚀 Cara Menjalankan Proyek

Buka **3 terminal terpisah** dan jalankan setiap langkah di terminal masing-masing.

---

### Terminal 1 — Jalankan ActiveMQ

ActiveMQ harus dijalankan **pertama kali** sebelum Producer dan Consumer.

```bash
cd C:\activemq\bin\win64
activemq.bat start
```

> ✅ ActiveMQ berhasil jalan jika muncul log:
> `INFO | ActiveMQ Broker ... started`

Kamu bisa membuka **Web Console ActiveMQ** di:
```
http://localhost:8161/admin
```
- Username: `admin`
- Password: `admin`

---

### Terminal 2 — Jalankan Consumer (Worker)

Consumer harus dijalankan **sebelum** Producer agar siap mendengarkan pesan dari queue.

```bash
cd "d:\work\web project\uts-microservices\consumer"
```

Install dependensi (hanya perlu sekali):
```bash
npm install
```

Jalankan worker:
```bash
npm start
```

> ✅ Consumer berhasil jalan jika muncul output:
> ```
> 🔁 Worker (Consumer) mulai berjalan...
> 📡 Menunggu pesan dari queue: registration_queue
> ```

---

### Terminal 3 — Jalankan Producer (Web Server)

```bash
cd "d:\work\web project\uts-microservices\producer"
```

Install dependensi (hanya perlu sekali):
```bash
npm install
```

Jalankan server:
```bash
npm start
```

> ✅ Producer berhasil jalan jika muncul output:
> ```
> ✅ Producer berjalan di http://localhost:3000
> ```

---

### Langkah 4 — Buka Aplikasi di Browser

Buka browser dan akses:
```
http://localhost:3000
```

Isi form pendaftaran dengan:
- **Nama**: nama mahasiswa
- **Email**: email mahasiswa
- **Program Studi**: prodi yang dipilih

Klik tombol **Daftar**, lalu lihat terminal Consumer untuk melihat log notifikasi seperti:
```
📧 [LOG] Mengirim email verifikasi ke: mahasiswa@email.com...
✅ [LOG] Berhasil! User Budi dari prodi Informatika telah terdaftar.
--- 15:30:00 ---
```

---

## ⚙️ Konfigurasi

Konfigurasi koneksi ActiveMQ ada di kedua file (`producer/index.js` dan `consumer/worker.js`):

```js
const activemqConfig = {
  host: 'localhost',    // ganti jika ActiveMQ di server lain
  port: 61613,          // port STOMP default ActiveMQ
  connectHeaders: {
    login: 'admin',     // username ActiveMQ
    passcode: 'admin',  // password ActiveMQ
  }
};
```

| Parameter | Nilai Default | Keterangan |
|-----------|--------------|------------|
| `host` | `localhost` | Alamat server ActiveMQ |
| `port` | `61613` | Port STOMP ActiveMQ |
| `login` | `admin` | Username broker |
| `passcode` | `admin` | Password broker |
| Queue | `registration_queue` | Nama antrian pesan |
| Port Web | `3000` | Port Producer (Express) |

---

## ❗ Troubleshooting

### ❌ Error: `Gagal konek ke ActiveMQ`
- Pastikan ActiveMQ sudah dijalankan di Terminal 1
- Cek apakah port `61613` tidak diblokir firewall
- Pastikan username/password di config sesuai (`admin`/`admin`)

### ❌ Error: `Cannot find module 'stompit'` atau `'express'`
- Belum install dependensi. Jalankan `npm install` di folder yang sesuai

### ❌ Halaman tidak bisa diakses di `localhost:3000`
- Pastikan Producer (Terminal 3) sudah berjalan
- Coba akses `http://127.0.0.1:3000`

### ❌ Pesan tidak muncul di Consumer
- Pastikan Consumer (Terminal 2) dijalankan **sebelum** mengirim form
- Cek queue di Web Console ActiveMQ: `http://localhost:8161/admin/queues.jsp`

---

## 🧰 Teknologi yang Digunakan

| Teknologi | Peran |
|-----------|-------|
| **Node.js** | Runtime JavaScript server-side |
| **Express.js** | Web framework untuk Producer (REST API) |
| **Apache ActiveMQ** | Message broker (antrian pesan) |
| **stompit** | Library client STOMP untuk Node.js |
| **STOMP Protocol** | Protokol komunikasi dengan ActiveMQ |

---

## 👨‍💻 Informasi

> **UTS — Mata Kuliah Pemrograman Berbasis Microservices**  
> Universitas Muhamadiyah Karanganyar (UMUKA)