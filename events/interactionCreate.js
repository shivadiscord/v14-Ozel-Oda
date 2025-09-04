const { 
  EmbedBuilder, 
  PermissionFlagsBits, 
  ModalBuilder, 
  TextInputBuilder, 
  TextInputStyle, 
  ActionRowBuilder,
  ChannelType 
} = require('discord.js');
const config = require('../config.js');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (!interaction.isButton() && !interaction.isModalSubmit()) return;

    // Buton etkileşimleri
    if (interaction.isButton()) {
      const member = interaction.member;
      const guild = interaction.guild;
      
      // Kullanıcının özel odasını bul
      const userRoom = guild.channels.cache.find(c => 
        c.type === ChannelType.GuildVoice && 
        client.privateRooms.has(c.id) && 
        client.privateRooms.get(c.id).owner === member.id
      );
      
      if (!userRoom) {
        return interaction.reply({ 
          content: '❌ Sizin bir özel odanız bulunmuyor! Önce "Oda Oluştur" kanalına girerek oda oluşturun.', 
          ephemeral: true 
        });
      }

      const roomData = client.privateRooms.get(userRoom.id);

      try {
        switch (interaction.customId) {
          case 'room_lock':
            await handleRoomLock(interaction, userRoom, roomData, client);
            break;
          case 'room_rename':
            await handleRoomRename(interaction);
            break;
          case 'room_limit':
            await handleRoomLimit(interaction);
            break;
          case 'room_deny_all':
            await handleRoomDenyAll(interaction, userRoom, guild);
            break;
          case 'room_allow_user':
            await handleRoomAllowUser(interaction);
            break;
          case 'room_deny_user':
            await handleRoomDenyUser(interaction);
            break;
          case 'room_invisible':
            await handleRoomInvisible(interaction, userRoom, roomData, client);
            break;
          case 'room_transfer':
            await handleRoomTransfer(interaction);
            break;
          case 'room_delete':
            await handleRoomDelete(interaction, userRoom, client);
            break;
        }
      } catch (error) {
        console.error('Buton işlemi sırasında hata:', error);
        await interaction.reply({ content: '❌ Bir hata oluştu!', ephemeral: true });
      }
    }

    // Modal etkileşimleri
    if (interaction.isModalSubmit()) {
      await handleModalSubmit(interaction, client);
    }
  }
};

async function handleRoomLock(interaction, userRoom, roomData, client) {
  const isLocked = roomData.isLocked;
  
  await userRoom.permissionOverwrites.edit(interaction.guild.roles.everyone, {
    Connect: isLocked ? true : false,
    ViewChannel: isLocked ? true : false
  });
  
  // Durumu güncelle
  roomData.isLocked = !isLocked;
  client.privateRooms.set(userRoom.id, roomData);
  
  const status = isLocked ? 'açıldı' : 'kilitlendi';
  const emoji = isLocked ? config.emojis.unlock : config.emojis.lock;
  
  await interaction.reply({ 
    content: `${emoji} Odanız başarıyla **${status}**!`, 
    ephemeral: true 
  });
}

async function handleRoomRename(interaction) {
  const modal = new ModalBuilder()
    .setCustomId('rename_modal')
    .setTitle('Oda İsmini Değiştir');

  const nameInput = new TextInputBuilder()
    .setCustomId('new_room_name')
    .setLabel('Yeni oda ismi')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(100);

  const actionRow = new ActionRowBuilder().addComponents(nameInput);
  modal.addComponents(actionRow);

  await interaction.showModal(modal);
}

async function handleRoomLimit(interaction) {
  const modal = new ModalBuilder()
    .setCustomId('limit_modal')
    .setTitle('Oda Limitini Değiştir');

  const limitInput = new TextInputBuilder()
    .setCustomId('new_room_limit')
    .setLabel('Yeni oda limiti (0 = sınırsız)')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(2);

  const actionRow = new ActionRowBuilder().addComponents(limitInput);
  modal.addComponents(actionRow);

  await interaction.showModal(modal);
}

async function handleRoomDenyAll(interaction, userRoom, guild) {
  await userRoom.permissionOverwrites.edit(guild.roles.everyone, {
    Connect: false
  });
  
  await interaction.reply({ 
    content: `${config.emojis.deny} Odanız dışarıya kapatıldı!`, 
    ephemeral: true 
  });
}

async function handleRoomAllowUser(interaction) {
  const modal = new ModalBuilder()
    .setCustomId('allow_user_modal')
    .setTitle('Kullanıcıya Erişim Ver');

  const userInput = new TextInputBuilder()
    .setCustomId('target_user')
    .setLabel('Kullanıcı ID veya etiket (@kullanici)')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  const actionRow = new ActionRowBuilder().addComponents(userInput);
  modal.addComponents(actionRow);

  await interaction.showModal(modal);
}

async function handleRoomDenyUser(interaction) {
  const modal = new ModalBuilder()
    .setCustomId('deny_user_modal')
    .setTitle('Kullanıcı Erişimini Yasakla');

  const userInput = new TextInputBuilder()
    .setCustomId('target_user')
    .setLabel('Kullanıcı ID veya etiket (@kullanici)')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  const actionRow = new ActionRowBuilder().addComponents(userInput);
  modal.addComponents(actionRow);

  await interaction.showModal(modal);
}

async function handleRoomInvisible(interaction, userRoom, roomData, client) {
  const isInvisible = roomData.isInvisible;
  
  await userRoom.permissionOverwrites.edit(interaction.guild.roles.everyone, {
    ViewChannel: isInvisible ? true : false
  });
  
  // Durumu güncelle
  roomData.isInvisible = !isInvisible;
  client.privateRooms.set(userRoom.id, roomData);
  
  const status = isInvisible ? 'görünür' : 'görünmez';
  const emoji = isInvisible ? '👁️' : config.emojis.invisible;
  
  await interaction.reply({ 
    content: `${emoji} Odanız **${status}** yapıldı!`, 
    ephemeral: true 
  });
}

async function handleRoomTransfer(interaction) {
  const modal = new ModalBuilder()
    .setCustomId('transfer_modal')
    .setTitle('Oda Sahipliğini Devret');

  const userInput = new TextInputBuilder()
    .setCustomId('new_owner')
    .setLabel('Yeni sahip (ID veya etiket)')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  const actionRow = new ActionRowBuilder().addComponents(userInput);
  modal.addComponents(actionRow);

  await interaction.showModal(modal);
}

async function handleRoomDelete(interaction, userRoom, client) {
  try {
    const roomName = userRoom.name;
    await userRoom.delete();
    client.privateRooms.delete(userRoom.id);
    
    await interaction.reply({ 
      content: `${config.emojis.delete} **${roomName}** odası başarıyla silindi!`, 
      ephemeral: true 
    });
  } catch (error) {
    console.error('Oda silinirken hata:', error);
    await interaction.reply({ 
      content: '❌ Oda silinirken bir hata oluştu!', 
      ephemeral: true 
    });
  }
}

async function handleModalSubmit(interaction, client) {
  const member = interaction.member;
  const guild = interaction.guild;
  
  // Kullanıcının özel odasını bul
  const userRoom = guild.channels.cache.find(c => 
    c.type === ChannelType.GuildVoice && 
    client.privateRooms.has(c.id) && 
    client.privateRooms.get(c.id).owner === member.id
  );
  
  if (!userRoom) {
    return interaction.reply({ 
      content: '❌ Odanız bulunamadı!', 
      ephemeral: true 
    });
  }

  try {
    switch (interaction.customId) {
      case 'rename_modal':
        const newName = interaction.fields.getTextInputValue('new_room_name');
        await userRoom.setName(newName);
        await interaction.reply({ 
          content: `${config.emojis.edit} Oda ismi **${newName}** olarak değiştirildi!`, 
          ephemeral: true 
        });
        break;
        
      case 'limit_modal':
        const newLimit = parseInt(interaction.fields.getTextInputValue('new_room_limit'));
        if (isNaN(newLimit) || newLimit < 0 || newLimit > 99) {
          return interaction.reply({ 
            content: '❌ Geçerli bir limit girin! (0-99 arası)', 
            ephemeral: true 
          });
        }
        await userRoom.setUserLimit(newLimit);
        const limitText = newLimit === 0 ? 'sınırsız' : newLimit;
        await interaction.reply({ 
          content: `${config.emojis.limit} Oda limiti **${limitText}** olarak ayarlandı!`, 
          ephemeral: true 
        });
        break;
        
      case 'allow_user_modal':
        const allowUserInput = interaction.fields.getTextInputValue('target_user');
        const allowUser = await findUser(guild, allowUserInput);
        if (!allowUser) {
          return interaction.reply({ 
            content: '❌ Kullanıcı bulunamadı!', 
            ephemeral: true 
          });
        }
        await userRoom.permissionOverwrites.edit(allowUser.id, {
          Connect: true,
          ViewChannel: true
        });
        await interaction.reply({ 
          content: `${config.emojis.allow} **${allowUser.displayName}** odanıza erişim izni verildi!`, 
          ephemeral: true 
        });
        break;
        
      case 'deny_user_modal':
        const denyUserInput = interaction.fields.getTextInputValue('target_user');
        const denyUser = await findUser(guild, denyUserInput);
        if (!denyUser) {
          return interaction.reply({ 
            content: '❌ Kullanıcı bulunamadı!', 
            ephemeral: true 
          });
        }
        await userRoom.permissionOverwrites.edit(denyUser.id, {
          Connect: false
        });
        // Eğer kullanıcı odada ise çıkar
        if (denyUser.voice.channel && denyUser.voice.channel.id === userRoom.id) {
          await denyUser.voice.disconnect();
        }
        await interaction.reply({ 
          content: `${config.emojis.kick} **${denyUser.displayName}** odanızdan yasaklandı!`, 
          ephemeral: true 
        });
        break;
        
      case 'transfer_modal':
        const newOwnerInput = interaction.fields.getTextInputValue('new_owner');
        const newOwner = await findUser(guild, newOwnerInput);
        if (!newOwner) {
          return interaction.reply({ 
            content: '❌ Kullanıcı bulunamadı!', 
            ephemeral: true 
          });
        }
        
        // Eski sahipten yetkileri al, yeni sahibe ver
        await userRoom.permissionOverwrites.edit(member.id, {
          ManageChannels: false,
          MoveMembers: false,
          MuteMembers: false,
          DeafenMembers: false
        });
        
        await userRoom.permissionOverwrites.edit(newOwner.id, {
          ViewChannel: true,
          Connect: true,
          ManageChannels: true,
          MoveMembers: true,
          MuteMembers: true,
          DeafenMembers: true
        });
        
        // Sahipliği güncelle
        const roomData = client.privateRooms.get(userRoom.id);
        roomData.owner = newOwner.id;
        client.privateRooms.set(userRoom.id, roomData);
        
        await interaction.reply({ 
          content: `${config.emojis.transfer} Oda sahipliği **${newOwner.displayName}**'a devredildi!`, 
          ephemeral: true 
        });
        break;
    }
  } catch (error) {
    console.error('Modal işlemi sırasında hata:', error);
    await interaction.reply({ content: '❌ Bir hata oluştu!', ephemeral: true });
  }
}

async function findUser(guild, input) {
  // ID ile arama
  if (/^\d+$/.test(input)) {
    return await guild.members.fetch(input).catch(() => null);
  }
  
  // Mention ile arama
  const mentionMatch = input.match(/^<@!?(\d+)>$/);
  if (mentionMatch) {
    return await guild.members.fetch(mentionMatch[1]).catch(() => null);
  }
  
  // İsim ile arama
  return guild.members.cache.find(m => 
    m.displayName.toLowerCase().includes(input.toLowerCase()) ||
    m.user.username.toLowerCase().includes(input.toLowerCase())
  );
}