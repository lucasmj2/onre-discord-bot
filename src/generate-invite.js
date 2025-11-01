const config = require('./config/config');
const logger = require('./utils/logger');

function generateInviteLink() {
  const clientId = config.discord.clientId;
  
  // Permissões necessárias para o bot
  const permissions = [
    'ViewChannel',           // Ver canais
    'SendMessages',          // Enviar mensagens
    'UseSlashCommands',      // Usar comandos slash
    'EmbedLinks',           // Incorporar links
    'ReadMessageHistory'     // Ler histórico de mensagens
  ];
  
  // Calcular valor das permissões (bitwise)
  const permissionValue = 2147485696; // Permissões básicas para bot com slash commands
  
  const inviteUrl = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&permissions=${permissionValue}&scope=bot%20applications.commands`;
  
  logger.info('🔗 Link de convite do bot:');
  logger.info(inviteUrl);
  logger.info('');
  logger.info('📋 Instruções:');
  logger.info('1. Clique no link acima');
  logger.info('2. Selecione o servidor onde deseja adicionar o bot');
  logger.info('3. Certifique-se de que todas as permissões estão marcadas');
  logger.info('4. Clique em "Autorizar"');
  logger.info('5. Aguarde até 1 hora para os comandos aparecerem (registro global)');
  logger.info('');
  logger.info('⚠️  IMPORTANTE: O bot precisa das permissões "applications.commands" para registrar slash commands!');
  
  console.log('🔗 Link de convite do bot:');
  console.log(inviteUrl);
  console.log('');
  console.log('📋 Instruções:');
  console.log('1. Clique no link acima');
  console.log('2. Selecione o servidor onde deseja adicionar o bot');
  console.log('3. Certifique-se de que todas as permissões estão marcadas');
  console.log('4. Clique em "Autorizar"');
  console.log('5. Aguarde até 1 hora para os comandos aparecerem (registro global)');
  console.log('');
  console.log('⚠️  IMPORTANTE: O bot precisa das permissões "applications.commands" para registrar slash commands!');
}

// Executar se chamado diretamente
if (require.main === module) {
  generateInviteLink();
}

module.exports = { generateInviteLink };