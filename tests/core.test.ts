import { scanContent } from '../src/core';

describe('scanContent', () => {
  it('deve encontrar um padrão em uma única linha', () => {
    const content = 'console.log("Olá");\n// TODO: Corrigir isso\nreturn;';
    const results = scanContent(content, 'test.js', 'TODO:');
    
    expect(results).toHaveLength(1);
    expect(results[0].line).toBe(2);
    expect(results[0].content).toContain('// TODO: Corrigir isso');
  });

  it('deve retornar vazio se não encontrar o padrão', () => {
    const content = 'sem pendencias aqui';
    const results = scanContent(content, 'test.js', 'TODO:');
    
    expect(results).toHaveLength(0);
  });

  it('deve encontrar múltiplas ocorrências', () => {
    const content = 'TODO: 1\nTODO: 2';
    const results = scanContent(content, 'test.js', 'TODO:');
    
    expect(results).toHaveLength(2);
    expect(results[1].line).toBe(2);
  });
});
