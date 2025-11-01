# 🤝 Guia de Contribuição

Obrigado por considerar contribuir para o Onre Discord Bot! Este documento fornece diretrizes para contribuir com o projeto.

## 📋 Índice

- [Como Contribuir](#como-contribuir)
- [Configuração do Ambiente](#configuração-do-ambiente)
- [Padrões de Código](#padrões-de-código)
- [Processo de Pull Request](#processo-de-pull-request)
- [Reportar Bugs](#reportar-bugs)
- [Sugerir Funcionalidades](#sugerir-funcionalidades)

## 🚀 Como Contribuir

### 1. Fork do Repositório

```bash
# Clone seu fork
git clone https://github.com/seu-usuario/onre-discord-bot.git
cd onre-discord-bot

# Adicione o repositório original como upstream
git remote add upstream https://github.com/onre-finance/onre-discord-bot.git
```

### 2. Configuração do Ambiente

```bash
# Instale as dependências
npm install

# Copie o arquivo de configuração
cp .env.example .env

# Configure suas variáveis de ambiente
# Edite o arquivo .env com suas configurações de desenvolvimento
```

### 3. Crie uma Branch

```bash
# Crie uma branch para sua feature/fix
git checkout -b feature/nome-da-feature
# ou
git checkout -b fix/nome-do-bug
```

## 🛠️ Configuração do Ambiente

### Pré-requisitos

- Node.js 18.0.0+
- npm ou yarn
- Bot Discord para testes
- Acesso à API da Onre (ou mock para desenvolvimento)

### Configuração para Desenvolvimento

1. **Bot de Teste**: Crie um bot separado para desenvolvimento
2. **Servidor de Teste**: Use um servidor Discord dedicado para testes
3. **Logs**: Configure `LOG_LEVEL=debug` para desenvolvimento

### Executar em Modo Desenvolvimento

```bash
# Modo desenvolvimento com auto-reload
npm run dev

# Deploy de comandos (necessário após mudanças nos comandos)
npm run deploy-commands

# Executar testes
npm test

# Linting
npm run lint
npm run lint:fix
```

## 📝 Padrões de Código

### Estilo de Código

- **ESLint**: Seguimos as regras do ESLint configuradas
- **Prettier**: Formatação automática de código
- **Convenções**: Use camelCase para variáveis e funções

### Estrutura de Arquivos

```
src/
├── commands/          # Comandos do Discord
├── config/           # Configurações
├── middleware/       # Middlewares (rate limiting, etc.)
├── services/         # Serviços (API, etc.)
├── utils/           # Utilitários (cache, logger, etc.)
└── index.js         # Arquivo principal
```

### Padrões de Commit

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: adiciona comando de leaderboard
fix: corrige erro de rate limiting
docs: atualiza README com novas instruções
style: formata código com prettier
refactor: reorganiza estrutura de comandos
test: adiciona testes para serviço de API
chore: atualiza dependências
```

### Documentação de Código

```javascript
/**
 * Busca os pontos de um usuário pela carteira
 * @param {string} wallet - Endereço da carteira
 * @returns {Promise<Object>} Dados dos pontos do usuário
 * @throws {Error} Quando a carteira é inválida
 */
async function getUserPoints(wallet) {
  // implementação
}
```

## 🔄 Processo de Pull Request

### Antes de Submeter

1. **Teste Localmente**: Certifique-se de que tudo funciona
2. **Execute Linting**: `npm run lint`
3. **Execute Testes**: `npm test`
4. **Atualize Documentação**: Se necessário

### Checklist do PR

- [ ] Código testado localmente
- [ ] Linting passou sem erros
- [ ] Testes passaram (se aplicável)
- [ ] Documentação atualizada
- [ ] Commit messages seguem convenção
- [ ] Branch está atualizada com main

### Template do PR

```markdown
## 📝 Descrição

Breve descrição das mudanças realizadas.

## 🔧 Tipo de Mudança

- [ ] Bug fix (mudança que corrige um problema)
- [ ] Nova funcionalidade (mudança que adiciona funcionalidade)
- [ ] Breaking change (mudança que quebra compatibilidade)
- [ ] Documentação (mudança apenas na documentação)

## 🧪 Como Testar

Passos para testar as mudanças:

1. Configure o ambiente...
2. Execute o comando...
3. Verifique se...

## 📋 Checklist

- [ ] Meu código segue os padrões do projeto
- [ ] Realizei auto-review do meu código
- [ ] Comentei partes complexas do código
- [ ] Atualizei a documentação
- [ ] Minhas mudanças não geram novos warnings
- [ ] Adicionei testes que provam que minha correção/funcionalidade funciona
- [ ] Testes novos e existentes passam localmente
```

## 🐛 Reportar Bugs

### Antes de Reportar

1. **Verifique Issues Existentes**: Procure por issues similares
2. **Teste na Versão Mais Recente**: Certifique-se de usar a versão atual
3. **Reproduza o Bug**: Confirme que consegue reproduzir consistentemente

### Template de Bug Report

```markdown
## 🐛 Descrição do Bug

Descrição clara e concisa do bug.

## 🔄 Passos para Reproduzir

1. Execute o comando '...'
2. Clique em '...'
3. Veja o erro

## 🎯 Comportamento Esperado

Descrição do que deveria acontecer.

## 📱 Ambiente

- OS: [ex: Windows 10]
- Node.js: [ex: 18.17.0]
- Versão do Bot: [ex: 1.0.0]
- Discord.js: [ex: 14.14.1]

## 📋 Logs

```
Cole aqui os logs relevantes
```

## 📎 Informações Adicionais

Qualquer informação adicional sobre o problema.
```

## 💡 Sugerir Funcionalidades

### Template de Feature Request

```markdown
## 🚀 Funcionalidade Sugerida

Descrição clara da funcionalidade desejada.

## 🎯 Problema que Resolve

Explique qual problema esta funcionalidade resolveria.

## 💭 Solução Proposta

Descrição de como você imagina que a funcionalidade funcionaria.

## 🔄 Alternativas Consideradas

Outras soluções que você considerou.

## 📋 Informações Adicionais

Qualquer contexto adicional sobre a funcionalidade.
```

## 🧪 Testes

### Executar Testes

```bash
# Todos os testes
npm test

# Testes com coverage
npm run test:coverage

# Testes em modo watch
npm run test:watch
```

### Escrever Testes

- Use Jest para testes unitários
- Teste casos de sucesso e erro
- Mock APIs externas
- Teste rate limiting e cache

Exemplo:

```javascript
describe('OnreApiService', () => {
  test('deve retornar dados do usuário para carteira válida', async () => {
    // Arrange
    const wallet = '0x1234567890123456789012345678901234567890';
    
    // Act
    const result = await onreApi.getUserPoints(wallet);
    
    // Assert
    expect(result).toHaveProperty('points');
    expect(result).toHaveProperty('rank');
  });
});
```

## 📚 Recursos Úteis

- [Discord.js Documentation](https://discord.js.org/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [Jest Testing Framework](https://jestjs.io/)
- [ESLint Rules](https://eslint.org/docs/rules/)

## 🤔 Dúvidas?

- Abra uma [Discussion](https://github.com/onre-finance/onre-discord-bot/discussions)
- Entre no [Discord da Onre](https://discord.gg/onre)
- Envie um email para dev@onre.finance

## 🙏 Reconhecimento

Todos os contribuidores serão reconhecidos no README principal do projeto.

---

**Obrigado por contribuir! 🎉**