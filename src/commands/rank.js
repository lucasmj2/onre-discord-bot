const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const onreApi = require('../services/onreApi');
const logger = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Check wallet position and complete score on Onre Finance')
    .addStringOption(option =>
      option.setName('wallet')
        .setDescription('Wallet address (Ethereum: 0x... or Solana)')
        .setRequired(true)
    ),

  async execute(interaction) {
    try {
      const wallet = interaction.options.getString('wallet');
      
      // Defer reply para dar tempo de processar
      await interaction.deferReply();

      logger.info(`[RANK DEBUG] Command executed with wallet: ${wallet}`);

      // Fetch data from API
      logger.info(`[RANK] Starting data fetch for: ${wallet}`);
      const userData = await onreApi.getUserPoints(wallet);
      logger.info(`[RANK] Data obtained: ${JSON.stringify(userData)}`);
      
      const formattedData = onreApi.formatUserData(userData);
      logger.info(`[RANK] Formatted data: ${JSON.stringify(formattedData)}`);

      // Determine emoji and color based on rank
      let rankEmoji = '🏅';
      let embedColor = 0x3498db; // Default blue

      if (formattedData.rawRank <= 10) {
        rankEmoji = '🏆';
        embedColor = 0xffd700; // Gold
      } else if (formattedData.rawRank <= 50) {
        rankEmoji = '🥈';
        embedColor = 0xc0c0c0; // Silver
      } else if (formattedData.rawRank <= 100) {
        rankEmoji = '🥉';
        embedColor = 0xcd7f32; // Bronze
      }

      // Create structured and centered embed
      const embed = new EmbedBuilder()
        .setTitle(`🏆 Onre Finance Ranking`)
        .setColor(embedColor)
        .addFields(
          {
            name: '📊 Rank Position',
            value: `${formattedData.rank}`,
            inline: true
          },
          {
            name: '💎 Total Points',
            value: `${formattedData.points}`,
            inline: true
          },
          {
            name: '⚡ Multiplier',
            value: `${userData.overallMultiplier || 1}x`,
            inline: true
          }
        );

      // Add top point sources if available
      if (userData.pointsBySource && Object.keys(userData.pointsBySource).length > 0) {
        const sources = userData.pointsBySource;
        const topSources = Object.entries(sources)
          .filter(([_, points]) => points > 0)
          .sort(([_, a], [__, b]) => b - a)
          .slice(0, 2); // Top 2 sources

        if (topSources.length > 0) {
          const sourcesText = topSources
            .map((source, index) => {
              const emoji = ['🥇', '🥈'][index];
              return `${emoji} ${source[0]}: ${onreApi.formatNumber(source[1])} pts`;
            })
            .join('\n');

          embed.addFields(
            {
              name: '🎯 Top Point Sources',
              value: `${sourcesText}`,
              inline: false
            }
          );
        }
      }

      // Footer with wallet info
      embed.setFooter({ 
        text: `Wallet: ${wallet.slice(0, 6)}...${wallet.slice(-4)}`,
        iconURL: null
      });

      await interaction.editReply({ embeds: [embed] });

      logger.info(`Command /rank executed successfully for ${interaction.user.tag}`);

    } catch (error) {
      logger.error(`Error in /rank command for ${interaction.user.tag}:`, error);

      const errorEmbed = new EmbedBuilder()
        .setTitle('❌ Error')
        .setDescription('Unable to fetch wallet data. Please check the wallet address and try again.')
        .setColor(0xe74c3c)
        .setFooter({ text: 'Onre Finance Bot' });

      try {
        await interaction.editReply({ embeds: [errorEmbed] });
      } catch (replyError) {
        logger.error('Error sending error message:', replyError);
      }
    }
  },
};