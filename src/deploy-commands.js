const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { config, validateConfig } = require('./config/config');
const logger = require('./utils/logger');

async function deployCommands() {
  try {
    const commands = [];
    const commandsPath = path.join(__dirname, 'commands');
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

    // Carrega todos os comandos
    for (const file of commandFiles) {
      const filePath = path.join(commandsPath, file);
      const command = require(filePath);
      
      if ('data' in command && 'execute' in command) {
        commands.push(command.data.toJSON());
        logger.info(`Comando carregado para deploy: ${command.data.name}`);
      } else {
        logger.warn(`O comando em ${filePath} está faltando uma propriedade "data" ou "execute" obrigatória.`);
      }
    }

    // Constrói e prepara uma instância do módulo REST
    const rest = new REST().setToken(config.discord.token);

    // Deploy dos comandos
    logger.info(`Iniciando deploy de ${commands.length} comandos...`);
    
    let data;
    if (process.env.DISCORD_GUILD_ID) {
      // Deploy para guild específica (mais rápido)
      logger.info(`Registrando comandos para guild: ${process.env.DISCORD_GUILD_ID}`);
      data = await rest.put(
        Routes.applicationGuildCommands(config.discord.clientId, process.env.DISCORD_GUILD_ID),
        { body: commands },
      );
    } else {
      // Deploy global (pode demorar até 1 hora)
      logger.info('Registrando comandos globalmente (pode demorar até 1 hora)');
      data = await rest.put(
        Routes.applicationCommands(config.discord.clientId),
        { body: commands },
      );
    }

    logger.info(`✅ ${data.length} comandos registrados com sucesso!`);
    
    // Log detalhado dos comandos registrados
    commands.forEach(command => {
      logger.info(`  - /${command.name}: ${command.description}`);
    });

  } catch (error) {
    logger.error('Erro ao fazer deploy dos comandos:', error);
  }
}

// Executar deploy se chamado diretamente
if (require.main === module) {
  deployCommands();
}

module.exports = deployCommands;