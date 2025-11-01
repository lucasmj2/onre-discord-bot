# 🤖 Onre Finance Discord Bot

Bot Discord oficial para consultar pontuações e rankings da Onre Finance de forma rápida e eficiente.

## 📋 Funcionalidades

- 🏆 **Comando `/rank`**: Consulta completa de pontos, ranking e estatísticas
- 🥇 **Ranking Global**: Veja sua posição entre todos os participantes
- 💰 **Pontuação Detalhada**: Visualize pontos formatados e organizados
- ⚡ **Cache Inteligente**: Respostas rápidas com cache de 5 minutos
- 🛡️ **Rate Limiting**: Proteção contra spam (10 comandos/minuto)
- 📊 **Logging Completo**: Monitoramento detalhado de todas as operações
- 🔒 **Segurança**: Validação de carteiras e tratamento de erros
- 🎯 **Mensagens Motivacionais**: Feedback personalizado baseado na posição

## 🚀 Comandos Disponíveis

### `/rank <carteira>`
Consulta pontos, ranking e todas as informações da carteira na Onre Finance.

**O que o comando retorna:**
- 🏆 Pontuação total atual
- 🥇 Posição no ranking global
- 📊 Estatísticas detalhadas
- 💡 Mensagens motivacionais

**Exemplo:**
```
/rank 0x1234567890123456789012345678901234567890
```

**Resultado:**
```
🏆 Ranking Onre Finance

👤 Carteira: 0x1234...7890
🎯 Pontos: 1,250.50
🥇 Ranking: #42 de 1,500

🚀 Continue assim! Você está no top 3%!
```

## 🛠️ Instalação e Configuração

### Pré-requisitos

- Node.js 18.0.0 ou superior
- npm ou yarn
- Bot Discord criado no [Discord Developer Portal](https://discord.com/developers/applications)

### 1. Clone o Repositório

```bash
git clone https://github.com/seu-usuario/onre-discord-bot.git
cd onre-discord-bot
```

### 2. Instale as Dependências

```bash
npm install
```

### 3. Configuração do Ambiente

Copie o arquivo de exemplo e configure as variáveis:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Discord Bot Configuration
DISCORD_TOKEN=seu_token_do_bot_aqui
DISCORD_CLIENT_ID=seu_client_id_aqui

# API Configuration
ONRE_API_BASE_URL=https://rewards.api.onre.finance/api/v1

# Server Configuration
PORT=3000
NODE_ENV=production

# Cache Configuration (em segundos)
CACHE_TTL=300

# Rate Limiting Configuration
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=10

# Logging Configuration
LOG_LEVEL=info
LOG_FILE=logs/bot.log
```

### 4. Configuração do Bot Discord

1. Acesse o [Discord Developer Portal](https://discord.com/developers/applications)
2. Crie uma nova aplicação
3. Vá para a seção "Bot" e crie um bot
4. Copie o token e adicione em `DISCORD_TOKEN`
5. Copie o Application ID e adicione em `DISCORD_CLIENT_ID`
6. Configure as permissões necessárias:
   - `Send Messages`
   - `Use Slash Commands`
   - `Embed Links`

### 5. Deploy dos Comandos

Registre os comandos slash no Discord:

```bash
npm run deploy-commands
```

### 6. Inicie o Bot

```bash
# Produção
npm start

# Desenvolvimento (com auto-reload)
npm run dev
```

## 🐳 Deploy com Docker

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY src/ ./src/

USER node

EXPOSE 3000

CMD ["npm", "start"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  onre-bot:
    build: .
    environment:
      - DISCORD_TOKEN=${DISCORD_TOKEN}
      - DISCORD_CLIENT_ID=${DISCORD_CLIENT_ID}
      - NODE_ENV=production
    volumes:
      - ./logs:/app/logs
    ports:
      - "3000:3000"
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
```

### Comandos Docker

```bash
# Build da imagem
docker build -t onre-discord-bot .

# Executar com docker-compose
docker-compose up -d

# Ver logs
docker-compose logs -f onre-bot
```

## 📊 Monitoramento

### Health Check

O bot expõe endpoints para monitoramento:

- `GET /health` - Status de saúde do bot
- `GET /stats` - Estatísticas detalhadas

### Logs

Os logs são salvos em:
- `logs/bot.log` - Logs gerais
- `logs/error.log` - Apenas erros

### Métricas Disponíveis

- Uptime do bot
- Comandos executados
- Rate limits atingidos
- Estatísticas de cache
- Número de servidores conectados

## 🔧 Configurações Avançadas

### Rate Limiting

O bot implementa rate limiting em três níveis:

1. **Por Usuário**: 10 requests por minuto
2. **Por Servidor**: 50 requests por minuto
3. **Global**: 500 requests por minuto

### Cache

- **TTL Padrão**: 5 minutos
- **Limpeza Automática**: A cada 1 minuto
- **Chaves**: Baseadas no endereço da carteira

### Logging

Níveis disponíveis: `error`, `warn`, `info`, `debug`

```env
LOG_LEVEL=info  # Recomendado para produção
LOG_LEVEL=debug # Para desenvolvimento
```

## 🛡️ Segurança

### Boas Práticas Implementadas

- ✅ Validação de entrada de dados
- ✅ Rate limiting robusto
- ✅ Sanitização de logs
- ✅ Helmet.js para segurança HTTP
- ✅ Variáveis de ambiente para secrets
- ✅ Tratamento de erros sem exposição de dados

### Recomendações

1. **Nunca commite** o arquivo `.env`
2. **Use HTTPS** em produção
3. **Monitore logs** regularmente
4. **Mantenha dependências** atualizadas
5. **Configure firewall** adequadamente

## 🔄 Manutenção

### Atualizações

```bash
# Verificar dependências desatualizadas
npm outdated

# Atualizar dependências
npm update

# Auditoria de segurança
npm audit
```

### Backup

Importante fazer backup de:
- Arquivo `.env` (sem commitar)
- Logs importantes
- Configurações personalizadas

### Troubleshooting

#### Bot não responde
1. Verifique se o token está correto
2. Confirme se os comandos foram deployados
3. Verifique os logs para erros

#### Erro de API
1. Confirme se a API da Onre está funcionando
2. Verifique rate limits da API
3. Analise logs de erro

#### Performance lenta
1. Verifique estatísticas de cache
2. Monitore uso de memória
3. Analise logs de rate limiting

## 📈 Escalabilidade

### Para Alto Volume

1. **Cluster Mode**: Use PM2 para múltiplas instâncias
2. **Load Balancer**: Distribua carga entre instâncias
3. **Cache Externo**: Redis para cache compartilhado
4. **Monitoramento**: Prometheus + Grafana

### Exemplo PM2

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'onre-bot',
    script: 'src/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production'
    }
  }]
};
```

## 🤝 Contribuição

### Como Contribuir

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

### Padrões de Código

- Use ESLint para linting
- Siga convenções de commit semântico
- Adicione testes para novas funcionalidades
- Documente mudanças no README

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 📞 Suporte

- **Issues**: [GitHub Issues](https://github.com/seu-usuario/onre-discord-bot/issues)
- **Discord**: [Servidor da Onre Finance](https://discord.gg/onre)
- **Email**: suporte@onre.finance

## 🙏 Agradecimentos

- Equipe Onre Finance
- Comunidade Discord.js
- Contribuidores do projeto

---

**Desenvolvido com ❤️ pela equipe Onre Finance**