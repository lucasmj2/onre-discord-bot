const NodeCache = require('node-cache');
const { config } = require('../config/config');
const logger = require('./logger');

class CacheManager {
  constructor() {
    this.cache = new NodeCache({
      stdTTL: config.cache.ttl,
      checkperiod: config.cache.ttl * 0.2, // Verifica expiração a cada 20% do TTL
      useClones: false
    });

    // Log de estatísticas do cache
    this.cache.on('set', (key, value) => {
      logger.debug(`Cache SET: ${key}`);
    });

    this.cache.on('del', (key, value) => {
      logger.debug(`Cache DEL: ${key}`);
    });

    this.cache.on('expired', (key, value) => {
      logger.debug(`Cache EXPIRED: ${key}`);
    });
  }

  /**
   * Busca um valor no cache
   * @param {string} key - Chave do cache
   * @returns {any|undefined} Valor do cache ou undefined se não encontrado
   */
  get(key) {
    try {
      const value = this.cache.get(key);
      if (value !== undefined) {
        logger.debug(`Cache HIT: ${key}`);
      } else {
        logger.debug(`Cache MISS: ${key}`);
      }
      return value;
    } catch (error) {
      logger.error('Erro ao buscar no cache:', error);
      return undefined;
    }
  }

  /**
   * Define um valor no cache
   * @param {string} key - Chave do cache
   * @param {any} value - Valor a ser armazenado
   * @param {number} ttl - TTL personalizado (opcional)
   * @returns {boolean} True se foi armazenado com sucesso
   */
  set(key, value, ttl = null) {
    try {
      const success = this.cache.set(key, value, ttl || config.cache.ttl);
      if (success) {
        logger.debug(`Cache SET SUCCESS: ${key}`);
      } else {
        logger.warn(`Cache SET FAILED: ${key}`);
      }
      return success;
    } catch (error) {
      logger.error('Erro ao definir no cache:', error);
      return false;
    }
  }

  /**
   * Remove um valor do cache
   * @param {string} key - Chave do cache
   * @returns {number} Número de chaves removidas
   */
  del(key) {
    try {
      return this.cache.del(key);
    } catch (error) {
      logger.error('Erro ao remover do cache:', error);
      return 0;
    }
  }

  /**
   * Limpa todo o cache
   */
  flush() {
    try {
      this.cache.flushAll();
      logger.info('Cache limpo completamente');
    } catch (error) {
      logger.error('Erro ao limpar cache:', error);
    }
  }

  /**
   * Retorna estatísticas do cache
   * @returns {object} Estatísticas do cache
   */
  getStats() {
    return this.cache.getStats();
  }

  /**
   * Gera uma chave de cache para dados de usuário
   * @param {string} wallet - Endereço da carteira
   * @returns {string} Chave do cache
   */
  getUserCacheKey(wallet) {
    return `user_points_${wallet.toLowerCase()}`;
  }
}

module.exports = new CacheManager();