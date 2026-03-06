#!/bin/bash

# 1. Gerar o build
npm run build

# 2. Mock do Contexto
export GITHUB_REPOSITORY="seu-user/seu-repo"
export GITHUB_EVENT_NAME="pull_request"
echo '{"pull_request": {"number": 123, "head": {"sha": "main"}}}' > event.json
export GITHUB_EVENT_PATH="$(pwd)/event.json"

echo "--- Iniciando execução local ---"
# Usando 'env' para permitir o nome com hífen que o core.getInput espera
env "INPUT_GITHUB-TOKEN=mock-token" \
    "INPUT_PATTERN=TODO:" \
    "INPUT_FAIL-ON-ERROR=false" \
    node dist/index.js
echo "--- Execução finalizada ---"

rm event.json
