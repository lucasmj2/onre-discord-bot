module.exports = {
  apps: [{
    name: 'onre-discord-bot',
    script: 'src/index.js',
    instances: process.env.PM2_INSTANCES || 1,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    // Configurações de monitoramento
    monitoring: true,
    pmx: true,
    
    // Configurações de restart
    max_restarts: 10,
    min_uptime: '10s',
    max_memory_restart: '500M',
    
    // Configurações de log
    log_file: 'logs/pm2-combined.log',
    out_file: 'logs/pm2-out.log',
    error_file: 'logs/pm2-error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    
    // Configurações de cluster
    listen_timeout: 8000,
    kill_timeout: 5000,
    
    // Auto restart em mudanças de arquivo (apenas desenvolvimento)
    watch: process.env.NODE_ENV === 'development' ? ['src'] : false,
    ignore_watch: ['node_modules', 'logs', '.git'],
    
    // Configurações de cron para restart automático
    cron_restart: process.env.CRON_RESTART || null, // Ex: '0 2 * * *' para restart às 2h
    
    // Configurações de merge de logs
    merge_logs: true,
    
    // Configurações de source map
    source_map_support: true,
    
    // Configurações de autorestart
    autorestart: true,
    
    // Configurações de wait ready
    wait_ready: true,
    listen_timeout: 10000,
    
    // Configurações de graceful shutdown
    kill_timeout: 5000,
    
    // Variáveis de ambiente específicas
    env_vars: {
      'COMMON_VARIABLE': 'true'
    }
  }],

  // Configurações de deploy (opcional)
  deploy: {
    production: {
      user: 'node',
      host: 'your-server.com',
      ref: 'origin/main',
      repo: 'git@github.com:your-username/onre-discord-bot.git',
      path: '/var/www/onre-discord-bot',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && npm run deploy-commands && pm2 reload ecosystem.config.js --env production',
      'pre-setup': ''
    }
  }
};