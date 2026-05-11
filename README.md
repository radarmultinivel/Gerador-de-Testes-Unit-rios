# Gerador de Testes Unitários para React

Ferramenta de linha de comando que analisa componentes React (`.jsx` / `.tsx`) e gera automaticamente arquivos de teste com Jest e Testing Library.

---

## Funcionalidades

- **Análise automática de componentes** — Extrai nome do componente, props, state (useState) e eventos (onClick, onChange, etc.)
- **Geração inteligente de testes** — Cria testes de renderização, props, eventos, estado e snapshot
- **Suporte a JavaScript e TypeScript** — Funciona com arquivos `.jsx`, `.tsx`, `.js` e `.ts`
- **CLI simples e direta** — Comando único para gerar o teste ao lado do componente
- **Zero configuração** — Funciona sem necessidade de arquivos de configuração adicionais

---

## Casos de Uso

- **Acelerar a cobertura de testes** em projetos React existentes
- **Gerar a estrutura básica de testes** para novos componentes
- **Padronizar o estilo dos testes** em todo o time
- **Onboarding de desenvolvedores** — facilita a adoção de testes para quem está começando
- **CI/CD** — pode ser integrado em pipelines para garantir que todo componente tenha seu arquivo de teste

---

## Instalação

### Pré-requisitos

- Node.js 18+
- npm ou yarn

### Passo a passo

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/gerador-testes-unitarios.git
cd gerador-testes-unitarios

# Instale as dependências
npm install
```

### Instalação global (opcional)

```bash
npm install -g .
```

Após a instalação global, o comando `gerar-testes` estará disponível em qualquer diretório.

---

## Guia do Usuário

### Uso básico

```bash
node src/index.js examples/Button.jsx
```

Isso gera o arquivo `examples/Button.test.jsx` com o conteúdo de teste automaticamente.

### Especificar caminho de saída

```bash
node src/index.js examples/Button.jsx -o src/components/Button.test.jsx
```

### Usando com npx (após instalação global)

```bash
gerar-testes examples/Button.jsx
```

### Ajuda

```bash
node src/index.js --help
```

---

### Exemplo de entrada e saída

**Componente de entrada** (`examples/Button.jsx`):

```jsx
import React from 'react';

function Button({ children, onClick, variant = 'primary', disabled = false }) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export default Button;
```

**Arquivo de teste gerado** (`examples/Button.test.jsx`):

```jsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Button from './Button';

describe('Button Component', () => {
  test('renders without crashing', () => {
    render(<Button />);
  });

  test('renders with variant prop', () => {
    render(<Button variant="variant" />);
    expect(screen.getByText(/.*/i)).toBeInTheDocument();
  });

  test('renders children correctly', () => {
    render(<Button>Conteúdo do Componente</Button>);
    expect(screen.getByText('Conteúdo do Componente')).toBeInTheDocument();
  });

  test('calls onClick handler', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test('matches snapshot', () => {
    const { container } = render(<Button />);
    expect(container).toMatchSnapshot();
  });
});
```

---

## Desenvolvimento

### Estrutura do projeto

```
gerador-testes-unitarios/
├── src/
│   ├── index.js          # CLI — ponto de entrada
│   ├── parser.js         # Analisa componentes React
│   └── generator.js      # Gera o conteúdo do arquivo de teste
├── examples/
│   ├── Button.jsx        # Exemplo: componente Botão
│   └── Counter.jsx       # Exemplo: componente Contador
├── tests/
│   ├── parser.test.js    # Testes do parser
│   └── generator.test.js # Testes do gerador
├── package.json
└── README.md
```

### Executar os testes da ferramenta

```bash
npm test
```

### Fluxo de funcionamento

1. O CLI lê o arquivo do componente
2. O **parser** extrai: nome, props, variáveis de estado (useState), eventos e tipo de exportação
3. O **generator** monta o conteúdo do arquivo de teste com base nas informações extraídas
4. O arquivo de teste é escrito no diretório de destino

---

## Tecnologias

- **Node.js** — Runtime da ferramenta
- **Jest** — Framework de testes utilizado nos testes gerados e também nos testes da própria ferramenta
- **Testing Library** — Biblioteca de testes para React utilizada nos arquivos gerados

---

## Contribuição

Contribuições são bem-vindas! Siga os passos:

1. Faça um fork do projeto
2. Crie uma branch: `git checkout -b minha-feature`
3. Faça suas alterações e commit: `git commit -m 'feat: minha nova feature'`
4. Envie para o branch: `git push origin minha-feature`
5. Abra um Pull Request

---

## Licença

Distribuído sob a licença MIT. Veja `LICENSE` para mais informações.
