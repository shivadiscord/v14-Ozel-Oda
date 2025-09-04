const { ChannelType, PermissionFlagsBits } = require('discord.js');
const config = require('../config.js');

module.exports = {
  name: 'voiceStateUpdate',
  async execute(oldState, newState, client) {
    const member = newState.member;
    const guild = newState.guild;
    
    // Kullanıcı ses kanalına girdi
    if (!oldState.channel && newState.channel) {
      const joinedChannel = newState.channel;
      
      // Eğer "Oda Oluştur" kanalına girdiyse
      if (joinedChannel.name === config.createChannelName) {
        await createPrivateRoom(member, guild, client);
      }
    }
    
    // Kullanıcı ses kanalından çıktı
    if (oldState.channel && !newState.channel) {
      const leftChannel = oldState.channel;
      
      // Eğer özel oda ise ve boş kaldıysa sil (gecikme ile)
      if (client.privateRooms.has(leftChannel.id)) {
        setTimeout(async () => {
          await checkAndDeleteRoom(leftChannel.id, client);
        }, 2000); // 2 saniye gecikme
      }
    }
    
    // Kullanıcı kanal değiştirdi
    if (oldState.channel && newState.channel && oldState.channel.id !== newState.channel.id) {
      const leftChannel = oldState.channel;
      
      // Eski kanal özel oda ise ve boş kaldıysa sil (gecikme ile)
      if (client.privateRooms.has(leftChannel.id)) {
        setTimeout(async () => {
          await checkAndDeleteRoom(leftChannel.id, client);
        }, 2000); // 2 saniye gecikme
      }
      
      const joinedChannel = newState.channel;
      
      // Yeni kanal "Oda Oluştur" ise
      if (joinedChannel.name === config.createChannelName) {
        await createPrivateRoom(member, guild, client);
      }
    }
  }
};

async function createPrivateRoom(member, guild, client) {
  try {
    // Kategoriyi bul
    const category = guild.channels.cache.find(c => c.name === config.categoryName && c.type === ChannelType.GuildCategory);
    if (!category) {
      return console.log('Kategori bulunamadı!');
    }
    
    // Kullanıcının zaten bir odası var mı kontrol et
    const existingRoom = guild.channels.cache.find(c => 
      c.type === ChannelType.GuildVoice && 
      client.privateRooms.has(c.id) && 
      client.privateRooms.get(c.id).owner === member.id
    );
    
    if (existingRoom) {
      // Kullanıcıyı mevcut odasına taşı
      await member.voice.setChannel(existingRoom);
      return;
    }
    
    // Yeni özel oda oluştur
    const privateChannel = await guild.channels.create({
      name: `${member.displayName}'nin Odası`,
      type: ChannelType.GuildVoice,
      parent: category.id,
      permissionOverwrites: [
        {
          id: guild.roles.everyone,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect],
          deny: []
        },
        {
          id: member.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect,
            PermissionFlagsBits.ManageChannels,
            PermissionFlagsBits.MoveMembers,
            PermissionFlagsBits.MuteMembers,
            PermissionFlagsBits.DeafenMembers
          ]
        }
      ]
    });
    
    // Odayı kaydet
    client.privateRooms.set(privateChannel.id, {
      owner: member.id,
      createdAt: Date.now(),
      isLocked: false,
      isInvisible: false
    });
    
    // Kullanıcıyı yeni odaya taşı
    await member.voice.setChannel(privateChannel);
    
    console.log(`🎙️ ${member.displayName} için özel oda oluşturuldu: ${privateChannel.name}`);
    
  } catch (error) {
    console.error('Özel oda oluşturulurken hata:', error);
  }
}

// Geliştirilmiş oda silme kontrol fonksiyonu
async function checkAndDeleteRoom(channelId, client) {
  try {
    // Önce kanalı yeniden fetch et (güncel bilgi için)
    const channel = await client.channels.fetch(channelId).catch(() => null);
    
    // Kanal bulunamazsa (zaten silinmişse)
    if (!channel) {
      console.log(`Kanal bulunamadı, zaten silinmiş olabilir: ${channelId}`);
      client.privateRooms.delete(channelId);
      return;
    }
    
    // Kanalın özel oda olduğunu doğrula
    if (!client.privateRooms.has(channelId)) {
      console.log(`Kanal artık özel oda listesinde değil: ${channelId}`);
      return;
    }
    
    // Kanaldaki güncel üye sayısını kontrol et
    const memberCount = channel.members.size;
    
    if (memberCount === 0) {
      console.log(`Özel oda boş, siliniyor: ${channel.name} (ID: ${channelId})`);
      await deletePrivateRoom(channelId, client);
    } else {
      console.log(`Özel oda silinmedi, ${memberCount} üye var: ${channel.name}`);
    }
    
  } catch (error) {
    console.error(`Oda kontrol hatası (${channelId}):`, error.message);
    
    // Eğer kanal bulunamazsa (Unknown Channel), private rooms'dan kaldır
    if (error.code === 10003) {
      console.log(`Kanal zaten silinmiş, listeden kaldırılıyor: ${channelId}`);
      client.privateRooms.delete(channelId);
    }
  }
}

// Geliştirilmiş oda silme fonksiyonu
async function deletePrivateRoom(channelId, client) {
  try {
    // Önce kanalın var olup olmadığını kontrol et
    const channel = await client.channels.fetch(channelId).catch(() => null);
    
    if (!channel) {
      console.log(`Kanal bulunamadı, zaten silinmiş: ${channelId}`);
      client.privateRooms.delete(channelId);
      return;
    }
    
    // Kanal adını log için kaydet
    const channelName = channel.name;
    
    // Kanalı sil
    await channel.delete('Özel oda boş kaldığı için silindi');
    
    // Private rooms listesinden kaldır
    client.privateRooms.delete(channelId);
    
    console.log(`🗑️ Özel oda başarıyla silindi: ${channelName} (ID: ${channelId})`);
    
  } catch (error) {
    console.error(`Oda silinirken hata (${channelId}):`, error.message);
    
    // Spesifik hata kodlarını ele al
    switch (error.code) {
      case 10003: // Unknown Channel
        console.log(`Kanal zaten silinmiş: ${channelId}`);
        client.privateRooms.delete(channelId);
        break;
        
      case 50013: // Missing Permissions
        console.error(`Kanal silme yetkisi yok: ${channelId}`);
        break;
        
      case 50035: // Invalid Form Body
        console.error(`Geçersiz form body: ${channelId}`);
        break;
        
      default:
        console.error(`Bilinmeyen hata kodu: ${error.code}`);
        break;
    }
  }
}