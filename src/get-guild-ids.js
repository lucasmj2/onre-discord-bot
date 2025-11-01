const { Client, GatewayIntentBits } = require('discord.js');
const config = require('./config/config');
const logger = require('./utils/logger');

async function getGuildIds() {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds]
  });

  try {
    await client.login(config.discord.token);
    
    client.once('ready', () => {
      logger.info(`Bot logado como ${client.user.tag}!`);
      logger.info(`Conectado a ${client.guilds.cache.size} servidores:`);
      
      client.guilds.cache.forEach(guild => {
        logger.info(`  - ${guild.name} (ID: ${guild.id})`);
        console.log(`  - ${guild.name} (ID: ${guild.id})`);
      });
      
      logger.info('\nPara registrar comandos rapidamente em um servidor específico:');
      logger.info('1. Copie o ID do servidor desejado');
      logger.info('2. Adicione DISCORD_GUILD_ID=SEU_ID no arquivo .env');
      logger.info('3. Execute npm run deploy-commands novamente');
      
      console.log('\nPara registrar comandos rapidamente em um servidor específico:');
      console.log('1. Copie o ID do servidor desejado');
      console.log('2. Adicione DISCORD_GUILD_ID=SEU_ID no arquivo .env');
      console.log('3. Execute npm run deploy-commands novamente');
      
      client.destroy();
    });
    
  } catch (error) {
    logger.error('Erro ao obter IDs dos servidores:', error);
    console.error('Erro ao obter IDs dos servidores:', error);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  getGuildIds();
}

module.exports = { getGuildIds };