import os
import sys
import json
import requests
import base64
from core import scan_content

def run():
    # Coleta de Inputs
    token = os.getenv('INPUT_GITHUB-TOKEN')
    pattern = os.getenv('INPUT_PATTERN', 'TODO:')
    fail_on_error = os.getenv('INPUT_FAIL-ON-ERROR') == 'true'

    if not token:
        print("::error::Token do GitHub nao fornecido.")
        sys.exit(1)

    # Coleta de Contexto do GitHub
    event_path = os.getenv('GITHUB_EVENT_PATH')
    with open(event_path, 'r') as f:
        event_data = json.load(f)

    if 'pull_request' not in event_data:
        print("Nenhum Pull Request detectado. Ignorando execucao.")
        return

    pr_number = event_data['pull_request']['number']
    repository = os.getenv('GITHUB_REPOSITORY')
    base_url = f"https://api.github.com/repos/{repository}"
    headers = {
        'Authorization': f'Bearer {token}',
        'Accept': 'application/vnd.github.v3+json'
    }

    print(f"Iniciando analise no PR #{pr_number} - Padrao: '{pattern}'")

    # 1. Listar arquivos alterados
    files_url = f"{base_url}/pulls/{pr_number}/files"
    response = requests.get(files_url, headers=headers)
    if response.status_code != 200:
        print(f"::error::Erro ao listar arquivos do PR: {response.status_code} - {response.text}")
        sys.exit(1)
    
    files = response.json()
    all_results = []

    # 2. Analisar conteudo de cada arquivo
    for file in files:
        if file['status'] == 'removed':
            continue
        
        filename = file['filename']
        file_url = f"{base_url}/contents/{filename}"
        params = {'ref': event_data['pull_request']['head']['sha']}
        file_resp = requests.get(file_url, headers=headers, params=params)
        
        if file_resp.status_code == 200:
            file_data = file_resp.json()
            if 'content' in file_data:
                content = base64.b64decode(file_data['content']).decode('utf-8')
                results = scan_content(content, filename, pattern)
                all_results.extend(results)

    # 3. Reportar resultados
    print(f"::set-output name=total-matches::{len(all_results)}")
    
    if all_results:
        summary = "\n".join([f"- Arquivo: `{r.file_path}` (Linha: {r.line}): `{r.content}`" for r in all_results])
        body = f"### PR Sentinel: Itens Pendentes Identificados\nEncontradas **{len(all_results)}** ocorrencias do padrao `{pattern}`:\n\n{summary}"

        # Criar comentario no PR
        comment_url = f"{base_url}/issues/{pr_number}/comments"
        requests.post(comment_url, headers=headers, json={'body': body})

        if fail_on_error:
            print(f"::error::Falha na validacao: {len(all_results)} ocorrencias pendentes.")
            sys.exit(1)
    else:
        print("Nenhuma ocorrencia pendente encontrada.")

if __name__ == "__main__":
    run()
