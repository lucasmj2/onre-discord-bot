const { REST, Routes } = require('discord.js');
const config = require('./config/config');
const logger = require('./utils/logger');

async function clearCommands() {
  try {
    const rest = new REST().setToken(config.discord.token);

    logger.info('Limpando comandos existentes...');

    // Limpar comandos globais
    await rest.put(Routes.applicationCommands(config.discord.clientId), { body: [] });
    logger.info('✅ Comandos globais limpos!');

    // Se houver GUILD_ID, limpar comandos da guild também
    if (process.env.DISCORD_GUILD_ID) {
      await rest.put(
        Routes.applicationGuildCommands(config.discord.clientId, process.env.DISCORD_GUILD_ID),
        { body: [] }
      );
      logger.info(`✅ Comandos da guild ${process.env.DISCORD_GUILD_ID} limpos!`);
    }

    logger.info('🧹 Todos os comandos foram removidos com sucesso!');
  } catch (error) {
    logger.error('Erro ao limpar comandos:', error);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  clearCommands();
}

module.exports = { clearCommands };