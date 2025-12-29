# Guia Rápido de Deploy

## Deploy Automático

```bash
# 1. Instalar dependências (primeira vez apenas)
npm install

# 2. Editar package.json e trocar [SEU-USUARIO] pelo seu usuário GitHub
# "homepage": "https://SEU-USUARIO.github.io/NGL_Financial"

# 3. Deploy automático
npm run deploy
```

## Comandos Disponíveis

```bash
npm run dev       # Desenvolvimento local
npm run build     # Build de produção
npm run deploy    # Deploy para GitHub Pages
npm run preview   # Preview do build
```

## Checklist de Deploy

- [ ] Repositório `NGL_Financial` criado no GitHub
- [ ] Homepage configurada no package.json com seu usuário
- [ ] Dependências instaladas (`npm install`)
- [ ] Deploy executado (`npm run deploy`)
- [ ] GitHub Pages configurado para usar branch `gh-pages`
- [ ] Site acessível em: `https://SEU-USUARIO.github.io/NGL_Financial`

## Atualizações Futuras

Para atualizar o site após mudanças:

```bash
npm run deploy
```

Isso vai automaticamente fazer build e publicar as alterações!
