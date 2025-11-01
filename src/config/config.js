require('dotenv').config();

const config = {
  discord: {
    token: process.env.DISCORD_TOKEN,
    clientId: process.env.DISCORD_CLIENT_ID,
  },
  api: {
    baseUrl: process.env.ONRE_API_BASE_URL || 'https://rewards.api.onre.finance/api/v1',
    timeout: 10000, // 10 segundos
  },
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
  },
  cache: {
    ttl: parseInt(process.env.CACHE_TTL) || 300, // 5 minutos em segundos
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000, // 1 minuto
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 10,
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/bot.log',
  },
};

// Validação de configurações obrigatórias
const requiredConfigs = [
  'discord.token',
  'discord.clientId',
];

function validateConfig() {
  const missing = [];
  
  requiredConfigs.forEach(configPath => {
    const keys = configPath.split('.');
    let current = config;
    
    for (const key of keys) {
      if (!current[key]) {
        missing.push(configPath);
        break;
      }
      current = current[key];
    }
  });
  
  if (missing.length > 0) {
    throw new Error(`Configurações obrigatórias não encontradas: ${missing.join(', ')}`);
  }
}

module.exports = { config, validateConfig };