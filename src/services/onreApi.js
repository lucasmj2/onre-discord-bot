const axios = require('axios');
const { config } = require('../config/config');
const logger = require('../utils/logger');
const cache = require('../utils/cache');

class OnreApiService {
  constructor() {
    this.client = axios.create({
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Onre-Discord-Bot/1.0.0'
      }
    });

    // Interceptor para logging de requests
    this.client.interceptors.request.use(
      (config) => {
        logger.debug(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        logger.error('API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Interceptor para logging de responses
    this.client.interceptors.response.use(
      (response) => {
        logger.debug(`API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        logger.error('API Response Error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          url: error.config?.url,
          message: error.message
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Busca os pontos de um usuário pela carteira
   * @param {string} wallet - Endereço da carteira
   * @returns {Promise<Object>} Dados dos pontos do usuário
   */
  async getUserPoints(wallet) {
    try {
      // Validar formato da carteira
      if (!this.isValidWallet(wallet)) {
        throw new Error('Formato de carteira inválido');
      }

      const cacheKey = cache.getUserCacheKey(wallet);
      
      // Tentar buscar no cache primeiro
      const cachedData = cache.get(cacheKey);
      if (cachedData) {
        logger.info(`Dados encontrados no cache para carteira: ${wallet}`);
        return cachedData;
      }

      // Fazer requisição para a API
      logger.info(`Buscando dados da API para carteira: ${wallet}`);
      const response = await this.client.get(`/points/${wallet}`);
      
      const userData = {
        wallet: wallet,
        points: response.data.totalPoints || response.data.points || 0,
        rank: response.data.rank || null,
        lastUpdated: new Date().toISOString(),
        ...response.data
      };

      // Armazenar no cache
      cache.set(cacheKey, userData);
      
      logger.info(`Dados obtidos com sucesso para carteira: ${wallet}`);
      return userData;

    } catch (error) {
      logger.error(`Erro ao buscar pontos para carteira ${wallet}:`, error);
      
      if (error.response?.status === 404) {
        throw new Error('Carteira não encontrada ou sem dados de pontuação');
      } else if (error.response?.status === 429) {
        throw new Error('Muitas requisições. Tente novamente em alguns minutos');
      } else if (error.response?.status >= 500) {
        throw new Error('Erro interno do servidor. Tente novamente mais tarde');
      } else if (error.code === 'ECONNABORTED') {
        throw new Error('Timeout na requisição. Tente novamente');
      } else {
        throw new Error(`Erro ao consultar dados: ${error.message}`);
      }
    }
  }

  /**
   * Valida se o formato da carteira está correto
   * @param {string} wallet - Endereço da carteira
   * @returns {boolean} True se válida
   */
  isValidWallet(wallet) {
    if (!wallet || typeof wallet !== 'string') {
      return false;
    }

    // Remove espaços
    const cleanWallet = wallet.trim();
    
    // Verifica se é um endereço Ethereum válido (0x + 40 caracteres hexadecimais)
    const ethAddressRegex = /^0x[a-fA-F0-9]{40}$/;
    
    // Verifica se é um endereço Solana válido (32-44 caracteres base58)
    const solanaAddressRegex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
    
    // Aceita endereços Ethereum ou Solana
    return ethAddressRegex.test(cleanWallet) || solanaAddressRegex.test(cleanWallet);
  }

  /**
   * Formata os dados do usuário para exibição
   * @param {Object} userData - Dados do usuário
   * @returns {Object} Dados formatados
   */
  formatUserData(userData) {
    return {
      wallet: userData.wallet,
      points: this.formatNumber(userData.points),
      rank: userData.rank ? `#${userData.rank}` : 'N/A',
      lastUpdated: userData.lastUpdated,
      rawPoints: userData.points,
      rawRank: userData.rank
    };
  }

  /**
   * Formata números para exibição
   * @param {number} num - Número para formatar
   * @returns {string} Número formatado
   */
  formatNumber(num) {
    if (num === null || num === undefined) return '0';
    
    if (num >= 1000000000) {
      // Para números em bilhões
      const billions = num / 1000000000;
      if (billions >= 10) {
        return billions.toFixed(1) + 'B'; // 10B+ com 1 casa decimal
      } else {
        return billions.toFixed(2) + 'B'; // <10B com 2 casas decimais
      }
    } else if (num >= 1000000) {
      // Para números em milhões
      const millions = num / 1000000;
      if (millions >= 100) {
        return millions.toFixed(1) + 'M'; // 100M+ com 1 casa decimal
      } else {
        return millions.toFixed(3) + 'M'; // <100M com 3 casas decimais para mais precisão
      }
    } else if (num >= 1000) {
      return (num / 1000).toFixed(2) + 'K';
    } else {
      return num.toLocaleString();
    }
  }

  /**
   * Limpa o cache de um usuário específico
   * @param {string} wallet - Endereço da carteira
   */
  clearUserCache(wallet) {
    const cacheKey = cache.getUserCacheKey(wallet);
    cache.del(cacheKey);
    logger.info(`Cache limpo para carteira: ${wallet}`);
  }
}

module.exports = new OnreApiService();