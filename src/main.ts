import * as core from '@actions/core';
import * as github from '@actions/github';
import { validateInputs, scanContent, ScanResult } from './core';

async function run(): Promise<void> {
  try {
    const { token, pattern, failOnError } = validateInputs();
    const octokit = github.getOctokit(token);
    const context = github.context;

    // Apenas executa em Pull Requests
    if (!context.payload.pull_request) {
      core.info('Nenhum Pull Request detectado. Ignorando...');
      return;
    }

    const prNumber = context.payload.pull_request.number;
    const { owner, repo } = context.repo;

    core.info(`Iniciando scan no PR #${prNumber} em busca de: "${pattern}"`);

    // 1. Listar arquivos alterados no PR
    const { data: files } = await octokit.rest.pulls.listFiles({
      owner,
      repo,
      pull_number: prNumber,
    });

    let allResults: ScanResult[] = [];

    // 2. Analisar cada arquivo (ignorar deleções e arquivos binários)
    for (const file of files) {
      if (file.status === 'removed') continue;
      
      // Para fins de demonstração, vamos ler o conteúdo via API
      // Nota: Em repositórios grandes, usar checkout local é mais performático
      const { data: fileData } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: file.filename,
        ref: context.payload.pull_request.head.sha
      }) as any;

      if (fileData.content) {
        const content = Buffer.from(fileData.content, 'base64').toString();
        const results = scanContent(content, file.filename, pattern);
        allResults = allResults.concat(results);
      }
    }

    // 3. Reportar resultados
    core.setOutput('total-matches', allResults.length.toString());
    core.setOutput('results', JSON.stringify(allResults));

    if (allResults.length > 0) {
      const summary = allResults.map(r => `- ⚠️ \`${r.file}\` (Linh: ${r.line}): \`${r.content}\``).join('\n');
      const body = `### 🛡️ PR Sentinel: Itens Pendentes Encontrados!\nEncontrei **${allResults.length}** ocorrência(s) de \`${pattern}\`:\n\n${summary}`;

      // Comentar no PR
      await octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number: prNumber,
        body,
      });

      if (failOnError) {
        core.setFailed(`Foram encontradas ${allResults.length} ocorrências pendentes.`);
      }
    } else {
      core.info('Nenhum item pendente encontrado. Parabéns!');
    }

  } catch (error) {
    if (error instanceof Error) core.setFailed(`Erro na execução da Action: ${error.message}`);
  }
}

run();
