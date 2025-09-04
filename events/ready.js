const config = require('../config.js');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`✅ Bot aktif! ${client.user.tag} olarak giriş yapıldı.`);
    console.log(`📊 ${client.guilds.cache.size} sunucuda hizmet veriliyor.`);
    
    // Bot durumunu ayarla
    client.user.setActivity('Özel odalar oluşturuluyor...', { type: 'WATCHING' });
    
    console.log('🎙️ Özel Oda Botu hazır!');
  }
};