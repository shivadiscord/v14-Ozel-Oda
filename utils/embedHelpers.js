const { EmbedBuilder } = require('discord.js');

class EmbedHelper {
  static createSuccessEmbed(title, description) {
    return new EmbedBuilder()
      .setTitle(`✅ ${title}`)
      .setDescription(description)
      .setColor('#00FF00')
      .setTimestamp();
  }

  static createErrorEmbed(title, description) {
    return new EmbedBuilder()
      .setTitle(`❌ ${title}`)
      .setDescription(description)
      .setColor('#FF0000')
      .setTimestamp();
  }

  static createInfoEmbed(title, description) {
    return new EmbedBuilder()
      .setTitle(`ℹ️ ${title}`)
      .setDescription(description)
      .setColor('#0099FF')
      .setTimestamp();
  }

  static createWarningEmbed(title, description) {
    return new EmbedBuilder()
      .setTitle(`⚠️ ${title}`)
      .setDescription(description)
      .setColor('#FFA500')
      .setTimestamp();
  }
}

module.exports = EmbedHelper;