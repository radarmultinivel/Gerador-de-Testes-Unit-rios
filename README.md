# Gerador de Testes Unitários para React

Analisa componentes React e gera arquivos de teste com Jest e Testing Library.

## Funcionalidades

- Extrai nome, props, state (useState) e eventos do componente
- Gera testes de renderização, props, eventos, estado e snapshot
- Suporta .jsx, .tsx, .js, .ts
- CLI simples, sem configuração

## Instalação

```bash
git clone https://github.com/seu-usuario/gerador-testes-unitarios.git
cd gerador-testes-unitarios
npm install
```

Instalação global (opcional):

```bash
npm install -g .
```

## Uso

```bash
node src/index.js examples/Button.jsx
node src/index.js examples/Counter.jsx -o src/components/Counter.test.jsx
gerar-testes examples/Button.jsx
```

## Estrutura

```
src/
  index.js       # CLI
  parser.js      # Analisa o componente
  generator.js   # Gera o arquivo de teste
examples/
  Button.jsx
  Counter.jsx
tests/
  parser.test.js
  generator.test.js
```

## Testes

```bash
npm test
```

## Licença

MIT
