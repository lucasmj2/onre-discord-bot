const { RateLimiterMemory } = require('rate-limiter-flexible');
const { config } = require('../config/config');
const logger = require('../utils/logger');

class RateLimiterService {
  constructor() {
    // Rate limiter por usuário
    this.userLimiter = new RateLimiterMemory({
      keyGenerator: (interaction) => interaction.user.id,
      points: config.rateLimit.maxRequests, // Número de requests
      duration: Math.floor(config.rateLimit.windowMs / 1000), // Janela em segundos
      blockDuration: Math.floor(config.rateLimit.windowMs / 1000), // Tempo de bloqueio
    });

    // Rate limiter por guild (servidor)
    this.guildLimiter = new RateLimiterMemory({
      keyGenerator: (interaction) => interaction.guildId || 'dm',
      points: config.rateLimit.maxRequests * 5, // 5x mais requests por servidor
      duration: Math.floor(config.rateLimit.windowMs / 1000),
      blockDuration: Math.floor(config.rateLimit.windowMs / 1000),
    });

    // Rate limiter global
    this.globalLimiter = new RateLimiterMemory({
      keyGenerator: () => 'global',
      points: config.rateLimit.maxRequests * 50, // Limite global alto
      duration: Math.floor(config.rateLimit.windowMs / 1000),
      blockDuration: Math.floor(config.rateLimit.windowMs / 1000),
    });
  }

  /**
   * Middleware para verificar rate limiting
   * @param {Object} interaction - Interação do Discord
   * @returns {Promise<boolean>} True se permitido, false se bloqueado
   */
  async checkRateLimit(interaction) {
    try {
      // Verificar rate limit do usuário
      await this.userLimiter.consume(interaction);
      
      // Verificar rate limit do servidor
      await this.guildLimiter.consume(interaction);
      
      // Verificar rate limit global
      await this.globalLimiter.consume(interaction);

      logger.debug(`Rate limit OK para usuário ${interaction.user.tag}`);
      return true;

    } catch (rateLimiterRes) {
      // Calcular tempo restante
      const remainingTime = Math.ceil(rateLimiterRes.msBeforeNext / 1000);
      
      logger.warn(`Rate limit atingido para usuário ${interaction.user.tag}. Tempo restante: ${remainingTime}s`);
      
      // Enviar mensagem de erro
      const errorMessage = `⏰ **Rate limit atingido!**\n\nVocê está fazendo muitas requisições. Tente novamente em **${remainingTime} segundos**.`;
      
      if (interaction.deferred) {
        await interaction.editReply({
          content: errorMessage,
          ephemeral: true
        });
      } else {
        await interaction.reply({
          content: errorMessage,
          ephemeral: true
        });
      }

      return false;
    }
  }

  /**
   * Obtém estatísticas de rate limiting para um usuário
   * @param {string} userId - ID do usuário
   * @returns {Promise<Object>} Estatísticas do rate limiter
   */
  async getUserStats(userId) {
    try {
      const userStats = await this.userLimiter.get(userId);
      return {
        remainingPoints: userStats ? userStats.remainingPoints : config.rateLimit.maxRequests,
        msBeforeNext: userStats ? userStats.msBeforeNext : 0,
        totalHits: userStats ? userStats.totalHits : 0
      };
    } catch (error) {
      logger.error('Erro ao obter estatísticas de rate limit:', error);
      return {
        remainingPoints: config.rateLimit.maxRequests,
        msBeforeNext: 0,
        totalHits: 0
      };
    }
  }

  /**
   * Reset do rate limit para um usuário (uso administrativo)
   * @param {string} userId - ID do usuário
   */
  async resetUserLimit(userId) {
    try {
      await this.userLimiter.delete(userId);
      logger.info(`Rate limit resetado para usuário: ${userId}`);
    } catch (error) {
      logger.error('Erro ao resetar rate limit:', error);
    }
  }

  /**
   * Obtém estatísticas gerais do rate limiter
   * @returns {Object} Estatísticas gerais
   */
  getGeneralStats() {
    return {
      userLimiter: {
        maxRequests: config.rateLimit.maxRequests,
        windowMs: config.rateLimit.windowMs
      },
      guildLimiter: {
        maxRequests: config.rateLimit.maxRequests * 5,
        windowMs: config.rateLimit.windowMs
      },
      globalLimiter: {
        maxRequests: config.rateLimit.maxRequests * 50,
        windowMs: config.rateLimit.windowMs
      }
    };
  }
}

module.exports = new RateLimiterService();