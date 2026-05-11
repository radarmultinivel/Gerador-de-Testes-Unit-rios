#! /usr/bin/env node

const fs = require('fs');
const path = require('path');
const { parseComponent } = require('./parser');
const { generateTest } = require('./generator');

function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`
╔══════════════════════════════════════════════════════╗
║        Gerador de Testes Unitários para React        ║
╚══════════════════════════════════════════════════════╝

Uso: node src/index.js <caminho-do-componente> [opções]

Argumentos:
  <caminho-do-componente>    Caminho do arquivo do componente React (.jsx/.tsx)

Opções:
  --output, -o <caminho>     Define o caminho de saída do arquivo de teste
  --help, -h                 Exibe esta mensagem de ajuda

Exemplos:
  node src/index.js src/components/Button.jsx
  node src/index.js src/components/Button.jsx -o src/components/Button.test.jsx
  npx gerar-testes src/components/Button.jsx
`);
    return;
  }

  const inputPath = path.resolve(args[0]);

  if (!fs.existsSync(inputPath)) {
    console.error(`Erro: Arquivo não encontrado: ${inputPath}`);
    process.exit(1);
  }

  const ext = path.extname(inputPath);
  if (ext !== '.jsx' && ext !== '.tsx' && ext !== '.js' && ext !== '.ts') {
    console.error(`Erro: Formato de arquivo não suportado: ${ext}. Use .jsx, .tsx, .js ou .ts.`);
    process.exit(1);
  }

  let outPath;
  const outputIndex = args.indexOf('--output') !== -1 ? args.indexOf('--output') : args.indexOf('-o');

  if (outputIndex !== -1 && args[outputIndex + 1]) {
    outPath = path.resolve(args[outputIndex + 1]);
  } else {
    const dir = path.dirname(inputPath);
    const baseName = path.basename(inputPath, ext);
    outPath = path.join(dir, `${baseName}.test${ext}`);
  }

  try {
    const componentInfo = parseComponent(inputPath);
    const testContent = generateTest(componentInfo);

    fs.writeFileSync(outPath, testContent, 'utf-8');

    console.log(`✓ Teste gerado com sucesso: ${outPath}`);
    console.log(`  Componente: ${componentInfo.componentName}`);
    console.log(`  Props detectadas: ${componentInfo.props.length ? componentInfo.props.join(', ') : 'nenhuma'}`);
    console.log(`  Estados detectados: ${componentInfo.stateVars.length}`);
    console.log(`  Eventos detectados: ${componentInfo.events.length}`);
  } catch (err) {
    console.error(`Erro ao gerar teste: ${err.message}`);
    process.exit(1);
  }
}

main();
