const { EmbedBuilder, ChannelType, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config.js');

async function sendManagementMessage(channel, client, guild) {
  const messageContent = `**Merhaba merhaba ${guild.name} üyeleri,**

Sunucumuzda, her biri 20-30 kişilik kalabalık Secret odaları açmak yerine, kendinize özel bir ses kanalı oluşturabilirsiniz! 🎙️✨

**Kendinize özel bir ses kanalı oluşturmak için:**
- \`Oda Oluştur\` ses kanalına giriş yaparak kendi ses kanalınızı oluşturabilirsiniz.
- Kanalınızı oluşturduktan sonra, alt taraftaki emojilerle eşleşen butonları kullanarak odanızı kolayca güncelleyebilirsiniz!

**Kendinize özel bir ses kanalını düzenlemek için:**

**Odanızı Güncelleyin:**
- <:gizli:1412949888303501427> : Bu butonu kullanarak hem gizleyip hem de girişleri kapatabilirsiniz!
- <:isimgn:1412949892254400583> : Bu butonu kullanarak oda isminizi güncelleyebilirsiniz!
- <:limit:1412949896633389207> : Bu butonu kullanarak oda limitinizi güncelleyebilirsiniz!

**Odanızın Erişimini Kontrol Edin:**
- <:kapat:1412949894594953216> : Bu butonu kullanarak odanızı dışarıya kapatabilirsiniz!
- <:odagiris:1412949948881965156> : Bu butonu kullanarak belirttiğiniz kullanıcının odaya girişini açabilirsiniz!
- <:odakapat:1412949951410868327> : Bu butonu kullanarak belirttiğiniz kullanıcının odaya girişini yasaklayabilirsiniz!

**Diğer Oda Ayarları:**
- <:gorunmez:1412949889972830219> : Bu butonu kullanarak odanızı görünmez olarak güncelleyebilirsiniz!
- <:sahip:1412949898206384302> : Bu butonu kullanarak oda sahipliğini başkasına devredebilirsiniz!
- <:deletewebp:1412949885056975080> : Bu butonu kullanarak odanızı silebilirsiniz!

**Keyifli sohbetler dilerim.**`;

  const row1 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('room_lock')
        .setLabel('Gizle/Kilitle')
        .setEmoji(config.emojis.lock)
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('room_rename')
        .setLabel('İsim Değiştir')
        .setEmoji(config.emojis.edit)
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('room_limit')
        .setLabel('Limit Değiştir')
        .setEmoji(config.emojis.limit)
        .setStyle(ButtonStyle.Secondary),
    );

  const row2 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('room_deny_all')
        .setLabel('Dışarıya Kapat')
        .setEmoji(config.emojis.deny)
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('room_allow_user')
        .setLabel('Kullanıcı Girişini Aç')
        .setEmoji(config.emojis.allow)
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('room_deny_user')
        .setLabel('Kullanıcı Girişini Yasakla')
        .setEmoji(config.emojis.kick)
        .setStyle(ButtonStyle.Danger),
    );

  const row3 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('room_invisible')
        .setLabel('Görünmez Yap')
        .setEmoji(config.emojis.invisible)
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('room_transfer')
        .setLabel('Sahipliği Devret')
        .setEmoji(config.emojis.transfer)
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId('room_delete')
        .setLabel('Odayı Sil')
        .setEmoji(config.emojis.delete)
        .setStyle(ButtonStyle.Danger),
    );

  await channel.send({ content: messageContent, components: [row1, row2, row3] });
}

module.exports = {
  name: 'ozeloda',
  description: 'Özel oda sistemini aktive eder',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return message.reply('❌ Bu komutu kullanmak için "Kanalları Yönet" yetkisine sahip olmanız gerekir!');
    }

    const guild = message.guild;
    
    // Kategori kontrolü
    let category = guild.channels.cache.find(c => c.name === config.categoryName && c.type === ChannelType.GuildCategory);
    
    if (!category) {
      try {
        // Kategori oluştur
        category = await guild.channels.create({
          name: config.categoryName,
          type: ChannelType.GuildCategory,
          permissionOverwrites: [
            {
              id: guild.roles.everyone,
              allow: [PermissionFlagsBits.ViewChannel],
              deny: []
            }
          ]
        });

        // Yönetim kanalı oluştur
        const managementChannel = await guild.channels.create({
          name: config.managementChannelName,
          type: ChannelType.GuildText,
          parent: category.id,
          permissionOverwrites: [
            {
              id: guild.roles.everyone,
              allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory],
              deny: [PermissionFlagsBits.SendMessages]
            }
          ]
        });

        // Oda oluştur kanalı
        await guild.channels.create({
          name: config.createChannelName,
          type: ChannelType.GuildVoice,
          parent: category.id,
          permissionOverwrites: [
            {
              id: guild.roles.everyone,
              allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect],
              deny: []
            }
          ]
        });

        // Yönetim mesajını gönder
        await sendManagementMessage(managementChannel, client, guild);

        const embed = new EmbedBuilder()
          .setTitle('Özel Oda Sistemi Aktif!')
          .setDescription(`${config.categoryName} kategorisi ve kanalları başarıyla oluşturuldu!`)
          .setColor('#00FF00')
          .addFields(
            {
              name: '- Oluşturulan Yapılar',
              value: `• **${config.categoryName}** kategorisi\n• **${config.managementChannelName}** yönetim kanalı\n• **${config.createChannelName}** ses kanalı`,
              inline: false
            },
            {
              name: '- Nasıl Kullanılır?',
              value: `**${config.createChannelName}** ses kanalına girerek kendi özel odanızı oluşturabilirsiniz!`,
              inline: false
            }
          )
          .setFooter({ text: 'Sistem hazır!', iconURL: client.user.displayAvatarURL() })
          .setTimestamp();

        await message.reply({ embeds: [embed] });

      } catch (error) {
        console.error('Kategori oluşturulurken hata:', error);
        await message.reply('❌ Sistem kurulurken bir hata oluştu! Lütfen bot izinlerini kontrol edin.');
      }
    } else {
      const embed = new EmbedBuilder()
        .setTitle('ℹ️ Sistem Zaten Aktif')
        .setDescription('Özel oda sistemi bu sunucuda zaten kurulu!')
        .setColor('#FFA500')
        .setFooter({ text: 'Sistem durumu', iconURL: client.user.displayAvatarURL() })
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    }
  }
};