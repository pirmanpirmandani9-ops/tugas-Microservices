const stompit = require('stompit');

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

console.log('🔁 Worker (Consumer) mulai berjalan...');
console.log('📡 Menunggu pesan dari queue: registration_queue\n');

stompit.connect(activemqConfig, (error, connection) => {
  if (error) {
    console.error('❌ Gagal konek ke ActiveMQ:', error.message);
    process.exit(1);
  }
  
  const subscribeHeaders = {
    'destination': '/queue/registration_queue',
    'ack': 'client-individual'
  };
  
  connection.subscribe(subscribeHeaders, (error, message) => {
    if (error) {
      console.error('Error subscribe:', error.message);
      return;
    }
    
    let body = '';
    message.setEncoding('utf-8');
    message.on('data', (chunk) => { body += chunk; });
    message.on('end', () => {
      try {
        const user = JSON.parse(body);
        
        console.log(`📧 [LOG] Mengirim email verifikasi ke: ${user.email}...`);
        
        setTimeout(() => {
          console.log(`✅ [LOG] Berhasil! User ${user.name} dari prodi ${user.prodi} telah terdaftar.`);
          console.log(`--- ${new Date().toLocaleTimeString()} ---\n`);
          connection.ack(message);
        }, 1000);
        
      } catch (err) {
        console.error('Error parsing JSON:', err.message);
        connection.ack(message);
      }
    });
  });
});

process.on('SIGINT', () => {
  console.log('\n🛑 Worker dimatikan.');
  process.exit();
});