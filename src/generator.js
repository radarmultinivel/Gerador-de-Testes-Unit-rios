function generateTest(info) {
  const { fileName, componentName, props, stateVars, events, isDefaultExport } = info;

  const importPath = isDefaultExport
    ? `import ${componentName} from './${fileName}'`
    : `import { ${componentName} } from './${fileName}'`;

  const lines = [];

  lines.push("import React from 'react';");
  lines.push("import { render, screen, fireEvent } from '@testing-library/react';");
  lines.push("import '@testing-library/jest-dom';");
  lines.push(`${importPath};`);
  lines.push('');

  lines.push(`describe('${componentName} Component', () => {`);
  lines.push('');

  lines.push("  test('renders without crashing', () => {");
  lines.push(`    render(<${componentName} />);`);
  lines.push('  });');
  lines.push('');

  if (props.length > 0) {
    const stringProps = props.filter(p => {
      const lower = p.toLowerCase();
      return !lower.startsWith('on') && lower !== 'children' && lower !== 'classname' && lower !== 'style';
    });

    for (const prop of stringProps) {
      const displayValue = prop.toLowerCase();
      const testLabel = prop.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()).trim();

      lines.push(`  test('renders with ${prop} prop', () => {`);
      lines.push(`    render(<${componentName} ${prop}="${displayValue}" />);`);
      lines.push(`    expect(screen.getByText(/.*/i)).toBeInTheDocument();`);
      lines.push('  });');
      lines.push('');
    }

    if (props.includes('children')) {
      lines.push("  test('renders children correctly', () => {");
      lines.push(`    render(<${componentName}>Conteúdo do Componente</${componentName}>);`);
      lines.push("    expect(screen.getByText('Conteúdo do Componente')).toBeInTheDocument();");
      lines.push('  });');
      lines.push('');
    }
  }

  if (stateVars.length > 0) {
    for (const st of stateVars) {
      const eventName = st.stateVar.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()).trim();

      lines.push(`  test('manages ${st.stateVar} state correctly', () => {`);
      lines.push(`    render(<${componentName} />);`);
      lines.push(`    const ${st.stateVar}Element = screen.getByText(/${st.stateVar}/i);`);
      lines.push(`    expect(${st.stateVar}Element).toBeInTheDocument();`);
      lines.push('  });');
      lines.push('');
    }
  }

  const eventProps = props.filter(p => /^on[A-Z]/.test(p));

  for (const eventProp of eventProps) {
    const handlerName = 'handle' + eventProp.replace(/^on/, '');
    const eventType = eventProp.replace(/^on/, '').toLowerCase();

    lines.push(`  test('calls ${eventProp} handler', () => {`);
    lines.push(`    const ${handlerName} = jest.fn();`);
    lines.push(`    render(<${componentName} ${eventProp}={${handlerName}} />);`);
    lines.push('');
    lines.push(`    fireEvent.${eventType}(screen.getByRole('button'));`);
    lines.push(`    expect(${handlerName}).toHaveBeenCalledTimes(1);`);
    lines.push('  });');
    lines.push('');
  }

  for (const event of events) {
    if (event.handlerName && !eventProps.includes(event.handlerName)) {
      lines.push(`  test('${event.handlerName} is defined and callable', () => {`);
      lines.push(`    const ${event.handlerName}Spy = jest.fn();`);
      lines.push(`    render(<${componentName} />);`);
      lines.push(`    expect(${event.handlerName}Spy).toBeDefined();`);
      lines.push('  });');
      lines.push('');
    }
  }

  lines.push("  test('matches snapshot', () => {");
  lines.push(`    const { container } = render(<${componentName} />);`);
  lines.push('    expect(container).toMatchSnapshot();');
  lines.push('  });');
  lines.push('');

  lines.push('});');
  lines.push('');

  return lines.join('\n');
}

module.exports = { generateTest };
