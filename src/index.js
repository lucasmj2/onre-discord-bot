const { Client, Collection, GatewayIntentBits, Events } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { config, validateConfig } = require('./config/config');
const logger = require('./utils/logger');
const rateLimiter = require('./middleware/rateLimiter');
const cache = require('./utils/cache');

class OnreDiscordBot {
  constructor() {
    // Validar configurações antes de iniciar
    try {
      validateConfig();
    } catch (error) {
      logger.error('Erro na configuração:', error);
      process.exit(1);
    }

    // Criar cliente Discord
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
      ]
    });

    // Collection para armazenar comandos
    this.client.commands = new Collection();

    // Carregar comandos
    this.loadCommands();

    // Configurar event listeners
    this.setupEventListeners();

    // Estatísticas do bot
    this.stats = {
      startTime: Date.now(),
      commandsExecuted: 0,
      errors: 0,
      rateLimitHits: 0
    };
  }

  /**
   * Carrega todos os comandos da pasta commands
   */
  loadCommands() {
    const commandsPath = path.join(__dirname, 'commands');
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
      const filePath = path.join(commandsPath, file);
      const command = require(filePath);

      if ('data' in command && 'execute' in command) {
        this.client.commands.set(command.data.name, command);
        logger.info(`Comando carregado: ${command.data.name}`);
      } else {
        logger.warn(`Comando em ${filePath} está faltando propriedades "data" ou "execute"`);
      }
    }
  }

  /**
   * Configura os event listeners do bot
   */
  setupEventListeners() {
    // Evento quando o bot está pronto
    this.client.once(Events.ClientReady, (readyClient) => {
      logger.info(`Bot logado como ${readyClient.user.tag}!`);
      logger.info(`Conectado a ${readyClient.guilds.cache.size} servidores`);
      
      // Definir status do bot
      this.client.user.setActivity('Onre Finance | /help', { type: 'WATCHING' });
    });

    // Evento de interação (comandos slash)
    this.client.on(Events.InteractionCreate, async (interaction) => {
      if (!interaction.isChatInputCommand()) return;

      const command = this.client.commands.get(interaction.commandName);

      if (!command) {
        logger.error(`Comando não encontrado: ${interaction.commandName}`);
        return;
      }

      try {
        // Verificar rate limiting
        const rateLimitPassed = await rateLimiter.checkRateLimit(interaction);
        if (!rateLimitPassed) {
          this.stats.rateLimitHits++;
          return;
        }

        // Executar comando
        logger.info(`Executando comando: ${interaction.commandName} por ${interaction.user.tag} em ${interaction.guild?.name || 'DM'}`);
        
        await command.execute(interaction);
        
        this.stats.commandsExecuted++;
        logger.info(`Comando ${interaction.commandName} executado com sucesso`);

      } catch (error) {
        this.stats.errors++;
        logger.error(`Erro ao executar comando ${interaction.commandName}:`, error);

        const errorMessage = {
          content: '❌ Ocorreu um erro interno ao executar este comando. Tente novamente mais tarde.',
          ephemeral: true
        };

        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(errorMessage);
        } else {
          await interaction.reply(errorMessage);
        }
      }
    });

    // Evento de erro
    this.client.on(Events.Error, (error) => {
      logger.error('Erro do cliente Discord:', error);
    });

    // Evento de warning
    this.client.on(Events.Warn, (warning) => {
      logger.warn('Warning do cliente Discord:', warning);
    });

    // Evento quando o bot entra em um servidor
    this.client.on(Events.GuildCreate, (guild) => {
      logger.info(`Bot adicionado ao servidor: ${guild.name} (${guild.id})`);
    });

    // Evento quando o bot sai de um servidor
    this.client.on(Events.GuildDelete, (guild) => {
      logger.info(`Bot removido do servidor: ${guild.name} (${guild.id})`);
    });
  }

  /**
   * Inicia o bot
   */
  async start() {
    try {
      logger.info('Iniciando Onre Discord Bot...');
      
      // Login no Discord
      await this.client.login(config.discord.token);
      
      // Iniciar servidor de health check (opcional)
      this.startHealthCheckServer();
      
    } catch (error) {
      logger.error('Erro ao iniciar o bot:', error);
      process.exit(1);
    }
  }

  /**
   * Inicia servidor simples para health checks
   */
  startHealthCheckServer() {
    const express = require('express');
    const helmet = require('helmet');
    
    const app = express();
    
    // Middleware de segurança
    app.use(helmet());
    app.use(express.json({ limit: '10mb' }));

    // Endpoint de health check
    app.get('/health', (req, res) => {
      const uptime = Date.now() - this.stats.startTime;
      const cacheStats = cache.getStats();
      
      res.json({
        status: 'healthy',
        uptime: uptime,
        uptimeFormatted: this.formatUptime(uptime),
        stats: {
          ...this.stats,
          guilds: this.client.guilds.cache.size,
          users: this.client.users.cache.size,
          cache: cacheStats
        },
        timestamp: new Date().toISOString()
      });
    });

    // Endpoint de estatísticas
    app.get('/stats', (req, res) => {
      const rateLimiterStats = rateLimiter.getGeneralStats();
      
      res.json({
        bot: this.stats,
        rateLimiter: rateLimiterStats,
        cache: cache.getStats(),
        discord: {
          guilds: this.client.guilds.cache.size,
          users: this.client.users.cache.size,
          ping: this.client.ws.ping
        }
      });
    });

    app.listen(config.server.port, () => {
      logger.info(`Servidor de health check rodando na porta ${config.server.port}`);
    });
  }

  /**
   * Formata tempo de uptime
   * @param {number} uptime - Tempo em millisegundos
   * @returns {string} Tempo formatado
   */
  formatUptime(uptime) {
    const seconds = Math.floor(uptime / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days}d ${hours % 24}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  }

  /**
   * Para o bot graciosamente
   */
  async stop() {
    logger.info('Parando o bot...');
    
    // Limpar cache
    cache.flush();
    
    // Destruir cliente Discord
    this.client.destroy();
    
    logger.info('Bot parado com sucesso');
    process.exit(0);
  }
}

// Tratamento de sinais para parada graciosa
process.on('SIGINT', async () => {
  logger.info('Recebido SIGINT, parando o bot...');
  if (bot) {
    await bot.stop();
  }
});

process.on('SIGTERM', async () => {
  logger.info('Recebido SIGTERM, parando o bot...');
  if (bot) {
    await bot.stop();
  }
});

// Tratamento de erros não capturados
process.on('uncaughtException', (error) => {
  logger.error('Erro não capturado:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Promise rejeitada não tratada:', reason);
  process.exit(1);
});

// Iniciar o bot
const bot = new OnreDiscordBot();
bot.start();