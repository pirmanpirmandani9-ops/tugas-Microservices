const express = require('express');
const path = require('path');
const stompit = require('stompit');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('views'));

// Konfigurasi ActiveMQ
const activemqConfig = {
  host: 'localhost',
  port: 61613,
  connectHeaders: {
    'host': '/',
    'login': 'admin',
    'passcode': 'admin',
    'heart-beat': '5000,5000'
  }
};

// Halaman registrasi
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Endpoint registrasi (Producer)
app.post('/register', (req, res) => {
  const { name, email, prodi } = req.body;
  
  if (!name || !email || !prodi) {
    return res.status(400).json({ error: 'Semua field wajib diisi' });
  }
  
  const userData = {
    id: Date.now(),
    name,
    email,
    prodi,
    registeredAt: new Date().toISOString()
  };
  
  stompit.connect(activemqConfig, (error, connection) => {
    if (error) {
      console.error('Gagal konek ke ActiveMQ:', error.message);
      return res.status(500).json({ error: 'Gagal memproses pendaftaran' });
    }
    
    const frame = connection.send({
      'destination': '/queue/registration_queue',
      'content-type': 'application/json',
      'persistent': 'true'
    });
    
    frame.write(JSON.stringify(userData));
    frame.end();
    connection.disconnect();
    
    console.log(`[Producer] Pesan dikirim untuk: ${email}`);
    res.json({ 
      message: 'Pendaftaran sedang diproses, silakan cek email secara berkala.',
      user: userData
    });
  });
});

app.listen(3000, () => {
  console.log('✅ Producer berjalan di http://localhost:3000');
});