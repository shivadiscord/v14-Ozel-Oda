const { EmbedBuilder } = require('discord.js');
const config = require('../config.js');

module.exports = {
  name: 'yardım',
  description: 'Botun tüm komutlarını ve özelliklerini gösterir',
  async execute(message, args, client) {
    const embed = new EmbedBuilder()
      .setTitle('SunDev OZEL BOT')
      .setDescription('Sunucunuzda özel ses kanalları oluşturun ve yönetin!')
      .setColor('#000000')
      .addFields(
        {
          name: `${config.emojis.edit} Temel Komutlar`,
          value: '```\n.yardım     - Bu yardım menüsünü gösterir\n.ozeloda    - Özel oda sistemini aktive eder```',
          inline: false
        },
        {
          name: `${config.emojis.allow} Özel Oda Sistemi`,
          value: '```\n• Oda Oluştur kanalına girerek oda oluşturun\n• Yönetim kanalından odanızı kontrol edin\n• Butonlarla kolayca ayarları değiştirin```',
          inline: false
        },
        {
          name: `${config.emojis.lock} Oda Yönetim Özellikleri`,
          value: `\`\`\`\n• Gizleme/Kilitleme    • İsim Değiştirme\n• Limit Ayarlama       • Kullanıcı Atma\n• Erişim Verme         • Erişim Engelleme\n• Görünmezlik          • Sahiplik Devri\n• Oda Silme\`\`\``,
          inline: false
        },
        {
          name: `${config.emojis.transfer} Nasıl Kullanılır?`,
          value: `${config.emojis.bir} \`.ozeloda\` komutunu kullanın\n${config.emojis.iki} "Oda Oluştur" ses kanalına girin\n${config.emojis.uc} "Yönetim" kanalındaki butonları kullanın`,
          inline: false
        }
      )
      .setFooter({ 
        text: 'SUNDEV DEVELOPER VOLTA VE SHİVAYI SUNUYOR AMQ', 
        iconURL: client.user.displayAvatarURL() 
      })
      .setTimestamp()
      .setThumbnail(client.user.displayAvatarURL());

    await message.reply({ embeds: [embed] });
  }
};