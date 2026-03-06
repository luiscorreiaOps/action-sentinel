import * as core from '@actions/core';

export interface ScanResult {
  file: string;
  line: number;
  content: string;
}

/**
 * Realiza o scan de um conteúdo de arquivo em busca do padrão configurado.
 */
export function scanContent(content: string, fileName: string, pattern: string): ScanResult[] {
  const results: ScanResult[] = [];
  const lines = content.split('\n');
  const regex = new RegExp(pattern);

  lines.forEach((line, index) => {
    if (regex.test(line)) {
      results.push({
        file: fileName,
        line: index + 1,
        content: line.trim()
      });
    }
  });

  return results;
}

/**
 * Valida os inputs obrigatórios e opcionais.
 */
export function validateInputs() {
  const token = core.getInput('github-token', { required: true });
  const pattern = core.getInput('pattern') || 'TODO:';
  const failOnError = core.getInput('fail-on-error') === 'true';

  return { token, pattern, failOnError };
}
