# NGL Financial - Sistema de Controle Financeiro

Sistema inteligente de gestão financeira com análises automáticas, import/export de Excel e dashboard moderno.

## Características

- **100% Excel**: Importe e exporte todos os dados em CSV
- **Armazenamento Local**: Dados salvos no navegador (localStorage)
- **Dashboard Moderno**: Design glassmorphism com animações
- **Análises Inteligentes**: Insights automáticos sobre seus gastos
- **Categorias**: 16 categorias pré-configuradas
- **Gráficos Interativos**: Visualize tendências mensais
- **Transações Recorrentes**: Controle de contas fixas

## Deploy no GitHub Pages

### Passo 1: Criar Repositório

1. Crie um repositório no GitHub com o nome `NGL_Financial`
2. Clone o repositório localmente

### Passo 2: Configurar Homepage

Edite o arquivo `package.json` e substitua `[SEU-USUARIO]` pelo seu usuário do GitHub:

```json
"homepage": "https://SEU-USUARIO.github.io/NGL_Financial"
```

### Passo 3: Deploy

Execute os comandos:

```bash
# Instalar dependências
npm install

# Fazer deploy
npm run deploy
```

O comando `npm run deploy` automaticamente:
- Faz o build do projeto
- Cria a branch gh-pages
- Publica no GitHub Pages

### Passo 4: Configurar GitHub Pages

1. Vá em Settings → Pages no seu repositório
2. Em "Source", selecione a branch `gh-pages`
3. Clique em Save
4. Aguarde alguns minutos e acesse: `https://SEU-USUARIO.github.io/NGL_Financial`

## Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento
npm run dev

# Build para produção
npm run build
```

## Funcionalidades

### Adicionar Transações
- Clique em "Nova Transação"
- Selecione o tipo: Receita, Despesa ou Investimento
- Preencha os dados e salve

### Exportar Dados
- Clique em "Exportar" para baixar todas as transações em CSV
- Abra o arquivo no Excel ou Google Sheets

### Importar Dados
- Clique em "Importar" e selecione um arquivo CSV
- Ou baixe o "Modelo" para ver o formato correto

### Análises Automáticas
O sistema analisa automaticamente:
- Taxa de poupança
- Gastos por categoria
- Tendências mensais
- Alertas de orçamento
- Sugestões de economia
- Recomendações de investimento

## Tecnologias

- React + TypeScript
- Vite
- Tailwind CSS
- Lucide React (ícones)
- LocalStorage (persistência)
- CSV (import/export)

## Licença

MIT
