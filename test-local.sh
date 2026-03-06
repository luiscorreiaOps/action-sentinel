#!/bin/bash
export GITHUB_REPOSITORY="seu-user/seu-repo"
export GITHUB_EVENT_NAME="pull_request"
export GITHUB_EVENT_PATH="$(pwd)/event.json"

export PYTHONPATH=$PYTHONPATH:$(pwd)/app/src

echo "--- Iniciando execucao local (Python) ---"
env "INPUT_GITHUB-TOKEN=mock-token" \
    "INPUT_PATTERN=TODO:" \
    "INPUT_FAIL-ON-ERROR=false" \
    python3 app/src/main.py
echo "--- Execucao finalizada ---"
