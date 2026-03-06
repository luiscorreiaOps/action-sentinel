# 🛡️ PR Sentinel Action

Uma GitHub Action construída com **TypeScript** para análise automática de Pull Requests. Este projeto demonstra conhecimentos avançados em automação de CI/CD, integração com a API do GitHub e boas práticas de desenvolvimento de Actions.

## 🚀 Funcionalidades

- **Análise em Tempo Real**: Varre arquivos alterados no PR em busca de padrões (ex: `TODO:`, `FIXME:`, ou palavras sensíveis).
- **Interação Automática**: Comenta diretamente no Pull Request listando as ocorrências encontradas.
- **Fail Fast**: Opção para falhar o Check do PR caso itens pendentes sejam encontrados.
- **Segurança**: Utiliza o `GITHUB_TOKEN` de forma segura para interações autenticadas.

## 🛠️ Como Usar

Adicione o seguinte passo ao seu workflow de CI (ex: `.github/workflows/quality.yml`):

```yaml
name: Quality Check
on: [pull_request]

jobs:
  sentinel:
    runs-on: ubuntu-latest
    steps:
      - uses: seu-usuario/pr-sentinel-action@v1
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          pattern: 'TODO:'
          fail-on-error: true
```

## ⚙️ Inputs e Outputs

| Input | Descrição | Obrigatório | Padrão |
|-------|-----------|-------------|---------|
| `github-token` | Token para API (GITHUB_TOKEN) | Sim | N/A |
| `pattern` | Regex de busca | Não | `TODO:` |
| `fail-on-error` | Falha a action se encontrar algo | Não | `false` |

| Output | Descrição |
|--------|-----------|
| `total-matches` | Número total de ocorrências encontradas |
| `results` | Lista detalhada em JSON |

## 🏗️ Desenvolvimento Local

1. Instale as dependências: `npm install`
2. Execute os testes: `npm test`
3. Gere o build final: `npm run build` (necessário antes de comitar mudanças na lógica)

---
*Este projeto foi desenvolvido para fins de demonstração técnica.*
