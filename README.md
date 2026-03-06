# GitHub Action: PR Sentinel

Action desenvolvida  para analise automatizada de arquivos em Pull Requests. O objetivo principal e identificar padroes definidos pelo usuario e reportar ocorrencias diretamente no fluxo de revisao do GitHub.

## Estrutura do Repositorio

A arquitetura do projeto separa a definicao da Action de sua implementacao tecnica em camadas:

- **action.yml**: Manifesto da Action (docker-based).
- **Dockerfile**: Especificacao do ambiente de execucao isolado.
- **app/**: Ambiente de execucao.
  - `src/`: Core da aplicacao e logica de analise.
  - `tests/`: Suite de testes unitarios.
- **.github/workflows/**: Workflows de CI para validacao automatica da Action.

## Estrategia

O projeto adota uma abordagem de testes para garantir a confiabilidade do processo:

1. **Testes Unitarios**: Localizados em `app/tests/`, utilizam pytest para validar a logica de scan de forma isolada, sem dependencia de rede.
   - Execucao: `export PYTHONPATH=$PYTHONPATH:$(pwd)/app && pytest app/tests/`
2. **Validacao de Integracao Local**: Com o script `test-local.sh` para simulacao do ambiente de execucao do GitHub Actions em container Docker.
3. **Continuous Integration**: Pipeline automatizado que valida a suite de testes a cada submissao.

## Execucao Local

### Validacao de Fluxo (Mock)
```bash
chmod +x test-local.sh
./test-local.sh
```
*O retorno esperado e o log de execucao da ferramenta tentando a comunicacao com a API do GitHub (erros de autenticacao ou 404 sao esperados em ambiente local).*

```bash
act pull_request -j sentinel-test -e event.json
```
### Inputs

| Nome | Descricao | Padrao |
|------|-----------|---------|
| `github-token` | Token de acesso a API
| `pattern` | Expressao regular para busca de padroes | `TODO:` |
| `fail-on-error` | Interrompe o workflow se encontrar itens | `false` |

### Outputs

| Nome | Descricao |
|------|-----------|
| `total-matches` | Contagem total de ocorrencias encontradas |
| `results` | Objeto JSON com os detalhes da analise |
